import { getCollection } from 'astro:content';
import { site, SITE_URL } from '../lib';
export async function GET() {
  const list = (await getCollection('articles', (a) => !a.data.draft)).sort((a, b) => +b.data.date - +a.data.date);
  const parts = list.map((a) => `# ${a.data.title}\nURL: ${SITE_URL}/${a.id}/\nΗμερομηνία: ${a.data.date.toISOString().slice(0, 10)}\n\n${a.body ?? ''}`);
  const body = `# ${site.name}: πλήρες περιεχόμενο άρθρων\n\n${site.description}\n\n---\n\n${parts.join('\n\n---\n\n')}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
