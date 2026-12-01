// প্রশ্ন ব্যাংক
// subject: bn (বাংলা) | en (English) | math (গণিত) | sci (বিজ্ঞান)
// answer : সঠিক অপশনের ক্রম, ০ থেকে শুরু (০ = প্রথম অপশন)
// typeWord (ঐচ্ছিক): ভুল হলে এই শব্দটি টাইপ করে শক্ত করতে হবে
// tts (ঐচ্ছিক): 🔊 বাটনে যা পড়ে শোনাবে ("" দিলে বাটন থাকবে না)
const questionBank = [
  // ---------- বাংলা ----------
  { id: "bn-01", subject: "bn", q: "আমাদের জাতীয় সংগীতের রচয়িতা কে?", options: ["কাজী নজরুল ইসলাম", "রবীন্দ্রনাথ ঠাকুর", "জীবনানন্দ দাশ", "মাইকেল মধুসূদন দত্ত"], answer: 1, explanation: "‘আমার সোনার বাংলা’ গানটি রবীন্দ্রনাথ ঠাকুরের লেখা।" },
  { id: "bn-02", subject: "bn", q: "‘আকাশ’ শব্দের সমার্থক শব্দ কোনটি?", options: ["গগন", "সাগর", "অবনী", "কানন"], answer: 0, explanation: "আকাশের আরেক নাম গগন। অবনী মানে পৃথিবী, কানন মানে বন।" },
  { id: "bn-03", subject: "bn", q: "‘দিন’ শব্দের বিপরীত শব্দ কোনটি?", options: ["সকাল", "রাত", "দুপুর", "বিকাল"], answer: 1, explanation: "দিনের বিপরীত রাত।" },
  { id: "bn-04", subject: "bn", q: "বাংলা বর্ণমালায় স্বরবর্ণ কয়টি?", options: ["৯টি", "১০টি", "১১টি", "১২টি"], answer: 2, explanation: "অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ, মোট ১১টি স্বরবর্ণ।" },
  { id: "bn-05", subject: "bn", q: "কোনটি শুদ্ধ বানান?", options: ["উজ্জল", "উজ্জ্বল", "উজ্বল", "উজ্জ্বোল"], answer: 1, explanation: "শুদ্ধ বানান ‘উজ্জ্বল’।" },
  { id: "bn-06", subject: "bn", q: "‘বই’ শব্দটি কোন পদ?", options: ["বিশেষ্য", "বিশেষণ", "ক্রিয়া", "সর্বনাম"], answer: 0, explanation: "কোনো কিছুর নামকে বিশেষ্য বলে। ‘বই’ একটি বস্তুর নাম।" },
  { id: "bn-07", subject: "bn", q: "বাংলাদেশের জাতীয় কবি কে?", options: ["রবীন্দ্রনাথ ঠাকুর", "কাজী নজরুল ইসলাম", "জসীমউদ্দীন", "সুকান্ত ভট্টাচার্য"], answer: 1, explanation: "কাজী নজরুল ইসলামকে আমরা জাতীয় কবি বলি।" },
  { id: "bn-08", subject: "bn", q: "‘সূর্য’ শব্দের সমার্থক শব্দ কোনটি?", options: ["রবি", "শশী", "নদী", "পাহাড়"], answer: 0, explanation: "সূর্যের আরেক নাম রবি। শশী মানে চাঁদ।" },
  { id: "bn-09", subject: "bn", q: "‘ভালো’ শব্দের বিপরীত শব্দ কোনটি?", options: ["সুন্দর", "মন্দ", "বড়", "ছোট"], answer: 1, explanation: "ভালোর বিপরীত মন্দ।" },
  { id: "bn-10", subject: "bn", q: "‘পাখি আকাশে ওড়ে।’ বাক্যে ক্রিয়া পদ কোনটি?", options: ["পাখি", "আকাশে", "ওড়ে", "বাক্যে ক্রিয়া নেই"], answer: 2, explanation: "যে শব্দ কাজ বোঝায় সেটি ক্রিয়া। ‘ওড়ে’ কাজ বোঝায়।" },
  { id: "bn-11", subject: "bn", q: "বাংলা ভাষা আন্দোলন কোন সালে হয়েছিল?", options: ["১৯৪৭", "১৯৫২", "১৯৭১", "১৯৬৯"], answer: 1, explanation: "১৯৫২ সালের ২১ ফেব্রুয়ারি ভাষার জন্য প্রাণ দিয়েছেন ভাষা শহীদরা।" },
  { id: "bn-12", subject: "bn", q: "‘ছেলেরা মাঠে খেলছে।’ বাক্যে ‘ছেলেরা’ শব্দটি কোন বচন?", options: ["একবচন", "বহুবচন", "দ্বিবচন", "কোনোটিই নয়"], answer: 1, explanation: "‘-রা’ যোগ হয়ে একাধিক বোঝাচ্ছে, তাই বহুবচন।" },

  // ---------- English ----------
  { id: "en-01", subject: "en", q: "Choose the correct plural of ‘child’.", options: ["childs", "children", "childes", "childrens"], answer: 1, explanation: "‘child’-এর বহুবচন অনিয়মিত: children।", typeWord: "children" },
  { id: "en-02", subject: "en", q: "She ___ to school every day.", options: ["go", "goes", "going", "gone"], answer: 1, explanation: "She (একবচন) এর সাথে বর্তমান কালে ক্রিয়ার শেষে -es/-s বসে: goes।", typeWord: "goes" },
  { id: "en-03", subject: "en", q: "What is the opposite of ‘hot’?", options: ["warm", "cold", "big", "slow"], answer: 1, explanation: "hot (গরম)-এর বিপরীত cold (ঠান্ডা)।", typeWord: "cold" },
  { id: "en-04", subject: "en", q: "Which word is a noun?", options: ["quickly", "table", "run", "beautiful"], answer: 1, explanation: "noun (বিশেষ্য) হলো নাম: table। quickly = adverb, run = verb, beautiful = adjective।", typeWord: "table" },
  { id: "en-05", subject: "en", q: "The past tense of ‘eat’ is ___.", options: ["eated", "ate", "eaten", "eating"], answer: 1, explanation: "eat → ate (past), eaten (past participle)।", typeWord: "ate" },
  { id: "en-06", subject: "en", q: "___ apple a day keeps the doctor away.", options: ["A", "An", "The", "No article"], answer: 1, explanation: "apple স্বরধ্বনি দিয়ে শুরু হয়, তাই আগে an বসে।", typeWord: "an" },
  { id: "en-07", subject: "en", q: "How many days are there in a week?", options: ["five", "six", "seven", "eight"], answer: 2, explanation: "এক সপ্তাহে সাত দিন: seven।", typeWord: "seven" },
  { id: "en-08", subject: "en", q: "Which word is a verb?", options: ["happy", "jump", "blue", "school"], answer: 1, explanation: "verb (ক্রিয়া) কাজ বোঝায়: jump (লাফ দেওয়া)।", typeWord: "jump" },
  { id: "en-09", subject: "en", q: "Choose the correct spelling.", options: ["freind", "friend", "frend", "frined"], answer: 1, explanation: "সঠিক বানান: friend (i আগে, e পরে)।", typeWord: "friend", tts: "" },
  { id: "en-10", subject: "en", q: "They ___ playing football now.", options: ["is", "am", "are", "be"], answer: 2, explanation: "They-এর সাথে are বসে: They are playing।", typeWord: "are" },
  { id: "en-11", subject: "en", q: "Choose the correct sentence.", options: ["He don’t like tea.", "He doesn’t like tea.", "He not like tea.", "He doesn’t likes tea."], answer: 1, explanation: "He-এর সাথে doesn’t বসে, আর তারপর ক্রিয়ার মূল রূপ (like) থাকে।" },
  { id: "en-12", subject: "en", q: "The plural of ‘bus’ is ___.", options: ["bus", "buss", "buses", "busies"], answer: 2, explanation: "-s দিয়ে শেষ হওয়া শব্দের বহুবচনে -es যোগ হয়: buses।", typeWord: "buses" },

  // ---------- গণিত ----------
  { id: "m-01", subject: "math", q: "৩৬ × ২৫ = কত?", options: ["৮০০", "৯০০", "৯৫০", "১০০০"], answer: 1, explanation: "৩৬ × ২৫ = ৩৬ × (১০০ ÷ ৪) = ৯০০।" },
  { id: "m-02", subject: "math", q: "১/২ + ১/৪ = কত?", options: ["২/৬", "৩/৪", "১/৬", "১/৮"], answer: 1, explanation: "১/২ = ২/৪। তাই ২/৪ + ১/৪ = ৩/৪।" },
  { id: "m-03", subject: "math", q: "একটি আয়তক্ষেত্রের দৈর্ঘ্য ১২ সেমি এবং প্রস্থ ৫ সেমি। তার ক্ষেত্রফল কত?", options: ["১৭ বর্গ সেমি", "৩৪ বর্গ সেমি", "৬০ বর্গ সেমি", "৭০ বর্গ সেমি"], answer: 2, explanation: "ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ = ১২ × ৫ = ৬০ বর্গ সেমি।" },
  { id: "m-04", subject: "math", q: "১ কিলোমিটার = কত মিটার?", options: ["১০ মিটার", "১০০ মিটার", "১০০০ মিটার", "১০০০০ মিটার"], answer: 2, explanation: "‘কিলো’ মানে হাজার, তাই ১ কিমি = ১০০০ মিটার।" },
  { id: "m-05", subject: "math", q: "৭২ ÷ ৯ = কত?", options: ["৭", "৮", "৯", "১২"], answer: 1, explanation: "৯ × ৮ = ৭২, তাই ৭২ ÷ ৯ = ৮।" },
  { id: "m-06", subject: "math", q: "২০০ টাকার ১০% কত টাকা?", options: ["১০ টাকা", "২০ টাকা", "৩০ টাকা", "৪০ টাকা"], answer: 1, explanation: "১০% মানে ১০০-তে ১০। ২০০-তে হবে ২০ টাকা।" },
  { id: "m-07", subject: "math", q: "কোনটি মৌলিক সংখ্যা?", options: ["৯", "১৫", "১৭", "২১"], answer: 2, explanation: "১৭-কে শুধু ১ ও ১৭ দিয়ে ভাগ করা যায়। ৯ = ৩×৩, ১৫ = ৩×৫, ২১ = ৩×৭।" },
  { id: "m-08", subject: "math", q: "একটি ত্রিভুজের তিন কোণের সমষ্টি কত?", options: ["৯০°", "১৮০°", "২৭০°", "৩৬০°"], answer: 1, explanation: "যেকোনো ত্রিভুজের তিন কোণের সমষ্টি ১৮০°।" },
  { id: "m-09", subject: "math", q: "২.৫ + ১.৭৫ = কত?", options: ["৩.৭৫", "৪.২৫", "৪.৭৫", "৩.২৫"], answer: 1, explanation: "২.৫০ + ১.৭৫ = ৪.২৫।" },
  { id: "m-10", subject: "math", q: "৫ জন ছাত্রের প্রত্যেকে ৮টি করে কলম পেলে মোট কয়টি কলম লাগবে?", options: ["৩০টি", "৩৫টি", "৪০টি", "৪৫টি"], answer: 2, explanation: "৫ × ৮ = ৪০টি কলম।" },
  { id: "m-11", subject: "math", q: "২ ঘণ্টা ৩০ মিনিট = কত মিনিট?", options: ["১২০ মিনিট", "১৩০ মিনিট", "১৫০ মিনিট", "১৮০ মিনিট"], answer: 2, explanation: "২ ঘণ্টা = ১২০ মিনিট, তার সাথে ৩০ মিনিট = ১৫০ মিনিট।" },
  { id: "m-12", subject: "math", q: "একটি বর্গের এক বাহুর দৈর্ঘ্য ৬ সেমি হলে তার পরিসীমা কত?", options: ["১২ সেমি", "২৪ সেমি", "৩৬ সেমি", "৪২ সেমি"], answer: 1, explanation: "বর্গের চার বাহু সমান। পরিসীমা = ৪ × ৬ = ২৪ সেমি।" },

  // ---------- বিজ্ঞান ----------
  { id: "s-01", subject: "sci", q: "কোনটি মাটির উর্বরতা বাড়ায়?", options: ["প্লাস্টিক", "গোবর সার", "পলিথিন", "কাচ"], answer: 1, explanation: "গোবর সার মাটিতে পুষ্টি উপাদান যোগ করে, তাই উর্বরতা বাড়ে।" },
  { id: "s-02", subject: "sci", q: "মাটি দূষণ কমাতে কোনটি করা উচিত?", options: ["যেখানে-সেখানে আবর্জনা ফেলা", "আবর্জনা নির্দিষ্ট জায়গায় ফেলা", "প্লাস্টিক পোড়ানো", "মাটিতে রাসায়নিক ঢালা"], answer: 1, explanation: "আবর্জনা নির্দিষ্ট জায়গায় ফেললে মাটি ও পরিবেশ পরিষ্কার থাকে।" },
  { id: "s-03", subject: "sci", q: "কোনটি পানিবাহিত রোগ?", options: ["ডায়রিয়া", "ভাঙা হাড়", "দাঁতের ব্যথা", "চুল পড়া"], answer: 0, explanation: "দূষিত পানির মাধ্যমে ডায়রিয়া, কলেরা, টাইফয়েড ছড়ায়।" },
  { id: "s-04", subject: "sci", q: "খাওয়ার আগে সাবান দিয়ে হাত ধোয়া উচিত কেন?", options: ["হাত সুন্দর দেখাতে", "জীবাণু দূর করতে", "খাবার ঠান্ডা করতে", "সময় কাটাতে"], answer: 1, explanation: "হাতে থাকা জীবাণু খাবারের সাথে পেটে গেলে রোগ হতে পারে।" },
  { id: "s-05", subject: "sci", q: "সৌরজগতের কেন্দ্রে কী আছে?", options: ["পৃথিবী", "চাঁদ", "সূর্য", "মঙ্গল"], answer: 2, explanation: "গ্রহগুলো সূর্যকে কেন্দ্র করে ঘোরে।" },
  { id: "s-06", subject: "sci", q: "সূর্যের সবচেয়ে কাছের গ্রহ কোনটি?", options: ["শুক্র", "বুধ", "পৃথিবী", "মঙ্গল"], answer: 1, explanation: "বুধ (Mercury) সূর্যের সবচেয়ে কাছের গ্রহ।" },
  { id: "s-07", subject: "sci", q: "পৃথিবীর একমাত্র প্রাকৃতিক উপগ্রহ কোনটি?", options: ["সূর্য", "চাঁদ", "মঙ্গল", "শুক্র"], answer: 1, explanation: "চাঁদ পৃথিবীকে প্রদক্ষিণ করে, তাই এটি পৃথিবীর উপগ্রহ।" },
  { id: "s-08", subject: "sci", q: "দূরের তারা বা গ্রহ দেখতে কোন যন্ত্র ব্যবহার করা হয়?", options: ["অণুবীক্ষণ যন্ত্র", "দূরবীক্ষণ যন্ত্র", "থার্মোমিটার", "ব্যারোমিটার"], answer: 1, explanation: "দূরের জিনিস কাছে দেখায় দূরবীক্ষণ যন্ত্র (telescope)।", typeWord: "telescope" },
  { id: "s-09", subject: "sci", q: "সাপে কামড়ালে প্রথমে কী করা উচিত?", options: ["কামড়ের জায়গা কেটে রক্ত বের করা", "শান্ত থেকে দ্রুত হাসপাতালে যাওয়া", "ওঝার কাছে নেওয়া", "কামড়ের জায়গা শক্ত করে বাঁধা"], answer: 1, explanation: "শান্ত থাকুন, নড়াচড়া কম করুন এবং দ্রুত হাসপাতালে যান। কাটা, মুখ দিয়ে চোষা বা শক্ত বাঁধন ক্ষতি করতে পারে।", typeWord: "snakebite" },
  { id: "s-10", subject: "sci", q: "বেঁচে থাকার জন্য আমরা শ্বাসে কোন গ্যাস গ্রহণ করি?", options: ["কার্বন ডাই-অক্সাইড", "অক্সিজেন", "নাইট্রোজেন", "হাইড্রোজেন"], answer: 1, explanation: "শ্বাসের সাথে আমরা অক্সিজেন নিই এবং কার্বন ডাই-অক্সাইড ছাড়ি।" },
  { id: "s-11", subject: "sci", q: "উদ্ভিদ সূর্যের আলোয় খাদ্য তৈরি করে যে প্রক্রিয়ায় তার নাম কী?", options: ["শ্বসন", "সালোকসংশ্লেষণ", "প্রস্বেদন", "পরিপাক"], answer: 1, explanation: "সূর্যের আলো, পানি ও কার্বন ডাই-অক্সাইড দিয়ে পাতা খাদ্য বানায়, একে সালোকসংশ্লেষণ বলে।" },
  { id: "s-12", subject: "sci", q: "পানির তিনটি অবস্থা কোনগুলো?", options: ["কঠিন, তরল, গ্যাস", "লাল, নীল, সবুজ", "ভোর, দুপুর, রাত", "মিষ্টি, টক, ঝাল"], answer: 0, explanation: "বরফ (কঠিন), পানি (তরল) ও বাষ্প (গ্যাস): পানির তিন অবস্থা।" },
];