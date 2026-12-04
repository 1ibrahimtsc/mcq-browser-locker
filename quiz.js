// ================== কুইজ কনফিগ (এখানেই বদলান) ==================
const QUIZ_SIZE = 30;               // একবারে কয়টি প্রশ্ন
const PASS_PERCENT = 80;            // পাস নম্বর (%)
const MIN_SECONDS_PER_Q = 3;        // প্রতি প্রশ্নে কমপক্ষে এত সেকেন্ড পড়তে হবে
const FAILS_BEFORE_COOLDOWN = 3;    // পরপর এতবার ফেল করলে বিরতি
const COOLDOWN_MS = 3 * 60 * 1000;  // বিরতির সময়
const PERFECT_BONUS = 1.5;          // ১০০% পেলে ব্রাউজিং সময়ের গুণক
const RETRY_FORCE_COUNT = 5;        // আগের ভুল প্রশ্ন থেকে সর্বোচ্চ কয়টি আবার আসবে
const SKIP_VOCAB_CATEGORIES = ["word"]; // এই ক্যাটাগরি থেকে স্বয়ংক্রিয় প্রশ্ন হবে না
// ================================================================

const SUBJECT_KEYS = ["bn", "en", "math", "sci"];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// দুর্বল প্রশ্নের ওজন বেশি: নতুন প্রশ্ন, বেশি ভুল, শেষবার ভুল
function weightOf(st) {
  if (!st || !st.seen) return 3;
  let w = 1 + 4 * (st.wrong / st.seen);
  if (st.lastWrong) w += 3;
  w /= 1 + (st.streak || 0); // পরপর ঠিক হলে ওজন কমে
  return Math.max(w, 0.2);
}

function weightedPick(list, stats) {
  const weights = list.map((e) => weightOf(stats[e.id]));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < list.length; i++) {
    r -= weights[i];
    if (r <= 0) return list[i];
  }
  return list[list.length - 1];
}

// ---------- শব্দভান্ডার থেকে স্বয়ংক্রিয় প্রশ্ন ----------

let _vocab = null;
function getVocab() {
  if (_vocab) return _vocab;
  const byCat = {};
  const all = [];
  for (const [cat, list] of Object.entries(masterWordList)) {
    if (SKIP_VOCAB_CATEGORIES.includes(cat)) continue;
    byCat[cat] = [];
    for (const w of list) {
      const key = w.toLowerCase();
      if (!wordMeanings[key]) continue;
      byCat[cat].push(key);
      all.push({ key, cat });
    }
  }
  _vocab = { byCat, all };
  return _vocab;
}

function pickDistractors(e, textOf, n) {
  const { byCat, all } = getVocab();
  const correct = textOf(e.key);
  const same = shuffle(byCat[e.cat].filter((k) => k !== e.key));
  const others = shuffle(
    all.map((x) => x.key).filter((k) => k !== e.key && !byCat[e.cat].includes(k))
  );
  const out = [];
  for (const k of same.concat(others)) {
    const t = textOf(k);
    if (t !== correct && !out.includes(t)) out.push(t);
    if (out.length === n) break;
  }
  return out;
}

// সব প্রশ্নের তালিকা (হাতে লেখা + কাস্টম + স্বয়ংক্রিয় শব্দভান্ডার)
function getPool(customQuestions) {
  const pool = [];
  for (const q of questionBank) pool.push(q);
  for (const q of customQuestions) pool.push(q);
  for (const { key, cat } of getVocab().all) {
    pool.push({ id: `v:en2bn:${key}`, subject: "en", auto: "en2bn", key, cat });
    pool.push({ id: `v:bn2en:${key}`, subject: "en", auto: "bn2en", key, cat });
  }
  return pool;
}

// একটি প্রশ্নকে চূড়ান্ত রূপ দেয়: অপশন শাফল, সঠিক অপশনের নতুন ক্রম
function materialize(e) {
  let q, correctText, wrongTexts, explanation, typeWord, speakOptions, tts;

  if (e.auto === "en2bn") {
    const meaning = wordMeanings[e.key];
    q = `“${e.key}” শব্দের বাংলা অর্থ কী?`;
    correctText = meaning;
    wrongTexts = pickDistractors(e, (k) => wordMeanings[k], 3);
    explanation = `${e.key} = ${meaning}`;
    typeWord = e.key;
    speakOptions = false;
    tts = e.key;
  } else if (e.auto === "bn2en") {
    const meaning = wordMeanings[e.key];
    q = `“${meaning}” — এর ইংরেজি শব্দ কোনটি?`;
    correctText = e.key;
    wrongTexts = pickDistractors(e, (k) => k, 3);
    explanation = `${meaning} = ${e.key}`;
    typeWord = e.key;
    speakOptions = true;
    tts = "";
  } else {
    q = e.q;
    correctText = e.options[e.answer];
    wrongTexts = e.options.filter((_, i) => i !== e.answer);
    explanation = e.explanation || "";
    typeWord = e.typeWord || "";
    speakOptions = !!e.speakOptions;
    tts = e.tts;
    if (typeof tts !== "string") {
      // বাংলা অক্ষর না থাকলে English প্রশ্ন নিজেই পড়ে শোনানো হবে
      const isEnglish = e.subject === "en" && !/[\u0980-\u09FF]/.test(q);
      tts = isEnglish ? q.replace(/_{2,}/g, " blank ") : "";
    }
  }

  const options = shuffle([correctText, ...wrongTexts]);
  return {
    id: e.id,
    subject: e.subject,
    q,
    options,
    correct: options.indexOf(correctText),
    explanation,
    typeWord,
    speakOptions,
    tts,
  };
}