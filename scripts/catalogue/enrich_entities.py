#!/usr/bin/env python3
"""Enrich static brand, vehicle and category pages from the catalogue master."""

# Entity records are projections of the active catalogue, not hand-maintained counts.
# Regenerate entity pages whenever catalogue mappings change.
# The post-build pass restores entity content after static generation.
# Keep generated output deterministic and bytecode-free.
# Validation treats vehicle model as the canonical display name.

from __future__ import annotations

import html
import math
import json
import re
from collections import Counter
from pathlib import Path

from product_card import product_card_html
from product_identity_suppressions import apply_product_schema_identity_suppressions
from product_page_data import find_product_page_data, replace_product_page_data

ROOT = Path(__file__).resolve().parents[2]
LANGUAGES = ("en", "hi", "bn")


def stabilize_entity_font_display(page: str, language: str) -> str:
    """Load critical English text fonts early; prevent late swaps on other locales.

    English entity pages use Inter for body copy and Poppins 700 for headings.
    Preloading the critical Latin WOFF2 resources improves the chance that those
    faces are ready for first paint. Keep font-display: optional in every locale:
    a font that misses the initial render window must not replace visible text
    later and move the hero copy, breadcrumbs or quick-navigation links.

    Hindi and Bengali pages do not preload Latin-only files because those files
    do not provide their primary scripts. The optional policy still prevents
    late mixed-script swaps when the shared stylesheet resolves.
    """
    is_english = language == "en"
    display_policy = "optional"

    def update_google_fonts_link(match: re.Match[str]) -> str:
        tag = match.group(0)
        if "https://fonts.googleapis.com/css2?" not in tag:
            return tag
        return re.sub(
            r"(&amp;|&)display=(?:swap|optional)\b",
            lambda found: found.group(1) + "display=" + display_policy,
            tag,
            flags=re.I,
        )

    page = re.sub(r"<link\b[^>]*>", update_google_fonts_link, page, flags=re.I | re.S)
    if not is_english:
        return page

    critical_preloads = (
        (
            "https://fonts.gstatic.com/s/inter/v21/"
            "UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7.woff2"
        ),
        (
            "https://fonts.gstatic.com/s/poppins/v24/"
            "pxiByp8kv8JHgFVrLCz7Z1xlFQ.woff2"
        ),
    )
    preload_markup = "".join(
        f'<link rel="preload" href="{url}" as="font" type="font/woff2" crossorigin>\n'
        for url in critical_preloads
        if f'href="{url}"' not in page
    )
    if not preload_markup:
        return page

    stylesheet = re.search(
        r'<link\b(?=[^>]*href=["\']https://fonts\.googleapis\.com/css2\?)[^>]*>',
        page,
        flags=re.I | re.S,
    )
    if stylesheet:
        page = page[:stylesheet.start()] + preload_markup + page[stylesheet.start():]
    return page

OFFICIAL_BRANDS = {
    "bosch": {"website": "https://www.bosch.in/", "country": "Germany"},
    "skf": {"website": "https://www.skf.com/", "country": "Sweden"},
    "timken": {"website": "https://www.timken.com/", "country": "United States"},
    "unominda": {"website": "https://www.unominda.com/", "country": "India"},
    "tata-genuine-parts": {"website": "https://www.customercare-cv.tatamotors.com/tata-genuine-parts/tgp-overview.aspx", "country": "India"},
    "mahle": {"website": "https://www.mahle.com/", "country": "Germany"},
    "lucas-tvs": {"website": "https://lucas-tvs.com/", "country": "India"},
    "texspin": {"website": "https://www.texspin.com/", "country": "India"},
    "setco": {"website": "https://setcoauto.com/", "country": "India"},
}

# Explicit logo overrides for catalogue brands whose asset is intentionally queued separately.
BRAND_LOGO_OVERRIDES = {
    "rxi": "/assets/images/brands/rxi.png",
    "valueparts": "/assets/images/brands/valueparts.avif?v=20261128",
}

LABELS = {
    "en": {
        "products": "Products", "categories": "Categories", "vehicles": "Vehicle applications",
        "brands": "Brands", "common": "Common replacement areas", "manufacturer": "Manufacturer",
        "country": "Country", "website": "Manufacturer website", "guidance": "Part identification guidance",
        "guidance_text": "Use the part number, vehicle model and application details when requesting a part. If the number is unclear, send a photo and the vehicle details and Souviks can help identify the closest catalogue match.",
        "vehicle_fitment_note": "For vehicle families or listings without a verified variant, year or powertrain in the catalogue, confirm the exact model, year and engine/fuel before ordering.",
        "faq": "Frequently asked questions",
        "intro_brand": "Souviks currently lists {count} active {name} products across {categories}. The catalogue links these products to the vehicle applications and replacement areas shown below.",
        "intro_vehicle": "Souviks currently lists {count} active spare parts for {name}. The catalogue coverage below shows the systems, brands and common replacement areas represented for this vehicle application.",
        "intro_category": "The {name} category currently contains {count} active commercial-vehicle spare parts. Use the category coverage below to narrow the catalogue by vehicle, brand and common replacement area.",
        "faq_brand_1": "Which {name} parts are available?", "faq_brand_2": "Which vehicles are covered by {name} products?",
        "faq_vehicle_1": "Which parts are commonly available for {name}?", "faq_vehicle_2": "Which brands are listed for {name}?",
        "faq_category_1": "What parts are included in {name}?", "faq_category_2": "Which vehicles and brands are represented in {name}?",
    },
    "hi": {
        "products": "उत्पाद", "categories": "श्रेणियाँ", "vehicles": "वाहन अनुप्रयोग", "brands": "ब्रांड",
        "common": "सामान्य रिप्लेसमेंट क्षेत्र", "manufacturer": "निर्माता", "country": "देश", "website": "निर्माता वेबसाइट",
        "guidance": "पार्ट पहचान सहायता",
        "guidance_text": "पार्ट नंबर, वाहन मॉडल और एप्लिकेशन की जानकारी दें। नंबर स्पष्ट न हो तो फोटो और वाहन विवरण भेजें; Souviks उपलब्ध कैटलॉग में सही मिलान खोजने में सहायता कर सकता है।",
        "vehicle_fitment_note": "जिन वाहन परिवारों या लिस्टिंग में सत्यापित वैरिएंट, वर्ष या पावरट्रेन उपलब्ध नहीं है, उनके लिए ऑर्डर से पहले सटीक मॉडल, वर्ष और इंजन/ईंधन की पुष्टि करें।",
        "faq": "अक्सर पूछे जाने वाले प्रश्न",
        "intro_brand": "Souviks के कैटलॉग में अभी {name} के {count} सक्रिय उत्पाद हैं, जो {categories} श्रेणियों में आते हैं। नीचे दिए गए अनुप्रयोग और रिप्लेसमेंट क्षेत्र वास्तविक कैटलॉग मैपिंग पर आधारित हैं।",
        "intro_vehicle": "Souviks के कैटलॉग में {name} के लिए अभी {count} सक्रिय स्पेयर पार्ट्स सूचीबद्ध हैं। नीचे इस वाहन के लिए उपलब्ध सिस्टम, ब्रांड और सामान्य रिप्लेसमेंट क्षेत्रों की जानकारी दी गई है।",
        "intro_category": "{name} श्रेणी में अभी {count} सक्रिय कमर्शियल-व्हीकल स्पेयर पार्ट्स हैं। नीचे वाहन, ब्रांड और सामान्य रिप्लेसमेंट क्षेत्र के अनुसार कैटलॉग कवरेज दिया गया है।",
        "faq_brand_1": "{name} के कौन से पार्ट्स उपलब्ध हैं?", "faq_brand_2": "{name} के पार्ट्स किन वाहनों के लिए सूचीबद्ध हैं?",
        "faq_vehicle_1": "{name} के लिए कौन से पार्ट्स सामान्य रूप से उपलब्ध हैं?", "faq_vehicle_2": "{name} के लिए कौन से ब्रांड सूचीबद्ध हैं?",
        "faq_category_1": "{name} में कौन से पार्ट्स शामिल हैं?", "faq_category_2": "{name} में कौन से वाहन और ब्रांड शामिल हैं?",
    },
    "bn": {
        "products": "পণ্য", "categories": "বিভাগ", "vehicles": "গাড়ির প্রয়োগ", "brands": "ব্র্যান্ড",
        "common": "সাধারণ রিপ্লেসমেন্ট এলাকা", "manufacturer": "প্রস্তুতকারক", "country": "দেশ", "website": "প্রস্তুতকারকের ওয়েবসাইট",
        "guidance": "পার্ট শনাক্তকরণ সহায়তা",
        "guidance_text": "পার্ট নম্বর, গাড়ির মডেল এবং অ্যাপ্লিকেশনের তথ্য দিন। নম্বর পরিষ্কার না হলে ছবি ও গাড়ির তথ্য পাঠান; Souviks ক্যাটালগে উপযুক্ত মিল খুঁজতে সাহায্য করতে পারে।",
        "vehicle_fitment_note": "যেসব গাড়ির পরিবার বা লিস্টিংয়ে যাচাই করা ভ্যারিয়েন্ট, বছর বা পাওয়ারট্রেন দেওয়া নেই, অর্ডারের আগে সঠিক মডেল, বছর এবং ইঞ্জিন/জ্বালানি নিশ্চিত করুন।",
        "faq": "সাধারণ জিজ্ঞাসা",
        "intro_brand": "Souviks-এর ক্যাটালগে বর্তমানে {name}-এর {count}টি সক্রিয় পণ্য রয়েছে, যা {categories} বিভাগে বিস্তৃত। নিচের গাড়ি ও রিপ্লেসমেন্ট তথ্য বাস্তব ক্যাটালগ ম্যাপিং থেকে নেওয়া।",
        "intro_vehicle": "Souviks-এর ক্যাটালগে {name}-এর জন্য বর্তমানে {count}টি সক্রিয় স্পেয়ার পার্ট রয়েছে। নিচে এই গাড়ির জন্য তালিকাভুক্ত সিস্টেম, ব্র্যান্ড ও সাধারণ রিপ্লেসমেন্ট এলাকার তথ্য দেওয়া হয়েছে।",
        "intro_category": "{name} বিভাগে বর্তমানে {count}টি সক্রিয় কমার্শিয়াল-ভেহিকল স্পেয়ার পার্ট রয়েছে। নিচে গাড়ি, ব্র্যান্ড ও সাধারণ রিপ্লেসমেন্ট এলাকার ভিত্তিতে ক্যাটালগ কভারেজ দেওয়া হয়েছে।",
        "faq_brand_1": "{name}-এর কোন পার্টগুলি পাওয়া যায়?", "faq_brand_2": "{name}-এর পার্টগুলি কোন গাড়ির জন্য তালিকাভুক্ত?",
        "faq_vehicle_1": "{name}-এর জন্য কোন পার্টগুলি সাধারণত পাওয়া যায়?", "faq_vehicle_2": "{name}-এর জন্য কোন ব্র্যান্ডগুলি তালিকাভুক্ত?",
        "faq_category_1": "{name} বিভাগে কোন পার্টগুলি রয়েছে?", "faq_category_2": "{name} বিভাগে কোন গাড়ি ও ব্র্যান্ড রয়েছে?",
    },
}

def clean(v):
    return str(v or "").strip()


def normalize_vehicle_applications(catalogue):
    """Split compound fitment labels and deduplicate vehicle values per SKU."""
    changed = 0
    for product in catalogue:
        if not isinstance(product, dict):
            continue
        raw_values = product.get("vehicles") or []
        if isinstance(raw_values, str):
            raw_values = [raw_values]
        if not isinstance(raw_values, list):
            continue

        normalized = []
        for raw_value in raw_values:
            for value in re.split(r";", clean(raw_value)):
                label = clean(value)
                if label and label not in normalized:
                    normalized.append(label)

        if normalized != raw_values:
            product["vehicles"] = normalized
            changed += 1
    return changed

def esc(v):
    return html.escape(clean(v), quote=True)

def arr_products(products, field):
    values = []
    for p in products:
        vals = p.get(field) or []
        if not isinstance(vals, list):
            vals = [vals]
        values.extend(clean(v) for v in vals if clean(v))
    return values

def prune_featured_products(item, products):
    """Keep curated featured IDs only while they remain assigned to this entity."""
    featured = item.get("featured_products")
    if not isinstance(featured, list):
        return
    valid_ids = {
        clean(product.get("id"))
        for product in products
        if clean(product.get("id"))
    }
    seen = set()
    retained = []
    for value in featured:
        product_id = clean(value)
        if product_id and product_id in valid_ids and product_id not in seen:
            retained.append(product_id)
            seen.add(product_id)
    item["featured_products"] = retained[:8]

def top(values, limit=8):
    return [x for x, _ in Counter(values).most_common(limit)]

def list_text(items, limit=7):
    vals = items[:limit]
    if not vals:
        return "—"
    return ", ".join(vals) + (" and more" if len(items) > limit else "")

def card(label, value):
    return f'<div class="entity-context-card"><span>{esc(label)}</span><strong>{esc(value)}</strong></div>'


ENTITY_ROUTE_DIRECTORIES = {
    "brand": "brands",
    "category": "categories",
    "vehicle": "vehicles",
}


def vehicle_product_count(record):
    try:
        return int(record.get("product_count") or len(record.get("products") or []))
    except (TypeError, ValueError):
        return len(record.get("products") or [])


def is_indexable_vehicle_model(record):
    return (
        isinstance(record, dict)
        and record.get("active") is not False
        and record.get("indexable") is not False
        and record.get("entity_type") != "compatibility_application"
        and vehicle_product_count(record) > 10
        and bool(clean(record.get("slug")))
    )


def build_entity_link_indexes(brands, categories, vehicles, catalogue=None):
    """Build exact-match indexes; vehicle links target only models with 11+ products."""
    indexes = {}
    records_by_kind = (
        ("brand", brands),
        ("category", categories),
        ("vehicle", vehicles),
    )
    for kind, records in records_by_kind:
        by_id = {}
        by_label = {}
        for record in records:
            if not isinstance(record, dict) or record.get("active") is False:
                continue
            entity_id = clean(record.get("id"))
            if kind == "vehicle":
                if record.get("indexable") is False or record.get("entity_type") == "compatibility_application":
                    continue
                if catalogue is not None:
                    labels = {
                        value.casefold()
                        for value in (
                            entity_id,
                            record.get("name"),
                            record.get("model"),
                            *(record.get("aliases") or []),
                        )
                        if clean(value)
                    }
                    matched = sum(
                        1
                        for product in catalogue
                        if product.get("active") is not False
                        and any(clean(value).casefold() in labels for value in (product.get("vehicles") or []))
                    )
                    if matched <= 10:
                        continue
            if entity_id:
                by_id[entity_id] = record
            labels = (record.get("name"), record.get("model"), *(record.get("aliases") or []))
            for raw_label in labels:
                label = clean(raw_label)
                if label:
                    identity_key = entity_id or f"{kind}:{label.casefold()}"
                    by_label.setdefault(label.casefold(), {})[identity_key] = record
        indexes[kind] = {
            "by_id": by_id,
            "by_label": {
                label: next(iter(matches.values()))
                for label, matches in by_label.items()
                if len(matches) == 1
            },
        }
    return indexes


def linked_entity_card(card_label, values, entity_kind, language, entity_indexes):
    """Link only catalogue relationships that resolve to one active entity record."""
    route_directory = ENTITY_ROUTE_DIRECTORIES.get(entity_kind)
    index = entity_indexes.get(entity_kind, {})
    by_id = index.get("by_id", {})
    by_label = index.get("by_label", {})
    rendered = []
    seen = set()

    for value in values or []:
        if isinstance(value, dict):
            identity = clean(value.get("id"))
            fallback_label = clean(value.get("name") or value.get("model") or identity)
        else:
            identity = clean(value)
            fallback_label = identity
        if not fallback_label:
            continue

        if isinstance(value, dict):
            # An explicit source ID is authoritative. Never silently relink a
            # stale/conflicting ID to another entity that happens to share its label.
            target = by_id.get(identity) if identity else by_label.get(fallback_label.casefold())
        else:
            target = by_id.get(identity) or by_label.get(fallback_label.casefold())

        if target is not None:
            slug = clean(target.get("slug"))
            name = clean(target.get("name") or target.get("model") or fallback_label)
            if slug and name and route_directory:
                key = (entity_kind, slug)
                if key in seen:
                    continue
                seen.add(key)
                href = f"/{language}/{route_directory}/{slug}"
                rendered.append(f'<a href="{esc(href)}">{esc(name)}</a>')
                continue

        # Keep unresolved catalogue labels visible as text; never invent a destination.
        key = ("text", fallback_label.casefold())
        if key in seen:
            continue
        seen.add(key)
        rendered.append(esc(fallback_label))

    value_html = ", ".join(rendered) if rendered else "—"
    return (
        f'<div class="entity-context-card"><span>{esc(card_label)}</span>'
        f'<strong>{value_html}</strong></div>'
    )


def render_vehicle_compatibility_buttons(values, language, indexable_vehicles):
    """Render compatibility as chips; only verified indexable models become links."""
    rendered = []
    seen = set()
    for value in values or []:
        label = clean(value)
        key = label.casefold()
        if not label or key in seen:
            continue
        seen.add(key)
        target = indexable_vehicles.get(key)
        escaped_label = esc(label)
        data_label = html.escape(label, quote=True)
        if target is not None:
            href = f"/{language}/vehicles/{clean(target.get('slug'))}"
            rendered.append(
                f'<a class="pdp-vehicle-button" data-vehicle-name="{data_label}" '
                f'href="{esc(href)}" aria-label="View {escaped_label} parts">{escaped_label}</a>'
            )
        else:
            rendered.append(
                f'<span class="pdp-vehicle-button" data-vehicle-name="{data_label}">{escaped_label}</span>'
            )
    return "".join(rendered) or (
        '<span class="pdp-vehicle-empty">Confirm vehicle application before ordering.</span>'
    )


def sync_product_compatibility_buttons(catalogue, vehicles):
    """Sync PDP vehicle labels and owner-reviewed descriptions from canonical records."""
    description_manifest_path = ROOT / "assets" / "data" / "product-description-overrides-2026-12-19.json"
    vehicle_manifest_path = ROOT / "assets" / "data" / "vehicle-compatibility-overrides-2026-12-05.json"
    try:
        description_manifest = json.loads(description_manifest_path.read_text(encoding="utf-8"))
        vehicle_manifest = json.loads(vehicle_manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Cannot read owner-approved PDP overrides: {exc}") from exc
    description_overrides = description_manifest.get("product_description_overrides")
    vehicle_overrides = vehicle_manifest.get("product_vehicle_overrides")
    if not isinstance(description_overrides, dict) or not isinstance(vehicle_overrides, dict):
        raise SystemExit("Owner-approved PDP override manifests are missing their override maps.")

    description_labels = {"en": "Description", "hi": "विवरण", "bn": "বিবরণ"}
    indexable_vehicles = {}
    for record in vehicles:
        if not is_indexable_vehicle_model(record):
            continue
        for raw_label in (record.get("model"), record.get("name"), *(record.get("aliases") or [])):
            label = clean(raw_label)
            if label:
                indexable_vehicles[label.casefold()] = record

    products_by_id = {
        clean(product.get("id")): product
        for product in catalogue
        if isinstance(product, dict) and clean(product.get("id")) and product.get("active") is not False
    }
    grid_pattern = re.compile(
        r'(<div\b(?=[^>]*class=["\'][^"\']*\bpdp-vehicle-grid\b[^"\']*["\'])[^>]*>)'
        r'.*?(</div>\s*</section>)',
        flags=re.I | re.S,
    )
    changed = 0
    for language in LANGUAGES:
        directory = ROOT / language / "products"
        if not directory.is_dir():
            continue
        for path in directory.glob("*.html"):
            page = path.read_text(encoding="utf-8")
            data_match = find_product_page_data(page)
            if not data_match:
                continue
            try:
                embedded = json.loads(data_match.group(1))
            except json.JSONDecodeError as exc:
                raise SystemExit(f"Invalid embedded product data in {path.relative_to(ROOT)}: {exc}") from exc
            product = products_by_id.get(clean(embedded.get("id")))
            if product is None:
                continue
            product_id = clean(product.get("id"))
            vehicle_values = [
                clean(value)
                for value in (product.get("vehicles") or [])
                if clean(value)
            ]
            embedded_changed = False
            reviewed_description = description_overrides.get(product_id)
            if reviewed_description is not None:
                reviewed_description = clean(reviewed_description)
                if not reviewed_description or clean(product.get("description")) != reviewed_description:
                    raise SystemExit(
                        f"Canonical description does not match the reviewed override for {product_id}."
                    )
                if embedded.get("description") != reviewed_description:
                    embedded["description"] = reviewed_description
                    embedded_changed = True
                description_label = description_labels.get(language, "Description")
                description_card = re.compile(
                    r'(<div\b[^>]*class=["\'][^"\']*\bpdp-description-card\b[^"\']*["\'][^>]*>\s*'
                    r'<h3>\s*' + re.escape(description_label) + r'\s*</h3>\s*<p>)(.*?)(</p>)',
                    flags=re.I | re.S,
                )
                updated_description, description_replacements = description_card.subn(
                    lambda match: match.group(1) + html.escape(reviewed_description, quote=False) + match.group(3),
                    page,
                    count=1,
                )
                if description_replacements != 1:
                    raise SystemExit(
                        f"Reviewed Description card not found exactly once in {language} PDP {product_id}."
                    )
            else:
                updated_description = page

            if product_id in vehicle_overrides:
                if embedded.get("vehicles") != vehicle_values:
                    embedded["vehicles"] = vehicle_values
                    embedded_changed = True

            markup = render_vehicle_compatibility_buttons(
                vehicle_values,
                language,
                indexable_vehicles,
            )
            updated, replacements = grid_pattern.subn(
                lambda match: match.group(1) + markup + match.group(2),
                updated_description,
                count=1,
            )

            # The product-page compatibility chips and metadata summary are
            # separate customer-facing surfaces. Refresh both from the same
            # canonical application list so a new family-level catalogue
            # mapping cannot be present in the vehicle page while remaining
            # absent from the PDP's visible "Compatible Vehicles" row.
            summary_fallback = {
                "en": "Confirm vehicle application",
                "hi": "वाहन अनुप्रयोग की पुष्टि करें",
                "bn": "গাড়ির প্রয়োগ নিশ্চিত করুন",
            }.get(language, "Confirm vehicle application")
            summary = ", ".join(vehicle_values) if vehicle_values else summary_fallback
            compatible_vehicle_row = re.compile(
                r"""(<div\b[^>]*class=["'][^"']*\bpdp-row\b[^"']*["'][^>]*>\s*<strong>\s*(?:Compatible Vehicles|संगत वाहन|उपयुक्त वाहन|সামঞ্জস্যপূর্ণ যানবাহন|সামঞ্জস্যপূর্ণ গাড়ি|উপযুক্ত যানবাহন|উপযুক্ত গাড়ি)\s*</strong>\s*<span>)(.*?)(</span>)""",
                flags=re.I | re.S,
            )
            updated, row_replacements = compatible_vehicle_row.subn(
                lambda match: match.group(1) + html.escape(summary, quote=False) + match.group(3),
                updated,
                count=1,
            )
            if embedded_changed:
                updated = replace_product_page_data(updated, embedded)
            if updated != page:
                path.write_text(updated, encoding="utf-8")
                changed += 1
    print(f"Rendered compatibility buttons in {changed} product pages.")


ENTITY_PRODUCT_GALLERY_PREVIEW_LIMIT = 8


def entity_product_galleries(kind, item, products, lang):
    product_groups = {}
    for product in products:
        if kind == "brand":
            group_id = clean(product.get("category_id"))
            group_name = clean(product.get("category_name") or product.get("category"))
        elif kind == "category":
            group_id = clean(product.get("subcategory_id"))
            group_name = clean(product.get("subcategory_name") or product.get("subcategory"))
        else:
            group_id = clean(product.get("category_id"))
            group_name = clean(product.get("category_name") or product.get("category"))
        if not group_id:
            continue
        group = product_groups.setdefault(group_id, {"name": group_name, "products": []})
        if not group["name"] and group_name:
            group["name"] = group_name
        group["products"].append(product)
    labels = {"en": "View All", "hi": "सभी देखें", "bn": "সব দেখুন"}
    sections = []
    item_id = clean(item.get("id"))
    priority_order = {
        group_id: index
        for index, group_id in enumerate(ENTITY_GROUP_NAV_PRIORITIES.get((kind, item_id), ()))
    }
    # Align gallery order with the existing query-informed quick navigation.
    # After explicit priorities, surface the largest catalogue groups first.
    for group_id, group_data in sorted(
        product_groups.items(),
        key=lambda entry: (
            0 if entry[0] in priority_order else 1,
            priority_order.get(entry[0], 0),
            -len(entry[1]["products"]),
            entry[1]["name"].casefold(),
            entry[0],
        ),
    ):
        group_name = group_data["name"]
        group_products = group_data["products"]
        if not group_products:
            continue
        if kind == "brand":
            query = f"brand_id={item_id}&category_id={group_id}"
            prefix = "brand"
        elif kind == "category":
            query = f"category_id={item_id}&subcategory_id={group_id}"
            prefix = "category"
        else:
            query = f"vehicles={item_id}&category_id={group_id}"
            prefix = "vehicle"
        preview_products = group_products[:ENTITY_PRODUCT_GALLERY_PREVIEW_LIMIT]
        cards = "".join(product_card_html(product, lang) for product in preview_products)
        viewport_label = (
            f"{group_name} products, showing {len(preview_products)} of {len(group_products)}"
        )
        section_id = f"{prefix}-{item_id}-{group_id}"
        sections.append(
            f'<section class="entity-product-gallery" id="{esc(section_id)}" aria-labelledby="{esc(section_id)}-title">'
            f'<div class="entity-product-gallery__header"><div><h2 id="{esc(section_id)}-title">{esc(group_name)}</h2>'
            f'<span class="entity-product-gallery__count">{len(group_products)} Products</span></div>'
            f'<a class="entity-product-gallery__view-all" href="/{lang}/products?{query}">{labels[lang]}<span aria-hidden="true"> →</span></a></div>'
            f'<div class="entity-product-gallery__viewport" tabindex="0" aria-label="{esc(viewport_label)}"><div class="entity-product-gallery__track">{cards}</div></div></section>'
        )
    return "\n".join(sections)

ENTITY_GROUP_NAV_LABELS = {
    "en": "Browse by",
    "hi": "इनके अनुसार देखें",
    "bn": "অনুযায়ী দেখুন",
}
ENTITY_GROUP_NAV_LIMIT = 8

# Search Console query evidence is used only to order real catalogue groups
# that are already rendered on each page. It never creates a product mapping,
# vehicle application or manufacturer claim.
#
# Fresh, uncached GSC page-filtered queries (21 December 2026):
# - Clutch Parts: "clutch assembly kit" (16 impressions) and
#   "clutch kit assembly" (13 impressions).
# - Suspension & Steering: "steering yoke & teeth manufacturer/supplier"
#   (48 combined impressions) and "drag link manufacturer in india" (12).
# Catalogue records place Yoke & Teeth in Slip Yoke and half-yokes in Cross
# Joint; drag-link parts are in Drag Link. Only these existing group IDs are
# promoted. Unspecified groups retain catalogue-count ordering.
#
# The 21 December 2026 GSC page/query refresh shows exact clutch-cylinder
# searches for 29067792 (12 impressions), 29068161 (4) and 29066296 (3).
# Those references map to existing TVS Girling Clutch Parts records; vehicle
# applications remain product-specific. Air System follows on catalogue
# coverage, with Brakes third.
ENTITY_GROUP_NAV_PRIORITIES = {
    ("brand", "tvs-girling"): ("clutch-parts", "air-system", "brakes"),
    # Page-filtered queries 885425092829 and 554629100109 resolve to Tata
    # Genuine Parts clutch products; 571005116302 resolves to an engine component.
    ("brand", "tata-genuine-parts"): ("clutch-parts", "engine-components", "filters", "brakes"),
    ("category", "clutch-parts"): ("clutch-assembly", "clutch-kit"),
    ("category", "suspension-steering"): ("slip-yoke", "cross-joint", "drag-link"),
}


def entity_group_navigation(kind, item, products, language):
    """Link to the strongest real product groups rendered on this entity page."""
    if kind not in {"category", "brand", "vehicle"}:
        return ""

    item_id = clean(item.get("id"))
    if not item_id:
        return ""

    prefix = {"category": "category", "brand": "brand", "vehicle": "vehicle"}[kind]
    groups = {}
    for product in products:
        if kind == "category":
            group_id = clean(product.get("subcategory_id"))
            group_name = clean(product.get("subcategory_name") or product.get("subcategory"))
        else:
            group_id = clean(product.get("category_id"))
            group_name = clean(product.get("category_name") or product.get("category"))

        # The corresponding gallery is keyed by the source group ID. Do not
        # create a quick link if the generated gallery cannot expose a target.
        if not group_id or not group_name:
            continue
        entry = groups.setdefault(group_id, {"name": group_name, "count": 0})
        if not entry["name"] and group_name:
            entry["name"] = group_name
        entry["count"] += 1

    priority_order = {
        group_id: index
        for index, group_id in enumerate(ENTITY_GROUP_NAV_PRIORITIES.get((kind, item_id), ()))
    }
    ranked = sorted(
        groups.items(),
        key=lambda pair: (
            0 if pair[0] in priority_order else 1,
            priority_order.get(pair[0], 0),
            -pair[1]["count"],
            pair[1]["name"].casefold(),
            pair[0],
        ),
    )[:ENTITY_GROUP_NAV_LIMIT]
    if not ranked:
        return ""

    links = []
    for group_id, details in ranked:
        target_id = f"{prefix}-{item_id}-{group_id}"
        links.append(
            f'<a class="entity-quick-nav__link" href="#{esc(target_id)}">'
            f'{esc(details["name"])}'
            f'<span class="entity-quick-nav__count">{details["count"]}</span></a>'
        )

    lang = language if language in ENTITY_GROUP_NAV_LABELS else "en"
    label = ENTITY_GROUP_NAV_LABELS[lang]
    return (
        f'<nav class="entity-quick-nav" aria-label="{esc(label)}">'
        f'<span class="entity-quick-nav__label">{esc(label)}</span>'
        f'{"".join(links)}</nav>'
    )


FILTERS_BRAND_NAV_LIMIT = 5
FILTERS_BRAND_NAV_PRIORITY = (
    "fleetguard",
    "leyparts",
    "tata-genuine-parts",
    "bosch",
    "mahle",
)
ENTITY_BRAND_NAV_LABELS = {
    "en": "Brands",
    "hi": "ब्रांड",
    "bn": "ব্র্যান্ড",
}


def entity_brand_navigation(kind, item, products, language, entity_indexes):
    """Link a priority filter category to active brands actually represented in its catalogue."""
    if kind != "category" or clean(item.get("id")) != "filters":
        return ""

    brand_records = entity_indexes.get("brand", {}).get("by_id", {})
    groups = {}
    for product in products:
        brand_id = clean(product.get("brand_id"))
        brand = brand_records.get(brand_id)
        if not brand_id or not isinstance(brand, dict) or brand.get("active") is False:
            continue
        slug = clean(brand.get("slug"))
        name = clean(brand.get("name") or product.get("brand_name") or product.get("brand"))
        if not slug or not name:
            continue
        entry = groups.setdefault(
            brand_id,
            {"slug": slug, "name": name, "count": 0},
        )
        entry["count"] += 1

    priority_order = {
        brand_id: index
        for index, brand_id in enumerate(FILTERS_BRAND_NAV_PRIORITY)
    }
    ranked = sorted(
        groups.items(),
        key=lambda pair: (
            0 if pair[0] in priority_order else 1,
            priority_order.get(pair[0], 0),
            -pair[1]["count"],
            pair[1]["name"].casefold(),
            pair[0],
        ),
    )[:FILTERS_BRAND_NAV_LIMIT]
    if not ranked:
        return ""

    links = []
    lang = language if language in ENTITY_BRAND_NAV_LABELS else "en"
    for _, details in ranked:
        links.append(
            f'<a class="entity-quick-nav__link" href="/{lang}/brands/{esc(details["slug"])}">'
            f'{esc(details["name"])}'
            f'<span class="entity-quick-nav__count">{details["count"]}</span></a>'
        )
    label = ENTITY_BRAND_NAV_LABELS[lang]
    return (
        f'<nav class="entity-quick-nav entity-quick-nav--brands" aria-label="{esc(label)}">'
        f'<span class="entity-quick-nav__label">{esc(label)}</span>'
        f'{"".join(links)}</nav>'
    )


ENTITY_APPLICATION_NAV_LABELS = {
    "en": "Applications",
    "hi": "वाहन अनुप्रयोग",
    "bn": "গাড়ির প্রয়োগ",
}
ENTITY_APPLICATION_NAV_LIMIT = 3
ENTITY_APPLICATION_NAV_PRIORITIES = {
    ("brand", "tata-genuine-parts"): ("tata-ace", "tata-magic", "tata-lpt"),
}


def entity_application_navigation(kind, item, products, language, entity_indexes):
    """Link a priority brand page to active, indexable vehicle pages in its records."""
    item_id = clean(item.get("id"))
    if kind != "brand" or item_id != "tata-genuine-parts":
        return ""

    vehicle_index = entity_indexes.get("vehicle", {})
    by_label = vehicle_index.get("by_label", {})
    groups = {}
    for product in products:
        raw_values = product.get("vehicles") or []
        if isinstance(raw_values, str):
            raw_values = [raw_values]
        matched_ids = set()
        for raw_value in raw_values:
            target = by_label.get(clean(raw_value).casefold())
            if not isinstance(target, dict):
                continue
            target_id = clean(target.get("id"))
            slug = clean(target.get("slug"))
            name = clean(target.get("name") or target.get("model"))
            if not target_id or not slug or not name:
                continue
            groups.setdefault(
                target_id,
                {"slug": slug, "name": name, "count": 0},
            )
            matched_ids.add(target_id)
        for target_id in matched_ids:
            groups[target_id]["count"] += 1

    priorities = ENTITY_APPLICATION_NAV_PRIORITIES.get((kind, item_id), ())
    priority_order = {vehicle_id: index for index, vehicle_id in enumerate(priorities)}
    ranked = sorted(
        groups.items(),
        key=lambda pair: (
            0 if pair[0] in priority_order else 1,
            priority_order.get(pair[0], 0),
            -pair[1]["count"],
            pair[1]["name"].casefold(),
            pair[0],
        ),
    )[:ENTITY_APPLICATION_NAV_LIMIT]
    if not ranked:
        return ""

    lang = language if language in ENTITY_APPLICATION_NAV_LABELS else "en"
    label = ENTITY_APPLICATION_NAV_LABELS[lang]
    links = [
        f'<a class="entity-quick-nav__link" href="/{lang}/vehicles/{esc(details["slug"])}">'
        f'{esc(details["name"])}'
        f'<span class="entity-quick-nav__count" title="Tata Genuine Parts records linked through recorded applications and indexed vehicle aliases">{details["count"]}</span></a>'
        for _, details in ranked
    ]
    return (
        f'<nav class="entity-quick-nav entity-quick-nav--applications" aria-label="{esc(label)}">'
        f'<span class="entity-quick-nav__label">{esc(label)}</span>'
        f'{"".join(links)}</nav>'
    )


def tata_intra_variant_labels(products):
    """Return only Intra variants explicitly named in product-level vehicle mappings."""
    found = set()
    for product in products or []:
        if not isinstance(product, dict):
            continue
        vehicle_values = product.get("vehicles") or []
        if isinstance(vehicle_values, str):
            vehicle_values = [vehicle_values]
        for value in vehicle_values:
            normalized = clean(value).casefold()
            for label in ("V10", "V20", "V30"):
                if normalized in {f"tata intra {label.casefold()}", f"tata intra {label.casefold()} bs6"}:
                    found.add(label)
    return [value for value in ("V10", "V20", "V30") if value in found]


def tata_intra_pending_spring_pin_count(products):
    """Count spring-pin records whose own application notes still require confirmation."""
    pending = 0
    for product in products or []:
        if not isinstance(product, dict):
            continue
        subcategory = clean(product.get("subcategory_name") or product.get("subcategory"))
        if subcategory.casefold() != "spring pin":
            continue
        applications = product.get("applications") or []
        if isinstance(applications, str):
            applications = [applications]
        notes = " ".join(clean(value) for value in applications).casefold()
        if "confirmation pending" in notes or "confirmation is pending" in notes:
            pending += 1
    return pending


def localized_entity_description(kind, item, products, language):
    """Return factual page-summary copy for the selected language and actual records."""
    lang = str(language or "en").strip().lower()
    if lang not in {"en", "hi", "bn"}:
        lang = "en"
    if lang == "en":
        return clean(item.get("description"))

    name = clean(item.get("name") or item.get("model"))
    count = len(products)
    categories = list_text(top(arr_products(products, "category_name"), 5), 5)
    subcategories = list_text(top(arr_products(products, "subcategory_name"), 5), 5)
    vehicles = list_text(top(arr_products(products, "vehicles"), 5), 5)

    if kind == "vehicle" and clean(item.get("id")) == "tata-intra":
        priced_count = count_priced_catalogue_products(products)
        category_summary = vehicle_category_group_summary(products, limit=4)
        variant_labels = tata_intra_variant_labels(products)
        variant_text = ", ".join(variant_labels) or "the exact Intra variant"
        pending_spring_pins = tata_intra_pending_spring_pin_count(products)
        category_count = len({
            clean(product.get("category_id") or product.get("category_name"))
            for product in products
            if clean(product.get("category_id") or product.get("category_name"))
        })
        pending_hi = (
            f"{pending_spring_pins} spring pin listing की supplier/OE फिटमेंट पुष्टि बाकी है।"
            if pending_spring_pins else ""
        )
        pending_bn = (
            f"{pending_spring_pins}টি spring pin-এর supplier/OE fitment নিশ্চিতকরণ বাকি।"
            if pending_spring_pins else ""
        )
        if lang == "hi":
            return (
                f"Souviks के कैटलॉग में {name} के {count} सक्रिय पार्ट्स {category_count} श्रेणियों में सूचीबद्ध हैं: "
                f"{category_summary}। {priced_count} की कीमत दिखाई गई है। "
                f"कुछ रिकॉर्ड Intra {variant_text} के विशिष्ट अनुप्रयोग बताते हैं; अन्य में व्यापक Intra मैपिंग है। "
                f"{pending_hi} ऑर्डर से पहले हर उत्पाद का दर्ज अनुप्रयोग, इंजन, उत्सर्जन संस्करण और आयाम जाँचें।"
            )
        return (
            f"Souviks-এর ক্যাটালগে {name}-এর {count}টি সক্রিয় পার্ট {category_count}টি বিভাগে তালিকাভুক্ত: "
            f"{category_summary}। {priced_count}টির দাম দেখানো আছে। "
            f"কিছু রেকর্ড Intra {variant_text}-এর নির্দিষ্ট প্রয়োগ দেখায়; অন্যগুলিতে বিস্তৃত Intra ম্যাপিং রয়েছে। "
            f"{pending_bn} অর্ডারের আগে প্রতিটি পণ্যের নথিভুক্ত প্রয়োগ, ইঞ্জিন, নির্গমন সংস্করণ ও মাপ যাচাই করুন।"
        )

    if kind == "vehicle" and clean(item.get("id")) == "ashok-leyland-2516":
        priced_count = count_priced_catalogue_products(products)
        category_summary = vehicle_category_group_summary(products, limit=5)
        if lang == "hi":
            return (
                f"Souviks के कैटलॉग में {name} के लिए {count} सक्रिय पार्ट्स सूचीबद्ध हैं; "
                f"{priced_count} पर कीमत दिखाई गई है। प्रमुख समूह: {category_summary}। "
                "हर पार्ट का रेफरेंस और दर्ज एप्लिकेशन जाँचें; ऑर्डर से पहले सही वेरिएंट, "
                "मॉडल वर्ष, इंजन और एक्सल/माउंटिंग स्थिति की पुष्टि करें।"
            )
        return (
            f"Souviks-এর ক্যাটালগে {name}-এর জন্য {count}টি সক্রিয় পার্ট তালিকাভুক্ত রয়েছে; "
            f"{priced_count}টির দাম দেখানো আছে। বড় বিভাগ: {category_summary}। "
            "প্রতিটি পার্টের রেফারেন্স ও নথিভুক্ত প্রয়োগ মিলিয়ে নিন; অর্ডারের আগে সঠিক "
            "ভ্যারিয়েন্ট, মডেল বছর, ইঞ্জিন ও অ্যাক্সেল/মাউন্টিং অবস্থান নিশ্চিত করুন।"
        )

    if kind == "vehicle" and clean(item.get("id")) == "tata-signa":
        priced_count = count_priced_catalogue_products(products)
        category_count = len({
            clean(product.get("category_id") or product.get("category_name"))
            for product in products
            if clean(product.get("category_id") or product.get("category_name"))
        })
        category_summary = vehicle_category_group_summary(products, limit=4)
        if lang == "hi":
            return (
                f"Souviks के कैटलॉग में Tata Signa के {count} सक्रिय स्पेयर पार्ट्स "
                f"{category_count} श्रेणियों में सूचीबद्ध हैं। {priced_count} लिस्टिंग पर कीमत दिखाई गई है। "
                f"प्रमुख समूह: {category_summary}। ऑर्डर से पहले सटीक Signa मॉडल, वर्ष, इंजन "
                "और एक्सल/माउंटिंग स्थिति की पुष्टि करें।"
            )
        return (
            f"Souviks-এর ক্যাটালগে Tata Signa-এর {count}টি সক্রিয় স্পেয়ার পার্ট "
            f"{category_count}টি বিভাগে তালিকাভুক্ত রয়েছে। {priced_count}টি লিস্টিংয়ে দাম দেখানো আছে। "
            f"প্রধান বিভাগ: {category_summary}। অর্ডারের আগে সঠিক Signa মডেল, বছর, ইঞ্জিন "
            "ও অ্যাক্সেল/মাউন্টিং অবস্থান নিশ্চিত করুন।"
        )

    if kind == "category":
        category_id = clean(item.get("id"))
        if category_id == "brakes":
            if lang == "hi":
                return (
                    f"Souviks की Brakes श्रेणी में {count} सक्रिय कमर्शियल-वाहन ब्रेक पार्ट्स सूचीबद्ध हैं: "
                    "ब्रेक लाइनिंग, ब्रेक वाल्व, ब्रेक चैंबर, ब्रेक हार्डवेयर, ब्रेक असेंबली, "
                    "ब्रेक ड्रम, ब्रेक होज़, स्लैक एडजस्टर और एक्टुएटर। ऑर्डर से पहले सटीक "
                    "पार्ट नंबर, एक्सल और ब्रेक कॉन्फ़िगरेशन मिलाएँ।"
                )
            return (
                f"Souviks-এর Brakes বিভাগে {count}টি সক্রিয় বাণিজ্যিক-যানের ব্রেক পার্ট তালিকাভুক্ত: "
                "ব্রেক লাইনিং, ব্রেক ভালভ, ব্রেক চেম্বার, ব্রেক হার্ডওয়্যার, ব্রেক অ্যাসেম্বলি, "
                "ব্রেক ড্রাম, ব্রেক হোস, স্ল্যাক অ্যাডজাস্টার ও অ্যাকচুয়েটর। অর্ডারের আগে সঠিক "
                "পার্ট নম্বর, অ্যাক্সেল ও ব্রেক কনফিগারেশন মিলিয়ে নিন।"
            )
        if category_id == "bearings":
            if lang == "hi":
                return (
                    f"Souviks की Bearings श्रेणी में {count} सक्रिय कमर्शियल-वाहन बेयरिंग पार्ट्स सूचीबद्ध हैं: "
                    "किंगपिन, टेपर रोलर, सेंटर और क्लच रिलीज़ बेयरिंग। ऑर्डर से पहले पार्ट नंबर, "
                    "आयाम और असेंबली की स्थिति मिलाएँ।"
                )
            return (
                f"Souviks-এর Bearings বিভাগে {count}টি সক্রিয় বাণিজ্যিক-যানের বেয়ারিং পার্ট তালিকাভুক্ত: "
                "কিংপিন, টেপার রোলার, সেন্টার ও ক্লাচ রিলিজ বেয়ারিং। অর্ডারের আগে পার্ট নম্বর, "
                "মাপ ও অ্যাসেম্বলি অবস্থান মিলিয়ে নিন।"
            )
        if category_id == "clutch-parts":
            if lang == "hi":
                return (
                    f"Souviks की Clutch Parts श्रेणी में {count} सक्रिय कमर्शियल-वाहन क्लच पार्ट्स सूचीबद्ध हैं: "
                    "क्लच मास्टर सिलेंडर, क्लच रिलीज़ बेयरिंग, क्लच प्लेट, क्लच कवर, क्लच किट और क्लच असेंबली। "
                    "ऑर्डर से पहले पार्ट नंबर और दर्ज वाहन/इंजन एप्लिकेशन मिलाएँ।"
                )
            return (
                f"Souviks-এর Clutch Parts বিভাগে {count}টি সক্রিয় বাণিজ্যিক-যানের ক্লাচ পার্ট তালিকাভুক্ত: "
                "ক্লাচ মাস্টার সিলিন্ডার, ক্লাচ রিলিজ বেয়ারিং, ক্লাচ প্লেট, ক্লাচ কভার, ক্লাচ কিট ও ক্লাচ অ্যাসেম্বলি। "
                "অর্ডারের আগে পার্ট নম্বর ও নথিভুক্ত গাড়ি/ইঞ্জিনের প্রয়োগ মিলিয়ে নিন।"
            )

        if lang == "hi":
            return (
                f"Souviks की {name} श्रेणी में {count} सक्रिय वाणिज्यिक-वाहन स्पेयर पार्ट्स सूचीबद्ध हैं। "
                f"उपश्रेणियों में {subcategories or 'संबंधित रिप्लेसमेंट पार्ट्स'} शामिल हैं। "
                "सही पार्ट पहचानने के लिए पार्ट नंबर, वाहन मॉडल और उपयोग की जानकारी मिलाएँ।"
            )
        return (
            f"Souviks-এর {name} বিভাগে {count}টি সক্রিয় বাণিজ্যিক-যানবাহনের স্পেয়ার পার্ট তালিকাভুক্ত রয়েছে। "
            f"উপ-বিভাগগুলির মধ্যে {subcategories or 'সংশ্লিষ্ট রিপ্লেসমেন্ট পার্ট'} রয়েছে। "
            "সঠিক পার্ট শনাক্ত করতে পার্ট নম্বর, গাড়ির মডেল এবং ব্যবহারের তথ্য মিলিয়ে নিন।"
        )

    if kind == "brand":
        if lang == "hi":
            return (
                f"Souviks के कैटलॉग में {name} के {count} सक्रिय वाणिज्यिक-वाहन पार्ट्स सूचीबद्ध हैं। "
                f"ये {categories or 'विभिन्न पार्ट श्रेणियों'} और {vehicles or 'वाणिज्यिक-वाहन अनुप्रयोगों'} से जुड़े हैं। "
                "ऑर्डर से पहले पार्ट नंबर और वाहन/इंजन का विवरण मिलाएँ।"
            )
        return (
            f"Souviks-এর ক্যাটালগে {name}-এর {count}টি সক্রিয় বাণিজ্যিক-যানবাহনের পার্ট তালিকাভুক্ত রয়েছে। "
            f"এগুলি {categories or 'বিভিন্ন পার্ট বিভাগ'} এবং {vehicles or 'বাণিজ্যিক-যানবাহনের প্রয়োগের'} সঙ্গে যুক্ত। "
            "অর্ডারের আগে পার্ট নম্বর ও গাড়ি/ইঞ্জিনের বিবরণ মিলিয়ে নিন।"
        )

    if lang == "hi":
        return (
            f"Souviks के कैटलॉग में {name} के लिए {count} सक्रिय स्पेयर पार्ट्स सूचीबद्ध हैं। "
            f"इनमें {categories or 'विभिन्न पार्ट श्रेणियों'} के पार्ट शामिल हैं। "
            "ऑर्डर से पहले सही मॉडल/वेरिएंट, वर्ष, इंजन और जहाँ लागू हो एक्सल/पोज़िशन की पुष्टि करें।"
            + (
                " Tata Ace, Tata Ace HT / HT Diesel, Tata Ace Mega और Tata Super Ace कैटलॉग में अलग-अलग अनुप्रयोगों के रूप में दर्ज हैं; कुछ पार्ट्स एक से अधिक अनुप्रयोगों के लिए सूचीबद्ध हैं। ऑर्डर से पहले सूचीबद्ध अनुप्रयोग की पुष्टि करें।"
                if clean(item.get("id")) == "tata-ace" else ""
            )
        )
    return (
        f"Souviks-এর ক্যাটালগে {name}-এর জন্য {count}টি সক্রিয় স্পেয়ার পার্ট তালিকাভুক্ত রয়েছে। "
        f"এর মধ্যে {categories or 'বিভিন্ন পার্ট বিভাগের'} পণ্য রয়েছে। "
        "অর্ডারের আগে সঠিক মডেল/ভ্যারিয়েন্ট, বছর, ইঞ্জিন এবং প্রযোজ্য হলে অ্যাক্সেল/অবস্থান নিশ্চিত করুন।"
        + (
            " ক্যাটালগে Tata Ace, Tata Ace HT / HT Diesel, Tata Ace Mega এবং Tata Super Ace আলাদা গাড়ির প্রয়োগ হিসেবে নথিভুক্ত; কিছু পার্ট একাধিক প্রয়োগের জন্য তালিকাভুক্ত। অর্ডারের আগে তালিকাভুক্ত প্রয়োগ নিশ্চিত করুন।"
            if clean(item.get("id")) == "tata-ace" else ""
        )
    )


def context_section(kind, item, products, lang, entity_indexes):
    L = LABELS[lang]
    name = clean(item.get("name") or item.get("model"))
    subs = top(arr_products(products, "subcategory_name"), 8)
    brands = top(arr_products(products, "brand_name"), 8)
    vehicles = top(arr_products(products, "vehicles"), 8)
    if kind == "brand":
        intro = L["intro_brand"].format(
            name=name,
            count=len(products),
            categories=list_text(top(arr_products(products, "category_name"), 8), 5),
        )
        category_values = [
            {"id": clean(product.get("category_id")), "name": clean(product.get("category_name") or product.get("category"))}
            for product in products
            if clean(product.get("category_id")) or clean(product.get("category_name") or product.get("category"))
        ]
        rows = [
            card(L["products"], str(len(products))),
            linked_entity_card(L["categories"], category_values, "category", lang, entity_indexes),
            linked_entity_card(L["vehicles"], arr_products(products, "vehicles"), "vehicle", lang, entity_indexes),
            card(L["common"], list_text(subs, 5)),
        ]
        if clean(item.get("website")):
            rows.append(f'<div class="entity-context-card"><span>{esc(L["website"])}</span><strong><a href="{esc(item["website"])}" target="_blank" rel="noopener noreferrer">{esc(item["website"])}</a></strong></div>')
        if clean(item.get("country")):
            rows.append(card(L["country"], item["country"]))
        if lang == "hi":
            faq = [
                (L["faq_brand_1"].format(name=name), f"Souviks के कैटलॉग में {name} के {len(products)} सक्रिय उत्पाद हैं। इन्हें इस पृष्ठ पर दिखाई गई श्रेणियों में व्यवस्थित किया गया है।"),
                (L["faq_brand_2"].format(name=name), f"कैटलॉग में {name} के उत्पाद {list_text(top(arr_products(products, 'category_name'), 8), 8)} श्रेणियों और {list_text(vehicles, 8)} वाहन अनुप्रयोगों से जुड़े हैं।"),
            ]
        elif lang == "bn":
            faq = [
                (L["faq_brand_1"].format(name=name), f"Souviks-এর ক্যাটালগে {name}-এর {len(products)}টি সক্রিয় পণ্য রয়েছে। এই পৃষ্ঠায় দেখানো বিভাগ অনুযায়ী পণ্যগুলি সাজানো হয়েছে।"),
                (L["faq_brand_2"].format(name=name), f"ক্যাটালগে {name}-এর পণ্য {list_text(top(arr_products(products, 'category_name'), 8), 8)} বিভাগ এবং {list_text(vehicles, 8)} গাড়ির প্রয়োগের সঙ্গে যুক্ত।"),
            ]
        else:
            faq = [(L["faq_brand_1"].format(name=name), f"{name} currently has {len(products)} active products in the Souviks catalogue, grouped by the categories shown on this page."),
                   (L["faq_brand_2"].format(name=name), f"The current catalogue maps {name} products to {list_text(vehicles, 8)}.")]
    elif kind == "vehicle":
        intro = L["intro_vehicle"].format(name=name, count=len(products))
        manufacturer = clean((item.get("manufacturer") or {}).get("name")) or clean(name.split()[0])
        rows = [
            card(L["products"], str(len(products))),
            card(L["manufacturer"], manufacturer),
            linked_entity_card(L["categories"], item.get("categories") or [], "category", lang, entity_indexes),
            linked_entity_card(L["brands"], item.get("brands") or [], "brand", lang, entity_indexes),
            card(L["common"], list_text(subs, 5)),
        ]
        if lang == "hi":
            faq = [
                (L["faq_vehicle_1"].format(name=name), f"{name} के लिए कैटलॉग में {list_text(subs, 8)} जैसे पार्ट समूह सूचीबद्ध हैं।"),
                (L["faq_vehicle_2"].format(name=name), f"इस वाहन अनुप्रयोग के लिए कैटलॉग में {list_text(brands, 8)} ब्रांड सूचीबद्ध हैं।"),
            ]
        elif lang == "bn":
            faq = [
                (L["faq_vehicle_1"].format(name=name), f"{name}-এর জন্য ক্যাটালগে {list_text(subs, 8)}-এর মতো পার্টের বিভাগ তালিকাভুক্ত রয়েছে।"),
                (L["faq_vehicle_2"].format(name=name), f"এই গাড়ির প্রয়োগের জন্য ক্যাটালগে {list_text(brands, 8)} ব্র্যান্ড তালিকাভুক্ত রয়েছে।"),
            ]
        else:
            faq = [(L["faq_vehicle_1"].format(name=name), f"Common catalogue areas for {name} include {list_text(subs, 8)}."),
                   (L["faq_vehicle_2"].format(name=name), f"The current catalogue lists {list_text(brands, 8)} for this vehicle application.")]
    else:
        intro = L["intro_category"].format(name=name, count=len(products))
        brand_values = [
            {"id": clean(product.get("brand_id")), "name": clean(product.get("brand_name") or product.get("brand"))}
            for product in products
            if clean(product.get("brand_id")) or clean(product.get("brand_name") or product.get("brand"))
        ]
        rows = [
            card(L["products"], str(len(products))),
            linked_entity_card(L["brands"], brand_values, "brand", lang, entity_indexes),
            linked_entity_card(L["vehicles"], arr_products(products, "vehicles"), "vehicle", lang, entity_indexes),
            card(L["common"], list_text(subs, 6)),
        ]
        if lang == "hi":
            faq = [
                (L["faq_category_1"].format(name=name), f"{name} कैटलॉग में {list_text(subs, 8)} जैसी उपश्रेणियाँ शामिल हैं।"),
                (L["faq_category_2"].format(name=name), f"कैटलॉग में {list_text(vehicles, 8)} वाहन अनुप्रयोग और {list_text(brands, 8)} जैसे ब्रांड दर्ज हैं।"),
            ]
        elif lang == "bn":
            faq = [
                (L["faq_category_1"].format(name=name), f"{name} ক্যাটালগে {list_text(subs, 8)}-এর মতো উপ-বিভাগ রয়েছে।"),
                (L["faq_category_2"].format(name=name), f"ক্যাটালগে {list_text(vehicles, 8)} গাড়ির প্রয়োগ এবং {list_text(brands, 8)}-এর মতো ব্র্যান্ড তালিকাভুক্ত রয়েছে।"),
            ]
        else:
            faq = [(L["faq_category_1"].format(name=name), f"The current {name} catalogue includes {list_text(subs, 8)}."),
                   (L["faq_category_2"].format(name=name), f"Current catalogue coverage includes {list_text(vehicles, 8)} and brands such as {list_text(brands, 8)}.")]
    faq_html = "".join(f'<details class="entity-faq-item"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faq)
    return f'''
<section class="entity-context section-spacing">
  <div class="container">
    <div class="section-heading">
      <span class="section-tag">{esc(L["categories"] if kind == "brand" else L["common"])}</span>
      <h2>{esc(name + (" कैटलॉग जानकारी" if lang == "hi" else " ক্যাটালগ তথ্য" if lang == "bn" else " catalogue context"))}</h2>
      <p>{esc(intro)}</p>
    </div>
    <div class="entity-context-grid">{"".join(rows)}</div>
    <div class="entity-guidance"><h3>{esc(L["guidance"])}</h3><p>{esc(L["guidance_text"])}</p>{"<p>" + esc(L["vehicle_fitment_note"]) + "</p>" if kind == "vehicle" else ""}</div>
    <div class="entity-faq"><h3>{esc(L["faq"])}</h3>{faq_html}</div>
  </div>
</section>
'''

def count_priced_catalogue_products(products):
    """Count active catalogue records with a positive displayed selling price."""
    count = 0
    for product in products or []:
        raw_price = product.get("selling_price") if isinstance(product, dict) else None
        try:
            price = float(raw_price)
        except (TypeError, ValueError):
            continue
        if math.isfinite(price) and price > 0:
            count += 1
    return count


def vehicle_category_group_summary(products, limit=4):
    """Return the largest named vehicle product groups with their real SKU counts."""
    counts = Counter(
        clean(product.get("category_name") or product.get("category"))
        for product in products or []
        if isinstance(product, dict)
        and clean(product.get("category_name") or product.get("category"))
    )
    ranked = sorted(counts.items(), key=lambda item: (-item[1], item[0].casefold()))
    return ", ".join(f"{name} ({count})" for name, count in ranked[:limit])


def vehicle_hero_description(vehicle_id, product_count, category_count, fallback, products=None):
    """Apply evidence-backed first-screen copy to selected vehicle landing pages."""
    vehicle_key = clean(vehicle_id)
    rows = [product for product in (products or []) if isinstance(product, dict)]
    if vehicle_key == "ashok-leyland-2516":
        if not rows:
            return clean(fallback)
        priced_count = count_priced_catalogue_products(rows)
        category_summary = vehicle_category_group_summary(rows, limit=5)
        if not category_summary:
            category_summary = "the recorded vehicle-component groups"
        return (
            f"Souviks maps {int(product_count)} active catalogue listings to Ashok Leyland 2516 "
            f"across {int(category_count)} categories. Prices are displayed on {priced_count} "
            f"listings. The largest groups are {category_summary}. Check each listing's part "
            "reference and recorded application; confirm the exact 2516 variant, model year, "
            "engine and axle or mounting position before ordering."
        )
    if vehicle_key == "tata-intra":
        if not rows:
            return clean(fallback)
        priced_count = count_priced_catalogue_products(rows)
        category_summary = vehicle_category_group_summary(rows, limit=4)
        variant_names = [
            f"Tata Intra {label}" for label in tata_intra_variant_labels(rows)
        ]
        variant_summary = ", ".join(variant_names) or "the exact Intra variant"
        pending_spring_pins = tata_intra_pending_spring_pin_count(rows)
        pending_note = (
            " One spring-pin listing still requires supplier/OE fitment confirmation."
            if pending_spring_pins == 1
            else (
                f" {pending_spring_pins} spring-pin listings still require supplier/OE fitment confirmation."
                if pending_spring_pins > 1 else ""
            )
        )
        return (
            f"Souviks lists {int(product_count)} active Tata Intra spare-parts listings across "
            f"{int(category_count)} categories: {category_summary}. Prices are displayed on "
            f"{priced_count} listings. Specific product records identify {variant_summary} "
            "applications; other listings retain a broader Intra mapping."
            f"{pending_note} Check each product's recorded application, engine, emission version "
            "and component dimensions before ordering."
        )
    if vehicle_key == "tata-lpt":
        if not rows:
            return clean(fallback)
        category_summary = vehicle_category_group_summary(rows, limit=5)
        if not category_summary:
            category_summary = "the recorded vehicle-component groups"
        return (
            f"Souviks lists {int(product_count)} active spare parts mapped to Tata LPT across "
            f"{int(category_count)} catalogue categories. The largest groups are "
            f"{category_summary}. Check each listing's part reference and recorded application. "
            "Before ordering, share the exact LPT series or model, vehicle year, engine and axle "
            "or mounting position so fitment can be confirmed."
        )
    if vehicle_key == "tata-ace":
        if not rows:
            return clean(fallback)
        priced_count = count_priced_catalogue_products(rows)
        category_summary = vehicle_category_group_summary(rows, limit=5)
        if not category_summary:
            category_summary = "the recorded vehicle-component groups"

        references = {}
        for product in rows:
            values = [
                product.get("part_number"),
                product.get("manufacturer_part_number"),
                *(product.get("manufacturer_part_numbers") or []),
                *(product.get("alternate_part_numbers") or []),
                *(product.get("oem_numbers") or []),
                *(product.get("cross_references") or []),
            ]
            for value in values:
                normalized = re.sub(r"[^a-z0-9]", "", clean(value).casefold())
                if normalized:
                    references[normalized] = product

        reference_notes = []
        cross = references.get("kf5110")
        cross_apps = {clean(value).casefold() for value in (cross.get("vehicles") or [])} if cross else set()
        if cross and "tata ace" in cross_apps:
            reference_notes.append("KFL I.J. Cross (KF5110) is recorded for Tata Ace.")

        clutch = references.get("885425092829")
        clutch_apps = {clean(value).casefold() for value in (clutch.get("vehicles") or [])} if clutch else set()
        if clutch and {"tata ace", "tata magic"}.issubset(clutch_apps):
            reference_notes.append(
                "Tata Genuine Parts clutch set (885425092829) is recorded for Tata Ace and Tata Magic."
            )

        reference_summary = " ".join(reference_notes)
        if reference_summary:
            reference_summary = f" {reference_summary}"
        return (
            f"Souviks lists {int(product_count)} active Tata Ace spare parts across "
            f"{int(category_count)} catalogue categories. Prices are displayed on "
            f"{priced_count} listings. The largest groups are {category_summary}."
            f"{reference_summary} The catalogue records Ace-family applications separately, "
            "including Ace Gold, Ace HT / HT Diesel, Ace XL, Ace Zip, Ace Mega and Super Ace. "
            "Before ordering, confirm the exact variant, model year and engine, and check each "
            "product's recorded application rather than assuming interchangeability."
        )
    if vehicle_key != "tata-signa":
        return clean(fallback)
    priced_count = count_priced_catalogue_products(rows)
    quote_count = max(0, int(product_count) - priced_count)
    category_summary = vehicle_category_group_summary(rows)
    if not category_summary:
        category_summary = "the recorded vehicle-component groups"
    if not rows:
        return (
            f"Souviks lists {int(product_count)} active Tata Signa spare parts across "
            f"{int(category_count)} catalogue categories. Browse products by component system "
            "and check each listing's reference and recorded application. For fitment, share "
            "the exact Signa variant, model year, engine and axle or mounting position."
        )
    return (
        f"Souviks lists {int(product_count)} active Tata Signa spare parts across "
        f"{int(category_count)} catalogue categories. Prices are displayed on {priced_count} "
        f"listings; {quote_count} currently require a quotation. The largest groups are "
        f"{category_summary}. Check each listing's part reference and recorded application. "
        "Before ordering, share the exact Signa variant, model year, engine and axle or "
        "mounting position so fitment can be confirmed."
    )


CATEGORY_HERO_COPY = {
    "brakes": {
        "verified_count": 440,
        "description": (
            "Souviks lists {count} active commercial-vehicle brake parts, including brake linings, "
            "brake valves, brake chambers, brake hardware, brake assemblies, brake drums, "
            "brake hoses, slack adjusters and actuators. Confirm the exact part number, axle "
            "and brake configuration before ordering."
        ),
        "short_description": (
            "Commercial-vehicle brake parts: {count} active listings across brake linings, "
            "brake valves, chambers, drums and actuators."
        ),
    },
    "bearings": {
        "verified_count": 161,
        "description": (
            "Souviks lists {count} active commercial-vehicle bearing parts, including kingpin "
            "bearings, taper roller bearings, center bearings and clutch release bearings. "
            "Compare the bearing reference, dimensions and assembly position with the original "
            "before ordering."
        ),
        "short_description": (
            "Commercial-vehicle bearings: {count} active parts across kingpin, taper roller, "
            "center and clutch release bearing groups."
        ),
    },
    "clutch-parts": {
        "verified_count": 83,
        "description": (
            "Souviks lists {count} active commercial-vehicle clutch parts, including clutch master cylinders, "
            "clutch release bearings, clutch plates, covers, kits and assemblies. Confirm the part reference "
            "and recorded vehicle/engine application before ordering."
        ),
        "short_description": (
            "Commercial-vehicle clutch parts: {count} active listings across master cylinders, release bearings, "
            "plates, covers, kits and assemblies."
        ),
    },
    "filters": {
        "verified_count": 280,
        "description": (
            "Souviks lists {count} active commercial-vehicle filter parts. Browse air, coolant, "
            "fuel, hydraulic and oil filters, filter elements, heads, housings and fuel-water "
            "separators. Confirm the reference, engine and exact vehicle application before ordering."
        ),
        "short_description": (
            "Commercial-vehicle filters: {count} active parts across air, fuel, oil, coolant "
            "and hydraulic filter groups."
        ),
    },
    "suspension-steering": {
        "verified_count": 588,
        "description": (
            "Souviks lists {count} active truck suspension and steering parts, including leaf "
            "springs, spring pins, tie-rod ends, drag links, king-pin kits, U-bolts, cross-joint "
            "components such as cross holders and half-yokes, slip yokes and drive-flange teeth. "
            "Confirm the exact vehicle, axle position, dimensions and part reference before ordering."
        ),
        "short_description": (
            "Truck suspension and steering: {count} active parts across leaf springs, spring pins, "
            "tie-rod ends, drag links, cross-joint components such as cross holders and half-yokes, "
            "slip yokes and drive-flange teeth."
        ),
    },
}


def category_hero_description(category_id, product_count, fallback):
    """Use query-informed hero copy only while the reviewed catalogue count still matches."""
    copy = CATEGORY_HERO_COPY.get(clean(category_id))
    if not copy:
        return clean(fallback)
    try:
        count = int(product_count)
    except (TypeError, ValueError):
        return clean(fallback)
    if count != copy["verified_count"]:
        return clean(fallback)
    return copy["description"].format(count=count)


def category_short_description(category_id, product_count, fallback):
    """Return evidence-reviewed summaries only while their catalogue count remains current."""
    copy = CATEGORY_HERO_COPY.get(clean(category_id))
    if not copy:
        return clean(fallback)
    try:
        count = int(product_count)
    except (TypeError, ValueError):
        return clean(fallback)
    if count != copy["verified_count"]:
        return clean(fallback)
    return copy["short_description"].format(count=count)


def brand_page_title(name, language):
    """Return a localized, descriptive brand-page title under the 70-character review cap."""
    brand = clean(name)
    lang = str(language or "en").strip().lower()
    if brand.casefold() == "tata genuine parts" and lang == "en":
        return "Tata Genuine Parts for Commercial Vehicles | Souviks"
    if brand.casefold() == "tvs girling" and lang == "en":
        return "TVS Girling Parts Catalogue | Souviks"
    descriptors = {
        "en": "Commercial Vehicle Parts",
        "hi": "ट्रक स्पेयर पार्ट्स",
        "bn": "ট্রাক স্পেয়ার পার্টস",
    }
    descriptor = descriptors.get(language, descriptors["en"])
    title = f"{brand} {descriptor} | Souviks".strip()
    if len(title) <= 70:
        return title
    # Keep the full brand name where possible, shorten the descriptor before
    # ever truncating the brand identifier.
    compact = {
        "en": "Truck Parts",
        "hi": "ट्रक पार्ट्स",
        "bn": "ট্রাক পার্টস",
    }.get(language, "Truck Parts")
    title = f"{brand} {compact} | Souviks".strip()
    if len(title) <= 70:
        return title
    brand_budget = max(1, 70 - len(f" {compact} | Souviks"))
    return f"{brand[:brand_budget].rstrip()} {compact} | Souviks"


def vehicle_page_title(name, language):
    """Return a localized vehicle spare-parts title while preserving the model name."""
    vehicle = clean(name)
    lang = str(language or "en").strip().lower()
    if lang not in {"en", "hi", "bn"}:
        lang = "en"
    if vehicle.casefold() == "tata signa" and lang == "en":
        return "Tata Signa Spare Parts Catalogue | Souviks"
    if vehicle.casefold() == "tata ace" and lang == "en":
        return "Tata Ace Spare Parts Catalogue | Souviks"

    descriptors = {
        "en": ("Spare Parts", "Parts"),
        "hi": ("स्पेयर पार्ट्स", "पार्ट्स"),
        "bn": ("স্পেয়ার পার্টস", "পার্টস"),
    }
    full_descriptor, compact_descriptor = descriptors[lang]
    title = f"{vehicle} {full_descriptor} | Souviks".strip()
    if len(title) <= 70:
        return title

    title = f"{vehicle} {compact_descriptor} | Souviks".strip()
    if len(title) <= 70:
        return title

    suffix = f" {compact_descriptor} | Souviks"
    vehicle_budget = max(1, 70 - len(suffix))
    return f"{vehicle[:vehicle_budget].rstrip()}{suffix}"


# Reviewed localized category document/social titles. These affect only the
# <title>, Open Graph, Twitter and CollectionPage.name values; category H1s
# and buyer-facing copy remain separately authored and unchanged.
LOCALIZED_CATEGORY_TITLES = {
    "air-system": {
        "hi": "ट्रक एयर सिस्टम पार्ट्स | Souviks",
        "bn": "ট্রাক এয়ার সিস্টেম পার্টস | Souviks",
    },
    "bearings": {
        "hi": "कमर्शियल वाहन बेयरिंग्स | Souviks",
        "bn": "কমার্শিয়াল গাড়ির বেয়ারিংস | Souviks",
    },
    "brakes": {
        "hi": "ट्रक और बस ब्रेक पार्ट्स | Souviks",
        "bn": "ট্রাক ও বাসের ব্রেক পার্টস | Souviks",
    },
    "clutch-parts": {
        "hi": "ट्रक क्लच पार्ट्स | Souviks",
        "bn": "ট্রাক ক্লাচ পার্টস | Souviks",
    },
    "cooling-pump": {
        "hi": "कूलिंग पंप पार्ट्स | Souviks",
        "bn": "কুলিং পাম্প পার্টস | Souviks",
    },
    "cooling-system": {
        "hi": "कूलिंग सिस्टम पार्ट्स | Souviks",
        "bn": "কুলিং সিস্টেম পার্টস | Souviks",
    },
    "electricals": {
        "hi": "कमर्शियल वाहन इलेक्ट्रिकल पार्ट्स | Souviks",
        "bn": "কমার্শিয়াল গাড়ির ইলেকট্রিক্যাল পার্টস | Souviks",
    },
    "engine-components": {
        "hi": "कमर्शियल वाहन इंजन पार्ट्स | Souviks",
        "bn": "কমার্শিয়াল গাড়ির ইঞ্জিন পার্টস | Souviks",
    },
    "fasteners-hardware": {
        "hi": "ट्रक फास्टनर और हार्डवेयर | Souviks",
        "bn": "ট্রাক ফাস্টেনার ও হার্ডওয়্যার | Souviks",
    },
    "filters": {
        "hi": "कमर्शियल वाहन फ़िल्टर पार्ट्स | Souviks",
        "bn": "কমার্শিয়াল গাড়ির ফিল্টার পার্টস | Souviks",
    },
    "lubricants": {
        "hi": "कमर्शियल वाहन लुब्रिकेंट्स | Souviks",
        "bn": "কমার্শিয়াল গাড়ির লুব্রিকেন্টস | Souviks",
    },
    "rubber-parts": {
        "hi": "कमर्शियल वाहन रबर पार्ट्स | Souviks",
        "bn": "কমার্শিয়াল গাড়ির রাবার পার্টস | Souviks",
    },
    "suspension-steering": {
        "hi": "ट्रक सस्पेंशन और स्टीयरिंग पार्ट्स | Souviks",
        "bn": "ট্রাক সাসপেনশন ও স্টিয়ারিং পার্টস | Souviks",
    },
}


def category_page_title(item, language):
    """Return the approved English title or a reviewed Hindi/Bengali category title."""
    lang = str(language or "").strip().lower()
    category_id = clean(item.get("id"))

    if lang in {"hi", "bn"}:
        title = clean(LOCALIZED_CATEGORY_TITLES.get(category_id, {}).get(lang))
        if title and len(title) > 70:
            raise ValueError(
                f"Localized category SEO title for {category_id!r}/{lang} exceeds 70 characters."
            )
        return title

    if lang != "en":
        return ""

    seo = item.get("seo") if isinstance(item.get("seo"), dict) else {}
    if seo.get("apply_title_to_page") is not True:
        return ""

    title = clean(seo.get("title"))
    if not title:
        return ""
    if len(title) > 70:
        raise ValueError(
            f"Category SEO title for {category_id!r} exceeds 70 characters."
        )
    return title


def category_page_h1(item, language):
    """Return an explicitly approved English category H1."""
    if str(language or "").strip().lower() != "en":
        return ""
    seo = item.get("seo") if isinstance(item.get("seo"), dict) else {}
    if seo.get("apply_h1_to_page") is not True:
        return ""
    heading = clean(seo.get("h1"))
    if not heading:
        return ""
    if len(heading) > 80:
        raise ValueError(
            f"Category H1 for {clean(item.get('id'))!r} exceeds 80 characters."
        )
    return heading


def update_category_h1(page, heading):
    """Update exactly one category H1 without changing generated content around it."""
    escaped = html.escape(clean(heading), quote=False)
    page, replacements = re.subn(
        r'(<div class="category-info">\s*<h1>).*?(</h1>)',
        lambda match: match.group(1) + escaped + match.group(2),
        page,
        count=1,
        flags=re.I | re.S,
    )
    if replacements != 1:
        raise ValueError("Expected exactly one category-info H1.")
    return page


def update_page_title(page, title):
    """Keep the document title and social preview titles in sync."""
    escaped = html.escape(clean(title), quote=False)
    page, replacements = re.subn(
        r"(<title\b[^>]*>).*?(</title\s*>)",
        lambda match: match.group(1) + "\n        " + escaped + "\n    " + match.group(2),
        page,
        count=1,
        flags=re.I | re.S,
    )
    if replacements != 1:
        raise ValueError("Expected exactly one document <title> element on entity page.")
    for pattern in (
        r"(<meta\s+property=[\"']og:title[\"']\s+content=[\"'])[^\"']*([\"'])",
        r"(<meta\s+name=[\"']twitter:title[\"']\s+content=[\"'])[^\"']*([\"'])",
    ):
        page, count = re.subn(
            pattern,
            lambda match: match.group(1) + escaped + match.group(2),
            page,
            count=1,
            flags=re.I,
        )
        if count != 1:
            raise ValueError("Expected exactly one matching social title metadata tag.")
    return page


def update_priority_vehicle_hero_image(page, item):
    """Use the canonical 400x300 source image as an eager LCP candidate on priority vehicle pages."""
    item_id = clean(item.get("id"))
    if item_id not in {"tata-signa", "tata-lpt", "tata-ace"}:
        return page

    image = clean(item.get("image"))
    dimensions = item.get("image_dimensions")
    if not image or not isinstance(dimensions, (list, tuple)) or len(dimensions) != 2:
        raise ValueError(f"Priority vehicle {item_id} is missing its canonical hero image dimensions.")

    try:
        width, height = (int(dimensions[0]), int(dimensions[1]))
    except (TypeError, ValueError) as error:
        raise ValueError(f"Priority vehicle {item_id} has invalid hero image dimensions.") from error

    if (width, height) != (400, 300):
        raise ValueError(
            f"Priority vehicle {item_id} hero image dimensions are {width}x{height}; "
            "the approved hero derivative is 400x300."
        )

    alt = html.escape(clean(item.get("model") or item.get("name")) or "Commercial vehicle", quote=True)
    src = html.escape(image, quote=True)
    pattern = re.compile(
        r"""(<div\s+class=["']vehicle-image["']\s*>\s*<img\b)([^>]*)(>)""",
        flags=re.I,
    )
    matches = list(pattern.finditer(page))
    if len(matches) != 1:
        raise ValueError(
            f"Priority vehicle {item_id} must have exactly one vehicle-image hero element."
        )

    def set_attribute(attributes, name, value):
        attribute = re.compile(
            rf"""(?P<prefix>\s+{re.escape(name)}\s*=\s*)(?P<quote>["'])(?P<value>.*?)(?P=quote)""",
            flags=re.I,
        )
        replacement = lambda match: match.group("prefix") + '"' + value + '"'
        updated, count = attribute.subn(replacement, attributes, count=1)
        return updated if count else updated + f' {name}="{value}"'

    attributes = matches[0].group(2)
    for name, value in (
        ("src", src),
        ("alt", alt),
        ("loading", "eager"),
        ("fetchpriority", "high"),
        ("decoding", "async"),
        ("width", str(width)),
        ("height", str(height)),
    ):
        attributes = set_attribute(attributes, name, value)

    match = matches[0]
    return page[:match.start()] + match.group(1) + attributes + match.group(3) + page[match.end():]


def update_collection_page_name_from_title(page):
    """Synchronize CollectionPage.name with the final rendered document title.

    Brand, category and vehicle templates retain their specific about/ItemList
    identities; only the CollectionPage's own name is updated.
    """
    title_match = re.search(
        r"<title\b[^>]*>([\s\S]*?)</title\s*>",
        page,
        flags=re.I,
    )
    if not title_match:
        raise ValueError("Expected a document title before updating CollectionPage JSON-LD.")

    page_title = clean(html.unescape(re.sub(r"<[^>]+>", " ", title_match.group(1))))
    if not page_title:
        raise ValueError("Refusing to set an empty CollectionPage.name.")

    pattern = re.compile(
        r'(<script\b[^>]*\btype=["\']application/ld\+json["\'][^>]*>)'
        r'([\s\S]*?)'
        r'(</script\s*>)',
        flags=re.I,
    )
    updated_pages = 0

    def sync_node(value):
        nonlocal updated_pages
        if isinstance(value, list):
            for child in value:
                sync_node(child)
            return
        if not isinstance(value, dict):
            return

        schema_type = value.get("@type")
        types = schema_type if isinstance(schema_type, list) else [schema_type]
        if "CollectionPage" in types:
            value["name"] = page_title
            updated_pages += 1

        for child in value.values():
            if isinstance(child, (dict, list)):
                sync_node(child)

    def replace_jsonld(match):
        try:
            data = json.loads(match.group(2))
        except json.JSONDecodeError:
            return match.group(0)
        sync_node(data)
        return (
            match.group(1)
            + "\n"
            + json.dumps(data, ensure_ascii=False, indent=2)
            + "\n"
            + match.group(3)
        )

    updated = pattern.sub(replace_jsonld, page)
    if updated_pages == 0:
        raise ValueError("Expected at least one CollectionPage JSON-LD node on entity page.")
    return updated


def _bounded_meta_description(description, limit=158):
    """Keep metadata within the search-snippet contract without inventing punctuation."""
    raw = clean(description)
    if len(raw) <= limit:
        return raw

    # Prefer complete sentence boundaries. If a single sentence is too long,
    # fall back to a visible ellipsis rather than falsely completing it.
    sentences = re.split(r"(?<=[.!?।])\s+", raw)
    complete = []
    for sentence in sentences:
        candidate = " ".join([*complete, sentence]).strip()
        if len(candidate) > limit:
            break
        complete.append(sentence)
    if complete:
        return " ".join(complete).strip()

    fragment = raw[: max(1, limit - 1)].rsplit(" ", 1)[0].rstrip(" ,;:-.")
    return (fragment or raw[: max(1, limit - 1)].rstrip(" ,;:-.")) + "…"


def entity_meta_description(kind, item, products, language):
    """Build a concise, localized meta description from verified catalogue coverage."""
    lang = str(language or "en").strip().lower()
    if lang not in {"en", "hi", "bn"}:
        lang = "en"

    name = clean(item.get("name") or item.get("model"))
    count = len(products)
    categories = top(arr_products(products, "category_name"), 3)
    subcategories = top(arr_products(products, "subcategory_name"), 3)

    if kind == "vehicle" and clean(item.get("id")) == "ashok-leyland-2516":
        priced_count = count_priced_catalogue_products(products)
        if lang == "en":
            return (
                f"{name} spare parts at Souviks: {count} mapped listings; {priced_count} show prices. "
                "Verify the part reference, variant, engine and axle before ordering."
            )
        if lang == "hi":
            return (
                f"Souviks पर {name} के {count} सूचीबद्ध पार्ट्स देखें; {priced_count} की कीमतें "
                "दिखाई गई हैं। ऑर्डर से पहले पार्ट नंबर, वेरिएंट, इंजन और एक्सल मिलाएँ।"
            )
        return (
            f"Souviks-এ {name}-এর {count}টি তালিকাভুক্ত পার্ট দেখুন; {priced_count}টির দাম "
            "দেখানো আছে। অর্ডারের আগে পার্ট নম্বর, ভ্যারিয়েন্ট, ইঞ্জিন ও অ্যাক্সেল মিলিয়ে নিন।"
        )

    if kind == "vehicle" and clean(item.get("id")) == "tata-intra":
        priced_count = count_priced_catalogue_products(products)
        category_records = item.get("categories") if isinstance(item.get("categories"), list) else []
        category_ids = {
            clean(value.get("id") or value.get("name")) if isinstance(value, dict) else clean(value)
            for value in category_records
        }
        category_count = len({value for value in category_ids if value})
        variants = tata_intra_variant_labels(products)
        variant_phrase = " / ".join(variants) or "exact variant"
        pending_spring_pins = tata_intra_pending_spring_pin_count(products)
        if lang == "en":
            pending_phrase = (
                "one spring pin needs confirmation."
                if pending_spring_pins == 1
                else (
                    f"{pending_spring_pins} spring pins need confirmation."
                    if pending_spring_pins > 1 else "confirm component fitment."
                )
            )
            return _bounded_meta_description(
                f"{name} spare parts at Souviks: {priced_count} priced listings across "
                f"{category_count} categories. Check {variant_phrase} application; {pending_phrase}"
            )
        if lang == "hi":
            pending_phrase = (
                "एक spring pin की पुष्टि बाकी है।"
                if pending_spring_pins == 1
                else (
                    f"{pending_spring_pins} spring pin की पुष्टि बाकी है।"
                    if pending_spring_pins > 1 else "सही पार्ट फिटमेंट जाँचें।"
                )
            )
            return _bounded_meta_description(
                f"Souviks पर {name} के {count} सक्रिय पार्ट्स हैं; {priced_count} की कीमत दिखाई गई है। "
                f"V10, V20 या V30 जाँचें; {pending_phrase}"
            )
        pending_phrase = (
            "একটি spring pin-এর নিশ্চিতকরণ বাকি।"
            if pending_spring_pins == 1
            else (
                f"{pending_spring_pins}টি spring pin-এর নিশ্চিতকরণ বাকি।"
                if pending_spring_pins > 1 else "সঠিক পার্টের প্রয়োগ যাচাই করুন।"
            )
        )
        return _bounded_meta_description(
            f"Souviks-এ {name}-এর {count}টি সক্রিয় পার্ট রয়েছে; {priced_count}টির দাম দেখানো আছে। "
            f"V10, V20 বা V30 যাচাই করুন; {pending_phrase}"
        )

    if kind == "vehicle" and clean(item.get("id")) == "tata-ace":
        if lang == "en":
            priced_count = count_priced_catalogue_products(products)
            return (
                f"Tata Ace spare parts catalogue at Souviks: {count} active listings; "
                f"prices shown on {priced_count}. "
                "Check part numbers, exact variant, year and engine before ordering."
            )
        if lang == "hi":
            return (
                f"Souviks पर Tata Ace के {count} सक्रिय स्पेयर पार्ट्स देखें। "
                "ऑर्डर से पहले HT, Mega या Super Ace की सही एप्लिकेशन और वेरिएंट की पुष्टि करें।"
            )
        return (
            f"Souviks-এ Tata Ace-এর {count}টি সক্রিয় স্পেয়ার পার্ট দেখুন। "
            "অর্ডারের আগে HT, Mega বা Super Ace-এর সঠিক প্রয়োগ ও ভ্যারিয়েন্ট যাচাই করুন।"
        )

    if lang == "en" and kind == "vehicle" and clean(item.get("id")) == "tata-signa":
        priced_count = count_priced_catalogue_products(products)
        category_records = item.get("categories") if isinstance(item.get("categories"), list) else []
        category_ids = set()
        for value in category_records:
            if isinstance(value, dict):
                identity = clean(value.get("id") or value.get("name"))
            else:
                identity = clean(value)
            if identity:
                category_ids.add(identity)
        if not category_ids:
            category_ids = {
                clean(product.get("category_id") or product.get("category_name"))
                for product in products
                if clean(product.get("category_id") or product.get("category_name"))
            }
        category_count = len(category_ids)
        return (
            f"Tata Signa parts catalogue at Souviks: {count} active listings across "
            f"{category_count} categories; {priced_count} show prices. "
            "Confirm variant, model year, engine and axle before ordering."
        )

    if lang == "en" and kind == "brand" and clean(item.get("id")) == "tvs-girling":
        subcategory_counts = tvs_girling_subcategory_counts(products)
        return (
            f"TVS Girling at Souviks: {count} active parts, including "
            f"{subcategory_counts.get('clutch master cylinder', 0)} clutch master cylinders, "
            f"{subcategory_counts.get('brake pad', 0)} brake-pad kits and "
            f"{subcategory_counts.get('air repair kit', 0)} air repair kits. "
            "Check reference and fitment."
        )

    if lang == "en" and kind == "brand" and clean(item.get("id")) == "tata-genuine-parts":
        priced_count = count_priced_catalogue_products(products)
        category_count = len({
            clean(product.get("category_id") or product.get("category_name"))
            for product in products
            if clean(product.get("category_id") or product.get("category_name"))
        })
        return _bounded_meta_description(
            f"Tata Genuine Parts at Souviks: {count} commercial-vehicle listings across "
            f"{category_count} categories; prices shown on {priced_count}. "
            "Check each product's application and fitment."
        )

    if kind == "category":
        category_id = clean(item.get("id"))
        if category_id == "brakes":
            if lang == "en":
                return _bounded_meta_description(
                    f"Browse {count} truck and bus brake parts at Souviks, including "
                    "brake linings, valves, chambers, drums and actuators. "
                    "Check part number and vehicle fitment."
                )
            if lang == "hi":
                return _bounded_meta_description(
                    f"Souviks पर {count} कमर्शियल वाहन ब्रेक पार्ट्स देखें: "
                    "ब्रेक लाइनिंग, वाल्व, चैंबर, ड्रम और एक्टुएटर। "
                    "ऑर्डर से पहले पार्ट नंबर और वाहन फिटमेंट जाँचें।"
                )
            return _bounded_meta_description(
                f"Souviks-এ {count}টি বাণিজ্যিক-যানের ব্রেক পার্ট দেখুন: "
                "ব্রেক লাইনিং, ভালভ, চেম্বার, ড্রাম ও অ্যাকচুয়েটর। "
                "অর্ডারের আগে পার্ট নম্বর ও ফিটমেন্ট যাচাই করুন।"
            )
        if category_id == "bearings":
            if lang == "en":
                return _bounded_meta_description(
                    f"Browse {count} commercial-vehicle bearings at Souviks: "
                    "kingpin, taper roller, center and clutch release types. "
                    "Check part number and fitment."
                )
            if lang == "hi":
                return _bounded_meta_description(
                    f"Souviks पर {count} कमर्शियल वाहन बेयरिंग पार्ट्स देखें: "
                    "किंगपिन, टेपर रोलर, सेंटर और क्लच रिलीज़ बेयरिंग। "
                    "ऑर्डर से पहले पार्ट नंबर और फिटमेंट जाँचें।"
                )
            return _bounded_meta_description(
                f"Souviks-এ {count}টি বাণিজ্যিক-যানের বেয়ারিং পার্ট দেখুন: "
                "কিংপিন, টেপার রোলার, সেন্টার ও ক্লাচ রিলিজ বেয়ারিং। "
                "অর্ডারের আগে পার্ট নম্বর ও ফিটমেন্ট যাচাই করুন।"
            )
        if lang == "en" and category_id == "filters":
            return (
                f"Browse {count} truck filter parts in India at Souviks, including Fleetguard, "
                "Leyparts, Tata Genuine Parts, Bosch and Mahle. Confirm part and engine fitment."
            )
        if lang == "en" and clean(item.get("id")) == "suspension-steering":
            return (
                f"Souviks supplies {count} truck suspension and steering parts, including "
                "leaf springs, spring pins, tie-rod ends and drag links. Confirm exact fitment."
            )
        if clean(item.get("id")) == "clutch-parts":
            if lang == "en":
                return _bounded_meta_description(
                    f"Clutch parts at Souviks: {count} listings for master cylinders, release bearings, "
                    "plates, covers, kits and assemblies. Check part reference and vehicle fitment."
                )
            if lang == "hi":
                return _bounded_meta_description(
                    f"Souviks पर {count} कमर्शियल-वाहन क्लच पार्ट्स देखें: "
                    "मास्टर सिलेंडर, रिलीज़ बेयरिंग, प्लेट, कवर, किट और असेंबली। पार्ट नंबर और फिटमेंट जाँचें।"
                )
            return _bounded_meta_description(
                f"Souviks-এ {count}টি বাণিজ্যিক-যানের ক্লাচ পার্ট দেখুন: "
                "মাস্টার সিলিন্ডার, রিলিজ বেয়ারিং, প্লেট, কভার, কিট ও অ্যাসেম্বলি। পার্ট নম্বর ও ফিটমেন্ট যাচাই করুন।"
            )

    if lang == "en":
        if kind == "brand":
            candidates = [
                f"{name} commercial vehicle parts at Souviks: {count} active products across {', '.join(categories[:term_count])}. Check part numbers and vehicle fitment."
                for term_count in range(min(3, len(categories)), 0, -1)
            ]
            candidates.append(
                f"{name} commercial vehicle parts at Souviks: {count} active products. Check part numbers and vehicle fitment."
            )
        elif kind == "vehicle":
            candidates = [
                f"{name} spare parts at Souviks: {count} active parts across {', '.join(categories[:term_count])}. Check part numbers and exact vehicle fitment."
                for term_count in range(min(3, len(categories)), 0, -1)
            ]
            candidates.append(
                f"{name} spare parts at Souviks: {count} active parts. Check part numbers and exact vehicle fitment."
            )
        else:
            candidates = [
                f"{name} commercial vehicle parts at Souviks: {count} active items across {', '.join(subcategories[:term_count])}. Check part numbers and vehicle fitment."
                for term_count in range(min(3, len(subcategories)), 0, -1)
            ]
            candidates.append(
                f"{name} commercial vehicle parts at Souviks: {count} active items. Check part numbers and vehicle fitment."
            )
    elif lang == "hi":
        if kind == "brand":
            candidates = [
                f"Souviks पर {name} के {count} सक्रिय कमर्शियल-व्हीकल पार्ट्स देखें। सही पार्ट नंबर और वाहन फिटमेंट की पुष्टि करें।"
            ]
        elif kind == "vehicle":
            candidates = [
                f"Souviks पर {name} के {count} सक्रिय स्पेयर पार्ट्स देखें। ऑर्डर से पहले सही मॉडल और फिटमेंट की पुष्टि करें।"
            ]
        else:
            candidates = [
                f"Souviks पर {name} श्रेणी के {count} सक्रिय स्पेयर पार्ट्स देखें। पार्ट नंबर और वाहन फिटमेंट जाँचें।"
            ]
    else:
        if kind == "brand":
            candidates = [
                f"Souviks-এ {name}-এর {count}টি সক্রিয় কমার্শিয়াল-ভেহিকল পার্টস দেখুন। পার্ট নম্বর ও গাড়ির ফিটমেন্ট যাচাই করুন।"
            ]
        elif kind == "vehicle":
            candidates = [
                f"Souviks-এ {name}-এর {count}টি সক্রিয় স্পেয়ার পার্ট দেখুন। অর্ডারের আগে পার্ট নম্বর ও গাড়ির ফিটমেন্ট যাচাই করুন।"
            ]
        else:
            candidates = [
                f"Souviks-এ {name} বিভাগের {count}টি সক্রিয় স্পেয়ার পার্ট দেখুন। পার্ট নম্বর ও গাড়ির ফিটমেন্ট যাচাই করুন।"
            ]

    for candidate in candidates:
        if 70 <= len(candidate) <= 158:
            return candidate
    for candidate in candidates:
        if len(candidate) <= 158:
            return candidate
    return _bounded_meta_description(candidates[-1], 158)


def update_meta(page, description):
    """Update description metadata safely, including values with apostrophes."""
    d = esc(_bounded_meta_description(description))
    selectors = (
        r"\bname=[\"']description[\"']",
        r"\bproperty=[\"']og:description[\"']",
        r"\bname=[\"']twitter:description[\"']",
    )
    found = set()

    def replace_tag(match):
        tag = match.group(0)
        for index, selector in enumerate(selectors):
            if re.search(selector, tag, flags=re.I):
                updated, replacements = re.subn(
                    r"(\bcontent\s*=\s*)([\"'])(.*?)\2",
                    lambda value: value.group(1) + value.group(2) + d + value.group(2),
                    tag,
                    count=1,
                    flags=re.I | re.S,
                )
                if replacements:
                    found.add(index)
                    return updated
        return tag

    page = re.sub(r"<meta\b[^>]*>", replace_tag, page, flags=re.I | re.S)
    if len(found) != len(selectors):
        missing = [name for i, name in enumerate(("description", "og:description", "twitter:description")) if i not in found]
        raise ValueError("Missing entity description metadata: " + ", ".join(missing))
    return page

def ensure_main_landmark(page):
    """Ensure generated entity pages expose their central content as <main>."""
    if re.search(r"<main\b", page, flags=re.I):
        return page

    header_end = re.search(r"</header\s*>", page, flags=re.I)
    if not header_end:
        raise ValueError("Cannot add main landmark: entity page has no closing header")

    footer = re.search(r"<footer\b", page[header_end.end():], flags=re.I)
    if not footer:
        raise ValueError("Cannot add main landmark: entity page has no footer")

    content_start = header_end.end()
    content_end = content_start + footer.start()
    return (
        page[:content_start]
        + "\n<main id=\"main-content\">\n"
        + page[content_start:content_end]
        + "\n</main>\n\n"
        + page[content_end:]
    )


def deduplicate_entity_product_galleries(page: str) -> str:
    """Keep one rendered gallery per entity/category ID across a generated page.

    Entity pages can contain a legacy gallery outside #product-grid as well as
    the rebuilt gallery inside it. Keep the last matching section so the current
    catalogue rendering (written later in the build) wins over stale markup.
    """
    gallery_pattern = re.compile(
        r'<section\b(?=[^>]*\bclass=["\'][^"\']*\bentity-product-gallery\b[^"\']*["\'])[^>]*>.*?</section>',
        flags=re.I | re.S,
    )
    matches = list(gallery_pattern.finditer(page))
    seen_ids = set()
    remove_spans = []
    for match in reversed(matches):
        opening = match.group(0).split(">", 1)[0] + ">"
        id_match = re.search(r'\bid=["\']([^"\']+)["\']', opening, flags=re.I)
        if not id_match:
            continue
        gallery_id = id_match.group(1)
        if gallery_id in seen_ids:
            remove_spans.append((match.start(), match.end()))
        else:
            seen_ids.add(gallery_id)
    for start, end in sorted(remove_spans, reverse=True):
        page = page[:start] + page[end:]
    return page


def replace_static_product_grid(page: str, gallery_html: str) -> str:
    """Replace the full contents of an entity page static product grid."""
    opening = re.search(
        r'<div\b(?=[^>]*\bid="product-grid")(?=[^>]*\bdata-static-rendered="true")[^>]*>',
        page,
        flags=re.I,
    )
    if not opening:
        return page

    depth = 1
    tag_pattern = re.compile(r'</?div\b[^>]*>', flags=re.I)
    for tag in tag_pattern.finditer(page, opening.end()):
        token = tag.group(0)
        if re.match(r'</div\b', token, flags=re.I):
            depth -= 1
            if depth == 0:
                inner = "\n\n" + gallery_html + "\n\n"
                return page[:opening.end()] + inner + page[tag.start():]
        elif not re.search(r'/\s*>$', token):
            depth += 1

    raise ValueError("Entity page has an unclosed #product-grid container.")


def insert_entity_page_content(page, kind, item, products, language, entity_indexes):
    """Place verified product-group navigation before galleries and context after them."""
    marker = f'<!-- ENTITY_CONTEXT_{kind.upper()} -->'
    context_pattern = re.compile(
        r'<section class=["\']entity-context section-spacing["\'][^>]*>[\s\S]*?</section>',
        flags=re.I,
    )
    page = context_pattern.sub("", page)
    page = re.sub(re.escape(marker), "", page, flags=re.I)
    page = re.sub(
        r'<div class=["\']container entity-quick-nav-wrap["\'][^>]*>[\s\S]*?</div>',
        "",
        page,
        flags=re.I,
    )
    page = ensure_main_landmark(page)

    quick_navs = [
        entity_group_navigation(kind, item, products, language),
        entity_brand_navigation(kind, item, products, language, entity_indexes),
        entity_application_navigation(kind, item, products, language, entity_indexes),
    ]
    quick_navs = [markup for markup in quick_navs if markup]
    if quick_navs:
        nav_markup = "\n".join(quick_navs)
        nav_block = f'<div class="container entity-quick-nav-wrap">{nav_markup}</div>\n'
        product_anchor_labels = {
            "category": "CATEGORY PRODUCTS",
            "brand": "BRAND PRODUCTS",
            "vehicle": "COMPATIBLE PRODUCTS",
        }
        label = product_anchor_labels[kind]
        anchor_match = re.search(
            rf'<!--\s*=+\s*{re.escape(label)}\s*=+\s*-->',
            page,
            flags=re.I,
        )
        if anchor_match:
            insert_at = anchor_match.end()
        else:
            products_section = re.search(
                r'<section\b(?=[^>]*\bclass=["\'][^"\']*\bcatalogue-products\b)',
                page,
                flags=re.I,
            )
            insert_at = products_section.start() if products_section else -1

        if insert_at >= 0:
            page = page[:insert_at] + "\n" + nav_block + page[insert_at:]

    section = context_section(kind, item, products, language, entity_indexes)
    context_block = f"{marker}\n{section}\n"
    main_end = re.search(r"</main\s*>", page, flags=re.I)
    if main_end:
        page = page[:main_end.start()] + "\n" + context_block + "\n" + page[main_end.start():]
    else:
        footer_match = re.search(r"<footer\b", page, flags=re.I)
        if footer_match:
            page = page[:footer_match.start()] + context_block + "\n" + page[footer_match.start():]
        else:
            page = page.replace("</body>", context_block + "</body>", 1)
    return page


def tvs_girling_subcategory_counts(products):
    """Count the verified TVS Girling product families used in first-screen copy."""
    return Counter(
        clean(product.get("subcategory_name") or product.get("subcategory")).casefold()
        for product in products
        if clean(product.get("subcategory_name") or product.get("subcategory"))
    )


def tvs_girling_brand_hero_description(products):
    """Describe TVS Girling's query-relevant product groups using active catalogue counts."""
    counts = tvs_girling_subcategory_counts(products)
    families = [
        (counts.get("clutch master cylinder", 0), "Clutch Master Cylinder listings"),
        (counts.get("brake pad", 0), "Brake Pad kit listings"),
        (counts.get("air repair kit", 0), "Air Repair Kit listings"),
    ]
    family_text = [
        f"{count} {label}"
        for count, label in families
        if count
    ]
    if len(family_text) > 1:
        family_summary = ", ".join(family_text[:-1]) + " and " + family_text[-1]
    elif family_text:
        family_summary = family_text[0]
    else:
        family_summary = "the recorded replacement-part groups"
    return (
        f"Souviks lists {len(products)} active TVS Girling products, including {family_summary}. "
        "Browse the Brakes, Air System and Clutch Parts groups. Check the exact part reference "
        "and recorded vehicle application; for pad kits, verify the caliper and pad profile before ordering."
    )


def tata_genuine_parts_brand_hero_description(products):
    """Describe Tata Genuine Parts using current product, category and price coverage."""
    category_counts = Counter(
        clean(product.get("category_name") or product.get("category"))
        for product in products
        if clean(product.get("category_name") or product.get("category"))
    )
    priority_categories = ("Engine Components", "Filters", "Clutch Parts", "Brakes")
    priority_order = {
        name.casefold(): index
        for index, name in enumerate(priority_categories)
    }
    ranked_categories = sorted(
        category_counts.items(),
        key=lambda pair: (
            0 if pair[0].casefold() in priority_order else 1,
            priority_order.get(pair[0].casefold(), 0),
            -pair[1],
            pair[0].casefold(),
        ),
    )[:4]
    category_summary = ", ".join(
        f"{name} ({count})"
        for name, count in ranked_categories
    ) or "the recorded commercial-vehicle categories"
    applications = [
        value
        for value in top(arr_products(products, "vehicles"), 6)
        if value.casefold() != "universal"
    ][:3]
    application_summary = list_text(applications, 3) or "the applications recorded on each product"
    priced_count = count_priced_catalogue_products(products)
    return (
        f"Souviks lists {len(products)} active Tata Genuine Parts products across "
        f"{len(category_counts)} categories; prices are shown on {priced_count} listings. "
        f"The largest groups are {category_summary}. Recorded vehicle applications include "
        f"{application_summary}. Check each product's application and exact fitment before ordering."
    )


def enrich_entity_pages(kind, data, catalogue, entity_indexes):
    for item in data:
        if item.get("active") is False:
            continue
        item_id = clean(item.get("id"))
        if not item_id:
            continue
        if kind == "brand":
            products = [p for p in catalogue if p.get("active") is not False and clean(p.get("brand_id")) == item_id]
            item["product_count"] = len(products)
            item["categories"] = sorted(set(clean(p.get("category_id")) for p in products if clean(p.get("category_id"))))
            item["subcategories"] = sorted(set(clean(p.get("subcategory_id")) for p in products if clean(p.get("subcategory_id"))))
            item["vehicles"] = sorted(set(arr_products(products, "vehicles")))
            item["products"] = [clean(p.get("id")) for p in products if clean(p.get("id"))]
            prune_featured_products(item, products)
            meta = OFFICIAL_BRANDS.get(item_id)
            if meta:
                item["website"], item["country"] = meta["website"], meta["country"]
            logo_override = BRAND_LOGO_OVERRIDES.get(item_id)
            if logo_override:
                item["logo"] = logo_override
            cats = sorted(set(clean(p.get("category_name") or p.get("category")) for p in products if clean(p.get("category_name") or p.get("category"))))
            item.setdefault("seo", {})
            subs = top(arr_products(products, "subcategory_name"), 6)
            vehicles = top(arr_products(products, "vehicles"), 6)
            manufacturer_note = ""
            if meta and clean(meta.get("country")):
                manufacturer_note = f' Manufacturer country: {clean(meta.get("country"))}.'
            example_products = []
            seen_example_ids = set()
            for product in products:
                pid = clean(product.get("id"))
                pname = clean(product.get("product_name") or product.get("name"))
                if pid and pname and pid not in seen_example_ids:
                    example_products.append(pname)
                    seen_example_ids.add(pid)
                if len(example_products) >= 3:
                    break

            if item_id == "tvs-girling":
                item["description"] = tvs_girling_brand_hero_description(products)
                item["short_description"] = (
                    "TVS Girling at Souviks includes clutch master cylinders, brake-pad kits "
                    "and air repair kits. Check each product's recorded vehicle application."
                )
            elif item_id == "tata-genuine-parts":
                item["description"] = tata_genuine_parts_brand_hero_description(products)
                item["short_description"] = (
                    f"Tata Genuine Parts at Souviks: {len(products)} active listings across "
                    "verified commercial-vehicle categories. Check the product-level application."
                )
            else:
                item["description"] = (
                    f'Souviks currently lists {len(products)} active {clean(item.get("name"))} products across '
                    f'{list_text(cats, 5) or "the commercial-vehicle parts catalogue"}. '
                    f'The listed range is mapped to applications such as '
                    f'{list_text(vehicles, 5) or "commercial vehicle applications"} and common replacement areas including '
                    f'{list_text(subs, 5) or "related commercial-vehicle parts"}. '
                    f'{manufacturer_note} Current catalogue examples include '
                    f'{list_text(example_products, 3) or "multiple commercial-vehicle replacement parts"}. '
                    f'Use the part number, application and vehicle details when checking fitment.'
                )
                item["short_description"] = (
                    f'{clean(item.get("name"))} products at Souviks cover '
                    f'{list_text(cats, 4) or "commercial-vehicle parts"} and applications across '
                    f'{list_text(vehicles, 3) or "commercial vehicles"}.'
                )
            item["seo"]["description"] = item["description"]
        elif kind == "vehicle":
            name = clean(item.get("model") or item.get("name"))
            labels = {
                value.casefold()
                for value in (item_id, name, *(item.get("aliases") or []))
                if clean(value)
            }
            products = [
                p for p in catalogue
                if p.get("active") is not False
                and any(clean(v).casefold() in labels for v in (p.get("vehicles") or []))
            ]
            prefix = name.split()[0] if name else ""
            manufacturer_map = {
                "Tata": "Tata Motors", "Ashok": "Ashok Leyland", "Eicher": "Eicher",
                "Mahindra": "Mahindra", "Universal": "Multi-brand / Universal",
                "Tractors": "Multiple manufacturers", "Bharat": "BharatBenz",
                "Volvo": "Volvo", "Scania": "Scania", "Man": "MAN",
            }
            item.setdefault("manufacturer", {})
            item["manufacturer"]["name"] = manufacturer_map.get(prefix, prefix)
            item["product_count"] = len(products)
            item["products"] = [clean(p.get("id")) for p in products if clean(p.get("id"))]
            prune_featured_products(item, products)
            cat_pairs, brand_pairs = {}, {}
            for p in products:
                if clean(p.get("category_id")):
                    cat_pairs[clean(p.get("category_id"))] = clean(p.get("category_name") or p.get("category"))
                if clean(p.get("brand_id")):
                    brand_pairs[clean(p.get("brand_id"))] = clean(p.get("brand_name") or p.get("brand"))
            item["categories"] = [{"id": k, "name": v} for k, v in sorted(cat_pairs.items())]
            item["brands"] = [{"id": k, "name": v} for k, v in sorted(brand_pairs.items())]
            subs = top(arr_products(products, "subcategory_name"), 8)
            cats = top(arr_products(products, "category_name"), 8)
            item.setdefault("seo", {})
            generated_description = (
                f'Souviks lists {len(products)} active spare parts for {name}, a '
                f'{manufacturer_map.get(prefix, prefix) or "commercial-vehicle"} application. '
                f'Current catalogue coverage includes {list_text(cats, 5)} and common replacement areas '
                f'such as {list_text(subs, 5)}; listed brands include '
                f'{list_text(top(arr_products(products, "brand_name"), 5), 5)}.'
            )
            item["description"] = vehicle_hero_description(
                item_id, len(products), len(cat_pairs), generated_description, products
            )
            if item_id == "tata-intra":
                variant_summary = ", ".join(tata_intra_variant_labels(products))
                item["short_description"] = (
                    f'{name}: {len(products)} active listings across '
                    f'{list_text(cats, 4) or "recorded component groups"}; '
                    f'check the exact {variant_summary or "vehicle"} application.'
                )
            else:
                item["short_description"] = f'{name}: {len(products)} active parts mapped across {list_text(cats, 4) or "commercial-vehicle systems"}.'
            item["seo"]["description"] = item["description"]
        else:
            products = [p for p in catalogue if p.get("active") is not False and clean(p.get("category_id")) == item_id]
            item["product_count"] = len(products)
            item["products"] = [clean(p.get("id")) for p in products if clean(p.get("id"))]
            prune_featured_products(item, products)
            sub_pairs, brand_pairs, vehicle_names = {}, {}, set()
            for p in products:
                if clean(p.get("subcategory_id")):
                    sub_pairs[clean(p.get("subcategory_id"))] = clean(p.get("subcategory_name") or p.get("subcategory"))
                if clean(p.get("brand_id")):
                    brand_pairs[clean(p.get("brand_id"))] = clean(p.get("brand_name") or p.get("brand"))
                vehicle_names.update(arr_products([p], "vehicles"))
            item["subcategories"] = [{"id": k, "name": v} for k, v in sorted(sub_pairs.items())]
            item["brands"] = [{"id": k, "name": v} for k, v in sorted(brand_pairs.items())]
            item["vehicles"] = sorted(vehicle_names)
            brands = [v for v in brand_pairs.values() if v]
            item.setdefault("seo", {})
            item["description"] = f'{clean(item.get("name"))} covers {len(products)} active commercial-vehicle spare parts used across {list_text(sorted(vehicle_names), 5) or "truck, bus and commercial-vehicle applications"}. The category includes subcategories such as {list_text(sorted(set(sub_pairs.values())), 5) or "related replacement parts"} and brands including {list_text(sorted(set(brands)), 5) or "multiple suppliers"}.'
            item["short_description"] = f'{clean(item.get("name"))}: {len(products)} active parts across {list_text(sorted(set(sub_pairs.values())), 4) or "related replacement parts"}.'
            item["description"] = category_hero_description(item_id, len(products), item["description"])
            item["short_description"] = category_short_description(item_id, len(products), item["short_description"])
            item["seo"]["description"] = item["description"]

        for lang in LANGUAGES:
            entity_directory = {"brand": "brands", "category": "categories", "vehicle": "vehicles"}.get(kind)
            if not entity_directory:
                raise ValueError(f"Unsupported entity kind: {kind}")
            path = ROOT / lang / entity_directory / f'{clean(item.get("slug"))}.html'
            if not path.exists():
                continue
            page = path.read_text(encoding="utf-8")
            page = stabilize_entity_font_display(page, lang)
            if kind == "brand":
                page = update_page_title(page, brand_page_title(item.get("name"), lang))
            elif kind == "vehicle":
                page = update_page_title(
                    page,
                    vehicle_page_title(item.get("model") or item.get("name"), lang),
                )
                page = update_priority_vehicle_hero_image(page, item)
            elif kind == "category":
                approved_category_title = category_page_title(item, lang)
                if approved_category_title:
                    page = update_page_title(page, approved_category_title)
                approved_category_h1 = category_page_h1(item, lang)
                if approved_category_h1:
                    page = update_category_h1(page, approved_category_h1)
            page = update_collection_page_name_from_title(page)
            page = update_meta(page, entity_meta_description(kind, item, products, lang))
            gallery_html = entity_product_galleries(kind, item, products, lang)
            page = replace_static_product_grid(page, gallery_html)
            if kind == "vehicle":
                # A vehicle page may cross the indexability threshold as catalogue
                # coverage grows. Update both directions so a previously noindex
                # page does not remain noindex after it becomes eligible for sitemap.
                robots_pattern = r'(<meta\s+name=["\']robots["\']\s+content=["\'])[^"\']*(["\'])'
                page_eligible = (
                    item.get("indexable") is not False
                    and item.get("entity_type") != "compatibility_application"
                    and len(products) > 10
                )
                robots_value = (
                    "index,follow,max-image-preview:large"
                    if page_eligible
                    else "noindex,follow,max-image-preview:large"
                )
                page = re.sub(
                    robots_pattern,
                    lambda m: m.group(1) + robots_value + m.group(2),
                    page,
                    count=1,
                    flags=re.I,
                )
            if kind == "category":
                # Keep empty taxonomy categories available for future product
                # imports, but do not promote a zero-product page to search.
                # Re-enable it automatically as soon as an active product is mapped.
                robots_pattern = r'(<meta\s+name=["\']robots["\']\s+content=["\'])[^"\']*(["\'])'
                robots_value = (
                    "index,follow,max-image-preview:large"
                    if products
                    else "noindex,follow,max-image-preview:large"
                )
                page = re.sub(
                    robots_pattern,
                    lambda m: m.group(1) + robots_value + m.group(2),
                    page,
                    count=1,
                    flags=re.I,
                )
            if kind == "brand":
                logo = clean(item.get("logo"))
                if logo:
                    page = re.sub(
                        r'(<div class="brand-logo">.*?<img\s+src=")[^"]+"',
                        lambda m: m.group(1) + logo + '"',
                        page,
                        count=1,
                        flags=re.I,
                    )
                selector = r'(<div class="brand-info">\s*<h1>.*?</h1>\s*<p>)[\s\S]*?(</p>)'
            elif kind == "vehicle":
                selector = r'(<div class="vehicle-info">\s*<h1>.*?</h1>\s*<p>)[\s\S]*?(</p>)'
            else:
                selector = r'(<div class="category-info">\s*<h1>.*?</h1>\s*<p>)[\s\S]*?(</p>)'
            localized_description = localized_entity_description(kind, item, products, lang)
            page, hero_replacements = re.subn(
                selector,
                lambda match: match.group(1) + esc(localized_description) + match.group(2),
                page,
                count=1,
                flags=re.I | re.S,
            )
            if hero_replacements != 1:
                raise ValueError(
                    f"{path}: expected exactly one {kind}-info hero description; "
                    f"found {hero_replacements}."
                )
            if kind == "category":
                page = re.sub(
                    r'(<div>\s*Products:\s*)\d+(\s*</div>)',
                    lambda m: m.group(1) + str(len(products)) + m.group(2),
                    page,
                    count=1,
                    flags=re.I,
                )
            page = insert_entity_page_content(page, kind, item, products, lang, entity_indexes)
            if kind == "vehicle":
                # Keep the visible summary synchronized with the generated gallery set.
                page, summary_replacements = re.subn(
                    r'(<div class=["\']vehicle-info["\'][\s\S]*?<div>\s*Products:\s*)\d+(\s*</div>)',
                    lambda m: m.group(1) + str(len(products)) + m.group(2),
                    page,
                    count=1,
                    flags=re.I,
                )
                if summary_replacements != 1:
                    raise ValueError(f"{path}: vehicle product count could not be synchronized.")
            page = deduplicate_entity_product_galleries(page)
            path.write_text(page, encoding="utf-8")

def replace_static_grid(page: str, element_id: str, inner_html: str) -> str:
    """Replace a complete static-rendered grid by its element ID."""
    opening = re.search(
        r'<div\b(?=[^>]*\bid=["\']' + re.escape(element_id) +
        r'["\'])(?=[^>]*\bdata-static-rendered=["\']true["\'])[^>]*>',
        page,
        flags=re.I,
    )
    if not opening:
        return page

    depth = 1
    tag_pattern = re.compile(r'</?div\b[^>]*>', flags=re.I)
    for tag in tag_pattern.finditer(page, opening.end()):
        token = tag.group(0)
        if re.match(r'</div\b', token, flags=re.I):
            depth -= 1
            if depth == 0:
                return page[:opening.end()] + "\n\n" + inner_html + "\n\n" + page[tag.start():]
        elif not re.search(r'/\s*>$', token):
            depth += 1
    raise ValueError(f"Unclosed static-rendered #{element_id} grid.")


def category_card(category: dict, language: str) -> str:
    slug = clean(category.get("slug"))
    name = clean(category.get("name"))
    image = clean(category.get("image") or category.get("icon")) or "/assets/images/category-placeholder.webp"
    count = int(category.get("product_count") or 0)
    count_labels = {"en": "Products", "hi": "उत्पाद", "bn": "পণ্যসমূহ"}
    return (
        f'<article class="category-card"><a href="/{language}/categories/{esc(slug)}" '
        f'data-breadcrumb="{esc(name)}"><div class="category-image"><img src="{esc(image)}" '
        f'alt="{esc(name)}" loading="lazy" decoding="async" width="400" height="400"></div>'
        f'<div class="category-content"><h3 class="category-title">{esc(name)}</h3>'
        f'<div class="category-count">{count} {count_labels[language]}</div></div></a></article>'
    )


def sync_category_listing_pages(categories: list[dict]) -> None:
    """Keep category listing cards, visible totals and homepage badges on the category master."""
    active = [
        category for category in categories
        if isinstance(category, dict)
        and category.get("active") is not False
        and clean(category.get("slug"))
        and int(category.get("product_count") or len(category.get("products") or [])) > 0
    ]
    if not active:
        raise ValueError("Refusing to publish an empty category listing.")

    for language in LANGUAGES:
        listing = ROOT / language / "categories.html"
        if not listing.is_file():
            raise ValueError(f"Missing category listing: {listing.relative_to(ROOT)}")
        page = listing.read_text(encoding="utf-8")
        cards = "".join(category_card(category, language) for category in active)
        updated = replace_static_grid(page, "categoryGrid", cards)
        updated, count_replacements = re.subn(
            r'(<span\b(?=[^>]*\bid=["\']visibleCategories["\'])[^>]*>)[\s\S]*?(</span>)',
            lambda match: match.group(1) + "\n\n                        " + str(len(active)) + "\n\n                    " + match.group(2),
            updated,
            count=1,
            flags=re.I,
        )
        if count_replacements != 1:
            raise ValueError(f"{listing.relative_to(ROOT)}: missing #visibleCategories counter.")

        # Keep the denominator and hero category statistic in sync as well.
        # Older generated pages could show "13 of 12" while the cards were correct.
        updated, denominator_replacements = re.subn(
            r'(<span\b(?=[^>]*\bid=["\']visibleCategories["\'])[^>]*>[\s\S]*?</span>[\s\S]{0,160}?<span\b[^>]*>)[\s\S]*?(</span>)',
            lambda match: match.group(1) + str(len(active)) + match.group(2),
            updated,
            count=1,
            flags=re.I,
        )
        if denominator_replacements != 1:
            raise ValueError(f"{listing.relative_to(ROOT)}: missing category total denominator after #visibleCategories.")

        category_labels = {
            "en": ("Categories",),
            "hi": ("श्रेणियाँ", "श्रेणियां"),
            "bn": ("বিভাগসমূহ", "বিভাগ"),
        }[language]
        stat_pattern = re.compile(
            r'<span\b[^>]*class=["\'][^"\']*\bstat-number\b[^"\']*["\'][^>]*>[\s\S]*?</span>',
            re.I,
        )
        category_stat_updated = False
        for stat in stat_pattern.finditer(updated):
            following = updated[stat.end():stat.end() + 450]
            next_stat = re.search(
                r'<span\b[^>]*class=["\'][^"\']*\bstat-number\b',
                following,
                re.I,
            )
            label_match = re.search(
                r'<span\b[^>]*class=["\'][^"\']*\bstat-label\b[^"\']*["\'][^>]*>([\s\S]*?)</span>',
                following,
                re.I,
            )
            label = re.sub(r'<[^>]+>', '', label_match.group(1)).strip() if label_match else ""
            if next_stat and label_match and next_stat.start() < label_match.start():
                continue
            if label not in category_labels:
                continue
            stat_html = stat.group(0)
            number_match = re.search(r'>([\s\S]*?)</span>$', stat_html, re.I)
            if not number_match:
                raise ValueError(f"{listing.relative_to(ROOT)}: category hero statistic is missing its number.")
            replacement = stat_html[:number_match.start(1)] + str(len(active)) + stat_html[number_match.end(1):]
            updated = updated[:stat.start()] + replacement + updated[stat.end():]
            category_stat_updated = True
            break
        if not category_stat_updated:
            raise ValueError(f"{listing.relative_to(ROOT)}: category hero statistic not found.")

        if updated != page:
            listing.write_text(updated, encoding="utf-8")

        home = ROOT / language / "index.html"
        if not home.is_file():
            continue
        home_page = home.read_text(encoding="utf-8")
        category_by_slug = {clean(item.get("slug")): item for item in active}
        card_pattern = re.compile(r'<article class="category-card">[\s\S]*?</article>', flags=re.I)

        def update_home_card(match):
            card_html = match.group(0)
            href = re.search(
                r'href=["\']/' + re.escape(language) + r'/categories/([^"?#/]+)',
                card_html,
                flags=re.I,
            )
            if not href:
                return card_html
            category = category_by_slug.get(href.group(1))
            if not category:
                return card_html
            label = {"en": "Products", "hi": "उत्पाद", "bn": "পণ্যসমূহ"}[language]
            count = int(category.get("product_count") or 0)
            updated_card, replacements = re.subn(
                r'(<div class=["\']category-count["\']>)[^<]*(</div>)',
                lambda m: m.group(1) + f"{count} {label}" + m.group(2),
                card_html,
                count=1,
                flags=re.I,
            )
            return updated_card if replacements else card_html

        updated_home = card_pattern.sub(update_home_card, home_page)
        if updated_home != home_page:
            home.write_text(updated_home, encoding="utf-8")


def enrich_about():
    T = {
        "en": {
            "cards": [("Store tour", "A short look at the Souviks premises and stocked inventory.", "inventory-part1.mp4"), ("Inside the store", "Shelving and stock arranged for day-to-day parts trade.", "store-interior.jpg"), ("Parts counter", "The working counter used for customer enquiries and part identification.", "store-counter.jpg")],
            "b2b_title": "Built for B2B parts buyers",
            "b2b": ["Commercial-vehicle focus for workshops, retailers, fleet operators and distributors.", "Part-number, vehicle and application based assistance before you buy.", "Pan-India shipping for stocked parts, with dispatch and availability confirmed against the order.", "Catalogue coverage across filters, bearings, clutch parts, brakes, lubricants, electricals, engine parts and related systems."],
            "position_title": "Genuine OEM and aftermarket — clearly distinguished",
            "position": "Souviks lists genuine/OE-specified products where the catalogue identifies them as genuine, and separately lists branded aftermarket products. An aftermarket product is not presented as an OEM part merely because it fits the same application.",
            "service_title": "Buying and distribution support",
            "service": "We help customers identify parts using part numbers, vehicle models, applications and product photographs. Orders can be supplied across India; availability, pricing and compatibility should be confirmed for the specific requirement before dispatch.",
            "faq_title": "Frequently asked questions",
            "faq": [("Can Souviks help identify a part?", "Yes. Send the part number, vehicle details or a clear photograph and the team can help match the requirement against the catalogue."), ("Do you supply genuine and aftermarket parts?", "Yes. The catalogue contains both genuine/OE-specified and branded aftermarket products. They are not represented as the same thing."), ("Where do you ship?", "Souviks serves customers across India. Delivery timing and freight treatment depend on the order and destination.")],
        },
        "hi": {
            "cards": [("स्टोर टूर", "Souviks परिसर और स्टॉक का एक छोटा वीडियो।", "inventory-part1.mp4"), ("स्टोर के अंदर", "दैनिक पार्ट्स ट्रेड के लिए व्यवस्थित स्टॉक और शेल्फ।", "store-interior.jpg"), ("पार्ट्स काउंटर", "ग्राहक पूछताछ और पार्ट पहचान के लिए उपयोग होने वाला काउंटर।", "store-counter.jpg")],
            "b2b_title": "B2B पार्ट्स खरीदारों के लिए बनाया गया",
            "b2b": ["वर्कशॉप, रिटेलर, फ्लीट ऑपरेटर और डिस्ट्रीब्यूटर के लिए कमर्शियल-व्हीकल फोकस।", "खरीद से पहले पार्ट नंबर, वाहन और एप्लिकेशन आधारित सहायता।", "स्टॉक किए गए पार्ट्स के लिए पूरे भारत में शिपिंग।", "फिल्टर, बेयरिंग, क्लच, ब्रेक, लुब्रिकेंट, इलेक्ट्रिकल और इंजन पार्ट्स सहित व्यापक कैटलॉग।"],
            "position_title": "Genuine OEM और aftermarket को स्पष्ट रूप से अलग रखा गया है",
            "position": "जहाँ कैटलॉग किसी उत्पाद को genuine/OE-specified बताता है, वहीं उसे उसी रूप में सूचीबद्ध किया जाता है। ब्रांडेड aftermarket उत्पाद अलग रूप से सूचीबद्ध हैं और उन्हें केवल फिटमेंट के आधार पर OEM नहीं बताया जाता।",
            "service_title": "खरीद और वितरण सहायता",
            "service": "पार्ट नंबर, वाहन मॉडल, एप्लिकेशन और उत्पाद की फोटो के आधार पर पार्ट पहचान में सहायता दी जाती है। पूरे भारत में ऑर्डर सप्लाई किए जा सकते हैं; उपलब्धता, कीमत और compatibility को dispatch से पहले पुष्टि करना चाहिए।",
            "faq_title": "अक्सर पूछे जाने वाले प्रश्न",
            "faq": [("क्या Souviks पार्ट पहचानने में मदद कर सकता है?", "हाँ। पार्ट नंबर, वाहन विवरण या स्पष्ट फोटो भेजें; कैटलॉग में मिलान खोजने में सहायता की जा सकती है।"), ("क्या genuine और aftermarket दोनों पार्ट मिलते हैं?", "हाँ। दोनों प्रकार के उत्पाद अलग-अलग सूचीबद्ध हैं और उन्हें एक ही श्रेणी के रूप में प्रस्तुत नहीं किया जाता।"), ("कहाँ shipping होती है?", "Souviks पूरे भारत में ग्राहकों को सेवा देता है। डिलीवरी समय और freight ऑर्डर व destination पर निर्भर करते हैं।")],
        },
        "bn": {
            "cards": [("স্টোর ট্যুর", "Souviks স্টোর ও স্টকের একটি ছোট ভিডিও।", "inventory-part1.mp4"), ("স্টোরের ভেতরে", "দৈনন্দিন পার্টস ব্যবসার জন্য সাজানো স্টক ও তাক।", "store-interior.jpg"), ("পার্টস কাউন্টার", "গ্রাহকের জিজ্ঞাসা ও পার্ট শনাক্তকরণের জন্য ব্যবহৃত কাউন্টার।", "store-counter.jpg")],
            "b2b_title": "B2B পার্টস ক্রেতাদের জন্য তৈরি",
            "b2b": ["ওয়ার্কশপ, রিটেলার, ফ্লিট অপারেটর ও ডিস্ট্রিবিউটরদের জন্য কমার্শিয়াল-ভেহিকল ফোকাস।", "কেনার আগে পার্ট নম্বর, গাড়ি ও অ্যাপ্লিকেশন অনুযায়ী সহায়তা।", "স্টক থাকা পণ্যের জন্য সারা ভারতে শিপিং।", "ফিল্টার, বিয়ারিং, ক্লাচ, ব্রেক, লুব্রিক্যান্ট, ইলেকট্রিক্যাল ও ইঞ্জিন পার্টসসহ বিস্তৃত ক্যাটালগ।"],
            "position_title": "Genuine OEM ও aftermarket পরিষ্কারভাবে আলাদা",
            "position": "ক্যাটালগে যে পণ্য genuine/OE-specified হিসেবে চিহ্নিত, সেটিকে সেইভাবেই দেখানো হয়। ব্র্যান্ডেড aftermarket পণ্য আলাদা করে তালিকাভুক্ত এবং শুধু একই অ্যাপ্লিকেশনে ব্যবহারযোগ্য বলেই OEM হিসেবে দেখানো হয় না।",
            "service_title": "কেনাকাটা ও ডিস্ট্রিবিউশন সহায়তা",
            "service": "পার্ট নম্বর, গাড়ির মডেল, অ্যাপ্লিকেশন ও পণ্যের ছবি ব্যবহার করে পার্ট শনাক্ত করতে সাহায্য করা হয়। সারা ভারতে অর্ডার সরবরাহ করা যায়; dispatch-এর আগে availability, price ও compatibility নিশ্চিত করা উচিত।",
            "faq_title": "সাধারণ জিজ্ঞাসা",
            "faq": [("Souviks কি পার্ট শনাক্ত করতে সাহায্য করতে পারে?", "হ্যাঁ। পার্ট নম্বর, গাড়ির তথ্য বা পরিষ্কার ছবি পাঠালে ক্যাটালগে মিল খুঁজতে সাহায্য করা যায়।"), ("Genuine ও aftermarket দু ধরনের পার্ট কি পাওয়া যায়?", "হ্যাঁ। দু ধরনের পণ্য আলাদা ভাবে তালিকাভুক্ত এবং একই জিনিস হিসেবে উপস্থাপন করা হয় না।"), ("কোথায় shipping হয়?", "Souviks সারা ভারতের গ্রাহকদের পরিষেবা দেয়। delivery time ও freight অর্ডার এবং গন্তব্যের উপর নির্ভর করে।")],
        },
    }
    for lang in LANGUAGES:
        path = ROOT / lang / "about.html"
        if not path.exists():
            continue
        page = path.read_text(encoding="utf-8")
        t = T[lang]
        grid_open = re.search(
            r"""<div\b[^>]*class=["'][^"']*\bvideo-grid\b[^"']*["'][^>]*>""",
            page,
            flags=re.I,
        )
        if grid_open:
            grid_close_start = None
            div_depth = 1
            div_tags = re.compile(r"</?div\b[^>]*>", flags=re.I)
            for div_tag in div_tags.finditer(page, grid_open.end()):
                token = div_tag.group(0)
                if re.match(r"</div\b", token, flags=re.I):
                    div_depth -= 1
                    if div_depth == 0:
                        grid_close_start = div_tag.start()
                        break
                elif not re.search(r"/\s*>$", token):
                    div_depth += 1

            if grid_close_start is None:
                raise ValueError(f"Unclosed About page video grid: {path}")

            cards = ''.join(
                (
                    f'<div class="video-card about-video-card"><video controls preload="metadata" playsinline width="400" height="225"><source src="/assets/images/about/{fn}" type="video/mp4"></video><h3>{esc(title)}</h3><p>{esc(desc)}</p></div>'
                    if fn.lower().endswith(".mp4")
                    else f'<div class="video-card about-photo-card"><img src="/assets/images/about/{fn}" width="400" height="400" loading="lazy" decoding="async" alt="{esc(title)}"><h3>{esc(title)}</h3><p>{esc(desc)}</p></div>'
                )
                for title, desc, fn in t["cards"]
            )
            # Only replace the video-grid contents; preserve parent closers.
            page = page[:grid_open.end()] + cards + page[grid_close_start:]
        page = page.replace('<span class="video-coming-soon">Video coming soon</span>', '')
        marker = '<!-- ABOUT_TRUST_CONTEXT -->'
        if marker not in page:
            faq = ''.join(f'<details class="entity-faq-item"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q,a in t["faq"])
            proof = ''.join(f'<div class="why-card"><p>{esc(x)}</p></div>' for x in t["b2b"])
            section = f'''{marker}
<section class="about-trust-context section-spacing">
  <div class="container">
    <div class="section-heading"><h2>{esc(t["b2b_title"])}</h2></div>
    <div class="about-proof-grid">{proof}</div>
    <div class="about-context-columns"><div><h3>{esc(t["position_title"])}</h3><p>{esc(t["position"])}</p></div><div><h3>{esc(t["service_title"])}</h3><p>{esc(t["service"])}</p></div></div>
    <div class="entity-faq"><h3>{esc(t["faq_title"])}</h3>{faq}</div>
  </div>
</section>
'''
            anchor = '<div class="container">\n\n    <div class="cta-wrapper">'
            page = page.replace(anchor, section + '\n' + anchor, 1)

        # Always normalize the boundary between the video section and the B2B
        # section. The previous card-refresh logic removed these parent closers.
        video_section_start = page.find('<section class="store-videos section-spacing">')
        marker_at = page.find(marker, video_section_start) if video_section_start >= 0 else -1
        if video_section_start >= 0 and marker_at >= 0:
            grid_match = re.search(
                r"""<div\b[^>]*class=["'][^"']*\bvideo-grid\b[^"']*["'][^>]*>""",
                page[video_section_start:marker_at],
                flags=re.I,
            )
            if grid_match:
                grid_open_end = video_section_start + grid_match.end()
                div_depth = 1
                grid_close_end = None
                div_tags = re.compile(r"</?div\b[^>]*>", flags=re.I)
                for div_tag in div_tags.finditer(page, grid_open_end, marker_at):
                    token = div_tag.group(0)
                    if re.match(r"</div\b", token, flags=re.I):
                        div_depth -= 1
                        if div_depth == 0:
                            grid_close_end = div_tag.end()
                            break
                    elif not re.search(r"/\s*>$", token):
                        div_depth += 1

                if grid_close_end is None:
                    raise ValueError(f"Unclosed About page video grid: {path}")

                between = page[grid_close_end:marker_at]
                unexpected = re.sub(r"</(?:div|section)\s*>", "", between, flags=re.I).strip()
                if unexpected:
                    raise ValueError(f"Unexpected markup between About video grid and B2B section: {path}")
                # Reconstruct the expected container and section closers exactly once.
                page = (
                    page[:grid_close_end]
                    + "\n\n    </div>\n\n</section>\n\n"
                    + page[marker_at:]
                )

        # The legacy malformed page already carried the video-section closing
        # tag after the B2B section. Once that closing tag is restored before
        # the B2B section, remove the now-orphaned duplicate after it.
        page = re.sub(
            r'(<!-- ABOUT_TRUST_CONTEXT -->\s*<section class="about-trust-context section-spacing">[\s\S]*?</section>)\s*</section>(\s*<div class="container">\s*<div class="cta-wrapper">)',
            r'\1\2',
            page,
            count=1,
            flags=re.I,
        )

        path.write_text(page, encoding="utf-8")

def main():
    catalogue_path = ROOT / "assets/data/catalogue-index.json"
    catalogue = json.loads(catalogue_path.read_text(encoding="utf-8"))
    catalogue_by_id = {
        clean(product.get("id")): product
        for product in catalogue
        if isinstance(product, dict) and clean(product.get("id"))
    }
    apply_product_schema_identity_suppressions(catalogue_by_id)
    overrides_path = ROOT / "assets/data/vehicle-compatibility-overrides-2026-12-05.json"
    if overrides_path.is_file():
        manifest = json.loads(overrides_path.read_text(encoding="utf-8"))
        overrides = manifest.get("product_vehicle_overrides") if isinstance(manifest, dict) else None
        if not isinstance(manifest, dict) or manifest.get("schema_version") != 1 or not isinstance(overrides, dict):
            raise ValueError("Vehicle compatibility override manifest has an unsupported schema.")
        by_id = {clean(product.get("id")): product for product in catalogue if clean(product.get("id"))}
        missing = sorted(set(overrides) - set(by_id))
        if missing:
            raise ValueError("Vehicle compatibility overrides reference missing SKUs: " + ", ".join(missing))
        for product_id, values in overrides.items():
            if not isinstance(values, list) or any(not clean(value) for value in values):
                raise ValueError(f"{product_id}: vehicle compatibility override must be a list of non-empty labels.")
            by_id[product_id]["vehicles"] = list(dict.fromkeys(clean(value) for value in values))

    normalized_fitments = normalize_vehicle_applications(catalogue)
    catalogue_path.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if normalized_fitments:
        print(f"Vehicle fitments normalized: {normalized_fitments} products.")
    brands = json.loads((ROOT / "assets/data/brands.json").read_text(encoding="utf-8"))
    categories = json.loads((ROOT / "assets/data/categories.json").read_text(encoding="utf-8"))
    vehicles = json.loads((ROOT / "assets/data/vehicles.json").read_text(encoding="utf-8"))
    entity_indexes = build_entity_link_indexes(brands, categories, vehicles, catalogue)
    enrich_entity_pages("brand", brands, catalogue, entity_indexes)
    enrich_entity_pages("category", categories, catalogue, entity_indexes)
    sync_category_listing_pages(categories)
    enrich_entity_pages("vehicle", vehicles, catalogue, entity_indexes)
    sync_product_compatibility_buttons(catalogue, vehicles)
    (ROOT / "assets/data/brands.json").write_text(json.dumps(brands, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "assets/data/categories.json").write_text(json.dumps(categories, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "assets/data/vehicles.json").write_text(json.dumps(vehicles, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    enrich_about()

if __name__ == "__main__":
    main()
