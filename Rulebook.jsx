import React, { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { RULEBOOK as BOOK_ALL, EDITION, forEdition } from "./rulebook.data.mjs";
import { RULEBOOK_PT, EDITION_PT } from "./rulebook.pt.mjs";
import { RULEBOOK_ZH, EDITION_ZH } from "./rulebook.zh.mjs";
import { t, useLang, getLang, LanguageSwitch } from "./i18n.js";

/* The in-game book is the app's book, so it keeps the online section and drops
   anything written only for a physical table. */
/* One book per language, each filtered to the app's edition. Every translation
   has the same sections in the same order with the same ids, which is what
   check_rulebook_i18n.mjs exists to keep true - so everything downstream (the
   contents list, the search index, the section numbers) works on any of them. */
const BOOKS = {
  en: { book: forEdition(BOOK_ALL, "digital"), edition: EDITION },
  pt: { book: forEdition(RULEBOOK_PT, "digital"), edition: EDITION_PT },
  zh: { book: forEdition(RULEBOOK_ZH, "digital"), edition: EDITION_ZH },
};
/* The panel's own heading and subtitle are ordinary strings, looked up WHEN IT
   RENDERS. Holding a translated copy per language in the table above would have
   been the shorter spelling and the wrong one: a module-level table is built
   once, at import, so it would freeze whatever language the page opened in. */
const bookFor = (lang) => ({
  ...(BOOKS[lang] || BOOKS.en),
  sub: t("the complete rules"),
  title: t("Entrepreneurs \u2014 how to play"),
});
import Records from "./Records.jsx";
import { FeedbackPanel, useFeedbackAccess } from "./Feedback.jsx";

/* ============================================================================
   Site chrome: the rulebook and the live table counters.

   Both are mounted once, at the very top of each app, so they are on screen
   everywhere - the join screen, the waiting room, the draft, the board and the
   results - rather than only inside the game.

   The rulebook text comes from rulebook.data.mjs, which is also what
   make_rulebook.mjs turns into the markdown editions. `note` blocks are the
   designer's commentary and are deliberately never rendered here.
   ========================================================================== */

const INK = {
  bg: "#ffffff", edge: "#d4d4d7", panel: "#fafafb",
  text: "#424244", dim: "#5d5d60", head: "#1d1f20", accent: "#416180", accentBg: "#eef6ff",
};

function Portal({ children }) {
  if (typeof document === "undefined") return null;
  return createPortal(children, document.body);
}

/* ---------------------------------------------------------------- blocks */

function Blocks({ blocks }) {
  return blocks.map((b, i) => {
    if (b.h) return (
      <h3 key={i} style={{ fontSize: 12, fontWeight: 700, color: INK.accent, margin: "16px 0 6px",
        textTransform: "uppercase", letterSpacing: 0.6 }}>{b.h}</h3>
    );
    if (b.p) return (
      <p key={i} style={{ fontSize: 13, lineHeight: 1.62, color: INK.text, margin: "0 0 10px" }}>{b.p}</p>
    );
    if (b.ul) return (
      <ul key={i} style={{ margin: "0 0 12px", padding: 0, listStyle: "none" }}>
        {b.ul.map((li, k) => (
          <li key={k} style={{ display: "flex", gap: 8, fontSize: 12.5, lineHeight: 1.55,
            color: INK.text, marginBottom: 5 }}>
            <span style={{ color: INK.accent, flexShrink: 0 }}>&bull;</span><span>{li}</span>
          </li>
        ))}
      </ul>
    );
    if (b.table) return (
      <div key={i} style={{ overflowX: "auto", margin: "0 0 14px" }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 12 }}>
          {b.table.head.some((h) => h) && (
            <thead>
              <tr>{b.table.head.map((h, k) => (
                <th key={k} style={{ textAlign: "left", padding: "6px 9px", color: INK.dim,
                  fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6,
                  borderBottom: `1px solid ${INK.edge}`, whiteSpace: "nowrap" }}>{h}</th>
              ))}</tr>
            </thead>
          )}
          <tbody>
            {b.table.rows.map((r, k) => (
              <tr key={k} style={{ backgroundColor: k % 2 ? "transparent" : "#fafafb" }}>
                {r.map((c, j) => (
                  <td key={j} style={{ padding: "6px 9px", color: j === 0 ? "#1d1f20" : INK.text,
                    fontWeight: j === 0 ? 600 : 400, lineHeight: 1.5, verticalAlign: "top",
                    borderBottom: `1px solid ${INK.edge}55` }}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    return null;   // `note` blocks are the designer's, not the player's
  });
}

/* -------------------------------------------------------------- rulebook */

/* Plain text of a section, so the search box can match on anything a player
   might remember reading rather than only on the headings. */
function sectionText(s) {
  const bits = [s.title];
  for (const b of s.blocks) {
    if (b.h) bits.push(b.h);
    if (b.p) bits.push(b.p);
    if (b.ul) bits.push(...b.ul);
    if (b.table) bits.push(...b.table.head, ...b.table.rows.flat());
  }
  return bits.join(" ").toLowerCase();
}
const SEARCH_INDEX = Object.fromEntries(Object.entries(BOOKS).map(([code, b]) => [code, b.book.map(sectionText)]));

/* Room for the floating chrome. The buttons pinned to the top and bottom edges
   (feedback, the online cluster, the rulebook/records pills, the Table button)
   float over the page, so at the very top or bottom of a scroll they covered the
   title, the quarter track or the last lines of the log - on a phone above all,
   where they wrap to two rows. Each marks itself data-float="top" or "bottom";
   this measures how far they reach into the window and pads the page by that
   much, so scrolled all the way, nothing sits under them. */
export function useFloatingRoom() {
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    let raf = 0, ro = null, seen = [];
    const measure = () => {
      raf = 0;
      const vh = window.innerHeight;
      let top = 0, bottom = 0;
      const els = document.querySelectorAll("[data-float]");
      /* Re-observe only when the set of bars changed: observe() reports at once,
         so doing it every time would measure on every frame for ever. */
      if (ro && (els.length !== seen.length || [...els].some((el, i) => el !== seen[i]))) {
        seen = [...els]; ro.disconnect(); seen.forEach((el) => ro.observe(el));
      }
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        if (el.dataset.float === "top") top = Math.max(top, r.bottom);
        else bottom = Math.max(bottom, vh - r.top);
      });
      const pad = (v) => (v > 0 ? Math.min(Math.ceil(v) + 6, 160) + "px" : "");
      document.body.style.paddingTop = pad(top);
      document.body.style.paddingBottom = pad(bottom);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(measure); };
    ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    /* Bars come and go (the mismatch banner, the Table panel opening): any change
       to the page's tree re-measures, at most once a frame. */
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => { mo.disconnect(); if (ro) ro.disconnect(); window.removeEventListener("resize", schedule); if (raf) cancelAnimationFrame(raf); };
  }, []);
}

export function Rulebook({ onClose }) {
  const lang = useLang();
  const { book: RULEBOOK, edition, sub, title } = bookFor(lang);
  const index = SEARCH_INDEX[lang] || SEARCH_INDEX.en;
  const [active, setActive] = useState(RULEBOOK[0].id);
  const [q, setQ] = useState("");
  const bodyRef = useRef(null);

  const hits = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return null;
    return new Set(RULEBOOK.filter((s, i) => index[i].includes(needle)).map((s) => s.id));
  }, [q, lang]);
  const shown = hits ? RULEBOOK.filter((s) => hits.has(s.id)) : RULEBOOK;

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  /* Filtering changes what is under you, not where you are. Searching while scrolled
     halfway down left the reading pane at that offset in a much shorter document, so the
     matches were above the fold and the book looked like it had found nothing. */
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    if (shown.length) setActive(shown[0].id);
  }, [q]);   // eslint-disable-line react-hooks/exhaustive-deps

  // highlight whichever section is currently under the top of the reading pane
  const onScroll = () => {
    const pane = bodyRef.current;
    if (!pane) return;
    let current = shown.length ? shown[0].id : null;
    for (const s of shown) {
      const el = pane.querySelector(`[data-sec="${s.id}"]`);
      if (el && el.offsetTop - pane.scrollTop <= 80) current = s.id;
    }
    if (current) setActive(current);
  };

  const jump = (id) => {
    const pane = bodyRef.current;
    const el = pane && pane.querySelector(`[data-sec="${id}"]`);
    if (el) pane.scrollTo({ top: el.offsetTop - 12, behavior: "smooth" });
    setActive(id);
  };

  return (
    <Portal>
      {/* The contents list is a 196px column, which is half a phone. Below 620px it
          becomes a short strip across the top and the rules get the whole width back -
          otherwise the book renders in a ~180px gutter, three words to a line, with the
          tables clipped. The width lives here rather than inline so a media query can
          reach it. */}
      <style>{`
        .rb-panes { display: flex; min-height: 0; flex: 1; }
        .rb-toc { width: 196px; flex-shrink: 0; overflow-y: auto; }
        @media (max-width: 620px) {
          .rb-panes { flex-direction: column; }
          /* A header cell that cannot wrap sets the column's minimum width, so one long
             heading drags the whole table off the side of a phone. Let them wrap. */
          .rb-panes th { white-space: normal !important; }
          .rb-toc {
            width: 100%; max-height: 27vh; flex-shrink: 0;
            border-right: none !important;
            border-bottom: 1px solid ${INK.edge};
          }
        }
      `}</style>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 10040,
        backgroundColor: "rgba(29,31,32,.5)", backdropFilter: "blur(2px)" }} />
      <div role="dialog" aria-label="Rulebook" onClick={(e) => e.stopPropagation()} style={{
        position: "fixed", zIndex: 10041, top: "3vh", bottom: "3vh",
        left: "50%", transform: "translateX(-50%)", width: "min(96vw, 900px)",
        backgroundColor: INK.bg, border: "1px solid #749dc4", borderRadius: 12,
        boxShadow: "0 24px 70px rgba(43,43,45,0.26)", display: "flex", flexDirection: "column", overflow: "hidden",
      }}>
        {/* header */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px",
          borderBottom: `1px solid ${INK.edge}`, flexShrink: 0 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: INK.head, letterSpacing: -0.2 }}>
              {title}
            </div>
            <div style={{ fontSize: 10, color: INK.dim }}>{edition} &middot; {sub}</div>
          </div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search the rules…")}
            style={{ marginLeft: "auto", width: "min(40vw, 210px)", padding: "6px 9px", borderRadius: 6,
              fontSize: 12, backgroundColor: "#f5f5f8", border: "1px solid #c9c9cc", color: "#1d1f20" }} />
          <button onClick={onClose} aria-label={t("Close the rulebook")} style={{ background: "none", border: "none",
            color: INK.dim, fontSize: 18, lineHeight: 1, cursor: "pointer", padding: "0 2px" }}>&times;</button>
        </div>

        <div className="rb-panes">
          {/* contents */}
          <nav className="rb-toc" style={{
            borderRight: `1px solid ${INK.edge}`, padding: "10px 8px", backgroundColor: INK.panel }}>
            {shown.map((s, i) => (
              <button key={s.id} onClick={() => jump(s.id)} style={{
                display: "block", width: "100%", textAlign: "left", padding: "6px 8px", marginBottom: 2,
                borderRadius: 5, border: "none", cursor: "pointer", fontSize: 11.5, lineHeight: 1.35,
                backgroundColor: active === s.id ? INK.accentBg : "transparent",
                color: active === s.id ? INK.accent : INK.dim,
                fontWeight: active === s.id ? 700 : 400,
              }}>
                <span style={{ opacity: 0.5, fontFamily: "ui-monospace, monospace", marginRight: 6 }}>
                  {String(RULEBOOK.findIndex((x) => x.id === s.id) + 1).padStart(2, "0")}
                </span>{s.title}
              </button>
            ))}
            {!shown.length && (
              <div style={{ fontSize: 11, color: INK.dim, padding: "6px 8px", fontStyle: "italic" }}>
                {t("Nothing matches that.")}
              </div>
            )}
          </nav>

          {/* body */}
          <div ref={bodyRef} onScroll={onScroll} style={{ flex: 1, overflowY: "auto", padding: "14px 20px 40px" }}>
            {shown.map((s) => (
              <section key={s.id} data-sec={s.id} style={{ marginBottom: 26 }}>
                <h2 style={{ fontSize: 17, fontWeight: 700, color: INK.head, margin: "0 0 10px",
                  paddingBottom: 6, borderBottom: `1px solid ${INK.edge}` }}>{s.title}</h2>
                <Blocks blocks={s.blocks} />
              </section>
            ))}
            {!shown.length && (
              <p style={{ fontSize: 13, color: INK.dim }}>
                {t("No rule mentions “{0}”. Try a shorter word.", q.trim())}
              </p>
            )}
          </div>
        </div>
      </div>
    </Portal>
  );
}

/* --------------------------------------------------------- live counters */

/* One id per browser, kept in localStorage, so two tabs are one person rather
   than two. The server counts anyone it has heard from in the last half minute. */
function clientId() {
  try {
    let id = localStorage.getItem("entrepreneurs_client_id");
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("entrepreneurs_client_id", id);
    }
    return id;
  } catch (_) {
    return "anon";
  }
}

const PRESENCE_MS = 10000;

/* Polls /api/presence and reports how many people are here and how many games
   are running. If there is no server - the single-player page opened straight
   from disk - the fetch fails and the whole thing stays hidden. */
export function useLiveCounts() {
  const [counts, setCounts] = useState(null);
  useEffect(() => {
    let stop = false;
    const id = clientId();
    const ping = async () => {
      if (stop) return;
      try {
        const r = await fetch(`/api/presence?id=${encodeURIComponent(id)}`, { cache: "no-store" });
        if (!r.ok) throw new Error("no presence endpoint");
        const j = await r.json();
        /* accounts and who are only sent to an admin, so they are simply absent
           for everyone else and the pill shows what it always showed. */
        if (!stop) setCounts({ online: j.online | 0, matches: j.matches | 0, waiting: j.waiting | 0,
          accounts: typeof j.accounts === "number" ? j.accounts : null,
          players: typeof j.players === "number" ? j.players : null,
          who: Array.isArray(j.who) ? j.who : null });
      } catch (_) {
        if (!stop) setCounts(null);
      }
    };
    ping();
    const timer = setInterval(ping, PRESENCE_MS);
    const onVis = () => { if (!document.hidden) ping(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { stop = true; clearInterval(timer); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return counts;
}

const plural = (n, one, many) => t(n === 1 ? one : many, n);

export function LiveCounts({ counts }) {
  /* The names are shown to an admin and to nobody else - the server only sends
     them to one - so this is a display of what arrived, not a decision about who
     may see it. The gate is on the server, where it belongs. */
  const [open, setOpen] = useState(false);
  if (!counts) return null;
  const who = counts.who;

  const names = who && who.length
    ? who.map((w) => `${w.name}${w.registered ? "" : " " + t("(guest)")}${w.tabs > 1 ? ` \u00d7${w.tabs}` : ""}`)
    : null;
  /* A title is a hover, and a hover does not exist on a phone - so the same list
     is a tap away as well. */
  const title = names
    ? `${t("Online now:")}\n${names.join("\n")}`
    : counts.waiting
      ? t("{0} waiting for players", plural(counts.waiting, "{0} room is", "{0} rooms are"))
      : t("Everyone currently on the site, and the games under way");

  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      <span title={title}
        onClick={who ? () => setOpen((v) => !v) : undefined}
        style={{ display: "inline-flex", alignItems: "center", gap: 7,
          fontSize: 11, color: INK.dim, padding: "4px 9px", borderRadius: 999,
          backgroundColor: INK.bg, border: `1px solid ${INK.edge}`, whiteSpace: "nowrap",
          cursor: who ? "pointer" : "default" }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#3ddc97",
          boxShadow: "0 0 6px #3ddc9799", flexShrink: 0 }} />
        <span style={{ color: "#1d1f20", fontWeight: 700 }}>{counts.online}</span> {t("online")}
        <span style={{ color: "#98989b" }}>|</span>
        <span style={{ color: "#1d1f20", fontWeight: 700 }}>{counts.matches}</span>
        {" "}{t(counts.matches === 1 ? "match" : "matches")}
        {/* Two numbers, because they are two different things and showing only the
            first read as a miscount: registering is optional, so the register can say
            2 while three people have played. */}
        {counts.accounts !== null && counts.accounts !== undefined && (<>
          <span style={{ color: "#98989b" }}>|</span>
          <span style={{ color: "#1d1f20", fontWeight: 700 }}>{counts.accounts}</span> {t("registered")}
        </>)}
        {counts.players !== null && counts.players !== undefined && (<>
          <span style={{ color: "#98989b" }}>|</span>
          <span style={{ color: "#1d1f20", fontWeight: 700 }}>{counts.players}</span>
          {" "}{t(counts.players === 1 ? "player" : "players")}
        </>)}
      </span>

      {open && who && (
        <span onClick={() => setOpen(false)}
          style={{ position: "absolute", top: "calc(100% + 6px)", right: 0, zIndex: 9999,
            minWidth: 170, maxHeight: 260, overflowY: "auto", textAlign: "left",
            padding: "7px 10px", borderRadius: 8, backgroundColor: "#ffffff",
            border: `1px solid ${INK.edge}`, boxShadow: "0 8px 24px rgba(43,43,45,0.19)",
            fontSize: 11, color: INK.dim, cursor: "pointer" }}>
          <span style={{ display: "block", fontWeight: 700, color: "#5d5d60", marginBottom: 4 }}>
            {t("ON THE SITE NOW")}
          </span>
          {who.length === 0 && <span style={{ fontStyle: "italic" }}>{t("Nobody, apparently.")}</span>}
          {who.map((w, i) => (
            <span key={i} style={{ display: "block", lineHeight: 1.6,
              color: w.registered ? "#2b2b2d" : "#5d5d60" }}>
              {w.name}
              {!w.registered && <span style={{ color: "#6f6f72" }}> {t("(guest)")}</span>}
              {w.tabs > 1 && <span style={{ color: "#6f6f72" }}> &times;{w.tabs}</span>}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

/* ------------------------------------------------------------ the chrome */

/* Mounted once per app, at the root, so it survives every screen change.

   `table` is whatever the app knows about where the player currently is - the room
   code and the quarter - so a note written mid-game arrives already saying which
   game it was about. Nothing here needs it; it is passed straight through. */
export default function SiteChrome({ table }) {
  useFloatingRoom();
  const [open, setOpen] = useState(null);        // "rules" | "records" | "feedback" | null
  const counts = useLiveCounts();
  const access = useFeedbackAccess();
  useLang();   // the chrome re-renders when the language changes, and so does everything under it

  const pill = (bg, edge, fg) => ({
    display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700,
    color: fg, backgroundColor: bg, border: `1px solid ${edge}`,
    borderRadius: 999, padding: "4px 11px", cursor: "pointer", whiteSpace: "nowrap",
  });

  return (
    <>
      {/* Feedback is the one control here that the game NEEDS a player to press,
          and it was the fourth pill in a row along the bottom edge - next to the
          rulebook, which a player opens once, and the records, which are for
          afterwards. It is its own button now, filled rather than outlined, at
          the top of the screen where a browser puts anything that matters.

          Top CENTRE, not a corner: the online chrome owns the top right and the
          board's own title sits top left, so the middle is the one place it can
          stand without covering something. */}
      {access.server && (
        <div data-float="top" style={{ position: "fixed", top: 6, left: "50%", transform: "translateX(-50%)",
          zIndex: 9995, maxWidth: "calc(100vw - 16px)" }}>
          <button onClick={() => setOpen("feedback")}
            title={access.admin ? t("Write in, read what came in, and see who is playing") : t("Tell the designer how it played (Esc closes)")}
            style={{
              display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12, fontWeight: 800,
              color: "#5a4500", backgroundColor: "#e8930c", border: "1px solid #d9b84a",
              borderRadius: 999, padding: "6px 15px", cursor: "pointer", whiteSpace: "nowrap",
              boxShadow: "0 4px 16px rgba(240,168,104,.35)",
            }}>
            <span aria-hidden="true">&#9998;</span>
            {access.admin ? t("Playtest") : t("How is it playing?")}
          </button>
        </div>
      )}
      <div data-float="bottom" className="float-pills" style={{ position: "fixed", left: 8, bottom: 8, zIndex: 9994,
        display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", maxWidth: "calc(100vw - 16px)" }}>
        <LanguageSwitch style={pill("#eef2f9", "#b9c4d9", "#2c3444")} />
        <button onClick={() => setOpen("rules")} title={t("Read the rules (Esc closes)")}
          style={pill(INK.accentBg, "#5980a6", INK.accent)}>
          <span aria-hidden="true">&#9776;</span> {t("Rulebook")}
        </button>
        <button onClick={() => setOpen("records")} title={t("Hall of fame and match statistics (Esc closes)")}
          style={pill("#fcf6e1", "#dccb93", "#b08400")}>
          <span aria-hidden="true">&#9733;</span> {t("Records")}
        </button>
        <LiveCounts counts={counts} />
      </div>
      {open === "rules" && <Rulebook onClose={() => setOpen(null)} />}
      {open === "records" && <Records onClose={() => setOpen(null)} />}
      {open === "feedback" && (
        <FeedbackPanel admin={access.admin} context={table || {}}
          onOpened={access.recheck} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
