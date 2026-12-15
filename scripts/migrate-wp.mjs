// One-off migration: copies every post from the old WordPress site into Markdown files.
// Run on a machine that can reach www.skating.gr:  npm run migrate
// Existing files are kept (so edited articles are never overwritten).
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import TurndownService from 'turndown';

const WP = 'https://www.skating.gr/wp-json/wp/v2';
const OUT = 'src/content/articles';
const IMG = `${OUT}/images`;
mkdirSync(IMG, { recursive: true });

const catMap = { roller_skates: 'roller', skateboarding: 'skateboarding', news: 'nea', dioikisi: 'syllogos' };
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });
td.remove(['script', 'style', 'iframe']);

const clean = (html) =>
  html
    .replace(/\[\/?vc_[^\]]*\]/g, '')            // WPBakery shortcodes
    .replace(/\[\/?[a-z_]+[^\]]*\]/g, '')         // other shortcodes
    .replace(/&nbsp;/g, ' ');
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&#8211;/g, '–').replace(/&#8220;|&#8221;/g, '"').replace(/&amp;/g, '&').replace(/&#[0-9]+;/g, '').trim();
const yaml = (s) => JSON.stringify(s);

let page = 1, total = 0;
for (;;) {
  const r = await fetch(`${WP}/posts?per_page=50&page=${page}&_embed=wp:featuredmedia,wp:term`);
  if (!r.ok) break;
  const posts = await r.json();
  if (!posts.length) break;
  for (const p of posts) {
    const slug = decodeURIComponent(p.slug).normalize('NFC').replace(/[^a-z0-9Ͱ-Ͽ-]+/gi, '-').toLowerCase();
    const file = `${OUT}/${slug}.md`;
    if (existsSync(file)) continue;
    const terms = (p._embedded?.['wp:term']?.[0] || []).map((t) => t.slug);
    const category = catMap[terms.find((t) => catMap[t])] || 'nea';
    let body = td.turndown(clean(p.content.rendered)).replace(/\n{3,}/g, '\n\n').trim();
    const yt = body.match(/youtu(?:\.be\/|be\.com\/watch\?v=)([\w-]{11})/);
    let image = '';
    const media = p._embedded?.['wp:featuredmedia']?.[0]?.source_url;
    if (media) {
      const name = `${slug}${media.slice(media.lastIndexOf('.')).split('?')[0]}`;
      const img = await fetch(media);
      if (img.ok) { writeFileSync(`${IMG}/${name}`, Buffer.from(await img.arrayBuffer())); image = `./images/${name}`; }
    }
    const desc = text(p.excerpt.rendered).replace(/\s+/g, ' ').slice(0, 180);
    const fm = [
      '---',
      `title: ${yaml(text(p.title.rendered))}`,
      `description: ${yaml(desc || text(p.title.rendered))}`,
      `date: ${p.date.slice(0, 10)}`,
      `category: ${category}`,
      image && `image: ${image}`,
      yt && `youtube: ${yt[1]}`,
      '---',
    ].filter(Boolean).join('\n');
    writeFileSync(file, `${fm}\n\n${body}\n`);
    total++;
    console.log('✓', slug);
  }
  page++;
}
console.log(`Done: ${total} new articles. Review the descriptions in the CMS before publishing.`);
