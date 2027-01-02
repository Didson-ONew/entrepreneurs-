/* The six abilities, the two new personas and the closed company, as Didson set them on
   1 January 2027. Each check is one sentence of the rulebook.

   Run: node test_abilities.js
*/
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "EntrepreneursGame.jsx"), "utf8");
const box = {};
const sb = { console, Math, Set, Map, Object, Array, JSON, String, Number, box };
vm.createContext(sb);
vm.runInContext(src.slice(0, src.indexOf("/* ============================== REACT UI ============================== */"))
  .replace(/^\s*(import|export)\s.*$/gm, "") + `
  box.E = { initGame, mulberry32, byId, doLaunch, doUpgrade, canMoveHub, bestHubMove, lhPlaceable, freeSpaces, plotIsGap, factoryDeals, factoryDeal, setFactoryDeal, chooseFactoryTargets, continueProduction, bandRevenue, doBuyPlot, doReclaim, sellCompany, BP_DATA,
    newBusiness, orthOf, plotFree, plotIsGap, gapsBeside, wingPlots, plotBuyable, lhPlaceable, businessCanProduce, bizPotBill,
    quarterBill, runProduction, runBandRevenue, runHotelTrade, runB2B, hotelTrade, techClients, bandIcons, bandPrice, price,
    reachableDistricts, lhDistricts, footprintDistricts, branchPlotsOf, branchOptions, upgradeBlockedReason, launchBlockedReason,
    discsFree, plotValue, plotRentRate, epTotal, activeBiz, SCALING };`, sb);
const E = box.E;
let fails = 0;
const check = (l, ok, d) => { if (!ok) fails++; console.log(`${ok ? "  ok  " : " FAIL "} ${l}${d ? `  [${d}]` : ""}`); };
const section = (t) => console.log(`\n${t}`);
const quiet = () => {};
const game = (seed, variants) => {
  const st = E.initGame(2, seed, ["You"], undefined, false, variants);
  st.players.forEach((p) => { p.isHuman = false; p.cash = 1000; p.hand = []; });
  st.board.lhPlots = [];
  return st;
};
const card = (ind, lvl) => E.BP_DATA.find((b) => b.ind === ind && b.lvl === lvl);
/* Put a company straight onto the board, owned ground and all. */
function stand(st, p, ind, lvl, plots, own = true) {
  const b = E.newBusiness(card(ind, Math.min(3, lvl)), plots, st.quarter, st);
  b.level = lvl; b.scored = true; b.levels = null;
  plots.forEach((k) => { if (own) st.board.owner[k] = p.id; st.board.occupiedBy[k] = b.id; });
  p.businesses.push(b);
  return b;
}
const dOf = (st, k) => { const c = st.board.cellOf[k]; return `${c.r},${c.c}`; };
const plots = (st) => Object.keys(st.board.graph);
const touch = (a, b) => { const [r, c] = a.split(",").map(Number), [s, d] = b.split(",").map(Number); return Math.abs(r - s) + Math.abs(c - d) === 1; };

section("Retail: a branch per level, or no launch and no upgrade");
{
  const st = game(3), me = st.players[0], rival = st.players[1];
  const home = plots(st)[0]; st.board.owner[home] = me.id;
  const bp = card("RE", 1); me.hand = [bp];
  const next = plots(st).filter((k) => touch(dOf(st, k), dOf(st, home)));
  const far = plots(st).find((k) => dOf(st, k) !== dOf(st, home) && !touch(dOf(st, k), dOf(st, home)));
  st.board.owner[far] = me.id; st.board.owner[next[0]] = rival.id;
  check("a plot that is not next door is refused", !E.doLaunch(st, me, bp, E.mulberry32(1), quiet, [home], [far]));
  check("an empty plot nobody owns is refused", !E.doLaunch(st, me, bp, E.mulberry32(1), quiet, [home], [next[1]]));
  const free = E.discsFree(st, me);
  check("a rival's empty plot next door will do", E.doLaunch(st, me, bp, E.mulberry32(1), quiet, [home], [next[0]]));
  const b = me.businesses[0];
  check("it costs a disc for the company and one for the branch", E.discsFree(st, me) === free - 2, `${free} -> ${E.discsFree(st, me)}`);
  check("it sells in both districts and no other", [...E.reachableDistricts(st, b)].sort().join() === [dOf(st, home), dOf(st, next[0])].sort().join());
  rival.cash = 0; E.runProduction(st, quiet);
  check("and the branch pays its landlord rent", rival.cash === E.plotRentRate(st, next[0]), `$${rival.cash}`);
  const loans = me.discsInBank; me.discsInBank += E.discsFree(st, me);
  check("with no disc left the upgrade is refused", !E.doUpgrade(st, me, b, E.mulberry32(1), quiet) && /disc/.test(E.upgradeBlockedReason(st, me, b).k));
  me.discsInBank = loans;
  const dk = (k) => k.split(",").slice(0, 2).join(",");
  const gap = E.freeSpaces(st.board).find((k) => ![dOf(st, home), dOf(st, next[0])].includes(dk(k)) && touch(dk(k), dOf(st, next[0])));
  const bill = E.quarterBill(st, me) - E.bizPotBill(st, b), had = E.discsFree(st, me);
  check("a space with no plot will do for the next one", E.doUpgrade(st, me, b, E.mulberry32(1), quiet, undefined, undefined, [gap]) && E.branchPlotsOf(st.board, b).includes(gap));
  check("it still takes a disc", E.discsFree(st, me) === had - 1);
  check("and costs no rent", E.quarterBill(st, me) - E.bizPotBill(st, b) === bill, `$${E.quarterBill(st, me) - E.bizPotBill(st, b)}`);
  check("the chain sells there", E.reachableDistricts(st, b).has(dk(gap)));
  check("the space can never be bought", !E.plotBuyable(st.board, gap));
  E.sellCompany(st, me, b, true);
  check("in distress the branches come off the board", E.branchPlotsOf(st.board, b).length === 0 && !(gap in st.board.occupiedBy));
}

section("Hospitality: its level x the level of every structure round it, once Revenue is paid");
{
  const st = game(5), me = st.players[0], rival = st.players[1];
  const home = plots(st).find((k) => E.orthOf(st.board, k).length >= 3);
  const [a, b, c] = E.orthOf(st.board, home);
  const ho = stand(st, me, "HO", 1, [home]);
  const te = stand(st, rival, "TE", 1, [a]); stand(st, me, "UT", 1, [b]); st.board.lhPlots.push(c);
  const t = E.hotelTrade(st, me, ho);
  check("Level 1: $2 for a hub, $1 for a rival's Level 1, nothing for your own", t.total === 3 && t.hubs === 2 && t.own === 1, `$${t.total}`);
  me.cash = 0; rival.cash = 100; E.runHotelTrade(st, quiet);
  check("the bank pays for the hub and the rival for the building", me.cash === 3 && rival.cash === 99, `$${me.cash}, $${rival.cash}`);
  te.level = 3; me.cash = 0; rival.cash = 2; E.runHotelTrade(st, quiet);
  check("a rival who is short pays what they have", me.cash === 4 && rival.cash === 0);
  rival.businesses[0].distressed = true;
  check("a shell in the bank pays nothing", E.hotelTrade(st, me, ho).total === 2);
  rival.businesses[0].distressed = false;
  st.board.lhPlots = []; ho.level = 2;
  check("a Level 3 company beside a Level 2 hotel pays it $6", E.hotelTrade(st, me, ho).total === 6, `$${E.hotelTrade(st, me, ho).total}`);
  delete st.board.occupiedBy[b]; me.businesses = [ho];
  te.footprint.push(b); st.board.occupiedBy[b] = te.id;
  check("once, however many of its plots are in reach", E.hotelTrade(st, me, ho).total === 6);
  ho.level = 1;
  const corner = plots(st).find((k) => st.board.graph[home].has(k) && !E.orthOf(st.board, home).includes(k));
  if (corner) { stand(st, rival, "TE", 1, [corner]); check("corners do not count at Level 1", E.hotelTrade(st, me, ho).total === 3); }
  const s2 = game(5), m2 = s2.players[0], r2 = s2.players[1];
  const h2 = stand(s2, m2, "HO", 3, [home]), re = stand(s2, r2, "RE", 3, [plots(s2).find((k) => E.orthOf(s2.board, home).includes(k))]);
  s2.board.occupiedBy = { [home]: h2.id, [a]: re.id }; s2.board.branches = { [a]: { bizId: re.id, playerId: r2.id } };
  check("a branch is a Level 1 building, whatever its chain is", E.hotelTrade(s2, m2, h2).total === 3, `$${E.hotelTrade(s2, m2, h2).total}`);
}

section("Healthcare: its own district and one hub district per level");
{
  const st = game(7), me = st.players[0];
  const ds = [...new Set(plots(st).map((k) => dOf(st, k)))];
  const home = plots(st).find((k) => dOf(st, k) === ds[0]);
  ds.slice(1, 8).forEach((d) => st.board.lhPlots.push(plots(st).find((k) => dOf(st, k) === d)));
  const b = stand(st, me, "HC", 1, [home]);
  for (const l of [1, 2, 3, 4]) { b.level = l; check(`Level ${l} reaches ${l + 1} districts`, E.reachableDistricts(st, b).size === l + 1, `${E.reachableDistricts(st, b).size}`); }
}

section("Manufacturing: a side deal with one other industry, at that industry's price");
{
  const st = game(9), me = st.players[0], rival = st.players[1];
  let b = null;
  for (const k of plots(st)) {
    const x = E.newBusiness(card("MA", 1), [k], 1, st);
    if (E.factoryDeals(st, me, x).length >= 3) { b = x; break; }
  }
  st.board.owner[b.footprint[0]] = me.id; st.board.occupiedBy[b.footprint[0]] = b.id; me.businesses.push(b);
  const [alone, one, two] = E.factoryDeals(st, me, b);
  check("it borrows from one industry at a time, up to its level in icons", one.icons === alone.icons + 1 && two.icons === alone.icons + 1 && one.ind !== two.ind);
  b.level = 2; const at2 = E.factoryDeals(st, me, b);
  check("and never more than there are rows for", at2.slice(1).every((d) => d.icons - at2[0].icons <= 2)); b.level = 1;
  check("its tiers read the better of the two prices", [one, two].every((d) => d.px === Math.max(E.price(st.pm, "MA"), E.price(st.pm, d.ind))));
  check("the owner may name the industry", E.setFactoryDeal(st, me, b.id, one.ind) && E.bandRevenue(st, me, b).deal === one.ind);
  check("nobody else may", !E.setFactoryDeal(st, rival, b.id, two.ind) && b.sellTo === one.ind);
  check("nonsense is refused", !E.setFactoryDeal(st, me, b.id, "MA") && !E.setFactoryDeal(st, me, b.id, "XX"));
  const was = E.price(st.pm, one.ind);
  E.runBandRevenue(st, null);
  check("its price falls $1 once Revenue is paid", E.price(st.pm, one.ind) === was - 1, `$${was} -> $${E.price(st.pm, one.ind)}`);
  check("and the choice is gone: it is asked again next time", !b.sellTo);
  E.setFactoryDeal(st, me, b.id, "none"); const before = JSON.stringify(st.pm);
  E.runBandRevenue(st, null);
  check("with no deal, no price moves", JSON.stringify(st.pm) === before);
  me.isHuman = true;
  const auto = E.factoryDeal(st, me, b), best = Math.max(...E.factoryDeals(st, me, b).map((d) => d.pays));
  check("left alone it takes the best-paying deal, and none when none helps", auto.pays === best && (!auto.ind || auto.pays > E.factoryDeals(st, me, b)[0].pays));

  /* The question itself, at Revenue. */
  st.players.forEach((p) => { p.isHuman = p === me; });
  const cash = me.cash; E.continueProduction(st, quiet, E.mulberry32(1));
  check("the game stops at Revenue and asks, bills paid and nobody paid yet", st.phase === "factoryTarget" && st.awaitingPlayerId === me.id && me.cash < cash);
  const worst = E.factoryDeals(st, me, b).slice(1).sort((x, y) => x.pays - y.pays)[0], px = E.price(st.pm, worst.ind);
  check("a rival cannot answer", !E.chooseFactoryTargets(st, rival, {}, quiet, E.mulberry32(1)));
  check("an industry out of reach is refused, and the question stays", !E.chooseFactoryTargets(st, me, { [b.id]: "MA" }, quiet, E.mulberry32(1)) && st.phase === "factoryTarget");
  const moved = []; const say = (m) => moved.push(m);
  check("any industry in reach will do, even one that pays no more", E.chooseFactoryTargets(st, me, { [b.id]: worst.ind }, say, E.mulberry32(1)) && st.phase !== "factoryTarget");
  check("the log says where the icons and the price come from", moved.some((m) => m && m.k && /icons of its own/.test(m.k) && JSON.stringify(m).includes(worst.ind)));
  check("and its price falls for it", moved.some((m) => m && m.k && /sells its extra goods/.test(m.k) && JSON.stringify(m).includes(worst.ind)), `${worst.ind} was $${px}`);
  const bg = game(9, { beginner: true });
  check("the beginner game has no deals", !E.setFactoryDeal(bg, bg.players[0], b.id, one.ind));
}

section("Technology: one more icon for every company of its suppliers' industries in the city");
{
  const st = game(11), me = st.players[0], rival = st.players[1], ps = plots(st);
  const te = stand(st, me, "TE", 1, [ps[0]]);
  const sup = te.bp.deps.map((d) => d.ind), other = ["UT", "RE", "HO", "MA", "HC"].find((i) => !sup.includes(i));
  const before = E.bandIcons(st, me, te);
  stand(st, rival, sup[0], 1, [ps[30]]); stand(st, me, sup[0], 1, [ps[40]]);
  check("anybody's company counts", E.bandIcons(st, me, te) === before + 2, `${before} -> ${E.bandIcons(st, me, te)}`);
  stand(st, rival, other, 1, [ps[50]]);
  check("another industry's does not", E.bandIcons(st, me, te) === before + 2);
  rival.businesses[0].distressed = true;
  check("nor does a shell in the bank", E.bandIcons(st, me, te) === before + 1);
}

section("Upgrading onto a plot nobody owns: closed until somebody buys it");
{
  const st = game(13), me = st.players[0], rival = st.players[1];
  const home = plots(st).find((k) => E.orthOf(st.board, k).length >= 2);
  const to = E.orthOf(st.board, home)[0];
  const b = stand(st, me, "UT", 1, [home]); b.scored = false;
  const ep = E.epTotal(me);
  check("the upgrade goes through", E.doUpgrade(st, me, b, E.mulberry32(1), quiet, to, "H") && b.level === 2);
  check("and scores at once", E.epTotal(me) > ep, `${ep} -> ${E.epTotal(me)}`);
  check("the company is closed", !E.businessCanProduce(st, b));
  check("it owes nothing", E.quarterBill(st, me) === 0);
  const cash = me.cash; st.pots = { UT: 30, RE: 0, HO: 0, MA: 0, HC: 0, TE: 0 };
  E.runProduction(st, quiet); E.runBandRevenue(st, null); E.runB2B(st, quiet);
  check("earns nothing and draws nothing from its pot", me.cash === cash && st.pots.UT === 30);
  const bare = E.plotValue({ ...st, board: { ...st.board, occupiedBy: {} } }, to);
  check("the land is dearer for what stands there", E.plotValue(st, to) > bare, `$${bare} -> $${E.plotValue(st, to)}`);
  check("a rival may buy it", E.doBuyPlot(st, rival, to, quiet));
  check("and the company trades again, paying them rent", E.businessCanProduce(st, b) && E.quarterBill(st, me) > E.bizPotBill(st, b));
}

section("White-Label Supplier: a wing where there is no plot");
{
  const st = game(15), me = st.players[0];
  const home = plots(st).find((k) => E.gapsBeside(st.board, [k]).size);
  const b = stand(st, me, "MA", 1, [home]);
  const gap = [...E.gapsBeside(st.board, [home]).keys()][0];
  check("nobody else may", !E.wingPlots(st, me, b).includes(gap) && !E.doUpgrade(st, me, b, E.mulberry32(1), quiet, gap, "H"));
  me.persona = "product_mgr";
  check("the Supplier may", E.doUpgrade(st, me, b, E.mulberry32(1), quiet, gap, "H") && b.footprint.includes(gap));
  check("it trades at once", E.businessCanProduce(st, b));
  check("and the space costs no rent", E.quarterBill(st, me) === E.bizPotBill(st, b));
  check("the space can never be bought", !E.plotBuyable(st.board, gap) && !E.doBuyPlot(st, st.players[1], gap, quiet));
  check("and never takes a hub", !plots(st).includes(gap));
  const near = E.orthOf(st.board, gap).find((k) => k !== home);
  if (near) { const v = E.plotValue(st, near); delete st.board.occupiedBy[gap]; check("it makes the land beside it $3 dearer", v === E.plotValue(st, near) + 3); st.board.occupiedBy[gap] = b.id; }
  check("the game still saves and loads", JSON.stringify(JSON.parse(JSON.stringify(st.board.cellOf[gap]))) === JSON.stringify(st.board.cellOf[gap]));
}

section("Public Health Director: a hub moves with an upgrade");
{
  const st = game(17), me = st.players[0];
  const home = plots(st).find((k) => E.orthOf(st.board, k).length), from = plots(st)[40], to = plots(st).find((k) => k !== home && k !== from && !E.orthOf(st.board, home).includes(k) && E.lhPlaceable(st.board, k));
  const b = stand(st, me, "MA", 1, [home]); st.board.lhPlots = [from]; me.isHuman = true;
  const up = (hub) => E.doUpgrade(st, me, b, E.mulberry32(1), quiet, undefined, undefined, undefined, hub);
  check("nobody else may", !up({ from, to }) && b.level === 1 && st.board.lhPlots[0] === from);
  me.persona = "preventive";
  const taken = plots(st).find((k) => ![home, from, to].includes(k)); st.board.owner[taken] = st.players[1].id;
  check("not onto land somebody owns, and then nothing is spent", !up({ from, to: taken }) && b.level === 1 && me.cash === 1000);
  check("not a hub that is not there", !up({ from: taken, to }) && b.level === 1);
  check("the Director upgrades and moves it", up({ from, to }) && b.level === 2 && st.board.lhPlots.join() === to);
  check("no hub is added", st.board.lhPlots.length === 1);
  const bg = game(17, { beginner: true }); bg.players[0].persona = "preventive"; bg.board.lhPlots = [from];
  check("and not in the beginner game, which has no upgrades", !E.canMoveHub(bg, bg.players[0]));
}
console.log(fails ? `\n${fails} check(s) failed\n` : "\nall checks passed\n");
process.exit(fails ? 1 : 0);
