// llms.txt: a plain-text map of the site for AI assistants (https://llmstxt.org)
import { getCollection } from 'astro:content';
import { site, SITE_URL, cats } from '../lib';
export async function GET() {
  const list = (await getCollection('articles', (a) => !a.data.draft)).sort((a, b) => +b.data.date - +a.data.date);
  const s = site;
  const body = `# ${s.name} (${s.altName})

> ${s.description}

- Επίσημη επωνυμία: ${s.legalName}, έδρα ${s.locality}, ${s.region}
- Τηλέφωνα: ${s.phone}, ${s.mobile} · Email: ${s.email}
- Εγγραφή: ${SITE_URL}/skater/ · Online φόρμα: ${s.registerUrl}
- Σημεία προπόνησης: ${s.locations.map((l) => `${l.name} (${l.days})`).join('; ')}
- Social: ${s.socials.map((x) => `${x.name} ${x.url}`).join(' · ')}

## Πρόγραμμα
${s.schedule.map((r) => `- ${r.group} (${r.level}): ${[r.weekday && r.weekday + ' ΚΠΙΣΝ', r.saturday && 'Σάββατο ' + r.saturday].filter(Boolean).join(', ')}`).join('\n')}

## Συχνές ερωτήσεις
${s.faq.map((f) => `- ${f.q} ${f.a}`).join('\n')}

## Σελίδες
- [Μαθήματα roller](${SITE_URL}/roller/): τμήματα roller, speed skating, SkateCross, aggressive, roller hockey
- [Πρόγραμμα](${SITE_URL}/programa/): ώρες, σημεία, εξοπλισμός
- [Εγγραφή και δελτίο αθλητή](${SITE_URL}/skater/)
- [Skateboarding](${SITE_URL}/skateboard/)
- [Ο σύλλογος](${SITE_URL}/syllogos/)
- [Επικοινωνία](${SITE_URL}/epikoinonia/)

## Άρθρα
${list.map((a) => `- [${a.data.title}](${SITE_URL}/${a.id}/): ${a.data.description} (${cats[a.data.category].label}, ${a.data.date.toISOString().slice(0, 10)})`).join('\n')}

## Optional
- [Όλο το περιεχόμενο σε ένα αρχείο](${SITE_URL}/llms-full.txt)
- [RSS](${SITE_URL}/rss.xml)
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
