// Bangla for the text that comes with programme rows (scholarship notes, fee notes, rules).
// Dates are translated by rule. A string with no entry stays in English, and the build prints it.
import { tr as ltTr, bnNum } from './lithuania-bn.mjs';
const MON = { January: 'জানুয়ারি', February: 'ফেব্রুয়ারি', March: 'মার্চ', April: 'এপ্রিল', May: 'মে', June: 'জুন', July: 'জুলাই', August: 'আগস্ট', September: 'সেপ্টেম্বর', October: 'অক্টোবর', November: 'নভেম্বর', December: 'ডিসেম্বর' };
const LANG = { English: 'English', French: 'French', Italian: 'Italian', German: 'German', Romanian: 'Romanian' };
const T = {
  'DKK 1,120 (about €150)': 'DKK ১,১২০ (প্রায় €১৫০)', 'DKK 1,500 (about €200)': 'DKK ১,৫০০ (প্রায় €২০০)', 'SEK 900 for the whole application': 'পুরো আবেদনে SEK ৯০০',
  'Danish Government Scholarship: full tuition and DKK 11,225 a month (2026 rate). You are considered automatically.': 'Danish Government Scholarship: পুরো টিউশন ও মাসে DKK ১১,২২৫ (২০২৬-এর হার)। আলাদা আবেদন লাগে না।',
  'Tuition waivers, some with a monthly grant. Considered with your application.': 'টিউশন মওকুফ, কিছুতে মাসিক ভাতাও। ভর্তির আবেদনের সঙ্গেই বিবেচনা করা হয়।',
  'About 15 awards a year: full tuition and DKK 11,500 a month. You are considered automatically.': 'বছরে প্রায় ১৫টি: পুরো টিউশন ও মাসে DKK ১১,৫০০। আলাদা আবেদন লাগে না।',
  'Aalborg has no scholarships for Bachelor’s programmes.': 'Aalborg-এ Bachelor’s-এর জন্য স্কলারশিপ নেই।',
  'Tuition waiver for two years. Send a separate personal statement with your application.': 'দুই বছরের টিউশন মওকুফ। আবেদনের সঙ্গে আলাদা personal statement দিতে হয়।',
  'Full tuition and DKK 8,000 a month. Add a personal statement and tick the scholarship box.': 'পুরো টিউশন ও মাসে DKK ৮,০০০। personal statement দিন আর scholarship-এর ঘরে টিক দিন।',
  'The CBS scholarship is for Master’s only.': 'CBS-এর স্কলারশিপ শুধু Master’s-এর জন্য।',
  'Tuition waiver and DKK 7,800 a month for up to 22 months, on selected Master’s programmes.': 'নির্বাচিত Master’s-এ টিউশন মওকুফ ও মাসে DKK ৭,৮০০, সর্বোচ্চ ২২ মাস।',
  'Three or four awards a year: free tuition and part of your living costs. All admitted Master’s students are considered.': 'বছরে তিন-চারটি: টিউশন ফ্রি ও থাকার খরচের একটা অংশ। ভর্তি পাওয়া সব Master’s শিক্ষার্থীকে বিবেচনা করা হয়।',
  'Danish Government Scholarship at the Vejle campus: full tuition. You are considered with your application.': 'Vejle campus-এ Danish Government Scholarship: পুরো টিউশন। আবেদনের সঙ্গেই বিবেচনা করা হয়।',
  'Danish Government Scholarship at the Sønderborg campus: full tuition. You are considered with your application.': 'Sønderborg campus-এ Danish Government Scholarship: পুরো টিউশন। আবেদনের সঙ্গেই বিবেচনা করা হয়।',
  'Check with SDU': 'SDU-র কাছে জেনে নিন', 'Check with Chalmers': 'Chalmers-এর কাছে জেনে নিন', 'Check the course page': 'কোর্সের পেজ দেখুন', 'With your application': 'ভর্তির আবেদনের সঙ্গেই',
  'Top-up degree: 1.5 years after a diploma': 'Top-up ডিগ্রি: ডিপ্লোমার পর দেড় বছর', 'Academy Profession degree: about 2 years': 'Academy Profession ডিগ্রি: প্রায় ২ বছর',
  'About. Copenhagen charges €10,000 to €17,000 a year.': 'আনুমানিক। Copenhagen-এ টিউশন বছরে €১০,০০০ থেকে €১৭,০০০।',
  'Since 2026/27 Tartu gives no tuition waivers to new non-EU students.': '২০২৬/২৭ থেকে Tartu EU-র বাইরের নতুন শিক্ষার্থীদের টিউশন মওকুফ দেয় না।',
  'TUM waiver scholarship: no tuition for two semesters for high-achieving Master’s students. You can apply again.': 'TUM waiver: ভালো ফলাফলের Master’s শিক্ষার্থীদের দুই সেমিস্টারের টিউশন মাফ। আবারও আবেদন করা যায়।',
  'TUM has waivers for hardship. Ask before you apply.': 'আর্থিক সমস্যায় TUM-এ মওকুফের সুযোগ আছে। আবেদনের আগে জিজ্ঞেস করুন।',
  '€1,500 a semester, plus the semester fee': 'প্রতি সেমিস্টারে €১,৫০০, সঙ্গে semester fee', 'No tuition. You pay a semester fee.': 'টিউশন নেই। semester fee দিতে হয়।',
  'Some electives in German': 'কিছু ঐচ্ছিক বিষয় German-এ', 'Professional Master’s with its own fee': 'পেশাজীবীদের Master’s, ফি আলাদা',
  'Global Excellence Scholarship: 50% or 100% of tuition.': 'Global Excellence Scholarship: টিউশনের ৫০% বা ১০০%।',
  'Global Excellence Scholarship: 50% or 100% of tuition. South Asian graduates have an early date.': 'Global Excellence Scholarship: টিউশনের ৫০% বা ১০০%। দক্ষিণ এশিয়ার গ্র্যাজুয়েটদের শেষ তারিখ আগে।',
  'Global Excellence Scholarship: €2,000 to €5,000 off the first year.': 'Global Excellence Scholarship: প্রথম বছরে €২,০০০ থেকে €৫,০০০ ছাড়।',
  'International merit awards are given with the offer. The science one takes €2,000 off each year.': 'মেধার ভিত্তিতে offer-এর সঙ্গেই দেওয়া হয়। science-এর স্কলারশিপে প্রতি বছর €২,০০০ ছাড়।',
  '20% off tuition for a first-class result (1H1 or equal).': 'first-class ফল (1H1 বা সমান) হলে টিউশনে ২০% ছাড়।',
  'Global Scholarships for 2027 are not open yet.': '২০২৭-এর Global Scholarship এখনো খোলেনি।', 'Merit scholarships: you are considered when you apply.': 'মেধা স্কলারশিপ: আবেদন করলেই বিবেচনা করা হয়।',
  'Regional DSU scholarship: tuition waiver plus money, meals or a room, based on family income. Bangladesh is on the ministry’s 2026/27 list of countries with simpler income papers.': 'আঞ্চলিক DSU স্কলারশিপ: টিউশন মাফ, সঙ্গে টাকা, খাবার বা থাকা। পরিবারের আয় দেখে দেওয়া হয়। আয়ের কাগজ সহজ এমন দেশের ২০২৬/২৭ তালিকায় বাংলাদেশ আছে।',
  'Calls usually open in summer': 'সাধারণত গ্রীষ্মে আবেদন শুরু', 'DSU: summer 2027': 'DSU: ২০২৭-এর গ্রীষ্ম', '2027 call not announced': '২০২৭-এর তারিখ ঘোষণা হয়নি',
  'Polimi scholarship: full tuition, some with up to €10,000 a year. The 2027 call was for applications sent by 1 December 2026. The regional DSU scholarship opens in summer.': 'Polimi স্কলারশিপ: পুরো টিউশন, কিছুতে বছরে €১০,০০০ পর্যন্ত। ২০২৭-এর জন্য ১ ডিসেম্বর ২০২৬-এর মধ্যে আবেদন করতে হয়েছে। আঞ্চলিক DSU গ্রীষ্মে খোলে।',
  'Based on family income': 'পরিবারের আয় অনুযায়ী', 'Private university. Ask for the fee.': 'বেসরকারি বিশ্ববিদ্যালয়। ফি জিজ্ঞেস করুন।', 'Partly in Italian or another language. Ask how much is in English.': 'আংশিক Italian বা অন্য ভাষায়। কতটা English-এ, জিজ্ঞেস করুন।',
  'Flat fee of €930 to €997 for countries on the ministry’s list, which includes Bangladesh (2026/27)': 'মন্ত্রণালয়ের তালিকার দেশের জন্য €৯৩০ থেকে €৯৯৭। ২০২৬/২৭ তালিকায় বাংলাদেশ আছে।',
  'Romanian Government Scholarship: tuition and a monthly grant. For a PhD you can study in English if the doctoral school offers it.': 'Romanian Government Scholarship: টিউশন ও মাসিক ভাতা। doctoral school সুযোগ দিলে PhD English-এ করা যায়।',
  'The Romanian Government Scholarship covers Bachelor’s degrees in Romanian only.': 'Romanian Government Scholarship-এ Bachelor’s শুধু Romanian ভাষায়।', 'The Romanian Government Scholarship covers Master’s degrees in Romanian only.': 'Romanian Government Scholarship-এ Master’s শুধু Romanian ভাষায়।',
  'Set by the university. The official range is €2,000 to €10,000 a year.': 'বিশ্ববিদ্যালয় ঠিক করে। সরকারি হিসাবে বছরে €২,০০০ থেকে €১০,০০০।',
  'The SI Scholarship covers many Swedish Master’s programmes. Check that this one is on its list.': 'সুইডেনের অনেক Master’s-এ SI Scholarship আছে। এই প্রোগ্রাম তাদের তালিকায় আছে কি না দেখুন।',
  'Avancez, IPOET and other Chalmers scholarships cut the tuition fee.': 'Avancez, IPOET-সহ Chalmers-এর কয়েকটি স্কলারশিপে টিউশন কমে।',
  'Axel Adler Scholarship: tuition waiver. Gothenburg must be your first choice.': 'Axel Adler Scholarship: টিউশন মওকুফ। Gothenburg হতে হবে প্রথম পছন্দ।', '15 January 2027 (programme application)': '১৫ জানুয়ারি ২০২৭ (প্রোগ্রামের আবেদন)',
  'Jönköping University scholarships: 10% to 30% of tuition.': 'Jönköping University স্কলারশিপ: টিউশনের ১০% থেকে ৩০%।',
  'KTH Scholarship: full tuition for the whole Master’s. About 9% of applicants were nominated in 2026.': 'KTH Scholarship: পুরো Master’s-এর টিউশন। ২০২৬-এ প্রায় ৯% আবেদনকারী মনোনীত হয়েছিলেন।',
  'LiU International Scholarship: usually 50% off tuition, after you are admitted to your first choice.': 'LiU International Scholarship: প্রথম পছন্দে ভর্তি পাওয়ার পর টিউশনে সাধারণত ৫০% ছাড়।', '1 to 5 April 2027': '১ থেকে ৫ এপ্রিল ২০২৭',
  'Linnaeus scholarship: 50% of tuition.': 'Linnaeus স্কলারশিপ: টিউশনের ৫০%।', 'February 2027 (date not announced)': 'ফেব্রুয়ারি ২০২৭ (তারিখ ঘোষণা হয়নি)', 'March 2027 (check the date)': 'মার্চ ২০২৭ (তারিখ যাচাই করুন)',
  'Lund University Global Scholarship: covers part or all of the tuition for top applicants.': 'Lund University Global Scholarship: সেরা আবেদনকারীদের আংশিক বা পুরো টিউশন।',
  'Stockholm University Scholarship: full tuition waiver for top Master’s applicants.': 'Stockholm University Scholarship: সেরা Master’s আবেদনকারীদের পুরো টিউশন মাফ।',
  'Uppsala University Global Scholarships: full tuition. Your Uppsala programme must be your first choice.': 'Uppsala University Global Scholarships: পুরো টিউশন। Uppsala-র প্রোগ্রাম হতে হবে প্রথম পছন্দ।',
  'Second round: a residence permit may not arrive in time.': 'দ্বিতীয় round: residence permit সময়মতো নাও আসতে পারে।', 'Part-time': 'Part-time', 'Distance course': 'Distance কোর্স',
};
export const missing = new Set();
export function tr(s, lt = false) {
  if (!s) return s;
  if (T[s]) return T[s];
  const d = s.match(/^(\d{1,2}) ([A-Z][a-z]+) (\d{4})(?: at (\d\d):00)?$/);
  if (d && MON[d[2]]) return `${bnNum(d[1])} ${MON[d[2]]} ${bnNum(d[3])}${d[4] ? `, দুপুর ${bnNum(d[4])}টা` : ''}`;
  const l = s.match(/^Language: (\w+) and (\w+)$/);
  if (l) return `ভাষা: ${LANG[l[1]] || l[1]} ও ${LANG[l[2]] || l[2]}`;
  if (/^(SEK )?[€\d,. ]+$/.test(s)) return bnNum(s);
  if (lt) return ltTr(s);
  missing.add(s);
  return s;
}
