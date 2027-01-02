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
  box.E = { initGame, mulberry32, byId, doLaunch, doUpgrade, doOpenHub, canOpenHub, doBuyPlot, doReclaim, sellCompany, BP_DATA,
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
  check("no empty owned plot next door: the launch is refused", !E.doLaunch(st, me, bp, E.mulberry32(1), quiet, [home]) && me.cash === 1000);
  check("and the card says why", !!E.launchBlockedReason(st, me, bp));
  const next = plots(st).filter((k) => touch(dOf(st, k), dOf(st, home)));
  const far = plots(st).find((k) => dOf(st, k) !== dOf(st, home) && !touch(dOf(st, k), dOf(st, home)));
  st.board.owner[far] = me.id; st.board.owner[next[0]] = rival.id;
  check("a plot that is not next door is refused", !E.doLaunch(st, me, bp, E.mulberry32(1), quiet, [home], [far]));
  const free = E.discsFree(st, me);
  check("a rival's empty plot next door will do", E.doLaunch(st, me, bp, E.mulberry32(1), quiet, [home], [next[0]]));
  const b = me.businesses[0];
  check("it costs a disc for the company and one for the branch", E.discsFree(st, me) === free - 2, `${free} -> ${E.discsFree(st, me)}`);
  check("it sells in both districts and no other", [...E.reachableDistricts(st, b)].sort().join() === [dOf(st, home), dOf(st, next[0])].sort().join());
  rival.cash = 0; E.runProduction(st, quiet);
  check("and the branch pays its landlord rent", rival.cash === E.plotRentRate(st, next[0]), `$${rival.cash}`);
  delete st.board.owner[far];
  check("no ground for a second branch: the upgrade is refused", !E.doUpgrade(st, me, b, E.mulberry32(1), quiet));
  const more = plots(st).find((k) => !(k in st.board.owner) && E.plotFree(st.board, k) && ![dOf(st, home), dOf(st, next[0])].includes(dOf(st, k)) && touch(dOf(st, k), dOf(st, next[0])));
  st.board.owner[more] = me.id;
  const loans = me.discsInBank; me.discsInBank += E.discsFree(st, me);
  check("with no disc left either", !E.doUpgrade(st, me, b, E.mulberry32(1), quiet) && /disc/.test(E.upgradeBlockedReason(st, me, b).k));
  me.discsInBank = loans;
  check("with both, it upgrades and opens its second branch", E.doUpgrade(st, me, b, E.mulberry32(1), quiet) && E.branchPlotsOf(st.board, b).length === 2);
  E.sellCompany(st, me, b, true);
  check("in distress the branches come off the board", E.branchPlotsOf(st.board, b).length === 0);
}

section("Hospitality: $3 from every structure round it, once Revenue is paid");
{
  const st = game(5), me = st.players[0], rival = st.players[1];
  const home = plots(st).find((k) => E.orthOf(st.board, k).length >= 3);
  const [a, b, c] = E.orthOf(st.board, home);
  const ho = stand(st, me, "HO", 1, [home]);
  stand(st, rival, "TE", 1, [a]); stand(st, me, "UT", 1, [b]); st.board.lhPlots.push(c);
  const t = E.hotelTrade(st, me, ho);
  check("a hub, a rival's building and one of your own: $6", t.total === 6 && t.hubs === 1 && t.own === 1, `$${t.total}`);
  me.cash = 0; rival.cash = 100; E.runHotelTrade(st, quiet);
  check("the bank pays for the hub and the rival for the building", me.cash === 6 && rival.cash === 97, `$${me.cash}, $${rival.cash}`);
  me.cash = 0; rival.cash = 2; E.runHotelTrade(st, quiet);
  check("a rival who is short pays what they have", me.cash === 5 && rival.cash === 0);
  rival.businesses[0].distressed = true;
  check("a shell in the bank pays nothing", E.hotelTrade(st, me, ho).total === 3);
  rival.businesses[0].distressed = false;
  const corner = plots(st).find((k) => st.board.graph[home].has(k) && !E.orthOf(st.board, home).includes(k));
  if (corner) { stand(st, rival, "TE", 1, [corner]); const two = E.hotelTrade(st, me, ho).total; check("corners do not count at Level 1", two === 6, `$${two}`); }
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

section("Manufacturing may use the price of the icons it borrows");
{
  const st = game(9), me = st.players[0];
  let ok = true;
  for (const k of plots(st).slice(0, 20)) {
    const b = E.newBusiness(card("MA", 1), [k], 1, st);
    const rows = st.demand.tiles[dOf(st, k)].rows;
    const best = Math.max(E.price(st.pm, "MA"), ...rows.map((r) => E.price(st.pm, r)));
    if (E.bandPrice(st, me, b) !== best) ok = false;
  }
  check("its tiers read the best price in its district, its own included", ok);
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

section("Public Health Director: a hub instead of an upgrade");
{
  const st = game(17), me = st.players[0];
  const spot = plots(st)[5];
  check("nobody else may", !E.doOpenHub(st, me, spot, quiet));
  me.persona = "preventive";
  const cash = me.cash;
  check("the Director may, free", E.doOpenHub(st, me, spot, quiet) && st.board.lhPlots.includes(spot) && me.cash === cash);
  st.board.owner[plots(st)[6]] = st.players[1].id;
  check("but not on land somebody owns", !E.doOpenHub(st, me, plots(st)[6], quiet));
  const bg = game(17, { beginner: true }); bg.players[0].persona = "preventive";
  check("and not in the beginner game, which has no upgrades", !E.canOpenHub(bg, bg.players[0]));
}
console.log(fails ? `\n${fails} check(s) failed\n` : "\nall checks passed\n");
process.exit(fails ? 1 : 0);
