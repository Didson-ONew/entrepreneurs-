import React, { useState, useCallback, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import SiteChrome from "./Rulebook.jsx";
import { EndOfGameThanks, shouldThank } from "./Feedback.jsx";
import { t, useLang } from "./i18n.js";
import { IndLogo, PhaseClock, PriceTrack, WorkerSlot, BlueprintCard, tintOf, inkOf, mix } from "./PhysicalUI.jsx";

/* ============================== DATA ============================== */

const BP_DATA = [{"code":"UT-01","ind":"UT","name":"Solar Field I","lvl":1,"setup":15,"opex":6,"deps":[{"ind":"HO","val":6}],"prod":3},{"code":"UT-02","ind":"UT","name":"Hydro-Farm Initiative I","lvl":1,"setup":15,"opex":6,"deps":[{"ind":"HO","val":6}],"prod":3},{"code":"UT-03","ind":"UT","name":"Wind Farm I","lvl":1,"setup":15,"opex":6,"deps":[{"ind":"MA","val":6}],"prod":3},{"code":"UT-04","ind":"UT","name":"Biomass Plant I","lvl":1,"setup":15,"opex":6,"deps":[{"ind":"MA","val":6}],"prod":3},{"code":"UT-05","ind":"UT","name":"Tidal Generator I","lvl":1,"setup":15,"opex":6,"deps":[{"ind":"TE","val":6}],"prod":3},{"code":"UT-06","ind":"UT","name":"Fusion Conduit Hub II","lvl":2,"setup":20,"opex":11,"deps":[{"ind":"HO","val":6},{"ind":"MA","val":5}],"prod":6},{"code":"UT-07","ind":"UT","name":"Smart Grid Node II","lvl":2,"setup":20,"opex":11,"deps":[{"ind":"HO","val":6},{"ind":"TE","val":5}],"prod":6},{"code":"UT-08","ind":"UT","name":"Oceanic Turbine II","lvl":2,"setup":20,"opex":11,"deps":[{"ind":"MA","val":6},{"ind":"TE","val":5}],"prod":6},{"code":"UT-09","ind":"UT","name":"Geothermal Supernode III","lvl":3,"setup":30,"opex":15,"deps":[{"ind":"HO","val":6},{"ind":"MA","val":5},{"ind":"TE","val":4}],"prod":12},{"code":"UT-10","ind":"UT","name":"Antimatter Reactor III","lvl":3,"setup":30,"opex":15,"deps":[{"ind":"HO","val":6},{"ind":"MA","val":5},{"ind":"TE","val":4}],"prod":12},{"code":"RE-01","ind":"RE","name":"Corner Store I","lvl":1,"setup":15,"opex":10,"deps":[{"ind":"UT","val":10}],"prod":4},{"code":"RE-02","ind":"RE","name":"Pop-Up Kiosk I","lvl":1,"setup":15,"opex":10,"deps":[{"ind":"UT","val":10}],"prod":4},{"code":"RE-03","ind":"RE","name":"Local Market I","lvl":1,"setup":15,"opex":10,"deps":[{"ind":"HC","val":10}],"prod":4},{"code":"RE-04","ind":"RE","name":"Strip Mall I","lvl":1,"setup":15,"opex":10,"deps":[{"ind":"HC","val":10}],"prod":4},{"code":"RE-05","ind":"RE","name":"Vending Network I","lvl":1,"setup":15,"opex":10,"deps":[{"ind":"MA","val":10}],"prod":4},{"code":"RE-06","ind":"RE","name":"Supermarket II","lvl":2,"setup":25,"opex":18,"deps":[{"ind":"UT","val":10},{"ind":"HC","val":8}],"prod":8},{"code":"RE-07","ind":"RE","name":"Department Store II","lvl":2,"setup":25,"opex":18,"deps":[{"ind":"UT","val":10},{"ind":"MA","val":8}],"prod":8},{"code":"RE-08","ind":"RE","name":"Outlet Center II","lvl":2,"setup":25,"opex":18,"deps":[{"ind":"HC","val":10},{"ind":"MA","val":8}],"prod":8},{"code":"RE-09","ind":"RE","name":"Mega-Mall III","lvl":3,"setup":40,"opex":28,"deps":[{"ind":"UT","val":12},{"ind":"HC","val":8},{"ind":"MA","val":8}],"prod":16},{"code":"RE-10","ind":"RE","name":"Omni-Channel Hub III","lvl":3,"setup":40,"opex":28,"deps":[{"ind":"UT","val":12},{"ind":"HC","val":8},{"ind":"MA","val":8}],"prod":16},{"code":"HO-01","ind":"HO","name":"Motel I","lvl":1,"setup":10,"opex":6,"deps":[{"ind":"RE","val":6}],"prod":2},{"code":"HO-02","ind":"HO","name":"Bed & Breakfast I","lvl":1,"setup":10,"opex":6,"deps":[{"ind":"RE","val":6}],"prod":2},{"code":"HO-03","ind":"HO","name":"Transit Hostel I","lvl":1,"setup":10,"opex":6,"deps":[{"ind":"UT","val":6}],"prod":2},{"code":"HO-04","ind":"HO","name":"Roadside Inn I","lvl":1,"setup":10,"opex":6,"deps":[{"ind":"UT","val":6}],"prod":2},{"code":"HO-05","ind":"HO","name":"Capsule Hotel I","lvl":1,"setup":10,"opex":6,"deps":[{"ind":"HC","val":6}],"prod":2},{"code":"HO-06","ind":"HO","name":"Business Hotel II","lvl":2,"setup":15,"opex":10,"deps":[{"ind":"RE","val":6},{"ind":"UT","val":4}],"prod":4},{"code":"HO-07","ind":"HO","name":"Resort Lodge II","lvl":2,"setup":15,"opex":10,"deps":[{"ind":"RE","val":6},{"ind":"HC","val":4}],"prod":4},{"code":"HO-08","ind":"HO","name":"Boutique Hotel II","lvl":2,"setup":15,"opex":10,"deps":[{"ind":"UT","val":6},{"ind":"HC","val":4}],"prod":4},{"code":"HO-09","ind":"HO","name":"Luxury Casino III","lvl":3,"setup":25,"opex":16,"deps":[{"ind":"RE","val":6},{"ind":"UT","val":5},{"ind":"HC","val":5}],"prod":8},{"code":"HO-10","ind":"HO","name":"Orbit Resort III","lvl":3,"setup":25,"opex":16,"deps":[{"ind":"RE","val":6},{"ind":"UT","val":5},{"ind":"HC","val":5}],"prod":8},{"code":"MA-01","ind":"MA","name":"Assembly Workshop I","lvl":1,"setup":20,"opex":8,"deps":[{"ind":"HC","val":8}],"prod":4},{"code":"MA-02","ind":"MA","name":"Parts Fabricator I","lvl":1,"setup":20,"opex":8,"deps":[{"ind":"HC","val":8}],"prod":4},{"code":"MA-03","ind":"MA","name":"Textile Mill I","lvl":1,"setup":20,"opex":8,"deps":[{"ind":"TE","val":8}],"prod":4},{"code":"MA-04","ind":"MA","name":"Canning Facility I","lvl":1,"setup":20,"opex":8,"deps":[{"ind":"TE","val":8}],"prod":4},{"code":"MA-05","ind":"MA","name":"Injection Molder I","lvl":1,"setup":20,"opex":8,"deps":[{"ind":"RE","val":8}],"prod":4},{"code":"MA-06","ind":"MA","name":"Auto Plant II","lvl":2,"setup":35,"opex":14,"deps":[{"ind":"HC","val":8},{"ind":"TE","val":6}],"prod":8},{"code":"MA-07","ind":"MA","name":"Microchip Foundry II","lvl":2,"setup":35,"opex":14,"deps":[{"ind":"HC","val":8},{"ind":"RE","val":6}],"prod":8},{"code":"MA-08","ind":"MA","name":"Chemical Plant II","lvl":2,"setup":35,"opex":14,"deps":[{"ind":"TE","val":8},{"ind":"RE","val":6}],"prod":8},{"code":"MA-09","ind":"MA","name":"Heavy Robotics III","lvl":3,"setup":60,"opex":20,"deps":[{"ind":"HC","val":8},{"ind":"TE","val":6},{"ind":"RE","val":6}],"prod":16},{"code":"MA-10","ind":"MA","name":"Orbital Shipyard III","lvl":3,"setup":60,"opex":20,"deps":[{"ind":"HC","val":8},{"ind":"TE","val":6},{"ind":"RE","val":6}],"prod":16},{"code":"HC-01","ind":"HC","name":"Urgent Care Clinic I","lvl":1,"setup":20,"opex":10,"deps":[{"ind":"TE","val":10}],"prod":3},{"code":"HC-02","ind":"HC","name":"Pharmacy I","lvl":1,"setup":20,"opex":10,"deps":[{"ind":"TE","val":10}],"prod":3},{"code":"HC-03","ind":"HC","name":"Dental Office I","lvl":1,"setup":20,"opex":10,"deps":[{"ind":"RE","val":10}],"prod":3},{"code":"HC-04","ind":"HC","name":"Wellness Center I","lvl":1,"setup":20,"opex":10,"deps":[{"ind":"RE","val":10}],"prod":3},{"code":"HC-05","ind":"HC","name":"Physical Therapy I","lvl":1,"setup":20,"opex":10,"deps":[{"ind":"HO","val":10}],"prod":3},{"code":"HC-06","ind":"HC","name":"General Hospital II","lvl":2,"setup":35,"opex":18,"deps":[{"ind":"TE","val":10},{"ind":"RE","val":8}],"prod":6},{"code":"HC-07","ind":"HC","name":"Trauma Center II","lvl":2,"setup":35,"opex":18,"deps":[{"ind":"TE","val":10},{"ind":"HO","val":8}],"prod":6},{"code":"HC-08","ind":"HC","name":"Specialized Clinic II","lvl":2,"setup":35,"opex":18,"deps":[{"ind":"RE","val":10},{"ind":"HO","val":8}],"prod":6},{"code":"HC-09","ind":"HC","name":"Biotech Campus III","lvl":3,"setup":60,"opex":28,"deps":[{"ind":"TE","val":12},{"ind":"RE","val":8},{"ind":"HO","val":8}],"prod":12},{"code":"HC-10","ind":"HC","name":"Cybernetics Inst. III","lvl":3,"setup":60,"opex":28,"deps":[{"ind":"TE","val":12},{"ind":"RE","val":8},{"ind":"HO","val":8}],"prod":12},{"code":"TE-01","ind":"TE","name":"App Startup I","lvl":1,"setup":10,"opex":8,"deps":[{"ind":"MA","val":8}],"prod":2},{"code":"TE-02","ind":"TE","name":"Data Center I","lvl":1,"setup":10,"opex":8,"deps":[{"ind":"MA","val":8}],"prod":2},{"code":"TE-03","ind":"TE","name":"Server Farm I","lvl":1,"setup":10,"opex":8,"deps":[{"ind":"HO","val":8}],"prod":2},{"code":"TE-04","ind":"TE","name":"IT Support Firm I","lvl":1,"setup":10,"opex":8,"deps":[{"ind":"HO","val":8}],"prod":2},{"code":"TE-05","ind":"TE","name":"Cloud Provider I","lvl":1,"setup":10,"opex":8,"deps":[{"ind":"UT","val":8}],"prod":2},{"code":"TE-06","ind":"TE","name":"Software Campus II","lvl":2,"setup":15,"opex":13,"deps":[{"ind":"MA","val":8},{"ind":"HO","val":5}],"prod":4},{"code":"TE-07","ind":"TE","name":"Network Hub II","lvl":2,"setup":15,"opex":13,"deps":[{"ind":"MA","val":8},{"ind":"UT","val":5}],"prod":4},{"code":"TE-08","ind":"TE","name":"Telecom Provider II","lvl":2,"setup":15,"opex":13,"deps":[{"ind":"HO","val":8},{"ind":"UT","val":5}],"prod":4},{"code":"TE-09","ind":"TE","name":"Sentient AI Cluster III","lvl":3,"setup":25,"opex":21,"deps":[{"ind":"MA","val":8},{"ind":"HO","val":7},{"ind":"UT","val":6}],"prod":8},{"code":"TE-10","ind":"TE","name":"Quantum Computing III","lvl":3,"setup":25,"opex":21,"deps":[{"ind":"MA","val":8},{"ind":"HO","val":7},{"ind":"UT","val":6}],"prod":8}];

const INDUSTRIES = ["UT", "RE", "HO", "MA", "HC", "TE"];
const BASE_PRICE = { UT: 4, RE: 4, HO: 5, MA: 5, HC: 6, TE: 6 };
const SCALING = { UT: "H", MA: "H", TE: "H", RE: "V", HO: "V", HC: "V" };
/* Checked, not chosen by eye: audit_palette.js measures every pair in CIE Lab against
   a floor of 15, four times over - as seen normally and through each of the three
   dichromacies. The old set failed five pair-views, worst of all Manufacturing
   against Healthcare at 3.3 for a deuteranope, which is the commonest form and more
   than one player at a full table. These clear the floor everywhere, worst pair 27.3,
   and each industry keeps the colour family players already name it by. */
const IND_COLOR = { UT: "#D9C70D", RE: "#5DD067", HO: "#DA421D", MA: "#744BAA", HC: "#324DE1", TE: "#DD61B0" };
const IND_NAME = { UT: "Utilities", RE: "Retail", HO: "Hospitality", MA: "Manufacturing", HC: "Healthcare", TE: "Technology" };
const IND_ABILITY = {
  UT: "Counts demand across a level\u00d7level block of districts around it. Never uses hubs.",
  RE: "Its own district, and one more for every branch: a branch per level, each on an empty owned plot or a space with no plot, in a district next to the chain. Never uses hubs.",
  HO: "At the end of Revenue collects its level x the level of every structure within its level in plots: the bank pays for hubs, which are Level 2, and the other owners pay for theirs.",
  MA: "May sell into ONE other industry in its home district, chosen each Revenue: up to [level] of its icons, at its price, which then falls $1.",
  HC: "Its own district, and one hub district per level, without touching a hub.",
  TE: "Counts one more icon for every company in the city from the industries that supply it.",
};

const PLAYER_COLORS = ["#1B8FB3", "#D06A10", "#7B61D9", "#D9416B", "#2E9E57", "#A37F00"];

/* ============================== BOARD ============================== */

const COORDS = { NW: [0, 0], N: [1, 0], NE: [2, 0], W: [0, 1], E: [2, 1], SW: [0, 2], S: [1, 2], SE: [2, 2] };
const ALL_POS = Object.keys(COORDS);
function intraAdjacent(a, b) {
  const [x1, y1] = COORDS[a], [x2, y2] = COORDS[b];
  return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2)) === 1;
}
const INTRA_GRAPH = {};
ALL_POS.forEach((p) => (INTRA_GRAPH[p] = new Set()));
for (let i = 0; i < ALL_POS.length; i++)
  for (let j = i + 1; j < ALL_POS.length; j++) {
    const a = ALL_POS[i], b = ALL_POS[j];
    if (intraAdjacent(a, b)) {
      INTRA_GRAPH[a].add(b);
      INTRA_GRAPH[b].add(a);
    }
  }

const TILES = {
  R1: ["N", "E", "S", "W"], R2: ["NW", "NE", "SE", "SW"], R3: ["NW", "N", "NE", "S"],
  R4: ["N", "SE", "S", "W"], R5: ["N", "NE", "E", "SE"],
  C1: ["N", "E", "S", "W"], C2: ["NW", "NE", "SE", "SW"], C3: ["NW", "SE", "S", "W"],
  C4: ["N", "NE", "E", "SW"], C5: ["E", "SE", "SW", "W"],
  A1: ["N", "E", "S", "W"], A2: ["NW", "NE", "SE", "SW"], A3: ["N", "NE", "S", "SW"],
  I1: ["N", "E", "S", "W"], I2: ["NW", "NE", "SE", "SW"], I3: ["NW", "N", "NE", "SW"],
  FC: ["NE", "E", "SE", "S"], IA: ["SE", "S", "SW", "W"], CC: ["NW", "N", "SW", "W"], LM: ["NW", "N", "NE", "E"],
};
const SUBURB_POOL = ["R1", "R2", "R3", "R4", "R5", "C1", "C2", "C3", "C4", "C5", "A1", "A2", "A3", "I1", "I2", "I3"];
const CENTER_POOL = ["FC", "IA", "CC", "LM"];
const TILE_LABEL = { R:"#DA421D22", C:"#324DE122" };

const DEMAND_ROWS = {
  R: ["UT", "RE", "TE", "UT"], C: ["HO", "MA", "HC", "HO"],
  A: ["RE", "TE", "HO", "RE"], I: ["MA", "UT", "RE", "MA"],
  FC: ["HC", "MA", "UT", "HC"], IA: ["TE", "HO", "HC", "TE"],
  CC: ["HC", "UT", "MA", "HC"], LM: ["TE", "HC", "HO", "TE"],
};
function districtFamily(tname) {
  return ["FC", "IA", "CC", "LM"].includes(tname) ? tname : tname[0];
}

const Y_MAP = { N: "S", S: "N", NE: "SE", SE: "NE", NW: "SW", SW: "NW" };
const X_MAP = { E: "W", W: "E", NE: "NW", NW: "NE", SE: "SW", SW: "SE" };
const HAS_N = new Set(["N", "NE", "NW"]), HAS_S = new Set(["S", "SE", "SW"]);
const HAS_E = new Set(["E", "NE", "SE"]), HAS_W = new Set(["W", "NW", "SW"]);
function crossLinks(r, c, pos) {
  const links = [];
  if (pos in Y_MAP) {
    if (HAS_N.has(pos)) links.push([[r - 1, c], Y_MAP[pos]]);
    if (HAS_S.has(pos)) links.push([[r + 1, c], Y_MAP[pos]]);
  }
  if (pos in X_MAP) {
    if (HAS_E.has(pos)) links.push([[r, c + 1], X_MAP[pos]]);
    if (HAS_W.has(pos)) links.push([[r, c - 1], X_MAP[pos]]);
  }
  return links;
}
const CENTER_CELLS = [[2, 2], [2, 3], [3, 2], [3, 3]];
const OUTER_CELLS = [];
for (let r = 1; r <= 4; r++) for (let c = 1; c <= 4; c++) if (!CENTER_CELLS.some(([cr, cc]) => cr === r && cc === c)) OUTER_CELLS.push([r, c]);

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function sample(arr, n, rng) { return shuffle(arr, rng).slice(0, n); }
function plotKey(r, c, pos) { return `${r},${c},${pos}`; }

function buildBoard(rng) {
  const tiles = {};
  const centers = shuffle(CENTER_POOL, rng);
  CENTER_CELLS.forEach(([r, c], i) => (tiles[`${r},${c}`] = centers[i]));
  const chosen = sample(SUBURB_POOL, 12, rng);
  const slots = shuffle(OUTER_CELLS, rng);
  chosen.forEach((name, i) => { const [r, c] = slots[i]; tiles[`${r},${c}`] = name; });

  const graph = {}, cellOf = {};
  Object.entries(tiles).forEach(([key, tname]) => {
    const [r, c] = key.split(",").map(Number);
    TILES[tname].forEach((pos) => { const k = plotKey(r, c, pos); graph[k] = new Set(); cellOf[k] = { r, c, pos, tname }; });
  });
  Object.entries(tiles).forEach(([key, tname]) => {
    const [r, c] = key.split(",").map(Number);
    const plots = TILES[tname];
    for (let i = 0; i < plots.length; i++) for (let j = i + 1; j < plots.length; j++) {
      if (INTRA_GRAPH[plots[i]].has(plots[j])) {
        const a = plotKey(r, c, plots[i]), b = plotKey(r, c, plots[j]);
        graph[a].add(b); graph[b].add(a);
      }
    }
  });
  Object.entries(tiles).forEach(([key, tname]) => {
    const [r, c] = key.split(",").map(Number);
    TILES[tname].forEach((pos) => {
      crossLinks(r, c, pos).forEach(([[nr, nc], npos]) => {
        const nkey = `${nr},${nc}`;
        if (tiles[nkey] && TILES[tiles[nkey]].includes(npos)) {
          const a = plotKey(r, c, pos), b = plotKey(nr, nc, npos);
          graph[a].add(b); graph[b].add(a);
        }
      });
    });
  });
  /* A second, stricter adjacency: plots that share an edge on the city grid, at
     most four of them. `graph` is deliberately looser - it counts diagonals inside
     a district - and everything built on it stays as it is. This one exists for
     hubs placed on plots, which reach straight lines only. */
  const orth = {};
  const atXY = {};
  Object.keys(cellOf).forEach((k) => {
    const c = cellOf[k];
    const [x, y] = COORDS[c.pos];
    atXY[`${(c.c - 1) * 3 + x},${(c.r - 1) * 3 + y}`] = k;
  });
  Object.keys(cellOf).forEach((k) => {
    const c = cellOf[k];
    const [x, y] = COORDS[c.pos];
    const gx = (c.c - 1) * 3 + x, gy = (c.r - 1) * 3 + y;
    orth[k] = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .map(([dx, dy]) => atXY[`${gx + dx},${gy + dy}`])
      .filter(Boolean);
  });

  const centerPlots = Object.keys(cellOf).filter((k) => CENTER_CELLS.some(([cr, cc]) => cr === cellOf[k].r && cc === cellOf[k].c));
  const distFromCenter = bfsDistances(graph, centerPlots);
  const board = { tiles, graph, orth, cellOf, owner: {}, occupiedBy: {}, distFromCenter, lhPlots: [], hqFootprints: [], branches: {} };
  board.priceLattice = computePriceLattice(board);
  return board;
}
function bfsDistances(graph, startNodes) {
  const dist = {};
  startNodes.forEach((n) => (dist[n] = 0));
  const queue = [...startNodes];
  while (queue.length) {
    const cur = queue.shift();
    for (const n of graph[cur] || []) if (!(n in dist)) { dist[n] = dist[cur] + 1; queue.push(n); }
  }
  return dist;
}
/* ---------- Logistic Hubs ----------
   A hub stands on a plot. You join the network by being orthogonally beside one,
   and the network reaches the district each hub stands in.

   THERE USED TO BE TWO SHAPES. A "hubs on the road" variant put the hub on the
   border between two districts instead, joining both, and every question below
   had to answer for either shape - which meant a second adjacency, a second
   placement path, a second picker asking for two plots instead of one, and a
   parallel edge list on the board. Twenty-nine sites of branching for a mode
   that, across twenty-six recorded matches, nobody ever switched on. It also
   stood in the way of the one-sentence price rule, because a hub on a road is
   not standing on any of the five squares that rule counts. */
const orthOf = (board, plot) => (board.orth && board.orth[plot]) || [];
/* THE FOUR SPACES WITH NO PLOT. A district is a ring of eight spaces and its tile prints a
   plot on four of them; the other four are streets and squares nobody can ever buy. The
   White-Label Supplier builds there: a Manufacturing company may take one of those spaces
   as its new wing when it upgrades. No deed, so no rent, and nobody can buy it from under
   the company. A space is known by the same key a plot would have had, and it is written
   into cellOf and orth only when something is built on it, so nothing that walks the
   plots of the city - buying, hubs, launching - ever meets one. */
const gapXY = (r, c, pos) => `${(c - 1) * 3 + COORDS[pos][0]},${(r - 1) * 3 + COORDS[pos][1]}`;
const plotIsGap = (board, plot) => !(plot in board.graph);
/* A space's own coordinates, from its key: cellOf only learns it once it is built on. */
const cellAt = (board, k) => { if (board.cellOf[k]) return board.cellOf[k]; const [r, c, pos] = k.split(","); return { r: +r, c: +c, pos, tname: board.tiles[`${r},${c}`] }; };
function freeSpaces(board) {
  const out = [];
  Object.keys(board.tiles).forEach((d) => {
    const [r, c] = d.split(",").map(Number);
    ALL_POS.forEach((pos) => { const k = plotKey(r, c, pos); if (plotIsGap(board, k) && !(k in board.occupiedBy)) out.push(k); });
  });
  return out;
}
function gapsBeside(board, footprint) {
  const at = {};
  // real plots, and spaces already built on; a space somebody only looked at is not there
  Object.keys(board.orth).forEach((k) => { const c = board.cellOf[k]; at[gapXY(c.r, c.c, c.pos)] = k; });
  const out = new Map();
  Object.keys(board.tiles).forEach((d) => {
    const [r, c] = d.split(",").map(Number);
    ALL_POS.forEach((pos) => {
      const k = plotKey(r, c, pos);
      if (k in board.graph || k in board.occupiedBy) return;
      const [x, y] = gapXY(r, c, pos).split(",").map(Number);
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => at[`${x + dx},${y + dy}`]).filter((n) => n && n !== k);
      if (near.some((n) => footprint.includes(n))) out.set(k, { r, c, pos, near });
    });
  });
  return out;
}
/* Everything standing edge to edge with a space. */
function spaceNeighbours(board, plot) {
  const g = cellAt(board, plot), [x, y] = gapXY(g.r, g.c, g.pos).split(",").map(Number);
  return Object.keys(board.orth).filter((k) => {
    if (k === plot) return false;
    const c = board.cellOf[k], [a, b] = gapXY(c.r, c.c, c.pos).split(",").map(Number);
    return Math.abs(a - x) + Math.abs(b - y) === 1;
  });
}
function claimGap(board, plot, gap) {
  board.cellOf[plot] = { r: gap.r, c: gap.c, pos: gap.pos, tname: board.tiles[`${gap.r},${gap.c}`] };
  board.orth[plot] = gap.near.slice();
  gap.near.forEach((n) => { if (!board.orth[n].includes(plot)) board.orth[n].push(plot); });
}
/* Is this plot itself a hub? */
const plotIsLH = (board, plot) => (board.lhPlots || []).includes(plot);
/* A Megacorp headquarters is public infrastructure. It stops trading, but its loading
   bays, roads and warehouses are still there, and anything built beside one joins the
   Logistic Hub network through it.

   This is the one thing a runaway leader's monument does FOR the table rather than to
   it, and the reciprocity now runs the other way: the neighbours get reach AND take the
   tithe off the headquarters every quarter. So the table has two reasons to crowd in
   around a leader - and building in the headquarters' own industry is what pushes its
   price, and so its quarterly points, back down.

   Like everything else a headquarters collects, it depends on the ground: sell a plot
   out from under it and it stops being a hub too. */
function hqNetworkPlots(board) {
  const out = [];
  for (const fp of board.hqFootprints || []) {
    if (fp.every((pk) => pk in board.owner)) out.push(...fp);
  }
  return out;
}
/* Does a company standing on this plot touch the network? */
function plotHasLH(board, plot) {
  const nbrs = orthOf(board, plot);
  if (nbrs.some((n) => (board.lhPlots || []).includes(n))) return true;
  const hq = hqNetworkPlots(board);
  return nbrs.some((n) => hq.includes(n));
}
/* Every district the network reaches. */
function lhDistricts(board) {
  const out = new Set();
  const add = (plot) => { const c = board.cellOf[plot]; if (c) out.add(`${c.r},${c.c}`); };
  (board.lhPlots || []).forEach(add);
  hqNetworkPlots(board).forEach(add);
  return out;
}
const lhCount = (board) => (board.lhPlots || []).length;
/* What a plot will and will not take. Three questions, asked in one place, because
   they used to be asked in several and had quietly drifted apart - the board's picker
   kept its own idea of an empty plot and was offering ground the engine would refuse.

   plotFree      nothing is standing here. A hub fills a plot; so does a building,
                 including a Megacorp headquarters and a distressed shell, both of
                 which stay on the board and stay in the way.
   plotBuildable somewhere a company may be launched: empty, and owned by somebody.
                 A headquarters occupies its plot, so nothing can be built over one.
   plotBuyable   somewhere land may be bought: empty of a HUB and unowned. A
                 headquarters' ground IS for sale - selling it out from under one is a
                 real move - but a hub's plot never is; the hub is the plot now.
   lhPlaceable   somewhere a new hub may open: empty and unowned. A hub cannot be
                 dropped onto land somebody has already paid for. */
const plotFree = (board, plot) => !(plot in board.occupiedBy) && !plotIsLH(board, plot);
const plotBuildable = (board, plot) => plot in board.owner && plotFree(board, plot);
const plotBuyable = (board, plot) => plot in board.graph && !(plot in board.owner) && !plotIsLH(board, plot);
const lhPlaceable = (board, plot) => !(plot in board.owner) && plotFree(board, plot);
/* RETAIL OPENS BRANCHES INSTEAD OF REACHING ABSTRACTLY.

   Its old ability was reach with no body: bestExtraDistrictsForRE sorted EVERY
   district on the board by open demand, took the best few, free, with nothing
   placed - and re-chose them at every single delivery. That is why Retail sold
   95% of what it made while Utilities, with the same number of rows on the
   board, sold 68%, and it is most of why Retail came out Good on five of the six
   axes an industry is judged on.

   A branch is that reach made physical. One per level, placed once on a free
   unowned plot, and from then on that is where your chain is.

   AND THE CHAIN HAS TO JOIN UP. A branch may only open in a district orthogonally
   next to one this company already covers - its home district, or a branch it has
   already opened - so the company spreads as a connected blob outward from where
   it started rather than appearing wherever the demand happens to be best.
   Diagonals do not count, the same as everywhere else on this board.

   MEASURED, THOUGH, THE JOINING-UP IS NEARLY FREE. The guess when this was
   written was that Retail's strength came from the freedom to aim its districts
   rather than from how many it got. It is the other way round: making the chain
   contiguous moves net cash per dollar of setup from 6.08 to 5.97, while cutting
   the count by one moves it to 4.47. On a four-by-four board a blob of two to
   four districts still reaches nearly as much demand as a free pick, because two
   thirds of districts carry a Retail row and the next one along is usually one of
   them. The count is the lever; the freedom is flavour - good flavour, and it
   does fix a level-1 Retail having nowhere at all to sell, but not a balance fix. It holds the ground like anything else - so it costs a disc,
   blocks the plot, and counts as a structure for what the land nearby is worth -
   and it counts towards The Omnipresent, which is about where you are, but NOT
   towards The Real-Estate Mogul, which is about how much you hold.

   Branches carry NEGATIVE ids in board.occupiedBy. Every lookup that turns an id
   back into a company already tolerates finding none, and the negative keeps
   them from ever colliding with a real one. Hospitality counts each as its own
   building, which is what any structure in range should do. */
const branchId = (bizId, n) => -(bizId * 100 + n + 1);
/* ONE BRANCH PER LEVEL, on top of the home plot: a level-1 chain sells in two districts
   and a level-4 chain in five. The designer's rule of 1 January 2027: a branch is placed
   when the company is launched and when it is upgraded, at no other time, and it HAS to be
   placed. With no disc for it, or no empty owned plot in a district next to the chain,
   the launch or the upgrade cannot happen. Buying that ground ahead is Retail's craft.

   The beginner game has no BUY, so there is never an empty owned plot to stand on: a chain
   there is its home shop alone. */
const branchesWanted = (biz) => (bizInd(biz) === "RE" ? biz.level : 0);
const branchPlotsOf = (board, biz) =>
  Object.keys(board.branches || {}).filter((k) => board.branches[k].bizId === biz.id);
const branchDistricts = (board, biz) =>
  new Set(branchPlotsOf(board, biz).map((k) => { const c = board.cellOf[k]; return `${c.r},${c.c}`; }));

/* Two districts side by side on the 4x4 grid of districts. Orthogonal only. */
function districtsTouch(a, b) {
  const [ar, ac] = a.split(",").map(Number), [br, bc] = b.split(",").map(Number);
  return Math.abs(ar - br) + Math.abs(ac - bc) === 1;
}
/* Every place the next branch may stand: an empty plot owned by somebody - by you or by a
   rival, who then draws rent from it - or one of a district's spaces with no plot, which
   nobody owns; and always in a district the chain does not cover yet, next to one it does. `picked` are branches already chosen and not yet built. */
function branchOptions(board, footprint, standing = [], picked = []) {
  const dOf = (k) => k.split(",").slice(0, 2).join(",");
  const covered = new Set([...footprint, ...standing, ...picked].map(dOf));
  return [...Object.keys(board.graph), ...freeSpaces(board)].filter((k) => (plotIsGap(board, k) || plotBuildable(board, k))
    && !footprint.includes(k) && !picked.includes(k)
    && !covered.has(dOf(k)) && [...covered].some((d) => districtsTouch(d, dOf(k))));
}
/* `n` more branches for this chain, or null when they cannot all be placed. Picked plots
   arrive from the screen or over the wire and are checked one by one in order; with none
   the best open demand is taken. Taking any reachable district never closes off another,
   so if the greedy walk runs dry no other walk would have done better. */
function planBranches(state, p, footprint, standing, n, picks) {
  const plan = [];
  if (picks && (!Array.isArray(picks) || picks.length !== n)) return null;
  while (plan.length < n) {
    const opts = branchOptions(state.board, footprint, standing, plan);
    if (!opts.length) return null;
    if (picks) {
      const want = picks[plan.length];
      if (!opts.includes(want)) return null;
      plan.push(want);
    } else {
      let best = opts[0], score = -Infinity;
      for (const k of opts) {
        const s = openIconsFor(state, "RE", k) * 10 + (state.board.owner[k] === p.id || plotIsGap(state.board, k) ? 1 : 0);
        if (s > score) { score = s; best = k; }
      }
      plan.push(best);
    }
  }
  return plan;
}
/* How many branches launching this card takes: none outside Retail, none in the beginner game. */
const branchesToLaunch = (state, bp) => (bp.ind === "RE" && !isBeginner(state) ? bp.lvl : 0);
const branchesToUpgrade = (state, b) => (bizInd(b) === "RE" && !isBeginner(state) ? 1 : 0);
function openBranches(state, p, biz, plots, log) {
  const board = state.board;
  for (const spot of plots) {
    if (plotIsGap(board, spot)) claimGap(board, spot, { ...cellAt(board, spot), near: spaceNeighbours(board, spot) });
    board.occupiedBy[spot] = branchId(biz.id, branchPlotsOf(board, biz).length);
    board.branches[spot] = { playerId: p.id, bizId: biz.id };
    if (log) log(logMsg("{0} opens a {1} branch in {2}.", p.name, biz.bp.name, plotLabel(board, spot)), p.id);
  }
}
function removeBranches(state, biz) {
  /* The branch goes; the ground stays with whoever owns it. It was this player's own
     doing when a branch seized free land, and deleting the owner was right then. Now
     the plot was somebody's before the branch opened, and closing a shopfront cannot
     dispossess them. */
  const board = state.board;
  for (const k of branchPlotsOf(board, biz)) {
    delete board.branches[k];
    delete board.occupiedBy[k];
  }
}
const LOCAL5 = { NW: [0, 0], N: [0, 2], NE: [0, 4], W: [2, 0], E: [2, 4], SW: [4, 0], S: [4, 2], SE: [4, 4] };
function isCCDistrict0(dr, dc) { return CENTER_CELLS.some(([cr, cc]) => cr - 1 === dr && cc - 1 === dc); }

/* ---------- Price lattice ----------
   Prices live on the roads, on a 9x9 lattice over the 4x4 district grid.
   Even index = a road line; odd index = a district's middle. (odd,odd) is a
   district centre and carries no price. Corner positions (even,even) sit where
   up to 4 districts meet; mid positions sit beside a district's middle plot.
   Values reproduce the printed board: 6 dead centre down to 1 at the outer edge. */
function computePriceLattice(board) {
  const exists = (dr, dc) => dr >= 0 && dr < 4 && dc >= 0 && dc < 4 && !!board.tiles[`${dr + 1},${dc + 1}`];
  const isCC = (dr, dc) => exists(dr, dc) && isCCDistrict0(dr, dc);
  const lat = {};
  for (let r = 0; r <= 8; r++) {
    for (let c = 0; c <= 8; c++) {
      const rEven = r % 2 === 0, cEven = c % 2 === 0;
      if (!rEven && !cEven) continue; // district centre: no price
      let touching;
      if (rEven && cEven) {
        const i = r / 2, j = c / 2;
        touching = [[i - 1, j - 1], [i - 1, j], [i, j - 1], [i, j]];
      } else if (rEven) {
        const i = r / 2, k = (c - 1) / 2;
        touching = [[i - 1, k], [i, k]];
      } else {
        const j = c / 2, k = (r - 1) / 2;
        touching = [[k, j - 1], [k, j]];
      }
      const live = touching.filter(([a, b]) => exists(a, b));
      const nCC = live.filter(([a, b]) => isCC(a, b)).length;
      let v;
      if (rEven && cEven) v = nCC === 4 ? 6 : nCC >= 1 ? 4 : live.length >= 2 ? 2 : 1;
      else v = nCC === 2 ? 5 : live.length === 2 ? 3 : 1;
      lat[`${r},${c}`] = v;
    }
  }
  return lat;
}
/* A plot's road-price position: district (1-indexed) + its ring slot. */
function latticeKeyForCell(cell) {
  const [lr, lc] = LOCAL5[cell.pos];
  return `${2 * (cell.r - 1) + lr / 2},${2 * (cell.c - 1) + lc / 2}`;
}
/* WHAT A PLOT COSTS: its road tag, plus PLOT_PER_STRUCTURE for every structure
   standing on the plot or orthogonally touching it.

   Five squares - this one and its four neighbours - count the buildings,
   multiply. That is the whole rule, and it is deliberately one sentence.

   THERE USED TO BE A SECOND ONE: a dollar if the plot touched a Logistic Hub.
   It was redundant, because a hub occupies a plot permanently and so already
   is a structure, and it was wrong in both directions. A plain hub moved a
   neighbour's price by $1 where a company moved it by $3, despite being the
   more permanent of the two. And a Megacorp HQ is a real company that ALSO
   counts as a hub, so a plot beside one paid $3 for the structure and $1 for
   the clause - the same building billed twice, +$4 measured.

   IT USED TO BE TWO SENTENCES AND A FOOTNOTE. Pricing counted `graph`, the
   loose adjacency that includes diagonals inside a district, which made it the
   only rule in the game where a corner counted: building and upgrading have
   always used edges only, and the rulebook had to interrupt itself under plot
   value to say corners were the exception. Counting `orth` deletes that
   special case rather than adding one, and at a table it is the difference
   between tracing diagonals around the demand block and across district seams
   and looking at four squares.

   AND IT NOW COUNTS THE PLOT ITSELF, which it never did. The ground under a
   producing factory used to cost $0.27 LESS than bare ground at four seats
   while a plot merely BESIDE that factory cost a dollar more - the building
   you were about to collect rent from was free, and being near it was not.
   That matters because such a plot is buyable: plotBuyable allows it, which is
   the whole "land trades under standing buildings" mechanic.

   THE RATE IS $3 because $1 could not reach. Measured at the moment of
   purchase, a plot carries 0.33 to 0.48 occupied neighbours - land is abundant,
   so it is bought empty - which left the adjacency term worth about 35 cents
   against a tag averaging $2.65. audit_plot_price.js swept $1 to $8 over some
   40,000 games: the premium is paid rather than dodged (the share of purchases
   made next to a structure holds near a fifth throughout), $3 roughly doubles
   what a contested plot costs against an empty one, and nothing else moves -
   winning scores, margins, companies built, cash, and lead changes per game
   all sit inside their noise bands. $4 measured equally safe; $3 leaves
   headroom, and raising a rate after table play is easier than walking one
   back.

   Forced sales went DOWN, not up, which was the worry: this is also the SELL
   price, and half of it is a solvency raise, so paying more for occupied
   ground could have turned buildings into money. It does the opposite, because
   the plot is dearer to buy back too - the move becomes a commitment rather
   than a free raise. */
const PLOT_PER_STRUCTURE = 3;
function plotValue(state, plotKeyStr) {
  const board = state.board;
  const cell = board.cellOf[plotKeyStr];
  let base = 1;
  if (cell && board.priceLattice) {
    const v = board.priceLattice[latticeKeyForCell(cell)];
    if (v !== undefined) base = v;
  }
  /* A hub is a structure. It stands on a plot and occupies it forever - nothing
     can ever be built there - so it is counted like any other building rather
     than through a clause of its own. A Megacorp HQ is caught by both tests,
     and the OR between them is what stops it being counted twice: it used to
     be, at $3 for the company plus $1 for the hub clause. */
  const isStruct = (pk) => (pk in board.occupiedBy) || plotIsLH(board, pk);
  const near = [...(board.orth[plotKeyStr] || [])].filter(isStruct).length;
  const onIt = isStruct(plotKeyStr) ? 1 : 0;
  return base + PLOT_PER_STRUCTURE * (near + onIt);
}
/* Where a hub may go, in whichever shape this game is using. Under the variant
   that is any plot with nothing standing on it; otherwise it is any road between
   two districts that has no hub yet. */
function lhPlotOptions(state) {
  return Object.keys(state.board.graph).filter((p) => lhPlaceable(state.board, p));
}
/* ---------------------------- the game log ----------------------------
   A log line is written once, on the server, into a room that players of
   different languages share - so it cannot be written as a finished sentence in
   anybody's language. logMsg() records the SHAPE of the line and the values that
   go in it; fmtEn() renders the English, which is what gets stored, and the
   client renders whichever language that player is reading.

   The placeholders are numbered, not positional: Portuguese reorders them.

   Old rooms hold plain strings from before this change. Both log
   implementations pass those straight through, so a game in progress keeps its
   history and only new lines are translatable. */
function logMsg(k, ...a) { return { k, a }; }
function fmtEn(k, a) {
  return String(k).replace(/\{(\d+)\}/g, (m, i) => (a[+i] === undefined ? m : String(a[+i])));
}
/* A log entry, whichever form it arrives in. */
function logEntry(msg, pid) {
  return (msg && typeof msg === "object" && msg.k !== undefined)
    ? { msg: fmtEn(msg.k, msg.a), k: msg.k, a: msg.a, pid }
    : { msg, pid };
}
function logNewLH(state, districts, log) {
  const names = districts.map((d) => state.board.tiles[d]).filter(Boolean);
  const grows = districts.some((d) => DEMAND_ROWS[districtFamily(state.board.tiles[d])].includes("HC"));
  log(logMsg("A new Logistic Hub opens near {0}{1}", names.join("/"), grows ? " \u2014 Healthcare can now reach it." : "."), null);
}
const districtOf = (board, plot) => { const c = board.cellOf[plot]; return c ? `${c.r},${c.c}` : null; };

function placeNewLH(state, rng, log) {
  const spots = lhPlotOptions(state);
  if (!spots.length) return;
  /* A quarter of plots have no orthogonal neighbour at all - the district centre
     is not a plot, and each tile carries only four of the eight ring positions -
     so a hub dropped there would connect nobody. Prefer somewhere it can do some
     good, and fall back to anywhere if the board is that full. */
  const useful = spots.filter((p) => orthOf(state.board, p).length > 0);
  const pool = useful.length ? useful : spots;
  /* THE FIRST PLAYER PLACES IT, SO PLACE IT FOR THEM. This used to pick uniformly
     at random, which meant the one first-player privilege that never expires was
     worth exactly nothing in every simulation here - audit_first_player.js has
     carried that warning in its header for some time, and every number anyone has
     quoted about first-player strength was measured without it. A human first
     player aims this every quarter; now the bot holding the seat does too.

     Ties keep the random pick, so where nothing distinguishes two plots the
     distribution is unchanged. */
  const chooser = byId(state, state.turnOrder[0]);
  let best = -Infinity, picks = [];
  for (const sp of pool) {
    const v = chooser ? lhPlacementScore(state, chooser, sp) : 0;
    if (v > best) { best = v; picks = [sp]; }
    else if (v === best) picks.push(sp);
  }
  const plot = picks[Math.floor(rng() * picks.length)];
  state.board.lhPlots.push(plot);
  logNewLH(state, [districtOf(state.board, plot)], log);
}
/* ---- where a company footprint may grow ----
   Strictly orthogonal: plots that share an edge, within a district or across the
   border into the next one. A building never spreads across a corner.

   `board.graph` is looser - it also joins diagonals inside a district - because it
   is the road/neighbour network, used for hub roads, the Hospitality reach and the
   adjacency bonus. Footprints are a different question and must not use it: doing
   so let a horizontal company sit on two plots that only touch at a corner. */
function freeNeighbors(board, plot) { return orthOf(board, plot).filter((n) => plotFree(board, n)); }
function ownedFreeNeighbors(board, plot) { return freeNeighbors(board, plot).filter((n) => n in board.owner); }
/* Rank candidate plots by how much demand a business of `ind` could actually reach
   from there: open icons in the home district, plus hub access if the industry can
   use it. Building blind was leaving ~80% of bot production unsold. */
function openIconsFor(state, ind, plotKeyStr) {
  const c = cellAt(state.board, plotKeyStr);
  if (!c) return 0;
  const t = state.demand && state.demand.tiles ? state.demand.tiles[`${c.r},${c.c}`] : null;
  if (!t) return 0;
  let n = 0;
  t.rows.forEach((rowInd, rowIdx) => {
    if (rowInd !== ind) return;
    const openable = rowIdx >= 2 && state.quarter <= 4 && state.demand.lateRows ? 0 : 1;
    for (let l = 0; l < 4; l++) if (openable) n += 1;
  });
  return n;
}
function plotDemandScore(state, ind, plotKeyStr) {
  let score = openIconsFor(state, ind, plotKeyStr);
  const canLH = ind !== "UT" && ind !== "RE";      // those two are never on the network
  if (canLH && plotHasLH(state.board, plotKeyStr)) score += 6;   // opens the whole hub network
  return score;
}
/* WHAT A HUB ON THIS PLOT WOULD BE WORTH TO p, who is the first player and the one
   placing it. A hub pays two ways and they are not worth the same:

     CONNECTING   a company of theirs standing orthogonally beside it joins the
                  network and reaches EVERY district the network touches. Only
                  Hospitality, Manufacturing and Technology can gain this -
                  Utilities and Retail may never use hubs at all, and Healthcare
                  is on the network already without touching one - and a company
                  that already touches a hub gains nothing from touching a second.
     EXTENDING    the hub's own district joins the network, so every company of
                  theirs that is ALREADY on it can sell there too.

   Connecting turns one district of reach into all of them, so it is weighted to
   dominate a handful of icons. Rivals who would be connected by the same hub are
   subtracted: joining two of their companies to the network to join one of yours
   is a bad hub, and the first player can see that as easily as anyone. */
function lhPlacementScore(state, p, plot) {
  const board = state.board;
  const nbrs = orthOf(board, plot);
  if (!nbrs.length) return -1;            // connects nobody, now or ever
  const seen = new Set();
  let mine = 0, rivals = 0;
  for (const k of nbrs) {
    const id = board.occupiedBy[k];
    if (id === undefined || seen.has(id)) continue;
    seen.add(id);
    for (const q of state.players) {
      const b = q.businesses.find((x) => x.id === id);
      if (!b) continue;
      if (b.distressed || b.isHQ) break;
      const ind = bizInd(b);
      if (ind === "UT" || ind === "RE" || ind === "HC") break;        // gains nothing by touching
      if (b.footprint.some((pk) => plotHasLH(board, pk))) break;      // already on the network
      if (q.id === p.id) mine++; else rivals++;
      break;
    }
  }
  let extend = 0;
  for (const b of activeBiz(p)) {
    const ind = bizInd(b);
    if (ind === "UT" || ind === "RE") continue;
    const onNet = ind === "HC" || b.footprint.some((pk) => plotHasLH(board, pk));
    if (onNet) extend += openIconsFor(state, ind, plot);
  }
  return mine * 10 - rivals * 4 + extend;
}
/* ---- how much of this company's output could actually be sold from here ----
   Built as a probe company and passed through the real eligibleSlotsFor, so it counts
   the home district, the hub network, the delivery column cap for that level and the
   Technology doubler exactly as delivery will. Bots used to value a card at
   production x price, assuming every unit sold; measured over 40 games they were only
   placing 38% of what they made and recycling the rest at $1. */
/* How many units could this company actually PLACE?

   Every route counts, because they are all places for the same production to go: its own
   industry's rows, the rows Manufacturing may route into (up to its level), and the
   businesses a Hospitality company can move to with no demand icon at all. None of them
   is extra output - a company sells what it produces and no more - but a company with
   somewhere to send its units is worth more than one without, and that is what this
   measures. */
function placeableFor(state, owner, biz) {
  const slots = eligibleSlotsFor(state, biz, owner);
  /* One unit an icon (see deliverToSlot), so icons ARE units here - times the
     Technology doubler. */
  const direct = slots.filter((s) => !s.cross).length * exchangeRate(state, biz);
  const cross = bizInd(biz) === "MA"
    ? Math.min(biz.level, slots.filter((s) => s.cross).length) : 0;
  /* The structures round a hotel are customers who pay (see hotelTrade), not icons. They
     still move units in the two older ways of playing, which have no tiers to pay. */
  const neighbours = bizInd(biz) === "HO" && !trialOn(state) ? hoBonusUnits(state, biz, owner) : 0;
  const clients = trialOn(state) ? techClients(state, biz) * exchangeRate(state, biz) : 0;
  return direct + cross + neighbours + clients;
}
/* A Technology company sells to the trades that supply it: every company standing in the
   city from an industry printed as a supplier on its card is one more icon, whoever owns
   it. A shell in the bank and a headquarters buy nothing. */
function techClients(state, biz) {
  if (bizInd(biz) !== "TE") return 0;
  const from = new Set((biz.bp.deps || []).map((d) => d.ind));
  return state.players.reduce((n, q) => n + activeBiz(q).filter((b) => b.id !== biz.id && from.has(bizInd(b))).length, 0);
}
function sellableFrom(state, owner, bp, footprint) {
  const probe = { id: -1, bp, footprint, level: bp.lvl, upgraded: false, distressed: false,
    isHQ: false, scored: false, quarterBuilt: state.quarter };
  return placeableFor(state, owner, probe);
}
/* The best any plot this player already owns could do for this blueprint. Returns null
   when they own nowhere to build, in which case the caller has nothing to judge by. */
function bestSellableFor(state, p, bp) {
  const mine = Object.keys(state.board.owner)
    .filter((k) => state.board.owner[k] === p.id && plotFree(state.board, k));
  if (!mine.length) return null;
  let best = 0;
  for (const plot of mine) best = Math.max(best, sellableFrom(state, p, bp, [plot]));
  return best;
}
/* Would this chain have room for `n` branches, if `extra` were bought as well? */
function wouldCarryBranches(state, footprint, standing, n, extra) {
  const board = state.board, plan = [];
  const view = extra && !(extra in board.owner) ? { ...board, owner: { ...board.owner, [extra]: 0 } } : board;
  while (plan.length < n) {
    const o = branchOptions(view, footprint, standing, plan);
    if (!o.length) return false;
    plan.push(o[0]);
  }
  return true;
}
/* The best plot a player holds to open this Retail card on: one its branches can follow. */
function retailHome(state, p, bp) {
  let best = null, score = -Infinity;
  for (const k of Object.keys(state.board.graph)) {
    if (!plotBuildable(state.board, k)) continue;
    const plan = planBranches(state, p, [k], [], bp.lvl);
    if (!plan) continue;
    const s = [k, ...plan].reduce((a, x) => a + openIconsFor(state, "RE", x), 0) + (state.board.owner[k] === p.id ? 0.5 : 0);
    if (s > score) { score = s; best = k; }
  }
  return best;
}
function findFootprint(board, nPlots, rng, state, ind, bp, owner) {
  if (state && bp && owner && branchesToLaunch(state, bp)) { const h = retailHome(state, owner, bp); return h ? [h] : null; }
  /* Normally you may only build on ground you already own. In the beginner mode
     there is no BUY, so building claims the ground instead and the search looks
     at every free plot nobody holds. Without this the pool is empty on turn one
     and nothing is ever built. */
  const beginner = isBeginner(state);
  const buildable = (pk) => (beginner ? !(pk in board.owner) : pk in board.owner);
  let pool = Object.keys(board.graph).filter((p) => plotFree(board, p) && buildable(p));
  if (state && bp && owner) {
    // rank by what this exact company could sell from there, falling back to the
    // cheaper home-district count only to break ties
    pool = pool.map((pk) => [pk, sellableFrom(state, owner, bp, [pk]), plotDemandScore(state, bp.ind, pk)])
               .sort((a, b) => b[1] - a[1] || b[2] - a[2])
               .map(([pk]) => pk);
  } else if (state && ind) {
    // prefer plots where this industry can actually sell
    pool = pool.map((pk) => [pk, plotDemandScore(state, ind, pk)])
               .sort((a, b) => b[1] - a[1])
               .map(([pk]) => pk);
  }
  const candidates = state && (ind || bp) ? pool : shuffle(pool, rng);
  const grow = (start) => {
    const cluster = new Set([start]);
    let frontier = freeNeighbors(board, start).filter(buildable);
    while (cluster.size < nPlots && frontier.length) {
      const idx = Math.floor(rng() * frontier.length);
      const nxt = frontier.splice(idx, 1)[0];
      if (cluster.has(nxt)) continue;
      cluster.add(nxt);
      frontier = frontier.concat(ownedFreeNeighbors(board, nxt).filter((p) => !cluster.has(p)));
    }
    return cluster.size >= nPlots ? [...cluster].slice(0, nPlots) : null;
  };
  /* A horizontal company grows by taking one more plot beside itself, so a spot with no
     empty ground next to it is a spot the company can never be upgraded from. Measured
     across 120 games, being boxed in was the single commonest reason a Utilities or
     Manufacturing company sat at level 1 all game - more common than having no money for
     the upgrade. Room to grow is therefore part of choosing where to build, not an
     afterthought at upgrade time. Vertical companies stack on their own plot and do not
     care. */
  const wantsRoom = bp ? SCALING[bp.ind] === "H" : (ind ? SCALING[ind] === "H" : false);
  if (!wantsRoom || !state || !bp || !owner) {
    for (const start of candidates) { const c = grow(start); if (c) return c; }
    return null;
  }
  const roomAround = (cluster) => {
    const set = new Set(cluster), seen = new Set();
    cluster.forEach((pk) => orthOf(board, pk).forEach((n) => {
      if (set.has(n) || seen.has(n)) return;
      // somewhere the company could later spread to: empty ground, owned or not
      if (!(n in board.occupiedBy)) seen.add(n);
    }));
    return seen.size;
  };
  let best = null, bestScore = -Infinity;
  for (const start of candidates.slice(0, 24)) {
    const cluster = grow(start);
    if (!cluster) continue;
    // units it could place now, plus what having somewhere to grow into is worth
    const score = sellableFrom(state, owner, bp, cluster) + Math.min(2, roomAround(cluster)) * 1.5;
    if (score > bestScore) { bestScore = score; best = cluster; }
  }
  if (best) return best;
  for (const start of candidates) { const c = grow(start); if (c) return c; }
  return null;
}
/* Is this footprint one connected building? Every plot must be reachable from every
   other by orthogonal steps within the footprint itself.

   Checked in the engine rather than only in the plot picker: online the footprint
   arrives over the wire, and the server must never take a client's word for the shape
   of a building. A three-plot company made of three unconnected plots used to be
   accepted, and diagonal ones were accepted everywhere. */
function footprintIsContiguous(board, footprint) {
  if (!Array.isArray(footprint) || !footprint.length) return false;
  if (new Set(footprint).size !== footprint.length) return false;      // no plot listed twice
  const want = new Set(footprint);
  const seen = new Set([footprint[0]]);
  const queue = [footprint[0]];
  while (queue.length) {
    const cur = queue.shift();
    for (const n of orthOf(board, cur)) {
      if (!want.has(n) || seen.has(n)) continue;
      seen.add(n);
      queue.push(n);
    }
  }
  return seen.size === want.size;
}
function adjacentFreePlot(board, footprint, rng, state, biz, owner) {
  const opts = new Set();
  footprint.forEach((p) => ownedFreeNeighbors(board, p).forEach((n) => opts.add(n)));
  footprint.forEach((p) => opts.delete(p));
  const arr = [...opts];
  if (!arr.length) return null;
  /* Growing sideways can reach into the next district, so where the new plot goes
     decides how much the bigger company can sell. Take the plot that opens the most
     demand; a random one was as likely to face a wall. */
  if (state && biz && owner) {
    let best = arr[0], bestSell = -1;
    for (const plot of arr) {
      const grown = { ...biz, level: biz.level + 1, footprint: [...footprint, plot] };
      const sell = eligibleSlotsFor(state, grown, owner).filter((s) => !s.cross).length;
      if (sell > bestSell) { bestSell = sell; best = plot; }
    }
    return best;
  }
  return arr[Math.floor(rng() * arr.length)];
}

/* ============================== DEMAND POOL (per-district 4x4 grid) ============================== */

const HC_CARRYING_FAMILIES = Object.entries(DEMAND_ROWS).filter(([f, rows]) => rows.includes("HC")).map(([f]) => f);
function makeDemandPool(board, rng) {
  const tiles = {};
  Object.entries(board.tiles).forEach(([key, tname]) => {
    const fam = districtFamily(tname);
    tiles[key] = { rows: DEMAND_ROWS[fam] };
  });
  return { tiles, hcBonusTiles: [], used: {} };
}
/* DEMAND IS A RATE, NOT A STOCK. An icon is never used up: it is open to every
   company every quarter, absorbs one unit (two from Technology), and the only thing
   that closes it is the quarter gate on rows 3-4. The table plays it with no cubes
   on the grid, and measured in audit_demand_flow.js and audit_revenue.js it removes
   the race for icons entirely - delivery order stops being worth anything - and
   halves the share of small-company quarters that see no demand at all.

   What IS tracked is that one company cannot sell into the same icon twice in one
   quarter: `used` maps a company to the icons it has delivered to this quarter and
   is cleared when the next Production begins. A game saved before this existed has
   no `used` and reads as nobody having sold yet, which is right for a quarter that
   has not started. */
function unlockY2(pool) { /* rows 2-3 gate purely on quarter at read-time; nothing to mutate */ }
function resetDeliveries(pool) { pool.used = {}; }
const slotKey = (tileKey, rowIdx, levelIdx) => `${tileKey}|${rowIdx}|${levelIdx}`;
function slotUsedBy(pool, bizId, tileKey, rowIdx, levelIdx) {
  const u = pool.used && pool.used[bizId];
  return !!(u && u[slotKey(tileKey, rowIdx, levelIdx)]);
}
function markSlotUsed(pool, bizId, tileKey, rowIdx, levelIdx) {
  if (!pool.used) pool.used = {};
  (pool.used[bizId] = pool.used[bizId] || {})[slotKey(tileKey, rowIdx, levelIdx)] = 1;
}
/* Open to a given company this quarter: the row's year gate, and whether this
   company has already sold there. A probe company (id -1) has sold nowhere. */
function slotOpen(pool, tileKey, rowIdx, levelIdx, quarter, bizId) {
  const t = pool.tiles[tileKey];
  if (!t) return false;
  if (rowIdx >= 2 && quarter <= 4 && pool.lateRows) return false;   // rows 3-4 wait for Year 2 only under the lateRows variant
  return bizId === undefined || !slotUsedBy(pool, bizId, tileKey, rowIdx, levelIdx);
}
function slotIndustry(pool, tileKey, rowIdx) { return pool.tiles[tileKey]?.rows[rowIdx]; }

/* ---- reachability: which tiles can a business deliver to ---- */
function tileGridDist(a, b) {
  const [ar, ac] = a.split(",").map(Number), [br, bc] = b.split(",").map(Number);
  return Math.max(Math.abs(ar - br), Math.abs(ac - bc));
}
function footprintDistricts(board, footprint) {
  return new Set(footprint.map((plot) => { const c = board.cellOf[plot]; return `${c.r},${c.c}`; }));
}
function allDistrictKeys(board) { return [...new Set(Object.keys(board.cellOf).map((p) => { const c = board.cellOf[p]; return `${c.r},${c.c}`; }))]; }
function bestExtraDistrictsForRE(state, biz, count, home) {
  const others = allDistrictKeys(state.board).filter((d) => !home.has(d));
  const openCount = (d) => {
    const t = state.demand.tiles[d];
    if (!t) return 0;
    let n = 0;
    t.rows.forEach((rowInd, rowIdx) => {
      if (rowInd !== "RE") return;
      for (let l = 0; l < Math.min(biz.level, 4); l++) if (slotOpen(state.demand, d, rowIdx, l, state.quarter, biz.id)) n++;
    });
    return n;
  };
  others.sort((a, b) => openCount(b) - openCount(a) || tileGridDist([...home][0], a) - tileGridDist([...home][0], b));
  return others.slice(0, count);
}
/* A level-N Utility reads demand across an N x N block of districts that also
   encompasses its whole footprint. The old test (distance < level from ANY home
   district) actually described a (2N-1) x (2N-1) block, so a level-3 Utility could
   see the entire city instead of nine districts.

   Where the footprint sits inside the block is a choice - a company straddling two
   districts can usually place its block several ways - and the game makes that choice
   by taking the one with the most open demand in it.

   THE BLOCK IS THEN HELD FOR THE QUARTER. It used to be recomputed on every single
   call, and the score it was chosen by counts OPEN slots: so selling into the block
   lowered its score until a rival block overtook it, and the set of districts the
   company could reach changed underneath the player mid-delivery. It flipped back and
   forth on 83% of Utilities. Districts appeared and vanished from the grid between one
   click and the next, which is precisely what it looked like from the other side. */
function bestUtBlock(state, biz, home) {
  const board = state.board;
  const N = biz.level;
  const rs = [...home].map((h) => +h.split(",")[0]);
  const cs = [...home].map((h) => +h.split(",")[1]);
  const minR = Math.min(...rs), maxR = Math.max(...rs);
  const minC = Math.min(...cs), maxC = Math.max(...cs);
  const real = allDistrictKeys(board);          // hoisted: this was recomputed per cell
  // every N x N block that still encompasses the whole footprint
  const blocks = [];
  for (let r0 = maxR - N + 1; r0 <= minR; r0++) {
    for (let c0 = maxC - N + 1; c0 <= minC; c0++) {
      const cells = [];
      for (let r = r0; r < r0 + N; r++) for (let c = c0; c < c0 + N; c++) cells.push(`${r},${c}`);
      blocks.push(cells.filter((d) => real.includes(d)));
    }
  }
  // the owner picks one block, so take the one offering the most open demand
  const score = (cells) => cells.reduce((acc, d) => {
    const t = state.demand && state.demand.tiles ? state.demand.tiles[d] : null;
    if (!t) return acc;
    let k = 0;
    t.rows.forEach((rowInd, ri) => {
      if (rowInd !== "UT") return;
      for (let l = 0; l < Math.min(biz.level, 4); l++) if (slotOpen(state.demand, d, ri, l, state.quarter, biz.id)) k++;
    });
    return acc + k;
  }, 0);
  let best = blocks[0] || [...home];
  let bestScore = score(best);
  for (const b of blocks) {
    const s = score(b);
    if (s > bestScore) { best = b; bestScore = s; }
  }
  return best;
}
function utBlock(state, biz, home) {
  /* A company a bot is only imagining has no identity to remember a block against,
     and must not be allowed to write one down for a real company to find. */
  if (!biz || biz.id === undefined || biz.id < 0) return bestUtBlock(state, biz, home);
  state.utBlocks = state.utBlocks || {};
  const held = state.utBlocks[biz.id];
  // an upgrade changes the size of the block, so it is chosen again
  if (held && held.quarter === state.quarter && held.level === biz.level) return held.cells;
  const cells = bestUtBlock(state, biz, home);
  state.utBlocks[biz.id] = { quarter: state.quarter, level: biz.level, cells };
  return cells;
}
/* How many districts BEYOND its own a Retail company may sell into: its branches -
   one fewer than its level - plus one while its owner's Supply Chain Expert bump is
   live. This is the single number the delivery picker, the server and the reach
   calculation all read, so a human and a bot holding the same persona get the same
   reach. */
function reAllowance(state, biz, owner) {
  const p = owner || ownerOf(state, biz);
  const bonus = (p && state.reExtraDistrict && state.reExtraDistrict[p.id]) ? 1 : 0;
  return branchesWanted(biz) + bonus;
}
function reachableDistricts(state, biz, chosenExtra) {
  const board = state.board;
  const home = footprintDistricts(board, biz.footprint);
  const out = new Set(home);
  // Utilities and Retail can never use Logistic Hubs; Healthcare uses the network natively,
  // everyone else needs a footprint plot actually touching a hub.
  // Utilities and Retail are never on the network: UT already reads a block of
  // districts of its own and RE picks extra districts outright, so giving them hubs
  // as well made them reach everywhere at once.
  const canUseLH = bizInd(biz) !== "UT" && bizInd(biz) !== "RE";
  const touchesAnyLH = biz.footprint.some((plot) => plotHasLH(board, plot));
  if (canUseLH && (bizInd(biz) === "HC" || touchesAnyLH)) {
    /* One shared network: every district any hub reaches becomes reachable - except to
       Healthcare, which needs no hub beside it but is referred patients from one hub
       district per level. The best ones are taken for it: nobody would choose worse. */
    let hubs = [...lhDistricts(board)];
    if (bizInd(biz) === "HC") {
      const rows = (d) => (state.demand.tiles[d] ? state.demand.tiles[d].rows : [])
        .filter((ri, i) => ri === "HC" && slotOpen(state.demand, d, i, 0, state.quarter)).length;
      hubs = hubs.filter((d) => !home.has(d)).sort((a, b) => rows(b) - rows(a) || (a < b ? -1 : 1)).slice(0, biz.level);
    }
    hubs.forEach((d) => out.add(d));
  }
  if (bizInd(biz) === "UT") utBlock(state, biz, home).forEach((d) => out.add(d));
  if (bizInd(biz) === "RE") {
    /* Where the chain stands, not where it fancies this quarter. */
    // ...and trades: a branch on ground nobody owns any more is shut, like any company
    branchPlotsOf(board, biz).filter((k) => k in board.owner || plotIsGap(board, k)).forEach((k) => out.add(districtOf(board, k)));
    /* The Supply Chain Expert still reaches one district further, and that one is
       still a choice rather than a building - it is a person, not a shop. Being a
       choice, it is PINNED for the length of a delivery. bestExtraDistrictsForRE
       ranks by OPEN icons, so recomputing it mid-delivery makes it drift the
       moment this company fills the icons it was picked for - which is the exact
       bug the old per-delivery pin on reChoices existed to stop, and which
       test_re_reach_stable caught coming back through this one line. */
    const bonus = reAllowance(state, biz) - branchesWanted(biz);
    if (bonus > 0) {
      state.reBonusPick = state.reBonusPick || {};
      if (!state.reBonusPick[biz.id]) {
        const covered = new Set([...home, ...branchDistricts(board, biz)]);
        state.reBonusPick[biz.id] = bestExtraDistrictsForRE(state, biz, bonus, covered);
      }
      state.reBonusPick[biz.id].forEach((d) => out.add(d));
    }
  }
  return out;
}
function adjacencyBonusCount(state, biz) {
  const board = state.board;
  const seen = new Set();
  biz.footprint.forEach((plot) => {
    board.graph[plot].forEach((n) => {
      if (biz.footprint.includes(n)) return;
      const occupied = n in board.occupiedBy;
      if (occupied || plotIsLH(board, n) || plotHasLH(board, n)) seen.add(n);
    });
  });
  return seen.size;
}
function exchangeRate(state, biz) {
  if (bizInd(biz) === "TE") return 2;   // Technology is the only doubler
  return 1;
}
/* Every plot within `level` steps of this company's footprint, the footprint itself
   excluded. Walked breadth-first over plots that share an edge - no corners - so "within 3" means three plots
   away by road, not three plots as the crow flies. */
function plotsWithinReach(board, footprint, level) {
  const foot = new Set(footprint);
  const seen = new Set(footprint);
  let frontier = [...footprint];
  const out = [];
  for (let step = 0; step < level; step++) {
    const next = [];
    for (const plot of frontier) {
      for (const n of orthOf(board, plot)) {
        if (seen.has(n)) continue;
        seen.add(n);
        next.push(n);
        if (!foot.has(n)) out.push(n);
      }
    }
    frontier = next;
    if (!frontier.length) break;
  }
  return out;
}
/* Hospitality sells one unit per demand icon like everyone else, but additionally moves
   one extra unit for every business or Logistic Hub within `level` plots of its footprint.
   Those extra units are sold straight at the industry price - they need no demand icon.

   Count each thing ONCE. This used to ask plotHasLH of every plot in reach, and
   plotHasLH answers a different question - "would a company standing here be on the
   network?" - which is true of every plot ADJACENT to a hub as well as the hub itself.
   A single hub was therefore counted once for its own plot and again for each of the
   plots around it, so two hubs beside a level-3 casino paid for five units. A Megacorp
   headquarters is counted as the business it is, not a second time as the hub it also
   acts as. */
function hoBonusUnits(state, biz, owner) {
  if (bizInd(biz) !== "HO") return 0;
  const board = state.board;
  const inReach = plotsWithinReach(board, biz.footprint, biz.level);
  const businesses = new Set();
  for (const k of inReach) {
    const id = board.occupiedBy[k];
    if (id !== undefined && id !== biz.id) businesses.add(id);
  }
  const hubs = inReach.filter((k) => plotIsLH(board, k)).length;
  return businesses.size + hubs;
}
/* THE HOTEL TRADE. At the end of Revenue, once everybody has been paid, a Hospitality
   company collects from every structure within its level in plots: its own level times
   the structure's, in dollars. A level-2 hotel next to a level-3 company takes $6. A
   company counts once, at its full level, however many of its plots are in reach; a
   branch is a level-1 building; a hub is level 2 and the bank pays for it. Your own
   buildings would be paying you, so they pay nothing, and nobody answers for a shell in
   the bank. A closed company is still standing, so it still pays. */
const HUB_LEVEL = 2;
function structureOwner(state, plot) {
  const br = state.board.branches && state.board.branches[plot];
  if (br) return state.players.find((q) => q.id === br.playerId) || null;
  const id = state.board.occupiedBy[plot];
  for (const q of state.players) {
    const b = q.businesses.find((x) => x.id === id);
    if (b) return b.distressed ? null : q;
  }
  return null;
}
function hotelTrade(state, p, biz) {
  const out = { hubs: 0, own: 0, payers: new Map(), total: 0 };
  if (bizInd(biz) !== "HO" || !trialOn(state)) return out;
  const counted = new Set();
  for (const k of plotsWithinReach(state.board, biz.footprint, biz.level)) {
    if (plotIsLH(state.board, k)) { out.hubs += biz.level * HUB_LEVEL; continue; }
    const id = state.board.occupiedBy[k];
    if (id === undefined || id === biz.id || counted.has(id)) continue;
    counted.add(id);
    const q = structureOwner(state, k);
    if (!q) continue;
    const branch = state.board.branches && state.board.branches[k];
    const due = biz.level * (branch ? 1 : q.businesses.find((x) => x.id === id).level);
    if (p && q.id === p.id) out.own += due;
    else out.payers.set(q.id, (out.payers.get(q.id) || 0) + due);
  }
  out.total = out.hubs + [...out.payers.values()].reduce((a, b) => a + b, 0);
  return out;
}
/* Paid in turn order. A player who cannot find the whole amount pays what they have: a
   night at somebody's hotel never forces a sale. */
function runHotelTrade(state, log) {
  if (!trialOn(state)) return;
  for (const id of state.turnOrder) {
    const p = byId(state, id);
    for (const b of activeBiz(p)) {
      if (bizInd(b) !== "HO" || !businessCanProduce(state, b)) continue;
      const trade = hotelTrade(state, p, b);
      let got = trade.hubs;
      trade.payers.forEach((n, qid) => {
        const q = byId(state, qid), due = Math.min(Math.max(0, Math.floor(q.cash)), n);
        q.cash -= due; got += due;
      });
      p.cash += got;
      if (log && got > 0) log(logMsg("{0} collects ${1} from the structures around it: ${2} from the bank, ${3} from other players.", b.bp.name, got, trade.hubs, got - trade.hubs), p.id);
    }
  }
}
function ownerOf(state, biz) {
  return state.players.find((pl) => pl.businesses.includes(biz)) || null;
}
/* How deep into a demand row a company may sell. Normally that is its level, but a
   Public Health Director's clinics serve any column whatever their size.

   Everything that decides what may be delivered reads this one function: the bots'
   auto-delivery, the engine's own check, and the demand grid the human clicks. It
   was three separate copies of the rule before, and the grid's copy did not know
   about the persona - so the ability worked for bots and did nothing at all for the
   player holding it. */
function deliveryColumnCap(state, biz, owner) {
  const p = owner || ownerOf(state, biz);
  if (bizInd(biz) === "HC" && readsWholeRow(state, p)) return 4;
  /* One column higher in the beginner mode. The demand-depth note below says a
     level-1 company is unchanged by the depth rule "because a level-1 company
     still only reaches the level-1 icon" - and with no UPGRADE that is nearly
     every company, while a level-1 Retail makes four units and column 1 takes
     one. A clean row absorbs 3 instead of 1 at level 1, 6 instead of 3 at
     level 2, 10 instead of 6 at level 3. It is deliberately NOT in the full
     game: it compresses top-to-bottom capacity from 6x to 3.3x, which is right
     where you cannot upgrade and wrong where you can. */
  return Math.min(biz.level + (isBeginner(state) ? 1 : 0), 4);
}
/* The beginner game has no UPGRADE, where the Public Health Director's hub and the
   White-Label Supplier's free space happen, so there the two keep their older powers: the
   Director's clinics read every column, and only the Supplier is paid the best price in
   its district. */
const readsWholeRow = (state, p) => isBeginner(state) && hasPersona(p, "preventive");
/* `owner` is normally found from the state, but a bot weighing a company it has not
   built yet has no owner to find - it passes one in. Everything else is identical, so
   a bot's idea of what it could sell is the delivery rule itself, not a copy of it. */
function eligibleSlotsFor(state, biz, owner) {
  const __owner = owner || ownerOf(state, biz);
  const reach = reachableDistricts(state, biz);
  const ind = bizInd(biz), lvl = biz.level;
  const cap = deliveryColumnCap(state, biz, __owner);
  const out = [];
  reach.forEach((tileKey) => {
    const t = state.demand.tiles[tileKey];
    if (!t) return;
    t.rows.forEach((rowInd, rowIdx) => {
      if (rowInd !== ind) return;
      for (let levelIdx = 0; levelIdx < cap; levelIdx++) {
        if (slotOpen(state.demand, tileKey, rowIdx, levelIdx, state.quarter, biz.id)) out.push({ tileKey, rowIdx, levelIdx, cross: false });
      }
    });
  });
  if (ind === "MA") {
    const home = footprintDistricts(state.board, biz.footprint);
    home.forEach((tileKey) => {
      const t = state.demand.tiles[tileKey];
      if (!t) return;
      t.rows.forEach((rowInd, rowIdx) => {
        if (rowInd === ind) return; // own-industry slots already covered above
        for (let levelIdx = 0; levelIdx < Math.min(lvl, 4); levelIdx++) {
          if (slotOpen(state.demand, tileKey, rowIdx, levelIdx, state.quarter, biz.id)) out.push({ tileKey, rowIdx, levelIdx, cross: true });
        }
      });
    });
  }
  return out;
}
function deliverToSlot(state, biz, tileKey, rowIdx, levelIdx, cross) {
  if (!slotOpen(state.demand, tileKey, rowIdx, levelIdx, state.quarter, biz.id)) return 0;
  const slotInd = slotIndustry(state.demand, tileKey, rowIdx);
  if (cross) {
    if (bizInd(biz) !== "MA" || slotInd === bizInd(biz)) return 0;
    if (!footprintDistricts(state.board, biz.footprint).has(tileKey)) return 0;
  } else if (slotInd !== bizInd(biz)) return 0;
  if (levelIdx >= deliveryColumnCap(state, biz)) return 0;
  /* Reach is a rule, not a hint. It used to live only in eligibleSlotsFor - the
     function that decides which cells the grid highlights - so the engine itself would
     accept a delivery into any district on the board from any company, whether it could
     see that district or not. The grid was the only thing enforcing it, which means it
     was enforced for anyone clicking the grid and for nobody reaching the endpoint
     another way. */
  if (!reachableDistricts(state, biz).has(tileKey)) return 0;
  /* An icon absorbs ONE unit, every quarter, from every company that reaches it -
     two from Technology, which is the only doubler. A level-3 company reaches columns
     1-3, so one row of its industry takes three of its units a quarter, forever.

     It used to absorb its own column - 1 + 2 + 3 = 6 from that row, once, and then it
     was gone for everybody until Year 3. That was the fix audit_demand_depth.js
     shipped for two thirds of production being recycled; the rate rule gets the
     waste lower still (45% to 31% in audit_revenue.js) by letting the same icons pay
     every quarter instead of paying more once, and nobody is racing anybody for them.

     Cross-selling moves one unit per icon too: Manufacturing reaching into somebody
     else's row, and letting it scale would make a level-3 Manufacturing better at
     every industry than the industry is at itself. */
  markSlotUsed(state.demand, biz.id, tileKey, rowIdx, levelIdx);
  return cross ? 1 : exchangeRate(state, biz);
}
/* What one unit of this company's output is actually worth to this owner, including
   any persona effect. `slotInd` is the row being sold into, which only differs from the
   company's own industry when Manufacturing cross-sells. */
function unitPrice(state, p, biz, slotInd) {
  const own = price(state.pm, bizInd(biz));
  if (slotInd && slotInd !== bizInd(biz)) {
    /* A White-Label Supplier MAY take the price of the row it sells into. Nobody
       chooses the lower of two prices, so "may" is the better of the two - which also
       means the persona can never cost its holder money, as it could when the row's
       price had fallen below Manufacturing's own. */
    return hasPersona(p, "product_mgr") ? Math.max(own, price(state.pm, slotInd)) : own;
  }
  /* A Concession Holder MAY sell Utilities at $1 over the price - but only in a quarter
     they have chosen to, because using it costs the market a step at quarter end. */
  if (bizInd(biz) === "UT" && concessionOn(state, p)) return own + 1;
  return own;
}
/* The Concession is switched on for one quarter at a time, at the start of Revenue,
   alongside the Supply Chain Expert's choice. Nothing is decided for the holder. */
function concessionOn(state, p) {
  return !!(hasPersona(p, "gov_rel") && state.concessionOn && state.concessionOn[p.id]);
}
/* Whether the holder has anything to decide this quarter: a Utilities company that
   will actually produce. */
function concessionAvailable(state, p) {
  return hasPersona(p, "gov_rel") && activeBiz(p).some((b) => bizInd(b) === "UT" && businessCanProduce(state, b) && bizProd(b) > 0);
}
/* A premium unit sold marks the quarter; the price falls once at its end. */
function noteConcessionSale(state, p, biz, units) {
  if (units > 0 && bizInd(biz) === "UT" && concessionOn(state, p)) {
    state.concessionUsed = state.concessionUsed || {};
    state.concessionUsed[p.id] = true;
  }
}
/* What ONE unit sold into a particular icon pays. This is unitPrice with the one
   effect that depends on the icon rather than the row: a Public Health Director's
   clinic may serve columns above its level, and those units pay $1 less. Bots' slot
   ordering, the engine's payment and the human's grid all read this one function. */
function slotPay(state, p, biz, slot) {
  const slotInd = slot.cross ? slotIndustry(state.demand, slot.tileKey, slot.rowIdx) : null;
  let pay = unitPrice(state, p, biz, slotInd);
  if (!slot.cross && aboveLevelDiscount(state, p, biz, slot.levelIdx)) pay -= 1;
  return Math.max(1, pay);
}
function aboveLevelDiscount(state, p, biz, levelIdx) {
  return bizInd(biz) === "HC" && readsWholeRow(state, p) && levelIdx >= biz.level;
}
/* A company sells exactly what it produces - no more.

   Manufacturing's cross-sell and Hospitality's neighbour trade are both ROUTES for that
   production, not extra output. Cross-selling used to run on a budget of its own, so a
   level-2 Manufacturing with 6 production really sold 8; the neighbour trade was taken
   off the top before the demand board was even looked at. Both now come out of the same
   units, which is what makes them decisions: where to send a unit, not whether to
   conjure one. */
function autoDeliver(state, p, biz) {
  /* Retail used to need its extra districts PINNED here for the length of a
     delivery, because reachableDistricts recomputed them by open-icon count on
     every slot and the pick drifted the moment it filled the icons it had been
     counting on. A branch cannot drift: it is a building, placed once, and
     reachableDistricts reads where it stands. Nothing to pin any more. */
  let remaining = bizProd(biz);
  let crossAllowance = bizInd(biz) === "MA" ? biz.level : 0;
  let earned = 0;

  /* Icons first, best-paying first - which is not a fixed order, because a White-Label
     Supplier is paid the price of the row it cross-sells into, and that can beat its
     own industry. The businesses around a Hospitality company take whatever is left. */
  const slots = eligibleSlotsFor(state, biz).map((s) => ({ ...s, pay: slotPay(state, p, biz, s) }))
    .sort((a, b) => b.pay - a.pay);
  for (const s of slots) {
    if (remaining <= 0) break;
    if (s.cross && crossAllowance <= 0) continue;
    const got = deliverToSlot(state, biz, s.tileKey, s.rowIdx, s.levelIdx, s.cross);
    if (got <= 0) continue;
    const n = Math.min(got, remaining);
    earned += n * s.pay;
    remaining -= n;
    if (s.cross) crossAllowance -= n;
    noteConcessionSale(state, p, biz, n);
  }

  // whatever the icons could not take, Hospitality moves to its neighbours at full price
  const hoBonus = Math.min(remaining, hoBonusUnits(state, biz, p));
  if (hoBonus > 0) { earned += hoBonus * unitPrice(state, p, biz); remaining -= hoBonus; noteConcessionSale(state, p, biz, hoBonus); }

  const leftover = Math.max(0, remaining);
  p.cash += earned + leftover * 1;
}

function humanDeliver(state, human, tileKey, rowIdx, levelIdx, cross, log) {
  const bizId = state.deliveringBizId;
  const biz = human.businesses.find((b) => b.id === bizId);
  if (!biz) return false;
  /* The cross-sell cap is a rule, not a hint. It used to live only in the demand grid,
     which stops highlighting cross cells once the allowance is spent - so the cap held
     for anyone clicking the grid and not for anyone reaching the endpoint another way. */
  if (cross && (state.crossSellRemaining[bizId] || 0) <= 0) return false;
  if ((state.deliveryRemaining[bizId] || 0) <= 0) return false;
  const got = deliverToSlot(state, biz, tileKey, rowIdx, levelIdx, cross);
  if (got <= 0) return false;
  /* The icon is filled whole, but the player is paid only for the units they actually
     had left - exactly as autoDeliver caps a bot. A human with one unit left clicking
     a column-3 icon used to be paid for three. */
  const n = Math.min(got, state.deliveryRemaining[bizId] || 0);
  /* Pay through unitPrice, the same as the bots. This used to charge the plain market
     price, so a human holding White-Label Supplier or Concession Holder never actually
     collected what their persona promised - only the bots did. */
  const paid = n * slotPay(state, human, biz, { tileKey, rowIdx, levelIdx, cross });
  human.cash += paid;
  noteConcessionSale(state, human, biz, n);
  /* Cross-selling spends production like any other delivery. crossSellRemaining is a
     CAP on how many of those units may be routed outside the company's own industry,
     not a second pile of goods. */
  state.deliveryRemaining[bizId] = Math.max(0, (state.deliveryRemaining[bizId] || 0) - n);
  if (cross) state.crossSellRemaining[bizId] = Math.max(0, (state.crossSellRemaining[bizId] || 0) - n);
  log(logMsg("{0} delivers {1} {2}{3} to {4} for ${5}.", human.name, n, bizInd(biz), cross ? " (cross-sell)" : "", state.board.tiles[tileKey], paid), human.id);
  return true;
}


/* ---------------------------- the price track ----------------------------
   One marker per industry on a track running $2 to $12. Every event is worth a
   WHOLE DOLLAR - one company built takes its own good down $1, one supplier
   appearance takes that supplier up $1 - so the marker lands on a number every
   time and the blank cells the track used to carry are gone.

   The cell arithmetic below is kept because saved games are stored in cells and
   because it is what makes the migration from the old half-dollar track work.
   Two cells to the dollar, and both constants move two cells, so odd cells are
   simply never occupied in a new game.

       cell   0   2   4   6  ...  20
       reads $2  $3  $4  $5  ...  $12

   $1 is no longer a price. It is what the bank pays for production the demand
   board could not absorb, and the floor now sits a full dollar above it - so a
   flooded good is still worth twice what binning it is worth, which was not true
   when the track bottomed out at the recycling rate.

   Every move is TWO cells, so a marker only ever sits on an even one and every
   even cell is a whole dollar. The odd cells are left over from the half-dollar
   step; a marker on one reads as the next number up, which is what lets a game
   saved under the old rules carry on without resetting every price.

   Two things move a marker, and they are equal and opposite:

     APPEARING AS A SUPPLIER on a Blueprint somebody builds moves it UP $1.
     BEING BUILT moves that industry's own marker DOWN $1.

   So an industry that is built as often as it is needed sits still, and one
   company is a whole dollar either way - from $3, one more company built takes
   it to the $2 floor.

   The marker STOPS at each end. That is the reason this is one clamped position
   rather than the two counters it used to be: with separate demand and offer
   tallies, an industry that "should" have been $14 had to be built four times
   before the price moved at all, because the arithmetic was still unwinding an
   overshoot nobody could see. A marker parked on $10 comes off $10 the moment
   one company is built, which is what a track on a table would do.

   A dollar a supplier appearance was tried and measured, and it was too much: it
   roughly doubled the winner's margin over second place and took the winning
   score at six seats from 111 to 173, because a Blueprint lists about two
   suppliers, so every build pushed $2 of price into the city and took only half a
   dollar out of its own. The city inflated. One cell each way keeps the visible
   track and the hard stops - which were the real improvements - without that.
   See audit_price_track.js. */
const PRICE_MIN = 2, PRICE_MAX = 12;
const CELL_MIN = 0, CELL_MAX = (PRICE_MAX - PRICE_MIN) * 2;   // 20
const cellOfPrice = (p) => (p - PRICE_MIN) * 2;
const clampCell = (c) => Math.max(CELL_MIN, Math.min(CELL_MAX, c));

function makePriceMatrix() {
  const cell = {};
  INDUSTRIES.forEach((i) => { cell[i] = cellOfPrice(BASE_PRICE[i]); });
  return { cell };
}
/* A game saved before the track existed carries `demand` and `offer` instead. Read
   its price the old way and put the marker where that lands, so a match in progress
   survives the change rather than starting Year 2 with every price reset. */
function trackCell(pm, ind) {
  if (pm.cell && pm.cell[ind] !== undefined) return pm.cell[ind];
  const old = BASE_PRICE[ind]
    + Math.floor(((pm.demand || {})[ind] || 0) / 2)
    - Math.floor(((pm.offer || {})[ind] || 0) / 2);
  return clampCell(cellOfPrice(Math.max(PRICE_MIN, Math.min(PRICE_MAX, old))));
}
function price(pm, ind) {
  return PRICE_MIN + Math.ceil(trackCell(pm, ind) / 2);
}
function moveMarker(pm, ind, cells) {
  if (!pm.cell) pm.cell = {};
  pm.cell[ind] = clampCell(trackCell(pm, ind) + cells);
}
/* Building a company: its own industry down $1, every industry it lists as a
   supplier up $1. Both are two cells. A Blueprint with two suppliers therefore
   lifts $2 of price into the city and takes $1 out of its own. */
const SUPPLIER_CELLS = 2, BUILT_CELLS = -2;
function onLaunch(pm, ind, depInds) {
  moveMarker(pm, ind, BUILT_CELLS);
  depInds.forEach((d) => moveMarker(pm, d, SUPPLIER_CELLS));
}

/* ============================== GAME ENGINE ============================== */

const BP_SELL_PRICE = { 1: 4, 2: 8, 3: 12 };
/* Forced liquidation is punishing by design: a Blueprint fetches half what the same
   card would earn through a voluntary SELL (4/8/12 -> 2/4/6). */
const BP_SOLVENCY_PRICE = { 1: 2, 2: 4, 3: 6 };
/* ============================== PERSONAS ==============================
   Optional asymmetric powers, one per industry. Off unless a game is created with
   personas enabled, so the base game is unchanged. Each is a tilt, not a cage: the
   industry entry bonus still pushes everyone toward breadth. */
const PERSONAS = {
  /* Every ability is something its holder MAY do. Some there is never a reason to
     decline - a dollar more is a dollar more - and those simply happen; the wording
     says "may" so the six read alike. The ones that can cut both ways are real choices
     the player is asked about: which way a company grows, and whether to lift a rival
     industry's price at all. */
  tech_savvy:  { ind: "TE", name: "Systems Architect",
    blurb: "Your Technology companies may upgrade vertically, stacking on one plot instead of needing a free neighbour - or spread as Technology usually does. You choose at each upgrade." },
  preventive:  { ind: "HC", name: "Public Health Director",
    blurb: "When you upgrade a company you may also move one Logistic Hub to any empty, unowned plot.",
    beginner: "Your Healthcare companies reach every column of a Healthcare row whatever their level - they may count all four icons where a level-1 company counts one." },
  product_mgr: { ind: "MA", name: "White-Label Supplier",
    blurb: "When you upgrade, your Manufacturing may grow into one of the four spaces of a district that have no plot, if it touches the company. Nobody owns that space: no rent, and it can never be bought.",
    beginner: "Your Manufacturing may be paid the best price among the rows of its own district, its own row included: that is the price its tiers are checked against." },
  customer_or: { ind: "HO", name: "Resort Developer",
    blurb: "Your Hospitality companies may upgrade horizontally, spreading across plots so more businesses and hubs sit adjacent to them - or stack as Hospitality usually does. You choose at each upgrade." },
  supply_chain:{ ind: "RE", name: "Supply Chain Expert",
    blurb: "At the start of Closing, you may raise one industry you do NOT operate by one step; your Retail then reaches one extra district this quarter. You may also decline." },
  gov_rel:     { ind: "UT", name: "Concession Holder",
    blurb: "At the start of Closing you may switch your concession on: your Utilities then read the market price as $1 higher this quarter - the higher price is the one their tiers are checked against. Every quarter you are paid at that premium, the Utilities price falls one step as soon as Revenue is paid." },
};
/* ============================== VARIANTS ==============================
   Optional rule changes the host turns on before a game starts. Every one is off
   by default, so a table that touches nothing plays the printed rulebook exactly.
   The catalogue is data because three things read it: the lobby, the single-player
   setup screen, and the rulebook. */
/* ---- optional rules ----
   Every one of these is OFF by default, and a table that touches nothing plays
   exactly the printed Rulebook v13.

   They all read as "play it the older way", because that is what they are. Five
   rules that used to be optional became standard in v13 - companies score the
   moment they are finished, a level is worth 2 EP, the decks are shuffled whole,
   hubs stand on plots, and the land awards pay every year - so what remains
   switchable is the way the game worked before. Keeping them costs a boolean each
   and makes it possible to play the two side by side. */
const VARIANTS = [
  { key: "classicScoring", name: "Score at the year end",
    blurb: "A company waits for the next year end to take its EP, instead of scoring the moment it is built or upgraded." },
  { key: "orderedDecks", name: "Ordered decks",
    blurb: "Each industry deck runs level 1 down to level 3, instead of being shuffled whole. The early game holds no surprises and no level 3 can be drafted." },
  { key: "endgameLandAwards", name: "Land awards at the end only",
    blurb: "The Real-Estate Mogul and The Omnipresent are paid once, after the final quarter, instead of at every year end." },
  { key: "printedV23", name: "Bills and revenue as printed in v23",
    blurb: "Each company pays the OPEX printed in the rulebook, split among its suppliers, is paid the market price times its band, and owes $2 of rent a level - instead of the trial rules' round supplier bills, three earning tiers and rent by plot value." },
  { key: "unitRevenue", name: "Revenue by the unit",
    blurb: "Every company delivers its printed production one unit an icon and recycles the rest at $1, the way the game sold up to v22, instead of being paid by the band of icons it reaches. It plays the v23 bills and rent too." },
  { key: "longGame", name: "Three-year game",
    blurb: "Twelve quarters instead of eight: a third year, with the land awards paid three times and a $50 loan buy-back at the end of it." },
  { key: "lateRows", name: "Rows 3-4 open in Year 2",
    blurb: "Rows 3 and 4 of every district stay closed until Quarter 5, as they did up to v22." },
  { key: "beginner", name: "Beginner game",
    blurb: "No Megacorps, and one action per track: LOAN, LAUNCH, RESEARCH and REPOSITION. Building claims its ground free, six discs instead of twelve, land scores districts only, and a company reaches one demand column above its level." },
];
const VARIANT_KEYS = VARIANTS.map((v) => v.key);
/* Anything off the wire is untrusted, so read only the keys we know and coerce
   each to a boolean. A state built before a variant existed simply has it off. */
function normaliseVariants(v) {
  const out = {};
  VARIANT_KEYS.forEach((k) => { out[k] = !!(v && v[k]); });
  return out;
}
const hasVariant = (state, key) => !!(state && state.variants && state.variants[key]);

/* ---------------- The trial rules ----------------
   THREE RULES ON TOP OF v23, from the playtest sheet of 23 November 2026 and the cards
   printed with it. They are the game the explainer videos teach and the game the printed
   cards carry, so they are how the engine plays - unless "printedV23" puts the book's own
   three rules back, which is also what keeps the two measurable side by side.

   PAY. What a company hands its suppliers each quarter is one round TOTAL, set by two
   things: the OPEX tier of its industry - Low for Utilities and Hospitality, Mid for
   Manufacturing and Technology, High for Retail and Healthcare, the same three groups v23
   prints as OPEX 6, 8 and 10 at Level 1 - and its level, the total doubling with each one:

            Level 1   Level 2   Level 3   Level 4
     Low       $5       $10       $20       $40
     Mid      $10       $20       $40       $80
     High     $15       $30       $60      $120

   One supplier takes the whole of it and two take half each. The twelve cards that start
   at Level 3 print three, and there the first supplier printed - the largest dependency
   on the v23 card - takes half and the other two a quarter each, so $20 is $10 + $5 + $5.
   Upgrading doubles what each supplier is handed, which is what doubles the total. The
   printed OPEX is gone, and rent is never part of this bill.

   (The first cut of this, on 23 November 2026, read the same line of the sheet as "$5,
   $10, $20, $40 to EVERY supplier, by level alone". Didson corrected it the next day: the
   figures were totals, and they depend on the tier. Three suppliers at Level 3 were his
   open question; "half to the lead" was the option he chose.)

   EARN. The band table stays, read as three tiers with the dollars already worked out.
   The middle and top tiers each ask for two things - enough icons, and a market price at
   or above the one printed - and a company collects the best tier it fully meets, the
   Minimum otherwise, even with no icons. Nothing is multiplied at the table.

   RENT. A floor standing on somebody else's plot owes $1 for every full $5 that plot is
   worth at that moment, never less than $1, instead of a flat $2. Plot value itself is
   untouched.

   "Revenue by the unit" needs the printed production, which the trial cards do not carry,
   so switching it on plays the printed bills and rent as well. */
const OPEX_TIER = { UT: 1, HO: 1, MA: 2, TE: 2, RE: 3, HC: 3 };
const OPEX_TIER_LABEL = { 1: "Low", 2: "Mid", 3: "High" };
const TRIAL_BILL_STEP = 5;
const TRIAL_RENT_STEP = 5;
const trialOn = (state) => !hasVariant(state, "printedV23") && !hasVariant(state, "unitRevenue");
const levelRow = (level) => Math.min(4, Math.max(1, level || 1));
/* The whole supplier bill of a card of this industry standing at this level. */
const supplierBill = (ind, level) => TRIAL_BILL_STEP * (OPEX_TIER[ind] || 1) * Math.pow(2, levelRow(level) - 1);
/* ...and how it is divided among the suppliers the card prints, in the order it prints
   them. Whole dollars always, and always the whole bill: on the sixty cards every share
   is a multiple of $5, and the remainders only guard a card nobody has printed yet. */
function supplierShares(bp, level) {
  const n = (bp.deps || []).length;
  if (!n) return [];
  const total = supplierBill(bp.ind, level);
  if (n === 1) return [total];
  if (n === 2) { const half = Math.floor(total / 2); return [total - half, half]; }
  const rest = Math.floor(total / 4);
  return [total - rest * (n - 1), ...Array(n - 1).fill(rest)];
}
const sumOf = (xs) => xs.reduce((a, v) => a + v, 0);
/* What one floor owes on this plot, this quarter. */
function plotRentRate(state, plot) {
  return trialOn(state) ? Math.max(1, Math.floor(plotValue(state, plot) / TRIAL_RENT_STEP)) : RENT_PER_LEVEL;
}
/* The supplier bill a card would carry at its printed level, before anything is built,
   and what a bot should set aside for it. Under the printed rules the bots always held
   back the whole OPEX, rent and all, and they still do. */
const cardPotBill = (state, bp) => (trialOn(state)
  ? sumOf(supplierShares(bp, bp.lvl))
  : Math.max(0, bp.opex - RENT_PER_LEVEL * bp.lvl));
const cardRunningCost = (state, bp) => (trialOn(state) ? cardPotBill(state, bp) : bp.opex);

/* ---------------------------- BEGINNER MODE ----------------------------
   A shorter game that teaches the loop. Playtesters say teaching is the
   bottleneck, not balance, so this exists to get somebody through a whole arc -
   build, produce, sell, pay suppliers, watch prices move - in one sitting,
   without the subsystems that need a second explanation.

   The supply chain is untouched. Production sells into the demand icons,
   operating costs go into the industry pots and are split among whoever owns
   companies there, and a build pushes its own industry's price down a dollar
   and each supplier's up one. That is the thing worth teaching.

   What goes: Megacorps, and one action from each track - SELL, BUY, UPGRADE and
   GO PUBLIC - leaving LOAN, LAUNCH, RESEARCH and REPOSITION. Board Meeting
   keeps its one seat, because first in turn order places workers first and
   places the hub, and without REPOSITION the starting order would be frozen
   for the whole game.

   Three rules make the rest work, and each is load-bearing:

   LAUNCHING CLAIMS ITS GROUND, free. Not a convenience - doLaunch and
   businessCanProduce both require every plot to be owned already, so with no
   BUY nobody could build or produce anything and the mode would not start.

   A COMPANY'S DISC COVERS ITS WHOLE FOOTPRINT. discsUsed counts owned plots
   separately in the full game, so five vertical companies would cost ten discs
   and six would never reach a full tableau.

   COMPANIES REACH ONE COLUMN HIGHER than their level. The demand-depth note
   below says a level-1 company "is unchanged, because a level-1 company still
   only reaches the level-1 icon" - and with no UPGRADE that is nearly every
   company, while a level-1 Retail company makes four units and column 1 takes
   one. Most production would be dumped at the recycling price.

   Land scores districts only: The Omnipresent survives, The Real-Estate Mogul
   does not, which is what makes horizontal industries matter - one disc can
   span several districts. Levels still exist without UPGRADE, because doLaunch
   takes a horizontal footprint from the CARD's level and RESEARCH draws from a
   deck shuffled whole, so a level-3 card can be drawn and launched outright. */
const isBeginner = (state) => hasVariant(state, "beginner");
const BEGINNER_QUARTERS = 8;
const BEGINNER_DISCS = 6;
/* Two years is the standard game since v23 - eight quarters - and the third year is the
   "Three-year game" variant. The 01/11/26 table played two years in five hours; measured,
   the third year was the dearest third of the game to play and not the one that decided
   it: 64% of all deliveries fell in it, while the share of the score earned in the last
   two quarters is the same at eight quarters as at twelve. */
const STANDARD_QUARTERS = 8, LONG_GAME_QUARTERS = 12;
/* The last quarter of the game, before any Megacorp calls it early. */
const finalQuarterOf = (state) => (isBeginner(state) ? BEGINNER_QUARTERS : hasVariant(state, "longGame") ? LONG_GAME_QUARTERS : STANDARD_QUARTERS);
/* The quarters that close a year, and so pay the land award. */
const yearEndsOf = (state) => { const out = []; for (let q = 4; q <= finalQuarterOf(state); q += 4) out.push(q); return out; };
/* The two dials the whole scoreboard hangs off, kept together because they are only
   meaningful against each other.

   A company level is worth 2 EP, at build and at upgrade. One was too little: measured
   over 300 games an upgrade stopped being worth the setup cost paid twice, and upgraded
   companies fell from 5.1 a game to 3.1. Three was too much the other way - building
   became 32% of a seat's score and everything else faded behind it.

   Entering an industry you have never built in pays 3 EP, so breadth is worth about a
   level-2 company. At 5 it was the largest bucket on the board once levels came down:
   27% of a seat's score for a decision that is barely a decision - build one of each. */
/* A company level is worth 2 EP, at build and at upgrade. There used to be a
   "Levels score heavy" variant putting it at 3, and its own blurb admitted what
   it did: it pushed land, cash and the entry bonuses into the background. That
   is a narrower game rather than a different one, and nobody had switched it on
   in twenty-six recorded matches. The signature still takes `state` so the
   balance probes can splice this one line and sweep the value. */
const levelEP = (state) => 2;
const INDUSTRY_DEBUT_EP = 3;

const PERSONA_KEYS = Object.keys(PERSONAS);
/* THE BEGINNER GAME DEALS FROM FOUR OF THE SIX. The Systems Architect and the
   Resort Developer both change HOW YOU UPGRADE, and there is no UPGRADE in that
   mode, so a player dealt either would hold a specialism that never comes up.
   The other four all act somewhere the beginner game still goes - a Healthcare
   column, a Manufacturing cross-sell, a price you do not build in, a Utilities
   concession.

   Four personas is also exactly why the mode seats four. Every player gets one
   and none is left over, so nobody is playing against a power that is not on
   the table. */
const BEGINNER_PERSONA_KEYS = ["preventive", "product_mgr", "supply_chain", "gov_rel"];
const BEGINNER_MAX_SEATS = 4;
const maxSeatsFor = (beginner) => (beginner ? BEGINNER_MAX_SEATS : 6);
const hasPersona = (p, key) => !!p && p.persona === key;
const personaBlurb = (state, key) => (isBeginner(state) && PERSONAS[key].beginner) || PERSONAS[key].blurb;

const ARCHETYPES = ["balanced", "rush_cheap", "upgrade_focus", "tech_heavy", "vest_rebuild"];
const ARCHETYPE_LABEL = { balanced: "Balanced", rush_cheap: "Rush-Cheap", upgrade_focus: "Upgrade-Focus", tech_heavy: "Tech-Heavy", vest_rebuild: "Harvest & Rebuild" };

let bizIdCounter = 1;
/* A business id must be unique across the whole game, and a counter alone cannot
   promise that: it starts at 1 every time the engine is loaded, and a room restored
   from backup after a server restart already holds ids 1, 2, 3. A live match went
   through three deploys and came out with three of one player's four companies all
   numbered 1 - every lookup by id then found the first of them, so hovering one
   company described another, and an upgrade, a sale or a merge sent by id could land
   on the wrong building. So the id is taken from the state when there is one: one
   past the highest already in play, distressed shells and headquarters included. */
function nextBizId(state) {
  let top = 0;
  if (state && state.players) {
    for (const p of state.players) for (const b of p.businesses || []) if (typeof b.id === "number" && b.id > top) top = b.id;
  }
  const id = Math.max(top + 1, bizIdCounter);
  bizIdCounter = id + 1;
  return id;
}
/* Repair a game that was numbered by a reset counter. The first holder of an id
   keeps it; every later holder is renumbered and the plots it stands on repointed,
   since board.occupiedBy maps a plot to the id of the building on it. Returns how many
   were renumbered, so a restore can say so. */
function repairBizIds(state) {
  if (!state || !state.players) return 0;
  const seen = new Set();
  let fixed = 0;
  for (const p of state.players) {
    for (const b of p.businesses || []) {
      if (!seen.has(b.id)) { seen.add(b.id); continue; }
      const fresh = nextBizId(state);
      const old = b.id;
      b.id = fresh;
      for (const pk of b.footprint || []) {
        if (state.board && state.board.occupiedBy && state.board.occupiedBy[pk] === old) state.board.occupiedBy[pk] = fresh;
      }
      seen.add(fresh);
      fixed++;
    }
  }
  return fixed;
}
/* A footprint is not a flat area. A horizontal company spreads one level onto each plot
   it covers; a vertical one stacks all of its levels on a single plot. Personas can flip
   which way a company grows, so a Technology company that spread to two plots and was
   then upgraded vertically stands two storeys on one plot and one on the other.

   That matters for rent: a landlord collects $2 for every level standing on their plot,
   so the two-storey corner pays $6 and the neighbour pays $3. Recording the levels per
   plot is the only way the rent can be right, and it keeps the total at $3 x level. */
function startingLevels(bp, footprint) {
  const levels = {};
  if (footprint.length <= 1) levels[footprint[0]] = bp.lvl;      // one stack
  else footprint.forEach((plot) => { levels[plot] = 1; });       // one storey each
  return levels;
}
/* Businesses that predate this record, and any that arrive over the wire from an older
   client, fall back to the even split the previous rule described. */
function ensureLevels(b) {
  if (b.levels && b.footprint.every((pk) => pk in b.levels)) return b.levels;
  const n = b.footprint.length || 1;
  const base = Math.floor(b.level / n);
  let odd = b.level - base * n;
  const out = {};
  b.footprint.forEach((pk) => { out[pk] = base + (odd > 0 ? 1 : 0); if (odd > 0) odd--; });
  b.levels = out;
  return out;
}
const levelsOn = (b, plot) => ensureLevels(b)[plot] || 0;
function newBusiness(bp, footprint, quarterBuilt, state) {
  return { id: nextBizId(state), bp, footprint, levels: startingLevels(bp, footprint), level: bp.lvl,
    upgraded: false, distressed: false, scored: false, quarterBuilt };
}
const bizOpex = (b) => b.bp.opex * (b.upgraded ? 2 : 1);
const bizProd = (b) => b.bp.prod * (b.upgraded ? 2 : 1);
const bizSetup = (b) => b.bp.setup;
const bizInd = (b) => b.bp.ind;

const byId = (state, id) => state.players.find((p) => p.id === id);
/* Multiplayer: several players can be human, so every interactive phase works through
   a queue of player ids in turn order rather than assuming a single "the human". */
function humansNeedingLiquidation(state) {
  return state.turnOrder.filter((id) => {
    const p = byId(state, id);
    const bill = quarterBill(state, p);
    return p.isHuman && bill > 0 && p.cash < bill;
  });
}
function humansNeedingDelivery(state) {
  return state.turnOrder.filter((id) => {
    const p = byId(state, id);
    return p.isHuman && humanDeliveryQueue(state, p).length > 0;
  });
}
/* Who gets the year-end window. A loan disc to buy back, or - in the beginner
   game, where cash scores nowhere else - enough money to buy at least one EP. */
function humansNeedingRepay(state) {
  return state.turnOrder.filter((id) => {
    const p = byId(state, id);
    if (!p.isHuman) return false;
    const price = epPrice(state, state.quarter);
    return p.discsInBank > 0 || (price > 0 && p.cash >= price);
  });
}
function newPlayer(id, name, isHuman, cash, hand, archetype) {
  return { id, name, isHuman, cash, hand, archetype, persona: null, businesses: [], discsInBank: 0, epBank: 0, epLog: [], industriesScored: [],
    /* The ground-rent ledger. Rent is the one way an unbuilt plot earns, and at a big
       table it is most of what land does: at six seats half of every player's plots
       carry somebody else's building. Without these three counters that income
       disappears into the cash pile and the score reads as though land did nothing.
       rentIn  - collected from other players' buildings standing on your land
       rentOut - paid to other players for standing on theirs
       rentSaved - rent you did NOT pay because you owned the ground yourself */
    rentIn: 0, rentOut: 0, rentSaved: 0 };
}
const activeBiz = (p) => p.businesses.filter((b) => !b.distressed && !b.isHQ);
/* A Megacorp headquarters stops trading - no Blueprint, so no production, no OPEX and
   no share of any pot - but it is still a building of yours standing on the board. It
   keeps its disc and it locks one of your five company slots, so every Megacorp you
   form permanently narrows how wide you can operate. */
const megacorpHQs = (p) => p.businesses.filter((b) => b.isHQ);
/* The game runs three years, OR until somebody launches a second Megacorp - whichever
   comes first. The second one is a real race: a player who can assemble two of them has
   already spent the game merging, so the rest of the table is given a deadline rather
   than four more quarters to catch a runaway. The trigger is checked at the END of the
   quarter it happens in, so every seat plays the same number of quarters. */
const MEGACORPS_TO_END = 2;
const endgameRushers = (state) => state.players.filter((p) => megacorpHQs(p).length >= MEGACORPS_TO_END);
const companySlotsUsed = (p) => activeBiz(p).length + megacorpHQs(p).length;
const COMPANY_SLOTS = 5;
/* The IPO tile is the prize for forming the first Megacorp of the game. It is a sixth
   company bay rather than points, so being first to merge does not narrow how wide you
   can operate - which is what made merging early feel like a punishment. */
const companySlotsFor = (p) => COMPANY_SLOTS + (p.ipoTile ? 1 : 0);
const canLaunchMore = (p) => companySlotsUsed(p) < companySlotsFor(p);
/* What a player's companies cost to keep open. The printed rules read the OPEX off the
   cards; the trial rules have no such number, so it is the supplier bills plus whatever
   rent is really owed. Callers that have no game to hand get the printed reading. */
const committedOpex = (p, state) => (state && trialOn(state)
  ? openBiz(state, p).reduce((s, b) => s + bizPotBill(state, b) + bizGroundRent(state, p, b), 0)
  : activeBiz(p).reduce((s, b) => s + bizOpex(b), 0));
/* What a company costs to keep open for a quarter, as the bots weigh it. */
/* CLOSED: standing on ground nobody owns. It pays no supplier and no rent, earns nothing
   and takes no share of its pot, until somebody - anybody - buys the land. */
const openBiz = (state, p) => activeBiz(p).filter((b) => businessCanProduce(state, b));
const bizRunningCost = (state, p, b) => (trialOn(state)
  ? bizPotBill(state, b) + bizGroundRent(state, p, b)
  : bizOpex(b) + RENT_PER_LEVEL * b.level);
/* What an upgrade adds to the quarter's bill. */
const upgradeAddedBill = (state, b) => (trialOn(state)
  ? sumOf(supplierShares(b.bp, b.level + 1)) - sumOf(supplierShares(b.bp, b.level))
  : bizOpex(b));
/* Ground rent used to be carved OUT of OPEX: the player paid the card's whole bill, the
   landlord took $2 a level from inside it, and only the remainder reached the suppliers'
   pots. Same money either way - but the table had to split one payment two ways, every
   quarter, for every building, and rent onto your own land was solemnly paid to yourself
   and handed straight back.

   Megacorp headquarters never worked like that. hqRentDue and payHqRent have always
   billed rent on its own and skipped ground the player already owns. So this is not a new
   rule so much as every company being made to work the way HQs always have.

   The arithmetic is unchanged wherever every plot has an owner. Where it differs is a plot
   nobody owns: the old sum subtracted rent for it from the pot share and then paid it to
   nobody, destroying the money. Now there is no landlord, so there is nothing to pay. */
const bizPotBill = (state, b) => (trialOn(state)
  ? sumOf(supplierShares(b.bp, b.level))
  : Math.max(0, bizOpex(b) - RENT_PER_LEVEL * b.level));
/* What each supplier is actually handed, in whole dollars: its share of the supplier bill
   in proportion to what the card owes it, with the odd dollars going to the largest
   dependency first so the whole bill leaves the player's hands. The screen reads this too,
   so what a card says it will pay and what the quarter really pays cannot drift apart. */
function potShares(state, b) {
  const deps = b.bp.deps || [];
  /* Under the trial rules the split is printed, not worked out: all of it, half each, or
     half to the first supplier and a quarter to each of the other two. */
  if (trialOn(state)) return supplierShares(b.bp, b.level);
  const bill = bizPotBill(state, b);
  if (!deps.length || bill <= 0) return deps.map(() => 0);
  const depTotal = deps.reduce((s, d) => s + d.val, 0) || 1;
  const shares = deps.map((d) => Math.floor((bill * d.val) / depTotal));
  let rest = bill - shares.reduce((s, v) => s + v, 0);
  const biggestFirst = deps.map((d, i) => i).sort((x, y) => deps[y].val - deps[x].val);
  for (let k = 0; rest > 0; k = (k + 1) % biggestFirst.length) { shares[biggestFirst[k]] += 1; rest--; }
  return shares;
}
const bizGroundRent = (state, p, b) => b.footprint.reduce((s, plot) => {
  const ownerId = state.board.owner[plot];
  if (ownerId === undefined || ownerId === p.id) return s;
  return s + plotRentRate(state, plot) * levelsOn(b, plot);
}, 0) + Object.keys(state.board.branches || {}).reduce((s, k) => {
  /* A branch stands on ground somebody owns, so it pays that owner rent like anything
     else standing on their land - one level's worth, since a shopfront is one storey. */
  const br = state.board.branches[k];
  if (!br || br.bizId !== b.id) return s;
  const o = state.board.owner[k];
  return (o === undefined || o === p.id) ? s : s + plotRentRate(state, k);
}, 0);
/* What the ground under a company charges in all, whoever owns it - the figure a card or
   a tooltip can quote without knowing who will be standing there. */
const bizRentAsTenant = (state, b) => b.footprint.reduce((s, plot) => s + plotRentRate(state, plot) * levelsOn(b, plot), 0)
  + Object.keys(state.board.branches || {}).reduce((s, k) => {
    const br = state.board.branches[k];
    return br && br.bizId === b.id ? s + plotRentRate(state, k) : s;
  }, 0);
/* Every dollar of rent this player owes, companies and headquarters together. */
const groundRentDue = (state, p) =>
  openBiz(state, p).reduce((s, b) => s + bizGroundRent(state, p, b), 0) + hqRentDue(state, p);
/* Everything owed at the close of this quarter: the supplier bills plus the rent. This is
   what a player has to be able to cover, and what the warning before a purchase tests. */
const quarterBill = (state, p) =>
  openBiz(state, p).reduce((s, b) => s + bizPotBill(state, b), 0) + groundRentDue(state, p);
function safeToSpend(p, spend, addedOpex = 0, buffer = 0.4, state = undefined) {
  return p.cash - spend >= (committedOpex(p, state) + addedOpex) * buffer;
}
/* The cost of caution falls as the game shortens: an unused company slot earns nothing,
   while a company built now still takes its one score at the next year end and produces
   until then. Late building is cheaper than it looks. */
function expansionBuffer(state) {
  return state.quarter >= 9 ? 0.15 : state.quarter >= 5 ? 0.28 : 0.4;
}
/* $50 of cash is worth 1 EP at the end; a company is worth its level once, plus its level
   again on every upgrade, plus the entry bonus if it opens a new industry. Sitting on money is close to the worst thing a bot
   can do, so the safety buffer relaxes hard once the game is nearly over. */
function endgameSpendMode(state, p) {
  return state.quarter >= 9 && p.cash > 60;
}
/* Scoring rewards breadth (an entry bonus per distinct industry) and endgame bonuses
   reward land and district spread. Bots were hoarding cash and finishing with ~1.6
   companies of a possible 5, so expansion is weighted much more aggressively. */
function missingIndustries(p) {
  const have = new Set(activeBiz(p).map(bizInd));
  return new Set(INDUSTRIES.filter((i) => !have.has(i)));
}
function districtsTouched(state, p) {
  const d = new Set();
  Object.entries(state.board.owner).forEach(([pk, v]) => {
    if (v !== p.id) return;
    const c = state.board.cellOf[pk];
    if (c) d.add(`${c.r},${c.c}`);
  });
  activeBiz(p).forEach((b) => b.footprint.forEach((pk) => {
    const c = state.board.cellOf[pk];
    if (c) d.add(`${c.r},${c.c}`);
  }));
  return d;
}
/* A scoring line is a key and its values, exactly as a log line is, so the
   breakdown reads in whatever language the player is reading. `label` is kept
   alongside as English, because that is what a saved game holds and what an old
   one already has; a plain string still works and renders as itself. */
function addEP(p, amount, label, quarter) {
  if (!amount) return;
  p.epBank += amount;
  if (!p.epLog) p.epLog = [];
  p.epLog.push(label && typeof label === "object"
    ? { label: fmtEn(label.k, label.a), k: label.k, a: label.a, amount, quarter }
    : { label, amount, quarter });
}
/* What a player has scored. There is nothing held back: every EP a player has earned
   is in the bank the moment it is earned. */
function epTotal(p) {
  return p.epBank;
}
/* A company scores the moment it is finished - built or upgraded - straight into the
   bank, the same way entering an industry pays the moment you build there.

   EP used to sit on the company's card as an unvested token until the company was
   upgraded, sold, merged or the game ended. It never changed anybody's total, because
   the standings always counted the cards too and no path ever cleared a card without
   vesting it first. All it added was a second pile to keep straight at the table, and
   a question - "is that vested?" - with no consequence riding on the answer.

   Under "Score at the year end" this does nothing and the year end picks the
   company up instead, which is how the game worked before v13. */
function scoreCompanyOnCompletion(state, p, biz) {
  if (hasVariant(state, "classicScoring") || !biz || biz.isHQ || biz.distressed) return;
  addEP(p, biz.level * levelEP(state), logMsg("Company: {0} L{1}", biz.bp.name, biz.level), state.quarter);
  biz.scored = true;
}

/* What the bank pays for a company that is not being forced out. An upgraded
   structure fetches its full setup because the upgrades were paid for on top of
   it; anything else fetches half. */
const voluntarySalePrice = (b) => (b.upgraded ? bizSetup(b) : Math.floor(bizSetup(b) / 2));
function sellCompany(state, p, b, solvency = false) {
  let recv;
  if (solvency) recv = b.upgraded ? Math.floor(bizSetup(b) / 2) : Math.floor(bizSetup(b) / 4);
  else recv = voluntarySalePrice(b);
  p.cash += recv; b.distressed = true;
  /* The branches come down with the chain - they were its shopfronts, not land
     holdings, and the ground goes back to nobody. Reclaim opens fresh ones
     wherever the new owner wants them. */
  removeBranches(state, b);
  /* THE GROUND GOES WITH THE COMPANY in the beginner game. Everywhere else the
     land stays yours, because you can sell it or build on it again - that is the
     whole of audit_liquidation's finding. Here there is no BUY, no SELL and no
     RECLAIM, so ground left on your sheet can never be used by anyone, and
     discsForGround counts exactly the plots an active company is NOT covering:
     a three-plot company cost one disc standing and THREE once it fell, for
     nothing. The shell stays on the board; the plots stop being yours. */
  if (isBeginner(state)) b.footprint.forEach((plot) => delete state.board.owner[plot]);
  /* Remember the payout: buying the shell back as it stands costs exactly what
     the bank handed over for it. See reclaimCost. */
  b.distressPayout = recv;
  return recv;
}
function sellBpFromHand(state, p, bp, solvency = false) {
  const table = solvency ? BP_SOLVENCY_PRICE : BP_SELL_PRICE;
  p.cash += table[bp.lvl] || (solvency ? 2 : 4);
  p.hand = p.hand.filter((x) => x !== bp);
  if (state.decks[bp.ind]) state.decks[bp.ind].push(bp); // returns to bottom of its industry deck, recyclable
}
function worstRoiBusiness(p, pm, quarter, minAge = 1, state = null) {
  const cands = activeBiz(p).filter((b) => quarter - b.quarterBuilt >= minAge);
  if (!cands.length) return null;
  const take = (b) => (state && !unitRevenueOn(state) ? bandRevenue(state, p, b).revenue : bizProd(b) * price(pm, bizInd(b)));
  const roi = (b) => take(b) - (state ? bizRunningCost(state, p, b) : bizOpex(b) + RENT_PER_LEVEL * b.level);
  return cands.reduce((worst, b) => (roi(b) < roi(worst) ? b : worst), cands[0]);
}
/* Score a Blueprint for launching. Price is the dominant term: an industry everyone
   is flooding drops toward $1 while an unbuilt one everybody depends on can reach $9+,
   so the same card can be worth several times more depending on the market. A flat
   breadth bonus used to swamp this entirely, which had bots piling into whatever was
   cheapest regardless of what it sold for. */
/* How many times the two land awards will still be paid. Standard is once per year
   end, so land is worth chasing from Quarter 1; under "Land awards at the end only"
   there is a single payout and it is a late-game move. The bots read this rather
   than assuming, or they would misprice every plot on the board. */
const landPayouts = (state) => {
  if (hasVariant(state, "endgameLandAwards")) return 1;
  return yearEndsOf(state).filter((q) => q >= state.quarter).length || 1;
};
/* What is one more plot worth in points?

   Only the OUTRIGHT leader takes a land award now, and a shared lead pays almost
   nothing, so a plot is worth chasing to a player who can actually win the race and
   worth nothing at all to one who cannot. That is a different question from the old
   rule, where second place still collected and every plot had some expected value.

   Called without a player it gives the board-level figure the setup screens want. */
function landEPWeight(state, p) {
  const payouts = landPayouts(state);
  if (!p) return payouts * landAward(state).sole * 0.5;
  const mine = plotCount(state, p);
  const best = Math.max(...state.players.map((q) => plotCount(state, q)));
  if (mine >= best) return payouts * landAward(state).sole * 0.6;   // leading, or level with the leader
  if (best - mine <= 2) return payouts * landAward(state).sole * 0.35;  // close enough to take it
  return 0;                                                   // not a race this player is in
}

/* Cash on hand at the end is worth 1 EP per this many dollars. That rate is what makes
   it possible to compare a company's earnings with the points its building scores, so
   it is the unit everything below is measured in - and it is used by the BOTS to price
   every decision they make, not only by final scoring. Both have to read the same
   number or a bot values money at a rate the scoresheet does not honour.

   It was $10, and moved to $20 with the price track. The track makes the whole economy
   bigger - more money through more hands - and scoring that at the old rate simply
   doubled the cash line, taking it from about a third of a winning score to about half.
   Measured in audit_price_track.js. The final-scoring line used to hardcode 10 rather
   than read this constant, so the two could have drifted apart unnoticed; it reads the
   constant now. */
const CASH_PER_EP = 100;

/* What will this industry pay ME, once my own company is standing in it?

   Building pushes your own industry's price down. A bot that reads the price before it
   builds is reading a price it will never sell at, which matters most in exactly the
   case that goes wrong: an industry already at the floor, where one more entrant is the
   difference between $2 and $1. */
function priceAfterMyBuild(pm, ind) {
  return PRICE_MIN + Math.ceil(clampCell(trackCell(pm, ind) + BUILT_CELLS) / 2);
}

/* What is a company actually worth, in points?

   The old version added the EP a building scores - a ONE-OFF - to a per-quarter cash
   return, and then multiplied the whole thing by its risk factors. That treated 3 EP as
   though it arrived every quarter, and it meant a cheap card scored well no matter what
   the market was doing: the price penalty scaled a term that had already been swamped.
   The result was a board full of $10 Retail selling at $1, which is what the balance
   audit found and what a human would never build.

   Everything is now on one clock and in one unit:
     - what it earns each quarter, for the quarters that are actually left
     - the money it earns, converted at the rate the game really pays for cash
     - the points the building scores, once
     - the 3 points for entering an industry, once, and only if it is really owed
     - minus what it costs to get standing, also converted to points

   A company that cannot sell now scores negative, which is the whole point. */
/* READING THE ECONOMY, as a table does (trial rules only).

   A human at the table watches three things the bots used to ignore: how much money
   each pot is collecting quarter after quarter, which tiers companies of an industry
   are actually reaching, and what everybody holds in hand - drafted Blueprints sit
   face up under each strip, so a rival's next build is public. The bots read the same
   three signals:

   - POT FLOW. What came into each pot over recent quarters (an even-weighted running
     average), plus what the face-up cards in every hand would pay into it if built
     (counted at 40%, since not all of them will be), shared among the companies of that
     industry standing now, the cards of that industry waiting in hands (at half), and
     the new company itself.
   - TIERS REACHED. How often companies of the industry have collected the Minimum, the
     middle and the top tier lately; a card is expected to earn that mix, blended half
     and half with what its best plot would pay today.
   - RIVALS' HANDS. Cards of the same industry in other hands crowd its demand and its
     pot, so they count toward the competition a new company will meet.

   Measured in audit_industries.js and audit_trial.js; the printed-v23 bots are left as
   they were. */
function notePotInflow(state, ind, amt) {
  if (!state.potInQ) state.potInQ = {};
  state.potInQ[ind] = (state.potInQ[ind] || 0) + amt;
}
function foldPotFlow(state) {
  if (!state.potFlow) state.potFlow = {};
  for (const ind of INDUSTRIES) {
    const now = (state.potInQ && state.potInQ[ind]) || 0;
    state.potFlow[ind] = state.potFlow[ind] == null ? now : 0.5 * state.potFlow[ind] + 0.5 * now;
  }
  state.potInQ = {};
}
function noteTierReached(state, ind, tier) {
  if (!state.tierMix) state.tierMix = {};
  const m = state.tierMix[ind] || (state.tierMix[ind] = { n: 0, p: [1 / 3, 1 / 3, 1 / 3] });
  const a = 0.25;
  m.p = m.p.map((v, k) => (1 - a) * v + a * (k === tier ? 1 : 0));
  m.n++;
}
const handsOf = (state) => state.players.flatMap((pl) => pl.hand.map((c) => ({ c, pl })));
function rivalHandCards(state, p, ind) {
  return state.players.reduce((n, pl) => n + (pl === p ? 0 : pl.hand.filter((c) => c.ind === ind).length), 0);
}
function expectedPotShare(state, p, ind, exclude) {
  const flow = (state.potFlow && state.potFlow[ind]) || 0;
  let coming = 0;
  for (const { c } of handsOf(state)) {
    if (c === exclude) continue;
    const k = (c.deps || []).findIndex((d) => d.ind === ind);
    if (k >= 0) coming += supplierShares(c, c.lvl)[k] * 0.4;
  }
  const standing = state.players.reduce((n, pl) => n + activeBiz(pl).filter((b) => bizInd(b) === ind).length + megacorpHQs(pl).filter((b) => bizInd(b) === ind).length, 0);
  const waiting = state.players.reduce((n, pl) => n + pl.hand.filter((c) => c.ind === ind && c !== exclude).length, 0) * 0.5;
  return (flow + coming) / (standing + waiting + 1);
}
function expectedTrade(state, bp, snapshot) {
  const m = state.tierMix && state.tierMix[bp.ind];
  const t = tierTable(bp.ind, bp.lvl);
  if (!m || m.n < 3 || !t) return snapshot;
  const seen = m.p.reduce((a, v, k) => a + v * t.pays[k], 0);
  return 0.5 * snapshot + 0.5 * seen;
}
function launchScore(state, p, bp, archetype) {
  const pm = state.pm;
  const px = priceAfterMyBuild(pm, bp.ind);
  const qLeft = Math.max(1, finalQuarterOf(state) + 1 - (state.quarter || 1));

  // --- what it costs to get standing ---
  // Horizontal industries (UT/MA/TE) need one plot per level, and upgrading needs yet
  // another adjacent plot. That land is a real outlay the printed setup hides, and it
  // is why a level-3 Manufacturing is the most expensive thing on the board.
  const nPlots = SCALING[bp.ind] === "H" ? bp.lvl : 1;
  const owned = Object.entries(state.board.owner).filter(([k, v]) =>
    v === p.id && !(k in state.board.occupiedBy)).length;
  const mustBuy = Math.max(0, nPlots - owned);
  const totalOutlay = bp.setup + mustBuy * 3;   // mid-board plots run about $3

  // --- what it earns every quarter it stands ---
  // Rent is $2 per level, so a business on land you own returns that rent to you,
  // which materially narrows the gap between cheap-OPEX and expensive-OPEX industries.
  /* Under the trial rules the bill is the round supplier amount, and rent is whatever the
     plot is worth - a dollar a floor on most of the board, so that is what a company
     standing on borrowed ground is assumed to owe. */
  const rent = trialOn(state) ? bp.lvl : RENT_PER_LEVEL * bp.lvl;
  const rentBack = owned >= nPlots ? rent : 0;
  const effOpex = (trialOn(state) ? cardPotBill(state, bp) : bp.opex) + rent - rentBack;

  /* Only what can be delivered earns the market price. Whatever the demand board
     cannot absorb is recycled at $1, so value it at $1 - which is what the bot will
     actually collect. This is the difference between judging a card by its printed
     production and judging the company you would actually be running. */
  const reach = bestSellableFor(state, p, bp);
  const sellable = reach === null ? bp.prod : Math.min(bp.prod, reach);
  const waste = Math.max(0, bp.prod - sellable);
  /* Under the band rule the company is paid price x multiplier for the icons it would
     reach from the best plot its owner holds. */
  const bandTake = unitRevenueOn(state) ? null : bestBandRevenueFor(state, p, bp, px);
  const reads = trialOn(state) && bandTake !== null;
  let perQuarter = (bandTake === null ? sellable * px + waste * 1 : (reads ? expectedTrade(state, bp, bandTake) : bandTake)) - effOpex;

  /* Two things say the good years will not last, and both belong on the revenue, not
     on the finished score. Other companies in your industry compete for the same demand
     icons; a picked-over deck means more of them are coming. */
  if (perQuarter > 0) {
    const ownActive = state.players.reduce((n, pl) =>
      n + activeBiz(pl).filter((b) => bizInd(b) === bp.ind).length, 0) + (reads ? 0.5 * rivalHandCards(state, p, bp.ind) : 0);
    const deckLeft = (state.decks && state.decks[bp.ind]) ? state.decks[bp.ind].length : 5;
    perQuarter *= 1 / (1 + 0.45 * ownActive);
    perQuarter *= Math.min(1.15, 0.92 + 0.025 * deckLeft);
  }

  /* Money already sitting in the pot is a stock, not a flow: an industry nobody serves
     has been collecting its suppliers' OPEX with nobody to collect it, and the first
     company in takes a share of the whole pile. */
  let potNow = 0;
  const pot = (state.pots && state.pots[bp.ind]) || 0;
  if (pot > 0) {
    const levelsThere = state.players.reduce((acc, pl) =>
      acc + activeBiz(pl).filter((b) => bizInd(b) === bp.ind).reduce((a, b) => a + b.level, 0), 0);
    potNow = pot * (bp.lvl / (levelsThere + bp.lvl));
  }

  // --- add it up, in points ---
  const potFlowNow = reads ? expectedPotShare(state, p, bp.ind, bp) * qLeft : 0;
  const cashEP = (perQuarter * qLeft + potNow + potFlowNow) / cashToEpRate(state);
  const buildEP = bp.lvl * levelEP(state);
  /* Entering an industry is owed once per game, ever. Reading the live ledger rather
     than "do I have one standing right now" stops a bot rebuilding an industry it has
     already scored and calling it free points. */
  const debutEP = (p.industriesScored || []).includes(bp.ind) ? 0 : INDUSTRY_DEBUT_EP;
  const costEP = totalOutlay / cashToEpRate(state);
  let s = cashEP + buildEP + debutEP - costEP;

  /* Pushing back on somebody who is ahead.

     A Megacorp headquarters banks EP equal to its industry's CURRENT PRICE every
     quarter, so entering that industry takes points off its owner for the rest of the
     game - the price falls a dollar for every company built there. It is the only
     pressure the table has on a runaway leader, and it costs nothing extra: you are
     building a company you were going to build anyway, in a different sector.

     Only worth chasing against somebody actually ahead of you, and worth less than
     earning the same points yourself - denying a rival a point does not put it on your
     own track.

     Measured over 400 games this fires on 10% of build decisions and is currently close
     to inert: it takes TWO companies to move a price a dollar, and a headquarters sits
     in whichever industry was expensive, which is the one under upward pressure. An
     HQ's industry price rose 21% of the time over its life and fell only 9%, and the
     brand EP it banked came out 2% ABOVE what a frozen price would have paid. The term
     is right and the lever is weak; it becomes live the moment a price moves on one
     build instead of two. */
  const drop = price(pm, bp.ind) - px;      // px is already the price after this build
  if (drop > 0) {
    const mine = epTotal(p);
    let denied = 0;
    for (const q of state.players) {
      if (q.id === p.id) continue;
      if (epTotal(q) <= mine) continue;                 // not ahead: leave them alone
      for (const hq of megacorpHQs(q)) {
        if (bizInd(hq) !== bp.ind) continue;
        if (!businessCanProduce(state, hq)) continue;   // already collecting nothing
        denied += drop * qLeft;
      }
    }
    s += denied * 0.5;
  }

  // a horizontal build also needs a contiguous cluster, which gets harder as the city
  // fills and constrains where the business can ever be upgraded
  if (SCALING[bp.ind] === "H" && bp.lvl >= 2) s -= 1;

  // a player with a persona leans toward the industry it empowers, the way a human would
  if (p.persona && PERSONAS[p.persona] && PERSONAS[p.persona].ind === bp.ind) s += 3;

  if (archetype === "rush_cheap") s += (30 - bp.setup) / 15;
  else if (archetype === "tech_heavy" && bp.ind === "TE") s += 2;
  return s;
}
/* How many units could this exact company place, at this exact moment? The delivery
   rule itself, asked a question - not a copy of it. */
const sellableForBiz = (state, owner, biz) => placeableFor(state, owner, biz);

/* ============================== REVENUE BY BAND (v23) ==============================
   A company is paid its industry's PRICE times a MULTIPLIER, and the multiplier is read
   off how many demand icons the company reaches: under `a` icons the first multiplier,
   from `b` icons the third, in between the second. Nothing is delivered, nothing is
   recycled, nothing is counted unit by unit - which is what four playtest forms asked
   for. The thresholds and multipliers were derived from the shipped unit rule over a
   thousand all-bot games a table size (draft_ranged_table.js, ranged_table.json), so
   the band pays what the unit rule paid within $3 an industry and level, and the audit
   that measured it (audit_revenue.js --ranged) found vertical strategies four points
   less dominant and the "one more icon would have paid" quarters halved.

   Icons are counted the way the bots always counted what they could sell: own-industry
   icons within reach up to the company's level in columns, plus Manufacturing's
   cross-sell icons up to its level, plus the businesses and hubs around a Hospitality
   company. Technology's thresholds are in icons too, so its doubler is folded into its
   multipliers rather than counted twice. The printed production stays on the card as the
   industry's size, and the "Revenue by the unit" variant still sells it the old way. */
const BAND_TABLE = {
  UT: { 1: { a: 1, b: 2, m: [1, 1, 2] }, 2: { a: 4, b: 6, m: [2, 4, 6] }, 3: { a: 7, b: 12, m: [7, 10, 12] }, 4: { a: 14, b: 24, m: [23, 24, 24] } },
  RE: { 1: { a: 2, b: 3, m: [1, 2, 4] }, 2: { a: 5, b: 8, m: [4, 6, 8] }, 3: { a: 7, b: 12, m: [6, 10, 14] }, 4: { a: 12, b: 20, m: [10, 17, 24] } },
  HO: { 1: { a: 1, b: 2, m: [1, 1, 2] }, 2: { a: 2, b: 4, m: [1, 3, 4] }, 3: { a: 5, b: 8, m: [3, 6, 8] }, 4: { a: 10, b: 16, m: [7, 13, 16] } },
  MA: { 1: { a: 2, b: 4, m: [2, 3, 4] }, 2: { a: 5, b: 8, m: [4, 7, 8] }, 3: { a: 10, b: 16, m: [7, 14, 16] }, 4: { a: 19, b: 32, m: [10, 25, 32] } },
  HC: { 1: { a: 2, b: 3, m: [1, 2, 3] }, 2: { a: 4, b: 6, m: [2, 4, 6] }, 3: { a: 7, b: 12, m: [5, 9, 12] }, 4: { a: 14, b: 24, m: [13, 20, 24] } },
  TE: { 1: { a: 1, b: 2, m: [1, 2, 2] }, 2: { a: 2, b: 4, m: [1, 4, 4] }, 3: { a: 3, b: 6, m: [1, 6, 8] }, 4: { a: 4, b: 8, m: [2, 9, 16] } },
};
const BAND_LABEL = ["$", "$$", "$$$"];
/* THE TIERS, as the trial cards print them - Didson's frame of 1 January 2027. Every tier
   is a share of the card's own supplier bill, its OPEX, and the same shares hold for every
   industry. Only the Minimum tells them apart, and it does so by how they grow:

                                  Minimum at L1 / L2 / L3 / L4       middle    top
     Vertical    (RE, HO, HC)     -25% / -50% / -75% / -100%         +50%      +100%
     Horizontal  (UT, MA, TE)     breaks even at every level         +50%      +100%

   So a taller tower has more to lose in a bad quarter, and a chain of plots always covers
   its bill. An industry that earns too much or too little is to be put right in its
   ability, never by a percentage of its own.

   Amounts are to the nearest $5, a tie going down; a $5 bill is counted to the dollar, as
   $5 steps would leave it no middle tier. Pot shares are on top of this and not counted.

   The icons a tier asks for are the v23 band thresholds. Its price is base less $1 for
   the middle tier, and for the top tier base plus $2 at Level 1, plus $1 at Level 2 and
   the base itself from Level 3. Manufacturing and Technology, which have to buy land beside
   their own to grow, are asked $1 less than that for both. Upgrading reaches a column more of demand in every row in
   reach, and the bots showed icons were seldom what kept a company out of the top tier -
   the price was; so each upgrade makes the top tier's price $1 easier to meet.

   test_trial_rules.js pins this table cell by cell, and check_rulebook pins the book's. */
const TIER_LABEL = ["Minimum", "Middle", "Top"];
const TIER_LOSS = [0.25, 0.5, 0.75, 1];      // the vertical Minimum, by level
const TIER_GAIN = [0.5, 1];                  // the middle and the top tier
/* What the industries that spread, on a Mid OPEX, are let off both tiers' prices. */
const SPREAD_EASE = { MA: 1, TE: 1 };
const tierAmount = (x, bill) => bill === 5 ? Math.round(x) : Math.ceil(x / 5 - 0.5) * 5;
const topPriceOver = (level) => 2 - Math.min(2, levelRow(level) - 1);
function tierTable(ind, level) {
  const r = (BAND_TABLE[ind] || {})[levelRow(level)];
  if (!r || !(ind in BASE_PRICE)) return null;
  const L = levelRow(level), base = BASE_PRICE[ind], bill = supplierBill(ind, L);
  const ease = SPREAD_EASE[ind] || 0, loss = SCALING[ind] === "V" ? TIER_LOSS[L - 1] : 0;
  const pays = [1 - loss, 1 + TIER_GAIN[0], 1 + TIER_GAIN[1]].map((k) => tierAmount(bill * k, bill));
  return { icons: [0, r.a, r.b], price: [0, base - 1 - ease, base + topPriceOver(L) - ease], pays };
}
/* The best tier fully met: enough icons AND a high enough price, or the Minimum. */
function tierFor(ind, level, icons, px) {
  const table = tierTable(ind, level);
  if (!table) return { tier: 0, pays: 0, table: null };
  const tier = icons >= table.icons[2] && px >= table.price[2] ? 2 : icons >= table.icons[1] && px >= table.price[1] ? 1 : 0;
  return { tier, pays: table.pays[tier], table };
}
const unitRevenueOn = (state) => hasVariant(state, "unitRevenue");
/* How many icons a company reaches, in the unit the band table is written in. */
function bandIcons(state, owner, biz) {
  return Math.round(placeableFor(state, owner, biz) / exchangeRate(state, biz));
}
function bandFor(ind, level, icons) {
  const r = (BAND_TABLE[ind] || {})[Math.min(4, Math.max(1, level))];
  if (!r) return { band: 0, mult: 0, a: 0, b: 0 };
  const band = icons < r.a ? 0 : icons >= r.b ? 2 : 1;
  return { band, mult: r.m[band], a: r.a, b: r.b };
}
/* The price the band multiplies. A Concession Holder's Utilities sell a dollar over the
   market in a quarter the concession is on; Manufacturing may use the best price among
   the rows of its own district, its own included. */
function bandPrice(state, p, biz) {
  const ind = bizInd(biz);
  let px = price(state.pm, ind);
  if (ind === "UT" && p && concessionOn(state, p)) px += 1;
  // the beginner game's White-Label Supplier; in the full game every factory deals (factoryDeal)
  if (ind === "MA" && !dealsOn(state) && p && hasPersona(p, "product_mgr")) {
    footprintDistricts(state.board, biz.footprint).forEach((tk) => {
      const t = state.demand.tiles[tk];
      if (t) t.rows.forEach((ri, i) => { if (slotOpen(state.demand, tk, i, 0, state.quarter)) px = Math.max(px, price(state.pm, ri)); });
    });
  }
  return px;
}
/* THE FACTORY'S SIDE DEAL. Every quarter a Manufacturing company may sell into ONE other
   industry of its home district: up to its level in that industry's icons, on top of its
   own, with its tiers checked against the better of the two prices. The goods flood that
   market, so its price falls a dollar as soon as Revenue is paid.

   Which industry is the owner's to choose, afresh at every Revenue (`sellTo`, asked in the
   factoryTarget phase): any industry it can reach, or "none". It need not pay more today -
   the owner may be making a later opening cheaper, or squeezing a rival. With nothing
   chosen it is the best-paying deal, and no deal when none reaches a better tier. A bot
   breaks a tie the other way, against whichever industry its rivals lean on. */
const dealsOn = (state) => trialOn(state) && !isBeginner(state);
function factoryDeals(state, p, biz) {
  const own = price(state.pm, "MA"), by = {};
  let direct = 0;
  eligibleSlotsFor(state, biz, p).forEach((x) => {
    if (!x.cross) { direct++; return; }
    const i = slotIndustry(state.demand, x.tileKey, x.rowIdx);
    by[i] = (by[i] || 0) + 1;
  });
  const deal = (i) => {
    const icons = direct + (i ? Math.min(biz.level, by[i]) : 0), px = i ? Math.max(own, price(state.pm, i)) : own;
    return { ind: i, icons, px, ...tierFor("MA", biz.level, icons, px) };
  };
  return [deal(null), ...INDUSTRIES.filter((i) => by[i]).map(deal)];
}
/* Where a factory's own icons are, district by district: "FC 2, R2 4". A factory beside a
   hub reads every hub district, and owners were counting only the one next door. */
function factoryIconsBy(state, p, biz) {
  const by = {};
  eligibleSlotsFor(state, biz, p).forEach((x) => { if (!x.cross) by[x.tileKey] = (by[x.tileKey] || 0) + 1; });
  return Object.keys(by).map((d) => `${state.board.tiles[d]} ${by[d]}`).join(", ");
}
function factoryDeal(state, p, biz) {
  const all = factoryDeals(state, p, biz);
  if (biz.sellTo) return all.find((d) => d.ind === biz.sellTo) || all[0];
  const lean = (i) => state.players.reduce((n, q) => n + q.businesses.filter((b) => !b.distressed && bizInd(b) === i)
    .reduce((m, b) => m + (b.isHQ ? 2 : 1), 0) * (p && q.id === p.id ? -2 : 1), 0);
  return all.reduce((best, d) => {
    if (d.pays !== best.pays) return d.pays > best.pays ? d : best;
    if (!p || p.isHuman || !d.ind) return best;
    return lean(d.ind) > (best.ind ? lean(best.ind) : 0) ? d : best;
  }, all[0]);
}
/* The companies whose owner has a real question to answer this Revenue. */
const factoriesToAim = (state, p) => (dealsOn(state)
  ? activeBiz(p).filter((b) => bizInd(b) === "MA" && businessCanProduce(state, b) && factoryDeals(state, p, b).length > 1) : []);
function setFactoryDeal(state, p, bizId, ind) {
  const b = factoriesToAim(state, p).find((x) => String(x.id) === String(bizId));
  if (!b || (ind !== "none" && !factoryDeals(state, p, b).some((d) => d.ind && d.ind === ind))) return false;
  b.sellTo = ind;
  return true;
}
/* One player's answer for all of their factories: { bizId: industry or "none" }. Anything
   left out takes the best deal. Nothing is kept if any part of it is not allowed. */
function chooseFactoryTargets(state, p, targets, log, rng) {
  if (state.phase !== "factoryTarget" || !state.ftQueue || state.ftQueue[0] !== p.id) return false;
  const wanted = Object.entries(targets || {}), mine = factoriesToAim(state, p);
  mine.forEach((b) => { delete b.sellTo; });
  if (!wanted.every(([id, ind]) => setFactoryDeal(state, p, id, ind))) { mine.forEach((b) => { delete b.sellTo; }); return false; }
  state.ftQueue = state.ftQueue.slice(1);
  if (state.ftQueue.length) { state.awaitingPlayerId = state.ftQueue[0]; return true; }
  state.awaitingPlayerId = null;
  state.phase = "production";
  runBandRevenue(state, log);
  finishQuarter(state, log, rng);
  return true;
}
function bandRevenue(state, owner, biz) {
  const p = owner || ownerOf(state, biz);
  if (bizInd(biz) === "MA" && dealsOn(state)) {
    const d = factoryDeal(state, p, biz);
    return { icons: d.icons, band: d.tier, mult: null, a: d.table.icons[1], b: d.table.icons[2], px: d.px, revenue: d.pays, tiers: d.table, deal: d.ind };
  }
  const icons = bandIcons(state, p, biz);
  const px = bandPrice(state, p, biz);
  if (trialOn(state)) {
    /* The price a persona improves is the price the tiers are checked against. */
    const { tier, pays, table } = tierFor(bizInd(biz), biz.level, icons, px);
    return { icons, band: tier, mult: null, a: table ? table.icons[1] : 0, b: table ? table.icons[2] : 0, px, revenue: pays, tiers: table };
  }
  const { band, mult, a, b } = bandFor(bizInd(biz), biz.level, icons);
  return { icons, band, mult, a, b, px, revenue: px * mult };
}
/* What a Blueprint would be paid from the best plot its owner already holds; with no
   plot to stand on yet, the middle band at the price it would sell at. */
function bestBandRevenueFor(state, p, bp, px) {
  const mine = Object.keys(state.board.owner).filter((k) => state.board.owner[k] === p.id && plotFree(state.board, k));
  const row = (BAND_TABLE[bp.ind] || {})[Math.min(4, Math.max(1, bp.lvl))];
  const paid = (icons) => (trialOn(state) ? tierFor(bp.ind, bp.lvl, icons, px).pays : px * bandFor(bp.ind, bp.lvl, icons).mult);
  if (!mine.length) return row ? (trialOn(state) ? paid(row.a) : px * row.m[1]) : 0;
  let best = 0;
  for (const plot of mine) {
    const probe = { id: -1, bp, footprint: [plot], level: bp.lvl, upgraded: false, distressed: false, isHQ: false, scored: false, quarterBuilt: state.quarter };
    if (branchesToLaunch(state, bp)) {
      const plan = planBranches(state, p, [plot], [], bp.lvl) || [];
      const rows = (x) => { const c = cellAt(state.board, x); return state.demand.tiles[`${c.r},${c.c}`].rows.filter((r) => r === "RE").length; };
      const icons = [plot, ...plan].reduce((a, x) => a + rows(x) * Math.min(4, bp.lvl), 0);
      best = Math.max(best, paid(plan.length ? icons : row.a));
      continue;
    }
    best = Math.max(best, (bp.ind === "MA" && dealsOn(state) ? factoryDeal(state, p, probe).pays : paid(bandIcons(state, p, probe))) + hotelTrade(state, p, probe).total);
  }
  return best;
}
/* EVERYTHING A BLUEPRINT PRINTS, in the numbers this game is playing by, so that the card
   on screen, the bots' sums and the Closing itself all read one source and cannot drift
   apart. `biz` is the company when the card is built; without it the card is in a hand
   or on a deck. "Next" is the same number once upgraded - the grey after the slash on
   the printed card - and is null when there is no further to go.

   Under the trial rules a tier is { icons, price, pays }. Under the printed rules there
   is no price to meet and nothing worked out in advance: a tier is { icons, mult }, the
   band's multiplier, and the card says so. */
function cardFace(state, bp, biz) {
  const trial = trialOn(state);
  const level = biz ? biz.level : bp.lvl;
  const upgraded = biz ? !!biz.upgraded : false;
  const canGrow = !upgraded && level < 4;
  const probe = (lvl, up) => ({ bp, level: lvl, upgraded: up, footprint: [] });
  const earn = (lvl) => {
    if (trial) return tierTable(bp.ind, lvl);
    const r = (BAND_TABLE[bp.ind] || {})[levelRow(lvl)];
    return r ? { icons: [0, r.a, r.b], price: null, mult: r.m.slice() } : null;
  };
  return {
    trial, code: bp.code, ind: bp.ind, name: bp.name, level, upgraded, canGrow,
    suppliers: (bp.deps || []).map((d) => d.ind),
    pay: potShares(state, probe(level, upgraded)),
    payNext: canGrow ? potShares(state, probe(level + 1, true)) : null,
    earn: earn(level), earnNext: canGrow ? earn(level + 1) : null,
    build: bp.setup, plots: SCALING[bp.ind] === "H" ? bp.lvl : 1, branches: bp.ind === "RE" && !(state && isBeginner(state)) ? bp.lvl : 0,
    ep: level * levelEP(state), epNext: canGrow ? (level + 1) * levelEP(state) : null,
    sellCard: BP_SELL_PRICE[bp.lvl] || 4, liquidateCard: BP_SOLVENCY_PRICE[bp.lvl] || 2,
    sellCompany: upgraded ? bp.setup : Math.floor(bp.setup / 2),
    liquidateCompany: upgraded ? Math.floor(bp.setup / 2) : Math.floor(bp.setup / 4),
    rentFlat: trial ? null : RENT_PER_LEVEL,
    prod: trial ? null : bp.prod * (upgraded ? 2 : 1),
  };
}
/* Where a company's icons come from, line by line, and whose price its tiers read. Shown
   when a player taps a tier on a card in play. The lines always add up to what Revenue
   counts (test_icon_sources.js), so the card can never explain a different number from
   the one that is paid. */
function iconSources(state, p, biz) {
  const r = bandRevenue(state, p, biz), ind = bizInd(biz), board = state.board;
  const home = footprintDistricts(board, biz.footprint);
  const branches = ind === "RE" ? branchDistricts(board, biz) : new Set();
  const by = {};
  eligibleSlotsFor(state, biz, p).forEach((x) => { if (!x.cross) by[x.tileKey] = (by[x.tileKey] || 0) + 1; });
  const how = (d) => home.has(d) ? "home" : branches.has(d) ? "branch" : ind === "UT" ? "near" : ind === "RE" ? "extra" : "hub";
  const order = ["home", "branch", "near", "extra", "hub"];
  const lines = Object.keys(by).map((d) => ({ via: how(d), tile: board.tiles[d], n: by[d] }))
    .sort((a, b) => order.indexOf(a.via) - order.indexOf(b.via) || b.n - a.n);
  const clients = trialOn(state) ? techClients(state, biz) : 0;
  if (clients) lines.push({ via: "clients", n: clients });
  const rest = r.icons - lines.reduce((n, l) => n + l.n, 0);
  if (rest) lines.push({ via: r.deal ? "target" : ind === "MA" ? "cross" : "around", ind: r.deal || null, n: rest });
  const own = price(state.pm, ind);
  return { icons: r.icons, px: r.px, own, lines, deal: r.deal || null, chooses: ind === "MA" && dealsOn(state),
    from: r.px === own ? "own" : ind === "UT" ? "concession" : r.deal ? "target" : "district" };
}
/* Every company that can trade is paid at once; there is nothing to hand round. */
function runBandRevenue(state, log) {
  const flooded = [];
  for (const p of state.players) {
    for (const b of activeBiz(p)) {
      if (!businessCanProduce(state, b)) continue;
      const r = bandRevenue(state, p, b);
      noteTierReached(state, bizInd(b), r.band);
      if (r.deal) flooded.push({ p, b, ind: r.deal });
      if (log && bizInd(b) === "MA" && dealsOn(state)) {
        const alone = factoryDeals(state, p, b)[0], own = price(state.pm, "MA");
        if (r.deal) log(logMsg(r.px > own ? "{0} counts {1} icons of its own ({2}) + {3} of {4}. Its tiers use the {4} price, ${5}, the better of the two." : "{0} counts {1} icons of its own ({2}) + {3} of {4}. Its tiers use its own price, ${5}, the better of the two.",
          b.bp.name, alone.icons, factoryIconsBy(state, p, b) || "0", r.icons - alone.icons, r.deal, r.px), p.id);
        else log(logMsg("{0} counts {1} icons of its own ({2}), at its own price, ${3}.", b.bp.name, alone.icons, factoryIconsBy(state, p, b) || "0", r.px), p.id);
      }
      p.cash += r.revenue;
      noteConcessionSale(state, p, b, r.revenue > 0 ? 1 : 0);
      if (log && trialOn(state)) log(logMsg(["{0} reaches {1} icons at ${2}: the Minimum pays ${3}.", "{0} reaches {1} icons at ${2}: the middle tier pays ${3}.", "{0} reaches {1} icons at ${2}: the top tier pays ${3}."][r.band], b.bp.name, r.icons, r.px, r.revenue), p.id);
      else if (log) log(logMsg(r.icons === 1 ? "{0} reaches {1} icon: band {2} pays {3} x ${4} = ${5}." : "{0} reaches {1} icons: band {2} pays {3} x ${4} = ${5}.", b.bp.name, r.icons, BAND_LABEL[r.band], r.mult, r.px, r.revenue), p.id);
    }
  }
  /* Everybody has sold at the same prices; only now do the side deals cost their markets. */
  flooded.forEach(({ p, b, ind }) => {
    moveMarker(state.pm, ind, -SUPPLIER_CELLS);
    if (log) log(logMsg("{0} sells its extra goods into {1}: the {1} price falls to ${2}.", b.bp.name, ind, price(state.pm, ind)), p.id);
  });
  state.players.forEach((p) => p.businesses.forEach((b) => { delete b.sellTo; }));   // asked again next quarter
  runHotelTrade(state, log);          // the hotels collect once everybody has been paid
  runConcessionErosion(state, log);   // and the concession costs the market its step
}

/* What is upgrading worth, in the same points a build is measured in?

   Only two of the five archetypes ever upgraded, and they took the first upgradable
   company in their list rather than the best one. That is most of why the audit found
   level 2 and level 3 buildings almost exclusively in the two industries that happen to
   get built first, and why Utilities, Manufacturing and Technology sat at level 1 all
   game with their level 2 and 3 cards doing nothing.

   An upgrade is a purchase like any other: production and OPEX both double, rent rises
   by $3, a horizontal company gains a plot - and with it whatever districts that plot
   can reach, which for UT, MA and TE is the whole point of scaling sideways - and the
   building scores another level. */
/* `assumePlot` asks the question the other way round: what would this upgrade be worth
   if I owned that plot? A horizontal company can only grow onto an empty plot that
   somebody already owns, and that is the single biggest thing standing between the three
   sideways industries and their level 2 and 3 cards - so the plot that unblocks an
   upgrade has to be pricable before it is bought. */
function upgradeScore(state, p, b, assumePlot) {
  const blocked = upgradeBlockedReason(state, p, b);
  /* The reason is a key and its values now, not a sentence. The KEY is the
     stable thing to test - the sentence is whatever language the reader has. */
  if (blocked && !(assumePlot && blocked.k.startsWith("no empty"))) return -Infinity;
  const qLeft = Math.max(1, finalQuarterOf(state) + 1 - (state.quarter || 1));
  const px = price(state.pm, bizInd(b));   // upgrading adds no new supply to the market
  const spreads = upgradeScaling(p, b) === "H";

  const nowUnits = Math.min(bizProd(b), sellableForBiz(state, p, b));
  const nowNet = (unitRevenueOn(state) ? nowUnits * px + Math.max(0, bizProd(b) - nowUnits) * 1 : bandRevenue(state, p, b).revenue + hotelTrade(state, p, b).total)
    - bizRunningCost(state, p, b);

  /* Where it would grow to. A sideways step reaches from a new plot, so ask the
     delivery rule about the grown footprint rather than assuming the reach is the same. */
  let grownFootprint = b.footprint, shut = 0;
  if (spreads) {
    const best = assumePlot || bestWing(state, p, b);
    if (!best) return -Infinity;
    grownFootprint = [...b.footprint, best];
    shut = !assumePlot && !wingOpens(state.board, best) ? plotValue(state, best) + PLOT_PER_STRUCTURE : 0;
  }
  const grown = { ...b, level: b.level + 1, upgraded: true, footprint: grownFootprint };
  /* A chain's next level comes with its next branch: stand it there while it is weighed. */
  const shop = branchesToUpgrade(state, b)
    ? (assumePlot || (planBranches(state, p, b.footprint, branchPlotsOf(state.board, b), 1) || [])[0]) : null;
  if (shop) state.board.branches[shop] = { playerId: p.id, bizId: b.id };
  const grownProd = bizProd(grown);
  const grownUnits = Math.min(grownProd, sellableForBiz(state, p, grown));
  const grownNet = (unitRevenueOn(state) ? grownUnits * px + Math.max(0, grownProd - grownUnits) * 1 : bandRevenue(state, p, grown).revenue + hotelTrade(state, p, grown).total)
    - (trialOn(state) ? bizRunningCost(state, p, { ...grown, levels: null }) : bizOpex(grown) + 3 * grown.level);
  if (shop) delete state.board.branches[shop];

  /* On ground nobody owns it earns nothing this quarter, and the land is still to be paid for. */
  const gain = shut ? grownNet * (qLeft - 1) - nowNet * qLeft - (qLeft > 1 ? shut : 0) : (grownNet - nowNet) * qLeft;
  const cashEP = gain / cashToEpRate(state);
  const buildEP = levelEP(state);                        // one more level on the card
  const costEP = bizSetup(b) / cashToEpRate(state);
  let s = cashEP + buildEP - costEP;

  /* A bigger company also reads more of each demand tile - the column cap is its level -
     so the next upgrade after this one is worth more than this one. Worth a nudge, not
     a term: it only pays if the company survives to use it. */
  if (b.level < 3 && qLeft >= 4) s += 0.5;
  return s;
}
/* The best upgrade on this player's board, and what it is worth. */
function bestUpgrade(state, p) {
  let best = null, bestScore = -Infinity;
  for (const b of activeBiz(p)) {
    if (b.upgraded || b.isHQ) continue;
    const s = upgradeScore(state, p, b);
    if (s > bestScore) { bestScore = s; best = b; }
  }
  return best ? { biz: best, score: bestScore } : null;
}

function pickLaunchCandidate(p, archetype, pm, missingInds, buffer, state) {
  if (!p.hand.length) return null;
  let scored = [];
  for (const bp of p.hand) {
    if (state && branchesToLaunch(state, bp) && (discsFree(state, p) < 1 + bp.lvl || !retailHome(state, p, bp))) continue;
    if (!safeToSpend(p, bp.setup, state ? cardRunningCost(state, bp) : bp.opex, buffer, state || undefined)) continue;
    const s = state ? launchScore(state, p, bp, archetype)
                    : (bp.prod * price(pm, bp.ind) - bp.opex) / Math.max(1, bp.setup);
    scored.push([s, bp]);
  }
  if (!scored.length) return null;
  scored.sort((a, b) => b[0] - a[0]);
  return scored[0][1];
}
/* The same choice, but saying what the card is worth as well as which one it is, so a
   build can be weighed against an upgrade instead of always beating it. */
function bestLaunch(state, p, archetype, buffer) {
  const bp = pickLaunchCandidate(p, archetype, state.pm, undefined, buffer, state);
  if (!bp) return null;
  return { bp, score: launchScore(state, p, bp, archetype) };
}

/* Entering an industry you have never built in before. Paid straight away, the moment the
   first company of that type is built, rather than waiting for a year-end, and it can
   never be earned twice. */
function claimIndustryBonus(state, p, ind, log) {
  p.industriesScored = p.industriesScored || [];
  if (p.industriesScored.includes(ind)) return;
  p.industriesScored.push(ind);
  addEP(p, INDUSTRY_DEBUT_EP, logMsg("Entered {0}", ind), state.quarter);
  if (log) log(logMsg("{0} enters {1} for the first time (+{2} EP).", p.name, ind, INDUSTRY_DEBUT_EP), p.id);
}
function doLaunch(state, p, bp, rng, log, manualFootprint, branches) {
  const nPlots = SCALING[bp.ind] === "H" ? bp.lvl : 1;
  const footprint = manualFootprint || findFootprint(state.board, nPlots, rng, state, bp.ind, bp, p);
  if (!footprint || footprint.length !== nPlots) return false;
  /* Building claims the ground under it, free, in the beginner mode - there is
     no BUY action there, and both this check and businessCanProduce require the
     ground to be owned, so without this nobody could build anything at all. */
  if (isBeginner(state)) {
    if (!footprint.every((plot) => plotFree(state.board, plot) && !(plot in state.board.owner))) return false;
  } else if (!footprint.every((plot) => plot in state.board.owner && plotFree(state.board, plot))) return false;
  if (!footprintIsContiguous(state.board, footprint)) return false;
  if (p.cash < bp.setup) return false;
  /* One disc for the company, plus one for each branch a Retail will open. The
     whole chain is checked up front rather than opened as far as the discs reach,
     so "I can afford this" is one question with one answer. */
  const nBranches = branchesToLaunch(state, bp);
  if (discsFree(state, p) < 1 + nBranches) return false;
  const chain = nBranches ? planBranches(state, p, footprint, [], nBranches, branches) : [];
  if (!chain) return false;
  p.cash -= bp.setup;
  const biz = newBusiness(bp, footprint, state.quarter, state);
  /* The ground comes with the company here, free. businessCanProduce checks
     ownership, so claiming it is what lets the thing produce at all. */
  if (isBeginner(state)) footprint.forEach((plot) => (state.board.owner[plot] = p.id));
  footprint.forEach((plot) => (state.board.occupiedBy[plot] = biz.id));
  p.businesses.push(biz);
  openBranches(state, p, biz, chain, log);
  p.hand = p.hand.filter((x) => x !== bp);
  scoreCompanyOnCompletion(state, p, biz);
  onLaunch(state.pm, bp.ind, bp.deps.map((d) => d.ind));
  log(logMsg("{0} launches {1} ({2} L{3}) for ${4} (cash: ${5}).", p.name, bp.name, bp.ind, bp.lvl, bp.setup, Math.round(p.cash)), p.id);
  claimIndustryBonus(state, p, bp.ind, log);
  return true;
}
/* Returns null if the upgrade is legal, otherwise a short reason. Used to disable
   the button up front instead of burning the action and logging a failure. */
/* Personas can flip how their own industry grows. Defined once so the rule itself and
   the button that predicts it can never disagree. */
function upgradeScaling(p, b) {
  const ind = bizInd(b);
  if (ind === "TE" && hasPersona(p, "tech_savvy")) return "V";    // stacks instead of spreading
  if (ind === "HO" && hasPersona(p, "customer_or")) return "H";   // spreads instead of stacking
  return SCALING[ind];
}
/* Every direction this player MAY grow this company in. The persona's own way comes
   first and is the default - what a bot takes, and what an upgrade arriving with no
   choice attached does - and the industry's usual way is the alternative the persona
   lets its holder decline. Without a persona there is one entry. */
function upgradeDirs(p, b) {
  const usual = SCALING[bizInd(b)];
  const mine = upgradeScaling(p, b);
  return mine === usual ? [usual] : [mine, usual];
}
/* Why this card cannot be launched whatever the cash: the discs and the ground. */
function launchBlockedReason(state, p, bp) {
  const n = branchesToLaunch(state, bp);
  if (discsFree(state, p) < 1 + n) return n ? logMsg("needs {0} free discs: one for the company, one for each branch", 1 + n) : logMsg("all {0} of your discs are committed", discsPerPlayer(state));
  if (n && !retailHome(state, p, bp)) return logMsg("there is no room for its branches in the districts next door");
  return null;
}
/* Why an upgrade is refused, as a KEY AND ITS VALUES rather than a sentence.
   This runs in the engine, which has no t() - it is loaded into a bare sandbox
   on the server - so the words are chosen where the screen is drawn. */
function upgradeBlockedReason(state, p, b) {
  if (b.isHQ) return logMsg("is a Megacorp HQ");
  if (b.upgraded) return logMsg("already upgraded");
  if (p.cash < bizSetup(b)) return logMsg("needs ${0}, you have ${1}", bizSetup(b), Math.round(p.cash));
  /* Blocked only when NO direction works: stacking always can, spreading needs an
     owned empty plot beside the building. */
  const canGrow = upgradeDirs(p, b).some((d) => d === "V" || wingPlots(state, p, b).length > 0);
  if (!canGrow) return logMsg("no empty plot adjacent to it");
  if (branchesToUpgrade(state, b)) {
    if (discsFree(state, p) < 1) return logMsg("no disc left for its new branch");
    if (!branchOptions(state.board, b.footprint, branchPlotsOf(state.board, b)).length) return logMsg("no room in a district next to the chain for its new branch");
  }
  return null;
}
/* The same orthogonal rule as freeNeighbors, phrased for the whole footprint - this
   is what tells a player WHY an upgrade is blocked, so it has to agree with what the
   upgrade will actually accept. */
function adjacentOwnedFreePlots(board, footprint) {
  const out = new Set();
  footprint.forEach((pk) => orthOf(board, pk).forEach((n) => {
    if (!footprint.includes(n) && n in board.owner && plotFree(board, n)) out.add(n);
  }));
  return [...out];
}
/* Everywhere a new wing may go. Empty ground beside the building, owned or not: on a plot
   nobody owns the company stands CLOSED until somebody buys it. A White-Label Supplier's
   Manufacturing may also take a space that has no plot. */
function wingPlots(state, p, b) {
  const board = state.board, out = new Set();
  b.footprint.forEach((pk) => orthOf(board, pk).forEach((n) => {
    if (!b.footprint.includes(n) && n in board.graph && plotFree(board, n)) out.add(n);
  }));
  if (bizInd(b) === "MA" && !isBeginner(state) && hasPersona(p, "product_mgr")) gapsBeside(board, b.footprint).forEach((g, k) => out.add(k));
  return [...out];
}
/* Ground that lets the company trade at once: owned, or a space with no plot. */
const wingOpens = (board, plot) => plot in board.owner || plotIsGap(board, plot);
function bestWing(state, p, b) {
  let best = null, bestScore = -Infinity;
  for (const plot of wingPlots(state, p, b)) {
    if (plotIsGap(state.board, plot) && !state.board.cellOf[plot]) {
      const g = gapsBeside(state.board, b.footprint).get(plot);
      state.board.cellOf[plot] = { r: g.r, c: g.c, pos: g.pos, tname: state.board.tiles[`${g.r},${g.c}`] };
    }
    const grown = { ...b, id: -1, level: b.level + 1, upgraded: true, footprint: [...b.footprint, plot] };
    const score = sellableForBiz(state, p, grown) + hotelTrade(state, p, grown).total / 3 - (wingOpens(state.board, plot) ? 0 : 1000 + plotValue(state, plot));
    if (score > bestScore) { bestScore = score; best = plot; }
  }
  return best;
}
/* THE PUBLIC HEALTH DIRECTOR moves the network: with any upgrade, one hub may be picked up
   and put down on any plot a hub could stand on. */
const canMoveHub = (state, p) => !isBeginner(state) && hasPersona(p, "preventive") && state.board.lhPlots.length > 0;
function bestHubMove(state, p) {
  if (!canMoveHub(state, p)) return null;
  const board = state.board, all = board.lhPlots;
  let best = null, gain = 0;
  for (const from of all) {
    board.lhPlots = all.filter((x) => x !== from);
    const was = lhPlacementScore(state, p, from);
    for (const to of lhPlotOptions(state)) {
      if (to === from) continue;
      const g = lhPlacementScore(state, p, to) - was;
      if (g > gain) { gain = g; best = { from, to }; }
    }
  }
  board.lhPlots = all;
  return best;
}
function doUpgrade(state, p, b, rng, log, manualPlot, dir, branches, hubMove) {
  if (isBeginner(state)) return false;      // no UPGRADE in the teaching game
  if (b.upgraded) return false;
  if (p.cash < bizSetup(b)) return false;   // affordability only - safeToSpend is a bot heuristic
  /* A direction the persona allows may be asked for; anything else, or nothing, takes
     the default. A manual direction arrives from the client online, so it is checked
     here and not left to the picker. */
  const dirs = upgradeDirs(p, b);
  const grow = dirs.includes(dir) ? dir : dirs[0];
  // asked for before anything moves, so a refused hub refuses the whole action
  if (hubMove && !(canMoveHub(state, p) && state.board.lhPlots.includes(hubMove.from) && lhPlaceable(state.board, hubMove.to)
    && hubMove.to !== manualPlot && !(branches || []).includes(hubMove.to))) return false;
  const nBranches = branchesToUpgrade(state, b);
  if (nBranches && discsFree(state, p) < nBranches) return false;
  const chain = nBranches ? planBranches(state, p, b.footprint, branchPlotsOf(state.board, b), nBranches, branches) : [];
  if (!chain || (hubMove && chain.includes(hubMove.to))) return false;
  if (grow === "H") {
    /* A manual plot arrives from the client online, so the rule is asked here and not left
       to the picker: empty, and sharing an edge with the building. */
    const newPlot = manualPlot || bestWing(state, p, b);
    if (!newPlot || !wingPlots(state, p, b).includes(newPlot) || (hubMove && hubMove.to === newPlot)) return false;
    if (plotIsGap(state.board, newPlot)) claimGap(state.board, newPlot, gapsBeside(state.board, b.footprint).get(newPlot));
    p.cash -= bizSetup(b);
    ensureLevels(b)[newPlot] = 1;                // the new wing is one storey
    b.footprint.push(newPlot);
    state.board.occupiedBy[newPlot] = b.id;
  } else {
    /* Vertical growth stacks the new level on one plot the company already stands on.
       Which one is a real choice: rent for every level on a plot goes to that plot's
       owner, so stacking on your own land brings the whole rent back to you. */
    const mine = b.footprint.filter((pk) => state.board.owner[pk] === p.id);
    const target = manualPlot && b.footprint.includes(manualPlot) ? manualPlot
                 : (mine[0] || b.footprint[0]);
    p.cash -= bizSetup(b);
    const levels = ensureLevels(b);
    levels[target] = (levels[target] || 0) + 1;
  }
  b.upgraded = true; b.level += 1;
  b.scored = false;
  openBranches(state, p, b, chain, log);
  scoreCompanyOnCompletion(state, p, b);
  log(logMsg("{0} upgrades {1} to level {2} for ${3} (cash: ${4}).", p.name, b.bp.name, b.level, bizSetup(b), Math.round(p.cash)), p.id);
  if (!businessCanProduce(state, b)) log(logMsg("{0} stands closed until somebody buys the land under it.", b.bp.name), p.id);
  const move = hubMove || (p.isHuman ? null : bestHubMove(state, p));
  if (move && lhPlaceable(state.board, move.to)) {
    state.board.lhPlots = state.board.lhPlots.map((k) => (k === move.from ? move.to : k));
    log(logMsg("{0} moves a Logistic Hub from {1} to {2}.", p.name, plotLabel(state.board, move.from), plotLabel(state.board, move.to)), p.id);
  }
  return true;
}
function doDraw(state, p, industry, log) {
  if (!state.decks[industry] || !state.decks[industry].length || p.hand.length >= 5) return false;
  p.hand.push(state.decks[industry].shift());
  log(logMsg("{0} draws from the {1} deck.", p.name, industry), p.id);
  return true;
}
/* Stamped by build.mjs from a hash of the rules code above - do not edit by hand. The
   server reads this file at boot, so if a deployment updates the client but not this
   file the two will disagree and the UI says so instead of silently playing by old
   rules. Change any rule, run the build, and this moves on its own. */
const ENGINE_VERSION = "d2fa3c6b";
/* Ground rent, per company LEVEL standing on a plot, paid to whoever owns it.

   It was $3 and is now $2. Rent and the supplier bill are charged separately, but the
   two together still come to exactly what the Blueprint charges, so the rate decides a
   SPLIT rather than a cost: at $3 landlords take 57% of what a company pays and the
   pots get 43%; at $2 it is 38% and 62%.
   Measured in audit_rent_scaled.js - companies covering OPEX plus rent go 91% to
   94% at four seats, trade income and the winning score stay flat, and the
   industry spread is unchanged.

   It is the only change measured in this repo that made the game LESS DECIDED
   rather than merely closer at the finish: the Q6 leader's win rate falls from
   41% to 36% at four seats and 31% to 28% at six.

   $2 IS A MEASURED OPTIMUM, NOT A DIRECTION OF TRAVEL. Going further reverses
   the gain - at $1 the Q6 leader wins 47% at four seats and 38% at six, worse
   than $3 ever was (audit_rent_one.js). An earlier version of this comment
   explained the $3-to-$2 gain by calling the pots the redistributive channel;
   that explanation is wrong and the $1 run is what disproves it. A pot is split
   one share per ACTIVE BUSINESS, so a player running three companies in an
   industry draws three shares - pot income concentrates by companies-run just as
   land income concentrates by plots-owned. Neither channel is egalitarian. Why
   $2 specifically beats both neighbours is not derivable from the split; it is
   an empirical minimum and should be treated as one.

   THE TWO-PLAYER GAME IS THE EXCEPTION and it goes the other way - the Q6
   leader's win rate rises from 60% to 67%. With two seats a cheaper cost base
   helps whoever is already ahead, because there is nobody else for the relief to
   be spread across. Head-to-head players who want the tighter game should know
   that; it is in the rulebook note. */
const RENT_PER_LEVEL = 2;
const DISCS_PER_PLAYER = 12;
/* Every disc a player owns is committed somewhere: on a plot they own, on an active
   business, or sitting in the bank against a loan. Twelve discs, no more.

   It was ten. Ten refused roughly a quarter of every sideways company's attempts to
   grow - "no disc for the plot" - which is most of why Manufacturing, Utilities and
   Technology spent whole games at level 1. Twelve takes that down to 18% and buys a
   whole extra company on the board. Fifteen was measured too and mostly bought land
   sprawl: five more plots a table, 0.2 more upgrades, and nearly four discs left idle
   at the end. See audit_discs.js. */
function plotsOwned(state, p) {
  return Object.values(state.board.owner).filter((v) => v === p.id).length;
}
/* In the beginner mode a company's disc covers its whole footprint: land is not
   bought separately, it is claimed by building, so charging a disc for the
   ground AND a disc for the company would mean five vertical companies cost ten
   discs and six could never reach a full tableau. Plots under your own
   companies are therefore free; any other plot you hold still costs one. */
function discsForGround(state, p) {
  const mine = Object.entries(state.board.owner).filter(([, v]) => v === p.id).map(([k]) => k);
  if (!isBeginner(state)) return mine.length;
  const covered = new Set(activeBiz(p).flatMap((b) => b.footprint));
  return mine.filter((k) => !covered.has(k)).length;
}
function discsUsed(state, p) {
  /* A branch is a disc with a shop on it, on your own ground as much as on a rival's. */
  const branches = Object.values(state.board.branches || {}).filter((b) => b.playerId === p.id).length;
  return discsForGround(state, p) + companySlotsUsed(p) + branches + p.discsInBank;
}
const discsPerPlayer = (state) => (isBeginner(state) ? BEGINNER_DISCS : DISCS_PER_PLAYER);
function discsFree(state, p) { return discsPerPlayer(state) - discsUsed(state, p); }

function doLoan(state, p, log) {
  if (p.discsInBank >= discsPerPlayer(state)) { log(logMsg("{0} has no discs left to pledge for a loan.", p.name), p.id); return false; }
  if (discsFree(state, p) <= 0) { log(logMsg("{0} has all {1} discs committed \u2014 cannot take a loan.", p.name, discsPerPlayer(state)), p.id); return false; }
  p.cash += 20; p.discsInBank += 1;
  log(logMsg("{0} takes a loan (+$20, +1 disc) (cash: ${1}, discs used: {2}/{3}).", p.name, Math.round(p.cash), discsUsed(state, p), discsPerPlayer(state)), p.id);
  return true;
}
function doSellCompany(state, p, b, log, solvency = false) {
  const recv = sellCompany(state, p, b, solvency);
  log(logMsg("{0} sells {1} for ${2}{3} (cash: ${4}).", p.name, b.bp.name, recv, solvency ? " (SOLVENCY - half price)" : "", Math.round(p.cash)), p.id);
}
/* `solvency` is set when the sale is forced by a bill you cannot pay. Everything then
   goes for half what a planned sale through Raise Capital would fetch - which is the
   whole difference between choosing to sell and having to. */
function doSellBP(state, p, bp, log, solvency = false) {
  const before = p.cash;
  sellBpFromHand(state, p, bp, solvency);
  log(logMsg("{0} sells {1} from hand for ${2}{3} (cash: ${4}).", p.name, bp.name, Math.round(p.cash - before), solvency ? " (SOLVENCY - half price)" : "", Math.round(p.cash)), p.id);
}

/* What a Megacorp headquarters costs its owner every quarter. It has no Blueprint and
   therefore no OPEX, but it still stands on somebody's land, and the owner pays that rent
   out of pocket - $2 for every level standing on a plot, exactly as any other building
   pays it. Land the owner holds themselves costs nothing: the money would only go round
   in a circle. */
function hqRentDue(state, p) {
  let due = 0;
  for (const hq of megacorpHQs(p)) {
    for (const plot of hq.footprint) {
      const ownerId = state.board.owner[plot];
      if (ownerId === undefined || ownerId === p.id) continue;
      due += plotRentRate(state, plot) * levelsOn(hq, plot);
    }
  }
  return due;
}
function payHqRent(state, p, log) {
  for (const hq of megacorpHQs(p)) {
    for (const plot of hq.footprint) {
      const ownerId = state.board.owner[plot];
      if (ownerId === undefined || ownerId === p.id) continue;
      const owner = state.players.find((pl) => pl.id === ownerId);
      if (!owner) continue;
      const due = Math.min(Math.max(0, p.cash), plotRentRate(state, plot) * levelsOn(hq, plot));
      if (due <= 0) continue;
      p.cash -= due;
      owner.cash += due;
      owner.rentIn = (owner.rentIn || 0) + due;
      p.rentOut = (p.rentOut || 0) + due;
      if (log) log(logMsg("{0} pays ${1} ground rent on Megacorp \"{2}\" to {3}.", p.name, due, hq.megacorpName, owner.name), p.id);
    }
  }
}
function runProduction(state, log) {
  const { players, board, pm } = state;
  for (const p of players) {
    let bill = quarterBill(state, p);
    /* A FORCED sale, at the half rates the shortfall window charges. This used to sell
       at full price and then hand out a $20 loan with no disc check - so a human who
       chose what to sell in the window paid half, and a human who pressed "done" and
       let this run got full price plus free credit. Skipping the window was strictly
       better than using it, the exact opposite of what the rulebook promises. The
       bank now sells the same way the window does, and there is no hidden loan: what
       cannot be met sends the company into solvency below. */
    while (p.cash < bill && p.hand.length) {
      const bp = p.hand.reduce((a, b) => ((BP_SOLVENCY_PRICE[a.lvl] || 2) < (BP_SOLVENCY_PRICE[b.lvl] || 2) ? a : b));
      sellBpFromHand(state, p, bp, true);
    }
    while (p.cash < bill) {
      const cheapPlot = cheapestOwnedPlot(state, p);
      if (!cheapPlot) break;
      doSellPlot(state, p, cheapPlot, log, true);
      bill = quarterBill(state, p);
    }
    while (p.cash < bill) {
      const worst = worstRoiBusiness(p, pm, state.quarter, 0, state);
      if (!worst) break;
      sellCompany(state, p, worst, true);
      bill = quarterBill(state, p);
    }
  }
  for (const p of players) payHqRent(state, p, log);
  for (const p of players) {
    for (const b of activeBiz(p)) {
      if (!businessCanProduce(state, b)) continue;      // closed: nothing in, nothing out
      /* Two bills now, not one payment split afterwards: what the suppliers are owed,
         and what the landlords are owed. */
      const supplierBill = bizPotBill(state, b);
      const rentBill = bizGroundRent(state, p, b);
      const cost = supplierBill + rentBill;
      if (p.cash < cost) {
        state.solvencyEvents++;
        let debt = cost - p.cash; p.cash = 0;
        while (debt > 0 && p.hand.length) {
          const bp = p.hand.reduce((a, x) => ((BP_SOLVENCY_PRICE[a.lvl] || 2) < (BP_SOLVENCY_PRICE[x.lvl] || 2) ? a : x));
          const before = p.cash; sellBpFromHand(state, p, bp, true); debt -= p.cash - before;
        }
        while (debt > 0) {
          const cheapPlot = cheapestOwnedPlot(state, p);
          if (!cheapPlot) break;
          const before = p.cash; doSellPlot(state, p, cheapPlot, log, true); debt -= p.cash - before;
        }
        const liquidatable = activeBiz(p).filter((x) => x.id !== b.id);
        for (const x of liquidatable) { if (debt <= 0) break; const before = p.cash; sellCompany(state, p, x, true); debt -= p.cash - before; }
        sellCompany(state, p, b, true);
        log(logMsg("{0} enters SOLVENCY on {1}.", p.name, b.bp.name), p.id);
        continue;
      }
      p.cash -= cost;
      /* $2 for every level standing on a plot, paid to whoever owns that plot. A
         two-storey corner pays its landlord $4 while the single-storey neighbour
         collects $2, and the total still comes to $2 x level.

         Your own ground is skipped rather than paid and refunded: the saving is the
         same, and it is still recorded, because "what owning your own land saved you"
         is worth showing even though no money moved. */
      const payLandlord = (plot, floors) => {
        const due = plotRentRate(state, plot) * floors;
        if (due <= 0) return;
        const ownerId = board.owner[plot];
        if (ownerId === undefined) return;
        const owner = players.find((pl) => pl.id === ownerId);
        if (!owner) return;
        if (owner.id === p.id) { p.rentSaved = (p.rentSaved || 0) + due; return; }
        owner.cash += due;
        owner.rentIn = (owner.rentIn || 0) + due;
        p.rentOut = (p.rentOut || 0) + due;
      };
      for (const plot of b.footprint) payLandlord(plot, levelsOn(b, plot));
      /* A branch is one storey on ground that may be somebody else's, and its rent goes
         to that owner like any other. It was being charged to the chain and handed to
         nobody - the one place in the game where a paid dollar simply vanished. */
      for (const k of Object.keys(board.branches || {})) {
        const br = board.branches[k];
        if (br && br.bizId === b.id) payLandlord(k, 1);
      }
      /* The supplier bill flows into each supplier's industry pot, split in
         proportion to what this business owes them. Whole dollars only: each supplier
         takes its share rounded down, and the odd dollars go to the largest dependency
         first, so the company's whole bill still leaves its hands. Pots used to hold
         fractions of a dollar, which no table can pay and which then leaked out through
         the Megacorp siphon. */
      if (!state.pots) state.pots = Object.fromEntries(INDUSTRIES.map((i) => [i, 0]));
      const deps = b.bp.deps;
      if (deps.length && supplierBill > 0) {
        const shares = potShares(state, b);
        deps.forEach((d, i) => { state.pots[d.ind] += shares[i]; notePotInflow(state, d.ind, shares[i]); });
      }
    }
  }
}
/* Revenue - B2B. Each industry pot is split evenly among the active businesses of that
   industry - one equal share each, whatever their level - and whatever will not divide
   cleanly rides forward. An industry with no active business KEEPS ITS WHOLE POT,
   growing until somebody enters, and the first company in takes all of it. v21
   wrote that quarter's money off instead; v22 put the carry back, because the
   designer prefers a market that visibly waits for someone to answer it. The
   written-off rule is kept measurable in audit_supply.js --expire. */
/* Supply Chain Expert: at the start of Revenue, push one industry you do not operate up
   one step. It costs you nothing directly but helps a rival's market, and in exchange
   your Retail reaches one more district this quarter.

   WHICH industry is the decision, and it used to be taken for the player. This loop ran
   over everybody and picked the cheapest outside industry, with a comment saying bots
   take the top one - but nothing in it distinguished a bot from a human, so a human was
   never asked and always lifted the market where a step is worth least. Humans now go
   into a queue and are prompted; bots still take the cheapest. */
function supplyChainOptions(state, p) {
  if (!hasPersona(p, "supply_chain")) return [];
  if (!activeBiz(p).some((b) => bizInd(b) === "RE")) return [];
  const mine = new Set(activeBiz(p).map(bizInd));
  return INDUSTRIES.filter((i) => !mine.has(i));
}
/* Everybody the table has to stop and ask. Bots are not in here - they are resolved
   inline - so an all-bot table never pauses. */
function humansNeedingSupplyChain(state) {
  return state.players.filter((p) => p.isHuman && (supplyChainOptions(state, p).length > 0 || concessionAvailable(state, p))).map((p) => p.id);
}
/* The bot's answer to the Concession. The premium is worth $1 a unit now; the step it
   costs is $1 off every Utilities unit anyone sells until something lifts the market
   again, so a bot takes it while the market has room to fall - and always in the last
   quarter, when there is nothing left to protect. */
function botWantsConcession(state, p) {
  if (!concessionAvailable(state, p)) return false;
  if (state.quarter >= finalQuarterOf(state)) return true;
  return price(state.pm, "UT") > PRICE_MIN + 1;
}
function setConcession(state, p, on, log) {
  state.concessionOn = state.concessionOn || {};
  state.concessionOn[p.id] = !!on;
  if (log && on) log(logMsg("{0} switches the concession on: Utilities sells for $1 over the price this quarter.", p.name), p.id);
  if (log && !on) log(logMsg("{0} leaves the concession off this quarter.", p.name), p.id);
}
/* The bill for the premium: one step off Utilities per holder who used it, at the end
   of the quarter, in plain view of everyone selling Utilities next quarter. */
function runConcessionErosion(state, log) {
  const used = state.concessionUsed || {};
  for (const p of state.players) {
    if (!used[p.id]) continue;
    moveMarker(state.pm, "UT", -SUPPLIER_CELLS);
    if (log) log(logMsg("Concession: {0} sold Utilities at a premium, so the Utilities price falls to ${1}.", p.name, price(state.pm, "UT")), p.id);
  }
  state.concessionUsed = {};
  state.concessionOn = {};
}
function applySupplyChainFor(state, p, ind, log) {
  const options = supplyChainOptions(state, p);
  if (!options.length) return false;
  const pick = options.includes(ind) ? ind : options.slice().sort((a, b) => price(state.pm, a) - price(state.pm, b))[0];
  /* "one step" is the same step a supplier appearance is worth: a whole dollar. */
  moveMarker(state.pm, pick, SUPPLIER_CELLS);
  state.reExtraDistrict = state.reExtraDistrict || {};
  state.reExtraDistrict[p.id] = true;
  if (log) log(logMsg("{0} works the supply chain: the {1} price rises one step, and Retail reaches one extra district this quarter.", p.name, pick), p.id);
  return true;
}
/* Bots only. Humans are handled by the supplyChain phase. */
function applySupplyChainBump(state, log) {
  for (const p of state.players) {
    if (p.isHuman) continue;
    applySupplyChainFor(state, p, null, log);
    if (concessionAvailable(state, p)) setConcession(state, p, botWantsConcession(state, p), log);
  }
}
/* The human's answer. Resumes production once the queue drains. */
function chooseSupplyChain(state, p, ind, log, rng) {
  if (state.phase !== "supplyChain") return false;
  if (!state.scQueue || state.scQueue[0] !== p.id) return false;
  /* Lifting a rival industry's price helps whoever sells there, so the holder may
     decide the extra district is not worth it this quarter. */
  if (ind === "skip") { if (log) log(logMsg("{0} declines to raise any industry this quarter.", p.name), p.id); }
  else if (ind === "concession:on" || ind === "concession:off") {
    if (concessionAvailable(state, p)) setConcession(state, p, ind === "concession:on", log);
  }
  else applySupplyChainFor(state, p, ind, log);
  state.scQueue = state.scQueue.slice(1);
  if (state.scQueue.length) { state.awaitingPlayerId = state.scQueue[0]; return true; }
  state.awaitingPlayerId = null;
  continueProduction(state, log, rng);
  return true;
}
/* A Megacorp headquarters is a standing asset, not a business. It produces nothing, but
   the sector still pays it - a full share of its industry's pot - and its name is worth
   points every quarter: EP equal to its industry's price divided by the tile's tier.
   An industry climbing while nobody serves it makes an old headquarters quietly
   valuable, and forming one early is worth more than forming one late.

   Both of those depend on the ground it stands on. Sell a plot out from under a
   headquarters and it collects nothing at all - no pot share, no points - until the land
   is bought back, exactly as a company stops producing. */
function runMegacorpDividend(state, log) {
  for (const p of state.players) {
    for (const hq of megacorpHQs(p)) {
      if (!businessCanProduce(state, hq)) {
        if (log) log(logMsg("Megacorp \"{0}\" stands on land {1} no longer owns \u2014 it collects nothing this quarter.", hq.megacorpName, p.name), p.id);
        continue;
      }
      const goods = price(state.pm, bizInd(hq));
      const tier = tierOfHQ(hq);
      const ep = brandEPFor(goods, tier);
      if (!ep) {
        if (log) log(logMsg("Megacorp \"{0}\" (tier {1}) banks nothing \u2014 {2} sells at ${3}, and a tier {4} brand needs ${5}.", hq.megacorpName, tier, bizInd(hq), goods, tier, tier), p.id);
        continue;
      }
      addEP(p, ep, logMsg("Megacorp brand: {0}", hq.megacorpName), state.quarter);
      if (log) log(logMsg("Megacorp \"{0}\" banks {1} EP \u2014 {2} sells at ${3}, divided by tier {4}.", hq.megacorpName, ep, bizInd(hq), goods, tier), p.id);
    }
  }
}
/* Paid and charged every quarter a headquarters stands - including one whose land was
   sold out from under it. The brand dividend stops in that case because the Megacorp
   has stopped trading, but the building is still there and the people beside it are
   still trading off its footfall, so the tithe is not conditional on it earning. */
function runMegacorpTithe(state, log) {
  for (const p of state.players) {
    for (const hq of megacorpHQs(p)) {
      for (const [id, n] of Object.entries(hqNeighbourOwners(state, hq))) {
        const q = state.players.find((x) => String(x.id) === String(id));
        if (!q) continue;
        const due = MEGACORP_TITHE_EP * n;
        addEP(q, due, logMsg("Megacorp orbit: {0}", hq.megacorpName), state.quarter);
        addEP(p, -due, logMsg("Megacorp tithe: {0}", hq.megacorpName), state.quarter);
        /* The owner's own buildings pay themselves, so say nothing - a log line
           reading "+1 EP" beside "-1 EP" for the same player is noise. */
        if (q.id !== p.id) {
          log(logMsg("{0} takes {1} EP from \"{2}\" \u2014 {3} {4} beside it.", q.name, due, hq.megacorpName, n, n === 1 ? "company" : "companies"), q.id);
        }
      }
    }
  }
}
function runB2B(state, log) {
  foldPotFlow(state);
  if (!state.pots) return;
  for (const ind of INDUSTRIES) {
    const pot = state.pots[ind];
    if (pot <= 0.005) continue;
    /* A headquarters keeps its seat at the table. It produces nothing and pays no
       OPEX, but the sector still pays it: one equal share of its industry's pot, the
       same as any company standing in that industry. That is what makes WHICH company
       becomes the HQ a decision worth making - it used to siphon $5 out of every
       neighbouring industry instead, which took money from the board rather than
       earning it, and paid in fractions of a dollar no table could hand over. */
    const recipients = [];
    state.players.forEach((p) => {
      openBiz(state, p).forEach((b) => { if (bizInd(b) === ind) recipients.push({ p, b }); });
      megacorpHQs(p).forEach((b) => { if (bizInd(b) === ind && businessCanProduce(state, b)) recipients.push({ p, b }); });
    });
    /* NOBODY TO PAY: THE MONEY IS WRITTEN OFF. It used to ride forward, and a pot
       nobody could collect simply grew - Technology stood empty for six quarters of
       an average game and banked up to $262, so three games in four somebody walked
       into an empty industry late and scooped around $50, uncontested, for the price
       of one company. That is a windfall decided by who happened to be positioned,
       not by anything anyone played. Expiring it takes the lump away without making
       industries any emptier: measured, the quarters an industry sits unbuilt do not
       move, because the prize was never what drew anyone in. */
    if (!recipients.length) continue;   // nobody to pay: the pot stays and keeps growing
    /* One equal share each, whatever size the companies are, and whatever will not
       divide cleanly rides forward in the pot. A big company draws no more from the
       pot than a small one - it is the industry that is being paid, not the building. */
    const share = Math.floor(pot / recipients.length);
    if (share < 1) continue;                             // too small to split: it rides forward
    recipients.forEach((r) => { r.p.cash += share; });
    state.pots[ind] = pot - share * recipients.length;
    if (log) log(logMsg("{0} pot pays ${1} to each of {2} {3} {4}{5}.", ind, share, recipients.length, ind, recipients.length === 1 ? "business" : "businesses", state.pots[ind] >= 1 ? `; $${Math.floor(state.pots[ind])} carries over` : ""), null);
  }
}
function potRecipients(state, ind) {
  let n = 0, levels = 0;
  const count = (b) => { if (bizInd(b) === ind) { n++; levels += b.level; } };
  state.players.forEach((p) => { openBiz(state, p).forEach(count); megacorpHQs(p).forEach(count); });
  return { n, levels };
}

/* Kept for the balance harnesses, which run all-bot tables and never enter the
   delivery phase. Real games go through advanceDelivery, in turn order. */
function runBotRevenue(state) {
  if (!unitRevenueOn(state)) { runBandRevenue(state, null); return; }
  for (const p of state.players) {
    if (p.isHuman) continue;
    for (const b of activeBiz(p)) if (businessCanProduce(state, b)) autoDeliver(state, p, b);
  }
}
function humanDeliveryQueue(state, human) {
  return activeBiz(human).filter((b) => businessCanProduce(state, b) && (bizProd(b) > 0 || (bizInd(b) === "MA" && b.level > 0)));
}
/* `b` is ignored. It was the second plot of the road a hub used to straddle
   under the road-hub variant; the signature is kept so callers and saved rooms
   from before that variant was removed still work. */
function doPlaceLH(state, a, b, log) {
  if (!state.board.graph[a] || !lhPlaceable(state.board, a)) return false;
  state.board.lhPlots.push(a);
  logNewLH(state, [districtOf(state.board, a)], log);
  return true;
}
function runClosing(state, log, rng) {
  const { quarter, demand } = state;
  runConcessionErosion(state, log);   // already settled unless the quarter was sold unit by unit
  if (quarter === 4) unlockY2(demand);
  const firstPlayer = byId(state, state.turnOrder[0]);
  if (firstPlayer.isHuman) {
    state.phase = "placingLH";
    state.awaitingPlayerId = firstPlayer.id;
    return;
  }
  placeNewLH(state, rng, log);
  // NOTE: year-end scoring lives in runClosingRest, which finishQuarterAfterLH always
  // calls. Calling it here too would score the year twice whenever the human is not
  // the first player (the branch above returns early only for the human).
}
/* MONEY HAS TO GO SOMEWHERE, AND THE PRICE OF PUTTING IT THERE RISES.

   Cash used to score on its own line in final scoring, a flat $50 an EP,
   whatever a player did with it. In the full game that is a modest 13-15% of
   the winning score, because land, upgrades and a Megacorp all want money. The
   beginner game has none of those and it showed: a seat ended it on about as
   much cash as a full game three quarters longer, and cash was a quarter of the
   winning score.

   So cash scores only when it is SPENT, at a year end, and the rate gets worse
   every year. The opening is the cheapest conversion in the game and also the
   one nobody can afford - starting capital is $16-25 - so the discount is real
   but it has to be earned early. Money still sitting at the end scores nothing
   at all, which is the whole point: it is a resource, not a position.

   Keyed by HOW MANY WINDOWS ARE LEFT, not by the quarter number, because the
   rule that has to hold is "the last chance is the dearest" and the beginner
   game has two year ends where the full game has three. Keyed by quarter,
   25/50/100 gave the beginner game windows at $25 and $50 against an old flat
   rate of $50 - strictly a better deal than before, and measured, its cash
   share went UP, from 26.4% to 27.4% at four seats. Counting backwards from the
   end instead gives it $50 then $100, which is the shape the full game gets.

   BEGINNER GAME ONLY. The full game already has three places for money to go -
   land, upgrades, a Megacorp - and measured, cash is a healthy 14% of a winning
   score there. Applying this to it anyway dropped that to 7.5% and cost real
   tension: over 400 games at four seats, games led wire to wire went from 2.3%
   to 6.5% and lead changes from 3.36 to 3.05, because the cheap early window
   favours whoever is already ahead. Nothing asked for that. */
const EP_PRICE_BY_WINDOWS_LEFT = [100, 50, 25];   // [0] is the last year end of the game
function epPrice(state, quarter) {
  if (!isBeginner(state)) return 0;
  const ends = yearEndsOf(state);
  const i = ends.indexOf(quarter);
  if (i < 0) return 0;
  const left = ends.length - 1 - i;
  return EP_PRICE_BY_WINDOWS_LEFT[Math.min(left, EP_PRICE_BY_WINDOWS_LEFT.length - 1)];
}
/* What a dollar is worth in points to a bot weighing a build against the bank.
   It used to be the flat end-of-game rate, because that is what cash did. Now
   the only place cash becomes points is the next year end a player can still
   reach, so that is the price to judge it at - and once the last one has gone
   by, cash buys nothing and should sway no decision at all. */
function cashToEpRate(state) {
  if (!isBeginner(state)) return CASH_PER_EP;
  const next = yearEndsOf(state).find((y) => y >= state.quarter);
  return next ? epPrice(state, next) : 1e9;
}
/* A year end that is also the end of the game is the last window there will be,
   so nothing is worth holding back for. Matches how the land awards decide it. */
const isLastYearEnd = (state, quarter) =>
  quarter === finalQuarterOf(state) || (state.finalQuarter && quarter >= state.finalQuarter);
function doBuyEP(state, p, quarter, n, log) {
  const price = epPrice(state, quarter);
  if (!price || n <= 0 || p.cash < price * n) return false;
  p.cash -= price * n;
  addEP(p, n, logMsg("Bought {0} EP at ${1} each", n, price), quarter);
  log(logMsg("{0} buys {1} EP for ${2} (cash: ${3}).", p.name, n, price * n, Math.round(p.cash)), p.id);
  return true;
}
/* What a bot keeps back. On the last year end, nothing - there is no next
   quarter to fund and unconverted cash is worth zero. Otherwise enough to run
   what is standing for two more quarters and still afford the cheapest card in
   hand, because going broke costs a company and a company is worth more than
   the two or three EP the surplus would buy. */
function botBuyEP(state, p, quarter, log) {
  const price = epPrice(state, quarter);
  if (!price) return;
  const reserve = isLastYearEnd(state, quarter)
    ? 0
    : committedOpex(p, state) * 2 + (p.hand.length ? Math.min(...p.hand.map((bp) => bp.setup)) : 0);
  const n = Math.floor(Math.max(0, p.cash - reserve) / price);
  if (n > 0) doBuyEP(state, p, quarter, n, log);
}
const LOAN_REPAY_RATE = { 4: 30, 8: 40, 12: 50 };
function doRepayLoan(p, quarter, log) {
  const rate = LOAN_REPAY_RATE[quarter];
  if (!rate || p.discsInBank <= 0 || p.cash < rate) return false;
  p.cash -= rate;
  p.discsInBank -= 1;
  log(logMsg("{0} repays a loan for ${1} ({2} disc{3} left).", p.name, rate, p.discsInBank, p.discsInBank === 1 ? "" : "s"), p.id);
  return true;
}
function botRepayLoans(state, p, quarter, log) {
  const rate = LOAN_REPAY_RATE[quarter];
  if (!rate) return;
  if (quarter === finalQuarterOf(state)) {
    // Final scoring: there is no next quarter to fund. An unpaid disc is -5 EP, while
    // the $40 it costs is under 1 EP as cash, so clearing debt is strictly better.
    while (p.discsInBank > 0 && p.cash >= rate) {
      if (!doRepayLoan(p, quarter, log)) break;
    }
    return;
  }
  // mid-game: repay while it still leaves enough cash to cover committed OPEX
  while (p.discsInBank > 0 && p.cash - rate >= committedOpex(p, state) * 0.6) {
    if (!doRepayLoan(p, quarter, log)) break;
  }
}
function runClosingRest(state, log) {
  const { players, quarter } = state;
  if (yearEndsOf(state).includes(quarter)) {
    for (const p of players) {
      for (const b of activeBiz(p)) if (!b.scored) { addEP(p, b.level * levelEP(state), logMsg("Company: {0} L{1}", b.bp.name, b.level), quarter); b.scored = true; }
      // Each industry pays its entry bonus once per game, the first year a company of that
      // type is active. Entering a new industry is what scores, not holding one.
      // (industry bonuses are awarded on construction, see claimIndustryBonus)
      // NOTE: previously a player at the 5-company cap sold its worst company here
      // every year end. That threw away the level EP plus possibly the entry bonus,
      // for no gain - being full is the goal, not a problem. Removed.
    }
    /* The two land awards are handed out at every year end, so holding the most land
       in Year 1 is worth something even if you lose it later - and with companies
       now scoring the moment they are finished, these two are what a year end is
       FOR. Quarter 12 is left to finalizeGame, which awards them once as part of
       final scoring. Under "Land awards at the end only" that is the sole payout. */
    /* A game called early can end ON a year end. finalizeGame pays the awards once
       as part of final scoring, so a Q8 that is also the final quarter must not pay
       them here as well - it did, and the land leader scored twice. */
    const isFinal = quarter === finalQuarterOf(state) || (state.finalQuarter && quarter >= state.finalQuarter);
    if (!hasVariant(state, "endgameLandAwards") && !isFinal) {
      /* Districts only in the beginner mode. There is no BUY there, so ground
         comes with the company that stands on it - and paying for raw plot
         count would just pay for having built, which the company already
         scores. Counting districts instead is the thing you can be denied, and
         it is what makes a horizontal industry worth drafting: one disc can
         span several districts. */
      if (!isBeginner(state)) awardRanked(state, (p) => plotCount(state, p), "The Real-Estate Mogul", log);
      awardRanked(state, (p) => districtCount(state, p), "The Omnipresent", log);
    }
    log(logMsg("\u2014\u2014\u2014 Year-end scoring complete (Q{0}) \u2014\u2014\u2014", quarter), null);
    for (const p of players) if (!p.isHuman) { botRepayLoans(state, p, quarter, log); botBuyEP(state, p, quarter, log); }
  }
}
/* A land award goes to first place and nobody else, and it shrinks hard when it is
   shared: 5 EP outright, 2 each if two players tie, 1 each if three or more do. Second
   place gets nothing.

   It used to pay 10 and 5 and split the pot between ties, which made land the quietest
   reliable points on the board - everybody collected something, so holding land was
   never really a contest. Paying only the outright leader, and paying badly for a draw,
   turns it back into a race worth winning rather than a dividend. */
/* THE RATE DEPENDS ON THE TABLE, because the pot does not. Both awards pay out the
   same ~29 EP over a game whether two people are chasing them or six, so a prize tuned
   for a small table is a rounding error at a big one: measured in audit_ep_mix.js, the
   land awards are 17% of a winning score at two players and 3.5% at six.

   At 5 EP the player who ends up holding the most ground wins BELOW chance at every
   count - 16% at four seats against the 25% an indifferent seat would take - which
   makes chasing land a trap rather than a strategy. At 10 it pays its way from four
   seats up (29% at four, 20% at five, 18% at six) and the game does not flatten for
   it: audit_tension.js puts lead changes UP at every table size and wire-to-wire games
   DOWN, so this is not the leader being fed.

   Two and three players keep the old rate deliberately. There the pot is divided so
   few ways that 10 makes land 41% and 33% of a winning score, and the trajectory
   measurably settles: fewer lead changes, the winner in front longer, games decided
   most of a quarter earlier. Paying a runner-up was tested too and is strictly worse -
   10/5 costs half again as much EP as 10/0 and makes the land leader win LESS often,
   because a consolation prize dilutes the race it is meant to sharpen. */
/* THE LAND AWARD SCALES WITH THE TABLE INSTEAD OF STEPPING AT FOUR PLAYERS.

   The two awards pay a fixed number of times a game - about seven payouts over
   the three year ends whatever the head count - so their weight in a winning
   score is that pot divided by a score that grows with the table. A flat rate
   collapsed as seats were added, and doubling it from four players up traded
   that for a cliff: land was 13% of a winning score at three players and 27% at
   four. Four seats became the most land-heavy game there is, being the first
   count on the doubled pot with the fewest rivals to split it.

   The outright award is now FOUR PLUS THE NUMBER OF PLAYERS - 6/7/8/9/10 - and
   the cliff is gone: 22/21/19/18/17, declining smoothly as the table grows,
   which is the shape it should have had all along. Fewer people chasing the
   same ground is worth slightly more each.

   Measured against four other schedules on the same seeds in
   audit_land_threshold.js, including the step this replaces. It beats the step
   on spread (4.4 points against 17.3) and on both guards that matter: the seat
   holding the most ground still wins at or above the 1/n chance line at every
   count, and the game SETTLES LESS than it did - the Q6 leader's win rate falls
   from 64% to 46% at four seats and 42% to 36% at five.

   A tie pays 40% of the outright award and three or more 20%, rounded, which
   reproduces the old 5/2/1 and 10/4/2 shape at the counts they applied to. */
const LAND_AWARD_BASE = 4;
const landAwardSole = (n) => LAND_AWARD_BASE + n;
const landAwardFor = (n) => {
  const sole = landAwardSole(n);
  return { sole, two: Math.max(1, Math.round(sole * 0.4)), many: Math.max(1, Math.round(sole * 0.2)) };
};
/* Kept so the card art and the rulebook can print the ends of the range without
   knowing the formula. Two and six are the smallest and largest legal tables. */
const LAND_AWARD = landAwardFor(2);
const LAND_AWARD_LARGE = landAwardFor(6);
const landAward = (state) =>
  landAwardFor((state && state.players && state.players.length) || 4);
function awardRanked(state, scoreFn, label, log) {
  const scores = state.players.map((p) => ({ p, s: scoreFn(p) })).filter((x) => x.s > 0);
  if (!scores.length) return;
  const top = Math.max(...scores.map((x) => x.s));
  const leaders = scores.filter((x) => x.s === top);
  const A = landAward(state);
  const share = leaders.length === 1 ? A.sole
    : leaders.length === 2 ? A.two : A.many;
  for (const { p } of leaders) {
    // stamp the quarter it was actually awarded in - the land awards pay at every year
    // end, and hardcoding 12 made the scoring log claim otherwise
    addEP(p, share, label, state.quarter);
    if (log) log(logMsg("{0} earns {1} (+{2} EP).", p.name, label, share), p.id);
  }
}
/* The two endgame land awards, exposed so the standings can show the same running
   totals players will actually be scored on. */
function plotCount(state, p) {
  /* THE AWARDS PAY FOR BUILT GROUND, NOT OWNED GROUND. They used to read board.owner,
     so a plot bought and left bare scored exactly as much as one with a factory on it -
     and measured, 78% of all land-award EP went to ground with nothing standing on it.
     That buried the thing the awards are for: holding the most land is supposed to be a
     race you win by DEVELOPING the city, and one horizontal disc spanning several
     districts is the reason a horizontal industry is worth drafting. Neither could show
     through a count dominated by land banking.

     Branch plots stay out of this one. A branch holds its ground - it takes a disc and
     nobody can build there - but The Real-Estate Mogul pays for how much land you have
     developed, and a shopfront is not a holding. The Omnipresent, which pays for where
     you ARE, counts them. */
  const br = state.board.branches || {};
  const built = new Set();
  activeBiz(p).forEach((b) => b.footprint.forEach((x) => { if (!(String(x) in br)) built.add(String(x)); }));
  return built.size;
}
function districtCount(state, p) {
  /* Built ground again, and a branch is somewhere you ARE, so it counts here. Bare
     plots do not: owning a corner of a district is not being present in it. */
  const districts = new Set();
  Object.entries(state.board.branches || {}).forEach(([plot, br]) => {
    if (br && br.playerId === p.id) { const c = state.board.cellOf[plot]; if (c) districts.add(`${c.r},${c.c}`); }
  });
  activeBiz(p).forEach((b) => b.footprint.forEach((plot) => districts.add(`${state.board.cellOf[plot].r},${state.board.cellOf[plot].c}`)));
  return districts.size;
}
/* Final standings. EP first; a tie is broken by money, and then by having fewer loan
   discs still sitting in the bank. Ranking used to be EP alone, so a tied game picked
   its winner by whatever order the players happened to be sitting in. */
/* Most EP wins. A tie is broken by who is still RUNNING more of a city - active
   companies, headquarters excluded, because a headquarters has stopped trading -
   and only then by money. Counting companies before cash rewards the player who
   kept building over the one who sat on the proceeds, which is the same thing the
   rest of the scoring is trying to say. Loan discs remain the last resort. */
function finalRank(a, b) {
  return epTotal(b) - epTotal(a)
    || activeBiz(b).length - activeBiz(a).length
    || b.cash - a.cash
    || a.discsInBank - b.discsInBank;
}
/* A headquarters is a monument, not a business, and the city grows up around it. At the
   end of the game it scores for every OTHER company standing orthogonally beside it -
   one company level's worth of points each, so the number reads the same way as every
   other building on the board.

   Counted at the END rather than when the Megacorp forms, which is what makes it a bet
   rather than a snapshot: you pick the corner you think the district will fill in, and
   you can still improve it yourself, or watch nobody build there. */
/* THE TITHE. This used to point the other way: the headquarters was PAID 3 EP at the
   end for every live company standing beside it, its owner's and everybody else's
   alike, so merging in the middle of a built-up district was a reward. It now pays the
   neighbours instead, every quarter it stands.

   Each company touching a headquarters banks this much a quarter for ITS OWN owner,
   and the Megacorp's owner is charged the same for each of them. A neighbour belonging
   to the Megacorp's own owner therefore nets nothing - paid and charged in the same
   breath - so clustering your own buildings around your headquarters is neither
   rewarded nor punished, and only rivals drain it. That zero-sum is the point: it
   makes standing next to somebody else's Megacorp worth doing without making your own
   district a liability to build in.

   Why a flow and not a lump: the old award was settled once, at the end, where nobody
   could see it coming or react. A quarterly charge is visible while there is still a
   game left to play. Measured in audit_megacorp_raid.js - it takes Megacorps from 38%
   of a winning score at six seats to 29% without changing how often anybody merges
   (5.88 a game against 5.91) or how often the deadline is called, and audit_tension.js
   finds no cost in lead changes. Halving what a Megacorp pays was tested alongside it
   and is NOT shipped: it bought a much bigger rebalance for no gain in tension, and
   Megacorps turn out to be what players who are behind reach for. */
const MEGACORP_TITHE_EP = 1;
/* The same walk as hqNeighbours - same exclusions, same distressed-shell rule - but it
   keeps WHOSE each neighbouring company is instead of collapsing them to a count. The
   tithe has to know, because who is paid and who is charged is the whole rule. */
function hqNeighbourOwners(state, hq) {
  const seen = new Set(), byOwner = {};
  hq.footprint.forEach((pk) => orthOf(state.board, pk).forEach((n) => {
    if (hq.footprint.includes(n)) return;
    const id = state.board.occupiedBy[n];
    if (id === undefined || id === hq.id || seen.has(id)) return;
    for (const q of state.players) {
      const b = q.businesses.find((x) => x.id === id);
      if (b && !b.distressed) { seen.add(id); byOwner[q.id] = (byOwner[q.id] || 0) + 1; return; }
    }
  }));
  return byOwner;
}
/* How many companies beside this headquarters belong to SOMEBODY ELSE - which is the
   only part of the tithe that costs its owner anything, since their own neighbours pay
   themselves. Both bot valuations and the merge screen read this. */
function hqRivalNeighbours(state, p, hq) {
  const byOwner = hqNeighbourOwners(state, hq);
  return Object.entries(byOwner).reduce((a, [id, n]) => a + (String(id) === String(p.id) ? 0 : n), 0);
}
function hqNeighbours(state, hq) {
  const seen = new Set();
  hq.footprint.forEach((pk) => orthOf(state.board, pk).forEach((n) => {
    if (hq.footprint.includes(n)) return;
    const id = state.board.occupiedBy[n];
    if (id === undefined || id === hq.id) return;
    // a distressed shell belongs to the bank, not to anybody's skyline
    for (const q of state.players) {
      const b = q.businesses.find((x) => x.id === id);
      if (b && !b.distressed) { seen.add(id); return; }
    }
  }));
  return seen.size;
}
function finalizeGame(state) {
  if (!isBeginner(state)) awardRanked(state, (p) => plotCount(state, p), "The Real-Estate Mogul", null);
  awardRanked(state, (p) => districtCount(state, p), "The Omnipresent", null);
  for (const p of state.players) {
    if (p.discsInBank) addEP(p, -5 * p.discsInBank, logMsg(p.discsInBank === 1 ? "Unpaid loans ({0} disc)" : "Unpaid loans ({0} discs)", p.discsInBank), state.quarter);
    /* Cash scores as one line. The ground-rent ledger below is still kept, and the
       digital build shows it as a CASH FLOW - collected, paid out, and saved by owning
       your own ground - because there it costs nothing to track. It is deliberately NOT
       a separate scoring line: rent arrives as money and spends as money, and asking a
       physical table to keep a running rent total all game to split one end-of-game
       total into two halves that add back to the same number is bookkeeping for no
       decision. What the split was really for was diagnosis, and a probe can compute it
       from the ledger without the players doing anything. See audit_idle_land.js. */
    /* In the beginner game cash does NOT score here: it scores at a year end,
       when it is spent, at the price for that window - see doBuyEP - and money
       still on the table when the game ends bought nothing and is worth
       nothing. The full game is unchanged. */
    if (!isBeginner(state)) {
      const cashEP = Math.floor(p.cash / CASH_PER_EP);
      if (cashEP) addEP(p, cashEP, logMsg("Cash on hand (${0})", Math.round(p.cash)), state.quarter);
    }
  }
}

/* ---------------- Megacorp tiles ---------------- */
const MEGACORP_TILES = [
  ["Local Syndicate", { 1: 3 }, 8], ["Founders\u2019 Pact", { 1: 2, 2: 1 }, 9],
  ["Continental Holdings", { 1: 4 }, 10], ["Twin Ventures", { 1: 1, 2: 2 }, 10],
  ["Silent Merger", { 2: 3 }, 11], ["Neighborhood Holdings", { 1: 3, 2: 1 }, 12],
  ["Regional Consolidated", { 2: 2, 3: 1 }, 13], ["Crosstown Alliance", { 1: 2, 2: 2 }, 13],
  ["Metro Trust", { 2: 1, 3: 2 }, 14], ["Crossroads Deal", { 1: 1, 2: 3 }, 14],
  ["Skyline Consolidated", { 3: 3 }, 15], ["Apex Group", { 2: 2, 3: 2 }, 16],
  ["Titan Industries", { 3: 2, 4: 1 }, 17], ["Colossus Group", { 3: 4 }, 19],
  ["Empire Holdings", { 2: 1, 3: 2, 4: 1 }, 20], ["Omnicorp", { 3: 3, 4: 1 }, 22],
];
/* The sixteen tiles are four tiers of four, written easiest first: tier 4 is the four
   cheapest to assemble, tier 1 the four hardest.

   Two things hang off the tier.

   WHICH TILES ARE IN THE BOX. Two are drawn from each tier that is in play, and the
   hard tiers only come out at a bigger table: tiers 4 and 3 always, tier 2 from three
   players, tier 1 from four - so the box holds four tiles at two seats, six at three,
   and eight from four seats up. At four players this barely matters - eight random
   tiles out of sixteen already averages two per tier - but at two players it is the
   difference between a box half full of tiles nobody can claim and a box of tiles that
   are actually reachable. Megacorps formed at a two-player table went from 1.00 a game
   to 1.26 when the hard tiles came out.

   WHAT THE HEADQUARTERS EARNS. The brand dividend is the industry's price divided by
   the tile's tier, rounded down - so a Local Syndicate built out of three level-1
   companies no longer earns the same every quarter as an Omnicorp built out of four
   level-3s. That single division took the Megacorp from 33% of a winning score to 17%,
   and the winner's lead over last from 58.6 EP to 48.7.

   See audit_megacorp_tiers.js. */
const MEGACORP_TIERS = 4;
const MEGACORP_PER_TIER = 4;
const megacorpTierOf = (i) => MEGACORP_TIERS - Math.floor(i / MEGACORP_PER_TIER);
const MEGACORP_TIER = {};
MEGACORP_TILES.forEach((t, i) => { MEGACORP_TIER[t[0]] = megacorpTierOf(i); });
/* Smallest table each tier appears at. */
const MEGACORP_TIER_MIN_PLAYERS = { 4: 2, 3: 2, 2: 3, 1: 4 };
const tierOfTile = (tile) => (tile ? MEGACORP_TIER[tile[0]] || 1 : 1);
const tierOfHQ = (hq) => (hq && hq.megacorpName ? MEGACORP_TIER[hq.megacorpName] || 1 : 1);
/* What a headquarters of this tile banks each quarter, at this price. */
const brandEPFor = (price, tier) => Math.floor(price / tier);
/* How many tiles come out of each tier that is in play. Two up to four players,
   three at five, and at six the whole box - all sixteen tiles, four per tier.

   The point is not more choice for its own sake. A second Megacorp calls the
   final quarter, and a six-player table has the most reason to want that door
   available: twelve quarters with six people deliberating is a long evening, and
   a table that can see a way to close it early has one. Widening the pool is
   what makes a second merger findable rather than a matter of whether the two
   tiles you could use happened to be drawn. */
const MEGACORP_PER_TIER_DRAWN = (nPlayers) => (nPlayers >= 6 ? 4 : nPlayers >= 5 ? 3 : 2);
function drawMegacorpPool(nPlayers, rng) {
  const out = [];
  const take = MEGACORP_PER_TIER_DRAWN(nPlayers);
  for (let tier = MEGACORP_TIERS; tier >= 1; tier--) {
    if (nPlayers < MEGACORP_TIER_MIN_PLAYERS[tier]) continue;
    const from = (MEGACORP_TIERS - tier) * MEGACORP_PER_TIER;
    out.push(...shuffle(MEGACORP_TILES.slice(from, from + MEGACORP_PER_TIER), rng).slice(0, take));
  }
  return out;
}
function tryMatchMegacorp(bizList, combo) {
  const needed = { ...combo };
  const have = [];
  for (const b of bizList) { if (needed[b.level] > 0) { needed[b.level] -= 1; have.push(b); } }
  return Object.values(needed).every((v) => v <= 0) ? have : null;
}
function bestMegacorpMatch(bizList, pool) {
  let best = null;
  for (const tile of pool) {
    const [name, combo, ep] = tile;
    const have = tryMatchMegacorp(bizList, combo);
    if (have && (!best || ep > best.ep)) best = { tile, have, ep };
  }
  return best;
}
/* Going public always means merging companies for a Megacorp tile, from the very first
   time it is done. The IPO tile is not a separate action you can take: it is the prize
   for being first, and forming the first Megacorp of the game is what wins it and opens
   the second Board Meeting seat. */
function claimMegacorp(state, p, log, hqChoice) {
  const match = bestMegacorpMatch(activeBiz(p), state.megacorpPool);
  if (!match) { log(logMsg("{0} has no company combo matching an available Megacorp tile.", p.name), p.id); return false; }
  const [name, combo, ep] = match.tile;
  // One of the merged companies becomes the Megacorp HQ: it keeps its building and the
  // owner's disc, gains a Megacorp block, and its BP returns to its industry deck.
  // Bots take the highest-level company; the human is asked to choose.
  const hq = hqChoice && match.have.includes(hqChoice) ? hqChoice : pickHQ(state, p, match.have, tierOfTile(match.tile));
  match.have.forEach((b) => {
    if (b === hq) return;
    b.distressed = true;
    /* The shopfronts come down with the chain, exactly as a sale takes them down. A
       merged chain used to leave them standing in the bank's name - blocking plots
       and counting districts for an owner who no longer had the company. */
    removeBranches(state, b);
  });
  hq.isHQ = true;
  hq.distressed = false;
  hq.megacorpName = name;
  // it joins the Logistic Hub network as a piece of it, for everyone
  (state.board.hqFootprints = state.board.hqFootprints || []).push([...hq.footprint]);
  if (state.decks && state.decks[hq.bp.ind]) state.decks[hq.bp.ind].push(hq.bp);   // BP back to its deck
  addEP(p, ep, logMsg("Megacorp: {0}", name), state.quarter);
  state.megacorpPool = state.megacorpPool.filter((t) => t !== match.tile);
  log(logMsg("{0} forms Megacorp \"{1}\" (+{2} EP, EP total: {3}) \u2014 {4} becomes its HQ, {5} other {6} distressed.", p.name, name, ep, p.epBank.toFixed(0), hq.bp.name, match.have.length - 1, match.have.length - 1 === 1 ? "company goes" : "companies go"), p.id);
  // first Megacorp of the game also takes the IPO tile, which opens Board Meeting's second seat
  if (!state.ipoTileClaimed) {
    state.ipoTileClaimed = true;
    state.ipoOwner = p.id;
    p.ipoTile = true;
    log(logMsg("{0} was first to go public and takes the IPO tile \u2014 a sixth company bay, and Board Meeting's second seat is now open.", p.name), p.id);
  }
  return true;
}

/* ---------------- Renovation & plot market ---------------- */
/* A renovation has to fit the shell's LEVEL, and nothing else (v22). Any card of the
   level renovates any distressed structure, whatever industry it was and whatever
   shape it stands in: the company keeps the shell's footprint and per-plot levels
   exactly as they are, pays rent and counts for the land awards on every plot of it,
   and grows from there in its own industry's direction - so a stacked shell becomes
   a one-plot Manufacturing and a row of plots a spread Healthcare. The engine already
   carried hybrid footprints for the two personas that bend growth, so nothing new has
   to stand up.

   It used to require the same scaling type from level 2 up. Measured in
   audit_renovation.js that rule blocked six offers a game at three players, and
   dropping it is the best balance move of the v22 cycle: renovations rise 43%, about
   one hybrid a game is formed, and the gain lands on the horizontal industries -
   renovations into Utilities nearly double - because the common shell is a stacked
   plot and a horizontal card may now take it without finding adjacent plots. */
function renovationEligible(distressedBiz, bp) {
  return distressedBiz.level === bp.lvl;
}
function findDistressedTargets(state) {
  const out = [];
  for (const p of state.players) for (const b of p.businesses) if (b.distressed) out.push(b);
  return out;
}
/* A chain's branches came down when it failed, so opening a Retail shell again - bought
   back as it stands, or renovated into Retail - is a launch: one branch per level, or not
   at all. */
function shellBranches(state, p, biz, n, picks) {
  if (!n) return [];
  if (discsFree(state, p) < n + (p.businesses.includes(biz) ? 0 : 1)) return null;
  return planBranches(state, p, biz.footprint, [], n, picks);
}
const branchesToReclaim = (state, biz) => (bizInd(biz) === "RE" && !isBeginner(state) ? biz.level : 0);
function doRenovate(state, p, distressedBiz, bp, log, branches) {
  if (isBeginner(state)) return false;      // nothing is bought back in the teaching game
  const cost = Math.floor(bp.setup / 2);
  if (p.cash < cost) return false;
  // renovating brings a structure back online, so it counts against the active-company cap
  if (!p.businesses.includes(distressedBiz) && !canLaunchMore(p)) return false;
  if (!p.businesses.includes(distressedBiz) && discsFree(state, p) <= 0) return false;
  if (p.businesses.includes(distressedBiz) && companySlotsUsed(p) >= companySlotsFor(p)) return false;
  const chain = shellBranches(state, p, distressedBiz, branchesToLaunch(state, bp), branches);
  if (!chain) return false;
  // A distressed structure still sits in its previous owner's ledger. Detach it there
  // first, otherwise the same business object ends up listed under both players.
  const prev = state.players.find((pl) => pl.businesses.includes(distressedBiz));
  if (prev) prev.businesses = prev.businesses.filter((b) => b !== distressedBiz);
  p.cash -= cost;
  distressedBiz.distressed = false;
  delete distressedBiz.distressPayout;   // back in service: the old payout is spent
  /* THE DISPLACED BLUEPRINT GOES BACK INTO ITS OWN DECK, at the bottom. The
     structure is being refitted for a different business, so the old plan is not
     consumed - it returns to the market for somebody else to research. It goes to
     the BOTTOM because the top card of every deck is public and is what RESEARCH
     draws: put it on top and a renovation could hand a chosen card to the next
     player to look, which is a side effect nobody asked for. */
  const displaced = distressedBiz.bp;
  if (displaced && state.decks[displaced.ind]) state.decks[displaced.ind].push(displaced);
  distressedBiz.bp = bp;
  /* A RENOVATION MOVES THE MARKET; A RECLAIM DOES NOT.

     Renovating puts a DIFFERENT Blueprint into the structure, so a genuinely new
     company enters the market: it starts producing a good that was not being
     produced here and starts buying from suppliers that were not being bought
     from. That is a launch, and it moves the markers like one. Reclaiming buys
     the same company exactly as it stands - same Blueprint, same output, same
     suppliers - so nothing about supply or demand has changed and no marker
     moves. Which is also what stops a sale and a buy-back from being a pump. */
  onLaunch(state.pm, bp.ind, bp.deps.map((d) => d.ind));
  distressedBiz.level = bp.lvl;
  distressedBiz.upgraded = false;
  distressedBiz.scored = false;
  distressedBiz.quarterBuilt = state.quarter;
  scoreCompanyOnCompletion(state, p, distressedBiz);
  p.hand = p.hand.filter((x) => x !== bp);
  p.businesses.push(distressedBiz);
  openBranches(state, p, distressedBiz, chain, log);
  const from = prev && prev.id !== p.id ? ` (previously ${prev.name}'s)` : "";
  log(logMsg("{0} renovates a distressed structure{1} into {2} ({3} L{4}) (cash: ${5}).", p.name, from, bp.name, bp.ind, bp.lvl, Math.round(p.cash)), p.id);
  claimIndustryBonus(state, p, bp.ind, log);
  return true;
}
/* A distressed company can also simply be bought out of the bank as it stands, for half
   its own setup cost, keeping its Blueprint and level. Renovating with a card from hand
   is the alternative when you want to change what the structure is. */
/* BUYING A SHELL AS IT STANDS COSTS WHAT THE BANK PAID FOR IT.

   This used to be half the structure's setup no matter how it went distressed,
   which meant an UPGRADED company was a money printer: selling one pays its full
   setup, and buying the same building straight back cost half. Every round trip
   banked half a setup and left the board exactly as it was. Now the payout is
   recorded when the company goes distressed and charged back on reclaim, so a
   sale and a buy-back net to zero and the only thing spent is the actions.

   A company a Megacorp absorbed was never paid for, so there is no payout to
   charge. It is priced at what it would have fetched had it been sold, which is
   the same schedule - otherwise merging four companies would leave four
   buildings on the board free for anyone to pick up.

   The fallback keeps games saved before this existed loadable. */
function reclaimCost(biz) {
  if (typeof biz.distressPayout === "number") return biz.distressPayout;
  return voluntarySalePrice(biz);
}
function canReclaim(state, p, biz) {
  if (!biz || !biz.distressed) return false;
  if (p.cash < reclaimCost(biz)) return false;
  if (!canLaunchMore(p)) return false;
  if (!p.businesses.includes(biz) && discsFree(state, p) <= 0) return false;
  return !!shellBranches(state, p, biz, branchesToReclaim(state, biz));
}
function doReclaim(state, p, biz, log, branches) {
  if (isBeginner(state)) return false;      // a failed company is gone for good here
  if (!canReclaim(state, p, biz)) return false;
  const chain = shellBranches(state, p, biz, branchesToReclaim(state, biz), branches);
  if (!chain) return false;
  const cost = reclaimCost(biz);
  const prev = state.players.find((pl) => pl.businesses.includes(biz));
  if (prev) prev.businesses = prev.businesses.filter((b) => b !== biz);
  p.cash -= cost;
  biz.distressed = false;
  delete biz.distressPayout;   // back in service: the old payout is spent
  biz.quarterBuilt = state.quarter;
  /* A RECLAIM DOES NOT SCORE, FOR ANYBODY - not the seller buying their own shell
     back, and not somebody else buying it off the bank. It is the same company it
     always was: same Blueprint, same level, same output, same suppliers. Its levels
     were scored when it was built and its upgrades when they were paid for, and it
     is the same reasoning that stops a reclaim moving the price markers - nothing
     about the city has changed, so nothing is owed for it.

     Scoring it again made a sale and a buy-back into a points pump: the payout is
     charged back so the cash nets to zero (see reclaimCost), and the EP was pure
     profit for the price of two actions. `scored` is deliberately left alone rather
     than set - if the company never scored in the first place, which happens under
     classicScoring when it was sold before the year end it was waiting on, the year
     end still picks it up.

     What a new owner DOES get is the industry debut below, if this is their first
     company in that industry. That is a player's own portfolio broadening, not the
     company being paid for twice. */
  p.businesses.push(biz);
  openBranches(state, p, biz, chain, log);
  const from = prev && prev.id !== p.id ? ` (previously ${prev.name}'s)` : "";
  log(logMsg("{0} buys the distressed {1} ({2} L{3}) back from the bank{4} for ${5} (cash: ${6}).", p.name, biz.bp.name, bizInd(biz), biz.level, from, cost, Math.round(p.cash)), p.id);
  claimIndustryBonus(state, p, bizInd(biz), log);
  return true;
}
function doSellPlot(state, p, plotKeyStr, log, solvency = false) {
  /* No SELL in the teaching game, but solvency still works by the same rules -
     it is the only way out, and it takes the ground with the company. */
  if (isBeginner(state) && !solvency) return false;
  if (state.board.owner[plotKeyStr] !== p.id) return false;
  const fullVal = plotValue(state, plotKeyStr);
  const val = solvency ? Math.floor(fullVal / 2) : fullVal;
  delete state.board.owner[plotKeyStr];
  p.cash += val;
  log(logMsg("{0} sells a plot for ${1}{2}. Any business standing on it can no longer produce until it's bought back.", p.name, val, solvency ? " (SOLVENCY)" : ""), p.id);
  return true;
}
function cheapestOwnedPlot(state, p) {
  const owned = Object.entries(state.board.owner).filter(([k, v]) => v === p.id).map(([k]) => k);
  if (!owned.length) return null;
  const ownBizPlots = new Set(activeBiz(p).flatMap((b) => [...b.footprint, ...branchPlotsOf(state.board, b)]));
  const spare = owned.filter((k) => !ownBizPlots.has(k));
  /* Never the ground under your own companies: it shuts them, so the bill that forced the
     sale comes back next quarter with nothing earned against it. Empty ground goes first. */
  const empty = spare.filter((k) => !(k in state.board.occupiedBy));
  const pool = empty.length ? empty : spare;
  if (!pool.length) return null;
  return pool.map((k) => [k, plotValue(state, k)]).sort((a, b) => a[1] - b[1])[0][0];
}
function doBuyPlot(state, p, plotKeyStr, log) {
  if (isBeginner(state)) return false;                       // no BUY in the teaching game
  if (!plotBuyable(state.board, plotKeyStr)) return false;   // a hub's plot is the hub now
  if (discsFree(state, p) <= 0) return false;   // no disc left to mark ownership
  const cost = plotValue(state, plotKeyStr);
  if (p.cash < cost) return false;
  p.cash -= cost;
  state.board.owner[plotKeyStr] = p.id;
  log(logMsg("{0} buys a plot for ${1} (cash: ${2}).", p.name, cost, Math.round(p.cash)), p.id);
  return true;
}
/* Human-readable plot label: district tile name + compass slot + grid coords,
   e.g. "R1 NE (2,3)" - matches how districts are named everywhere else. */
function plotLabel(board, plotKeyStr) {
  const c = board.cellOf[plotKeyStr];
  if (!c) return plotKeyStr;
  const tname = board.tiles[`${c.r},${c.c}`] || "?";
  return `${tname} ${c.pos} (${c.r},${c.c})`;
}
function businessCanProduce(state, b) {
  return b.footprint.every((plot) => plot in state.board.owner || plotIsGap(state.board, plot));
}
function getBizTooltipInfo(state, biz) {
  // A distressed company sits in the bank: it stays in its former owner's array for
  // bookkeeping, but nobody owns it, so it must not be attributed to them.
  const owner = biz.distressed ? null : state.players.find((p) => p.businesses.includes(biz));
  const plotOwnerIds = [...new Set(biz.footprint.map((pk) => state.board.owner[pk]).filter((v) => v !== undefined))];
  const plotOwners = plotOwnerIds.map((id) => state.players.find((p) => p.id === id)).filter(Boolean);
  return { owner, plotOwners, canProduce: businessCanProduce(state, biz) };
}

/* ---------------- Turn-order / tracks ---------------- */
/* Four slots on each of the three working tracks, and two on Board Meeting - of which
   the second stays sealed under the IPO tile until somebody goes public.

   THE FIFTH AND SIXTH SLOTS ONLY EXIST AT FIVE AND SIX PLAYERS. Every player places
   two workers, so a four-seat table puts eight into the thirteen that are open, and a
   six-seat table would put twelve into the same thirteen - measured, that left 7% of
   placements with a single track open, which is not a decision, it is a queue. One
   extra slot per player above four takes that back to nothing, and adding it only at
   those counts keeps the smaller tables exactly as tight as they are now.

   Board Meeting does not grow. Going public is meant to be contested. */
const TRACK_SLOTS_BASE = 4;
const workingTrackSlots = (nPlayers) => TRACK_SLOTS_BASE + Math.max(0, (nPlayers || 4) - 4);
function makeTracks(nPlayers) {
  const n = workingTrackSlots(nPlayers);
  const row = () => new Array(n).fill(null);
  return { raise_capital: row(), ma: row(), rd: row(), board_meeting: [null, null] };
}
function trackBonusOrder(slots) {
  const filled = [];
  slots.forEach((pid, i) => { if (pid !== null) filled.push(i); });
  const out = filled.map((i) => ({ playerId: slots[i], slotIndex: i, actions: 1 + filled.filter((j) => j > i).length }));
  out.sort((a, b) => b.slotIndex - a.slotIndex);
  return out;
}
function doReposition(state, p, log) {
  state.turnOrder = [p.id, ...state.turnOrder.filter((id) => id !== p.id)];
  state.doubleFirstPlayer = p.id;
  log(logMsg("{0} takes REPOSITION \u2014 moves to 1st in turn order and places their meeples together next quarter.", p.name), p.id);
}

const TRACK_ACTIONS = { raise_capital: ["LOAN", "SELL"], ma: ["BUY", "LAUNCH"], rd: ["RESEARCH", "UPGRADE"] };
const TRACK_LABEL = { raise_capital: "Raise Capital", ma: "M&A", rd: "R&D", board_meeting: "Board Meeting" };
/* Plain-language description of every action, used on the track board and again on the
   placement buttons, so a new player never has to guess what a track does. */
/* The teaching game keeps one action per track, so the help that describes two
   would be describing a game the player is not in. A separate short text per
   track, rather than a trimmed version of the long one: with half the actions
   gone there is nothing left to compare against, and the sentence reads better
   written for the mode than edited down to it. */
const TRACK_HELP_BEGINNER = {
  raise_capital: "LOAN takes $20 from the bank for one of your discs. You have six discs, five of them needed for a full board of companies, so borrowing twice costs you a company bay.",
  ma: "LAUNCH builds a Blueprint from your hand onto any free plots nobody has taken \u2014 the ground comes with the company, free \u2014 and pays you 3 EP the first time you enter each industry.",
  rd: "RESEARCH draws the face-up top card of any industry deck. Decks are shuffled whole, so a level 2 or level 3 card can be drawn and built straight away: it is how you reach a bigger footprint here.",
  board_meeting: "REPOSITION moves you to first in turn order. First places workers first next quarter, acts first on every track, and places this quarter's Logistic Hub.",
};
const trackHelp = (state, key) => (isBeginner(state) ? TRACK_HELP_BEGINNER[key] : TRACK_HELP[key]);
/* Board Meeting asks for its help by name, and `t(boardMeetingHelp(state))`
   reads to check_i18n's scanner as a call to translate the literal
   "board_meeting" - it takes the first string inside t(). A helper with no
   string in it keeps the scanner honest. */
const boardMeetingHelp = (state) => trackHelp(state, "board_meeting");
const TRACK_HELP = {
  raise_capital: "Turn assets into cash. LOAN takes $20 from the bank for one of your discs (buy it back later or lose 5 EP). SELL turns a plot, an unbuilt Blueprint, or a whole company into money at market value.",
  ma: "Grow your footprint. BUY takes an unowned plot, or takes over a distressed company \u2014 as it stands for what the bank paid, or renovated with a card from your hand for half that card's setup. LAUNCH builds a Blueprint from your hand onto plots you own \u2014 and pays you 3 EP the first time you enter each industry.",
  rd: "Improve what you have. RESEARCH draws the face-up top card of any industry deck. UPGRADE pays a company's setup cost again to double its production and OPEX, and raise its level by one.",
  board_meeting: "The power track. Your workers go here together (two of your three at a two-player table). GO PUBLIC merges companies into a Megacorp tile for big EP \u2014 you need the exact combination one of the tiles asks for. Whoever does it first also takes the IPO tile \u2014 a sixth company bay \u2014 which opens this track's second seat. REPOSITION moves you to first in turn order.",
};

/* How much does this bot want the Board Meeting track this quarter?
   Returns 0-100. Board Meeting costs BOTH meeples, so it only ever commits at the
   start of its own quarter, never by pulling a meeple it has already placed. */
function megacorpWorthIt(state, p, match) {
  if (!match) return false;
  // What merging actually costs in EP is the level EP those companies had not scored yet.
  // A company scores once and the EP is banked on the spot, so one that has already
  // scored owes nothing more and nothing is taken back. The HQ is no exception: it
  // leaves activeBiz, so it never scores at a year end again.
  // Industry bonuses are banked when the company is BUILT and are never taken back, so
  // they are not at risk here \u2014 an older version of this test wrongly counted them and
  // refused almost every worthwhile merger.
  const ep = match.tile[2];
  const forgone = match.have.reduce((s, b) => s + (b.scored ? 0 : b.level * levelEP(state)), 0);

  /* What merging really costs is the trade of every company in the set: the ones that go
     distressed stop earning, and so does the headquarters. Against that the tile pays,
     the headquarters keeps drawing its industry's pot, and the district that grows around
     it scores at the end - so the company with the most neighbours already standing is
     the one to keep. */
  /* How many more quarters this headquarters will actually stand. Normally that is
     whatever is left of the three years - but if this merger is the player's SECOND
     Megacorp it ends the game at the close of this very quarter, so everything paid
     per quarter is paid exactly once. Counting the full remainder would have the bot
     value its second tile on brand dividends for quarters that will never be played.

     MEASURED, IT CHANGES NO DECISIONS. Over 250 four-seat games the old valuation and
     this one accept exactly the same 51 second mergers. The tile is worth 8-22 EP on
     its own and the district scores around it either way, so the brand dividend was
     never the term deciding the answer - it was just wrong. This is kept because it
     is right, not because it did anything, and if the tile EP or the level EP ever
     move it is the line that stops the bot buying quarters that do not exist. */
  const ends = megacorpHQs(p).length + 1 >= MEGACORPS_TO_END;
  const qLeft = ends ? 1 : Math.max(1, finalQuarterOf(state) + 1 - (state.quarter || 1));
  const hq = pickHQ(state, p, match.have, tierOfTile(match.tile));
  let lostPerQuarter = 0;
  for (const b of match.have) {
    const units = Math.min(bizProd(b), sellableForBiz(state, p, b));
    const trade = (unitRevenueOn(state) ? units * price(state.pm, bizInd(b)) + Math.max(0, bizProd(b) - units) * 1 : bandRevenue(state, p, b).revenue)
      - bizRunningCost(state, p, b);
    lostPerQuarter += Math.max(0, trade);
  }
  /* This was a bonus and is now a bill: every rival building already standing beside
     the chosen headquarters takes the tithe off its owner for the rest of the game. A
     bot left reading the old sign would merge INTO crowds on purpose. */
  const districtEP = -MEGACORP_TITHE_EP * hqRivalNeighbours(state, p, hq) * qLeft;
  /* The headquarters banks EP equal to its industry's price every quarter it stands, so
     merging early is worth far more than merging late - and it pays ground rent for the
     privilege if the land under it is somebody else's. */
  const brandEP = brandEPFor(price(state.pm, bizInd(hq)), tierOfTile(match.tile)) * qLeft;
  const rentEP = (hqGroundRent(state, p, hq) * qLeft) / cashToEpRate(state);
  return ep + districtEP + brandEP - rentEP - forgone - (lostPerQuarter * qLeft) / cashToEpRate(state) > 0;
}
/* What this building would cost in ground rent if it became the headquarters. */
function hqGroundRent(state, p, b) {
  let due = 0;
  for (const plot of b.footprint) {
    const ownerId = state.board.owner[plot];
    if (ownerId === undefined || ownerId === p.id) continue;
    due += plotRentRate(state, plot) * levelsOn(b, plot);
  }
  return due;
}
/* Which company keeps standing as the headquarters. Under the tithe the companies
   around it are a COST rather than a prize, so the quiet corner beats the built-up one
   - the reverse of the rule this heuristic was written for, and the reverse again of
   the plain "keep the biggest" that preceded that. */
function pickHQ(state, p, have, tier = 1) {
  const qLeft = Math.max(1, finalQuarterOf(state) + 1 - (state.quarter || 1));
  /* Two things decide which building to keep: the industry it sits in, because the
     headquarters banks that industry's price DIVIDED BY THE TILE'S TIER every quarter,
     and what stands around it, because every rival building beside it collects the
     tithe for the rest of the game. Ground rent on somebody else's land comes off the
     top as well.

     The tier matters to this choice, not just to the total: on a tier 4 tile the brand
     rounds to nothing in most industries, so which building to keep stops being a
     question about price at all and becomes one about who is standing next door. */
  const worth = (b) => brandEPFor(price(state.pm, bizInd(b)), tier) * qLeft
    - MEGACORP_TITHE_EP * hqRivalNeighbours(state, p, b) * qLeft
    - (hqGroundRent(state, p, b) * qLeft) / cashToEpRate(state);
  return have.reduce((a, b) => (worth(b) > worth(a) ? b : a));
}

/* Going public is only a legal choice when it can actually do something: form a
   tile the first time, or afterwards merge a real set of companies into a Megacorp.
   Otherwise the player is restricted to Reposition. */
function canGoPublic(state, p) {
  if (isBeginner(state)) return false;          // no Megacorps in the teaching game
  return !!bestMegacorpMatch(activeBiz(p), state.megacorpPool);
}
function goPublicBlockedReason(state, p) {
  if (canGoPublic(state, p)) return null;
  if (!state.megacorpPool.length) return logMsg("no Megacorp tiles left");
  const n = activeBiz(p).length;
  if (!n) return logMsg("you have no active companies to merge");
  return logMsg("none of the available Megacorp tiles match your companies");
}
/* Would an M&A action actually accomplish something this quarter? Bots were choosing
   the track with an empty hand, at the company cap, or with no land to build on, and
   burning roughly a third of all their actions on nothing. */
function maWouldAchieveSomething(state, p) {
  // a distressed shell is worth the action if you can renovate it OR simply buy it back
  if (findDistressedTargets(state).some((db) =>
    canReclaim(state, p, db) || p.hand.some((bp) => renovationEligible(db, bp)))) return true;
  const canBuild = canLaunchMore(p) && discsFree(state, p) > 0
    && p.hand.some((bp) => p.cash >= bp.setup);
  if (canBuild) {
    const ownedFree = Object.entries(state.board.owner)
      .filter(([k, v]) => v === p.id && !(k in state.board.occupiedBy)).length;
    const need = Math.min(...p.hand.filter((bp) => p.cash >= bp.setup)
      .map((bp) => (SCALING[bp.ind] === "H" ? bp.lvl : 1)));
    if (ownedFree >= need) return true;
  }
  // buying land is still worth an action: it feeds future builds and the two land awards
  const unowned = Object.keys(state.board.graph).some((k) => !(k in state.board.owner));
  return unowned && discsFree(state, p) > 0 && p.cash >= 6;
}
function rdWouldAchieveSomething(state, p) {
  if (p.hand.length < 5 && INDUSTRIES.some((i) => state.decks[i] && state.decks[i].length)) return true;
  return activeBiz(p).some((b) => !upgradeBlockedReason(state, p, b));
}
function boardMeetingDesire(state, p) {
  const bmOpen = state.tracks.board_meeting.some((s, i) => s === null && (i === 0 || state.ipoTileClaimed));
  if (!bmOpen) return 0;
  const meeplesLeft = (state.planningQueue || []).filter((id) => id === p.id).length;
  if (meeplesLeft < 2) return 0;                       // don't waste an already-placed meeple

  /* A Megacorp is the single biggest EP swing on the board, so it is always worth both
     meeples. There is no separate IPO action to want any more - the tile comes free with
     whoever merges first, which is only a reason to hurry, not a reason to sit here. */
  const m = bestMegacorpMatch(activeBiz(p), state.megacorpPool);
  if (m && (megacorpWorthIt(state, p, m) || !state.ipoTileClaimed)) return 100;
  // otherwise, is it worth seizing the front of the turn order?
  // sitting late means everyone else picks their track (and their FILO bonus) before you.
  // This costs two meeples for one action, so only the back of the order bothers.
  /* Repositioning buys first place NEXT quarter. In the last quarter there is no
     next quarter: all it still wins is the closing hub, which is placed after the
     last delivery and cannot change anybody's score. Both meeples for nothing.
     Once a second Megacorp has named the final quarter, that quarter is the last
     one too, and the bot can see it coming. */
  if (state.quarter >= finalQuarterOf(state)) return 0;
  if (state.finalQuarter && state.quarter >= state.finalQuarter) return 0;
  const idx = state.turnOrder.indexOf(p.id);
  if (idx >= 2 && activeBiz(p).length >= 1) return 8 + idx * 9;     // 3rd 26, 4th 35
  return 0;
}

function botChoosePlanningTrack(state, p) {
  const openTrack = (name) => state.tracks[name].some((s) => s === null);
  const boardMeetingOpen = state.tracks.board_meeting.some((s, i) => s === null && (i === 0 || state.ipoTileClaimed));

  const bmDesire = boardMeetingDesire(state, p);
  if (bmDesire >= 70) return "board_meeting";
  if (bmDesire > 0) {
    // deterministic jitter, so bots vary quarter to quarter without breaking seeded replays
    const jitter = (state.quarter * 31 + p.id * 17 + activeBiz(p).length * 11) % 100;
    if (jitter < bmDesire) return "board_meeting";
  }

  const cheapestHandSetup = p.hand.length ? Math.min(...p.hand.map((bp) => bp.setup)) : Infinity;
  const nothingAffordable = p.cash < cheapestHandSetup && p.hand.length > 0;
  const outOfCards = p.hand.length === 0;

  /* M&A sells new companies and R&D grows the ones you have. Both are purchases, and
     which track to take is simply the question of which purchase is worth more - so ask,
     rather than following a fixed list. The old order put M&A ahead of R&D for every
     archetype but one, which is most of why Utilities, Manufacturing and Technology
     spent whole games at level 1: those three can only grow sideways, and the bot never
     visited the track that lets them. */
  const buildable = canLaunchMore(p) && discsFree(state, p) > 0 ? bestLaunch(state, p, p.archetype) : null;
  const growable = bestUpgrade(state, p);
  const upTilt = p.archetype === "upgrade_focus" ? 2
               : p.archetype === "vest_rebuild" && state.quarter > 4 && state.quarter <= 8 ? 1 : 0;
  const buildValue = buildable ? buildable.score : -Infinity;
  const growValue = growable && safeToSpend(p, bizSetup(growable.biz), upgradeAddedBill(state, growable.biz), 0.4, state)
    ? growable.score + upTilt : -Infinity;
  const growFirst = growValue > buildValue;

  let order;
  if (outOfCards) order = ["rd", "ma", "raise_capital"];        // nothing to build without Blueprints
  else if (nothingAffordable) order = ["raise_capital", "rd", "ma"];
  else if (committedOpex(p, state) > p.cash * 0.7 && p.archetype !== "rush_cheap") order = ["raise_capital", "ma", "rd"];
  else order = growFirst ? ["rd", "ma", "raise_capital"] : ["ma", "rd", "raise_capital"];
  // Skip a track that cannot achieve anything for this player right now: an empty hand
  // makes M&A pointless, a full company slate and a full hand make R&D pointless.
  const useful = (t) =>
    t === "ma" ? maWouldAchieveSomething(state, p)
    : t === "rd" ? rdWouldAchieveSomething(state, p)
    : true;
  for (const t of order) if (openTrack(t) && useful(t)) return t;
  for (const t of order) if (openTrack(t)) return t;      // nothing is useful: take what is open
  if (boardMeetingOpen) return "board_meeting";
  return order.find((t) => openTrack(t)) || "raise_capital";
}

function placeMeeple(state, playerId, track) {
  if (track === "board_meeting") {
    // pull both meeples together: remove any existing single-track placement first
    for (const tn of ["raise_capital", "ma", "rd"]) {
      const idx = state.tracks[tn].indexOf(playerId);
      if (idx !== -1) state.tracks[tn][idx] = null;
    }
    const slotIdx = state.tracks.board_meeting.findIndex((s, i) => s === null && (i === 0 || state.ipoTileClaimed));
    if (slotIdx === -1) return false;   // second seat is under the IPO tile until it is claimed
    state.tracks.board_meeting[slotIdx] = playerId;
    return true;
  }
  const idx = state.tracks[track].indexOf(null);
  if (idx === -1) return false;
  state.tracks[track][idx] = playerId;
  return true;
}

function buildResolutionQueue(state) {
  const queue = [];
  for (const tn of ["raise_capital", "ma", "rd"]) {
    trackBonusOrder(state.tracks[tn]).forEach((e) => queue.push({ track: tn, playerId: e.playerId, actionsRemaining: e.actions }));
  }
  const bmFilled = [];
  state.tracks.board_meeting.forEach((pid, i) => { if (pid !== null) bmFilled.push(i); });
  bmFilled.sort((a, b) => b - a).forEach((i) => queue.push({ track: "board_meeting", playerId: state.tracks.board_meeting[i], actionsRemaining: 1 }));
  return queue;
}

/* ---------------- Bot action resolution ---------------- */
/* THE TEACHING GAME HAS FOUR ACTIONS, so the bot needs four branches rather
   than the full resolver's dozen. Letting the normal path run and relying on
   doBuyPlot, doUpgrade and the rest to refuse would not be honest measurement:
   several of its branches call sellCompany unconditionally and then log and
   return, so a bot would burn an action doing nothing and the log would claim
   otherwise. This is a separate, small resolver instead.

   LOAN when the bills are close to the cash. LAUNCH whatever the launch scorer
   likes, which is the same valuation the full game uses. RESEARCH the deck
   whose top card scores best, which is how a bot reaches a level-2 or level-3
   card - the only route to a big footprint here. REPOSITION to go first, which
   decides who places workers first and who places the hub. */
function botResolveBeginner(state, p, rng, log, track) {
  if (track === "ma") {
    const pick = bestLaunch(state, p, p.archetype, 0);
    if (pick && canLaunchMore(p) && discsFree(state, p) > 0
        && p.cash >= pick.bp.setup && doLaunch(state, p, pick.bp, rng, log)) return;
    log(logMsg("{0} has nothing worth building this quarter.", p.name), p.id);
    return;
  }
  if (track === "rd") {
    const open = INDUSTRIES.filter((i) => state.decks[i] && state.decks[i].length);
    if (open.length && p.hand.length < 5) {
      let best = open[0], bestScore = -Infinity;
      for (const ind of open) {
        const sc = launchScore(state, p, state.decks[ind][0], p.archetype);
        if (sc > bestScore) { bestScore = sc; best = ind; }
      }
      if (doDraw(state, p, best, log)) return;
    }
    log(logMsg("{0} has a full hand and nothing to research.", p.name), p.id);
    return;
  }
  if (track === "board_meeting") { doReposition(state, p, log); return; }
  /* raise_capital: LOAN is the only thing left on it. */
  const tight = committedOpex(p, state) > p.cash * 0.8 || p.cash < 15;
  const buildingSoon = p.hand.length > 0 && canLaunchMore(p) && discsFree(state, p) > 0
    && p.cash < Math.min(...p.hand.map((bp) => bp.setup));
  if ((tight || buildingSoon) && doLoan(state, p, log)) return;
  log(logMsg("{0} has enough cash and lets the quarter pass.", p.name), p.id);
}
function botResolveOneAction(state, p, track, rng, log) {
  if (isBeginner(state)) return botResolveBeginner(state, p, rng, log, track);
  if (track === "raise_capital") {
    const LOAN_CEILING = 60; // once cash comfortably covers most BPs, more loans are pure EP cost with no upside
    // Each disc is a guaranteed -5 EP unless bought back for $30-40, and bots rarely
    // end with that spare. Borrow late only when it converts straight into a company.
    const lateGame = state.quarter >= 9;
    const MAX_VOLUNTARY_DISCS = lateGame ? 1 : 3;
    const genuineNeed = committedOpex(p, state) > p.cash * 0.8 || p.cash < 15;
    // a company that cannot produce is pure OPEX drain - sell it before anything else
    // late game with money doing nothing: land is 10 EP for the most plots and 10 more
    // for the most districts, so buying beats holding
    if (endgameSpendMode(state, p) && discsFree(state, p) > 0) {
      const unowned = Object.keys(state.board.graph).filter((k) => plotBuyable(state.board, k));
      if (unowned.length) {
        const districtsMine = new Set(Object.entries(state.board.owner)
          .filter(([, v]) => v === p.id)
          .map(([k]) => `${state.board.cellOf[k].r},${state.board.cellOf[k].c}`));
        const ranked = unowned.map((k) => {
          const c = state.board.cellOf[k];
          const fresh = districtsMine.has(`${c.r},${c.c}`) ? 0 : 1;   // new district = extra award progress
          return { k, cost: plotValue(state, k), score: fresh * 4 - plotValue(state, k) * 0.5 };
        }).sort((a, b) => b.score - a.score);
        const pick = ranked.find((r) => p.cash - r.cost > committedOpex(p, state) * 0.6);
        if (pick && doBuyPlot(state, p, pick.k, log)) return;
      }
    }
    // A company whose price has fallen to the floor of the track earns the least
    // the market will ever pay it, while still costing full OPEX every quarter.
    // Holding it is worse than selling it and freeing the slot, the disc and the
    // cash for something the table is short of. Both figures read the floor from
    // PRICE_MIN rather than assuming it: hardcoding $1 made this branch dead code
    // the moment the track stopped going that low.
    const collapsed = activeBiz(p).find((b) => {
      if (price(state.pm, bizInd(b)) > PRICE_MIN) return false;
      const net = (unitRevenueOn(state) ? bizProd(b) * PRICE_MIN : bandRevenue(state, p, b).revenue) - bizRunningCost(state, p, b);
      return net < 0;
    });
    // ...but only when there is something better to put in its place: the company still
    // holds the EP on its card and can still be upgraded, so dumping it for nothing is a loss.
    const replacement = collapsed && p.hand.find((bp) =>
      bp.ind !== bizInd(collapsed)
      && price(state.pm, bp.ind) >= BASE_PRICE[bp.ind]
      && p.cash + bizSetup(collapsed) / 2 >= bp.setup);
    if (collapsed && replacement && state.quarter <= 9) {
      const got = sellCompany(state, p, collapsed, false);
      log(logMsg("{0} sells {1}: {2} has collapsed to ${3} and it was losing money (+${4}).", p.name, collapsed.bp.name, bizInd(collapsed), PRICE_MIN, got), p.id);
      return;
    }
    // closed companies are worth opening while there is a quarter left to trade in
    const dead = state.quarter >= 3 && p.cash < 10 ? activeBiz(p).find((b) => !businessCanProduce(state, b)) : null;
    if (dead) { sellCompany(state, p, dead, false); log(logMsg("{0} sells {1} \u2014 it sits on land nobody owns and cannot produce.", p.name, dead.bp.name), p.id); return; }
    if (genuineNeed && p.discsInBank >= 3 && activeBiz(p).length) {
      // already carrying real debt just to keep the lights on - cut the worst offender loose
      // instead of financing it forever with more loans
      const worst = worstRoiBusiness(p, state.pm, state.quarter, 0, state);
      if (worst) { sellCompany(state, p, worst, false); log(logMsg("{0} cuts loose {1} rather than take another loan to cover it (cash: ${2}).", p.name, worst.bp.name, Math.round(p.cash)), p.id); }
      else doLoan(state, p, log);
    } else if (genuineNeed) doLoan(state, p, log);
    else if (p.hand.length > 3) { sellBpFromHand(state, p, p.hand.reduce((a, b) => (BP_SELL_PRICE[a.lvl] || 4) > (BP_SELL_PRICE[b.lvl] || 4) ? a : b), false); log(logMsg("{0} sells a BP from hand.", p.name), p.id); }
    else if (p.cash < LOAN_CEILING && p.discsInBank < MAX_VOLUNTARY_DISCS
             && p.hand.length > 0 && canLaunchMore(p) && discsFree(state, p) > 0) doLoan(state, p, log);
    else log(logMsg("{0} has plenty of cash and nothing to sell \u2014 sits this one out.", p.name), p.id);
  } else if (track === "ma") {
    // A company standing on land nobody owns cannot produce. Buy the ground back if it is
    // affordable and worth it; otherwise cut the dead weight loose rather than sit on it.
    const stuck = activeBiz(p).filter((b) => !businessCanProduce(state, b));
    if (stuck.length) {
      const b = stuck[0];
      const missing = b.footprint.filter((pk) => !(pk in state.board.owner));
      const cost = missing.reduce((s2, pk) => s2 + plotValue(state, pk), 0);
      const worthIt = cost <= bizSetup(b) && p.cash >= cost && discsFree(state, p) >= missing.length;
      if (worthIt) {
        let bought = 0;
        for (const pk of missing) if (doBuyPlot(state, p, pk, log)) bought++;
        if (bought) { log(logMsg("{0} buys back land under {1} so it can produce again.", p.name, b.bp.name), p.id); return; }
      }
    }
    const distressed = findDistressedTargets(state);
    const renoOpt = distressed.map((db) => ({ db, bp: p.hand.find((bp) => renovationEligible(db, bp)) })).find((o) => o.bp);
    if (renoOpt && p.cash >= Math.floor(renoOpt.bp.setup / 2) && doRenovate(state, p, renoOpt.db, renoOpt.bp, log)) return;
    // buying a distressed company as it stands is often the cheapest company on the
    // board: half setup, already built, and it may open an industry never entered
    const reclaimOpt = distressed
      .filter((db) => canReclaim(state, p, db))
      .map((db) => {
        const px = price(state.pm, bizInd(db));
        const value = (unitRevenueOn(state) ? bizProd(db) * px : bandRevenue(state, p, db).revenue) - bizRunningCost(state, p, db);
        const fresh = missingIndustries(p).has(bizInd(db)) ? INDUSTRY_DEBUT_EP : 0;
        return { db, score: value + fresh - reclaimCost(db) * 0.25 };
      })
      .sort((a, b) => b.score - a.score)[0];
    if (reclaimOpt && reclaimOpt.score > 0 && doReclaim(state, p, reclaimOpt.db, log)) return;
    const maxNeeded = p.hand.length ? Math.max(...p.hand.map((bp) => (SCALING[bp.ind] === "H" ? bp.lvl : 1))) : 0;
    const freeOwnedByMe = Object.entries(state.board.owner)
      .filter(([k, v]) => v === p.id && !(k in state.board.occupiedBy)).length;
    const unowned = Object.keys(state.board.graph).filter((k) => plotBuyable(state.board, k));
    // Always keep discs in hand for future companies: each active company is worth
    // its level in EP plus the entry bonus for a new industry, usually more than a spare plot.
    /* Only hold discs back for a company that could actually be built. Reserving two
       against an empty hand, or against cards there is no money for, is how bots ended
       games sitting on both spare discs and spare cash - the one combination that
       converts to nothing at all. */
    const companySlotsLeft = Math.max(0, 5 - activeBiz(p).length);
    const buildableNow = p.hand.filter((bp) => p.cash >= bp.setup).length;
    const reserveForCompanies = Math.min(companySlotsLeft, buildableNow, 2);
    const mayBuyLand = discsFree(state, p) > reserveForCompanies;

    /* Land that unblocks an upgrade is a category of its own. A horizontal company grows
       only onto an empty plot somebody already owns, and 95% of every Utilities and
       Manufacturing upgrade the bots ever weighed was refused for exactly that reason -
       which is why those industries spent whole games at level 1 with their level 2 and
       3 cards unplayed. Price the plot at what the upgrade it unlocks is worth, and it
       stops being luck whether the company can ever grow. */
    const growthValue = new Map();
    for (const b of activeBiz(p)) {
      if (b.upgraded || b.isHQ) continue;
      if (branchesToUpgrade(state, b)) {
        /* A chain grows onto ground in the district next door, so that is the plot to buy. */
        if (branchOptions(state.board, b.footprint, branchPlotsOf(state.board, b)).length) continue;
        for (const pk of unowned) {
          if (!plotFree(state.board, pk) || !wouldCarryBranches(state, b.footprint, branchPlotsOf(state.board, b), 1, pk)) continue;
          const worth = upgradeScore(state, p, b, pk);
          if (worth > 0 && worth > (growthValue.get(pk) || 0)) growthValue.set(pk, worth);
        }
        continue;
      }
      if (upgradeScaling(p, b) !== "H") continue;
      if (wingPlots(state, p, b).some((k) => wingOpens(state.board, k))) continue;   // already able to grow
      for (const pk of unowned) {
        if (!orthOf(state.board, pk).some((n) => b.footprint.includes(n))) continue;
        const worth = upgradeScore(state, p, b, pk);
        if (worth > 0 && worth > (growthValue.get(pk) || 0)) growthValue.set(pk, worth);
      }
    }
    /* A Retail card in hand with nowhere to put its branches: the plot that gives it
       somewhere is worth what the chain is worth. */
    if (canLaunchMore(p)) for (const bp of p.hand) {
      const n = branchesToLaunch(state, bp);
      if (!n || p.cash < bp.setup || discsFree(state, p) < n + 2 || retailHome(state, p, bp)) continue;
      const worth = launchScore(state, p, bp, p.archetype);
      if (worth <= 0) continue;
      const homes = Object.keys(state.board.graph).filter((k) => state.board.owner[k] === p.id && plotFree(state.board, k));
      for (const pk of unowned) {
        if (!plotFree(state.board, pk)) continue;
        if (homes.some((h) => wouldCarryBranches(state, [h], [], n, pk)) && worth > (growthValue.get(pk) || 0)) growthValue.set(pk, worth);
      }
    }
    // a plot bought to grow a company is not a spare disc for long, so it may dip into
    // the reserve the bot otherwise keeps for future companies
    const mayBuyGrowth = growthValue.size > 0 && discsFree(state, p) > 0;
    const growable = activeBiz(p).filter((b) => !b.upgraded && !b.isHQ && upgradeScaling(p, b) === "H");
    const minUpgradeCost = growable.length ? Math.min(...growable.map((b) => bizSetup(b))) : 0;

    /* Build, or buy the plot that lets a company already standing grow? Both are
       measured in endgame points, so ask rather than always building. The launch branch
       used to return unconditionally whenever anything at all was buildable, which meant
       the land branch below was only ever reached by a bot with nothing to build - and a
       Manufacturing company boxed in on all four sides never got its second plot. */
    const bestGrowth = growthValue.size ? Math.max(...growthValue.values()) : -Infinity;
    const launchNow = canLaunchMore(p) && discsFree(state, p) > 0
      ? bestLaunch(state, p, p.archetype) : null;
    if (launchNow && launchNow.score >= bestGrowth) {
      // 5 EP per distinct industry makes breadth worth far more than a marginally
      // better card in an industry already covered
      if (doLaunch(state, p, launchNow.bp, rng, log)) return;
    }
    /* Nothing was worth building. Buy land instead - for two different reasons, and the
       bot has to tell them apart.

       The first is to unblock a build, and that depends on plots THIS PLAYER can build
       on. It used to count every free plot on the board whoever owned it, so a rival
       sitting on empty land convinced the bot its own land was fine and it bought
       nothing. (Building on a rival's plot is legal, but it pays them the rent every
       quarter, so it is a fallback rather than a plan.)

       The second is that land is points. The two awards are 10 EP and 5 EP each, and
       under the yearly variant they are paid three times - up to 90 EP across a game,
       which no amount of company income matches. That is worth buying for its own sake
       once the discs are not needed for companies. */

    /* Is land worth chasing for the awards? Only once there is spare capacity and the
       payout is close enough to be worth the disc. Weighted by how many times the
       awards will still be paid, so the yearly variant makes this urgent from Q1 and
       the standard game keeps it a late-game move. */
    const landIsPoints = discsFree(state, p) > reserveForCompanies
      && p.cash > committedOpex(p, state) * 1.5 + 10
      // either the awards pay often enough to chase all game, or it is late and the
      // money is otherwise going to convert at whatever the next year end charges
      && (landEPWeight(state, p) >= 3 || endgameSpendMode(state, p));
    if (unowned.length && ((mayBuyLand && (freeOwnedByMe < maxNeeded || landIsPoints)) || mayBuyGrowth)) {
      const ownedByMe = Object.entries(state.board.owner).filter(([k, v]) => v === p.id).map(([k]) => k);
      const adjacentCandidates = new Set();
      ownedByMe.forEach((owned) => { [...state.board.graph[owned]].forEach((n) => { if (unowned.includes(n)) adjacentCandidates.add(n); }); });
      // Buying the cheapest plot always meant the board edge, where demand is thinnest -
      // bots ended up unable to sell ~80% of what they produced. Weigh reachable demand
      // for the industries actually in hand against the price instead.
      const wantInds = p.hand.length ? [...new Set(p.hand.map((bp) => bp.ind))] : INDUSTRIES;
      // when land is being bought for points rather than for a build, look at the whole
      // board: a plot in a district we are not in yet also feeds The Omnipresent
      const pool = adjacentCandidates.size && !landIsPoints ? [...new Set([...adjacentCandidates, ...growthValue.keys()])]
        : [...new Set([...adjacentCandidates, ...growthValue.keys(), ...unowned])];
      const myDistricts = new Set(ownedByMe.map((k) => {
        const c = state.board.cellOf[k];
        return `${c.r},${c.c}`;
      }));
      const ranked = pool.map((k) => {
        const cost = plotValue(state, k);
        const demand = Math.max(...wantInds.map((ind) => plotDemandScore(state, ind, k)));
        const c = state.board.cellOf[k];
        const newDistrict = myDistricts.has(`${c.r},${c.c}`) ? 0 : 1;
        // the upgrade this plot unlocks is worth points; points are worth $10 each, so
        // that is the number that belongs beside a plot price in dollars
        const growth = (growthValue.get(k) || 0) * cashToEpRate(state);
        return { k, cost, growth, score: demand * 3 + growth + (landIsPoints ? landEPWeight(state, p) * (1 + newDistrict) : 0) - cost };
      }).sort((a, b) => b.score - a.score);
      /* Buying to unblock a build takes the best affordable plot even if the score is
         negative - a plot that lets a company exist beats no company. Buying for points
         is optional, so it has to actually be worth the disc. */
      /* Buying to unblock a build takes the best affordable plot even if the score is
         negative - a plot that lets a company exist beats no company. Buying for points,
         or to grow a company, is optional, so it has to actually be worth the disc. But
         a growth plot must also leave enough cash to pay for the upgrade it unlocks,
         otherwise the bot buys the land and then cannot build on it. */
      const pick = ranked.find((r) => p.cash >= r.cost
        && (freeOwnedByMe < maxNeeded || r.score > 0)
        && (!r.growth || p.cash - r.cost >= minUpgradeCost));
      if (pick && doBuyPlot(state, p, pick.k, log)) return;
    }
    log(logMsg("{0} finds nothing worth building right now.", p.name), p.id);
  } else if (track === "rd") {
    // A bot with no Blueprints cannot expand at all, so restocking beats upgrading
    // whenever the hand is thin and there is still room to build.
    const starved = p.hand.length === 0 || (p.hand.length < 2 && canLaunchMore(p) && discsFree(state, p) > 0);
    /* Upgrade the company where the extra level actually pays, not simply the first
       one in the list. A level buys EP either way, but it also buys production - and
       production the demand board cannot absorb is recycled at $1, so a company that
       already outruns its reach is the worst one on the list to grow. */
    const candidates = starved ? [] : activeBiz(p).filter((b) => !b.upgraded
      && safeToSpend(p, bizSetup(b), upgradeAddedBill(state, b), 0.4, state) && !upgradeBlockedReason(state, p, b));
    let upgradable = null, bestGain = -Infinity;
    for (const b of candidates) {
      const gain = upgradeScore(state, p, b);   // endgame points, same scale as a build
      if (gain > bestGain) { bestGain = gain; upgradable = b; }
    }
    if (upgradable && bestGain > 0) doUpgrade(state, p, upgradable, rng, log);
    else {
      const openDecks = INDUSTRIES.filter((ind) => state.decks[ind] && state.decks[ind].length);
      if (openDecks.length) {
        let best = openDecks[0], bestScore = -Infinity;
        for (const ind of openDecks) {
          const top = state.decks[ind][0];
          // Research is a bet on where the market will be, so weigh the same crowding
          // and price signals as launching. Drawing into a flooded $1 industry wastes
          // the action even when the card itself looks cheap.
          const s = launchScore(state, p, top, p.archetype);
          if (s > bestScore) { bestScore = s; best = ind; }
        }
        doDraw(state, p, best, log);
      }
    }
  } else if (track === "board_meeting") {
    const match = bestMegacorpMatch(activeBiz(p), state.megacorpPool);
    // merging first also wins the IPO tile - a sixth company bay - which is worth reaching for
    const worth = match && (megacorpWorthIt(state, p, match) || !state.ipoTileClaimed);
    if (worth) claimMegacorp(state, p, log);
    else doReposition(state, p, log);
  }
}

/* ---------------- Planning / resolution phase drivers ---------------- */
function workersPerPlayer(state) {
  // Two-player games would leave the tracks half empty with two workers each, so the
  // duel is played with three apiece to keep the placement contest meaningful.
  return state.players.length === 2 ? 3 : 2;
}
function startPlanning(state) {
  state.tracks = makeTracks(state.players.length);
  const W = workersPerPlayer(state);
  const rep = (ids, k) => { const out = []; for (let i = 0; i < k; i++) out.push(...ids); return out; };
  if (state.doubleFirstPlayer !== null && state.doubleFirstPlayer !== undefined) {
    const dp = state.doubleFirstPlayer;
    const rest = state.turnOrder.filter((id) => id !== dp);
    state.planningQueue = [dp, dp, ...rep(rest, W), ...(W > 2 ? [dp] : [])];
    state.doubleFirstPlayer = null; // one-time bonus, consumed
  } else {
    state.planningQueue = rep(state.turnOrder, W);
  }
  state.phase = "planning";
  state.resolutionQueue = [];
  state.pendingHumanAction = null;
}
function consumePlanningTurn(state, playerId, track) {
  if (track === "board_meeting") {
    state.planningQueue = state.planningQueue.filter((id) => id !== playerId);
  } else {
    const idx = state.planningQueue.indexOf(playerId);
    if (idx !== -1) state.planningQueue.splice(idx, 1);
  }
}
function advancePlanning(state, rng, log) {
  while (state.planningQueue.length) {
    const pid = state.planningQueue[0];
    const p = state.players.find((pl) => pl.id === pid);
    if (p.isHuman) return; // wait for UI
    const track = botChoosePlanningTrack(state, p);
    const ok = placeMeeple(state, pid, track);
    if (!ok) { state.planningQueue.shift(); continue; }
    log(logMsg("{0} places on {1}.", p.name, TRACK_LABEL[track]), p.id);
    consumePlanningTurn(state, pid, track);
  }
  state.resolutionQueue = buildResolutionQueue(state);
  state.phase = "resolving";
  advanceResolution(state, rng, log);
}
function advanceResolution(state, rng, log) {
  while (state.resolutionQueue.length) {
    const entry = state.resolutionQueue[0];
    const p = state.players.find((pl) => pl.id === entry.playerId);
    if (p.isHuman) { state.pendingHumanAction = entry; return; }
    for (let i = 0; i < entry.actionsRemaining; i++) botResolveOneAction(state, p, entry.track, rng, log);
    state.resolutionQueue.shift();
  }
  state.pendingHumanAction = null;
  state.liqQueue = humansNeedingLiquidation(state);
  if (state.liqQueue.length) {
    state.phase = "liquidating";
    state.awaitingPlayerId = state.liqQueue[0];
    return;
  }
  proceedToProduction(state, log, rng);
}
function proceedToProduction(state, log, rng) {
  state.phase = "production";
  state.reExtraDistrict = {};              // the Retail bonus lasts one quarter only
  state.concessionOn = {};                 // ...and so does the Concession
  state.concessionUsed = {};
  applySupplyChainBump(state, log);        // bots resolve inline
  /* Humans are asked which industry to lift, one at a time, before anything produces -
     the bump has to land before production reads the prices. */
  state.scQueue = humansNeedingSupplyChain(state);
  if (state.scQueue.length) {
    state.phase = "supplyChain";
    state.awaitingPlayerId = state.scQueue[0];
    return;   // resumes via chooseSupplyChain -> continueProduction
  }
  continueProduction(state, log, rng);
}
function continueProduction(state, log, rng) {
  state.phase = "production";
  runProduction(state, log);
  state.deliveryRemaining = {};
  state.crossSellRemaining = {};
  state.reBonusPick = {};  // the Supply Chain Expert's one extra district, re-picked each delivery
  state.hoBonusPaid = {};
  resetDeliveries(state.demand);   // every icon is open to everyone again
  state.demand.lateRows = hasVariant(state, "lateRows");
  /* Delivery still walks the turn order, one player at a time, because a human has to
     be handed the board somewhere in the sequence. Nothing hangs on the order any
     more: an icon is not used up, so nobody arrives to a picked-over board. */
  state.deliveryOrder = [...state.turnOrder];
  state.deliveryCursor = 0;
  /* Revenue by band needs nobody's hand: every company is paid for the icons it reaches and
     the quarter closes. The unit-by-unit delivery below is the "Revenue by the unit"
     variant, the way the game sold up to v22. */
  if (!unitRevenueOn(state)) {
    /* The bills are paid and nobody has been paid yet: this is when a factory's owner
       names the market it sells into, one player at a time in turn order. */
    state.ftQueue = state.turnOrder.filter((id) => { const p = byId(state, id); return p && p.isHuman && factoriesToAim(state, p).length > 0; });
    if (state.ftQueue.length) { state.phase = "factoryTarget"; state.awaitingPlayerId = state.ftQueue[0]; return; }
    runBandRevenue(state, log); finishQuarter(state, log, rng); return;
  }
  if (!advanceDelivery(state, log)) finishQuarter(state, log, rng);
}
/* Walk the delivery order: a bot sells where it stands, a human is handed the board.
   Returns true while somebody still has to be waited for. */
function advanceDelivery(state, log) {
  const order = state.deliveryOrder || [];
  while (state.deliveryCursor < order.length) {
    const pid = order[state.deliveryCursor];
    const p = byId(state, pid);
    if (!p) { state.deliveryCursor++; continue; }
    if (p.isHuman) {
      if (humanDeliveryQueue(state, p).length) {
        // who is still to come, for the waiting screen
        state.delQueue = order.slice(state.deliveryCursor).filter((id) => {
          const q = byId(state, id);
          return q && q.isHuman && humanDeliveryQueue(state, q).length > 0;
        });
        startDeliveryFor(state, pid, log);
        return true;
      }
      state.deliveryCursor++;
      continue;
    }
    for (const b of activeBiz(p)) if (businessCanProduce(state, b)) autoDeliver(state, p, b);
    state.deliveryCursor++;
  }
  state.delQueue = [];
  state.awaitingPlayerId = null;
  state.deliveringBizId = null;
  return false;
}
function startDeliveryFor(state, playerId, log) {
  const human = byId(state, playerId);
  const pending = humanDeliveryQueue(state, human);
  {
    state.phase = "delivering";
    state.awaitingPlayerId = playerId;
    /* The Hospitality neighbour trade is not taken off the top: it is applied to
       whatever is left when the player is done delivering, which is their choice. */
    pending.forEach((b) => {
      state.deliveryRemaining[b.id] = bizProd(b);
      state.crossSellRemaining[b.id] = bizInd(b) === "MA" ? b.level : 0;
      state.hoBonusPaid[b.id] = 0;
    });
    state.deliveringBizId = pending[0].id;
  }
}
/* The player finished liquidating: move to the next one who needs it, then carry on. */
function humanLiquidationDone(state, rng, log) {
  state.liqQueue = (state.liqQueue || []).filter((id) => id !== state.awaitingPlayerId);
  const still = humansNeedingLiquidation(state).filter((id) => state.liqQueue.includes(id));
  if (still.length) { state.awaitingPlayerId = still[0]; state.phase = "liquidating"; return; }
  state.awaitingPlayerId = null;
  proceedToProduction(state, log, rng);
}
function nextDeliveryTarget(state) {
  const human = byId(state, state.awaitingPlayerId);
  if (!human) return null;
  return activeBiz(human).find((b) => (state.deliveryRemaining[b.id] || 0) > 0) || null;
}
function skipDelivery(state, human, bizId, log) {
  let remaining = state.deliveryRemaining[bizId] || 0;
  const biz = human.businesses.find((b) => b.id === bizId);
  /* Hospitality sends what the icons could not take to the businesses and hubs around
     it, at the full market price. Only what is left after THAT is recycled at $1. */
  if (biz && remaining > 0) {
    const bonus = Math.min(remaining, hoBonusUnits(state, biz, human));
    if (bonus > 0) {
      const paid = bonus * unitPrice(state, human, biz);
      human.cash += paid;
      remaining -= bonus;
      state.hoBonusPaid[bizId] = (state.hoBonusPaid[bizId] || 0) + bonus;
      log(logMsg("{0} moves {1} unit{2} to neighbouring businesses/hubs for ${3}.", biz.bp.name, bonus, bonus === 1 ? "" : "s", paid), human.id);
    }
  }
  if (remaining > 0) { human.cash += remaining; log(logMsg("Unsold production recycled for ${0}.", remaining), human.id); }
  state.deliveryRemaining[bizId] = 0;
  state.crossSellRemaining[bizId] = 0;
}
function finishDelivery(state, log, rng) {
  const next = nextDeliveryTarget(state);
  if (next) { state.deliveringBizId = next.id; return; }
  // this player is done - carry on down the turn order, bots included
  state.deliveryCursor = (state.deliveryCursor || 0) + 1;
  if (advanceDelivery(state, log)) return;
  finishQuarter(state, log, rng);
}
function finishQuarter(state, log, rng) {
  state.phase = "production";
  runMegacorpDividend(state, log);   // Revenue - B2B: headquarters bank their brand EP first
  runMegacorpTithe(state, log);      // ...and pay the companies crowding round them
  runB2B(state, log);            // Revenue - B2B: share out the industry pots
  runClosing(state, log, rng);
  if (state.phase === "placingLH") return; // paused for human's LH choice; UI resumes via finishQuarterAfterLH
  finishQuarterAfterLH(state, log, rng);
}
function finishQuarterAfterLH(state, log, rng) {
  runClosingRest(state, log);
  state.awaitingPlayerId = null;
  if (yearEndsOf(state).includes(state.quarter)) {
    state.repayQueue = humansNeedingRepay(state);
    if (state.repayQueue.length) {
      state.phase = "repayingLoans";
      state.awaitingPlayerId = state.repayQueue[0];
      return; // paused for each human's optional repayment
    }
  }
  finishQuarterAfterRepay(state, log, rng);
}
function finishQuarterAfterRepay(state, log, rng) {
  // more humans still owed a repayment window?
  if (state.phase === "repayingLoans") {
    state.repayQueue = (state.repayQueue || []).filter((id) => id !== state.awaitingPlayerId);
    if (state.repayQueue.length) { state.awaitingPlayerId = state.repayQueue[0]; return; }
    state.awaitingPlayerId = null;
  }
  const summary = state.players.map((p) => `${p.name} $${Math.round(p.cash)}/${p.epBank.toFixed(0)}EP/${activeBiz(p).length}biz`).join("  \u00b7  ");
  log(logMsg("\u2500 End of Q{0}: {1}", state.quarter, summary), null);
  /* The second Megacorp CALLS the final quarter rather than being it: the game ends
     at the close of the FOLLOWING quarter, capped at Q12. The table gets one full
     round to answer - cash out, merge, buy the ground - instead of finding out the
     game is over after it already is. Measured in audit_deadline_warning.js: it
     pulls the trigger's win rate down at every table size, though not by enough to
     clear the noise, and it costs about half the early endings. It is here as a
     playability choice - a deadline you can respond to - not as a balance fix. */
  const rushers = endgameRushers(state);
  if (rushers.length && !state.finalQuarter) {
    state.finalQuarter = Math.min(finalQuarterOf(state), state.quarter + 1);
    const who = rushers.map((p) => p.name).join(" and ");
    log(logMsg("\u23f9 {0} {1} launched {2} Megacorps \u2014 Q{3} is the FINAL QUARTER.", who, rushers.length === 1 ? "has" : "have", MEGACORPS_TO_END, state.finalQuarter), null);
  }
  if (state.quarter >= finalQuarterOf(state) || (state.finalQuarter && state.quarter >= state.finalQuarter)) {
    finalizeGame(state);
    state.phase = "gameover";
    log(logMsg("=== GAME OVER \u2014 final scoring complete ==="), null);
    return;
  }
  state.quarter += 1;
  log(logMsg("\u25b6 Year {0}, Quarter {1}", Math.ceil(state.quarter / 4), state.quarter), null);
  startPlanning(state);
  advancePlanning(state, rng, log);
}
function humanCompleteResolutionAction(state, rng, log) {
  const entry = state.resolutionQueue[0];
  entry.actionsRemaining -= 1;
  if (entry.actionsRemaining <= 0) state.resolutionQueue.shift();
  state.pendingHumanAction = null;
  advanceResolution(state, rng, log);
}

/* Later seats trade money for cards - reverse-order drafting is the only catch-up the
   game has, and it is deliberately small. Seats 5 and 6 continue the same slope.

   The trade has to be a TRADE. The old table paid $25/1, $25/2, $20/2, $20/3, which left
   the third seat holding the second seat's cards for $5 less AND the fourth seat's money
   for a card fewer - strictly worse than both neighbours, with nothing offered in return.
   Three seats did that at six players, and at three players the FIRST seat was the
   dominated one ($25 and one card against $25 and two).

   So the rule now is: one more card costs exactly $3, and seats holding the same number
   of cards hold the same money. A tie is fine - a player can see it is a tie. Being
   handed the strictly worse chair is not, whatever it does to the win rate.

   And it does very little: measured over 500 four-player games the seats ran 20.8 / 28.6
   / 23.8 / 26.8 per cent against a 25 per cent chance line, and swapping the second and
   third seats' capital - the exact test of whether money is what moves them - left the
   order unchanged. Whatever advantages the second seat, it is not the $5. This table is
   for the player reading it, not for the results. See audit_runaway.js for the seat that
   actually is a little light (the first). */
const STARTING = {
  6: [[25, 1], [22, 2], [22, 2], [19, 3], [19, 3], [16, 4]],
  5: [[25, 1], [22, 2], [22, 2], [19, 3], [16, 4]],
  4: [[25, 1], [22, 2], [22, 2], [19, 3]],
  3: [[25, 1], [22, 2], [19, 3]],
  2: [[20, 2], [20, 2]],
};

/* humanNames: optional array of display names for human seats. Single player passes
   nothing and gets one human ("You") plus bots; the online server passes one name per
   connected player. */
/* What a Blueprint will really be worth once the whole table has drafted.
   Every card drafted is a company that will probably get built, and building it pushes
   its own industry's price DOWN while pushing each of its suppliers' prices UP (two
   steps move the price by $1). So a deck everyone is raiding is worth less than its
   printed price suggests, and the industries that feed it are worth more. Because the
   supplier chain closes a loop, this ripples outwards on its own: if the table piles
   into Retail, Retail's suppliers gain, and their suppliers gain in turn. */
function draftedPressure(drafted) {
  const bumps = Object.fromEntries(INDUSTRIES.map((i) => [i, 0]));
  for (const bp of drafted) {
    bumps[bp.ind] += BUILT_CELLS;                          // more supply of its own good
    bp.deps.forEach((d) => { bumps[d.ind] += SUPPLIER_CELLS; });   // more demand for its suppliers
  }
  return bumps;
}
/* Cells on the price track, read the way price() reads them, so a bot drafting is
   pricing against the same board everyone else can see. */
function expectedDraftPrice(ind, bumps) {
  return PRICE_MIN + Math.ceil(clampCell(cellOfPrice(BASE_PRICE[ind]) + bumps[ind]) / 2);
}
/* What a card nets a quarter at a given price, before anything is known about where it
   will stand: the printed production less the printed OPEX, or under the trial rules the
   middle tier it would have to be built to reach (the Minimum if the price is too low
   for it) less its round supplier bill. */
function draftNet(bp, px, state) {
  if (!trialOn(state)) return bp.prod * px - bp.opex;
  const tiers = tierTable(bp.ind, bp.lvl);
  return tiers.pays[px >= tiers.price[1] ? 1 : 0] - cardPotBill(state, bp);
}
function draftScoreNaive(bp, state) {
  return draftNet(bp, BASE_PRICE[bp.ind], state) / Math.max(1, bp.setup);
}
function draftScore(bp, drafted, state) {
  const bumps = draftedPressure(drafted);
  const px = expectedDraftPrice(bp.ind, bumps);
  const rent = RENT_PER_LEVEL * bp.lvl;                                 // paid, then returned on own land
  let net = draftNet(bp, px, state);
  /* Drafted cards are face up. Under the trial rules a bot also reads who will be paying
     into this industry's pot: every drafted card that lists it as a supplier, shared with
     the cards of the same industry already taken. */
  if (state && trialOn(state)) {
    const feeding = drafted.reduce((t, d) => { const k = (d.deps || []).findIndex((x) => x.ind === bp.ind); return t + (k >= 0 ? supplierShares(d, d.lvl)[k] : 0); }, 0);
    net += 0.5 * feeding / (1 + drafted.filter((d) => d.ind === bp.ind).length);
  }
  let s = net / Math.max(1, bp.setup + (SCALING[bp.ind] === "H" ? (bp.lvl - 1) * 3 : 0));
  // a deck the table is already raiding will be crowded on the board too
  const sameInd = drafted.filter((d) => d.ind === bp.ind).length;
  s *= 1 / (1 + 0.5 * sameInd);
  return s;
}

/* ---- the draft, as one sequence ----
   Reverse seat order, last seat picking first, and everybody is in the same queue.
   A bot takes its cards when the order reaches it, not before.

   This used to run as two passes: every bot drafted during setup, then every human
   drafted on the draft screen. With one human that is invisible, but at a mixed table
   a bot seated 2nd took its Blueprints ahead of a human seated 3rd, who by the rule
   picks first. It also meant a bot could never see what a human had taken, because no
   human had taken anything yet. */
function botDraftPick(state, p) {
  const avail = INDUSTRIES.filter((ind) => state.decks[ind] && state.decks[ind].length > 0);
  if (!avail.length) return false;
  const aware = state.marketAwareSeats;
  let best = avail[0], bestScore = -Infinity;
  for (const ind of avail) {
    // read the draft so far and take the card that will still be worth something
    // once everyone has built what they are drafting
    const sc = (aware && !aware.includes(p.id))
      ? draftScoreNaive(state.decks[ind][0], state)
      : draftScore(state.decks[ind][0], state.draftedCards || [], state);
    if (sc > bestScore) { bestScore = sc; best = ind; }
  }
  const card = state.decks[best].shift();
  p.hand.push(card);
  (state.draftedCards = state.draftedCards || []).push(card);
  (state.draftTaken = state.draftTaken || []).push(card.ind);
  return true;
}
/* Walk the draft order until it reaches a human who still owes picks. Returns true if
   the game is still drafting (and awaitingPlayerId names who it is waiting on), false
   when the draft is finished and planning should begin. */
function advanceDraft(state, log) {
  const order = state.draftOrder || [];
  while (state.draftCursor < order.length) {
    const pid = order[state.draftCursor];
    const p = byId(state, pid);
    const need = (state.draftCounts || {})[pid] || 0;
    if (!p) { state.draftCursor++; continue; }
    if (p.isHuman && p.hand.length < need) {
      state.phase = "drafting";
      state.awaitingPlayerId = pid;
      // who is still to come, for the waiting screen
      state.draftQueue = order.slice(state.draftCursor).filter((id) => {
        const q = byId(state, id);
        return q && q.isHuman && q.hand.length < ((state.draftCounts || {})[id] || 0);
      });
      return true;
    }
    if (!p.isHuman) {
      while (p.hand.length < need && botDraftPick(state, p)) { /* takes its whole hand */ }
      if (log) log(logMsg("{0} drafts {1} Blueprint{2}.", p.name, p.hand.length, p.hand.length === 1 ? "" : "s"), p.id);
    }
    state.draftCursor++;
  }
  state.draftQueue = [];
  state.awaitingPlayerId = null;
  state.phase = "planning";
  return false;
}

function initGame(numBots, seedNum, humanNames, marketAwareSeats, usePersonas, variants) {
  const rng = mulberry32(seedNum);
  const V = normaliseVariants(variants);
  const nHumans = humanNames && humanNames.length ? humanNames.length : 1;
  /* The beginner game seats four. Four personas are dealt from a pool of four,
     so a fifth seat would mean somebody playing against a power that is not on
     the table - and the mode exists to have less to explain, not more. The
     lobby stops a fifth player from joining; this clamps the bots so a state
     built any other way is still a legal one rather than a broken table. */
  const seatCap = V.beginner ? BEGINNER_MAX_SEATS : 6;
  const nPlayers = Math.min(nHumans + numBots, seatCap);
  numBots = Math.max(0, nPlayers - nHumans);
  const board = buildBoard(rng);
  const demand = makeDemandPool(board, rng);
  demand.lateRows = !!V.lateRows;   // rows 3-4 wait for Year 2 only under the variant; since v23 they are open from Q1
  const pm = makePriceMatrix();

  const bpByInd = {};
  INDUSTRIES.forEach((i) => (bpByInd[i] = []));
  BP_DATA.forEach((bp) => bpByInd[bp.ind].push(bp));
  const decks = {};
  INDUSTRIES.forEach((ind) => {
    if (!V.orderedDecks) {
      // one shuffle over the whole deck: a level 3 can be the public card from Q1
      decks[ind] = shuffle(bpByInd[ind], rng);
      return;
    }
    const byLevel = { 1: [], 2: [], 3: [] };
    bpByInd[ind].forEach((bp) => byLevel[bp.lvl].push(bp));
    decks[ind] = [...shuffle(byLevel[1], rng), ...shuffle(byLevel[2], rng), ...shuffle(byLevel[3], rng)];
  });

  const starting = STARTING[nPlayers];
  // Seating is randomised: the human is not automatically the first player.
  const seats = shuffle(Array.from({ length: nPlayers }, (_, i) => i), rng);   // seats[k] = player id sitting kth
  const seatOf = {};
  seats.forEach((pid, k) => { seatOf[pid] = k; });

  const players = [];
  for (let i = 0; i < nPlayers; i++) {
    const [cash] = starting[seatOf[i]];        // capital follows the seat, not the player id
    if (i < nHumans) {
      const nm = humanNames && humanNames[i] ? humanNames[i] : "You";
      players.push(newPlayer(i, nm, true, cash, [], null));
    } else {
      const arch = ARCHETYPES[(i - nHumans) % ARCHETYPES.length];
      players.push(newPlayer(i, `${ARCHETYPE_LABEL[arch]} Bot`, false, cash, [], arch));
    }
  }
  // Starting BPs are drafted in REVERSE seat order, so the last player picks first.
  // Everyone is in one sequence: a bot picks when the order reaches it, not before.
  const draftOrder = [...seats].reverse();
  const draftCounts = {};
  players.forEach((p) => { draftCounts[p.id] = starting[seatOf[p.id]][1]; });
  const humanDraftCount = draftCounts[0] || 0;   // kept for the single-player UI
  /* Personas are optional. In the full game six exist and only nPlayers are
     dealt, so at a small table two or more sit out. The beginner game deals
     from four - see BEGINNER_PERSONA_KEYS - and seats four, so there everybody
     gets one and none is left over. */
  if (usePersonas) {
    const pool = V.beginner ? BEGINNER_PERSONA_KEYS : PERSONA_KEYS;
    const deal = shuffle(pool, rng);
    players.forEach((pl, i) => { pl.persona = deal[i % deal.length]; });
  }
  /* Two tiles from each tier that is in play - which still comes to twice the number
     of players, so the count is what it was; it is the MIX that is now deliberate.
     See MEGACORP_TIER above for why the hard tiers wait for a bigger table. */
  const megacorpPool = drawMegacorpPool(nPlayers, rng);
  const state = {
    board, demand, pm, players, decks, variants: V, quarter: 1, solvencyEvents: 0, rngSeed: seedNum, rngCalls: 0,
    turnOrder: seats,                      // randomised seating
    seats, humanDraftCount, draftCounts,
    draftOrder, draftCursor: 0, draftQueue: [], draftedCards: [], draftTaken: [],
    marketAwareSeats: marketAwareSeats || null,
    awaitingPlayerId: null,
    phase: "drafting",
    tracks: makeTracks(nPlayers),
    megacorpPool, ipoTileClaimed: false,
    planningQueue: [],
    resolutionQueue: [],
    pendingHumanAction: null,
    deliveryRemaining: {},
    reChoices: {},
    pots: Object.fromEntries(INDUSTRIES.map((i) => [i, 0])),
    doubleFirstPlayer: null,
    crossSellRemaining: {},
    deliveringBizId: null,
  };
  // let the bots ahead of the first human take their picks, in order
  advanceDraft(state);
  return state;
}

/* ============================== REACT UI ============================== */

/* Online play: the client sets NET, and every action handler dispatches to the server
   instead of mutating locally. In single-player NET stays null and nothing changes. */
let NET = null;
export function setNet(n) { NET = n; }
export function getEngineVersion() { return ENGINE_VERSION; }
/* Mirrors the server's own check so the UI only offers controls to the player who can
   actually act, and so the host can tell who the table is stuck on. */
function whoAwaited(st) {
  if (!st) return null;
  if (st.phase === "drafting") return st.awaitingPlayerId;
  if (st.phase === "planning") return st.planningQueue[0];
  if (st.phase === "resolving") return st.pendingHumanAction ? st.pendingHumanAction.playerId : null;
  if (["delivering", "liquidating", "repayingLoans", "supplyChain", "factoryTarget"].includes(st.phase)) return st.awaitingPlayerId;
  if (st.phase === "placingLH") return st.turnOrder[0];
  return null;
}

function Chip({ children, color, style }) {
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold"
      style={{ backgroundColor: tintOf(color, 0.78), color: inkOf(color, 0.55), border: `1px solid ${mix(color, "#1d1f20", 0.15)}`, ...style }}
    >
      {children}
    </span>
  );
}

function PriceTicker({ pm }) {
  return (
    <div data-tut="prices" className="flex flex-wrap gap-1">
      {INDUSTRIES.map((ind) => (
        <div key={ind} className="flex items-center gap-1.5" title={t(IND_NAME[ind])}
          style={{ padding: "2px 7px 2px 3px", backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>
          <IndLogo ind={ind} size={20} />
          <span style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 16, lineHeight: 1 }}>${price(pm, ind)}</span>
        </div>
      ))}
    </div>
  );
}

const DIST_TYPE_COLOR = { R: "#2E7D4F", C: "#B9702E", A: "#2E6FA8", I: "#5B5F6B", CTR: "#7A3F6E" };
const DIST_TYPE_LABEL = { R: "Residential", C: "Commercial", A: "Academic", I: "Industrial", CTR: "City Center" };
function distTypeOf(tname) { return ["FC", "IA", "CC", "LM"].includes(tname) ? "CTR" : tname[0]; }


function DemandCenter({ tname, demand, quarter, tileKey, deliverInfo, onDeliver }) {
  /* The printed tile: its code, a column for each level a company must have reached, and
     a row for each industry it wants - the industry's logo, then four cells in a pale wash
     of its colour carrying one to four marks. The marks ARE the level, so the grid can be
     read without the header. */
  const tile = demand.tiles[tileKey];
  const rows = tile.rows;
  const y2Open = quarter > 4 || !demand.lateRows;   // rows 3-4 wait for Year 2 only under the lateRows variant
  return (
    <div className="pu-demand">
      <div className="pu-demand-h"><b>{tname}</b>{[1, 2, 3, 4].map((l) => <span key={l}>L{l}</span>)}</div>
      {rows.map((ind, rowIdx) => {
        const locked = rowIdx >= 2 && !y2Open;
        const wash = tintOf(IND_COLOR[ind], 0.68), mark = mix(IND_COLOR[ind], "#1d1f20", 0.32);
        return (
          <div key={rowIdx} className={"pu-drow" + (locked ? " locked" : "")}
            title={locked ? t("Locked until Year 2 (opens at the end of Q4)") : t(IND_NAME[ind])}>
            <IndLogo ind={ind} size={14} />
            {[0, 1, 2, 3].map((levelIdx) => {
              /* A cell is marked sold only for the company that is delivering, and only
                 under "Revenue by the unit": demand is a rate, not a stock. */
              const filled = !!(deliverInfo && deliverInfo.used && deliverInfo.used[`${tileKey}|${rowIdx}|${levelIdx}`]);
              const isNormalEligible = !locked && !filled && deliverInfo && deliverInfo.ind === ind && levelIdx < deliverInfo.cap && deliverInfo.reach.has(tileKey);
              const isCrossEligible = !locked && !filled && deliverInfo && deliverInfo.crossActive && ind !== deliverInfo.ind && levelIdx < deliverInfo.level && deliverInfo.crossHome.has(tileKey);
              const isEligible = isNormalEligible || isCrossEligible;
              const discounted = isNormalEligible && deliverInfo.discountFrom != null && levelIdx >= deliverInfo.discountFrom;
              return (
                <div key={levelIdx}
                  onClick={() => { if (isEligible) onDeliver(tileKey, rowIdx, levelIdx, isCrossEligible); }}
                  title={`${ind} \u00b7 Lvl ${levelIdx + 1}${filled ? " (sold to this quarter)" : ""}${isCrossEligible ? " (cross-sell)" : ""}${discounted ? " (above your level: pays $1 less)" : ""}`}
                  className={"pu-dcell" + (isEligible ? " pick" : "")}
                  data-pick={isNormalEligible ? "own" : isCrossEligible ? "cross" : undefined}
                  style={{ backgroundColor: filled ? "#d4d4d7" : wash,
                    border: isCrossEligible ? "2px solid #e8930c" : discounted ? "2px dashed #1d1f20" : isNormalEligible ? "2px solid #1d1f20" : undefined,
                    boxShadow: isEligible ? "0 0 4px rgba(29,31,32,0.35)" : "none" }}>
                  {Array.from({ length: levelIdx + 1 }, (_, k) => <i key={k} style={{ backgroundColor: filled ? "#98989b" : mark }} />)}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function computeEligiblePlots(board, selectMode, ctx) {
  if (!selectMode) return new Set();
  if (selectMode.kind === "buy") {
    if (selectMode.selected.length >= 1) return new Set();
    // only offer plots this player can actually afford right now; anything else
    // would just be refused (server-side, as a toast) when confirmed
    const canPay = (k) => !ctx || plotValue(ctx.state, k) <= ctx.player.cash;
    return new Set(Object.keys(board.graph).filter((k) => plotBuyable(board, k) && canPay(k)));
  }
  if (selectMode.kind === "hubmove") {
    // the hub that moves, then where it goes
    if (!selectMode.selected.length) return new Set(board.lhPlots);
    return selectMode.selected.length > 1 ? new Set() : new Set(Object.keys(board.graph).filter((k) => lhPlaceable(board, k)));
  }
  if (selectMode.kind === "lh") {
    // pick one empty plot and that is the whole placement
    if (selectMode.selected.length >= 1) return new Set();
    return new Set(Object.keys(board.graph).filter((k) => lhPlaceable(board, k)));
  }
  if (selectMode.kind === "branch") {
    // one branch at a time, each in a district next to what the chain covers by then
    if (selectMode.selected.length >= selectMode.need) return new Set();
    return new Set(branchOptions(board, selectMode.home, selectMode.standing, selectMode.selected).filter((k) => k !== selectMode.avoid));
  }
  if (selectMode.kind === "grow") {
    // the candidates were worked out when the picker opened; one pick and it is done
    return selectMode.selected.length ? new Set() : new Set(selectMode.options.map((o) => o.plot));
  }
  const { selected, nPlots } = selectMode, chain = selectMode.branches || 0;
  if (chain && selected.length) {
    return selected.length > chain ? new Set() : new Set(branchOptions(board, [selected[0]], [], selected.slice(1)));
  }
  if (selected.length >= nPlots) return new Set();
  // a Retail home has to leave its branches somewhere to go
  const ownedFree = (k) => plotBuildable(board, k) && (!chain || !ctx || wouldCarryBranches(ctx.state, [k], [], chain));
  if (!selected.length) return new Set(Object.keys(board.graph).filter(ownedFree));
  // a footprint grows orthogonally only - the same rule the engine enforces, so the
  // picker can never offer a plot the build would refuse
  const opts = new Set();
  selected.forEach((p) => orthOf(board, p).forEach((n) => { if (ownedFree(n) && !selected.includes(n)) opts.add(n); }));
  return opts;
}

/* How many clicks the picker is waiting for in all. */
const picksNeeded = (pm) => (pm.kind === "launch" ? pm.nPlots + (pm.branches || 0) : pm.kind === "branch" ? pm.need : pm.kind === "hubmove" ? 2 : 1);

/* ============================== BOARD GEOMETRY ==============================
   Absolute pixel layout. A "district tile" is the district body plus the road
   on its top/left; roads are shared with neighbours, and one trailing road
   closes the board. The district body carries the district's base colour and
   fully encompasses its 4 plots, leaving a WALL margin so the plots read as
   sitting inside the district's walls.

     PLOT  size of one plot
     IGAP  gap between slots inside a district
     WALL  district wall margin around the outermost plots
     ROAD  road width (= PLOT, so a road intersection is one plot square)
   ---------------------------------------------------------------------- */
const PLOT = 26, IGAP = 3, WALL = 6, ROAD = 26;
const SLOT = PLOT + IGAP;                       // pitch between ring slots
const BODY = 5 * PLOT + 4 * IGAP + 2 * WALL;    // district body edge length
const PITCH = BODY + ROAD;                      // district-to-district pitch
const BOARD_PX = 4 * PITCH + ROAD;              // whole board edge length

const ROAD_COLOR = "#e3ecf5";                   // the pale steel of the printed board's streets
const PLOT_EMPTY = "#ffffff";
/* A street's price tag, darker the dearer it is - the printed board's own scale. */
const ROAD_SHADE = ["#b5d9fd", "#b5d9fd", "#94bce3", "#749dc4", "#597ea3", "#416180", "#2c455d"];
const roadShade = (v) => ROAD_SHADE[Math.max(0, Math.min(ROAD_SHADE.length - 1, v))];
const roadInk = (v) => (v >= 3 ? "#ffffff" : "#1d2d3d");

function districtOrigin(i0) { return ROAD + i0 * PITCH; }
function roadOrigin(i) { return i * PITCH; }
function slotOffset(k) { return WALL + k * SLOT; }

/* rect of a plot, given 1-indexed district coords + ring position */
function plotRect(dr, dc, pos) {
  const [lr, lc] = LOCAL5[pos];
  return {
    x: districtOrigin(dc - 1) + slotOffset(lc),
    y: districtOrigin(dr - 1) + slotOffset(lr),
    w: PLOT, h: PLOT,
  };
}
function plotRectOf(board, plotKeyStr) {
  const c = board.cellOf[plotKeyStr];
  return c ? plotRect(c.r, c.c, c.pos) : null;
}
/* the demand block fills ring slots 1..3 in both directions */
function demandRect(dr, dc) {
  const x = districtOrigin(dc - 1) + slotOffset(1);
  const y = districtOrigin(dr - 1) + slotOffset(1);
  const size = 3 * PLOT + 2 * IGAP;
  return { x, y, w: size, h: size };
}

/* ---- price tag geometry ----
   Corner tags (4 districts meeting) are cross-shaped: they fill the road
   intersection and reach half a plot down each of the four road arms.
   Mid tags sit beside a district's middle plot and are twice a plot long,
   centred on that plot. */
function cornerTagRect(i, j) {
  const cx = roadOrigin(j) + ROAD / 2;
  const cy = roadOrigin(i) + ROAD / 2;
  const w = ROAD + PLOT, h = ROAD + PLOT;   // ROAD + half a plot on each side
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}
const CROSS_CLIP = (() => {
  const w = ROAD + PLOT, h = ROAD + PLOT;
  const ax = (w - ROAD) / 2, ay = (h - ROAD) / 2;
  const pts = [
    [ax, 0], [w - ax, 0], [w - ax, ay], [w, ay], [w, h - ay], [w - ax, h - ay],
    [w - ax, h], [ax, h], [ax, h - ay], [0, h - ay], [0, ay], [ax, ay],
  ];
  return `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(", ")})`;
})();
function midTagRect(latR, latC) {
  const rEven = latR % 2 === 0;
  if (rEven) {
    // on a horizontal road, beside district column (latC-1)/2
    const k = (latC - 1) / 2;
    const cx = districtOrigin(k) + slotOffset(2) + PLOT / 2;
    return { x: cx - PLOT, y: roadOrigin(latR / 2), w: 2 * PLOT, h: ROAD };
  }
  // on a vertical road, beside district row (latR-1)/2
  const k = (latR - 1) / 2;
  const cy = districtOrigin(k) + slotOffset(2) + PLOT / 2;
  return { x: roadOrigin(latC / 2), y: cy - PLOT, w: ROAD, h: 2 * PLOT };
}

/* ---- footprint grouping ----
   Every plot of a multi-plot business is outlined in its industry colour, and
   game-adjacent pairs are joined by a connector bar so the footprint reads as
   one company even when it spans a road. */
function computeFootprintOverlays(board, players) {
  const outlines = [], connectors = [];
  for (const p of players) {
    for (const b of p.businesses) {
      if (b.distressed || b.footprint.length < 2) continue;
      const color = IND_COLOR[bizInd(b)];
      b.footprint.forEach((pk) => {
        const r = plotRectOf(board, pk);
        if (r) outlines.push({ key: `fo-${b.id}-${pk}`, r, color });
      });
      for (let i = 0; i < b.footprint.length; i++) {
        for (let j = i + 1; j < b.footprint.length; j++) {
          const a = b.footprint[i], c = b.footprint[j];
          if (!board.graph[a] || !board.graph[a].has(c)) continue;
          const ra = plotRectOf(board, a), rb = plotRectOf(board, c);
          if (!ra || !rb) continue;
          const acx = ra.x + ra.w / 2, acy = ra.y + ra.h / 2;
          const bcx = rb.x + rb.w / 2, bcy = rb.y + rb.h / 2;
          const T = 5;
          if (Math.abs(acy - bcy) < Math.abs(acx - bcx)) {
            const x1 = Math.min(ra.x + ra.w, rb.x + rb.w), x2 = Math.max(ra.x, rb.x);
            connectors.push({ key: `fc-${b.id}-${i}-${j}`, color,
              r: { x: x1, y: (acy + bcy) / 2 - T / 2, w: Math.max(0, x2 - x1), h: T } });
          } else {
            const y1 = Math.min(ra.y + ra.h, rb.y + rb.h), y2 = Math.max(ra.y, rb.y);
            connectors.push({ key: `fc-${b.id}-${i}-${j}`, color,
              r: { x: (acx + bcx) / 2 - T / 2, y: y1, w: T, h: Math.max(0, y2 - y1) } });
          }
        }
      }
    }
  }
  return { outlines, connectors };
}

/* ---------------------------------------------------------------------------
   THE BOARD IN A WINDOW YOU CAN ZOOM AND PAN.

   The board is a fixed 746px square, because every plot, road and district is
   positioned absolutely in board pixels and that is what keeps the geometry
   honest. A phone is 390px wide. Something has to reconcile those, and it used
   to be a CSS media query that scaled the board by
   `scale(calc((100vw - 3.2rem) / 746))` - which is invalid: a length over a
   number is a length, and scale() wants a unitless number, so the browser threw
   the declaration away. The `overflow: hidden` sitting beside it was valid, so
   the full-size board was simply CLIPPED to the screen: two districts of
   sixteen, and no way to reach the other fourteen.

   A container width can only become a scale factor by measuring the container,
   so this does it in JavaScript, and having measured it, gives the player real
   zoom and pan on top:

     FIT       the whole board, always, on any screen. This is the default and
               it is what the broken rule was trying to be.
     ZOOM      up to 3x, for tapping a single plot with a thumb.
     PAN       drag when zoomed in; pinch with two fingers at any time.

   The viewport keeps a CONSTANT height - the board at fit scale - so zooming
   never reflows the page underneath it. Panning is clamped so the board always
   covers the window and you cannot lose it off an edge.

   A drag must not eat a tap: pointer movement under DRAG_SLOP pixels is left
   alone and reaches the plot underneath, which is how you select a plot at all.
--------------------------------------------------------------------------- */
const ZOOM_MIN = 1, ZOOM_MAX = 3, ZOOM_STEP = 0.5, DRAG_SLOP = 8;

function BoardViewport({ size, w = size, h = size, flat = true, tools, children }) {
  const outerRef = useRef(null);
  const [vw, setVw] = useState(w);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panning, setPanning] = useState(false);
  const drag = useRef(null);
  const pinch = useRef(null);

  /* Measure the space actually available. ResizeObserver rather than a resize
     listener, because the board also has to re-fit when the sidebar collapses
     or a panel above it grows, neither of which resizes the window. */
  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const measure = () => setVw(el.clientWidth || w);
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  const fit = Math.min(flat ? 1 : 1.25, vw / w);   // never blow the flat board up past 1:1
  const scale = fit * zoom;
  const vpH = h * fit;                      // constant: zoom must not reflow

  /* Keep the board covering the window. When it is smaller than the window on
     an axis it is centred there instead, which is what makes the fit view sit
     in the middle rather than jammed against the left edge. */
  const clamp = useCallback((p, sc) => {
    const hold = (c, room, at) => (c <= room ? (room - c) / 2 : Math.min(0, Math.max(room - c, at)));
    return { x: hold(w * sc, vw, p.x), y: hold(h * sc, vpH, p.y) };
  }, [w, h, vw, vpH]);

  useEffect(() => { setPan((p) => clamp(p, fit * zoom)); }, [clamp, fit, zoom]);

  /* Zoom about a point, so the thing under your fingers stays under them. */
  const zoomTo = useCallback((next, ox, oy) => {
    const z = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, next));
    setZoom((prev) => {
      if (z === prev) return prev;
      const from = fit * prev, to = fit * z;
      const cx = ox === undefined ? vw / 2 : ox;
      const cy = oy === undefined ? vpH / 2 : oy;
      setPan((p) => clamp({
        x: cx - ((cx - p.x) / from) * to,
        y: cy - ((cy - p.y) / from) * to,
      }, to));
      return z;
    });
  }, [clamp, fit, vw, vpH]);

  const dist = (pts) => Math.hypot(pts[0].clientX - pts[1].clientX, pts[0].clientY - pts[1].clientY);

  const onTouchStart = (e) => {
    if (e.touches.length === 2) {
      pinch.current = { d: dist(e.touches), z: zoom };
      drag.current = null;
    } else if (e.touches.length === 1 && zoom > 1) {
      const touch = e.touches[0];
      drag.current = { x: touch.clientX, y: touch.clientY, px: pan.x, py: pan.y, moved: false };
    }
  };
  const onTouchMove = (e) => {
    if (pinch.current && e.touches.length === 2) {
      const r = dist(e.touches) / (pinch.current.d || 1);
      const box = outerRef.current.getBoundingClientRect();
      zoomTo(pinch.current.z * r,
        (e.touches[0].clientX + e.touches[1].clientX) / 2 - box.left,
        (e.touches[0].clientY + e.touches[1].clientY) / 2 - box.top);
      e.preventDefault();
      return;
    }
    const d = drag.current;
    if (d && e.touches.length === 1) {
      const touch = e.touches[0];
      const dx = touch.clientX - d.x, dy = touch.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < DRAG_SLOP) return;   // still a tap
      d.moved = true;
      setPanning(true);
      setPan(clamp({ x: d.px + dx, y: d.py + dy }, scale));
      e.preventDefault();
    }
  };
  const endTouch = () => { pinch.current = null; drag.current = null; setPanning(false); };

  /* Mouse dragging, for a desktop zoomed in past the fit. */
  const onMouseDown = (e) => {
    if (zoom <= 1 || e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
  };
  useEffect(() => {
    if (!drag.current) return undefined;
    const move = (e) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < DRAG_SLOP) return;
      d.moved = true;
      setPanning(true);
      setPan(clamp({ x: d.px + dx, y: d.py + dy }, scale));
    };
    const up = () => { drag.current = null; setPanning(false); };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
  });

  /* A drag that moved must not also select the plot it finished on. */
  const swallowClick = (e) => {
    if (drag.current && drag.current.moved) { e.stopPropagation(); e.preventDefault(); }
  };

  const cls = "board-viewport" + (zoom > 1 ? " is-zoomed" : "") + (panning ? " is-panning" : "");
  return (
    <>
      <div ref={outerRef} className={cls} style={{ height: vpH }}
           onTouchStart={onTouchStart} onTouchMove={onTouchMove}
           onTouchEnd={endTouch} onTouchCancel={endTouch}
           onMouseDown={onMouseDown} onClickCapture={swallowClick}>
        <div style={{
          width: w, height: h, transformOrigin: "0 0",
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
        }}>
          {children}
        </div>
      </div>
      <div className="board-zoom">
        <button type="button" onClick={() => zoomTo(zoom - ZOOM_STEP)}
                disabled={zoom <= ZOOM_MIN} aria-label={t("Zoom out")}>&minus;</button>
        <span className="pct">{Math.round(scale * 100)}%</span>
        <button type="button" onClick={() => zoomTo(zoom + ZOOM_STEP)}
                disabled={zoom >= ZOOM_MAX} aria-label={t("Zoom in")}>+</button>
        <button type="button" onClick={() => { setZoom(1); }}
                disabled={zoom === 1} aria-label={t("Fit the whole board")}>{t("Fit")}</button>
        {tools}
        <span className="hint">{zoom > 1 ? t("drag to pan") : t("pinch or + to zoom")}</span>
      </div>
    </>
  );
}

/* REVENUE, THE FACTORY'S QUESTION: which market each Manufacturing company sells into this
   quarter. Every industry it can reach is offered, whether or not it pays more today -
   pushing a price down can be a plan for later, or a shot at whoever lives off it - so
   each choice shows what it pays, what it does to the price, and whose companies are there. */
function FactoryTargetPanel({ state, human, onDone }) {
  const list = factoriesToAim(state, human);
  const [picks, setPicks] = useState({});
  const at = (b) => picks[b.id] || factoryDeal(state, human, b).ind || "none";
  return (
    <div className="rounded-lg p-3" data-panel="factory-target" style={{ backgroundColor: "#eef6ff", border: "1px solid #749dc4" }}>
      <div className="text-xs font-bold mb-1" style={{ color: "#2c455d" }}>{t("Revenue: where does your Manufacturing sell its extra goods?")}</div>
      <div className="text-[10px] text-gray-400 mb-2">{t("The price of the industry you choose falls $1 after Revenue, even if it pays you nothing extra now.")}</div>
      {list.map((b) => (
        <div key={b.id} className="mb-2">
          <div className="text-[11px] font-semibold" style={{ color: "#1d1f20" }}>{t(b.bp.name)} L{b.level}</div>
          <div className="text-[10px] mb-1" style={{ color: "#5d5d60" }}>{t("Its own icons: {0}. Each target adds its icons, and the tiers use the better of the two prices.", factoryIconsBy(state, human, b) || "0")}</div>
          <div className="flex flex-col gap-1">
            {factoryDeals(state, human, b).map((d) => {
              const on = at(b) === (d.ind || "none"), px = d.ind ? price(state.pm, d.ind) : 0;
              const there = d.ind ? state.players.map((q) => [q, q.businesses.filter((x) => !x.distressed && bizInd(x) === d.ind).length]).filter(([, n]) => n) : [];
              return (
                <button key={d.ind || "none"} type="button" aria-pressed={on} data-target={d.ind || "none"} onClick={() => setPicks({ ...picks, [b.id]: d.ind || "none" })}
                  className="text-[11px] px-2 py-1.5 rounded flex flex-wrap items-center text-left"
                  style={{ columnGap: 8, rowGap: 2, backgroundColor: on ? "#dbe9f7" : "#f5f5f8", border: `1.5px solid ${on ? "#2c455d" : "#c9c9cc"}`, color: "#1d1f20" }}>
                  <b>{d.ind ? t(IND_NAME[d.ind] || d.ind) : t("Nobody")}</b>
                  <span>{t("{0} icons at ${1}: ${2}", d.icons, d.px, d.pays)}</span>
                  {d.ind && <span style={{ color: "#b3261a" }}>{t("price ${0} to ${1}", px, Math.max(PRICE_MIN, px - 1))}</span>}
                  {there.length > 0 && <span style={{ color: "#5d5d60" }}>{there.map(([q, n]) => `${q.id === human.id ? t("You") : q.name} ×${n}`).join(", ")}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onDone(Object.fromEntries(list.map((b) => [b.id, at(b)])))} className="text-[11px] font-semibold px-3 py-1.5 rounded"
        style={{ backgroundColor: "#2c455d", color: "#ffffff" }}>{t("Collect Revenue")}</button>
    </div>
  );
}

/* ============================== THE CITY IN 3D ==============================
   The printed map is a flat sheet with blocks standing on it, and it is the blocks that
   tell you who has built what: a four-storey tower is the tallest thing for districts
   around. So the map is drawn twice over. The GROUND is the flat board exactly as it
   always was - streets, prices, demand, plots, and every click the game listens for -
   tilted away from you; the CITY is a block per plot standing on it, one storey for every
   level on that plot.

   It is CSS, not a 3D engine: a block is four walls and a roof. That keeps every plot an
   ordinary element that can be clicked, hovered and read out, and adds nothing to the
   page's weight. The projection has no vanishing point, so a storey is the same height
   everywhere on the map and two towers can be compared by eye.

     a company   its industry's colour, a disc in its player's colour on the roof
     a branch    the same in Retail green, one storey
     a hub       two storeys of obsidian
     an HQ       its company's tower, under a golden pyramid
     a shell     grey, with a "!" on the roof
   -------------------------------------------------------------------------- */
const STOREY = 20, BLOCK_INSET = 3, HUB_STOREYS = HUB_LEVEL;
const OBSIDIAN = "#17141f";
const PYRAMID_H = 20;
const TILT = 52, TURN_STEP = 45;   // degrees
/* Turned further the board needs more width, which a phone has not got. */
const startTurn = () => (typeof window !== "undefined" && window.innerWidth < 640 ? -12 : -25);
const TALLEST = 4 * STOREY + PYRAMID_H;
const rad = (d) => (d * Math.PI) / 180;
/* How much window the tilted board needs, tallest tower included. */
function cityWindow(turn) {
  const w = BOARD_PX * (Math.abs(Math.cos(rad(turn))) + Math.abs(Math.sin(rad(turn))));
  const up = TALLEST * Math.sin(rad(TILT)) * 0.55;    // the back row is rarely the tallest
  return { w: Math.ceil(w), h: Math.ceil(w * Math.cos(rad(TILT)) + up), up };
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), to = k < 0 ? 0 : 255, a = Math.abs(k);
  const mix = (v) => Math.round(v + (to - v) * a);
  return `rgb(${mix(n >> 16)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}
/* What stands on a plot, or nothing. */
function structureOn(board, players, k) {
  if (plotIsLH(board, k)) return { kind: "hub", storeys: HUB_STOREYS, color: OBSIDIAN, roof: "H", ink: "#cfc6ff" };
  const id = board.occupiedBy[k];
  if (id === undefined) return null;
  const branch = board.branches && board.branches[k];      // a shop has a number of its own
  let who = null, biz = null;
  for (const p of players) { const b = p.businesses.find((x) => x.id === (branch ? branch.bizId : id)); if (b) { who = p; biz = b; break; } }
  if (!biz) return null;
  if (branch) return { kind: "branch", biz, storeys: 1, color: IND_COLOR.RE, disc: PLAYER_COLORS[branch.playerId] };
  const storeys = storeysOn(biz, k);
  if (biz.distressed) return { kind: "shell", biz, storeys, color: "#a5a5aa", roof: "!", ink: "#8a4b00" };
  const open = biz.isHQ || biz.footprint.every((x) => x in board.owner || plotIsGap(board, x));
  return { kind: biz.isHQ ? "hq" : "company", biz, storeys, color: IND_COLOR[bizInd(biz)], disc: PLAYER_COLORS[who.id], roof: open ? null : "\u00d7", ink: "#ffffff" };
}
function CityBlock({ k, rect, s, ghost, onClick, onHoverBiz, title }) {
  const w = rect.w - 2 * BLOCK_INSET, h = s.storeys * STOREY;
  const win = s.kind === "hub" ? "rgba(173,150,255,0.55)" : s.kind === "shell" ? "rgba(40,40,45,0.45)" : "rgba(255,255,255,0.62)";
  /* One storey of wall: a row of windows over a floor line. The pattern repeats up the
     wall, so the storeys can be counted from any side. */
  const wall = (dark) => ({
    position: "absolute", left: 0, top: 0, width: w, height: h, backfaceVisibility: "hidden",
    backgroundColor: shade(s.color, dark), boxSizing: "border-box",
    backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.5) 0 1.5px, transparent 1.5px), linear-gradient(to right, transparent 0 3px, ${win} 3px 7px, transparent 7px)`,
    backgroundSize: `100% ${STOREY}px, ${w / 2}px ${STOREY}px`, backgroundPosition: "0 100%",
    opacity: ghost ? 0.22 : 1, transformOrigin: "0 0",
  });
  // the windows are cut to the middle of each storey by a band of wall laid over them
  const bands = (dark) => (
    <span style={{ position: "absolute", inset: 0, pointerEvents: "none",
      backgroundImage: `linear-gradient(to top, transparent 0 1.5px, ${shade(s.color, dark)} 1.5px 5px, transparent 5px ${STOREY - 4}px, ${shade(s.color, dark)} ${STOREY - 4}px ${STOREY}px)`,
      backgroundSize: `100% ${STOREY}px`, backgroundPosition: "0 100%" }} />
  );
  const sides = [
    // x, y of the wall's foot, its heading, and how much light it gets
    [0, w, 0, s.kind === "hub" ? 0.1 : -0.12], [w, w, -90, s.kind === "hub" ? 0.02 : -0.3],
    [w, 0, 180, s.kind === "hub" ? 0.06 : -0.38], [0, 0, 90, s.kind === "hub" ? 0.16 : -0.2],
  ];
  const on = {
    onClick,
    onMouseEnter: (e) => { if (s.biz && onHoverBiz) { const b = e.currentTarget.getBoundingClientRect(); onHoverBiz(s.biz, b.right, b.top); } },
    onMouseLeave: () => { if (s.biz && onHoverBiz) onHoverBiz(null); },
  };
  return (
    <div data-block={k} data-storeys={s.storeys} data-kind={s.kind} title={title} {...on} className="cursor-pointer" style={{
      position: "absolute", left: rect.x + BLOCK_INSET, top: rect.y + BLOCK_INSET, width: w, height: w,
      transformStyle: "preserve-3d", pointerEvents: ghost ? "none" : "auto" }}>
      {sides.map(([x, y, turn, dark], i) => (
        <span key={i} style={{ ...wall(dark), transform: `translate3d(${x}px, ${y}px, ${h}px) rotateZ(${turn}deg) rotateX(-90deg)` }}>{bands(dark)}</span>
      ))}
      {s.kind !== "hq" && (
        <span style={{ position: "absolute", inset: 0, transform: `translateZ(${h}px)`, opacity: ghost ? 0.22 : 1, boxSizing: "border-box",
          backgroundColor: s.kind === "hub" ? "#2b2540" : shade(s.color, 0.18), border: `1.5px solid ${s.kind === "hub" ? "#8f7fd6" : shade(s.color, -0.25)}`,
          backgroundImage: s.kind === "hub" ? "linear-gradient(135deg, rgba(255,255,255,0.28), transparent 45%)" : undefined,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: s.ink, lineHeight: 1 }}>
          {s.disc && <span style={{ position: "absolute", inset: 2.5, borderRadius: "50%", backgroundColor: s.disc, border: "1.5px solid #ffffff", boxSizing: "border-box" }} />}
          {s.roof && <span style={{ position: "relative" }}>{s.roof}</span>}
        </span>
      )}
      {s.kind === "hq" && <Pyramid w={w} z={h} disc={s.disc} ghost={ghost} />}
    </div>
  );
}
/* The golden topper a merger earns. Each face is a triangle hinged on a roof edge and
   leaned in until the four meet over the middle. */
function Pyramid({ w, z, disc, ghost }) {
  const slant = Math.hypot(PYRAMID_H, w / 2), lean = (Math.atan2(PYRAMID_H, w / 2) * 180) / Math.PI;
  const gold = ["#ffd75a", "#e0a800", "#b98700", "#f3c02c"];
  return (
    <>
      <span style={{ position: "absolute", inset: -1.5, transform: `translateZ(${z}px)`, opacity: ghost ? 0.22 : 1, backgroundColor: disc, border: "1px solid #ffffff", boxSizing: "border-box" }} />
      {[[0, w, 0], [w, w, -90], [w, 0, 180], [0, 0, 90]].map(([x, y, turn], i) => (
        <span key={i} style={{ position: "absolute", left: 0, top: 0, width: w, height: slant, transformOrigin: "0 0", opacity: ghost ? 0.22 : 1,
          backgroundImage: `linear-gradient(to top, ${gold[i]}, ${i === 0 ? "#fff2b8" : gold[i]})`, clipPath: `polygon(50% 0, 100% 100%, 0 100%)`,
          transform: `translate3d(${x}px, ${y}px, ${z + 0.5}px) rotateZ(${turn}deg) rotateX(${-lean}deg) translateY(${-slant}px)` }} />
      ))}
    </>
  );
}

function BoardView({ board, players, demand, quarter, selectedPlot, onSelectPlot, selectMode, selectCtx, onSelectForLaunch, deliverInfo, onDeliver, onHoverBiz }) {
  const eligible = computeEligiblePlots(board, selectMode, selectCtx);
  const { outlines, connectors } = computeFootprintOverlays(board, players);
  const layers = [], city = [];
  /* Which view, and which way the city is turned, belong to this viewer on this device. */
  const [flat, setFlat] = useState(() => { try { return localStorage.getItem("entrepreneurs_map") === "flat"; } catch (_) { return false; } });
  const [turn, setTurn] = useState(startTurn);
  useEffect(() => { try { localStorage.setItem("entrepreneurs_map", flat ? "flat" : "3d"); } catch (_) {} }, [flat]);
  // while you are choosing a plot or a demand cell, towers must not stand in the way
  const ghost = !!(selectMode || deliverInfo);
  const win = flat ? { w: BOARD_PX, h: BOARD_PX, up: 0 } : cityWindow(turn);

  // 1. road surface: the whole board is road-coloured, districts are laid on top
  layers.push(
    <div key="roads" style={{ position: "absolute", inset: 0, backgroundColor: ROAD_COLOR, borderRadius: 4 }} />
  );

  // 2. district bodies (base colour = the district's "walls"), then demand block
  for (let dr = 1; dr <= 4; dr++) {
    for (let dc = 1; dc <= 4; dc++) {
      const tname = board.tiles[`${dr},${dc}`];
      if (!tname) continue;
      layers.push(
        <div key={`d-${dr}-${dc}`} style={{
          position: "absolute", left: districtOrigin(dc - 1), top: districtOrigin(dr - 1),
          width: BODY, height: BODY, backgroundColor: "#ffffff", border: "1px solid #1d1f20", borderRadius: 2, boxSizing: "border-box",
        }} />
      );
      const dm = demandRect(dr, dc);
      layers.push(
        <div key={`dm-${dr}-${dc}`} style={{
          position: "absolute", left: dm.x, top: dm.y, width: dm.w, height: dm.h,
          border: "1px solid #b7b7ba", borderRadius: 1, overflow: "hidden", boxSizing: "border-box",
        }}>
          <DemandCenter tname={tname} demand={demand} quarter={quarter}
            tileKey={`${dr},${dc}`} deliverInfo={deliverInfo} onDeliver={onDeliver} />
        </div>
      );
    }
  }

  // 3. price tags on the roads
  const lat = board.priceLattice || {};
  for (let r = 0; r <= 8; r++) {
    for (let c = 0; c <= 8; c++) {
      const v = lat[`${r},${c}`];
      if (v === undefined) continue;
      const isCorner = r % 2 === 0 && c % 2 === 0;
      const rect = isCorner ? cornerTagRect(r / 2, c / 2) : midTagRect(r, c);
      layers.push(
        <div key={`pt-${r}-${c}`} style={{
          position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h,
          backgroundColor: roadShade(v), clipPath: isCorner ? CROSS_CLIP : undefined,
          borderRadius: isCorner ? 0 : 3,
          display: "flex", alignItems: "center", justifyContent: "center",
          pointerEvents: "none",
        }}>
          <span style={{ fontSize: 14, fontWeight: 700, fontFamily: "var(--font-head)", color: roadInk(v), lineHeight: 1 }}>{v}</span>
        </div>
      );
    }
  }

  // 5. footprint connectors (under plots), then plots, then outlines
  connectors.forEach(({ key, r, color }) => layers.push(
    <div key={key} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h,
      backgroundColor: color, opacity: 0.95, zIndex: 2 }} />
  ));

  for (let dr = 1; dr <= 4; dr++) {
    for (let dc = 1; dc <= 4; dc++) {
      const tname = board.tiles[`${dr},${dc}`];
      if (!tname) continue;
      for (const pos of ALL_POS) {
        const key = plotKey(dr, dc, pos);
        // a space with no plot is drawn only once something stands there, or could
        if (!TILES[tname].includes(pos) && !(key in board.occupiedBy) && !eligible.has(key)
          && !(selectMode && selectMode.selected.includes(key))) continue;
        const r = plotRect(dr, dc, pos);
        const s = flat ? null : structureOn(board, players, key);
        if (s) city.push(
          <CityBlock key={`b-${key}`} k={key} rect={r} s={s} ghost={ghost} onHoverBiz={onHoverBiz}
            onClick={() => onSelectPlot(key)} title={s.kind === "hub" ? t("Logistic Hub") : s.kind === "branch" ? t("Retail branch") : t(s.biz.isHQ ? s.biz.megacorpName : s.biz.bp.name)} />
        );
        layers.push(
          <PlotCell key={key} plotKeyStr={key} built={!!s} board={board} players={players} rect={r}
            selected={selectedPlot === key} onSelect={onSelectPlot}
            eligible={eligible.has(key)} chosen={selectMode ? selectMode.selected.includes(key) : false}
            onChoose={onSelectForLaunch} onHoverBiz={onHoverBiz} />
        );
      }
    }
  }

  outlines.forEach(({ key, r, color }) => layers.push(
    <div key={key} style={{ position: "absolute", left: r.x - 2, top: r.y - 2, width: r.w + 4, height: r.h + 4,
      border: `2px solid ${color}`, borderRadius: 5, pointerEvents: "none", zIndex: 3 }} />
  ));

  return (
    <div data-tut="board" className="board-shell rounded-lg p-2" style={{ backgroundColor: "#e9e9ea", border: "1px solid #d4d4d7" }}>
      <BoardViewport size={BOARD_PX} w={win.w} h={win.h} flat={flat} tools={
        <span className="view3d">
          <button type="button" onClick={() => setFlat(!flat)} aria-pressed={!flat} title={flat ? t("Show the city in 3D") : t("Show the flat map")}>{flat ? "3D" : "2D"}</button>
          {!flat && <button type="button" onClick={() => setTurn(turn - TURN_STEP)} aria-label={t("Turn the city left")} title={t("Turn the city left")}>{"\u21ba"}</button>}
          {!flat && <button type="button" onClick={() => setTurn(turn + TURN_STEP)} aria-label={t("Turn the city right")} title={t("Turn the city right")}>{"\u21bb"}</button>}
        </span>}>
        {/* One tree for both views, so that changing view never rebuilds the plots. */}
        <div className="city-plane" style={{ position: "absolute", left: (win.w - BOARD_PX) / 2, top: (win.h + win.up - BOARD_PX) / 2, width: BOARD_PX, height: BOARD_PX,
          transformStyle: flat ? "flat" : "preserve-3d", transform: flat ? "none" : `rotateX(${TILT}deg) rotateZ(${turn}deg)` }}>
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 2 }}>
            {layers}
          </div>
          {city}
        </div>
      </BoardViewport>
      <div className="flex flex-wrap gap-2 mt-2">
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-gray-400">{t("Road price")}</span>
          {[1, 2, 3, 4, 5, 6].map((v) => (
            <span key={v} style={{ width: 15, height: 12, backgroundColor: roadShade(v), color: roadInk(v), fontSize: 10, fontWeight: 700, lineHeight: "12px", textAlign: "center", fontFamily: "var(--font-head)" }}>{v}</span>
          ))}
        </div>
        {selectMode && (
          <div className="flex items-center gap-1 ml-2">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: "#e3effb", border: "2px solid #2f9e55" }} />
            <span className="text-[9px]" style={{ color: "#1f8a4c" }}>{t("Click to build here")}</span>
          </div>
        )}
        <div className="flex items-center gap-1 ml-2">
          <span className="w-2.5 h-2.5" style={{ backgroundColor: OBSIDIAN, border: "1px solid #8f7fd6" }} />
          <span className="text-[9px] text-gray-400">{t("Logistic Hub ({0})", lhCount(board))}</span>
        </div>
        {!flat && (
          <span className="text-[9px] text-gray-400 ml-2">{t("Frame on the ground: who owns the land. Disc on the roof: whose company it is.")}</span>
        )}
      </div>
    </div>
  );
}

/* Storeys on THIS plot - not the company's level, and not its industry's habit. A
   level-3 company spread over two plots has a two-storey wing and a one-storey one;
   a Technology company owned by a Systems Architect stacks although its industry
   spreads. Deciding by industry drew nothing for that upgrade: the company grew and
   the map did not move, and the player rightly asked why. */
const storeysOn = (biz, k) => (biz.levels && biz.levels[k]) || (biz.footprint.length === 1 ? biz.level : 1);
function PlotCell({ plotKeyStr, board, players, rect, selected, onSelect, eligible, chosen, onChoose, onHoverBiz, built }) {
  const bizId = board.occupiedBy[plotKeyStr];
  const ownerId = board.owner[plotKeyStr];
  let fill = PLOT_EMPTY;
  let foundBiz = null;
  if (bizId !== undefined) {
    for (const p of players) {
      const b = p.businesses.find((bb) => bb.id === bizId);
      // a distressed structure belongs to nobody: show it derelict, not in an owner's colour
      if (b) { fill = b.distressed ? "#b7b7ba" : IND_COLOR[b.bp.ind]; foundBiz = b; break; }
    }
  }
  const branch = board.branches && board.branches[plotKeyStr];
  if (branch) fill = IND_COLOR.RE;
  const isGap = plotIsGap(board, plotKeyStr);
  if (chosen) fill = "#b5d9fd";
  else if (eligible) fill = "#e3effb";
  const ownerColor = ownerId !== undefined ? PLAYER_COLORS[ownerId] : null;
  const border = chosen || eligible ? "2px solid #2f9e55"
    : selected ? "2px solid #1d1f20"
    : isGap ? "1px dashed rgba(29,31,32,0.6)"
    : "1px solid rgba(29,31,32,0.6)";
  const storeys = foundBiz ? storeysOn(foundBiz, plotKeyStr) : 0;
  const hasLH = plotHasLH(board, plotKeyStr);
  const isHub = plotIsLH(board, plotKeyStr);      // a hub standing on this plot
  return (
    <div
      onClick={() => { if (eligible && onChoose) onChoose(plotKeyStr); else onSelect(plotKeyStr); }}
      onMouseEnter={(e) => { if (foundBiz && onHoverBiz) { const b = e.currentTarget.getBoundingClientRect(); onHoverBiz(foundBiz, b.right, b.top); } }}
      onMouseLeave={() => { if (foundBiz && onHoverBiz) onHoverBiz(null); }}
      className="cursor-pointer"
      data-eligible={eligible && !chosen ? "1" : undefined}
      title={isGap ? t("A space with no plot: no owner, no rent") : `$${plotValue({ board }, plotKeyStr)} plot value${isHub ? " \u00b7 Logistic Hub" : hasLH ? " \u00b7 adjacent to a Logistic Hub" : ""}`}
      style={{
        position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h,
        backgroundColor: fill, border, borderRadius: 2, zIndex: 3,
        boxSizing: "border-box",
      }}
    >
      {ownerColor && (
        <span style={{ position: "absolute", inset: 2, borderRadius: "50%", boxSizing: "border-box",
          border: `3px solid ${ownerColor}`, backgroundColor: foundBiz ? "transparent" : ownerColor + "38", pointerEvents: "none", ...(built ? { inset: 0, borderRadius: 2 } : null) }} />
      )}
      {built ? null : <>
      {branch && (
        <span title={t("Retail branch")} style={{ position: "absolute", inset: 5, borderRadius: 2, pointerEvents: "none",
          backgroundColor: PLAYER_COLORS[branch.playerId], border: "1px solid #ffffff" }} />
      )}
      {foundBiz && !foundBiz.distressed && !foundBiz.isHQ && !foundBiz.footprint.every((k) => k in board.owner || plotIsGap(board, k)) && (
        <span title={t("Closed: nobody owns the land under it")} style={{ position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, fontWeight: 800, color: "#1d1f20", pointerEvents: "none" }}>&times;</span>
      )}
      {foundBiz && foundBiz.distressed && (
        <span title={t("Distressed - unowned")} style={{ position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 11, fontWeight: 800, color: "#b86e00", pointerEvents: "none" }}>!</span>
      )}
      {/* Storeys as a numeral in the corner. Concentric rings were tried first and
          read as texture, not as a count - three rings in a 20px cell are a blur. */}
      {storeys > 1 && (
        <span title={`${storeys} storeys`} style={{
          position: "absolute", right: -2, bottom: -2, minWidth: 11, height: 11, padding: "0 2px",
          borderRadius: 3, backgroundColor: IND_COLOR[bizInd(foundBiz)], color: "#1d1f20",
          border: "1px solid #b7b7ba", fontSize: 8, fontWeight: 800, lineHeight: "9px",
          display: "flex", alignItems: "center", justifyContent: "center",
          pointerEvents: "none", zIndex: 4, boxSizing: "border-box",
        }}>{storeys}</span>
      )}
      {isHub && (
        <span title={t("Logistic Hub")} style={{
          position: "absolute", inset: 2, borderRadius: 2, backgroundColor: OBSIDIAN,
          border: "1.5px solid #8f7fd6", pointerEvents: "none",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 9, fontWeight: 800, color: "#cfc6ff",
        }}>H</span>
      )}
      {/* PlotCell is given the board, not the state, so it cannot read a price
          here - and threading the price matrix into all 64 cells to fill a
          tooltip is not worth it. The tier is the number that matters, and the
          plot inspector does the arithmetic. */}
      {foundBiz && foundBiz.isHQ && (
        <span title={`Megacorp HQ: ${t(foundBiz.megacorpName)} \u2014 tier ${tierOfHQ(foundBiz)}, so it banks its industry's price divided by ${tierOfHQ(foundBiz)} each quarter`} style={{
          position: "absolute", inset: 3, borderRadius: 2, backgroundColor: "#ffe9a8",
          border: "1.5px solid #a1843e", pointerEvents: "none",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 9, fontWeight: 800, color: "#3a2c00",
        }}>HQ</span>
      )}
      </>}
    </div>
  );
}

/* The ground-rent ledger, shown wherever a score is broken down. Rent never appears
   as EP while the game is running - it arrives as cash and scores at the $50 line at
   the end - so without this the biggest thing land does is invisible until the final
   tally, and at a big table that is most of what land does at all. */
function RentLine({ p }) {
  const inn = p.rentIn || 0, out = p.rentOut || 0, saved = p.rentSaved || 0;
  if (!inn && !out && !saved) return null;
  const net = inn - out;
  return (
    <div className="mt-1.5 pt-1.5 text-[10px]" style={{ borderTop: "1px solid #d4d4d7" }}>
      <div className="flex items-center justify-between">
        <span className="text-gray-500">{t("Ground rent")}</span>
        <span className="font-mono" style={{ color: net > 0 ? "#416180" : net < 0 ? "#b3261a" : "#5d5d60" }}>
          {net > 0 ? "+" : ""}${Math.round(net)}
        </span>
      </div>
      <div className="text-[9px] text-gray-600 leading-tight">
        {t("${0} collected · ${1} paid out", Math.round(inn), Math.round(out))}
        {saved ? <> &middot; {t("${0} saved on your own land", Math.round(saved))}</> : null}
      </div>
    </div>
  );
}

/* One scoring line, in the reader's language. Values that are themselves game
   text - a card name, a Megacorp's name - go through t() too; there are no
   player names in here. */
/* A {k, a} pair from the engine, said in the reader's language. */
const msgText = (m) => (m && typeof m === "object" ? t(m.k, ...(m.a || [])) : t(m));

const epText = (e) => (e.k === undefined ? t(e.label)
  : t(e.k, ...(e.a || []).map((x) => (typeof x === "string" ? t(x) : x))));

/* The cards a player holds, for the standings pop-up. Drafted Blueprints are public -
   at the table they lie face up under the player's strip, up to five - so anyone may
   read what a rival could launch next. */
function HandList({ p }) {
  const hand = p.hand || [];
  return (
    <div className="mb-1.5 pb-1.5" style={{ borderBottom: "1px solid #d4d4d7" }}>
      <div className="text-[9px] uppercase tracking-wide text-gray-500 mb-0.5">{t("Cards in hand ({0})", hand.length)}</div>
      {!hand.length && <div className="text-[10px] text-gray-500 italic">{t("None yet.")}</div>}
      {hand.map((bp, i) => (
        <div key={i} className="flex items-center gap-1.5 text-[10px] leading-tight py-px">
          <span style={{ width: 8, height: 8, borderRadius: 2, flex: "none", backgroundColor: IND_COLOR[bp.ind] }} />
          <span className="flex-1" style={{ color: "#1d1f20" }}>{t(bp.name)}</span>
          <span className="font-mono text-gray-500">{bp.ind} L{bp.lvl}</span>
          <span className="font-mono" style={{ color: "#1f6f9c" }}>${bp.setup}</span>
        </div>
      ))}
    </div>
  );
}

function EPBreakdown({ hover }) {
  if (!hover || !hover.p) return null;
  const p = hover.p;
  const log = p.epLog || [];
  const vw = typeof window !== "undefined" ? window.innerWidth : 1400;
  const vh = typeof window !== "undefined" ? window.innerHeight : 900;
  const W = 250, PAD = 10;
  const below = hover.y < vh / 2;
  const vertical = below ? { top: Math.min(hover.y, vh - PAD) } : { bottom: Math.max(PAD, vh - hover.y - 4) };
  return (
    <Floating><div className="fixed rounded-md p-2.5 pointer-events-none" style={{ zIndex: 9999,
      left: Math.max(PAD, Math.min(hover.x - W - 12, vw - W - PAD)),
      ...vertical, width: W, maxHeight: vh - 2 * PAD, overflowY: "auto",
      backgroundColor: "#f2f2f3", border: `1px solid ${PLAYER_COLORS[p.id]}88`, boxShadow: "0 4px 16px rgba(43,43,45,0.19)",
    }}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-bold" style={{ color: PLAYER_COLORS[p.id] }}>{p.name}</span>
        <span className="text-xs font-bold font-mono" style={{ color: "#416180" }}>{epTotal(p).toFixed(0)} EP</span>
      </div>
      <HandList p={p} />
      {!log.length && <div className="text-[10px] text-gray-500 italic">{t("No points scored yet.")}</div>}
      {log.length > 0 && (
        <>
          <div className="space-y-0.5 mb-1.5">
            {log.map((e, i) => (
              <div key={i} className="flex items-start justify-between gap-2 text-[10px]">
                <span className="text-gray-300 leading-tight">
                  {epText(e)}{e.quarter ? <span className="text-gray-600"> &middot; Q{e.quarter}</span> : null}
                </span>
                <span className="font-mono shrink-0" style={{ color: e.amount < 0 ? "#b3261a" : "#416180" }}>
                  {e.amount > 0 ? "+" : ""}{e.amount.toFixed(0)}
                </span>
              </div>
            ))}
          </div>
          <RentLine p={p} />
        </>
      )}
    </div></Floating>
  );
}

/* Who owns the ground a building stands on, worked out fresh every render.

   Two things were wrong with reading this through getBizTooltipInfo. It filtered the
   unowned plots out of the list instead of reporting them, so a building whose land
   had been SOLD still showed the seller's name and nothing else - the line under the
   map said "Unowned" and the tooltip disagreed with it. And it matched the business by
   object identity, which holds in a local game where the engine mutates state in place
   but not online, where every server push replaces the whole state object: the company
   the mouse captured is then an orphan from the previous snapshot, no player's array
   "includes" it, and the tooltip claims nobody owns it.

   Both are fixed by resolving the business out of the CURRENT state by id and counting
   the plots rather than discarding them.

   This lives here, below the REACT UI marker, on purpose. getBizTooltipInfo sits above
   it, inside the text ENGINE_VERSION hashes, and editing it would bump the version and
   show everyone in a running game a rules-mismatch banner over a tooltip fix. The old
   helper is left untouched and unused; delete it the next time the hash moves for a
   real rules change. */
export function liveBiz(state, biz) {
  if (!biz) return null;
  for (const p of state.players) {
    const found = p.businesses.find((x) => x.id === biz.id);
    if (found) return found;
  }
  return biz;
}
export function bizPlotOwnership(state, biz) {
  const b = liveBiz(state, biz);
  const owner = b.distressed ? null
    : state.players.find((p) => p.businesses.some((x) => x.id === b.id)) || null;
  const ids = b.footprint.map((pk) => state.board.owner[pk]);
  const unowned = ids.filter((v) => v === undefined).length;
  const holders = [...new Set(ids.filter((v) => v !== undefined))]
    .map((id) => ({ player: state.players.find((p) => p.id === id), plots: ids.filter((v) => v === id).length }))
    .filter((x) => x.player);
  return { biz: b, owner, holders, unowned, total: b.footprint.length };
}

/* 1st, 2nd, 3rd, 4th. The same ternary was written out by hand in two other places. */
export const ordinal = (n) => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");

/* The order the table will sell in, and how far through it the quarter is.

   Delivery walks the turn order one player at a time, and the roster shows where the
   quarter has got to. Icons are not used up, so the order no longer costs anybody
   anything - it is a queue to be handed the board, not a race - but a player still
   wants to know whose turn it is, and nothing on screen used to say.

   Which list is authoritative depends on the phase. Once delivery opens it is
   state.deliveryOrder, snapshotted from turnOrder as the phase begins; before then
   turnOrder is what that snapshot will be taken from. This reads whichever is live
   rather than caching either, because REPOSITION rewrites turnOrder the moment it
   resolves rather than at the end of the quarter.

   Anyone missing from the list is appended rather than dropped: a roster that
   silently loses a player is worse than one in a surprising order. */
export function tableOrder(state) {
  const delivering = state.phase === "delivering"
    && Array.isArray(state.deliveryOrder) && state.deliveryOrder.length > 0;
  const ids = delivering ? state.deliveryOrder : (state.turnOrder || []);
  const seen = new Set();
  const players = [];
  for (const id of ids) {
    const p = (state.players || []).find((q) => q.id === id);
    if (p && !seen.has(p.id)) { seen.add(p.id); players.push(p); }
  }
  for (const p of state.players || []) if (!seen.has(p.id)) players.push(p);
  /* How many have finished selling; -1 when the question does not apply yet. */
  return { players, soldThrough: delivering ? (state.deliveryCursor || 0) : -1 };
}

function BizTooltip({ state, hover }) {
  if (!hover || !hover.biz) return null;
  const { biz: b, owner, holders, unowned, total } = bizPlotOwnership(state, hover.biz);
  const canProduce = businessCanProduce(state, b);
  const vw = typeof window !== "undefined" ? window.innerWidth : 1400;
  const vh = typeof window !== "undefined" ? window.innerHeight : 900;
  const W = 210, PAD = 10;
  // Anchor to whichever edge is nearer so the panel always grows *into* the viewport:
  // in the lower half we pin its bottom above the cursor, in the upper half we pin its top below.
  const below = hover.y < vh / 2;
  const vertical = below
    ? { top: Math.min(hover.y + 14, vh - PAD) }
    : { bottom: Math.max(PAD, vh - hover.y + 14) };
  return (
    <Floating><div className="fixed rounded-md p-2.5 pointer-events-none" style={{ zIndex: 9999,
      left: Math.max(PAD, Math.min(hover.x + 14, vw - W - PAD)),
      ...vertical,
      width: W, maxHeight: vh - 2 * PAD, overflowY: "auto",
      backgroundColor: "#f2f2f3", border: `1px solid ${IND_COLOR[b.bp.ind]}88`, boxShadow: "0 4px 16px rgba(43,43,45,0.17)",
    }}>
      <div className="flex items-center justify-between mb-1">
        <Chip color={IND_COLOR[b.bp.ind]}>{b.bp.ind}</Chip>
        <span className="text-[10px] font-mono text-gray-400">{t("Lvl {0}", b.level)}{b.upgraded ? " \u2191" : ""}</span>
      </div>
      <div className="text-xs font-bold text-gray-100 mb-1.5">{t(b.bp.name)}</div>
      <div className="text-[10px] font-mono text-gray-300 space-y-0.5">
        <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: owner ? PLAYER_COLORS[owner.id] : "#98989b" }} /> {t("Biz owner: {0}", owner ? owner.name : "\u2014")}</div>
<div className="flex items-center gap-1 flex-wrap">
          <span>{t("Land ({0} plots):", total)}</span>
          {holders.map(({ player, plots }) => (
            <span key={player.id} className="flex items-center gap-0.5"><span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: PLAYER_COLORS[player.id] }} />{player.name}{total > 1 ? ` \u00d7${plots}` : ""}</span>
          ))}
          {unowned > 0 && <span className="text-red-400">{t("{0} unowned", unowned)}</span>}
          {!holders.length && !unowned && <span className="text-gray-500">&mdash;</span>}
        </div>
        <div>{t("Setup: ${0} · Suppliers: ${1} · Ground rent: ${2} (none on your own land)", bizSetup(b), bizPotBill(state, b), bizRentAsTenant(state, b))}</div>
        <div>{t("Split: {0}", b.bp.deps.map((d, i) => `${d.ind} $${potShares(state, b)[i]}`).join(", ") || "\u2014")}</div>
        {!trialOn(state) && <div>{t("Production: {0}/qtr", bizProd(b))}</div>}
        {!unitRevenueOn(state) && canProduce && (() => { const r = bandRevenue(state, ownerOf(state, b), b);
          if (!trialOn(state)) return <div>{t("Reaches {0} icons: band {1} pays {2} x ${3} = ${4}", r.icons, BAND_LABEL[r.band], r.mult, r.px, r.revenue)}</div>;
          return <div>{r.band === 2 ? t("Reaches {0} icons at ${1}: the top tier pays ${2}", r.icons, r.px, r.revenue)
            : r.band === 1 ? t("Reaches {0} icons at ${1}: the middle tier pays ${2}", r.icons, r.px, r.revenue)
            : t("Reaches {0} icons at ${1}: the Minimum pays ${2}", r.icons, r.px, r.revenue)}</div>; })()}
        {!canProduce && <div className="text-red-400">{t("Land unowned — not producing")}</div>}
      </div>
    </div></Floating>
  );
}
function PlotInfo({ board, players, selectedPlot, pm }) {
  if (!selectedPlot) return <div className="text-[10px] text-gray-500 italic px-1">{t("Click a plot to inspect it.")}</div>;
  const [r, c, pos] = selectedPlot.split(",");
  const tname = board.tiles[`${r},${c}`];
  const bizId = board.occupiedBy[selectedPlot];
  const ownerId = board.owner[selectedPlot];
  let ownerName = "Unowned", biz = null, bizOwnerName = null;
  if (ownerId !== undefined) ownerName = players.find((p) => p.id === ownerId)?.name || "Unowned";
  if (bizId !== undefined) {
    for (const p of players) { const b = p.businesses.find((bb) => bb.id === bizId); if (b) { biz = b; bizOwnerName = p.name; break; } }
  }
  return (
    <div className="text-[10px] font-mono text-gray-300 px-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
      <span className="text-gray-500">{tname} &middot; {pos}</span>
      <span title={t("Printed road price, +$1 per occupied plot touching it (corners count inside a district), +$1 beside a Logistic Hub. What it costs to buy, and what it sells for.")}>
        {t("Value:")} <span className="text-gray-100">${plotValue({ board }, selectedPlot)}</span></span>
      <span>{t("Land owner:")} <span className="text-gray-100">{ownerName}</span></span>
      {biz ? (
        <span>
          {t("Business:")} <span style={{ color: biz.distressed ? "#5d5d60" : inkOf(IND_COLOR[biz.bp.ind]) }}>{t(biz.bp.name)}</span>
          {" "}(L{biz.level}{biz.upgraded ? "\u2191" : ""}) &mdash;{" "}
          {biz.distressed
            ? <span style={{ color: "#b86e00" }}>{t("Distressed · unowned (renovate via M&A → Buy)")}</span>
            : biz.isHQ
              ? <span style={{ color: "#8a6500" }}>{t("Megacorp HQ")} &ldquo;{t(biz.megacorpName)}&rdquo; &middot; {bizOwnerName}
                  {" "}&middot; <span style={{ color: "#6b4fb3" }}>{t("tier {0}", tierOfHQ(biz))}</span>
                  {" "}&middot; ${price(pm, bizInd(biz))} &divide; {tierOfHQ(biz)} ={" "}
                  <b style={{ color: brandEPFor(price(pm, bizInd(biz)), tierOfHQ(biz)) ? "#416180" : "#5d5d60" }}>
                    {brandEPFor(price(pm, bizInd(biz)), tierOfHQ(biz))} EP
                  </b>{" " + t("a quarter")}</span>
              : bizOwnerName}
        </span>
      ) : (
        <span className="text-gray-500">{t("Empty plot")}</span>
      )}
    </div>
  );
}

/* HOW A COMPANY GROWS, on the card rather than only in the tutorial. A playtester
   read the whole rulebook and still could not say which industries were horizontal,
   because the only place it was written down was the tutorial and the designer's head.
   Everything here is derived from SCALING and from the footprint the engine actually
   built, so a change to the table cannot leave a card saying the old thing. */
const SCALING_NAME = { H: "Horizontal", V: "Vertical" };
const SCALING_GLYPH = { H: "\u2194", V: "\u2195" };
const SCALING_BLURB = {
  H: "Horizontal \u2014 upgrading spreads across MORE PLOTS, one per level, so it needs a free neighbour and ends up touching more buildings and hubs.",
  V: "Vertical \u2014 upgrading stacks on the SAME PLOT, so it never needs more land and never gains neighbours.",
};
/* How many plots this blueprint will stand on once built at its level. Mirrors the
   engine's own nPlots, which is what doLaunch uses. */
const plotsForBP = (bp) => (SCALING[bp.ind] === "H" ? bp.lvl : 1);
/* Which way a company grows FOR THIS PLAYER. Personas flip their own industry -
   a Systems Architect's Technology stacks, a Resort Developer's Hospitality spreads -
   and a card that quoted the industry's habit told such a player the opposite of what
   their next upgrade would do. The star marks a persona at work; the tooltip says so. */
function growthFor(player, bp) {
  const usual = SCALING[bp.ind];
  const dir = player ? upgradeScaling(player, { bp }) : usual;
  return { dir, flipped: dir !== usual };
}
const growthTitle = ({ dir, flipped }, ind) => SCALING_BLURB[dir]
  + (flipped ? ` Your persona flips ${IND_NAME[ind]}'s usual habit.` : "");

/* Where an upgrade can go, as the player should be asked. Spreading: any empty plot
   touching the building - the engine's own rule; on one nobody owns the company stands
   closed until somebody buys it. Stacking: any plot of the
   footprint the player owns, because rent for every storey goes to the plot's owner, so
   which wing carries the extra floors is money. The engine used to take the first of
   these silently - doUpgrade has accepted a chosen plot all along and the online act
   already carried it; the button simply never asked. */
function growOptions(state, p, b) {
  const out = [];
  for (const dir of upgradeDirs(p, b)) {
    if (dir === "H") wingPlots(state, p, b).map((plot) => ({ plot, dir, closed: !wingOpens(state.board, plot) }))
      .sort((x, y) => x.closed - y.closed).forEach((o) => out.push(o));
    /* Every plot the building stands on, the player's own first. Only the owned ones
       used to be offered, but a company may stand on land it rents, and the engine
       stacks there happily (the rent for the new storey going to the landlord). A
       Resort Developer on rented ground was therefore shown the spreading option alone
       and never asked about stacking - and with one option left, the button skipped
       the question and spread. */
    else [...b.footprint].sort((x, y) => (state.board.owner[y] === p.id) - (state.board.owner[x] === p.id))
      .forEach((plot) => out.push({ plot, dir }));
  }
  return out;
}

/* The address as it fits on a card: district tile and compass slot, without the grid
   coordinates plotLabel adds - two plots' worth of those do not fit in 148 pixels.
   The full label is still what the tooltip and the bank list show. */
function plotShort(board, pk) {
  const c = board.cellOf[pk];
  if (!c) return String(pk);
  return `${board.tiles[`${c.r},${c.c}`] || "?"}\u00b7${c.pos}`;
}

function BPCard({ bp, onClick, disabled, small, player, state, note, width }) {
  const g = growthFor(player, bp);
  return (
    <BlueprintCard face={cardFace(state, bp)} color={IND_COLOR[bp.ind]} mode="hand" grow={g.dir} flipped={g.flipped}
      compact={small} onClick={onClick} disabled={!!onClick && disabled} note={note} width={width} />
  );
}


function TrackBoard({ state, human }) {
  /* The printed board: a row of round worker slots for each track, filled left to right
     as workers arrive, with the rule that catches everyone printed underneath. */
  const tracks = [
    ["raise_capital", t("Raise Capital"), ["LOAN", "SELL"]],
    ["ma", "M&A", ["BUY", "LAUNCH"]],
    ["rd", "R&D", ["RESEARCH", "UPGRADE"]],
  ];
  const seat = (pid, i) => {
    const p = pid !== null ? state.players[pid] : null;
    return <WorkerSlot key={i} n={i + 1} color={p ? PLAYER_COLORS[pid] : null} label={p ? (p.name || "?").slice(0, 1) : null} title={p ? p.name : undefined} />;
  };
  const row = { display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderTop: "1px solid #e7e7ea" };
  const name = { width: 104, flex: "none", fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 13, letterSpacing: ".06em", textTransform: "uppercase", lineHeight: 1.15 };
  const acts = { display: "block", fontWeight: 500, fontSize: 9.5, letterSpacing: ".1em", color: "#6f6f72" };
  return (
    <div data-tut="tracks" className="p-3" style={{ backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>
      <div className="pu-head mb-1 flex items-center gap-1">{t("Planning & Action Tracks")} <Help text={t("Place two workers, then tracks resolve first-in, last-out: whoever placed LAST acts FIRST. Committing early earns +1 extra action for every player who joins after you, but they all act before you do.")} /></div>
      {tracks.map(([key, label, actions]) => (
        <div key={key} style={row}>
          <div style={name}>
            <span className="flex items-center gap-1">{t(label)} <Help text={t(trackHelp(state, key))} /></span>
            <span style={acts}>{actions.join(" \u00b7 ")}</span>
          </div>
          <div className="flex flex-wrap gap-1">{state.tracks[key].map((pid, i) => seat(pid, i))}</div>
        </div>
      ))}
      <div style={row}>
        <div style={name}>
          <span className="flex items-center gap-1">{t("Board Mtg")} <Help text={t(boardMeetingHelp(state))} /></span>
          <span style={acts}>{t("GO PUBLIC / REPOSITION")}</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {state.tracks.board_meeting.map((pid, i) => {
            const locked = i > 0 && !state.ipoTileClaimed;
            if (locked) return <WorkerSlot key={i} locked title={t("Under the IPO tile until the first Megacorp is formed.")} />;
            return seat(pid, i);
          })}
        </div>
      </div>
      <div style={{ marginTop: 4, paddingTop: 5, borderTop: "1px solid #1d1f20", fontFamily: "var(--font-head)", fontSize: 10.5, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "#424244" }}>
        {t("Resolve right to left \u00b7 last in acts first")}
      </div>
    </div>
  );
}

function LiquidationPanel({ state, human, log, onContinue }) {
  const needed = quarterBill(state, human);
  const short = Math.max(0, needed - human.cash);
  const ownedPlots = Object.entries(state.board.owner).filter(([k, v]) => v === human.id).map(([k]) => k);
  return (
    <div className="rounded-lg p-3" style={{ backgroundColor: "#fbeceb", border: "1px solid #e3a59f" }}>
      <div className="text-xs font-bold mb-1" style={{ color: "#b3261a" }}>
        {t("Cash shortfall — this quarter's bills (suppliers and rent) come to ${0}, you have ${1}", needed, Math.round(human.cash))}
        {" ("}{short > 0 ? t("${0} short", Math.round(short)) : t("covered, you may continue")}{")"}
      </div>
      <div className="text-[10px] mb-2" style={{ color: "#8a6500" }}>
        {t("This is a forced sale:")} <b>{t("everything goes for half")}</b>{" "}
        {t("what a planned sale through Raise Capital would fetch. Sell hand BPs, businesses or plots below until the bill is covered, then continue.")}
      </div>
      {human.hand.length > 0 && (
        <>
          <div className="text-[10px] text-gray-400 mb-1">{t("Hand BPs (${0} / ${1} / ${2} by level):", BP_SOLVENCY_PRICE[1], BP_SOLVENCY_PRICE[2], BP_SOLVENCY_PRICE[3])}</div>
          <div className="flex flex-wrap gap-2 mb-2">
            {human.hand.map((bp, i) => (
              <button key={i} onClick={() => { if (NET) return NET.send("liquidate", { type: "bp", index: i }); doSellBP(state, human, bp, log, true); onContinue(false); }} className="text-[10px] px-2 py-1 rounded" style={{ backgroundColor: "#f5f5f8", border: `1px solid ${IND_COLOR[bp.ind]}55`, color: "#1d1f20" }}>
                {t(bp.name)} <span style={{ color: "#b3261a" }}>${BP_SOLVENCY_PRICE[bp.lvl] || 2}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {activeBiz(human).length > 0 && (
        <>
          <div className="text-[10px] text-gray-400 mb-1">{t("Businesses:")}</div>
          <div className="flex flex-wrap gap-2 mb-2">
            {activeBiz(human).map((b) => (
              <button key={b.id} onClick={() => { if (NET) return NET.send("liquidate", { type: "biz", bizId: b.id }); doSellCompany(state, human, b, log, true); onContinue(false); }} className="text-[10px] px-2 py-1 rounded" style={{ backgroundColor: "#f5f5f8", border: `1px solid ${IND_COLOR[b.bp.ind]}55`, color: "#1d1f20" }}>
                {t(b.bp.name)} <span style={{ color: "#b3261a" }}>${b.upgraded ? Math.floor(bizSetup(b) / 2) : Math.floor(bizSetup(b) / 4)}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {ownedPlots.length > 0 && (
        <>
          <div className="text-[10px] text-gray-400 mb-1">{t("Owned plots:")}</div>
          <div className="flex flex-wrap gap-2 mb-2">
            {ownedPlots.map((pk) => (
              <button key={pk} onClick={() => { if (NET) return NET.send("liquidate", { type: "plot", plot: pk }); doSellPlot(state, human, pk, log, true); onContinue(false); }} className="text-[10px] px-2 py-1 rounded" style={{ backgroundColor: "#f5f5f8", border: "1px solid #c9c9cc55", color: "#1d1f20" }}>
                {plotLabel(state.board, pk)} <span style={{ color: "#b3261a" }}>${Math.floor(plotValue(state, pk) / 2)}</span>
              </button>
            ))}
          </div>
        </>
      )}
      <button onClick={() => { if (NET) return NET.send("liquidateDone", {}); onContinue(true); }} disabled={short > 0 && (human.hand.length > 0 || activeBiz(human).length > 0 || ownedPlots.length > 0)}
        className="text-xs font-bold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#5980a6", color: "#ffffff" }}>
        {t("Continue")}
      </button>
      {!human.hand.length && !activeBiz(human).length && !ownedPlots.length && short > 0 && (
        <div className="text-[10px] text-red-400 mt-2">
          {t("Nothing left to sell — continuing triggers involuntary SOLVENCY, and the bank takes over at half rates: Blueprints fetch ${0} / ${1} / ${2} by level, plots half their value, and a company half what a voluntary sale would pay.", BP_SOLVENCY_PRICE[1], BP_SOLVENCY_PRICE[2], BP_SOLVENCY_PRICE[3])}
        </div>
      )}
    </div>
  );
}

function ActionPanel({ state, human, rng, log, onDone, onStartLaunch, onStartBuy, onStartGrow, onStartBranch, hubMove, onMoveHub, guardSpend }) {
  const entry = state.pendingHumanAction;
  const [mode, setMode] = useState(null);
  useEffect(() => { setMode(null); }, [entry?.track, entry?.actionsRemaining]);
  if (!entry) return null;
  const label = TRACK_LABEL[entry.track];

  function finish() { setMode(null); onDone(); }

  const distressedTargets = findDistressedTargets(state);
  /* Every distressed structure in the bank is offered, not only the ones you happen
     to hold a matching card for. Taking one over as it stands needs no card at all -
     including the one you sold yourself last quarter - and filtering on the hand made
     that button unreachable unless you also had a renovation card for the same shell. */
  const renoOptions = distressedTargets.map((db) => ({ db, bps: human.hand.filter((bp) => renovationEligible(db, bp)) }));
  const ownedPlots = Object.entries(state.board.owner).filter(([k, v]) => v === human.id).map(([k]) => k);
  const unownedPlots = Object.keys(state.board.graph).filter((k) => !(k in state.board.owner));
  const upgradable = activeBiz(human).filter((b) => !b.upgraded);
  const megacorpMatch = bestMegacorpMatch(activeBiz(human), state.megacorpPool);

  return (
    <div className="rounded-lg p-3 space-y-2" style={{ backgroundColor: "#eef6ff", border: "1px solid #749dc4" }}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold" style={{ color: "#2c455d" }}>{t("Your turn — {0}", label)}</span>
        <span className="text-[10px] font-mono text-gray-400">{t(entry.actionsRemaining > 1 ? "{0} actions left this track" : "{0} action left this track", entry.actionsRemaining)}</span>
      </div>

      {entry.track === "raise_capital" && mode === null && (
        <div className="flex gap-2">
          <button onClick={() => { if (NET) return NET.send("act", { type: "loan" }); doLoan(state, human, log); finish(); }} disabled={discsFree(state, human) <= 0}
            className="text-xs font-semibold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>{t("Take Loan (+$20, +1 disc)")}</button>
          {/* The teaching game keeps one action per track. A button the engine
              would refuse is worse than no button: it reads as a bug. */}
          {!isBeginner(state) && (
            <button onClick={() => setMode("sell")} className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>{t("Sell for cash")}</button>
          )}
        </div>
      )}
      {entry.track === "raise_capital" && mode === "sell" && (
        <div className="space-y-2">
          <div className="text-[10px] text-gray-400">{t("Hand BPs (${0} / ${1} / ${2} by level):", BP_SELL_PRICE[1], BP_SELL_PRICE[2], BP_SELL_PRICE[3])}</div>
          <div className="flex flex-wrap gap-2">
            {human.hand.map((bp, i) => (
              <button key={i} onClick={() => { if (NET) return NET.send("act", { type: "sellBP", index: i }); doSellBP(state, human, bp, log); finish(); }} className="text-[10px] px-2 py-1 rounded" style={{ backgroundColor: "#f5f5f8", border: `1px solid ${IND_COLOR[bp.ind]}55`, color: "#1d1f20" }}>
                {t(bp.name)} <span style={{ color: "#b3261a" }}>${BP_SELL_PRICE[bp.lvl] || 4}</span>
              </button>
            ))}
          </div>
          <div className="text-[10px] text-gray-400">{t("Businesses:")}</div>
          <div className="flex flex-wrap gap-2">
            {activeBiz(human).map((b) => (
              <button key={b.id} onClick={() => { if (NET) return NET.send("act", { type: "sellCompany", bizId: b.id }); doSellCompany(state, human, b, log); finish(); }} className="text-[10px] px-2 py-1 rounded" style={{ backgroundColor: "#f5f5f8", border: `1px solid ${IND_COLOR[b.bp.ind]}55`, color: "#1d1f20" }}>
                {t(b.bp.name)} <span style={{ color: "#b3261a" }}>${b.upgraded ? bizSetup(b) : Math.floor(bizSetup(b) / 2)}</span>
              </button>
            ))}
          </div>
          <div className="text-[10px] text-gray-400">{t("Owned plots (value = printed road price, +$1 per occupied plot touching it, +$1 if adjacent to an LH):")}</div>
          <div className="flex flex-wrap gap-2">
            {ownedPlots.length ? ownedPlots.map((pk) => (
              <button key={pk} onClick={() => { if (NET) return NET.send("act", { type: "sellPlot", plot: pk }); doSellPlot(state, human, pk, log); finish(); }} className="text-[10px] px-2 py-1 rounded" style={{ backgroundColor: "#f5f5f8", border: "1px solid #c9c9cc55", color: "#1d1f20" }}>
                {plotLabel(state.board, pk)} <span style={{ color: "#b3261a" }}>${plotValue(state, pk)}</span>
              </button>
            )) : <span className="text-[10px] text-gray-600 italic">{t("None owned.")}</span>}
          </div>
          <button onClick={() => setMode(null)} className="text-[10px] text-gray-500 underline">{t("back")}</button>
        </div>
      )}

      {entry.track === "ma" && mode === null && (
        <div className="flex gap-2">
          <button onClick={() => setMode("launch")} className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>{t("Launch")}</button>
          {!isBeginner(state) && (
            <button onClick={() => setMode("buy")} className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>{t("Buy")}</button>
          )}
        </div>
      )}
      {entry.track === "ma" && mode === "launch" && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {human.hand.map((bp, i) => (
              <BPCard key={i} state={state} bp={bp} player={human} disabled={!canLaunchMore(human) || human.cash < bp.setup || !!launchBlockedReason(state, human, bp)} onClick={() => onStartLaunch(bp)} small />
            ))}
            {!human.hand.length && <span className="text-xs text-gray-500 italic">{t("Hand is empty.")}</span>}
          </div>
          {(() => {
            const why = !canLaunchMore(human) ? t("all {0} of your company slots are taken (a Megacorp HQ holds one)", companySlotsFor(human))
              : discsFree(state, human) <= 0 ? t("all {0} of your discs are committed", discsPerPlayer(state)) : null;
            if (why) return <div className="text-[9px]" style={{ color: "#b3261a" }}>{t("Can't launch: {0}.", why)}</div>;
            return human.hand.filter((bp) => bp.ind === "RE" && human.cash >= bp.setup && launchBlockedReason(state, human, bp)).map((bp, i) => (
              <div key={i} className="text-[9px]" style={{ color: "#b3261a" }}>{t(bp.name)}: {msgText(launchBlockedReason(state, human, bp))}</div>));
          })()}
          <div className="text-[9px] text-gray-500">{t("Pick a BP, then click its plot(s) on the board — owned, unoccupied plots only. Horizontal industries at level 2+ need a connected cluster.")}</div>
          <button onClick={() => setMode(null)} className="text-[10px] text-gray-500 underline">{t("back")}</button>
        </div>
      )}
      {entry.track === "ma" && mode === "buy" && (
        <div className="space-y-2">
          <div className="text-[10px] text-gray-400">
            {t("Take over a distressed structure from the bank — including one you sold yourself.")}{" "}
            <b>{t("Buy it as it stands")}</b>{" "}
            {t("for what the bank paid for it, keeping its Blueprint and level, or")}{" "}
            <b>{t("renovate it")}</b>{" "}
            {t("with a card from your hand for half that card’s setup. Location matters, since renovating changes industry. A renovation card must match the shell’s level - any industry, any shape - and the company keeps the shell’s footprint:")}
          </div>
          <div className="text-[9px] text-gray-500">
            {t("Buying as it stands scores no EP and moves no prices — it is the same company, already scored and already in the market. A renovation is a new business: it scores its levels, moves the market, and sends the old Blueprint to the bottom of its own deck. Either way, a first company in an industry still pays the entry bonus.")}
          </div>
          <div className="flex flex-col gap-1.5">
            {renoOptions.length ? renoOptions.map(({ db, bps }) => {
              const locs = [...new Set(db.footprint.map((pk) => state.board.tiles[`${state.board.cellOf[pk].r},${state.board.cellOf[pk].c}`]))];
              const nearLH = db.footprint.some((pk) => plotHasLH(state.board, pk));
              return (
                <div key={db.id} className="rounded p-1.5" style={{ backgroundColor: "#f5f5f8", border: "1px solid #c9c9cc55" }}>
                  <div className="text-[9px] text-gray-500 mb-1">
                    {t("Was {0} L{1} — {2} ({3})", db.bp.ind, db.level, locs.join("+"),
                       t(db.footprint.length > 1 ? "{0} plots" : "{0} plot", db.footprint.length))}
                    {nearLH ? " \u00b7 " + t("near a Logistic Hub") : ""}
                    {human.businesses.includes(db) && <span style={{ color: "#416180" }}> {t("· yours before you sold it")}</span>}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {/* take it over exactly as it stands, keeping its Blueprint and level */}
                    <button disabled={!canReclaim(state, human, db)}
                      onClick={() => guardSpend(reclaimCost(db), bizPotBill(state, db), t("Buying back {0}", t(db.bp.name)), () => { const n = branchesToReclaim(state, db);
                        if (n) return onStartBranch({ home: db.footprint, standing: [], need: n, name: t(db.bp.name), act: { type: "reclaim", bizId: db.id } });
                        if (NET) return NET.send("act", { type: "reclaim", bizId: db.id }); doReclaim(state, human, db, log); finish(); })}
                      className="text-[10px] px-2 py-1 rounded disabled:opacity-30"
                      style={{ backgroundColor: "#e9f0f6", border: `1px solid ${IND_COLOR[db.bp.ind]}`, color: "#1d1f20" }}>
                      {t("Buy as-is:")} {t(db.bp.name)} <span style={{ color: "#416180" }}>${reclaimCost(db)}</span>
                    </button>
                    {bps.map((bp, i) => (
                      <button key={i} disabled={!shellBranches(state, human, db, branchesToLaunch(state, bp))} onClick={() => guardSpend(Math.floor(bp.setup / 2), cardPotBill(state, bp), t("Renovating into {0}", t(bp.name)), () => { const n = branchesToLaunch(state, bp);
                        if (n) { if (shellBranches(state, human, db, n)) onStartBranch({ home: db.footprint, standing: [], need: n, name: t(bp.name), act: { type: "renovate", bizId: db.id, index: human.hand.indexOf(bp) } }); return; }
                        if (NET) return NET.send("act", { type: "renovate", bizId: db.id, index: human.hand.indexOf(bp) }); doRenovate(state, human, db, bp, log); finish(); })} className="text-[10px] px-2 py-1 rounded" style={{ backgroundColor: "#f5f5f8", border: `1px solid ${IND_COLOR[bp.ind]}55`, color: "#1d1f20" }}>
                        {t("Renovate into")} {t(bp.name)} <span style={{ color: "#1f6f9c" }}>${Math.floor(bp.setup / 2)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            }) : <span className="text-[10px] text-gray-600 italic">{t("Nothing distressed in the bank right now.")}</span>}
          </div>
          <div className="text-[10px] text-gray-400">
            {t("Buy a plot ({0}):", unownedPlots.length
              ? `$${Math.min(...unownedPlots.map((pk) => plotValue(state, pk)))}\u2013$${Math.max(...unownedPlots.map((pk) => plotValue(state, pk)))}`
              : t("none left"))}
          </div>
          {(() => {
            const noDiscs = discsFree(state, human) <= 0;
            const cheapest = unownedPlots.length ? Math.min(...unownedPlots.map((pk) => plotValue(state, pk))) : 0;
            const tooPoor = unownedPlots.length > 0 && human.cash < cheapest;
            const blocked = !unownedPlots.length ? t("no unowned plots left")
              : noDiscs ? t("all {0} of your discs are committed", discsPerPlayer(state))
              : tooPoor ? t("cheapest plot costs ${0}, you have ${1}", cheapest, Math.round(human.cash))
              : null;
            return (
              <>
                <button onClick={() => onStartBuy()} disabled={!!blocked}
                  className="text-[10px] px-2 py-1 rounded disabled:opacity-30" style={{ backgroundColor: "#f5f5f8", border: "1px solid #c9c9cc55", color: "#1d1f20" }}>
                  {t("Pick a plot to buy ({0} available)", unownedPlots.length)}
                </button>
                {blocked && <div className="text-[9px] mt-0.5" style={{ color: "#b3261a" }}>{t("Can't buy: {0}.", blocked)}</div>}
              </>
            );
          })()}
          <button onClick={() => setMode(null)} className="text-[10px] text-gray-500 underline block">{t("back")}</button>
        </div>
      )}

      {entry.track === "rd" && mode === null && (
        <div className="flex gap-2">
          <button onClick={() => setMode("research")} disabled={human.hand.length >= 5} className="text-xs font-semibold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>{t("Research (choose a deck)")}</button>
          {!isBeginner(state) && (
            <button onClick={() => setMode("upgrade")} className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>{t("Upgrade")}</button>
          )}
        </div>
      )}
      {entry.track === "rd" && mode === "research" && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {INDUSTRIES.map((ind) => {
              const deck = state.decks[ind];
              const top = deck && deck[0];
              return (
                <button key={ind} onClick={() => { if (NET) return NET.send("act", { type: "research", ind }); doDraw(state, human, ind, log); finish(); }} disabled={!top}
                  className="text-left rounded-md p-2 disabled:opacity-30" style={{ backgroundColor: "#f5f5f8", border: `1px solid ${IND_COLOR[ind]}55`, width: 118 }}>
                  <div className="flex items-center justify-between mb-1">
                    <Chip color={IND_COLOR[ind]}>{ind}</Chip>
                    <span className="text-[9px] font-mono text-gray-500">{t("{0} left", deck ? deck.length : 0)}</span>
                  </div>
                  {top ? (
                    <>
                      <div className="text-[10px] font-semibold text-gray-200 leading-tight" style={{ minHeight: 22 }}>{t(top.name)}</div>
                      <div className="text-[9px] font-mono text-gray-500">{t("Lvl {0} · ${1}", top.lvl, top.setup)}</div>
                    </>
                  ) : <div className="text-[9px] text-gray-600 italic">{t("Empty")}</div>}
                </button>
              );
            })}
          </div>
          <button onClick={() => setMode(null)} className="text-[10px] text-gray-500 underline">{t("back")}</button>
        </div>
      )}
      {entry.track === "rd" && mode === "upgrade" && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {upgradable.length ? upgradable.map((b) => {
              const why = upgradeBlockedReason(state, human, b);
              return (
                <div key={b.id} style={{ width: 170 }}>
                  <button disabled={!!why}
                    onClick={() => {
                      /* More than one place the new wing or storey could go: ask, the
                         same as launching does. One or none: the engine's answer is the
                         only answer, so take it without the ceremony. */
                      if (branchesToUpgrade(state, b)) {
                        return guardSpend(bizSetup(b), bizPotBill(state, { ...b, upgraded: true, level: b.level + 1 }) - bizPotBill(state, b), t("Upgrading {0}", t(b.bp.name)),
                          () => onStartBranch({ home: b.footprint, standing: branchPlotsOf(state.board, b), need: 1, name: t(b.bp.name), act: { type: "upgrade", bizId: b.id } }));
                      }
                      const opts = growOptions(state, human, b).filter((o) => !hubMove || o.plot !== hubMove.to);
                      if (!opts.length) return;
                      if (opts.length > 1 || (opts[0] && opts[0].closed)) return onStartGrow(b, opts);
                      const one = opts[0] || {};
                      guardSpend(bizSetup(b), bizPotBill(state, { ...b, upgraded: true, level: b.level + 1 }) - bizPotBill(state, b), t("Upgrading {0}", t(b.bp.name)), () => {
                        if (NET) return NET.send("act", { type: "upgrade", bizId: b.id, plot: one.plot, dir: one.dir, hub: hubMove || undefined });
                        const ok = doUpgrade(state, human, b, rng, log, one.plot, one.dir, undefined, hubMove || undefined); if (ok) finish();
                      });
                    }}
                    className="text-[10px] px-2 py-1 rounded w-full text-left disabled:opacity-30"
                    style={{ backgroundColor: "#f5f5f8", border: `1px solid ${IND_COLOR[b.bp.ind]}55`, color: "#1d1f20" }}>
                    {t(b.bp.name)} <span className="text-gray-500">L{b.level}&rarr;{b.level + 1}</span> <span style={{ color: "#1f6f9c" }}>${bizSetup(b)}</span>
                  </button>
                  {why && <div className="text-[9px] mt-0.5" style={{ color: "#b3261a" }}>{msgText(why)}</div>}
                </div>
              );
            }) : <span className="text-[10px] text-gray-600 italic">{t("Nothing eligible to upgrade.")}</span>}
          </div>
          {canMoveHub(state, human) && (
            <div className="flex items-center gap-2 flex-wrap">
              <button onClick={() => onMoveHub(false)} className="text-[10px] px-2 py-1 rounded" style={{ backgroundColor: "#e9f0f6", border: `1px solid ${IND_COLOR.HC}`, color: "#1d1f20" }}>
                {hubMove ? t("Hub moves: {0} to {1}", plotLabel(state.board, hubMove.from), plotLabel(state.board, hubMove.to)) : t("Also move a Logistic Hub with this upgrade")}
              </button>
              {hubMove && <button onClick={() => onMoveHub(true)} className="text-[10px] text-gray-500 underline">{t("leave it")}</button>}
            </div>
          )}
          <button onClick={() => setMode(null)} className="text-[10px] text-gray-500 underline">{t("back")}</button>
        </div>
      )}

      {entry.track === "board_meeting" && mode !== "hq" && (() => {
        const blocked = goPublicBlockedReason(state, human);
        return (
        <div>
          <div className="flex gap-2 flex-wrap">
            {/* No Megacorps in the teaching game, so Board Meeting is
                REPOSITION alone - which is why the track survives at all: first
                in turn order places workers first and places the hub. */}
            {!isBeginner(state) && (
            <button disabled={!!blocked}
              /* Always ask which company keeps the building. This used to be
                 gated on `state.ipoTileClaimed`, so the FIRST player to go
                 public - the one the IPO tile is waiting for - had the engine's
                 pickHQ choose for them and never saw the screen. Whether
                 somebody already took the IPO tile has nothing to do with whose
                 building this is. */
              onClick={() => { if (megacorpMatch) return setMode("hq"); if (NET) return NET.send("act", { type: "megacorp" }); claimMegacorp(state, human, log); finish(); }}
              className="text-xs font-semibold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>
              {megacorpMatch
                ? t("Go Public — form \"{0}\" (+{1} EP{2})", t(megacorpMatch.tile[0]), megacorpMatch.tile[2], !state.ipoTileClaimed ? " + " + t("IPO tile") : "")
                : t("Go Public")}
            </button>
            )}
            <button onClick={() => { if (NET) return NET.send("act", { type: "reposition" }); doReposition(state, human, log); finish(); }} className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>{t("Reposition (become 1st)")}</button>
          </div>
          {blocked && <div className="text-[10px] mt-1" style={{ color: "#b3261a" }}>{t("Can’t go public: {0}. Reposition is your only option this turn.", msgText(blocked))}</div>}
        </div>
        );
      })()}
      {entry.track === "board_meeting" && mode === "hq" && megacorpMatch && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold" style={{ color: "#2c455d" }}>
            {t("Choose the HQ for “{0}”", t(megacorpMatch.tile[0]))}
          </div>
          <div className="text-[10px] text-gray-400">
            {t("The company you pick keeps its building and your disc, gains a Megacorp block, and returns its BP to its industry deck. It stops trading but keeps drawing its industry’s pot share and banks EP equal to that industry’s price divided by the tile’s tier every quarter — and it pays {0} EP a quarter to every RIVAL company standing beside it, so pick a quiet corner. It also counts as a Logistic Hub for anything built beside it, whoever owns it, as long as its ground stays owned. You pay its ground rent from pocket, and it collects nothing at all if you sell the land under it. The other {1} go to the bank as Distressed Assets.",
               MEGACORP_TITHE_EP, megacorpMatch.have.length - 1)}
          </div>
          <div className="flex flex-wrap gap-2">
            {megacorpMatch.have.map((b) => {
              /* What the building will cost its owner every quarter: the tithe goes to
                 every RIVAL company standing beside it. This line used to print the old
                 end-of-game neighbour award through a constant that left with that rule,
                 and the ReferenceError blanked the whole page for anyone with a match
                 who pressed Go Public. */
              const rivals = hqRivalNeighbours(state, human, b);
              /* The brand banks its industry's price DIVIDED BY THE TILE'S TIER,
                 rounded down. This card used to print the undivided price, which
                 is not what the company would earn and can rank the choices
                 wrongly: on a tier 2 tile a $7 good and a $6 good both pay 3. */
              const tier = tierOfTile(megacorpMatch.tile);
              const perQ = brandEPFor(price(state.pm, b.bp.ind), tier);
              return (
                <button key={b.id} onClick={() => { if (NET) return NET.send("act", { type: "megacorp", hqId: b.id }); claimMegacorp(state, human, log, b); finish(); }}
                  className="text-left rounded-md p-2" style={{ backgroundColor: "#f5f5f8", border: `1px solid ${IND_COLOR[b.bp.ind]}77`, width: 150 }}>
                  <div className="flex items-center justify-between mb-0.5">
                    <Chip color={IND_COLOR[b.bp.ind]}>{b.bp.ind}</Chip>
                    <span className="text-[10px] font-mono text-gray-400">L{b.level}</span>
                  </div>
                  <div className="text-[10px] font-semibold text-gray-100 leading-tight">{t(b.bp.name)}</div>
                  <div className="text-[9px] font-mono mt-0.5" style={{ color: perQ ? "#416180" : "#5d5d60" }}>
                    {t("{0} EP/quarter", perQ)}{tier > 1 ? ` ($${price(state.pm, b.bp.ind)} ÷ ${tier})` : ""}
                  </div>
                  <div className="text-[9px] font-mono" style={{ color: rivals ? "#b3261a" : "#5d5d60" }}>
                    {t(rivals === 1 ? "{0} rival neighbour" : "{0} rival neighbours", rivals)}
                    {rivals ? " " + t("(−{0} EP a quarter)", rivals * MEGACORP_TITHE_EP) : " " + t("(no tithe)")}
                  </div>
                  {!perQ && (
                    <div className="text-[9px]" style={{ color: "#8a6500" }}>
                      {t("banks nothing until {0} reaches ${1}", b.bp.ind, tier)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          <button onClick={() => setMode(null)} className="text-[10px] text-gray-500 underline">{t("back")}</button>
        </div>
      )}

      <button onClick={() => { if (NET) return NET.send("act", { type: "pass" }); finish(); }} className="text-[10px] text-gray-500 underline">{t("Pass this action")}</button>
    </div>
  );
}

/* ---------------- Animated diagrams ----------------
   Small inline SVGs. They loop with CSS so the idea is shown, not just described:
   a supply-chain loop that lights up in sequence, price markers sliding in opposite
   directions, and workers resolving right-to-left. */

const TUT_CSS = `
@keyframes tutFlow { 0%,100% { opacity:.25 } 40% { opacity:1 } }
@keyframes tutSlideL { 0%,100% { transform:translateX(0) } 50% { transform:translateX(-26px) } }
@keyframes tutSlideR { 0%,100% { transform:translateX(0) } 50% { transform:translateX(26px) } }
@keyframes tutPop { 0%,100% { transform:scale(1); opacity:.35 } 50% { transform:scale(1.18); opacity:1 } }
@keyframes tutPulse { 0%,100% { box-shadow:0 0 0 3px rgba(89,128,166,.9), 0 0 0 9999px rgba(29,31,32,.5) }
                      50%     { box-shadow:0 0 0 7px rgba(89,128,166,.45), 0 0 0 9999px rgba(29,31,32,.5) } }
.tut-spot { position:fixed; border-radius:8px; pointer-events:none; z-index:10000;
            animation:tutPulse 1.8s ease-in-out infinite; transition:all .35s ease; }
`;

/* Who buys from whom, read off the cards rather than drawn from memory.

   This used to draw a six-industry RING - UT to HO to MA to HC to RE to TE and back -
   which the game has never been, and the picture went on saying so after the words
   beside it were corrected. Every industry buys from three others. Eighteen lines are
   a hairball if you draw them all at equal weight, so they all sit faintly and one
   industry's three light up at a time: the claim being made is "three each", and that
   is what you see, six times over. */
const SUPPLY_EDGES = (() => {
  const buys = {};
  for (const bp of BP_DATA) {
    const set = (buys[bp.ind] = buys[bp.ind] || new Set());
    (bp.deps || []).forEach((d) => set.add(d.ind));
  }
  return buys;
})();

function ArtChain() {                       // the six industries feeding each other
  const ring = ["UT", "HO", "MA", "HC", "RE", "TE"];
  const R = 42, cx = 100, cy = 52;
  const at = (ind) => {
    const i = ring.indexOf(ind);
    const a = (i / 6) * 2 * Math.PI - Math.PI / 2;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) * 0.62 };
  };
  return (
    <svg viewBox="0 0 200 104" style={{ width: "100%", height: 104 }}>
      {ring.flatMap((ind, i) => [...(SUPPLY_EDGES[ind] || [])].map((dep) => {
        const a = at(ind), b = at(dep);
        return <line key={ind + dep} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
          stroke={IND_COLOR[ind]} strokeWidth="1.2" opacity="0.18"
          style={{ animation: `tutFlow 6s linear ${i}s infinite` }} />;
      }))}
      {ring.map((ind, i) => {
        const a = (i / 6) * 2 * Math.PI - Math.PI / 2;
        const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a) * 0.62;
        return (
          <g key={ind} style={{ animation: `tutFlow 3s linear ${i * 0.5}s infinite` }}>
            <circle cx={x} cy={y} r="12" fill={IND_COLOR[ind]} />
            <text x={x} y={y + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">{ind}</text>
          </g>
        );
      })}
    </svg>
  );
}

function ArtPrices() {                      // build your own -> down; pay a supplier -> up
  return (
    <svg viewBox="0 0 200 92" style={{ width: "100%", height: 92 }}>
      <text x="6" y="16" fontSize="8" fill="#5d5d60">{t("you build Retail")}</text>
      <line x1="6" y1="26" x2="194" y2="26" stroke="#d4d4d7" strokeWidth="1" />
      <g style={{ animation: "tutSlideL 3s ease-in-out infinite" }}>
        <rect x="96" y="19" width="14" height="14" rx="2" fill={IND_COLOR.RE} />
        <text x="103" y="30" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff">RE</text>
      </g>
      <text x="6" y="46" fontSize="7" fill="#b3261a">{t("price falls — more supply")}</text>

      <text x="6" y="66" fontSize="8" fill="#5d5d60">{t("its supplier is paid")}</text>
      <line x1="6" y1="76" x2="194" y2="76" stroke="#d4d4d7" strokeWidth="1" />
      <g style={{ animation: "tutSlideR 3s ease-in-out infinite" }}>
        <rect x="96" y="69" width="14" height="14" rx="2" fill={IND_COLOR.TE} />
        <text x="103" y="80" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff">TE</text>
      </g>
      <text x="112" y="92" fontSize="7" fill="#597ea3">{t("price rises — more demand")}</text>
    </svg>
  );
}

function ArtFilo() {                        // placed left to right, resolved right to left
  return (
    <svg viewBox="0 0 200 84" style={{ width: "100%", height: 84 }}>
      <text x="6" y="12" fontSize="7.5" fill="#5d5d60">{t("placed left to right")}</text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={14 + i * 44} y={22} width="34" height="24" rx="3"
            fill="#f5f5f8" stroke="#b7b7ba" />
          <text x={31 + i * 44} y={38} textAnchor="middle" fontSize="9" fill="#5d5d60">{i + 1}</text>
        </g>
      ))}
      {[3, 2, 1, 0].map((i, k) => (
        <circle key={i} cx={31 + i * 44} cy={58} r="4" fill="#597ea3"
          style={{ animation: `tutPop 2.4s ease-in-out ${k * 0.5}s infinite` }} />
      ))}
      <text x="6" y="80" fontSize="7.5" fill="#597ea3">{t("resolved right to left — last in acts first")}</text>
    </svg>
  );
}

/* Horizontal spreads across plots, vertical stacks on one. The single most important
   thing the interface never said: the rulebook has it, the printed cards have it, and
   the online game mentioned it once, in nine-point grey, inside the launch panel -
   where you are already committed. A player who has not been told reads "2 PLOTS" on
   a card as decoration.

   Both sides are drawn from SCALING rather than a list typed here, so an industry that
   changes which way it grows changes this picture too. */
function ArtScaling() {
  const H = INDUSTRIES.filter((i) => SCALING[i] === "H");
  const V = INDUSTRIES.filter((i) => SCALING[i] === "V");
  const plot = (x, y, fill, stroke, extra = {}) => (
    <rect x={x} y={y} width="17" height="17" rx="2" fill={fill} stroke={stroke} strokeWidth="1" {...extra} />
  );
  const GRID = "#c9c9cc", EMPTY = "#f5f5f8";
  return (
    <svg viewBox="0 0 200 104" style={{ width: "100%", height: 104 }}>
      {/* --- horizontal: one storey on each of three plots --- */}
      <text x="6" y="10" fontSize="7.5" fontWeight="700" fill="#0e7c93">{t("HORIZONTAL")}</text>
      <text x="6" y="19" fontSize="6.5" fill="#5d5d60">{H.join(" \u00b7 ")}</text>
      {[0, 1, 2, 3].map((i) => plot(6 + (i % 2) * 19, 26 + Math.floor(i / 2) * 19, EMPTY, GRID))}
      {plot(6, 26, "#0e7c93", "#0e7c93")}
      {plot(25, 26, "#1b8fb3", "#1b8fb3")}
      {/* the upgrade takes one more plot beside it */}
      {plot(6, 45, "#1b8fb3", "#1b8fb3", { opacity: 0.55,
        style: { animation: "tutPop 3s ease-in-out infinite" } })}
      <text x="50" y="36" fontSize="6.5" fill="#5d5d60">{t("a level 2 card")}</text>
      <text x="50" y="45" fontSize="6.5" fill="#5d5d60">{t("needs 2 plots;")}</text>
      <text x="50" y="54" fontSize="6.5" fill="#0e7c93">{t("upgrading takes")}</text>
      <text x="50" y="63" fontSize="6.5" fill="#0e7c93">{t("a 3rd beside it")}</text>

      {/* --- vertical: every storey on one plot --- */}
      <text x="112" y="10" fontSize="7.5" fontWeight="700" fill="#b86e00">{t("VERTICAL")}</text>
      <text x="112" y="19" fontSize="6.5" fill="#5d5d60">{V.join(" \u00b7 ")}</text>
      {[0, 1, 2, 3].map((i) => plot(112 + (i % 2) * 19, 26 + Math.floor(i / 2) * 19, EMPTY, GRID))}
      {plot(112, 45, "#b86e00", "#b86e00")}
      {/* storeys stacked above the same plot */}
      <rect x="114" y="38" width="13" height="5" rx="1" fill="#b86e00" opacity="0.8" />
      <rect x="116" y="31" width="9" height="5" rx="1" fill="#b86e00" opacity="0.55"
        style={{ animation: "tutPop 3s ease-in-out infinite" }} />
      <text x="152" y="36" fontSize="6.5" fill="#5d5d60">{t("any level fits")}</text>
      <text x="152" y="45" fontSize="6.5" fill="#5d5d60">{t("on 1 plot;")}</text>
      <text x="152" y="54" fontSize="6.5" fill="#b86e00">{t("upgrading")}</text>
      <text x="152" y="63" fontSize="6.5" fill="#b86e00">{t("adds a storey")}</text>

      {/* Two short lines: this box is 200 units wide and the first draft ran off
          the end of it on both. */}
      <text x="6" y="82" fontSize="6.5" fill="#5d5d60">
        {t("Ground rent: $1 a floor for every full ${0} the plot is worth, to whoever owns it.", TRIAL_RENT_STEP)}
      </text>
      <text x="6" y="93" fontSize="6.5" fill="#5d5d60">
        {t("Spreading splits it between plots; stacking piles it on one.")}
      </text>
    </svg>
  );
}

function ArtMegacorp() {
  /* A headquarters with three companies touching it: one of its owner's, two rivals'.
     The rivals each draw the tithe off it every quarter; the owner's own building is
     paid and charged in the same breath and nets nothing. Every figure here is read
     off the engine - the rate, and how many Megacorps call the final quarter - so the
     picture cannot go on saying the old rule after the rule moves, which is what the
     scoring picture did for a week. */
  const plot = (x, y, fill, stroke, extra = {}) => (
    <rect x={x} y={y} width="17" height="17" rx="2" fill={fill} stroke={stroke} strokeWidth="1" {...extra} />
  );
  const GRID = "#c9c9cc", EMPTY = "#f5f5f8", HQ = "#e8930c", RIVAL = "#1b8fb3";
  const flow = (i) => ({ style: { animation: `tutFlow 3s linear ${i * 0.5}s infinite` } });
  return (
    <svg viewBox="0 0 200 104" style={{ width: "100%", height: 104 }}>
      {/* a 3x3 district with the headquarters in the middle */}
      {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => plot(8 + c * 19, 14 + r * 19, EMPTY, GRID)))}
      {plot(27, 33, HQ, HQ)}
      <text x="35.5" y="44.5" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#ffffff">HQ</text>
      {/* the owner's own company: paid and charged, nets nothing */}
      {plot(8, 33, HQ, HQ, { opacity: 0.55 })}
      <text x="16.5" y="44.5" textAnchor="middle" fontSize="6" fill="#ffffff">0</text>
      {/* two rivals, each taking the tithe every quarter */}
      {plot(27, 14, RIVAL, RIVAL)}
      {plot(46, 33, RIVAL, RIVAL)}
      <text x="35.5" y="25.5" textAnchor="middle" fontSize="6" fontWeight="700" fill="#ffffff">+{MEGACORP_TITHE_EP}</text>
      <text x="54.5" y="44.5" textAnchor="middle" fontSize="6" fontWeight="700" fill="#ffffff">+{MEGACORP_TITHE_EP}</text>
      {/* the EP leaving the headquarters, one pulse per rival */}
      <text x="35.5" y="31" textAnchor="middle" fontSize="6" fontWeight="700" fill={RIVAL} {...flow(0)}>↑</text>
      <text x="45" y="43" fontSize="6" fontWeight="700" fill={RIVAL} {...flow(1)}>→</text>
      {/* Kept short: these sit under the grid, and the right-hand column starts at
          x=76, so anything wider than about twenty characters runs into it. */}
      <text x="8" y="80" fontSize="6.5" fill={HQ}>{t("yours beside it: 0")}</text>
      <text x="8" y="89" fontSize="6.5" fill={RIVAL}>{t("each rival: −{0} EP", MEGACORP_TITHE_EP)}</text>

      {/* what it earns and what it ends */}
      <text x="76" y="20" fontSize="7.5" fontWeight="700" fill="#1d1f20">{t("GOING PUBLIC")}</text>
      <text x="76" y="31" fontSize="6.5" fill="#5d5d60">{t("Tile: {0}–{1} EP at once", MEGACORP_EP.lo, MEGACORP_EP.hi)}</text>
      <text x="76" y="40" fontSize="6.5" fill="#5d5d60">{t("then price ÷ tier, every quarter")}</text>
      <text x="76" y="53" fontSize="6.5" fill={RIVAL}>{t("Every rival company touching")}</text>
      <text x="76" y="62" fontSize="6.5" fill={RIVAL}>{t("it takes {0} EP a quarter off you", MEGACORP_TITHE_EP)}</text>
      <text x="76" y="75" fontSize="6.5" fill="#5d5d60">{t("A player's {0}nd Megacorp calls", MEGACORPS_TO_END)}</text>
      <text x="76" y="84" fontSize="6.5" fill="#5d5d60">{t("the final quarter for everybody")}</text>
    </svg>
  );
}

function ArtScoring() {
  /* Read off the same constants the bullets beside this do. Every number here was
     wrong - 5, 1-at-year-end, 10 and $10 against an engine paying 3, 2 immediately,
     5 and $50 - and it stayed wrong after the words were fixed, because a picture is
     not something anybody thinks to re-read. */
  const bars = [[`${INDUSTRY_DEBUT_EP} EP`, t("new industry"), "#416180", 78],
                [`${TUT_LEVEL_EP} EP`, t("per company level"), "#1b8fb3", 46],
                [`${LAND_AWARD.sole}\u2013${LAND_AWARD_LARGE.sole} EP`, t("most land"), "#b08400", 62],
                ["1 EP", t("per ${0} left", CASH_PER_EP), "#73489a", 30]];
  return (
    <svg viewBox="0 0 200 96" style={{ width: "100%", height: 96 }}>
      {bars.map(([amt, label, col, w], i) => (
        <g key={i} style={{ animation: `tutFlow 3.2s linear ${i * 0.4}s infinite` }}>
          <rect x="52" y={8 + i * 22} width={w} height="12" rx="2" fill={col} opacity="0.85" />
          <text x="48" y={18 + i * 22} textAnchor="end" fontSize="8" fontWeight="700" fill="#1d1f20">{amt}</text>
          <text x={58 + w} y={18 + i * 22} fontSize="7" fill="#5d5d60">{label}</text>
        </g>
      ))}
    </svg>
  );
}

/* ---------------- Tutorial ----------------
   Each step may name a `target`, a data-tut region on screen. When that region exists
   the rest of the interface dims and the region is ringed, so the explanation is
   attached to the thing it describes rather than floating free. */
/* The numbers in the tutorial are DERIVED, not typed. Every one of them had gone
   stale: it promised 5 EP for entering an industry when the engine pays 3, 1 EP per
   company level at the following year end when it is 2 and banked immediately, and
   10 EP for the land awards when they pay 5. Interpolating them from the same
   constants the engine scores with is the only thing that stops it happening again. */

/* The supply web, read off the cards. The tutorial used to draw a six-industry RING -
   UT to HO to MA to HC to RE to TE and back - which the game has never been. Every
   industry buys from three others and sells to three others: eighteen lines, not six.
   That is the better fact anyway. A ring has an obvious upstream and downstream; a
   3-regular web means nobody is anyone's only customer OR only source. */
const SUPPLY = (() => {
  const buys = {};
  for (const bp of BP_DATA) {
    const set = (buys[bp.ind] = buys[bp.ind] || new Set());
    (bp.deps || []).forEach((d) => set.add(d.ind));
  }
  const degrees = INDUSTRIES.map((i) => (buys[i] ? buys[i].size : 0));
  return {
    lines: degrees.reduce((a, b) => a + b, 0),
    each: degrees.every((d) => d === degrees[0]) ? String(degrees[0]) : "several",
  };
})();

const MEGACORP_EP = (() => {
  const eps = MEGACORP_TILES.map((tile) => tile[2]);
  return { lo: Math.min(...eps), hi: Math.max(...eps) };
})();

/* The tutorial opens from the setup screen, where there is no game yet, so it
   asks levelEP with an empty state rather than a live one. It used to matter -
   levelEP read a variant that could double the rate - and it is kept because
   the balance probes splice that function to sweep the value. */
const TUT_LEVEL_EP = levelEP({ variants: {} });

const TUTORIAL = [
  { title: "You are building a city's economy", target: "board", art: null,
    body: "Every player is a founder. You buy land, build companies on it, and sell what they produce to the districts around them. Most Entrepreneurial Points at the end of Year 2 wins.",
    points: ["2 years of 4 quarters \u2014 8 quarters in total",
             "The board is 16 districts, each with 4 plots",
             "The rows in the middle of a district are its demand: what it will buy"] },

  { title: "Six industries that feed each other", target: "pots", art: ArtChain,
    body: "Every quarter each company pays the suppliers printed on its Blueprint one round total: $5, $10 or $15 at Level 1, by its industry, and double that with every level. Those payments are the heart of the game.",
    points: [`Every industry buys from ${SUPPLY.each} others \u2014 and sells to ${SUPPLY.each} others`,
             `${SUPPLY.lines} supply lines in all: no dead ends, and no safe corner`,
             "Your supplier bill lands in your suppliers' industry pots; ground rent goes to landlords",
             "Each pot is split evenly among that industry's companies",
             "So an industry nobody serves quietly piles up money"] },

  /* Added because a playtester asked where this was written down and the answer was
     nowhere a player would look: the launch panel says "Horizontal industries at level
     2+ need a connected cluster" in nine-point grey, once you are already committed,
     and never says WHICH industries those are. The designer had stopped seeing it. */
  { title: "Some industries spread, others stack", target: "board", art: ArtScaling,
    body: "A company's level decides how much room it needs, and half the industries need it sideways. This is the rule that decides how much land you have to buy.",
    points: [`HORIZONTAL \u2014 ${INDUSTRIES.filter((i) => SCALING[i] === "H").join(", ")}: `
             + "a level 2 card covers 2 connected plots, a level 3 covers 3",
             `VERTICAL \u2014 ${INDUSTRIES.filter((i) => SCALING[i] === "V").join(", ")}: `
             + "any level stands on a single plot",
             "You can only build on plots you already own, and they must be empty",
             "Upgrading once: a horizontal company takes another owned plot beside it, "
             + "a vertical one adds a storey where it stands",
             `Ground rent is paid by the floor to whoever owns the plot: $1 for every full $${TRIAL_RENT_STEP} the plot is worth, and never less than $1`] },

  { title: "Prices move as the city is built", target: "prices", art: ArtPrices,
    body: "Build a company and you push your own industry's price DOWN \u2014 more supply. Every supplier you now pay gets pushed UP \u2014 more demand. Each of those is a whole dollar.",
    points: [`A crowded industry can fall to $${PRICE_MIN}, too low for the better tiers on its cards`,
             `A neglected one can climb to $${PRICE_MAX}`,
             "Reading this strip is the main skill in the game"] },

  { title: "Placing workers: last in, first out", target: "tracks", art: ArtFilo,
    body: "Workers are placed left to right, but each track resolves RIGHT TO LEFT. This is the rule that catches everyone.",
    points: ["Placing early earns +1 extra action per player who joins after you",
             "But they all act before you, and may take what you wanted",
             "Placing last means acting first, with only one action"] },

  { title: "A quarter, step by step", target: "tracks", art: null,
    body: "Each of the 8 quarters runs the same three phases. Planning and Action are where you act; Closing settles everything at once and asks you only when there is a choice to make - what to sell short, where the hub goes, whether to repay a loan.",
    points: ["PLANNING \u2014 place your workers",
             "ACTION \u2014 tracks resolve and you act",
             "CLOSING \u2014 bills are paid, every company is paid its best tier, the pots are shared, a Logistic Hub is placed; years end with the land awards"] },

  { title: "Selling what you produce", target: "board", art: null,
    body: "At the close of every quarter each company is paid in one go: count the demand icons of its industry it can reach, then read the three tiers on its card. The middle and top tiers each ask for enough icons AND a market price at or above the one printed. A card writes it short: 3i+$5 means at least 3 icons and a market price of $5 or more. You collect the best tier you fully meet, and the Minimum otherwise. Nothing is multiplied and nothing is delivered.",
    points: ["A company reaches its own district, plus whatever its ability grants",
             "Logistic Hubs link districts \u2014 but Utilities and Retail can never use them",
             "More icons and a better price lift the tier: where you stand, how big you are and how crowded your industry is decide what you are paid"] },

  { title: "Your ledger", target: "ledger", art: null,
    body: "Everything you own lives here: cash, running costs, your twelve discs, your hand and your companies.",
    points: ["Twelve discs total \u2014 one per plot, one per company, one per loan",
             "Run out and you cannot buy, build or borrow",
             "The industry strip fills in as you enter each industry"] },

  { title: "Going public: Megacorps", target: "megacorps", art: ArtMegacorp,
    body: "Board Meeting takes both your workers. Merge the exact set of company levels a tile asks for and it becomes a Megacorp: big points now, a dividend every quarter, and a bill from the neighbours.",
    points: [`The tile pays ${MEGACORP_EP.lo}\u2013${MEGACORP_EP.hi} EP at once; the other merged companies go distressed and it locks one of your company slots`,
             "One company stays standing as the HQ and banks its industry's price \u00f7 the tile's tier in EP every quarter",
             `Every RIVAL company touching the HQ takes ${MEGACORP_TITHE_EP} EP a quarter off you \u2014 your own beside it cost nothing, so pick a quiet corner, and build beside theirs`,
             `The first Megacorp wins the IPO tile and a sixth slot; a player's ${MEGACORPS_TO_END}nd calls the final quarter for everybody`] },

  { title: "Winning", target: "standings", art: ArtScoring,
    body: "Score steadily rather than chasing one big move. Breadth pays early, size pays late.",
    points: [`${INDUSTRY_DEBUT_EP} EP the first time you build in each industry \u2014 paid immediately`,
             `${TUT_LEVEL_EP} EP per company level, banked the moment you build or upgrade it`,
             `${LAND_AWARD_BASE} + the player count in EP for most plots, and the same for most districts, at every year end \u2014 ${LAND_AWARD.sole} at two players up to ${LAND_AWARD_LARGE.sole} at six; a tie pays 40% of that and three or more 20%`,
             `A Megacorp is worth ${MEGACORP_EP.lo}\u2013${MEGACORP_EP.hi} EP, but eats companies and locks a slot`] },
];

function Tutorial({ onClose }) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState(null);
  const step = TUTORIAL[i];
  const last = i === TUTORIAL.length - 1;

  // find the region this step is about, if it is on screen
  useEffect(() => {
    const find = () => {
      if (!step.target) return setRect(null);
      const el = document.querySelector(`[data-tut="${step.target}"]`);
      if (!el) return setRect(null);
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return setRect(null);
      // scroll it into view if it is off screen, then measure again
      if (r.top < 0 || r.bottom > window.innerHeight) {
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        setTimeout(() => { const r2 = el.getBoundingClientRect(); setRect({ t: r2.top, l: r2.left, w: r2.width, h: r2.height }); }, 320);
        return;
      }
      setRect({ t: r.top, l: r.left, w: r.width, h: r.height });
    };
    find();
    window.addEventListener("resize", find);
    return () => window.removeEventListener("resize", find);
  }, [i]);

  // place the card clear of the highlighted region
  const card = (() => {
    const W = 380, PAD = 16;
    if (!rect) return { position: "fixed", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: "min(92vw,560px)" };
    const below = rect.t + rect.h + PAD;
    const room = window.innerHeight - below;
    const left = Math.min(Math.max(PAD, rect.l), window.innerWidth - W - PAD);
    if (room > 300) return { position: "fixed", left, top: below, width: W };
    if (rect.t > 320) return { position: "fixed", left, top: Math.max(PAD, rect.t - 320), width: W };
    return { position: "fixed", left: Math.min(window.innerWidth - W - PAD, rect.l + rect.w + PAD), top: PAD, width: W };
  })();

  const Art = step.art;
  return (
    <Floating>
      <style>{TUT_CSS}</style>
      {/* dim everything, or cut a hole around the region being explained */}
      {rect ? (
        <div className="tut-spot" style={{ top: rect.t - 4, left: rect.l - 4, width: rect.w + 8, height: rect.h + 8 }} />
      ) : (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, backgroundColor: "rgba(29,31,32,.5)" }} />
      )}
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 10001 }} />

      <div onClick={(e) => e.stopPropagation()} style={{
        ...card, zIndex: 10002, backgroundColor: "#ffffff", border: "1px solid #749dc4",
        borderRadius: 12, padding: 18, boxShadow: "0 20px 60px rgba(43,43,45,0.24)", maxHeight: "88vh", overflowY: "auto",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: "#416180" }}>
            {t("HOW TO PLAY")} &nbsp;{i + 1}/{TUTORIAL.length}
          </span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#6f6f72", fontSize: 11, cursor: "pointer" }}>{t("skip")}</button>
        </div>

        <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1d1f20", margin: "6px 0 8px" }}>{t(step.title)}</h2>

        {Art && (
          <div style={{ backgroundColor: "#fafafb", border: "1px solid #d4d4d7", borderRadius: 8, padding: 6, marginBottom: 10 }}>
            <Art />
          </div>
        )}

        <p style={{ fontSize: 12.5, lineHeight: 1.5, color: "#424244", margin: 0 }}>{t(step.body)}</p>

        <ul style={{ margin: "10px 0 0", padding: 0, listStyle: "none" }}>
          {step.points.map((pt, k) => (
            <li key={k} style={{ display: "flex", gap: 8, fontSize: 11.5, lineHeight: 1.45, color: "#5d5d60", marginBottom: 4 }}>
              <span style={{ color: "#416180", fontWeight: 700 }}>&#9679;</span><span>{t(pt)}</span>
            </li>
          ))}
        </ul>

        {rect && (
          <div style={{ fontSize: 10, color: "#416180", marginTop: 9 }}>
            {t("The highlighted area on screen is what this step is about.")}
          </div>
        )}

        <div style={{ display: "flex", gap: 4, margin: "14px 0 10px" }}>
          {TUTORIAL.map((_, k) => (
            <span key={k} onClick={() => setI(k)} style={{
              flex: 1, height: 3, borderRadius: 2, cursor: "pointer",
              backgroundColor: k <= i ? "#5980a6" : "#e7e7ea",
            }} />
          ))}
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0}
            style={{ padding: "8px 14px", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer",
              backgroundColor: "#f5f5f8", color: "#5d5d60", border: "1px solid #d4d4d7", opacity: i === 0 ? 0.35 : 1 }}>{t("Back")}</button>
          <button onClick={() => (last ? onClose() : setI((v) => v + 1))}
            style={{ flex: 1, padding: "8px 14px", borderRadius: 6, fontSize: 12, fontWeight: 700, cursor: "pointer",
              backgroundColor: "#5980a6", color: "#ffffff", border: "none" }}>{last ? t("Start playing") : t("Next")}</button>
        </div>
      </div>
    </Floating>
  );
}

/* The rulebook and the live counters sit outside the game so they are reachable
   from every screen. Online they are mounted by OnlineApp instead, which wraps
   this component - mounting them here too would show them twice. */
export default function EntrepreneursGame({ online }) {
  return (
    <>
      {!online && <SiteChrome />}
      <GameScreens online={online} />
    </>
  );
}

function GameScreens({ online }) {
  const [screen, setScreen] = useState(online ? "play" : "setup");
  const [numBots, setNumBots] = useState(3);
  const [playerName, setPlayerName] = useState(() => { try { return localStorage.getItem("entrepreneurs_name") || ""; } catch (_) { return ""; } });
  useEffect(() => { try { localStorage.setItem("entrepreneurs_name", playerName); } catch (_) {} }, [playerName]);
  /* When this page is served by the game server, the same name the online lobby
     remembers fills in here too, so the two entry points agree. Opened straight off
     the disk there is no server to ask and localStorage above is the whole story. */
  useEffect(() => {
    if (online) return;
    let stop = false;
    fetch("/api/whoami", { cache: "no-store", credentials: "same-origin" })
      .then((r) => r.json())
      .then((me) => { if (!stop && me && me.name) setPlayerName((cur) => cur || me.name); })
      .catch(() => {});
    return () => { stop = true; };
  }, [online]);
  const [localState, setLocalState] = useState(null);
  const [localLogs, setLocalLogs] = useState([]);
  // Online: state and log come from the server and are read-only here; every action is
  // dispatched through NET and comes back as a pushed state.
  const state = online ? online.state : localState;
  const logs = online ? online.logs : localLogs;
  /* Names are data, not text: they must never be run through the dictionary. */
  const playerNames = new Set((state && state.players ? state.players : []).map((p) => p.name));
  const setState = online ? (() => {}) : setLocalState;
  const setLogs = online ? (() => {}) : setLocalLogs;
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [hover, setHover] = useState(null);
  const [epHover, setEpHover] = useState(null);
  const [hubMove, setHubMove] = useState(null);   // {from, to}: a hub waiting to travel with an upgrade
  const [pickMode, setPickMode] = useState(null); // {kind:'launch', bp, nPlots, selected:[]} | {kind:'buy', selected:[]}
  /* Spending yourself under the quarter's bills is almost always a misread rather than a
     plan, and the game's answer to it is to sell your buildings at half price. So it asks
     first. {what, cash, bill, go} - go() is the purchase, held until the player says yes. */
  const [riskyConfirm, setRiskyConfirm] = useState(null);
  const [waitSecs, setWaitSecs] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  // Personas are on by default in v13: they are one line each and give every seat
  // something of its own from Quarter 1. Still switchable on the setup screen.
  const [personas, setPersonas] = useState(true);
  const [variants, setVariants] = useState(() => normaliseVariants(null));
  const [reviewing, setReviewing] = useState(false);
  const [tutorial, setTutorial] = useState(false);
  useEffect(() => {
    // open once for a first-time player, then never again unless they ask
    try {
      if (!localStorage.getItem("entrepreneurs_tutorial_seen")) setTutorial(true);
    } catch (_) {}
  }, []);
  const closeTutorial = () => {
    try { localStorage.setItem("entrepreneurs_tutorial_seen", "1"); } catch (_) {}
    setTutorial(false);
  };
  const startedAt = useRef(null);
  /* Which final quarter this player has already been told about. Keyed on the quarter
     rather than a boolean so it cannot be re-shown by a re-render, and so a rematch -
     which starts a fresh state with no finalQuarter - announces the next one properly. */
  const [ackedFinalQ, setAckedFinalQ] = useState(0);
  const rngRef = useRef(null);
  const logEndRef = useRef(null);

  // Scroll the log's own container rather than calling scrollIntoView, which walks up
  // the ancestor chain and yanks the whole page (and the board) around on every entry.
  useEffect(() => {
    const end = logEndRef.current;
    if (!end) return;
    const box = end.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [logs]);

  // A click focuses the button; when the panel re-renders and that button moves, the
  // browser scrolls to chase it and the board jumps away. Removing focus after every
  // click removes the thing it chases, which is more reliable than fighting the scroll.
  useEffect(() => {
    const onPointerUp = () => {
      const el = document.activeElement;
      if (el && typeof el.blur === "function" && el.tagName === "BUTTON") el.blur();
    };
    document.addEventListener("pointerup", onPointerUp, true);
    return () => document.removeEventListener("pointerup", onPointerUp, true);
  }, []);
  useEffect(() => {
    if (!state || state.phase !== "placingLH") return;
    /* Only the player placing the hub gets the picker. This fired for everybody at the
       table, so every plot lit up green on screens that could not click any of them
       while they waited for the first player to choose. */
    const mine = online ? (!online.spectator && whoAwaited(state) === online.seat) : true;
    if (mine && (!pickMode || pickMode.kind !== "lh")) setPickMode({ kind: "lh", selected: [] });
    if (!mine && pickMode && pickMode.kind === "lh") setPickMode(null);
  }, [state && state.phase, state && whoAwaited(state)]);

  /* Total time this match has been running.

     This used to take Date.now() when the component mounted and keep it in a
     ref, so RELOADING THE PAGE RESTARTED THE CLOCK - and in an online game no
     two players ever saw the same number, because each was timing their own
     tab. The match has one start, and it belongs to the match:

       online  the server has held room.startedAt all along and now sends it
               with every state frame, so every player and every watcher reads
               the same clock and a reload changes nothing.
       solo    a single-player game is not saved anywhere, so reloading starts a
               new game - and the clock restarting with it is correct. */
  useEffect(() => {
    if (!state || state.phase === "gameover") return;
    if (online && online.startedAt) startedAt.current = online.startedAt;
    if (startedAt.current === null) startedAt.current = Date.now();
    const tick = () => setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [state && state.phase === "gameover", online && online.startedAt]);

  // how long the table has been waiting on the same player
  const awaitedRef = useRef(null);
  useEffect(() => {
    if (!state) return;
    const a = whoAwaited(state);
    if (a !== awaitedRef.current) { awaitedRef.current = a; setWaitSecs(0); }
    const id = setInterval(() => setWaitSecs((v) => v + 1), 1000);
    return () => clearInterval(id);
  }, [state]);

  const log = useCallback((msg, pid) => {
    setLogs((L) => [...L.slice(-79), { ...logEntry(msg, pid), id: Math.random() }]);
  }, []);

  function startGame() {
    const seedNum = Math.floor(Math.random() * 1e9);
    const chosen = playerName.trim() || "You";
    try {
      fetch("/api/whoami", { method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: chosen }) }).catch(() => {});
    } catch (_) { /* offline page: nothing to tell */ }
    const s = initGame(numBots, seedNum, [chosen], undefined, personas, variants);
    rngRef.current = mulberry32(seedNum + 777);
    setLogs([]);
    const seat = s.turnOrder.indexOf(0) + 1;
    /* The ordinal and the plural are whole words, so another language can
       replace them rather than being handed an English suffix to glue on. */
    const ord = seat === 1 ? "1st" : seat === 2 ? "2nd" : seat === 3 ? "3rd" : `${seat}th`;
    log(logMsg("New game: You vs {0} {1}. You are seated {2} in turn order.", numBots, numBots > 1 ? "bots" : "bot", ord), null);
    if (s.phase !== "drafting") { startPlanning(s); advancePlanning(s, rngRef.current, log); }
    setState(s);
    setScreen(s.phase === "gameover" ? "gameover" : "playing");
  }

  // A spectator has no seat, so fall back to the first player purely so the read-only
  // panels have something to render. Every control is gated on `isSpectator` below.
  const isSpectator = !!(online && online.spectator);
  /* One match, one ask. Online a match is its room and the quarter it ended on;
     solo it is the seed, so two games in a row are two different matches. */
  const matchId = state && state.phase === "gameover"
    ? (online ? `room:${online.code}:${state.quarter}` : `solo:${state.rngSeed ?? ""}:${state.quarter}`)
    : null;
  const [askThanks, setAskThanks] = useState(false);
  useEffect(() => {
    if (!matchId || isSpectator) { setAskThanks(false); return; }
    if (shouldThank(matchId)) setAskThanks(true);
  }, [matchId, isSpectator]);
  const human = online
    ? (state?.players.find((p) => p.id === online.seat) || state?.players[0])
    : state?.players[0];

  function handlePlaceMeeple(track) {
    if (NET) return NET.send("plan", { track });
    if (!state || state.phase !== "planning") return;
    if (state.planningQueue[0] !== human.id) return;
    const ok = placeMeeple(state, human.id, track);
    if (!ok) { log(logMsg("No open slot on {0}.", TRACK_LABEL[track]), human.id); setState({ ...state }); return; }
    log(logMsg("You place on {0}.", TRACK_LABEL[track]), human.id);
    consumePlanningTurn(state, human.id, track);
    advancePlanning(state, rngRef.current, log);
    setState({ ...state });
    if (state.phase === "gameover") setScreen("gameover");
  }

  function handleResolutionDone() {
    if (!state) return;
    humanCompleteResolutionAction(state, rngRef.current, log);
    setState({ ...state });
    if (state.phase === "gameover") setScreen("gameover");
  }

  function handleStartLaunch(bp) {
    const nPlots = SCALING[bp.ind] === "H" ? bp.lvl : 1;
    setPickMode({ kind: "launch", bp, nPlots, branches: branchesToLaunch(state, bp), selected: [] });
  }
  function handleStartBuy() {
    setPickMode({ kind: "buy", selected: [] });
  }
  function handlePickPlot(plotKeyStr) {
    setPickMode((pm) => pm ? { ...pm, selected: [...pm.selected, plotKeyStr] } : pm);
  }
  function handleCancelPick() { setPickMode(null); }
  /* Would this purchase leave the player unable to pay at the close of the quarter? The
     added bill is what the thing being bought will itself cost from next quarter on - a
     new company brings its own supplier bill with it, so testing only today's would wave
     through exactly the purchases most likely to sink someone. Ground rent on the new
     building is not counted: which plots it will stand on is not settled yet. */
  function guardSpend(cost, addedBill, what, go) {
    const cash = human.cash - cost;
    const bill = quarterBill(state, human) + addedBill;
    if (cash >= bill) return go();
    setRiskyConfirm({ what, cash, bill, go });
  }
  function handleStartBranch(opts) { setPickMode({ kind: "branch", selected: [], avoid: hubMove ? hubMove.to : undefined, ...opts }); }
  /* A Public Health Director's hub travels with the upgrade, so it is chosen first and
     waits here until an upgrade carries it. */
  function handleMoveHub(clear) { setHubMove(null); if (!clear) setPickMode({ kind: "hubmove", selected: [] }); }
  function handleStartGrow(b, options) {
    setPickMode({ kind: "grow", biz: b, options, selected: [] });
  }
  function doConfirmPick() {
    if (!state || !pickMode) return;
    if (pickMode.kind === "hubmove") {       // nothing happens until an upgrade carries it
      setHubMove({ from: pickMode.selected[0], to: pickMode.selected[1] });
      return setPickMode(null);
    }
    const hub = (pickMode.kind === "grow" || (pickMode.act && pickMode.act.type === "upgrade")) && hubMove ? hubMove : undefined;
    if (hub) setHubMove(null);
    if (NET) {
      if (pickMode.kind === "launch") NET.send("act", { type: "launch", index: human.hand.indexOf(pickMode.bp), footprint: pickMode.selected.slice(0, pickMode.nPlots), branches: pickMode.branches ? pickMode.selected.slice(pickMode.nPlots) : undefined });
      else if (pickMode.kind === "branch") NET.send("act", { ...pickMode.act, branches: pickMode.selected, hub });
      else if (pickMode.kind === "buy") NET.send("act", { type: "buyPlot", plot: pickMode.selected[0] });
      else if (pickMode.kind === "grow") {
        const pick = pickMode.options.find((o) => o.plot === pickMode.selected[0]) || {};
        NET.send("act", { type: "upgrade", bizId: pickMode.biz.id, plot: pick.plot, dir: pick.dir, hub });
      }
      setPickMode(null);
      return;
    }
    if (pickMode.kind === "launch") {
      const ok = doLaunch(state, human, pickMode.bp, rngRef.current, log, pickMode.selected.slice(0, pickMode.nPlots), pickMode.branches ? pickMode.selected.slice(pickMode.nPlots) : undefined);
      if (!ok) log(logMsg("Couldn't launch {0} on that selection.", t(pickMode.bp.name)), human.id);
    } else if (pickMode.kind === "branch") {
      const { act, selected } = pickMode, biz = act.type === "upgrade" ? human.businesses.find((b) => b.id === act.bizId) : findDistressedTargets(state).find((b) => b.id === act.bizId);
      const ok = act.type === "upgrade" ? doUpgrade(state, human, biz, rngRef.current, log, undefined, undefined, selected, hub)
        : act.type === "reclaim" ? doReclaim(state, human, biz, log, selected)
        : doRenovate(state, human, biz, human.hand[act.index], log, selected);
      if (!ok) log(logMsg("Couldn't open a branch there."), human.id);
    } else if (pickMode.kind === "buy") {
      const ok = doBuyPlot(state, human, pickMode.selected[0], log);
      if (!ok) log(logMsg("Couldn't buy that plot."), human.id);
    } else if (pickMode.kind === "grow") {
      const pick = pickMode.options.find((o) => o.plot === pickMode.selected[0]) || {};
      const ok = doUpgrade(state, human, pickMode.biz, rngRef.current, log, pick.plot, pick.dir, undefined, hub);
      if (!ok) log(logMsg("Couldn't upgrade {0} onto that plot.", t(pickMode.biz.bp.name)), human.id);
    }
    setPickMode(null);
    humanCompleteResolutionAction(state, rngRef.current, log);
    setState({ ...state });
    if (state.phase === "gameover") setScreen("gameover");
  }
  /* Launching and buying ground both arrive here once the plots are chosen, so the
     warning sits on the one door they share. */
  function handleConfirmPick() {
    if (!state || !pickMode) return;
    if (pickMode.kind === "launch") {
      const bp = pickMode.bp;
      return guardSpend(bp.setup, cardPotBill(state, bp),
        `Launching ${t(bp.name)}`, doConfirmPick);
    }
    if (pickMode.kind === "buy") {
      return guardSpend(plotValue(state, pickMode.selected[0]), 0, t("Buying that plot"), doConfirmPick);
    }
    if (pickMode.kind === "grow") {
      const b = pickMode.biz;
      return guardSpend(bizSetup(b), bizPotBill(state, { ...b, upgraded: true, level: b.level + 1 }) - bizPotBill(state, b), `Upgrading ${t(b.bp.name)}`, doConfirmPick);
    }
    doConfirmPick();
  }

  if (!online && screen === "setup") return (
    <>
      {tutorial && <Tutorial onClose={closeTutorial} />}
      <SetupScreen numBots={numBots} setNumBots={setNumBots} onStart={startGame}
        playerName={playerName} setPlayerName={setPlayerName} onTutorial={() => setTutorial(true)}
        personas={personas} setPersonas={setPersonas} variants={variants} setVariants={setVariants} />
    </>
  );
  /* The match is over, so ask the player how it went - once, here, while they
     still remember it. A spectator is not asked: they did not play. */
  const thanks = askThanks && (
    <EndOfGameThanks matchId={matchId} onClose={() => setAskThanks(false)}
      context={{ room: online ? online.code : null,
                 quarter: state ? state.quarter : null, where: "end of game" }} />
  );
  if (screen === "gameover" && !reviewing) return <>{thanks}<GameOverScreen state={state} elapsed={elapsed} onRestart={() => setScreen("setup")} onReview={() => setReviewing(true)} /></>;
  // Online the server owns the phase, so surface the end screen straight from state.
  if (online && state && state.phase === "gameover") {
    if (!reviewing) return <>{thanks}<GameOverScreen state={state} online={online} elapsed={elapsed} onRestart={online.onRematch} onReview={() => setReviewing(true)} /></>;
  }

  if (!state) return null;
  if (state.phase === "drafting") {
    if (online) return <DraftScreen state={state} log={log} seatId={isSpectator ? null : online.seat}
      host={!isSpectator && online.host} onKick={online.onKick} onDone={null} spectator={isSpectator} />;
    return <DraftScreen state={state} log={log} onDone={() => {
      // any bots seated after you draft now, then planning begins
      if (!advanceDraft(state, log)) { startPlanning(state); advancePlanning(state, rngRef.current, log); }
      setState({ ...state });
    }} />;
  }
  const year = Math.ceil(state.quarter / 4);
  const humanMeeplesLeft = state.planningQueue.filter((id) => id === human.id).length;
  /* Whose input is the game waiting on right now? Mirrors the server's check so the
     UI only offers controls to the player who can actually act. */
  const awaitedId = whoAwaited(state);
  // who currently leads on land - shown in the standings so the two endgame awards
  // are contested visibly rather than being a surprise at scoring
  const landLead = (() => {
    const mk = (fn) => {
      const vals = state.players.map((p) => fn(state, p));
      const best = Math.max(0, ...vals);
      const set = new Set();
      if (best > 0) state.players.forEach((p, i) => { if (vals[i] === best) set.add(p.id); });
      return set;
    };
    return { plots: mk(plotCount), districts: mk(districtCount) };
  })();
  /* Who sells before whom, for the bank roster. */
  const bankOrder = tableOrder(state);
  const myTurn = !online || (!isSpectator && awaitedId === online.seat);
  const awaitedName = awaitedId != null && state.players.find((p) => p.id === awaitedId)
    ? state.players.find((p) => p.id === awaitedId).name : null;
  const isHumanPlanningTurn = state.phase === "planning" && state.planningQueue[0] === human.id && myTurn;
  const isHumanResolving = state.phase === "resolving" && state.pendingHumanAction && state.pendingHumanAction.playerId === human.id && myTurn;
  const isHumanDelivering = state.phase === "delivering" && myTurn;
  const isHumanLiquidating = state.phase === "liquidating" && myTurn;
  const isHumanPlacingLH = state.phase === "placingLH" && myTurn;
  const isHumanRepaying = state.phase === "repayingLoans" && myTurn;
  const deliveringBiz = isHumanDelivering ? human.businesses.find((b) => b.id === state.deliveringBizId) : null;
  // one number for the picker: level, plus one while the Supply Chain bump is live
  const reAllow = deliveringBiz ? reAllowance(state, deliveringBiz, human) : 0;
  const isHumanSupplyChain = state.phase === "supplyChain" && myTurn;
  const isHumanFactoryTarget = state.phase === "factoryTarget" && myTurn;
  const scOptions = isHumanSupplyChain ? supplyChainOptions(state, human) : [];
  const scConcession = isHumanSupplyChain && concessionAvailable(state, human);
  const deliverInfo = deliveringBiz ? {
    ind: bizInd(deliveringBiz), level: deliveringBiz.level, reach: reachableDistricts(state, deliveringBiz),
    // how deep into a row this company may sell - see deliveryColumnCap
    cap: deliveryColumnCap(state, deliveringBiz, human),
    // a Public Health Director's units sold at or above this column index pay $1 less
    discountFrom: bizInd(deliveringBiz) === "HC" && readsWholeRow(state, human) ? deliveringBiz.level : null,
    crossActive: bizInd(deliveringBiz) === "MA" && (state.crossSellRemaining[deliveringBiz.id] || 0) > 0,
    crossHome: bizInd(deliveringBiz) === "MA" ? footprintDistricts(state.board, deliveringBiz.footprint) : new Set(),
    // the icons this company has already sold into this quarter - the only ones the grid dims
    used: (state.demand.used && state.demand.used[deliveringBiz.id]) || {},
  } : null;

  function handleSupplyChain(ind) {
    if (!state) return;
    if (NET) return NET.send("supplyChain", { ind });
    chooseSupplyChain(state, human, ind, log, rngRef.current);
    setState({ ...state });
  }

  function handleFactoryTarget(targets) {
    if (!state) return;
    if (NET) return NET.send("factoryTarget", { targets });
    chooseFactoryTargets(state, human, targets, log, rngRef.current);
    setState({ ...state });
  }

  function handleRepayOne() {
    if (!state) return;
    if (NET) return NET.send("repay", {});
    doRepayLoan(human, state.quarter, log);
    setState({ ...state });
  }
  function handleBuyEP(n) {
    if (!state) return;
    if (NET) return NET.send("buyEP", { n });
    doBuyEP(state, human, state.quarter, n, log);
    setState({ ...state });
  }
  function handleDoneRepaying() {
    if (!state) return;
    if (NET) return NET.send("repayDone", {});
    finishQuarterAfterRepay(state, log, rngRef.current);
    setState({ ...state });
    if (state.phase === "gameover") setScreen("gameover");
  }

  function handleConfirmLH() {
    if (!state || !pickMode || pickMode.kind !== "lh" || !pickMode.selected.length) return;
    if (NET) { NET.send("placeLH", { a: pickMode.selected[0], b: pickMode.selected[1] || null }); setPickMode(null); return; }
    doPlaceLH(state, pickMode.selected[0], pickMode.selected[1] || null, log);
    setPickMode(null);
    finishQuarterAfterLH(state, log, rngRef.current);
    setState({ ...state });
    if (state.phase === "gameover") setScreen("gameover");
  }

  function handleLiquidationContinue(proceed) {
    if (!state) return;
    if (NET) { if (proceed) NET.send("liquidateDone", {}); return; }
    if (proceed) humanLiquidationDone(state, rngRef.current, log);
    setState({ ...state });
    if (state.phase === "gameover") setScreen("gameover");
  }

  function handleDeliverClick(tileKey, rowIdx, levelIdx, cross) {
    if (!state || !deliveringBiz) return;
    if (NET) return NET.send("deliver", { tileKey, rowIdx, levelIdx, cross: !!cross });
    humanDeliver(state, human, tileKey, rowIdx, levelIdx, cross, log);
    /* PRODUCTION is what decides whether there is anything left to do. Cross-sell is
       a ROUTE for those units, not a second pile of goods - humanDeliver refuses
       every delivery once deliveryRemaining hits zero. Waiting on crossSellRemaining
       too left Manufacturing sitting on an open panel showing cross-sell units it
       could never spend, with every click silently refused. */
    const stillHas = (state.deliveryRemaining[deliveringBiz.id] || 0) > 0;
    if (!stillHas) finishDelivery(state, log, rngRef.current);
    setState({ ...state });
    if (state.phase === "gameover") setScreen("gameover");
  }
  function handleSkipDelivery() {
    if (!state || !deliveringBiz) return;
    if (NET) return NET.send("skipDelivery", {});
    skipDelivery(state, human, deliveringBiz.id, log);
    finishDelivery(state, log, rngRef.current);
    setState({ ...state });
    if (state.phase === "gameover") setScreen("gameover");
  }

  return (
    <div className="w-full min-h-screen p-4" style={{ backgroundColor: "#f2f2f3", fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <div className="max-w-6xl mx-auto">
        {/* Wraps on a narrow screen. Without flex-wrap the price ticker was pushed
            off the right edge of a phone instead of dropping below the title -
            the prices are the most-consulted thing on the page, so half of them
            being past the edge is not a small problem. */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div style={{ minWidth: 0 }}>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-white tracking-tight">{t("ENTREPRENEURS")}</h1>
              <button onClick={() => setTutorial(true)} title={t("How to play")}
                className="text-[10px] px-2 py-0.5 rounded"
                style={{ backgroundColor: "#f5f5f8", border: "1px solid #749dc4", color: "#416180", cursor: "pointer" }}>
                {t("How to play")}
              </button>
            </div>
            <MatchTracker state={state} elapsed={elapsed}
              lastActive={online && online.lastActive} idleLimit={online && online.idleLimit} />
          </div>
          <PriceTicker pm={state.pm} />
        </div>

        {tutorial && <Tutorial onClose={closeTutorial} />}
        {/* Announced once per player, to everyone at the table including whoever
            triggered it. The tutorial owns the screen if it is open, so this waits. */}
        {!tutorial && state.finalQuarter && state.phase !== "gameover" && ackedFinalQ !== state.finalQuarter && (
          <FinalQuarterNotice state={state} human={human} onClose={() => setAckedFinalQ(state.finalQuarter)} />
        )}
        {reviewing && (
          <div className="rounded-lg p-2 mb-3 flex items-center justify-between flex-wrap gap-2"
            style={{ backgroundColor: "#e3effb", border: "1px solid #749dc4" }}>
            <span className="text-xs" style={{ color: "#2c455d" }}>
              {t("Reviewing the final board — the game is over, nothing can be changed.")}
            </span>
            <button onClick={() => setReviewing(false)}
              className="text-xs font-bold px-3 py-1 rounded"
              style={{ backgroundColor: "#5980a6", color: "#ffffff" }}>
              {t("Back to results")}
            </button>
          </div>
        )}
        <div className="board-grid">
          <div className="board-col">
            <div className="board-pane">
            <BoardView board={state.board} players={state.players} demand={state.demand} quarter={state.quarter} selectedPlot={selectedPlot} onSelectPlot={setSelectedPlot} selectMode={pickMode} selectCtx={{ state, player: human }} onSelectForLaunch={handlePickPlot} deliverInfo={deliverInfo} onDeliver={handleDeliverClick} onHoverBiz={(biz, x, y) => setHover(biz ? { biz, x, y } : null)} />
            <BizTooltip state={state} hover={hover} />
            <EPBreakdown hover={epHover} />
            <PlotInfo board={state.board} players={state.players} selectedPlot={selectedPlot} pm={state.pm} />

            </div>

            <div className="play-rail space-y-3">
            <TrackBoard state={state} human={human} />

            {isHumanPlanningTurn && (
              <div className="rounded-lg p-3" style={{ backgroundColor: "#eef6ff", border: "1px solid #749dc4" }}>
                <div className="text-xs font-bold mb-2" style={{ color: "#2c455d" }}>{t("Place a worker ({0} left this quarter)", humanMeeplesLeft)}</div>
                <div className="flex flex-wrap gap-2">
                  {/* `trk`, not `t` - `t` is the translate function, and a parameter of
                      that name shadowed it and crashed the whole screen. */}
                  {["raise_capital", "ma", "rd"].map((trk) => (
                    <span key={trk} className="inline-flex items-center gap-1">
                      <button onClick={() => handlePlaceMeeple(trk)} disabled={!state.tracks[trk].includes(null)}
                        className="text-xs font-semibold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>
                        {t(TRACK_LABEL[trk])}
                      </button>
                      <Help text={t(trackHelp(state, trk))} />
                    </span>
                  ))}
                  <span className="inline-flex items-center gap-1">
                    <button onClick={() => handlePlaceMeeple("board_meeting")}
                      disabled={!state.tracks.board_meeting.some((s, i) => s === null && (i === 0 || state.ipoTileClaimed))}
                      className="text-xs font-semibold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>
                      {t("Board Meeting (both workers)")}
                    </button>
                    <Help text={t(boardMeetingHelp(state))} />
                  </span>
                </div>
                {!state.ipoTileClaimed && (
                  <div className="text-[10px] text-gray-500 mt-1.5">
                    {t("Board Meeting seats two players, but the second seat is under the IPO tile until the first Megacorp is formed.")}
                  </div>
                )}
              </div>
            )}
            {isHumanResolving && pickMode && (
              <div className="rounded-lg p-3" style={{ backgroundColor: "#eef6ff", border: "1px solid #749dc4" }}>
                <div className="text-xs font-bold mb-1" style={{ color: "#2c455d" }}>
                  {pickMode.kind === "branch" || (pickMode.branches && pickMode.selected.length)
                    ? t("{0}: choose where its branches open — {1}/{2}", pickMode.name || t(pickMode.bp.name), pickMode.selected.length - (pickMode.nPlots || 0), pickMode.need || pickMode.branches)
                    : pickMode.kind === "hubmove" ? (pickMode.selected.length ? t("Now choose where the hub goes") : t("Choose the hub to move"))
                    : pickMode.kind === "launch"
                    ? t("Placing {0} — select {1}/{2} plot(s)", t(pickMode.bp.name), pickMode.selected.length, pickMode.nPlots)
                    : pickMode.kind === "grow" ? (() => {
                        const dirs = new Set(pickMode.options.map((o) => o.dir));
                        const what = dirs.size > 1 ? t("stack on a plot it stands on, or spread onto one beside it?")
                          : dirs.has("H") ? t("where does the new wing go?") : t("which plot gets the new storey?");
                        return t("Upgrading {0} — {1} {2}/1 picked", t(pickMode.biz.bp.name), what, pickMode.selected.length);
                      })()
                    : t("Pick a plot to buy — {0}/1 selected", pickMode.selected.length)}
                </div>
                <div className="text-[10px] text-gray-400 mb-2">
                  {t("Click highlighted plots on the board above.")}
                  {(pickMode.kind === "branch" || pickMode.branches > 0) && t(" Each branch takes one disc and stands in a district next to the chain: on an empty plot somebody owns, or in a space with no plot. On a rival's plot it pays rent; in a space it pays none.")}
                  {pickMode.kind === "grow" && pickMode.options.some((o) => o.closed) && t(" On a plot nobody owns the company stands closed - no bills, no income - until somebody buys the land.")}
                  {pickMode.kind === "launch" && pickMode.nPlots > 1 &&
                    t(" Plots must share an edge — corners do not count.")}
                  {pickMode.kind === "grow" && t(" A plot beside the building takes a new wing, which can sell into that plot's district; a plot under it takes a new storey, and rent for every storey goes to that plot's owner.")}
                </div>
                {pickMode.kind !== "grow" && computeEligiblePlots(state.board, pickMode, { state, player: human }).size === 0 && pickMode.selected.length < picksNeeded(pickMode) && (
                  <div className="text-[10px] text-red-400 mb-2">{t("No more eligible adjacent plots — this cluster can't be completed here. Cancel and try elsewhere, or buy more land first.")}</div>
                )}
                <div className="flex gap-2">
                  <button onClick={handleConfirmPick} disabled={pickMode.selected.length < picksNeeded(pickMode)}
                    className="text-xs font-bold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#5980a6", color: "#ffffff" }}>{t("Confirm")}</button>
                  <button onClick={handleCancelPick} className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>{t("Cancel")}</button>
                </div>
              </div>
            )}
            {riskyConfirm && (
              <div className="rounded-lg p-3" style={{ backgroundColor: "#fbeceb", border: "1px solid #e3a59f" }}>
                <div className="text-xs font-bold mb-1" style={{ color: "#b3261a" }}>
                  {t("{0} leaves you short at the end of this quarter", riskyConfirm.what)}
                </div>
                <div className="text-[11px] text-gray-300 mb-2">
                  {t("You would be left with ${0} against bills of ${1} — ${2} short. If you cannot cover it, the bank sells for you at half price and the company that triggers it goes to the board as a Distressed Asset.",
                     Math.max(0, Math.round(riskyConfirm.cash)), Math.round(riskyConfirm.bill), Math.round(riskyConfirm.bill - riskyConfirm.cash))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { const go = riskyConfirm.go; setRiskyConfirm(null); go(); }}
                    className="text-[11px] font-semibold px-3 py-1.5 rounded"
                    style={{ backgroundColor: "#f6d5d1", color: "#ffffff" }}>
                    {t("Do it anyway")}
                  </button>
                  <button onClick={() => setRiskyConfirm(null)}
                    className="text-[11px] px-3 py-1.5 rounded"
                    style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>
                    {t("Cancel")}
                  </button>
                </div>
              </div>
            )}
            {/* The panel stays mounted underneath the warning: the held purchase closes over
                that panel's own finish(), so unmounting it would leave the callback firing
                into a component that no longer exists. Pressing another action simply
                replaces the warning with the one for that action. */}
            {isHumanResolving && !pickMode && <ActionPanel state={state} human={human} rng={rngRef.current} log={log} onDone={handleResolutionDone} onStartLaunch={handleStartLaunch} onStartGrow={handleStartGrow} onStartBranch={handleStartBranch} hubMove={hubMove} onMoveHub={handleMoveHub} onStartBuy={handleStartBuy} guardSpend={guardSpend} />}
            {scConcession && (
              <div className="rounded-lg p-3" style={{ backgroundColor: "#eef6ff", border: "1px solid #749dc4" }}>
                <div className="text-xs font-bold mb-1" style={{ color: "#2c455d" }}>
                  {t("Concession Holder — sell Utilities at ${0} this quarter?", price(state.pm, "UT") + 1)}
                </div>
                <div className="text-[10px] text-gray-400 mb-2">
                  {t("That is $1 over the price. If you sell at the premium, the Utilities price falls one step at the end of the quarter, for everyone.")}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => handleSupplyChain("concession:on")} className="text-[10px] px-2 py-1 rounded"
                    style={{ backgroundColor: "#f5f5f8", border: "1px solid #c9c9cc55", color: "#1d1f20" }}>
                    {t("Switch it on")} <span style={{ color: "#5d5d60" }}>{t("${0} a unit", price(state.pm, "UT") + 1)}</span>
                  </button>
                  <button onClick={() => handleSupplyChain("concession:off")} className="text-[10px] px-2 py-1 rounded"
                    style={{ backgroundColor: "#ececef", border: "1px solid #c9c9cc55", color: "#5d5d60" }}>{t("Leave it off")}</button>
                </div>
              </div>
            )}
            {isHumanFactoryTarget && <FactoryTargetPanel key={state.quarter} state={state} human={human} onDone={handleFactoryTarget} />}
            {isHumanSupplyChain && scOptions.length > 0 && (
              <div className="rounded-lg p-3" style={{ backgroundColor: "#eef6ff", border: "1px solid #749dc4" }}>
                <div className="text-xs font-bold mb-1" style={{ color: "#2c455d" }}>
                  {t("Supply Chain Expert — you may raise one industry you do not operate")}
                </div>
                <div className="text-[10px] text-gray-400 mb-2">
                  {t("Its demand goes up one step, which helps whoever sells there. In exchange your Retail reaches one extra district this quarter.")}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {scOptions.map((i) => (
                    <button key={i} onClick={() => handleSupplyChain(i)}
                      className="text-[10px] px-2 py-1 rounded"
                      style={{ backgroundColor: "#f5f5f8", border: "1px solid #c9c9cc55", color: "#1d1f20" }}>
                      {t(IND_NAME[i] || i)} <span style={{ color: "#5d5d60" }}>${price(state.pm, i)}</span>
                    </button>
                  ))}
                  {/* Lifting a rival industry helps whoever sells there, so declining is a
                      real option and not only a way to skip a screen. */}
                  <button onClick={() => handleSupplyChain("skip")} className="text-[10px] px-2 py-1 rounded"
                    style={{ backgroundColor: "#ececef", border: "1px solid #c9c9cc55", color: "#5d5d60" }}>{t("Don't raise anything")}</button>
                </div>
              </div>
            )}
            {isHumanDelivering && deliveringBiz && (
              <div className="rounded-lg p-3" style={{ backgroundColor: "#eef6ff", border: "1px solid #749dc4" }}>
                <div className="text-xs font-bold mb-1" style={{ color: "#2c455d" }}>
                  {t("Delivering {0} ({1} L{2}) — {3} unit(s) left", t(deliveringBiz.bp.name), bizInd(deliveringBiz), deliveringBiz.level, state.deliveryRemaining[deliveringBiz.id])}
                  {/* Never advertise more cross-sell than there is production to spend
                      on it: the allowance is a cap on where units may go, and showing
                      a number bigger than the units left reads as goods you do not
                      have. */}
                  {bizInd(deliveringBiz) === "MA" && Math.min(state.crossSellRemaining[deliveringBiz.id] || 0, state.deliveryRemaining[deliveringBiz.id] || 0) > 0 && <span> &middot; <span style={{ color: "#b86e00" }}>{t("{0} of them may cross-sell", Math.min(state.crossSellRemaining[deliveringBiz.id], state.deliveryRemaining[deliveringBiz.id]))}</span></span>}
                </div>
                {state.hoBonusPaid && state.hoBonusPaid[deliveringBiz.id] > 0 && (
                  <div className="text-[10px] mb-1" style={{ color: "#416180" }}>
                    {t("Hospitality bonus: {0} unit(s) already sold to neighbouring businesses/hubs.", state.hoBonusPaid[deliveringBiz.id])}
                  </div>
                )}
                {(() => {
                  /* What this company can actually place, counted the way the engine will
                     settle it: demand icons in reach, plus Manufacturing's cross-sell up to
                     what is LEFT of its allowance, plus the neighbours Hospitality can trade
                     with when you move on. The neighbour trade used to be missing from this
                     sum, so a casino with more production than icons was told it would have
                     to recycle units the engine was about to buy at full price. */
                  const all = eligibleSlotsFor(state, deliveringBiz, human);
                  const rate = exchangeRate(state, deliveringBiz);
                  const crossLeft = state.crossSellRemaining[deliveringBiz.id] || 0;
                  const direct = all.filter((s) => !s.cross).reduce((a, s) => a + (s.levelIdx + 1) * rate, 0);   // an icon takes its column in units
                  const crossable = Math.min(crossLeft, all.filter((s) => s.cross).length);
                  const nbrs = hoBonusUnits(state, deliveringBiz, human);
                  const left = state.deliveryRemaining[deliveringBiz.id] || 0;
                  const nbrsUsed = Math.min(nbrs, Math.max(0, left - direct - crossable));
                  const capacity = direct + crossable + nbrsUsed;
                  const ind = bizInd(deliveringBiz);
                  const unit = unitPrice(state, human, deliveringBiz);
                  if (capacity >= left) {
                    if (!nbrsUsed) return null;
                    return (
                      <div className="rounded p-1.5 mb-2" style={{ backgroundColor: "#e6f4ec", border: "1px solid #749dc4" }}>
                        <div className="text-[10px]" style={{ color: "#416180" }}>
                          {t("Whatever the icons cannot take, your neighbours will: {0} within {1} take a unit each at ${2}. Nothing here has to be recycled.",
                             t(nbrs === 1 ? "{0} business and hub" : "{0} businesses and hubs", nbrs),
                             t(deliveringBiz.level === 1 ? "{0} plot" : "{0} plots", deliveringBiz.level), unit)}
                        </div>
                      </div>
                    );
                  }
                  const vertical = SCALING[ind] === "V";
                  const onLH = deliveringBiz.footprint.some((pk) => plotHasLH(state.board, pk));
                  const canLH = ind !== "UT" && ind !== "RE";
                  const why = ind === "HC" ? t("Healthcare already reaches the whole hub network.")
                    : !canLH ? t("{0} cannot use Logistic Hubs — its reach grows only with level.", ind)
                    : onLH ? t("It is on the hub network; more hubs will open more districts.")
                    : t("It is not touching a Logistic Hub, so it can only sell in its own district.");
                  return (
                    <div className="rounded p-1.5 mb-2" style={{ backgroundColor: "#fcf6e1", border: "1px solid #dccb93" }}>
                      <div className="text-[10px]" style={{ color: "#8a6500" }}>
                        {t(left === 1 ? "{0} of {1} unit can be sold:" : "{0} of {1} units can be sold:", capacity, left)}
                        {" "}{t(direct / rate === 1 ? "{0} open demand icon in reach" : "{0} open demand icons in reach", direct / rate)}
                        {rate > 1 ? t(" × {0} per icon", rate) : ""}
                        {crossable > 0 ? ", " + t(crossable === 1 ? "{0} cross-sell unit" : "{0} cross-sell units", crossable) : ""}
                        {nbrsUsed > 0 ? ", " + t("{0} to neighbouring businesses and hubs at ${1}", nbrsUsed, unit) : ""}.
                      </div>
                      <div className="text-[9px] text-gray-400 mt-0.5">
                        {why}{vertical ? " " + t("Single-plot industries stay in one district unless a hub links them out.") : ""}{" "}
                        {t(left - capacity === 1 ? "The other {0} recycles at $1/unit." : "The other {0} recycle at $1/unit.", left - capacity)}
                      </div>
                    </div>
                  );
                })()}
                <div className="text-[10px] text-gray-400 mb-2">
                  {t("Click a highlighted demand cell (white border) to sell there.")}
                  {bizInd(deliveringBiz) === "MA" && <span> {t("Amber-bordered cells are cross-sell slots — Manufacturing may fill another industry's demand within its own footprint.")}</span>}
                  {bizInd(deliveringBiz) === "HO" && <span> {t("Hospitality trades whatever the icons cannot take to the businesses and hubs around it, at full price, when you move on.")}</span>}
                </div>
                <button onClick={handleSkipDelivery} className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>
                  {hoBonusUnits(state, deliveringBiz, human) > 0 && (state.deliveryRemaining[deliveringBiz.id] || 0) > 0
                    ? <>{t("Sell to neighbours & move on")}</>
                    : <>{t("Recycle remainder & move on")}</>}
                </button>
              </div>
            )}
            {isHumanLiquidating && <LiquidationPanel state={state} human={human} log={log} onContinue={handleLiquidationContinue} />}
            {isHumanPlacingLH && pickMode && pickMode.kind === "lh" && (
              <div className="rounded-lg p-3" style={{ backgroundColor: "#e6f4f8", border: "1px solid #1b8fb3" }}>
                <div className="text-xs font-bold mb-1" style={{ color: "#0e7c93" }}>
                  {t("You’re 1st in turn order — place this quarter’s Logistic Hub ({0} picked)",
                     t("{0}/1 plot", pickMode.selected.length))}
                </div>
                <div className="text-[10px] text-gray-400 mb-2">
                  {t("Click one empty plot. Companies orthogonally beside it join the hub network, and the network reaches this district for everyone already on it.")}
                  {pickMode.selected.length === 1 && (() => {
                    const n = orthOf(state.board, pickMode.selected[0]).length;
                    return <span style={{ color: n ? "#416180" : "#b3261a" }}> {t(n === 1 ? "That plot connects {0} neighbouring plot." : "That plot connects {0} neighbouring plots.", n)}</span>;
                  })()}
                </div>
                <div className="flex gap-2">
                  <button onClick={handleConfirmLH} disabled={!pickMode.selected.length}
                    className="text-xs font-bold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#d8f1f7", color: "#2c455d" }}>{t("Confirm placement")}</button>
                  {pickMode.selected.length > 0 && (
                    <button onClick={() => setPickMode({ kind: "lh", selected: [] })} className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>{t("Reset selection")}</button>
                  )}
                </div>
              </div>
            )}
            {!isHumanPlanningTurn && !isHumanResolving && !isHumanDelivering && !isHumanLiquidating && !isHumanPlacingLH && !isHumanRepaying && !isHumanSupplyChain && !isHumanFactoryTarget && (
              <div className="rounded-lg p-3" style={{ backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>
                <div className="text-xs italic" style={{ color: awaitedName ? "#416180" : "#6f6f72" }}>
                  {awaitedName ? t("Waiting for {0}…", awaitedName) : t("Waiting on other players…")}
                </div>
                {/* If someone has dropped out, the host can hand their seat to a bot so the
                    table is not stuck waiting on a browser that is never coming back. */}
                {online && online.host && awaitedId != null && awaitedId !== online.seat
                  && state.players.find((p) => p.id === awaitedId && p.isHuman) && (
                  <div className="mt-2 pt-2" style={{ borderTop: "1px solid #d4d4d7" }}>
                    {waitSecs >= 20 ? (
                      <div className="text-[10px] text-gray-500 mb-1.5">
                        {t("{0} has not acted for {1}s. If they have disconnected you can hand their seat to a bot.", awaitedName, waitSecs)}
                      </div>
                    ) : (
                      <div className="text-[10px] text-gray-600 mb-1.5">{t("Host controls")}</div>
                    )}
                    <button onClick={() => {
                        if (window.confirm(t("Replace {0} with a bot for the rest of the game? They will not be able to rejoin.", awaitedName))) online.onKick(awaitedId);
                      }}
                      className="text-[10px] px-2 py-1 rounded"
                      style={{ backgroundColor: "#fcf6e1", border: "1px solid #dccb93", color: "#8a6500", cursor: "pointer" }}>
                      {t("Replace {0} with a bot", awaitedName)}
                    </button>
                  </div>
                )}
              </div>
            )}
            {isHumanRepaying && (() => {
              /* In the beginner game this window is also the ONLY place cash
                 becomes points, and the price rises every year, so the panel has
                 to say what this one costs and what the next one will. */
              const epCost = epPrice(state, state.quarter);
              const laterEnds = yearEndsOf(state).filter((q) => q > state.quarter);
              const nextCost = laterEnds.length ? epPrice(state, laterEnds[0]) : 0;
              const affordable = epCost > 0 ? Math.floor(human.cash / epCost) : 0;
              return (
              <div className="rounded-lg p-3" style={{ backgroundColor: "#e6f4f8", border: "1px solid #1b8fb3" }}>
                <div className="text-xs font-bold mb-1" style={{ color: "#0e7c93" }}>
                  {t("Year-end: you may repay loan discs at ${0} each — {1} outstanding (−{2} EP if left unpaid)",
                     LOAN_REPAY_RATE[state.quarter],
                     t(human.discsInBank === 1 ? "{0} disc" : "{0} discs", human.discsInBank),
                     human.discsInBank * 5)}
                </div>
                {epCost > 0 && (
                  <div className="text-xs font-bold mb-1" style={{ color: "#43346d" }}>
                    {nextCost
                      ? t("...and buy EP at ${0} each. Next year end they cost ${1}.", epCost, nextCost)
                      : t("...and buy EP at ${0} each. This is the last chance — cash left over scores nothing.", epCost)}
                  </div>
                )}
                <div className="text-[10px] text-gray-400 mb-2">{t("You have ${0} cash.", Math.round(human.cash))}</div>
                <div className="flex gap-2 flex-wrap">
                  <button onClick={handleRepayOne} disabled={human.discsInBank <= 0 || human.cash < LOAN_REPAY_RATE[state.quarter]}
                    className="text-xs font-bold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#d8f1f7", color: "#2c455d" }}>
                    Repay 1 disc (−${LOAN_REPAY_RATE[state.quarter]})
                  </button>
                  {epCost > 0 && (
                    <>
                      <button onClick={() => handleBuyEP(1)} disabled={affordable < 1}
                        className="text-xs font-bold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#ebe4fb", color: "#4c3a73" }}>
                        {t("Buy 1 EP (−${0})", epCost)}
                      </button>
                      <button onClick={() => handleBuyEP(affordable)} disabled={affordable < 2}
                        className="text-xs font-bold px-3 py-1.5 rounded disabled:opacity-30" style={{ backgroundColor: "#ebe4fb", color: "#4c3a73" }}>
                        {t("Buy {0} (−${1})", t(affordable === 1 ? "{0} EP" : "all {0} EP", affordable), affordable * epCost)}
                      </button>
                    </>
                  )}
                  <button onClick={handleDoneRepaying} className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: "#ececef", color: "#1d1f20" }}>
                    {t("Done")}
                  </button>
                </div>
              </div>
              );
            })()}

            <div className="rounded-lg p-3" style={{ backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>
              <div className="flex items-center justify-between mb-2">
                <span data-tut="ledger" className="text-xs font-bold text-gray-300 uppercase tracking-wide flex items-center gap-1">{t("Your player board")} <Help text={t("Your twelve discs are your whole footprint: one per plot you own, one per company (a Megacorp HQ still holds its own), and one for each outstanding loan. Run out and you cannot buy, build or borrow until you free one up.")} /></span>
                <span className="text-[9px] font-mono text-gray-600">{human.name}</span>
              </div>

              {human.persona && PERSONAS[human.persona] && (
                <div className="rounded-md p-2 mb-2" style={{
                  backgroundColor: "#f5f5f8",
                  border: `1px solid ${IND_COLOR[PERSONAS[human.persona].ind]}`,
                }}>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Chip color={IND_COLOR[PERSONAS[human.persona].ind]}>{PERSONAS[human.persona].ind}</Chip>
                    <span className="text-xs font-bold text-gray-100">{t(PERSONAS[human.persona].name)}</span>
                  </div>
                  <div className="text-[10px] text-gray-400 leading-snug">{t(personaBlurb(state, human.persona))}</div>
                </div>
              )}

              {/* Each industry pays INDUSTRY_DEBUT_EP once per game, the moment the first
                  company of that type is finished. Filled = already banked, outline = still
                  available. The figure is read from the engine rather than written out, so
                  it cannot drift from what the game actually pays again. */}
              <div className="flex items-center gap-1 mb-2">
                {INDUSTRIES.map((ind) => {
                  const done = (human.industriesScored || []).includes(ind);
                  const live = activeBiz(human).some((b) => bizInd(b) === ind);
                  return (
                    <div key={ind} title={done ? `${ind}: ${INDUSTRY_DEBUT_EP} EP banked` : `${ind}: ${INDUSTRY_DEBUT_EP} EP the moment you build one`}
                      className="flex-1 rounded text-center" style={{
                        padding: "3px 0", fontSize: 9, fontWeight: 800, letterSpacing: 0.3,
                        backgroundColor: done ? IND_COLOR[ind] : "transparent",
                        color: done ? "#1d1f20" : live ? inkOf(IND_COLOR[ind]) : "#8a8a8d",
                        border: `1px ${done ? "solid" : live ? "dashed" : "solid"} ${done || live ? IND_COLOR[ind] : "#c9c9cc"}`,
                      }}>
                      {ind}
                    </div>
                  );
                })}
              </div>
              <div className="text-[9px] text-gray-600 mb-2">
                {t("{0}/6 industry bonuses banked", (human.industriesScored || []).length)}
                <span className="text-gray-700"> &middot; {t("{0} EP each, once per game", INDUSTRY_DEBUT_EP)}</span>
              </div>

              {(() => {
                const suppliers = activeBiz(human).reduce((s, b) => s + bizPotBill(state, b), 0);
                const rent = groundRentDue(state, human);
                const after = human.cash - (suppliers + rent);
                const discs = human.discsInBank;
                const tiles = [
                  { label: "CASH", value: `$${Math.round(human.cash)}`, color: "#416180" },
                  { label: t("SUPPLIERS / QTR"), value: `$${Math.round(suppliers)}`, color: "#b3261a" },
                  { label: t("GROUND RENT"), value: `$${Math.round(rent)}`, color: rent > 0 ? "#8a6500" : "#6f6f72" },
                  { label: t("AFTER BILLS"), value: `${after < 0 ? "\u2212" : ""}$${Math.abs(Math.round(after))}`, color: after < 0 ? "#b3261a" : "#1d1f20" },
                  { label: t("LOAN DISCS"), value: `${discs}`, sub: discs ? `\u2212${discs * 5} EP` : "none", color: discs ? "#b3261a" : "#6f6f72" },
                  { label: t("DISCS USED"), value: `${discsUsed(state, human)}/${discsPerPlayer(state)}`,
                    sub: `${plotsOwned(state, human)} land \u00b7 ${activeBiz(human).length} biz \u00b7 ${discs} loan`,
                    color: discsFree(state, human) <= 0 ? "#b3261a" : discsFree(state, human) <= 2 ? "#b86e00" : "#1d1f20" },
                ];
                return (
                  <div className="flex gap-1.5 mb-3">
                    {tiles.map((tile) => (
                      <div key={tile.label} className="flex-1 rounded p-1.5" style={{ backgroundColor: "#f5f5f8", border: "1px solid #c9c9cc" }}>
                        <div className="text-[8px] font-bold text-gray-500 tracking-wide mb-0.5">{tile.label}</div>
                        <div className="text-sm font-bold font-mono leading-tight" style={{ color: tile.color }}>{tile.value}</div>
                        {tile.sub && <div className="text-[8px] font-mono text-gray-600">{tile.sub}</div>}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {quarterBill(state, human) > human.cash && (
                <div className="rounded p-1.5 mb-3" style={{ backgroundColor: "#fbeceb", border: "1px solid #e3a59f" }}>
                  <div className="text-[9px] font-bold" style={{ color: "#b3261a" }}>
                    {t("Short ${0} for next quarter's bills — raise cash or you'll be forced to liquidate.", Math.round(quarterBill(state, human) - human.cash))}
                  </div>
                </div>
              )}

              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">
                {t("Hand")} &mdash; {human.hand.length}/5
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {human.hand.map((bp, i) => <BPCard key={i} state={state} bp={bp} player={human} />)}
                {!human.hand.length && <span className="text-xs text-gray-500 italic">{t("Empty.")}</span>}
              </div>

              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">
                {t("Portfolio")} &mdash; {companySlotsUsed(human)}/{companySlotsFor(human)}
              </div>
              <div className="flex flex-wrap gap-2">
                {activeBiz(human).map((b) => {
                  /* The company's own card, as it lies under the strip on the table: the
                     IN HAND band is tucked away and BUILT is the one that matters. The tier
                     it is being paid this quarter is marked, which the printed card cannot do. */
                  const canProd = businessCanProduce(state, b);
                  const g = growthFor(human, b.bp);
                  const r = canProd && !unitRevenueOn(state) ? bandRevenue(state, human, b) : null;
                  return (
                    <div key={b.id} style={{ opacity: canProd ? 1 : 0.55 }}
                      onMouseEnter={(e) => { const r2 = e.currentTarget.getBoundingClientRect(); setHover({ biz: b, x: r2.right, y: r2.top }); }}
                      onMouseLeave={() => setHover(null)}>
                      <BlueprintCard face={cardFace(state, b.bp, b)} color={IND_COLOR[b.bp.ind]} mode="built" grow={g.dir} flipped={g.flipped}
                        live={r ? { icons: r.icons, px: r.px, tier: r.band, sources: iconSources(state, human, b) } : null}
                        onOpenTier={() => setHover(null)}
                        note={<>
                          <span title={b.footprint.map((pk) => plotLabel(state.board, pk)).join(" + ")}>{b.footprint.map((pk) => plotShort(state.board, pk)).join(" + ")}</span>
                          {" \u00b7 "}<span style={{ color: "#b3261a" }}>{t("bill ${0}", bizPotBill(state, b) + bizGroundRent(state, human, b))}</span>
                          {!canProd && <div className="text-red-400">{t("Land unowned — can't produce")}</div>}
                        </>} />
                    </div>
                  );
                })}
                {/* A headquarters is a company in every way that costs you something -
                    it holds a slot and a disc, it stands on ground you pay rent for, and
                    what happens around it moves your score - so it belongs in the ledger
                    beside the companies rather than nowhere at all. What it does instead
                    of producing goods is the whole card: a dividend off its industry's
                    price, divided by its tile's tier, and a tithe to every rival who
                    builds beside it. */}
                {megacorpHQs(human).map((hq) => {
                  const live = businessCanProduce(state, hq);
                  const tier = tierOfHQ(hq);
                  const goods = price(state.pm, bizInd(hq));
                  const ep = brandEPFor(goods, tier);
                  const rivals = hqRivalNeighbours(state, human, hq);
                  const rent = bizGroundRent(state, human, hq);
                  return (
                    <div key={hq.id} className="rounded-md p-2" style={{ backgroundColor: "#f0ede6", border: "1px solid #dccb93", width: 148, opacity: live ? 1 : 0.5 }}
                      onMouseEnter={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover({ biz: hq, x: r.right, y: r.top }); }}
                      onMouseLeave={() => setHover(null)}>
                      <div className="flex items-center justify-between mb-1">
                        <Chip color={IND_COLOR[bizInd(hq)]}>{bizInd(hq)}</Chip>
                        <span className="text-[10px] font-mono" style={{ color: "#6b4fb3" }}>{t("tier {0}", tier)}</span>
                      </div>
                      <div className="text-xs font-semibold leading-tight mb-1" style={{ color: "#8a6500", minHeight: 28 }}>{t(hq.megacorpName)}</div>
                      <div className="text-[9px] font-mono text-gray-400 space-y-0.5">
                        <div style={{ color: "#8a6500" }}>{t("Megacorp HQ")}</div>
                        <div className="flex items-center justify-between">
                          <span style={{ color: "#b3261a" }}>{t("rent ${0}", rent)}</span>
                          <span style={{ color: live && ep ? "#416180" : "#5d5d60" }}>{t("{0} EP/quarter", live ? ep : 0)}</span>
                        </div>
                        <div title={t("It banks EP instead of producing goods: its industry's price, divided by its tile's tier, every quarter.")}>
                          {t("brand ${0} ÷ {1}", goods, tier)}
                        </div>
                        <div style={{ color: rivals ? "#b3261a" : "#5d5d60" }}
                          title={t("Every RIVAL company standing beside a headquarters takes {0} EP a quarter off its owner. Your own neighbours cost you nothing.", MEGACORP_TITHE_EP)}>
                          {rivals
                            ? t("−{0} EP/quarter · {1}", rivals * MEGACORP_TITHE_EP,
                                t(rivals === 1 ? "{0} rival neighbour" : "{0} rival neighbours", rivals))
                            : t("no rival neighbours")}
                        </div>
                        <div className="text-gray-500" title={hq.footprint.map((pk) => plotLabel(state.board, pk)).join(" + ")}>
                          {hq.footprint.map((pk) => plotShort(state.board, pk)).join(" + ")}
                        </div>
                        <div className="text-gray-500">{t("holds 1 disc and 1 slot — an HQ cannot be sold")}</div>
                      </div>
                      {!live && <div className="text-[9px] text-red-400 mt-0.5">{t("Land unowned — banks no EP")}</div>}
                      {live && !ep && <div className="text-[9px] mt-0.5" style={{ color: "#8a6500" }}>{t("banks nothing until {0} reaches ${1}", bizInd(hq), tier)}</div>}
                    </div>
                  );
                })}
                {!activeBiz(human).length && !megacorpHQs(human).length && <span className="text-xs text-gray-500 italic">{t("None yet.")}</span>}
              </div>
            </div>
            </div>
          </div>

          <div className="side-col space-y-3">
            <div className="rounded-lg p-3" style={{ backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>
              <div data-tut="standings" className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-2 flex items-center gap-1">{t("Standings")} <Help text={t("Score = {0} EP per company level, banked the moment you build or upgrade it, plus {1} EP the first time you build in each industry (once per game). Plus Megacorp tiles, their brand EP and tithe, land awards at every year end, ${2} = 1 EP, and -5 EP per unpaid loan disc. A tie is settled by more active companies, then money, then fewer loan discs. Hover a player for the full breakdown.", levelEP(state), INDUSTRY_DEBUT_EP, CASH_PER_EP)} /></div>
              <div className="space-y-2">
                {[...state.players].sort((a, b) => epTotal(b) - epTotal(a)).map((p) => {
                  return (
                    <div key={p.id} className="pu-player" style={{ borderLeftColor: PLAYER_COLORS[p.id] }}
                      onMouseEnter={(e) => { const r = e.currentTarget.getBoundingClientRect(); setEpHover({ p, x: r.left, y: r.top }); }}
                      onMouseLeave={() => setEpHover(null)}>
                      {/* The player box of the printed set: a name on its colour, the persona
                          under it, and the four numbers a table glances at - cash, points,
                          discs still free and cards in hand. The discs are the same twelve the
                          player board counts: on land, on companies and pledged for loans. */}
                      <div className="pu-player-top">
                        <div className="pu-player-name">
                          <b>{p.name}</b>
                          {state.turnOrder[0] === p.id && <span className="pu-first">1st</span>}
                          {p.discsInBank > 0 && (
                            <span className="pu-loan" title={t("Loan discs - 5 EP each at game end")}>{t("({0} loan)", p.discsInBank)}</span>
                          )}
                          {p.persona && PERSONAS[p.persona] && (
                            <small style={{ color: inkOf(IND_COLOR[PERSONAS[p.persona].ind]) }} title={t(personaBlurb(state, p.persona))}>{t(PERSONAS[p.persona].name)}</small>
                          )}
                        </div>
                        <div className="pu-stat"><b>${Math.round(p.cash)}</b><i>{t("Cash")}</i></div>
                        <div className="pu-stat"><b style={{ color: "#416180" }}>{epTotal(p).toFixed(0)}</b><i>EP</i></div>
                        <div className="pu-stat" title={t("Discs committed: {0} on land, {1} on companies, {2} pledged for loans", plotsOwned(state, p), companySlotsUsed(p), p.discsInBank)}>
                          <b>{discsPerPlayer(state) - discsUsed(state, p)}</b><i>{t("Discs free")}</i>
                        </div>
                        <div className="pu-stat"><b>{p.hand.length}</b><i>{t("Cards")}</i></div>
                      </div>
                      <div className="flex items-center gap-2 text-[9px] font-mono mt-0.5" style={{ color: "#6f6f72" }}>
                        <span title={t("Active companies")}>{t("{0}biz", activeBiz(p).length)}</span>
                        {megacorpHQs(p).length > 0 && (
                          <span title={t("Megacorp HQ: {0}", megacorpHQs(p).map((b) => t(b.megacorpName)).join(", "))}
                            style={{ color: "#8a6500" }}>{t("+{0}MC", megacorpHQs(p).length)}</span>
                        )}
                        <span style={{ color: "#98989b" }}>|</span>
                        <span title={t("Plots owned - the outright leader at every year end scores The Real-Estate Mogul")}
                          style={{ color: landLead.plots.has(p.id) ? "#8a6500" : "#6f6f72" }}>
                          {landLead.plots.has(p.id) ? "\u265B " : ""}{t("{0} plots", plotCount(state, p))}
                        </span>
                        <span style={{ color: "#98989b" }}>|</span>
                        <span title={t("Districts you have a presence in - the outright leader at every year end scores The Omnipresent")}
                          style={{ color: landLead.districts.has(p.id) ? "#8a6500" : "#6f6f72" }}>
                          {landLead.districts.has(p.id) ? "\u265B " : ""}{t("{0} districts", districtCount(state, p))}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="text-[9px] text-gray-600 mt-1.5">{t("Hover a player for a full scoring breakdown.")}</div>
            </div>

            <div className="rounded-lg p-3" style={{ backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>
              <div className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-2 flex items-center gap-1">{t("The Bank")} <Help text={t("Loans give $20 for one disc and cost 5 EP each at game end; you may buy discs back at year end for $30/$40, and for $50 at the third year end of the three-year game. Distressed companies sit here until someone renovates them via M&amp;A - Buy. The players are listed in TURN ORDER: delivery is handed round in that sequence, and Reposition moves a player to the front of it.")} /></div>
              <div className="text-[9px] text-gray-500 mb-1.5">{t("Loan discs (−5 EP each at game end) ·")} <span title={t("Delivery is handed round in this order")}>{t("in turn order")}</span>:</div>
              <div className="space-y-1 mb-2">
                {/* Seat order until now, which is fixed for the whole game and tells
                    nobody anything. This list was the only per-player roster on screen
                    that was not already sorted by something, so it is where the turn
                    order goes - no new panel on an already full screen. */}
                {bankOrder.players.map((p, i) => {
                  const sold = bankOrder.soldThrough >= 0 && i < bankOrder.soldThrough;
                  const selling = bankOrder.soldThrough >= 0 && i === bankOrder.soldThrough;
                  return (
                    <div key={p.id} className="flex items-center justify-between text-[10px] rounded p-1"
                      style={{ backgroundColor: "#f5f5f8", opacity: sold ? 0.5 : 1,
                        border: selling ? "1px solid #749dc4" : "1px solid transparent" }}>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[9px]" style={{ color: i === 0 ? "#416180" : "#8a8a8d", minWidth: 16 }}>{ordinal(i + 1)}</span>
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PLAYER_COLORS[p.id] }} />
                        <span className={p.id === human.id ? "text-gray-100 font-semibold" : "text-gray-300"}>{p.name}</span>
                        {selling && <span className="font-mono text-[8px]" style={{ color: "#416180" }}>{t("selling")}</span>}
                        {sold && <span className="font-mono text-[8px] text-gray-500">{t("sold")}</span>}
                      </div>
                      <span className="font-mono text-gray-400">{t(p.discsInBank === 1 ? "{0} disc" : "{0} discs", p.discsInBank)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="text-[9px] text-gray-500 mb-1.5">{t("Distressed companies (renovate via M&A → Buy):")}</div>
              <div className="space-y-1 overflow-y-auto" style={{ maxHeight: 120 }}>
                {state.players.flatMap((p) => p.businesses.filter((b) => b.distressed).map((b) => (
                  <div key={b.id} className="flex items-center justify-between text-[9px] rounded p-1" style={{ backgroundColor: "#f5f5f8", border: `1px solid ${IND_COLOR[b.bp.ind]}44` }}>
                    <span className="text-gray-300">{t(b.bp.name)}
                      <span className="font-mono text-gray-500"> &middot; {b.footprint.map((pk) => plotLabel(state.board, pk)).join(" + ")}</span>
                    </span>
                    <span className="font-mono text-gray-500">{b.bp.ind} L{b.level}</span>
                  </div>
                )))}
                {!state.players.some((p) => p.businesses.some((b) => b.distressed)) && <div className="text-[9px] text-gray-600 italic">{t("None yet.")}</div>}
              </div>
            </div>

            {/* Pots, decks and abilities are reference material for the same six
                industries; they share one card each rather than three tabs. */}
            <IndustryReference state={state} />

            {/* The Megacorp list is short; the log shares its frame so the column
                keeps a single, full-width block instead of two stubby ones. */}
            <div data-tut="megacorps" className="rounded-lg p-3 mega-log" style={{ backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>

              <div className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-2 flex items-center gap-1">{t("Megacorp tiles ({0} left)", state.megacorpPool.length)} <Help text={t("Merge the exact combination of company levels shown to claim a tile. One of the merged companies becomes the HQ: it keeps its building and your disc and stops trading, but it still draws its industry's pot share, banks its industry's price DIVIDED BY THE TILE'S TIER as EP every quarter (the \u00f7 number on each tile, rounded down - so a \u00f72 tile on a $7 good pays 3 EP a quarter, and pays nothing at all while the price is below the tier), counts as a Logistic Hub for anything built beside it, and pays {0} EP a quarter to every RIVAL company standing beside it - your own neighbours cost you nothing, since they pay themselves. You pay its ground rent from pocket, and it collects nothing if you sell the land under it. The rest go distressed. Each Megacorp locks one of your company slots; the first to go public wins the IPO tile, which adds a sixth bay.", MEGACORP_TITHE_EP)} /></div>
              <div className="overflow-y-auto" style={{ maxHeight: 190, display: "grid", gap: 3 }}>
                {state.megacorpPool.map(([name, combo, ep], i) => (
                  /* A charter, as the printed tile reads: the name, a square for every
                     company it asks for with that company's level in it, the tier, and
                     the points it pays at once. THE TIER IS THE DIVISOR - the headquarters
                     banks its industry's price divided by it every quarter for the rest of
                     the game - so a player choosing between two charters has to see it. */
                  <div key={i} className="pu-charter">
                    <span className="pu-charter-name">{t(name)}</span>
                    <span className="pu-charter-need">
                      {Object.entries(combo).flatMap(([l, k]) => Array.from({ length: k }, (_, j) => <i key={l + "-" + j} title={`Level ${l}`}>L{l}</i>))}
                    </span>
                    <span className="pu-charter-tier" title={`Tier ${MEGACORP_TIER[name] || 1}: this headquarters banks its industry's price divided by ${MEGACORP_TIER[name] || 1}, every quarter. A lower divisor is better.`}>&divide;{MEGACORP_TIER[name] || 1}</span>
                    <span className="pu-charter-ep">{"\u2605"}{ep}</span>
                  </div>
                ))}
              </div>
              <div className="text-[9px] text-gray-600 mt-1">{state.ipoTileClaimed ? t("IPO tile taken — both Board Meeting seats are open.") : t("IPO tile: a sixth company bay and Board Meeting's second seat, to whoever forms the first Megacorp.")}</div>
              <div style={{ height: 1, backgroundColor: "#e7e7ea", margin: "10px 0" }} />

              <div className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-2">{t("Log")}</div>
              <div className="space-y-1 overflow-y-auto" style={{ maxHeight: 220 }}>
                {/* A line arrives as a key and its values. A value that is itself
                    game text - a card name, "(SOLVENCY - half price)" - is
                    translated too; a value that is a PLAYER'S NAME never is, even
                    if somebody names themselves after a game term. */}
                {logs.map((l) => (
                  <div key={l.id} className="text-[10px] font-mono leading-snug" style={{ color: l.pid !== null ? PLAYER_COLORS[l.pid] : "#5d5d60" }}>
                    {l.k === undefined ? l.msg
                      : t(l.k, ...(l.a || []).map((x) => (typeof x === "string" && !playerNames.has(x) ? t(x) : x)))}
                  </div>
                ))}
                <div ref={logEndRef} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SetupScreen({ numBots, setNumBots, onStart, playerName, setPlayerName, onTutorial, personas, setPersonas, variants, setVariants }) {
  const [showVariants, setShowVariants] = useState(false);
  const variantsOn = VARIANTS.filter((v) => variants[v.key]);
  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: "#f2f2f3" }}>
      <div className="max-w-md w-full rounded-xl p-6" style={{ backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>
        <h1 className="text-2xl font-bold text-white tracking-tight mb-1">{t("ENTREPRENEURS")}</h1>
        <p className="text-sm text-gray-400 mb-6">{t("Build, pay, earn, score — 2 fiscal years, solo vs bots.")}</p>
        {onTutorial && (
          <button onClick={onTutorial} className="w-full mb-5 py-2 rounded-md text-xs font-semibold"
            style={{ backgroundColor: "#f5f5f8", border: "1px solid #749dc4", color: "#416180" }}>
            {t("New here? Read How to play first")}
          </button>
        )}
        <div className="mb-5">
          <div className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-2">{t("Your name")}</div>
          <input value={playerName} onChange={(e) => setPlayerName(e.target.value)} placeholder="You" maxLength={16}
            className="w-full rounded-md px-3 py-2 text-sm"
            style={{ backgroundColor: "#f5f5f8", border: "1px solid #d4d4d7", color: "#1d1f20", outline: "none" }} />
        </div>
        <div className="mb-5">
          <button onClick={() => setPersonas(!personas)}
            className="w-full rounded-md px-3 py-2 text-left"
            style={{ backgroundColor: "#f5f5f8", border: `1px solid ${personas ? "#749dc4" : "#d4d4d7"}` }}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: personas ? "#416180" : "#5d5d60" }}>
                {t("Personas")} {personas ? t("ON") : t("OFF")}
              </span>
              <span className="text-[10px]" style={{ color: personas ? "#416180" : "#6f6f72" }}>
                {personas ? "\u2713" : ""}
              </span>
            </div>
            <div className="text-[10px] text-gray-500 mt-0.5">
              {t("Deal each player a random specialist power, one per industry.")}
            </div>
          </button>

          {/* The same variants the online host can set. Folded away by default, so
              the standard game stays one click from the front door. */}
          <button onClick={() => setShowVariants((v) => !v)}
            className="w-full text-left text-[11px] mt-2 px-1"
            style={{ background: "none", border: "none", color: "#5d5d60", cursor: "pointer" }}>
            {showVariants ? "\u25be" : "\u25b8"} {t("Rule variants")}
            {variantsOn.length ? <span style={{ color: "#416180" }}> &mdash; {t("{0} on", variantsOn.length)}</span>
              : <span style={{ color: "#8a8a8d" }}> {t("— standard rules")}</span>}
          </button>
          {showVariants && VARIANTS.map((v) => (
            <button key={v.key} onClick={() => {
                const next = { ...variants, [v.key]: !variants[v.key] };
                /* Turning the beginner game on with five bots already chosen
                   would leave a count the table cannot seat and no button lit.
                   The server re-clamps for the same reason. */
                if (next.beginner) setNumBots((b) => Math.min(b, 3));
                setVariants(next);
              }}
              className="w-full rounded-md px-3 py-2 text-left mt-1.5"
              style={{ backgroundColor: "#f5f5f8", border: `1px solid ${variants[v.key] ? "#749dc4" : "#d4d4d7"}` }}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold" style={{ color: variants[v.key] ? "#416180" : "#5d5d60" }}>{t(v.name)}</span>
                <span className="text-[10px] shrink-0" style={{ color: variants[v.key] ? "#416180" : "#8a8a8d" }}>
                  {variants[v.key] ? t("ON") + " \u2713" : t("OFF")}
                </span>
              </div>
              <div className="text-[10px] text-gray-500 mt-0.5" style={{ lineHeight: 1.4 }}>{t(v.blurb)}</div>
            </button>
          ))}
        </div>
        <div className="mb-6">
          <div className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-2">{t("Opponents")}</div>
          {/* The beginner game seats four, and the engine clamps a bigger table
              back down to it. Offering five bots there and then handing over
              three reads as a bug rather than a rule, so the buttons that
              cannot be honoured are not shown. */}
          <div className="flex gap-1">
            {(variants.beginner ? [1, 2, 3] : [1, 2, 3, 4, 5]).map((n) => (
              <button key={n} onClick={() => setNumBots(n)}
                className="flex-1 py-2 rounded-md text-[11px] font-semibold transition whitespace-nowrap"
                style={{ backgroundColor: numBots === n ? "#5980a6" : "#f5f5f8", color: numBots === n ? "#2c455d" : "#5d5d60", border: "1px solid #d4d4d7" }}>
                {t(n > 1 ? "{0} bots" : "{0} bot", n)}
              </button>
            ))}
          </div>
          <div className="text-[10px] text-gray-500 mt-1.5" style={{ lineHeight: 1.4 }}>
            {variants.beginner
              ? t("The beginner game seats four. It deals four personas from a pool of four, so every player has one and none is left over.")
              : t("A table seats six. All four Megacorp tiers are in from four players. The fifth and sixth seats open a fifth and sixth slot on each of the three working tracks, and draw three, then four, tiles from each tier instead of two.")}
          </div>
        </div>
        <div className="mb-6 flex flex-wrap gap-1.5">
          {INDUSTRIES.map((ind) => (<Chip key={ind} color={IND_COLOR[ind]}>{t(IND_NAME[ind])}</Chip>))}
        </div>
        <button onClick={onStart} className="w-full py-2.5 rounded-md text-sm font-bold" style={{ backgroundColor: "#5980a6", color: "#ffffff" }}>
          {t("Start Game")}
        </button>
      </div>
    </div>
  );
}

/* ---------------- Help affordance ----------------
   A small "?" the player can tap or hover for a plain-language explanation.
   Used across the panels so a first-timer can learn the game in place. */
export function Floating({ children }) {
  if (typeof document === "undefined") return null;
  return createPortal(children, document.body);
}
function Help({ text, label }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const show = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const W = 250, PAD = 8;
    const vw = window.innerWidth, vh = window.innerHeight;
    // keep the panel inside the viewport, flipping to the left of the icon if needed
    const x = Math.min(Math.max(PAD, r.right + 8), vw - W - PAD);
    const y = Math.min(Math.max(PAD, r.top - 4), vh - 120);
    setPos({ x, y });
    setOpen(true);
  };
  return (
    <span style={{ display: "inline-flex" }}>
      <button
        onClick={(e) => { e.stopPropagation(); if (open) setOpen(false); else show(e); }}
        onMouseEnter={show}
        onMouseLeave={() => setOpen(false)}
        aria-label={label || "Help"}
        style={{
          width: 13, height: 13, borderRadius: "50%", lineHeight: "11px",
          fontSize: 9, fontWeight: 700, color: "#5d5d60",
          backgroundColor: "#f5f5f8", border: "1px solid #b7b7ba",
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          cursor: "help", flexShrink: 0,
        }}
      >?</button>
      {open && (
        <Floating><span style={{
          position: "fixed", left: pos.x, top: pos.y, zIndex: 9999, width: 250,
          backgroundColor: "#f2f2f3", border: "1px solid #b7b7ba", borderRadius: 6,
          padding: "7px 9px", fontSize: 10, lineHeight: 1.45, color: "#2b2b2d",
          boxShadow: "0 6px 20px rgba(43,43,45,0.2)", pointerEvents: "none",
          fontWeight: 400, textTransform: "none", letterSpacing: 0,
        }}>{text}</span></Floating>
      )}
    </span>
  );
}

/* ---------------- Industry reference ----------------
   Pots, decks and abilities were three tabs over the same six industries, which
   meant the two numbers you actually compare when choosing what to build - what
   an industry's pot is worth, and what its deck is offering - could never be
   read at the same time. They are one card per industry now. The ability is the
   one part that never changes all game, so it moves to hover rather than taking
   permanent space. */
function IndustryReference({ state }) {
  const [over, setOver] = useState(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const enter = (ind) => (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const W = 230, PAD = 8;
    const vw = typeof window !== "undefined" ? window.innerWidth : 1400;
    const vh = typeof window !== "undefined" ? window.innerHeight : 900;
    setPos({
      x: Math.min(Math.max(PAD, r.left), vw - W - PAD),
      y: Math.min(Math.max(PAD, r.bottom + 6), Math.max(PAD, vh - 330)),
    });
    setOver(ind);
  };
  const deckHelp = hasVariant(state, "orderedDecks")
    ? t("Six separate decks, each ordered level 1 on top through level 3 at the bottom. The top card is always public, so RESEARCH is a real choice: you pick which deck to draw from.")
    : t("Six separate decks, each shuffled whole, so any level can be on top. The top card is always public, so RESEARCH is a real choice: you pick which deck to draw from.");
  return (
    <div className="rounded-lg p-3" style={{ backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>
      <div data-tut="pots" className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-1 flex items-center gap-1">
        {t("Industries")}
        <Help text={t("POT \u2014 a company's supplier bill lands in its suppliers' pots (its ground rent is billed separately, to landlords). Each quarter every pot is split evenly among the active businesses of that industry and any Megacorp HQ of that industry \u2014 one equal share each, whatever their size \u2014 and any remainder rides forward. A pot with nobody to pay keeps growing, so supplying an industry nobody builds is very lucrative.") + "\n\n" + t("DECK \u2014 ") + deckHelp} />
      </div>
      <div className="text-[9px] text-gray-500 mb-2">
        {t("Price, then the pot. Hover an industry for what it does and the top Blueprint of its deck.")}
      </div>
      <div className="pu-market">
        {INDUSTRIES.map((ind) => {
          const pot = state.pots ? state.pots[ind] : 0;
          const { n, levels } = potRecipients(state, ind);
          const deck = state.decks[ind];
          const top = deck && deck[0];
          return (
            <div key={ind} className="pu-mrow" onMouseEnter={enter(ind)} onMouseLeave={() => setOver(null)} onClick={enter(ind)}>
              <IndLogo ind={ind} size={22} />
              <PriceTrack cell={trackCell(state.pm, ind)} cells={CELL_MAX} min={PRICE_MIN} max={PRICE_MAX} base={BASE_PRICE[ind]} color={IND_COLOR[ind]} />
              <span className="pu-price">${price(state.pm, ind)}</span>
              <span className={"pu-pot" + (pot > 0 ? "" : " empty")} style={{ backgroundColor: tintOf(IND_COLOR[ind], 0.82) }}><small>{t("pot")}</small>${pot.toFixed(0)}</span>
              <span className="pu-mnote">
                {n ? t("{0} biz · {1} lvl", n, levels) : t("no takers — carries over")}
                {" \u00b7 "}
                {top ? <>L{top.lvl} {t(top.name)} ({t("{0} left", deck.length)})</> : t("Deck empty")}
              </span>
            </div>
          );
        })}
      </div>
      {over && (
        <Floating><span style={{
          position: "fixed", left: pos.x, top: pos.y, zIndex: 9999, width: 230,
          backgroundColor: "#ffffff", border: "1px solid #1d1f20", borderRadius: 2,
          padding: "7px 9px", fontSize: 10, lineHeight: 1.45, color: "#2b2b2d",
          boxShadow: "0 6px 20px rgba(43,43,45,0.2)", pointerEvents: "none",
        }}>
          <span style={{ color: inkOf(IND_COLOR[over]), fontWeight: 700 }}>{t(IND_NAME[over] || over)}</span>
          <br />{t(IND_ABILITY[over])}
          {state.decks[over] && state.decks[over][0] && (
            <span style={{ display: "block", marginTop: 6 }}>
              <span className="pu-lab" style={{ display: "block", marginBottom: 3 }}>{t("Top of the deck")}</span>
              <BPCard state={state} bp={state.decks[over][0]} />
            </span>
          )}
        </span></Floating>
      )}
    </div>
  );
}

/* ---------------- Starting BP draft ----------------
   Seating is random and the draft runs in reverse seat order, so the last
   player picks first. Bots have already taken theirs; this is the human's turn. */
function DraftScreen({ state, log, onDone, seatId, host, onKick, spectator }) {
  // A spectator holds no seat, so fall back to any human just to have something to
  // render; the draft controls below are hidden for them anyway.
  const human = (seatId != null ? state.players.find((p) => p.id === seatId) : null)
             || state.players.find((p) => p.isHuman)
             || state.players[0];
  const need = (state.draftCounts && state.draftCounts[human.id] != null)
    ? state.draftCounts[human.id] : (state.humanDraftCount || 0);
  const myTurn = !spectator && (seatId == null || state.awaitingPlayerId === seatId);
  const waitingFor = !myTurn && state.awaitingPlayerId != null
    ? (state.players.find((p) => p.id === state.awaitingPlayerId) || {}).name : null;
  const [, force] = useState(0);
  const picked = human.hand.length;
  const seat = state.turnOrder.indexOf(human.id) + 1;
  const ord = seat === 1 ? "1st" : seat === 2 ? "2nd" : seat === 3 ? "3rd" : `${seat}th`;

  function take(ind) {
    if (!myTurn) return;
    if (picked >= need) return;
    if (!state.decks[ind] || !state.decks[ind].length) return;
    if (NET) return NET.send("draft", { ind });
    const card = state.decks[ind].shift();
    human.hand.push(card);
    state.draftTaken = state.draftTaken || [];
    state.draftTaken.push(card.ind);
    log(logMsg("You draft {0} ({1} L{2}).", card.name, card.ind, card.lvl), human.id);
    force((v) => v + 1);
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: "#f2f2f3" }}>
      <div className="w-full rounded-xl p-6" style={{ maxWidth: 620, backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>
        <h1 className="text-xl font-bold text-white mb-1">{t("Draft your starting Blueprints")}</h1>
        <p className="text-sm text-gray-400 mb-1">
          {t("You are seated {0} this game.", t(ord))}{" "}
          {t(need === 1 ? "Later seats start with less cash but draft earlier — pick {0} card." : "Later seats start with less cash but draft earlier — pick {0} cards.", need)}
        </p>
        <p className="text-[11px] text-gray-500 mb-4">
          {hasVariant(state, "orderedDecks")
            ? t("Each industry deck is ordered level 1 on top, level 3 at the bottom, and its top card is always public.")
            : t("Each deck is shuffled whole, so any level can be on top — a level 3 may be there from the first draft. Its top card is always public.")}
        </p>

        {/* Personas are dealt before the draft and are public, so everyone can weigh
            their own specialism \u2014 and everyone else's \u2014 while choosing Blueprints. */}
        {human.persona && PERSONAS[human.persona] && (
          <div className="rounded-md p-3 mb-3" style={{
            backgroundColor: "#f5f5f8",
            border: `1px solid ${IND_COLOR[PERSONAS[human.persona].ind]}`,
          }}>
            <div className="flex items-center gap-2 mb-1">
              <Chip color={IND_COLOR[PERSONAS[human.persona].ind]}>{PERSONAS[human.persona].ind}</Chip>
              <span className="text-sm font-bold text-white">{t("You are the")} {t(PERSONAS[human.persona].name)}</span>
            </div>
            <div className="text-[11px] text-gray-300 leading-snug">{t(personaBlurb(state, human.persona))}</div>
            <div className="text-[10px] mt-1.5" style={{ color: inkOf(IND_COLOR[PERSONAS[human.persona].ind]) }}>
              {t("Worth weighing as you draft — but the {0} EP for entering each industry still rewards breadth.", INDUSTRY_DEBUT_EP)}
            </div>
          </div>
        )}

        {state.players.some((p) => p.persona && p.id !== human.id) && (
          <div className="mb-4">
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
              {t("Others at the table")}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {state.players.filter((p) => p.persona && p.id !== human.id).map((p) => (
                <div key={p.id} className="rounded px-2 py-1" title={t(personaBlurb(state, p.persona))}
                  style={{ backgroundColor: "#f5f5f8", border: `1px solid ${IND_COLOR[PERSONAS[p.persona].ind]}55` }}>
                  <span className="text-[10px] text-gray-400">{p.name}: </span>
                  <span className="text-[10px] font-bold" style={{ color: inkOf(IND_COLOR[PERSONAS[p.persona].ind]) }}>
                    {t(PERSONAS[p.persona].name)}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-[10px] text-gray-600 mt-1.5">
              {t("Expect them to lean into those industries — and the prices to move accordingly.")}
            </div>
          </div>
        )}

        {/* The same signal the bots read: every card taken so far. Drafting into a deck
            the table is raiding means that industry's price will be low when you build. */}
        {state.draftTaken && state.draftTaken.length > 0 && (
          <div className="mb-4">
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
              {t("Taken so far — and what it does to prices")}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INDUSTRIES.map((ind) => {
                const taken = state.draftTaken.filter((x) => x === ind).length;
                const bumps = draftedPressure(state.draftTaken.map((x) => BP_DATA.find((b) => b.ind === x && b.lvl === 1)).filter(Boolean));
                const px = expectedDraftPrice(ind, bumps);
                const up = px > BASE_PRICE[ind], down = px < BASE_PRICE[ind];
                return (
                  <div key={ind} className="rounded px-1.5 py-1" style={{
                    backgroundColor: "#f5f5f8",
                    border: `1px solid ${taken ? IND_COLOR[ind] : "#d4d4d7"}`,
                  }}>
                    <span className="text-[10px] font-bold" style={{ color: inkOf(IND_COLOR[ind]) }}>{ind}</span>
                    <span className="text-[10px] font-mono text-gray-400"> &times;{taken}</span>
                    <span className="text-[10px] font-mono ml-1" style={{
                      color: up ? "#416180" : down ? "#b3261a" : "#6f6f72",
                    }}>${px}{up ? " \u2191" : down ? " \u2193" : ""}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {/* As many columns as whole cards fit: three on a desk, two on a phone, where a
            third of the screen is too narrow for a card to be read. */}
        <div className="mb-5" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(164px, 1fr))", gap: 8 }}>
          {INDUSTRIES.map((ind) => {
            const deck = state.decks[ind] || [];
            const top = deck[0];
            const done = picked >= need;
            return (
              <div key={ind}>
                <div className="pu-lab mb-1">{t(IND_NAME[ind])}</div>
                {top
                  ? <BPCard state={state} bp={top} player={human} onClick={() => take(ind)} disabled={done || !myTurn} width="100%" note={t("{0} left", deck.length)} />
                  : <div className="text-[10px] text-gray-600 italic" style={{ padding: 8, border: "1px dashed #b7b7ba" }}>{t("Empty")}</div>}
              </div>
            );
          })}
        </div>

        <div className="rounded-md p-2 mb-4" style={{ backgroundColor: "#fafafb" }}>
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">{t("Your hand")} &mdash; {picked}/{need}</div>
          <div className="flex flex-wrap gap-2">
            {human.hand.map((bp, i) => <BPCard key={i} state={state} bp={bp} player={human} />)}
            {!picked && <span className="text-[10px] text-gray-600 italic">{t("Nothing drafted yet.")}</span>}
          </div>
        </div>

        {waitingFor ? (
          <>
            <div className="w-full py-2.5 rounded-md text-sm font-bold text-center"
              style={{ backgroundColor: "#f5f5f8", color: "#416180" }}>
              {t("Waiting for {0} to draft…", waitingFor)}
            </div>
            {/* Drafting is the first thing that happens, so it is where a player who
                never made it into the game leaves everyone else stranded. */}
            {host && onKick && state.awaitingPlayerId != null && state.awaitingPlayerId !== seatId && (
              <div className="mt-2 pt-2 text-center" style={{ borderTop: "1px solid #d4d4d7" }}>
                <div className="text-[10px] text-gray-500 mb-1.5">
                  {t("If {0} has disconnected, you can hand their seat to a bot.", waitingFor)}
                </div>
                <button onClick={() => {
                    if (window.confirm(t("Replace {0} with a bot for the rest of the game? They will not be able to rejoin.", waitingFor))) onKick(state.awaitingPlayerId);
                  }}
                  className="text-[10px] px-2 py-1 rounded"
                  style={{ backgroundColor: "#fcf6e1", border: "1px solid #dccb93", color: "#8a6500", cursor: "pointer" }}>
                  {t("Replace {0} with a bot", waitingFor)}
                </button>
              </div>
            )}
          </>
        ) : onDone ? (
          <button onClick={onDone} disabled={picked < need}
            className="w-full py-2.5 rounded-md text-sm font-bold disabled:opacity-30"
            style={{ backgroundColor: "#5980a6", color: "#ffffff" }}>
            {picked < need ? t("Pick {0} more", need - picked) : t("Start Year 1")}
          </button>
        ) : (
          <div className="w-full py-2.5 rounded-md text-sm font-bold text-center"
            style={{ backgroundColor: "#f5f5f8", color: "#5d5d60" }}>
            {picked < need ? t("Pick {0} more", need - picked) : t("Waiting for the others…")}
          </div>
        )}
      </div>
    </div>
  );
}

/* The deadline, announced.

   A second Megacorp does not end the game - it CALLS the final quarter, and everyone
   gets that quarter to answer it. That is the single most consequential thing that can
   happen without the player doing it, and it used to arrive as one line in a log nobody
   reads mid-turn: people found out the game was over by the game being over.

   Every client already has state.finalQuarter in its synced state, so this needs no
   message of its own - each player sees it the moment their board updates, whether they
   are the one who triggered it or not. */
function FinalQuarterNotice({ state, human, onClose }) {
  const q = state.finalQuarter;
  const callers = state.players.filter((p) => megacorpHQs(p).length >= MEGACORPS_TO_END);
  const mine = callers.some((p) => p.id === human.id);
  const who = callers.map((p) => p.name).join(" " + t("and") + " ") || t("Somebody");
  const quartersLeft = Math.max(0, q - state.quarter + 1);
  return (
    <Floating>
      <div style={{ position: "fixed", inset: 0, zIndex: 10050, backgroundColor: "rgba(29,31,32,.5)" }} />
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 10051 }} />
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-label={t("Final quarter called")} style={{
        position: "fixed", left: "50%", top: "50%", transform: "translate(-50%,-50%)",
        width: "min(92vw,460px)", zIndex: 10052, backgroundColor: "#ffffff",
        border: "1px solid #e8930c", borderRadius: 12, padding: 20,
        boxShadow: "0 20px 60px rgba(43,43,45,0.26)",
      }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.4, color: "#b86e00", marginBottom: 6 }}>
          {t("⏹ THE DEADLINE IS CALLED")}
        </div>
        <div style={{ fontSize: 17, fontWeight: 800, color: "#1d1f20", marginBottom: 10 }}>
          {t("Quarter {0} is the FINAL quarter.", q)}
        </div>
        <div style={{ fontSize: 12.5, color: "#424244", lineHeight: 1.55 }}>
          {mine
            ? t("You have launched your {0} Megacorp, which calls the end of the game.", t(MEGACORPS_TO_END === 2 ? "second" : `${MEGACORPS_TO_END}th`))
            : t(callers.length > 1 ? "{0} have launched a {1} Megacorp, which calls the end of the game."
                                   : "{0} has launched a {1} Megacorp, which calls the end of the game.",
                who, t(MEGACORPS_TO_END === 2 ? "second" : `${MEGACORPS_TO_END}th`))}
          {" "}{t("Everyone still plays Quarter {0} in full — it is a deadline, not a finish line.", q)}
        </div>
        <div style={{ fontSize: 12.5, color: "#424244", lineHeight: 1.55, marginTop: 10 }}>
          {quartersLeft <= 1
            ? (isBeginner(state)
                ? t("This is the last quarter. Cash scores only what you spent on EP at a year end, and every loan disc still in the bank costs you 5.")
                : t("This is the last quarter. Cash scores 1 EP per ${0}, and every loan disc still in the bank costs you 5.", CASH_PER_EP))
            : t("That leaves {0} quarters, this one included. Anything you cannot finish by then scores nothing, and loan discs still cost 5 EP each.", quartersLeft)}
        </div>
        <button onClick={onClose} style={{
          marginTop: 16, width: "100%", padding: "9px 0", borderRadius: 8, border: "none",
          backgroundColor: "#e8930c", color: "#1a1206", fontSize: 13, fontWeight: 800, cursor: "pointer",
        }}>{t("Understood")}</button>
      </div>
    </Floating>
  );
}

/* How long the match has been running, as a clock.

   This used to be built inline in two places from three variables, and the
   minutes were TOTAL minutes rather than minutes within the hour:

     const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
     {hh > 0 ? `${hh}:` : ""}{mm}:{ss}

   so a game two hours and ten minutes old rendered as "2:130:45" - the hours
   counted once as 2 and again inside the 130. Past a day it grew a third digit
   and stopped looking like a time at all. One function now, used by both. */
function formatElapsed(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const d = Math.floor(s / 86400);
  const h = Math.floor(s / 3600) % 24;
  const m = Math.floor(s / 60) % 60;
  const ss = String(s % 60).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  if (d > 0) return `${d}d ${h}:${mm}:${ss}`;
  if (h > 0) return `${h}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}

/* A small stack of pips reads faster than "L3" when scanning a list of Megacorp
   requirements: one filled block per level, so height maps to company size. */
/* Shows the whole match at a glance - which year, which quarter, which phase - rather
   than a single line naming only the current step. */
function MatchTracker({ state, elapsed, lastActive, idleLimit }) {
  const year = Math.ceil(state.quarter / 4);
  const qInYear = ((state.quarter - 1) % 4) + 1;
  /* Three phases since v23: the two where you act, and one where the quarter closes
     around you - bills, revenue by band, the pots, the hub, the year end. */
  const PHASES = [
    ["planning", "Planning"], ["resolving", "Action"], ["closing", "Closing"],
  ];
  const phaseNow =
    state.phase === "planning" ? "planning"
    : state.phase === "resolving" ? "resolving"
    : ["production", "supplyChain", "factoryTarget", "delivering", "liquidating", "placingLH", "repayingLoans"].includes(state.phase) ? "closing"
    : null;
  const detail =
    state.phase === "production" ? t("bills and revenue") :
    state.phase === "delivering" ? "B2C" :
    state.phase === "liquidating" ? t("cash shortfall") :
    state.phase === "supplyChain" ? t("supply chain") :
    state.phase === "factoryTarget" ? t("bills and revenue") :
    state.phase === "placingLH" ? t("hub placement") :
    state.phase === "repayingLoans" ? t("loan repayment") : null;
  const pill = (label, on, done) => (
    <span key={label} style={{
      padding: "1.5px 6px", borderRadius: 3, fontSize: 10.5, fontWeight: on ? 800 : 600,
      backgroundColor: on ? "#5980a6" : "transparent",
      color: on ? "#2c455d" : done ? "#6f6f72" : "#5d5d60",
      border: `1px solid ${on ? "#5980a6" : "#d4d4d7"}`,
    }}>{label}</span>
  );
  const clock = formatElapsed(elapsed);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1" style={{ fontSize: 10.5 }}>
      <PhaseClock phase={phaseNow} detail={detail} quarter={state.quarter} lastQuarter={finalQuarterOf(state)} />
      <span title={t("Time played")} className="font-mono" style={{ color: "#5d5d60" }}>{clock}</span>
      {/* How long since anybody did anything, and what happens if that keeps up.
          A table where somebody stopped answering is closed after idleLimit, and
          the play in it is written down as unfinished - so the countdown is worth
          seeing before it runs out rather than after. */}
      {!!lastActive && !!idleLimit && (() => {
        /* Date.now() is fresh on every render, and `elapsed` ticks once a second
           above, so this counts up on its own without a timer of its own. */
        const idle = Math.max(0, Date.now() - lastActive);
        const left = idleLimit - idle;
        const hours = Math.round(idleLimit / 3600000);
        // quiet until it is worth noticing, then louder as it runs out
        const colour = left <= 3600000 ? "#b3261a" : left <= 6 * 3600000 ? "#8a6500" : "#6f6f72";
        return (
          <>
            <span style={{ color: "#98989b" }}>|</span>
            <span style={{ color: colour }}
              title={t("Nobody has done anything for {0}. A game left alone for {1} hours is closed, and what was played in it is recorded as unfinished.", formatElapsed(idle / 1000), hours)}>
              {t("idle {0}", formatElapsed(idle / 1000))}
              {left <= 6 * 3600000 && (
                <span> &middot; {t("closes in {0}", formatElapsed(Math.max(0, left) / 1000))}</span>
              )}
            </span>
          </>
        );
      })()}
    </div>
  );
}
function GameOverScreen({ state, onRestart, online, onReview, elapsed }) {
  const ranked = [...state.players].sort(finalRank);
  const clock = formatElapsed(elapsed || 0);
  return (
    <div className="w-full min-h-screen flex items-start justify-center p-4 overflow-y-auto" style={{ backgroundColor: "#f2f2f3" }}>
      <div className="w-full rounded-xl p-6" style={{ maxWidth: 1200, backgroundColor: "#ffffff", border: "1px solid #d4d4d7" }}>
        <div className="flex items-baseline justify-between mb-1 flex-wrap gap-2">
          <h1 className="text-xl font-bold text-white">{t("Game Over")}</h1>
          <span className="text-xs font-mono text-gray-500">
            {t("match time {0}", clock)}
          </span>
        </div>
        <p className="text-sm text-gray-400 mb-5">{t("{0} wins with {1} EP.", ranked[0].name, ranked[0].epBank.toFixed(0))}</p>
        <div className="gameover-grid mb-6">
          {ranked.map((p, i) => {
            const open = true;                       // all breakdowns visible at once
            const log = p.epLog || [];
            const positives = log.filter((e) => e.amount > 0).reduce((s, e) => s + e.amount, 0);
            const negatives = log.filter((e) => e.amount < 0).reduce((s, e) => s + e.amount, 0);
            return (
              <div key={p.id} className="rounded-md" style={{ backgroundColor: i === 0 ? "#e3effb" : "#f5f5f8", border: i === 0 ? "1px solid #749dc4" : "1px solid transparent" }}>
                <div className="w-full flex items-center justify-between p-2.5 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-gray-500">#{i + 1}</span>
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PLAYER_COLORS[p.id] }} />
                    <span className="text-sm font-semibold text-gray-200">{p.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono font-bold text-white">{p.epBank.toFixed(0)} EP</span>
                  </div>
                </div>
                {open && (
                  <div className="px-2.5 pb-2.5">
                    <div className="rounded p-2" style={{ backgroundColor: "#fafafb" }}>
                      {!log.length && <div className="text-[10px] text-gray-500 italic">{t("No points scored.")}</div>}
                      <div className="space-y-0.5">
                        {log.map((e, k) => (
                          <div key={k} className="flex items-start justify-between gap-2 text-[10px]">
                            <span className="text-gray-300 leading-tight">
                              {epText(e)}{e.quarter ? <span className="text-gray-600"> &middot; Q{e.quarter}</span> : null}
                            </span>
                            <span className="font-mono shrink-0" style={{ color: e.amount < 0 ? "#b3261a" : "#416180" }}>
                              {e.amount > 0 ? "+" : ""}{e.amount.toFixed(0)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <RentLine p={p} />
                      {log.length > 0 && (
                        <div className="flex items-center justify-between mt-1.5 pt-1.5 text-[10px] font-mono" style={{ borderTop: "1px solid #d4d4d7" }}>
                          <span className="text-gray-500">
                            {t("earned +{0}", positives.toFixed(0))}{negatives < 0 ? t(", lost {0}", negatives.toFixed(0)) : ""}
                          </span>
                          <span className="font-bold" style={{ color: "#416180" }}>{p.epBank.toFixed(0)} EP</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {online && !online.host ? (
          <div className="w-full py-2.5 rounded-md text-sm font-bold text-center"
            style={{ backgroundColor: "#f5f5f8", color: "#416180" }}>
            {t("Waiting for the host to start a rematch…")}
          </div>
        ) : (
        <button onClick={onRestart} className="w-full py-2.5 rounded-md text-sm font-bold" style={{ backgroundColor: "#5980a6", color: "#ffffff" }}>
          {online ? t("Play again — same players") : t("Play Again")}
        </button>
        )}
        {onReview && (
          <button onClick={onReview} className="w-full mt-2 py-2 rounded-md text-xs font-semibold"
            style={{ backgroundColor: "#f5f5f8", color: "#5d5d60", border: "1px solid #d4d4d7" }}>
            {t("Review the final board, log and stats")}
          </button>
        )}
      </div>
    </div>
  );
}
