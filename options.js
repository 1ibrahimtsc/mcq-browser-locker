const SUBJECTS = { bn: "বাংলা", en: "English", math: "গণিত", sci: "বিজ্ঞান" };
const $ = (s) => document.querySelector(s);

function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

function say(text) {
  $("#msg").textContent = text;
}

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36);
}

function normalizeQuestion(x) {
  if (!x || typeof x !== "object") return null;
  const subject = String(x.subject || "").trim();
  if (!SUBJECTS[subject]) return null;

  const q = String(x.q || "").trim();
  const options = Array.isArray(x.options)
    ? x.options.map((o) => String(o).trim())
    : [];
  const answer = Number(x.answer);

  if (!q) return null;
  if (options.length < 2 || options.length > 6) return null;
  if (options.some((o) => !o) || new Set(options).size !== options.length) return null;
  if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) return null;

  const out = {
    id: "c:" + hash(q),
    subject,
    q,
    options,
    answer,
    explanation: String(x.explanation || "").trim(),
    typeWord: String(x.typeWord || "").trim().split(/\s+/)[0] || "",
  };
  if (x.speakOptions === true) out.speakOptions = true;
  if (typeof x.tts === "string") out.tts = x.tts;
  return out;
}

// ---------- দেখানো ----------

function renderSummary(history) {
  const box = $("#summary");
  box.textContent = "";
  const total = history.length;
  const passed = history.filter((h) => h.passed).length;
  const avg = total ? Math.round(history.reduce((a, h) => a + h.percent, 0) / total) : 0;
  const last = total ? history[total - 1].percent + "%" : "–";

  const items = [
    ["মোট কুইজ", total],
    ["পাস", passed],
    ["পাসের হার", total ? Math.round((passed / total) * 100) + "%" : "–"],
    ["গড় স্কোর", total ? avg + "%" : "–"],
    ["সর্বশেষ স্কোর", last],
  ];
  for (const [label, value] of items) {
    const d = el("div", undefined, "stat");
    d.append(el("b", String(value)), label);
    box.append(d);
  }
}

function barCell(pct) {
  const td = el("td");
  const bar = el("div", undefined, "bar" + (pct < 50 ? " low" : pct < 80 ? " mid" : ""));
  const fill = el("div");
  fill.style.width = pct + "%";
  bar.append(fill);
  td.append(bar);
  return td;
}

function renderSubjects(qStats) {
  const t = $("#subjectTable");
  t.textContent = "";
  const head = el("tr");
  ["বিষয়", "উত্তর দেওয়া", "ঠিক", "সঠিকতা", ""].forEach((h) => head.append(el("th", h)));
  t.append(head);

  for (const [key, name] of Object.entries(SUBJECTS)) {
    let seen = 0, wrong = 0;
    for (const st of Object.values(qStats)) {
      if (st.s === key) { seen += st.seen; wrong += st.wrong; }
    }
    const pct = seen ? Math.round(((seen - wrong) / seen) * 100) : 0;
    const tr = el("tr");
    tr.append(el("td", name), el("td", String(seen)), el("td", String(seen - wrong)),
      el("td", seen ? pct + "%" : "–"), barCell(pct));
    t.append(tr);
  }
}

function renderHistory(history) {
  const recent = history.slice(-15);

  const trend = $("#trend");
  trend.textContent = "";
  if (!recent.length) trend.textContent = "এখনও কোনো কুইজ হয়নি";
  for (const h of recent) {
    const bar = el("div", undefined, h.passed ? "" : "fail");
    bar.style.height = Math.max(4, h.percent) + "%";
    bar.title = `${h.percent}%`;
    trend.append(bar);
  }

  const t = $("#historyTable");
  t.textContent = "";
  const head = el("tr");
  ["তারিখ ও সময়", "স্কোর", "শতকরা", "ফল"].forEach((h) => head.append(el("th", h)));
  t.append(head);
  for (const h of recent.slice().reverse()) {
    const tr = el("tr");
    tr.append(
      el("td", new Date(h.t).toLocaleString("bn-BD")),
      el("td", `${h.score}/${h.total}`),
      el("td", h.percent + "%"),
      el("td", h.passed ? "✅ পাস" : "❌ ফেল")
    );
    t.append(tr);
  }
}

function renderWeak(qStats) {
  const t = $("#weakTable");
  t.textContent = "";
  const head = el("tr");
  ["বিষয়", "প্রশ্ন", "ভুল / মোট"].forEach((h) => head.append(el("th", h)));
  t.append(head);

  const list = Object.values(qStats)
    .filter((st) => st.wrong > 0)
    .sort((a, b) => b.wrong / b.seen - a.wrong / a.seen || b.wrong - a.wrong)
    .slice(0, 10);

  if (!list.length) {
    const tr = el("tr");
    const td = el("td", "এখনও কোনো ভুল নেই 🎉");
    td.colSpan = 3;
    tr.append(td);
    t.append(tr);
    return;
  }
  for (const st of list) {
    const tr = el("tr");
    tr.append(el("td", SUBJECTS[st.s] || st.s), el("td", st.t), el("td", `${st.wrong} / ${st.seen}`));
    t.append(tr);
  }
}

function renderCustom(custom) {
  $("#customInfo").textContent =
    `আপনার যোগ করা প্রশ্ন: ${custom.length}টি · অন্তর্নির্মিত: ${questionBank.length}টি · শব্দভান্ডার থেকে স্বয়ংক্রিয় প্রশ্নও আসে`;
  const t = $("#customTable");
  t.textContent = "";
  for (const q of custom.slice(-30).reverse()) {
    const tr = el("tr");
    const del = el("button", "✕", "x");
    del.title = "মুছুন";
    del.addEventListener("click", async () => {
      const { customQuestions = [] } = await chrome.storage.local.get("customQuestions");
      await chrome.storage.local.set({ customQuestions: customQuestions.filter((c) => c.id !== q.id) });
      load();
    });
    const tdDel = el("td");
    tdDel.append(del);
    tr.append(el("td", SUBJECTS[q.subject]), el("td", q.q), tdDel);
    t.append(tr);
  }
}

async function load() {
  const { history = [], qStats = {}, customQuestions = [] } =
    await chrome.storage.local.get(["history", "qStats", "customQuestions"]);
  renderSummary(history);
  renderSubjects(qStats);
  renderHistory(history);
  renderWeak(qStats);
  renderCustom(customQuestions);
}

// ---------- প্রশ্ন যোগ ----------

async function saveQuestions(list) {
  const { customQuestions = [] } = await chrome.storage.local.get("customQuestions");
  const map = new Map(customQuestions.map((q) => [q.id, q]));
  for (const q of list) map.set(q.id, q); // একই প্রশ্ন আবার দিলে হালনাগাদ হবে
  await chrome.storage.local.set({ customQuestions: [...map.values()] });
}

$("#addBtn").addEventListener("click", async () => {
  const q = normalizeQuestion({
    subject: $("#fSubject").value,
    q: $("#fQ").value,
    options: [0, 1, 2, 3].map((i) => $("#fO" + i).value),
    answer: Number($("#fCorrect").value),
    explanation: $("#fExp").value,
    typeWord: $("#fType").value,
  });
  if (!q) {
    say("⚠️ প্রশ্ন ও চারটি অপশন পূরণ করুন (অপশনগুলো আলাদা হতে হবে)।");
    return;
  }
  await saveQuestions([q]);
  ["#fQ", "#fO0", "#fO1", "#fO2", "#fO3", "#fExp", "#fType"].forEach((s) => ($(s).value = ""));
  say("✅ প্রশ্ন যোগ হয়েছে।");
  load();
});

async function importFromText(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    say("⚠️ JSON পড়া যায়নি: কমা, কোটেশন ও বন্ধনী ঠিক আছে কিনা দেখুন।");
    return;
  }
  if (!Array.isArray(data)) data = [data];

  const good = [];
  let bad = 0;
  for (const x of data) {
    const q = normalizeQuestion(x);
    if (q) good.push(q);
    else bad++;
  }
  if (good.length) await saveQuestions(good);
  say(`✅ ${good.length}টি প্রশ্ন যোগ হয়েছে${bad ? `, ${bad}টি ভুল ফরম্যাটের কারণে বাদ পড়েছে` : ""}।`);
  load();
}

$("#importBtn").addEventListener("click", () => importFromText($("#jsonBox").value));

$("#jsonFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => importFromText(String(reader.result));
  reader.readAsText(file);
});

$("#exportBtn").addEventListener("click", async () => {
  const { customQuestions = [] } = await chrome.storage.local.get("customQuestions");
  const blob = new Blob([JSON.stringify(customQuestions, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "my-questions.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

$("#clearCustomBtn").addEventListener("click", async () => {
  if (!confirm("সব কাস্টম প্রশ্ন মুছে যাবে। নিশ্চিত?")) return;
  await chrome.storage.local.set({ customQuestions: [] });
  say("🗑️ কাস্টম প্রশ্ন মুছে ফেলা হয়েছে।");
  load();
});

$("#resetStatsBtn").addEventListener("click", async () => {
  if (!confirm("কুইজের ইতিহাস ও দুর্বল-প্রশ্ন তথ্য মুছে যাবে। নিশ্চিত?")) return;
  await chrome.storage.local.remove(["history", "qStats", "retryQueue", "failStreak", "cooldownUntil"]);
  say("♻️ পরিসংখ্যান রিসেট হয়েছে।");
  load();
});

load();