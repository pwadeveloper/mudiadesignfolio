// Builds the deployable site into dist/ (Vercel runs this, see vercel.json).
// index.html is the whole site. Each case study also gets its own copy at
// /<slug> with its own title, description and sharing image, so a link to
// /printivo previews as Printivo in a chat or a post. Nothing else differs.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';

const SITE = 'https://design.multimudia.studio';
const PAGES = [
  { slug: 'kaykav-lms', title: 'KayKav Academy', desc: 'Case study: the learning platform for my school for creatives. Courses paid for in naira, video behind a real lock, quizzes and certificates anyone can check.' },
  { slug: 'film-school', title: 'The Film & Content School Africa', desc: 'Case study: the website, Focus, a free screenwriting app, and the recap and post system for a twelve-week film school in Kaduna.' },
  { slug: 'legacy', title: 'Legacy', desc: 'Case study: a voice-first AI biographer for people over fifty. Talk, and your conversations become stories and a book that grows. Co-led with Miracle Agada.' },
  { slug: 'printivo', title: 'Printivo', desc: 'Case study: redesigning Nigeria’s first web-to-print platform. Bounce rate down to 10.72% and monthly users up 80% after launch.' },
  { slug: 'speedy-transfer', title: 'Speedy Transfer', desc: 'Case study: a remittance app that makes sending money home to Nigeria as easy as paying for coffee, designed in three weeks.' },
  { slug: 'gova-pay', title: 'Gova Pay', desc: 'Case study: a mobile wallet for Nigerians, from BVN and face checks to a virtual dollar card. Seven flows, 68 screens, each annotated for the developers.' },
  { slug: 'esoko', title: 'Esoko', desc: 'Case study: field research with farmers and agents in Ghana, a three-day workshop, and a USSD service any phone can dial, plus a tablet app for farmer agents.' },
  { slug: 'traderex', title: 'Traderex', desc: 'Case study: two rounds of field research in northern Ghana, workshops in Accra, and two apps for the grain trade: a new aggregator app and a redesigned field agent app.' },
  { slug: 'eprod', title: 'eProd', desc: 'Case study: two rounds of research with eleven agribusinesses in Kenya, and a clearer farm ERP: collections and payments on the desktop, and a field app with training built in.' },
  { slug: 'farmspeak', title: 'FarmSpeak', desc: 'Case study: field research on poultry farms in Ogun State, Nigeria, and an offline-first farm app built around a two-minute daily record that returns mortality, feed and egg numbers.' },
  { slug: 'jokalante', title: 'Jokalante', desc: 'Case study: research with customers in Dakar, Thies and Kebemer and farmers in Thies, Senegal, and a redesign of a voice and SMS platform so its features can be found.' },
  { slug: 'education', title: 'Education', desc: 'Two schools I designed and built in 2026: KayKav Academy\'s learning platform and The Film & Content School Africa\'s website, writing app and class recaps.' },
  { slug: 'fintech', title: 'Fintech', desc: 'Two mobile money apps: Speedy Transfer, a remittance app designed in three weeks, and Gova Pay, a wallet with a dollar card.' },
  { slug: 'agritech', title: 'Agritech', desc: 'Six agritech startups in Ghana, Kenya, Nigeria and Senegal: field research, workshops and product design for the GSMA AgriTech Accelerator with Bopinc.' },
  { slug: 'winich', title: 'Winich Farms', desc: 'Case study: research with farmers and farmer agents in Benue State and a workshop in Lagos, Nigeria, and an agent app that builds each farmer\'s profile one sale at a time.' },
];
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const meta = (p) => `<!--meta-->
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${SITE}/${p.slug}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Mudia Imasuen">
<meta property="og:title" content="${esc(p.title)} · Mudia Imasuen">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${SITE}/${p.slug}">
<meta property="og:image" content="${SITE}/og/${p.slug}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(p.title)}, a case study by Mudia Imasuen">
<meta name="twitter:card" content="summary_large_image">
<!--/meta-->`;

const src = readFileSync('index.html', 'utf8');
if (!/<!--meta-->[\s\S]*?<!--\/meta-->/.test(src)) throw new Error('index.html has no <!--meta--> block');
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
writeFileSync('dist/index.html', src);
// a removed or mistyped address shows the home page rather than a bare error
writeFileSync('dist/404.html', src.replace('<link rel="canonical" href="' + SITE + '/">', ''));
for (const p of PAGES) {
  if (!src.includes(`data-view="${p.slug}"`)) throw new Error('no view for ' + p.slug);
  const out = src
    .replace(/<!--meta-->[\s\S]*?<!--\/meta-->/, meta(p))
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)} · Mudia Imasuen</title>`);
  writeFileSync(`dist/${p.slug}.html`, out);
}
for (const d of ['img', 'js', 'kk', 'fonts', 'og', 'icons', 'favicon.ico', 'kaykav-academy-logo.svg', 'template.html']) {
  if (existsSync(d)) cpSync(d, `dist/${d}`, { recursive: true });
}
console.log('built', PAGES.length + 1, 'pages into dist/');
