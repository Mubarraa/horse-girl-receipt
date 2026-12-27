/* Horse Girl Receipt 2026: app logic. Content lives in config.js. */
(() => {
  "use strict";

  const C = window.RECEIPT_CONFIG;
  const $ = (sel) => document.querySelector(sel);
  const CARD_W = 360, CARD_H = 640, EXPORT_W = 1080; // 3x → 1080x1920
  const INK = "#2b1d0e";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const state = { path: null, i: 0, answers: {}, run: 0, footer: "", theme: null };

  // ---------- helpers ----------
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const cardVar = (name) => getComputedStyle($("#card")).getPropertyValue(name).trim();

  function buzz() {
    try { if (navigator.vibrate) navigator.vibrate(8); } catch { /* not supported */ }
  }

  function hash(str) {
    let h = 2166136261;
    for (const ch of String(str)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function fill(text) {
    return String(text).replace(/\{(\w+)\}/g, (m, k) => state.answers[k] ? state.answers[k].value : m);
  }

  function showName() {
    const n = C.showNames;
    return `${pick(n.first)} ${pick(n.middle)} ${pick(n.last)}`;
  }

  function shake(node) {
    node.classList.remove("shake");
    void node.offsetWidth;
    node.classList.add("shake");
    node.focus();
  }

  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
    window.scrollTo(0, 0);
  }

  function fontsReady() {
    if (!document.fonts) return Promise.resolve();
    return Promise.all([
      document.fonts.load('900 20px "Playfair Display"'),
      document.fonts.load('700 12px "Courier Prime"'),
      document.fonts.load('400 12px "Courier Prime"'),
    ]).then(() => document.fonts.ready).catch(() => {});
  }

  // ---------- scoring ----------
  function scoreFor(q, ans) {
    if (q.type === "choice") return ans.option.points || 0;
    if (q.type === "number" && q.points) {
      const max = q.points.max == null ? Infinity : q.points.max;
      return Math.min(max, Math.round(ans.value * q.points.per));
    }
    return 0;
  }

  function receiptValue(q, ans) {
    if (q.type === "choice") return ans.option.receipt || ans.option.label.toUpperCase();
    if (q.type === "number") return [ans.value.toLocaleString("en-GB"), q.unit].filter(Boolean).join(" ");
    return String(ans.value).toUpperCase();
  }

  function record(q, ans) {
    ans.points = scoreFor(q, ans);
    ans.receipt = receiptValue(q, ans);
    state.answers[q.id] = ans;
  }

  const totalScore = () => Object.values(state.answers).reduce((s, a) => s + (a.points || 0), 0);

  function rankFor(score) {
    const ranks = [...state.path.ranks].sort((a, b) => a.min - b.min);
    return ranks.filter((r) => score >= r.min).pop() || ranks[0];
  }

  function answerForRole(role, fallback) {
    const q = state.path.questions.find((x) => x.role === role);
    return (q && state.answers[q.id] && state.answers[q.id].value) || fallback;
  }

  // ---------- start ----------
  function initStart() {
    $("#start-title").textContent = C.title;
    $("#start-eyebrow").textContent = `${C.year} edition`;
    $("#start-question").textContent = C.startQuestion;
    $("#chat-name").textContent = C.sender;
    $("#chat-status").textContent = C.senderStatus;
    const box = $("#path-buttons");
    for (const [key, p] of Object.entries(C.paths)) {
      const b = el("button", "path-btn");
      b.type = "button";
      b.append(el("span", "path-emoji", p.emoji), el("span", "path-label", p.label), el("span", "path-blurb", p.blurb));
      b.addEventListener("click", () => startPath(key));
      box.append(b);
    }
  }

  // ---------- chat ----------
  function scrollChat() {
    const m = $("#messages");
    m.scrollTop = m.scrollHeight;
  }

  // Resolves false if the user restarted while the horse was "typing".
  async function horseSays(text, run) {
    const typing = el("div", "bubble horse typing");
    typing.setAttribute("aria-label", "typing");
    typing.append(el("i"), el("i"), el("i"));
    $("#messages").append(typing);
    scrollChat();
    await sleep(reduceMotion ? 120 : Math.min(1100, 380 + text.length * 14));
    typing.remove();
    if (run !== state.run) return false;
    $("#messages").append(el("div", "bubble horse", text));
    scrollChat();
    return true;
  }

  function userSays(text) {
    $("#messages").append(el("div", "bubble me", text));
    scrollChat();
  }

  async function startPath(key) {
    const run = ++state.run;
    state.path = C.paths[key];
    state.i = 0;
    state.answers = {};
    $("#messages").replaceChildren();
    $("#reply").replaceChildren();
    setProgress();
    show("screen-chat");
    for (const line of state.path.intro || []) {
      if (!(await horseSays(fill(line), run))) return;
    }
    askNext(run);
  }

  function setProgress() {
    const pct = Math.min(100, (state.i / state.path.questions.length) * 100);
    $("#progress-bar").style.width = `${pct}%`;
    $("#progress-horse").style.left = `clamp(10px, ${pct}%, calc(100% - 10px))`;
  }

  async function askNext(run) {
    const q = state.path.questions[state.i];
    if (!q) return finish(run);
    if (!(await horseSays(fill(q.ask), run))) return;
    renderReply(q, run);
  }

  function renderReply(q, run) {
    const box = $("#reply");
    box.replaceChildren();

    if (q.type === "choice") {
      const wrap = el("div", "choices");
      q.options.forEach((opt, n) => {
        const b = el("button", "chip", opt.label);
        b.type = "button";
        b.style.animationDelay = `${n * 40}ms`;
        b.addEventListener("click", () => answer(q, { value: opt.label, option: opt }, opt.label, run));
        wrap.append(b);
      });
      box.append(wrap);
      return;
    }

    if (q.quick) {
      const wrap = el("div", "choices quick");
      q.quick.forEach((n, i) => {
        const label = n.toLocaleString("en-GB");
        const b = el("button", "chip", label);
        b.type = "button";
        b.style.animationDelay = `${i * 40}ms`;
        b.addEventListener("click", () => answer(q, { value: n }, label, run));
        wrap.append(b);
      });
      box.append(wrap);
    }

    const form = el("form", "reply-form");
    const input = el("input");
    input.placeholder = q.placeholder || "";
    input.setAttribute("aria-label", q.placeholder || "Your answer");
    input.enterKeyHint = "send";
    input.autocomplete = "off";
    if (q.type === "number") {
      input.type = "text";
      input.inputMode = "numeric";
      input.pattern = "[0-9]*";
      input.maxLength = 5;
    } else {
      input.type = "text";
      input.maxLength = q.maxLength || 28;
      input.autocapitalize = "words";
    }

    if (q.showNameButton) {
      const dice = el("button", "chip dice", "🎲 Generate a show name");
      dice.type = "button";
      dice.addEventListener("click", () => { input.value = showName(); input.focus(); });
      box.append(dice);
    }

    const send = el("button", "send", "Send");
    send.type = "submit";
    form.append(input, send);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let raw = input.value.trim();
      if (q.type === "number") {
        const digits = raw.replace(/[^\d]/g, "");
        if (!digits) return shake(input);
        const n = Math.min(99999, parseInt(digits, 10));
        answer(q, { value: n }, n.toLocaleString("en-GB"), run);
      } else {
        if (!raw) {
          if (!q.showNameButton) return shake(input);
          raw = showName(); // empty horse name → surprise show name
        }
        answer(q, { value: raw }, raw, run);
      }
    });
    box.append(form);
    setTimeout(() => input.focus({ preventScroll: true }), 30);
  }

  async function answer(q, ans, display, run) {
    if (run !== state.run) return;
    buzz();
    $("#reply").replaceChildren();
    userSays(display);
    record(q, ans);
    state.i++;
    setProgress();
    const reply = (ans.option && ans.option.reply) || (typeof q.reply === "function" ? q.reply(ans.value) : q.reply);
    if (reply && !(await horseSays(fill(reply), run))) return;
    askNext(run);
  }

  async function finish(run) {
    for (const line of state.path.outro || ["printing your receipt 🧾"]) {
      if (!(await horseSays(fill(line), run))) return;
    }
    await sleep(reduceMotion ? 0 : 600);
    if (run === state.run) showResult();
  }

  // ---------- result card ----------
  async function showResult() {
    show("screen-result");
    state.footer = pick(C.footers);
    fitCard();
    await renderCard();
    const card = $("#card");
    card.classList.remove("printing");
    void card.offsetWidth; // restart the animation
    card.classList.add("printing");
    setTimeout(() => card.classList.remove("printing"), 1600);
    setTimeout(() => confetti(), 900);
  }

  function confetti(count = 28) {
    if (reduceMotion) return;
    const box = $("#confetti");
    const bits = ["🥕", "🐴", "✨", "🎀", "🍎", "💖", "⭐"];
    for (let n = 0; n < count; n++) {
      const s = el("span", null, pick(bits));
      s.style.left = `${Math.random() * 100}vw`;
      s.style.fontSize = `${18 + Math.random() * 16}px`;
      s.style.animationDelay = `${Math.random() * 0.5}s`;
      s.style.setProperty("--dx", `${Math.random() * 160 - 80}px`);
      s.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
      s.style.setProperty("--dur", `${1.8 + Math.random() * 1.6}s`);
      s.addEventListener("animationend", () => s.remove());
      box.append(s);
    }
  }

  // ---------- themes ----------
  function initThemes() {
    const box = $("#swatches");
    for (const t of C.themes) {
      const b = el("button", "swatch");
      b.type = "button";
      b.dataset.theme = t.id;
      const dot = el("i");
      dot.style.background = t.swatch;
      b.append(dot, el("span", null, t.name));
      b.addEventListener("click", () => { applyTheme(t.id); buzz(); });
      box.append(b);
    }
    applyTheme(C.themes[0].id);
  }

  function applyTheme(id) {
    const t = C.themes.find((x) => x.id === id) || C.themes[0];
    state.theme = t.id;
    const card = $("#card");
    for (const [k, v] of Object.entries(t.vars)) card.style.setProperty(k, v);
    document.querySelectorAll(".swatch").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.theme === t.id)));
    $("#zig-top").src = zigzag(false);
    $("#zig-bottom").src = zigzag(true);
  }

  // ---------- stickers ----------
  // Positions are in card pixels (360x640) so they export 1:1.
  const stickerData = new WeakMap();
  const gesture = { sticker: null, selected: null, pointers: new Map(), start: null, startPts: null };

  function placeSticker(s) {
    const d = stickerData.get(s);
    s.style.left = `${d.x}px`;
    s.style.top = `${d.y}px`;
    s.style.transform = `translate(-50%, -50%) rotate(${d.rot}deg) scale(${d.scale})`;
  }

  function addSticker(content, kind, color) {
    const s = el("div", `sticker ${kind}`, content);
    if (color) s.style.background = color;
    stickerData.set(s, {
      x: 70 + Math.random() * 220,
      y: 170 + Math.random() * 280,
      rot: Math.round(Math.random() * 30 - 15),
      scale: 1,
    });
    placeSticker(s);
    $("#sticker-layer").append(s);
    selectSticker(s);
    buzz();
    return s;
  }

  function selectSticker(s) {
    gesture.selected = s;
    document.querySelectorAll(".sticker").forEach((x) => x.classList.toggle("selected", x === s));
    $("#card-frame").classList.toggle("editing", !!s);
    const has = !!s;
    document.querySelectorAll("#sticker-tools button").forEach((b) => {
      b.disabled = b.dataset.act === "clear" ? !$("#sticker-layer").children.length : !has;
    });
  }

  function clearStickers() {
    $("#sticker-layer").replaceChildren();
    selectSticker(null);
  }

  function beginGesture(s) {
    gesture.sticker = s;
    gesture.start = { ...stickerData.get(s) };
    gesture.startPts = [...gesture.pointers.values()].map((p) => ({ ...p }));
  }

  function onCardPointerDown(e) {
    const s = e.target.closest(".sticker");
    if (s) {
      e.preventDefault();
      if (gesture.sticker && gesture.sticker !== s) gesture.pointers.clear();
      $("#sticker-layer").append(s); // bring to front
      selectSticker(s);
      s.classList.add("dragging");
    } else if (!gesture.sticker) {
      selectSticker(null);
      return;
    }
    // a second finger anywhere on the card joins the gesture (pinch)
    gesture.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    beginGesture(s || gesture.sticker);
  }

  function onPointerMove(e) {
    if (!gesture.sticker || !gesture.pointers.has(e.pointerId)) return;
    gesture.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const d = stickerData.get(gesture.sticker);
    const k = $("#card").getBoundingClientRect().width / CARD_W;
    const now = [...gesture.pointers.values()], was = gesture.startPts, st = gesture.start;
    const mid = (p) => p.length > 1 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 } : p[0];
    const m0 = mid(was), m1 = mid(now);
    d.x = clamp(st.x + (m1.x - m0.x) / k, 0, CARD_W);
    d.y = clamp(st.y + (m1.y - m0.y) / k, 0, CARD_H);
    if (now.length > 1 && was.length > 1) {
      const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
      const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
      d.scale = clamp(st.scale * dist(now[0], now[1]) / dist(was[0], was[1]), 0.4, 4);
      d.rot = st.rot + (ang(now[0], now[1]) - ang(was[0], was[1])) * 180 / Math.PI;
    }
    placeSticker(gesture.sticker);
  }

  function onPointerUp(e) {
    if (!gesture.pointers.delete(e.pointerId)) return;
    if (gesture.pointers.size) return beginGesture(gesture.sticker);
    if (gesture.sticker) gesture.sticker.classList.remove("dragging");
    gesture.sticker = null;
  }

  function initStickers() {
    const tray = $("#sticker-tray");
    for (const e of C.stickers.emoji) {
      const b = el("button", "tray-emoji", e);
      b.type = "button";
      b.addEventListener("click", () => addSticker(e, "emoji"));
      tray.append(b);
    }
    const labels = el("div", "tray-labels");
    C.stickers.text.forEach((t, n) => {
      const color = C.stickers.textColors[n % C.stickers.textColors.length];
      const b = el("button", "tray-label", t);
      b.type = "button";
      b.style.background = color;
      b.addEventListener("click", () => addSticker(t, "label", color));
      labels.append(b);
    });
    tray.append(labels);

    $("#sticker-tools").addEventListener("click", (e) => {
      const act = e.target.closest("button") && e.target.closest("button").dataset.act;
      const s = gesture.selected;
      if (act === "clear") return clearStickers();
      if (!act || !s) return;
      if (act === "delete") { s.remove(); return selectSticker(null); }
      const d = stickerData.get(s);
      if (act === "bigger") d.scale = Math.min(4, d.scale * 1.2);
      if (act === "smaller") d.scale = Math.max(0.4, d.scale / 1.2);
      if (act === "left") d.rot -= 15;
      if (act === "right") d.rot += 15;
      placeSticker(s);
    });

    $("#card").addEventListener("pointerdown", onCardPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    document.addEventListener("keydown", (e) => {
      if ((e.key === "Delete" || e.key === "Backspace") && gesture.selected && !e.target.closest("input")) {
        gesture.selected.remove();
        selectSticker(null);
      }
    });
    selectSticker(null);
  }

  function fitCard() {
    const s = Math.min(1.1, (window.innerWidth - 32) / CARD_W);
    const frame = $("#card-frame");
    frame.style.width = `${CARD_W * s}px`;
    frame.style.height = `${CARD_H * s}px`;
    $("#card").style.transform = `scale(${s})`;
  }

  // Shrinks font size until the text fits its box on one line.
  function fitText(node, max, min) {
    let size = max;
    node.style.fontSize = `${size}px`;
    while (node.scrollWidth > node.clientWidth && size > min) {
      size -= 1;
      node.style.fontSize = `${size}px`;
    }
  }

  function receiptLine(label, value, node = el("div", "r-line")) {
    node.replaceChildren(el("span", "l", label), el("span", "dots", ".".repeat(60)), el("span", "v", value));
    return node;
  }

  async function renderCard() {
    const p = state.path, a = state.answers;
    const horse = answerForRole("horseName", "Mystery Horse");
    const rider = answerForRole("riderName", "Anonymous");
    const stall = String((hash(horse.toLowerCase()) % 98) + 1).padStart(2, "0");
    const order = String((hash(horse + rider) % 9000) + 1000);
    const date = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });

    await fontsReady();

    $("#plate-stall").textContent = `STALL ${stall}`;
    $("#plate-name").textContent = horse;
    $("#plate-rider").textContent = `${p.plateRiderLabel || "RIDER"} · ${rider}`;
    fitText($("#plate-name"), 30, 13);
    fitText($("#plate-rider"), 10, 7);

    $("#r-title").textContent = `${C.title} ${C.year}`.toUpperCase();
    $("#r-store").textContent = C.storeLine;
    $("#r-meta").textContent = `${date}  ORDER #${order}`;
    $("#r-cashier").textContent = `CASHIER: ${C.cashier}`;
    document.querySelectorAll(".r-rule").forEach((r) => { r.textContent = "-".repeat(60); });

    const lines = $("#r-lines");
    lines.replaceChildren();
    for (const q of p.questions) {
      if (q.receipt && a[q.id]) lines.append(receiptLine(q.receipt, a[q.id].receipt));
    }
    for (const x of p.extraLines || []) lines.append(receiptLine(x.label, x.value));

    const score = totalScore();
    const rank = rankFor(score);
    receiptLine("TOTAL", `${score} PTS`, $("#r-total"));
    $("#r-rank-label").textContent = `★ YOUR ${C.year} TITLE ★`;
    const title = $("#r-rank-title");
    title.textContent = rank.title;
    title.style.color = shade(rank.color, -0.3); // darkened so yellow still reads on paper
    fitText(title, 22, 12);
    drawLadder(rank, score);
    $("#r-footer").textContent = state.footer;
    $("#card-handle").textContent = C.handle;
    drawBarcode(order + horse);

    const ros = $("#rosette");
    ros.src = drawRosette(rank, score);
    ros.alt = `Rosette: ${rank.title}, ${score} points`;
  }

  // Row of pips, one per rank, in rosette colours; yours is ringed.
  function drawLadder(rank, score) {
    const ranks = [...state.path.ranks].sort((x, y) => x.min - y.min);
    const at = ranks.indexOf(rank);
    const box = $("#ladder");
    box.replaceChildren();
    ranks.forEach((r, n) => {
      if (n) {
        const rung = el("i", "rung");
        if (n <= at) rung.style.background = r.color;
        box.append(rung);
      }
      const pip = el("i", n === at ? "pip current" : "pip");
      pip.style.borderColor = n === at ? "" : r.color;
      if (n <= at) pip.style.background = r.color;
      box.append(pip);
    });
    const next = ranks[at + 1];
    const line = $("#ladder-next");
    line.textContent = next
      ? `RANK ${at + 1}/${ranks.length} · ${next.min - score} ${next.min - score === 1 ? "PT" : "PTS"} TO ${next.title.toUpperCase()}`
      : `RANK ${ranks.length}/${ranks.length} · TOP OF THE STABLE 🏆`;
    fitText(line, 9, 7);
  }

  function drawBarcode(seed) {
    const box = $("#barcode");
    box.replaceChildren();
    let h = hash(seed);
    for (let n = 0; n < 44; n++) {
      h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
      const bar = el("i");
      bar.style.width = `${1 + (h % 3)}px`;
      bar.style.marginRight = `${1 + ((h >>> 5) % 3)}px`;
      box.append(bar);
    }
  }

  // Torn edge as an image (html2canvas can't render clip-path).
  function zigzag(down) {
    const S = 3, w = 312, h = 9, tooth = 12;
    const c = document.createElement("canvas");
    c.width = w * S; c.height = h * S;
    const ctx = c.getContext("2d");
    ctx.scale(S, S);
    ctx.fillStyle = cardVar("--paper") || "#fffdf5";
    ctx.beginPath();
    const base = down ? 0 : h, tip = down ? h : 0;
    ctx.moveTo(0, base);
    for (let x = 0; x < w; x += tooth) { ctx.lineTo(x + tooth / 2, tip); ctx.lineTo(x + tooth, base); }
    ctx.closePath();
    ctx.fill();
    return c.toDataURL("image/png");
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    const mix = (v) => Math.round(v + (t - v) * p);
    return `rgb(${mix(n >> 16)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
  }

  function wrapToFit(ctx, text, maxW, maxLines, maxSize, minSize, family) {
    const words = text.split(/\s+/);
    let size = maxSize, lines = [text];
    for (; size >= minSize; size -= 0.5) {
      ctx.font = `900 ${size}px ${family}`;
      lines = [];
      let cur = "";
      for (const w of words) {
        const t = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(t).width <= maxW || !cur) cur = t;
        else { lines.push(cur); cur = w; }
      }
      if (cur) lines.push(cur);
      if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxW)) break;
    }
    return { size: Math.max(size, minSize), lines };
  }

  function drawRosette(rank, score) {
    const W = 120, H = 156, S = 3;
    const c = document.createElement("canvas");
    c.width = W * S; c.height = H * S;
    const ctx = c.getContext("2d");
    ctx.scale(S, S);
    const cx = 60, cy = 60, col = rank.color, dark = shade(col, -0.35), light = shade(col, 0.3);
    const TAU = Math.PI * 2;
    const circle = (r, fill) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); };

    ctx.shadowColor = "rgba(0,0,0,.3)";
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;

    // tails
    for (const ang of [0.27, -0.27]) {
      ctx.save();
      ctx.translate(cx, cy + 8);
      ctx.rotate(ang);
      const tw = 30, tl = 88;
      const g = ctx.createLinearGradient(-tw / 2, 0, tw / 2, 0);
      g.addColorStop(0, dark); g.addColorStop(0.5, light); g.addColorStop(1, dark);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-tw / 2, 0); ctx.lineTo(tw / 2, 0); ctx.lineTo(tw / 2, tl);
      ctx.lineTo(0, tl - 11); ctx.lineTo(-tw / 2, tl);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "rgba(255,255,255,.55)";
      ctx.setLineDash([2, 2]);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-tw / 2 + 3.5, 0); ctx.lineTo(-tw / 2 + 3.5, tl - 3);
      ctx.moveTo(tw / 2 - 3.5, 0); ctx.lineTo(tw / 2 - 3.5, tl - 3);
      ctx.stroke();
      ctx.restore();
    }

    // pleated ring
    ctx.shadowColor = "rgba(0,0,0,.3)";
    const N = 36, R1 = 58, R2 = 51;
    const rg = ctx.createRadialGradient(cx, cy, 30, cx, cy, R1);
    rg.addColorStop(0, dark); rg.addColorStop(0.65, col); rg.addColorStop(1, light);
    ctx.fillStyle = rg;
    ctx.beginPath();
    for (let n = 0; n < N * 2; n++) {
      const r = n % 2 ? R2 : R1, t = (n / (N * 2)) * TAU;
      ctx.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(0,0,0,.18)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let n = 0; n < N; n++) {
      const t = (n / N) * TAU;
      ctx.moveTo(cx + Math.cos(t) * 40, cy + Math.sin(t) * 40);
      ctx.lineTo(cx + Math.cos(t) * R1, cy + Math.sin(t) * R1);
    }
    ctx.stroke();

    // gold ring + button
    const gold = ctx.createLinearGradient(cx - 44, cy - 44, cx + 44, cy + 44);
    gold.addColorStop(0, "#f6e3a1"); gold.addColorStop(0.45, "#b8892c"); gold.addColorStop(0.7, "#f3d98a"); gold.addColorStop(1, "#7a5814");
    circle(44, gold);
    circle(41, dark);
    circle(38, "#fffaf0");
    ctx.strokeStyle = "#c9a24a";
    ctx.lineWidth = 0.8;
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(cx, cy, 35, 0, TAU); ctx.stroke();

    // text
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 6.5px "Courier Prime", monospace';
    ctx.fillText(`★ ${C.year} ★`, cx, cy - 27);
    ctx.fillText(`${score} PTS`, cx, cy + 28);
    const fam = '"Playfair Display", Georgia, serif';
    const { size, lines } = wrapToFit(ctx, rank.title.toUpperCase(), 64, 3, 14, 7, fam);
    ctx.font = `900 ${size}px ${fam}`;
    ctx.fillStyle = dark;
    const lh = size * 1.08;
    lines.forEach((l, n) => ctx.fillText(l, cx, cy + (n - (lines.length - 1) / 2) * lh + 0.5));

    return c.toDataURL("image/png");
  }

  // ---------- photo background ----------
  function loadImage(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });
  }

  function canvasFilterSupported() {
    const ctx = document.createElement("canvas").getContext("2d");
    return typeof ctx.filter === "string";
  }

  // Blur is baked into the pixels because html2canvas ignores CSS filter.
  async function blurredPhoto(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      const W = 540, H = 960;
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const sw = W / s, sh = H / s, sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
      const out = document.createElement("canvas");
      out.width = W; out.height = H;
      const ctx = out.getContext("2d");
      if (canvasFilterSupported()) {
        ctx.filter = "blur(12px)";
        ctx.drawImage(img, sx, sy, sw, sh, -36, -36, W + 72, H + 72); // overdraw hides soft edges
      } else {
        // Safari fallback: shrink then scale back up
        const small = document.createElement("canvas");
        small.width = 27; small.height = 48;
        small.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, 27, 48);
        const mid = document.createElement("canvas");
        mid.width = 108; mid.height = 192;
        const m = mid.getContext("2d");
        m.imageSmoothingQuality = "high";
        m.drawImage(small, 0, 0, 108, 192);
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(mid, 0, 0, W, H);
      }
      return out.toDataURL("image/jpeg", 0.9);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // ---------- export ----------
  async function renderPNG() {
    if (!window.html2canvas) throw new Error("html2canvas failed to load");
    await fontsReady();
    const canvas = await window.html2canvas($("#card"), {
      scale: EXPORT_W / CARD_W,
      width: CARD_W,
      height: CARD_H,
      backgroundColor: null,
      logging: false,
      onclone: (doc) => {
        // render the unscaled 360x640 card regardless of on-screen zoom
        const card = doc.getElementById("card");
        card.style.transform = "none";
        card.classList.remove("printing");
        card.querySelectorAll(".selected, .wiggle").forEach((n) => n.classList.remove("selected", "wiggle"));
        const f = doc.getElementById("card-frame");
        f.style.width = `${CARD_W}px`;
        f.style.height = `${CARD_H}px`;
      },
    });
    return new Promise((res) => canvas.toBlob(res, "image/png"));
  }

  function fileName() {
    const slug = answerForRole("horseName", "horse").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return `horse-girl-receipt-${C.year}-${slug || "horse"}.png`;
  }

  async function withBusy(btn, label, fn) {
    const old = btn.textContent;
    btn.disabled = true;
    btn.textContent = label;
    try { await fn(); }
    catch (err) {
      if (err && err.name === "AbortError") return; // share sheet dismissed
      console.error(err);
      alert("Sorry, couldn't make the image. Check your connection and try again.");
    } finally {
      btn.disabled = false;
      btn.textContent = old;
    }
  }

  function initResult() {
    $("#download").addEventListener("click", (e) => withBusy(e.currentTarget, "Printing…", async () => {
      const blob = await renderPNG();
      const url = URL.createObjectURL(blob);
      const a = el("a");
      a.href = url;
      a.download = fileName();
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }));

    const probe = typeof File === "function" && new File([""], "x.png", { type: "image/png" });
    if (probe && navigator.canShare && navigator.canShare({ files: [probe] })) {
      const share = $("#share");
      share.hidden = false;
      share.addEventListener("click", (e) => withBusy(e.currentTarget, "Printing…", async () => {
        const blob = await renderPNG();
        const file = new File([blob], fileName(), { type: "image/png" });
        await navigator.share({ files: [file], title: `${C.title} ${C.year}` });
      }));
    }

    $("#photo-input").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      try {
        $("#card-bg").src = await blurredPhoto(file);
        $("#card").classList.add("has-photo");
        $("#photo-remove").hidden = false;
      } catch {
        alert("Couldn't read that image. Try a JPG or PNG.");
      }
    });

    $("#photo-remove").addEventListener("click", () => {
      $("#card").classList.remove("has-photo");
      $("#card-bg").removeAttribute("src");
      $("#photo-remove").hidden = true;
    });

    const newFooter = () => {
      const others = C.footers.filter((f) => f !== state.footer);
      state.footer = pick(others.length ? others : C.footers);
      $("#r-footer").textContent = state.footer;
    };
    $("#new-footer").addEventListener("click", newFooter);

    $("#surprise").addEventListener("click", () => {
      const others = C.themes.filter((t) => t.id !== state.theme);
      applyTheme(pick(others.length ? others : C.themes).id);
      newFooter();
      clearStickers();
      addSticker(pick(C.stickers.emoji), "emoji");
      addSticker(pick(C.stickers.emoji), "emoji");
      const n = Math.floor(Math.random() * C.stickers.text.length);
      addSticker(C.stickers.text[n], "label", C.stickers.textColors[n % C.stickers.textColors.length]);
      selectSticker(null);
      confetti(14);
    });

    $("#rosette").addEventListener("click", () => {
      const r = $("#rosette");
      r.classList.remove("wiggle");
      void r.offsetWidth;
      r.classList.add("wiggle");
      buzz();
      confetti(12);
    });
    $("#rosette").addEventListener("animationend", (e) => e.target.classList.remove("wiggle"));

    document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      document.querySelectorAll(".tab-panel").forEach((p) => { p.hidden = p.id !== `tab-${tab.dataset.tab}`; });
    }));

    const restart = () => { state.run++; clearStickers(); show("screen-start"); };
    $("#restart").addEventListener("click", restart);
    $("#chat-back").addEventListener("click", restart);
    window.addEventListener("resize", () => { if ($("#screen-result").classList.contains("active")) fitCard(); });
  }

  // ?demo=rider or ?demo=afar jumps straight to a random result (handy while editing config.js)
  function maybeDemo() {
    const key = new URLSearchParams(location.search).get("demo");
    if (!key || !C.paths[key]) return;
    state.path = C.paths[key];
    state.answers = {};
    for (const q of state.path.questions) {
      if (q.type === "choice") { const o = pick(q.options); record(q, { value: o.label, option: o }); }
      else if (q.type === "number") record(q, { value: Math.floor(Math.random() * 40) });
      else record(q, { value: q.role === "riderName" ? "Alex" : showName() });
    }
    showResult();
  }

  initStart();
  initThemes();
  initStickers();
  initResult();
  maybeDemo();
})();
