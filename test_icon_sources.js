/* Tapping a tier on a card in play lists where its icons come from. That list must add up
   to what Revenue counts, for every industry, level and way of playing - a card that
   explains a different number from the one it pays is worse than no explanation. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "EntrepreneursGame.jsx"), "utf8");
let code = src.slice(0, src.indexOf("/* ============================== REACT UI ============================== */")).replace(/^\s*(import|export)\s.*$/gm, "");
const hook = "const r = bandRevenue(state, p, b);";
if (code.split(hook).length !== 2) { console.log("  FAIL runBandRevenue changed shape"); process.exit(1); }
code = code.replace(hook, hook + " box.seen(state, p, b, r, iconSources(state, p, b));");
const box = {}, seen = {}, via = {}; let bad = 0, failures = 0;
const check = (n, ok, d) => { if (!ok) failures++; console.log(`  ${ok ? "ok  " : "FAIL"} ${n}${d ? ` (${d})` : ""}`); };
box.seen = (st, p, b, r, s) => {
  seen[b.bp.ind] = (seen[b.bp.ind] || 0) + 1;
  s.lines.forEach((l) => { via[l.via] = (via[l.via] || 0) + 1; });
  const sum = s.lines.reduce((n, l) => n + l.n, 0);
  if (sum !== r.icons || s.icons !== r.icons || s.px !== r.px || s.lines.some((l) => !(l.n > 0))) {
    if (bad++ < 3) console.log("    ", b.bp.ind, b.level, sum, r.icons, JSON.stringify(s));
  }
};
const sandbox = { console, Math, Set, Map, Object, Array, JSON, String, Number, box };
vm.createContext(sandbox);
vm.runInContext(code + "\nbox.E = { initGame, advanceDraft, startPlanning, advancePlanning, mulberry32 };", sandbox);
const E = box.E, quiet = () => {};
for (const beginner of [false, true]) {
  for (let i = 0; i < 40; i++) {
    const st = E.initGame(3, 4200 + i, ["S1"], undefined, true, beginner ? { beginner: true } : undefined);
    st.players[0].isHuman = false;
    if (st.phase === "drafting") { E.advanceDraft(st, quiet); E.startPlanning(st); }
    E.advancePlanning(st, E.mulberry32(i), quiet);
  }
}
check("all six industries were paid", Object.keys(seen).length === 6, JSON.stringify(seen));
check("the lines always add up to the icons Revenue counts, at the price it reads", bad === 0, `${bad} wrong`);
check("home, hub, branch, nearby, client and target lines all turn up", ["home", "hub", "branch", "near", "clients", "target"].every((v) => via[v]), JSON.stringify(via));
console.log(failures ? `\n${failures} check(s) failed\n` : "\nall checks passed\n");
process.exit(failures ? 1 : 0);
