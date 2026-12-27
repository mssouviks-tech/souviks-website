# Vehicle Fitment Reference Centre — Editorial Draft

**Status:** Internal draft. Not published, indexed or assigned a final public URL.
**Source:** Souviks Consolidated SEO Growth Strategy, pages 8–10 and 13.
**Purpose:** Make existing evidence-backed vehicle applications easier to explore without creating unsupported fitment claims or thin vehicle × category pages.
**Named Souviks reviewer / contact:** Souvik Sadhu, Procurement Head. Assigned scope: public-source traceability, part-number and reference labelling, procurement/buyer-identification guidance, and catalogue-link consistency. This is not an engineering certification or a claim of manufacturer affiliation. Use publicly accessible manufacturer information first; qualify or omit any fitment claim that is not supported by the exact source.

## Proposed role

This asset should be a clear index into the existing vehicle pages and their product groups. It should not be a new unverified database or a promise that every product under a vehicle family fits every generation and variant.

**Proposed URL (not approved):** /en/vehicle-fitment-reference
**Primary destinations:** Existing vehicle pages and their verified product cards.
**Supporting destinations:** Categories, brands, relevant product pages and Request a Part.

## Draft page copy

# Commercial-Vehicle Parts by Vehicle Application

Start with the exact vehicle model or family to explore the parts currently mapped in the Souviks catalogue. Applications are shown from the available catalogue records; a vehicle name alone may not identify the required variant, engine, gearbox, axle or installation position.

Use this reference to narrow the search, then confirm the details on the product page or through a Request a Part enquiry before ordering.

### Browse a vehicle application

Choose a make and model from the existing vehicle catalogue. The available vehicle pages group recorded products by component system so that buyers can move from the vehicle to a real category or product record.

A vehicle page may contain product links for:
- Filters and fuel/water separation.
- Brakes and air-system components.
- Clutch parts and actuation.
- Bearings and driveline components.
- Suspension and steering.
- Cooling, engine and electrical components.

Only show groups that contain active products with a recorded application to that exact vehicle identifier.

### What a fitment record should tell you

Each public application record should include, where verified:
- Vehicle manufacturer.
- Exact model/variant label.
- Model year or production range, if the source gives one.
- Engine/gearbox or emission variant, if relevant and sourced.
- Axle/position and LH/RH distinction, if relevant.
- Component name and system.
- Product brand and product-page destination.
- Manufacturer/OE reference only where public disclosure is approved.
- Source and review date internally; a public update note may be shown if useful.

Do not fill missing year, engine or variant values with a broad assumption. Display only information supported by the controlled product catalogue or manufacturer/supplier documentation.

### Understand the limits of vehicle-family labels

Names such as Tata LPT, Tata Signa, Tata Prima, Tata Ace, Eicher Pro Series and Ashok Leyland 2516 can cover multiple variants or revisions. Different engines, gearboxes, axles, wheelbases, emission standards and installation positions can change the required part.

Where the catalogue evidence does not distinguish a variant, the page should say that the exact model, year, engine or position must be confirmed before ordering. Do not infer that every product in a broad model family fits every derivative.

### Verify the actual product

Open the product page and compare:
- Description and component type.
- Brand and product identity.
- Manufacturer or catalogue reference.
- Dimensions/specification, if published and verified.
- Recorded vehicle application and limitations.
- Current price/availability status.

If the supplied vehicle details do not match the recorded application, or the source record is incomplete, use Request a Part and include the vehicle details and a clear photograph. Do not substitute a near match.

### Safety-critical categories

Brakes, air systems, steering and suspension require particular care. The fitment index is not a diagnostic or repair instruction. Inspection and installation must follow the exact vehicle/component manufacturer's instructions and be performed by qualified personnel.

## Internal data model for the centre

Each displayed product-to-vehicle relationship should have a traceable evidence record, not only a free-text label. Use the internal fitment evidence template in docs/seo/fitment-evidence-template.md.

The centre should be generated from the existing product catalogue and vehicle mappings. Do not maintain a second manual fitment inventory that can drift from product records.

## Page and URL architecture

- Keep existing vehicle URLs as the primary indexable vehicle destinations.
- Link from this centre to existing vehicle pages; do not create a duplicate URL for each vehicle model.
- A component-specific vehicle collection should only receive a separate URL when unique search intent, sufficient verified product coverage and useful unique content are demonstrated.
- Search/filter parameter combinations should not be indexed by default.
- Maintain reciprocal locale alternates and self-canonicals for any approved localized page.

## Approval checklist

- [ ] Confirm public part-number/reference disclosure rules for this specific resource.
- [ ] Approve vehicle list, order and priority using actual catalogue coverage and Search Console query evidence.
- [ ] Confirm evidence standards and reviewer responsibility for product-to-vehicle applications.
- [ ] Validate variant/year/engine/axle limitations for every displayed relationship.
- [ ] Approve the page purpose and final keyword-to-URL assignment.
- [ ] Confirm original diagrams/images and permissions.
- [ ] Test links to real vehicle/product/category pages.
- [ ] Run structured-data, canonical, hreflang, sitemap, accessibility, mobile-performance and analytics checks.
- [ ] Publish only after all owner and technical approvals.
