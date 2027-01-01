/* ============================================================================
   Does the rulebook still describe the game the engine actually runs?

   The rulebook is prose and the engine is code, and they drift in one
   direction: a constant is changed, measured, shipped, and the paragraph that
   quotes it is left behind. That is not a documentation problem, it is a rules
   problem - the printed book is what people at the table will believe.

   So every number the rulebook states that the engine also knows is checked
   here against the engine, and the tables are checked cell by cell rather than
   by eye. Prose that cannot be checked mechanically is left to the writer; what
   this catches is the arithmetic.

   Usage:  node check_rulebook.mjs
   ========================================================================== */
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { RULEBOOK, EDITION } from "./rulebook.data.mjs";

/* ---- the engine, loaded the way server.js loads it ---- */
const src = readFileSync("EntrepreneursGame.jsx", "utf8");
const cut = src.indexOf("/* ============================== REACT UI ============================== */");
if (cut < 0) { console.error("engine shape changed - the REACT UI marker is gone"); process.exit(2); }
const box = {};
createContext(box);
runInContext(
  src.slice(0, cut).replace(/^\s*(import|export)\s.*$/gm, "") + `
  this.E = { BASE_PRICE, PRICE_MIN, PRICE_MAX, SUPPLIER_CELLS, BUILT_CELLS, CASH_PER_EP,
             DISCS_PER_PLAYER, MEGACORPS_TO_END, COMPANY_SLOTS, MEGACORP_TIER,
             MEGACORP_TITHE_EP, INDUSTRIES, BP_DATA, STARTING, MEGACORP_TILES, SCALING,
             PERSONAS, IND_NAME: typeof IND_NAME !== "undefined" ? IND_NAME : null,
             makePriceMatrix, price, supplierBill, supplierShares, OPEX_TIER, OPEX_TIER_LABEL, ENTRY_GRADE, ENTRY_GRADE_LABEL, tierTable, tierFor,
             TRIAL_RENT_STEP, RENT_PER_LEVEL };`, box);
const E = box.E;

let fails = 0, n = 0;
const check = (what, ok, note = "") => {
  n++; if (!ok) fails++;
  console.log(`${ok ? " ok  " : " FAIL"} ${what}${note ? `  [${note}]` : ""}`);
};
const section = (t) => console.log(`\n${t}`);

/* ---- find blocks by the table they carry, so a moved section still matches ---- */
const allBlocks = RULEBOOK.flatMap((s) => s.blocks.map((b) => ({ ...b, section: s.id })));
const prose = allBlocks.filter((b) => b.p).map((b) => b.p);
const notes = allBlocks.filter((b) => b.note).map((b) => b.note);
const everyString = [...prose, ...notes, ...allBlocks.filter((b) => b.ul).flatMap((b) => b.ul)];
const tableByHead = (re) => {
  const b = allBlocks.find((x) => x.table && re.test(x.table.head.join(" | ")));
  return b ? b.table : null;
};
const money = (s) => Number(String(s).replace(/[^0-9.]/g, ""));
/* The book writes an industry as "Utilities (UT)" in some tables and plain
   "Utilities" in others, so build one lookup off the table that prints both. */
const NAME_TO_CODE = {};
{
  const b = allBlocks.find((x) => x.table && /Industry \| Base price/.test(x.table.head.join(" | ")));
  if (b) for (const r of b.table.rows) {
    const mm = String(r[0]).match(/^(.*?)\s*\(([A-Z]{2})\)$/);
    if (mm) NAME_TO_CODE[mm[1].trim()] = mm[2];
  }
}
const codeOf = (cell) => {
  const s = String(cell).trim();
  const mm = s.match(/\(([A-Z]{2})\)$/);
  return mm ? mm[1] : (NAME_TO_CODE[s] || s);
};

console.log(`${EDITION} vs engine\n`);

/* ------------------------------------------------------------ price track */
section("The price track");
{
  check(`the track runs $${E.PRICE_MIN} to $${E.PRICE_MAX}`,
    everyString.some((s) => s.includes(`$${E.PRICE_MIN} to $${E.PRICE_MAX}`)),
    "no sentence states the two ends");

  /* SUPPLIER_CELLS/BUILT_CELLS are in half-dollar cells: 2 cells is a whole
     dollar. The book used to describe the half-dollar step and the blank cells
     that went with it. */
  const wholeDollar = Math.abs(E.SUPPLIER_CELLS) === 2 && Math.abs(E.BUILT_CELLS) === 2;
  check("the step is a whole dollar in the engine", wholeDollar,
    `supplier ${E.SUPPLIER_CELLS}, built ${E.BUILT_CELLS} half-dollar cells`);
  if (wholeDollar) {
    const halfTalk = everyString.filter((s) =>
      /two of either to move a whole dollar|goes UP one cell|goes DOWN one cell|half a dollar|blank reads as/i.test(s));
    check("no paragraph still describes the half-dollar step", halfTalk.length === 0,
      halfTalk.length ? halfTalk[0].slice(0, 90) + "…" : "");
    const blankTalk = everyString.filter((s) => /blank cell|a blank|blanks/i.test(s));
    check("no paragraph still describes blank cells", blankTalk.length === 0,
      blankTalk.length ? blankTalk[0].slice(0, 90) + "…" : "");
  }
}

/* ------------------------------------------------------------ base prices */
section("Base prices");
{
  const t = tableByHead(/Industry \| Base price/);
  check("the base-price table is there", !!t);
  if (t) {
    for (const row of t.rows) {
      const code = codeOf(row[0]);
      check(`${row[0]} base is $${E.BASE_PRICE[code]}`,
        money(row[1]) === E.BASE_PRICE[code], `book says ${row[1]}`);
    }
    check("every industry has a row", t.rows.length === E.INDUSTRIES.length);
  }
}

/* -------------------------------------------------- setup / opex / output */
section("Setup, OPEX and production");
{
  const t = tableByHead(/Industry \| Level 1 \| Level 2 \| Level 3/);
  check("the cost table is there", !!t);
  if (t) {
    for (const row of t.rows) {
      const code = codeOf(row[0]);
      for (let lvl = 1; lvl <= 3; lvl++) {
        const bps = E.BP_DATA.filter((b) => b.ind === code && b.lvl === lvl);
        const want = [...new Set(bps.map((b) => `${b.setup} / ${b.opex} / ${b.prod}`))];
        const got = row[lvl].replace(/\s+/g, " ").trim();
        check(`${code} L${lvl} is ${want.join(" or ")}`,
          want.length === 1 && want[0] === got, `book says ${got}`);
      }
    }
  }
}

/* ------------------------------------------------------------- the supply web */
section("Who supplies whom");
{
  const t = tableByHead(/Industry \| Supplier 1/);
  check("the supply table is there", !!t);
  if (t) {
    for (const row of t.rows) {
      const code = codeOf(row[0]);
      // the level-3 card of an industry carries all three suppliers
      const l3 = E.BP_DATA.find((b) => b.ind === code && b.lvl === 3);
      const want = l3 ? l3.deps.map((d) => d.ind) : [];
      const got = row.slice(1).map((c) => (String(c).match(/[A-Z]{2}/) || [""])[0]).filter(Boolean);
      check(`${code} is supplied by ${want.join(", ")}`,
        want.length === got.length && want.every((w, i) => w === got[i]),
        `book says ${got.join(", ")}`);
    }
  }
}

/* -------------------------------------------------------- starting capital */
section("Starting capital");
{
  const t = tableByHead(/Players \| Seat 1/);
  check("the starting-capital table is there", !!t);
  if (t) {
    for (const row of t.rows) {
      const seats = Number(String(row[0]).replace(/[^0-9]/g, ""));
      const want = E.STARTING[seats];
      if (!want) { check(`${seats} seats exists in the engine`, false); continue; }
      const got = row.slice(1).filter((c) => String(c).trim() !== "-")
        .map((c) => String(c).split("/").map((x) => Number(x.replace(/[^0-9]/g, ""))));
      const same = got.length === want.length
        && got.every(([c, b], i) => c === want[i][0] && b === want[i][1]);
      check(`${seats} seats start on ${want.map(([c, b]) => `$${c}/${b}`).join(", ")}`, same,
        `book says ${got.map(([c, b]) => `$${c}/${b}`).join(", ")}`);
    }
    check("every table size the engine supports has a row",
      Object.keys(E.STARTING).length === t.rows.length,
      `engine ${Object.keys(E.STARTING).join(",")}`);
  }
}

/* -------------------------------------------------------------- Megacorps */
section("Megacorp tiles");
{
  const t = tableByHead(/Megacorp \| Requires/);
  check("the tile table is there", !!t);
  if (t) {
    check(`all ${E.MEGACORP_TILES.length} tiles are listed`, t.rows.length === E.MEGACORP_TILES.length,
      `book lists ${t.rows.length}`);
    for (const row of t.rows) {
      const name = String(row[0]).trim();
      const tile = E.MEGACORP_TILES.find((x) => x[0] === name);
      if (!tile) { check(`"${name}" is a real tile`, false); continue; }
      check(`"${name}" is worth ${tile[2]} EP`, money(row[3]) === tile[2], `book says ${row[3]}`);
    }
  }
  const tiers = tableByHead(/Tier \| Tiles/);
  check("the tier table is there", !!tiers);
  if (tiers) {
    for (const row of tiers.rows) {
      const tier = Number(String(row[0]).replace(/[^0-9]/g, ""));
      const want = Object.keys(E.MEGACORP_TIER).filter((k) => E.MEGACORP_TIER[k] === tier);
      const got = String(row[1]).split(",").map((x) => x.trim()).filter(Boolean);
      check(`tier ${tier} lists exactly its ${want.length} tiles`,
        got.length === want.length && want.every((w) => got.includes(w)),
        `book says ${got.join(", ")}`);
      // "A $6 industry banks" - price divided by tier, floored
      for (const p of [3, 6]) {
        const col = tiers.head.findIndex((h) => new RegExp(`\\$${p} industry`).test(h));
        if (col > 0) check(`tier ${tier}: a $${p} good banks ${Math.floor(p / tier)} EP`,
          money(row[col]) === Math.floor(p / tier), `book says ${row[col]}`);
      }
    }
  }
  check(`a second Megacorp ends the game (engine: ${E.MEGACORPS_TO_END})`,
    everyString.some((s) => /second Megacorp/i.test(s)) && E.MEGACORPS_TO_END === 2);
  /* The neighbour rule reversed: the headquarters used to be PAID for the companies
     around it and now pays them, every quarter, and only the rival ones cost it
     anything. The book has to say so in both directions or a reader learns the old
     rule from the half that was not updated. */
  check(`a rival neighbour takes ${E.MEGACORP_TITHE_EP} EP a quarter`,
    everyString.some((s) => new RegExp(`${E.MEGACORP_TITHE_EP} EP to every RIVAL company`).test(s)));
  check("and the book no longer promises the old end-of-game district award",
    !everyString.some((s) => /scores 3 EP for every ?(OTHER|other)? ?company/.test(s)));
}

/* --------------------------------------------------------------- personas */
section("Personas");
{
  const t = tableByHead(/Persona \| Power/);
  check("the persona table is there", !!t);
  if (t) {
    const keys = Object.keys(E.PERSONAS);
    check(`all ${keys.length} personas are listed`, t.rows.length === keys.length,
      `book lists ${t.rows.length}`);
    for (const row of t.rows) {
      const name = String(row[0]).replace(/\s*\([A-Z]{2}\)\s*$/, "").trim();
      const per = keys.map((k) => E.PERSONAS[k]).find((x) => x.name === name);
      if (!per) { check(`"${name}" is a real persona`, false); continue; }
      check(`"${name}" is quoted verbatim`, String(row[1]).trim() === per.blurb.trim(),
        String(row[1]).trim().slice(0, 60) + "…");
    }
  }
}

/* --------------------------------------------------------- loose numbers */
section("Numbers quoted in the prose");
{
  check(`cash converts at $${E.CASH_PER_EP} per EP`,
    everyString.some((s) => new RegExp(`\\$${E.CASH_PER_EP}\\b`).test(s) && /EP/.test(s)),
    "no sentence states the rate");
  check(`there is no stale $20-per-EP or $10-per-EP line`,
    !everyString.some((s) => /\$(10|20) = 1 EP|per full \$(10|20)\b/.test(s)));
  /* The prose spells small numbers out, so accept either form. */
  const WORD = { 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 10: "ten", 12: "twelve" };
  const states = (v, unit) => {
    const w = WORD[v];
    const re = new RegExp(`\\b(${v}${w ? `|${w}` : ""})\\s+${unit}`, "i");
    return everyString.some((s) => re.test(s));
  };
  check(`each player has ${E.DISCS_PER_PLAYER} discs`, states(E.DISCS_PER_PLAYER, "discs"));
  check(`the company cap is ${E.COMPANY_SLOTS}`,
    states(E.COMPANY_SLOTS, "(active )?compan(y|ies)? ?(slots)?"));
}

/* --------------------------------------- the floor, the rate, and the rent */
section("The floor, the recycling rate and the rent");
{
  /* PRICE_MIN and the $1 recycling rate used to be the same number, and a lot of
     prose leaned on that. They are not the same number any more, and every
     sentence that treats $1 as the bottom of the track is now wrong. */
  const floorTalk = everyString.filter((s) =>
    /sink (toward|to) \$1\b|recycling floor|bottoms? out at \$1|floor of \$1/i.test(s));
  check(`nothing calls $1 the price floor (it is $${E.PRICE_MIN})`, floorTalk.length === 0,
    floorTalk.length ? floorTalk[0].slice(0, 100) + "…" : "");
  check(`the book says a crowded industry sinks to $${E.PRICE_MIN}`,
    everyString.some((s) => new RegExp(`sink (toward|to) \\$${E.PRICE_MIN}\\b`).test(s)));

  const RENT = 2;   // RENT_PER_LEVEL, which the engine does not export by name here
  const rentTalk = everyString.filter((s) => /\$\d+ (a|per) level/i.test(s) && !/was \$/.test(s));
  for (const t of rentTalk) {
    const got = Number((t.match(/\$(\d+) (?:a|per) level/i) || [])[1]);
    check(`rent quoted as $${got} a level is right`, got === RENT, t.slice(0, 80) + "…");
  }
}

/* ------------------------------------------------ reclaim and renovation */
section("Reclaiming and renovating a distressed structure");
{
  /* reclaimCost returns what the bank actually paid - full setup for an
     upgraded company, half for one that was not, a quarter on a forced sale.
     The book used to say a flat "half its own setup cost". */
  const flatHalf = everyString.filter((s) =>
    /distressed structure as it stands for half its own setup cost/i.test(s));
  check("no paragraph still says a shell costs a flat half setup", flatHalf.length === 0,
    flatHalf.length ? flatHalf[0].slice(0, 100) + "…" : "");
  check("the book says a buy-back costs what the bank paid",
    everyString.some((s) => /exactly what the bank paid|what the bank handed over|what it was sold for/i.test(s)),
    "the reclaim price rule is not stated anywhere");
  check("renovating is half the setup of the card you play",
    everyString.some((s) => /half that card's setup cost/i.test(s)));
  check("the book says renovating moves the price markers and reclaiming does not",
    everyString.some((s) => /renovat/i.test(s) && /price|marker/i.test(s) && /reclaim|buy(ing)? it back|as it stands/i.test(s)),
    "the difference is not stated anywhere");
}

/* ------------------------------------------------------- the Blueprint annex
   The annex prints all sixty cards. It is generated out of BP_DATA, and this is
   what keeps it that way: every cell is compared with the card it claims to
   describe, in order, so retuning one card's OPEX and forgetting the book is a
   failing check rather than a rulebook that quietly lies about the deck. */
section("Annex: the sixty Blueprints");
{
  const annex = RULEBOOK.find((sec) => sec.id === "blueprints");
  check("the annex is in the book", !!annex);
  if (annex) {
    const tables = annex.blocks.filter((b) => b.table).map((b) => b.table);
    const heads = annex.blocks.filter((b) => b.h).map((b) => b.h);
    check(`one table per industry (${tables.length})`, tables.length === E.INDUSTRIES.length);
    check(`sixty cards in all (${tables.reduce((a, t) => a + t.rows.length, 0)})`,
      tables.reduce((a, t) => a + t.rows.length, 0) === E.BP_DATA.length);
    E.INDUSTRIES.forEach((ind, i) => {
      const t = tables[i], h = heads[i] || "";
      const cards = E.BP_DATA.filter((b) => b.ind === ind);
      if (!t) { check(`${ind} has a table`, false); return; }
      check(`${ind} heading gives the base price and scaling`,
        h.includes(`$${E.BASE_PRICE[ind]}`) && new RegExp(E.SCALING[ind] === "H" ? "horizontal" : "vertical").test(h), h);
      check(`${ind} table is the ${ind} cards, in order (${t.rows.length})`, t.rows.length === cards.length);
      let bad = [];
      t.rows.forEach((row, j) => {
        const c = cards[j];
        if (!c) { bad.push(`row ${j + 1} has no card`); return; }
        if (row[0] !== c.name) bad.push(`${row[0]} != ${c.name}`);
        if (row[1] !== String(c.lvl)) bad.push(`${c.name} level ${row[1]} != ${c.lvl}`);
        const want = `${c.setup} / ${c.opex} / ${c.prod}`;
        if (row[2].replace(/\s+/g, " ").trim() !== want) bad.push(`${c.name} ${row[2]} != ${want}`);
        const deps = c.deps.map((d) => `${d.ind} ${d.val}`).join(", ");
        if (row[3] !== deps) bad.push(`${c.name} suppliers ${row[3]} != ${deps}`);
      });
      check(`${ind}: every cell matches the card`, bad.length === 0, bad.slice(0, 3).join("; "));
    });
  }
}

/* ---- the trial rules chapter ----
   The chapter prints five tables and a worked example, and every figure in them is one
   the engine works out rather than stores. If a threshold or a payout moved in the engine
   and not here, a player would be paid a number the book does not show. */
section("The trial rules chapter says what the engine plays");
{
  const pay = tableByHead(/Running cost \| Industries \| Level 1/);
  check("the chapter has the table of supplier totals", !!pay);
  if (pay) {
    const bad = [], seen = [];
    for (const r of pay.rows) for (const name of String(r[1]).split(",").map((x) => x.trim())) {
      const code = codeOf(name);
      seen.push(code);
      if (E.OPEX_TIER_LABEL[E.OPEX_TIER[code]] !== r[0]) bad.push(`${name} is not ${r[0]}`);
      [1, 2, 3, 4].forEach((l) => { if (money(r[1 + l]) !== E.supplierBill(code, l)) bad.push(`${name} Level ${l} ${r[1 + l]}`); });
    }
    check("every industry's total, at every level, is the one the engine bills", bad.length === 0, bad.slice(0, 3).join("; "));
    check("all six industries are in it, once", seen.slice().sort().join() === E.INDUSTRIES.slice().sort().join(), seen.join(" "));
    check("every level doubles the one before", pay.rows.every((r) => [3, 4, 5].every((k) => money(r[k]) === 2 * money(r[k - 1]))));
  }
  const split = tableByHead(/The card starts at \| Low pays/);
  check("the chapter has the table of how a card divides its total", !!split);
  if (split) {
    const bad = [];
    let cards = 0;
    split.rows.forEach((r, i) => ["Low", "Mid", "High"].forEach((tier, k) => {
      for (const c of E.BP_DATA.filter((x) => x.lvl === i + 1 && E.OPEX_TIER_LABEL[E.OPEX_TIER[x.ind]] === tier)) {
        cards++;
        const got = E.supplierShares(c, c.lvl).map((v) => "$" + v).join(" + ");
        if (got !== r[1 + k]) bad.push(`${c.code} pays ${got}, the book says ${r[1 + k]}`);
        const up = E.supplierShares(c, c.lvl + 1), now = E.supplierShares(c, c.lvl);
        if (!up.every((v, j) => v === 2 * now[j])) bad.push(`${c.code} upgraded does not double each supplier`);
      }
    }));
    check("each of the 60 cards divides its bill as its row says, and doubles every share when upgraded", bad.length === 0 && cards === 60,
      bad.slice(0, 3).join("; ") || `${cards} cards`);
  }
  const autoPay = prose.find((x) => /Auto Plant is a Manufacturing card that starts at Level 2/.test(x));
  check("the Auto Plant's line is in the book", !!autoPay);
  if (autoPay) {
    const c = E.BP_DATA.find((x) => x.code === "MA-06");
    check("it pays $10 + $10, and $20 + $20 once upgraded",
      /\$10 \+ \$10/.test(autoPay) && /\$20 \+ \$20/.test(autoPay)
      && E.supplierShares(c, 2).join() === "10,10" && E.supplierShares(c, 3).join() === "20,20");
  }

  const grade = tableByHead(/Grade \| Industries \| Minimum \| Middle tier \| Top tier/);
  check("the chapter has the table of grades", !!grade);
  if (grade) {
    const UNITS = { "big loss": -2, "little loss": -1, "breakeven": 0, "little profit": 1, "profit": 2, "good profit": 3, "great profit": 4 };
    const bad = [], seen = [];
    grade.rows.forEach((r) => String(r[1]).split(",").map((x) => x.trim()).forEach((name) => {
      const code = codeOf(name); seen.push(code);
      if (E.ENTRY_GRADE_LABEL[E.ENTRY_GRADE[code]] !== r[0]) bad.push(`${name} is not ${r[0]}`);
      for (let l = 1; l <= 4; l++) {
        const t = E.tierTable(code, l), bill = E.supplierBill(code, l), u = 5 * l;
        [2, 3, 4].forEach((c, k) => {
          const want = Math.max(k ? 0 : 0, bill + UNITS[r[c]] * u);
          /* a tier is never under $0 and always $5 over the one below, which can only make it kinder */
          if (t.pays[k] < want || (t.pays[k] > want && !(want <= 0 || (k && t.pays[k] === t.pays[k - 1] + 5)))) bad.push(`${name} L${l} ${r[c]}: $${t.pays[k]}`);
        });
      }
    }));
    check("every industry's tiers are its bill plus the margin its grade names", bad.length === 0, bad.slice(0, 3).join("; "));
    check("all six industries are graded, once", seen.slice().sort().join() === E.INDUSTRIES.slice().sort().join(), seen.join(" "));
  }

  const need = tableByHead(/Industry \| Middle tier, any level \| Top tier at Level 1/);
  check("the chapter has the table of prices a tier needs", !!need);
  if (need) {
    const bad = [];
    for (const r of need.rows) for (const name of String(r[0]).split(",").map((x) => x.trim())) {
      const code = codeOf(name), t = [1, 2, 3, 4].map((l) => E.tierTable(code, l));
      if (t.some((x) => money(r[1]) !== x.price[1])) bad.push(`${name} middle ${r[1]}`);
      if (money(r[2]) !== t[0].price[2] || money(r[3]) !== t[1].price[2] || money(r[4]) !== t[2].price[2] || money(r[4]) !== t[3].price[2]) bad.push(`${name} top ${r[2]}/${r[3]}/${r[4]}`);
    }
    check("the middle tier needs base - $1, the top tier base + $2, + $1, then the base itself, and $1 less for the two that spread and are not Easy",
      bad.length === 0 && need.rows.reduce((k, r) => k + String(r[0]).split(",").length, 0) === E.INDUSTRIES.length, bad.join("; "));
  }

  const tiers = tableByHead(/Industry \| Level \| Minimum pays/);
  check("the chapter has the table of every card's tiers", !!tiers);
  if (tiers) {
    const bad = [];
    for (const r of tiers.rows) {
      const code = codeOf(r[0]), lvl = money(r[1]), t = E.tierTable(code, lvl);
      const want = t ? [t.pays[0], t.icons[1], t.pays[1], t.icons[2], t.pays[2]] : [];
      if (!t || want.some((v, i) => money(r[2 + i]) !== v)) bad.push(`${r[0]} L${lvl}`);
    }
    check("all 24 rows - six industries, four levels - match the engine's tiers", tiers.rows.length === 24 && bad.length === 0, bad.slice(0, 4).join("; "));
  }

  const rent = tableByHead(/The plot is worth \| A floor pays/);
  check("the chapter has the rent table", !!rent);
  if (rent) {
    const rate = (v) => Math.max(1, Math.floor(v / E.TRIAL_RENT_STEP));
    const bad = [];
    for (const r of rent.rows) {
      const nums = (String(r[0]).match(/\d+/g) || []).map(Number);
      /* "Up to $9" starts at the cheapest plot there is; "$20 or more" stops at the
         dearest a plot can be - a $6 road and five structures at $3. */
      const lo = /up to/i.test(r[0]) ? 1 : nums[0], hi = /up to/i.test(r[0]) ? nums[0] : /or more/i.test(r[0]) ? 21 : nums[1];
      for (let v = lo; v <= hi; v++) if (rate(v) !== money(r[1])) bad.push(`$${v} -> $${rate(v)}, not ${r[1]}`);
    }
    check("a floor pays $1 for every full $5 the plot is worth, and never less than $1", bad.length === 0, bad.slice(0, 3).join("; "));
  }
  const worked = prose.find((x) => /Auto Plant at Level 2 is a Hard card/.test(x));
  check("the worked example is in the book", !!worked);
  check("and its four cases are what the engine pays: $40, $40, $60 and the Minimum $30",
    !!worked && /\$40\b/.test(worked) && /\$60\b/.test(worked) && /Minimum, \$30/.test(worked)
    && E.tierFor("MA", 2, 6, 5).pays === 40 && E.tierFor("MA", 2, 9, 4).pays === 40 && E.tierFor("MA", 2, 9, 5).pays === 60 && E.tierFor("MA", 2, 3, 9).pays === 30);
  const closing = prose.find((x) => /It earns the middle tier, \$40\. That leaves \$17/.test(x));
  check("the one-Closing example earns $40 and is left with $17", !!closing && E.tierFor("MA", 2, 6, 5).pays - 20 - 3 === 17);
  check("the variants table offers the way back to the printed rules",
    !!allBlocks.find((b) => b.table && b.table.rows.some((r) => r[0] === "Bills and revenue as printed in v23")));
}

console.log(fails ? `\n${fails} of ${n} check(s) failed\n` : `\nall ${n} checks passed\n`);
process.exit(fails ? 1 : 0);
