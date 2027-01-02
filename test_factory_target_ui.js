/* Manufacturing's owner names a market at every Revenue - as a real prompt, online.

   test_abilities.js proves the rule. This proves the part a player meets: a real room over
   HTTP, driven until the human seat's factory reaches Revenue and the game stops in the
   factoryTarget phase - then a browser on that seat picks an industry and the price falls.

   Run the server first, then: node test_factory_target_ui.js */
const { chromium } = require("playwright-core");
const { dismissDialog } = require("./testkit");
const BASE = process.env.BASE || "http://localhost:3000";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const post = async (p, b) => {
  const r = await fetch(BASE + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
  return { status: r.status, body: await r.json().catch(() => ({})) };
};
const getView = async (code, token) =>
  (await (await fetch(`${BASE}/api/state?code=${code}&token=${token}&since=-1`, { cache: "no-store" })).json());
const getState = async (code, token) => (await getView(code, token)).state;

async function freshRoom(maxTries = 40) {
  for (let i = 0; i < maxTries; i++) {
    const c = await post("/api/create", { name: "Doc", bots: 2 });
    const { code, token } = c.body;
    await post("/api/options", { code, token, personas: true });
    await post("/api/start", { code, token });
    const st = await getState(code, token);
    if (st) return { code, token, tries: i + 1 };
  }
  return null;
}

/* Seat 0 towards a Manufacturing company that produces: draft UT, buy land, build. Stops
   the moment the server is waiting on seat 0 in the factoryTarget phase. */
async function driveToPrompt(code, token, maxSteps = 4000) {
  const act = (action, data) => post("/api/action", { code, token, action, data });
  for (let step = 0; step < maxSteps; step++) {
    const st = await getState(code, token);
    if (!st || st.phase === "gameover") return { st, reached: false, why: "game ended" };
    const me = st.players[0];
    if (st.phase === "factoryTarget" && st.awaitingPlayerId === 0) return { st, reached: true };
    if (st.phase === "supplyChain" && st.awaitingPlayerId === 0) { await act("supplyChain", { ind: st.players[0].persona === "gov_rel" ? "concession:off" : "skip" }); continue; }

    if (st.phase === "drafting" && st.awaitingPlayerId === 0) {
      await act("draft", { ind: st.decks.MA.length ? "MA" : Object.keys(st.decks).find((i) => st.decks[i].length) });
    } else if (st.phase === "planning" && st.planningQueue[0] === 0) {
      const haveMa = me.hand.some((b) => b.ind === "MA");
      const wantCash = me.cash < 30;
      const order = !haveMa ? ["rd", "ma", "raise_capital"]
        : wantCash ? ["raise_capital", "ma", "rd"] : ["ma", "raise_capital", "rd"];
      const track = order.find((t) => st.tracks[t].some((x) => x === null)) || "raise_capital";
      await act("plan", { track });
    } else if (st.phase === "resolving" && st.pendingHumanAction && st.pendingHumanAction.playerId === 0) {
      const ent = st.pendingHumanAction;
      const ownedFree = Object.entries(st.board.owner).filter(([k, v]) => v === 0 && !(k in st.board.occupiedBy)).map(([k]) => k);
      const maIdx = me.hand.findIndex((b) => b.ind === "MA" && me.cash >= b.setup);
      let r = null;
      if (ent.track === "ma" && maIdx >= 0 && ownedFree.length) r = await act("act", { type: "launch", index: maIdx, footprint: [ownedFree[0]] });
      if ((!r || r.status !== 200) && ent.track === "ma") {
        const free = Object.keys(st.board.graph).find((k) => !(k in st.board.owner));
        if (free) r = await act("act", { type: "buyPlot", plot: free });
      }
      if ((!r || r.status !== 200) && ent.track === "rd" && me.hand.length < 5) r = await act("act", { type: "research", ind: "MA" });
      if ((!r || r.status !== 200) && ent.track === "raise_capital") r = await act("act", { type: "loan" });
      if (!r || r.status !== 200) await act("act", { type: "pass" });
    } else if (st.phase === "delivering" && st.awaitingPlayerId === 0) {
      await act("skipDelivery", {});
    } else if (st.phase === "liquidating" && st.awaitingPlayerId === 0) {
      await act("liquidateDone", {});
    } else if (st.phase === "repayingLoans" && st.awaitingPlayerId === 0) {
      await act("repayDone", {});
    } else if (st.phase === "placingLH" && st.turnOrder[0] === 0) {
      /* One plot is the whole placement - hubs on roads are gone. */
      let placed = false;
      for (const a of Object.keys(st.board.graph)) {
        if ((await act("placeLH", { a, b: null })).status === 200) { placed = true; break; }
      }
      if (!placed) return { st, reached: false, why: "no legal hub placement" };
    } else {
      await sleep(25);
    }
  }
  return { reached: false, why: "ran out of steps" };
}

(async () => {
  let failures = 0;
  const check = (label, cond) => { console.log(`${cond ? "  ok  " : " FAIL "} ${label}`); if (!cond) failures++; };

  let room = null, out = { reached: false, why: "not tried" };
  for (let attempt = 0; attempt < 60 && !out.reached; attempt++) {
    room = await freshRoom();
    if (!room) { console.log("could not open a room - giving up"); process.exit(1); }
    console.log(`room ${room.code}: open`);
    out = await driveToPrompt(room.code, room.token);
    if (!out.reached) console.log(`  that game never asked (${out.why}) - dealing another`);
  }
  if (!out.reached) { console.log(`never reached the question in 60 rooms: ${out.why}`); process.exit(1); }
  const { st } = out;
  console.log(`Q${st.quarter}: the server is waiting on seat 0 in the factoryTarget phase`);
  check("seat 0 has a Manufacturing company", st.players[0].businesses.some((b) => b.bp.ind === "MA"));

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/opt/pw-browsers/chromium" });
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 } });
  await ctx.addInitScript(([code, token]) => {
    localStorage.setItem("entrepreneurs_session", JSON.stringify({ code, token, seat: 0, host: true, name: "Doc" }));
    localStorage.setItem("entrepreneurs_tutorial_seen", "1");
  }, [room.code, room.token]);
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(BASE, { waitUntil: "domcontentloaded" });

  const opts = page.locator('[data-panel="factory-target"] [data-target]');
  let seen = 0;
  for (let i = 0; i < 80 && !seen; i++) { await dismissDialog(page); seen = await opts.count(); if (!seen) await sleep(250); }
  check("the page asks, with at least one industry and the choice of none", seen >= 2);
  check("a wrong answer is refused", (await post("/api/action", { code: room.code, token: room.token, action: "factoryTarget", data: { targets: { [st.players[0].businesses.find((b) => b.bp.ind === "MA").id]: "XX" } } })).status !== 200);
  const ind = await opts.last().getAttribute("data-target");
  await opts.last().click();
  await page.getByRole("button", { name: "Collect Revenue" }).click();
  await sleep(1200);
  const view = await getView(room.code, room.token), after = view.state;
  check(`the server sold into ${ind} and its price fell`, (view.logs || []).some((l) => String(l.msg || "").includes(`extra goods into ${ind}`)));
  check("and moved on from the question", !(after.phase === "factoryTarget" && after.awaitingPlayerId === 0));
  check("no page errors", errs.length === 0);
  if (errs.length) console.log(errs.slice(0, 3));

  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed\n` : "\nall checks passed\n");
  process.exit(failures ? 1 : 0);
})();
