const $ = (sel) => document.querySelector(sel);

const budgetDiv = $("#budget");
const hintDiv = $("#hint");
const quizView = $("#quizView");
const resultView = $("#resultView");
const noticeView = $("#noticeView");
const progressFill = $("#progressFill");
const qMeta = $("#qMeta");
const qText = $("#qText");
const speakQBtn = $("#speakQ");
const optionsDiv = $("#options");
const nextBtn = $("#nextBtn");
const waitNote = $("#waitNote");
const resultTitle = $("#resultTitle");
const scoreLine = $("#scoreLine");
const subjectLine = $("#subjectLine");
const reviewList = $("#reviewList");
const actionBtn = $("#actionBtn");
const actionNote = $("#actionNote");
const noticeText = $("#noticeText");
const noticeTimer = $("#noticeTimer");

const REVIEW_MIN_SECONDS = 8; // ভুল থাকলে সংশোধন পড়ার ন্যূনতম সময়
const SUBJECT_NAMES = { bn: "বাংলা", en: "English", math: "গণিত", sci: "বিজ্ঞান" };

let status = null;
let quiz = null;
let current = 0;
let answers = [];
let chosen = -1;
let shownAt = 0;
let submitting = false;
let waitTimer = null;

let result = null;
let typingNeeded = 0;
let typedDone = 0;
let reviewStart = 0;
let actionTimer = null;
let noticeInterval = null;

// ---------- সাধারণ সহায়ক ----------

async function send(msg) {
  try {
    return await chrome.runtime.sendMessage(msg);
  } catch (err) {
    return { error: String((err && err.message) || err) };
  }
}

function show(view) {
  for (const v of [quizView, resultView, noticeView]) v.hidden = v !== view;
}

function stopTimers() {
  clearInterval(waitTimer);
  clearInterval(actionTimer);
  clearInterval(noticeInterval);
}

function speakText(text) {
  if (!text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = 0.85;
  speechSynthesis.speak(u);
}

function showNotice(text) {
  stopTimers();
  show(noticeView);
  noticeText.textContent = text;
  noticeTimer.textContent = "";
}

function showLimit() {
  showNotice("⛔ আজকের ব্রাউজিং সীমা শেষ। আগামীকাল আবার ব্যবহার করতে পারবেন।");
  budgetDiv.textContent = "";
  hintDiv.textContent = "";
}

function showProblem(res) {
  const why = res && res.error ? res.error : "background উত্তর দেয়নি";
  showNotice(
    `⚠️ সমস্যা: ${why}। এই পেজে F12 চেপে Console-এ chrome.runtime.reload() চালান, তারপর F5 দিন।`
  );
}

function showCooldown(until) {
  stopTimers();
  show(noticeView);
  noticeText.textContent =
    "⏳ পরপর কয়েকবার পাস নম্বরের নিচে হয়েছে, একটু বিরতি নিন।";
  const tick = () => {
    const left = Math.ceil((until - Date.now()) / 1000);
    if (left <= 0) {
      clearInterval(noticeInterval);
      loadQuiz(true);
      return;
    }
    noticeTimer.textContent = `আবার চেষ্টা করা যাবে ${left} সেকেন্ড পরে`;
  };
  tick();
  noticeInterval = setInterval(tick, 500);
}

// ---------- শুরু ----------

async function init() {
  status = await send({ type: "GET_STATUS" });
  if (!status || status.error) {
    showProblem(status);
    return;
  }

  const leftMin = Math.max(0, Math.ceil((status.limitMs - status.usedMs) / 60000));
  budgetDiv.textContent = `📊 আজ আর ${leftMin} মিনিট ব্রাউজ করা যাবে`;
  hintDiv.textContent =
    `${status.passPercent}% বা তার বেশি পেলে ${status.intervalMin} মিনিট ব্রাউজ করা যাবে · ` +
    `১০০% পেলে ${status.perfectBonus} গুণ সময় বোনাস`;

  if (status.limitReached) {
    showLimit();
    return;
  }
  await loadQuiz(false);
}

async function loadQuiz(fresh) {
  const res = await send({ type: "START_QUIZ", fresh });
  if (!res || res.error) {
    showProblem(res);
    return;
  }
  switch (res.state) {
    case "limit":
      showLimit();
      break;
    case "cooldown":
      showCooldown(res.cooldownUntil);
      break;
    case "result":
      showResult(res.result);
      break;
    default:
      startQuiz(res);
  }
}

// ---------- প্রশ্ন দেখানো ----------

function startQuiz(data) {
  stopTimers();
  quiz = data;
  current = 0;
  answers = [];
  submitting = false;
  show(quizView);
  renderQuestion();
}

function renderQuestion() {
  const q = quiz.questions[current];
  chosen = -1;

  qMeta.textContent = `${SUBJECT_NAMES[q.subject] || q.subject} · প্রশ্ন ${current + 1}/${quiz.total}`;
  progressFill.style.width = `${(current / quiz.total) * 100}%`;
  qText.textContent = q.q;

  speakQBtn.hidden = !q.tts;
  speakQBtn.onclick = () => speakText(q.tts);

  optionsDiv.textContent = "";
  q.options.forEach((text, i) => {
    const row = document.createElement("div");
    row.className = "opt-row";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "opt";
    btn.textContent = `${i + 1}. ${text}`;
    btn.addEventListener("click", () => selectOption(i));
    row.append(btn);

    if (q.speakOptions) {
      const sp = document.createElement("button");
      sp.type = "button";
      sp.className = "speak";
      sp.textContent = "🔊";
      sp.addEventListener("click", () => speakText(text));
      row.append(sp);
    }
    optionsDiv.append(row);
  });

  nextBtn.textContent = current === quiz.total - 1 ? "✅ জমা দিন" : "পরবর্তী ➡️";
  shownAt = Date.now();
  updateNextBtn();
  clearInterval(waitTimer);
  waitTimer = setInterval(updateNextBtn, 250);
}

function selectOption(i) {
  chosen = i;
  optionsDiv.querySelectorAll(".opt").forEach((b, idx) => {
    b.classList.toggle("selected", idx === i);
  });
  updateNextBtn();
}

function updateNextBtn() {
  const waitLeft = Math.max(
    0,
    Math.ceil(quiz.minSeconds - (Date.now() - shownAt) / 1000)
  );
  nextBtn.disabled = !(chosen >= 0 && waitLeft === 0 && !submitting);

  if (waitLeft > 0) {
    waitNote.textContent = `⏱️ প্রশ্নটি মন দিয়ে পড়ুন (${waitLeft})`;
  } else if (chosen < 0) {
    waitNote.textContent = "একটি উত্তর বেছে নিন (কিবোর্ডে ১-৪ চাপলেও হবে)";
  } else if (!submitting) {
    waitNote.textContent = "";
  }
}

nextBtn.addEventListener("click", async () => {
  answers[current] = chosen;
  if (current < quiz.total - 1) {
    current++;
    renderQuestion();
  } else {
    await submitAll();
  }
});

document.addEventListener("keydown", (e) => {
  if (quizView.hidden) return;
  if (/^[1-9]$/.test(e.key)) {
    const i = Number(e.key) - 1;
    if (i < quiz.questions[current].options.length) selectOption(i);
  } else if (e.key === "Enter" && !nextBtn.disabled) {
    nextBtn.click();
  }
});

async function submitAll() {
  submitting = true;
  nextBtn.disabled = true;
  clearInterval(waitTimer);
  waitNote.textContent = "⏳ উত্তর যাচাই হচ্ছে...";

  const res = await send({
    type: "SUBMIT_QUIZ",
    sessionId: quiz.sessionId,
    answers,
  });

  if (res && res.ok) {
    submitting = false;
    showResult(res.result);
    return;
  }

  submitting = false;
  if (res && res.reason === "no_session") {
    await loadQuiz(false);
    return;
  }
  waitNote.textContent =
    res && res.reason === "too_fast"
      ? "⚠️ খুব দ্রুত জমা দিয়েছেন, প্রশ্নগুলো মন দিয়ে পড়ে আবার জমা দিন।"
      : "⚠️ জমা দেওয়া যায়নি, আবার চেষ্টা করুন।";
  waitTimer = setInterval(updateNextBtn, 250);
  updateNextBtn();
}

// ---------- ফলাফল ও সংশোধন ----------

function makeCard(w, index) {
  const card = document.createElement("div");
  card.className = "card";

  const h = document.createElement("h4");
  h.textContent = `${index + 1}. [${SUBJECT_NAMES[w.subject] || w.subject}] ${w.q}`;
  card.append(h);

  w.options.forEach((text, i) => {
    const line = document.createElement("div");
    line.className = "review-opt";
    if (i === w.correct) {
      line.classList.add("right");
      line.textContent = `✅ সঠিক উত্তর: ${text}`;
    } else if (i === w.chosen) {
      line.classList.add("wrong-choice");
      line.textContent = `❌ আপনার উত্তর: ${text}`;
    } else {
      line.textContent = text;
    }
    card.append(line);
  });

  if (w.chosen < 0) {
    const none = document.createElement("div");
    none.className = "explain";
    none.textContent = "আপনি এই প্রশ্নের উত্তর দেননি।";
    card.append(none);
  }

  if (w.explanation) {
    const ex = document.createElement("div");
    ex.className = "explain";
    ex.textContent = `💡 ${w.explanation}`;
    card.append(ex);
  }

  if (w.typeWord) {
    const row = document.createElement("div");
    row.className = "type-row";
    row.append("✍️ সঠিক শব্দটি টাইপ করুন:");

    const input = document.createElement("input");
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("autocapitalize", "off");

    const mark = document.createElement("span");
    mark.style.marginLeft = "8px";

    input.addEventListener("input", () => {
      if (input.value.trim().toLowerCase() === w.typeWord.toLowerCase()) {
        input.disabled = true;
        input.classList.add("ok");
        mark.textContent = "✔";
        speakText(w.typeWord);
        typedDone++;
        updateAction();
      }
    });
    // কপি-পেস্ট বন্ধ: নিজে টাইপ করতে হবে
    ["paste", "drop"].forEach((evt) =>
      input.addEventListener(evt, (e) => e.preventDefault())
    );

    row.append(input, mark);
    card.append(row);
  }
  return card;
}

function showResult(r) {
  stopTimers();
  result = r;
  show(resultView);

  resultTitle.textContent = r.passed
    ? "🎉 অভিনন্দন! আপনি পাস করেছেন"
    : "❌ এবার পাস করা হয়নি";
  resultTitle.className = r.passed ? "pass" : "fail";

  scoreLine.textContent = `স্কোর: ${r.score}/${r.total} (${r.percent}%) · পাস করতে ${r.passPercent}% লাগবে`;
  subjectLine.textContent = Object.entries(r.bySubject)
    .map(([k, v]) => `${SUBJECT_NAMES[k] || k} ${v.c}/${v.t}`)
    .join("  ·  ");

  reviewList.textContent = "";
  if (r.wrong.length === 0) {
    const ok = document.createElement("div");
    ok.className = "explain";
    ok.textContent = r.perfect
      ? "🏆 সবগুলো উত্তর ঠিক! বোনাস সময় পাবেন।"
      : "সবগুলো উত্তর ঠিক!";
    reviewList.append(ok);
  } else {
    const head = document.createElement("h3");
    head.textContent = `📖 ভুল উত্তরের সংশোধন (${r.wrong.length}টি)`;
    reviewList.append(head);
  }

  typingNeeded = r.wrong.filter((w) => w.typeWord).length;
  typedDone = 0;
  r.wrong.forEach((w, i) => reviewList.append(makeCard(w, i)));

  actionBtn.textContent = r.passed ? "🌐 ব্রাউজ শুরু করুন" : "🔁 আবার চেষ্টা করুন";
  actionNote.textContent = "";
  reviewStart = Date.now();
  updateAction();
  clearInterval(actionTimer);
  actionTimer = setInterval(updateAction, 250);
  window.scrollTo(0, 0);
}

function updateAction() {
  if (!result) return;
  const readUntil = result.wrong.length
    ? reviewStart + REVIEW_MIN_SECONDS * 1000
    : 0;
  const coolUntil = result.cooldownUntil || 0;
  const waitUntil = Math.max(readUntil, coolUntil);
  const left = Math.ceil((waitUntil - Date.now()) / 1000);
  const typingLeft = typingNeeded - typedDone;

  actionBtn.disabled = !(typingLeft <= 0 && left <= 0);

  if (typingLeft > 0) {
    actionNote.textContent = `✍️ আরও ${typingLeft}টি শব্দ টাইপ করা বাকি`;
  } else if (left > 0) {
    actionNote.textContent =
      coolUntil > Date.now()
        ? `⏳ পরপর ব্যর্থ হওয়ায় বিরতি: ${left} সেকেন্ড। সংশোধনগুলো আবার পড়ুন।`
        : `📖 সংশোধনগুলো পড়ুন (${left})`;
  } else if (!actionBtn.dataset.busy) {
    actionNote.textContent = "";
  }
}

actionBtn.addEventListener("click", async () => {
  if (!result) return;
  actionBtn.disabled = true;
  actionBtn.dataset.busy = "1";

  if (result.passed) {
    const res = await send({ type: "CLAIM_UNLOCK", sessionId: result.sessionId });
    if (res && res.ok) {
      stopTimers();
      const mins = +(res.grantedMs / 60000).toFixed(1);
      actionNote.textContent = `✅ আনলক হয়েছে! ${mins} মিনিট ব্রাউজ করতে পারবেন${res.bonus ? " (বোনাসসহ 🎉)" : ""}`;
    } else if (res && res.reason === "limit") {
      showLimit();
    } else {
      delete actionBtn.dataset.busy;
      showProblem(res);
    }
  } else {
    delete actionBtn.dataset.busy;
    await loadQuiz(true);
  }
});

init();