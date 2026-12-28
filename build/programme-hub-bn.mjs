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
  "Check with the faculty": "faculty-র কাছে জেনে নিন",
  "Two state schemes come back in 2027: the talent scholarship (€5,000 a year in 2026/27) and the government scholarship. Check that this programme and Bangladesh are on their lists.": "২০২৭-এ দুটি সরকারি স্কিম আবার আসবে: talent scholarship (২০২৬/২৭-এ বছরে €৫,০০০) আর government scholarship। তালিকায় এই প্রোগ্রাম ও বাংলাদেশ আছে কি না দেখুন।",
  "2027 calls not announced": "২০২৭-এর call ঘোষণা হয়নি",
  "2027 call not announced": "২০২৭-এর call ঘোষণা হয়নি",
  "The government scholarship also covers PhD study at public universities. Check that Bangladesh is on the 2027 list.": "সরকারি বিশ্ববিদ্যালয়ের PhD-তেও government scholarship আছে। ২০২৭ তালিকায় বাংলাদেশ আছে কি না দেখুন।",
  "The national portal shows no fee. Confirm it with the faculty.": "জাতীয় পোর্টালে ফি নেই। faculty-র কাছে জেনে নিন।",
  "Bachelor’s and Master’s in one degree.": "Bachelor’s ও Master’s মিলে এক ডিগ্রি।",
  "UCAS fee for Bachelor’s": "Bachelor’s-এ UCAS ফি",
  "UCAS: 13 January 2027, 6 pm UK time": "UCAS: ১৩ জানুয়ারি ২০২৭, UK সময় সন্ধ্যা ৬টা",
  "International awards change every year. Ask us which ones Bangladeshi students can use here.": "বিদেশি শিক্ষার্থীদের স্কলারশিপ প্রতি বছর বদলায়। বাংলাদেশিরা কোনটি পেতে পারেন, আমাদের জিজ্ঞেস করুন।",
  "International Masters Achievement Scholarship: up to £10,000 for the first year.": "International Masters Achievement Scholarship: প্রথম বছরে £১০,০০০ পর্যন্ত।",
  "Check with York": "York-এর কাছে জেনে নিন",
  "Four years: Bachelor’s and Master’s in one degree.": "চার বছর: Bachelor’s ও Master’s মিলে এক ডিগ্রি।",
  "The university’s fee page does not name the year. Confirm the 2027 fee.": "বিশ্ববিদ্যালয়ের ফি পেজে সাল লেখা নেই। ২০২৭-এর ফি নিশ্চিত হোন।",
  "Usually $50 to $125 for each university": "সাধারণত প্রতিটি বিশ্ববিদ্যালয়ে $৫০–$১২৫",
  "Many US universities give merit aid to international Bachelor’s students, and a few meet full need. Check this university’s aid page before you apply.": "অনেক US বিশ্ববিদ্যালয় বিদেশি Bachelor’s শিক্ষার্থীদের মেধার ভিত্তিতে সহায়তা দেয়, অল্প কয়েকটি পুরো প্রয়োজন মেটায়। আবেদনের আগে aid page দেখুন।",
  "Ask the department about teaching and research assistantships. They can cover tuition and pay a stipend.": "teaching ও research assistantship নিয়ে department-কে জিজ্ঞেস করুন। এতে টিউশন মওকুফ ও stipend থাকতে পারে।",
  "Most research PhD places come with tuition cover and a stipend. Confirm it in the offer letter.": "গবেষণার বেশির ভাগ PhD আসনে টিউশন মওকুফ ও stipend থাকে। offer letter-এ নিশ্চিত হোন।",
  "Set by the department": "department ঠিক করে",
  "Usually covered when you are admitted with funding": "funding-সহ ভর্তি হলে সাধারণত দিতে হয় না",
  "Japanese Government (MEXT) Scholarship: tuition, a monthly stipend and flights. Bangladeshi students apply through the Embassy or the university.": "জাপান সরকারের MEXT Scholarship: টিউশন, মাসিক stipend ও বিমানভাড়া। দূতাবাস বা বিশ্ববিদ্যালয়ের মাধ্যমে আবেদন।",
  "2028 call expected in spring 2027": "২০২৮-এর call বসন্ত ২০২৭-এ আসতে পারে",
  "Most schools want at least 150 hours of Japanese study or JLPT N5 before the visa application. Ask the school for its rule.": "বেশির ভাগ স্কুলে ভিসার আগে অন্তত ১৫০ ঘণ্টা Japanese পড়া বা JLPT N5 লাগে। স্কুলের নিয়ম জেনে নিন।",
  "April intake: apply by about October. October intake: by about April.": "এপ্রিল intake: প্রায় অক্টোবরের মধ্যে। অক্টোবর intake: প্রায় এপ্রিলের মধ্যে।",
  "JASSO pays ¥30,000 a month to some language school students. The school nominates you after you arrive.": "JASSO কিছু ভাষা-শিক্ষার্থীকে মাসে ¥৩০,০০০ দেয়। পৌঁছানোর পর স্কুল মনোনয়ন দেয়।",
  "¥535,800 a year is the standard fee at national universities, plus ¥282,000 once on entry. A few charge more.": "জাতীয় বিশ্ববিদ্যালয়ে সাধারণ ফি বছরে ¥৫৩৫,৮০০, ভর্তির সময় একবার ¥২৮২,০০০। কিছুতে বেশি।",
  "Public university. Ask for the fee.": "সরকারি বিশ্ববিদ্যালয়। ফি জিজ্ঞেস করুন।",
  "Bachelor’s applicants must sit the CSCA test.": "Bachelor’s আবেদনকারীদের CSCA পরীক্ষা দিতে হয়।",
  "Chinese Government Scholarship: tuition, housing, insurance and a monthly stipend. Bangladeshi students apply through campuschina.org. University places (Type B) have their own dates.": "Chinese Government Scholarship: টিউশন, থাকা, বীমা ও মাসিক stipend। campuschina.org-এ আবেদন। বিশ্ববিদ্যালয়ের (Type B) তারিখ আলাদা।",
  "10 January 2027 (Embassy route)": "১০ জানুয়ারি ২০২৭ (দূতাবাসের পথে)",
  "Check with the university": "বিশ্ববিদ্যালয়ের কাছে জেনে নিন",
  "Chinese Government Scholarship (Type B) through Xiamen University. A Fujian Provincial scholarship closes 30 April 2027.": "Xiamen University-র মাধ্যমে Chinese Government Scholarship (Type B)। Fujian Provincial স্কলারশিপ বন্ধ ৩০ এপ্রিল ২০২৭।",
  "University scholarships: full tuition for 5%, half for 10% and a quarter for 15% of students. Another 70% get CNY 5,000 on entry.": "বিশ্ববিদ্যালয়ের স্কলারশিপ: ৫% শিক্ষার্থীর পুরো টিউশন, ১০%-এর অর্ধেক, ১৫%-এর চার ভাগের এক ভাগ। আরও ৭০% ভর্তিতে CNY ৫,০০০ পান।",
  "The page does not name the year. Confirm the 2027 fee and dates.": "পেজে সাল লেখা নেই। ২০২৭-এর ফি ও তারিখ নিশ্চিত হোন।",
  "You need a supervisor’s agreement before you apply.": "আবেদনের আগে supervisor-এর সম্মতি লাগে।",
  "Most of these need a supervisor’s agreement first.": "বেশির ভাগে আগে supervisor-এর সম্মতি লাগে।",
  "KAIST Scholarship: full tuition, health insurance and a monthly stipend. KAIST says 94% of its international students get it. Tick it in the application.": "KAIST Scholarship: পুরো টিউশন, স্বাস্থ্যবীমা ও মাসিক stipend। KAIST বলছে তাদের ৯৪% বিদেশি শিক্ষার্থী এটি পান। আবেদনেই টিক দিন।",
  "With the application": "আবেদনের সঙ্গে",
  "Global Korea Scholarship (GKS) for Bachelor’s: Bangladesh had 3 Embassy places in the last round.": "Bachelor’s-এর Global Korea Scholarship (GKS): গত round-এ বাংলাদেশের জন্য Embassy-তে ৩টি আসন ছিল।",
  "Next round expected September 2027": "পরের round সেপ্টেম্বর ২০২৭ হতে পারে",
  "Most graduate students at POSTECH work as research assistants. Ask the department about support.": "POSTECH-এর বেশির ভাগ graduate শিক্ষার্থী research assistant হিসেবে কাজ করেন। department-কে জিজ্ঞেস করুন।",
  "Global Korea Scholarship (GKS): tuition, flights, a monthly stipend and a year of Korean. For Bangladeshi students, through the Embassy or the university.": "Global Korea Scholarship (GKS): টিউশন, বিমানভাড়া, মাসিক stipend ও এক বছরের Korean ভাষা। Embassy বা বিশ্ববিদ্যালয়ের মাধ্যমে।",
  "February to March 2027 (check the notice)": "ফেব্রুয়ারি থেকে মার্চ ২০২৭ (নোটিশ দেখুন)",
  "IELTS 5.5 cuts 70% of the first semester’s tuition, and IELTS 6.5 cuts all of it. After that, good grades cut 30% to 100%.": "IELTS 5.5 হলে প্রথম সেমিস্টারের টিউশনে ৭০% ছাড়, 6.5 হলে পুরোটা। এরপর ভালো ফলে ৩০%–১০০% ছাড়।",
  "Automatic": "আলাদা আবেদন লাগে না",
  "Scholarships cut the first semester’s tuition, depending on your language score. Good grades earn more later.": "ভাষার স্কোর অনুযায়ী প্রথম সেমিস্টারে ছাড়। পরে ভালো ফলে আরও।",
  "The listed tuition already includes a 30% cut.": "তালিকার ফি-তে ৩০% ছাড় ধরা আছে।",
  "SolBridge gives tuition scholarships on entry and for grades. Ask for the current percentages.": "SolBridge ভর্তিতে ও ফলাফলে টিউশনে ছাড় দেয়। এখনকার হার জেনে নিন।",
  "The campus has its own scholarships. Ask which ones are open to Bangladeshi students.": "ক্যাম্পাসের নিজস্ব স্কলারশিপ আছে। বাংলাদেশিরা কোনটি পেতে পারেন, জিজ্ঞেস করুন।",
  "A US degree, earned in Korea.": "কোরিয়ায় পড়ে US ডিগ্রি।",
  "A Belgian degree, earned in Korea.": "কোরিয়ায় পড়ে Belgian ডিগ্রি।",
  "Covered by the KAIST Scholarship if you win it": "KAIST Scholarship পেলে দিতে হয় না",
  "Not every department offers every degree. Check the department page.": "সব department-এ সব ডিগ্রি নেই। department-এর পেজ দেখুন।",
  "Rolling. Apply 3 to 4 months early for the visa.": "সারা বছর। ভিসার জন্য ৩–৪ মাস আগে আবেদন করুন।",
  "The Malaysia International Scholarship (Master’s and PhD) covers tuition and a monthly allowance. The next call has no date yet.": "Malaysia International Scholarship (Master’s ও PhD): টিউশন ও মাসিক ভাতা। পরের call-এর তারিখ আসেনি।",
  "Nottingham Malaysia has merit scholarships for international students. Ask what your grades can get.": "Nottingham Malaysia-য় মেধা স্কলারশিপ আছে। আপনার ফলে কত পাওয়া যায়, জিজ্ঞেস করুন।",
  "UTM opens its own awards, such as UTM ASCEND, from time to time. Ask for the current list.": "UTM মাঝে মাঝে নিজস্ব স্কলারশিপ দেয়, যেমন UTM ASCEND। এখনকার তালিকা জেনে নিন।",
  "MMU has merit scholarships for some international students. Ask what your grades can get.": "MMU-তে কিছু বিদেশি শিক্ষার্থীর জন্য মেধা স্কলারশিপ আছে। আপনার ফলে কত পাওয়া যায়, জিজ্ঞেস করুন।",
};
// Sentences that differ only in numbers and months (Japanese language schools, fee notes).
const months = (t) => t.replace(/[A-Z][a-z]+/g, (m) => MON[m] || m).replace(/ and /g, ' ও ');
const RULES = [
  [/^\$([\d,]+) a year, latest published out-of-state rate$/, (m) => `বছরে $${m[1]}, সর্বশেষ প্রকাশিত out-of-state হার`],
  [/^¥([\d,]+) in total for ([\d.]+) (years?|months), with entry fees$/, (m) => `${m[2]} ${m[3] === 'months' ? 'মাসে' : 'বছরে'} মোট ¥${m[1]}, ভর্তি ফিসহ`],
  [/^(CNY|KRW) ([\d,]+) for the whole programme$/, (m) => `পুরো প্রোগ্রামে ${m[1]} ${m[2]}`],
  [/^(CNY |KRW |\$)([\d,]+) a semester$/, (m) => `প্রতি সেমিস্টারে ${m[1]}${m[2]}`],
  [/^KRW ([\d,]+) a semester after a (\d+)% cut$/, (m) => `${m[2]}% ছাড়ের পর প্রতি সেমিস্টারে KRW ${m[1]}`],
  [/^Tuition is the (\d+) rate and may rise\.$/, (m) => `টিউশন ${m[1]}-এর হার, বাড়তে পারে।`],
  [/^Based on (\d+) tuition\. It may change for (\d+)\.$/, (m) => `${m[1]}-এর টিউশন ধরে। ${m[2]}-এ বদলাতে পারে।`],
  [/^\$([\d,]+) a semester, plus \$([\d,]+) for each short term\. The table says \$([\d,]+) a year\.$/, (m) => `প্রতি সেমিস্টারে $${m[1]}, প্রতিটি short term-এ আরও $${m[2]}। তালিকায় বছরে $${m[3]}।`],
  [/^\$([\d,]+) for the whole programme, before one-off fees\. The yearly figure assumes ([\d.]+) years\.$/, (m) => `পুরো প্রোগ্রামে $${m[1]}, এককালীন ফি আলাদা। বছরের হিসাব ${m[2]} বছর ধরে।`],
  [/^RM ?([\d,]+) for ([\d.]+) (years|semesters)$/, (m) => `${m[2]} ${m[3] === 'years' ? 'বছরে' : 'সেমিস্টারে'} RM ${m[1]}`],
  [/^RM ?([\d,]+) \(fixed for the whole programme if you start in (\d+)\)$/, (m) => `RM ${m[1]} (${m[2]}-এ শুরু করলে পুরো প্রোগ্রামে একই)`],
  [/^RM ?([\d,]+) a year \((\d+) rate\)$/, (m) => `বছরে RM ${m[1]} (${m[2]}-এর হার)`],
  [/^Also needs HSK Level (\d)\.?$/, (m) => `HSK Level ${m[1]}-ও লাগে।`],
];
function byRule(s) {
  for (const [re, f] of RULES) { const m = s.match(re); if (m) return bnNum(f(m)); }
  if (!/^Starts in /.test(s)) return '';
  const out = [];
  let r = s.replace(/^Starts in ([^.]+)\.\s*/, (_, t) => { out.push(`শুরু: ${months(t)}।`); return ''; })
    .replace(/^JLPT (\d+): ([\d,]+) passes from ([\d,]+) sittings \(([^)]*)\)\.\s*/, (_, y, p, n, l) => { out.push(`JLPT ${bnNum(y)}: ${bnNum(n)} জন পরীক্ষা দিয়ে ${bnNum(p)} জন পাস (${l})।`); return ''; })
    .replace(/^(\d+) students? from Bangladesh in the latest count\.\s*/, (_, n) => { out.push(`সর্বশেষ হিসাবে বাংলাদেশি শিক্ষার্থী ${bnNum(n)} জন।`); return ''; })
    .replace(/^Taught fully in English\.\s*/, () => { out.push('পুরোটাই English-এ।'); return ''; })
    .replace(/^Some teaching in Japanese\.\s*/, () => { out.push('কিছু পড়ানো Japanese-এ।'); return ''; });
  return r ? '' : out.join(' ');
}
export const missing = new Set();
export function tr(s, lt = false) {
  if (!s) return s;
  if (T[s]) return T[s];
  const d = s.match(/^(\d{1,2}) ([A-Z][a-z]+) (\d{4})(?: at (\d\d):00)?$/);
  if (d && MON[d[2]]) return `${bnNum(d[1])} ${MON[d[2]]} ${bnNum(d[3])}${d[4] ? `, দুপুর ${bnNum(d[4])}টা` : ''}`;
  const l = s.match(/^Language: (\w+) and (\w+)$/);
  if (l) return `ভাষা: ${LANG[l[1]] || l[1]} ও ${LANG[l[2]] || l[2]}`;
  if (/^(SEK |CNY |RMB |KRW |RM ?)?[€£$¥\d,. ]+$/.test(s)) return bnNum(s);
  const r = byRule(s);
  if (r) return r;
  if (lt) return ltTr(s);
  missing.add(s);
  return s;
}
