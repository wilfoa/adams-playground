// ---------- Settings ----------
const ROUNDS = 10;          // words per game (missed words come back once more, on top of this)
const MAX_EXTRA = 4;        // max "try again" rounds per game
const MAX_TIME = 8000;      // ms: answering faster than this earns speed points
const MAX_POINTS = 100, MIN_POINTS = 10, STREAK_BONUS = 20;
const MASTER = 3;           // first-try correct answers needed to earn a sticker

const PRAISE = ["כל הכבוד!", "מעולה!", "יופי!", "נהדר!", "אלופים!", "מצוין!", "בדיוק!"];
const FAST_PRAISE = ["⚡ ממש מהר!", "⚡ טיל!", "⚡ איזה מהירות!"];
const TRY_AGAIN = ["כמעט! נסו שוב 💪", "לא נורא, עוד ניסיון!", "אופס! נסו תמונה אחרת"];

// ---------- Data ----------
const ALL = [];
TOPICS.forEach(t => t.words.forEach(([en, emoji, he]) => ALL.push({ en, emoji, he, topic: t.id })));
const BY_EN = Object.fromEntries(ALL.map(w => [w.en, w]));

const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem("wm_" + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("wm_" + k, JSON.stringify(v)); } catch {} },
};
let progress = store.get("progress", {});               // english word -> level 0..MASTER
let selected = new Set(store.get("topics", TOPICS.map(t => t.id)).filter(id => TOPICS.some(t => t.id === id)));
if (!selected.size) selected = new Set(TOPICS.map(t => t.id));
let soundOn = store.get("sound", true);

const $ = id => document.getElementById(id);
const rand = a => a[Math.random() * a.length | 0];
const isMastered = w => (progress[w.en] || 0) >= MASTER;
const isSeen = w => w.en in progress;
const masteredCount = () => ALL.filter(isMastered).length;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
function show(id) { document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id)); window.scrollTo(0, 0); }

// ---------- Sound & speech ----------
let audioCtx;
function beep(freqs, dur = 0.12) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "triangle"; o.frequency.value = f;
      const t = audioCtx.currentTime + i * dur;
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(audioCtx.destination);
      o.start(t); o.stop(t + dur);
    });
  } catch {}
}

let enVoice = null;
function loadVoices() {
  // Browsers don't report a voice's gender, so match known US female voice names
  // (Chrome, Windows/Edge, Mac/iOS, Android), best first.
  const en = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang));
  const us = en.filter(x => /^en[-_]US/i.test(x.lang));
  fillVoiceSelect(en);
  const chosen = en.find(x => x.name === store.get("voice", ""));
  if (chosen) { enVoice = chosen; return; }
  const FEMALE = ["Google US English", "Jenny", "Aria", "Ava", "Samantha", "Allison", "Susan", "Zira", "Joanna", "Salli",
    "+Annie", "+female2", "+Linda", "+Belinda", "+Alicia", "+Andrea", "+female1", "Female"];  // "+X" = Linux eSpeak female variants
  const MALE = /David|Mark|Guy|Alex|Fred|Tom|Aaron|Daniel|Male/i;
  enVoice = FEMALE.map(n => us.find(x => x.name.includes(n))).find(Boolean)
         || us.find(x => !MALE.test(x.name)) || us[0] || null;
}
// Voice chooser on the start screen (the parent picks once; saved in the browser).
function fillVoiceSelect(en) {
  const sel = $("voiceSel");
  const saved = store.get("voice", "");
  sel.innerHTML = `<option value="">אוטומטי</option>` +
    en.map(x => `<option value="${x.name.replace(/"/g, "&quot;")}">${x.name} (${x.lang})</option>`).join("");
  sel.value = en.some(x => x.name === saved) ? saved : "";
}
$("voiceSel").onchange = e => { store.set("voice", e.target.value); loadVoices(); say("Hello! cat, dog, apple"); };
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function say(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = 0.8;
  if (enVoice) u.voice = enVoice;
  speechSynthesis.speak(u);
}

let toastTimer;
function toast(html) {
  const t = $("toast");
  t.innerHTML = html; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}
const wordHtml = w => `${w.emoji} <span class="en" lang="en">${w.en}</span> = ${w.he}`;

// ---------- Start screen ----------
function renderStart() {
  $("topics").innerHTML = "";
  for (const t of TOPICS) {
    const words = ALL.filter(w => w.topic === t.id);
    const done = words.filter(isMastered).length;
    const b = document.createElement("button");
    b.className = "topic" + (selected.has(t.id) ? " on" : "");
    b.innerHTML = `${t.icon} ${t.name}<small>${done} / ${words.length} ⭐</small>`;
    b.onclick = () => {
      if (selected.has(t.id)) { if (selected.size > 1) selected.delete(t.id); }
      else selected.add(t.id);
      store.set("topics", [...selected]);
      renderStart();
    };
    $("topics").appendChild(b);
  }
  const best = store.get("best", 0);
  $("stats").innerHTML =
    `📒 מדבקות באוסף: <b>${masteredCount()}</b> מתוך ${ALL.length}` +
    (best ? `<br>🏅 השיא שלך: <b>${best}</b>` : "");
  $("soundBtn").textContent = soundOn ? "🔔" : "🔕";
}

// ---------- Choosing words (spaced practice) ----------
// Words still being learned come first, then a few new words (easiest first),
// plus a couple of stickers to review so they are not forgotten.
function pickWords() {
  const words = ALL.filter(w => selected.has(w.topic));
  const learning = shuffle(words.filter(w => isSeen(w) && !isMastered(w)))
    .sort((a, b) => progress[a.en] - progress[b.en]);
  const mastered = shuffle(words.filter(isMastered));
  const lists = shuffle(TOPICS.filter(t => selected.has(t.id)).map(t => words.filter(w => w.topic === t.id && !isSeen(w))));
  const fresh = [];
  for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => l[i] && fresh.push(l[i]));

  const review = mastered.slice(0, 2);
  const pick = learning.slice(0, 6);
  for (const w of fresh) { if (pick.length >= ROUNDS - review.length) break; pick.push(w); }
  pick.push(...review);
  for (const w of [...learning.slice(6), ...mastered.slice(2)]) { if (pick.length >= ROUNDS) break; pick.push(w); }
  return shuffle(pick.slice(0, ROUNDS));
}

// ---------- Game ----------
let queue, idx, score, streak, mistakes, results, retried, newStickers, cur, startTime, timerRaf, locked, nudged, roundTimer;

function startGame() {
  queue = pickWords();
  idx = 0; score = 0; streak = 0;
  results = {}; retried = new Set(); newStickers = [];
  $("score").textContent = "⭐ 0";
  $("streak").textContent = "";
  show("game");
  nextRound();
}

function nextRound() {
  if (idx >= queue.length) return endGame();
  cur = queue[idx];
  mistakes = 0; locked = false; nudged = false;
  $("round").textContent = `${idx + 1} / ${queue.length}`;
  $("word").textContent = cur.en;
  $("meaning").textContent = "";
  setFeedback("", "");
  $("badge").textContent = retried.has(cur.en) && cur.en in results ? "🔁 בואו ננסה שוב את המילה הזאת"
                         : !isSeen(cur) ? "✨ מילה חדשה!"
                         : isMastered(cur) ? "⭐ חזרה על מדבקה" : "";

  // Wrong answers come from the same topic, so the child compares similar things.
  const others = shuffle(ALL.filter(w => w.topic === cur.topic && w.en !== cur.en)).slice(0, 3);
  $("cards").innerHTML = "";
  for (const w of shuffle([cur, ...others])) {
    const c = document.createElement("div");
    c.className = "card";
    c.innerHTML = `<span class="pic">${w.emoji}</span><span class="cap"></span>`;
    c.dataset.en = w.en;
    c.onclick = e => pick(c, w, e);
    $("cards").appendChild(c);
  }
  say(cur.en);
  startTime = performance.now();
  cancelAnimationFrame(timerRaf);
  tickTimer();
}

function tickTimer() {
  const frac = Math.max(0, 1 - (performance.now() - startTime) / MAX_TIME);
  const fill = $("timerFill");
  fill.style.width = frac * 100 + "%";
  fill.style.background = frac > 0.5 ? "#4cd964" : frac > 0.2 ? "#ffcc00" : "#ff8787";
  if (frac > 0) timerRaf = requestAnimationFrame(tickTimer);
  else if (!nudged && !locked) {          // time is up: no penalty, just a gentle reminder
    nudged = true;
    setFeedback("קחו את הזמן 🙂 שמעו שוב:", "try");
    say(cur.en);
  }
}

function setFeedback(text, cls) { const f = $("feedback"); f.textContent = text; f.className = "feedback " + cls; }

function pick(card, w, e) {
  if (locked) return;
  if (w === cur) return correct(card, e);

  // Wrong: show (in Hebrew) what that picture actually is, and say the target word again.
  mistakes++; streak = 0;
  $("streak").textContent = "";
  card.classList.add("wrong");
  card.querySelector(".cap").textContent = w.he;
  setFeedback(rand(TRY_AGAIN), "try");
  beep([330, 262], 0.13);
  setTimeout(() => !locked && say(cur.en), 350);
  if (mistakes >= 2) {
    document.querySelector(`.card[data-en="${CSS.escape(cur.en)}"]`).classList.add("hint");
    setFeedback("רמז: התמונה הזוהרת 😉", "try");
  }
}

function correct(card, e) {
  locked = true;
  cancelAnimationFrame(timerRaf);
  const firstTry = mistakes === 0;
  const elapsed = performance.now() - startTime;
  const speed = Math.max(0, 1 - elapsed / MAX_TIME);
  let pts = Math.max(MIN_POINTS, Math.round((MIN_POINTS + (MAX_POINTS - MIN_POINTS) * speed) / (mistakes + 1)));
  if (firstTry) streak++;
  const bonus = firstTry && streak >= 3 ? STREAK_BONUS : 0;
  score += pts + bonus;

  // Learning progress counts only the first time a word appears in a game.
  if (!(cur.en in results)) {
    results[cur.en] = firstTry;
    const before = progress[cur.en] || 0;
    const after = firstTry ? Math.min(MASTER, before + 1) : Math.max(0, before - 1);
    progress[cur.en] = after;
    store.set("progress", progress);
    if (after >= MASTER && before < MASTER) newStickers.push(cur);
    // Missed it? It comes back a few rounds later for another go.
    if (!firstTry && !retried.has(cur.en) && retried.size < MAX_EXTRA) {
      retried.add(cur.en);
      queue.splice(Math.min(idx + 3, queue.length), 0, cur);
    }
  }

  $("score").textContent = "⭐ " + score;
  $("streak").textContent = streak >= 2 ? `🔥 ${streak}` : "";
  card.classList.remove("hint");
  card.classList.add("right");
  document.querySelectorAll(".card").forEach(c => { c.classList.add("disabled"); if (c !== card) c.classList.add("fade"); });
  $("meaning").textContent = cur.he;    // reveal the Hebrew meaning after answering
  setFeedback(
    bonus ? `🔥 ${streak} ברצף! +${STREAK_BONUS} בונוס` :
    !firstTry ? "יופי! מצאתם 👍" :
    speed > 0.7 ? rand(FAST_PRAISE) : rand(PRAISE),
    "good");
  floatText(`+${pts + bonus}`, e.clientX, e.clientY);
  beep([523, 659, 784]);
  setTimeout(() => say(cur.en), 250);
  idx++;
  clearTimeout(roundTimer);
  roundTimer = setTimeout(nextRound, 1800);
}

function floatText(text, x, y) {
  const f = document.createElement("div");
  f.className = "float"; f.textContent = text; f.dir = "ltr";
  f.style.left = (x - 40) + "px"; f.style.top = (y - 40) + "px";
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 1000);
}

function confetti() {
  const bits = ["🎉", "⭐", "🎈", "✨", "🌟", "🎊"];
  for (let i = 0; i < 30; i++) {
    const c = document.createElement("div");
    c.className = "confetti"; c.textContent = rand(bits);
    c.style.left = Math.random() * 100 + "vw";
    c.style.animationDuration = 2 + Math.random() * 2 + "s";
    c.style.animationDelay = Math.random() * 0.8 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5000);
  }
}

function chipList(words, cls = "") {
  return `<div class="chips">${words.map(w =>
    `<button class="chip ${cls}" data-en="${w.en}">${wordHtml(w)}</button>`).join("")}</div>`;
}

function endGame() {
  show("end");
  const answered = Object.keys(results);
  const right = answered.filter(k => results[k]).length;
  const ratio = answered.length ? right / answered.length : 0;
  const n = ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1;
  $("endTitle").textContent = n === 3 ? "מדהים! 🏆" : n === 2 ? "כל הכבוד! 🎉" : "יפה מאוד! 💪";
  $("stars").textContent = "⭐".repeat(n) + "☆".repeat(3 - n);
  $("finalScore").innerHTML = `ניקוד: <span dir="ltr">${score}</span> · ${right} / ${answered.length} בניסיון הראשון`;

  const best = store.get("best", 0);
  if (score > best) { store.set("best", score); $("newBest").textContent = best ? "🎊 שיא חדש! 🎊" : ""; }
  else $("newBest").textContent = `🏅 השיא שלך: ${best}`;

  $("newStickers").innerHTML = newStickers.length
    ? `🌟 מדבקות חדשות לאוסף! (${masteredCount()} / ${ALL.length})` + chipList(newStickers, "gold") : "";

  const missed = answered.filter(k => !results[k]).map(k => BY_EN[k]);
  $("review").innerHTML = missed.length
    ? "בואו נתרגל את המילים האלה – לחצו כדי לשמוע:" + chipList(missed)
    : "בלי אף טעות! אתם אלופים! 🌟";

  beep([523, 659, 784, 1046], 0.15);
  if (n === 3 || newStickers.length) confetti();
}

// ---------- Album ----------
function renderAlbum() {
  const list = $("albumList");
  list.innerHTML = "";
  for (const t of TOPICS) {
    const words = ALL.filter(w => w.topic === t.id);
    const done = words.filter(isMastered).length;
    const sec = document.createElement("div");
    sec.className = "album-topic";
    sec.innerHTML = `<h2>${t.icon} ${t.name} <span>${done} / ${words.length}</span></h2><div class="tiles"></div>`;
    const tiles = sec.querySelector(".tiles");
    for (const w of words) {
      const lvl = progress[w.en] || 0;
      const state = isMastered(w) ? "mastered" : isSeen(w) ? "learning" : "unseen";
      const b = document.createElement("button");
      b.className = "tile " + state;
      b.innerHTML = state === "unseen"
        ? `<span class="pic">❓</span><span class="en">&nbsp;</span>`
        : `<span class="pic">${w.emoji}</span><span class="en" lang="en">${w.en}</span>` +
          `<span class="lvl">${"★".repeat(lvl)}${"☆".repeat(MASTER - lvl)}</span>`;
      if (state !== "unseen") b.onclick = () => { say(w.en); toast(wordHtml(w)); };
      tiles.appendChild(b);
    }
    list.appendChild(sec);
  }
}

// ---------- Wiring ----------
document.addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (chip) { const w = BY_EN[chip.dataset.en]; say(w.en); toast(wordHtml(w)); }
});
$("playBtn").onclick = startGame;
$("againBtn").onclick = startGame;
$("menuBtn").onclick = () => { renderStart(); show("start"); };
$("homeBtn").onclick = () => { cancelAnimationFrame(timerRaf); clearTimeout(roundTimer); renderStart(); show("start"); };
$("speakBtn").onclick = $("word").onclick = () => say(cur.en);
$("albumBtn").onclick = () => { renderAlbum(); show("album"); };
$("albumBack").onclick = () => { renderStart(); show("start"); };
$("soundBtn").onclick = () => { soundOn = !soundOn; store.set("sound", soundOn); renderStart(); };
$("resetBtn").onclick = () => {
  if (confirm("למחוק את כל ההתקדמות והמדבקות?")) {
    progress = {}; store.set("progress", progress); store.set("best", 0); renderAlbum();
  }
};
renderStart();
