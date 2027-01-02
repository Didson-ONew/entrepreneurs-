import React, { useState, useEffect, useRef } from "react";
import Game, { setNet, getEngineVersion, Floating } from "./EntrepreneursGame.jsx";
import SiteChrome from "./Rulebook.jsx";
import { accountChanged } from "./Feedback.jsx";
import { t, useLang } from "./i18n.js";

const api = async (path, body) => {
  const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { status: r.status, body: await r.json().catch(() => ({})) };
};

const box = { backgroundColor: "#ffffff", border: "1px solid #d4d4d7" };
const field = {
  width: "100%", padding: "9px 11px", borderRadius: 6, fontSize: 14,
  backgroundColor: "#f5f5f8", border: "1px solid #c9c9cc", color: "#1d1f20", marginBottom: 10,
};
const btn = (bg, fg) => ({
  width: "100%", padding: "10px 12px", borderRadius: 6, fontSize: 14, fontWeight: 700,
  backgroundColor: bg, color: fg, border: "none", cursor: "pointer",
});

/* ---------------------------------------------------------------- accounts
   Registering is optional. It exists so that a name can be yours: the hall of fame
   is kept by name, so without this anyone can type your name and add to your record.
   Guests play exactly as they always have, under any name nobody has registered. */
const link = { background: "none", border: "none", padding: 0, cursor: "pointer", font: "inherit" };

/* The lobby is two numbered steps - who you are, then which table - because the
   first people to try it could not find where to make an account, nor tell
   "join my friend's table" from "start my own". Each step is one card. */
const card = { backgroundColor: "#fafafb", border: "1px solid #d4d4d7", borderRadius: 10, padding: 14, marginBottom: 14 };
const help = { fontSize: 12, lineHeight: 1.45, color: "#5d5d60" };
const bigBtn = (bg, fg, border) => ({
  width: "100%", padding: "12px 14px", borderRadius: 8, fontSize: 15, fontWeight: 700,
  backgroundColor: bg, color: fg, border: border ? `1.5px solid ${border}` : "none", cursor: "pointer",
});
function StepHead({ n, title }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
      <span aria-hidden="true" style={{ width: 24, height: 24, borderRadius: 999, flex: "none", display: "inline-flex",
        alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800,
        backgroundColor: "#2c455d", color: "#ffffff" }}>{n}</span>
      <span style={{ fontSize: 16, fontWeight: 800, color: "#1d1f20" }}>{title}</span>
    </div>
  );
}
function OrLine({ children }) {
  const rule = { flex: 1, height: 1, backgroundColor: "#d4d4d7" };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "12px 0", fontSize: 12, fontWeight: 600, color: "#6f6f72" }}>
      <span style={rule} />{children}<span style={rule} />
    </div>
  );
}

/* A room code out of whatever a friend sent: the bare code, a sentence around it,
   or the invite link. Codes are six hex characters. */
const cleanCode = (v) => String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
const codeFrom = (text) => {
  const s = String(text || "");
  const inLink = s.match(/[?&#]room=([0-9a-fA-F]{6})(?![0-9a-zA-Z])/);
  if (inLink) return inLink[1].toUpperCase();
  const all = s.toUpperCase().match(/(?<![0-9A-Z])[0-9A-F]{6}(?![0-9A-Z])/g) || [];
  return all.find((x) => /\d/.test(x)) || all[0] || cleanCode(s);
};
const inviteLink = (code) => `${window.location.origin}${window.location.pathname}?room=${code}`;

function AccountPanel({ account, setAccount, onName, children }) {
  const [pane, setPane] = useState(null);        // null | signin | register | forgot | reset
  const [form, setForm] = useState({});
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [questions, setQuestions] = useState([]);
  const [question, setQuestion] = useState("");

  /* The three a player may pick from. Read from the server so there is one list,
     not one here and another in accounts.js. */
  useEffect(() => {
    fetch("/api/questions", { cache: "no-store" })
      .then((r) => r.json())
      .then((r) => { if (r && Array.isArray(r.questions)) setQuestions(r.questions); })
      .catch(() => {});
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const open = (which) => { setPane(which); setErr(""); setNote(""); setForm({}); setQuestion(""); };

  /* Arriving from a reset email. The link is checked before the form is offered, so
     an expired one says so now rather than after they have typed a new password. */
  useEffect(() => {
    /* `tok`, not `t` - `t` is the translate function, and naming the token `t`
       shadowed it, so the line below called a string and the error never showed. */
    const tok = new URLSearchParams(window.location.search).get("reset");
    if (!tok) return;
    fetch(`/api/reset?token=${encodeURIComponent(tok)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((r) => {
        setResetToken(tok);
        if (r.valid) { setPane("reset"); setNote(`Choose a new password for ${r.name}.`); }
        else { setPane("forgot"); setErr(t("That reset link has expired or has already been used.")); }
      })
      .catch(() => {});
  }, []);

  const send = async (path, payload, after) => {
    setBusy(true); setErr(""); setNote("");
    try {
      const r = await api(path, payload);
      if (r.body.error) setErr(r.body.error);
      else after(r.body);
    } catch (_) { setErr(t("Could not reach the server.")); }
    setBusy(false);
  };

  const done = (b) => {
    setAccount(b.user);
    if (b.user) onName(b.user.name);
    /* Anything else on the page that depends on WHO this is - the playtest panel, which
       shows the designer three tabs and everyone else one - has to be told. */
    accountChanged();
    setPane(null); setForm({});
    // take the used token out of the address bar so a refresh is not a dead link
    if (window.history.replaceState) window.history.replaceState({}, "", window.location.pathname);
  };

  if (account) {
    return (
      <div style={{ ...card, borderColor: "#749dc4" }}>
        <StepHead n={1} title={t("Who is playing?")} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ fontSize: 14, color: "#2c455d" }}>
            <span aria-hidden="true" style={{ color: "#2f7d4f", fontWeight: 800 }}>{"\u2713 "}</span>
            {t("Signed in as")} <b>{account.name}</b>
            <div style={help}>{t("Only you can play under this name.")}</div>
          </div>
          <button style={{ ...link, color: "#5d5d60", fontSize: 13, textDecoration: "underline", flex: "none" }}
            onClick={() => send("/api/logout", {}, () => { setAccount(null); accountChanged(); })} disabled={busy}>{t("Sign out")}</button>
        </div>
      </div>
    );
  }

  const fieldset = (
    <div style={{ ...card, borderColor: "#749dc4" }}>
      <StepHead n={1} title={t("Who is playing?")} />
      {pane === "signin" && (<>
        <div style={{ fontSize: 14, fontWeight: 800, color: "#2c455d", marginBottom: 8 }}>{t("Sign in")}</div>
        <input style={field} placeholder={t("Your name")} value={form.name || ""} onChange={set("name")} maxLength={24} />
        <input style={field} type="password" placeholder="Password" value={form.password || ""} onChange={set("password")} />
        <button disabled={busy} style={bigBtn("#2c5d8a", "#ffffff")}
          onClick={() => send("/api/login", { name: form.name, password: form.password }, done)}>{t("Sign in")}</button>
        <div className="flex justify-between" style={{ marginTop: 10, fontSize: 13 }}>
          <button style={{ ...link, color: "#2c5d8a", textDecoration: "underline" }} onClick={() => open("register")}>{t("Create an account")}</button>
          <button style={{ ...link, color: "#5d5d60", textDecoration: "underline" }} onClick={() => open("forgot")}>{t("Forgot password")}</button>
        </div>
      </>)}

      {pane === "register" && (<>
        <div style={{ fontSize: 14, fontWeight: 800, color: "#2c455d", marginBottom: 8 }}>{t("Create an account")}</div>
        <div style={{ ...help, marginBottom: 8 }}>
          {t("This reserves your name, so nobody else can play as you and change your record.")}
        </div>
        <input style={field} placeholder={t("Your name")} value={form.name || ""} onChange={set("name")} maxLength={24} />
        <input style={field} type="password" placeholder={t("Password (8 characters or more)")}
          value={form.password || ""} onChange={set("password")} />
        {/* No address is asked for. Recovery is the question below, and collecting one
            the game will never write to is taking something for nothing. */}
        <div style={{ ...help, margin: "4px 0" }}>
          {t("Pick a question. If you forget your password, answering it is how you set a new one. Choose something you will still know in a month.")}
        </div>
        <select style={{ ...field, cursor: "pointer" }} value={form.question || ""} onChange={set("question")}>
          <option value="">{t("Choose a question…")}</option>
          {questions.map((q) => <option key={q.key} value={q.key}>{q.text}</option>)}
        </select>
        <input style={field} placeholder={t("Your answer")} value={form.answer || ""} onChange={set("answer")} maxLength={120} />
        <button disabled={busy} style={bigBtn("#2c5d8a", "#ffffff")}
          onClick={() => send("/api/register", { name: form.name, password: form.password,
            question: form.question, answer: form.answer }, done)}>
          {t("Create account")}
        </button>
        <div style={{ marginTop: 10, fontSize: 13 }}>
          <button style={{ ...link, color: "#5d5d60", textDecoration: "underline" }} onClick={() => open("signin")}>{t("I already have one")}</button>
        </div>
      </>)}

      {pane === "forgot" && (<>
        <div style={{ fontSize: 14, fontWeight: 800, color: "#2c455d", marginBottom: 8 }}>{t("Forgot your password")}</div>
        <div style={{ ...help, marginBottom: 8 }}>
          {t("Type your name and answer the question you chose when you registered.")}
        </div>
        <input style={field} placeholder={t("Your name")} value={form.name || ""} onChange={set("name")} maxLength={24} />
        <button disabled={busy} style={btn("#ececef", "#1d1f20")}
          onClick={() => send("/api/question", { name: form.name }, (b) => {
            setForm((f) => ({ ...f, name: b.name }));
            setQuestion(b.question);
            setPane("answer");
          })}>
          {t("Continue")}
        </button>
        <div style={{ marginTop: 10, fontSize: 13 }}>
          <button style={{ ...link, color: "#5d5d60", textDecoration: "underline" }} onClick={() => open("signin")}>{t("Back to sign in")}</button>
        </div>
      </>)}

      {pane === "answer" && (<>
        <div style={{ fontSize: 14, fontWeight: 800, color: "#2c455d", marginBottom: 8 }}>{t("Your question")}</div>
        <div style={{ fontSize: 14, marginBottom: 8, color: "#416180" }}>{question}</div>
        <input style={field} placeholder={t("Your answer")} value={form.answer || ""} onChange={set("answer")} maxLength={120} />
        <input style={field} type="password" placeholder={t("New password (8 characters or more)")}
          value={form.password || ""} onChange={set("password")} />
        <button disabled={busy} style={bigBtn("#2c5d8a", "#ffffff")}
          onClick={() => send("/api/recover", { name: form.name, answer: form.answer, password: form.password }, done)}>
          {t("Set password and sign in")}
        </button>
        <div style={{ ...help, marginTop: 8 }}>
          {t("Your old password cannot be shown to you — it is stored scrambled, which is what keeps it safe even if the file is stolen. Setting a new one is the way back in.")}
        </div>
        <div style={{ marginTop: 10, fontSize: 13 }}>
          <button style={{ ...link, color: "#5d5d60", textDecoration: "underline" }} onClick={() => open("forgot")}>{t("Wrong name")}</button>
        </div>
      </>)}

      {/* There was a t("Reset by email") pane here. The server can still mint and honour a
          link - /api/forgot and the reset pane below are untouched, and setting the mail
          variables brings the whole path back - but nothing offers it, because nothing is
          configured to deliver it. A button that silently sends nothing is worse than no
          button. */}

      {pane === "reset" && (<>
        <div style={{ fontSize: 14, fontWeight: 800, color: "#2c455d", marginBottom: 8 }}>{t("Choose a new password")}</div>
        <input style={field} type="password" placeholder={t("New password (8 characters or more)")}
          value={form.password || ""} onChange={set("password")} />
        <button disabled={busy} style={bigBtn("#2c5d8a", "#ffffff")}
          onClick={() => send("/api/reset", { token: resetToken, password: form.password }, done)}>
          {t("Set password and sign in")}
        </button>
      </>)}

      {err && <div role="alert" style={{ fontSize: 13, marginTop: 8, color: "#b3261a" }}>{err}</div>}
      {note && <div style={{ fontSize: 13, marginTop: 8, color: "#416180" }}>{note}</div>}
      {pane !== "reset" && pane !== "answer" && (
        <div style={{ marginTop: 10, fontSize: 13 }}>
          <button style={{ ...link, color: "#5d5d60", textDecoration: "underline" }} onClick={() => setPane(null)}>{t("Not now — play as a guest")}</button>
        </div>
      )}
    </div>
  );

  if (pane) return fieldset;
  /* An account is the way in that is offered first, as a button nobody can miss;
     it used to be two words of small print. Playing as a guest stays one field
     away, underneath - it costs nothing extra, it is simply second. */
  return (
    <div style={card}>
      <StepHead n={1} title={t("Who is playing?")} />
      <button style={bigBtn("#2c5d8a", "#ffffff")} onClick={() => open("register")}>{t("Create a free account")}</button>
      <div style={{ ...help, margin: "6px 2px 10px" }}>
        {t("Your name becomes yours alone, your record is kept under it, and your games open on any device.")}
      </div>
      <button style={bigBtn("#ffffff", "#2c5d8a", "#2c5d8a")} onClick={() => open("signin")}>{t("I already have an account")}</button>
      <OrLine>{t("or play as a guest")}</OrLine>
      {children}
    </div>
  );
}

function Lobby({ onEnter }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [bots, setBots] = useState(1);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [returning, setReturning] = useState(false);
  const [nick, setNick] = useState(null);
  const [account, setAccount] = useState(null);
  const [invited, setInvited] = useState(false);
  const nameRef = useRef(null);

  /* An invite link (…?room=6EB790) fills the code in, so the friend who was sent
     it has one thing left to do: say who they are and press Join. */
  useEffect(() => {
    const c = codeFrom(window.location.search);
    if (/^[0-9A-F]{6}$/.test(c) && /[?&]room=/.test(window.location.search)) { setCode(c); setInvited(true); }
  }, []);
  const canPaste = typeof navigator !== "undefined" && !!(navigator.clipboard && navigator.clipboard.readText);
  const pasteCode = async () => {
    try { const c = codeFrom(await navigator.clipboard.readText()); if (c) { setCode(c); setErr(""); } }
    catch (_) { setErr(t("Could not read the clipboard — press and hold the code box and choose Paste.")); }
  };

  /* Are we signed in? Asked once, and again after anything that changes it. */
  useEffect(() => {
    let stop = false;
    fetch("/api/account", { cache: "no-store", credentials: "same-origin" })
      .then((r) => r.json())
      .then((r) => { if (!stop && r && r.user) { setAccount(r.user); setName(r.user.name); } })
      .catch(() => {});
    return () => { stop = true; };
  }, []);

  /* The server keeps the last name this browser used in a cookie, so a regular
     player never retypes it. It is a convenience, not a login: the field stays
     editable and whatever is in it when you press the button is what you play as. */
  useEffect(() => {
    let stop = false;
    fetch("/api/whoami", { cache: "no-store", credentials: "same-origin" })
      .then((r) => r.json())
      .then((me) => {
        if (stop || !me || !me.name) return;
        setName((current) => current || me.name);   // never overwrite something typed
        setReturning(true);
      })
      .catch(() => { /* no server, or first visit: the field just stays empty */ });
    return () => { stop = true; };
  }, []);

  /* The hall of fame is keyed on the name typed, so two players called "Dan" pool
     their scores into one row. Ask while they are still typing, so it is a choice
     rather than a discovery. Waiting out the typing keeps this to one request per
     name rather than one per keystroke. */
  useEffect(() => {
    const wanted = name.trim();
    if (!wanted) { setNick(null); return; }
    let stop = false;
    const timer = setTimeout(() => {
      fetch(`/api/nickname?name=${encodeURIComponent(wanted)}`, { cache: "no-store", credentials: "same-origin" })
        .then((r) => r.json())
        .then((s) => { if (!stop) setNick(s && s.name === wanted ? s : null); })
        .catch(() => { if (!stop) setNick(null); });
    }, 400);
    return () => { stop = true; clearTimeout(timer); };
  }, [name]);

  const go = async (fn) => {
    if (!name.trim()) {
      /* Say it AND go there: the name box is a card above the button just pressed. */
      if (nameRef.current) { nameRef.current.focus(); nameRef.current.scrollIntoView({ block: "center", behavior: "smooth" }); }
      return setErr(t("Enter your name first."));
    }
    setBusy(true); setErr("");
    try { await fn(); } catch (e) { setErr(t("Could not reach the server.")); }
    setBusy(false);
  };

  /* Every game this ACCOUNT is sitting in, wherever it was started.

     A seat is held by a per-room token kept in one browser, which is why
     resuming used to mean "reopen the link on the same device". For a signed-in
     player the account is the proof of who they are, so the server will hand
     their own seat back on any device - and will list every table they are at,
     rather than the one room this browser happens to remember. */
  const [mine, setMine] = useState({ games: [], signedIn: false, idleHours: 48 });
  useEffect(() => {
    let stop = false;
    const pull = () => fetch("/api/mygames", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (!stop && d) setMine(d); })
      .catch(() => {});
    pull();
    const timer = setInterval(pull, 20000);   // so "your turn" does not go stale
    return () => { stop = true; clearInterval(timer); };
  }, [account && account.name]);

  const resumeGame = (g) => go(async () => {
    const r = await api("/api/claim", { code: g.code });
    if (r.body.error) return setErr(r.body.error);
    onEnter({ code: r.body.code, token: r.body.token, seat: r.body.seat,
      host: !!r.body.host, name: r.body.name });
  });

  const create = () => go(async () => {
    const r = await api("/api/create", { name: name.trim(), bots });
    if (r.body.error) return setErr(r.body.error);
    onEnter({ code: r.body.code, token: r.body.token, seat: r.body.seat, host: true, name: name.trim() });
  });

  const join = () => go(async () => {
    if (!code.trim()) return setErr(t("Enter the room code."));
    const r = await api("/api/join", { code: cleanCode(code), name: name.trim() });
    if (r.body.error) return setErr(r.body.error);
    // the invite has been used: a refresh after leaving should not offer it again
    if (invited && window.history.replaceState) window.history.replaceState({}, "", window.location.pathname);
    onEnter({ code: r.body.code, token: r.body.token, seat: r.body.seat, host: false,
      name: name.trim(), spectator: !!r.body.spectator });
  });

  /* "2d 5h", "5h", "12 min" - close enough for a list you only glance at. */
  const untilRetired = (at) => {
    const ms = (at || 0) - Date.now();
    if (ms <= 0) return t("any moment");
    const h = Math.round(ms / 3600000);
    if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
    if (h >= 1) return `${h}h`;
    return `${Math.max(1, Math.round(ms / 60000))} min`;
  };

  const yourGames = mine.signedIn && mine.games.length ? (
    <div style={{ ...card, borderColor: "#749dc4" }}>
      <div style={{ fontSize: 14, fontWeight: 800, color: "#2c455d", marginBottom: 4 }}>
        {t("Your games ({0})", mine.games.length)}
      </div>
      <div style={{ ...help, marginBottom: 8 }}>
        {t("Every table you are sitting at. Open any of them from any device while you are signed in.")}
      </div>
      {mine.games.map((g) => (
        <button key={g.code} onClick={() => resumeGame(g)} disabled={busy}
          className="w-full text-left rounded-md p-2 mb-1.5"
          style={{ backgroundColor: "#f5f5f8",
            border: `1px solid ${g.yourTurn ? "#5980a6" : "#d4d4d7"}`, cursor: "pointer" }}>
          <div className="flex items-center justify-between">
            <span className="font-mono"  style={{ color: "#2b2b2d", fontSize: 14, fontWeight: 700 }}>{g.code}</span>
            {g.yourTurn
              ? <span style={{ fontSize: 12, fontWeight: 800, color: "#2c5d8a" }}>{t("your turn")}</span>
              : <span style={{ fontSize: 12, color: "#6f6f72" }}>
                  {g.started ? t("waiting on someone else") : t("not started")}
                </span>}
          </div>
          <div style={{ fontSize: 12, marginTop: 2, color: "#5d5d60" }}>
            {g.started ? t("Year {0}, Q{1}", Math.ceil(g.quarter / 4), g.quarter) : t("in the waiting room")}
            {" \u00b7 "}{g.players.join(", ")}
          </div>
          <div style={{ fontSize: 11, marginTop: 2, color: "#6f6f72" }}>
            {t("closes in {0} if nobody plays", untilRetired(g.retiresAt))}
          </div>
        </button>
      ))}
    </div>
  ) : null;

  const note = (color) => ({ fontSize: 12, lineHeight: 1.45, marginTop: -4, marginBottom: 4, color });
  const codeReady = cleanCode(code).length === 6;

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: "#f2f2f3" }}>
      <div className="rounded-xl" style={{ ...box, width: "100%", maxWidth: 460, padding: 20 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "0.02em", color: "#1d1f20", fontFamily: "var(--font-head)", lineHeight: 1.1 }}>{t("ENTREPRENEURS")}</h1>
        <p style={{ fontSize: 14, color: "#5d5d60", margin: "4px 0 16px" }}>{t("Play online with friends — 2 to 6 players.")}</p>

        {/* Step 1 - who you are. The guest's name box is handed to the panel so it
            sits INSIDE the same card, under the account buttons: one question, one
            card, the account first and the guest second. */}
        <AccountPanel account={account} setAccount={(u) => { setAccount(u); if (!u) setNick(null); }}
          onName={(n) => { setName(n); setReturning(false); }}>
          <input ref={nameRef} style={{ ...field, fontSize: 15, padding: "11px 12px" }}
            placeholder={t("Your name")} value={name} maxLength={16} aria-label={t("Your name")}
            onChange={(e) => { setName(e.target.value); setReturning(false); setErr(""); }} />
          {returning && !!name && !(nick && (nick.taken || nick.registered)) && (
            <div style={note("#416180")}>
              {t("Welcome back, {0}.", name)} <span style={{ color: "#6f6f72" }}>{t("Not you? Just type over it.")}</span>
            </div>
          )}
          {/* A registered name is not a warning, it is a locked door - say so plainly
              rather than letting them press Create room and be refused. */}
          {nick && nick.registered && !nick.yours && (
            <div style={note("#b3261a")}>
              <b>{nick.name}</b> {t("is a registered player, so only they can play under it.")}{" "}
              <span style={{ color: "#6f6f72" }}>{t("Sign in if that is you, or pick another name.")}</span>
            </div>
          )}
          {nick && nick.taken && !nick.registered && (
            <div style={note("#8a6500")}>
              {t("Someone else already plays as")} <b>{nick.name}</b>.{" "}
              {t("Records are kept by name, so your scores would add together in one hall-of-fame row.")}
              <span style={{ color: "#6f6f72" }}> {t("Add something to tell yourselves apart — or carry on, if it really is you.")}</span>
            </div>
          )}
          {nick && !nick.taken && !nick.registered && nick.mine && !returning && (
            <div style={note("#416180")}>
              {t("Your records are under this name.")}{" "}
              <span style={{ color: "#6f6f72" }}>{t("Create an account above and nobody else can use it.")}</span>
            </div>
          )}
          {!name && <div style={{ ...help, marginTop: -4 }}>{t("Guests play the whole game. The name is not reserved.")}</div>}
        </AccountPanel>

        {yourGames}

        {/* Step 2 - which table. Joining comes first and is the loud one: the usual
            newcomer was SENT a code, and the old page put "Create room" above it,
            so they opened a table of their own and waited there alone. */}
        <div style={card}>
          <StepHead n={2} title={t("Choose a table")} />

          <div style={{ border: "2px solid #2c5d8a", borderRadius: 10, padding: 12, backgroundColor: "#eef4fa" }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#1d2d3d" }}>{t("Got a code from a friend?")}</div>
            <div style={{ ...help, margin: "2px 0 8px" }}>
              {invited
                ? t("You were invited to table {0}. Say who is playing above, then press Join room.", cleanCode(code))
                : t("Paste or type the 6-character code they sent you, and you sit at their table.")}
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <input className="code-box" style={{ ...field, marginBottom: 0, flex: 1, minWidth: 0, fontSize: 22, fontWeight: 700, textAlign: "center",
                  padding: "10px 8px", textTransform: "uppercase", letterSpacing: 6, fontFamily: "ui-monospace, monospace",
                  backgroundColor: "#ffffff", border: `1.5px solid ${codeReady ? "#2c5d8a" : "#9fb4c9"}` }}
                placeholder={t("ROOM CODE")} value={code} aria-label={t("ROOM CODE")}
                autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false} inputMode="text"
                onChange={(e) => { setCode(cleanCode(e.target.value)); setErr(""); }}
                onPaste={(e) => { const c = codeFrom(e.clipboardData.getData("text")); if (c) { e.preventDefault(); setCode(c); setErr(""); } }}
                onKeyDown={(e) => { if (e.key === "Enter") join(); }} />
              {canPaste && (
                <button onClick={pasteCode} title={t("Paste the code you copied")}
                  style={{ flex: "none", padding: "0 14px", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: "pointer",
                    backgroundColor: "#ffffff", color: "#2c5d8a", border: "1.5px solid #2c5d8a" }}>{t("Paste")}</button>
              )}
            </div>
            <button onClick={join} disabled={busy} style={bigBtn("#2c5d8a", "#ffffff")}>{t("Join room")}</button>
            <p style={{ ...help, fontSize: 11, marginTop: 8 }}>
              {t("If the game has already started or the table is full, you will join as a watcher — you can see the whole board, chat and talk, but not play.")}
            </p>
          </div>

          <OrLine>{t("or")}</OrLine>

          <div style={{ border: "1px solid #c9c9cc", borderRadius: 10, padding: 12, backgroundColor: "#ffffff" }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#1d1f20" }}>{t("Start a new table")}</div>
            <div style={{ ...help, margin: "2px 0 8px" }}>
              {t("You get a code to send to your friends. Six chairs in all: add bots for the chairs you want filled, the rest stay empty.")}
            </div>
            <div className="flex gap-1" style={{ marginBottom: 10 }}>
              {[0, 1, 2, 3, 4, 5].map((b) => (
                <button key={b} onClick={() => setBots(b)} aria-pressed={bots === b}
                  className="flex-1 whitespace-nowrap"
                  style={{ fontSize: 12, fontWeight: 700, padding: "8px 2px", borderRadius: 6, cursor: "pointer",
                    backgroundColor: bots === b ? "#2c455d" : "#f5f5f8", color: bots === b ? "#ffffff" : "#5d5d60",
                    border: `1px solid ${bots === b ? "#2c455d" : "#d4d4d7"}` }}>
                  {t(b === 1 ? "{0} bot" : "{0} bots", b)}
                </button>
              ))}
            </div>
            <button onClick={create} disabled={busy} style={bigBtn("#ffffff", "#2c455d", "#2c455d")}>{t("Create room")}</button>
          </div>

          {err && <div role="alert" style={{ fontSize: 13, fontWeight: 600, marginTop: 10, padding: "8px 10px", borderRadius: 6,
            color: "#b3261a", backgroundColor: "#fbeceb", border: "1px solid #e3a59f" }}>{err}</div>}
        </div>

        {/* Said before anybody starts a game rather than discovered afterwards. A
            table that goes quiet is closed, and what was played in it is kept. */}
        <p style={{ fontSize: 11, color: "#6f6f72", lineHeight: 1.5 }}>
          {t("A game nobody touches for {0} hours is closed, so abandoned tables do not pile up. What was played in it is still recorded — it just does not count towards the statistics, because it never finished.", mine.idleHours || 48)}
        </p>
      </div>
    </div>
  );
}

/* One switch, used for personas and for every variant, so they all read the same
   way and a guest sees the host's choices without being able to change them. */
function OptionToggle({ on, name, blurb, onToggle, readOnly }) {
  const edge = on ? "#5980a6" : "#d4d4d7";
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold" style={{ color: on ? "#416180" : "#5d5d60" }}>{name}</span>
        <span className="text-[10px] shrink-0" style={{ color: on ? "#416180" : "#8a8a8d" }}>{on ? "ON \u2713" : "OFF"}</span>
      </div>
      <div className="text-[10px] text-gray-500 mt-0.5" style={{ lineHeight: 1.4 }}>{blurb}</div>
    </>
  );
  if (readOnly) {
    return <div className="w-full rounded-md px-3 py-2 text-left mb-1.5"
      style={{ backgroundColor: "#f5f5f8", border: `1px solid ${edge}` }}>{body}</div>;
  }
  return (
    <button onClick={onToggle} className="w-full rounded-md px-3 py-2 text-left mb-1.5"
      style={{ backgroundColor: "#f5f5f8", border: `1px solid ${edge}`, cursor: "pointer" }}>{body}</button>
  );
}

function WaitingRoom({ me, lobby, onLeave }) {
  const [err, setErr] = useState("");
  const [catalogue, setCatalogue] = useState([]);
  const [showVariants, setShowVariants] = useState(false);
  useEffect(() => {
    fetch("/api/variants", { cache: "no-store" }).then((r) => r.json())
      .then((j) => setCatalogue(j.variants || [])).catch(() => setCatalogue([]));
  }, []);
  const variants = (lobby && lobby.variants) || {};
  const variantsOn = catalogue.filter((v) => variants[v.key]);
  const setVariant = async (key, value) => {
    const r = await api("/api/options", { code: me.code, token: me.token,
      variants: { ...variants, [key]: value } });
    if (r.body && r.body.error) setErr(r.body.error);
  };
  const kick = async (seat) => {
    const r = await api("/api/kick", { code: me.code, token: me.token, seat });
    if (r.body && r.body.error) setErr(r.body.error);
  };
  const setBots = async (n) => {
    const r = await api("/api/options", { code: me.code, token: me.token, bots: n });
    if (r.body && r.body.error) setErr(r.body.error);
  };
  const total = (lobby ? lobby.members.length : 1) + (lobby ? lobby.bots : 0);
  const start = async () => {
    const r = await api("/api/start", { code: me.code, token: me.token });
    if (r.body.error) setErr(r.body.error);
  };
  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: "#f2f2f3" }}>
      <div className="rounded-xl p-6" style={{ ...box, width: "100%", maxWidth: 420 }}>
        <div className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">{t("Room code")}</div>
        <div className="flex items-center gap-2 mb-4">
          <div className="text-3xl font-bold tracking-widest" style={{ color: "#416180", fontFamily: "ui-monospace, monospace" }}>{me.code}</div>
          <button onClick={() => navigator.clipboard && navigator.clipboard.writeText(me.code)}
            style={{ fontSize: 12, fontWeight: 600, padding: "6px 10px", borderRadius: 6, backgroundColor: "#f5f5f8", color: "#2c455d", border: "1px solid #c9c9cc", cursor: "pointer" }}>{t("copy")}</button>
          <button onClick={() => navigator.clipboard && navigator.clipboard.writeText(inviteLink(me.code))}
            title={t("A link that opens the game with this code already filled in")}
            style={{ fontSize: 12, fontWeight: 600, padding: "6px 10px", borderRadius: 6, backgroundColor: "#2c5d8a", color: "#ffffff", border: "1px solid #2c5d8a", cursor: "pointer" }}>{t("copy invite link")}</button>
        </div>
        <p style={{ ...help, marginBottom: 16 }}>{t("Send your friends the code or the link. With the code, they paste it under “Got a code from a friend?”; the link fills it in for them.")}</p>

        <div className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-2">{t("In the room")}</div>
        <div className="space-y-1.5 mb-4">
          {(lobby ? lobby.members : [{ name: me.name, seat: me.seat, host: me.host }]).map((m) => (
            <div key={m.seat} className="flex items-center justify-between text-sm rounded p-2" style={{ backgroundColor: "#f5f5f8" }}>
              <span className="text-gray-200">{m.name}{m.seat === me.seat ? " " + t("(you)") : ""}</span>
              {m.host ? <span className="text-[10px] text-gray-500">{t("host")}</span>
                : me.host ? (
                  <button onClick={() => kick(m.seat)} title={t("Remove this player")}
                    className="text-[10px]" style={{ background: "none", border: "none", color: "#5d5d60", textDecoration: "underline", cursor: "pointer" }}>
                    {t("remove")}
                  </button>
                ) : null}
            </div>
          ))}
          {lobby && Array.from({ length: lobby.bots }).map((_, i) => (
            <div key={`b${i}`} className="flex items-center justify-between text-sm rounded p-2" style={{ backgroundColor: "#f5f5f8" }}>
              <span className="text-gray-500 italic">{t("Bot")}</span>
              {me.host && i === lobby.bots - 1 ? (
                <button onClick={() => setBots(lobby.bots - 1)} title={t("Remove this bot")}
                  className="text-[10px]" style={{ background: "none", border: "none", color: "#5d5d60", textDecoration: "underline", cursor: "pointer" }}>
                  {t("remove")}
                </button>
              ) : null}
            </div>
          ))}
          {/* A host who filled the table with bots has to be able to empty a chair
              again, or a friend arriving late can only ever watch. */}
          {me.host && lobby && lobby.members.length + lobby.bots < 6 && (
            <button onClick={() => setBots(lobby.bots + 1)}
              className="w-full text-left text-sm rounded p-2"
              style={{ backgroundColor: "#f5f5f8", border: "1px dashed #c9c9cc", color: "#6f6f72", cursor: "pointer" }}>
              {t("+ add a bot")}
            </button>
          )}
        </div>

        <div className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-2">{t("Table rules")}</div>
        <OptionToggle on={!!(lobby && lobby.personas)} name={t("Personas")}
          blurb={t("Each player is dealt a random specialist power, one per industry.")}
          readOnly={!me.host}
          onToggle={async () => {
            const r = await api("/api/options", { code: me.code, token: me.token, personas: !(lobby && lobby.personas) });
            if (r.body && r.body.error) setErr(r.body.error);
          }} />

        {/* The variants are folded away by default: most tables want the printed
            rules, and a wall of switches over the Start button suggests otherwise. */}
        {me.host && !!catalogue.length && (
          <button onClick={() => setShowVariants((v) => !v)}
            className="w-full text-left text-[11px] mb-1.5 px-1"
            style={{ background: "none", border: "none", color: "#5d5d60", cursor: "pointer" }}>
            {showVariants ? "\u25be" : "\u25b8"} {t("Rule variants")}
            {variantsOn.length ? <span style={{ color: "#416180" }}> &mdash; {t("{0} on", variantsOn.length)}</span>
              : <span style={{ color: "#8a8a8d" }}> {t("— standard rules")}</span>}
          </button>
        )}
        {me.host && showVariants && catalogue.map((v) => (
          <OptionToggle key={v.key} on={!!variants[v.key]} name={v.name} blurb={v.blurb}
            onToggle={() => setVariant(v.key, !variants[v.key])} />
        ))}
        {!me.host && !!variantsOn.length && (
          <div className="rounded-md px-3 py-2 mb-1.5 text-[11px]"
            style={{ backgroundColor: "#f5f5f8", border: "1px solid #749dc4", color: "#416180" }}>
            <div className="font-bold mb-1">{t("The host changed the rules:")}</div>
            {variantsOn.map((v) => (
              <div key={v.key} className="text-[10px]" style={{ color: "#424244", lineHeight: 1.45 }}>
                &bull; <strong>{v.name}</strong> &mdash; {v.blurb}
              </div>
            ))}
          </div>
        )}
        <div className="mb-3" />
        {me.host ? (
          <>
            <button onClick={start} disabled={total < 2 || total > 6} style={{ ...btn("#5980a6", "#ffffff"), opacity: total < 2 || total > 6 ? 0.35 : 1 }}>
              {total < 2 ? t("Need at least 2 players")
                : total > 6 ? t("A table seats 6 — remove someone")
                  : t("Start game ({0} players)", total)}
            </button>
            <p className="text-[10px] text-gray-600 mt-2">{t("You can start as soon as everyone has joined.")}</p>
          </>
        ) : (
          <div className="text-xs text-gray-500 italic text-center py-2">{t("Waiting for the host to start…")}</div>
        )}
        {err && <div className="text-xs mt-3" style={{ color: "#b3261a" }}>{err}</div>}

        {lobby && lobby.watchers && lobby.watchers.length > 0 && (
          <div className="mt-3">
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">
              {t("Watching ({0})", lobby.watchers.length)}
            </div>
            <div className="text-[11px] text-gray-400">{lobby.watchers.join(", ")}</div>
          </div>
        )}
        {me.spectator && (
          <div className="mt-3 rounded p-2 text-[11px]" style={{ backgroundColor: "#e9f0f6", color: "#416180" }}>
            {t("You are watching this room. The host starts the game when the players are ready.")}
          </div>
        )}
        <button onClick={onLeave} className="w-full mt-3 text-xs"
          style={{ background: "none", border: "none", color: "#6f6f72", textDecoration: "underline", cursor: "pointer", padding: "6px 0" }}>
          {me.spectator ? t("Stop watching") : me.host ? t("Cancel this room and go back") : t("Leave this room")}
        </button>
        <p className="text-[10px] text-gray-600 mt-1 text-center">
          {t("Meant to join a friend instead? Go back and use their room code.")}
        </p>
      </div>
    </div>
  );
}

const STORE_KEY = "entrepreneurs_session";

/* A two-tone chime when the turn comes round, so a player can look away between turns.
   WebAudio avoids shipping an audio file and needs no autoplay permission once the
   player has clicked anything on the page. */
let audioCtx = null;
function playTurnChime() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = audioCtx || new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    [[660, 0], [880, 0.13]].forEach(([freq, at]) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + at);
      gain.gain.exponentialRampToValueAtTime(0.18, now + at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.28);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now + at); osc.stop(now + at + 0.3);
    });
  } catch (_) {}
}
function awaitedSeat(st) {
  if (!st) return null;
  if (st.phase === "drafting") return st.awaitingPlayerId;
  if (st.phase === "planning") return st.planningQueue[0];
  if (st.phase === "resolving") return st.pendingHumanAction ? st.pendingHumanAction.playerId : null;
  if (["delivering", "liquidating", "repayingLoans", "supplyChain", "factoryTarget"].includes(st.phase)) return st.awaitingPlayerId;
  if (st.phase === "placingLH") return st.turnOrder[0];
  return null;
}
/* localStorage rather than sessionStorage: closing the tab (or the whole browser, or
   locking a phone) must not lock a player out of a game that is still running. */
const store = {
  get() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch (_) { return null; } },
  set(v) { try { localStorage.setItem(STORE_KEY, JSON.stringify(v)); } catch (_) {} },
  clear() { try { localStorage.removeItem(STORE_KEY); } catch (_) {} },
};

/* ---------------- Table chat + voice ----------------
   Chat rides on the state payload the client already receives, so it needs no
   transport of its own.

   Voice is a small WebRTC mesh: every talker holds a connection to every other, so
   a four-seat table is six connections and a full six-seat one is fifteen. That is
   still well inside what a browser handles, but it grows as the square of the table
   and it is the reason the seat count is capped rather than left open. The server
   only relays the handshake; the audio itself flows directly between players and
   never touches the host. */

/* The fallback used until /api/ice answers, and if it never does. STUN alone
   finds a path between two laptops on ordinary broadband; it cannot find one
   between two phones on mobile networks, because carrier NAT gives out a
   different public port per destination and the address STUN reports is
   therefore useless to the other player. A TURN relay is the only thing that
   gets through that, and the host configures one in the environment - see
   iceconfig.js for the whole story and the variable names. */
const STUN = [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:global.stun.twilio.com:3478" }];

/* Can this page get a microphone at all? Browsers only expose one on a secure
   origin - https, or localhost. Everywhere else navigator.mediaDevices is simply
   absent, so this has to be checked before it is touched rather than caught after. */
function micPossible() {
  return !!(typeof navigator !== "undefined" && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}
/* Said in the terms the player is actually in: the host, on localhost, will never
   see this, so the message has to make sense to the friend who is not. */
function insecureReason() {
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const proto = typeof window !== "undefined" ? window.location.protocol : "";
  if (proto === "http:" && host && host !== "localhost" && host !== "127.0.0.1") {
    return t("Voice needs a secure connection. This page is on http://{0}, and browsers only give a microphone to https:// pages (or to localhost). Chat still works. To get voice, reach the game over https - a ", host)
      + t("tunnel such as ngrok or cloudflared gives you one, and so does hosting it on Render or Fly.");
  }
  return t("This browser will not give the page a microphone. Chat still works.");
}

function useVoice(me, active) {
  const [on, setOn] = useState(false);
  const [muted, setMuted] = useState(false);
  const [peers, setPeers] = useState([]);      // [{seat, name, state}]
  const [error, setError] = useState("");
  const [relay, setRelay] = useState(null);    // null = not asked yet
  const localStream = useRef(null);
  const conns = useRef(new Map());             // seat -> RTCPeerConnection
  const audios = useRef(new Map());            // seat -> HTMLAudioElement
  const pending = useRef(new Map());           // seat -> ICE candidates held back
  const restarted = useRef(new Set());         // seats whose ICE we already retried
  const ice = useRef(STUN);
  const pollRef = useRef(null);
  const polling = useRef(false);

  const setPeerState = (seat, state) =>
    setPeers((ps) => ps.map((p) => (p.seat === seat ? { ...p, state } : p)));

  const post = (body) =>
    fetch("/api/signal", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: me.code, token: me.token, ...body }) }).then((r) => r.json());

  function attach(seat, stream) {
    let el = audios.current.get(seat);
    if (!el) {
      el = document.createElement("audio");
      el.autoplay = true;
      el.dataset.seat = String(seat);
      document.body.appendChild(el);
      audios.current.set(seat, el);
    }
    el.srcObject = stream;
    el.play().catch(() => {});
  }

  function makeConn(seat) {
    if (conns.current.has(seat)) return conns.current.get(seat);
    const pc = new RTCPeerConnection({ iceServers: ice.current });
    if (localStream.current) localStream.current.getTracks().forEach((tr) => pc.addTrack(tr, localStream.current));
    pc.onicecandidate = (e) => { if (e.candidate) post({ kind: "ice", to: seat, payload: e.candidate }); };
    pc.ontrack = (e) => attach(seat, e.streams[0]);
    pc.onconnectionstatechange = () => {
      const s = pc.connectionState;
      if (s === "connected") { setPeerState(seat, "connected"); return; }
      if (s === "failed") {
        /* One retry, and only from the side that made the offer, so the two ends
           cannot both renegotiate at once. A failure that survives the retry is
           a network with no path through it, not a hiccup. */
        if (seat > me.seat && !restarted.current.has(seat)) {
          restarted.current.add(seat);
          setPeerState(seat, "connecting");
          callPeer(seat, true);
        } else {
          setPeerState(seat, "failed");
        }
      } else if (s === "disconnected") {
        setPeerState(seat, "connecting");   // often temporary; ICE recovers on its own
      }
    };
    conns.current.set(seat, pc);
    return pc;
  }

  async function callPeer(seat, iceRestart = false) {
    const pc = makeConn(seat);
    const offer = await pc.createOffer(iceRestart ? { iceRestart: true } : undefined);
    await pc.setLocalDescription(offer);
    post({ kind: "offer", to: seat, payload: offer });
  }

  /* A candidate cannot be added before the description it belongs to has been
     set - addIceCandidate throws, and this used to swallow that in an empty
     catch. Since signals arrive in batches, an offer and the candidates that
     follow it land together, so that was not a rare race: it was most of them.
     Holding them here and flushing after setRemoteDescription is the fix. */
  async function flushPending(seat, pc) {
    const held = pending.current.get(seat) || [];
    pending.current.delete(seat);
    for (const c of held) {
      try { await pc.addIceCandidate(new RTCIceCandidate(c)); } catch (_) {}
    }
  }

  async function handle(msg) {
    if (msg.kind === "presence") {
      setPeers((ps) => {
        const rest = ps.filter((p) => p.seat !== msg.from);
        return msg.on ? [...rest, { seat: msg.from, name: msg.name, state: "connecting" }] : rest;
      });
      if (!msg.on) {
        const pc = conns.current.get(msg.from);
        if (pc) { pc.close(); conns.current.delete(msg.from); }
        const el = audios.current.get(msg.from);
        if (el) { el.remove(); audios.current.delete(msg.from); }
        pending.current.delete(msg.from);
        restarted.current.delete(msg.from);
      } else if (msg.from > me.seat) {
        // deterministic tie-break: the lower seat always makes the offer
        await callPeer(msg.from);
      }
      return;
    }
    if (msg.kind === "offer") {
      const pc = makeConn(msg.from);
      await pc.setRemoteDescription(new RTCSessionDescription(msg.payload));
      await flushPending(msg.from, pc);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      post({ kind: "answer", to: msg.from, payload: answer });
      setPeers((ps) => (ps.some((p) => p.seat === msg.from)
        ? ps : [...ps, { seat: msg.from, name: msg.name, state: "connecting" }]));
    } else if (msg.kind === "answer") {
      const pc = conns.current.get(msg.from);
      if (pc && pc.signalingState !== "stable") {
        await pc.setRemoteDescription(new RTCSessionDescription(msg.payload));
        await flushPending(msg.from, pc);
      }
    } else if (msg.kind === "ice") {
      const pc = conns.current.get(msg.from);
      if (!pc || !pc.remoteDescription) {
        const held = pending.current.get(msg.from) || [];
        held.push(msg.payload);
        pending.current.set(msg.from, held);
        return;
      }
      try { await pc.addIceCandidate(new RTCIceCandidate(msg.payload)); } catch (_) {}
    }
  }

  async function start() {
    setError("");
    /* Browsers only hand out a microphone on a secure origin: https, or localhost.
       Over plain http to an address like 192.168.1.20 or a http:// tunnel,
       navigator.mediaDevices is not merely empty - it does not exist, and calling
       getUserMedia on it throws a TypeError. That used to be caught below and
       reported as t("No microphone available"), which sent people hunting for a
       hardware fault that was not there: the host, on localhost, could always join,
       and only the friends who connected over the network could not. */
    if (!micPossible()) { setError(insecureReason()); return; }
    try {
      localStream.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false,
      });
    } catch (e) {
      setError(e && e.name === "NotAllowedError"
        ? t("Microphone permission was refused. Allow it in your browser's address bar to join the call.")
        : e && e.name === "NotFoundError"
          ? t("No microphone found on this device.")
          : t("The microphone could not be opened ({0}).", (e && e.name) || t("unknown error")));
      return;
    }
    setOn(true);

    /* Ask the host which STUN and TURN servers to use, before any peer
       connection is built - an RTCPeerConnection cannot be given a relay after
       the fact. If the request fails the call still goes ahead on STUN, which
       is what it always did. */
    try {
      const res = await fetch(`/api/ice?code=${me.code}&token=${me.token}`, { cache: "no-store" });
      const d = await res.json();
      if (d && Array.isArray(d.iceServers) && d.iceServers.length) ice.current = d.iceServers;
      setRelay(!!(d && d.relay));
    } catch (_) { setRelay(false); }

    const r = await post({ type: "join" });
    (r.peers || []).forEach((p) => {
      setPeers((ps) => (ps.some((x) => x.seat === p.seat) ? ps : [...ps, { ...p, state: "connecting" }]));
      if (p.seat > me.seat) callPeer(p.seat);   // lower seat offers
    });
    /* One batch at a time, in order, and awaited. Without the await the loop
       fired every handler at once, so candidates overtook the offer they
       belonged to and were thrown away - and two polls could overlap and
       process the same handshake twice. */
    pollRef.current = setInterval(async () => {
      if (polling.current) return;
      polling.current = true;
      try {
        const res = await fetch(`/api/signals?code=${me.code}&token=${me.token}`, { cache: "no-store" });
        const d = await res.json();
        for (const m of d.mail || []) {
          try { await handle(m); } catch (_) {}
        }
      } catch (_) { } finally { polling.current = false; }
    }, 900);
  }

  function stop() {
    post({ type: "leave" });
    clearInterval(pollRef.current);
    conns.current.forEach((pc) => pc.close()); conns.current.clear();
    audios.current.forEach((el) => el.remove()); audios.current.clear();
    pending.current.clear(); restarted.current.clear();
    if (localStream.current) localStream.current.getTracks().forEach((tr) => tr.stop());
    localStream.current = null;
    setPeers([]); setOn(false); setMuted(false);
  }

  function toggleMute() {
    if (!localStream.current) return;
    const next = !muted;
    localStream.current.getAudioTracks().forEach((tr) => { tr.enabled = !next; });
    setMuted(next);
  }

  useEffect(() => () => { if (on) stop(); }, []);          // clean up on unmount
  useEffect(() => { if (!active && on) stop(); }, [active]);

  return { on, muted, peers, error, relay, start, stop, toggleMute };
}

function TablePanel({ me, chat, onSend }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("chat");
  const [draft, setDraft] = useState("");
  const [seenCount, setSeenCount] = useState(0);
  const endRef = useRef(null);
  const voice = useVoice(me, true);

  const unread = Math.max(0, chat.length - seenCount);
  useEffect(() => { if (open) setSeenCount(chat.length); }, [open, chat.length]);
  useEffect(() => {
    const box = endRef.current && endRef.current.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [chat.length, open, tab]);

  const send = () => {
    const body = draft.trim();
    if (!body) return;
    onSend(body);
    setDraft("");
  };

  const btn = {
    background: "none", border: "none", cursor: "pointer", fontSize: 11,
    padding: "5px 9px", borderRadius: 5,
  };

  return (
    <Floating>
      <div data-float={open ? undefined : "bottom"} style={{ position: "fixed", right: 10, bottom: 10, zIndex: 9997, width: open ? 300 : "auto" }}>
        {!open && (
          <button onClick={() => setOpen(true)}
            style={{ ...btn, backgroundColor: "#ffffff", border: "1px solid #749dc4", color: "#416180",
              padding: "8px 12px", fontWeight: 700, boxShadow: "0 6px 18px rgba(43,43,45,0.17)" }}>
            {t("Table")} {unread > 0 && (
              <span style={{ marginLeft: 6, backgroundColor: "#b3261a", color: "#ffffff", borderRadius: 8,
                padding: "1px 6px", fontSize: 10 }}>{unread}</span>
            )}
            {voice.on && <span style={{ marginLeft: 6 }}>{"\uD83C\uDFA4"}</span>}
          </button>
        )}

        {open && (
          <div style={{ backgroundColor: "#ffffff", border: "1px solid #d4d4d7", borderRadius: 10,
            boxShadow: "0 10px 30px rgba(43,43,45,0.19)", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, padding: 6,
              borderBottom: "1px solid #d4d4d7" }}>
              {["chat", "voice"].map((k) => (
                <button key={k} onClick={() => setTab(k)}
                  style={{ ...btn, flex: 1, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5,
                    backgroundColor: tab === k ? "#5980a6" : "#f5f5f8",
                    color: tab === k ? "#2c455d" : "#5d5d60" }}>
                  {k}{k === "voice" && voice.on ? " \u25CF" : ""}
                </button>
              ))}
              <button onClick={() => setOpen(false)} style={{ ...btn, color: "#6f6f72" }}>&#10005;</button>
            </div>

            {tab === "chat" && (
              <div>
                <div style={{ height: 210, overflowY: "auto", padding: "8px 10px" }}>
                  {!chat.length && (
                    <div style={{ fontSize: 11, color: "#6f6f72", fontStyle: "italic" }}>
                      {t("No messages yet. Say hello to the table.")}
                    </div>
                  )}
                  {chat.map((m) => (
                    <div key={m.id} style={{ marginBottom: 7 }}>
                      <div style={{ fontSize: 10, fontWeight: 700,
                        color: m.seat === me.seat ? "#416180" : "#5d5d60" }}>
                        {m.seat === me.seat ? "You" : m.name}
                      </div>
                      <div style={{ fontSize: 12, color: "#2b2b2d", lineHeight: 1.35, wordBreak: "break-word" }}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                  <div ref={endRef} />
                </div>
                <div style={{ display: "flex", gap: 6, padding: 8, borderTop: "1px solid #d4d4d7" }}>
                  <input value={draft} maxLength={400}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") send(); }}
                    placeholder={t("Message the table")}
                    style={{ flex: 1, backgroundColor: "#f5f5f8", border: "1px solid #d4d4d7",
                      borderRadius: 5, color: "#1d1f20", fontSize: 12, padding: "6px 8px", outline: "none" }} />
                  <button onClick={send} disabled={!draft.trim()}
                    style={{ ...btn, backgroundColor: "#5980a6", color: "#ffffff", fontWeight: 700,
                      opacity: draft.trim() ? 1 : 0.4 }}>{t("Send")}</button>
                </div>
              </div>
            )}

            {tab === "voice" && (
              <div style={{ padding: 10 }}>
                {!voice.on ? (
                  <>
                    {/* Say it before the button is pressed. On a plain-http address the
                        browser will never hand over a microphone, and the person it
                        happens to is never the host - so it has to be visible, not an
                        error you discover halfway through a game. */}
                    {!micPossible() ? (
                      <div style={{ fontSize: 11, color: "#8a6500", lineHeight: 1.45, marginBottom: 9 }}>
                        {insecureReason()}
                      </div>
                    ) : (
                      <div style={{ fontSize: 11, color: "#5d5d60", lineHeight: 1.45, marginBottom: 9 }}>
                        {t("Talk to the other players while you play. Your browser will ask for microphone permission. Audio goes directly between players, not through the server.")}
                      </div>
                    )}
                    <button onClick={voice.start} disabled={!micPossible()}
                      style={{ ...btn, width: "100%", backgroundColor: micPossible() ? "#5980a6" : "#ececef",
                        color: micPossible() ? "#2c455d" : "#6f6f72",
                        fontWeight: 700, padding: "8px 0", cursor: micPossible() ? "pointer" : "not-allowed" }}>
                      {"\uD83C\uDFA4"} {t("Join voice call")}
                    </button>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 10, fontWeight: 700, color: "#6f6f72", marginBottom: 6 }}>
                      {t("ON THE CALL")}
                    </div>
                    <div style={{ marginBottom: 9 }}>
                      <div style={{ fontSize: 12, color: "#416180" }}>
                        {t("You")} {voice.muted && <span style={{ color: "#b3261a" }}>{t("(muted)")}</span>}
                      </div>
                      {voice.peers.map((p) => (
                        <div key={p.seat} style={{ fontSize: 12,
                          color: p.state === "failed" ? "#b3261a"
                            : p.state === "connected" ? "#2b2b2d" : "#5d5d60" }}>
                          {p.name}
                          {p.state === "failed" && " \u2014 " + t("could not connect")}
                          {p.state === "connecting" && " \u2014 " + t("connecting…")}
                        </div>
                      ))}
                      {/* Without a relay a call between two mobile networks
                          almost always fails, and it is not the player's fault
                          or their microphone's. Say so where they are looking,
                          rather than leaving "could not connect" to be read as
                          a bug in their phone. */}
                      {voice.relay === false && voice.peers.some((p) => p.state === "failed") && (
                        <div style={{ fontSize: 11, color: "#8a6500", lineHeight: 1.45, marginTop: 6 }}>
                          {t("No relay is set up on this server, so a direct path has to exist between the two of you. Mobile networks usually block one. On wifi it should connect; otherwise use chat, or ask the host to configure a TURN relay.")}
                        </div>
                      )}
                      {!voice.peers.length && (
                        <div style={{ fontSize: 11, color: "#6f6f72", fontStyle: "italic", marginTop: 3 }}>
                          {t("Waiting for someone else to join…")}
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={voice.toggleMute}
                        style={{ ...btn, flex: 1, backgroundColor: "#f5f5f8", border: "1px solid #d4d4d7",
                          color: voice.muted ? "#b3261a" : "#416180", fontWeight: 700 }}>
                        {voice.muted ? "Unmute" : "Mute"}
                      </button>
                      <button onClick={voice.stop}
                        style={{ ...btn, flex: 1, backgroundColor: "#fbeceb", border: "1px solid #e3a59f",
                          color: "#b3261a", fontWeight: 700 }}>{t("Leave call")}</button>
                    </div>
                  </>
                )}
                {voice.error && (
                  <div style={{ marginTop: 8, fontSize: 11, color: "#b3261a", lineHeight: 1.4 }}>
                    {voice.error}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Floating>
  );
}

/* The rulebook and the live counters are mounted here, outside the app, so they
   are on screen on every one of its screens - joining, waiting, drafting, playing
   and the results - instead of only inside the game. */
export default function OnlineApp() {
  /* The chrome sits above the table so it survives every screen change, which means
     it cannot see which table the player is at. The table reports it up, so a note
     written mid-game arrives already saying which game and which quarter. */
  const [table, setTable] = useState(null);
  return (
    <>
      <SiteChrome table={table} />
      <OnlineTable onTable={setTable} />
    </>
  );
}

function OnlineTable({ onTable }) {
  const [me, setMe] = useState(null);
  const [lobby, setLobby] = useState(null);
  const [state, setState] = useState(null);
  const [logs, setLogs] = useState([]);
  /* When this MATCH began, as the server tells it. The clock was a Date.now()
     taken when the page mounted, so a reload restarted it and two players never
     agreed on it. */
  const [startedAt, setStartedAt] = useState(0);
  const [lastActive, setLastActive] = useState(0);
  const [idleLimit, setIdleLimit] = useState(48 * 3600 * 1000);
  const [conn, setConn] = useState("connecting");
  const [toast, setToast] = useState("");
  const [checking, setChecking] = useState(true);
  const [serverEngine, setServerEngine] = useState(null);
  const [chat, setChat] = useState([]);
  const [muted, setMuted] = useState(() => { try { return localStorage.getItem("entrepreneurs_muted") === "1"; } catch (_) { return false; } });
  const meRef = useRef(null);
  const wasMyTurn = useRef(false);

  const enter = (m) => { store.set(m); setMe(m); };

  /* Tell the chrome where we are, so the feedback box can stamp a note with the
     table and the quarter without the player having to say so. */
  useEffect(() => {
    if (!onTable) return;
    onTable(me ? { room: me.code, quarter: state ? state.quarter : null,
      where: state ? state.phase : "waiting room" } : null);
  }, [onTable, me, state && state.quarter, state && state.phase]);

  const mutedRef = useRef(muted);
  useEffect(() => {
    mutedRef.current = muted;
    try { localStorage.setItem("entrepreneurs_muted", muted ? "1" : "0"); } catch (_) {}
  }, [muted]);
  const leave = async (notifyServer) => {
    const m = meRef.current || me;
    if (notifyServer && m) { try { await api("/api/leave", { code: m.code, token: m.token }); } catch (_) {} }
    store.clear();
    window.location.reload();
  };

  // A refresh mid-game must not eject the player: restore the saved session and
  // ask the server whether it is still valid before showing the lobby.
  useEffect(() => {
    const saved = store.get();
    if (!saved || !saved.code || !saved.token) { setChecking(false); return; }
    api("/api/resume", { code: saved.code, token: saved.token }).then((r) => {
      if (r.body && r.body.ok) setMe({ ...saved, seat: r.body.seat, host: r.body.host, name: r.body.name, spectator: !!saved.spectator });
      else store.clear();
      setChecking(false);
    }).catch(() => setChecking(false));
  }, []);

  // dispatch: every in-game action goes to the server, nothing is applied locally
  useEffect(() => {
    setNet({
      send: async (action, data) => {
        const m = meRef.current;
        if (!m) return;
        const r = await api("/api/action", { code: m.code, token: m.token, action, data });
        if (r.body && r.body.error) { setToast(r.body.error); setTimeout(() => setToast(""), 2600); }
      },
    });
    return () => setNet(null);
  }, []);

  /* Updates arrive two ways: the live event stream when it works, and plain polling
     as a fallback. Some proxies and tunnels buffer or strip text/event-stream, which
     used to leave a player stuck on the waiting screen forever, so the game must never
     depend on the stream alone. */
  useEffect(() => {
    if (!me) return;
    meRef.current = me;
    let stop = false;
    const seen = { v: -1 };

    const apply = (msg) => {
      if (!msg) return;
      if (msg.engine) setServerEngine(msg.engine);
      if (msg.chat) setChat(msg.chat);
      if (typeof msg.v !== "number" || msg.v <= seen.v) return;
      seen.v = msg.v;
      if (msg.type === "lobby") { setLobby(msg); setState(null); wasMyTurn.current = false; }
      else if (msg.type === "state") {
        const st = msg.state;
        const mine = awaitedSeat(st) === (meRef.current || {}).seat;
        const humanOpponents = st.players.filter((pl) => pl.isHuman).length > 1;
        if (mine && !wasMyTurn.current && humanOpponents && !mutedRef.current) playTurnChime();
        wasMyTurn.current = mine;
        const g = {};                       // rebuild the Sets that JSON cannot carry
        for (const k of Object.keys(st.board.graph)) g[k] = new Set(st.board.graph[k]);
        st.board.graph = g;
        setState(st);
        if (msg.startedAt) setStartedAt(msg.startedAt);
        /* When the room last saw anything happen, and how long it may sit idle.
           Both come from the server so the countdown is the room's, not a
           guess made from when this tab happened to open. */
        if (msg.lastActive) setLastActive(msg.lastActive);
        if (msg.idleLimitMs) setIdleLimit(msg.idleLimitMs);
        setLogs((msg.logs || []).map((l, i) => ({ id: i, msg: l.msg, k: l.k, a: l.a, pid: l.pid })));
      }
    };

    const es = new EventSource(`/api/stream?code=${me.code}&token=${me.token}`);
    es.onopen = () => setConn("live");
    es.onerror = () => setConn("polling");
    es.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === "hello") return;
      setConn("live");
      apply(msg);
    };

    // fetch immediately so nothing waits on the stream, then keep polling
    const poll = async () => {
      if (stop) return;
      try {
        const r = await fetch(`/api/state?code=${me.code}&token=${me.token}&since=${seen.v}`, { cache: "no-store" });
        const msg = await r.json();
        if (!msg.unchanged) { apply(msg); setConn((c) => (c === "live" ? "live" : "polling")); }
      } catch (_) { setConn("offline"); }
    };
    poll();
    const id = setInterval(poll, 1500);
    return () => { stop = true; clearInterval(id); es.close(); };
  }, [me]);

  if (checking) return (
    <div className="w-full min-h-screen flex items-center justify-center" style={{ backgroundColor: "#f2f2f3" }}>
      <div className="text-sm text-gray-500">{t("Reconnecting…")}</div>
    </div>
  );
  if (!me) return <Lobby onEnter={enter} />;

  const tablePanel = (
    <TablePanel me={me} chat={chat}
      onSend={(text) => api("/api/chat", { code: me.code, token: me.token, text })} />
  );
  if (!state) return (
    <>
      {tablePanel}
      <WaitingRoom me={me} lobby={lobby} onLeave={() => leave(true)} />
    </>
  );

  /* Read once: the banner needs it to decide whether to show, and the control cluster
     needs it to decide how far down to sit. */
  const rulesMismatch = !!serverEngine && serverEngine !== getEngineVersion();

  return (
    <>
      {tablePanel}
      {/* A watcher used to be told they were watching by a full-width fixed banner at
          top 0, over the top of the room code, the chime toggle and the button out.
          Being unable to leave is a strange thing to be told by the thing covering the
          way out, so the notice is now a chip in that same cluster and the controls are
          never underneath anything. */}
      {/* The page and the server disagree about the rules.

          This used to be rendered TWICE - two identical fixed banners stacked on
          top of each other - and it always blamed the server, which is the less
          likely of the two. A player's browser holding an old page is much more
          common, and it is the only one of the two a PLAYER can do anything
          about. Telling them to upload EntrepreneursGame.jsx was advice for the
          host shown to everybody at the table. */}
      {rulesMismatch && (
        <div data-float="top" style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 9998,
          backgroundColor: "#edddd2", borderBottom: "1px solid #dccb93",
          color: "#8a6500", fontSize: 12, padding: "6px 10px", textAlign: "center" }}>
          {t("This page and the server are on different rules")}
          ({t("page")} <code>{getEngineVersion()}</code>, {t("server")} <code>{serverEngine}</code>).{" "}
          <button onClick={() => window.location.reload(true)}
            style={{ background: "none", border: "none", padding: 0, font: "inherit",
              color: "#8a6500", textDecoration: "underline", cursor: "pointer" }}>
            {t("Reload the page")}
          </button>
          {" \u2014 " + t("that fixes it almost every time. If it comes back, the host needs to redeploy.")}
        </div>
      )}
      {/* Above every banner, and below the one banner that is still full width: the
          rules-mismatch notice is rare and wants the whole top edge, so the cluster
          steps down out of its way rather than hiding beneath it. */}
      <div data-float="top" className={rulesMismatch ? "float-cluster float-cluster-low" : "float-cluster"} style={{ position: "fixed", top: rulesMismatch ? 34 : 6, right: 8, zIndex: 9999,
        display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end",
        maxWidth: "calc(100vw - 16px)" }}>
        {me.spectator && (
          <span title={t("You can chat and join the voice call, but you cannot take actions.")}
            style={{ fontSize: 10, padding: "2px 7px", borderRadius: 999, cursor: "help",
              backgroundColor: "#e9f0f6", border: "1px solid #b7b7ba", color: "#416180" }}>
            {t("watching")}
          </span>
        )}
        <span style={{ fontSize: 10, fontFamily: "ui-monospace, monospace", color: "#6f6f72" }}>{t("room")} {me.code}</span>
        <button onClick={() => setMuted((v) => !v)} title={muted ? t("Turn the turn chime on") : t("Turn the turn chime off")}
          style={{ fontSize: 11, background: "none", border: "none", cursor: "pointer", color: muted ? "#6f6f72" : "#416180", padding: 0, lineHeight: 1 }}>
          {muted ? "\uD83D\uDD07" : "\uD83D\uDD0A"}
        </button>
        {/* Two different things that used to be one button.

            A WATCHER leaves for good: they hold no seat and owe the table
            nothing. This has to tell the server, which the old button never did
            - it called leave(false) - so a watcher stayed on everyone else's
            list forever however many times they pressed it.

            A PLAYER cannot leave a game in progress without abandoning their
            seat, and usually does not want to: they want the lobby, to start or
            open another game. That keeps the seat, and the game is waiting under
            t("Your games") when they come back. */}
        {me.spectator ? (
          <button onClick={() => leave(true)} title={t("Stop watching and go back to the lobby")}
            style={{ fontSize: 10, color: "#6f6f72", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>
            {t("stop watching")}
          </button>
        ) : (
          <button onClick={() => leave(false)} title={t("Back to the lobby. Your seat is kept - the game is under Your games when you want it.")}
            style={{ fontSize: 10, color: "#6f6f72", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>
            {t("lobby")}
          </button>
        )}
        <span style={{
          fontSize: 10, padding: "2px 7px", borderRadius: 999,
          backgroundColor: conn === "offline" ? "#fbeceb" : conn === "polling" ? "#fcf6e1" : "#e6f4ec",
          color: conn === "offline" ? "#b3261a" : conn === "polling" ? "#8a6500" : "#416180",
          border: "1px solid #c9c9cc",
        }} title={conn === "polling" ? t("Live stream blocked; updating by polling instead") : undefined}>
          {conn === "offline" ? t("offline") : conn === "polling" ? t("syncing") : t("live")}</span>
      </div>
      {toast && (
        <div style={{
          position: "fixed", bottom: 14, left: "50%", transform: "translateX(-50%)", zIndex: 95,
          backgroundColor: "#fbeceb", border: "1px solid #e3a59f", color: "#b3261a",
          padding: "8px 14px", borderRadius: 8, fontSize: 12,
        }}>{toast}</div>
      )}
      <Game online={{
        state, seat: me.seat, logs, host: !!me.host, spectator: !!me.spectator, startedAt,
        lastActive, idleLimit,
        onKick: async (seat) => {
          const r = await api("/api/kick", { code: me.code, token: me.token, seat });
          if (r.body && r.body.error) { setToast(r.body.error); setTimeout(() => setToast(""), 2600); }
        },
        onRematch: async () => {
          const r = await api("/api/rematch", { code: me.code, token: me.token });
          if (r.body && r.body.error) { setToast(r.body.error); setTimeout(() => setToast(""), 2600); }
        },
      }} />
    </>
  );
}
