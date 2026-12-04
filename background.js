importScripts("words.js", "questions.js", "quiz.js");

// ================== সময় কনফিগ (এখানেই বদলান) ==================
const LOCK_INTERVAL_MS = 30 * 60 * 1000; // পাস করার পর কতক্ষণ ব্রাউজ করা যাবে
const DAILY_LIMIT_MIN = 90;              // দিনে মোট কত মিনিট (60 বা 80)
const RESET_HOUR = 0;                    // দিন কখন শুরু (0 = মধ্যরাত, 4 = ভোর ৪টা)
const SESSION_MAX_AGE_MS = 90 * 60 * 1000; // অসমাপ্ত কুইজ কতক্ষণ মনে রাখবে
const ALARM_NAME = "relockCheck";
const ALARM_PERIOD_MIN = 0.5;

// true দিলে আনলক থাকা অবস্থাতেও chrome://extensions ট্যাব বন্ধ হয়ে যাবে।
// সতর্কতা: true করলে আপনি নিজেও এক্সটেনশন Reload/Remove করতে পারবেন না।
const PROTECT_EXTENSIONS_PAGE = false;
// ===============================================================

const DAILY_LIMIT_MS = DAILY_LIMIT_MIN * 60 * 1000;
const LOCK_PAGE_URL = chrome.runtime.getURL("lock.html");
const urlKey = (tabId) => `lockedUrl_${tabId}`;

function isLockPage(url) {
  return !!url && url.startsWith(LOCK_PAGE_URL);
}

async function isLocked() {
  const { unlocked, lastUnlockTime, unlockDurationMs } =
    await chrome.storage.local.get([
      "unlocked",
      "lastUnlockTime",
      "unlockDurationMs",
    ]);
  const duration = unlockDurationMs || LOCK_INTERVAL_MS;
  return !unlocked || Date.now() - (lastUnlockTime || 0) > duration;
}

// ---------- দৈনিক ব্যবহার ----------

function todayKey() {
  const d = new Date(Date.now() - RESET_HOUR * 3600 * 1000);
  return d.toLocaleDateString("en-CA"); // YYYY-MM-DD
}

async function getUsage() {
  const { usageDate, usedMs } = await chrome.storage.local.get([
    "usageDate",
    "usedMs",
  ]);
  if (usageDate !== todayKey()) {
    await chrome.storage.local.set({ usageDate: todayKey(), usedMs: 0 });
    return 0;
  }
  return usedMs || 0;
}

async function getStatus() {
  const used = await getUsage();
  return {
    usedMs: used,
    limitMs: DAILY_LIMIT_MS,
    limitReached: used >= DAILY_LIMIT_MS,
    intervalMin: Math.round(LOCK_INTERVAL_MS / 60000),
    passPercent: PASS_PERCENT,
    perfectBonus: PERFECT_BONUS,
  };
}

// পাস করলে আনলক: ১০০% হলে বোনাস সময়, কিন্তু দৈনিক সীমা পেরোবে না
async function grantUnlock(perfect) {
  const used = await getUsage();
  const remaining = DAILY_LIMIT_MS - used;
  if (remaining <= 0) return { ok: false, reason: "limit" };

  const wanted = perfect
    ? Math.round(LOCK_INTERVAL_MS * PERFECT_BONUS)
    : LOCK_INTERVAL_MS;
  const granted = Math.min(wanted, remaining);

  await chrome.storage.local.set({
    unlocked: true,
    lastUnlockTime: Date.now(),
    unlockDurationMs: granted,
    usedMs: used + granted,
  });
  return { ok: true, grantedMs: granted, bonus: perfect && granted > LOCK_INTERVAL_MS };
}

// ---------- কুইজ ----------

function quizPayload(session) {
  return {
    state: "quiz",
    sessionId: session.id,
    total: session.items.length,
    minSeconds: MIN_SECONDS_PER_Q,
    passPercent: PASS_PERCENT,
    // সঠিক উত্তর, ব্যাখ্যা ও typeWord এখানে পাঠানো হয় না
    questions: session.items.map(({ q, options, subject, speakOptions, tts }) => ({
      q,
      options,
      subject,
      speakOptions,
      tts,
    })),
  };
}

async function createQuiz() {
  const {
    qStats = {},
    retryQueue = [],
    customQuestions = [],
  } = await chrome.storage.local.get(["qStats", "retryQueue", "customQuestions"]);

  const pool = getPool(customQuestions);
  const byId = new Map(pool.map((e) => [e.id, e]));
  const chosen = [];
  const used = new Set();
  const counts = {};
  SUBJECT_KEYS.forEach((k) => (counts[k] = 0));

  const add = (e) => {
    chosen.push(e);
    used.add(e.id);
    counts[e.subject] = (counts[e.subject] || 0) + 1;
  };

  // ১. আগের ভুল প্রশ্ন আবার (অপশন নতুন করে শাফল হবে)
  for (const id of shuffle(retryQueue)) {
    if (chosen.length >= RETRY_FORCE_COUNT) break;
    const e = byId.get(id);
    if (e && !used.has(id)) add(e);
  }

  // ২. বাকিগুলো: যে বিষয়ের প্রশ্ন সবচেয়ে কম, সেখান থেকে; দুর্বল প্রশ্নের ওজন বেশি
  while (chosen.length < QUIZ_SIZE) {
    const order = shuffle(SUBJECT_KEYS).sort((a, b) => counts[a] - counts[b]);
    let picked = null;
    for (const s of order) {
      const candidates = pool.filter((e) => e.subject === s && !used.has(e.id));
      if (candidates.length) {
        picked = weightedPick(candidates, qStats);
        break;
      }
    }
    if (!picked) break;
    add(picked);
  }

  const session = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    startedAt: Date.now(),
    items: shuffle(chosen).map(materialize),
    result: null,
    claimed: false,
  };
  await chrome.storage.session.set({ quizSession: session });
  return session;
}

async function startQuiz(fresh) {
  const used = await getUsage();
  if (used >= DAILY_LIMIT_MS) return { state: "limit" };

  const { quizSession: s } = await chrome.storage.session.get("quizSession");
  const { cooldownUntil = 0 } = await chrome.storage.local.get("cooldownUntil");
  const now = Date.now();

  if (!fresh && s && !s.claimed) {
    // রিলোড করলে প্রশ্ন বদলে যাবে না
    if (s.result) {
      return {
        state: "result",
        result: { ...s.result, cooldownUntil: s.result.passed ? 0 : cooldownUntil },
      };
    }
    if (now - s.startedAt < SESSION_MAX_AGE_MS) return quizPayload(s);
  }

  if (cooldownUntil > now) return { state: "cooldown", cooldownUntil };

  return quizPayload(await createQuiz());
}

async function submitQuiz(sessionId, answers) {
  const { quizSession: s } = await chrome.storage.session.get("quizSession");
  if (!s || s.id !== sessionId) return { ok: false, reason: "no_session" };
  if (s.result) return { ok: true, result: s.result }; // আবার জমা দিলে আগের ফলই

  const total = s.items.length;
  if (!Array.isArray(answers) || answers.length !== total) {
    return { ok: false, reason: "bad_answers" };
  }
  if (Date.now() - s.startedAt < total * (MIN_SECONDS_PER_Q - 1) * 1000) {
    return { ok: false, reason: "too_fast" };
  }

  const {
    qStats = {},
    history = [],
    failStreak: prevStreak = 0,
    cooldownUntil: prevCooldown = 0,
  } = await chrome.storage.local.get(["qStats", "history", "failStreak", "cooldownUntil"]);

  let score = 0;
  const wrong = [];
  const bySubject = {};

  s.items.forEach((item, i) => {
    const chosen = Number.isInteger(answers[i]) ? answers[i] : -1;
    const ok = chosen === item.correct;

    if (!bySubject[item.subject]) bySubject[item.subject] = { c: 0, t: 0 };
    bySubject[item.subject].t++;

    const st = qStats[item.id] || { seen: 0, wrong: 0, streak: 0, lastWrong: false };
    st.seen++;
    st.s = item.subject;
    st.t = item.q.slice(0, 80);
    st.at = Date.now();

    if (ok) {
      score++;
      bySubject[item.subject].c++;
      st.streak++;
      st.lastWrong = false;
    } else {
      st.wrong++;
      st.streak = 0;
      st.lastWrong = true;
      wrong.push({
        id: item.id,
        subject: item.subject,
        q: item.q,
        options: item.options,
        chosen,
        correct: item.correct,
        explanation: item.explanation,
        typeWord: item.typeWord,
      });
    }
    qStats[item.id] = st;
  });

  const percent = Math.round((score / total) * 100);
  const passed = score * 100 >= PASS_PERCENT * total;

  // ধারাবাহিক ব্যর্থতা ও বিরতি
  let failStreak = prevStreak;
  let cooldownUntil = prevCooldown;
  if (passed) {
    failStreak = 0;
  } else {
    failStreak++;
    if (failStreak >= FAILS_BEFORE_COOLDOWN) {
      cooldownUntil = Date.now() + COOLDOWN_MS;
      failStreak = 0;
    }
  }

  history.push({ t: Date.now(), score, total, percent, passed, bySubject });

  await chrome.storage.local.set({
    qStats,
    history: history.slice(-200),
    failStreak,
    cooldownUntil,
    retryQueue: wrong.map((w) => w.id), // পরের কুইজে এগুলো আবার আসবে
  });

  const result = {
    sessionId: s.id,
    score,
    total,
    percent,
    passed,
    passPercent: PASS_PERCENT,
    perfect: score === total,
    bySubject,
    wrong,
    cooldownUntil: passed ? 0 : cooldownUntil,
  };
  s.result = result;
  await chrome.storage.session.set({ quizSession: s });

  return { ok: true, result };
}

async function claimUnlock(sessionId) {
  const { quizSession: s } = await chrome.storage.session.get("quizSession");
  if (!s || s.id !== sessionId || !s.result || !s.result.passed) {
    return { ok: false, reason: "not_passed" };
  }
  if (s.claimed) return { ok: false, reason: "claimed" };

  const res = await grantUnlock(s.result.perfect);
  if (res.ok) {
    s.claimed = true;
    await chrome.storage.session.set({ quizSession: s });
  }
  return res;
}

// ---------- ট্যাব লক/আনলক ----------

async function lockTab(tab) {
  if (!tab || tab.id === undefined) return;
  if (isLockPage(tab.url) || isLockPage(tab.pendingUrl)) return;

  const url = tab.url || tab.pendingUrl || "";
  if (url.startsWith("devtools://")) return;

  try {
    await chrome.storage.local.set({
      unlocked: false,
      [urlKey(tab.id)]: url,
    });
    await chrome.tabs.update(tab.id, { url: LOCK_PAGE_URL });
  } catch (err) {
    console.warn("lockTab failed:", err);
  }
}

async function lockAllTabs() {
  const tabs = await chrome.tabs.query({});
  await Promise.all(tabs.map(lockTab));
}

async function restoreTabs() {
  if (await isLocked()) return;

  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (!isLockPage(tab.url)) continue;
    const key = urlKey(tab.id);
    const data = await chrome.storage.local.get(key);
    const target = data[key] || "chrome://newtab/";
    await chrome.storage.local.remove(key);
    try {
      await chrome.tabs.update(tab.id, { url: target });
    } catch (err) {
      console.warn("restore failed:", err);
    }
  }
}

function guardExtensionsPage(tab) {
  if (!PROTECT_EXTENSIONS_PAGE || !tab) return;
  const url = tab.url || tab.pendingUrl || "";
  if (url.startsWith("chrome://extensions")) {
    chrome.tabs.remove(tab.id).catch(() => {});
  }
}

async function ensureAlarm() {
  const existing = await chrome.alarms.get(ALARM_NAME);
  if (!existing) {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: ALARM_PERIOD_MIN });
  }
}

// ---------- ইভেন্ট ----------

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install") {
    await chrome.storage.local.set({ unlocked: false, lastUnlockTime: 0 });
  }
  await ensureAlarm();
  if (await isLocked()) lockAllTabs();
});

chrome.runtime.onStartup.addListener(async () => {
  await chrome.storage.local.set({ unlocked: false });
  await ensureAlarm();
  lockAllTabs();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== ALARM_NAME) return;
  if (await isLocked()) lockAllTabs();
});

chrome.tabs.onCreated.addListener(async (tab) => {
  guardExtensionsPage(tab);
  if (await isLocked()) lockTab(tab);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (!changeInfo.url && changeInfo.status !== "loading") return;
  guardExtensionsPage(tab);
  if (await isLocked()) lockTab(tab);
});

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  if (!(await isLocked())) return;
  try {
    lockTab(await chrome.tabs.get(tabId));
  } catch (err) {
    /* ট্যাব ইতিমধ্যে বন্ধ */
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  chrome.storage.local.remove(urlKey(tabId));
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // content.js প্রতি ৫ সেকেন্ডে জিজ্ঞেস করে
  if (msg.type === "CHECK_LOCK" && sender.tab) {
    isLocked().then((locked) => {
      if (locked) lockTab(sender.tab);
      sendResponse({ locked });
    });
    return true;
  }

  // বাকি সব বার্তা শুধু লক পেজ থেকে গ্রহণ
  if (!isLockPage(sender.url)) return;

  const handlers = {
    GET_STATUS: () => getStatus(),
    START_QUIZ: () => startQuiz(!!msg.fresh),
    SUBMIT_QUIZ: () => submitQuiz(msg.sessionId, msg.answers),
    CLAIM_UNLOCK: () => claimUnlock(msg.sessionId),
  };
  const handler = handlers[msg.type];
  if (!handler) return;

  handler()
    .then((res) => {
      sendResponse(res);
      if (msg.type === "CLAIM_UNLOCK" && res.ok) restoreTabs();
    })
    .catch((err) => {
      console.error(err);
      sendResponse({ error: String(err && err.message ? err.message : err) });
    });
  return true;
});

ensureAlarm();