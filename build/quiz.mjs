// Tap-to-answer quiz (quiz.html, bn/quiz.html). Same questions as the Facebook/Shorts videos.
// Answers are real page text, so the quiz still reads as Q&A without JavaScript.
export const QUIZ_REVIEWED = { en: '24 December 2026', bn: '২৪ ডিসেম্বর ২০২৬' };
const qs = { en: ['QS World University Rankings 2027', 'https://www.topuniversities.com/world-university-rankings'] };
const csc = { en: ['The Financial Express: Chinese Government Scholarship 2027–28', 'https://thefinancialexpress.com.bd/education/applications-open-for-chinese-government-scholarships-2027-28'] };
const polimi = { en: ['Politecnico di Milano: QS 2027 result', 'https://www.polimi.it/en/the-politecnico/news/news-detail/qs-world-university-rankings-2027-polimi-ranked-87th-in-the-world-and-first-in-italy'] };
const dsu = { en: ['ScuolaLink: Italian scholarship amounts 2026–27 (Italian)', 'https://www.scuolalink.it/borse-di-studio-202627-ecco-i-nuovi-importi-previsti-dal-mur-decreto'] };

export const quizzes = [
  {
    key: 'china',
    src: [qs.en, csc.en],
    en: {
      tab: 'China', name: 'China scholarship quiz',
      note: { until: '2027-01-10', big: '10 January 2027', text: 'Deadline for the Chinese Government Scholarship through the embassy in Dhaka. Universities set their own dates.' },
      links: [['countries/china.html#study', 'China study guide'], ['guides/scholarship-deadlines-2027.html', '2027 scholarship deadlines']],
      q: [
        { t: 'Which ranks higher in the QS world rankings?', o: ['Yale, United States', 'Peking University, China'], c: 1, a: 'Peking University is 13th in the world.', s: 'Yale is 16th (QS 2027).' },
        { t: 'How much is the monthly allowance for a master’s student on the Chinese Government Scholarship?', o: ['1,000 yuan', '2,000 yuan', '3,000 yuan'], c: 2, a: '3,000 yuan a month.', s: 'The full award also covers tuition, housing and medical insurance.' },
        { t: 'True or false: an agency can guarantee you a scholarship.', o: ['True', 'False'], c: 1, a: 'Nobody can guarantee a scholarship.', s: 'The university or the government decides. Be careful with anyone who promises one.' },
      ],
    },
    bn: {
      tab: 'চীন', name: 'চীনে স্কলারশিপ কুইজ',
      note: { until: '2027-01-10', big: '১০ জানুয়ারি ২০২৭', text: 'ঢাকার চীনা দূতাবাসে চীন সরকারের স্কলারশিপে (CSC) আবেদনের শেষ তারিখ। বিশ্ববিদ্যালয়ের নিজস্ব তারিখ আলাদা।' },
      links: [['bn/countries/china.html#study', 'চীনে পড়াশোনার গাইড'], ['bn/guides/scholarship-deadlines-2027.html', 'স্কলারশিপের শেষ তারিখ ২০২৭']],
      q: [
        { t: 'QS র‍্যাঙ্কিংয়ে কে এগিয়ে?', o: ['ইয়েল, যুক্তরাষ্ট্র', 'পিকিং ইউনিভার্সিটি, চীন'], c: 1, a: 'পিকিং ইউনিভার্সিটি বিশ্বে ১৩তম।', s: 'ইয়েল ১৬তম (QS ২০২৭)।' },
        { t: 'চীন সরকারের স্কলারশিপে (CSC) মাস্টার্সে মাসিক ভাতা কত?', o: ['১,০০০ ইউয়ান', '২,০০০ ইউয়ান', '৩,০০০ ইউয়ান'], c: 2, a: 'মাসে ৩,০০০ ইউয়ান।', s: 'পূর্ণ স্কলারশিপে টিউশন ফি, থাকার জায়গা ও চিকিৎসা বিমাও থাকে।' },
        { t: 'সত্য, না মিথ্যা? এজেন্সি স্কলারশিপের গ্যারান্টি দিতে পারে।', o: ['সত্য', 'মিথ্যা'], c: 1, a: 'গ্যারান্টি কেউ দিতে পারে না।', s: 'সিদ্ধান্ত নেয় বিশ্ববিদ্যালয় বা সরকার। কেউ গ্যারান্টি দিলে সাবধান থাকুন।' },
      ],
    },
  },
  {
    key: 'italy',
    src: [polimi.en, dsu.en],
    en: {
      tab: 'Italy', name: 'Study in Italy quiz',
      links: [['countries/italy.html#study', 'Italy study guide'], ['scholarships.html', 'Scholarships']],
      q: [
        { t: 'Which Italian university ranks highest in the QS world rankings?', o: ['University of Bologna', 'Politecnico di Milano', 'Sapienza, Rome'], c: 1, a: 'Politecnico di Milano is 87th in the world.', s: 'It is first in Italy (QS 2027).' },
        { t: 'How much can a regional (DSU) scholarship pay in a year?', o: ['1,500 euros', '4,000 euros', '7,171 euros'], c: 2, a: 'More than 7,000 euros.', s: 'The 2026–27 figure is for students living away from home. It can be lower, depending on family income.' },
        { t: 'True or false: every course in Italy is taught in Italian.', o: ['True', 'False'], c: 1, a: 'Many courses are taught fully in English.', s: 'You can find them at both bachelor’s and master’s level.' },
      ],
    },
    bn: {
      tab: 'ইতালি', name: 'ইতালিতে পড়াশোনা কুইজ',
      links: [['bn/countries/italy.html#study', 'ইতালিতে পড়াশোনার গাইড'], ['bn/guides/scholarship-deadlines-2027.html', 'স্কলারশিপের শেষ তারিখ ২০২৭']],
      q: [
        { t: 'QS র‍্যাঙ্কিংয়ে ইতালির সেরা বিশ্ববিদ্যালয় কোনটি?', o: ['বোলোনিয়া', 'পলিটেকনিকো দি মিলানো', 'সাপিয়েঞ্জা, রোম'], c: 1, a: 'পলিটেকনিকো দি মিলানো বিশ্বে ৮৭তম।', s: 'ইতালিতে প্রথম (QS ২০২৭)।' },
        { t: 'আঞ্চলিক স্কলারশিপে (DSU) বছরে কত ইউরো মিলতে পারে?', o: ['১,৫০০ ইউরো', '৪,০০০ ইউরো', '৭,১৭১ ইউরো'], c: 2, a: '৭,০০০ ইউরোর বেশি।', s: '২০২৬–২৭ সালের এই অঙ্ক বাসা থেকে দূরে থাকা শিক্ষার্থীদের জন্য। পরিবারের আয় অনুযায়ী কমতে পারে।' },
        { t: 'সত্য, না মিথ্যা? ইতালিতে সব কোর্স ইতালীয় ভাষায় পড়তে হয়।', o: ['সত্য', 'মিথ্যা'], c: 1, a: 'অনেক কোর্স পুরোপুরি ইংরেজিতে পড়ানো হয়।', s: 'ব্যাচেলর ও মাস্টার্স, দুই পর্যায়েই।' },
      ],
    },
  },
];

export const quizText = {
  en: {
    crumb: 'Quiz', label: 'Three questions, one minute', h1: 'How much do you know about <em>studying abroad?</em>', lede: 'Pick a country, tap your answers and see your score.',
    pick: 'Choose a quiz', of: (i, n) => `Question ${i} of ${n}`, right: 'Correct.', wrong: 'Not quite.', next: 'Next question', see: 'See my score', letters: ['A', 'B', 'C'],
    score: 'Your score', msg: ['Now you know more than you did a minute ago.', 'A good start. The guide covers the rest.', 'Very close.', 'All correct. Well done!'],
    wa: 'Ask us on WhatsApp', share: 'Share the quiz', copied: 'Link copied', again: 'Try again', other: 'Take the other quiz:', src: 'Sources', upd: 'Checked', answer: 'Answer:',
    waMsg: 'Hello Eximo, I scored {s} out of {n} in the “{q}”. I would like some advice.', shareMsg: 'I scored {s} out of {n} in Eximo’s “{q}”. How many can you get?',
    title: 'Study Abroad Quiz for Bangladeshi Students: China & Italy', desc: 'Three quick questions each on scholarships and study in China and Italy. Tap your answers, see your score and check the sources.', promoT: 'Test yourself in one minute', promoP: 'Three quick questions on scholarships and study in China and Italy.', promoB: 'Take the quiz',
  },
  bn: {
    crumb: 'কুইজ', label: '৩টি প্রশ্ন, ১ মিনিট', h1: 'বিদেশে পড়াশোনা নিয়ে <em>কতটা জানেন?</em>', lede: 'দেশ বেছে নিন, উত্তরে চাপুন, স্কোর দেখুন।',
    pick: 'কুইজ বেছে নিন', of: (i, n) => `প্রশ্ন ${'০১২৩৪৫৬৭৮৯'[i]} / ${'০১২৩৪৫৬৭৮৯'[n]}`, right: 'ঠিক উত্তর!', wrong: 'ঠিক হয়নি।', next: 'পরের প্রশ্ন', see: 'স্কোর দেখুন', letters: ['ক', 'খ', 'গ'],
    score: 'আপনার স্কোর', msg: ['সমস্যা নেই, এখন তো জানলেন।', 'ভালো শুরু। বাকিটা গাইডে পাবেন।', 'প্রায় সবই ঠিক!', 'সব ঠিক। দারুণ!'],
    wa: 'হোয়াটসঅ্যাপে পরামর্শ নিন', share: 'বন্ধুদের পাঠান', copied: 'লিংক কপি হয়েছে', again: 'আবার চেষ্টা করুন', other: 'অন্য কুইজটি দিন:', src: 'উৎস', upd: 'যাচাই', answer: 'উত্তর:',
    waMsg: 'হ্যালো Eximo, আমি “{q}”-এ {n}টির মধ্যে {s}টি পেরেছি। আমি পরামর্শ নিতে চাই।', shareMsg: 'Eximo-র “{q}”-এ আমি {n}টির মধ্যে {s}টি পেরেছি। আপনি কয়টা পারবেন?',
    title: 'বিদেশে পড়াশোনার কুইজ: চীন ও ইতালি', desc: 'চীন ও ইতালিতে স্কলারশিপ ও পড়াশোনা নিয়ে ৩টি করে সহজ প্রশ্ন। উত্তরে চাপুন, স্কোর দেখুন, উৎস মিলিয়ে নিন।', promoT: '১ মিনিটে নিজেকে যাচাই করুন', promoP: 'চীন ও ইতালিতে স্কলারশিপ ও পড়াশোনা নিয়ে ৩টি করে প্রশ্ন।', promoB: 'কুইজ দিন',
  },
};
