// Turns the PREVIEW build (flat .html files) into a folder that works with relative links.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, dirname, posix } from 'node:path';
const root = process.argv[2] || 'dist-preview';
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const file of walk(root).filter((f) => f.endsWith('.html'))) {
  const rel = relative(root, file).split('\\').join('/');
  const depth = rel.split('/').length - 1;
  const up = depth ? '../'.repeat(depth) : './';
  let h = readFileSync(file, 'utf8');
  h = h.replace(/(href|src)="\/(?!\/)([^"#?]*)([^"]*)"/g, (m, attr, path, rest) => {
    if (/^(admin)/.test(path)) return m;
    let p = path;
    if (p === '' ) p = 'index.html';
    else if (p.endsWith('/')) p = p.slice(0, -1) + '.html';
    return `${attr}="${up}${decodeURI(p)}${rest}"`;
  });
  h = h.replace(/url\(\/_astro\//g, 'url(' + up + '_astro/');
  h = h.replace('<html lang="el"', '<html lang="el" data-preview="1"');
  writeFileSync(file, h);
}
console.log('relative links done');
