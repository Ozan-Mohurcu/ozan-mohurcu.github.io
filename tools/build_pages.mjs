// Bakes both languages into static HTML so search engines can read them without JavaScript.
//   /x/index.html     English, also the source you edit
//   /tr/x/index.html  Turkish, generated: do not edit by hand
// Also writes titles, descriptions, hreflang links, structured data and sitemap.xml.
// Run after editing any page:  node tools/build_pages.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://ozanmhrc.com';
const IMAGE = SITE + '/1774271379706.jpg';
const TODAY = new Date().toISOString().slice(0, 10);

const PAGES = {
  '/': {
    en: ['Ozan Möhürcü · Data Scientist & ML Engineer | 2x Kaggle Grandmaster',
      'Istanbul-based Data Scientist & ML Engineer and 2x Kaggle Grandmaster. Projects in machine learning, LLM/RAG, computer vision, NLP and Power BI.'],
    tr: ['Ozan Möhürcü · Veri Bilimci & ML Mühendisi | 2x Kaggle Grandmaster',
      'İstanbul\'da veri bilimci ve makine öğrenmesi mühendisi, 2x Kaggle Grandmaster. Makine öğrenmesi, LLM/RAG, görüntü işleme, NLP ve Power BI projeleri.'],
  },
  '/resume/': {
    en: ['Ozan Möhürcü Resume · Data Scientist & ML Engineer',
      'Resume of Ozan Möhürcü, Data Scientist & ML Engineer and 2x Kaggle Grandmaster: experience, Kaggle results, education, skills and certifications.'],
    tr: ['Ozan Möhürcü Özgeçmiş (CV) · Veri Bilimci & ML Mühendisi',
      'Veri bilimci ve 2x Kaggle Grandmaster Ozan Möhürcü\'nün özgeçmişi: iş deneyimi, Kaggle dereceleri, eğitim, teknik beceriler ve sertifikalar.'],
  },
  '/ml/': {
    en: ['Machine Learning Projects: Forecasting, Churn, RFM · Ozan Möhürcü',
      'Machine learning projects by a 2x Kaggle Grandmaster: demand forecasting, customer churn, RFM segmentation, XGBoost, LightGBM and datathon solutions.'],
    tr: ['Makine Öğrenmesi Projeleri: Talep Tahmini, Churn, RFM · Ozan Möhürcü',
      'Makine öğrenmesi proje örnekleri: talep tahmini, müşteri kaybı (churn), RFM segmentasyonu, XGBoost, LightGBM ve datathon çözümleri.'],
  },
  '/power-bi/': {
    en: ['Power BI Dashboard Examples: Sales, HR, Logistics · Ozan Möhürcü',
      '11 interactive Power BI dashboard examples: sales, HR, logistics, airline delays, coffee sales, mobile apps and more, by data scientist Ozan Möhürcü.'],
    tr: ['Power BI Dashboard Örnekleri: Satış, İK, Lojistik · Ozan Möhürcü',
      '11 interaktif Power BI dashboard örneği: satış, insan kaynakları, lojistik, havayolu gecikmeleri, kahve satışları, mobil uygulama ve daha fazlası.'],
  },
  '/python/': {
    en: ['Python Data Analysis (EDA) Projects · Ozan Möhürcü',
      '11 exploratory data analysis projects in Python: Netflix trends, laptop prices, bike sharing, diabetes, stroke, supermarket sales, real estate and more.'],
    tr: ['Python Veri Analizi (EDA) Projeleri · Ozan Möhürcü',
      'Python ile 11 keşifsel veri analizi projesi: Netflix, laptop fiyatları, bisiklet paylaşımı, diyabet, inme, süpermarket satışları, gayrimenkul ve daha fazlası.'],
  },
  '/computer-vision/': {
    en: ['Computer Vision Projects: CNN, YOLO, Segmentation · Ozan Möhürcü',
      'Computer vision projects: 1st place Vesuvius Challenge surface detection, real-time traffic analysis with YOLO, and CNN image classification.'],
    tr: ['Görüntü İşleme Projeleri: CNN, YOLO, Segmentasyon · Ozan Möhürcü',
      'Görüntü işleme projeleri: Vesuvius Challenge birinciliği, YOLO ile gerçek zamanlı trafik analizi ve CNN ile görüntü sınıflandırma örnekleri.'],
  },
  '/nlp/': {
    en: ['NLP Projects: Translation, Sentiment, Topic Modeling · Ozan Möhürcü',
      'NLP projects: Akkadian to English machine translation with ByT5, Reddit sentiment analysis and topic modeling, and crisis tweet analysis.'],
    tr: ['NLP Projeleri: Duygu Analizi, Çeviri, Konu Modelleme · Ozan Möhürcü',
      'Doğal dil işleme (NLP) projeleri: ByT5 ile Akadca-İngilizce makine çevirisi, Reddit duygu analizi ve konu modelleme, yangın tweetleri analizi.'],
  },
  '/live/': {
    en: ['Live Data Science Apps: ATS Scanner, Interview Sim · Ozan Möhürcü',
      'Data science apps you can try now: CV ATS scanner, data science interview simulator, visual statistics lab and Turkey housing price dashboard.'],
    tr: ['Canlı Projeler: CV ATS Tarayıcı, Mülakat Simülatörü · Ozan Möhürcü',
      'Hemen deneyebileceğin veri bilimi uygulamaları: CV ATS skoru hesaplama, data science mülakat simülatörü, görsel istatistik ve Türkiye konut fiyatları.'],
  },
  '/contact/': {
    en: ['Contact Ozan Möhürcü · Data Scientist & ML Engineer, Istanbul',
      'Get in touch with Ozan Möhürcü, Data Scientist & ML Engineer based in Istanbul, for data science, machine learning and Power BI work.'],
    tr: ['İletişim · Ozan Möhürcü, Veri Bilimci & ML Mühendisi, İstanbul',
      'İstanbul\'da yaşayan veri bilimci ve makine öğrenmesi mühendisi Ozan Möhürcü ile veri bilimi, makine öğrenmesi ve Power BI projeleri için iletişime geç.'],
  },
};

// Apps served from other repositories on the same domain
const APPS = ['/interview-simulator/', '/istatistik/', '/turkiye-konut-fiyatlari/'];

const PERSON = {
  '@type': 'Person',
  '@id': SITE + '/#person',
  name: 'Ozan Möhürcü',
  alternateName: ['Ozan Mohurcu'],
  url: SITE + '/',
  image: IMAGE,
  jobTitle: 'Data Scientist & Machine Learning Engineer',
  address: { '@type': 'PostalAddress', addressLocality: 'Istanbul', addressCountry: 'TR' },
  alumniOf: ['Beykent University', 'Anadolu University', 'Muğla Sıtkı Koçman University']
    .map(name => ({ '@type': 'CollegeOrUniversity', name })),
  knowsAbout: ['Machine Learning', 'Deep Learning', 'Data Science', 'Time Series Forecasting',
    'Large Language Models', 'Retrieval-Augmented Generation', 'AI Agents', 'Computer Vision',
    'Natural Language Processing', 'Power BI', 'Python', 'SQL'],
  award: ['Kaggle Notebooks Grandmaster', 'Kaggle Datasets Grandmaster', 'Kaggle Competitions Master'],
  sameAs: ['https://www.linkedin.com/in/ozanmhrc/', 'https://github.com/Ozan-Mohurcu',
    'https://www.kaggle.com/analyticaobscura'],
};

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = t => esc(t).replace(/"/g, '&quot;');
const plain = t => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const urlOf = (route, lang) => SITE + (lang === 'tr' ? '/tr' : '') + route;

function dictionary(html, route) {
  const start = html.indexOf('const i18n = {');
  const end = html.indexOf('function applyLang(lang)', start);
  if (start < 0 || end < 0) throw new Error('No dictionary in ' + route);
  let code = html.slice(start, end);
  code = code.slice(0, code.lastIndexOf('};') + 2).replace('const i18n =', 'i18n =');
  const box = {};
  vm.runInNewContext(code, box);
  return box.i18n;
}

function bake(html, dict, route) {
  const split = html.indexOf('<body');
  let body = html.slice(split);
  const missing = [];
  body = body.replace(/(<(\w+)\b[^>]*\bdata-i18n(-html)?="([^"]+)"[^>]*>)((?:(?!<\2\b)[\s\S])*?)(<\/\2>)/g,
    (all, open, tag, isHtml, key, old, close) => {
      if (dict[key] === undefined) { missing.push(key); return all; }
      return open + (isHtml ? dict[key] : esc(dict[key])) + close;
    });
  if (missing.length) console.warn('  no translation:', route, missing.join(', '));
  return html.slice(0, split) + body;
}

function structuredData(html, route, lang) {
  const [title, description] = PAGES[route][lang];
  const url = urlOf(route, lang);
  const page = {
    '@type': route === '/' || route === '/resume/' ? 'ProfilePage' : route === '/contact/' ? 'ContactPage' : 'CollectionPage',
    '@id': url + '#page', url, name: title, description, inLanguage: lang,
    isPartOf: { '@id': SITE + '/#website' },
  };
  page[page['@type'] === 'ProfilePage' ? 'mainEntity' : 'about'] = { '@id': PERSON['@id'] };
  const graph = [{ '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'Ozan Möhürcü',
    inLanguage: ['en', 'tr'], publisher: { '@id': PERSON['@id'] } }, PERSON, page];

  if (route !== '/') {
    const h1 = plain(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);
    const name = route === '/resume/' ? (lang === 'tr' ? 'Özgeçmiş' : 'Resume')
      : route === '/contact/' ? (lang === 'tr' ? 'İletişim' : 'Contact') : h1;
    graph.push({ '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: lang === 'tr' ? 'Ana Sayfa' : 'Home', item: urlOf('/', lang) },
      { '@type': 'ListItem', position: 2, name, item: url }] });
  }
  if (page['@type'] === 'CollectionPage') {
    const items = [...html.matchAll(/<h2 class="reveal-item"[^>]*>([\s\S]*?)<\/h2>/g)].map(m => plain(m[1]));
    page.mainEntity = { '@type': 'ItemList', numberOfItems: items.length,
      itemListElement: items.map((name, i) => ({ '@type': 'ListItem', position: i + 1, name })) };
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1).replace(/</g, '\\u003c');
}

function head(html, route, lang) {
  const [title, description] = PAGES[route][lang];
  const url = urlOf(route, lang);
  const block = `<!-- seo:start (generated by tools/build_pages.mjs) -->
  <meta name="description" content="${attr(description)}" />
  <meta name="author" content="Ozan Möhürcü" />
  <title>${esc(title)}</title>
  <link rel="canonical" href="${url}" />
  <link rel="alternate" hreflang="en" href="${urlOf(route, 'en')}" />
  <link rel="alternate" hreflang="tr" href="${urlOf(route, 'tr')}" />
  <link rel="alternate" hreflang="x-default" href="${urlOf(route, 'en')}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta property="og:type" content="${route === '/' ? 'profile' : 'website'}" />
  <meta property="og:site_name" content="Ozan Möhürcü" />
  <meta property="og:locale" content="${lang === 'tr' ? 'tr_TR' : 'en_US'}" />
  <meta property="og:title" content="${attr(title)}" />
  <meta property="og:description" content="${attr(description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${IMAGE}" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${attr(title)}" />
  <meta name="twitter:description" content="${attr(description)}" />
  <meta name="twitter:image" content="${IMAGE}" />
  <script type="application/ld+json">
${structuredData(html, route, lang)}
  </script>
  <!-- seo:end -->`;
  const pattern = html.includes('<!-- seo:start')
    ? /<!-- seo:start[\s\S]*?<!-- seo:end -->/
    : /<meta name="description"[\s\S]*?<meta name="twitter:image"[^>]*>(\s*<script type="application\/ld\+json">[\s\S]*?<\/script>)?/;
  if (!pattern.test(html)) throw new Error('No head block in ' + route);
  return html.replace(pattern, () => block);
}

const AUTO = `localStorage.getItem('lang') || ((navigator.language || '').toLowerCase().startsWith('tr') ? 'tr' : 'en')`;

function toTurkish(html, route) {
  if (!html.includes(`applyLang(${AUTO})`)) throw new Error('No language start in ' + route);
  html = html.replace(/<html lang="\w+"/, '<html lang="tr"').split(AUTO).join(`'tr'`);
  for (const r of Object.keys(PAGES)) html = html.split(`<a href="${r}"`).join(`<a href="/tr${r}"`);
  return html.replace(/(<a [^>]*href=")(\/[a-z-]*\/?)(")/g, (all, a, r, c) => PAGES[r] ? a + '/tr' + r + c : all);
}

for (const route of Object.keys(PAGES)) {
  const file = path.join(ROOT, route, 'index.html');
  const raw = fs.readFileSync(file, 'utf8');
  const crlf = raw.includes('\r\n');
  const source = raw.replace(/\r\n/g, '\n');
  const dict = dictionary(source, route);
  const save = (target, html) => {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, crlf ? html.replace(/\n/g, '\r\n') : html);
  };
  save(file, head(bake(source, dict.en, route), route, 'en'));
  const tr = toTurkish(bake(source, dict.tr, route), route);
  save(path.join(ROOT, 'tr', route, 'index.html'), head(tr, route, 'tr'));
  for (const lang of ['en', 'tr']) {
    const [t, d] = PAGES[route][lang];
    if (t.length > 72 || d.length > 162) console.warn('  long text:', route, lang, t.length, d.length);
  }
  console.log('built', route);
}

const alternates = route => ['en', 'tr'].map(l =>
  `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlOf(route, l)}"/>`).join('\n');
const entries = Object.keys(PAGES).flatMap(route => ['en', 'tr'].map(l =>
  `  <url>\n    <loc>${urlOf(route, l)}</loc>\n    <lastmod>${TODAY}</lastmod>\n${alternates(route)}\n  </url>`))
  .concat(APPS.map(a => `  <url>\n    <loc>${SITE + a}</loc>\n  </url>`));
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`);
console.log('sitemap:', entries.length, 'urls');
