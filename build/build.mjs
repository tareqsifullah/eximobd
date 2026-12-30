// Static site generator for Eximo. Usage: node build/build.mjs
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  site, visaTypes, countries, faqs, workMarkets, departureSteps, skilledRoutes,
  nomadVisas, investmentPrograms, languageCourses, officialSources,
} from './data.mjs';
import * as BN from './bn.mjs';
import {
  EU_REVIEWED, EU_REVIEWED_BN, workStatus, shortStay, longStay, europeCountries, europeExisting, europeSmall, europeFaqs, europeFaqsBn,
} from './europe.mjs';
import { europeBn } from './europe-bn.mjs';
import { articles, artSources, ART_DATE } from './articles.mjs';
import { quizzes, quizText, QUIZ_REVIEWED } from './quiz.mjs';
import { tr as ltTr, page as LTB, missing as ltMissing } from './lithuania-bn.mjs';
import { courses } from './lang-courses.mjs';
import { englishTests } from './english-tests.mjs';
const langPages = [...courses, ...englishTests];
import { hubCountries, hubAwards, hubFaq, hubRegion } from './programme-hub.mjs';
import { tr as hubTr, missing as hubMissing } from './programme-hub-bn.mjs';
const hubBn = 'প্রোগ্রাম ও স্কলারশিপ সার্চ';
const LT = JSON.parse(readFileSync(new URL('./lithuania.json', import.meta.url), 'utf8'));

Object.assign(BN.countriesBn, europeBn);
for (const c of europeCountries) {
  countries.push(c);
  BN.countryNames[c.slug] = c.bn;
  officialSources[c.slug] = c.src;
}
const euInfo = (c) => (c.researched ? c : europeExisting[c.slug]);

// Every country list is shown A to Z (Bangla lists by Bangla name).
countries.sort((a, b) => a.name.localeCompare(b.name, 'en'));
skilledRoutes.sort((a, b) => a.country.localeCompare(b.country, 'en'));
const bnName = (slug) => BN.countryNames[slug];
const bnSort = (a, b) => bnName(a).localeCompare(bnName(b), 'bn');
const bnGuides = Object.keys(BN.countriesBn).sort(bnSort);
const countriesBnOrder = [...countries].sort((a, b) => bnSort(a.slug, b.slug));

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const year = new Date().getFullYear();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tel = site.phone.replace(/[^+\d]/g, '');
const clip = (s, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,;:—-]$/, '') + '…');
const A = '<span class="arr" aria-hidden="true">→</span>';
const regions = [
  ['Europe', 'Europe'],
  ['North America', 'North America'],
  ['Oceania', 'Oceania'],
  ['Asia', 'Asia'],
  ['Middle East', 'Gulf & Middle East'],
];
const verbs = { study: 'study', work: 'work', tourist: 'visit', family: 'join family', medical: 'get treatment' };
const appEmail = () => site.applicationEmail;
const byRegion = (r) => countries.filter((c) => c.region === r);
const factsOf = (c) => Array.isArray(c.facts)
  ? c.facts
  : [['Main intakes', c.facts.intakes], ['After study', c.facts.postStudy], ['Language tests', c.facts.test], ['Currency', c.facts.currency]];

const studyOf = (c) => (Array.isArray(c.facts) ? c.studyFacts || {} : c.facts);
// Menus list the most-asked European countries; the Europe page lists all of them
const EU_MENU = ['france', 'germany', 'greece', 'ireland', 'italy', 'malta', 'netherlands', 'poland', 'portugal', 'romania', 'spain', 'sweden', 'uk'];
const inMenu = (c) => c.region !== 'Europe' || EU_MENU.includes(c.slug);
const euCount = countries.filter((c) => c.region === 'Europe').length;

const migrationLinks = [
  ['skilled-migration.html', 'Skilled migration', 'Points-based permanent residence'],
  ['digital-nomad.html', 'Digital nomad visas', 'Live abroad, work remotely'],
  ['residency-citizenship.html', 'Residency & second citizenship', 'Investment programmes with partner lawyers'],
];
const studyLinks = [
  ['programmes.html', 'Find a programme', `Search degrees in ${hubCountries.length} countries`],
  ['scholarships.html', 'Scholarships', 'Funded study abroad'],
  ['languages.html', 'Language courses', 'IELTS, TOEFL, PTE, Duolingo, German, Japanese, Korean, Italian'],
  ['career-counselling.html', 'Career counselling', 'Choose the course for the career'],
];

const BUILD_DATE = new Date().toISOString().slice(0, 10);
const faqSchema = (pairs) => ({ '@type': 'FAQPage', mainEntity: pairs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// ---------- layout ----------
// Organisation entity shared by every page (helps Google and AI assistants identify the business)
const orgSchema = {
  '@type': 'ProfessionalService',
  '@id': `${site.url}/#org`,
  name: site.legal,
  alternateName: site.name,
  url: `${site.url}/`,
  logo: `${site.url}/assets/img/logo-512.png`,
  image: `${site.url}/assets/img/logo-512.png`,
  description: 'Study abroad, work visa, skilled migration, residency and language-course advisory for students, workers and professionals from Bangladesh.',
  telephone: site.phone.replace(/[^+\d]/g, ''),
  email: site.email,
  address: { '@type': 'PostalAddress', streetAddress: 'Via Francesco Ravaschio 97', addressLocality: 'Genova', addressRegion: 'Liguria', addressCountry: 'IT' },
  location: [
    { '@type': 'Place', name: 'Eximo official office, Genova', address: { '@type': 'PostalAddress', streetAddress: 'Via Francesco Ravaschio 97', addressLocality: 'Genova', addressRegion: 'Liguria', addressCountry: 'IT' } },
    { '@type': 'Place', name: 'Eximo China office, Dalian', address: { '@type': 'PostalAddress', streetAddress: '1st, Qinggongyuan, Ganjingzi Street', addressLocality: 'Dalian', addressRegion: 'Liaoning', postalCode: '116034', addressCountry: 'CN' } },
  ],
  areaServed: [{ '@type': 'Country', name: 'Bangladesh' }, { '@type': 'Country', name: 'Italy' }, { '@type': 'Country', name: 'China' }],
  sameAs: [site.facebook],
  contactPoint: [
    { '@type': 'ContactPoint', telephone: site.phone.replace(/[^+\d]/g, ''), email: site.email, contactType: 'customer service', availableLanguage: ['English', 'Bengali', 'Italian'] },
    ...site.partnerEmails.map(([email, , , type]) => ({ '@type': 'ContactPoint', email, contactType: type, availableLanguage: ['English'] })),
  ],
};
const courseHref = (c, bn) => `${bn ? 'bn/' : ''}languages/${c.slug}.html`;
const crumbNames = {
  'lithuania-programmes.html': 'Lithuania programme finder', 'programmes.html': 'Find a programme', 'europe.html': 'Europe', 'guides.html': 'Guides', 'quiz.html': 'Quiz',
  'destinations.html': 'Destinations', 'work-abroad.html': 'Work abroad', 'skilled-migration.html': 'Skilled migration',
  'digital-nomad.html': 'Digital nomad visas', 'residency-citizenship.html': 'Residency & second citizenship', 'languages.html': 'Language courses',
  'scholarships.html': 'Scholarships', 'career-counselling.html': 'Career counselling', 'about.html': 'About', 'contact.html': 'Contact', 'privacy.html': 'Privacy',
};
const BN_PAIRS = Object.fromEntries([
  ['index.html', 'bn/index.html'], ['europe.html', 'bn/europe.html'], ['work-abroad.html', 'bn/work-abroad.html'], ['contact.html', 'bn/contact.html'], ['guides.html', 'bn/guides.html'], ['quiz.html', 'bn/quiz.html'], ['programmes.html', 'bn/programmes.html'], ['lithuania-programmes.html', 'bn/lithuania-programmes.html'], ['privacy.html', 'bn/privacy.html'], ['languages.html', 'bn/languages.html'],
  ...langPages.map((c) => [courseHref(c), courseHref(c, true)]),
  ...hubCountries.filter((c) => c[0] !== 'lt').map((c) => [`study/${c[1]}.html`, `bn/study/${c[1]}.html`]),
  ...articles.map((a) => [`guides/${a.slug}.html`, `bn/guides/${a.slug}.html`]),
  ...bnGuides.map((s) => [`countries/${s}.html`, `bn/countries/${s}.html`]),
]);
const EN_PAIRS = Object.fromEntries(Object.entries(BN_PAIRS).map(([e, n]) => [n, e]));
const pageUrl = (p) => `${site.url}/${p.replace(/(^|\/)index\.html$/, '$1')}`;
function breadcrumbSchema(path) {
  if (path === 'index.html' || path === 'bn/index.html') return null;
  const art = articles.find((a) => path.endsWith(`guides/${a.slug}.html`));
  if (art) {
    const b = path.startsWith('bn/');
    const items = [[b ? BN.ui.home : 'Home', b ? 'bn/index.html' : 'index.html'], [b ? 'জরুরি গাইড' : 'Guides', b ? 'bn/guides.html' : 'guides.html'], [art[b ? 'bn' : 'en'].short, path]];
    return { '@type': 'BreadcrumbList', itemListElement: items.map(([n, q], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: pageUrl(q) })) };
  }
  const lc = langPages.find((c) => path === courseHref(c) || path === courseHref(c, true));
  if (lc) {
    const b = path.startsWith('bn/');
    return { '@type': 'BreadcrumbList', itemListElement: [[b ? BN.ui.home : 'Home', b ? 'bn/index.html' : 'index.html'], [b ? 'ভাষা কোর্স' : 'Language courses', `${b ? 'bn/' : ''}languages.html`], [lc[b ? 'bnLang' : 'lang'], path]].map(([n, q], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: pageUrl(q) })) };
  }
  const sc = path.match(/^(bn\/)?study\/(.+)\.html$/);
  if (sc) {
    const c = hubCountries.find((x) => x[1] === sc[2]), b = !!sc[1];
    return { '@type': 'BreadcrumbList', itemListElement: [[b ? BN.ui.home : 'Home', b ? 'bn/index.html' : 'index.html'], [b ? hubBn : 'Find a programme', `${b ? 'bn/' : ''}programmes.html`], [b ? c[3] : c[2], path]].map(([n, q], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: pageUrl(q) })) };
  }
  if (path.startsWith('bn/')) {
    const slug = path.match(/^bn\/countries\/(.+)\.html$/)?.[1];
    const name = slug ? BN.countryNames[slug] : path === 'bn/work-abroad.html' ? BN.ui.work : path === 'bn/europe.html' ? 'ইউরোপ' : path === 'bn/guides.html' ? 'জরুরি গাইড' : path === 'bn/quiz.html' ? quizText.bn.crumb : path === 'bn/lithuania-programmes.html' ? LTB.crumb : path === 'bn/programmes.html' ? hubBn : path === 'bn/privacy.html' ? 'প্রাইভেসি' : path === 'bn/languages.html' ? 'ভাষা কোর্স' : BN.ui.contact;
    const items = [[BN.ui.home, 'bn/index.html'], [name, path]];
    return { '@type': 'BreadcrumbList', itemListElement: items.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: pageUrl(p) })) };
  }
  const items = [['Home', '']];
  const [dir, file] = path.includes('/') ? path.split('/') : [null, path];
  if (dir === 'countries') items.push(['Destinations', 'destinations.html'], [countries.find((c) => `${c.slug}.html` === file).name, path]);
  else if (dir === 'visas') items.push([visaTypes.find((v) => `${v.key}.html` === file).title, path]);
  else if (path === 'lithuania-programmes.html') items.push(['Lithuania', 'countries/lithuania.html'], [crumbNames[path], path]);
  else if (crumbNames[path]) items.push([crumbNames[path], path]);
  return { '@type': 'BreadcrumbList', itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site.url}/${p}` })) };
}
const STYLE = readFileSync(join(OUT, 'assets/css/style.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,>])\s*/g, '$1').replace(/;}/g, '}').trim();

const bnChrome = {
  header: ({ root, enAlt }) => {
    const cLinks = bnGuides.map((s) => `<a href="${root}bn/countries/${s}.html">${BN.countryNames[s]}</a>`).join('');
    return `<header class="header">
  <div class="wrap">
    <a class="brand" href="${root}bn/index.html" aria-label="${site.name} — ${BN.ui.home}"><img src="${root}assets/img/logo-68.jpg" alt="" width="34" height="34"><span>${site.name}</span></a>
    <nav class="nav" aria-label="প্রধান মেনু">
      <a href="${root}bn/index.html">${BN.ui.home}</a>
      <a href="${root}bn/work-abroad.html">${BN.ui.work}</a>
      <div class="nav-item"><button type="button">${BN.ui.destinations}</button><div class="dd dd--bn">${cLinks}<a href="${root}bn/europe.html">ইউরোপের সব দেশ ${A}</a><a href="${root}destinations.html">${BN.ui.allCountriesEn} ${A}</a></div></div>
      <a href="${root}bn/guides.html">জরুরি গাইড</a>
      <a href="${root}bn/contact.html">${BN.ui.contact}</a>
    </nav>
    <a class="lang-switch" href="${root}${enAlt || 'index.html'}" hreflang="en" lang="en">${BN.ui.english}</a>
    <a class="btn header-cta" href="${root}bn/contact.html#book">${BN.ui.book}</a>
    <button class="menu-btn" type="button" data-drawer-open aria-expanded="false" aria-controls="drawer">${BN.ui.menu}</button>
  </div>
</header>
<div class="drawer" id="drawer" aria-hidden="true">
  <div class="wrap">
    <div class="drawer-top"><a class="brand" href="${root}bn/index.html"><img src="${root}assets/img/logo-68.jpg" alt="" width="34" height="34"><span>${site.name}</span></a><button class="menu-btn" style="display:inline-block;margin:0" type="button" data-drawer-close>${BN.ui.close}</button></div>
    <a class="d-link" href="${root}bn/index.html">${BN.ui.home}</a>
    <a class="d-link" href="${root}bn/work-abroad.html">${BN.ui.work}</a>
    <details><summary>${BN.ui.destinations}</summary><div class="d-sub">${cLinks}<a href="${root}bn/europe.html">ইউরোপের সব দেশ</a><a href="${root}destinations.html">${BN.ui.allCountriesEn}</a></div></details>
    <a class="d-link" href="${root}bn/guides.html">জরুরি গাইড</a>
    <a class="d-link" href="${root}bn/quiz.html">${quizText.bn.crumb}</a>
    <a class="d-link" href="${root}bn/programmes.html">${hubBn}</a>
    <a class="d-link" href="${root}bn/languages.html">ভাষা কোর্স</a>
    <a class="d-link" href="${root}bn/contact.html">${BN.ui.contact}</a>
    <a class="d-link" href="${root}${enAlt || 'index.html'}" lang="en">English</a>
    <a class="btn btn--block" href="${root}bn/contact.html#book">${BN.ui.book} ${A}</a>
  </div>
</div>`;
  },
  footer: ({ root }) => `<footer class="footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-about">
        <a class="brand" href="${root}bn/index.html"><img src="${root}assets/img/logo-68.jpg" alt="" width="34" height="34"><span>${site.name}</span></a>
        <p>${BN.ui.footerAbout}</p>
      </div>
      <div><p class="f-h">${BN.ui.fCountries}</p><ul>${['saudi-arabia', 'italy', 'malaysia', 'japan', 'poland', 'portugal'].map((s) => `<li><a href="${root}bn/countries/${s}.html">${BN.countryNames[s]}</a></li>`).join('')}<li><a href="${root}bn/europe.html">ইউরোপের সব দেশ</a></li><li><a href="${root}destinations.html">${BN.ui.allCountriesEn}</a></li></ul></div>
      <div><p class="f-h">${BN.ui.fServices}</p><ul>${BN.servicesBn.filter(([h]) => !h.startsWith('bn/')).map(([h, t]) => `<li><a href="${root}${BN_PAIRS[h] || h}">${t}</a></li>`).join('')}</ul></div>
      <div><p class="f-h">${BN.ui.work}</p><ul><li><a href="${root}bn/work-abroad.html">${BN.ui.work}</a></li><li><a href="${root}bn/guides.html">জরুরি গাইড</a></li><li><a href="${root}bn/quiz.html">${quizText.bn.crumb}</a></li><li><a href="${root}bn/programmes.html">${hubBn}</a></li></ul></div>
      <div><p class="f-h">${BN.ui.fContact}</p><ul>
        <li><a href="tel:${tel}">${site.phone}</a></li>
        <li><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${BN.ui.whatsapp}</a></li>
        <li><a href="mailto:${site.email}">${site.email}</a></li>
        <li>${BN.ui.office} — <a href="${site.officeMap}" target="_blank" rel="noopener">${site.office}</a></li>
        <li>${BN.ui.officeChina} — <a href="${site.officeChinaMap}" target="_blank" rel="noopener">${site.officeChina}</a></li>
        <li><a href="${site.facebook}" target="_blank" rel="noopener">${BN.ui.facebook}</a></li>
      </ul></div>
    </div>
    <div class="footer-base">
      <span>© ${year} ${site.legal}</span>
      <p>${BN.ui.footerDisclaimer} <a href="${root}bn/privacy.html">প্রাইভেসি</a></p>
    </div>
  </div>
</footer>`,
};

// Analytics: only on the live address, loaded after the page itself. Advertising storage is off everywhere, cookies are off in the EEA, UK and Switzerland.
const analytics = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}if(/(^|\\.)eximobd\\.com$/.test(location.hostname)){gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});gtag('consent','default',{analytics_storage:'denied',region:${JSON.stringify('AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB CH'.split(' ')).replace(/"/g, "'")}});gtag('js',new Date());gtag('config','${site.ga4}');addEventListener('load',function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${site.ga4}';document.head.appendChild(s)})}</script>`;

function layout({ title, description, root, active = '', body, path, schema = [], lang = 'en' }) {
  const bn = lang === 'bn';
  const enAlt = bn ? EN_PAIRS[path] : path;
  const bnAlt = bn ? path : BN_PAIRS[path];
  const ddLinks = (list) => list.map(([h, t, s]) => `<a href="${root}${h}">${t}<small>${s}</small></a>`).join('');
  const dest = regions.map(([r, label]) => `<div><p class="f-h">${label}</p>${byRegion(r).filter(inMenu).map((c) => `<a href="${root}countries/${c.slug}.html">${c.name}</a>`).join('')}${r === 'Europe' ? `<a class="dd-all" href="${root}europe.html">All ${euCount} in Europe ${A}</a>` : ''}</div>`).join('');
  const act = (k) => (active === k ? ' is-active' : '');
  const url = pageUrl(path);
  const graph = [orgSchema, breadcrumbSchema(path), ...schema].filter(Boolean);
  const css = STYLE.replace(/url\(\.\.\/fonts\//g, `url(${root}assets/fonts/`);
  return `<!doctype html>
<html lang="${lang}" data-root="${root}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta property="og:site_name" content="${site.name}">
<meta property="og:locale" content="${bn ? 'bn_BD' : 'en_US'}">
${bnAlt && enAlt ? `<link rel="alternate" hreflang="en" href="${pageUrl(enAlt)}">\n<link rel="alternate" hreflang="bn" href="${pageUrl(bnAlt)}">\n<link rel="alternate" hreflang="x-default" href="${pageUrl(enAlt)}">` : ''}
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${site.url}/assets/img/logo-512.png">
<meta property="og:image:width" content="512">
<meta property="og:image:height" content="512">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#faf8f3">
${site.gscVerification ? `<meta name="google-site-verification" content="${site.gscVerification}">\n` : ''}<link rel="icon" type="image/png" sizes="32x32" href="${root}assets/img/favicon-32.png">
<link rel="apple-touch-icon" href="${root}assets/img/apple-touch-icon.png">
${bn ? `<link rel="preload" href="${root}assets/fonts/noto-serif-bengali.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="${root}assets/fonts/noto-sans-bengali.woff2" as="font" type="font/woff2" crossorigin>` : `<link rel="preload" href="${root}assets/fonts/newsreader-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${root}assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>`}
<style>${css}</style>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
${site.ga4 ? `${analytics}\n` : ''}</head>
<body>
${ICONS}
<a class="sr-only" href="#main">${bn ? 'মূল লেখায় যান' : 'Skip to content'}</a>
${bn ? bnChrome.header({ root, path, enAlt }) : `<header class="header">
  <div class="wrap">
    <a class="brand" href="${root}index.html" aria-label="${site.name} home"><img src="${root}assets/img/logo-68.jpg" alt="" width="34" height="34"><span>${site.name}</span></a>
    <nav class="nav" aria-label="Main">
      <div class="nav-item${act('destinations')}"><button type="button">Destinations</button><div class="dd dd--dest">${dest}<div class="dd-foot"><a href="${root}destinations.html">Compare all destinations ${A}</a></div></div></div>
      <div class="nav-item${act('visas')}"><button type="button">Visas</button><div class="dd">${visaTypes.map((v) => `<a href="${root}visas/${v.key}.html">${v.title}<small>${v.short}</small></a>`).join('')}</div></div>
      <a class="${act('work').trim()}" href="${root}work-abroad.html">Work abroad</a>
      <div class="nav-item${act('migration')}"><button type="button">Migration</button><div class="dd">${ddLinks(migrationLinks)}</div></div>
      <div class="nav-item${act('study')}"><button type="button">Study</button><div class="dd">${ddLinks(studyLinks)}</div></div>
      <a class="${act('guides').trim()}" href="${root}guides.html">Guides</a>
      <a class="${act('contact').trim()}" href="${root}contact.html">Contact</a>
    </nav>
    <a class="lang-switch" href="${root}${bnAlt || 'bn/index.html'}" hreflang="bn" lang="bn">বাংলা</a>
    <a class="btn header-cta" href="${root}contact.html#book">Book a consultation</a>
    <button class="menu-btn" type="button" data-drawer-open aria-expanded="false" aria-controls="drawer">Menu</button>
  </div>
</header>
<div class="drawer" id="drawer" aria-hidden="true">
  <div class="wrap">
    <div class="drawer-top"><a class="brand" href="${root}index.html"><img src="${root}assets/img/logo-68.jpg" alt="" width="34" height="34"><span>${site.name}</span></a><button class="menu-btn" style="display:inline-block;margin:0" type="button" data-drawer-close>Close</button></div>
    <details><summary>Destinations</summary><div class="d-sub"><a href="${root}europe.html"><strong>All Europe (${euCount})</strong></a><a href="${root}destinations.html"><strong>Compare all</strong></a>${countries.filter(inMenu).map((c) => `<a href="${root}countries/${c.slug}.html">${c.name}</a>`).join('')}</div></details>
    <details><summary>Visas</summary><div class="d-sub">${visaTypes.map((v) => `<a href="${root}visas/${v.key}.html">${v.title}</a>`).join('')}</div></details>
    <a class="d-link" href="${root}work-abroad.html">Work abroad</a>
    <details><summary>Migration</summary><div class="d-sub">${migrationLinks.map(([h, t]) => `<a href="${root}${h}">${t}</a>`).join('')}</div></details>
    <details><summary>Study</summary><div class="d-sub">${studyLinks.map(([h, t]) => `<a href="${root}${h}">${t}</a>`).join('')}</div></details>
    <a class="d-link" href="${root}guides.html">Guides</a>
    <a class="d-link" href="${root}quiz.html">Quiz</a>
    <a class="d-link" href="${root}about.html">About</a>
    <a class="d-link" href="${root}contact.html">Contact</a>
    <a class="d-link" href="${root}${bnAlt || 'bn/index.html'}" lang="bn">বাংলা</a>
    <a class="btn btn--block" href="${root}contact.html#book">Book a consultation ${A}</a>
  </div>
</div>`}
<main id="main">
${body}
</main>
${bn ? bnChrome.footer({ root }) : `<footer class="footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-about">
        <a class="brand" href="${root}index.html"><img src="${root}assets/img/logo-68.jpg" alt="" width="34" height="34"><span>${site.name}</span></a>
        <p>Independent advice on studying, working and settling abroad — for students, workers and professionals from Bangladesh.</p>
      </div>
      <div><p class="f-h">Visas</p><ul>${visaTypes.map((v) => `<li><a href="${root}visas/${v.key}.html">${v.label}</a></li>`).join('')}</ul></div>
      <div><p class="f-h">Services</p><ul><li><a href="${root}work-abroad.html">Work abroad</a></li><li><a href="${root}guides.html">Guides</a></li><li><a href="${root}quiz.html">Quiz</a></li>${migrationLinks.concat(studyLinks).map(([h, t]) => `<li><a href="${root}${h}">${t}</a></li>`).join('')}</ul></div>
      <div><p class="f-h">Destinations</p><ul>${['uk', 'canada', 'australia', 'germany', 'saudi-arabia', 'japan', 'malaysia'].map((s) => countries.find((c) => c.slug === s)).map((c) => `<li><a href="${root}countries/${c.slug}.html">${c.name}</a></li>`).join('')}<li><a href="${root}destinations.html">All destinations</a></li></ul></div>
      <div><p class="f-h">Contact</p><ul>
        <li><a href="tel:${tel}">${site.phone}</a></li>
        <li><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>
        <li><a href="mailto:${site.email}">${site.email}</a></li>
        <li>Official office (Italy) — <a href="${site.officeMap}" target="_blank" rel="noopener">${site.office}</a></li>
        <li>China office — <a href="${site.officeChinaMap}" target="_blank" rel="noopener">${site.officeChina}</a></li>
        <li><a href="${site.facebook}" target="_blank" rel="noopener">Facebook</a></li>
        <li><a href="${root}about.html">About us</a></li>
      </ul></div>
    </div>
    <div class="footer-base">
      <span>© ${year} ${site.legal}</span>
      <p>Visa, residence and citizenship decisions are made only by the relevant government. Requirements change often; information here is general guidance and is confirmed during consultation. Overseas employment is processed through BMET-licensed recruiting agencies. <a href="${root}privacy.html">Privacy</a></p>
    </div>
  </div>
</footer>`}
${mbar(root, bn)}
<script defer src="${root}assets/js/data.js"></script>
<script defer src="${root}assets/js/main.js"></script>
</body>
</html>`;
}

// ---------- visual components ----------
const ICON_PATHS = {
  study: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.2V16c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.8"/><path d="M22 9v5.5"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5.2A2.2 2.2 0 0 1 10.7 3h2.6a2.2 2.2 0 0 1 2.2 2.2V7"/><path d="M3 12.5h18"/>',
  tourist: '<path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  family: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17.5 14c2.6 0 4.2 1.9 4.2 4.8"/>',
  medical: '<path d="M20.4 5.6a5 5 0 0 0-7.1 0L12 6.9l-1.3-1.3a5 5 0 0 0-7.1 7.1L12 21.1l8.4-8.4a5 5 0 0 0 0-7.1z"/><path d="M3.5 12h4l2-3 3 6 2-3h6"/>',
  skilled: '<path d="M3 20.5h18"/><path d="M5.5 20.5v-5h3.5v5M10.25 20.5V10h3.5v10.5M15 20.5V4.5h3.5v16"/>',
  nomad: '<rect x="4" y="4.5" width="16" height="10.5" rx="1.5"/><path d="M2 19h20"/>',
  passport: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="12" cy="10" r="3.5"/><path d="M9 17h6"/>',
  language: '<path d="M4 4.5h16v11.5H9.5L4 20.5z"/><path d="M8 8.5h8M8 12h5"/>',
  career: '<circle cx="12" cy="12" r="9.5"/><path d="M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.2 2"/>',
  chat: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20.5l1.4-4.9A8.5 8.5 0 1 1 20.5 11.5z"/>',
  phone: '<path d="M21.5 16.4v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.6 3.7 2 2 0 0 1 3.6 1.5h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L7.5 9.4a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  shield: '<path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.6v.01"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.8 3.9 6 3.9 9.5s-1.3 6.7-3.9 9.5c-2.6-2.8-3.9-6-3.9-9.5s1.3-6.7 3.9-9.5z"/>',
  tap: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10l4.3.9a2 2 0 0 1 1.6 2.2l-.6 5A3 3 0 0 1 14.3 21h-3.1a3 3 0 0 1-2.4-1.2L5.5 15.4a1.5 1.5 0 0 1 2.2-2L9 14.5"/>',
};
const ICONS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(ICON_PATHS).map(([k, p]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</symbol>`).join('')}</defs></svg>`;
const ic = (n, cls = '') => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const bnDigits = (s) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

const svcIcon = (h) => ({ 'scholarships.html': 'study', 'work-abroad.html': 'work', 'skilled-migration.html': 'skilled', 'tourist.html': 'tourist', 'digital-nomad.html': 'nomad', 'residency-citizenship.html': 'passport', 'languages.html': 'language', 'career-counselling.html': 'career' })[h.split('/').pop()] || 'globe';
const serviceGrid = (root, list) => `<div class="svc">${list.map(([h, t, d]) => `<a href="${root}${h}"><span class="svc-ic">${ic(svcIcon(h))}</span><h3>${t}</h3><p>${d}</p>${A}</a>`).join('')}</div>`;

const goalChips = (labels, active, aria) => `<div class="goals" role="group" aria-label="${aria}" data-goals>${visaTypes.map((v) => `<button type="button" data-goal="${v.key}" aria-pressed="${v.key === active}"${v.key === active ? ' class="is-on"' : ''}>${ic(v.key)}<span>${labels[v.key]}</span></button>`).join('')}</div>`;

const figNum = (s) => { const m = String(s).replace(/,/g, '').match(/\d+/); return m ? Number(m[0]) : 0; };
const marketChart = (rows, { root, lang = 'en' }) => {
  const bn = lang === 'bn';
  const max = Math.max(...rows.map((m) => figNum(m.figure)));
  const L = bn ? { s: 'প্রধান খাত', r: 'পথ', g: 'পুরো গাইড দেখুন' } : { s: 'Main sectors', r: 'Route', g: 'Open the full guide' };
  return `<div class="mkts">${rows.map((m) => {
    const [fig, status, sectors, route] = bn ? BN.marketsBn[m.name] : [m.figure, m.status, m.sectors, m.route];
    const name = bn ? (m.slug ? BN.countryNames[m.slug] : 'ওমান') : m.name;
    const v = figNum(m.figure);
    const href = m.slug ? (bn && BN.countriesBn[m.slug] ? `${root}bn/countries/${m.slug}.html#work` : `${root}countries/${m.slug}.html#work`) : null;
    return `<details class="mk"><summary><span class="mk-name">${name}</span><span class="mk-bar">${v ? `<i style="--w:${Math.max(1.5, (v / max) * 100).toFixed(1)}%"></i>` : ''}</span><span class="mk-fig">${fig}</span><span class="status${statusClass(m.status)}">${status}</span></summary><div class="mk-body"><dl><div><dt>${L.s}</dt><dd>${sectors}</dd></div><div><dt>${L.r}</dt><dd>${route}</dd></div></dl>${href ? `<a class="tlink" href="${href}">${L.g} ${A}</a>` : ''}</div></details>`;
  }).join('')}</div>`;
};

const checklist = (id, points, bn = false) => `<div class="ck" data-checklist="${id}">
        <div class="ck-head"><span>${bn ? 'আপনার প্রস্তুতি' : 'Your readiness'}</span><span class="ck-count" data-ck-count>${bn ? bnDigits(`0 / ${points.length}`) : `0 / ${points.length}`}</span></div>
        <div class="ck-bar"><i data-ck-bar></i></div>
        <ul>${points.map((p, i) => `<li><label><input type="checkbox" data-ck="${i}"><span class="ck-box">${ic('check')}</span><span>${p}</span></label></li>`).join('')}</ul>
        <p class="small ck-hint">${bn ? 'যা আপনার আছে বা হয়ে গেছে তাতে টিক দিন — শুধু এই ডিভাইসে সংরক্ষিত থাকে।' : 'Tick what you already have or have done — saved on this device only.'}</p>
      </div>`;
const procChip = (time, bn = false) => `<div class="vchips"><span class="chip">${ic('clock')}<span><small>${bn ? 'সাধারণ প্রসেসিং সময়' : 'Typical processing'}</small>${time}</span></span></div>`;

const mbar = (root, bn) => `<nav class="mbar" aria-label="${bn ? 'দ্রুত যোগাযোগ' : 'Quick contact'}" data-mbar><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${ic('chat')}<span>WhatsApp</span></a><a href="tel:${tel}">${ic('phone')}<span>${bn ? 'কল' : 'Call'}</span></a><a class="is-main" href="${root}${bn ? 'bn/' : ''}contact.html#book">${ic('calendar')}<span>${bn ? 'পরামর্শ নিন' : 'Book'}</span></a></nav>`;

// ---------- trust & reassurance ----------
const trustStrip = (c, bn = false) => {
  const src = officialSources[c.slug] || []; // BMET left out: its site's certificate currently fails in browsers
  const study = c.study !== false && c.facts && !Array.isArray(c.facts);
  const L = bn
    ? { rev: 'হালনাগাদ', revV: BN.ui.reviewed, chk: 'Eximo পরামর্শদাতা যাচাই করেছেন', bud: 'পড়াশোনার খরচ', budV: ['', 'কম', 'মাঝারি', 'বেশি'], intake: 'পরের ইনটেক', src: 'সরকারি উৎস' }
    : { rev: 'Reviewed', revV: site.reviewed, chk: 'Checked by an Eximo advisor', bud: 'Study budget', budV: ['', 'Lower', 'Mid-range', 'Higher'], intake: 'Next intake', src: 'Official sources' };
  if (c.researched) Object.assign(L, bn ? { revV: EU_REVIEWED_BN, chk: 'সরকারি ও সংবাদ উৎস থেকে; আবেদনের আগে নিশ্চিত করুন' } : { rev: 'Updated', revV: EU_REVIEWED, chk: 'From public sources; confirm before applying' });
  return `<div class="trust">
      <span class="t-item">${ic('calendar')}<span><small>${L.rev}</small>${L.revV}</span></span>
      <span class="t-item">${ic('shield')}<span><small>${c.researched ? (bn ? 'তথ্যের ভিত্তি' : 'Based on') : bn ? 'যাচাই' : 'Verified'}</small>${L.chk}</span></span>
      ${study && c.cost ? `<span class="t-item">${ic('info')}<span><small>${L.bud}</small>${L.budV[c.cost]}</span></span>` : ''}
      ${src.length ? `<span class="t-item t-src">${ic('globe')}<span><small>${L.src}</small>${src.map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${l}</a>`).join('')}</span></span>` : ''}
    </div>`;
};
const nextSteps = (bn = false) => {
  const items = bn
    ? [['১', 'আমরা আপনার বার্তা পড়ি', 'এক কার্যদিবসের মধ্যে একজন পরামর্শদাতা হোয়াটসঅ্যাপ বা ফোনে উত্তর দেন।'], ['২', 'বিনামূল্যে প্রথম পরামর্শ', 'আপনার প্রোফাইল দেখে সৎভাবে জানাই কোন পথ বাস্তবসম্মত।'], ['৩', 'লিখিত পরিকল্পনা ও ফি', 'কাজ শুরুর আগে ধাপ, সময় ও খরচ লিখিতভাবে পান।']]
    : [['1', 'We read your message', 'An advisor replies on WhatsApp or by phone within one working day.'], ['2', 'Free first consultation', 'We review your profile and tell you honestly which routes are realistic.'], ['3', 'Written plan and fees', 'You get the steps, timeline and costs in writing before any work starts.']];
  return `<div class="nexts"><p class="label" style="margin-bottom:18px">${bn ? 'এরপর যা হবে' : 'What happens next'}</p><ol>${items.map(([n, t, d]) => `<li><span class="n">${n}</span><div><strong>${t}</strong><p>${d}</p></div></li>`).join('')}</ol></div>`;
};
// ---------- shared blocks ----------
const phead = ({ root, crumbs, label, h1, lede, extra = '', review = true }) => `
<section class="phead">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${root}index.html">Home</a>${crumbs.map((c) => `<span aria-hidden="true">/</span>${c}`).join('')}</nav>
    <div class="phead-grid">
      <div><span class="label">${label}</span><h1>${h1}</h1></div>
      <div><p class="lede">${lede}</p>${review ? `<p class="small" style="margin:18px 0 0">Last reviewed: ${site.reviewed}</p>` : ''}</div>
    </div>
    ${extra}
  </div>
</section>`;

const head = (n, label, h2, p = '') => `<div class="head"><div><span class="label"><b>${n}</b>${label}</span><h2>${h2}</h2></div>${p ? `<p class="body-lg">${p}</p>` : ''}</div>`;

const steps = (items, row = false) => `<ol class="steps${row ? ' steps--row' : ''}">${items.map(([t, d]) => `<li><div><h3>${t}</h3>${d ? `<p>${d}</p>` : ''}</div></li>`).join('')}</ol>`;

const cta = (root, h = 'Not sure which route <em>fits you?</em>', p = 'Book a consultation. We review your profile and give you a straight answer — including when the honest answer is “not yet”.') => `
<section class="cta">
  <div class="wrap cta-grid">
    <div><h2>${h}</h2><p>${p}</p></div>
    <div class="cta-actions">
      <a class="btn btn--paper btn--block" href="${root}contact.html#book">Book a consultation ${A}</a>
      <a class="btn btn--ghost-light btn--block" href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">Message us on WhatsApp</a>
    </div>
  </div>
</section>`;

const statusClass = (s) => (/restrict|suspend/i.test(s) ? ' status--stop' : /limited|reopen|quota|with/i.test(s) ? ' status--warn' : '');

const marketTable = (root, rows) => `
<p class="mk-hint">${ic('tap')}Tap a country to see sectors and the hiring route</p>
${marketChart(rows, { root })}
<p class="source">Approximate departures in 2025 from BMET data as reported by The Business Standard and BSS (January 2026). *UAE figure is January–August 2026 (BMET via bdnews24). Market status reflects reporting up to late 2026 and changes often — we confirm before you commit.</p>`;

const consultForm = (id = 'book') => `
<div id="${id}">
  <form class="form" data-form data-wa="${site.whatsapp}" novalidate>
    <div class="fld"><label for="f-name">Full name</label><input class="in" id="f-name" name="name" required autocomplete="name"></div>
    <div class="fld"><label for="f-phone">Phone / WhatsApp</label><input class="in" id="f-phone" name="phone" type="tel" required autocomplete="tel"></div>
    <div class="fld full"><label for="f-email">Email</label><input class="in" id="f-email" name="email" type="email" autocomplete="email"></div>
    <div class="fld"><label for="f-goal">Interested in</label><select class="in" id="f-goal" name="goal">${visaTypes.map((v) => `<option>${v.title}</option>`).join('')}<option>Work abroad</option><option>Skilled migration</option><option>Digital nomad visa</option><option>Residency / second citizenship</option><option>Language course</option><option>Scholarships</option><option>Career counselling</option></select></div>
    <div class="fld"><label for="f-country">Destination</label><select class="in" id="f-country" name="country"><option>Not decided</option>${countries.map((c) => `<option>${c.name}</option>`).join('')}</select></div>
    <div class="fld full"><label for="f-msg">Your background (optional)</label><textarea class="in" id="f-msg" name="message" placeholder="e.g. BSc in Civil Engineering, 4 years’ experience, IELTS 7.0"></textarea></div>
    <div class="full form-send"><button class="btn" type="submit">Send via WhatsApp ${A}</button><p class="trust-note">${ic('shield')}<span><strong>Private and free.</strong> Your details go only to our advisors, are used only to reply to you and are never shared or sold.</span></p></div>
  </form>
  <div class="form-done" aria-live="polite"><h3>Almost done — press send in WhatsApp.</h3><p class="muted" style="margin-top:10px">Your details are ready in a WhatsApp message to our advisors. If it didn’t open, <a class="tlink" href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">open WhatsApp</a>.</p></div>
</div>`;

const compareTool = () => `
<div class="compare" data-compare>
  <form onsubmit="return false">
    <ol class="cprog" aria-label="Your answers"><li data-step="goal">Goal</li><li data-step="budget">Budget</li><li data-step="ielts">English</li><li data-step="pref">Priorities</li></ol>
    <div class="ctrl"><span class="ctrl-label">Main goal</span><div class="opts" data-opt="goal"><button type="button" class="is-on" data-v="study">Study</button><button type="button" data-v="work">Work</button><button type="button" data-v="settle">Settle</button></div></div>
    <div class="ctrl"><span class="ctrl-label">Yearly budget</span><div class="opts" data-opt="budget"><button type="button" data-v="1">Under ৳15L</button><button type="button" class="is-on" data-v="2">৳15–35L</button><button type="button" data-v="3">৳35L+</button></div></div>
    <div class="ctrl"><div class="range-head"><label class="ctrl-label" for="c-ielts" style="margin:0">IELTS or equivalent</label><output data-ielts-val>6.5</output></div><input id="c-ielts" type="range" min="0" max="9" step="0.5" value="6.5" data-ielts><div class="range-ends"><span>No test yet</span><span>9.0</span></div></div>
    <div class="ctrl"><span class="ctrl-label">Also important</span>
      <label class="check"><input type="checkbox" data-pref="pr" checked> Path to permanent residence</label>
      <label class="check"><input type="checkbox" data-pref="english"> English-speaking country</label>
      <label class="check"><input type="checkbox" data-pref="near"> Close to Bangladesh</label>
    </div>
  </form>
  <div><div class="results" data-results aria-live="polite"></div><p class="source">Indicative only, based on typical costs and entry requirements. Your advisor confirms options for your profile.</p></div>
</div>`;

const directory = (root, key) => `<div class="chips" role="group" aria-label="Filter by region" data-filter><button type="button" class="is-on" aria-pressed="true" data-f="all">All <small>${countries.length}</small></button>${regions.map(([r, label]) => `<button type="button" aria-pressed="false" data-f="${r}">${label} <small>${byRegion(r).length}</small></button>`).join('')}</div><div class="dcards">${countries.map((c) => { const p = c.primary || 'study'; return `<a href="${root}countries/${c.slug}.html${key ? `#${key}` : ''}" data-region="${c.region}"><span class="cc">${c.flag.toUpperCase()}</span><span class="dc-name">${c.name}</span><span class="dc-tag">${key ? c.visas[key].time : `${ic(p)}${visaTypes.find((v) => v.key === p).label}`}</span></a>`; }).join('')}</div>`;

const workerHelp = [
  'Agency licence, employer and visa verification before you pay',
  'Contract review — salary, hours, housing and return ticket',
  'Medical, skills test and BMET clearance guidance',
  'Language and skills course referrals to raise your wage',
];

// ---------- pages ----------
function home() {
  const root = '';
  const services = [
    ['scholarships.html', 'Study abroad & scholarships', `University shortlists, funding searches and student visas for ${countries.length} destinations.`],
    ['work-abroad.html', 'Work abroad', 'Safe, verified routes to the Gulf, Asia and Europe — from Saudi Arabia to Italy.'],
    ['skilled-migration.html', 'Skilled migration', 'Points-based permanent residence in Canada, Australia, New Zealand, the UK and Germany.'],
    ['visas/tourist.html', 'Visit, family & medical visas', 'Tourist, Umrah, spouse, parent and treatment visas, prepared properly the first time.'],
    ['digital-nomad.html', 'Digital nomad visas', 'Residence for remote workers and freelancers in Thailand, Malaysia, Dubai, Spain and more.'],
    ['residency-citizenship.html', 'Residency & second citizenship', 'Investment programmes, handled with licensed lawyers in each programme country.'],
    ['languages.html', 'Language courses', 'IELTS, German, Japanese, Korean and Italian — taught by our partner institutes.'],
    ['career-counselling.html', 'Career counselling', 'Decide where you want to be in five years, then choose the course and country.'],
  ];
  const body = `
<section class="hero">
  <div class="wrap">
    <div class="hero-grid">
      <div><span class="label">${site.name} · Genova, Italy</span><h1>Considered advice for a life <em>abroad.</em></h1></div>
      <div class="hero-aside">
        <p class="lede">We help students, workers and professionals choose where to go, how to fund it and which visa gets them there — then prepare every document with care.</p>
        <div class="hero-actions"><a class="btn" href="contact.html#book">Book a free consultation ${A}</a></div>
      </div>
    </div>
    <div class="finder" data-finder data-root="${root}">
      <span class="f-label">Find your route</span>
      <span>I’d like to</span>
      <select aria-label="Goal" data-f-goal>${visaTypes.map((v) => `<option value="${v.key}">${verbs[v.key]}</option>`).join('')}</select>
      <span>in</span>
      <select aria-label="Destination" data-f-country>${countries.map((c) => `<option value="${c.slug}">${c.name}</option>`).join('')}</select>
      <a class="btn f-go" href="#" data-f-link>View route ${A}</a>
    </div>
    <div class="finder-meta" aria-live="polite"><span><strong data-f-name></strong></span><span data-f-time></span></div>
  </div>
</section>

<section class="sec sec--flush figs">
  <div class="wrap">
    <div class="figures">
      <div><strong data-count="1.13" data-dec="2" data-suf="m">1.13m</strong><span>Bangladeshis left for overseas jobs in 2025</span><small>Source: BMET</small></div>
      <div><strong data-count="${countries.length}">${countries.length}</strong><span>Destinations we advise on, each across five visa categories</span></div>
      <div><strong data-count="101">101</strong><span>Countries where Bangladesh permits dual citizenship</span><small>Source: Ministry of Home Affairs</small></div>
    </div>
  </div>
</section>

<section class="sec sec--flush" id="services">
  <div class="wrap">
    ${head('01', 'What we do', 'Eight services, <em>one advisor.</em>', 'The person who assesses your profile is the person who checks your file before it is submitted.')}
    ${serviceGrid(root, services)}
  </div>
</section>

<section class="sec sec--sm"><div class="wrap">${hubPromo(root)}</div></section>

<section class="sec band">
  <div class="wrap">
    ${head('02', 'Work abroad', 'Where Bangladeshis <em>are working</em> now.', 'Saudi Arabia took about two in every three workers who left in 2025. We help you choose a market with care, and check every offer before you pay.')}
    ${marketTable(root, workMarkets.slice(0, 7))}
    <p style="margin-top:36px"><a class="tlink" href="work-abroad.html">All markets, the departure process and how to avoid fraud ${A}</a></p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    ${head('03', 'Destinations', `${countries.length} countries, <em>five visa types</em> each.`, 'Study, work, visit, family and medical requirements laid out the same way for every country, so you can compare.')}
    ${directory(root)}
  </div>
</section>

<section class="sec sec--sm sec--tint" id="compare"><div class="wrap"><a class="qz-promo" href="destinations.html#compare"><span class="qz-promo-n" aria-hidden="true">${ic('study')}</span><span><strong>Which country fits your profile?</strong><span>Set your goal, budget and English score to get a ranked shortlist.</span></span><span class="btn">Find my country ${A}</span></a></div></section>

<section class="sec">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>04</b>Languages</span><h2>Learn the language <em>before</em> you go.</h2><p class="body-lg" style="margin-top:20px">Language scores decide admissions, work visas and migration points. We place you with a verified partner institute and track your progress to the exam.</p><a class="tlink" href="languages.html">All language courses ${A}</a></div>
    <div class="lcards">${languageCourses.map((l) => `<a href="${courseHref(courseOf(l))}"><span class="lc-top">${ic('language')}<b>${l.lang}</b></span><span class="lc-exam">${l.exam}</span><span class="lc-for">${l.for}</span></a>`).join('')}</div>
  </div>
</section>

<section class="sec sec--tint">
  <div class="wrap">
    ${head('05', 'How we work', 'From first call <em>to arrival.</em>')}
    ${steps([
      ['Profile review', 'Grades, experience, budget and goals — free of charge.'],
      ['Written options', 'A shortlist of countries and routes with realistic costs and risks.'],
      ['Applications', 'Admissions, scholarships, employer or programme paperwork.'],
      ['Visa file', 'Every document checked against current rules before submission.'],
      ['Departure', 'Briefing on housing, banking, BMET clearance and your first weeks.'],
    ], true)}
  </div>
</section>

<section class="sec">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>06</b>Questions</span><h2>Straight <em>answers.</em></h2></div>
    <div class="faq">${faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>

<section class="sec sec--tint">
  <div class="wrap cols">
    <div><span class="label"><b>07</b>Contact</span><h2>Talk to an <em>advisor.</em></h2><p class="body-lg" style="margin-top:20px">The first consultation is free. Bring your transcripts, passport and any offer letters — we will tell you exactly where you stand.</p>
      <dl class="contact-dl"><div><dt>Phone</dt><dd><a href="tel:${tel}">${site.phone}</a></dd></div><div><dt>Email</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div><div><dt>WhatsApp</dt><dd><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${site.phone}</a></dd></div><div><dt>Official office (Italy)</dt><dd><a href="${site.officeMap}" target="_blank" rel="noopener">${site.office}</a></dd></div><div><dt>China office</dt><dd><a href="${site.officeChinaMap}" target="_blank" rel="noopener">${site.officeChina}</a></dd></div><div><dt>Facebook</dt><dd><a href="${site.facebook}" target="_blank" rel="noopener">facebook.com/eximobd</a></dd></div></dl>
    </div>
    ${consultForm()}
  </div>
</section>`;
  return layout({ title: `${site.name} | Study Abroad, Work Visa & Migration Consultancy`, description: `Study abroad, work visas, skilled migration and second residency for Bangladeshi students, workers and professionals. ${countries.length} countries, five visa types. Free consultation.`, root, body, path: 'index.html', schema: [{ '@type': 'WebSite', '@id': `${site.url}/#website`, url: `${site.url}/`, name: site.name, publisher: { '@id': `${site.url}/#org` }, inLanguage: 'en' }, faqSchema(faqs)] });
}

// Where Bangladeshis lodge each kind of file, and whether the work route is open today
function whereBox(c, bn = false) {
  if (!c.researched) return '';
  if (bn) {
    const d = BN.countriesBn[c.slug];
    return `<div class="where">
      <div><small>স্বল্পমেয়াদি সফর (সর্বোচ্চ ৯০ দিন)</small><strong>${shortStay[c.short].bn}</strong></div>
      <div><small>কাজ, পড়াশোনা বা পরিবারের ফাইল</small><strong>${longStay[c.long].bn}</strong><p>${d.longText}</p></div>
      <div><small>বাংলাদেশিদের কাজের পথ</small><strong class="status${workStatus[c.work].cls}">${workStatus[c.work].bn}</strong><p>${d.workText}</p></div>
    </div>`;
  }
  return `<div class="where">
      <div><small>Short visit (up to 90 days)</small><strong>${shortStay[c.short].en}</strong></div>
      <div><small>Work, study or family file</small><strong>${longStay[c.long].en}</strong><p>${c.longText}</p></div>
      <div><small>Work route for Bangladeshis</small><strong class="status${workStatus[c.work].cls}">${workStatus[c.work].en}</strong><p>${c.workText}</p></div>
    </div>`;
}

function countryPage(c) {
  const root = '../';
  const primary = c.primary || 'study';
  const panels = visaTypes.map((vt) => {
    const v = c.visas[vt.key];
    return `
<section class="panel" id="${vt.key}" role="tabpanel" aria-labelledby="tab-${vt.key}"${vt.key !== primary ? ' hidden' : ''}>
  <div class="wrap visa-grid">
    <div>
      <span class="label">${vt.label} · ${c.name}</span>
      <h2>${v.name}</h2>
      <p class="lede">${v.summary}</p>
      ${procChip(v.time)}
      <h3 class="h4" style="margin-bottom:14px">Key requirements</h3>
      ${checklist(`${c.slug}-${vt.key}`, v.points)}
      <div class="callout callout--ic">${ic('info')}<div><strong>Good to know</strong>${v.note}</div></div>
    </div>
    <aside class="aside">
      <h3>How we help</h3>
      <ul class="plain">${(vt.key === 'work' && c.study === false ? workerHelp : vt.help.slice(0, 4)).map((h) => `<li>${h}</li>`).join('')}</ul>
      <a class="btn btn--block" href="${root}contact.html#book">Start my application ${A}</a>
      <a class="btn btn--line btn--block" href="${root}visas/${vt.key}.html">Compare ${vt.label.toLowerCase()} visas</a>
      <p class="small" style="margin-top:16px">Applications for ${c.name}: <a href="mailto:${appEmail(c)}">${appEmail(c)}</a></p>
    </aside>
  </div>
</section>`;
  }).join('');
  const facts = `<dl class="facts">${factsOf(c).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const body = `
${phead({ root, crumbs: [`<a href="${root}destinations.html">Destinations</a>`, `<span>${c.name}</span>`], label: `${regions.find(([r]) => r === c.region)[1]} · Visa guide for Bangladeshi nationals`, h1: c.name, lede: c.intro, extra: trustStrip(c) + facts + whereBox(c), review: false })}
<div class="tabs-bar"><div class="wrap"><div class="tabs" role="tablist" aria-label="Visa types">
  ${visaTypes.map((vt) => `<button class="tab" role="tab" id="tab-${vt.key}" aria-controls="${vt.key}" aria-selected="${vt.key === primary}" data-tab="${vt.key}">${ic(vt.key)}<span>${vt.label}</span></button>`).join('')}
</div></div></div>
${panels}
${c.slug === 'china' ? `<section class="sec sec--sm sec--tint"><div class="wrap cols"><div><span class="label">Our China office</span><h2>On the ground in <em>Dalian.</em></h2></div><div><p class="lede">Eximo has an office in Dalian, Liaoning Province. Students and patients in China can reach us locally; clients in Bangladesh are advised by phone, WhatsApp and video call.</p><dl class="contact-dl"><div><dt>Address</dt><dd><a href="${site.officeChinaMap}" target="_blank" rel="noopener">${site.officeChina}</a></dd></div><div><dt>WhatsApp</dt><dd><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${site.phone}</a></dd></div></dl></div></div></section>` : ''}
${c.slug === 'italy' ? `<section class="sec sec--sm sec--tint"><div class="wrap cols"><div><span class="label">Our official office</span><h2>Based in <em>Genova.</em></h2></div><div><p class="lede">Eximo’s official office is in Sestri Ponente, Genova. Clients in Italy can meet us in person; clients in Bangladesh are advised by phone, WhatsApp and video call.</p><dl class="contact-dl"><div><dt>Address</dt><dd><a href="${site.officeMap}" target="_blank" rel="noopener">${site.office}</a></dd></div><div><dt>WhatsApp</dt><dd><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${site.phone}</a></dd></div></dl></div></div></section>` : ''}
${c.slug === 'lithuania' ? `<section class="sec sec--sm"><div class="wrap">${ltPromo(root)}</div></section>` : hubCountries.some((h) => h[1] === c.slug) ? `<section class="sec sec--sm"><div class="wrap">${hubPromo(root, c.slug)}</div></section>` : ''}
${quizzes.some((z) => z.key === c.slug) ? quizPromo(root, false, c.slug) : ''}
${c.region === 'Europe' ? artStrip(root, false, c.slug) : ''}
<section class="sec sec--sm" style="margin-top:56px">
  <div class="wrap"><span class="label">More in ${regions.find(([r]) => r === c.region)[1]}</span><div class="others">${byRegion(c.region).filter((o) => o.slug !== c.slug).map((o) => `<a href="${o.slug}.html">${o.name}</a>`).join('')}${c.region === 'Europe' ? `<a href="${root}europe.html">Europe overview ${A}</a>` : ''}<a href="${root}destinations.html">All ${countries.length} destinations ${A}</a></div></div>
</section>
${cta(root, `Planning a move to <em>${c.name}?</em>`)}`;
  return layout({ title: `${c.name} Visa from Bangladesh: ${visaTypes.find((v) => v.key === (c.primary || 'study')).label} & More | ${site.name}`, description: clip(`${c.name} visa guide for Bangladeshi nationals: ${c.visas[c.primary || 'study'].name}, plus study, work, tourist, family and medical visa requirements and processing times.`), root, active: 'destinations', body, path: `countries/${c.slug}.html`, schema: [faqSchema(visaTypes.map((vt) => { const v = c.visas[vt.key]; return [`What do I need for a ${c.name} ${vt.label.toLowerCase()} visa from Bangladesh?`, `${v.name}: ${v.summary} Key requirements: ${v.points.join('; ')}. ${v.note} Typical processing: ${v.time}.`]; }))] });
}

function visaPage(vt) {
  const root = '../';
  const body = `
${phead({ root, crumbs: ['<span>Visas</span>', `<span>${vt.title}</span>`], label: `${vt.label} visas`, h1: `${vt.title.split(' ')[0]} <em>${vt.title.split(' ').slice(1).join(' ')}</em>`, lede: vt.intro })}
<section class="sec sec--flush">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>01</b>What we handle</span><h2>Your file, <em>done properly.</em></h2></div>
    <ul class="ticks ticks--num">${vt.help.map((h) => `<li>${h}</li>`).join('')}</ul>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap">${head('02', 'The process', 'Step by <em>step.</em>')}${steps(vt.steps.map((s) => [s, '']), true)}</div>
</section>
<section class="sec" id="countries">
  <div class="wrap">
    ${head('03', 'By destination', `Choose your <em>country.</em>`, `Opens the ${vt.label.toLowerCase()} visa section for that country, with the full requirement list. Times shown are typical processing times.`)}
    ${directory(root, vt.key)}
  </div>
</section>
${cta(root)}`;
  return layout({ title: `${vt.label} Visa from Bangladesh: ${countries.length} Country Guides | ${site.name}`, description: clip(`${vt.title} for Bangladeshi nationals in ${countries.length} countries. ${vt.intro}`), root, active: 'visas', body, path: `visas/${vt.key}.html`, schema: [{ '@type': 'ItemList', name: `${vt.title} by country`, itemListElement: countries.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.name}: ${c.visas[vt.key].name}`, url: `${site.url}/countries/${c.slug}.html` })) }] });
}

function destinationsPage() {
  const root = '';
  const body = `
${phead({ root, crumbs: ['<span>Destinations</span>'], label: 'Destinations', h1: `${countries.length} countries, <em>compared.</em>`, lede: 'Costs, intakes, post-study options and the right visa for each goal — in one place.' })}
<section class="sec sec--flush">
  <div class="wrap">${head('01', 'All destinations', 'Choose a <em>country.</em>')}${directory(root)}</div>
</section>
<section class="sec sec--tint" id="compare">
  <div class="wrap">${head('02', 'Decision helper', 'Rank destinations <em>for your profile.</em>')}${compareTool()}</div>
</section>
<section class="sec">
  <div class="wrap">${head('03', 'At a glance', 'Study destinations <em>side by side.</em>')}
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>Country</th><th>Cost</th><th>Typical IELTS</th><th>Intakes</th><th>After study</th><th>Residence path</th></tr></thead>
      <tbody>${countries.filter((c) => c.study !== false).map((c) => `<tr><td><a class="row-link" href="countries/${c.slug}.html">${c.name}</a></td><td>${['', 'Lower', 'Mid', 'Higher'][c.cost]}</td><td>${c.ielts.toFixed(1)}+</td><td>${studyOf(c).intakes || '—'}</td><td>${studyOf(c).postStudy || '—'}</td><td>${c.pr ? 'Yes' : 'Limited'}</td></tr>`).join('')}</tbody>
    </table></div>
  </div>
</section>
${cta(root)}`;
  return layout({ title: `Best Countries to Study & Work from Bangladesh | ${site.name}`, description: `Compare ${countries.length} destinations for Bangladeshi students and workers: costs, IELTS requirements, intakes, post-study work and residence pathways.`, root, active: 'destinations', body, path: 'destinations.html' });
}

function workPage() {
  const root = '';
  const body = `
${phead({ root, crumbs: ['<span>Work abroad</span>'], label: 'Overseas employment', h1: 'Work abroad, <em>safely.</em>', lede: 'More than a million Bangladeshis took jobs overseas in 2025. We help you pick the right market, check that the offer is real, and prepare for departure — working only with BMET-licensed recruiting agencies.' })}
<section class="sec band sec--flush">
  <div class="wrap">${head('01', 'Market snapshot', 'The largest destinations <em>for Bangladeshi workers.</em>')}${marketTable(root, workMarkets)}<div class="callout"><strong>Have a European offer?</strong><a class="tlink" href="guides/check-european-work-permit.html">How to check the permit is real</a> · <a class="tlink" href="guides/bmet-clearance-europe.html">BMET clearance</a> · <a class="tlink" href="guides/italy-decreto-flussi-2027.html">Italy 2027 click days</a></div><div class="callout"><strong>Looking at Europe?</strong>See <a class="tlink" href="europe.html">which of the ${euCount} European countries are open to Bangladeshi workers now</a>, and where you apply.</div></div>
</section>
<section class="sec">
  <div class="wrap">
    ${head('02', 'Routes', 'Three ways to <em>work abroad.</em>')}
    <div class="grid-3">
      <div><span class="svc-ic">${ic('shield')}</span><h3>Government channels</h3><p>Government-to-government recruitment with set costs and official selection.</p><ul class="plain"><li><a class="tlink" href="countries/south-korea.html#work">South Korea — EPS via BOESL</a></li><li><a class="tlink" href="countries/japan.html#work">Japan — Specified Skilled Worker</a></li><li><a class="tlink" href="countries/malaysia.html#work">Malaysia — approved channel</a></li></ul></div>
      <div><span class="svc-ic">${ic('work')}</span><h3>Employer recruitment</h3><p>An overseas employer issues a visa through a BMET-licensed agency. This is how most Gulf jobs work.</p><ul class="plain"><li><a class="tlink" href="countries/saudi-arabia.html#work">Saudi Arabia</a></li><li><a class="tlink" href="countries/qatar.html#work">Qatar</a></li><li><a class="tlink" href="countries/kuwait.html#work">Kuwait</a> · <a class="tlink" href="countries/maldives.html#work">Maldives</a></li></ul></div>
      <div><span class="svc-ic">${ic('skilled')}</span><h3>Skilled & professional</h3><p>Sponsored jobs and points-based routes for graduates and experienced professionals.</p><ul class="plain"><li><a class="tlink" href="countries/singapore.html#work">Singapore — S Pass / EP</a></li><li><a class="tlink" href="countries/italy.html#work">Italy — Decreto Flussi & Blue Card</a></li><li><a class="tlink" href="skilled-migration.html">Skilled migration (PR) ${A}</a></li></ul></div>
    </div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>03</b>Before you fly</span><h2>The departure <em>process.</em></h2><p class="body-lg" style="margin-top:20px">Every worker leaving Bangladesh legally goes through these steps. We walk you through each one and check your documents along the way.</p></div>
    ${steps(departureSteps)}
  </div>
</section>
<section class="sec">
  <div class="wrap cols">
    <div><span class="label"><b>04</b>Protect yourself</span><h2>How to spot <em>recruitment fraud.</em></h2></div>
    <div>
      <ul class="ticks ticks--warn">
        <li>The agency cannot show a valid BMET recruiting licence.</li>
        <li>You are asked to pay into a personal bank or mobile-money account.</li>
        <li>The visa cannot be verified on the destination country’s official portal.</li>
        <li>You are promised a “free visa” to work for anyone — this is illegal in the Gulf.</li>
        <li>Someone offers to sell a Korean EPS job, an Italian nulla osta or a Japanese CoE. These are not for sale.</li>
        <li>You are not given a written contract before departure.</li>
      </ul>
      <div class="callout"><strong>Send it to us first</strong>Before you pay anyone, send us your offer letter, visa copy and agency details. We will check them at no cost.</div>
    </div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap cols">
    <div><span class="label"><b>05</b>Prepare</span><h2>Skills and language <em>open better jobs.</em></h2></div>
    <div><p class="body-lg">Japan’s SSW needs JLPT N4 or JFT-Basic, Korea’s EPS needs EPS-TOPIK, and Italy’s long-term permit needs Italian A2. We have language partnerships for Japanese, Korean, Italian, German and IELTS.</p><a class="tlink" href="languages.html">Language courses for workers ${A}</a></div>
  </div>
</section>
${cta(root, 'Have a job offer? <em>Let us check it.</em>', 'We verify the employer, visa and agency, and explain the full cost before you pay anything.')}`;
  return layout({ title: `Work Abroad from Bangladesh: Top Destinations 2026 | ${site.name}`, description: 'Where Bangladeshis work abroad: Saudi Arabia, Qatar, Singapore, Kuwait, Maldives, Italy and more. Routes, BMET process and how to avoid recruitment fraud.', root, active: 'work', body, path: 'work-abroad.html', schema: [{ '@type': 'Article', headline: 'Work abroad from Bangladesh: top destinations, routes and departure process', dateModified: BUILD_DATE, author: { '@id': `${site.url}/#org` }, publisher: { '@id': `${site.url}/#org` } }] });
}

function skilledPage() {
  const root = '';
  const body = `
${phead({ root, crumbs: ['<span>Migration</span>', '<span>Skilled migration</span>'], label: 'Skilled migration', h1: 'Permanent residence, <em>by points.</em>', lede: 'For engineers, IT professionals, nurses, accountants and other graduates with experience. We assess your points honestly, plan your language test and skills assessment, and prepare your profile and application.' })}
<section class="sec sec--flush">
  <div class="wrap">
    ${head('01', 'Programmes', 'Where skilled Bangladeshis <em>can settle.</em>')}
    <div class="tbl-wrap"><table class="tbl tbl--stack">
      <thead><tr><th>Country</th><th>Programme</th><th>Selection</th><th>Key documents</th><th>Leads to</th></tr></thead>
      <tbody>${skilledRoutes.map((r) => `<tr><td><a class="row-link" href="countries/${r.slug}.html#work">${r.country}</a></td><td data-h="Programme">${r.program}</td><td data-h="Selection">${r.basis}</td><td data-h="Documents">${r.key}</td><td data-h="Leads to">${r.outcome}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="source">Points thresholds, occupation lists and draw sizes change every year. We check the current rules for your occupation before you spend on tests or assessments.</p>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>02</b>What we do</span><h2>From points check <em>to landing.</em></h2></div>
    ${steps([
      ['Eligibility & points', 'We score your age, education, experience and language for each country and show where you stand.'],
      ['Language plan', 'Target scores for IELTS General, CELPIP, PTE Core or TEF — with a partner course if needed.'],
      ['Credentials & skills assessment', 'Educational Credential Assessment (WES and others) or skills assessment with Engineers Australia, ACS or VETASSESS.'],
      ['Profile & invitation', 'Express Entry profile, SkillSelect EOI or state nomination, timed for the best draw.'],
      ['PR application', 'Police certificates, medicals, proof of funds and family documents, organised and checked.'],
      ['Landing', 'Settlement planning: first steps, job search and credential licensing.'],
    ])}
  </div>
</section>
<section class="sec">
  <div class="wrap cols">
    <div><span class="label"><b>03</b>Tip</span><h2>Your English score can be worth <em>more than a degree.</em></h2></div>
    <div><p class="body-lg">In Canada’s Express Entry and Australia’s points test, moving from a competent to an expert English score adds more points than most extra qualifications. Our IELTS partner prepares you for the band you need.</p><a class="tlink" href="languages.html">IELTS preparation ${A}</a></div>
  </div>
</section>
${cta(root, 'How many points <em>do you have?</em>', 'Send us your CV and test scores. We will score you against each programme and tell you which is realistic.')}`;
  return layout({ title: `Skilled Migration from Bangladesh: Canada & Australia PR | ${site.name}`, description: 'Permanent residence for Bangladeshi professionals: Canada Express Entry, Australia 189/190/491, New Zealand, UK, Germany and Ireland — points and applications.', root, active: 'migration', body, path: 'skilled-migration.html' });
}

function nomadPage() {
  const root = '';
  const body = `
${phead({ root, crumbs: ['<span>Migration</span>', '<span>Digital nomad visas</span>'], label: 'Digital nomad visas', h1: 'Work remotely, <em>live abroad.</em>', lede: 'For Bangladeshi freelancers, remote employees and online business owners earning from clients outside the host country. These visas let you live abroad legally while you keep working for them.' })}
<section class="sec sec--flush">
  <div class="wrap">
    ${head('01', 'Programmes', 'Remote-work visas <em>open to Bangladeshi applicants.</em>', 'Income and fund thresholds as published at our last review. They change, so we confirm current figures before you apply.')}
    <div class="tbl-wrap"><table class="tbl tbl--stack">
      <thead><tr><th>Country</th><th>Visa</th><th>Stay</th><th>Financial requirement</th><th>Best for</th></tr></thead>
      <tbody>${nomadVisas.map((n) => `<tr><td>${n.country}</td><td data-h="Visa">${n.name}</td><td data-h="Stay">${n.stay}</td><td data-h="Requirement">${n.income}</td><td data-h="For">${n.fit}</td></tr>`).join('')}</tbody>
    </table></div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap">
    ${head('02', 'For Bangladeshi applicants', 'What makes <em>a strong file.</em>')}
    <div class="grid-2">
      <div><h3>Show your income clearly</h3><p class="muted">Bank statements showing foreign income received through legal channels, plus contracts or platform statements (Upwork, Fiverr, employer payslips). Income received outside banking channels is hard to prove.</p></div>
      <div><h3>Prove the work is remote</h3><p class="muted">An employer letter confirming remote work, or client contracts showing your clients are outside the host country.</p></div>
      <div><h3>Check consular jurisdiction</h3><p class="muted">Some European consulates handle Bangladeshi applications from New Delhi or another hub. We confirm where to apply and how long appointments take.</p></div>
      <div><h3>Plan for tax and insurance</h3><p class="muted">Health insurance is mandatory almost everywhere. Long stays can create tax residence, so we explain the basics and refer you to a tax adviser where needed.</p></div>
    </div>
  </div>
</section>
${cta(root, 'Freelancer or remote employee? <em>Let’s find your base.</em>')}`;
  return layout({ title: `Digital Nomad Visas for Bangladeshi Citizens | ${site.name}`, description: 'Remote-work visas open to Bangladeshi freelancers and remote employees: Thailand DTV, Malaysia DE Rantau, Dubai, Indonesia, Spain and Portugal compared.', root, active: 'migration', body, path: 'digital-nomad.html' });
}

function citizenshipPage() {
  const root = '';
  const { citizenship, residency } = investmentPrograms;
  const body = `
${phead({ root, crumbs: ['<span>Migration</span>', '<span>Residency & second citizenship</span>'], label: 'Investment migration', h1: 'Residency and a <em>second passport.</em>', lede: 'For families and business owners who want wider travel access, a second home or a Plan B. We work in partnership with licensed lawyers and government-authorised agents in each programme country, who file your application with the government.' })}
<section class="sec sec--flush">
  <div class="wrap">
    ${head('01', 'Citizenship by investment', 'Programmes that grant <em>citizenship.</em>', 'Minimum amounts per main applicant, before government, due-diligence and legal fees.')}
    <div class="tbl-wrap"><table class="tbl tbl--stack">
      <thead><tr><th>Programme</th><th>Investment route</th><th>Minimum</th><th>Typical timeline</th></tr></thead>
      <tbody>${citizenship.map((p) => `<tr><td>${p.name}</td><td data-h="Route">${p.basis}</td><td class="num" data-h="Minimum">${p.from}</td><td data-h="Timeline">${p.time}</td></tr>`).join('')}</tbody>
    </table></div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap">
    ${head('02', 'Residency by investment', 'Long-term residence, <em>with options later.</em>')}
    <div class="tbl-wrap"><table class="tbl tbl--stack">
      <thead><tr><th>Programme</th><th>Investment</th><th>Minimum</th><th>What you get</th></tr></thead>
      <tbody>${residency.map((p) => `<tr><td>${p.name}</td><td data-h="Investment">${p.basis}</td><td class="num" data-h="Minimum">${p.from}</td><td data-h="Result">${p.note}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="source">Figures are indicative minimums from official programme rules at our last review. Programmes change, sometimes at short notice — your partner lawyer confirms current terms in writing.</p>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${head('03', 'For Bangladeshi nationals', 'Four things to <em>get right first.</em>')}
    <div class="grid-2">
      <div><h3>Dual citizenship</h3><p class="muted">Bangladesh permits dual citizenship with 101 countries, including North America, Europe and 12 Caribbean states, but not SAARC countries. You need a dual-nationality certificate, and dual citizens cannot stand for parliament. We check your chosen programme against the current list.</p></div>
      <div><h3>Source and transfer of funds</h3><p class="muted">Investment funds must be legally earned and documented. Bangladesh Bank foreign-exchange rules restrict moving capital abroad, so most clients invest with funds earned or held outside Bangladesh. Your lawyer and banks will ask for full proof.</p></div>
      <div><h3>Due diligence</h3><p class="muted">Every programme runs background checks on all adult applicants. Governments can refuse, and have revoked citizenship obtained with false information. Full, honest disclosure is essential.</p></div>
      <div><h3>Programme risk</h3><p class="muted">The EU has pressed Caribbean states over their programmes, and visa-free access can change. We explain the current risks of each programme so you can choose with care.</p></div>
    </div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>04</b>With our lawyer partners</span><h2>How the process <em>works.</em></h2><p class="body-lg" style="margin-top:20px">Eximo is your adviser and coordinator in Bangladesh. The licensed lawyer or authorised agent in the programme country is your legal representative and files with the government.</p></div>
    ${steps([
      ['Confidential review', 'Family, goals, budget and source of funds — under a confidentiality agreement.'],
      ['Programme choice', 'A written comparison of suitable programmes, costs and risks.'],
      ['Partner lawyer engaged', 'You sign directly with a licensed lawyer or authorised agent. We introduce and coordinate.'],
      ['Documents from Bangladesh', 'Police clearance, birth and marriage certificates, attestation, translation and source-of-funds evidence.'],
      ['Government due diligence', 'The application is filed and checked; you are kept informed at each stage.'],
      ['Approval & investment', 'Funds go to the government or approved project only after approval in principle; then the certificate and passport are issued.'],
    ])}
  </div>
</section>
<section class="sec">
  <div class="wrap cols">
    <div><span class="label"><b>05</b>Our standards</span><h2>What we <em>will never do.</em></h2></div>
    <ul class="ticks">
      <li>Sell or “guarantee” a passport. Citizenship is granted only by the issuing government.</li>
      <li>Take investment or government fees into Eximo or personal accounts. These are paid to government or escrow accounts.</li>
      <li>Help hide the source of funds or anyone’s background.</li>
      <li>Recommend a programme without explaining its risks in writing.</li>
    </ul>
  </div>
</section>
${cta(root, 'Considering a <em>second residence?</em>', 'Book a confidential consultation. We review your situation and introduce you to the right licensed lawyer.')}`;
  return layout({ title: `Second Passport & Residency by Investment for Bangladeshis | ${site.name}`, description: 'Citizenship and residency by investment for Bangladeshi nationals with licensed partner lawyers: Caribbean, Türkiye, UAE Golden Visa, Greece, Portugal, MM2H.', root, active: 'migration', body, path: 'residency-citizenship.html' });
}

function languagesPage() {
  const root = '';
  const body = `
${phead({ root, crumbs: ['<span>Study</span>', '<span>Language courses</span>'], label: 'Language courses', h1: 'The language <em>comes first.</em>', lede: 'Scores decide admissions, work visas and migration points. We match you with a verified partner institute in person or online, then track your progress to the exam and into your application.' })}
<section class="sec sec--flush">
  <div class="wrap">
    ${head('01', 'Courses', 'Five languages, <em>one plan.</em>', 'These courses run through our partner institutes, in person or online. TOEFL, PTE and Duolingo are listed below.')}
    <div class="tbl-wrap"><table class="tbl tbl--stack">
      <thead><tr><th>Language</th><th>Course</th><th>Levels</th><th>Duration</th><th>Exam</th><th>Leads to</th></tr></thead>
      <tbody>${languageCourses.map((l) => `<tr><td><a class="row-link" href="${courseHref(courseOf(l))}">${l.lang}</a></td><td data-h="Course">${l.course}</td><td data-h="Levels">${l.levels}</td><td data-h="Duration">${l.duration}</td><td data-h="Exam">${l.exam}</td><td data-h="For">${l.for}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="source">Classes are in person or live online. Exams are booked with the official test bodies — IDP, British Council, Goethe-Institut, the Japan Foundation and HRD Korea / BOESL.</p>
  </div>
</section>
${testTable(root, false, '', '02')}<section class="sec">
  <div class="wrap">
    ${head('03', 'Verified partners', 'How we choose <em>our institutes.</em>', 'We recommend a provider only after it meets every standard below, and we review partners each term.')}
    <div class="grid-2">
      <div><h3>Registered and accountable</h3><p class="muted">A legally registered institute with a physical address, published fees and a written refund policy.</p></div>
      <div><h3>Qualified teachers</h3><p class="muted">Teachers with recognised qualifications or certified exam experience in the language they teach.</p></div>
      <div><h3>Results we can see</h3><p class="muted">Exam results are shared with us, so we can see real pass rates and score gains, not marketing claims.</p></div>
      <div><h3>Student feedback</h3><p class="muted">We collect feedback from every Eximo student each term and drop partners who fall short.</p></div>
    </div>
    <div class="callout" style="margin-top:56px"><strong>Our language partnerships</strong>We have partnerships with established institutes for Japanese, Italian, IELTS, German and Korean. Your course plan names the institute, its location and timetable before you enrol.</div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>04</b>Enrolment</span><h2>From placement <em>to exam day.</em></h2></div>
    ${steps([
      ['Placement test', 'A short assessment to find your current level.'],
      ['Course plan', 'Target score, partner institute, schedule and fees — in writing.'],
      ['Classes', 'In person or online, with progress reports shared with your advisor.'],
      ['Mock exams', 'Timed practice tests under exam conditions.'],
      ['Exam & application', 'We book the official exam and add your result to your visa or admission file.'],
    ])}
  </div>
</section>
${cta(root, 'Which language, <em>which level?</em>', 'Tell us your destination and goal. We will tell you the score you need and how long it should take.')}`;
  return layout({ title: `Language Courses & English Tests: IELTS, TOEFL, PTE | ${site.name}`, description: 'Language courses for study, work and migration abroad: IELTS, German, Japanese (JLPT/JFT), Korean (EPS-TOPIK), Italian. Compare TOEFL, PTE, Duolingo and EF SET.', root, active: 'study', body, path: 'languages.html', schema: languageCourses.map((l) => ({ '@type': 'Course', name: `${l.lang}: ${l.course}`, description: `${l.levels}. Exam: ${l.exam}. For: ${l.for}.`, provider: { '@id': `${site.url}/#org` } })) });
}

// Five English tests side by side; facts are in english-tests.mjs, the IELTS row matches the IELTS page
const ieltsCmp = [['BDT 31,100', 'About 2 h 45 min', 'Test centre', 'Most countries and visas'], ['৳৩১,১০০', 'প্রায় ২ ঘণ্টা ৪৫ মিনিট', 'সেন্টারে', 'বেশির ভাগ দেশ ও ভিসা']];
function testTable(root, bn, here, n) {
  const L = (en, b) => (bn ? b : en), H = L(['Exam fee', 'Length', 'Where', 'Good for', 'Our classes'], ['পরীক্ষার ফি', 'সময়', 'কোথায়', 'কাজে লাগে', 'আমাদের ক্লাস']);
  const rows = [courses.find((c) => c.slug === 'ielts'), ...englishTests];
  return `<section class="sec sec--tint" id="english-tests"><div class="wrap">
  ${head(n, L('English tests', 'English টেস্ট'), L('Five tests, <em>side by side.</em>', 'পাঁচ টেস্ট, <em>পাশাপাশি।</em>'), L('Choose your country and university first. Then choose the test.', 'আগে দেশ ও বিশ্ববিদ্যালয়, তারপর টেস্ট।'))}
  <div class="tbl-wrap"><table class="tbl tbl--stack"><thead><tr><th>${L('Test', 'টেস্ট')}</th>${H.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((c) => `<tr><td>${c.slug === here ? `<strong>${c.lang}</strong>` : `<a class="row-link" href="${root}${courseHref(c, bn)}">${c.lang}</a>`}</td>${[...(c.cmp || ieltsCmp)[bn ? 1 : 0], c.cls || !c.test ? L('Yes', 'আছে') : L('Not needed', 'লাগে না')].map((x, i) => `<td data-h="${H[i]}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
</div></section>
`;
}

// One page per course; the texts are in lang-courses.mjs
const courseOf = (l) => courses.find((c) => c.lang === (l.lang === 'English' ? 'IELTS' : l.lang));
const waLink = (t) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t)}`;
function coursePage(c, bn) {
  const root = bn ? '../../' : '../', path = courseHref(c, bn), t = bn ? c.bn : c.en, L = (en, b) => (bn ? b : en), name = bn ? c.bnLang : c.lang;
  const course = languageCourses.find((l) => courseOf(l) === c), T = c.test, time = c.time ? c.time[bn ? 1 : 0] : L('6 to 12 weeks', '৬ থেকে ১২ সপ্তাহ');
  const to = (h) => root + (bn && BN_PAIRS[h] ? BN_PAIRS[h] : h);
  const label = (h) => { const st = h.match(/^study\/(.+)\.html$/), ct = h.match(/^countries\/(.+)\.html$/), gd = h.match(/^guides\/(.+)\.html$/); const nm = (s) => (bn ? hubCountries.find((x) => x[1] === s)?.[3] || BN.countryNames[s] : countries.find((x) => x.slug === s)?.name); if (st) return L(`Study in ${nm(st[1])}: fees and deadlines`, `${nm(st[1])}: পড়ার খরচ ও শেষ তারিখ`); if (ct) return L(`${nm(ct[1])} visa guide`, `${nm(ct[1])}: ভিসা গাইড`); if (gd) { const a = articles.find((x) => x.slug === gd[1]); return a[bn ? 'bn' : 'en'].short; } return { 'programmes.html': L('Find a programme', hubBn), 'visas/family.html': L('Family visas', 'পরিবারের ভিসা'), 'skilled-migration.html': L('Skilled migration', 'দক্ষ অভিবাসন'), 'work-abroad.html': L('Work abroad', 'বিদেশে চাকরি'), 'career-counselling.html': L('Career counselling', 'ক্যারিয়ার কাউন্সেলিং'), 'languages/ielts.html': L('IELTS course', 'IELTS কোর্স'), 'languages/pte.html': L('PTE: which one you need', 'PTE: কোনটা লাগবে') }[h]; };
  const hello = T && !c.cls ? L(`Hi Eximo, I am thinking about ${c.lang}. My goal is: `, `আসসালামু আলাইকুম Eximo, আমি ${c.bnLang} নিয়ে জানতে চাই। আমার লক্ষ্য: `) : L(`Hi Eximo, I want to join the ${c.lang} course. My goal is: `, `আসসালামু আলাইকুম Eximo, আমি ${c.bnLang} কোর্স করতে চাই। আমার লক্ষ্য: `);
  const extra = `<div class="hero-actions" style="margin-top:28px"><a class="btn" href="${waLink(hello)}" target="_blank" rel="noopener">${T && !c.cls ? L('Ask which test fits me', 'আমার কোন টেস্ট ভালো হবে?') : L('Ask about the next class', 'পরের ক্লাস সম্পর্কে জানুন')} ${A}</a><a class="btn btn--line" href="#goal">${T ? L('Where does it work?', 'কোথায় চলে?') : c.slug === 'ielts' ? L('Which test do I need?', 'আমার কোন টেস্ট লাগবে?') : L('Which level do I need?', 'আমার কোন level লাগবে?')}</a></div>`;
  const hero = { label: T && !c.cls ? L('English test · For Bangladeshis', 'English টেস্ট · বাংলাদেশিদের জন্য') : L('Language course · For Bangladeshis', 'ভাষা কোর্স · বাংলাদেশিদের জন্য'), h1: t.h1, lede: t.lede, extra, review: false };
  const goals = c.goals.map((g) => ({ n: g[bn ? 1 : 0], lv: g[2].replace(/ helps$/, bn ? ' থাকলে ভালো' : ' helps').replace('better', bn ? 'ভালো হয়' : 'better').replace(/ to /, bn ? '–' : ' to ').replace(' or higher', bn ? ' বা বেশি' : ' or higher').replace('Often ', bn ? 'সাধারণত ' : 'Often ').replace(' is a plus', bn ? ' থাকলে সুবিধা' : ' is a plus'), p: g[bn ? 4 : 3], h: g[5] }));
  const body = `
${bn ? bnPhead({ root, crumb: name, ...hero }).replace(`<span aria-hidden="true">/</span><span>${name}</span>`, `<span aria-hidden="true">/</span><a href="${root}bn/languages.html">ভাষা কোর্স</a><span aria-hidden="true">/</span><span>${name}</span>`) : phead({ root, crumbs: [`<a href="${root}languages.html">Language courses</a>`, `<span>${name}</span>`], ...hero })}
<section class="sec sec--flush" id="goal"><div class="wrap" data-lgoal>
  ${head(L('01', '০১'), L('Your goal', 'আপনার লক্ষ্য'), T ? L('Does it work <em>for you?</em>', 'আপনার কাজে <em>চলবে তো?</em>') : c.slug === 'ielts' ? L('Which test <em>do you need?</em>', 'কোন টেস্ট <em>আপনার লাগবে?</em>') : L('Which level <em>do you need?</em>', 'কোন level <em>আপনার লাগবে?</em>'), L('Pick what you want to do.', 'কী করতে চান, বেছে নিন।'))}
  <div class="chips lg-pick" role="group" aria-label="${L('Goal', 'লক্ষ্য')}">${goals.map((g, i) => `<button type="button" data-g="${i}" aria-pressed="${!i}"${i ? '' : ' class="is-on"'}>${g.n}</button>`).join('')}</div>
  <div class="lg-out">${goals.map((g) => `<article class="lg-card"><span class="hub-tag">${g.n}</span><b>${g.lv}</b><p>${g.p}</p><p class="lg-act"><a class="btn" href="${waLink(hello + g.n)}" target="_blank" rel="noopener">${L('Plan this with me', 'আমার প্ল্যান করে দিন')}</a><a class="tlink" href="${to(g.h)}">${label(g.h)}</a></p></article>`).join('')}</div>
</div></section>
<section class="sec sec--tint" id="course"><div class="wrap cols">
  ${c.cls ? `<div class="sticky"><span class="label"><b>${L('02', '০২')}</b>${L('The course', 'কোর্স')}</span><h2>${L('How we <em>prepare you.</em>', 'যেভাবে <em>প্রস্তুতি করাই।</em>')}</h2><p class="small" style="margin-top:20px">${L(`We teach ${c.slug === 'duolingo' ? 'the Duolingo English Test' : c.lang}. The timetable, place and fee are given to you in writing before you enrol.`, `আমরা ${c.bnLang} পড়াই। ভর্তির আগেই সময়, জায়গা ও ফি লিখিতভাবে জানানো হয়।`)}</p></div>` : T ? `<div class="sticky"><span class="label"><b>${L('02', '০২')}</b>${L('Prepare', 'প্রস্তুতি')}</span><h2>${L('How to <em>get ready.</em>', 'যেভাবে <em>তৈরি হবেন।</em>')}</h2><p class="small" style="margin-top:20px">${L(`We do not run classes for ${c.lang}. We help you choose the test, plan the date and use the score. If you want classes, we have IELTS, TOEFL, PTE and Duolingo courses.`, `আমাদের ${c.bnLang}-এর আলাদা ক্লাস নেই। টেস্ট বাছাই, তারিখ আর স্কোর কাজে লাগানোয় আমরা সাহায্য করি। ক্লাস চাইলে IELTS, TOEFL, PTE ও Duolingo কোর্স আছে।`)} <br><a class="tlink" href="ielts.html">${L('See the IELTS course', 'IELTS কোর্স দেখুন')}</a></p></div>` : `<div class="sticky"><span class="label"><b>${L('02', '০২')}</b>${L('The course', 'কোর্স')}</span><h2>${L('What you <em>will learn.</em>', 'কী কী <em>শিখবেন।</em>')}</h2><p class="body-lg" style="margin-top:20px">${L('Time', 'সময়')}: ${time}</p><p class="small">${L('Classes are run by our partner institutes. The timetable, place and fee are given to you in writing before you enrol.', 'ক্লাস নেয় আমাদের পার্টনার প্রতিষ্ঠান। ভর্তির আগেই সময়, জায়গা ও ফি লিখিতভাবে জানানো হয়।')}</p></div>`}
  ${steps(c.levels.map((x) => [(bn && x[3]) || x[0], x[bn ? 2 : 1]]))}
</div></section>
<section class="sec" id="exam"><div class="wrap">
  ${head(L('03', '০৩'), L('The exam', 'পরীক্ষা'), L('Know this <em>before you book.</em>', 'booking-এর আগে <em>জেনে নিন।</em>'), T ? L('Checked on 29 December 2026. Confirm the fee with the test body before you pay.', 'যাচাই: ২৯ ডিসেম্বর ২০২৬। টাকা দেওয়ার আগে ফি পরীক্ষা কর্তৃপক্ষের কাছে মিলিয়ে নিন।') : L('Checked on 28 December 2026. Confirm the fee and date with the test body before you pay.', 'যাচাই: ২৮ ডিসেম্বর ২০২৬। টাকা দেওয়ার আগে ফি ও তারিখ পরীক্ষা কর্তৃপক্ষের কাছে মিলিয়ে নিন।'))}
  <div class="grid-2">${c.exam.map((x) => `<div><h3>${x[bn ? 2 : 0]}</h3><p class="muted">${x[bn ? 3 : 1]}</p></div>`).join('')}</div>
  <p class="source">${L('Sources', 'উৎস')}: ${c.src.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(', ')}</p>
</div></section>
${T || c.slug === 'ielts' ? testTable(root, bn, c.slug, L('04', '০৪')) : ''}${T ? '' : `<section class="sec sec--tint"><div class="wrap cols">
  <div class="sticky"><span class="label"><b>${c.slug === 'ielts' ? L('05', '০৫') : L('04', '০৪')}</b>${L('Course to visa', 'কোর্স থেকে ভিসা')}</span><h2>${L('One team, <em>start to finish.</em>', 'শুরু থেকে শেষ, <em>এক টিম।</em>')}</h2></div>
  ${steps(bn ? [['Placement test', 'এখন কোন level-এ আছেন, সেটা দেখা।'], ['লিখিত প্ল্যান', 'লক্ষ্য, প্রতিষ্ঠান, সময় ও ফি।'], ['ক্লাস ও mock test', 'অগ্রগতি আপনার advisor-ও দেখেন।'], ['পরীক্ষা ও আবেদন', 'রেজাল্ট যোগ হয় ভর্তি, চাকরি বা ভিসার ফাইলে।']] : [['Placement test', 'We find the level you are at now.'], ['A written plan', 'Goal, institute, timetable and fee.'], ['Classes and mock tests', 'Your advisor follows your progress too.'], ['Exam and application', 'Your result goes into your admission, job or visa file.']])}
</div></section>`}
<section class="sec"><div class="wrap cols">
  <div class="sticky"><span class="label"><b>${c.slug === 'ielts' ? L('06', '০৬') : L('05', '০৫')}</b>${L('Questions', 'প্রশ্ন ও উত্তর')}</span><h2>${L('Straight <em>answers.</em>', 'সোজা <em>উত্তর।</em>')}</h2></div>
  <div class="faq">${c.faq[bn ? 'bn' : 'en'].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
</div></section>
<section class="sec sec--sm sec--tint"><div class="wrap"><span class="label">${L('Read next', 'আরও পড়ুন')}</span><div class="others">${c.see.map((h) => `<a href="${to(h)}">${label(h)}</a>`).join('')}</div><span class="label" style="margin-top:28px">${L('Courses and English tests', 'কোর্স ও English টেস্ট')}</span><div class="others">${langPages.filter((x) => x !== c).map((x) => `<a href="${x.slug}.html">${bn ? x.bnLang : x.lang}</a>`).join('')}</div></div></section>
${T ? (bn ? bnCta(root, 'কোন টেস্ট <em>দেবেন?</em>', 'দেশ, বিশ্ববিদ্যালয় আর শেষ তারিখ জানান। কোন টেস্ট, কত স্কোর লাগবে, আমরা বলে দেব।') : cta(root, 'Which test <em>should you take?</em>', 'Tell us your country, university and deadline. We will tell you which test to book and the score to aim for.')) : bn ? bnCta(root, 'কোথা থেকে <em>শুরু করবেন?</em>', 'আপনার লক্ষ্য জানান। কোন level লাগবে আর কত সময় লাগতে পারে, আমরা বলে দেব।') : cta(root, 'Where should <em>you start?</em>', 'Tell us your goal. We will tell you the level you need and how long it should take.')}`;
  return layout({ ...(bn ? { lang: 'bn' } : { active: 'study' }), root, path, body, title: t.title, description: t.desc, schema: T ? [...(c.cls ? [{ '@type': 'Course', name: L(`${c.lang} preparation course`, `${c.bnLang} কোর্স`), description: t.desc, url: pageUrl(path), inLanguage: bn ? 'bn' : 'en', provider: { '@id': `${site.url}/#org` } }] : []), faqSchema(c.faq[bn ? 'bn' : 'en'])] : [{ '@type': 'Course', name: L(`${course.lang === 'English' ? 'IELTS preparation' : `${c.lang} language`} course`, `${c.bnLang} কোর্স`), description: t.desc, url: pageUrl(path), inLanguage: bn ? 'bn' : 'en', teaches: course.levels, provider: { '@id': `${site.url}/#org` } }, faqSchema(c.faq[bn ? 'bn' : 'en'])] });
}
function bnLanguagesPage() {
  const root = '../';
  return layout({ lang: 'bn', root, path: 'bn/languages.html', title: `ভাষা কোর্স: IELTS, Japanese, German, Korean, Italian | ${site.name}`, description: 'বিদেশে পড়াশোনা, চাকরি ও ভিসার জন্য পাঁচ ভাষার কোর্স: IELTS, Japanese, German, Korean ও Italian। অনলাইনে বা পার্টনার প্রতিষ্ঠানে।',
    schema: courses.map((c) => ({ '@type': 'Course', name: `${c.bnLang} কোর্স`, description: c.bn.desc, url: pageUrl(courseHref(c, true)), provider: { '@id': `${site.url}/#org` } })),
    body: `${bnPhead({ root, crumb: 'ভাষা কোর্স', label: 'ভাষা কোর্স', h1: 'আগে ভাষা, <em>তারপর ভিসা।</em>', lede: 'এই পাঁচটি কোর্স অনলাইনে বা আমাদের পার্টনার প্রতিষ্ঠানে। TOEFL, PTE ও Duolingo-ও পড়াই। আপনার দেশ ও লক্ষ্য দেখে level ঠিক করি, তারপর ফলাফল যোগ হয় আপনার আবেদনে।', review: false })}
<section class="sec sec--flush"><div class="wrap"><div class="lcards">${courses.map((c) => `<a href="languages/${c.slug}.html"><span class="lc-top">${ic('language')}<b>${c.bnLang}</b></span><span class="lc-exam">${c.exam[0][2]}</span><span class="lc-for">${c.goals.map((g) => g[1]).join(', ')}</span></a>`).join('')}</div></div></section>
${testTable(root, true, '', '০১')}
${bnCta(root, 'কোন ভাষা, <em>কোন level?</em>', 'কোন দেশে, কী কাজে যেতে চান জানান। কোন পরীক্ষা লাগবে, আমরা বলে দেব।')}` });
}

// Card that leads to the Lithuania programme finder
const ltPromo = (root, q = '', title = `${LT.rows.length} programmes in Lithuania, searchable`, text = 'Compare tuition, deadlines, application fees and scholarships for Bangladeshi students.') => `<a class="qz-promo" href="${root}lithuania-programmes.html${q}"><span class="qz-promo-n" aria-hidden="true">LT</span><span><strong>${title}</strong><span>${text}</span></span><span class="btn">Find a programme ${A}</span></a>`;
const bnLtPromo = (root) => `<a class="qz-promo" href="${root}bn/lithuania-programmes.html"><span class="qz-promo-n" aria-hidden="true">LT</span><span><strong>লিথুয়ানিয়ার ${bnDigits(LT.rows.length)}টি প্রোগ্রাম খুঁজুন</strong><span>টিউশন, শেষ তারিখ, আবেদন ফি ও স্কলারশিপ এক জায়গায়।</span></span><span class="btn">প্রোগ্রাম খুঁজুন ${A}</span></a>`;

const ltAwards = [
  ['Funded', 'Choreomundus Master’s, Vytautas Magnus University', '30 funded places in an Erasmus Mundus dance and heritage degree. No application fee.', '15 January 2027', '2027-01-15'],
  ['10–80%', 'LCC International University', 'Need-based aid for Bachelor’s students, plus merit awards. Total support stops at 90% of tuition.', '15 February 2027 (early date)', '2027-02-15'],
  ['100%', 'Vilnius University, Master’s', 'Five full tuition waivers for the strongest non-EU applicants across the university.', '1 April 2027', '2027-04-01'],
  ['100%, 50%, 25%', 'VILNIUS TECH, Bachelor’s and Master’s', 'Tuition-free places need marks of 80% or more. Partial awards need 70% or more.', '20 April 2027', '2027-04-20'],
  ['Up to 50%', 'ISM University', 'For top early applicants, chosen by a test or task.', '30 April 2027', '2027-04-30'],
  ['100%', 'Mykolas Romeris University, Bachelor’s', 'Two full waivers shared by all other non-EU countries. Average of 8.5 out of 10 or higher, and B2 English.', 'Apply by 1 June 2027', '2027-06-01'],
  ['Full or partial', 'Kaunas University of Technology', 'You are considered automatically. The full waiver is for Master’s; Bachelor’s awards are partial.', 'With your application', ''],
  ['40% or 20%', 'SMK College', '40% talent award for year one, or 20% for business programmes. 80% school average needed.', '20 August 2027', '2027-08-20'],
  ['Tuition + stipend', 'State-funded PhD places', 'No tuition, and €1,406 a month in year one, then €1,628. Open to non-EU applicants by competition.', 'Calls open in spring 2027', ''],
];

// From-to tuition slider. The steps are euros a year; the last one means "and above". Script: assets/js/fee-range.js
const LT_FEES = [0, 1000, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 5500, 6000, 7000, 8000, 10000, 12000, 15000];
function feeRange(bn, steps) {
  const L = (en, b) => (bn ? b : en), n = steps.length - 1, top = L(steps[n].toLocaleString('en-US'), bnDigits(steps[n].toLocaleString('en-US')));
  return `<fieldset class="fr" data-fr="${steps.join(',')}"><legend>${L('Tuition a year', 'বছরে টিউশন')}</legend>
      <div class="fr-v"><span>${L('From', 'কমপক্ষে')} <output>€${L('0', '০')}</output></span><span>${L('To', 'সর্বোচ্চ')} <output>€${top}+</output></span></div>
      <div class="fr-t"><input type="range" name="lo" min="0" max="${n}" value="0" autocomplete="off" aria-label="${L('Lowest tuition', 'সর্বনিম্ন টিউশন')}"><input type="range" name="hi" min="0" max="${n}" value="${n}" autocomplete="off" aria-label="${L('Highest tuition', 'সর্বোচ্চ টিউশন')}"></div>
      <label class="fr-u" hidden><input type="checkbox" name="u"> <span>${L('Also show <b></b> with no fee listed', 'ফি জানা নেই এমন <b></b>টি প্রোগ্রামও দেখান')}</span></label></fieldset>`;
}
// Optional from-to deadline calendar, under the tuition slider. Script: assets/js/fee-range.js
function dateRange(bn) {
  const L = (en, b) => (bn ? b : en);
  return `<fieldset class="fr dr"><legend>${L('Application deadline', 'আবেদনের শেষ তারিখ')} <small>${L('optional', 'না দিলেও চলবে')}</small></legend>
      <div class="dr-i"><label>${L('From', 'থেকে')}<input type="date" name="da" autocomplete="off"></label><label>${L('To', 'পর্যন্ত')}<input type="date" name="db" autocomplete="off"></label><button type="button" class="tlink" hidden>${L('Clear dates', 'তারিখ মুছুন')}</button></div>
      <label class="fr-u" hidden><input type="checkbox" name="du"> <span>${L('Also show <b></b> with no exact date', 'নির্দিষ্ট তারিখ নেই এমন <b></b>টিও দেখান')}</span></label></fieldset>`;
}
// Lithuania programme finder. Data: build/lithuania.json (also sent to the browser as assets/js/lithuania.json).
function lithuaniaPage() {
  const root = '', path = 'lithuania-programmes.html';
  const by = (l) => LT.rows.filter((p) => p.l === l);
  const eur = (n) => (n ? `€${n.toLocaleString('en-US')}` : 'Ask');
  const unis = LT.unis.map((u, i) => ({ ...u, rows: LT.rows.filter((p) => p.u === i) })).filter((u) => u.rows.length).sort((a, b) => a.n.localeCompare(b.n, 'en'));
  const levels = [['B', 'Bachelor’s'], ['M', 'Master’s'], ['P', 'PhD']];

  const awards = ltAwards;
  const faq = [
    ['Can Bangladeshi students get a scholarship in Lithuania?', 'Yes, from some universities. Vilnius University, VILNIUS TECH, KTU, Mykolas Romeris University, ISM, LCC and SMK have awards that Bangladeshi applicants can compete for. The state scholarship for full Master’s degrees does not include Bangladesh.'],
    ['How much is tuition in Lithuania for Bangladeshi students?', `Most Bachelor’s programmes cost about €2,800 to €5,000 a year and most Master’s €4,700 to €6,500. Medicine and Dentistry cost €12,800 to €15,000 a year.`],
    ['Do I need a maths test to study in Lithuania?', 'Often, yes. Several universities ask applicants educated in Bangladesh for the Online Mathematics Placement Test (OMPT), including Vilnius University, VILNIUS TECH, VMU, Mykolas Romeris and Klaipėda University. The version and pass mark depend on the programme.'],
    ['When is the application deadline for Lithuania?', 'For September 2027 most universities close between 1 May and 1 June 2027 for applicants who need a residence permit. Some colleges close earlier: Vilniaus kolegija on 28 February and LIK on 31 March 2027.'],
  ];
  const body = `
${phead({ root, crumbs: ['<a href="destinations.html">Destinations</a>', '<a href="countries/lithuania.html">Lithuania</a>', '<span>Programmes</span>'], label: 'Study in Lithuania · For Bangladeshi students', h1: 'Find your degree <em>in Lithuania.</em>', lede: `${LT.rows.length} programmes for international students at ${unis.length} institutions, with tuition, deadlines, application fees and scholarships.`, review: false,
    extra: `<div class="pf-stats"><div><b>${by('B').length}</b><span>Bachelor’s</span></div><div><b>${by('M').length}</b><span>Master’s</span></div><div><b>${by('P').length}</b><span>PhD fields</span></div><div><b>1 May</b><span>closing date at Vilnius University and VMU</span></div></div>` })}
<section class="sec sec--flush pf-sec" id="finder"><div class="wrap pf" data-pf="assets/js/lithuania.json" data-wa="${site.whatsapp}">
  <div class="chips" role="group" aria-label="Level">${levels.map(([l, n], i) => `<button type="button" data-l="${l}" aria-pressed="${!i}"${i ? '' : ' class="is-on"'}>${n} <small>${by(l).length}</small></button>`).join('')}</div>
  <form role="search">
    <label class="pf-f pf-f--q">Subject, university or city<input name="q" type="search" placeholder="e.g. nursing, KTU, Vilnius" autocomplete="off"></label>
    <label class="pf-f">Subject area<select name="a"><option value="">All subjects</option>${LT.areas.map((a, i) => `<option value="${i}">${esc(a)}</option>`).join('')}</select></label>
    <label class="pf-f pf-f--o">Sort by<select name="o"><option value="az">A to Z</option><option value="fee">Lowest tuition</option></select></label>
    ${feeRange(false, LT_FEES)}
    ${dateRange(false)}
    <div class="pf-checks"><label><input type="checkbox" name="s"> Scholarship open to Bangladeshis</label><label><input type="checkbox" name="t"> No maths test listed</label></div>
  </form>
  <p class="pf-count" data-pf-count aria-live="polite">Loading programmes…</p>
  <div data-pf-list></div>
  <button type="button" class="btn btn--line btn--block pf-more" data-pf-more hidden>Show more</button>
  <p class="small" style="margin-top:18px">* Last date we could find, not yet confirmed for 2027. Tuition is per year for non-EU students; some fees are still the 2026/27 amount. Confirm the teaching language and fee with the university before you pay. Checked ${LT.checked}.</p>
</div></section>
<section class="sec sec--tint" id="scholarships"><div class="wrap">
  ${head('01', 'Scholarships', 'Open to <em>Bangladeshis.</em>', 'You compete for these. None is guaranteed. The state scholarship for full Master’s degrees does not include Bangladesh.')}
  <div class="pf-aw">${awards.map(([b, h, p, d, u]) => `<article${u ? ` data-until="${u}"` : ''}><b>${b}</b><h3>${h}</h3><p>${p}</p><p class="pf-d">${d}</p></article>`).join('')}</div>
</div></section>
<section class="sec"><div class="wrap">
  ${head('02', 'Before you apply', 'Six rules that <em>catch people out.</em>')}
  <div class="grid-3" style="row-gap:36px">
    <div><h3>The maths test</h3><p>Many universities ask applicants educated in Bangladesh for the OMPT, an online maths exam. VMU wants it done by 15 April 2027. Book early; attempts are limited.</p></div>
    <div><h3>Your study gap</h3><p>Vilnius University accepts a gap of up to five years since your last degree. A job does not cover a longer one.</p></div>
    <div><h3>HSC GPA</h3><p>Klaipėda University, Kauno kolegija and St. Ignatius of Loyola College ask for at least 3.50.</p></div>
    <div><h3>Closing early</h3><p>Mykolas Romeris University takes up to 200 applications per country, then stops. Apply well before the last day.</p></div>
    <div><h3>Length of your degree</h3><p>For a Master’s, Mykolas Romeris and Klaipėda University want a four-year Bachelor’s from Bangladesh.</p></div>
    <div><h3>Residence permit dates</h3><p>Admission is not the last deadline. Klaipėda State College wants permit applications in by 1 June 2027, and Klaipėda University wants biometrics done by 18 July.</p></div>
  </div>
</div></section>
<section class="sec sec--tint" id="universities"><div class="wrap">
  ${head('03', 'All institutions', 'Browse by <em>university.</em>', 'Tap a name for its deadlines, fees and full programme list.')}
  ${unis.map((u) => `<details class="pf-uni"><summary>${esc(u.n)}<span>${u.rows.length}</span></summary><dl>${[['City', u.c], ['Application fee', u.app], ['Bachelor’s deadline', u.b], ['Master’s deadline', u.m], ['PhD deadline', u.p], ['Rule to know', u.rule], ['Scholarships', u.s + (u.sd ? ` Deadline: ${u.sd}.` : '')]].filter((r) => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${levels.map(([l, n]) => { const r = u.rows.filter((p) => p.l === l); return r.length ? `<h4>${n}</h4><ul>${r.map((p) => `<li>${esc(p.t)}<span>${p.l === 'P' && !p.f ? 'Funded' : eur(p.f)}</span></li>`).join('')}</ul>` : ''; }).join('')}<p><a class="tlink" href="${u.url}" target="_blank" rel="noopener">Official page</a></p></details>`).join('\n  ')}
</div></section>
<section class="sec"><div class="wrap cols"><div><span class="label">Take it with you</span><h2>The full list <em>in Excel.</em></h2></div><div><p class="lede">All ${LT.rows.length} programmes with fees, deadlines, scholarship notes and links, sorted by level.</p><p><a class="btn" href="assets/files/study-in-lithuania-programmes.xlsx" download>Download the Excel file ${A}</a></p><p class="small">Sources: <a href="https://studyin.lt/programs/" target="_blank" rel="noopener">Study in Lithuania</a>, the national database, and each university’s own admission pages. Checked ${LT.checked}.</p></div></div></section>
<section class="sec sec--sm"><div class="wrap"><span class="label">Questions</span>${faq.map(([q, a]) => `<h3 class="h4" style="margin:22px 0 8px">${q}</h3><p class="muted" style="max-width:44em">${a}</p>`).join('')}</div></section>
${cta(root, 'Which programme <em>fits you?</em>', 'Send us your results. We will tell you where you qualify, which test you need and which awards are worth trying for.')}
<script defer src="assets/js/fee-range.js?v=3"></script>
<script defer src="assets/js/programmes.js?v=3"></script>`;
  return layout({ title: `Study in Lithuania from Bangladesh: ${LT.rows.length} Programmes, Fees & Scholarships`, description: `Search ${LT.rows.length} Bachelor’s, Master’s and PhD programmes in Lithuania for Bangladeshi students: tuition, 2027 deadlines, application fees and scholarships.`, root, active: 'study', body, path, schema: [faqSchema(faq), { '@type': 'Dataset', name: 'Programmes in Lithuania for Bangladeshi students', description: `Tuition, deadlines, application fees and scholarships for ${LT.rows.length} programmes at ${unis.length} institutions in Lithuania.`, url: pageUrl(path), dateModified: new Date(`${LT.checked} UTC`).toISOString().slice(0, 10), creator: { '@id': `${site.url}/#org` }, isBasedOn: 'https://studyin.lt/programs/', distribution: { '@type': 'DataDownload', encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', contentUrl: `${site.url}/assets/files/study-in-lithuania-programmes.xlsx` } }] });
}

// Bangla version of the programme finder. Programme and university names stay in English, as on the application forms.
function bnLithuaniaPage() {
  const root = '../', path = 'bn/lithuania-programmes.html', n = (l) => bnDigits(LT.rows.filter((p) => p.l === l).length);
  const total = bnDigits(LT.rows.length), checked = ltTr(LT.checked);
  const eur = (v) => (v ? `€${bnDigits(v.toLocaleString('en-US'))}` : 'জিজ্ঞেস করুন');
  const unis = LT.unis.map((u, i) => ({ ...u, rows: LT.rows.filter((p) => p.u === i) })).filter((u) => u.rows.length).sort((a, b) => a.n.localeCompare(b.n, 'en'));
  const body = `
${bnPhead({ root, crumb: LTB.crumb, label: 'লিথুয়ানিয়ায় পড়াশোনা · বাংলাদেশি শিক্ষার্থীদের জন্য', h1: 'লিথুয়ানিয়ায় আপনার <em>ডিগ্রি খুঁজুন।</em>', lede: `${bnDigits(unis.length)}টি প্রতিষ্ঠানে বিদেশি শিক্ষার্থীদের জন্য ${total}টি প্রোগ্রাম। টিউশন, শেষ তারিখ, আবেদন ফি ও স্কলারশিপ একসঙ্গে।`, review: false,
    extra: `<div class="pf-stats"><div><b>${n('B')}</b><span>Bachelor’s</span></div><div><b>${n('M')}</b><span>Master’s</span></div><div><b>${n('P')}</b><span>PhD-র বিষয়</span></div><div><b>১ মে</b><span>Vilnius University ও VMU-র শেষ তারিখ</span></div></div>` })}
<section class="sec sec--flush pf-sec" id="finder"><div class="wrap pf" data-pf="../assets/js/lithuania-bn.json" data-wa="${site.whatsapp}">
  <div class="chips" role="group" aria-label="ডিগ্রির স্তর">${LTB.levels.map(([l, t], i) => `<button type="button" data-l="${l}" aria-pressed="${!i}"${i ? '' : ' class="is-on"'}>${t} <small>${n(l)}</small></button>`).join('')}</div>
  <form role="search">
    <label class="pf-f pf-f--q">বিষয়, বিশ্ববিদ্যালয় বা শহর (ইংরেজিতে লিখুন)<input name="q" type="search" placeholder="যেমন: nursing, KTU, Vilnius" autocomplete="off"></label>
    <label class="pf-f">বিষয়ের ধরন<select name="a"><option value="">সব বিষয়</option>${LT.areas.map((a, i) => `<option value="${i}">${ltTr(a)}</option>`).join('')}</select></label>
    <label class="pf-f pf-f--o">সাজান<select name="o"><option value="az">A থেকে Z</option><option value="fee">কম টিউশন আগে</option></select></label>
    ${feeRange(true, LT_FEES)}
    ${dateRange(true)}
    <div class="pf-checks"><label><input type="checkbox" name="s"> বাংলাদেশিদের জন্য স্কলারশিপ আছে</label><label><input type="checkbox" name="t"> গণিত পরীক্ষার কথা বলা নেই</label></div>
  </form>
  <p class="pf-count" data-pf-count aria-live="polite">প্রোগ্রাম লোড হচ্ছে…</p>
  <div data-pf-list></div>
  <button type="button" class="btn btn--line btn--block pf-more" data-pf-more hidden>আরও দেখুন</button>
  <p class="small" style="margin-top:18px">* আমাদের পাওয়া সর্বশেষ তারিখ, ২০২৭-এর জন্য এখনো নিশ্চিত নয়। টিউশন EU-র বাইরের শিক্ষার্থীদের এক বছরের ফি; কিছু ফি এখনো ২০২৬/২৭-এর। টাকা দেওয়ার আগে ফি ও পড়ানোর ভাষা বিশ্ববিদ্যালয়ের কাছে নিশ্চিত হোন। যাচাই: ${checked}।</p>
</div></section>
<section class="sec sec--tint" id="scholarships"><div class="wrap">
  ${head('০১', 'স্কলারশিপ', 'বাংলাদেশিদের জন্য <em>খোলা।</em>', 'এগুলো প্রতিযোগিতা করে পেতে হয়, কোনোটিই নিশ্চিত নয়। পুরো Master’s-এর সরকারি স্কলারশিপে বাংলাদেশ নেই।')}
  <div class="pf-aw">${LTB.awards.map(([b, h, p, d, u]) => `<article${u ? ` data-until="${u}"` : ''}><b>${b}</b><h3>${h}</h3><p>${p}</p><p class="pf-d">${d}</p></article>`).join('')}</div>
</div></section>
<section class="sec"><div class="wrap">
  ${head('০২', 'আবেদনের আগে', 'যে ছয়টি নিয়মে <em>অনেকে আটকে যান।</em>')}
  <div class="grid-3" style="row-gap:36px">${LTB.rules.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>
<section class="sec sec--tint" id="universities"><div class="wrap">
  ${head('০৩', 'সব প্রতিষ্ঠান', 'বিশ্ববিদ্যালয় ধরে <em>দেখুন।</em>', 'নামে চাপ দিলে শেষ তারিখ, ফি ও সব প্রোগ্রাম দেখা যাবে।')}
  ${unis.map((u) => `<details class="pf-uni"><summary>${esc(u.n)}<span>${bnDigits(u.rows.length)}</span></summary><dl>${[['শহর', u.c], ['আবেদন ফি', u.app], ['Bachelor’s-এর শেষ তারিখ', u.b], ['Master’s-এর শেষ তারিখ', u.m], ['PhD-র শেষ তারিখ', u.p], ['যে নিয়ম জানা দরকার', u.rule], ['স্কলারশিপ', u.s, u.sd]].filter((r) => r[1]).map(([k, v, d]) => `<div><dt>${k}</dt><dd>${esc(ltTr(v))}${d ? ` শেষ তারিখ: ${esc(ltTr(d))}।` : ''}</dd></div>`).join('')}</dl>${LTB.levels.map(([l, t]) => { const r = u.rows.filter((p) => p.l === l); return r.length ? `<h4>${t}</h4><ul lang="en">${r.map((p) => `<li>${esc(p.t)}<span>${p.l === 'P' && !p.f ? 'Funded' : eur(p.f)}</span></li>`).join('')}</ul>` : ''; }).join('')}<p><a class="tlink" href="${u.url}" target="_blank" rel="noopener">অফিসিয়াল পেজ</a></p></details>`).join('\n  ')}
</div></section>
<section class="sec"><div class="wrap cols"><div><span class="label">সঙ্গে রাখুন</span><h2>পুরো তালিকা <em>Excel-এ।</em></h2></div><div><p class="lede">${total}টি প্রোগ্রামের ফি, শেষ তারিখ, স্কলারশিপ ও লিংক, স্তর অনুযায়ী সাজানো। ফাইলটি ইংরেজিতে।</p><p><a class="btn" href="../assets/files/study-in-lithuania-programmes.xlsx" download>Excel ফাইল ডাউনলোড করুন ${A}</a></p><p class="small">উৎস: জাতীয় তালিকা <a href="https://studyin.lt/programs/" target="_blank" rel="noopener">Study in Lithuania</a> এবং বিশ্ববিদ্যালয়গুলোর নিজস্ব ভর্তির পেজ। যাচাই: ${checked}।</p></div></div></section>
<section class="sec sec--sm"><div class="wrap"><span class="label">প্রশ্ন ও উত্তর</span>${LTB.faq.map(([q, a]) => `<h3 class="h4" style="margin:22px 0 8px">${q}</h3><p class="muted" style="max-width:44em">${a}</p>`).join('')}</div></section>
${bnCta(root, 'কোন প্রোগ্রাম <em>আপনার জন্য?</em>', 'আপনার রেজাল্ট পাঠান। কোথায় যোগ্য, কোন পরীক্ষা লাগবে আর কোন স্কলারশিপে চেষ্টা করা যায়, আমরা জানাব।')}
<script defer src="../assets/js/fee-range.js?v=3"></script>
<script defer src="../assets/js/programmes.js?v=3"></script>`;
  return layout({ lang: 'bn', root, path, body, title: `লিথুয়ানিয়ায় পড়াশোনা: ${total}টি প্রোগ্রাম, ফি ও স্কলারশিপ | ${site.name}`, description: `বাংলাদেশি শিক্ষার্থীদের জন্য লিথুয়ানিয়ার ${total}টি Bachelor’s, Master’s ও PhD প্রোগ্রাম: টিউশন, ২০২৭-এর শেষ তারিখ, আবেদন ফি ও স্কলারশিপ।`, schema: [faqSchema(LTB.faq)] });
}

// ---------- programme and scholarship search across countries ----------
// One data shape for every country. Lithuania keeps its own file and is converted here.
const hubData = Object.fromEntries(hubCountries.map(([cc]) => {
  if (cc !== 'lt') return [cc, JSON.parse(readFileSync(new URL(`./programmes/${cc}.json`, import.meta.url), 'utf8'))];
  const rows = LT.rows.map((p) => ({ l: p.l, t: p.t, u: p.u, a: p.a, f: p.f || null, s: p.s, dl: p.dl, y: +p.d || 0, z: p.z, zt: p.zt, zd: p.zd, n: [p.i ? 'Bachelor’s and Master’s in one degree.' : '', p.o.startsWith('OMPT') ? `Maths test: ${p.o} minimum.` : p.o, p.n].filter(Boolean).join(' ') }));
  return [cc, { cc, checked: LT.checked, start: { B: 'Usually September', M: 'Usually September', P: 'Often flexible: agree it with the supervisor' }, unis: LT.unis.map((u) => ({ n: u.n, c: u.c, app: u.app, rule: u.rule })), rows }];
}));
const hubTotal = hubCountries.reduce((n, [cc]) => n + hubData[cc].rows.length, 0), hubRound = Math.floor(hubTotal / 100) * 100;
const hubLtAwards = (bn) => (bn ? LTB.awards : ltAwards).map(([b, h, p, d, u]) => ['lt', /PhD/.test(h) ? 'P' : /Bachelor’s (and|ও) Master’s|Kaunas/.test(h) ? 'BM' : /Master’s/.test(h) ? 'M' : 'B', b, h, p, d, u, 'lithuania-programmes.html#scholarships']);
const hubSchs = (bn) => [...hubAwards.map((a) => (bn ? [a[0], a[1], a[8], a[3], a[9], a[10], a[6], a[7]] : a.slice(0, 8))), ...hubLtAwards(bn)].sort((x, y) => (x[6] || '9999').localeCompare(y[6] || '9999'));
const hubPromo = (root, slug = '', q = '', title, text) => {
  const c = hubCountries.find((x) => x[1] === slug), n = c ? hubData[c[0]].rows.length : hubRound, qs = [c ? `country=${slug}` : '', q].filter(Boolean).join('&');
  return `<a class="qz-promo" href="${root}${c && !q ? studyHref(c, false) : `programmes.html${qs ? `?${qs}` : ''}`}"><span class="qz-promo-n" aria-hidden="true">${c ? c[0].toUpperCase() : ic('study')}</span><span><strong>${title || (c ? `${n.toLocaleString('en-US')} programmes in ${c[2]}, with fees and deadlines` : `Search ${n.toLocaleString('en-US')}+ programmes in ${hubCountries.length} countries`)}</strong><span>${text || 'Compare tuition, deadlines and scholarships for Bangladeshi students.'}</span></span><span class="btn">Find a programme ${A}</span></a>`;
};
const bnHubPromo = (root, slug = '') => {
  const c = hubCountries.find((x) => x[1] === slug), n = bnDigits((c ? hubData[c[0]].rows.length : hubRound).toLocaleString('en-US'));
  return `<a class="qz-promo" href="${root}${c ? studyHref(c, true) : 'bn/programmes.html'}"><span class="qz-promo-n" aria-hidden="true">${c ? c[0].toUpperCase() : ic('study')}</span><span><strong>${c ? `${c[3]}: ${n}টি প্রোগ্রাম খুঁজুন` : `${bnDigits(hubCountries.length)} দেশের ${n}+ প্রোগ্রাম খুঁজুন`}</strong><span>টিউশন, শেষ তারিখ ও স্কলারশিপ এক জায়গায়।</span></span><span class="btn">প্রোগ্রাম খুঁজুন ${A}</span></a>`;
};
// ---------- one page per country: programmes, fees, deadlines, start dates, scholarships ----------
const studyHref = (c, bn) => `${bn ? 'bn/' : ''}${c[0] === 'lt' ? 'lithuania-programmes' : `study/${c[1]}`}.html`;
const inName = (c) => ({ uk: 'the UK', us: 'the USA', nl: 'the Netherlands' }[c[0]] || c[2]);
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const dayOf = (s) => { const m = /^(\d{1,2}) ([A-Z][a-z]+) (\d{4})/.exec(s || ''), i = m ? MONTHS.findIndex((x) => x.startsWith(m[2].slice(0, 3))) : -1; return i < 0 ? '' : `${m[3]}-${String(i + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`; };
const STUDY_MAX = 600; // programme names written out per page; the rest are one tap away in the search
function studyPage(c, bn) {
  const [cc, slug] = c, root = bn ? '../../' : '../', path = studyHref(c, bn), d = hubData[cc], name = bn ? c[3] : inName(c), L = (en, b) => (bn ? b : en), N = (n) => (bn ? bnDigits(n.toLocaleString('en-US')) : n.toLocaleString('en-US')), T = (s) => esc(bn ? hubTr(s) : s || '');
  const LV = { B: 'Bachelor’s', M: 'Master’s', P: 'PhD', L: L('Japanese language', 'Japanese ভাষা') }, LS = Object.keys(LV).filter((l) => d.rows.some((p) => p.l === l));
  const total = d.rows.length, rows = d.rows.map((p) => { const u = d.unis[p.u]; return { ...p, un: u, dd: p.dl || (u.dl && u.dl[p.l]) || '' }; }).map((p) => ({ ...p, day: dayOf(p.dd) }));
  const unis = d.unis.map((u, i) => ({ ...u, rows: rows.filter((p) => p.u === i) })).filter((u) => u.rows.length).sort((a, b) => a.n.localeCompare(b.n, 'en'));
  const search = (q = '') => `${root}${bn ? 'bn/' : ''}programmes.html?country=${slug}${q}`;
  const fee = (p) => (p.f ? `€${N(p.f)}` : p.f === 0 && p.ft ? L('No tuition', 'টিউশন নেই') : '');
  // next closing dates
  const days = {}; rows.filter((p) => p.day && p.day >= BUILD_DATE).forEach((p) => { (days[p.day] ||= []).push(p); });
  const next = Object.keys(days).sort((a, b) => days[b].length - days[a].length).slice(0, 8).sort(); // the dates that matter to most programmes
  const dayText = (k) => { const [y, m, x] = k.split('-'); const t = `${+x} ${MONTHS[m - 1]} ${y}`; return bn ? hubTr(t) : t; };
  const names = (ps) => { const u = [...new Set(ps.map((p) => p.un.n))]; return `<span lang="en">${esc(u.slice(0, 3).join(', '))}</span>${u.length > 3 ? L(` and ${u.length - 3} more`, ` ও আরও ${N(u.length - 3)}টি`) : ''}`; };
  // lower fees: a clear yearly figure only, two per university at most
  const fees = rows.filter((p) => 'BM'.includes(p.l) && p.f).map((p) => p.f).sort((a, b) => a - b), floor = (fees[fees.length >> 1] || 0) * 0.3; // far below the usual fee: often a typing error or a part fee at the source
  const seen = {}, low = rows.filter((p) => 'BM'.includes(p.l) && (p.f >= Math.max(700, floor) || (p.f === 0 && p.ft)) && !/confirm|in year 1|whole programme|depend|income|ministry/i.test(p.ft || '')).sort((a, b) => a.f - b.f || a.t.localeCompare(b.t)).filter((p) => (seen[p.u] = (seen[p.u] || 0) + 1) <= 2).slice(0, 10);
  const known = rows.filter((p) => p.f || (p.f === 0 && p.ft)).length;
  const live = hubSchs(bn).filter((a) => !a[6] || a[6] >= BUILD_DATE), own = live.filter((a) => a[0] === cc), eu = hubRegion[cc] ? [] : live.filter((a) => a[0] === 'eu'), schs = [...own, ...eu];
  const counts = LS.map((l) => `${N(rows.filter((p) => p.l === l).length)} ${LV[l]}`), listed = counts.length > 1 ? `${counts.slice(0, -1).join(', ')} ${L('and', 'ও')} ${counts.at(-1)}` : counts[0];
  const byStart = {}; LS.forEach((l) => { if (d.start?.[l]) (byStart[d.start[l]] ||= []).push(LV[l]); });
  const startText = Object.entries(byStart).map(([t, ls], i, all) => (all.length > 1 ? `${ls.join(', ')}: ` : '') + T(t)).join('<br>');
  // how many names fit per university
  let cap = 400; while (cap > 2 && unis.reduce((n, u) => n + Math.min(u.rows.length, cap), 0) > STUDY_MAX) cap -= cap > 40 ? 10 : 1;
  const cut = unis.some((u) => u.rows.length > cap);
  const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/[.।]\s*$/, ''), dot = L('.', '।');
  const faq = [
    [L(`How much does it cost to study in ${name} from Bangladesh?`, `${name}: বাংলাদেশি শিক্ষার্থীর পড়ার খরচ কত?`), `${L('Tuition', 'টিউশন')}: ${plain(bn ? c[5] : c[4])}${dot} ${L('Rent, food, insurance and the money you must show for the visa come on top.', 'এর সঙ্গে থাকা, খাওয়া, ইনস্যুরেন্স আর ভিসার জন্য দেখানোর টাকা আলাদা।')}`],
    [L(`What is the deadline to apply in ${name}?`, `${name}: আবেদনের শেষ তারিখ কবে?`), `${plain(bn ? c[7] : c[6])}${dot} ${L('Some programmes close earlier, so check the official page of yours.', 'কিছু প্রোগ্রাম আগে বন্ধ হয়, তাই নিজের প্রোগ্রামের অফিসিয়াল পেজ দেখে নিন।')}`],
    [L(`Can Bangladeshi students get a scholarship in ${name}?`, `${name}: বাংলাদেশি শিক্ষার্থীরা কি স্কলারশিপ পান?`), own.length ? L(`You can compete for these: ${own.slice(0, 4).map((a) => plain(a[3])).join('; ')}. Places are limited and none is guaranteed.`, `এগুলোতে চেষ্টা করা যায়: ${own.slice(0, 4).map((a) => plain(a[3])).join('; ')}। আসন সীমিত, কোনোটিই নিশ্চিত নয়।`) : L('We have not confirmed a national award open to Bangladeshis here. Ask the university about its own fee waivers.', 'বাংলাদেশিদের জন্য খোলা কোনো জাতীয় স্কলারশিপ আমরা নিশ্চিত করতে পারিনি। বিশ্ববিদ্যালয়ের নিজস্ব fee waiver আছে কি না জিজ্ঞেস করুন।')],
    [L(`How do I apply to a university in ${name}?`, `${name}: কীভাবে আবেদন করব?`), plain(bn ? c[9] : c[8]) + dot],
  ];
  const lang = courses.find((x) => x.slug === { jp: 'japanese', de: 'german', kr: 'korean', it: 'italian' }[cc]);
  let k = 0; const no = () => { k++; return L(`0${k}`, `০${bnDigits(k)}`); }, tint = () => (k % 2 ? ' sec--tint' : '');
  const guide = countries.some((x) => x.slug === slug), bnGuide = bnGuides.includes(slug);
  const h1 = L(`Study in <em>${name}</em> from Bangladesh`, `${name}: <em>পড়ার খরচ ও আবেদন</em>`), lede = L(`${listed} programmes at ${N(unis.length)} ${unis.length === 1 ? 'institution' : 'institutions'}, with tuition, deadlines, start dates and scholarships for Bangladeshi students.`, `${N(unis.length)}টি প্রতিষ্ঠানে ${listed} প্রোগ্রাম। বাংলাদেশি শিক্ষার্থীদের জন্য টিউশন, শেষ তারিখ, শুরুর মাস ও স্কলারশিপ একসঙ্গে।`);
  const extra = `<div class="hero-actions" style="margin-top:28px"><a class="btn" href="${search()}">${L(`Search all ${N(total)} programmes`, `${N(total)}টি প্রোগ্রামে খুঁজুন`)} ${A}</a><a class="btn btn--line" href="https://wa.me/${site.whatsapp}?text=${encodeURIComponent(L(`Hi Eximo, I want to study in ${name}. Can you check if I qualify?`, `আসসালামু আলাইকুম Eximo, আমি পড়তে যেতে চাই: ${name}। আমি যোগ্য কি না দেখবেন?`))}" target="_blank" rel="noopener">${L('Check if I qualify', 'আমি যোগ্য কি না দেখুন')}</a></div>`;
  const facts = [[L('Tuition', 'টিউশন'), bn ? c[5] : c[4]], [L('Deadline', 'শেষ তারিখ'), bn ? c[7] : c[6]], [L('Start', 'শুরু'), startText], [L('How to apply', 'আবেদন'), bn ? c[9] : c[8]], [L('Rule to know', 'যে নিয়ম জানা দরকার'), bn ? c[11] : c[10]], [L('This list', 'এই তালিকা'), `${bn ? c[13] : c[12]} ${L('Checked', 'যাচাই')} ${T(d.checked)}${dot}`]].filter((r) => r[1]);
  const li = (p) => `<li><span class="st-t" lang="en">${esc(p.t)}</span><span>${fee(p) || L('Ask', 'জেনে নিন')}</span></li>`;
  const uni = (u) => {
    const show = []; LS.forEach((l) => { u.rows.filter((p) => p.l === l).forEach((p) => show.push(p)); });
    // share the space between levels when a list is cut
    const per = {}; LS.forEach((l) => { per[l] = show.filter((p) => p.l === l); }); const pick = Object.fromEntries(LS.map((l) => [l, []])); let n = 0;
    while (n < Math.min(cap, show.length)) LS.forEach((l) => { if (n < cap && per[l].length) { pick[l].push(per[l].shift()); n++; } });
    const left = show.length - n, dl = LS.filter((l) => u.dl?.[l]).map((l) => `${LV[l]}: ${T(u.dl[l])}${dayOf(u.dl[l]) && dayOf(u.dl[l]) < BUILD_DATE ? L(' (closed)', ' (বন্ধ)') : ''}`);
    return `<details class="pf-uni"><summary><b lang="en">${esc(u.n)}</b><span>${N(u.rows.length)}</span></summary><dl>${[[L('City', 'শহর'), u.c && !u.n.includes(u.c) ? `<span lang="en">${esc(u.c)}</span>` : ''], [L('Deadline', 'শেষ তারিখ'), dl.join('<br>')], [L('Application fee', 'আবেদন ফি'), T(u.app)], [L('Rule to know', 'যে নিয়ম জানা দরকার'), T(u.rule)]].filter((r) => r[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${LS.filter((l) => pick[l].length).map((l) => `<h3 class="st-l">${LV[l]}</h3><ul>${pick[l].map(li).join('')}</ul>`).join('')}${left ? `<p><a class="tlink" rel="nofollow" href="${search(`&amp;q=${encodeURIComponent(u.n)}`)}">${L(`${N(left)} more in the search`, `সার্চে আরও ${N(left)}টি`)}</a></p>` : ''}</details>`;
  };
  const others = [...hubCountries].filter((x) => x[0] !== cc && (hubRegion[x[0]] || 'eu') === (hubRegion[cc] || 'eu')).sort((a, b) => a[2].localeCompare(b[2]));
  const body = `
${bn ? bnPhead({ root, crumb: name, label: 'বিদেশে পড়াশোনা · বাংলাদেশি শিক্ষার্থীদের জন্য', h1, lede, extra, review: false }).replace(`<span aria-hidden="true">/</span><span>${name}</span>`, `<span aria-hidden="true">/</span><a href="${root}bn/programmes.html">${hubBn}</a><span aria-hidden="true">/</span><span>${name}</span>`) : phead({ root, crumbs: [`<a href="${root}programmes.html">Find a programme</a>`, `<span>${c[2]}</span>`], label: 'Study abroad · For Bangladeshi students', h1, lede, extra, review: false })}
<section class="sec sec--flush"><div class="wrap pf-uni st-facts">${head(no(), L('At a glance', 'এক নজরে'), L('Cost, dates <em>and rules.</em>', 'খরচ, তারিখ <em>ও নিয়ম।</em>'))}<dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>
${next.length ? `<section class="sec${tint()}" id="deadlines"><div class="wrap">${head(no(), L('Deadlines', 'শেষ তারিখ'), L('The main <em>closing dates.</em>', 'প্রধান <em>শেষ তারিখগুলো।</em>'), L('Dates that cover the most programmes. Yours may differ, so check it in the search.', 'যে তারিখে সবচেয়ে বেশি প্রোগ্রাম বন্ধ হয়। আপনারটির তারিখ আলাদা হতে পারে, সার্চে দেখে নিন।'))}<div class="tbl-wrap"><table class="tbl tbl--stack"><thead><tr><th>${L('Closes', 'শেষ তারিখ')}</th><th>${L('Programmes', 'প্রোগ্রাম')}</th><th>${L('Where', 'কোথায়')}</th></tr></thead><tbody>${next.map((x) => `<tr data-until="${x}"><td>${dayText(x)}</td><td data-h="${L('Programmes', 'প্রোগ্রাম')}">${LS.map((l) => [l, days[x].filter((p) => p.l === l).length]).filter((r) => r[1]).map(([l, n]) => `${N(n)} ${LV[l]}`).join(', ')}</td><td data-h="${L('Where', 'কোথায়')}">${names(days[x])}</td></tr>`).join('')}</tbody></table></div></div></section>` : ''}
${low.length >= 4 ? `<section class="sec${tint()}" id="fees"><div class="wrap">${head(no(), L('Tuition', 'টিউশন'), L('Lower fees <em>we found.</em>', 'তুলনামূলক <em>কম টিউশন।</em>'), L(`A fee is known for ${N(known)} of ${N(total)} programmes. Two per university at most, in euros a year. We leave out figures that look too low to be right.`, `${N(total)}টির মধ্যে ${N(known)}টি প্রোগ্রামের ফি জানা গেছে। এক বিশ্ববিদ্যালয় থেকে সর্বোচ্চ দুটি, ফি বছরে ইউরোতে। অস্বাভাবিক কম অঙ্ক বাদ দেওয়া হয়েছে।`))}<div class="tbl-wrap"><table class="tbl tbl--stack"><thead><tr><th>${L('Programme', 'প্রোগ্রাম')}</th><th>${L('University', 'বিশ্ববিদ্যালয়')}</th><th>${L('A year', 'বছরে')}</th><th>${L('Starts', 'শুরু')}</th></tr></thead><tbody>${low.map((p) => `<tr><td lang="en" style="white-space:normal">${esc(p.t)}</td><td data-h="${LV[p.l]}" lang="en">${esc(p.un.n)}</td><td data-h="${L('A year', 'বছরে')}">${fee(p)}</td><td data-h="${L('Starts', 'শুরু')}">${T(p.st || d.start?.[p.l] || '')}</td></tr>`).join('')}</tbody></table></div></div></section>` : ''}
${schs.length ? `<section class="sec${tint()}" id="scholarships"><div class="wrap">${head(no(), L('Scholarships', 'স্কলারশিপ'), L('Open to <em>Bangladeshis.</em>', 'বাংলাদেশিদের জন্য <em>খোলা।</em>'), L('You compete for these. None is guaranteed.', 'এগুলো প্রতিযোগিতা করে পেতে হয়, কোনোটিই নিশ্চিত নয়।'))}<div class="pf-aw">${schs.map(([x, lv, amt, t, p, w, until, url]) => `<article${until ? ` data-until="${until}"` : ''}><span class="hub-tag">${x === 'eu' ? L('Several European countries · ', 'ইউরোপের কয়েকটি দেশ · ') : ''}${['B', 'M', 'P', 'L'].filter((l) => lv.includes(l)).map((l) => LV[l]).join(', ')}</span><b>${amt}</b><h3>${t}</h3><p>${p}</p><p class="pf-d">${w}</p><a class="tlink" href="${url}" target="_blank" rel="noopener">${L('Official page', 'অফিসিয়াল পেজ')}</a></article>`).join('')}</div></div></section>` : ''}
<section class="sec${tint()}" id="universities"><div class="wrap">${head(no(), L('Universities', 'বিশ্ববিদ্যালয়'), L('Programmes <em>by university.</em>', 'বিশ্ববিদ্যালয় ধরে <em>প্রোগ্রাম।</em>'), cut ? L('Long lists are shortened here. The search has every programme.', 'বড় তালিকা এখানে ছোট করে দেওয়া। সার্চে সব প্রোগ্রাম আছে।') : L('Tap a name for its deadlines and programmes.', 'নামে চাপ দিলে শেষ তারিখ ও প্রোগ্রাম দেখা যাবে।'))}
${unis.map(uni).join('\n')}
<p class="small" style="margin-top:22px">${L('Fees are for international students, converted to euros and rounded. Confirm the fee, deadline and teaching language on the official page before you pay anything.', 'ফি বিদেশি শিক্ষার্থীদের জন্য, ইউরোতে হিসাব করে কাছাকাছি সংখ্যায় দেওয়া। টাকা দেওয়ার আগে ফি, শেষ তারিখ ও পড়ানোর ভাষা অফিসিয়াল পেজে মিলিয়ে নিন।')}</p></div></section>
<section class="sec sec--sm"><div class="wrap"><span class="label">${L('Questions', 'প্রশ্ন ও উত্তর')}</span>${faq.map(([q, a]) => `<h3 class="h4" style="margin:22px 0 8px">${q}</h3><p class="muted" style="max-width:44em">${a}</p>`).join('')}
<p style="margin-top:28px">${lang ? `<a class="tlink" href="${root}${courseHref(lang, bn)}">${L(`${lang.lang} course`, `${lang.bnLang} কোর্স`)}</a> &nbsp; ` : ''}${guide ? `<a class="tlink" href="${root}${bn && bnGuide ? 'bn/' : ''}countries/${slug}.html">${L(`${c[2]} visa guide`, `${c[3]}: ভিসা গাইড${bnGuide ? '' : ' (English)'}`)}</a> &nbsp; ` : ''}<a class="tlink" href="${root}${bn ? 'bn/' : ''}guides/scholarship-deadlines-2027.html">${L('Scholarship calendar 2027', 'স্কলারশিপ ক্যালেন্ডার ২০২৭')}</a> &nbsp; <a class="tlink" href="${c[15]}" target="_blank" rel="noopener">${c[14]}</a></p></div></section>
<section class="sec sec--sm sec--tint"><div class="wrap"><span class="label">${L('Compare with', 'আরও দেশ')}</span><div class="others">${others.map((x) => `<a href="${root}${studyHref(x, bn)}">${bn ? x[3] : x[2]}</a>`).join('')}<a href="${root}${bn ? 'bn/' : ''}programmes.html">${L(`All ${hubCountries.length} countries`, `সব ${N(hubCountries.length)} দেশ`)} ${A}</a></div></div></section>
${bn ? bnCta(root, 'কোন প্রোগ্রাম <em>আপনার জন্য?</em>', 'আপনার রেজাল্ট ও বাজেট পাঠান। কোথায় যোগ্য আর কোন স্কলারশিপে চেষ্টা করা যায়, আমরা জানাব।') : cta(root, `Is ${name} <em>right for you?</em>`, 'Send us your results and budget. We will tell you where you qualify and which scholarships are worth trying for.')}`;
  return layout({ ...(bn ? { lang: 'bn' } : { active: 'study' }), root, path, body,
    title: L(`Study in ${name} from Bangladesh: Fees & Deadlines 2027`, `${name}: পড়ার খরচ, শেষ তারিখ ও স্কলারশিপ ২০২৭`),
    description: clip(L(`${N(total)} ${total === 1 ? 'programme' : 'programmes'} in ${name} for Bangladeshi students: tuition, deadlines, start dates and scholarships. ${plain(c[4])}.`, `${name}: বাংলাদেশি শিক্ষার্থীদের জন্য ${N(total)}টি প্রোগ্রামের টিউশন, শেষ তারিখ, শুরুর মাস ও স্কলারশিপ। ${plain(c[5])}।`)),
    schema: [faqSchema(faq.map(([q, a]) => [q, a]))] });
}
function privacyPage(bn) {
  const root = bn ? '../' : '', path = `${bn ? 'bn/' : ''}privacy.html`, L = (en, b) => (bn ? b : en);
  const items = [
    [L('Messages you send us', 'আপনি যা পাঠান'), L('The enquiry form opens WhatsApp with your message filled in. The website keeps no copy. We use what you send only to answer you and handle your application.', 'ফর্ম পূরণ করলে আপনার লেখা বার্তাসহ WhatsApp খোলে। ওয়েবসাইটে এর কোনো কপি থাকে না। আপনার তথ্য শুধু উত্তর দিতে ও আবেদনের কাজে ব্যবহার করি।')],
    [L('Visitor statistics', 'ভিজিটরের হিসাব'), L('We use Google Analytics to see which pages are read and how often the WhatsApp, phone, email and form buttons are used. It sets cookies and gives Google your approximate location, device type and the pages you open. We do not send it your name, number or message.', 'কোন পেজ পড়া হচ্ছে আর WhatsApp, ফোন, ইমেইল ও ফর্ম কতবার ব্যবহার হচ্ছে, তা দেখতে আমরা Google Analytics ব্যবহার করি। এটি cookie রাখে এবং আপনার আনুমানিক এলাকা, ডিভাইসের ধরন ও দেখা পেজের তথ্য Google-কে দেয়। আপনার নাম, নম্বর বা বার্তা আমরা সেখানে পাঠাই না।')],
    [L('European Economic Area, UK and Switzerland', 'ইউরোপ, UK ও সুইজারল্যান্ড'), L('Analytics cookies are off for visitors there. Google still receives basic page counts without cookies.', 'সেখানকার ভিজিটরদের জন্য Analytics-এর cookie বন্ধ। cookie ছাড়া পেজ দেখার সাধারণ হিসাব Google তবু পায়।')],
    [L('Advertising', 'বিজ্ঞাপন'), L('Advertising cookies are off for everyone.', 'বিজ্ঞাপনের cookie সবার জন্য বন্ধ।')],
    [L('Saved on your device', 'আপনার ডিভাইসে যা থাকে'), L('Programmes and checklists you save stay in your own browser until you clear them.', 'যে প্রোগ্রাম ও চেকলিস্ট আপনি রাখেন, তা শুধু আপনার browser-এ থাকে। যেকোনো সময় মুছতে পারেন।')],
    [L('Your choices', 'আপনার পছন্দ'), L(`You can block cookies in your browser or use <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google’s opt-out</a>. To see, correct or delete what you sent us, write to <a href="mailto:${site.email}">${site.email}</a>.`, `browser-এ cookie বন্ধ করতে পারেন, অথবা <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google-এর opt-out</a> ব্যবহার করতে পারেন। আমাদের পাঠানো তথ্য দেখতে, ঠিক করতে বা মুছতে লিখুন: <a href="mailto:${site.email}">${site.email}</a>।`)],
  ];
  const hero = { h1: L('Your data, <em>in plain words.</em>', 'আপনার তথ্য, <em>সহজ কথায়।</em>'), lede: L('What this website collects, and what it does not.', 'এই ওয়েবসাইট কী নেয় আর কী নেয় না।'), review: false };
  return layout({ ...(bn ? { lang: 'bn' } : {}), root, path, title: L(`Privacy | ${site.name}`, `প্রাইভেসি | ${site.name}`), description: L('What eximobd.com collects: visitor statistics through Google Analytics, no stored enquiries, no advertising cookies.', 'eximobd.com কী তথ্য নেয়: Google Analytics-এ ভিজিটরের হিসাব, ফর্মের কোনো কপি নয়, বিজ্ঞাপনের cookie নয়।'),
    body: `${bn ? bnPhead({ root, crumb: 'প্রাইভেসি', label: 'প্রাইভেসি', ...hero }) : phead({ root, crumbs: ['<span>Privacy</span>'], label: 'Privacy', ...hero })}
<section class="sec sec--flush"><div class="wrap">${items.map(([h, p]) => `<h2 class="h4" style="margin:26px 0 8px">${h}</h2><p style="max-width:44em">${p}</p>`).join('')}</div></section>` });
}
function hubPage(bn) {
  const root = bn ? '../' : '', path = `${bn ? 'bn/' : ''}programmes.html`, L = (en, b) => (bn ? b : en), N = (n) => (bn ? bnDigits(n.toLocaleString('en-US')) : n.toLocaleString('en-US'));
  const all = Object.values(hubData).flatMap((d) => d.rows), by = (l) => all.filter((p) => p.l === l).length;
  const cs = [...hubCountries].sort((a, b) => a[2].localeCompare(b[2])), nm = (c) => (bn ? c[3] : c[2]), schs = hubSchs(bn), levels = [['B', 'Bachelor’s'], ['M', 'Master’s'], ['P', 'PhD'], ['L', bn ? 'Japanese ভাষা' : 'Japanese language']];
  const reg = (cc) => hubRegion[cc] || 'eu', regions = [['', L('All', 'সব')], ['eu', L('Europe', 'ইউরোপ')], ['as', L('Asia', 'এশিয়া')], ['uk', L('UK, USA &amp; more', 'UK, USA ও অন্য')]];
  const label = { it: L('By income', 'আয় অনুযায়ী'), ro: L('€2,000–10,000', '€২,০০০–১০,০০০') };
  const meta = Object.fromEntries(cs.map((c) => [c[0], [nm(c), hubData[c[0]].checked, label[c[0]] || '', c[2], c[1], reg(c[0]), levels.map(([l]) => hubData[c[0]].rows.filter((p) => p.l === l).length)]]));
  const crumb = L('Find a programme', hubBn), hero = {
    h1: L('Every degree, <em>one search.</em>', 'সব ডিগ্রি, <em>এক সার্চে।</em>'),
    lede: L(`${N(hubTotal)} programmes for international students in ${cs.length} countries, with tuition, deadlines and scholarships for Bangladeshis. Japanese language schools are in here too.`, `${N(cs.length)}টি দেশে বিদেশি শিক্ষার্থীদের জন্য ${N(hubTotal)}টি প্রোগ্রাম। টিউশন, শেষ তারিখ আর বাংলাদেশিদের জন্য স্কলারশিপ একসঙ্গে। Japanese language school-ও আছে।`),
    review: false,
  };
  const opt = (v, t) => `<option value="${v}">${t}</option>`;
  const body = `
${bn ? bnPhead({ root, crumb, label: 'বিদেশে পড়াশোনা · বাংলাদেশি শিক্ষার্থীদের জন্য', ...hero }) : phead({ root, crumbs: ['<span>Study</span>', '<span>Find a programme</span>'], label: 'Study abroad · For Bangladeshi students', ...hero })}
<section class="sec sec--flush pf-sec" id="finder"><div class="wrap pf hub" data-hub="${root}assets/js/pf/" data-wa="${site.whatsapp}">
  <div class="hub-view" role="group" aria-label="${L('What to search', 'কী খুঁজবেন')}"><button type="button" data-v="p" class="is-on" aria-pressed="true">${L('Programmes', 'প্রোগ্রাম')} <small>${N(hubTotal)}</small></button><button type="button" data-v="s" aria-pressed="false">${L('Scholarships', 'স্কলারশিপ')} <small>${N(schs.length)}</small></button></div>
  <p class="hub-h" id="hub-c">${L('Country', 'দেশ')} <span>${L('Pick one or several', 'এক বা একাধিক বাছুন')}</span></p>
  <div class="hub-r" role="group" aria-label="${L('Region', 'অঞ্চল')}">${regions.map(([r, t]) => `<button type="button" data-r="${r}" aria-pressed="${!r}"${r ? '' : ' class="is-on"'}>${t}</button>`).join('')}</div>
  <div class="chips hub-c" role="group" aria-labelledby="hub-c"><button type="button" data-c="" class="is-on" aria-pressed="true">${L('All countries', 'সব দেশ')}</button>${cs.map((c) => `<button type="button" data-c="${c[0]}" data-g="${reg(c[0])}" aria-pressed="false">${nm(c)} <small>${N(hubData[c[0]].rows.length)}</small></button>`).join('')}</div>
  <button type="button" class="tlink hub-all" data-all hidden aria-expanded="false">${L('Show all countries', 'সব দেশ দেখুন')}</button>
  <p class="hub-h" id="hub-l">${L('Level', 'ডিগ্রির স্তর')}</p>
  <div class="chips hub-lv" role="group" aria-labelledby="hub-l">${levels.map(([l, n]) => `<button type="button" data-l="${l}" aria-pressed="${l === 'M'}"${l === 'M' ? ' class="is-on"' : ''}>${n} <small>${N(by(l))}</small></button>`).join('')}</div>
  <form role="search">
    <label class="pf-f pf-f--q">${L('Subject, university or city', 'বিষয়, বিশ্ববিদ্যালয় বা শহর (ইংরেজিতে লিখুন)')}<input name="q" type="search" placeholder="${L('e.g. data science, Lund, Dublin', 'যেমন: data science, Lund, Dublin')}" autocomplete="off"></label>
    <label class="pf-f">${L('Subject area', 'বিষয়ের ধরন')}<select name="a">${opt('', L('All subjects', 'সব বিষয়'))}${LT.areas.map((a, i) => opt(i, bn ? ltTr(a) : esc(a))).join('')}</select></label>
    <label class="pf-f pf-f--o">${L('Sort by', 'সাজান')}<select name="o">${opt('az', L('A to Z', 'A থেকে Z'))}${opt('dl', L('Next deadline', 'আগে যার শেষ তারিখ'))}${opt('fee', L('Lowest tuition', 'কম টিউশন আগে'))}</select></label>
    ${feeRange(bn, [0, 500, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 12000, 14000, 16000, 18000, 20000, 25000, 30000, 35000, 40000, 50000])}
    ${dateRange(bn)}
    <div class="pf-checks"><label><input type="checkbox" name="s"> ${L('Scholarship open to Bangladeshis', 'বাংলাদেশিদের জন্য স্কলারশিপ আছে')}</label><label><input type="checkbox" name="d"> ${L('Known deadline, still open', 'শেষ তারিখ জানা, এখনো খোলা')}</label></div>
  </form>
  <div class="hub-notes" data-notes>${cs.map((c) => `<p data-cc="${c[0]}" hidden><b>${nm(c)}:</b> ${bn ? c[13] : c[12]} ${L('Checked', 'যাচাই')} ${bn ? hubTr(hubData[c[0]].checked) : hubData[c[0]].checked}.${c[0] === 'lt' ? ` <a class="tlink" href="lithuania-programmes.html">${L('Full Lithuania page', 'লিথুয়ানিয়ার পুরো পেজ')}</a>` : ''}</p>`).join('')}</div>
  <p class="pf-count" data-pf-count aria-live="polite">${L('Loading programmes…', 'প্রোগ্রাম লোড হচ্ছে…')}</p>
  <div data-pane="p"><div data-pf-list></div><button type="button" class="btn btn--line btn--block pf-more" data-pf-more hidden>${L('Show more', 'আরও দেখুন')}</button>
  <p class="small" style="margin-top:18px">${L('Tuition is per year for international students. Fees in other currencies are converted to euros and rounded. Confirm the fee, deadline and teaching language on the official page before you pay anything.', 'টিউশন বিদেশি শিক্ষার্থীদের এক বছরের ফি। অন্য মুদ্রার ফি ইউরোতে হিসাব করে কাছাকাছি সংখ্যায় দেওয়া। টাকা দেওয়ার আগে ফি, শেষ তারিখ ও পড়ানোর ভাষা অফিসিয়াল পেজে মিলিয়ে নিন।')}</p></div>
  <div data-pane="s" hidden><div class="pf-aw">${schs.map(([cc, lv, amt, name, t, d, until, url]) => `<article data-cc="${cc}" data-lv="${lv}"${until ? ` data-until="${until}"` : ''}><span class="hub-tag">${cc === 'eu' ? L('Several European countries', 'ইউরোপের কয়েকটি দেশ') : nm(cs.find((c) => c[0] === cc))} · ${levels.filter(([l]) => lv.includes(l)).map(([, n]) => n).join(', ')}</span><b>${amt}</b><h3>${name}</h3><p>${t}</p><p class="pf-d">${d}</p><a class="tlink" href="${url}"${/^http/.test(url) ? ' target="_blank" rel="noopener"' : ''}>${/^http/.test(url) ? L('Official page', 'অফিসিয়াল পেজ') : L('More on Lithuania', 'লিথুয়ানিয়া নিয়ে আরও')}</a></article>`).join('')}</div>
  <p class="pf-none" data-aw-none hidden>${L('No scholarship listed for this choice. Try another level or country.', 'এই বাছাইয়ে কোনো স্কলারশিপ নেই। অন্য স্তর বা দেশ দেখুন।')}</p>
  <p class="small" style="margin-top:18px">${L('You compete for these. None is guaranteed.', 'এগুলো প্রতিযোগিতা করে পেতে হয়, কোনোটিই নিশ্চিত নয়।')}</p></div>
  <script type="application/json" id="hub-countries">${JSON.stringify(meta)}</script>
</div></section>
<div class="hub-bar" data-hub-bar hidden><div class="wrap"><b></b><a class="btn" target="_blank" rel="noopener" href="#">${L('Send my list to Eximo', 'তালিকা Eximo-কে পাঠান')}</a><button type="button">${L('Clear', 'মুছুন')}</button></div></div>
<section class="sec sec--tint" id="countries"><div class="wrap">
  ${head(L('01', '০১'), L('Compare countries', 'দেশ তুলনা'), L('What to expect <em>in each.</em>', 'কোন দেশে <em>কেমন।</em>'), L('Tap a country for how to apply and the rule that catches people out.', 'দেশের নামে চাপ দিন: কীভাবে আবেদন, আর যে নিয়মে অনেকে আটকে যান।'))}
  ${cs.map((c) => `<details class="pf-uni hub-cty"><summary>${nm(c)}<span>${bn ? c[5] : c[4]}</span></summary><dl>${[[L('Deadline', 'শেষ তারিখ'), bn ? c[7] : c[6]], [L('How to apply', 'আবেদন'), bn ? c[9] : c[8]], [L('Rule to know', 'যে নিয়ম জানা দরকার'), bn ? c[11] : c[10]], [L('This list', 'এই তালিকা'), bn ? c[13] : c[12]]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p><a class="tlink" href="${root}${studyHref(c, bn)}">${L('Programmes and fees', 'প্রোগ্রাম ও ফি')}</a> &nbsp; ${countries.some((x) => x.slug === c[1]) ? `<a class="tlink" href="${root}${bn && bnGuides.includes(c[1]) ? 'bn/' : ''}countries/${c[1]}.html">${L(`${c[2]} visa guide`, `${c[3]}: ভিসা গাইড${bnGuides.includes(c[1]) ? '' : ' (English)'}`)}</a> &nbsp; ` : ''}<a class="tlink" href="${c[15]}" target="_blank" rel="noopener">${c[14]}</a></p></details>`).join('\n  ')}
</div></section>
<section class="sec"><div class="wrap cols"><div><span class="label">${L('Take it with you', 'সঙ্গে রাখুন')}</span><h2>${L('The full list <em>in Excel.</em>', 'পুরো তালিকা <em>Excel-এ।</em>')}</h2></div><div><p class="lede">${L(`All ${N(hubTotal)} programmes, one sheet per country, plus every scholarship with its link.`, `${N(hubTotal)}টি প্রোগ্রাম, প্রতিটি দেশের আলাদা sheet, সঙ্গে সব স্কলারশিপের লিংক। ফাইলটি ইংরেজিতে।`)}</p><p><a class="btn" href="${root}assets/files/study-abroad-programmes.xlsx" download>${L('Download the Excel file', 'Excel ফাইল ডাউনলোড করুন')} ${A}</a></p></div></div></section>
<section class="sec sec--sm sec--tint"><div class="wrap"><span class="label">${L('Questions', 'প্রশ্ন ও উত্তর')}</span>${hubFaq[bn ? 'bn' : 'en'].map(([q, a]) => `<h3 class="h4" style="margin:22px 0 8px">${q}</h3><p class="muted" style="max-width:44em">${a}</p>`).join('')}</div></section>
${bn ? bnCta(root, 'কোন প্রোগ্রাম <em>আপনার জন্য?</em>', 'আপনার রেজাল্ট ও বাজেট পাঠান। কোথায় যোগ্য আর কোন স্কলারশিপে চেষ্টা করা যায়, আমরা জানাব।') : cta(root, 'Which programme <em>fits you?</em>', 'Send us your results and budget. We will tell you where you qualify and which scholarships are worth trying for.')}
<script defer src="${root}assets/js/fee-range.js?v=3"></script>
<script defer src="${root}assets/js/programme-hub.js?v=3"></script>`;
  const names = cs.map((c) => c[2]);
  return layout({ ...(bn ? { lang: 'bn' } : { active: 'study' }), root, path, body,
    title: bn ? `বিদেশে পড়াশোনা: ${N(hubRound)}+ প্রোগ্রাম ও স্কলারশিপ সার্চ | ${site.name}` : `Study Abroad from Bangladesh: ${N(hubRound)}+ Programmes & Scholarships`,
    description: bn ? `UK, USA, কানাডা, অস্ট্রেলিয়া, জার্মানি, ইতালি, জাপানসহ ${N(cs.length)} দেশের ${N(hubTotal)}টি প্রোগ্রাম: টিউশন, ২০২৭-এর শেষ তারিখ ও বাংলাদেশিদের স্কলারশিপ।` : `Search ${N(hubTotal)} programmes in ${cs.length} countries, from the UK, USA, Canada and Australia to Germany and Japan: tuition, 2027 deadlines and scholarships for Bangladeshis.`,
    schema: [faqSchema(hubFaq[bn ? 'bn' : 'en']), ...(bn ? [] : [{ '@type': 'Dataset', name: 'Study programmes abroad for Bangladeshi students', description: `Tuition, deadlines and scholarships for ${hubTotal} programmes in ${names.join(', ')}.`, url: pageUrl(path), creator: { '@id': `${site.url}/#org` }, spatialCoverage: names, distribution: { '@type': 'DataDownload', encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', contentUrl: `${site.url}/assets/files/study-abroad-programmes.xlsx` } }])] });
}

function scholarshipsPage() {
  const root = '';
  // Names only: amounts, levels and deadlines live in the programme search (programme-hub.mjs)
  const rows = [
    ['australia', 'Australia Awards'], ['canada', 'Graduate funding and assistantships'], ['china', 'Chinese Government Scholarship (CSC), provincial awards'], ['germany', 'DAAD'], ['ireland', 'Government of Ireland (GOI-IES)'], ['italy', 'DSU regional scholarships'], ['japan', 'MEXT'], ['south-korea', 'Global Korea Scholarship (GKS)'], ['uk', 'Chevening, Commonwealth'], ['usa', 'Fulbright, assistantships'],
  ].map(([slug, t]) => [hubCountries.find((c) => c[1] === slug), t]);
  const body = `
${phead({ root, crumbs: ['<span>Study</span>', '<span>Scholarships</span>'], label: 'Scholarships & higher studies', h1: 'Funding first, <em>then the offer.</em>', lede: 'We match your academic profile to scholarships, tuition waivers and assistantships, track deadlines, and review every essay before it goes out.' })}
<section class="sec sec--flush">
  <div class="wrap">
    <div class="sch-two">
      <a class="qz-promo" href="programmes.html?show=scholarships"><span class="qz-promo-n" aria-hidden="true">${hubSchs(false).length}</span><span><strong>Search every scholarship</strong><span>Amount, level and rules, for ${hubCountries.length} countries.</span></span><span class="btn">Search ${A}</span></a>
      <a class="qz-promo" href="guides/scholarship-deadlines-2027.html"><span class="qz-promo-n" aria-hidden="true">${ic('calendar')}</span><span><strong>See what closes when</strong><span>The 2027 calendar, with the papers to prepare now.</span></span><span class="btn">Calendar ${A}</span></a>
    </div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${head('01', 'By country', 'Start with a <em>well-known award.</em>', 'Opens the scholarships we list for that country.')}
    <div class="lcards sch-c">${rows.map(([c, t]) => `<a href="programmes.html?country=${c[1]}&amp;show=scholarships"><span class="lc-top"><b>${c[2]}</b></span><span class="lc-for">${t}</span></a>`).join('')}</div>
    <div class="callout"><strong>Not in the search yet</strong>Saudi university scholarships and the International Chinese Language Teachers Scholarship. Ask us about these.</div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap">
    ${head('02', 'Our support', 'What we <em>do for you.</em>')}
    <div class="grid-3">
      <div><h3>Profile assessment</h3><p>An honest view of your chances for each award, so you spend time where you can win.</p></div>
      <div><h3>Essays & proposals</h3><p>Feedback on SOPs, personal statements and research proposals. Your words, made clearer — we never write them for you.</p></div>
      <div><h3>Deadline calendar</h3><p>Major awards close 9–12 months before the course starts. We plan backwards from your intake.</p></div>
    </div>
  </div>
</section>
${quizPromo(root, false)}
${cta(root, 'Which scholarships <em>fit you?</em>', 'Share your transcripts and scores. We will send you a shortlist of awards and deadlines.')}`;
  return layout({ title: `Scholarships for Bangladeshi Students to Study Abroad | ${site.name}`, description: 'Funded scholarships for Bangladeshi students: Chevening, DAAD, MEXT, GKS, Chinese Government (CSC), Australia Awards, Fulbright and Italy DSU, with matching and essay review.', root, active: 'study', body, path: 'scholarships.html' });
}

function careerPage() {
  const root = '';
  const body = `
${phead({ root, crumbs: ['<span>Study</span>', '<span>Career counselling</span>'], label: 'Career counselling', h1: 'Choose the course <em>for the career.</em>', lede: 'Before you choose a country, decide where you want to be in five years. We help students and professionals choose subjects, routes and destinations that lead to real jobs.' })}
<section class="sec sec--flush">
  <div class="wrap">
    <div class="grid-2">
      <div><span class="label">For students</span><h3 style="margin-bottom:20px">After HSC, A-levels or a bachelor’s</h3><ul class="ticks"><li>Subject and course choice matched to employment outcomes</li><li>Country comparison by cost, work rights and job market</li><li>Funding plan: scholarships, part-time work and family budget</li></ul></div>
      <div><span class="label">For professionals</span><h3 style="margin-bottom:20px">Mid-career moves abroad</h3><ul class="ticks"><li>Skilled-migration eligibility and points</li><li>CV rewritten for the target market</li><li>When a master’s abroad strengthens your case, and when it doesn’t</li></ul></div>
    </div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap">${head('01', 'A session', 'From questions <em>to a written plan.</em>')}${steps([
    ['Discovery call', 'Where you are now and what you want.'],
    ['Profile review', 'Academics, experience, finances and constraints.'],
    ['Options report', 'Two or three realistic routes with costs and risks.'],
    ['Action plan', 'Tests, documents, applications and deadlines.'],
    ['Follow-up', 'Check-ins as you move through applications.'],
  ], true)}</div>
</section>
${cta(root, 'Get a plan, <em>not just a visa.</em>')}`;
  return layout({ title: `Career Counselling for Study & Work Abroad | ${site.name}`, description: 'Career counselling for Bangladeshi students and professionals: choose the course, country and visa route that leads to the career you want.', root, active: 'study', body, path: 'career-counselling.html' });
}

function aboutPage() {
  const root = '';
  const body = `
${phead({ root, crumbs: ['<span>About</span>'], label: `About ${site.name}`, h1: 'Advice you can <em>decide on.</em>', lede: `${site.name} helps students, workers and professionals choose the right destination, programme and visa route, and prepares applications that meet the rules the first time.` })}
<section class="sec sec--flush">
  <div class="wrap cols">
    <div><span class="label">What we believe</span><h2>Good advice sometimes <em>means “not yet”.</em></h2></div>
    <div><p class="lede">Moving abroad is one of the largest financial decisions a family makes. We would rather tell you to improve your IELTS score, wait an intake or walk away from a doubtful job offer than submit an application we don’t believe in.</p>
      <div class="grid-2" style="margin-top:48px"><div><h3 class="h4">Honest</h3><p class="muted">Clear eligibility assessments and written fees before you commit.</p></div><div><h3 class="h4">Thorough</h3><p class="muted">Every document checked against current rules.</p></div><div><h3 class="h4">Personal</h3><p class="muted">One advisor from start to finish.</p></div><div><h3 class="h4">Partnered</h3><p class="muted">Verified language institutes and licensed lawyers abroad.</p></div></div>
    </div>
  </div>
</section>
${cta(root)}`;
  return layout({ title: `About ${site.name} | Study, Work & Migration Advisory`, description: `${site.name} is a study, work and migration advisory with its official office in Genova, Italy, and an office in Dalian, China, serving students, workers and professionals from Bangladesh.`, root, body, path: 'about.html' });
}

function contactPage() {
  const root = '';
  const body = `
${phead({ root, crumbs: ['<span>Contact</span>'], label: 'Contact', h1: 'Let’s talk about <em>your plans.</em>', lede: 'Call, message or visit. Or leave your details and an advisor will call you back within one working day.' })}
<section class="sec sec--flush">
  <div class="wrap cols">
    <div>
      <dl class="contact-dl" style="margin-top:0">
        <div><dt>Phone</dt><dd><a href="tel:${tel}">${site.phone}</a></dd></div>
        <div><dt>WhatsApp</dt><dd><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${site.phone}</a></dd></div>
        <div><dt>Email — general enquiries</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div>
        ${site.partnerEmails.map((p) => `<div><dt>${p[1]}</dt><dd><a href="mailto:${p[0]}">${p[0]}</a></dd></div>`).join('')}
        <div><dt>Official office (Italy)</dt><dd><a href="${site.officeMap}" target="_blank" rel="noopener">${site.office}</a></dd></div>
        <div><dt>China office</dt><dd><a href="${site.officeChinaMap}" target="_blank" rel="noopener">${site.officeChina}</a></dd></div>
        <div><dt>Facebook</dt><dd><a href="${site.facebook}" target="_blank" rel="noopener">facebook.com/eximobd</a></dd></div>
      </dl>
      ${nextSteps()}
      <div class="callout"><strong>A note on fees</strong>We never ask you to pay visa, embassy or government fees into a personal account. Official fees are paid to the embassy, visa centre or government directly.</div>
    </div>
    ${consultForm()}
  </div>
</section>`;
  return layout({ title: `Contact ${site.name} | Free Consultation on WhatsApp`, description: `Call or WhatsApp ${site.phone}, or visit our offices in Genova, Italy and Dalian, China. Your first consultation is free.`, root, active: 'contact', body, path: 'contact.html' });
}

// ---------- Europe overview (EN + BN) ----------
const euRows = () => byRegion('Europe').map((c) => ({ c, i: euInfo(c) }));
function europeBody(root, bn) {
  const l = bn ? 'bn' : 'en';
  const T = bn
    ? { c: 'দেশ', w: 'কাজের পথ (বাংলাদেশি)', s: 'স্বল্পমেয়াদি ভিসা', lg: 'কাজ / পড়াশোনার ফাইল', all: 'সব', open: 'কাজের পথ খোলা', dhaka: 'পুরো ফাইল ঢাকায়', en: 'বিস্তারিত (ইংরেজি)', bnl: 'বাংলা গাইড' }
    : { c: 'Country', w: 'Work route for Bangladeshis', s: 'Short visit', lg: 'Work / study file', all: 'All', open: 'Work route open', dhaka: 'Long-stay file in Dhaka' };
  const rows = euRows();
  if (bn) rows.sort((a, b) => bnSort(a.c.slug, b.c.slug));
  const n = (x) => (bn ? bnDigits(x) : x);
  const tag = ({ i }) => ['all', i.work === 'open' ? 'open' : '', i.long === 'dhaka' ? 'dhaka' : ''].filter(Boolean).join(' ');
  const count = (k) => rows.filter((x) => tag(x).split(' ').includes(k)).length;
  const chip = (k, t) => `<button type="button" aria-pressed="${k === 'all'}"${k === 'all' ? ' class="is-on"' : ''} data-t="${k}">${t} <small>${n(count(k))}</small></button>`;
  return `<div class="chips" role="group" aria-label="${bn ? 'দেশ বাছাই' : 'Filter countries'}" data-tagfilter="eu-table">${chip('all', T.all)}${chip('open', T.open)}${chip('dhaka', T.dhaka)}</div>
    <div class="tbl-wrap"><table class="tbl tbl--stack" id="eu-table">
      <thead><tr><th>${T.c}</th><th>${T.w}</th><th>${T.lg}</th><th>${T.s}</th></tr></thead>
      <tbody>${rows.map((x) => { const { c, i } = x; const has = bn && BN.countriesBn[c.slug]; const name = bn ? BN.countryNames[c.slug] : c.name; const href = has ? `countries/${c.slug}.html` : `${root}countries/${c.slug}.html`; return `<tr data-tags="${tag(x)}"><td><a class="row-link" href="${href}">${name}</a>${bn ? `<br><span class="small">${has ? T.bnl : T.en}</span>` : ''}</td><td><span class="status${workStatus[i.work].cls}">${workStatus[i.work][l]}</span></td><td data-h="${T.lg}">${longStay[i.long][l]}</td><td data-h="${T.s}">${shortStay[i.short][l]}</td></tr>`; }).join('')}</tbody>
    </table></div>`;
}
const euSources = `<a href="https://www.eeas.europa.eu/bangladesh/travel-study_en" target="_blank" rel="noopener">EU Delegation to Bangladesh</a> · <a href="https://www.tbsnews.net/node/1475796" target="_blank" rel="noopener">The Business Standard</a> · <a href="https://schengendoc.com/schengen-visa-from-bangladesh" target="_blank" rel="noopener">SchengenDoc (European Commission data)</a>`;
const euFigures = (items) => `<div class="figures figures--eu">${items.map(([a, b]) => `<div><strong>${a}</strong><span>${b}</span></div>`).join('')}</div>`;
const euFaq = (list) => `<div class="faq">${list.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;

function europePage() {
  const root = '';
  const body = `
${phead({ root, crumbs: ['<span>Europe</span>'], label: 'Europe · For Bangladeshi nationals', h1: 'Europe visas <em>from Bangladesh.</em>', lede: `Work, study, tourist, family and medical visas for ${euCount} European countries: which routes are open to Bangladeshis now, and whether you apply in Dhaka or New Delhi.`, review: false, extra: euFigures([['18,220', 'Bangladeshis went to Europe for work in the first half of 2026, up 46%'], ['4,645', 'of them went to Italy, the largest European market'], ['54.5%', 'of short-stay applications in Bangladesh were refused in 2025']]) + `<p class="source">Researched ${EU_REVIEWED}. Sources: ${euSources}. Rules change often; confirm with the embassy before you pay or travel.</p>` })}
<section class="sec sec--flush">
  <div class="wrap">${head('01', 'Country by country', 'Open, limited <em>or closed?</em>', 'Select a country for all five visa types, requirements and official links.')}${europeBody(root, false)}</div>
</section>
<section class="sec sec--tint">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>02</b>Before you pay anyone</span><h2>Five checks for a <em>European job offer.</em></h2></div>
    ${steps([['Is the country open?', 'Check the table above. Offers for closed or restricted countries are the most common scam.'], ['Is the employer real?', 'Find the company in that country’s business register and call the number listed there, not the agent’s.'], ['Does the permit exist?', 'Ask for the permit or approval number and verify it with the authority that issued it.'], ['Is the agency licensed?', 'Search its RL number on the government’s Overseas Employment Platform, oep.gov.bd.'], ['Will BMET clear it?', 'Confirm clearance and attestation before you resign or borrow money. A visa alone will not get you through the airport.']])}
  </div>
</section>
<section class="sec">
  <div class="wrap">${head('03', 'Guides', 'Read before <em>you pay.</em>')}${artCards(root, false, articles.filter((a) => euGuides.includes(a.slug)))}<p style="margin-top:28px"><a class="tlink" href="${root}guides.html">All ${articles.length} guides ${A}</a></p></div>
</section>
<section class="sec sec--tint">
  <div class="wrap">${head('04', 'Small states & conflict zones', 'The rest of <em>the map.</em>')}<dl class="small-states">${europeSmall.map(([n, , t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl></div>
</section>
<section class="sec">
  <div class="wrap cols"><div class="sticky"><span class="label"><b>05</b>Questions</span><h2>Europe, <em>answered.</em></h2></div>${euFaq(europeFaqs)}</div>
</section>
<section class="sec sec--sm"><div class="wrap">${hubPromo(root)}</div></section>
${cta(root, 'Have a European job or <em>study offer?</em>', 'Send it to us before you pay. We will check the employer, permit and route, and tell you honestly if it will not work.')}`;
  return layout({ title: `Europe Visa from Bangladesh 2026: Work & Study in ${euCount} Countries`, description: `Which European countries are open to Bangladeshis for work, study and visits, and whether to apply in Dhaka or New Delhi. ${euCount} country guides.`, root, active: 'destinations', body, path: 'europe.html', schema: [faqSchema(europeFaqs), { '@type': 'ItemList', name: 'European visa guides for Bangladeshi nationals', itemListElement: byRegion('Europe').map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${site.url}/countries/${c.slug}.html` })) }] });
}

function bnEurope() {
  const root = '../';
  const body = `
${bnPhead({ root, crumb: 'ইউরোপ', label: 'ইউরোপ · বাংলাদেশি নাগরিকদের জন্য', h1: 'বাংলাদেশ থেকে <em>ইউরোপের ভিসা।</em>', lede: `ইউরোপের ${bnDigits(euCount)}টি দেশের কাজ, পড়াশোনা, ভ্রমণ, পরিবার ও চিকিৎসা ভিসা: কোন পথ এখন বাংলাদেশিদের জন্য খোলা, আর আবেদন ঢাকায় না নয়াদিল্লিতে।`, review: false, extra: euFigures([['১৮,২২০', 'জন বাংলাদেশি ২০২৬ সালের প্রথম ছয় মাসে কাজ নিয়ে ইউরোপ গেছেন, আগের চেয়ে ৪৬% বেশি'], ['৪,৬৪৫', 'জন গেছেন ইতালি, ইউরোপের সবচেয়ে বড় বাজার'], ['৫৪.৫%', 'স্বল্পমেয়াদি ভিসার আবেদন ২০২৫ সালে বাংলাদেশে প্রত্যাখ্যাত']]) + `<p class="source">তথ্য সংগ্রহ: ${EU_REVIEWED_BN}। উৎস: ${euSources}। নিয়ম প্রায়ই বদলায়; টাকা দেওয়া বা যাত্রার আগে দূতাবাসে নিশ্চিত করুন।</p>` })}
<section class="sec sec--flush">
  <div class="wrap">${head('01', 'দেশভিত্তিক তালিকা', 'খোলা, সীমিত <em>নাকি বন্ধ?</em>')}${europeBody(root, true)}</div>
</section>
<section class="sec sec--tint">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>02</b>টাকা দেওয়ার আগে</span><h2>ইউরোপের চাকরির অফারে <em>পাঁচটি যাচাই।</em></h2></div>
    ${steps([['দেশটি কি খোলা?', 'উপরের তালিকা দেখুন। বন্ধ বা সীমিত দেশের অফারেই প্রতারণা সবচেয়ে বেশি হয়।'], ['নিয়োগকর্তা কি আসল?', 'সেই দেশের কোম্পানি রেজিস্টারে খুঁজুন, আর এজেন্টের নয়, সেখানে দেওয়া নম্বরে ফোন করুন।'], ['পারমিট কি সত্যিই আছে?', 'পারমিট বা অনুমোদনের নম্বর চান এবং যে কর্তৃপক্ষ দিয়েছে তাদের কাছে যাচাই করুন।'], ['এজেন্সির লাইসেন্স আছে?', 'সরকারের ওভারসিজ এমপ্লয়মেন্ট প্ল্যাটফর্ম oep.gov.bd-তে RL নম্বর খুঁজে দেখুন।'], ['BMET ছাড়পত্র মিলবে?', 'চাকরি ছাড়া বা ঋণ নেওয়ার আগে ছাড়পত্র ও সত্যায়ন নিশ্চিত করুন। শুধু ভিসা থাকলেই বিমানবন্দর পার হওয়া যায় না।']])}
  </div>
</section>
<section class="sec">
  <div class="wrap">${head('03', 'জরুরি গাইড', 'টাকা দেওয়ার আগে <em>পড়ুন।</em>')}${artCards(root, true, articles.filter((a) => euGuides.includes(a.slug)))}<p style="margin-top:28px"><a class="tlink" href="${root}bn/guides.html">সব ${bnDigits(articles.length)}টি গাইড ${A}</a></p></div>
</section>
<section class="sec sec--tint">
  <div class="wrap">${head('04', 'ছোট দেশ ও যুদ্ধ এলাকা', 'মানচিত্রের <em>বাকি অংশ।</em>')}<dl class="small-states">${europeSmall.map(([, n, , t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl></div>
</section>
<section class="sec">
  <div class="wrap cols"><div class="sticky"><span class="label"><b>05</b>প্রশ্ন ও উত্তর</span><h2>ইউরোপ নিয়ে <em>সোজা উত্তর।</em></h2></div>${euFaq(europeFaqsBn)}</div>
</section>
<section class="sec sec--sm"><div class="wrap">${bnHubPromo(root)}</div></section>
${bnCta(root, 'ইউরোপে চাকরি বা <em>পড়ার অফার পেয়েছেন?</em>', 'টাকা দেওয়ার আগে আমাদের পাঠান। নিয়োগকর্তা, পারমিট ও পথ যাচাই করে সৎভাবে জানাব।')}`;
  return layout({ lang: 'bn', root, path: 'bn/europe.html', body, title: `বাংলাদেশ থেকে ইউরোপের ভিসা ২০২৬: ${bnDigits(euCount)}টি দেশ | ${site.name}`, description: `ইউরোপের কোন দেশে এখন বাংলাদেশিরা কাজ ও পড়াশোনার ভিসা পাচ্ছেন, আবেদন ঢাকায় না নয়াদিল্লিতে। ${bnDigits(euCount)}টি দেশের তালিকা ও প্রতারণা এড়ানোর উপায়।`, schema: [faqSchema(europeFaqsBn)] });
}

// ---------- practical guides ----------
const artTopics = { work: ['Work', 'কাজ'], apply: ['Applying', 'আবেদন'], study: ['Study', 'পড়াশোনা'] };
const euGuides = ['check-european-work-permit', 'bmet-clearance-europe', 'india-double-entry-visa-new-delhi', 'schengen-visa-refusal-bangladesh'];
const artHref = (a, bn) => `${bn ? 'bn/' : ''}guides/${a.slug}.html`;
const artCards = (root, bn, list) => `<div class="art-cards">${list.map((a) => { const d = a[bn ? 'bn' : 'en']; return `<a href="${root}${artHref(a, bn)}"><span class="svc-ic">${ic(a.topic === 'apply' ? 'passport' : a.topic)}</span><small>${artTopics[a.topic][bn ? 1 : 0]}</small><h3>${d.short}</h3><p>${d.lede}</p>${A}</a>`; }).join('')}</div>`;
// Country and topic pages that should point at a guide
const artFor = (slug) => ({
  italy: ['italy-decreto-flussi-2027', 'italy-family-reunification'], romania: ['check-european-work-permit', 'bmet-clearance-europe'],
  poland: ['check-european-work-permit', 'india-double-entry-visa-new-delhi'], portugal: ['india-double-entry-visa-new-delhi', 'check-european-work-permit'],
  malta: ['check-european-work-permit', 'bmet-clearance-europe'], hungary: ['study-in-europe-without-ielts', 'check-european-work-permit'],
  finland: ['denmark-sweden-finland-norway', 'india-double-entry-visa-new-delhi'], sweden: ['denmark-sweden-finland-norway', 'study-in-europe-without-ielts'], denmark: ['denmark-sweden-finland-norway', 'bank-statement-student-visa'], norway: ['denmark-sweden-finland-norway', 'bank-statement-student-visa'], germany: ['bank-statement-student-visa', 'skills-in-demand-abroad'], uk: ['bank-statement-student-visa', 'study-gap-explained'],
  france: ['schengen-visa-refusal-bangladesh', 'study-in-europe-without-ielts'], netherlands: ['schengen-visa-refusal-bangladesh', 'study-in-europe-without-ielts'],
  serbia: ['bmet-clearance-europe', 'check-european-work-permit'], moldova: ['bmet-clearance-europe', 'check-european-work-permit'], 'north-macedonia': ['bmet-clearance-europe', 'check-european-work-permit'],
  austria: ['india-double-entry-visa-new-delhi', 'schengen-visa-refusal-bangladesh'],
}[slug] || ['check-european-work-permit', 'schengen-visa-refusal-bangladesh']).map((s) => articles.find((a) => a.slug === s));
const artStrip = (root, bn, slug) => `<section class="sec sec--sm"><div class="wrap"><span class="label">${bn ? 'আবেদনের আগে পড়ুন' : 'Read before you apply'}</span>${artCards(root, bn, artFor(slug))}</div></section>`;
const artDateText = (bn) => { const [y, m, d] = ART_DATE.split('-').map(Number); return bn ? `${bnDigits(d)} ${['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'][m - 1]} ${bnDigits(y)}` : `${d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`; };

function articlePage(a, bn) {
  const root = bn ? '../../' : '../';
  const d = a[bn ? 'bn' : 'en'];
  const T = bn
    ? { up: 'হালনাগাদ', based: 'তথ্যের ভিত্তি', basedV: 'সরকারি ও সংবাদ উৎস থেকে; আবেদনের আগে নিশ্চিত করুন', ans: 'সংক্ষেপে উত্তর', on: 'এই পেজে', faq: 'প্রশ্ন ও উত্তর', src: 'উৎস', more: 'আরও গাইড', see: 'সংশ্লিষ্ট পেজ', cta: 'কাগজ নিয়ে <em>সন্দেহ আছে?</em>', ctaP: 'টাকা দেওয়ার আগে আমাদের পাঠান। কোনটি ঠিক আর কোনটি ঠিক নয়, সোজাসুজি জানাব।' }
    : { up: 'Updated', based: 'Based on', basedV: 'Official pages and press reports; confirm before applying', ans: 'Short answer', on: 'On this page', faq: 'Questions', src: 'Sources', more: 'More guides', see: 'Related pages', cta: 'Not sure about <em>your papers?</em>', ctaP: 'Send them to us before you pay anyone. We will tell you plainly what looks right and what does not.' };
  const fix = (h) => h.replace(/"@\//g, `"${root}`);
  const seeName = (h) => { const m = h.match(/^countries\/(.+)\.html$/); if (m) return bn ? BN.countryNames[m[1]] : countries.find((c) => c.slug === m[1]).name; if (h === 'europe.html') return bn ? 'ইউরোপের সব দেশ' : 'All of Europe'; if (h === 'work-abroad.html') return bn ? BN.ui.work : 'Work abroad'; const v = h.match(/^visas\/(.+)\.html$/); if (v) return bn ? `${BN.visaLabels[v[1]]} ভিসা (ইংরেজি)` : visaTypes.find((t) => t.key === v[1]).title; return (bn ? { 'scholarships.html': 'স্কলারশিপ (ইংরেজি)', 'languages.html': 'ভাষা কোর্স', 'career-counselling.html': 'ক্যারিয়ার কাউন্সেলিং (ইংরেজি)' } : crumbNames)[h]; };
  const crumbs = `<a href="${root}${bn ? 'bn/' : ''}guides.html">${bn ? 'জরুরি গাইড' : 'Guides'}</a>`;
  const strip = `<div class="trust"><span class="t-item">${ic('calendar')}<span><small>${T.up}</small>${artDateText(bn)}</span></span><span class="t-item">${ic('shield')}<span><small>${T.based}</small>${T.basedV}</span></span></div>`;
  const label = `${bn ? 'গাইড' : 'Guide'} · ${artTopics[a.topic][bn ? 1 : 0]}`;
  const top = bn
    ? bnPhead({ root, crumb: `${crumbs}</span><span aria-hidden="true">/</span><span>${d.short}`, label, h1: d.h1, lede: d.lede, extra: strip, review: false })
    : phead({ root, crumbs: [crumbs, `<span>${d.short}</span>`], label, h1: d.h1, lede: d.lede, extra: strip, review: false });
  const body = `
${top}
<section class="sec sec--flush"><div class="wrap art">
  <aside class="art-side"><nav class="sticky" aria-label="${T.on}"><p class="f-h">${T.on}</p><ol>${d.sections.map(([h], i) => `<li><a href="#s${i + 1}">${h}</a></li>`).join('')}<li><a href="#faq">${T.faq}</a></li></ol></nav></aside>
  <article class="art-body">
    <div class="art-answer"><strong>${T.ans}</strong><p>${d.answer}</p></div>
    ${d.sections.map(([h, html], i) => `<section id="s${i + 1}"><h2>${h}</h2>${fix(html)}</section>`).join('\n    ')}
    <section id="faq"><h2>${T.faq}</h2>${euFaq(d.faq)}</section>
    <section class="art-src"><h2 class="h4">${T.src}</h2><ul>${a.src.map((k) => `<li><a href="${artSources[k][1]}" target="_blank" rel="noopener">${artSources[k][0]}</a></li>`).join('')}</ul></section>
    <section class="art-src"><h2 class="h4">${T.see}</h2><div class="others">${a.see.map((h) => `<a href="${root}${bn && BN_PAIRS[h] ? BN_PAIRS[h] : h}">${seeName(h)}</a>`).join('')}</div></section>
  </article>
</div></section>
<section class="sec sec--tint"><div class="wrap"><span class="label">${T.more}</span>${artCards(root, bn, a.rel.map((s) => articles.find((y) => y.slug === s)))}</div></section>
${(bn ? bnCta : cta)(root, T.cta, T.ctaP)}`;
  const path = artHref(a, bn);
  return layout({ lang: bn ? 'bn' : 'en', root, active: 'guides', path, body, title: `${d.title} | ${site.name}`, description: d.desc,
    schema: [{ '@type': 'Article', headline: d.title, description: d.desc, inLanguage: bn ? 'bn' : 'en', datePublished: ART_DATE, dateModified: ART_DATE, image: `${site.url}/assets/img/logo-512.png`, mainEntityOfPage: pageUrl(path), author: { '@id': `${site.url}/#org` }, publisher: { '@id': `${site.url}/#org` }, citation: a.src.map((k) => artSources[k][1]) }, faqSchema(d.faq)] });
}
function guidesPage(bn) {
  const root = bn ? '../' : '';
  const top = bn
    ? bnPhead({ root, crumb: 'জরুরি গাইড', label: 'বাংলাদেশি আবেদনকারীদের জন্য', h1: 'টাকা দেওয়ার আগে <em>পড়ুন।</em>', lede: 'কাজ, পড়াশোনা ও ভিসা নিয়ে সবচেয়ে জরুরি প্রশ্নগুলোর সোজা উত্তর, উৎসসহ।', review: false })
    : phead({ root, crumbs: ['<span>Guides</span>'], label: 'For Bangladeshi applicants', h1: 'Read this <em>before you pay.</em>', lede: 'Straight answers to the questions that cost people the most money, with sources you can check.', review: false });
  const body = `
${top}
<section class="sec sec--flush"><div class="wrap">${Object.entries(artTopics).map(([k, t]) => `<div class="art-group"><h2 class="h4">${t[bn ? 1 : 0]}</h2>${artCards(root, bn, articles.filter((y) => y.topic === k))}</div>`).join('')}</div></section>
${quizPromo(root, bn)}
${(bn ? bnCta : cta)(root)}`;
  return layout({ lang: bn ? 'bn' : 'en', root, active: 'guides', path: bn ? 'bn/guides.html' : 'guides.html', body,
    title: bn ? `ভিসা ও বিদেশে কাজের জরুরি গাইড, বাংলাদেশিদের জন্য | ${site.name}` : `Visa & Work Abroad Guides for Bangladeshis | ${site.name}`,
    description: bn ? 'ওয়ার্ক পারমিট যাচাই, BMET ছাড়পত্র, ভিসা রিজেক্ট, ব্যাংক স্টেটমেন্ট, স্কলারশিপ, স্টাডি গ্যাপ, দক্ষতা ও সিভি নিয়ে সহজ গাইড।' : 'Plain guides for Bangladeshis on work permits, BMET clearance, visa refusals, bank statements, scholarships, study gaps, skills and CVs.',
    schema: [{ '@type': 'ItemList', itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a[bn ? 'bn' : 'en'].short, url: pageUrl(artHref(a, bn)) })) }] });
}

// ---------- quiz ----------
const quizPromo = (root, bn, key = '') => { const T = quizText[bn ? 'bn' : 'en']; return `<section class="sec sec--sm"><div class="wrap"><a class="qz-promo" href="${root}${bn ? 'bn/' : ''}quiz.html${key ? `#${key}` : ''}"><span class="qz-promo-n" aria-hidden="true">?</span><span><strong>${T.promoT}</strong><span>${T.promoP}</span></span><span class="btn">${T.promoB} ${A}</span></a></div></section>`; };
function quizPage(bn) {
  const root = bn ? '../' : '';
  const L = bn ? 'bn' : 'en';
  const T = quizText[L];
  const path = bn ? 'bn/quiz.html' : 'quiz.html';
  const top = (bn ? bnPhead : phead)({ root, ...(bn ? { crumb: T.crumb } : { crumbs: [`<span>${T.crumb}</span>`] }), label: T.label, h1: T.h1, lede: T.lede, review: false });
  const card = (z, i) => {
    const d = z[L], n = d.q.length, other = quizzes[(i + 1) % quizzes.length];
    return `<div class="qz" id="${z.key}" data-quiz="${z.key}" data-name="${esc(d.name)}" data-url="${pageUrl(path)}#${z.key}">
      <h2 class="h4 qz-name">${d.name}</h2>
      <div class="qz-dots" aria-hidden="true">${d.q.map(() => '<i></i>').join('')}</div>
      ${d.q.map((q, k) => `<div class="qz-q" data-q data-c="${q.c}">
        <p class="qz-n">${T.of(k + 1, n)}</p>
        <h3 tabindex="-1">${q.t}</h3>
        <div class="qz-opts">${q.o.map((o, j) => `<button type="button" data-o="${j}"><b aria-hidden="true">${T.letters[j]}</b><span>${o}</span></button>`).join('')}</div>
        <div class="qz-a" aria-live="polite"><p><strong data-verdict>${T.answer}</strong> ${q.a}</p><p>${q.s}</p></div>
        <button type="button" class="btn qz-next" data-next hidden>${k === n - 1 ? T.see : T.next} ${A}</button>
      </div>`).join('\n      ')}
      <div class="qz-end" data-end hidden>
        <p class="qz-n">${T.score}</p>
        <h3 class="qz-score" tabindex="-1" data-score></h3>
        <p class="lede" data-msg></p>
        ${d.note ? `<div class="qz-note" data-until="${d.note.until}"><strong>${d.note.big}</strong><span>${d.note.text}</span></div>` : ''}
        <div class="qz-acts"><a class="btn" data-wa href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${T.wa} ${A}</a><button type="button" class="btn btn--line" data-share>${T.share}</button></div>
        <p class="qz-more"><button type="button" class="tlink" data-again>${T.again}</button><button type="button" class="tlink" data-go="${other.key}">${T.other} ${other[L].tab}</button></p>
      </div>
      <div class="qz-foot"><div class="others">${d.links.map(([h, t]) => `<a href="${root}${h}">${t}</a>`).join('')}</div>
      <p class="small">${T.upd}: ${QUIZ_REVIEWED[L]}. ${T.src}: ${z.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(', ')}</p></div>
    </div>`;
  };
  const body = `
${top}
<section class="sec sec--flush qz-sec"><div class="wrap">
  <div class="goals qz-pick" role="group" aria-label="${T.pick}">${quizzes.map((z, i) => `<button type="button" data-go="${z.key}" aria-pressed="${!i}"${i ? '' : ' class="is-on"'}>${z[L].tab}</button>`).join('')}</div>
  <div data-quizzes data-t="${esc(JSON.stringify({ right: T.right, wrong: T.wrong, answer: T.answer, copied: T.copied, msg: T.msg, wa: T.waMsg, share: T.shareMsg }))}">
    ${quizzes.map(card).join('\n    ')}
  </div>
</div></section>
${(bn ? bnCta : cta)(root)}`;
  return layout({ lang: L, root, path, body, title: `${T.title} | ${site.name}`, description: T.desc,
    schema: [{ '@type': 'Quiz', name: T.title, description: T.desc, inLanguage: L, url: pageUrl(path), provider: { '@id': `${site.url}/#org` } }] });
}

// ---------- write ----------
function out(rel, html) {
  const f = join(OUT, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
}
const pages = [
  ['index.html', home], ['destinations.html', destinationsPage], ['europe.html', europePage], ['work-abroad.html', workPage],
  ['skilled-migration.html', skilledPage], ['digital-nomad.html', nomadPage], ['residency-citizenship.html', citizenshipPage],
  ['languages.html', languagesPage], ...langPages.map((c) => [courseHref(c), () => coursePage(c, false)]), ['scholarships.html', scholarshipsPage], ['career-counselling.html', careerPage],
  ['about.html', aboutPage], ['contact.html', contactPage], ['guides.html', () => guidesPage(false)], ['quiz.html', () => quizPage(false)],
  ['lithuania-programmes.html', lithuaniaPage], ['programmes.html', () => hubPage(false)], ['privacy.html', () => privacyPage(false)],
  ...hubCountries.filter((c) => c[0] !== 'lt').map((c) => [`study/${c[1]}.html`, () => studyPage(c, false)]),
];
pages.forEach(([p, fn]) => out(p, fn()));
countries.forEach((c) => out(`countries/${c.slug}.html`, countryPage(c)));
visaTypes.forEach((v) => out(`visas/${v.key}.html`, visaPage(v)));


// ---------- Bangla pages (/bn/) ----------
const bnPhead = ({ root, crumb, label, h1, lede, extra = '', review = true }) => `
<section class="phead">
  <div class="wrap">
    <nav class="crumbs" aria-label="ব্রেডক্রাম্ব"><a href="${root}bn/index.html">${BN.ui.home}</a><span aria-hidden="true">/</span><span>${crumb}</span></nav>
    <div class="phead-grid">
      <div><span class="label">${label}</span><h1>${h1}</h1></div>
      <div><p class="lede">${lede}</p>${review ? `<p class="small" style="margin:18px 0 0">${BN.ui.lastReviewed}: ${BN.ui.reviewed}</p>` : ''}</div>
    </div>
    ${extra}
  </div>
</section>`;

const bnCta = (root, h = 'কোন পথ আপনার জন্য <em>ঠিক?</em>', p = 'পরামর্শ নিন। আমরা আপনার প্রোফাইল দেখে সোজাসুজি উত্তর দিই — এমনকি উত্তর যদি হয় “এখনই না”।') => `
<section class="cta">
  <div class="wrap cta-grid">
    <div><h2>${h}</h2><p>${p}</p></div>
    <div class="cta-actions">
      <a class="btn btn--paper btn--block" href="${root}bn/contact.html#book">${BN.ui.book} ${A}</a>
      <a class="btn btn--ghost-light btn--block" href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${BN.ui.messageWa}</a>
    </div>
  </div>
</section>`;

const bnForm = () => `
<div id="book">
  <form class="form" data-form data-wa="${site.whatsapp}" data-lang="bn" novalidate>
    <div class="fld"><label for="f-name">আপনার নাম</label><input class="in" id="f-name" name="name" required autocomplete="name"></div>
    <div class="fld"><label for="f-phone">ফোন / হোয়াটসঅ্যাপ</label><input class="in" id="f-phone" name="phone" type="tel" required autocomplete="tel"></div>
    <div class="fld full"><label for="f-email">ইমেইল (ঐচ্ছিক)</label><input class="in" id="f-email" name="email" type="email" autocomplete="email"></div>
    <div class="fld"><label for="f-goal">আগ্রহের বিষয়</label><select class="in" id="f-goal" name="goal">${BN.goalsBn.map((g) => `<option>${g}</option>`).join('')}</select></div>
    <div class="fld"><label for="f-country">দেশ</label><select class="in" id="f-country" name="country"><option>এখনো ঠিক করিনি</option>${countriesBnOrder.map((c) => `<option>${BN.countryNames[c.slug]}</option>`).join('')}</select></div>
    <div class="fld full"><label for="f-msg">আপনার সম্পর্কে (ঐচ্ছিক)</label><textarea class="in" id="f-msg" name="message" placeholder="যেমন: বিএসসি সিভিল ইঞ্জিনিয়ারিং, ৪ বছরের অভিজ্ঞতা, IELTS ৬.৫"></textarea></div>
    <div class="full form-send"><button class="btn" type="submit">হোয়াটসঅ্যাপে পাঠান ${A}</button><p class="trust-note">${ic('shield')}<span><strong>গোপনীয় ও বিনামূল্যে।</strong> আপনার তথ্য শুধু আমাদের পরামর্শদাতারা দেখেন, শুধু আপনাকে উত্তর দিতে ব্যবহার হয়, কখনো কারও সঙ্গে শেয়ার বা বিক্রি করা হয় না।</span></p></div>
  </form>
  <div class="form-done" aria-live="polite"><h3>প্রায় শেষ — হোয়াটসঅ্যাপে “সেন্ড” চাপুন।</h3><p class="muted" style="margin-top:10px">আপনার তথ্য আমাদের পরামর্শদাতাদের কাছে হোয়াটসঅ্যাপ মেসেজে তৈরি আছে। না খুললে <a class="tlink" href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">এখানে হোয়াটসঅ্যাপ খুলুন</a>।</p></div>
</div>`;

const bnMarketTable = (root, rows) => `
<p class="mk-hint">${ic('tap')}খাত ও নিয়োগের পথ দেখতে দেশের নামে চাপুন</p>
${marketChart(rows, { root, lang: 'bn' })}
<p class="source">২০২৫ সালের আনুমানিক বহির্গমন: BMET-এর তথ্য, The Business Standard ও বাসস-এ প্রকাশিত (জানুয়ারি ২০২৬)। *সংযুক্ত আরব আমিরাতের সংখ্যা জানুয়ারি–আগস্ট ২০২৬-এর (BMET, bdnews24)। বাজারের অবস্থা ২০২৬-এর শেষ দিক পর্যন্ত প্রকাশিত খবরের ভিত্তিতে, এবং প্রায়ই বদলায় — সিদ্ধান্তের আগে আমরা নিশ্চিত করি।</p>`;

function bnHome() {
  const root = '../';
  const body = `
<section class="hero">
  <div class="wrap">
    <div class="hero-grid">
      <div><span class="label">${site.name} · জেনোভা, ইতালি</span><h1>বিদেশে নতুন জীবনের জন্য <em>নির্ভরযোগ্য পরামর্শ।</em></h1></div>
      <div class="hero-aside">
        <p class="lede">কোথায় যাবেন, খরচ কীভাবে সামলাবেন, আর কোন ভিসায় যাবেন — শিক্ষার্থী, কর্মী ও পেশাজীবীদের এসব সিদ্ধান্তে আমরা সাহায্য করি, তারপর প্রতিটি কাগজ যত্ন নিয়ে প্রস্তুত করি।</p>
        <div class="hero-actions"><a class="btn" href="contact.html#book">${BN.ui.book} ${A}</a></div>
      </div>
    </div>
    <div class="finder" data-finder data-bn="${Object.keys(BN.countriesBn).join(',')}">
      <span class="f-label">আপনার পথ খুঁজুন</span>
      <span>আমি যেতে চাই</span>
      <select aria-label="দেশ" data-f-country>${countriesBnOrder.map((c) => `<option value="${c.slug}"${c.slug === 'saudi-arabia' ? ' selected' : ''}>${BN.countryNames[c.slug]}</option>`).join('')}</select>
      <select aria-label="উদ্দেশ্য" data-f-goal>${visaTypes.map((v) => `<option value="${v.key}"${v.key === 'work' ? ' selected' : ''}>${BN.finderVerbs[v.key]}</option>`).join('')}</select>
      <a class="btn f-go" href="#" data-f-link>দেখুন ${A}</a>
    </div>
    <p class="small" style="margin-top:12px">${bnDigits(Object.keys(BN.countriesBn).length)}টি দেশের গাইড বাংলায় আছে; বাকি দেশগুলোর বিস্তারিত ইংরেজিতে।</p>
  </div>
</section>

<section class="sec sec--flush figs">
  <div class="wrap">
    <div class="figures">
      <div><strong>১১.৩ লাখ</strong><span>বাংলাদেশি ২০২৫ সালে বিদেশে চাকরি নিয়ে গেছেন</span><small>উৎস: BMET</small></div>
      <div><strong>${bnDigits(countries.length)}</strong><span>দেশ নিয়ে আমরা পরামর্শ দিই, প্রতিটিতে পাঁচ ধরনের ভিসা</span></div>
      <div><strong>১০১</strong><span>দেশের সঙ্গে বাংলাদেশ দ্বৈত নাগরিকত্ব অনুমোদন করে</span><small>উৎস: স্বরাষ্ট্র মন্ত্রণালয়</small></div>
    </div>
  </div>
</section>

<section class="sec sec--sm"><div class="wrap">${bnHubPromo(root)}</div></section>

<section class="sec">
  <div class="wrap">
    ${head('01', 'আমাদের সেবা', 'আটটি সেবা, <em>একজন পরামর্শদাতা।</em>', 'যিনি আপনার প্রোফাইল যাচাই করেন, জমা দেওয়ার আগে তিনিই আপনার ফাইল পরীক্ষা করেন। কিছু বিস্তারিত পাতা এখন ইংরেজিতে।')}
    ${serviceGrid(root, BN.servicesBn.map(([h, ...x]) => [BN_PAIRS[h] || h, ...x]))}
  </div>
</section>

<section class="sec band">
  <div class="wrap">
    ${head('02', 'বিদেশে চাকরি', 'বাংলাদেশিরা এখন <em>কোথায় কাজ করছেন।</em>', '২০২৫ সালে বিদেশে যাওয়া প্রতি তিনজনের প্রায় দুজনই গেছেন সৌদি আরবে। আমরা ভেবেচিন্তে দেশ বাছাইয়ে সাহায্য করি এবং টাকা দেওয়ার আগে প্রতিটি অফার যাচাই করি।')}
    ${bnMarketTable(root, workMarkets.slice(0, 7))}
    <p style="margin-top:36px"><a class="tlink" href="work-abroad.html">সব দেশ, বহির্গমন প্রক্রিয়া ও প্রতারণা এড়ানোর উপায় ${A}</a></p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    ${head('03', 'দেশভিত্তিক গাইড', `বাংলায় ${bnDigits(Object.keys(BN.countriesBn).length)}টি <em>দেশের গাইড।</em>`)}
    <div class="dcards">${bnGuides.map((s) => { const c = countries.find((x) => x.slug === s); const t = BN.countriesBn[s].primary || 'work'; return `<a href="countries/${s}.html" data-region="${c.region}"><span class="cc">${c.flag.toUpperCase()}</span><span class="dc-name">${BN.countryNames[s]}</span><span class="dc-tag">${ic(t)}${BN.visaLabels[t]}</span></a>`; }).join('')}<a href="${root}destinations.html"><span class="cc">EN</span><span class="dc-name">${BN.ui.allCountriesEn}</span><span class="dc-tag">${ic('globe')}${bnDigits(countries.length)}টি দেশ</span></a></div>
  </div>
</section>

<section class="sec sec--tint">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>04</b>প্রশ্ন ও উত্তর</span><h2>সোজাসুজি <em>উত্তর।</em></h2></div>
    <div class="faq">${BN.faqsBn.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>

<section class="sec">
  <div class="wrap cols">
    <div><span class="label"><b>05</b>${BN.ui.contact}</span><h2>পরামর্শদাতার সঙ্গে <em>কথা বলুন।</em></h2><p class="body-lg" style="margin-top:20px">প্রথম পরামর্শ বিনামূল্যে। আপনার সনদ, পাসপোর্ট ও অফার লেটার থাকলে সঙ্গে রাখুন — আপনি ঠিক কোথায় আছেন, আমরা স্পষ্ট করে জানাব।</p>
      <dl class="contact-dl"><div><dt>${BN.ui.phone}</dt><dd><a href="tel:${tel}">${site.phone}</a></dd></div><div><dt>${BN.ui.whatsapp}</dt><dd><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${site.phone}</a></dd></div><div><dt>${BN.ui.office}</dt><dd><a href="${site.officeMap}" target="_blank" rel="noopener">${site.office}</a></dd></div><div><dt>${BN.ui.officeChina}</dt><dd><a href="${site.officeChinaMap}" target="_blank" rel="noopener">${site.officeChina}</a></dd></div></dl>
    </div>
    ${bnForm()}
  </div>
</section>`;
  return layout({ lang: 'bn', root, path: 'bn/index.html', body,
    title: `${site.name} | বিদেশে পড়াশোনা, ওয়ার্ক ভিসা ও অভিবাসন পরামর্শ`,
    description: `বাংলাদেশি শিক্ষার্থী, কর্মী ও পেশাজীবীদের জন্য বিদেশে পড়াশোনা, ওয়ার্ক ভিসা, দক্ষ অভিবাসন ও দ্বিতীয় রেসিডেন্সির পরামর্শ। ${bnDigits(countries.length)}টি দেশ, পাঁচ ধরনের ভিসা। প্রথম পরামর্শ বিনামূল্যে।`,
    schema: [faqSchema(BN.faqsBn)] });
}

function bnWork() {
  const root = '../';
  const body = `
${bnPhead({ root, crumb: BN.ui.work, label: 'বিদেশে কর্মসংস্থান', h1: 'বিদেশে চাকরি, <em>নিরাপদে।</em>', lede: '২০২৫ সালে ১০ লাখের বেশি বাংলাদেশি বিদেশে চাকরি নিয়ে গেছেন। আমরা সঠিক দেশ বাছাই, অফার আসল কিনা যাচাই এবং যাত্রার প্রস্তুতিতে সাহায্য করি — শুধু BMET-লাইসেন্সপ্রাপ্ত রিক্রুটিং এজেন্সির সঙ্গে কাজ করে।' })}
<section class="sec band sec--flush">
  <div class="wrap">${head('01', 'বাজারের চিত্র', 'বাংলাদেশি কর্মীদের <em>প্রধান গন্তব্য।</em>')}${bnMarketTable(root, workMarkets)}<div class="callout"><strong>ইউরোপে যেতে চান?</strong><a class="tlink" href="europe.html">ইউরোপের ${bnDigits(euCount)}টি দেশে বাংলাদেশিদের কাজের পথ এখন কেমন</a>, দেখে নিন।</div></div>
</section>
<section class="sec">
  <div class="wrap">
    ${head('02', 'পথ', 'বিদেশে কাজের <em>তিনটি পথ।</em>')}
    <div class="grid-3">
      <div><span class="svc-ic">${ic('shield')}</span><h3>সরকারি চ্যানেল</h3><p>নির্ধারিত খরচ ও অফিশিয়াল বাছাইয়ে সরকার-টু-সরকার নিয়োগ।</p><ul class="plain"><li><a class="tlink" href="countries/south-korea.html#work">দক্ষিণ কোরিয়া — BOESL-এর মাধ্যমে EPS</a></li><li><a class="tlink" href="countries/japan.html#work">জাপান — স্পেসিফায়েড স্কিলড ওয়ার্কার</a></li><li><a class="tlink" href="countries/malaysia.html#work">মালয়েশিয়া — অনুমোদিত চ্যানেল</a></li></ul></div>
      <div><span class="svc-ic">${ic('work')}</span><h3>নিয়োগকর্তার মাধ্যমে</h3><p>বিদেশি নিয়োগকর্তা BMET-লাইসেন্সপ্রাপ্ত এজেন্সির মাধ্যমে ভিসা দেন। উপসাগরীয় দেশের বেশিরভাগ চাকরি এভাবেই হয়।</p><ul class="plain"><li><a class="tlink" href="countries/saudi-arabia.html#work">সৌদি আরব</a></li><li><a class="tlink" href="countries/qatar.html#work">কাতার</a></li><li><a class="tlink" href="countries/kuwait.html#work">কুয়েত</a> · <a class="tlink" href="countries/maldives.html#work">মালদ্বীপ</a></li></ul></div>
      <div><span class="svc-ic">${ic('skilled')}</span><h3>দক্ষ ও পেশাজীবী</h3><p>স্নাতক ও অভিজ্ঞ পেশাজীবীদের জন্য স্পনসরড চাকরি ও পয়েন্টভিত্তিক পথ।</p><ul class="plain"><li><a class="tlink" href="countries/italy.html#work">ইতালি — ডেক্রেতো ফ্লুসি ও ব্লু কার্ড</a></li><li><a class="tlink" href="countries/singapore.html#work">সিঙ্গাপুর — S Pass / EP</a></li><li><a class="tlink" href="${root}skilled-migration.html">দক্ষ অভিবাসন (PR) ${A}</a></li></ul></div>
    </div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap cols">
    <div class="sticky"><span class="label"><b>03</b>যাওয়ার আগে</span><h2>বহির্গমন <em>প্রক্রিয়া।</em></h2><p class="body-lg" style="margin-top:20px">বৈধভাবে বিদেশে যাওয়া প্রত্যেক কর্মীকে এই ধাপগুলো পার হতে হয়। প্রতিটি ধাপে আমরা পাশে থাকি এবং কাগজপত্র পরীক্ষা করি।</p></div>
    ${steps(BN.departureStepsBn)}
  </div>
</section>
<section class="sec">
  <div class="wrap cols">
    <div><span class="label"><b>04</b>নিজেকে রক্ষা করুন</span><h2>রিক্রুটিং প্রতারণা <em>চেনার উপায়।</em></h2></div>
    <div>
      <ul class="ticks ticks--warn">${BN.fraudBn.map((f) => `<li>${f}</li>`).join('')}</ul>
      <div class="callout"><strong>আগে আমাদের পাঠান</strong>কাউকে টাকা দেওয়ার আগে অফার লেটার, ভিসার কপি ও এজেন্সির তথ্য আমাদের পাঠান। আমরা বিনামূল্যে যাচাই করে দেব।</div>
    </div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap cols">
    <div><span class="label"><b>05</b>প্রস্তুতি</span><h2>দক্ষতা ও ভাষা <em>ভালো চাকরির চাবি।</em></h2></div>
    <div><p class="body-lg">জাপানের SSW-তে JLPT N4 বা JFT-Basic লাগে, কোরিয়ার EPS-এ EPS-TOPIK, আর ইতালির দীর্ঘমেয়াদি পারমিটে ইতালীয় A2। জাপানি, কোরিয়ান, ইতালীয়, জার্মান ও IELTS — সবগুলোতে আমাদের ভাষা পার্টনারশিপ আছে।</p><a class="tlink" href="${root}bn/languages.html">ভাষা কোর্স ${A}</a></div>
  </div>
</section>
${bnCta(root, 'চাকরির অফার পেয়েছেন? <em>আমাদের দিয়ে যাচাই করান।</em>', 'আমরা নিয়োগকর্তা, ভিসা ও এজেন্সি যাচাই করি, এবং টাকা দেওয়ার আগেই পুরো খরচ বুঝিয়ে বলি।')}`;
  return layout({ lang: 'bn', root, path: 'bn/work-abroad.html', body,
    title: `বাংলাদেশ থেকে বিদেশে চাকরি: শীর্ষ গন্তব্য ২০২৬ | ${site.name}`,
    description: 'বাংলাদেশিরা কোথায় কাজ করছেন: সৌদি আরব, কাতার, সিঙ্গাপুর, কুয়েত, মালদ্বীপ, ইতালি ও আরও। কাজের পথ, BMET প্রক্রিয়া এবং রিক্রুটিং প্রতারণা এড়ানোর উপায়।',
    schema: [{ '@type': 'Article', headline: 'বাংলাদেশ থেকে বিদেশে চাকরি: শীর্ষ গন্তব্য, পথ ও বহির্গমন প্রক্রিয়া', inLanguage: 'bn', dateModified: BUILD_DATE, author: { '@id': `${site.url}/#org` }, publisher: { '@id': `${site.url}/#org` } }] });
}

function bnContact() {
  const root = '../';
  const body = `
${bnPhead({ root, crumb: BN.ui.contact, label: BN.ui.contact, h1: 'আপনার পরিকল্পনা নিয়ে <em>কথা বলি।</em>', lede: 'ফোন করুন, হোয়াটসঅ্যাপে মেসেজ দিন বা অফিসে আসুন। অথবা তথ্য দিন — একজন পরামর্শদাতা এক কার্যদিবসের মধ্যে যোগাযোগ করবেন।' })}
<section class="sec sec--flush">
  <div class="wrap cols">
    <div>
      <dl class="contact-dl" style="margin-top:0">
        <div><dt>${BN.ui.phone}</dt><dd><a href="tel:${tel}">${site.phone}</a></dd></div>
        <div><dt>${BN.ui.whatsapp}</dt><dd><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${site.phone}</a></dd></div>
        <div><dt>${BN.ui.email} — সাধারণ জিজ্ঞাসা</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div>
        ${site.partnerEmails.map((p) => `<div><dt>${p[2]}</dt><dd><a href="mailto:${p[0]}">${p[0]}</a></dd></div>`).join('')}
        <div><dt>${BN.ui.office}</dt><dd><a href="${site.officeMap}" target="_blank" rel="noopener">${site.office}</a></dd></div>
        <div><dt>${BN.ui.officeChina}</dt><dd><a href="${site.officeChinaMap}" target="_blank" rel="noopener">${site.officeChina}</a></dd></div>
        <div><dt>${BN.ui.facebook}</dt><dd><a href="${site.facebook}" target="_blank" rel="noopener">facebook.com/eximobd</a></dd></div>
      </dl>
      ${nextSteps(true)}
      <div class="callout"><strong>ফি সম্পর্কে</strong>ভিসা, দূতাবাস বা সরকারি ফি কখনো ব্যক্তিগত অ্যাকাউন্টে দিতে বলি না। অফিশিয়াল ফি সরাসরি দূতাবাস, ভিসা সেন্টার বা সরকারকে দেওয়া হয়।</div>
    </div>
    ${bnForm()}
  </div>
</section>`;
  return layout({ lang: 'bn', root, path: 'bn/contact.html', body,
    title: `যোগাযোগ | ${site.name} — হোয়াটসঅ্যাপে বিনামূল্যে পরামর্শ`,
    description: `ফোন বা হোয়াটসঅ্যাপ করুন ${site.phone}, অথবা আমাদের অফিশিয়াল অফিসে আসুন: Via Francesco Ravaschio 97, জেনোভা, ইতালি। প্রথম পরামর্শ বিনামূল্যে।` });
}

function bnCountry(slug) {
  const c = countries.find((x) => x.slug === slug);
  const d = BN.countriesBn[slug];
  const name = BN.countryNames[slug];
  const root = '../../';
  const primary = d.primary || 'work';
  const order = [primary, ...['work', 'study', 'tourist', 'family', 'medical'].filter((k) => k !== primary)];
  const panels = order.map((k) => {
    const v = d.visas[k];
    return `
<section class="panel" id="${k}" role="tabpanel" aria-labelledby="tab-${k}"${k !== primary ? ' hidden' : ''}>
  <div class="wrap visa-grid">
    <div>
      <span class="label">${BN.visaLabels[k]} · ${name}</span>
      <h2>${v.name}</h2>
      <p class="lede">${v.summary}</p>
      ${procChip(v.time, true)}
      <h3 class="h4" style="margin-bottom:14px">প্রধান শর্তাবলি</h3>
      ${checklist(`bn-${slug}-${k}`, v.points, true)}
      <div class="callout callout--ic">${ic('info')}<div><strong>জেনে রাখুন</strong>${v.note}</div></div>
    </div>
    <aside class="aside">
      <h3>আমরা যেভাবে সাহায্য করি</h3>
      <ul class="plain">${BN.help[k].map((h) => `<li>${h}</li>`).join('')}</ul>
      <a class="btn btn--block" href="${root}bn/contact.html#book">আবেদন শুরু করুন ${A}</a>
      <a class="btn btn--line btn--block" href="${root}countries/${slug}.html#${k}" lang="en">English version</a>
      <p class="small" style="margin-top:16px">${name}-এর আবেদন: <a href="mailto:${appEmail(c)}">${appEmail(c)}</a></p>
    </aside>
  </div>
</section>`;
  }).join('');
  const facts = `<dl class="facts">${d.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const body = `
${bnPhead({ root, crumb: name, label: `${BN.regionsBn[c.region]} · বাংলাদেশি নাগরিকদের ভিসা গাইড`, h1: name, lede: d.intro, extra: trustStrip(c, true) + facts + whereBox(c, true), review: false })}
<div class="tabs-bar"><div class="wrap"><div class="tabs" role="tablist" aria-label="ভিসার ধরন">
  ${order.map((k) => `<button class="tab" role="tab" id="tab-${k}" aria-controls="${k}" aria-selected="${k === primary}" data-tab="${k}">${ic(k)}<span>${BN.visaLabels[k]}</span></button>`).join('')}
</div></div></div>
${panels}
${quizzes.some((z) => z.key === slug) ? quizPromo(root, true, slug) : ''}
${c.region === 'Europe' ? artStrip(root, true, slug) : ''}
<section class="sec sec--sm" style="margin-top:56px">
  <div class="wrap"><span class="label">অন্যান্য দেশের গাইড</span><div class="others">${bnGuides.filter((s) => s !== slug).map((s) => `<a href="${s}.html">${BN.countryNames[s]}</a>`).join('')}<a href="${root}destinations.html">${BN.ui.allCountriesEn}</a></div></div>
</section>
${hubCountries.some((h) => h[1] === slug) ? `<section class="sec sec--sm"><div class="wrap">${bnHubPromo(root, slug)}</div></section>` : ''}
${bnCta(root, `${name} যাওয়ার <em>পরিকল্পনা করছেন?</em>`)}`;
  return layout({ lang: 'bn', root, path: `bn/countries/${slug}.html`, body,
    title: `${d.title} | ${site.name}`,
    description: clip(`${name} যাওয়ার জন্য বাংলাদেশি নাগরিকদের ভিসা গাইড: কাজ, পড়াশোনা, ভ্রমণ, পরিবার ও চিকিৎসা ভিসার শর্ত, কাগজপত্র ও প্রসেসিং সময়।`),
    schema: [faqSchema(order.map((k) => { const v = d.visas[k]; return [`বাংলাদেশ থেকে ${name}-এর ${BN.visaLabels[k]} ভিসার জন্য কী লাগে?`, `${v.name}: ${v.summary} প্রধান শর্ত: ${v.points.join('; ')}। ${v.note} সাধারণ প্রসেসিং সময়: ${v.time}।`]; }))] });
}

out('bn/index.html', bnHome());
out('bn/work-abroad.html', bnWork());
out('bn/europe.html', bnEurope());
out('bn/contact.html', bnContact());
out('bn/guides.html', guidesPage(true));
out('bn/quiz.html', quizPage(true));
out('bn/lithuania-programmes.html', bnLithuaniaPage());
out('bn/programmes.html', hubPage(true));
out('bn/privacy.html', privacyPage(true));
out('bn/languages.html', bnLanguagesPage());
langPages.forEach((c) => out(courseHref(c, true), coursePage(c, true)));
hubCountries.filter((c) => c[0] !== 'lt').forEach((c) => out(`bn/study/${c[1]}.html`, studyPage(c, true)));
articles.forEach((a) => { out(artHref(a, false), articlePage(a, false)); out(artHref(a, true), articlePage(a, true)); });
bnGuides.forEach((s) => out(`bn/countries/${s}.html`, bnCountry(s)));

// ---------- SEO & AI files ----------
const allPaths = [...pages.map(([p]) => p), ...countries.map((c) => `countries/${c.slug}.html`), ...visaTypes.map((v) => `visas/${v.key}.html`), ...articles.map((a) => artHref(a, false)), ...Object.values(BN_PAIRS)];
const prio = (p) => (/(^|\/)index\.html$/.test(p) ? '1.0' : p.split('/').length > 2 || p.startsWith('countries/') || p.startsWith('study/') || p.startsWith('visas/') ? '0.8' : '0.9');
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${allPaths.map((p) => `  <url><loc>${pageUrl(p)}</loc>${BN_PAIRS[p] || EN_PAIRS[p] ? `<xhtml:link rel="alternate" hreflang="en" href="${pageUrl(EN_PAIRS[p] || p)}"/><xhtml:link rel="alternate" hreflang="bn" href="${pageUrl(BN_PAIRS[p] || p)}"/>` : ''}<lastmod>${BUILD_DATE}</lastmod><priority>${prio(p)}</priority></url>`).join('\n')}
</urlset>
`);
out('robots.txt', `# Search engines and AI assistants are welcome to read and cite this site.
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${site.url}/sitemap.xml
`);
out('llms.txt', `# ${site.legal}

> ${orgSchema.description} Official office: ${site.office}. China office: ${site.officeChina}. Email: ${site.email} (general); ${site.partnerEmails.map((p) => `${p[0]} (${p[1].toLowerCase()})`).join('; ')}. Phone / WhatsApp: ${site.phone}. Facebook: ${site.facebook}. Information last reviewed ${site.reviewed}.

Eximo advises Bangladeshi nationals on study, work, tourist, family and medical visas for ${countries.length} countries, overseas employment, skilled migration, digital nomad visas, residency and citizenship by investment (with licensed partner lawyers), and language courses (IELTS, German, Japanese, Korean, Italian) through partner institutes. Visa decisions are made only by governments; overseas employment is processed through BMET-licensed recruiting agencies.

## Services
- [Work abroad from Bangladesh](${site.url}/work-abroad.html): largest destinations for Bangladeshi workers (2025 BMET data), routes, departure process, fraud warnings
- [Europe visas from Bangladesh](${site.url}/europe.html): all ${euCount} European countries, current work-route status for Bangladeshis, and which embassy (Dhaka or New Delhi) takes each application
- [Skilled migration](${site.url}/skilled-migration.html): Canada Express Entry, Australia 189/190/491, New Zealand, UK, Germany, Ireland
- [Digital nomad visas](${site.url}/digital-nomad.html): remote-work visas open to Bangladeshi applicants
- [Residency & second citizenship](${site.url}/residency-citizenship.html): investment programmes and rules for Bangladeshi nationals
- [Language courses](${site.url}/languages.html): IELTS, German, Japanese, Korean, Italian
${langPages.map((c) => `- [${c.en.title}](${pageUrl(courseHref(c))}): ${c.en.desc}`).join('\n')}
- [Scholarships](${site.url}/scholarships.html): funded study abroad for Bangladeshi students
- [Programme and scholarship search](${site.url}/programmes.html): ${hubTotal} programmes in ${hubCountries.map((c) => c[2]).join(', ')} with tuition, deadlines and scholarships for Bangladeshi students
- [Programme search in Bangla](${site.url}/bn/programmes.html)
- [Lithuania programme finder](${site.url}/lithuania-programmes.html): ${LT.rows.length} programmes with tuition, 2027 deadlines, application fees and scholarships for Bangladeshi students
- [Lithuania programme finder in Bangla](${site.url}/bn/lithuania-programmes.html)
- [All destinations compared](${site.url}/destinations.html)

## Programmes, fees, deadlines and scholarships by country
${hubCountries.map((c) => `- [Study in ${inName(c)} from Bangladesh](${pageUrl(studyHref(c, false))}): ${hubData[c[0]].rows.length} programmes`).join('\n')}

## Visa types
${visaTypes.map((v) => `- [${v.title} from Bangladesh](${site.url}/visas/${v.key}.html): ${v.short}`).join('\n')}

## Quiz
- [${quizText.en.title}](${site.url}/quiz.html): ${quizText.en.desc}

## Practical guides
${articles.map((a) => `- [${a.en.title}](${pageUrl(artHref(a, false))}): ${a.en.answer}`).join('\n')}

## Country guides
${countries.map((c) => `- [${c.name}](${site.url}/countries/${c.slug}.html): ${c.tagline}`).join('\n')}

## Contact
- [Contact and free consultation](${site.url}/contact.html)

## বাংলা (Bangla pages)
${Object.values(BN_PAIRS).map((p) => `- [${p}](${pageUrl(p)})`).join('\n')}
`);
out('404.html', layout({ title: `Page not found | ${site.name}`, description: 'The page you were looking for could not be found.', root: '/', path: '404.html', body: `
<section class="phead" style="border:0"><div class="wrap"><span class="label">404</span><h1>This page has <em>moved.</em></h1><p class="lede" style="margin:28px 0 36px">The page you were looking for isn’t here. Try one of these instead.</p>
<div class="hero-actions"><a class="btn" href="/">Home ${A}</a><a class="btn btn--line" href="/destinations.html">Destinations</a><a class="btn btn--line" href="/contact.html">Contact</a></div></div></section>` }).replace('<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">', '<meta name="robots" content="noindex">'));

const clientData = {
  countries: countries.map((c) => ({
    slug: c.slug, name: c.name, region: c.region, cost: c.cost, ielts: c.ielts, pr: c.pr, english: c.english,
    study: c.study !== false, primary: c.primary || 'study', postStudy: studyOf(c).postStudy || '', noRank: !!c.noRank, noWork: !!(euInfo(c) && ['closed', 'restricted'].includes(euInfo(c).work)),
    visas: Object.fromEntries(Object.entries(c.visas).map(([k, v]) => [k, { name: v.name, time: v.time }])),
  })),
};
out('assets/js/lithuania.json', JSON.stringify(LT));
const hubText = {};
for (const [cc, d] of Object.entries(hubData)) {
  out(`assets/js/pf/${cc}.json`, JSON.stringify({ areas: LT.areas, start: d.start, unis: d.unis, rows: d.rows }));
  const add = (v) => { if (v) { const t = hubTr(v, cc === 'lt'); if (t !== v) hubText[v] = t; } };
  d.unis.forEach((u) => { [u.app, u.rule, ...Object.values(u.dl || {}), ...Object.values(u.z || {}).flatMap((z) => z.slice(1))].forEach(add); });
  Object.values(d.start || {}).forEach(add);
  d.rows.forEach((p) => { [p.dl, p.st, p.ft, p.zt, p.zd].forEach(add); if (cc !== 'lt') add(p.n); });
}
LT.rows.forEach((p) => { const k = hubData.lt.rows[LT.rows.indexOf(p)].n; if (k) hubText[k] = [p.i ? 'Bachelor’s ও Master’s মিলে এক ডিগ্রি।' : '', p.o.startsWith('OMPT') ? `গণিত পরীক্ষা: ${bnDigits(p.o)}, ন্যূনতম।` : p.o ? 'OMPT লাগতে পারে, যাচাই করুন।' : '', p.n ? ltTr(p.n) : ''].filter(Boolean).join(' '); });
out('assets/js/pf/bn.json', JSON.stringify(hubText));
if (hubMissing.size) console.warn(`Programme search: ${hubMissing.size} text(s) without Bangla in build/programme-hub-bn.mjs:\n  ${[...hubMissing].join('\n  ')}`);
out('assets/js/lithuania-bn.json', JSON.stringify({ ...LT, unis: LT.unis.map((u) => ({ n: u.n, c: u.c, cb: ltTr(u.c), app: ltTr(u.app), rule: ltTr(u.rule) })), rows: LT.rows.map((p) => ({ ...p, de: p.dl, dl: ltTr(p.dl), n: ltTr(p.n), zt: ltTr(p.zt), zd: ltTr(p.zd) })) }));
if (ltMissing.size) console.warn(`Lithuania page: ${ltMissing.size} text(s) without Bangla in build/lithuania-bn.mjs:\n  ${[...ltMissing].join('\n  ')}`);
out('assets/js/data.js', `window.EXIMO=${JSON.stringify(clientData)};`);
console.log(`Built ${pages.length + countries.length + visaTypes.length} pages → ${OUT}`);
// Scholarship list for the Excel file (tools/programmes/xl.py reads it)
writeFileSync(new URL('./programmes/scholarships.tmp', import.meta.url), JSON.stringify({ countries: hubCountries.map((c) => [c[0], c[2], c[4], c[6], c[8], c[10], c[12], c[15]]), awards: hubSchs(false), areas: LT.areas, lt: hubData.lt }));
