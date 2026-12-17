# Production SEO Metadata Baseline — 15 December 2026

**Programme:** Souviks SEO Growth Programme 2027
**Pull request:** #291 — `seo/priority-category-titles-2026-12-12` (Draft)
**Source:** Authenticated Google Search Console reporting connector, landing-page tag fields (`page_title_tag`, `page_h1_tag`, `page_tag_meta_description`, `page_tag_canonical`, `page_tag_meta_robots`).
**Retrieved:** 15 December 2026
**Query window supplied to connector:** 1–14 December 2026. The page-tag fields are crawl-extracted page metadata, not performance totals.

## Scope and interpretation

Captured the current production tag values for all seven priority landing pages in the strategy and seven high-intent product detail pages. This is a production HTML/tag baseline. It is **not** Google URL Inspection, a Google-selected canonical verdict, index coverage evidence, rich-result validation, or a check of the PR preview. A page returning `index,follow` does not prove that Google has indexed it.

All 14 sampled URLs returned a self-referencing canonical and `index,follow,max-image-preview:large` in the tag report. The report therefore found no sampled canonical/robots tag defect; URL Inspection remains a separate open task.

## 1. Seven priority landing pages — production state

| Page | Production title tag | H1 | Production canonical |
|---|---|---|---|
| Filters | `Filters | Souviks` | Filters | `/en/categories/filters` |
| Tata Genuine Parts | `Tata Genuine Parts Commercial Vehicle Parts | Souviks` | Tata Genuine Parts | `/en/brands/tata-genuine-parts` |
| TVS Girling | `TVS Girling Commercial Vehicle Parts | Souviks` | TVS Girling | `/en/brands/tvs-girling` |
| Tata Signa | `Tata Signa Spare Parts | Souviks` | Tata Signa | `/en/vehicles/tata-signa` |
| Tata LPT | `Tata LPT Spare Parts | Souviks` | Tata LPT | `/en/vehicles/tata-lpt` |
| Tata Ace | `Tata Ace Spare Parts | Souviks` | Tata Ace | `/en/vehicles/tata-ace` |
| Suspension & Steering | `Suspension & Steering | Souviks` | Suspension & Steering | `/en/categories/suspension-steering` |

The five category/brand title treatments staged in PR #291 are not live in production. In particular:
- Filters remains the generic `Filters | Souviks` rather than the staged `Commercial Vehicle Filters in India | Souviks`.
- Suspension & Steering remains `Suspension & Steering | Souviks` rather than the staged `Truck Suspension & Steering Parts | Souviks`.
- Tata Genuine Parts currently repeats “Parts” in `Tata Genuine Parts Commercial Vehicle Parts | Souviks`; the PR stages a clearer title.
- The TVS Girling, Tata Signa, Tata LPT and Tata Ace titles were already descriptive in production. Their first-screen/group-content QA remains relevant; no title change is recommended from this tag report alone.

The production H1s are unchanged across the seven sample pages. The staged PR intentionally leaves H1 changes disabled pending content approval.

## 2. Seven high-intent product detail pages — production state

| Product reference | Production title tag | H1 | Production snippet issue |
|---|---|---|---|
| 885425092829 | `Tata Genuine Parts - 885425092829 - Set of 3 (CP + PR + | Souviks` | Set of 3 (CP + PR + CRB) 190 Dia | Title ends inside an open component list. |
| 885425102829 | `Tata Genuine Parts - 885425102829 - 170 mm Clutch Cover & | Souviks` | 170 mm Clutch Cover & Disc Set with Bearing and Bush - Tata Ace/Magic | Title ends after an ampersand; meta description ends its product phrase with “Bearing and” immediately before the part-number label. |
| 554629100109 | `Tata Genuine Parts - 554629100109 - Concentric Slave | Souviks` | Concentric Slave Cylinder Assy. BS6 | Title omits “Cylinder”. |
| 278618999994 | `Tata Genuine Parts - 278618999994 - Oil Filter Element | Souviks` | Oil Filter Element Spinon BS4 | Title omits the distinguishing “Spinon BS4” variant. |
| 886720000004 | `Tata Genuine Parts - 886720000004 - Water Pump 2518 E3 Mod. | Souviks` | Water Pump 2518 E3 Mod. High Flow | Title omits the distinguishing “High Flow” variant. |
| LF9028 | `Fleetguard - LF0902800 (LF9028) | Souviks` | LF0902800 (LF9028) | Meta description labels Tata reference `252718130145` as “Part No.” rather than using the branded Fleetguard part number LF9028 as the primary product number. |
| WABCO 300003086 | `WABCO - 300003086 - DDU Repair Kit | Souviks` | DDU Repair Kit | Meta description labels `885444202516` as “Part No.” while the branded WABCO part number is `300003086`. |

All seven product pages also returned a self-canonical and `index,follow,max-image-preview:large`. The two identifier-semantic cases are important: the existing catalogue has a branded product number and a separate manufacturer/OE reference. The staged PR changes the product SEO/schema helper to prefer `part_number` / `partNumber` for Product MPN and retains separate OEM/manufacturer reference data. The rendered-output contract now asserts the correct MPN and that the secondary reference remains visible.

## 2A. Expanded PDP spot-checks — production state

Additional production title/H1/meta observations retrieved on 15 December extend the initial seven-PDP sample. These are targeted spot-checks, not an exhaustive catalogue crawl.

| Product / SKU context | Production title tag | H1 | Production issue |
|---|---|---|---|
| Tata Genuine Parts 886335000005 | `Tata Genuine Parts - 886335000005 - ACE Crown Wheel & | Souviks` | ACE Crown Wheel & Pinion Set 39x8 | The title cuts off the component phrase before “Pinion”. |
| Tata Genuine Parts 554629100110 | `Tata Genuine Parts - 554629100110 - Clutch Master Cylinder | Souviks` | Clutch Master Cylinder with Hose BS6 | The title drops the “with Hose BS6” qualifier. |
| TVS Girling / SVKS000119 — CMC Assy 29066705, Tata 2515/3515 application | `TVS Girling - 29068117 - CMC Assy 29066705 - TML 2515/3515 | Souviks` | CMC Assy 29066705 - TML 2515/3515 | The meta description incorrectly labels secondary reference `278229100111` as “Part No.” despite the catalogue primary part number being `29068117`. |
| TVS Girling / SVKS000482 — Clutch Master Cylinder, Tata LPT application | `TVS Girling - 29068117 - Clutch Master Cylinder | Souviks` | Clutch Master Cylinder | The meta description has the same secondary-reference/primary-part label mismatch. This is a separate active product record from SVKS000119; do not merge the two on shared reference alone. |
| Fleetguard / SVKS000001 — Filter Assy. Kit | `Fleetguard - LF19662 - Filter Assy. Kit | Souviks` | Filter Assy. Kit | The meta description labels `278609113002` as “Part No.” while the catalogue primary Fleetguard part number is `LF19662`. The product description still correctly avoids asserting fuel/oil circuit or FS19662 interchangeability. |
| Tata Genuine Parts 886720000003 | `Tata Genuine Parts - 886720000003 - Assy. Water Pump | Souviks` | Assy. Water Pump ACE/Magic/Super Ace/Venture | Title omits the vehicle-variant set that remains in the H1. |

The canonical catalogue records confirm the primary values `LF19662` for SVKS000001 and `29068117` for both TVS Girling records. Their secondary `manufacturer_part_number` values are `278609113002` and `278229100111`, respectively. The helper code already prefers `part_number` / `partNumber`; the defect investigation found that the draft-preview workflow’s explicit `git add` list omitted these three product pages, so any generated changes to them were not committed to the PR branch. The workflow staging list and regression targets have now been expanded to include them. Their corrected generated HTML is **not yet verified** on the current HEAD.

## 2B. Preview workflow and verification status — 15 December

- The generator job completed on parent commit `1e2b76f` and pushed `c2bd02f`. It ran the priority SEO tests, but the fixed staging list did not include SVKS000001 or either 29068117 page. The branch therefore retained their old HTML and could not demonstrate corrected snippets for those records.
- PR #291 now adds the three pages to the generator commit list and to the rendered-output test targets. The assertion that rejects a secondary reference labelled as “Part No.” was also corrected; its prior double-escaped regular expression did not reliably match the label.
- The current PR head’s workflow runs are marked `action_required` and have no executed jobs. The new changes are therefore pending GitHub Actions approval/maintainer action, not failed code checks.
- The previous Lighthouse step was skipped because its change classifier did not detect browser-visible performance changes. This does not count as mobile visual QA or a Lighthouse pass for this new head.

## 3. Required verification against PR #291

- [x] Capture production title, H1, meta description, canonical and robots values for all seven strategy landing pages.
- [x] Capture the same production tag fields for seven high-intent PDPs.
- [x] Confirm the sampled production canonicals are self-referencing and robots metadata is index-follow.
- [x] Record the live clipped product titles and the LF9028/WABCO reference-label mismatches as production-before-state.
- [ ] Verify the same 14 page outputs against the latest PR preview after the generated candidate has been built; the reporting connector's page-tag fields describe the public production pages, not the Cloudflare preview.
- [ ] Verify generated Product JSON-LD MPN values and separate visible reference rows in the actual candidate HTML for all seven PDPs.
- [ ] Complete a browser-based mobile visual check of the seven priority landing pages.
- [ ] After the approved consolidated release, repeat the production tag audit and compare equivalent GSC windows; do not attribute improvement to metadata before the changes are live and enough time has passed.

## 4. Evidence limitations

- The page-tag report is distinct from Search Console performance reporting and from the URL Inspection API.
- A self-canonical in page HTML does not establish Google's selected canonical.
- `index,follow` does not establish that a URL is indexed.
- This report samples seven priority landing pages and seven PDPs; it is not a full catalogue metadata crawl.
- Product snippets may be rewritten by Google. The recorded strings are the page's current meta descriptions, not a guarantee of the search-result snippet.
- Do not change public fitment, price, availability or product-reference data solely to improve title or snippet length.
