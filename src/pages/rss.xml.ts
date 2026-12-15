import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { site } from '../lib';
export async function GET(context: { site: URL }) {
  const list = (await getCollection('articles', (a) => !a.data.draft)).sort((a, b) => +b.data.date - +a.data.date);
  return rss({
    title: `${site.name}: Νέα`,
    description: site.description,
    site: context.site,
    customData: '<language>el-gr</language>',
    items: list.map((a) => ({ title: a.data.title, description: a.data.description, pubDate: a.data.date, link: `/${a.id}/` })),
  });
}
