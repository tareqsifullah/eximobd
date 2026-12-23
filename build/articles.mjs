// Practical guides (English + Bangla). In html, "@/" becomes the path to the site root.
// Every dated or numeric claim has a source in `src`. Re-check before changing ART_DATE.
export const ART_DATE = '2026-12-24';
const p = (...t) => t.map((x) => `<p>${x}</p>`).join('');
const ul = (...t) => `<ul class="ticks">${t.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const ol = (...t) => `<ol class="art-ol">${t.map((x) => `<li>${x}</li>`).join('')}</ol>`;
const tb = (heads, rows) => `<div class="tbl-wrap"><table class="tbl art-tbl"><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td data-l="${heads[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const a = (h, t) => `<a href="@/${h}">${t}</a>`;
const x = (h, t) => `<a href="${h}" target="_blank" rel="noopener">${t}</a>`;

const S = {
  wir: ['WorkinRomania: work visas', 'https://workinromania.gov.ro/workinro/default/vize-si-sedere?lang=en'],
  epa: ['EP Advisory: Romania’s 2026 reform', 'https://ep-advisory.com/blog/jobs-in-romania-for-foreigners/'],
  itamb: ['Italian ambassador’s interview, September 2026', 'https://ambdhaka.esteri.it/en/news/dall_ambasciata/2026/09/interview-with-the-italian-ambassador-to-bangladesh-antonio-alessandro-with-kaler-kantho/'],
  itemb: ['Italian Embassy Dhaka: work visa notice', 'https://ambdhaka.esteri.it/en/news/dall_ambasciata/2024/10/important-news-for-work-visa-applicants/'],
  flussi: ['Italian Interior Ministry: Decreto Flussi 2027', 'https://www.interno.gov.it/it/notizie/decreto-flussi-2027-dal-23-ottobre-precompilazione-domande'],
  vasca: ['Studio Vasca: 2027 click days and quotas', 'https://www.studiovascasrl.it/decreto-flussi-2027-precompilazione-click-day/'],
  pt: ['Europe Simple: Portugal from Bangladesh', 'https://europesimple.com/portugal/en/from/bangladesh/'],
  hu: ['CMS: Hungary stops guest-worker permits', 'https://cms.law/en/hun/legal-updates/Hungary-stops-guest-worker-residence-permits-what-does-this-mean-for-employers'],
  pl: ['Warmian-Masurian Voivodeship: work permits', 'https://www.gov.pl/web/uw-warminsko-mazurski/cudzoziemcy---zezwolenia-na-prace'],
  bmet: ['UA Visa BD: BMET card, documents and fees', 'https://uavisa-bd.com/library/official-requirements/bmet-clearance'],
  bmetd: ['UA Visa BD: clearance delays, September 2026', 'https://uavisa-bd.com/library/updates/bmet-clearance-europe-visa-holders-september-2026'],
  oep: ['Overseas Employment Platform', 'https://employee.oep.gov.bd'],
  ivac: ['Indian Visa Application Centre', 'https://www.ivacbd.com/For-Bangladeshi--1339649634?ln=en'],
  fin: ['Finland abroad: residence permits', 'https://finlandabroad.fi/web/bgd/residence-permits-to-finland'],
  at: ['Austrian Embassy New Delhi', 'https://www.bmeia.gv.at/en/austrian-embassy-new-delhi/'],
  eeas: ['EU Delegation: who handles visas in Dhaka', 'https://www.eeas.europa.eu/bangladesh/travel-study_en'],
  code: ['EU Visa Code', 'https://eur-lex.europa.eu/eli/reg/2009/810/oj'],
  sd: ['SchengenDoc: refusals in Bangladesh', 'https://schengendoc.com/schengen-visa-from-bangladesh'],
  app: ['Hellosafe: appeal deadlines', 'http://hellosafe.com/schengen-visa/appeal'],
  se: ['University Admissions Sweden: Bangladesh', 'https://www.universityadmissions.se/en/apply-to-masters/provide-application-documents-masters/country-instructions/bangladesh/'],
  see: ['University Admissions Sweden: English', 'https://www.universityadmissions.se/en/entry-requirements/english-language-requirements/'],
  deb: ['University of Debrecen: scholarship FAQ', 'https://edu.unideb.hu/p/faq-stipendium-hungaricum-scholarship'],
  bge: ['Budapest University of Economics and Business', 'https://www.uni-bge.hu/en/stipendium-hungaricum-and-diaspora-scholarships'],
};

export const articles = [
  {
    slug: 'check-european-work-permit', topic: 'work', src: ['wir', 'epa', 'itamb', 'itemb', 'pl', 'pt', 'hu'],
    rel: ['bmet-clearance-europe', 'italy-decreto-flussi-2027'], see: ['countries/romania.html', 'countries/poland.html', 'europe.html'],
    en: {
      title: 'Is Your European Work Permit Real? How to Check It', h1: 'Is your European work permit <em>real?</em>', short: 'Check a European work permit',
      desc: 'How Bangladeshi workers can check a work permit from Romania, Poland, Italy, Portugal, Malta or Hungary before paying an agent.',
      lede: 'A printed permit proves nothing. Check the country, the employer and the issuing office, in that order, before you pay.',
      answer: 'Most European countries have no public website where you type in a permit number. The reliable check is to confirm with the office that issued it, and to confirm the employer through a contact you found yourself. If an agent refuses to give you the permit number and the employer’s registration number, stop.',
      sections: [
        ['Three checks, in this order', ol(
          '<strong>Is the route open?</strong> A perfect-looking permit for a closed route is fake. Hungary, for example, stopped new guest-worker permits on 6 June 2026. See ' + a('europe.html', 'which countries are open now') + '.',
          '<strong>Is the employer real, and do they know you?</strong> Find the company in that country’s official business register. Call or email using contact details from the register or the company’s own website, never the ones on the offer letter. Ask if they are hiring you by name.',
          '<strong>Did the authority issue this permit?</strong> Ask for the permit or application number and the name of the office. Contact that office, or ask the employer to send you confirmation from it.')],
        ['Country by country', tb(['Country', 'What a genuine case looks like', 'Warning sign'], [
          ['Romania', 'Since 8 August 2026 there is no separate employer work permit for new hires. The employer or an authorised agency files one application on WorkinRomania.gov.ro. You then apply for a D/AM1 or D/AM2 visa.', 'A new “aviz de muncă” or IGI work permit for an application made after the change'],
          ['Poland', 'The employer applies online and the voivode (provincial office) issues the permit. We found no official public number check, so confirm with the office named on it.', 'A “verification website” that does not end in .gov.pl'],
          ['Italy', 'The employer applies for the nulla osta through the immigration desk (Sportello Unico). The embassy issues a visa on that authorisation.', 'Anyone selling a nulla osta, or offering an old one from before October 2024'],
          ['Portugal', 'The company itself asks the embassy in New Delhi for your appointment. The embassy rejects requests from intermediaries.', 'A “job-seeker visa”. It is not available'],
          ['Malta', 'The employer applies to Identità for a single permit. An approval in principle is not yet a visa.', 'An approval letter with an employer you cannot reach'],
          ['Hungary', 'New guest-worker permits have stopped.', 'Any factory, warehouse or driving job offered now'],
        ])],
        ['What a forged permit often gets wrong', ul(
          'Your name or passport number is spelled differently from your passport.',
          'The job, salary or city differs between the permit and the contract.',
          'The email address is Gmail, Yahoo or a misspelled company domain.',
          'It arrived within days, before you signed a contract or sent documents.',
          'You must pay today because “the quota is closing”.')],
        ['If you have already paid', p('Stop paying. Keep the receipts, bank or bKash records, chats and the agent’s passport copy or visiting card. Do not hand over your original passport. Report it to BMET or your District Employment and Manpower Office, and to the police if money was taken by fraud.', 'You can also ' + a('contact.html#book', 'send us the papers') + '. We will tell you what we can and cannot confirm.')],
      ],
      faq: [
        ['Can I check a Romanian work permit online by number?', 'No public page for this was found. Since August 2026, check that the agency or employer appears in the registers on WorkinRomania.gov.ro, and that your visa application goes through the Romanian eViza portal and a consulate.'],
        ['The agent says the permit is confidential. Is that normal?', 'No. You are the person named on it. You need its details for the visa and for BMET clearance.'],
        ['Does a genuine permit guarantee a visa?', 'No. The embassy decides the visa separately and can refuse it.'],
      ],
    },
    bn: {
      title: 'ইউরোপের ওয়ার্ক পারমিট আসল না নকল? যাচাইয়ের উপায়', h1: 'ইউরোপের ওয়ার্ক পারমিট <em>আসল তো?</em>', short: 'ইউরোপের ওয়ার্ক পারমিট যাচাই',
      desc: 'রোমানিয়া, পোল্যান্ড, ইতালি, পর্তুগাল, মাল্টা ও হাঙ্গেরির ওয়ার্ক পারমিট আসল কি না, এজেন্টকে টাকা দেওয়ার আগে যেভাবে যাচাই করবেন।',
      lede: 'ছাপানো পারমিট কোনো প্রমাণ নয়। টাকা দেওয়ার আগে পরপর তিনটি জিনিস যাচাই করুন: দেশ, নিয়োগকর্তা, আর যে অফিস পারমিট দিয়েছে।',
      answer: 'ইউরোপের বেশিরভাগ দেশে এমন কোনো উন্মুক্ত ওয়েবসাইট নেই যেখানে পারমিট নম্বর লিখলেই ফল পাওয়া যায়। নির্ভরযোগ্য উপায় হলো পারমিট ইস্যুকারী অফিসে নিশ্চিত হওয়া, আর নিজে খুঁজে বের করা নম্বরে নিয়োগকর্তার সঙ্গে কথা বলা। এজেন্ট পারমিট নম্বর ও কোম্পানির নিবন্ধন নম্বর দিতে না চাইলে সেখানেই থামুন।',
      sections: [
        ['পরপর তিনটি যাচাই', ol(
          '<strong>পথটি কি খোলা?</strong> বন্ধ পথের পারমিট দেখতে যত নিখুঁতই হোক, তা নকল। যেমন হাঙ্গেরি ৬ জুন ২০২৬ থেকে নতুন গেস্ট ওয়ার্কার পারমিট বন্ধ করেছে। দেখুন ' + a('bn/europe.html', 'কোন দেশ এখন খোলা') + '।',
          '<strong>নিয়োগকর্তা কি আসল, আর আপনাকে চেনেন?</strong> সেই দেশের সরকারি কোম্পানি রেজিস্টারে প্রতিষ্ঠানটি খুঁজুন। অফার লেটারের নম্বরে নয়, রেজিস্টার বা কোম্পানির নিজের ওয়েবসাইটের নম্বরে যোগাযোগ করুন। আপনার নাম বলে জিজ্ঞাসা করুন, তারা সত্যিই আপনাকে নিচ্ছেন কি না।',
          '<strong>কর্তৃপক্ষ কি এই পারমিট দিয়েছে?</strong> পারমিট বা আবেদনের নম্বর ও অফিসের নাম চান। সেই অফিসে যোগাযোগ করুন, অথবা নিয়োগকর্তাকে সেখান থেকে লিখিত নিশ্চয়তা পাঠাতে বলুন।')],
        ['কোন দেশে কী দেখবেন', tb(['দেশ', 'আসল হলে যেমন হয়', 'বিপদের লক্ষণ'], [
          ['রোমানিয়া', '৮ আগস্ট ২০২৬ থেকে নতুন কর্মীর জন্য আলাদা ওয়ার্ক পারমিট আর নেই। নিয়োগকর্তা বা অনুমোদিত এজেন্সি WorkinRomania.gov.ro-তে একটিই আবেদন করে। এরপর আপনি D/AM1 বা D/AM2 ভিসার আবেদন করেন।', 'নিয়ম বদলের পরের আবেদনে নতুন “aviz de muncă” বা IGI ওয়ার্ক পারমিট'],
          ['পোল্যান্ড', 'নিয়োগকর্তা অনলাইনে আবেদন করেন, পারমিট দেয় প্রাদেশিক অফিস (voivode)। নম্বর দিয়ে যাচাইয়ের কোনো সরকারি উন্মুক্ত পেজ আমরা পাইনি, তাই পারমিটে লেখা অফিসেই নিশ্চিত হোন।', 'এমন “যাচাই ওয়েবসাইট” যার শেষে .gov.pl নেই'],
          ['ইতালি', 'নিয়োগকর্তা ইমিগ্রেশন ডেস্কে (Sportello Unico) নুল্লা ওস্তার আবেদন করেন। সেই অনুমোদনের ভিত্তিতে দূতাবাস ভিসা দেয়।', 'কেউ নুল্লা ওস্তা বিক্রি করছেন, বা অক্টোবর ২০২৪-এর আগের পুরোনোটি দিচ্ছেন'],
          ['পর্তুগাল', 'কোম্পানি নিজে নয়াদিল্লির দূতাবাসে আপনার অ্যাপয়েন্টমেন্ট চায়। মধ্যস্থতাকারীর অনুরোধ দূতাবাস বাতিল করে।', '“জব-সিকার ভিসা”। এটি এখন পাওয়া যায় না'],
          ['মাল্টা', 'নিয়োগকর্তা Identità-তে সিঙ্গেল পারমিটের আবেদন করেন। প্রাথমিক অনুমোদন মানেই ভিসা নয়।', 'অনুমোদনপত্র আছে, কিন্তু নিয়োগকর্তার সঙ্গে যোগাযোগ করা যায় না'],
          ['হাঙ্গেরি', 'নতুন গেস্ট ওয়ার্কার পারমিট বন্ধ।', 'এখন কারখানা, গুদাম বা ড্রাইভারের যেকোনো অফার'],
        ])],
        ['নকল পারমিটে যেসব ভুল থাকে', ul(
          'আপনার নাম বা পাসপোর্ট নম্বর পাসপোর্টের সঙ্গে মেলে না।',
          'পারমিট আর চুক্তিতে কাজ, বেতন বা শহর আলাদা।',
          'ইমেইল ঠিকানা Gmail বা Yahoo, অথবা কোম্পানির নামের বানান ভুল।',
          'চুক্তি সই বা কাগজ পাঠানোর আগেই, কয়েক দিনের মধ্যে পারমিট চলে এসেছে।',
          '“কোটা শেষ হয়ে যাচ্ছে” বলে আজই টাকা চাওয়া হচ্ছে।')],
        ['টাকা দিয়ে ফেললে কী করবেন', p('আর টাকা দেবেন না। রসিদ, ব্যাংক বা বিকাশের রেকর্ড, চ্যাট এবং এজেন্টের পরিচয়ের কাগজ রেখে দিন। মূল পাসপোর্ট হাতছাড়া করবেন না। BMET বা আপনার জেলা কর্মসংস্থান ও জনশক্তি অফিসে অভিযোগ করুন, আর প্রতারণা হলে পুলিশেও জানান।', 'চাইলে ' + a('bn/contact.html#book', 'কাগজগুলো আমাদের পাঠান') + '। কোনটি নিশ্চিত করা যায় আর কোনটি যায় না, আমরা সোজাসুজি জানাব।')],
      ],
      faq: [
        ['রোমানিয়ার ওয়ার্ক পারমিট কি নম্বর দিয়ে অনলাইনে যাচাই করা যায়?', 'এমন কোনো উন্মুক্ত পেজ পাওয়া যায়নি। আগস্ট ২০২৬ থেকে দেখুন এজেন্সি বা নিয়োগকর্তা WorkinRomania.gov.ro-এর রেজিস্টারে আছে কি না, আর ভিসার আবেদন রোমানিয়ার eViza পোর্টাল ও কনস্যুলেটের মাধ্যমে হচ্ছে কি না।'],
        ['এজেন্ট বলছেন পারমিট গোপনীয়। এটা কি স্বাভাবিক?', 'না। পারমিট আপনার নামেই। ভিসা ও BMET ছাড়পত্রের জন্য এর তথ্য আপনার লাগবেই।'],
        ['আসল পারমিট থাকলে কি ভিসা নিশ্চিত?', 'না। ভিসার সিদ্ধান্ত দূতাবাস আলাদাভাবে নেয় এবং প্রত্যাখ্যানও করতে পারে।'],
      ],
    },
  },
  {
    slug: 'bmet-clearance-europe', topic: 'work', src: ['bmet', 'bmetd', 'oep'],
    rel: ['check-european-work-permit', 'india-double-entry-visa-new-delhi'], see: ['work-abroad.html', 'visas/work.html', 'europe.html'],
    en: {
      title: 'BMET Clearance for Europe: Documents, Fee and Steps', h1: 'BMET clearance <em>for Europe.</em>', short: 'BMET clearance for Europe',
      desc: 'BMET smart card for a European work visa: who needs it, documents, the reported Tk 5,500 welfare fee, steps, and why some files are delayed.',
      lede: 'Your visa gets you into Europe. BMET clearance gets you out of Bangladesh legally. Plan for both before you book a flight.',
      answer: 'Everyone leaving Bangladesh for a job needs BMET emigration clearance on a smart card. It comes after the work permit and visa. The card itself is reported to be free; the Wage Earners’ Welfare Board fee is reported as Tk 5,500 since 1 October 2026. Students and tourists do not need it.',
      sections: [
        ['The steps', ol(
          '<strong>Medical test</strong> at a BMET-approved centre. You can do this while the visa is being processed.',
          '<strong>Online registration</strong> at ' + x('https://employee.oep.gov.bd', 'employee.oep.gov.bd') + ' with your NID and phone. This can also be done early.',
          '<strong>Pre-departure orientation</strong>, three days at a Technical Training Centre or district office. Keep the certificate.',
          '<strong>Office visit</strong> with original papers, photo and fingerprints, at your District Employment and Manpower Office (DEMO) or BMET in Kakrail, Dhaka.',
          '<strong>Pay the welfare fee</strong> through the official channel only and keep the receipt.',
          '<strong>Collect the smart card</strong> and check that your name, passport number, country and employer are right.')],
        ['Documents to prepare', ul('Passport with the work visa', 'National ID card and a copy', 'Work permit or the approval behind your visa', 'Signed employment contract that matches the permit', 'Medical fitness certificate', 'Orientation certificate and registration confirmation', 'Photographs', 'If an agency recruited you: its RL number and your written agreement') + p('Offices can ask for more, such as an attested demand letter. Ask your office for the current list for your country.')],
        ['Why some European files get stuck', p('In September 2026, workers holding visas for Serbia, North Macedonia and Moldova said publicly that their clearance was delayed by extra approval and demand-letter attestation. The minister denied that visa holders were being held back. Extra approval was also reported when more than five workers go to one company.', 'A visa has fixed dates, so a slow clearance can make it expire before you fly. Before you resign from your job or borrow money, ask the BMET office two questions: is my destination being cleared now, and does my employer’s demand letter need attestation?')],
        ['Costs to expect', tb(['Item', 'Amount', 'Note'], [
          ['Smart card', 'Free', 'An earlier Tk 500 charge is reported to be abolished'],
          ['Welfare Board fee', 'Tk 5,500', 'Reported from 1 October 2026; previously Tk 3,500'],
          ['Medical test', 'Centre’s rate', 'Ask for a receipt'],
          ['Insurance', 'As set by the Board', 'Confirm the current premium'],
        ]) + p('These amounts come from a specialist guide citing a ministry circular, not from a page we could open on the BMET site. Confirm them at the office. Nobody can speed up the card for a “fast-track” payment.')],
      ],
      faq: [
        ['Do students need BMET clearance?', 'No. The overseas employment law covers people leaving for work, not students, trainees or tourists. If you later leave Bangladesh for a job, it applies.'],
        ['Can I fly with a work visa but no BMET card?', 'Leaving for work without clearance breaks the 2013 law, and you can be stopped at the airport. You also lose the insurance and welfare cover.'],
        ['How long does it take?', 'There is no fixed official time that we could find. Ask your office on the first day, and book travel only when the card is in your hand.'],
      ],
    },
    bn: {
      title: 'ইউরোপের জন্য BMET ছাড়পত্র: কাগজ, ফি ও ধাপ', h1: 'ইউরোপের জন্য <em>BMET ছাড়পত্র।</em>', short: 'ইউরোপের জন্য BMET ছাড়পত্র',
      desc: 'ইউরোপের কাজের ভিসার পর BMET স্মার্ট কার্ড: কার লাগে, কী কী কাগজ, কল্যাণ ফি কত, ধাপগুলো কী এবং কেন কিছু ফাইল আটকে যায়।',
      lede: 'ভিসা আপনাকে ইউরোপে ঢুকতে দেয়, আর BMET ছাড়পত্র বৈধভাবে বাংলাদেশ থেকে বের হতে দেয়। টিকিট কাটার আগে দুটোরই পরিকল্পনা করুন।',
      answer: 'চাকরি নিয়ে বিদেশে গেলে সবারই স্মার্ট কার্ডে BMET-এর বহির্গমন ছাড়পত্র লাগে। এটি হয় ওয়ার্ক পারমিট ও ভিসার পরে। জানা গেছে কার্ডটি বিনামূল্যে, আর ১ অক্টোবর ২০২৬ থেকে ওয়েজ আর্নার্স কল্যাণ বোর্ডের ফি ৫,৫০০ টাকা। শিক্ষার্থী ও পর্যটকদের এটি লাগে না।',
      sections: [
        ['ধাপগুলো', ol(
          '<strong>মেডিকেল পরীক্ষা</strong>, BMET-অনুমোদিত কেন্দ্রে। ভিসা প্রক্রিয়া চলার সময়ই করা যায়।',
          '<strong>অনলাইন নিবন্ধন</strong> ' + x('https://employee.oep.gov.bd', 'employee.oep.gov.bd') + '-এ, NID ও ফোন নম্বর দিয়ে। এটিও আগে করে রাখা যায়।',
          '<strong>প্রি-ডিপারচার ওরিয়েন্টেশন</strong>, কারিগরি প্রশিক্ষণ কেন্দ্র বা জেলা অফিসে তিন দিন। সনদটি রেখে দিন।',
          '<strong>অফিসে হাজিরা</strong>: মূল কাগজ, ছবি ও আঙুলের ছাপ। জেলা কর্মসংস্থান ও জনশক্তি অফিস (DEMO) বা ঢাকার কাকরাইলে BMET।',
          '<strong>কল্যাণ ফি</strong> শুধু সরকারি মাধ্যমে দিন এবং রসিদ রাখুন।',
          '<strong>স্মার্ট কার্ড নিন</strong> এবং নাম, পাসপোর্ট নম্বর, দেশ ও নিয়োগকর্তার নাম মিলিয়ে দেখুন।')],
        ['যেসব কাগজ লাগবে', ul('কাজের ভিসাসহ পাসপোর্ট', 'জাতীয় পরিচয়পত্র ও ফটোকপি', 'ওয়ার্ক পারমিট বা ভিসার ভিত্তি যে অনুমোদন', 'পারমিটের সঙ্গে মেলে এমন স্বাক্ষরিত চুক্তিপত্র', 'মেডিকেল ফিটনেস সনদ', 'ওরিয়েন্টেশনের সনদ ও নিবন্ধনের প্রমাণ', 'ছবি', 'এজেন্সির মাধ্যমে গেলে তার RL নম্বর ও লিখিত চুক্তি') + p('অফিস আরও কাগজ চাইতে পারে, যেমন সত্যায়িত ডিমান্ড লেটার। আপনার দেশের জন্য বর্তমান তালিকা অফিস থেকে জেনে নিন।')],
        ['ইউরোপের কিছু ফাইল কেন আটকে যায়', p('২০২৬ সালের সেপ্টেম্বরে সার্বিয়া, উত্তর মেসিডোনিয়া ও মলদোভার ভিসাধারী কর্মীরা জানান, বাড়তি অনুমোদন ও ডিমান্ড লেটার সত্যায়নের কারণে তাঁদের ছাড়পত্র দেরি হচ্ছে। ভিসাধারীদের আটকে রাখার অভিযোগ মন্ত্রী অস্বীকার করেছেন। একই কোম্পানিতে পাঁচজনের বেশি কর্মী গেলেও বাড়তি অনুমোদন লাগার খবর আছে।', 'ভিসার মেয়াদ নির্দিষ্ট, তাই ছাড়পত্র দেরি হলে যাত্রার আগেই ভিসা শেষ হয়ে যেতে পারে। চাকরি ছাড়া বা ঋণ নেওয়ার আগে BMET অফিসে দুটি প্রশ্ন করুন: আমার গন্তব্য দেশের ছাড়পত্র এখন দেওয়া হচ্ছে কি? আমার নিয়োগকর্তার ডিমান্ড লেটার সত্যায়ন করাতে হবে কি?')],
        ['খরচ', tb(['খাত', 'পরিমাণ', 'মন্তব্য'], [
          ['স্মার্ট কার্ড', 'বিনামূল্যে', 'আগের ৫০০ টাকার ফি বাতিল হয়েছে বলে জানা গেছে'],
          ['কল্যাণ বোর্ডের ফি', '৫,৫০০ টাকা', '১ অক্টোবর ২০২৬ থেকে বলে জানা গেছে; আগে ছিল ৩,৫০০ টাকা'],
          ['মেডিকেল পরীক্ষা', 'কেন্দ্রের নির্ধারিত হার', 'রসিদ নিন'],
          ['বীমা', 'বোর্ডের নির্ধারিত হার', 'বর্তমান প্রিমিয়াম জেনে নিন'],
        ]) + p('এই অঙ্কগুলো মন্ত্রণালয়ের পরিপত্রের বরাতে একটি বিশেষায়িত গাইড থেকে নেওয়া; BMET-এর নিজস্ব পেজে আমরা মিলিয়ে দেখতে পারিনি। অফিসে নিশ্চিত হোন। “ফাস্ট ট্র্যাক” টাকা দিয়ে কার্ড আগে পাওয়ার কোনো বৈধ উপায় নেই।')],
      ],
      faq: [
        ['শিক্ষার্থীদের কি BMET ছাড়পত্র লাগে?', 'না। এই আইন কাজের জন্য বিদেশগামীদের জন্য; শিক্ষার্থী, প্রশিক্ষণার্থী বা পর্যটকদের জন্য নয়। পরে চাকরি নিয়ে বাংলাদেশ থেকে গেলে তখন লাগবে।'],
        ['কাজের ভিসা আছে, BMET কার্ড নেই। যেতে পারব?', 'ছাড়পত্র ছাড়া কাজের জন্য যাওয়া ২০১৩ সালের আইনের লঙ্ঘন, আর বিমানবন্দরে আটকে দেওয়া হতে পারে। বীমা ও কল্যাণ সুবিধাও পাবেন না।'],
        ['কত দিন লাগে?', 'নির্দিষ্ট কোনো সরকারি সময়সীমা আমরা পাইনি। প্রথম দিনই অফিসে জেনে নিন, আর কার্ড হাতে পাওয়ার পর টিকিট কাটুন।'],
      ],
    },
  },
  {
    slug: 'india-double-entry-visa-new-delhi', topic: 'apply', src: ['pt', 'ivac', 'fin', 'at', 'eeas'],
    rel: ['schengen-visa-refusal-bangladesh', 'bmet-clearance-europe'], see: ['europe.html', 'countries/portugal.html', 'countries/finland.html'],
    en: {
      title: 'Indian Double-Entry Visa for a New Delhi Embassy Visit', h1: 'An Indian visa for your <em>New Delhi appointment.</em>', short: 'Indian double-entry visa for New Delhi',
      desc: 'Many European work and study visas for Bangladeshis are filed in New Delhi. How the Indian double-entry visa works and how to plan the trip.',
      lede: 'Several European countries take work, study and family applications from Bangladeshis only in New Delhi. You need the right Indian visa to get there.',
      answer: 'India has a double-entry category for Bangladeshis who must visit a foreign embassy in India that also covers Bangladesh. Portugal’s centre in New Delhi accepts Bangladeshis only with this visa, issued in Dhaka. A tourist visa is not a safe substitute. Check that the category is being issued before you accept an appointment date.',
      sections: [
        ['Who needs to go to New Delhi', p('Short visits are usually handled in Dhaka, often by another country’s embassy. Long-stay applications are different. Based on our country guides, these go to New Delhi:') + ul(a('countries/portugal.html', 'Portugal') + ': national visas, in person at VFS', a('countries/finland.html', 'Finland') + ': identity check for residence permits', a('countries/austria.html', 'Austria') + ': residence permits', a('countries/poland.html', 'Poland') + ' and ' + a('countries/hungary.html', 'Hungary') + ': national visas and residence permits') + p('See ' + a('europe.html', 'all European countries') + ' for the rest. Confirm with the embassy, because arrangements change.')],
        ['What the visa allows', tb(['Point', 'What Portugal’s embassy says'], [
          ['Category', '“Double Entry X”, issued by the High Commission of India in Dhaka'],
          ['Validity', 'Three months at most'],
          ['Stay in India', 'No more than 15 days, with no extension'],
          ['Who can file', 'You, in person. Not a third party and not by post'],
        ]) + p('Other embassies may word it differently. The same embassy’s general page also mentions six months of legal residence in India and does not explain how that fits with the Bangladesh rule, so get written confirmation of your case before you travel.')],
        ['Plan the trip in this order', ol(
          'Finish the visa file first: contract or admission, insurance, police clearance, translations.',
          'Get documents authenticated by the Ministry of Foreign Affairs in Dhaka. For Portugal, Bangladesh’s mission in New Delhi must then legalise them too, so add days for that.',
          'Get the appointment confirmation in writing. For a Portuguese work visa, the employer requests the date, not you.',
          'Apply for the Indian visa in Dhaka with that appointment letter.',
          'Ask the embassy whether it keeps your passport. If it does, ask how you will travel home and how the passport comes back.',
          'Book refundable travel only after both the appointment and the Indian visa are confirmed.')],
        ['Is India issuing these visas now?', p('India cut back visa services in Bangladesh in August 2024 and began restoring them in 2026. Reports differ on how normal service is now, and we could not open the visa centre’s site to confirm. Treat the slot as uncertain: check ' + x('https://www.ivacbd.com', 'ivacbd.com') + ' the same week you plan to apply.', 'Travel agents report a processing fee of about BDT 1,500 and no separate visa fee. Confirm it on the official site.')],
      ],
      faq: [
        ['Can an agent submit my file in New Delhi for me?', 'Not where the embassy requires you in person, as Portugal does. Anyone promising to file without you is a warning sign.'],
        ['Can I use an Indian tourist or medical visa?', 'Do not rely on it. VFS for Portugal accepts Bangladeshis only with the double-entry visa, and using a visa for another purpose can cause problems with India too.'],
        ['Do all European visas need a trip to India?', 'No. France, Germany, Italy, the Netherlands, Sweden and others work through Dhaka for most applications. The Europe page shows this country by country.'],
      ],
    },
    bn: {
      title: 'দিল্লির দূতাবাসে যেতে ভারতের ডাবল-এন্ট্রি ভিসা', h1: 'দিল্লির অ্যাপয়েন্টমেন্টের জন্য <em>ভারতের ভিসা।</em>', short: 'দিল্লির জন্য ভারতের ডাবল-এন্ট্রি ভিসা',
      desc: 'ইউরোপের অনেক দেশের কাজ ও পড়াশোনার ভিসা নয়াদিল্লিতে জমা দিতে হয়। ভারতের ডাবল-এন্ট্রি ভিসা কী এবং যাত্রা কীভাবে সাজাবেন।',
      lede: 'ইউরোপের কয়েকটি দেশ বাংলাদেশিদের কাজ, পড়াশোনা ও পরিবারের আবেদন শুধু নয়াদিল্লিতে নেয়। সেখানে যেতে ভারতের সঠিক ভিসা লাগবে।',
      answer: 'ভারতে অবস্থিত যেসব বিদেশি দূতাবাস বাংলাদেশও দেখে, সেখানে যাওয়ার জন্য বাংলাদেশিদের ডাবল-এন্ট্রি ভিসার আলাদা ক্যাটাগরি আছে। নয়াদিল্লিতে পর্তুগালের কেন্দ্র বাংলাদেশিদের আবেদন নেয় শুধু ঢাকা থেকে নেওয়া এই ভিসা থাকলে। এর বদলে টুরিস্ট ভিসায় যাওয়া নিরাপদ নয়। অ্যাপয়েন্টমেন্টের তারিখ নেওয়ার আগে দেখুন এই ক্যাটাগরি এখন দেওয়া হচ্ছে কি না।',
      sections: [
        ['কাদের দিল্লি যেতে হয়', p('স্বল্পমেয়াদি ভিসা সাধারণত ঢাকাতেই হয়, অনেক সময় অন্য দেশের দূতাবাসের মাধ্যমে। দীর্ঘমেয়াদি আবেদন আলাদা। আমাদের গাইড অনুযায়ী এগুলো নয়াদিল্লিতে যায়:') + ul(a('bn/countries/portugal.html', 'পর্তুগাল') + ': ন্যাশনাল ভিসা, VFS-এ সশরীরে', a('bn/countries/finland.html', 'ফিনল্যান্ড') + ': রেসিডেন্স পারমিটের পরিচয় যাচাই', a('countries/austria.html', 'অস্ট্রিয়া (ইংরেজি)') + ': রেসিডেন্স পারমিট', a('bn/countries/poland.html', 'পোল্যান্ড') + ' ও ' + a('bn/countries/hungary.html', 'হাঙ্গেরি') + ': ন্যাশনাল ভিসা ও রেসিডেন্স পারমিট') + p('বাকি দেশের জন্য দেখুন ' + a('bn/europe.html', 'ইউরোপের সব দেশ') + '। ব্যবস্থা বদলায়, তাই দূতাবাসে নিশ্চিত হোন।')],
        ['এই ভিসায় কী করা যায়', tb(['বিষয়', 'পর্তুগাল দূতাবাস যা বলছে'], [
          ['ক্যাটাগরি', '“Double Entry X”, ঢাকার ভারতীয় হাইকমিশনের দেওয়া'],
          ['মেয়াদ', 'সর্বোচ্চ তিন মাস'],
          ['ভারতে থাকা', 'সর্বোচ্চ ১৫ দিন, মেয়াদ বাড়ানো যায় না'],
          ['কে জমা দেবেন', 'আপনি নিজে, সশরীরে। অন্য কেউ বা ডাকযোগে নয়'],
        ]) + p('অন্য দূতাবাসের নিয়ম আলাদা হতে পারে। একই দূতাবাসের সাধারণ পেজে ভারতে ছয় মাস বৈধভাবে থাকার কথাও আছে, কিন্তু বাংলাদেশিদের নিয়মের সঙ্গে তা কীভাবে মেলে সেটা লেখা নেই। তাই যাওয়ার আগে আপনার ক্ষেত্রে কী প্রযোজ্য, লিখিতভাবে জেনে নিন।')],
        ['যাত্রা যেভাবে সাজাবেন', ol(
          'আগে ভিসার ফাইল শেষ করুন: চুক্তি বা ভর্তির চিঠি, বীমা, পুলিশ ক্লিয়ারেন্স, অনুবাদ।',
          'ঢাকার পররাষ্ট্র মন্ত্রণালয় থেকে কাগজ সত্যায়ন করান। পর্তুগালের জন্য এরপর দিল্লির বাংলাদেশ মিশনেও লিগালাইজ করতে হয়, তাই বাড়তি দিন রাখুন।',
          'অ্যাপয়েন্টমেন্টের লিখিত নিশ্চয়তা নিন। পর্তুগালের কাজের ভিসায় তারিখ চান নিয়োগকর্তা, আপনি নন।',
          'সেই অ্যাপয়েন্টমেন্ট লেটার দিয়ে ঢাকায় ভারতের ভিসার আবেদন করুন।',
          'দূতাবাস পাসপোর্ট রেখে দেবে কি না জেনে নিন। রাখলে কীভাবে দেশে ফিরবেন এবং পাসপোর্ট কীভাবে ফেরত পাবেন, তা-ও জানুন।',
          'অ্যাপয়েন্টমেন্ট ও ভারতের ভিসা দুটোই নিশ্চিত হওয়ার পর ফেরতযোগ্য টিকিট কাটুন।')],
        ['ভারত কি এখন এই ভিসা দিচ্ছে?', p('২০২৪ সালের আগস্টে ভারত বাংলাদেশে ভিসা সেবা কমিয়ে দেয় এবং ২০২৬ সালে ধাপে ধাপে আবার চালু শুরু করে। এখন সেবা কতটা স্বাভাবিক, তা নিয়ে খবরে মিল নেই, আর ভিসা কেন্দ্রের সাইট আমরা যাচাইয়ের সময় খুলতে পারিনি। তাই স্লট পাওয়া অনিশ্চিত ধরে নিন: যে সপ্তাহে আবেদন করবেন, সেই সপ্তাহেই ' + x('https://www.ivacbd.com', 'ivacbd.com') + ' দেখুন।', 'ট্রাভেল এজেন্টদের তথ্যমতে প্রসেসিং ফি প্রায় ১,৫০০ টাকা, আলাদা ভিসা ফি নেই। অফিশিয়াল সাইটে নিশ্চিত হোন।')],
      ],
      faq: [
        ['এজেন্ট কি আমার হয়ে দিল্লিতে ফাইল জমা দিতে পারবেন?', 'যেসব দূতাবাস সশরীরে হাজির হতে বলে, যেমন পর্তুগাল, সেখানে পারবেন না। আপনাকে ছাড়াই জমা দেওয়ার প্রতিশ্রুতি বিপদের লক্ষণ।'],
        ['ভারতের টুরিস্ট বা মেডিকেল ভিসায় গেলে হবে?', 'এর ওপর ভরসা করবেন না। পর্তুগালের VFS শুধু ডাবল-এন্ট্রি ভিসাধারী বাংলাদেশিদের আবেদন নেয়, আর এক কাজের ভিসা অন্য কাজে ব্যবহার করলে ভারতেও সমস্যা হতে পারে।'],
        ['ইউরোপের সব ভিসার জন্যই কি ভারত যেতে হয়?', 'না। ফ্রান্স, জার্মানি, ইতালি, নেদারল্যান্ডস, সুইডেনসহ অনেক দেশের বেশিরভাগ আবেদন ঢাকাতেই হয়। ইউরোপ পেজে দেশ ধরে দেওয়া আছে।'],
      ],
    },
  },
  {
    slug: 'schengen-visa-refusal-bangladesh', topic: 'apply', src: ['code', 'sd', 'app', 'itamb', 'eeas'],
    rel: ['india-double-entry-visa-new-delhi', 'study-in-europe-without-ielts'], see: ['visas/tourist.html', 'countries/france.html', 'countries/italy.html'],
    en: {
      title: 'Schengen Visa Refused in Bangladesh? What to Do Next', h1: 'Schengen visa refused? <em>Do this next.</em>', short: 'Schengen visa refused: what next',
      desc: 'About half of Schengen applications in Bangladesh are refused. What each refusal reason means, whether to appeal or reapply, and how to fix the file.',
      lede: 'The refusal letter tells you which box was ticked. Fix that problem before you spend another visa fee.',
      answer: 'You can appeal or apply again. If the embassy misread a complete file, appeal within the deadline on your letter. If something was missing or weak, a new and better application is usually faster. EU law says an earlier refusal must not lead to automatic refusal of a new application, but consulates can see it, so do not hide it.',
      sections: [
        ['How common is refusal?', p('In 2025, a reported 54.5% of short-stay applications made in Bangladesh were refused, according to a site citing European Commission data. Italy’s ambassador said in September 2026 that tourist and business visas have a higher refusal rate because many files contain fake or forged documents. Honest applicants are checked harder as a result.')],
        ['What the ticked reason means', tb(['Reason on the letter', 'What it usually means', 'How to fix it'], [
          ['Purpose and conditions of stay not justified', 'The trip does not make sense on paper', 'A day-by-day plan that matches your bookings, leave dates and budget; a proper invitation if visiting someone'],
          ['Information not reliable', 'Something did not match or could not be verified', 'Find the mismatch. Check that employer, bank and hotel answer calls and emails'],
          ['Insufficient means of subsistence', 'Not enough money, or money that appeared suddenly', 'Six months of normal statements; explain large deposits with papers; sponsor proof if someone else pays'],
          ['Doubt about leaving before the visa ends', 'Weak ties to Bangladesh, or a trip out of line with your income', 'Job letter with approved leave, business papers, family and property evidence; a shorter trip'],
          ['False or forged document', 'The most serious ground', 'Do not reapply with the same agent or papers. Get advice first'],
          ['No valid travel insurance', 'Wrong cover or dates', '€30,000 minimum, valid across Schengen, for every day of the trip'],
        ])],
        ['Appeal or reapply?', p('The deadline and the authority are printed on your refusal letter, and they depend on the country that refused you. The periods below come from commercial guides, so your letter always wins.') + tb(['Country', 'Reported time to appeal'], [
          ['France', '30 days (some guides say two months)'], ['Italy', '60 days, to a court in Rome; a lawyer is normally needed'], ['Netherlands', '4 weeks'], ['Sweden', '3 weeks'],
        ]) + p('Remember who decided. If Portugal’s visa was handled by the French embassy in Dhaka, the appeal follows the rules of the state that took the decision.')],
        ['Before you apply again', ul('Write one page: what the refusal said, what you changed, and which document proves it.', 'Do not switch country only to avoid the refusal. Apply to the country where you will spend the most days.', 'Answer truthfully if asked about earlier refusals. Schengen consulates share a visa database.', 'Do not move borrowed money into your account just before printing the statement.', 'Never let anyone add a document you have not read.')],
      ],
      faq: [
        ['How long must I wait before reapplying?', 'The EU Visa Code sets no waiting period. Reapply when the problem is fixed. The same file sent again usually gets the same answer.'],
        ['Is the visa fee refunded?', 'No. The fee pays for processing, so it is not returned after a refusal.'],
        ['Will a refusal affect a student or work visa later?', 'It does not block you, but it can be seen. Give a short, honest explanation and make sure the new file is consistent with the old one.'],
      ],
    },
    bn: {
      title: 'শেনজেন ভিসা রিজেক্ট হলে কী করবেন, বাংলাদেশ থেকে', h1: 'শেনজেন ভিসা রিজেক্ট? <em>এরপর যা করবেন।</em>', short: 'শেনজেন ভিসা রিজেক্ট হলে করণীয়',
      desc: 'বাংলাদেশে শেনজেন আবেদনের প্রায় অর্ধেক প্রত্যাখ্যাত হয়। কোন কারণের কী মানে, আপিল না নতুন আবেদন, আর ফাইল কীভাবে ঠিক করবেন।',
      lede: 'কোন ঘরে টিক দেওয়া হয়েছে, তা প্রত্যাখ্যানের চিঠিতেই আছে। আবার ভিসা ফি দেওয়ার আগে সেই সমস্যাটি ঠিক করুন।',
      answer: 'আপনি আপিল করতে পারেন, আবার নতুন আবেদনও করতে পারেন। ফাইল সম্পূর্ণ থাকার পরও দূতাবাস ভুল বুঝে থাকলে চিঠিতে লেখা সময়ের মধ্যে আপিল করুন। কাগজ কম বা দুর্বল হলে ভালোভাবে তৈরি নতুন আবেদনই সাধারণত দ্রুত। ইইউ আইন বলে, আগের প্রত্যাখ্যানের কারণে নতুন আবেদন আপনাআপনি বাতিল করা যাবে না। তবে কনস্যুলেট আগের তথ্য দেখতে পায়, তাই লুকাবেন না।',
      sections: [
        ['প্রত্যাখ্যান কতটা হয়?', p('ইউরোপীয় কমিশনের তথ্যের বরাতে একটি সাইট জানিয়েছে, ২০২৫ সালে বাংলাদেশে করা স্বল্পমেয়াদি আবেদনের ৫৪.৫% প্রত্যাখ্যাত হয়েছে। ২০২৬ সালের সেপ্টেম্বরে ইতালির রাষ্ট্রদূত বলেন, অনেক ফাইলে ভুয়া কাগজ থাকায় ভ্রমণ ও ব্যবসার ভিসায় প্রত্যাখ্যান বেশি। এর ফলে সৎ আবেদনকারীদেরও বেশি যাচাইয়ের মুখে পড়তে হয়।')],
        ['চিঠির কারণটির মানে কী', tb(['চিঠিতে লেখা কারণ', 'সাধারণত যা বোঝায়', 'যেভাবে ঠিক করবেন'], [
          ['সফরের উদ্দেশ্য ও শর্ত প্রমাণিত নয়', 'কাগজে সফরটি যুক্তিসঙ্গত মনে হয়নি', 'বুকিং, ছুটির তারিখ ও বাজেটের সঙ্গে মেলে এমন দিনভিত্তিক পরিকল্পনা; কারও কাছে গেলে যথাযথ আমন্ত্রণপত্র'],
          ['তথ্য নির্ভরযোগ্য নয়', 'কিছু মেলেনি বা যাচাই করা যায়নি', 'অমিলটি খুঁজে বের করুন। অফিস, ব্যাংক ও হোটেল যেন ফোন ও ইমেইলের উত্তর দেয়'],
          ['পর্যাপ্ত অর্থ নেই', 'টাকা কম, অথবা হঠাৎ জমা হয়েছে', 'ছয় মাসের স্বাভাবিক লেনদেন; বড় জমার কাগজসহ ব্যাখ্যা; অন্য কেউ খরচ দিলে তাঁর প্রমাণ'],
          ['সময়মতো ফিরবেন কি না সন্দেহ', 'দেশের সঙ্গে সম্পর্কের প্রমাণ দুর্বল, বা সফরের খরচ আয়ের তুলনায় বেশি', 'অনুমোদিত ছুটিসহ চাকরির চিঠি, ব্যবসার কাগজ, পরিবার ও সম্পত্তির প্রমাণ; ছোট সফর'],
          ['ভুয়া বা জাল কাগজ', 'সবচেয়ে গুরুতর কারণ', 'একই এজেন্ট বা একই কাগজে আবার আবেদন করবেন না। আগে পরামর্শ নিন'],
          ['বৈধ ভ্রমণ বীমা নেই', 'কভারেজ বা তারিখ ভুল', 'ন্যূনতম €৩০,০০০, পুরো শেনজেনে, সফরের প্রতিটি দিনের জন্য'],
        ])],
        ['আপিল, না নতুন আবেদন?', p('সময়সীমা ও কর্তৃপক্ষের নাম আপনার চিঠিতেই লেখা থাকে এবং দেশভেদে আলাদা। নিচের সময়গুলো বাণিজ্যিক গাইড থেকে নেওয়া, তাই চিঠিতে যা লেখা সেটিই চূড়ান্ত।') + tb(['দেশ', 'আপিলের সময় (প্রকাশিত তথ্য)'], [
          ['ফ্রান্স', '৩০ দিন (কিছু গাইডে দুই মাস)'], ['ইতালি', '৬০ দিন, রোমের আদালতে; সাধারণত আইনজীবী লাগে'], ['নেদারল্যান্ডস', '৪ সপ্তাহ'], ['সুইডেন', '৩ সপ্তাহ'],
        ]) + p('সিদ্ধান্ত কে নিয়েছে মনে রাখুন। পর্তুগালের ভিসা যদি ঢাকার ফ্রান্স দূতাবাস দেখে থাকে, তাহলে যে দেশ সিদ্ধান্ত নিয়েছে তার নিয়মেই আপিল হবে।')],
        ['আবার আবেদনের আগে', ul('এক পৃষ্ঠায় লিখুন: চিঠিতে কী বলা হয়েছে, আপনি কী বদলেছেন, কোন কাগজ তা প্রমাণ করে।', 'শুধু প্রত্যাখ্যান এড়াতে দেশ বদলাবেন না। যে দেশে বেশি দিন থাকবেন, সেখানেই আবেদন করুন।', 'আগের প্রত্যাখ্যান নিয়ে জিজ্ঞাসা করলে সত্যি বলুন। শেনজেন কনস্যুলেটগুলো একই ভিসা ডেটাবেস ব্যবহার করে।', 'স্টেটমেন্ট তোলার ঠিক আগে ধার করা টাকা অ্যাকাউন্টে রাখবেন না।', 'নিজে না পড়ে কোনো কাগজ ফাইলে যোগ করতে দেবেন না।')],
      ],
      faq: [
        ['কত দিন পর আবার আবেদন করা যায়?', 'ইইউ ভিসা কোডে অপেক্ষার কোনো নির্দিষ্ট সময় নেই। সমস্যা ঠিক হলেই আবেদন করুন। একই ফাইল আবার দিলে সাধারণত একই উত্তর আসে।'],
        ['ভিসা ফি কি ফেরত পাওয়া যায়?', 'না। এই ফি আবেদন প্রক্রিয়ার জন্য, তাই প্রত্যাখ্যাত হলেও ফেরত দেওয়া হয় না।'],
        ['পরে স্টুডেন্ট বা কাজের ভিসায় কি সমস্যা হবে?', 'এতে পথ বন্ধ হয় না, তবে তথ্যটি দেখা যায়। সংক্ষেপে সত্যি ব্যাখ্যা দিন এবং নতুন ফাইল যেন আগেরটির সঙ্গে মেলে তা নিশ্চিত করুন।'],
      ],
    },
  },
  {
    slug: 'italy-decreto-flussi-2027', topic: 'work', src: ['flussi', 'vasca', 'itamb', 'itemb'],
    rel: ['check-european-work-permit', 'bmet-clearance-europe'], see: ['countries/italy.html', 'languages.html', 'europe.html'],
    en: {
      title: 'Italy Decreto Flussi 2027: Click Days for Bangladeshis', h1: 'Italy’s Decreto Flussi 2027, <em>explained.</em>', short: 'Italy Decreto Flussi 2027',
      desc: 'Decreto Flussi 2027 click days: 12 January, 9, 16 and 18 February. Quotas, who applies, what Bangladeshis should do, and nulla osta fraud.',
      lede: 'Four click days, 165,850 places for all countries together, and one rule that protects you: the employer applies, not you.',
      answer: 'The 2027 click days are 12 January (seasonal farm work), 9 February (seasonal tourism), 16 February (non-seasonal work) and 18 February (family care). The period for employers to prepare new applications ran from 23 October to 7 December 2026. Around 10,000 Bangladeshis got Italian work visas in 2025, and the ambassador expected a similar number in 2026.',
      sections: [
        ['The 2027 calendar', tb(['Date', 'Type of work', 'What happens'], [
          ['23 Oct – 7 Dec 2026', 'All', 'Employers prepared applications online (closed)'],
          ['9 – 13 Dec 2026', 'All', 'Completing drafts already entered (closed)'],
          ['12 January 2027', 'Seasonal farm work', 'Sending opens at 9:00 Italian time'],
          ['9 February 2027', 'Seasonal tourism and hotels', 'Sending opens at 9:00'],
          ['16 February 2027', 'Non-seasonal employment', 'Sending opens at 9:00'],
          ['18 February 2027', 'Family and social care', 'Sending opens at 9:00'],
          ['31 December 2027', 'All', 'Last day, if places remain'],
        ])],
        ['How many places', p('The 2027 total is 165,850 for workers of all nationalities: 89,000 seasonal and 76,200 non-seasonal, including 14,000 for care work. Some places are reserved, so there is no fixed “Bangladesh share” you can count on.', 'A place in the quota is not a visa. Fewer people arrive than apply, because employers withdraw, papers fail checks or visas are refused.')],
        ['What happens, step by step', ol(
          'An Italian employer who wants to hire you sends the application on the click day.',
          'The immigration desk (Sportello Unico) checks it and issues the nulla osta.',
          'You apply for the visa through VFS and the Italian Embassy in Dhaka.',
          'After the visa checks, the employer must confirm the request within 15 days. If not, the nulla osta is revoked.',
          'You complete ' + a('guides/bmet-clearance-europe.html', 'BMET clearance') + ' and travel.',
          'The residence contract must be signed and sent within 15 days of your arrival, and you apply for the residence permit.')],
        ['Old nulla osta, new nulla osta', p('In October 2024 Italy suspended all work authorisations already issued to Bangladeshis until they were verified, because of forged documents. The ambassador said in September 2026 that those old applications were eventually rejected in large numbers, while new authorisations are processed in a fairly short time with very few refusals.', 'So an “old nulla osta that is still valid” is a poor bet. If you hold one, ask your employer in Italy to check its status with the Sportello Unico. The embassy says it cannot do this for you.')],
        ['What to do now', ul('Speak to the employer directly, by video, before any payment. They need a real business and a real need.', 'Do not pay for a “click day slot”. The application belongs to the employer and no place can be reserved.', 'Learn basic Italian. Italy also admits workers who complete approved training in Bangladesh before departure, and several hundred now go this way each year, the ambassador said.', 'Get your passport, police clearance and work certificates ready so a genuine offer is not delayed.')],
      ],
      faq: [
        ['Can I apply to the Decreto Flussi myself?', 'No. Only an employer in Italy, or an authorised body acting for them, can send the application.'],
        ['How much does a nulla osta cost?', 'It cannot be bought. If someone quotes a price for one, treat it as fraud.'],
        ['Can I enter Italy as a tourist and then change to work?', 'Do not plan on this. A tourist visa does not allow work, and the flussi route needs a work visa issued in Dhaka.'],
      ],
    },
    bn: {
      title: 'ইতালি ডেক্রেতো ফ্লুসি ২০২৭: ক্লিক ডে ও নিয়ম', h1: 'ইতালির ডেক্রেতো ফ্লুসি ২০২৭, <em>সহজ ভাষায়।</em>', short: 'ইতালি ডেক্রেতো ফ্লুসি ২০২৭',
      desc: 'ডেক্রেতো ফ্লুসি ২০২৭-এর ক্লিক ডে ১২ জানুয়ারি এবং ৯, ১৬ ও ১৮ ফেব্রুয়ারি। কোটা, কে আবেদন করেন, আর নুল্লা ওস্তা প্রতারণা এড়ানোর উপায়।',
      lede: 'চারটি ক্লিক ডে, সব দেশ মিলিয়ে ১,৬৫,৮৫০টি জায়গা, আর একটি নিয়ম যা আপনাকে বাঁচাবে: আবেদন করেন নিয়োগকর্তা, আপনি নন।',
      answer: '২০২৭ সালের ক্লিক ডে: ১২ জানুয়ারি (মৌসুমি কৃষিকাজ), ৯ ফেব্রুয়ারি (মৌসুমি পর্যটন), ১৬ ফেব্রুয়ারি (অ-মৌসুমি কাজ) এবং ১৮ ফেব্রুয়ারি (পারিবারিক সেবা)। নিয়োগকর্তাদের নতুন আবেদন তৈরির সময় ছিল ২৩ অক্টোবর থেকে ৭ ডিসেম্বর ২০২৬। ২০২৫ সালে প্রায় ১০,০০০ বাংলাদেশি ইতালির কাজের ভিসা পেয়েছেন; রাষ্ট্রদূত ২০২৬ সালেও প্রায় একই সংখ্যা আশা করেছিলেন।',
      sections: [
        ['২০২৭ সালের ক্যালেন্ডার', tb(['তারিখ', 'কাজের ধরন', 'কী হয়'], [
          ['২৩ অক্টোবর – ৭ ডিসেম্বর ২০২৬', 'সব', 'নিয়োগকর্তারা অনলাইনে আবেদন তৈরি করেছেন (শেষ)'],
          ['৯ – ১৩ ডিসেম্বর ২০২৬', 'সব', 'আগে তোলা খসড়া সম্পূর্ণ করা (শেষ)'],
          ['১২ জানুয়ারি ২০২৭', 'মৌসুমি কৃষিকাজ', 'ইতালির সময় সকাল ৯টায় আবেদন পাঠানো শুরু'],
          ['৯ ফেব্রুয়ারি ২০২৭', 'মৌসুমি পর্যটন ও হোটেল', 'সকাল ৯টায় শুরু'],
          ['১৬ ফেব্রুয়ারি ২০২৭', 'অ-মৌসুমি চাকরি', 'সকাল ৯টায় শুরু'],
          ['১৮ ফেব্রুয়ারি ২০২৭', 'পারিবারিক ও সামাজিক সেবা', 'সকাল ৯টায় শুরু'],
          ['৩১ ডিসেম্বর ২০২৭', 'সব', 'শেষ দিন, যদি জায়গা থাকে'],
        ])],
        ['কতজন যেতে পারবেন', p('২০২৭ সালে সব দেশ মিলিয়ে মোট ১,৬৫,৮৫০টি জায়গা: মৌসুমি ৮৯,০০০ এবং অ-মৌসুমি ৭৬,২০০, যার মধ্যে ১৪,০০০ সেবাকাজের জন্য। কিছু জায়গা সংরক্ষিত, তাই “বাংলাদেশের কোটা” বলে কোনো নির্দিষ্ট সংখ্যার ওপর ভরসা করবেন না।', 'কোটায় জায়গা পাওয়া মানেই ভিসা নয়। নিয়োগকর্তা সরে গেলে, কাগজ যাচাইয়ে না টিকলে বা ভিসা প্রত্যাখ্যাত হলে অনেকেই শেষ পর্যন্ত যেতে পারেন না।')],
        ['ধাপে ধাপে যা হয়', ol(
          'যে ইতালীয় নিয়োগকর্তা আপনাকে নিতে চান, তিনি ক্লিক ডে-তে আবেদন পাঠান।',
          'ইমিগ্রেশন ডেস্ক (Sportello Unico) যাচাই করে নুল্লা ওস্তা দেয়।',
          'আপনি ঢাকায় VFS ও ইতালি দূতাবাসের মাধ্যমে ভিসার আবেদন করেন।',
          'ভিসা যাচাইয়ের পর নিয়োগকর্তাকে ১৫ দিনের মধ্যে অনুরোধ নিশ্চিত করতে হয়। না করলে নুল্লা ওস্তা বাতিল হয়।',
          'আপনি ' + a('bn/guides/bmet-clearance-europe.html', 'BMET ছাড়পত্র') + ' নিয়ে যাত্রা করেন।',
          'পৌঁছানোর ১৫ দিনের মধ্যে আবাসন চুক্তি সই করে পাঠাতে হয়, আর রেসিডেন্স পারমিটের আবেদন করতে হয়।')],
        ['পুরোনো ও নতুন নুল্লা ওস্তা', p('জাল কাগজের কারণে ২০২৪ সালের অক্টোবরে ইতালি বাংলাদেশিদের নামে আগে দেওয়া সব কাজের অনুমোদন যাচাই না হওয়া পর্যন্ত স্থগিত করে। ২০২৬ সালের সেপ্টেম্বরে রাষ্ট্রদূত জানান, সেই পুরোনো আবেদনের বড় অংশ শেষ পর্যন্ত প্রত্যাখ্যাত হয়েছে। আর নতুন অনুমোদনের কাজ তুলনামূলক দ্রুত হচ্ছে, প্রত্যাখ্যানও খুব কম।', 'তাই “পুরোনো নুল্লা ওস্তা, এখনো বৈধ” এমন অফারে ভরসা করবেন না। আপনার হাতে এমন কাগজ থাকলে ইতালির নিয়োগকর্তাকে Sportello Unico-তে অবস্থা জানতে বলুন। দূতাবাস জানিয়েছে, এটি তাদের হাতে নেই।')],
        ['এখন কী করবেন', ul('টাকা দেওয়ার আগে নিয়োগকর্তার সঙ্গে সরাসরি ভিডিও কলে কথা বলুন। তাঁর আসল ব্যবসা ও আসল প্রয়োজন থাকতে হবে।', '“ক্লিক ডে স্লট” কিনবেন না। আবেদন নিয়োগকর্তার, আর কোনো জায়গা আগে থেকে সংরক্ষণ করা যায় না।', 'প্রাথমিক ইতালীয় শিখুন। বাংলাদেশে অনুমোদিত প্রশিক্ষণ শেষ করেও ইতালি যাওয়ার পথ আছে; রাষ্ট্রদূতের কথায় বছরে কয়েক শ কর্মী এখন এভাবে যাচ্ছেন।', 'পাসপোর্ট, পুলিশ ক্লিয়ারেন্স ও কাজের সনদ তৈরি রাখুন, যাতে আসল অফার এলে দেরি না হয়।')],
      ],
      faq: [
        ['আমি কি নিজে ডেক্রেতো ফ্লুসিতে আবেদন করতে পারি?', 'না। শুধু ইতালির নিয়োগকর্তা বা তাঁর পক্ষে অনুমোদিত প্রতিষ্ঠান আবেদন পাঠাতে পারে।'],
        ['নুল্লা ওস্তার দাম কত?', 'এটি কেনা যায় না। কেউ দাম বললে প্রতারণা ধরে নিন।'],
        ['টুরিস্ট ভিসায় ইতালি গিয়ে কাজের ভিসা করা যায়?', 'এই পরিকল্পনা করবেন না। টুরিস্ট ভিসায় কাজ করা যায় না, আর ফ্লুসির জন্য ঢাকা থেকে দেওয়া কাজের ভিসা লাগে।'],
      ],
    },
  },
  {
    slug: 'study-in-europe-without-ielts', topic: 'study', src: ['se', 'see', 'deb', 'bge'],
    rel: ['schengen-visa-refusal-bangladesh', 'india-double-entry-visa-new-delhi'], see: ['countries/hungary.html', 'scholarships.html', 'languages.html'],
    en: {
      title: 'Study in Europe Without IELTS: What Is Actually True', h1: 'Study in Europe without IELTS: <em>what is true.</em>', short: 'Study in Europe without IELTS',
      desc: 'Some European universities accept other proof of English; others, such as Sweden, do not accept a Bangladeshi HSC. What to check before you apply.',
      lede: '“No IELTS” usually means “another proof of English”. In some countries it works. In others it will get your application rejected.',
      answer: 'It is possible at some universities, but there is no Europe-wide rule. Each university decides, and then the visa officer looks at your English again. The University of Debrecen in Hungary says IELTS is not required. Sweden says English from a Bangladeshi HSC is not enough. Always get the university’s rule in writing.',
      sections: [
        ['Two different questions', p('<strong>Will the university admit me?</strong> This depends on its own language rule.', '<strong>Will the embassy give me a visa?</strong> The officer may interview you in English. A student who was admitted without a test but cannot explain the course in English is at real risk of refusal.')],
        ['What two official pages say', tb(['Where', 'The rule', 'What it means for you'], [
          ['Sweden (national admissions)', 'Upper secondary studies in Bangladesh do not meet the English requirement. You can use an approved test or certain university studies', 'Plan for a test. An English-medium certificate from a Bangladeshi university is not on the list of accepted university routes, unless English was your main subject'],
          ['Hungary, University of Debrecen', 'IELTS is not required. Any proctored exam at the right level is accepted, or a written confirmation that your earlier education was in English', 'A medium-of-instruction letter can work here. For the scholarship, the body that nominates you may still want a specific test'],
          ['Hungary, Budapest University of Economics and Business', 'B2 level, or IELTS 5.5 overall', 'Same country, different rule. Check each university'],
        ])],
        ['Proof that may replace IELTS', ul('<strong>Another test</strong>: TOEFL iBT, PTE Academic or Cambridge. Sweden accepts all three at set scores.', '<strong>Medium-of-instruction (MOI) letter</strong> from your earlier university, where the new one accepts it. It must be official, signed and easy to verify by email.', '<strong>The university’s own test or interview</strong>. Ask whether the embassy accepts the result.', '<strong>A course in the local language</strong>, such as German or Italian, with that language’s certificate instead.')],
        ['Should you skip IELTS?', p('If your English is good, taking a test is usually worth the money. It opens more universities and scholarships, and it supports the visa file. If your English is weak, a “no IELTS” admission only moves the problem to the visa interview and the first semester.', 'Going without a test makes sense when your target university confirms the exception in writing, your earlier degree really was in English, and the intake would close before you could get a result.') + p('We work with partners for IELTS, German, Italian, Japanese and Korean. See ' + a('languages.html', 'language courses') + '.')],
        ['Ask the university these four questions', ol('Do you accept an MOI letter from a Bangladeshi university or college for this exact programme?', 'Is the admission final, or conditional on a test later?', 'Have Bangladeshi students received visas with this proof?', 'Does a scholarship need a separate language score?')],
      ],
      faq: [
        ['Is HSC English enough for Europe?', 'Sometimes for a particular university, but not in Sweden, which says so directly for Bangladesh. Ask each university.'],
        ['Is Duolingo accepted?', 'Some universities accept it and many visa offices are not bound to. Get written confirmation before you pay for the test.'],
        ['An agent guarantees a visa without IELTS. Can I trust that?', 'No. Nobody can guarantee a visa, with or without IELTS.'],
      ],
    },
    bn: {
      title: 'IELTS ছাড়া ইউরোপে পড়াশোনা: কোনটা সত্যি', h1: 'IELTS ছাড়া ইউরোপে পড়াশোনা: <em>কোনটা সত্যি।</em>', short: 'IELTS ছাড়া ইউরোপে পড়াশোনা',
      desc: 'ইউরোপের কিছু বিশ্ববিদ্যালয় ইংরেজির অন্য প্রমাণ নেয়, আবার সুইডেন বাংলাদেশের HSC-র ইংরেজি মানে না। আবেদনের আগে যা যাচাই করবেন।',
      lede: '“IELTS লাগবে না” মানে সাধারণত “ইংরেজির অন্য প্রমাণ লাগবে”। কোনো দেশে এটা চলে, কোনো দেশে এতে আবেদনই বাতিল হয়।',
      answer: 'কিছু বিশ্ববিদ্যালয়ে সম্ভব, তবে পুরো ইউরোপের জন্য এক নিয়ম নেই। সিদ্ধান্ত নেয় প্রতিটি বিশ্ববিদ্যালয়, এরপর ভিসা অফিসারও আপনার ইংরেজি দেখেন। হাঙ্গেরির ডেব্রেসেন বিশ্ববিদ্যালয় বলছে IELTS বাধ্যতামূলক নয়। সুইডেন বলছে বাংলাদেশের HSC-র ইংরেজি যথেষ্ট নয়। বিশ্ববিদ্যালয়ের নিয়ম সব সময় লিখিতভাবে নিন।',
      sections: [
        ['প্রশ্ন আসলে দুটি', p('<strong>বিশ্ববিদ্যালয় কি ভর্তি নেবে?</strong> এটি তাদের নিজস্ব ভাষার নিয়মের ওপর নির্ভর করে।', '<strong>দূতাবাস কি ভিসা দেবে?</strong> অফিসার ইংরেজিতে সাক্ষাৎকার নিতে পারেন। পরীক্ষা ছাড়া ভর্তি হয়েও যিনি নিজের কোর্স ইংরেজিতে বোঝাতে পারেন না, তাঁর ভিসা প্রত্যাখ্যানের ঝুঁকি বেশি।')],
        ['অফিশিয়াল পেজে যা আছে', tb(['কোথায়', 'নিয়ম', 'আপনার জন্য মানে'], [
          ['সুইডেন (জাতীয় ভর্তি পোর্টাল)', 'বাংলাদেশের উচ্চমাধ্যমিক দিয়ে ইংরেজির শর্ত পূরণ হয় না। স্বীকৃত পরীক্ষা বা নির্দিষ্ট কিছু বিশ্ববিদ্যালয়ের পড়াশোনা লাগে', 'পরীক্ষার প্রস্তুতি নিন। বাংলাদেশি বিশ্ববিদ্যালয়ের ইংরেজি মাধ্যমের সনদ গ্রহণযোগ্য তালিকায় নেই, যদি না ইংরেজিই আপনার মূল বিষয় হয়'],
          ['হাঙ্গেরি, ডেব্রেসেন বিশ্ববিদ্যালয়', 'IELTS বাধ্যতামূলক নয়। তত্ত্বাবধানে নেওয়া যেকোনো পরীক্ষার নির্ধারিত স্তর, অথবা আগের পড়াশোনা ইংরেজিতে ছিল এমন লিখিত প্রমাণ চলে', 'এখানে MOI চিঠি কাজে লাগতে পারে। তবে স্কলারশিপের মনোনয়ন যারা দেয়, তারা আলাদা পরীক্ষা চাইতে পারে'],
          ['হাঙ্গেরি, বুদাপেস্ট ইউনিভার্সিটি অব ইকোনমিকস অ্যান্ড বিজনেস', 'B2 স্তর, অথবা IELTS-এ মোট ৫.৫', 'একই দেশে আলাদা নিয়ম। প্রতিটি বিশ্ববিদ্যালয় দেখে নিন'],
        ])],
        ['IELTS-এর বদলে যা চলতে পারে', ul('<strong>অন্য পরীক্ষা</strong>: TOEFL iBT, PTE Academic বা Cambridge। সুইডেন নির্ধারিত স্কোরে তিনটিই নেয়।', '<strong>মিডিয়াম অব ইনস্ট্রাকশন (MOI) চিঠি</strong>, নতুন বিশ্ববিদ্যালয় নিলে। এটি অফিশিয়াল, স্বাক্ষরিত এবং ইমেইলে যাচাইযোগ্য হতে হবে।', '<strong>বিশ্ববিদ্যালয়ের নিজস্ব পরীক্ষা বা সাক্ষাৎকার</strong>। দূতাবাস এই ফল মানে কি না জেনে নিন।', '<strong>স্থানীয় ভাষার কোর্স</strong>, যেমন জার্মান বা ইতালীয়, সেই ভাষার সনদ দিয়ে।')],
        ['IELTS বাদ দেওয়া কি ঠিক হবে?', p('ইংরেজি ভালো হলে পরীক্ষা দেওয়াই সাধারণত লাভজনক। এতে বেশি বিশ্ববিদ্যালয় ও স্কলারশিপের সুযোগ মেলে, ভিসার ফাইলও শক্ত হয়। ইংরেজি দুর্বল হলে “IELTS ছাড়া ভর্তি” সমস্যাটিকে শুধু ভিসা সাক্ষাৎকার আর প্রথম সেমিস্টারে ঠেলে দেয়।', 'পরীক্ষা ছাড়া যাওয়া তখনই যুক্তিসঙ্গত, যখন বিশ্ববিদ্যালয় লিখিতভাবে ছাড় নিশ্চিত করেছে, আপনার আগের ডিগ্রি সত্যিই ইংরেজিতে ছিল, আর ফল পাওয়ার আগেই ভর্তির সময় শেষ হয়ে যাবে।') + p('IELTS, জার্মান, ইতালীয়, জাপানি ও কোরিয়ান ভাষার জন্য আমাদের পার্টনার আছে। দেখুন ' + a('languages.html', 'ভাষা কোর্স (ইংরেজি)') + '।')],
        ['বিশ্ববিদ্যালয়কে এই চারটি প্রশ্ন করুন', ol('ঠিক এই প্রোগ্রামের জন্য বাংলাদেশি বিশ্ববিদ্যালয় বা কলেজের MOI চিঠি কি নেন?', 'ভর্তি কি চূড়ান্ত, নাকি পরে পরীক্ষা দেওয়ার শর্তে?', 'এই প্রমাণ দিয়ে বাংলাদেশি শিক্ষার্থীরা কি ভিসা পেয়েছেন?', 'স্কলারশিপের জন্য কি আলাদা ভাষার স্কোর লাগবে?')],
      ],
      faq: [
        ['HSC-র ইংরেজি কি ইউরোপের জন্য যথেষ্ট?', 'কোনো কোনো বিশ্ববিদ্যালয়ে হতে পারে, কিন্তু সুইডেনে নয়; বাংলাদেশের ক্ষেত্রে তারা এটি সরাসরি লিখে দিয়েছে। প্রতিটি বিশ্ববিদ্যালয়ে জিজ্ঞাসা করুন।'],
        ['Duolingo কি নেয়?', 'কিছু বিশ্ববিদ্যালয় নেয়, তবে ভিসা অফিস তা মানতে বাধ্য নয়। পরীক্ষার ফি দেওয়ার আগে লিখিত নিশ্চয়তা নিন।'],
        ['এজেন্ট বলছেন IELTS ছাড়াই ভিসা নিশ্চিত। বিশ্বাস করব?', 'না। IELTS থাকুক বা না থাকুক, ভিসার নিশ্চয়তা কেউ দিতে পারে না।'],
      ],
    },
  },
];
export const artSources = S;
