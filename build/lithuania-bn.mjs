// Bangla text for the Lithuania programme finder. Keys are the English strings in lithuania.json.
// A string with no entry here stays in English on the Bangla page, and the build prints it.
export const bnNum = (s) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const M = { Jan: 'জানুয়ারি', Feb: 'ফেব্রুয়ারি', Mar: 'মার্চ', Apr: 'এপ্রিল', May: 'মে', Jun: 'জুন', Jul: 'জুলাই', Aug: 'আগস্ট', Sep: 'সেপ্টেম্বর', Oct: 'অক্টোবর', Nov: 'নভেম্বর', Dec: 'ডিসেম্বর' };
const MONTH = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b/g;
const dates = (s) => bnNum(s.replace(MONTH, (_, m) => M[m]));

const T = {
  // cities
  Vilnius: 'ভিলনিয়াস', Kaunas: 'কাউনাস', 'Klaipėda': 'ক্লাইপেদা', 'Šiauliai': 'শাউলাই', 'Panevėžys': 'পানেভেজিস', Utena: 'উতেনা', Alytus: 'আলিতুস', 'Telšiai': 'তেলশাই',
  // application fees
  '€100 (covers up to 3 programmes)': '€১০০ (সর্বোচ্চ ৩টি প্রোগ্রাম)', '€100 (PhD €132)': '€১০০ (PhD €১৩২)', '€150 (covers 2 programmes)': '€১৫০ (২টি প্রোগ্রাম)',
  '€100 (plus €50 registration)': '€১০০ (সঙ্গে রেজিস্ট্রেশন €৫০)', '€150 (plus €250 registration)': '€১৫০ (সঙ্গে রেজিস্ট্রেশন €২৫০)', '€100 (plus €200 registration after an offer)': '€১০০ (অফার পাওয়ার পর রেজিস্ট্রেশন €২০০)', '€130 registration': 'রেজিস্ট্রেশন €১৩০',
  'May apply; waived for some countries until 15 Jan 2027': 'লাগতে পারে; কিছু দেশের জন্য ১৫ জানুয়ারি ২০২৭ পর্যন্ত মাফ',
  'Charged; amount not published. €100 administration fee after an offer': 'ফি আছে, পরিমাণ প্রকাশ করা হয়নি। অফারের পর প্রশাসনিক ফি €১০০',
  'Ask the university': 'বিশ্ববিদ্যালয়কে জিজ্ঞেস করুন', 'Ask the academy': 'একাডেমিকে জিজ্ঞেস করুন', 'Ask the college': 'কলেজকে জিজ্ঞেস করুন', 'Ask the institute': 'ইনস্টিটিউটকে জিজ্ঞেস করুন', 'Ask VILNIUS TECH': 'VILNIUS TECH-কে জিজ্ঞেস করুন',
  // deadlines that are not plain dates
  'Opens Feb–Mar 2027': 'ফেব্রুয়ারি–মার্চ ২০২৭-এ শুরু', 'Call opens spring 2027': '২০২৭-এর বসন্তে আবেদন শুরু', 'Open all year': 'সারা বছর খোলা',
  'With your application': 'ভর্তির আবেদনের সঙ্গেই', 'Same as your application': 'ভর্তির আবেদনের সঙ্গেই', '1 April 2027 (Master’s waiver)': '১ এপ্রিল ২০২৭ (Master’s ছাড়)', '1 June 2027 (admission date)': '১ জুন ২০২৭ (ভর্তির শেষ তারিখ)', 'Apply early: 15 February 2027': 'আগেভাগে আবেদন: ১৫ ফেব্রুয়ারি ২০২৭', '20 August (autumn), 20 January (spring)': '২০ আগস্ট (শরৎ), ২০ জানুয়ারি (বসন্ত)',
  // rules
  'Study gap must be 5 years or less; jobs do not count as cover. Many programmes need an OMPT maths test (55–60%) from Bangladeshi applicants.': 'Study gap ৫ বছরের বেশি হলে চলবে না; চাকরি দেখিয়ে gap ঢাকা যায় না। বাংলাদেশি আবেদনকারীদের অনেক প্রোগ্রামে OMPT গণিত পরীক্ষায় ৫৫–৬০% লাগে।',
  'An OMPT maths test (75%, taken by 1 April) applies to some non-EU qualifications. Ask KTU whether yours is one.': 'EU-র বাইরের কিছু সার্টিফিকেটের জন্য OMPT গণিত পরীক্ষা লাগে (৭৫%, ১ এপ্রিলের মধ্যে)। আপনার ক্ষেত্রে লাগবে কি না, KTU-কে জিজ্ঞেস করুন।',
  'OMPT maths test is compulsory for most programmes and must be taken by 15 April 2027. The pass mark is shown on each programme.': 'বেশিরভাগ প্রোগ্রামে OMPT গণিত পরীক্ষা বাধ্যতামূলক, ১৫ এপ্রিল ২০২৭-এর মধ্যে দিতে হবে। পাস নম্বর প্রতিটি প্রোগ্রামে দেওয়া আছে।',
  'OMPT maths test (55%) is required from Bangladesh. Master’s needs a 4-year Honours degree. Each country has a limit of 200 applications, so it can close early.': 'বাংলাদেশ থেকে OMPT গণিত পরীক্ষায় ৫৫% লাগে। Master’s-এর জন্য ৪ বছরের Honours চাই। প্রতি দেশ থেকে সর্বোচ্চ ২০০টি আবেদন নেয়, তাই আগেই বন্ধ হতে পারে।',
  'HSC GPA 3.50 or higher and OMPT-A maths test (55%) required from Bangladesh. Master’s needs a 4-year degree.': 'বাংলাদেশ থেকে HSC GPA অন্তত ৩.৫০ এবং OMPT-A গণিত পরীক্ষায় ৫৫% লাগে। Master’s-এর জন্য ৪ বছরের ডিগ্রি চাই।',
  'Entrance exam for Medicine, Dentistry and similar. Apply early; places fill.': 'Medicine, Dentistry ও এ ধরনের বিষয়ে ভর্তি পরীক্ষা আছে। আসন ভরে যায়, তাই আগে আবেদন করুন।',
  '31 May is the last date for applicants who need a visa.': 'যাদের ভিসা লাগবে, তাদের শেষ তারিখ ৩১ মে।',
  'Creative programmes set their own entry tasks. Check the programme page.': 'সৃজনশীল বিষয়ে আলাদা ভর্তি টাস্ক থাকে। প্রোগ্রামের পেজ দেখুন।',
  '1 April instead of 1 May if your documents need double legalisation, or for the Performance Analysis Master’s.': 'কাগজপত্রে double legalisation লাগলে, অথবা Performance Analysis Master’s হলে শেষ তারিখ ১ মে নয়, ১ এপ্রিল।',
  'Entrance exam. Check the programme page.': 'ভর্তি পরীক্ষা আছে। প্রোগ্রামের পেজ দেখুন।',
  'Most programmes here are in Russian. Only Gender Studies is listed as fully in English.': 'এখানকার বেশিরভাগ প্রোগ্রাম রুশ ভাষায়। শুধু Gender Studies পুরোপুরি ইংরেজিতে বলা আছে।',
  'Online interview is scored.': 'অনলাইন ইন্টারভিউতে নম্বর দেওয়া হয়।',
  'One of the earliest deadlines. All applicants take its English exam.': 'সবচেয়ে আগে বন্ধ হওয়া কলেজগুলোর একটি। সবাইকে কলেজের ইংরেজি পরীক্ষা দিতে হয়।',
  'HSC GPA 3.50 or higher. IELTS 5.5; a school letter about English teaching is not accepted. A Business Studies HSC only leads to related programmes.': 'HSC GPA অন্তত ৩.৫০ এবং IELTS ৫.৫ লাগে; ইংরেজি মাধ্যমে পড়ার চিঠি চলবে না। Business Studies থেকে HSC হলে শুধু সম্পর্কিত বিষয়েই আবেদন করা যায়।',
  'Residence permit application must be in by 1 June 2027.': 'Residence permit-এর আবেদন ১ জুন ২০২৭-এর মধ্যে জমা দিতে হবে।',
  'OMPT-B maths test (50%) is compulsory for applicants from Bangladesh.': 'বাংলাদেশি আবেদনকারীদের OMPT-B গণিত পরীক্ষায় ৫০% বাধ্যতামূলক।',
  '2027 fees will be announced by February 2027.': '২০২৭-এর ফি ফেব্রুয়ারি ২০২৭-এর মধ্যে জানানো হবে।',
  'The last window closed on 31 October 2026.': 'সর্বশেষ আবেদন ৩১ অক্টোবর ২০২৬-এ বন্ধ হয়েছে।',
  'HSC GPA 3.50 or higher required from Bangladesh.': 'বাংলাদেশ থেকে HSC GPA অন্তত ৩.৫০ লাগে।',
  'OMPT maths test (50%) required from Bangladesh for professional Bachelor’s.': 'Professional Bachelor’s-এর জন্য বাংলাদেশ থেকে OMPT গণিত পরীক্ষায় ৫০% লাগে।',
  'Its other programmes are taught in Lithuanian only.': 'এর বাকি প্রোগ্রামগুলো শুধু লিথুয়ানিয়ান ভাষায়।',
  'HSC graduates from Bangladesh must pass the OMPT maths test: 60% for university Bachelor’s, 50% for professional Bachelor’s.': 'বাংলাদেশের HSC পাস শিক্ষার্থীদের OMPT গণিত পরীক্ষায় পাস করতে হবে: university Bachelor’s-এ ৬০%, professional Bachelor’s-এ ৫০%।',
  // scholarships, by university
  'Master’s: five 100% tuition waivers for non-EU students. Economics & Business faculty: one-off €1,000 awards for Bachelor’s and Master’s (amount and number from an older notice). PhD: funded places with a salary-like stipend.': 'Master’s: EU-র বাইরের শিক্ষার্থীদের জন্য পাঁচটি ১০০% টিউশন মাফ। Economics ও Business অনুষদ: Bachelor’s ও Master’s-এ এককালীন €১,০০০ (পরিমাণ ও সংখ্যা পুরোনো নোটিশ থেকে)। PhD: টিউশন ছাড়া আসন, সঙ্গে মাসিক ভাতা।',
  'Full or partial tuition waivers for strong applicants of any country. You are considered automatically when you apply. PhD: funded places with a stipend.': 'যেকোনো দেশের ভালো আবেদনকারীর জন্য পুরো বা আংশিক টিউশন মাফ। আবেদন করলেই বিবেচনা করা হয়। PhD: টিউশন ছাড়া আসন, সঙ্গে ভাতা।',
  'No general award for Bangladeshi applicants. Exceptions: Sociolinguistics (90% off the first semester for everyone admitted) and Choreomundus (30 funded places). PhD: funded places.': 'বাংলাদেশিদের জন্য সাধারণ স্কলারশিপ নেই। ব্যতিক্রম: Sociolinguistics (ভর্তি হলে সবার প্রথম সেমিস্টারে ৯০% ছাড়) ও Choreomundus (৩০টি স্কলারশিপ আসন)। PhD: টিউশন ছাড়া আসন আছে।',
  'Bachelor’s: 2 full waivers shared by all other non-EU countries (average 8.5/10 or higher, English B2). Selection is automatic. PhD: funded places.': 'Bachelor’s: EU-র বাইরের বাকি সব দেশের জন্য মোট ২টি পুরো টিউশন মাফ (গড় অন্তত ৮.৫/১০, ইংরেজি B2)। আলাদা আবেদন লাগে না। PhD: টিউশন ছাড়া আসন আছে।',
  'The university’s own awards are for Eastern Partnership countries and Kazakhstan only.': 'বিশ্ববিদ্যালয়ের নিজস্ব স্কলারশিপ শুধু Eastern Partnership দেশ ও কাজাখস্তানের জন্য।',
  'No scholarship for new non-EU students found on its site.': 'EU-র বাইরের নতুন শিক্ষার্থীদের জন্য ওয়েবসাইটে কোনো স্কলারশিপ পাওয়া যায়নি।',
  'Up to 50% off tuition for top early applicants, chosen by a test or task.': 'আগে আবেদন করা সেরা প্রার্থীদের টিউশনে সর্বোচ্চ ৫০% ছাড়। টেস্ট বা টাস্ক দিয়ে বাছাই হয়।',
  'Need-based aid of 10–80% of tuition, plus merit awards. Total support is capped at 90%.': 'আর্থিক প্রয়োজন দেখে টিউশনে ১০–৮০% সহায়তা, সঙ্গে মেধা স্কলারশিপ। মোট সহায়তা সর্বোচ্চ ৯০%।',
  'Master’s: five 50% waivers for non-EU applicants, by score. This is the 2026/27 notice; 2027 is not confirmed yet.': 'Master’s: EU-র বাইরের আবেদনকারীদের জন্য স্কোর দেখে পাঁচটি ৫০% ছাড়। এটি ২০২৬/২৭-এর নোটিশ; ২০২৭ এখনো নিশ্চিত নয়।',
  'We could not open its scholarship page. Ask before you apply.': 'স্কলারশিপের পেজটি আমরা খুলতে পারিনি। আবেদনের আগে জিজ্ঞেস করুন।',
  'No tuition award for Bachelor’s or Master’s found on its site. PhD: ask about funded places.': 'Bachelor’s বা Master’s-এ টিউশন স্কলারশিপ পাওয়া যায়নি। PhD: টিউশন ছাড়া আসন আছে কি না জিজ্ঞেস করুন।',
  'None found.': 'পাওয়া যায়নি।',
  'Grants exist for talented applicants. Ask whether Bangladesh is covered.': 'মেধাবীদের জন্য অনুদান আছে। বাংলাদেশিরা পাবে কি না জিজ্ঞেস করুন।',
  '40% talent award (first year) and 20% for business programmes. Needs an 80% school average and B2 English.': 'প্রথম বছরে ৪০% talent award, আর business বিষয়ে ২০%। স্কুলের ফলে গড়ে ৮০% ও ইংরেজি B2 লাগে।',
  'Company awards for enrolled students on some programmes. Nothing for new applicants found.': 'কিছু প্রোগ্রামে ভর্তি শিক্ষার্থীদের জন্য কোম্পানির স্কলারশিপ আছে। নতুন আবেদনকারীদের জন্য কিছু পাওয়া যায়নি।',
  'No current award found (an old full-scholarship notice dates from 2022).': 'এখনকার কোনো স্কলারশিপ পাওয়া যায়নি (পুরোনো একটি full-scholarship নোটিশ ২০২২ সালের)।',
  'VILNIUS TECH awards cover Bachelor’s students. Confirm they include this programme.': 'VILNIUS TECH-এর স্কলারশিপ Bachelor’s শিক্ষার্থীরা পায়। এই প্রোগ্রাম এর মধ্যে আছে কি না নিশ্চিত হোন।',
  'Funded PhD: no tuition and a monthly stipend.': 'Funded PhD: টিউশন নেই, সঙ্গে মাসিক ভাতা।',
  'Bachelor’s and Master’s: tuition-free places (marks 80%+) and 50% or 25% off (marks 70%+). PhD: funded places with a stipend.': 'Bachelor’s ও Master’s: ৮০%+ নম্বরে টিউশন ফ্রি আসন, ৭০%+ নম্বরে ৫০% বা ২৫% ছাড়। PhD: টিউশন ছাড়া আসন, সঙ্গে ভাতা।',
  // scholarships, by programme
  'Partial tuition waiver for strong applicants of any country. You are considered automatically.': 'যেকোনো দেশের ভালো আবেদনকারীর জন্য আংশিক টিউশন মাফ। আলাদা আবেদন লাগে না।',
  'Full or partial tuition waiver for strong applicants of any country. You are considered automatically.': 'যেকোনো দেশের ভালো আবেদনকারীর জন্য পুরো বা আংশিক টিউশন মাফ। আলাদা আবেদন লাগে না।',
  'Bachelor’s: 2 full waivers shared by all other non-EU countries (average 8.5/10 or higher, English B2). Selection is automatic.': 'Bachelor’s: EU-র বাইরের বাকি সব দেশের জন্য মোট ২টি পুরো টিউশন মাফ (গড় অন্তত ৮.৫/১০, ইংরেজি B2)। আলাদা আবেদন লাগে না।',
  'Tuition-free places (marks 80%+) and 50% or 25% off (marks 70%+).': '৮০%+ নম্বরে টিউশন ফ্রি আসন, ৭০%+ নম্বরে ৫০% বা ২৫% ছাড়।',
  'The 50% waivers are for Master’s only.': '৫০% ছাড় শুধু Master’s-এর জন্য।',
  'The faculty gives a few one-off €1,000 awards. Number and amount come from an older notice.': 'অনুষদ অল্প কয়েকজনকে এককালীন €১,০০০ দেয়। সংখ্যা ও পরিমাণ পুরোনো নোটিশ থেকে।',
  'No award for new non-EU Bachelor’s students found for this programme.': 'EU-র বাইরের নতুন Bachelor’s শিক্ষার্থীদের জন্য এই প্রোগ্রামে স্কলারশিপ পাওয়া যায়নি।',
  'The institute has offered one tuition waiver to a non-EU applicant for this programme. Ask if it runs for 2027.': 'এই প্রোগ্রামে EU-র বাইরের একজনকে টিউশন মাফ দেওয়া হয়েছে। ২০২৭-এও থাকবে কি না জিজ্ঞেস করুন।',
  'The university’s 25–90% waivers are for priority countries. Bangladesh is not on the list.': 'বিশ্ববিদ্যালয়ের ২৫–৯০% ছাড় নির্দিষ্ট কিছু দেশের জন্য। তালিকায় বাংলাদেশ নেই।',
  'Aid is described for Bachelor’s. Ask about this Master’s.': 'সহায়তার কথা Bachelor’s-এর জন্য বলা আছে। এই Master’s-এ আছে কি না জিজ্ঞেস করুন।',
  'The university’s full waiver is for Bachelor’s only.': 'বিশ্ববিদ্যালয়ের পুরো টিউশন মাফ শুধু Bachelor’s-এর জন্য।',
  'Five 100% tuition waivers for the strongest non-EU Master’s applicants, across the whole university.': 'পুরো বিশ্ববিদ্যালয়ে EU-র বাইরের সেরা Master’s আবেদনকারীদের জন্য পাঁচটি ১০০% টিউশন মাফ।',
  '30 funded places through Erasmus Mundus.': 'Erasmus Mundus-এর মাধ্যমে ৩০টি স্কলারশিপ আসন।',
  '90% off the first semester for everyone admitted.': 'ভর্তি হলে সবার প্রথম সেমিস্টারে ৯০% ছাড়।',
  'State-funded PhD places pay no tuition and give a monthly stipend (€1,406 in year 1, €1,628 later). Non-EU students can compete for them.': 'সরকারি অর্থায়নের PhD আসনে টিউশন নেই, সঙ্গে মাসিক ভাতা (প্রথম বছর €১,৪০৬, পরে €১,৬২৮)। EU-র বাইরের শিক্ষার্থীরাও প্রতিযোগিতা করতে পারে।',
  'Ask the university about state-funded PhD places.': 'সরকারি অর্থায়নের PhD আসন আছে কি না বিশ্ববিদ্যালয়কে জিজ্ঞেস করুন।',
  // notes
  'Year 5 costs €6,985': '৫ম বছরে €৬,৯৮৫', 'Year 5 costs €7,950': '৫ম বছরে €৭,৯৫০',
  'Database shows €440, likely a typing error. Ask SMK': 'জাতীয় তালিকায় €৪৪০ লেখা, সম্ভবত ভুল। SMK-কে জিজ্ঞেস করুন',
  'On VU’s site only. Confirm it is taught in English': 'শুধু VU-র ওয়েবসাইটে আছে। ইংরেজিতে পড়ানো হয় কি না নিশ্চিত হোন',
  'Fee not published': 'ফি প্রকাশ করা হয়নি', 'No application fee; 30 funded places': 'আবেদন ফি নেই; ৩০টি স্কলারশিপ আসন', '2027 fee not decided yet': '২০২৭-এর ফি এখনো ঠিক হয়নি',
  'No tuition on a funded place, plus a monthly stipend': 'Funded আসনে টিউশন নেই, সঙ্গে মাসিক ভাতা',
  'Fee is for self-funded study. Funded places pay no tuition': 'এই ফি নিজের খরচে পড়লে। Funded আসনে টিউশন নেই',
  'Fee not published. Ask about funded places': 'ফি প্রকাশ করা হয়নি। Funded আসন আছে কি না জিজ্ঞেস করুন',
  'Check: OMPT may apply': 'OMPT লাগতে পারে, যাচাই করুন',
  // subject areas
  'Arts & design': 'আর্ট ও ডিজাইন', 'Business & economics': 'ব্যবসা ও অর্থনীতি', 'Computing & AI': 'কম্পিউটার ও AI', 'Engineering & building': 'ইঞ্জিনিয়ারিং ও নির্মাণ', 'Health & sport': 'স্বাস্থ্য ও খেলাধুলা', 'Languages, education & media': 'ভাষা, শিক্ষা ও মিডিয়া', 'Law, politics & society': 'আইন, রাজনীতি ও সমাজ', 'Science & environment': 'বিজ্ঞান ও পরিবেশ',
};

export const missing = new Set();
export function tr(s) {
  if (!s) return s;
  if (T[s]) return T[s];
  let m;
  if ((m = s.match(/^(.*?)(?:\. )?(\d+) research topics listed$/))) return `${m[1] ? `${tr(m[1])}। ` : ''}${bnNum(m[2])}টি গবেষণার বিষয় আছে`;
  if ((m = s.match(/^(€[\d,]+) from year (\d)$/))) return `৪র্থ বছর থেকে ${bnNum(m[1])}`.replace('৪র্থ', { 2: '২য়', 3: '৩য়', 4: '৪র্থ', 5: '৫ম' }[m[2]]);
  if (/^€[\d,]+$/.test(s)) return bnNum(s);
  if (s.includes(', ') && s.split(', ').every((x) => T[x])) return s.split(', ').map((x) => T[x]).join(', ');
  const d = dates(s.replace(/\(early: /, '(আগেভাগে: ').replace(/\(spring: /, '(বসন্ত: '));
  if (!/[A-Za-z]/.test(d)) return d;
  if (/^OMPT/.test(s)) return bnNum(s);
  missing.add(s);
  return s;
}

export const page = {
  levels: [['B', 'Bachelor’s'], ['M', 'Master’s'], ['P', 'PhD']],
  crumb: 'লিথুয়ানিয়ার প্রোগ্রাম',
  awards: [
    ['স্কলারশিপ আসন', 'Choreomundus Master’s, Vytautas Magnus University', 'নাচ ও ঐতিহ্য নিয়ে Erasmus Mundus ডিগ্রি, ৩০টি স্কলারশিপ আসন। আবেদন ফি নেই।', '১৫ জানুয়ারি ২০২৭', '2027-01-15'],
    ['১০–৮০%', 'LCC International University', 'Bachelor’s শিক্ষার্থীদের আর্থিক প্রয়োজন দেখে সহায়তা, সঙ্গে মেধা স্কলারশিপ। মোট সর্বোচ্চ ৯০%।', '১৫ ফেব্রুয়ারি ২০২৭ (আগেভাগে)', '2027-02-15'],
    ['১০০%', 'Vilnius University, Master’s', 'EU-র বাইরের সেরা আবেদনকারীদের জন্য পাঁচটি পুরো টিউশন মাফ।', '১ এপ্রিল ২০২৭', '2027-04-01'],
    ['১০০%, ৫০%, ২৫%', 'VILNIUS TECH, Bachelor’s ও Master’s', 'টিউশন ফ্রি আসনে ৮০% বা বেশি নম্বর লাগে। আংশিক ছাড়ে ৭০% বা বেশি।', '২০ এপ্রিল ২০২৭', '2027-04-20'],
    ['সর্বোচ্চ ৫০%', 'ISM University', 'আগে আবেদন করা সেরা প্রার্থীদের জন্য। টেস্ট বা টাস্ক দিয়ে বাছাই।', '৩০ এপ্রিল ২০২৭', '2027-04-30'],
    ['১০০%', 'Mykolas Romeris University, Bachelor’s', 'EU-র বাইরের বাকি সব দেশের জন্য মোট দুটি। গড় অন্তত ৮.৫/১০ এবং ইংরেজি B2 লাগে।', '১ জুন ২০২৭-এর মধ্যে আবেদন', '2027-06-01'],
    ['পুরো বা আংশিক', 'Kaunas University of Technology', 'আলাদা আবেদন লাগে না। পুরো টিউশন মাফ শুধু Master’s-এ; Bachelor’s-এ আংশিক।', 'ভর্তির আবেদনের সঙ্গেই', ''],
    ['৪০% বা ২০%', 'SMK College', 'প্রথম বছরে ৪০% talent award, অথবা business বিষয়ে ২০%। স্কুলের ফলে গড়ে ৮০% লাগে।', '২০ আগস্ট ২০২৭', '2027-08-20'],
    ['টিউশন + ভাতা', 'সরকারি অর্থায়নের PhD', 'টিউশন নেই। প্রথম বছর মাসে €১,৪০৬, পরে €১,৬২৮। EU-র বাইরের আবেদনকারীরাও প্রতিযোগিতা করতে পারেন।', '২০২৭-এর বসন্তে আবেদন শুরু', ''],
  ],
  rules: [
    ['গণিত পরীক্ষা', 'বাংলাদেশে পড়া আবেদনকারীদের অনেক বিশ্ববিদ্যালয়ে OMPT নামের অনলাইন গণিত পরীক্ষা দিতে হয়। VMU-র জন্য ১৫ এপ্রিল ২০২৭-এর মধ্যে। আগে বুক করুন, কারণ কয়েকবারের বেশি দেওয়া যায় না।'],
    ['Study gap', 'Vilnius University শেষ ডিগ্রির পর সর্বোচ্চ পাঁচ বছরের gap মানে। এর বেশি হলে চাকরি দেখিয়ে লাভ হয় না।'],
    ['HSC GPA', 'Klaipėda University, Kauno kolegija ও St. Ignatius of Loyola College-এ অন্তত ৩.৫০ লাগে।'],
    ['আগেই বন্ধ', 'Mykolas Romeris University প্রতি দেশ থেকে সর্বোচ্চ ২০০টি আবেদন নেয়, তারপর বন্ধ। শেষ দিনের অনেক আগে আবেদন করুন।'],
    ['ডিগ্রির মেয়াদ', 'Master’s-এর জন্য Mykolas Romeris ও Klaipėda University বাংলাদেশের চার বছরের Bachelor’s চায়।'],
    ['Residence permit-এর তারিখ', 'ভর্তি হলেই তারিখ শেষ নয়। Klaipėda State College-এ permit-এর আবেদন ১ জুন ২০২৭-এর মধ্যে, আর Klaipėda University-তে biometrics ১৮ জুলাইয়ের মধ্যে চাই।'],
  ],
  faq: [
    ['বাংলাদেশি শিক্ষার্থীরা কি লিথুয়ানিয়ায় স্কলারশিপ পায়?', 'হ্যাঁ, কিছু বিশ্ববিদ্যালয়ে। Vilnius University, VILNIUS TECH, KTU, Mykolas Romeris University, ISM, LCC ও SMK-এর স্কলারশিপে বাংলাদেশিরা প্রতিযোগিতা করতে পারে। পুরো Master’s-এর সরকারি স্কলারশিপে বাংলাদেশ নেই।'],
    ['লিথুয়ানিয়ায় টিউশন ফি কত?', 'বেশিরভাগ Bachelor’s বছরে প্রায় €২,৮০০–৫,০০০ এবং বেশিরভাগ Master’s €৪,৭০০–৬,৫০০। Medicine ও Dentistry বছরে €১২,৮০০–১৫,০০০।'],
    ['গণিত পরীক্ষা দিতে হয় কি?', 'অনেক ক্ষেত্রেই হ্যাঁ। Vilnius University, VILNIUS TECH, VMU, Mykolas Romeris ও Klaipėda University-সহ কয়েকটি বিশ্ববিদ্যালয় বাংলাদেশে পড়া আবেদনকারীদের কাছে OMPT চায়। কোন ধরনের পরীক্ষা ও কত নম্বর লাগবে, তা প্রোগ্রামের ওপর নির্ভর করে।'],
    ['আবেদনের শেষ তারিখ কবে?', 'সেপ্টেম্বর ২০২৭-এর জন্য, যাদের residence permit লাগবে তাদের বেশিরভাগ বিশ্ববিদ্যালয়ে শেষ তারিখ ১ মে থেকে ১ জুন ২০২৭। কিছু কলেজ আগে বন্ধ হয়: Vilniaus kolegija ২৮ ফেব্রুয়ারি, LIK ৩১ মার্চ ২০২৭।'],
  ],
};
