# Google Search Console Links Export Review — 15 December 2026

**Programme:** Souviks SEO Growth Programme 2027  
**Property:** `sc-domain:souviks.co.in`  
**Source:** Owner-uploaded Google Search Console `Latest links` CSV, exported 15 December 2026.  
**Status:** Initial populated sample; not a complete referring-domain or backlink inventory.

## 1. Export contents

The CSV contains four data rows and two columns: `Linking page` and `Last crawled`. It does not include destination URL, anchor text, link attribute (`follow`/`nofollow`), link count, first-seen date, or page-level authority metrics.

| Linking page host | Linking page path | Last crawled | Initial classification |
|---|---|---:|---|
| `fix-price-history-and-monito.souviks-website.pages.dev` | `/en/forgot-password` | 25 Nov 2026 | Souviks-labelled Cloudflare Pages preview/deployment host; likely controlled preview, not independent editorial authority. |
| `fix-price-history-and-monito.souviks-website.pages.dev` | `/en/products/886720000004-water-pump-2518-e3-mod-high-flow` | 25 Nov 2026 | Same preview host; second linking page, not a separate referring host. |
| `sunaam.io` | `/directory/bahula/car_parts/souviks-ondal` | 21 Nov 2026 | Local business/category directory listing; verify name, address, telephone, category and canonical website URL before treating as a quality citation. |
| `www.facebook.com` | `/souviksandal/` | 17 Nov 2026 | Branded social profile/page; useful as an entity-presence reference, but not equivalent to an independent editorial endorsement. |

**Observed count:** four linking-page rows across three distinct hostnames. Two rows come from the same Cloudflare Pages preview hostname. For a conservative external-citation sample, the CSV contains two non-preview hosts: `sunaam.io` and `www.facebook.com`.

## 2. Cloudflare Pages preview signal

Search Console lists two linking pages on `fix-price-history-and-monito.souviks-website.pages.dev`. The hostname is consistent with the Souviks website's Cloudflare Pages preview naming, but this CSV alone does not prove ownership, indexation, or the destination of each link.

The `Last crawled` values show Google crawled those source pages on 25 November 2026. They do **not** prove that the preview pages are indexed, that their links are followed, or that they contribute ranking authority.

**Required check:** confirm the hostname belongs to the Souviks Cloudflare Pages project, then inspect preview access controls and crawler directives. Preview deployments should not become independent, indexable copies of production. Prefer Cloudflare Access or an environment-specific `X-Robots-Tag: noindex`/robots policy for preview hosts while keeping the production host crawlable. Validate the actual response headers and HTML before changing any rules.

## 3. What can and cannot be concluded

- The export is now populated, unlike the archived 16 November CSVs that contained headers only.
- It provides four source-page examples and three hostnames, not a complete count of referring domains or backlinks.
- The directory and Facebook records are leads for citation/entity consistency checks, not proof of followed links or authority.
- No link quality, anchor relevance, spam, or dofollow/nofollow classification can be assigned from these two CSV columns.
- Do not report four independent referring domains, four followed backlinks, or a backlink growth figure from this file.
- The connected Ahrefs backlink-statistics endpoint still returns `Insufficient plan`; its free Domain Rating response is not a replacement for a referring-domain count.

## 4. Next evidence required

1. Export Search Console **Top linking sites** and **Top linked pages** reports, preserving the export date and property.
2. Inspect the two Cloudflare preview source URLs and ensure preview deployments cannot compete with production in search.
3. Verify the Sunaam directory NAP and website URL against the current approved business details.
4. Inspect the Facebook profile's website link and business identity; do not infer link attributes from the CSV.
5. If a complete competitor-grade link graph is required, use an entitled backlink index; do not upgrade or purchase a plan without approval.

**P0 status:** a first-party GSC Links sample has been reviewed. The programme's complete referring-domain/backlink baseline remains open.
