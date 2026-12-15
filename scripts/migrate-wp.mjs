// One-off migration: copies every post from the old WordPress site into Markdown files,
// with featured and inline images and linked PDFs stored in the repo.
// Run on a machine that can reach www.skating.gr:  npm run migrate
// Existing files are kept (so edited articles are never overwritten).
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import TurndownService from 'turndown';

const WP = 'https://www.skating.gr/wp-json/wp/v2';
const OUT = 'src/content/articles';
const IMG = `${OUT}/images`;
const FILES = 'public/uploads';
mkdirSync(IMG, { recursive: true });
mkdirSync(FILES, { recursive: true });

// Slugs that are now real pages of the new site, or would clash with one.
const SKIP = new Set(['skater', 'programa']);
const RENAME = { skateboard: 'skateboard-video', skatepark: 'skatepark-anakoinosi' };
const catMap = { roller_skates: 'roller', skateboarding: 'skateboarding', news: 'nea', dioikisi: 'syllogos' };

const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });
td.remove(['script', 'style', 'iframe', 'noscript']);

const clean = (html) =>
  html
    .replace(/\[\/?[a-z_]+[^\]]*\]/gi, '')   // WPBakery & other shortcodes
    .replace(/&nbsp;/g, ' ');
const decode = (s) =>
  s.replace(/&#8211;/g, '–').replace(/&#8212;/g, '—').replace(/&#8220;|&#8221;/g, '"').replace(/&#8216;|&#8217;/g, '’')
   .replace(/&#8230;/g, '…').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?38;/g, '&').replace(/&#[0-9]+;/g, '');
const text = (html) => decode(clean(html).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const yaml = (s) => JSON.stringify(s);
const ext = (u) => (u.split('?')[0].match(/\.[a-z0-9]{2,5}$/i)?.[0] || '.jpg').toLowerCase();

async function download(url, path) {
  try {
    const r = await fetch(url);
    if (!r.ok) return false;
    writeFileSync(path, Buffer.from(await r.arrayBuffer()));
    return true;
  } catch { return false; }
}

let page = 1, total = 0;
for (;;) {
  const r = await fetch(`${WP}/posts?per_page=50&page=${page}&_embed=wp:featuredmedia,wp:term`);
  if (!r.ok) break;
  const posts = await r.json();
  if (!Array.isArray(posts) || !posts.length) break;
  for (const p of posts) {
    let slug = decodeURIComponent(p.slug).normalize('NFC').toLowerCase().replace(/[^a-z0-9Ͱ-Ͽ-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    if (SKIP.has(slug)) continue;
    slug = RENAME[slug] || slug;
    const file = `${OUT}/${slug}.md`;
    if (existsSync(file)) continue;

    const terms = (p._embedded?.['wp:term']?.[0] || []).map((t) => t.slug);
    const category = catMap[terms.find((t) => catMap[t])] || 'nea';
    const raw = p.content.rendered;
    const yt = raw.match(/youtu(?:\.be\/|be\.com\/(?:watch\?v=|embed\/))([\w-]{11})/);
    let body = td.turndown(clean(raw))
      .split('\n').filter((l) => !/^[A-Za-z0-9+/=]{120,}$/.test(l.trim()) && !/^@media|^::-webkit/.test(l.trim())).join('\n')
      .replace(/\n{3,}/g, '\n\n').trim();

    // inline images and PDFs from the old site -> stored locally
    let n = 0;
    const urls = [...new Set(body.match(/https?:\/\/(?:www\.)?skating\.gr\/wp-content\/uploads\/[^\s)"]+/g) || [])];
    for (const u of urls) {
      if (/\.pdf$/i.test(u)) {
        const name = u.split('/').pop();
        if (await download(u, `${FILES}/${name}`)) body = body.split(u).join(`/uploads/${name}`);
      } else if (/\.(jpe?g|png|webp|gif)$/i.test(u)) {
        const name = `${slug}-${++n}${ext(u)}`;
        if (await download(u, `${IMG}/${name}`)) body = body.split(u).join(`./images/${name}`);
      }
    }

    let image = '';
    const media = p._embedded?.['wp:featuredmedia']?.[0]?.source_url;
    if (media) {
      const name = `${slug}${ext(media)}`;
      if (await download(media, `${IMG}/${name}`)) image = `./images/${name}`;
    }

    const title = text(p.title.rendered);
    let desc = text(p.excerpt.rendered) || text(raw);
    desc = desc.length > 180 ? desc.slice(0, 177).replace(/\s+\S*$/, '') + '…' : desc;
    const fm = [
      '---',
      `title: ${yaml(title)}`,
      `description: ${yaml(desc || title)}`,
      `date: ${p.date.slice(0, 10)}`,
      `category: ${category}`,
      image && `image: ${image}`,
      image && `imageAlt: ${yaml(title)}`,
      yt && `youtube: ${yt[1]}`,
      '---',
    ].filter(Boolean).join('\n');
    writeFileSync(file, `${fm}\n\n${body}\n`);
    total++;
    console.log('✓', slug);
  }
  page++;
}

// registration PDFs linked from /skater/
for (const u of [
  'https://www.skating.gr/wp-content/uploads/2022/02/AthlitisSkateRollerHealth.pdf',
  'https://www.skating.gr/wp-content/uploads/2025/11/AthlitisSkateRoller-Adult.pdf',
  'https://www.skating.gr/wp-content/uploads/2025/11/AthlitisSkateRoller-BoyGirl.pdf',
]) await download(u, `${FILES}/${u.split('/').pop()}`);

console.log(`Done: ${total} new articles.`);
