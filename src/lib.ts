import site from './data/site.json';

export const SITE_URL = 'https://www.skating.gr';
export const cats = {
  roller: { label: 'Roller', path: '/nea/roller/' },
  skateboarding: { label: 'Skateboarding', path: '/nea/skateboarding/' },
  nea: { label: 'Ανακοινώσεις', path: '/nea/anakoinoseis/' },
  syllogos: { label: 'Ο σύλλογος', path: '/nea/syllogos/' },
} as const;

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Athens' });

/** Organization JSON-LD shared by every page */
export const orgLd = {
  '@type': 'SportsOrganization',
  '@id': SITE_URL + '/#org',
  name: site.name,
  alternateName: [site.altName, 'ATH SK8', site.legalName],
  legalName: site.legalName,
  url: SITE_URL + '/',
  logo: SITE_URL + '/logo.png',
  description: site.description,
  email: site.email,
  telephone: [site.phone, site.mobile],
  sport: ['Roller skating', 'Inline speed skating', 'Skateboarding', 'Roller hockey', 'Aggressive inline skating'],
  address: { '@type': 'PostalAddress', addressLocality: site.locality, addressRegion: site.region, addressCountry: 'GR' },
  areaServed: ['Καλλιθέα', 'Νότια προάστια Αθήνας', 'Αθήνα'],
  member: { '@type': 'Person', name: site.president, jobTitle: 'Πρόεδρος και προπονητής' },
  sameAs: site.socials.map((s) => s.url),
};

export { site };
