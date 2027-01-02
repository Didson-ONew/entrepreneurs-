/* ============================================================================
   Entrepreneurs - online multiplayer server
   Zero dependencies: Node's http module + Server-Sent Events.
   The server is authoritative: it runs the same engine as the single-player
   game, validates that an action came from the player the game is waiting on,
   applies it, and pushes the new state to every client in the room.
   ========================================================================== */
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const vm = require("vm");
const datadir = require("./datadir.js");
const matchlog = require("./matchlog.js");
const accounts = require("./accounts.js");
const feedback = require("./feedback.js");
const backup = require("./backup.js");
const remotestore = require("./remotestore.js");
const livegames = require("./livegames.js");
const mailer = require("./mailer.js");
const iceconfig = require("./iceconfig.js");

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;

/* ---------- load the engine out of the single source of truth ---------- */
function loadEngine() {
  const src = fs.readFileSync(path.join(ROOT, "EntrepreneursGame.jsx"), "utf8");
  const cut = src.indexOf("/* ============================== REACT UI ============================== */");
  // strip every ESM import: this file is evaluated as a plain script, not a module
  const logic = src.slice(0, cut).replace(/^\s*(import|export)\s.*$/gm, "");
  const box = {};
  const sandbox = { console, Math, Set, Object, Array, JSON, box };
  vm.createContext(sandbox);
  vm.runInContext(logic + `
    box.exports = { initGame, mulberry32, startPlanning, advancePlanning, placeMeeple, advanceDraft,
      consumePlanningTurn, advanceResolution, humanCompleteResolutionAction, humanLiquidationDone,
      finishDelivery, finishQuarterAfterLH, finishQuarterAfterRepay, doPlaceLH, skipDelivery,
      humanDeliver, doRepayLoan, doLoan, doBuyPlot, doSellPlot, doSellBP, doSellCompany,
      doLaunch, doRenovate, doDraw, doUpgrade, chooseFactoryTargets, claimMegacorp, doReposition, byId, activeBiz, repairBizIds,
      eligibleSlotsFor, findDistressedTargets, renovationEligible, plotValue, discsFree,
      canLaunchMore, INDUSTRIES, LOAN_REPAY_RATE, SCALING, epTotal, canGoPublic, doReclaim, canReclaim,
      botResolveOneAction, botRepayLoans, botBuyEP, doBuyEP, epPrice,
      nextDeliveryTarget, humansNeedingDelivery, advanceDelivery, ENGINE_VERSION,
      bizInd, bizSetup, bizOpex, bizProd, upgradeBlockedReason, bestMegacorpMatch, DISCS_PER_PLAYER,
      PERSONAS, MEGACORP_TILES, VARIANTS, VARIANT_KEYS, normaliseVariants,
      chooseSupplyChain, supplyChainOptions, reAllowance, TRACK_LABEL, logEntry, fmtEn, logMsg };
  `, sandbox);
  return box.exports;
}
const E = loadEngine();

/* ---------- state <-> wire (board.graph holds Sets, which JSON drops) ---------- */
const encodeState = (st) => JSON.stringify(livegames.plainState(st));

/* The game's random generator, with a count of how many numbers have been drawn -
   which is what lets a game in progress survive a restart. See livegames.js. */
const seededRng = livegames.rngFactory(E.mulberry32);

/* ---------- rooms ---------- */
/* Every match ever recorded, read once at boot and appended to as games end.
   Summarising is pure, so each answer is cached - keyed on the filter that asked
   for it - until the next match lands and empties the lot. */
const MATCHES = matchlog.load();
let STATS_CACHE = null;

const rooms = new Map();
const code = () => crypto.randomBytes(3).toString("hex").toUpperCase();
const token = () => crypto.randomBytes(16).toString("hex");

/* Six chairs, in any mix of people and bots. Seats five and six only exist at those
   counts - they open a fifth and sixth slot on the three working tracks - so the room
   never seats more than the engine deals for. */
const MAX_SEATS = 6;
/* The beginner game seats four, because it deals four personas from a pool of
   four and a fifth player would be up against a power nobody holds. The engine
   clamps too, so a table built any other way is still legal - this is what
   stops a fifth person taking a seat and then finding it gone. */
const BEGINNER_SEATS = 4;
const seatsFor = (room) => (room && room.variants && room.variants.beginner ? BEGINNER_SEATS : MAX_SEATS);
const clampBots = (n, seated, room) =>
  Math.max(0, Math.min(seatsFor(room) - Math.max(1, seated), n | 0));
function newRoom(hostName, bots, hostPid) {
  let c; do { c = code(); } while (rooms.has(c));
  const room = {
    code: c, bots: clampBots(bots, 1),
    members: [{ token: token(), name: hostName || "Host", seat: 0, host: true, pid: hostPid || null }],
    spectators: [],
    state: null, rng: null, clients: new Set(), logs: [], version: 0, chat: [], personas: true,
    variants: E.normaliseVariants(null), startedAt: null, recorded: false,
    /* When the room came into being. touchedAt is only set by broadcast, and a
       room that has just been created has not been broadcast yet - so without
       this a brand-new lobby reads as idle since the epoch, and the sweeper
       would retire it seconds after somebody made it. */
    createdAt: Date.now(),
  };
  rooms.set(c, room);
  /* Nothing has broadcast yet - a table with one person waiting in it has not -
     so without this a room created and left alone was written down nowhere. */
  saveGamesSoon();
  return room;
}

/* ---------- presence ----------
   Every page pings /api/presence on a timer, from every screen including the join
   page, so the counters can report the whole site rather than only the people who
   have already sat down at a table. A client that stops pinging ages out. */
const presence = new Map();          // client id -> { at, name, account }
const PRESENCE_TTL = 30000;
const PRESENCE_MAX = 10000;          // ids are client-supplied; do not grow without bound
function sweepPresence() {
  const cutoff = Date.now() - PRESENCE_TTL;
  for (const [id, v] of presence) if ((v && v.at ? v.at : 0) < cutoff) presence.delete(id);
}
function countOnline() { sweepPresence(); return presence.size; }

/* WHO is here, for the admin panel only.

   Two tabs are two client ids and one person, so a signed-in player is folded
   together by account. Guests cannot be folded - there is nothing to fold them
   by that is not simply their typed name - so they are counted per browser and
   said to be guests, because a room full of people all typing "Bob" is a real
   thing and pretending otherwise would be worse than saying it.

   NEVER returned to anyone but an admin. Who is on the site is not public. */
function whoIsOnline() {
  sweepPresence();
  const byKey = new Map();
  for (const v of presence.values()) {
    if (!v) continue;
    const key = v.account ? `a:${v.account}` : `g:${v.name || ""}`;
    const prev = byKey.get(key);
    if (prev) { prev.tabs += 1; prev.at = Math.max(prev.at, v.at || 0); continue; }
    byKey.set(key, {
      name: v.name || "(no name yet)",
      registered: !!v.account,
      tabs: 1,
      at: v.at || 0,
    });
  }
  return [...byKey.values()]
    .sort((x, y) => (y.registered - x.registered) || x.name.localeCompare(y.name))
    .map(({ name, registered, tabs }) => ({ name, registered, tabs }));
}
/* A room is a match once it has a game state and that game is not over; before
   that it is a lobby still looking for people. */
function countRooms() {
  let matches = 0, waiting = 0, seated = 0;
  for (const room of rooms.values()) {
    if (!room.state) { waiting++; continue; }
    if (room.state.phase === "gameover") continue;
    matches++;
    seated += room.members.length;
  }
  return { matches, waiting, seated };
}

/* Spectators are full members of the room for chat, voice and watching, but hold no
   seat and are refused every game action. Seats 100+ keep them clear of player ids. */
const SPECTATOR_SEAT_BASE = 100;
function anyMember(room, tok) {
  return room.members.find((m) => m.token === tok) || (room.spectators || []).find((m) => m.token === tok);
}
function log(room) {
  /* The engine hands over either a plain string (old call sites) or a
     { k, a } shape - a key and its values - which is what lets every client
     render the line in its own language. Both are stored; `msg` stays the
     English sentence so nothing downstream has to change. */
  return (msg, pid) => { room.logs.push(E.logEntry(msg, pid)); if (room.logs.length > 400) room.logs.shift(); };
}

function payloadFor(room) {
  const v = room.version || 0;
  return room.state
    /* startedAt goes out with every state frame so the match clock is the
       ROOM's, not the browser tab's. It used to be started from Date.now() when
       the page mounted, so a reload set it back to zero and no two players ever
       saw the same time. */
    ? `{"type":"state","v":${v},"engine":"${E.ENGINE_VERSION}","startedAt":${room.startedAt || 0},"lastActive":${livegames.lastActive(room)},"idleLimitMs":${livegames.KEEP_MS},"chat":${JSON.stringify(room.chat.slice(-60))},"watchers":${JSON.stringify((room.spectators || []).map((m) => m.name))},"state":${encodeState(room.state)},"logs":${JSON.stringify(room.logs.slice(-120))}}`
    : `{"type":"lobby","v":${v},"engine":"${E.ENGINE_VERSION}","chat":${JSON.stringify(room.chat.slice(-60))},"members":${JSON.stringify(room.members.map((m) => ({ name: m.name, seat: m.seat, host: m.host })))},"bots":${room.bots},"personas":${room.personas ? "true" : "false"},"variants":${JSON.stringify(room.variants)},"code":"${room.code}","watchers":${JSON.stringify((room.spectators || []).map((m) => m.name))}}`;
}
/* Every finished game is written down exactly once. This hangs off broadcast
   because broadcast is the one thing that runs on every state change, whichever
   path got there - a human's last delivery, a bot resolving, a takeover. */
function recordIfFinished(room) {
  if (!room.state || room.state.phase !== "gameover" || room.recorded) return;
  room.recorded = true;
  try {
    const rec = matchlog.buildRecord(E, room);
    if (matchlog.append(rec)) {
      MATCHES.push(rec);
      STATS_CACHE = null;
      console.log(`match ${rec.id} recorded: ${rec.players.map((p) => `${p.name} ${p.ep}EP`).join(", ")}`);
      scheduleRemoteSave();
    }
  } catch (e) {
    console.error(`could not build the match record: ${e.message}`);
  }
}
/* Games in progress, written to the data directory so a restart does not end them.

   Saving is debounced: a quarter resolving fires broadcast several times in a row,
   and writing the whole file each time would be wasteful for no gain. Two seconds
   of quiet, or a shutdown, and it goes down. */
const GAMES_FILE = datadir.resolve("games.json", "GAMES_FILE");
let saveTimer = null;
/* The rooms changed, so write them down - to games.json AND to the durable
   store. Keeping both in one function is the point: games.json lives in the
   folder every deploy replaces, so saving only there is saving nowhere that
   matters, and the two were allowed to drift apart once already. */
function saveGamesSoon() {
  scheduleRemoteSave();
  if (saveTimer) return;
  saveTimer = setTimeout(() => { saveTimer = null; livegames.save(rooms, GAMES_FILE); }, 2000);
}
function saveGamesNow() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  return livegames.save(rooms, GAMES_FILE);
}

/* `touchedAt` is what the idle clock shows and what the 48-hour sweeper reads, so it has
   to mean "somebody played", not "a frame went out".

   Sending a frame is not activity. Attaching to the stream - a tab opening, or the same
   tab reattaching after a reload - is not somebody playing, and counting it had two
   consequences. Every player's idle clock snapped back to zero whenever ANYONE loaded
   the page, which is what made it look like it restarted on reload. And a room nobody
   was playing could be kept alive indefinitely by one stale tab reconnecting, so the
   sweep it was written for would never come. */
function broadcast(room, { activity = true } = {}) {
  recordIfFinished(room);
  if (activity) room.touchedAt = Date.now();
  saveGamesSoon();
  room.version = (room.version || 0) + 1;
  const payload = payloadFor(room);
  for (const res of room.clients) {
    try { res.write(`data: ${payload}\n\n`); } catch (_) { room.clients.delete(res); }
  }
}

/* Which seat the game is waiting on, or null. The client works this out for
   itself to light up its own turn; this is the same reading, for the list of
   games a player is in. */
function awaitingSeat(st) {
  if (!st) return null;
  if (st.phase === "drafting") return st.awaitingPlayerId;
  if (st.phase === "planning") return st.planningQueue && st.planningQueue[0];
  if (st.phase === "resolving") return st.pendingHumanAction ? st.pendingHumanAction.playerId : null;
  if (["delivering", "liquidating", "repayingLoans", "supplyChain", "factoryTarget"].includes(st.phase)) return st.awaitingPlayerId;
  if (st.phase === "placingLH") return st.turnOrder && st.turnOrder[0];
  return null;
}

/* Auto-resolve everything that does not need a human, then stop and wait. */
function pump(room) {
  const st = room.state, rng = room.rng, lg = log(room);
  let guard = 0;
  while (guard++ < 500) {
    if (st.phase === "planning") {
      const pid = st.planningQueue[0];
      if (pid === undefined) { E.advancePlanning(st, rng, lg); continue; }
      if (E.byId(st, pid).isHuman) return;          // wait for that player
      E.advancePlanning(st, rng, lg);
    } else if (st.phase === "resolving") {
      if (st.pendingHumanAction) return;            // wait
      E.advanceResolution(st, rng, lg);
    } else if (st.phase === "production") {
      E.advanceResolution(st, rng, lg);
    } else return;                                   // drafting / delivering / liquidating / placingLH / repayingLoans / gameover
  }
}

/* Hand a human seat to a bot. Used when a player disconnects for good, so the rest of
   the table is not held hostage by someone who has closed their browser. */
function convertToBot(room, seat) {
  const st = room.state;
  if (!st) return false;
  const p = E.byId(st, seat);
  if (!p || !p.isHuman) return false;
  const lg = log(room);
  p.isHuman = false;
  p.archetype = "balanced";
  if (!/\(bot\)$/.test(p.name)) p.name = `${p.name} (bot)`;
  const drop = (q) => (st[q] || []).filter((x) => x !== seat);
  st.draftQueue = drop("draftQueue");
  st.delQueue = drop("delQueue");
  st.liqQueue = drop("liqQueue");
  st.repayQueue = drop("repayQueue");
  lg(E.logMsg("{0} is now played by a bot.", p.name), seat);

  // if the game was waiting on this seat, resolve that step as the bot
  const waiting = whoIsAwaited(st) === seat;
  if (waiting) {
    if (st.phase === "drafting") {
      // the seat is a bot now, so the draft order simply carries on through it
      if (!E.advanceDraft(st, lg)) { E.startPlanning(st); E.advancePlanning(st, room.rng, lg); }
    } else if (st.phase === "resolving" && st.pendingHumanAction) {
      E.botResolveOneAction(st, p, st.pendingHumanAction.track, room.rng, lg);
      E.humanCompleteResolutionAction(st, room.rng, lg);
    } else if (st.phase === "delivering") {
      let guard = 0;
      while (E.nextDeliveryTarget(st) && guard++ < 40) E.skipDelivery(st, p, st.deliveringBizId, lg);
      E.finishDelivery(st, lg, room.rng);
    } else if (st.phase === "liquidating") {
      E.humanLiquidationDone(st, room.rng, lg);
    } else if (st.phase === "supplyChain") {
      // the seat is a bot now: take the cheapest outside industry, as bots do
      E.chooseSupplyChain(st, p, null, lg, room.rng);
    } else if (st.phase === "factoryTarget") {
      E.chooseFactoryTargets(st, p, {}, lg, room.rng);      // the best deal for each, as bots do
    } else if (st.phase === "placingLH") {
      /* One plot is the whole placement. This used to hunt for a free district
         border, because a hub could straddle one under the road-hub variant. */
      for (const a of Object.keys(st.board.graph)) {
        if (E.doPlaceLH(st, a, null, lg)) break;
      }
      E.finishQuarterAfterLH(st, lg, room.rng);
    } else if (st.phase === "repayingLoans") {
      E.botRepayLoans(st, p, st.quarter, lg);
      E.botBuyEP(st, p, st.quarter, lg);
      E.finishQuarterAfterRepay(st, lg, room.rng);
    }
  }
  pump(room);
  return true;
}

/* ---------- action handling (authoritative) ---------- */
function whoIsAwaited(st) {
  if (st.phase === "drafting") return st.awaitingPlayerId;
  if (st.phase === "planning") return st.planningQueue[0];
  if (st.phase === "resolving") return st.pendingHumanAction ? st.pendingHumanAction.playerId : null;
  if (["delivering", "liquidating", "repayingLoans", "supplyChain", "factoryTarget"].includes(st.phase)) return st.awaitingPlayerId;
  if (st.phase === "placingLH") return st.turnOrder[0];
  return null;
}

function applyAction(room, seat, action, data) {
  const st = room.state, rng = room.rng, lg = log(room);
  const p = E.byId(st, seat);
  const awaited = whoIsAwaited(st);
  if (awaited !== seat) return { error: "Not your turn." };
  const d = data || {};

  switch (action) {
    case "draft": {
      if (st.phase !== "drafting") return { error: "Not drafting." };
      const deck = st.decks[d.ind];
      if (!deck || !deck.length) return { error: "That deck is empty." };
      if (p.hand.length >= (st.draftCounts[seat] || 0)) return { error: "Hand already full." };
      const card = deck.shift();
      p.hand.push(card);
      st.draftTaken = st.draftTaken || [];
      st.draftTaken.push(card.ind);
      lg(E.logMsg("{0} drafts {1}.", p.name, card.name), seat);
      // hand back to the draft order: any bots seated between this player and the next
      // human take their picks now, in order
      if (p.hand.length >= (st.draftCounts[seat] || 0)) {
        if (!E.advanceDraft(st, lg)) { E.startPlanning(st); E.advancePlanning(st, rng, lg); }
      }
      break;
    }
    case "plan": {
      if (st.phase !== "planning") return { error: "Not planning." };
      if (!E.placeMeeple(st, seat, d.track)) return { error: "That track is full." };
      E.consumePlanningTurn(st, seat, d.track);
      lg(E.logMsg("{0} places on {1}.", p.name, E.TRACK_LABEL[d.track] || d.track), seat);
      E.advancePlanning(st, rng, lg);
      break;
    }
    case "act": {
      if (st.phase !== "resolving") return { error: "Not resolving." };
      const t = d.type;
      let ok = true;
      if (t === "loan") ok = E.doLoan(st, p, lg);
      else if (t === "buyPlot") ok = E.doBuyPlot(st, p, d.plot, lg);
      else if (t === "sellPlot") ok = E.doSellPlot(st, p, d.plot, lg);
      else if (t === "sellBP") { const bp = p.hand[d.index]; ok = !!bp && (E.doSellBP(st, p, bp, lg), true); }
      else if (t === "sellCompany") { const b = p.businesses.find((x) => x.id === d.bizId); ok = !!b && (E.doSellCompany(st, p, b, lg), true); }
      else if (t === "launch") { const bp = p.hand[d.index]; ok = !!bp && E.doLaunch(st, p, bp, rng, lg, d.footprint, d.branches); }
      else if (t === "reclaim") {
        const target = E.findDistressedTargets(st).find((x) => x.id === d.bizId);
        ok = !!target && E.doReclaim(st, p, target, lg, d.branches);
      }
      else if (t === "renovate") {
        const target = E.findDistressedTargets(st).find((x) => x.id === d.bizId);
        const bp = p.hand[d.index];
        ok = !!target && !!bp && E.doRenovate(st, p, target, bp, lg, d.branches);
      }
      else if (t === "research") ok = E.doDraw(st, p, d.ind, lg);
      else if (t === "upgrade") { const b = p.businesses.find((x) => x.id === d.bizId); ok = !!b && E.doUpgrade(st, p, b, rng, lg, d.plot, d.dir, d.branches, d.hub); }
      else if (t === "megacorp") {
        if (!E.canGoPublic(st, p)) return { error: "You cannot go public: no Megacorp tile matches your companies." };
        const hq = p.businesses.find((x) => x.id === d.hqId); ok = E.claimMegacorp(st, p, lg, hq);
      }
      else if (t === "reposition") { E.doReposition(st, p, lg); ok = true; }
      else if (t === "pass") ok = true;
      else return { error: "Unknown action." };
      if (!ok) return { error: "That action is not available." };
      E.humanCompleteResolutionAction(st, rng, lg);
      break;
    }
    case "deliver": {
      if (st.phase !== "delivering") return { error: "Not delivering." };
      const b = p.businesses.find((x) => x.id === st.deliveringBizId);
      if (!b) return { error: "No business selected." };
      if (!E.humanDeliver(st, p, d.tileKey, d.rowIdx, d.levelIdx, !!d.cross, lg)) return { error: "Cannot deliver there." };
      /* Production alone decides this. Cross-sell is a route for those units, not a
         second pile of goods, so waiting on it too stranded Manufacturing on a panel
         it could not act on. Matches the single-player path. */
      if ((st.deliveryRemaining[b.id] || 0) <= 0) E.finishDelivery(st, lg, rng);
      break;
    }
    case "factoryTarget": {
      if (st.phase !== "factoryTarget") return { error: "Not choosing where Manufacturing sells." };
      if (!E.chooseFactoryTargets(st, p, d.targets && typeof d.targets === "object" ? d.targets : {}, lg, rng)) return { error: "That company cannot sell there." };
      break;
    }
    case "supplyChain": {
      if (st.phase !== "supplyChain") return { error: "Not choosing a supply chain." };
      if (!E.chooseSupplyChain(st, p, d.ind, lg, rng)) return { error: "Not your choice to make." };
      break;
    }
    case "skipDelivery": {
      if (st.phase !== "delivering") return { error: "Not delivering." };
      E.skipDelivery(st, p, st.deliveringBizId, lg);
      E.finishDelivery(st, lg, rng);
      break;
    }
    case "liquidate": {
      if (st.phase !== "liquidating") return { error: "Not liquidating." };
      // this window exists because a bill cannot be paid: everything goes at half price
      if (d.type === "bp") { const bp = p.hand[d.index]; if (bp) E.doSellBP(st, p, bp, lg, true); }
      else if (d.type === "biz") { const b = p.businesses.find((x) => x.id === d.bizId); if (b) E.doSellCompany(st, p, b, lg, true); }
      else if (d.type === "plot") E.doSellPlot(st, p, d.plot, lg, true);
      break;
    }
    case "liquidateDone": {
      if (st.phase !== "liquidating") return { error: "Not liquidating." };
      E.humanLiquidationDone(st, rng, lg);
      break;
    }
    case "placeLH": {
      if (st.phase !== "placingLH") return { error: "Not placing a hub." };
      if (!E.doPlaceLH(st, d.a, d.b, lg)) return { error: "Invalid hub placement." };
      E.finishQuarterAfterLH(st, lg, rng);
      break;
    }
    case "repay": {
      if (st.phase !== "repayingLoans") return { error: "Not repaying." };
      if (!E.doRepayLoan(p, st.quarter, lg)) return { error: "Cannot repay." };
      break;
    }
    case "buyEP": {
      if (st.phase !== "repayingLoans") return { error: "Not at a year end." };
      const n = Math.floor(Number(d.n));
      if (!Number.isFinite(n) || n < 1) return { error: "Bad amount." };
      if (!E.doBuyEP(st, p, st.quarter, n, lg)) return { error: "Cannot buy that many." };
      break;
    }
    case "repayDone": {
      if (st.phase !== "repayingLoans") return { error: "Not repaying." };
      E.finishQuarterAfterRepay(st, lg, rng);
      break;
    }
    default: return { error: "Unknown action." };
  }
  pump(room);
  return { ok: true };
}

/* ---------- http plumbing ---------- */
/* Read a request body, with a ceiling on it.

   This used to gather whatever arrived, however much of it, into one string - so a
   single request could grow the server's memory until it fell over. Every real move
   in this game is a few hundred bytes; the ceiling is generous by four orders of
   magnitude and still stops that. Restoring a backup is the one thing that is
   legitimately large, and it asks for its own limit. */
const BODY_LIMIT = 256 * 1024;
function body(req, limit = BODY_LIMIT) {
  return new Promise((resolve) => {
    let b = "", size = 0, over = false;
    req.on("data", (c) => {
      if (over) return;
      size += c.length;
      if (size > limit) {
        over = true; b = "";
        resolve({ __tooBig: true });          // a promise settles once; the rest is cleanup
        try { req.destroy(); } catch (_) { /* already gone */ }
        return;
      }
      b += c;
    });
    req.on("end", () => { if (over) return; try { resolve(JSON.parse(b || "{}")); } catch { resolve({}); } });
    req.on("error", () => resolve({}));
  });
}
const json = (res, obj, sc = 200, extra) => {
  res.writeHead(sc, { "Content-Type": "application/json", "Cache-Control": "no-store", ...(extra || {}) });
  res.end(JSON.stringify(obj));
};

/* ---------- who is this? ----------
   A small cookie so a returning player does not retype their name. It holds a random
   id and the last name they used, and nothing else.

   It is HttpOnly, so the page cannot read it - the name comes back from /api/whoami
   instead. That is deliberate but it is not a security boundary: the cookie is not
   signed and a determined player can forge one, so it must never be what grants
   anything. Room membership and host rights still ride on the per-room token the
   server mints, which this does not touch. */
const COOKIE = "ent_player";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;   // a year; a game night is not a session

function readCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (!k) continue;
    try { out[k] = decodeURIComponent(part.slice(i + 1).trim()); } catch (_) { /* ignore junk */ }
  }
  return out;
}
const cleanName = (s) => String(s == null ? "" : s).trim().replace(/\s+/g, " ").slice(0, 24);
/* Read the identity off the request, or mint a fresh one. Anything malformed is
   treated as a first visit rather than trusted. */
function identityOf(req) {
  const raw = readCookies(req)[COOKIE];
  if (raw) {
    try {
      const v = JSON.parse(raw);
      if (v && typeof v.id === "string" && /^[a-f0-9]{16,32}$/.test(v.id)) {
        return { id: v.id, name: cleanName(v.name), fresh: false };
      }
    } catch (_) { /* fall through and mint a new one */ }
  }
  return { id: crypto.randomBytes(12).toString("hex"), name: "", fresh: true };
}
function identityCookie(req, id, name) {
  // Render and most hosts terminate TLS in front of us, so trust the forwarded scheme
  const proto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  const secure = proto === "https";
  const value = encodeURIComponent(JSON.stringify({ id, name: cleanName(name) }));
  return [`${COOKIE}=${value}`, "Path=/", `Max-Age=${COOKIE_MAX_AGE}`, "SameSite=Lax", "HttpOnly"]
    .concat(secure ? ["Secure"] : []).join("; ");
}
/* Remember this name against whoever is asking, and hand back the header to send. */
function rememberName(req, name) {
  const me = identityOf(req);
  const nm = cleanName(name) || me.name;
  return { id: me.id, name: nm, header: { "Set-Cookie": identityCookie(req, me.id, nm) } };
}

/* ---------- accounts ----------
   The cookie above remembers a name; this one proves it is yours. They are separate
   on purpose: the first is a convenience that grants nothing, the second is signed
   and is the only thing here that is an authority. Nobody has to have an account -
   guests play exactly as before - but a name that HAS been registered can only be
   played by whoever holds its password. That is the whole point of the feature. */
/* Both stores refuse to load rather than be silently replaced, which is right - but a
   raw stack trace at the top of a deploy log is not how to tell somebody their disk is
   not mounted. Say it in a sentence and stop. */
function loadOrExplain(what, fn) {
  try { return fn(); } catch (e) {
    console.error("");
    console.error(`Entrepreneurs cannot start: the ${what} could not be read.`);
    console.error(`  ${e.message}`);
    console.error("");
    console.error(`  Data directory: ${datadir.DIR}`);
    console.error("  If this is a hosted server, check the disk is mounted and that");
    console.error("  ENT_DATA_DIR points at it. See HOSTING_GUIDE.md.");
    console.error("");
    process.exit(1);
  }
}
const ACCOUNTS = loadOrExplain("accounts", () => accounts.load());
const FEEDBACK = loadOrExplain("playtest notes", () => feedback.load());
const SESSION_COOKIE = "ent_session";

/* Who may read what players have written in, and who is sitting in which match.

   Deliberately a list of account NAMES rather than a role on the account: this is
   one person's playtest, and a flag in the store would be one more thing to get
   wrong. A name only counts if that account is signed in, so it cannot be had by
   typing it at the join screen. */
const ADMINS = new Set(String(process.env.ENT_ADMINS || "Dids,Didson")
  .split(",").map((n) => n.trim().toLowerCase()).filter(Boolean));
const isAdmin = (user) => !!user && ADMINS.has(String(user.name || "").toLowerCase());
const MAIL = mailer.config();
/* How the most recent password-reset mail went, for the admin view. Deliberately
   not persisted: it is a health light, not a record. */
let lastResetMail = null;

let feedbackDirty = false;
const saveFeedback = () => {
  try { feedback.save(FEEDBACK); feedbackDirty = false; }
  catch (e) { feedbackDirty = true; console.error("could not save feedback:", e.message); }
  scheduleRemoteSave();
};

let accountsDirty = false;
const saveAccounts = () => {
  try { accounts.save(ACCOUNTS); accountsDirty = false; }
  catch (e) { accountsDirty = true; console.error("could not save accounts:", e.message); }
  scheduleRemoteSave();
};

/* Merge a backup file into what this server is holding, and write down whatever
   changed. Two things call this and they must not drift: the Backup tab's "Put a
   copy back" button, and the ENT_SEED_BACKUP boot step below.

   backup.apply never overwrites: an account whose name is already registered is
   left exactly as it is, games and notes are added only if their id is new. So
   this is safe to run with the wrong file, and safe to run on every single boot. */
function mergeBackup(file) {
  const result = backup.apply(file, { accounts: ACCOUNTS, matches: MATCHES, feedback: FEEDBACK });
  if (result.error) return result;
  /* Matches live in an append-only file, so the new ones are appended rather than
     the whole book rewritten - a half-written line can then only ever cost the
     last one. */
  for (const m of result.newMatches) { if (matchlog.append(m)) MATCHES.push(m); }
  if (result.added.accounts) saveAccounts();
  if (result.added.feedback) saveFeedback();
  if (result.newMatches.length) STATS_CACHE = null;
  return result;
}

/* A room nobody has touched for livegames.KEEP_MS is retired.

   The play in it is written down first - stamped unfinished, so it stays out of
   every statistic that assumes a game reached its own end, while the data it
   holds is still there to look at. Then the room goes, because a table where
   somebody stopped answering two days ago is not a live game and should stop
   presenting itself as one.

   Runs hourly and once at boot rather than on a timer per room: there are never
   many rooms, and a sweep is easier to reason about than a hundred timeouts. */
const RETIRE_EVERY = 60 * 60 * 1000;

function retireIdleRooms(now = Date.now()) {
  let gone = 0;
  for (const [code, room] of [...rooms.entries()]) {
    if (livegames.worthKeeping(room, now)) continue;
    const finished = room.state && room.state.phase === "gameover";
    /* A finished game has already been recorded by recordIfFinished; only a game
       that stopped halfway needs writing down here, and only if it started. */
    if (!finished && room.state && !room.recorded) {
      try {
        const rec = matchlog.buildRecord(E, room, { unfinished: true, why: "idle" });
        if (matchlog.append(rec)) {
          MATCHES.push(rec);
          STATS_CACHE = null;
          const idleHours = Math.round((now - livegames.lastActive(room)) / 3600000);
          console.log(`room ${code} retired after ${idleHours}h idle at Q${room.state.quarter}`
            + ` - recorded as unfinished (${rec.players.length} seats)`);
        }
      } catch (e) {
        console.error(`could not record abandoned room ${code}: ${e.message}`);
      }
    }
    for (const res of room.clients || []) { try { res.end(); } catch (_) {} }
    rooms.delete(code);
    gone += 1;
  }
  if (gone) { saveGamesSoon(); scheduleRemoteSave(); }
  return gone;
}

/* Keeping the durable copy up to date.

   Written after anything worth keeping - a finished match, a playtest note, a
   new account - but DEBOUNCED, because six players finishing a game is six
   calls to broadcast and there is no reason to write six times. The last write
   of a burst is the only one that matters, and it carries everything the
   earlier ones would have.

   A save is never awaited by the request that triggered it: nobody's turn
   should wait on GitHub. */
const REMOTE_SAVE_DELAY = 20 * 1000;
const REMOTE_SAVE_MAX = 90 * 1000;   // never let a busy table postpone a write past this
/* Writing what we just read back is pointless, and this instance sleeps after
   fifteen idle minutes - so without this it would commit to the backup repo
   every time somebody wakes it, several times a day, saying nothing. Held up
   while the boot restore runs, because that restore saves accounts and feedback
   to disk and those are exactly what schedule a remote save. */
let restoringFromStore = false;
let remoteTimer = null;
let remoteSaving = false;
let remoteDirty = false;
/* When the oldest unsaved change happened, so a burst of activity cannot push
   the write off forever. See scheduleRemoteSave. */
let dirtySince = 0;

function currentBackupFile() {
  return backup.build({
    accounts: ACCOUNTS, matches: MATCHES, feedback: FEEDBACK, engine: E.ENGINE_VERSION,
    /* Games in progress too, so a deploy stops ending everybody's game. Only the
       ones still worth keeping - a finished or long-abandoned room is not. */
    rooms: [...rooms.values()].filter((r) => livegames.worthKeeping(r)).map(livegames.pack),
  });
}

async function saveRemoteNow() {
  if (!remotestore.configured() || remoteSaving) return;
  remoteSaving = true;
  remoteDirty = false;
  dirtySince = 0;
  if (remoteTimer) { clearTimeout(remoteTimer); remoteTimer = null; }
  try {
    await remotestore.save(currentBackupFile());
  } finally {
    remoteSaving = false;
    // something changed while we were writing: go round once more
    if (remoteDirty) scheduleRemoteSave();
  }
}

/* Debounced, BUT WITH A CEILING.

   A plain debounce resets its timer on every change, which is right for a burst
   and wrong for a game: a table where somebody moves every fifteen seconds would
   push the write back every fifteen seconds and never actually write. So the
   time of the OLDEST unsaved change is remembered, and once that is
   REMOTE_SAVE_MAX old the save happens whatever else is going on. Quiet bursts
   still cost one write; a busy game costs one every ninety seconds. */
function scheduleRemoteSave() {
  if (!remotestore.configured() || restoringFromStore) return;
  const now = Date.now();
  if (!remoteDirty) dirtySince = now;
  remoteDirty = true;
  if (now - dirtySince >= REMOTE_SAVE_MAX) { saveRemoteNow(); return; }
  if (remoteTimer) clearTimeout(remoteTimer);
  remoteTimer = setTimeout(() => { remoteTimer = null; saveRemoteNow(); }, REMOTE_SAVE_DELAY);
  /* Do not hold the process open for this - shutdown flushes it anyway. */
  if (remoteTimer.unref) remoteTimer.unref();
}

/* ENT_SEED_BACKUP - a backup file, accounts only, base64, applied at boot.

   Free hosting has no permanent disk: the data directory is rebuilt from the
   deploy every restart, so without this everybody would have to register again
   after each one. An environment variable survives that, and Render keeps it out
   of the repository - which matters, because the value contains password hashes
   and this repository is public.

   Produce the value with `node account_tool.js seed <backup.json>`.

   A bad value must never stop the server starting. Somebody pasting the wrong
   thing into a dashboard field should get a line in the log and a running game,
   not an outage. */
/* Take what a person actually pasted, not only what the tool printed.

   The first version of this accepted base64 and nothing else, and the first real
   deploy failed on it. A dashboard field is not a shell: values get wrapped, get
   a stray newline on the end, or the whole backup file gets pasted in raw because
   that is the obvious thing to try. None of those are user error worth an
   outage - base64 contains no whitespace, and a leading `{` is unambiguous, so
   all three can simply be read. */
function decodeSeed(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  // Somebody pasted the backup file itself. That is a perfectly clear intent.
  if (s.startsWith("{")) return JSON.parse(s);
  // Base64 has no whitespace in it, so any that is here was added in transit.
  // Accept base64url too - some tools emit -_ instead of +/.
  const compact = s.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(Buffer.from(compact, "base64").toString("utf8"));
}

function applySeedBackup() {
  const raw = String(process.env.ENT_SEED_BACKUP || "").trim();
  if (!raw) return;
  let file;
  try {
    file = decodeSeed(raw);
  } catch (e) {
    /* Say enough to tell the three likely mistakes apart without printing the
       value, which holds password hashes. The length and the first few
       characters are not secret: every one of these files begins `{"format":1`,
       so base64 of one always starts `eyJmb3JtYXQi`. */
    const compact = raw.replace(/\s+/g, "");
    const looks = raw.startsWith("{") ? "JSON, but it did not parse"
      : /^[A-Za-z0-9+/=_-]+$/.test(compact) ? "base64, but it did not decode to JSON"
      : "neither JSON nor base64";
    console.log(`ENT_SEED_BACKUP is set but could not be read - ignored. Nobody is registered.`);
    console.log(`  It is ${raw.length} characters and looks like ${looks}.`);
    console.log(`  It starts: ${JSON.stringify(raw.slice(0, 12))}`);
    console.log(`  A good value starts "eyJmb3JtYXQi" (base64) or "{\\"format\\":1" (raw JSON).`);
    console.log("  Produce one with: node account_tool.js seed <backup.json>");
    return;
  }
  /* A seed is about the accounts, and trimming a downloaded backup down to just
     those is the obvious thing to do by hand. backup.problem insists on all
     three arrays, so a hand-trimmed file would be refused for "no matches in it"
     - true, and beside the point. Fill in what is missing and let it through;
     the restore endpoint stays strict, because there the file is uploaded whole. */
  if (file && typeof file === "object") {
    if (!Array.isArray(file.matches)) file.matches = [];
    if (!Array.isArray(file.feedback)) file.feedback = [];
  }
  const result = mergeBackup(file);
  if (result.error) {
    console.log(`ENT_SEED_BACKUP ignored: ${result.error}`);
    if (/format/.test(String(result.error))) {
      console.log('  Every backup starts {"format": 1 - check the value was copied whole.');
    }
    return;
  }
  console.log(`ENT_SEED_BACKUP: ${backup.describe(result)}`);
}

const httpsBehind = (req) => String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim() === "https";
function sessionCookie(req, value, maxAgeSeconds) {
  return [`${SESSION_COOKIE}=${value}`, "Path=/", `Max-Age=${maxAgeSeconds}`, "SameSite=Lax", "HttpOnly"]
    .concat(httpsBehind(req) ? ["Secure"] : []).join("; ");
}
const signInHeader = (req, user) => ({
  "Set-Cookie": sessionCookie(req, accounts.signSession(ACCOUNTS, user.id), accounts.SESSION_DAYS * 24 * 60 * 60),
});
const signOutHeader = (req) => ({ "Set-Cookie": sessionCookie(req, "", 0) });

/* Who is signed in on this request, or null. */
function accountOf(req) {
  const raw = readCookies(req)[SESSION_COOKIE];
  const id = accounts.readSession(ACCOUNTS, raw);
  return id ? accounts.byId(ACCOUNTS, id) : null;
}

/* May this request play under this name? A name nobody registered is free, as it
   always was. A registered one needs its owner signed in. */
function nameAllowed(req, name) {
  const owner = accounts.byName(ACCOUNTS, name);
  if (!owner) return { ok: true };
  const me = accountOf(req);
  if (me && me.id === owner.id) return { ok: true, user: me };
  return { ok: false, error: `${owner.name} is a registered player. Sign in as ${owner.name}, or play under another name.` };
}

/* Which browsers have finished games under a name, so registering can tell a
   long-standing player apart from someone claiming a name that is not theirs. */
const holdersOf = (name) => matchlog.nameHolders(MATCHES).get(matchlog.nameKey(name)) || new Set();

/* Where a request came from. X-Forwarded-For is only believed when the host says it
   is behind a proxy that sets it - otherwise anyone could put any address in that
   header and walk straight past the rate limit below. */
const TRUST_PROXY = process.env.TRUST_PROXY === "1" || process.env.TRUST_PROXY === "true";
const whoFrom = (req) => (TRUST_PROXY && String(req.headers["x-forwarded-for"] || "").split(",")[0].trim())
  || (req.socket && req.socket.remoteAddress) || "unknown";

/* Guessing a password should stop being worth the time long before it succeeds.

   Two deliberate choices. It counts per source address, NOT per account: counting
   per account would let anyone lock a player out of their own name by guessing at
   it wrongly a few times, which turns the defence into the attack. And it slows
   attempts down rather than refusing them, because a household behind one router
   shares an address - a hard lockout would take the whole table out because one
   person fumbled their password. Slowing to a few seconds an attempt makes online
   guessing hopeless while never locking anybody out.

   Kept in memory - a restart forgiving an attacker is a fair trade for not writing
   a file on every failed sign-in. */
const attempts = new Map();
const ATTEMPT_WINDOW = 15 * 60 * 1000;
const ATTEMPT_FREE = 8;              // attempts before it starts slowing down
const ATTEMPT_STEP = 750;            // ms added per attempt beyond that
const ATTEMPT_CAP = 5000;            // ...up to this
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
function attemptDelay(key) {
  const a = attempts.get(key);
  if (!a || Date.now() - a.first > ATTEMPT_WINDOW) return 0;
  const over = a.count - ATTEMPT_FREE;
  return over <= 0 ? 0 : Math.min(ATTEMPT_CAP, over * ATTEMPT_STEP);
}
function noteAttempt(key, failed) {
  const now = Date.now();
  if (!failed) return attempts.delete(key);
  const a = attempts.get(key);
  if (!a || now - a.first > ATTEMPT_WINDOW) attempts.set(key, { first: now, count: 1 });
  else a.count += 1;
  if (attempts.size > 5000) attempts.clear();     // never let this grow unbounded
}

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".webmanifest": "application/manifest+json" };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;

  /* How busy the site is. Open to anyone: it is shown on every screen, including
     the join page, where the visitor has no room and no token yet. */
  if (p === "/api/presence") {
    const id = url.searchParams.get("id");
    const me = accountOf(req);
    if (id && (presence.has(id) || presence.size < PRESENCE_MAX)) {
      /* Who this ping is, so the admin panel can say. identityOf is the name
         cookie, which is a convenience and proves nothing - which is exactly why
         a guest is labelled one. */
      const guest = identityOf(req);
      presence.set(id, {
        at: Date.now(),
        name: me ? me.name : ((guest && guest.name) || ""),
        account: me ? me.id : null,
      });
    }
    const { matches, waiting, seated } = countRooms();
    const out = { online: countOnline(), matches, waiting, seated };
    /* Admins get three extra things, and nobody else does: how many accounts are
       registered, how many people have actually finished a game, and who is on the
       site right now.

       The two counts are different numbers on purpose, and showing only the first
       made the pill look broken. Registering is optional - a guest types a name in
       the lobby and plays - so the register can say 2 while the hall of fame lists
       three people. This is read from hallOfFame over the same finished games the
       leaderboard uses, so the pill's figure is literally that board's row count
       and the two can never disagree. */
    if (isAdmin(me)) {
      out.accounts = ACCOUNTS.users.length;
      out.players = matchlog.hallOfFame(matchlog.selectMatches(MATCHES)).length;
      out.who = whoIsOnline();
      /* Never the password, the host or the user - just how it is wired and whether
         the last one got through. */
      out.mail = { mode: MAIL.mode, describes: mailer.describe(MAIL), last: lastResetMail };
    }
    return json(res, out);
  }

  /* Statistics and the hall of fame, drawn from every match the server has run.
     Open like /api/presence: it is shown on every screen and holds nothing private
     beyond the display names players chose for themselves. */
  /* Who the browser says it is, so the join screen can fill the name in. Returns a
     fresh identity (and sets the cookie) on a first visit. */
  if (p === "/api/whoami" && req.method === "GET") {
    const me = identityOf(req);
    return json(res, { id: me.id, name: me.name, returning: !me.fresh && !!me.name },
      200, { "Set-Cookie": identityCookie(req, me.id, me.name) });
  }
  if (p === "/api/whoami" && req.method === "POST") {
    const bd = await body(req);
    const me = rememberName(req, bd.name);
    return json(res, { id: me.id, name: me.name }, 200, me.header);
  }

  /* ---------------------------------------------------------------- accounts */

  /* Everything the sign-in box needs to draw itself: who you are, if anyone. */
  if (p === "/api/account" && req.method === "GET") {
    const me = accountOf(req);
    return json(res, { user: accounts.publicUser(me), minPassword: accounts.MIN_PASSWORD,
      admin: isAdmin(me) });
  }

  /* ---------------------------------------------------------- playtest notes */

  /* Anyone may write in, signed in or not - the people whose opinion is most worth
     having are often the friend who sat down for one game and never registered.
     Rate limited by source address like the sign-in endpoints, because an open POST
     that writes to disk is an open POST that writes to disk. */
  if (p === "/api/feedback" && req.method === "POST") {
    const gate = `feedback:${whoFrom(req)}`;
    const wait = attemptDelay(gate);
    if (wait) await pause(wait);
    const b = await body(req);
    const me = accountOf(req);
    const who = identityOf(req);
    const r = feedback.add(FEEDBACK, {
      kind: b.kind,
      text: b.text,
      rating: b.rating === null || b.rating === undefined || b.rating === "" ? null : Number(b.rating),
      aspects: b.aspects && typeof b.aspects === "object" ? b.aspects : null,
      account: me ? me.name : null,
      name: who && who.name ? who.name : null,
      room: b.room,
      quarter: Number.isFinite(Number(b.quarter)) ? Number(b.quarter) : null,
      where: b.where,
      engine: E.ENGINE_VERSION,
    });
    /* A refused note is the sender's mistake, not an attack: only count the ones
       that were malformed, so a chatty playtester is never slowed down. */
    noteAttempt(gate, !r.ok);
    if (!r.ok) return json(res, { error: r.error }, 400);
    saveFeedback();
    return json(res, { ok: true });
  }

  /* Everything players have written in. Signed-in admins only. */
  if (p === "/api/feedback" && req.method === "GET") {
    const me = accountOf(req);
    if (!isAdmin(me)) return json(res, { error: "Not for you." }, 403);
    return json(res, {
      summary: feedback.summary(FEEDBACK),
      entries: feedback.list(FEEDBACK, { limit: 400 }),
    });
  }

  /* Everything worth keeping, in one file, so it can be taken off a server whose
     disk does not survive a deploy and put back afterwards. Admins only - it holds
     password hashes and the email addresses people gave. */
  if (p === "/api/backup" && req.method === "GET") {
    const me = accountOf(req);
    if (!isAdmin(me)) return json(res, { error: "Not for you." }, 403);
    const file = backup.build({
      accounts: ACCOUNTS, matches: MATCHES, feedback: FEEDBACK, engine: E.ENGINE_VERSION,
    });
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${backup.filename()}"`,
      "Cache-Control": "no-store",
    });
    return res.end(JSON.stringify(file, null, 2));
  }

  /* Putting one back. Adds what is missing and never overwrites what is here, so
     pressing it with the wrong file cannot cost anything. */
  if (p === "/api/restore" && req.method === "POST") {
    const me = accountOf(req);
    if (!isAdmin(me)) return json(res, { error: "Not for you." }, 403);
    const file = await body(req, 64 * 1024 * 1024);
    if (file.__tooBig) return json(res, { error: "That file is larger than this server will accept (64 MB)." }, 413);
    const result = mergeBackup(file);
    if (result.error) return json(res, { error: result.error }, 400);

    const said = backup.describe(result);
    console.log(`restore by ${me.name}: ${said}`);
    return json(res, { ok: true, message: said, added: result.added, skipped: result.skipped,
      takenAt: result.takenAt });
  }

  /* Who is playing right now, by name. Signed-in admins only: a player's name and
     what table they are at is theirs, and the public counters on /api/presence
     deliberately give numbers and nothing else. */
  if (p === "/api/matches" && req.method === "GET") {
    const me = accountOf(req);
    if (!isAdmin(me)) return json(res, { error: "Not for you." }, 403);
    const out = [];
    for (const room of rooms.values()) {
      const st = room.state;
      out.push({
        code: room.code,
        phase: st ? st.phase : "lobby",
        quarter: st ? st.quarter : null,
        startedAt: room.startedAt,
        bots: room.bots,
        personas: room.personas,
        /* Every seat, in seat order, saying which are people and which the server
           is playing. Once a game is running the state is the truth - a player who
           dropped out and was taken over shows as a bot under the name they sat
           down as, which is exactly what you want to see. Before it starts there is
           no state, so the room's own member list is all there is. */
        seats: st
          ? st.players.map((pl) => ({
              name: pl.name, seat: pl.id, human: !!pl.isHuman,
              host: (room.members.find((m) => m.seat === pl.id) || {}).host === true,
            }))
          : room.members.map((m) => ({ name: m.name, seat: m.seat, human: true, host: !!m.host })),
        watchers: (room.spectators || []).map((m) => m.name),
        awaiting: (() => {
          if (!st) return null;
          const id = whoIsAwaited(st);
          if (id === null || id === undefined) return null;
          const pl = st.players.find((q) => q.id === id);
          return pl ? pl.name : null;
        })(),
      });
    }
    out.sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0));
    return json(res, { matches: out, engine: E.ENGINE_VERSION });
  }

  if (p === "/api/register" && req.method === "POST") {
    const b = await body(req);
    const who = identityOf(req);
    const r = await accounts.register(ACCOUNTS, {
      name: b.name, email: b.email, password: b.password,
      question: b.question, answer: b.answer,
      pid: who.id, heldBy: holdersOf(b.name),
    });
    if (r.error) return json(res, { error: r.error }, 400);
    saveAccounts();
    console.log(`account registered: ${r.user.name}`);
    // registering signs you in, and teaches the convenience cookie the same name
    return json(res, { user: accounts.publicUser(r.user) }, 200, {
      "Set-Cookie": [signInHeader(req, r.user)["Set-Cookie"], identityCookie(req, who.id, r.user.name)],
    });
  }

  /* The three questions a player may pick from when they register. */
  if (p === "/api/questions" && req.method === "GET") {
    return json(res, { questions: accounts.QUESTIONS });
  }

  /* Forgotten password, step one: name the account and get its question back.

     This does say whether a name is registered - but the join screen already warns a
     player when the name they typed belongs to somebody, so nothing new is given away.
     Slowed per source address anyway, so it cannot be walked through a word list. */
  if (p === "/api/question" && req.method === "POST") {
    const gate = `question:${whoFrom(req)}`;
    const wait = attemptDelay(gate);
    if (wait) await pause(wait);
    const b = await body(req);
    const r = accounts.questionFor(ACCOUNTS, b.name);
    noteAttempt(gate, !!r.error);
    if (r.error) return json(res, { error: r.error }, 404);
    return json(res, r);
  }

  /* Step two: answer it, and set a new password in the same breath.

     There is no third option where the old password is shown. It is stored as a scrypt
     hash and there is no way back from one - which is exactly why a stolen accounts
     file is not a list of passwords. */
  if (p === "/api/recover" && req.method === "POST") {
    const gate = `recover:${whoFrom(req)}`;
    const wait = attemptDelay(gate);
    if (wait) await pause(wait);
    const b = await body(req);
    const r = await accounts.recoverWithAnswer(ACCOUNTS, {
      name: b.name, answer: b.answer, password: b.password,
    });
    noteAttempt(gate, !!r.error);
    if (r.error) return json(res, { error: r.error }, 400);
    saveAccounts();
    console.log(`password recovered by secret question: ${r.user.name}`);
    const who = identityOf(req);
    return json(res, { user: accounts.publicUser(r.user) }, 200, {
      "Set-Cookie": [signInHeader(req, r.user)["Set-Cookie"], identityCookie(req, who.id, r.user.name)],
    });
  }

  /* Setting or changing the question from inside the account - and the way an account
     registered before questions existed gets one. */
  if (p === "/api/question" && req.method === "PUT") {
    const me = accountOf(req);
    if (!me) return json(res, { error: "Sign in first." }, 401);
    const b = await body(req);
    const r = await accounts.setQuestion(ACCOUNTS, me, {
      current: b.current, question: b.question, answer: b.answer,
    });
    if (r.error) return json(res, { error: r.error }, 400);
    saveAccounts();
    return json(res, { user: accounts.publicUser(r.user) });
  }

  if (p === "/api/login" && req.method === "POST") {
    const b = await body(req);
    const gate = whoFrom(req);
    const wait = attemptDelay(gate);
    if (wait) await pause(wait);
    const r = await accounts.login(ACCOUNTS, { name: b.name, password: b.password });
    noteAttempt(gate, !!r.error);
    if (r.error) return json(res, { error: r.error }, 401);
    saveAccounts();
    const who = identityOf(req);
    return json(res, { user: accounts.publicUser(r.user) }, 200, {
      "Set-Cookie": [signInHeader(req, r.user)["Set-Cookie"], identityCookie(req, who.id, r.user.name)],
    });
  }

  if (p === "/api/logout" && req.method === "POST") {
    return json(res, { ok: true }, 200, signOutHeader(req));
  }

  if (p === "/api/password" && req.method === "POST") {
    const me = accountOf(req);
    if (!me) return json(res, { error: "Sign in first." }, 401);
    const b = await body(req);
    const r = await accounts.changePassword(ACCOUNTS, me, b.current, b.password);
    if (r.error) return json(res, { error: r.error }, 400);
    saveAccounts();
    // a changed password re-signs you in, so an old session elsewhere is not extended
    return json(res, { ok: true }, 200, signInHeader(req, me));
  }

  /* Forgotten password. The answer is the same whether or not the account exists:
     anything else turns this form into a way to ask "does Dids have an account?".
     Whether the mail actually went out is the host's business, and is logged there. */
  if (p === "/api/forgot" && req.method === "POST") {
    const b = await body(req);
    const started = accounts.startReset(ACCOUNTS, b.who);
    if (started) {
      saveAccounts();
      const base = (process.env.PUBLIC_URL || `http://${req.headers.host}`).replace(/\/+$/, "");
      const link = `${base}/?reset=${started.token}`;
      const out = await mailer.send(mailer.resetMessage({
        to: started.user.email, name: started.user.name, link, minutes: accounts.RESET_MINUTES,
      }), MAIL);
      /* Remembered so an admin can see it without reading the service log. Before
         handing the address to strangers, "did the last reset mail actually go?" is
         the question, and a silent failure here is the one that loses a player. */
      lastResetMail = { at: Date.now(), ok: !!out.ok, via: out.via, error: out.ok ? null : String(out.error || "") };
      if (!out.ok) console.error(`reset mail for ${started.user.name} failed (${out.via}): ${out.error}`);
    }
    return json(res, { ok: true, sent: "If there is an account for that, a reset link is on its way." });
  }

  /* Is this link still good? Asked when the page opens with ?reset=..., so it can
     show the new-password form rather than a form that will fail on submit. */
  if (p === "/api/reset" && req.method === "GET") {
    const u = accounts.resetOwner(ACCOUNTS, url.searchParams.get("token"));
    return json(res, { valid: !!u, name: u ? u.name : null });
  }

  if (p === "/api/reset" && req.method === "POST") {
    const b = await body(req);
    const r = await accounts.finishReset(ACCOUNTS, b.token, b.password);
    if (r.error) return json(res, { error: r.error }, 400);
    saveAccounts();
    const who = identityOf(req);
    console.log(`password reset: ${r.user.name}`);
    return json(res, { user: accounts.publicUser(r.user) }, 200, {
      "Set-Cookie": [signInHeader(req, r.user)["Set-Cookie"], identityCookie(req, who.id, r.user.name)],
    });
  }

  /* Is this name already somebody's in the records? The hall of fame is keyed on the
     name typed, so two people answering to "Dan" would pool their scores into one row.
     The lobby asks this while the name is still being typed, and warns before the
     first game rather than after. It is advice, not a lock: there are no accounts,
     and a player who cleared their cookies must still be able to type their own name. */
  if (p === "/api/nickname") {
    const me = identityOf(req);
    const wanted = url.searchParams.get("name") || "";
    const status = matchlog.nickStatus(MATCHES, wanted, me.id);
    /* A registered name is a stronger statement than "somebody has played as this":
       it is not a warning, it is a locked door, and the lobby says so instead. */
    const owner = accounts.byName(ACCOUNTS, wanted);
    const signedIn = accountOf(req);
    status.registered = !!owner;
    status.yours = !!(owner && signedIn && signedIn.id === owner.id);
    if (owner) status.name = owner.name;          // show it spelled the way its owner spells it
    return json(res, status, 200, { "Set-Cookie": identityCookie(req, me.id, me.name) });
  }

  /* The variant catalogue, so the lobby renders whatever the engine actually has
     rather than a copy of the list that can fall out of step with it. */
  if (p === "/api/variants") {
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ variants: E.VARIANTS }));
  }

  if (p === "/api/stats") {
    /* The record book spans every ruleset the game has ever had, and a scoring change
       makes two editions' numbers incomparable. So it can be asked for one edition at a
       time, for standard-rules games only, or for games with more than one person at
       the table. Each answer is cached under the question that produced it. */
    const q = url.searchParams;
    const filter = {
      engine: q.get("engine") || null,
      standard: q.get("standard") === "1",
      people: q.get("people") === "1",
    };
    const key = `${filter.engine || "*"}|${filter.standard ? "s" : ""}|${filter.people ? "p" : ""}`;
    if (!STATS_CACHE) STATS_CACHE = new Map();
    if (!STATS_CACHE.has(key)) STATS_CACHE.set(key, matchlog.summarise(MATCHES, E.PERSONAS, filter));
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify(STATS_CACHE.get(key)));
  }

  if (p === "/api/create" && req.method === "POST") {
    const b = await body(req);
    const allowed = nameAllowed(req, b.name);
    if (!allowed.ok) return json(res, { error: allowed.error }, 403);
    const me = rememberName(req, b.name);
    const room = newRoom(b.name, b.bots, me.id);
    /* Whose seat this is, if they were signed in. The per-room token is still
       what authorises every move; this only lets the owner ASK for that token
       back from another browser. A guest has none, and resumes as before - on
       the same device, with the token their browser is holding. */
    if (allowed.user) room.members[0].account = allowed.user.id;
    return json(res, { code: room.code, token: room.members[0].token, seat: 0 }, 200, me.header);
  }

  if (p === "/api/join" && req.method === "POST") {
    const b = await body(req);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room) return json(res, { error: "No such room." }, 404);
    const allowedJoin = nameAllowed(req, b.name);
    if (!allowedJoin.ok) return json(res, { error: allowedJoin.error }, 403);
    const full = room.members.length + room.bots >= seatsFor(room);
    if (room.state || full) {
      // the seat is gone, but they can still pull up a chair and watch
      const sp = {
        token: token(),
        name: b.name || `Watcher ${(room.spectators || []).length + 1}`,
        seat: SPECTATOR_SEAT_BASE + (room.spectators || []).length,
        spectator: true, host: false,
      };
      room.spectators = room.spectators || [];
      room.spectators.push(sp);
      broadcast(room);
      const meSp = rememberName(req, b.name);
      return json(res, { code: room.code, token: sp.token, seat: sp.seat, spectator: true,
        reason: room.state ? "started" : "full" }, 200, meSp.header);
    }
    const me2 = rememberName(req, b.name);
    const m = { token: token(), name: b.name || `Player ${room.members.length + 1}`, seat: room.members.length, host: false, pid: me2.id };
    if (allowedJoin.user) m.account = allowedJoin.user.id;
    room.members.push(m);
    broadcast(room);
    return json(res, { code: room.code, token: m.token, seat: m.seat }, 200, me2.header);
  }

  if (p === "/api/resume" && req.method === "POST") {
    const b = await body(req);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room) return json(res, { error: "That room no longer exists." }, 404);
    const me = anyMember(room, b.token);
    if (!me) return json(res, { error: "Unknown player." }, 403);
    return json(res, { ok: true, seat: me.seat, name: me.name, host: !!me.host, started: !!room.state });
  }

  /* ---- your games, from any device ----
     A seat is held by a per-room token kept in one browser, which is why
     resuming used to mean "reopen the link on the same device". A signed-in
     player is a different case: the account IS the proof of who they are, so
     they can ask for their own seat back anywhere, and can see every game they
     are in at once rather than one saved room at a time. */
  if (p === "/api/mygames") {
    const me = accountOf(req);
    if (!me) return json(res, { games: [], signedIn: false });
    const mine = [];
    for (const room of rooms.values()) {
      const seat = (room.members || []).find((m) => m.account === me.id);
      if (!seat) continue;
      const st = room.state;
      mine.push({
        code: room.code,
        seat: seat.seat,
        name: seat.name,
        host: !!seat.host,
        started: !!st,
        quarter: st ? st.quarter : null,
        phase: st ? st.phase : "lobby",
        yourTurn: st ? awaitingSeat(st) === seat.seat : false,
        players: (room.members || []).map((m) => m.name),
        humans: (room.members || []).length,
        lastActive: livegames.lastActive(room),
        retiresAt: livegames.lastActive(room) + livegames.KEEP_MS,
      });
    }
    mine.sort((a2, b2) => (b2.lastActive || 0) - (a2.lastActive || 0));
    return json(res, { games: mine, signedIn: true, idleHours: Math.round(livegames.KEEP_MS / 3600000) });
  }

  /* Hand a signed-in player the token for their own seat. This is the whole of
     "log in anywhere": the token is not new, so the device that already had it
     keeps working - it is the same person either way. */
  if (p === "/api/claim" && req.method === "POST") {
    const b = await body(req);
    const me = accountOf(req);
    if (!me) return json(res, { error: "Sign in to pick a game up on another device." }, 403);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room) return json(res, { error: "That room no longer exists." }, 404);
    const seat = (room.members || []).find((m) => m.account === me.id);
    if (!seat) return json(res, { error: "You do not have a seat at that table." }, 403);
    return json(res, { code: room.code, token: seat.token, seat: seat.seat, name: seat.name,
      host: !!seat.host, started: !!room.state });
  }

  if (p === "/api/leave" && req.method === "POST") {
    const b = await body(req);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room) return json(res, { ok: true });
    /* A WATCHER CAN ALWAYS LEAVE, and until now could not: this only ever looked
       in room.members, so a spectator's token never matched, the call answered
       "ok" and did nothing at all. They stayed on the watchers list for everyone
       else for as long as the room lived. A watcher holds no seat and owes the
       table nothing, so there is no reason to keep them. */
    const sp = (room.spectators || []).findIndex((m) => m.token === b.token);
    if (sp >= 0) {
      room.spectators.splice(sp, 1);
      broadcast(room);
      return json(res, { ok: true, wasWatching: true });
    }

    const i = room.members.findIndex((m) => m.token === b.token);
    if (i < 0) return json(res, { ok: true });
    // Only allow tidying up before the game starts; mid-game a player must be able
    // to come back, so their seat is kept and only the local session is cleared.
    if (!room.state) {
      room.members.splice(i, 1);
      room.members.forEach((m, k) => { m.seat = k; });
      if (!room.members.length) rooms.delete(room.code);
      else { room.members[0].host = true; broadcast(room); }
    }
    return json(res, { ok: true });
  }

  if (p === "/api/chat" && req.method === "POST") {
    const b = await body(req);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room) return json(res, { error: "No such room." }, 404);
    const me = anyMember(room, b.token);
    if (!me) return json(res, { error: "Unknown player." }, 403);
    const raw = typeof b.text === "string" ? b.text.trim() : "";
    if (!raw) return json(res, { ok: true });
    room.chat.push({
      id: crypto.randomBytes(6).toString("hex"),
      seat: me.seat, name: me.name,
      text: raw.slice(0, 400),          // keep messages short; the panel is small
      t: Date.now(),
    });
    if (room.chat.length > 200) room.chat.shift();
    broadcast(room);
    return json(res, { ok: true });
  }

  /* ---- voice: the server only relays WebRTC handshakes, never audio ----
     Audio flows peer to peer. Each member has a small inbox that the browser drains
     while a call is running. */
  if (p === "/api/signal" && req.method === "POST") {
    const b = await body(req);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room) return json(res, { error: "No such room." }, 404);
    const me = anyMember(room, b.token);
    if (!me) return json(res, { error: "Unknown player." }, 403);
    if (b.type === "join" || b.type === "leave") {
      me.voice = b.type === "join";
      // tell everyone else who is on the call now
      [...room.members, ...(room.spectators || [])].forEach((m) => {
        if (m === me) return;
        m.inbox = m.inbox || [];
        m.inbox.push({ kind: "presence", from: me.seat, name: me.name, on: me.voice });
      });
      return json(res, { ok: true, peers: [...room.members, ...(room.spectators || [])].filter((m) => m.voice && m !== me).map((m) => ({ seat: m.seat, name: m.name })) });
    }
    const target = [...room.members, ...(room.spectators || [])].find((m) => m.seat === (b.to | 0));
    if (!target) return json(res, { error: "No such player." }, 404);
    target.inbox = target.inbox || [];
    target.inbox.push({ kind: b.kind, from: me.seat, name: me.name, payload: b.payload });
    /* The cap used to be 60 with a plain shift(), which threw away the OLDEST
       message. The oldest message is the offer - the one thing a call cannot be
       set up without. A six-seat table gathers candidates from five peers at
       once and goes past sixty easily, so the overflow that was meant to protect
       the server was quietly cutting the handshake off at the knees instead.
       Candidates are the disposable ones: ICE keeps trying the rest. */
    if (target.inbox.length > 240) {
      const i = target.inbox.findIndex((m) => m.kind === "ice");
      target.inbox.splice(i === -1 ? 0 : i, 1);
    }
    return json(res, { ok: true });
  }

  /* Which STUN and TURN servers this browser may use. Behind a room token
     because a TURN credential costs the host bandwidth, and there is no reason
     to hand one to a passer-by who is not at a table. */
  if (p === "/api/ice") {
    const room = rooms.get((url.searchParams.get("code") || "").toUpperCase());
    if (!room) return json(res, { error: "No such room." }, 404);
    const me = anyMember(room, url.searchParams.get("token"));
    if (!me) return json(res, { error: "Unknown player." }, 403);
    const cfg = await iceconfig.resolve(process.env, me.name);
    return json(res, { iceServers: cfg.iceServers, relay: cfg.relay });
  }

  if (p === "/api/signals") {
    const room = rooms.get((url.searchParams.get("code") || "").toUpperCase());
    if (!room) return json(res, { error: "No such room." }, 404);
    const me = anyMember(room, url.searchParams.get("token"));
    if (!me) return json(res, { error: "Unknown player." }, 403);
    const mail = me.inbox || [];
    me.inbox = [];
    return json(res, {
      mail,
      peers: [...room.members, ...(room.spectators || [])].filter((m) => m.voice && m !== me).map((m) => ({ seat: m.seat, name: m.name })),
    });
  }

  if (p === "/api/rematch" && req.method === "POST") {
    const b = await body(req);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room) return json(res, { error: "No such room." }, 404);
    const me = room.members.find((m) => m.token === b.token);
    if (!me || !me.host) return json(res, { error: "Only the host can start a rematch." }, 403);
    // Keep the same people and seats; just clear the finished game so everyone lands
    // back in the waiting room ready to go again.
    room.state = null;
    room.rng = null;
    room.logs = [];
    room.recorded = false;
    room.startedAt = null;
    room.members.forEach((m) => { m.replaced = false; });
    broadcast(room);
    return json(res, { ok: true });
  }

  if (p === "/api/kick" && req.method === "POST") {
    const b = await body(req);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room) return json(res, { error: "No such room." }, 404);
    const host = room.members.find((m) => m.token === b.token);
    if (!host || !host.host) return json(res, { error: "Only the host can do that." }, 403);
    const target = room.members.find((m) => m.seat === (b.seat | 0));
    if (!target) return json(res, { error: "No such player." }, 404);
    if (target.host) return json(res, { error: "The host cannot remove themselves." }, 400);
    if (!room.state) {
      // still in the lobby: drop them and renumber the seats
      room.members = room.members.filter((m) => m !== target);
      room.members.forEach((m, k) => { m.seat = k; });
      broadcast(room);
      return json(res, { ok: true, removed: true });
    }
    // mid-game: a bot takes the seat over so play can continue
    if (!convertToBot(room, target.seat)) return json(res, { error: "That seat is already a bot." }, 400);
    target.replaced = true;
    broadcast(room);
    return json(res, { ok: true, replaced: true });
  }

  if (p === "/api/options" && req.method === "POST") {
    const b = await body(req);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room) return json(res, { error: "No such room." }, 404);
    const me = room.members.find((m) => m.token === b.token);
    if (!me || !me.host) return json(res, { error: "Only the host can change the setup." }, 403);
    if (room.state) return json(res, { error: "The game has already started." }, 409);
    if (typeof b.personas === "boolean") room.personas = b.personas;
    /* Merge rather than replace: a caller that names one variant should not
       silently switch the others off, and normalise still drops anything the
       engine does not recognise. */
    if (b.variants && typeof b.variants === "object") {
      room.variants = E.normaliseVariants({ ...room.variants, ...b.variants });
    }
    if (typeof b.bots === "number") room.bots = clampBots(b.bots, room.members.length, room);
    /* Turning the beginner game ON after the bots are set has to take the table
       back down to four, or the host sees five seats and the start is refused
       with no obvious reason why. Re-clamped against whatever the variants now
       say, whichever order the two arrived in. */
    room.bots = clampBots(room.bots, room.members.length, room);
    broadcast(room);
    return json(res, { ok: true });
  }

  if (p === "/api/start" && req.method === "POST") {
    const b = await body(req);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room) return json(res, { error: "No such room." }, 404);
    const me = room.members.find((m) => m.token === b.token);
    if (!me || !me.host) return json(res, { error: "Only the host can start." }, 403);
    if (room.state) return json(res, { error: "Already started." }, 409);
    if (room.members.length + room.bots < 2) return json(res, { error: "Need at least 2 players (add a bot or another human)." }, 400);
    const cap = seatsFor(room);
    if (room.members.length + room.bots > cap) return json(res, { error: `A table seats ${cap}. Remove a bot or a player.` }, 400);
    const seed = Math.floor(Math.random() * 1e9);
    room.state = E.initGame(room.bots, seed, room.members.map((m) => m.name), undefined, room.personas, room.variants);
    room.rng = seededRng(seed + 777);
    room.startedAt = Date.now();
    room.recorded = false;
    room.logs = [{ msg: `Game started: ${room.members.length} human${room.members.length > 1 ? "s" : ""}, ${room.bots} bot${room.bots === 1 ? "" : "s"}.`, pid: null }];
    pump(room);
    broadcast(room);
    return json(res, { ok: true });
  }

  if (p === "/api/action" && req.method === "POST") {
    const b = await body(req);
    const room = rooms.get((b.code || "").toUpperCase());
    if (!room || !room.state) return json(res, { error: "No active game." }, 404);
    const me = room.members.find((m) => m.token === b.token);
    if (!me) {
      const sp = (room.spectators || []).find((m) => m.token === b.token);
      if (sp) return json(res, { error: "You are watching this game, not playing it." }, 403);
      return json(res, { error: "Unknown player." }, 403);
    }
    const r = applyAction(room, me.seat, b.action, b.data);
    if (r.error) return json(res, r, 400);
    broadcast(room);
    return json(res, { ok: true });
  }

  if (p === "/api/debug") {
    const room = rooms.get((url.searchParams.get("code") || "").toUpperCase());
    if (!room || !room.state) return json(res, { error: "no game" }, 404);
    const st = room.state;
    return json(res, {
      phase: st.phase, quarter: st.quarter,
      awaiting: st.awaitingPlayerId,
      planning0: st.planningQueue ? st.planningQueue[0] : null,
      pending: st.pendingHumanAction ? { pid: st.pendingHumanAction.playerId, track: st.pendingHumanAction.track, n: st.pendingHumanAction.actionsRemaining } : null,
      deliveringBizId: st.deliveringBizId || null,
      delQueue: st.delQueue || [], liqQueue: st.liqQueue || [], repayQueue: st.repayQueue || [],
      players: st.players.map((pl) => ({ id: pl.id, name: pl.name, h: pl.isHuman })),
      turnOrder: st.turnOrder,
    });
  }

  /* Some proxies and tunnels buffer or block text/event-stream, which would leave a
     player stuck forever waiting for a push. Clients therefore also poll this, sending
     the last version they saw; unchanged rooms return a tiny response. */
  if (p === "/api/state") {
    const room = rooms.get((url.searchParams.get("code") || "").toUpperCase());
    if (!room) return json(res, { error: "No such room." }, 404);
    const me = anyMember(room, url.searchParams.get("token"));
    if (!me) return json(res, { error: "Unknown player." }, 403);
    const since = parseInt(url.searchParams.get("since") || "-1", 10);
    if ((room.version || 0) <= since) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(`{"unchanged":true,"v":${room.version || 0}}`);
    }
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(payloadFor(room));
  }

  if (p === "/api/stream") {
    const room = rooms.get((url.searchParams.get("code") || "").toUpperCase());
    if (!room) { res.writeHead(404); return res.end(); }
    const me = anyMember(room, url.searchParams.get("token"));
    if (!me) { res.writeHead(403); return res.end(); }
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive", "X-Accel-Buffering": "no" });
    res.write(`data: {"type":"hello","seat":${me.seat}}\n\n`);
    room.clients.add(res);
    const ka = setInterval(() => { try { res.write(": keepalive\n\n"); } catch (_) {} }, 20000);
    req.on("close", () => { clearInterval(ka); room.clients.delete(res); });
    /* The new client needs the current state, but attaching is not playing - see
       broadcast(). This is the one caller that must not count as activity. */
    broadcast(room, { activity: false });
    return;
  }

  /* ---- static files ----
     These went out with NO cache headers at all, which does not mean "do not
     cache" - it means the browser guesses, and a phone will happily keep serving
     a page it fetched days ago. So a deploy could leave somebody running the old
     page against the new server for as long as their browser felt like it, which
     is what the "older game rules" banner was actually reporting.

     `no-cache` is the fix and is not the same as `no-store`: the copy is still
     kept, but the browser must ask before using it. With an ETag that question
     is answered by a 304 carrying no body, so nothing is re-downloaded until it
     genuinely changes - and a deploy is picked up on the next load, every time. */
  let file = p === "/" ? "/online.html" : p;
  const fp = path.join(ROOT, path.normalize(file).replace(/^(\.\.[/\\])+/, ""));
  fs.stat(fp, (statErr, st) => {
    if (statErr || !st.isFile()) { res.writeHead(404); return res.end("Not found"); }
    const etag = `W/"${st.size.toString(16)}-${st.mtimeMs.toString(36)}"`;
    const headers = {
      "Content-Type": MIME[path.extname(fp)] || "application/octet-stream",
      "Cache-Control": "no-cache",
      ETag: etag,
    };
    if (req.headers["if-none-match"] === etag) { res.writeHead(304, headers); return res.end(); }
    fs.readFile(fp, (err, data) => {
      if (err) { res.writeHead(404); return res.end("Not found"); }
      res.writeHead(200, headers);
      res.end(data);
    });
  });
});

server.listen(PORT, () => {
  console.log(`Entrepreneurs server on http://localhost:${PORT}`);
  console.log(`Rules engine ${E.ENGINE_VERSION} (loaded from EntrepreneursGame.jsx)`);
  console.log(`Mail: ${mailer.describe(MAIL)}`);
  /* What a player will actually be asked to click. Without PUBLIC_URL this is
     guessed from each request and goes out as http://, which works only because the
     host redirects - and there is nothing in the log to tell you that is happening
     until somebody reports a link that looks wrong. */
  console.log(`Reset links: ${process.env.PUBLIC_URL
    ? `${String(process.env.PUBLIC_URL).replace(/\/+$/, "")}/?reset=...`
    : "built from each request as http://<host>/?reset=... - set PUBLIC_URL to your https address"}`);
  console.log(`Voice: ${iceconfig.plan(process.env)}`);
  console.log(`Backup store: ${remotestore.describe(process.env)}`);
  console.log(`Admins: ${[...ADMINS].join(", ") || "(none)"} - set ENT_ADMINS to change`);
  console.log("");
  /* Before the count is printed, so the report below reflects what was seeded
     rather than what the wiped disk happened to hold. */
  applySeedBackup();

  /* Pull the durable copy back. This is what makes the wipe harmless: the data
     directory this deploy left behind is empty, and everything that was in it
     is in the store. It merges rather than replaces, so a copy that is a few
     minutes stale cannot undo anything already here - including whatever
     ENT_SEED_BACKUP just seeded.

     Deliberately not awaited before the server starts listening: a slow GitHub
     should delay the hall of fame, never the health check. */
  /* A room restored across a restart may carry duplicate business ids - the engine's
     counter started over while the room's ids did not, and every launch after that
     minted a number already on the board. Renumber before anyone acts on it. */
  function repairRoomIds(room) {
    if (!room || !room.state) return;
    const n = E.repairBizIds(room.state);
    if (n) console.log(`room ${room.code}: renumbered ${n} business id${n === 1 ? "" : "s"} that collided after a restart`);
  }
  if (remotestore.configured()) {
    (async () => {
      const file = await remotestore.load();
      if (!file) { console.log("Backup store: nothing to restore yet."); return; }
      let result;
      restoringFromStore = true;
      try { result = mergeBackup(file); } catch (e) {
        restoringFromStore = false;
        console.error(`Backup store: ${e.message}`); return;
      }
      if (result.error) {
        restoringFromStore = false;
        console.error(`Backup store: ${result.error}`); return;
      }
      console.log(`Backup store: ${backup.describe(result)}`);
      /* Only write back if THIS server holds something the store does not - a
         game that finished in the seconds before the last restart, say. On an
         ordinary wake the store is already the fuller copy and there is nothing
         to say, and this instance sleeps after fifteen idle minutes, so an
         unconditional save here would commit several times a day for nothing. */
      /* Games in progress the store was holding. Revived the same way the boot
         file is, and never on top of a room already here. */
      for (const saved of result.newRooms || []) {
        try {
          const room = livegames.unpack(saved, seededRng);
          repairRoomIds(room);
          if (livegames.worthKeeping(room)) rooms.set(room.code, room);
        } catch (e) { console.error(`could not revive room ${saved && saved.code}: ${e.message}`); }
      }
      if ((result.newRooms || []).length) saveGamesSoon();
      /* Only now: reviving the rooms goes through saveGamesSoon, which schedules
         a durable save, and writing back what we have just read is the pointless
         write this whole guard exists to stop. */
      restoringFromStore = false;

      const had = file.counts || {};
      const liveRooms = [...rooms.values()].filter((r) => livegames.worthKeeping(r)).length;
      const ahead = MATCHES.length > (had.matches || 0)
        || ACCOUNTS.users.length > (had.accounts || 0)
        || (FEEDBACK.entries || []).length > (had.feedback || 0)
        || liveRooms > (had.rooms || 0);
      if (ahead) {
        console.log("Backup store: this server is ahead of the store - writing it back.");
        scheduleRemoteSave();
      }
    })();
  }

  /* Say what survived the last restart. An empty store here is the only warning
     anybody gets before a player discovers their account is gone. */
  datadir.report({
    accounts: [accounts.DEFAULT_FILE, ACCOUNTS.users.length],
    matches: [matchlog.DEFAULT_FILE, MATCHES.length],
    feedback: [feedback.DEFAULT_FILE, (FEEDBACK.entries || []).length],
    games: [GAMES_FILE, rooms.size],
  });

  /* Games in progress, picked up where the last run left them. */
  const resumed = livegames.load(GAMES_FILE, seededRng);
  for (const room of resumed) { repairRoomIds(room); rooms.set(room.code, room); }
  if (resumed.length) {
    const live = resumed.filter((r) => r.state).length;
    console.log(`Resumed ${resumed.length} room${resumed.length === 1 ? "" : "s"} `
      + `(${live} game${live === 1 ? "" : "s"} in progress). Players rejoin with the link they already have.`);
    for (const room of resumed) {
      const seats = room.members.map((m) => m.name).join(", ");
      console.log(`  ${room.code}  ${room.state ? `Q${room.state.quarter}` : "lobby"}  ${seats}`);
    }
    console.log("");
  }

  /* Retire whatever went quiet while the server was down, then keep sweeping. */
  const retired = retireIdleRooms();
  if (retired) console.log(`Retired ${retired} idle room${retired === 1 ? "" : "s"}.\n`);
  setInterval(retireIdleRooms, RETIRE_EVERY).unref();
});

/* A deploy stops the process with SIGTERM. Write the games down before going, so
   the last few seconds of play are not the ones that get lost. */
let leaving = false;
function shutdown(signal) {
  if (leaving) return;
  leaving = true;
  const n = saveGamesNow();
  console.log(`\n${signal}: saved ${n < 0 ? "no" : n} room${n === 1 ? "" : "s"} in progress. Stopping.`);
  /* A deploy sends SIGTERM. Anything the debounce was still holding is written
     now, or it is the thing that gets lost - which is the whole point of this. */
  const flush = remoteDirty || remoteTimer
    ? saveRemoteNow().then(() => console.log("Backup store: flushed on the way out.")).catch(() => {})
    : Promise.resolve();
  flush.then(() => server.close(() => process.exit(0)));
  /* Open SSE connections never end on their own, so do not wait on them forever. */
  setTimeout(() => process.exit(0), 8000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
