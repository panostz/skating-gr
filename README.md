# skating.gr

Το νέο site του Α.Σ. Τροχοφόροι Αθήνας (Athens Skate).

- **Astro**: στατικές σελίδες, πολύ γρήγορες, ιδανικές για Google.
- **Sveltia CMS** στο `/admin/`: οι συντάκτες γράφουν άρθρα και αλλάζουν πρόγραμμα, τηλέφωνα και social χωρίς κώδικα.
- **SEO / AI**: sitemap, RSS, JSON-LD (SportsOrganization, BlogPosting, FAQPage, BreadcrumbList), `llms.txt`, `llms-full.txt`, redirects από τα παλιά URL.

## Πού είναι τι

| Τι | Αρχείο |
|---|---|
| Άρθρα | `src/content/articles/*.md` |
| Πρόγραμμα, τηλέφωνα, social, FAQ, βίντεο αρχικής | `src/data/site.json` |
| Ρυθμίσεις CMS | `public/admin/config.yml` |
| Σελίδες | `src/pages/` |

## Hosting: Cloudflare Pages

Το Cloudflare Pages συνδέεται με αυτό το repo και χτίζει το site μόνο του σε κάθε αλλαγή.
Build command: `npm run build` · Output: `dist` · Redirects: `public/_redirects` · Headers: `public/_headers`.

## Εντολές

```
npm install
npm run dev       # τοπικά στο http://localhost:4321
npm run build     # έτοιμο site στο dist/
npm run migrate   # μεταφέρει όλα τα άρθρα από το παλιό WordPress
```
