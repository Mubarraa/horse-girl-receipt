/* Horse Girl Receipt 2026: app logic. Content lives in config.js. */
(() => {
  "use strict";

  const C = window.RECEIPT_CONFIG;
  const $ = (sel) => document.querySelector(sel);
  const CARD_W = 360, CARD_H = 640, EXPORT_W = 1080; // 3x → 1080x1920
  const PAPER = "#fffdf5", INK = "#2b1d0e";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const state = { path: null, i: 0, answers: {}, run: 0, footer: "" };

  // ---------- helpers ----------
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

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
    show("screen-chat");
    for (const line of state.path.intro || []) {
      if (!(await horseSays(fill(line), run))) return;
    }
    askNext(run);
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
    $("#reply").replaceChildren();
    userSays(display);
    record(q, ans);
    const reply = (ans.option && ans.option.reply) || (typeof q.reply === "function" ? q.reply(ans.value) : q.reply);
    if (reply && !(await horseSays(fill(reply), run))) return;
    state.i++;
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
    $("#r-footer").textContent = state.footer;
    $("#card-handle").textContent = C.handle;
    drawBarcode(order + horse);

    $("#zig-top").src = zigzag(false);
    $("#zig-bottom").src = zigzag(true);
    const ros = $("#rosette");
    ros.src = drawRosette(rank, score);
    ros.alt = `Rosette: ${rank.title}, ${score} points`;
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
    ctx.fillStyle = PAPER;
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
    ctx.fillText(`★ ${C.year} ★`, cx, cy - 24);
    ctx.fillText(`${score} PTS`, cx, cy + 25);
    const fam = '"Playfair Display", Georgia, serif';
    const { size, lines } = wrapToFit(ctx, rank.title.toUpperCase(), 56, 3, 11, 6, fam);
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
        doc.getElementById("card").style.transform = "none";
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

    $("#new-footer").addEventListener("click", () => {
      const others = C.footers.filter((f) => f !== state.footer);
      state.footer = pick(others.length ? others : C.footers);
      $("#r-footer").textContent = state.footer;
    });

    const restart = () => { state.run++; show("screen-start"); };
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
  initResult();
  maybeDemo();
})();
