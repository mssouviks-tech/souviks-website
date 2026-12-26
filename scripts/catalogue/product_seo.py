"""Product-page SEO text and structured-data helpers.

These helpers use only existing catalogue facts. They do not invent stock
status, ratings, reviews, compatibility, or manufacturer claims.
"""
from __future__ import annotations

import html
import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any

from product_title import shorten_product_name_for_title
from application_display import public_applications

MAX_META_DESCRIPTION = 158
MIN_META_DESCRIPTION = 70

BOILERPLATE_PATTERNS = (
    r"supports the mechanical linkage or assembly identified by the product name",
    r"allowing its connected parts to",
    r"identified by the product name",
    r"confirm the part number and vehicle application before ordering",
)
TAG_RE = re.compile(r"<[^>]+>")
SPACE_RE = re.compile(r"\s+")
SENTENCE_SPLIT_RE = re.compile(r"(?<!No\.)(?<=[.!?])\s+(?=[A-Z0-9])", flags=re.IGNORECASE)

META_SUFFIXES = {
    "en": "Check part fitment, current price and availability with Souviks.",
    "hi": "Souviks से सही पार्ट फिटमेंट, वर्तमान कीमत और उपलब्धता की पुष्टि करें।",
    "bn": "Souviks-এ সঠিক পার্ট ফিটমেন্ট, বর্তমান মূল্য ও উপলভ্যতা যাচাই করুন।",
}

AVAILABILITY_MAP = {
    "in stock": "https://schema.org/InStock",
    "in_stock": "https://schema.org/InStock",
    "instock": "https://schema.org/InStock",
    "out of stock": "https://schema.org/OutOfStock",
    "out_of_stock": "https://schema.org/OutOfStock",
    "outofstock": "https://schema.org/OutOfStock",
    "preorder": "https://schema.org/PreOrder",
    "pre_order": "https://schema.org/PreOrder",
    "pre-order": "https://schema.org/PreOrder",
    "backorder": "https://schema.org/BackOrder",
    "back_order": "https://schema.org/BackOrder",
    "back-order": "https://schema.org/BackOrder",
    "limited availability": "https://schema.org/LimitedAvailability",
    "limited_availability": "https://schema.org/LimitedAvailability",
    "limitedavailability": "https://schema.org/LimitedAvailability",
    "sold out": "https://schema.org/SoldOut",
    "sold_out": "https://schema.org/SoldOut",
    "soldout": "https://schema.org/SoldOut",
    "discontinued": "https://schema.org/Discontinued",
}


def clean_text(value: Any) -> str:
    """Decode entities, remove markup, and normalize whitespace."""
    raw = html.unescape(str(value or ""))
    raw = TAG_RE.sub(" ", raw)
    return SPACE_RE.sub(" ", raw).strip()


def values(value: Any) -> list[str]:
    """Return clean values from catalogue arrays or delimited strings."""
    if isinstance(value, (list, tuple, set)):
        candidates = value
    else:
        candidates = re.split(r"[,;]", clean_text(value))
    out: list[str] = []
    seen: set[str] = set()
    for entry in candidates:
        item = clean_text(entry)
        if item and item.casefold() not in seen:
            seen.add(item.casefold())
            out.append(item)
    return out


def product_identity(product: dict[str, Any]) -> str:
    brand = clean_text(product.get("brand_name") or product.get("brand"))
    name = clean_text(product.get("product_name") or product.get("name"))
    if brand and name and not name.casefold().startswith(brand.casefold()):
        return f"{brand} {name}"
    return name or brand


def product_part_number(product: dict[str, Any]) -> str:
    # Some manufacturer-backed MPNs are allowed in Product structured data
    # while public part-number disclosure remains suppressed for the PDP.
    if product.get("suppress_public_part_number") is True:
        return ""
    # The catalogue's part_number is the branded product number. The
    # manufacturer_part_number field is often an OEM/vehicle cross-reference.
    return clean_text(
        product.get("part_number")
        or product.get("partNumber")
        or product.get("manufacturer_part_number")
    )


def is_weak_product_description(description: Any) -> bool:
    """Flag missing/thin text and the known generic description templates."""
    normalized = clean_text(description)
    if len(normalized) < 80:
        return True
    lowered = normalized.casefold()
    if any(re.search(pattern, lowered, flags=re.I) for pattern in BOILERPLATE_PATTERNS):
        return True
    if re.search(r"(?:^|[.!?]\s*)compatible vehicles\.?$", lowered):
        return True
    return False


def build_factual_product_description(product: dict[str, Any]) -> str:
    """Create a catalogue-fact fallback without purchase instructions or guesses.

    This is intentionally conservative when a proper component description is
    absent: it reports the product identity and recorded catalogue references,
    rather than inventing a mechanical function or a stock claim.
    """
    identity = product_identity(product)
    part = product_part_number(product)
    category = clean_text(product.get("category_name") or product.get("category"))
    subcategory = clean_text(product.get("subcategory_name") or product.get("subcategory"))
    applications = public_applications(product.get("applications"))
    vehicles = values(product.get("vehicles"))

    scope = subcategory or category or "commercial-vehicle spare-parts"
    lead = identity or "This catalogue item"
    if part and part.casefold() not in lead.casefold():
        lead += f" (Part No. {part})"
    description = f"{lead} is listed in Souviks' {scope} range"
    if category and subcategory and category.casefold() != subcategory.casefold():
        description += f" within {category}"
    description += "."

    facts: list[str] = []
    if part and part.casefold() not in lead.casefold():
        facts.append(f"Catalogue part number: {part}.")
    if applications:
        facts.append("Recorded applications: " + ", ".join(applications[:5]) + ".")
    if vehicles and not (len(vehicles) == 1 and vehicles[0].casefold() == "universal"):
        facts.append("Vehicle references: " + ", ".join(vehicles[:5]) + ".")
    return " ".join([description, *facts]).strip()


def build_product_schema_description(product: dict[str, Any]) -> str:
    """Return the full product description for visible copy and Product JSON-LD."""
    description = clean_text(product.get("description"))
    if is_weak_product_description(description):
        description = build_factual_product_description(product)

    vehicles = values(product.get("vehicles"))
    if vehicles and not (len(vehicles) == 1 and vehicles[0].casefold() == "universal"):
        lowered = description.casefold()
        if not all(vehicle.casefold() in lowered for vehicle in vehicles[:5]):
            description = description.rstrip(" .") + ". Compatible vehicle references: " + ", ".join(vehicles[:5]) + "."
    return SPACE_RE.sub(" ", description).strip()


def _first_sentences(text: str) -> list[str]:
    text = clean_text(text)
    if not text:
        return []
    chunks = [chunk.strip() for chunk in SENTENCE_SPLIT_RE.split(text) if chunk.strip()]
    return chunks or [text]


def _truncate_word_boundary(text: str, limit: int) -> str:
    """Truncate with an ellipsis, never cutting a word or leaving punctuation dangling."""
    if len(text) <= limit:
        return text
    if limit < 2:
        return "…"[:limit]
    fragment = text[: limit - 1].rsplit(" ", 1)[0].rstrip(" ,;:-")
    if not fragment:
        fragment = text[: limit - 1].rstrip(" ,;:-")
    return fragment.rstrip(" .") + "…"


def _meta_context_candidates(
    product: dict[str, Any],
    language: str,
    existing_text: str,
) -> list[str]:
    """Build short, factual fitment/application qualifiers absent from the snippet."""
    existing = clean_text(existing_text).casefold()
    language = str(language or "en").lower()
    labels = {
        "en": {"vehicles": "For", "applications": "Application"},
        "hi": {"vehicles": "वाहन अनुप्रयोग", "applications": "अनुप्रयोग"},
        "bn": {"vehicles": "গাড়ির প্রয়োগ", "applications": "প্রয়োগ"},
    }.get(language, {"vehicles": "For", "applications": "Application"})

    contexts: list[str] = []
    vehicle_values = values(product.get("vehicles"))
    universal = any(value.casefold() == "universal" for value in vehicle_values)
    vehicles = [
        value for value in vehicle_values
        if value.casefold() != "universal" and value.casefold() not in existing
    ]
    if vehicles:
        for count in range(min(3, len(vehicles)), 0, -1):
            listed = ", ".join(vehicles[:count])
            if universal and "universal" not in existing:
                contexts.append(f"Universal fitment; also for {listed}")
            else:
                contexts.append(f"{labels['vehicles']}: {listed}")
    elif universal and "universal" not in existing:
        contexts.append("Universal fitment")

    applications = [
        value for value in public_applications(product.get("applications"))
        if value.casefold() not in existing
    ]
    for count in range(min(2, len(applications)), 0, -1):
        contexts.append(f"{labels['applications']}: {', '.join(applications[:count])}")
    return contexts


def _append_meta_context(
    lead: str,
    contexts: list[str],
    suffix: str,
    limit: int,
) -> str | None:
    """Append a factual qualifier while preserving punctuation and the length cap."""
    base = clean_text(lead)
    for context in contexts:
        qualifier = clean_text(context).rstrip(".")
        if not base or not qualifier:
            continue
        separator = " " if base.endswith("…") else ". "
        candidate = base.rstrip(" .") + separator + qualifier + ". " + suffix
        if MIN_META_DESCRIPTION <= len(candidate) <= limit:
            return candidate
    return None



PART_NUMBER_SUFFIX_RE = re.compile(r"\s+\(Part No\.\s+[^)]+\)$", flags=re.I)


def _shorten_identity_for_meta(identity: str, limit: int) -> str:
    """Shorten a long identity while retaining its part number and variant suffix."""
    value = clean_text(identity)
    if len(value) <= limit:
        return value

    part_match = PART_NUMBER_SUFFIX_RE.search(value)
    if part_match:
        name = value[:part_match.start()].rstrip()
        part_suffix = part_match.group(0)
        name_budget = limit - len(part_suffix)
        if name_budget >= 8:
            shortened_name = shorten_product_name_for_title(name, name_budget)
            candidate = shortened_name.rstrip() + part_suffix
            if shortened_name and len(candidate) <= limit:
                return candidate

    return shorten_product_name_for_title(value, limit)


@lru_cache(maxsize=1)
def _load_product_meta_description_overrides() -> dict[str, dict[str, Any]]:
    """Load the reviewed per-SKU metadata override manifest, if present."""
    path = (
        Path(__file__).resolve().parents[2]
        / "assets"
        / "data"
        / "product-meta-description-overrides-2026-12-21.json"
    )
    if not path.is_file():
        return {}

    payload = json.loads(path.read_text(encoding="utf-8"))
    if (
        not isinstance(payload, dict)
        or payload.get("schema_version") != 1
        or not isinstance(payload.get("overrides"), dict)
    ):
        raise ValueError("Product meta-description override manifest has an unsupported schema.")

    overrides = payload["overrides"]
    for product_id, record in overrides.items():
        if not isinstance(product_id, str) or not isinstance(record, dict):
            raise ValueError("Product meta-description overrides must be keyed by SKU.")
        if not isinstance(record.get("brand"), str) or not isinstance(record.get("part_number"), str):
            raise ValueError(f"{product_id}: override must declare its expected brand and part number.")
        if not any(isinstance(record.get(language), str) for language in ("en", "hi", "bn")):
            raise ValueError(f"{product_id}: override has no supported localized description.")
    return overrides


def _approved_product_meta_description_override(
    product: dict[str, Any],
    language: str,
    limit: int,
) -> str | None:
    """Return a bounded override only when its SKU, brand and part identity still match."""
    product_id = clean_text(product.get("id"))
    record = _load_product_meta_description_overrides().get(product_id)
    if not record:
        return None

    brand = clean_text(product.get("brand_name") or product.get("brand"))
    expected_brand = clean_text(record.get("brand"))
    if brand.casefold() != expected_brand.casefold():
        raise ValueError(f"{product_id}: meta-description override brand does not match the catalogue.")

    part_number = product_part_number(product)
    source_part_number = clean_text(product.get("part_number") or product.get("partNumber") or product.get("manufacturer_part_number"))
    expected_part_number = clean_text(record.get("part_number"))
    part_required_in_meta = record.get("part_required_in_meta", True) is not False
    if source_part_number != expected_part_number:
        raise ValueError(f"{product_id}: meta-description override part identity does not match the catalogue.")
    if product.get("suppress_public_part_number") is True and part_required_in_meta:
        raise ValueError(f"{product_id}: meta-description override requires a part number that is suppressed on the public page.")
    if product.get("suppress_public_part_number") is not True and part_number != expected_part_number:
        raise ValueError(f"{product_id}: meta-description override part identity does not match the catalogue.")

    candidate = record.get(str(language or "en").lower())
    if candidate is None:
        return None
    if not isinstance(candidate, str):
        raise ValueError(f"{product_id}: localized meta-description override must be text.")

    candidate = SPACE_RE.sub(" ", candidate).strip()
    if not MIN_META_DESCRIPTION <= len(candidate) <= limit:
        raise ValueError(f"{product_id}: meta-description override must be between 70 and {limit} characters.")
    if part_required_in_meta and part_number and part_number.casefold() not in candidate.casefold():
        raise ValueError(f"{product_id}: meta-description override must retain the complete public part number.")
    if not part_required_in_meta and part_number and part_number.casefold() in candidate.casefold():
        raise ValueError(f"{product_id}: meta-description override must not publish the suppressed part number.")
    return candidate


def build_product_meta_description(
    product: dict[str, Any],
    language: str = "en",
    max_length: int = MAX_META_DESCRIPTION,
) -> str:
    """Build a factual, useful page-specific search snippet from 70 to 158 chars."""
    limit = max(MIN_META_DESCRIPTION, min(int(max_length), MAX_META_DESCRIPTION))
    override = _approved_product_meta_description_override(
        product,
        str(language or "en").lower(),
        limit,
    )
    if override:
        return override

    suffix = META_SUFFIXES.get(str(language or "en").lower(), META_SUFFIXES["en"])
    detail = build_product_schema_description(product)
    identity = product_identity(product)
    part = product_part_number(product)

    def finalize(candidate: str) -> str:
        """Preserve a complete part number and remove dangling text before it."""
        reference = re.search(r"\s+\(Part No\.", candidate, flags=re.IGNORECASE)
        if reference:
            identity_fragment = candidate[: reference.start()].rstrip()
            # A bounded snippet can hit the middle of a component list. Do not
            # leave a conjunction/operator immediately before the part reference.
            identity_fragment = re.sub(
                r"(?:\b(?:and|or|with|of|for|plus)|[&+])\s*$",
                "",
                identity_fragment,
                flags=re.IGNORECASE,
            ).rstrip()
            opening = identity_fragment.rfind("(")
            closing = identity_fragment.rfind(")")
            if opening > closing:
                identity_fragment = identity_fragment[:opening].rstrip()
            candidate = identity_fragment + candidate[reference.start():]
        if part and part.casefold() not in candidate.casefold():
            safe_identity = _part_number_safe_meta_identity(
                identity_lead or identity or detail,
                part,
                suffix,
                limit,
            )
            if safe_identity:
                return safe_identity
        return _truncate_word_boundary(candidate, limit)

    # Put the buyer-searchable product identifier early. This also makes
    # otherwise similar listings more distinguishable when an MPN is known.
    identity_lead = identity
    if part and part.casefold() not in identity_lead.casefold():
        identity_lead = f"{identity_lead} (Part No. {part})" if identity_lead else f"Part No. {part}"

    detail_lower = detail.casefold()
    if identity and detail_lower.startswith(identity.casefold()):
        # The factual product description may already contain the exact
        # "(Part No. ...)" suffix. Add it only when the description does not;
        # duplicating it can push the real first sentence beyond the snippet cap.
        if not part or part.casefold() not in detail_lower:
            detail = identity_lead + detail[len(identity):]
    elif identity and identity.casefold() not in detail_lower:
        detail = f"{identity_lead}. {detail}".strip()
    elif part and part.casefold() not in detail_lower:
        detail = f"{identity_lead}. {detail}".strip()
    elif not identity and part and part.casefold() not in detail_lower:
        detail = f"Part No. {part}. {detail}".strip()

    sentences = _first_sentences(detail)
    if not sentences:
        detail = (
            identity_lead
            or clean_text(product.get("category_name") or product.get("category"))
            or "Commercial-vehicle spare parts from Souviks."
        )
        sentences = [detail]

    suffix_budget = limit - len(suffix) - 1
    chosen: list[str] = []
    for sentence in sentences:
        candidate = " ".join([*chosen, sentence])
        if len(candidate) <= suffix_budget:
            chosen.append(sentence)
        else:
            break

    if chosen:
        main = " ".join(chosen)
        candidate = main + " " + suffix
        if MIN_META_DESCRIPTION <= len(candidate) <= limit:
            contextual = _append_meta_context(
                main,
                _meta_context_candidates(product, language, main),
                suffix,
                limit,
            )
            return finalize(contextual or candidate)

    # If the opening description sentence is too long, start from the actual
    # catalogue identity instead of cutting the description at its first words.
    # This preserves meaningful distinctions such as 4 mm vs 5 mm, LH vs RH,
    # or a numbered type when the qualifier appears at the end of the name.
    for context in _meta_context_candidates(product, language, identity_lead):
        contextual = _append_meta_context(identity_lead, [context], suffix, limit)
        if contextual:
            return finalize(contextual)

    identity_lead_short = _shorten_identity_for_meta(identity_lead, suffix_budget)
    identity_candidate = identity_lead_short.rstrip(" .") + " " + suffix
    if MIN_META_DESCRIPTION <= len(identity_candidate) <= limit:
        return finalize(identity_candidate)

    # As a conservative fallback for sparse records with no useful identity,
    # use a word-boundary-safe extract of the existing factual description.
    for context in _meta_context_candidates(product, language, ""):
        lead_budget = suffix_budget - len(context) - 2
        if lead_budget < 24:
            continue
        lead = _truncate_word_boundary(detail, lead_budget)
        contextual = _append_meta_context(lead, [context], suffix, limit)
        if contextual:
            return finalize(contextual)

    # A short first sentence can fit beside the CTA yet still produce a weak
    # sub-70-character snippet. Use more of the catalogue description up to
    # the snippet budget instead of dropping product context.
    lead = _truncate_word_boundary(detail, suffix_budget)
    candidate = lead.rstrip(" .") + " " + suffix
    if MIN_META_DESCRIPTION <= len(candidate) <= limit:
        return finalize(candidate)

    # Conservative last resort for sparse records: include a catalogue identity
    # and a relevant product-range descriptor before the localized CTA.
    category = clean_text(
        product.get("subcategory_name")
        or product.get("subcategory")
        or product.get("category_name")
        or product.get("category")
    )
    applications = public_applications(product.get("applications"))
    extra_parts = []
    if category and category.casefold() not in identity_lead.casefold():
        extra_parts.append(category)
    if applications:
        extra_parts.append(", ".join(applications[:2]))
    expanded = " ".join(part for part in [identity_lead, *extra_parts] if part).strip()
    if not expanded:
        expanded = "Commercial-vehicle spare parts"
    expanded = _truncate_word_boundary(expanded, suffix_budget)
    candidate = expanded.rstrip(" .") + " " + suffix
    if len(candidate) < MIN_META_DESCRIPTION:
        # Keep the call-to-action language factual and never imply stock status.
        fallback = _truncate_word_boundary(
            (identity_lead + ". " if identity_lead else "")
            + "Commercial-vehicle spare parts. ",
            max(1, suffix_budget),
        ).rstrip(" .")
        candidate = fallback + " " + suffix
    return finalize(candidate)


def _part_number_safe_meta_identity(
    identity: str,
    part_number: str,
    suffix: str,
    limit: int,
) -> str | None:
    """Build a final snippet that never truncates the recorded part number."""
    part = clean_text(part_number)
    if not part:
        return None
    identity_text = clean_text(identity) or "Commercial vehicle spare parts"
    part_label = f"(Part No. {part})"
    identity_budget = limit - len(part_label) - len(suffix) - 2
    if identity_budget < 1:
        return None
    shortened_identity = shorten_product_name_for_title(identity_text, identity_budget)
    candidate = f"{shortened_identity} {part_label} {suffix}".strip()
    if (
        MIN_META_DESCRIPTION <= len(candidate) <= limit
        and part.casefold() in candidate.casefold()
    ):
        return candidate
    return None


def schema_availability_url(product: dict[str, Any]) -> str | None:
    """Map only an explicit, recognized stock state to Schema.org availability."""
    for field in ("availability", "availability_status", "stock_status"):
        raw = clean_text(product.get(field))
        if not raw:
            continue
        if raw in AVAILABILITY_MAP:
            return AVAILABILITY_MAP[raw]
        if raw.casefold() in {key.casefold() for key in AVAILABILITY_MAP}:
            return AVAILABILITY_MAP[next(key for key in AVAILABILITY_MAP if key.casefold() == raw.casefold())]
        normalized = raw.rstrip("/").casefold()
        prefix = "https://schema.org/"
        if normalized.startswith(prefix.casefold()):
            value = raw.rstrip("/").rsplit("/", 1)[-1]
            mapped = AVAILABILITY_MAP.get(value.casefold())
            if mapped:
                return mapped
    return None

ITEM_CONDITION_MAP = {
    "new": "https://schema.org/NewCondition",
    "new condition": "https://schema.org/NewCondition",
    "newcondition": "https://schema.org/NewCondition",
    "used": "https://schema.org/UsedCondition",
    "used condition": "https://schema.org/UsedCondition",
    "usedcondition": "https://schema.org/UsedCondition",
    "refurbished": "https://schema.org/RefurbishedCondition",
    "refurbished condition": "https://schema.org/RefurbishedCondition",
    "refurbishedcondition": "https://schema.org/RefurbishedCondition",
    "damaged": "https://schema.org/DamagedCondition",
    "damaged condition": "https://schema.org/DamagedCondition",
    "damagedcondition": "https://schema.org/DamagedCondition",
}


def schema_item_condition_url(product: dict[str, Any]) -> str | None:
    """Map only an explicit, recognized product condition to Schema.org."""
    for field in ("condition", "item_condition", "itemCondition"):
        raw = clean_text(product.get(field))
        if not raw:
            continue
        mapped = ITEM_CONDITION_MAP.get(raw.casefold())
        if mapped:
            return mapped
        normalized = raw.rstrip("/")
        prefix = "https://schema.org/"
        if normalized.casefold().startswith(prefix.casefold()):
            enum_value = normalized.rsplit("/", 1)[-1]
            mapped = ITEM_CONDITION_MAP.get(enum_value.casefold())
            if mapped:
                return mapped
    return None


def sync_product_offer_facts_markup(
    source_html: str,
    product: dict[str, Any],
    language: str = "en",
) -> str:
    """Render verified availability and condition consistently on the product page."""
    lang = language if language in {"en", "hi", "bn"} else "en"
    availability_url = schema_availability_url(product)
    condition_url = schema_item_condition_url(product)

    if availability_url == "https://schema.org/InStock":
        stock_labels = {
            "en": "In Stock",
            "hi": "स्टॉक में उपलब्ध",
            "bn": "স্টকে উপলব্ধ",
        }
        stock_pattern = re.compile(
            r'(<span\b(?=[^>]*class=["\'][^"\']*\bpdp-stock\b[^"\']*["\'])[^>]*>)(.*?)(</span>)',
            flags=re.I | re.S,
        )
        source_html, stock_count = stock_pattern.subn(
            lambda match: match.group(1) + html.escape(stock_labels[lang], quote=False) + match.group(3),
            source_html,
            count=1,
        )
        if stock_count != 1:
            raise ValueError("Could not render verified stock status in product page badge")

    if condition_url:
        condition_enum = condition_url.rsplit("/", 1)[-1]
        condition_labels = {
            "NewCondition": {
                "en": ("Condition", "New"),
                "hi": ("स्थिति", "नया"),
                "bn": ("অবস্থা", "নতুন"),
            },
            "UsedCondition": {
                "en": ("Condition", "Used"),
                "hi": ("स्थिति", "पुराना"),
                "bn": ("অবস্থা", "ব্যবহৃত"),
            },
            "RefurbishedCondition": {
                "en": ("Condition", "Refurbished"),
                "hi": ("स्थिति", "नवीनीकृत"),
                "bn": ("অবস্থা", "পুনর্নবীকৃত"),
            },
            "DamagedCondition": {
                "en": ("Condition", "Damaged"),
                "hi": ("स्थिति", "क्षतिग्रस्त"),
                "bn": ("অবস্থা", "ক্ষতিগ্রস্ত"),
            },
        }
        label, value = condition_labels[condition_enum][lang]
        row_pattern = re.compile(
            r'<div\b[^>]*class=["\'][^"\']*\bpdp-row\b[^"\']*["\'][^>]*>\s*'
            r'<strong>\s*(?:Condition|Product Condition|स्थिति|अवस्था|অবস্থা|পণ্যের অবস্থা)\s*</strong>\s*'
            r'<span>.*?</span>\s*</div>',
            flags=re.I | re.S,
        )
        source_html = row_pattern.sub("", source_html)
        condition_row = (
            '<div class="pdp-row"><strong>'
            + html.escape(label, quote=False)
            + '</strong><span>'
            + html.escape(value, quote=False)
            + '</span></div>'
        )
        meta_pattern = re.compile(
            r'(<div\b(?=[^>]*class=["\'][^"\']*\bpdp-meta\b[^"\']*["\'])[^>]*>.*?)'
            r'(</div>\s*<section\b[^>]*id=["\']product-delivery-estimator["\'])',
            flags=re.I | re.S,
        )
        source_html, meta_count = meta_pattern.subn(
            lambda match: match.group(1) + condition_row + match.group(2),
            source_html,
            count=1,
        )
        if meta_count != 1:
            raise ValueError("Could not insert verified condition into product metadata")
    return source_html


def sync_product_page_identity_markup(source_html: str, product: dict[str, Any]) -> str:
    """Keep the visible PDP heading and primary-image accessibility labels on the catalogue name.

    The embedded product record can already be correct while an old static
    shell still carries a stale H1 or image alt. Do not condition this repair
    on comparing the embedded name: synchronize the visible HTML every build.
    """
    name = clean_text(product.get("product_name") or product.get("name"))
    if not name:
        return source_html

    escaped_text = html.escape(name, quote=False)
    escaped_attr = html.escape(name, quote=True)

    h1_pattern = re.compile(
        r'(<h1\b[^>]*class=["\'][^"\']*\bpdp-title\b[^"\']*["\'][^>]*>)(.*?)(</h1>)',
        flags=re.I | re.S,
    )
    source_html = h1_pattern.sub(
        lambda match: match.group(1) + escaped_text + match.group(3),
        source_html,
        count=1,
    )

    image_alt_pattern = re.compile(
        r'(<img\b(?=[^>]*\bid=["\']pdpMainImage["\'])[^>]*\balt=["\'])([^"\']*)(["\'])',
        flags=re.I | re.S,
    )
    source_html = image_alt_pattern.sub(
        lambda match: match.group(1) + escaped_attr + match.group(3),
        source_html,
        count=1,
    )

    main_image_label_pattern = re.compile(
        r'(<div\b(?=[^>]*class=["\'][^"\']*\bpdp-main-image\b[^"\']*["\'])[^>]*\baria-label=["\'])([^"\']*)(["\'])',
        flags=re.I | re.S,
    )
    source_html = main_image_label_pattern.sub(
        lambda match: (
            match.group(1)
            + html.escape(f"Enlarge {name} image", quote=True)
            + match.group(3)
        ),
        source_html,
        count=1,
    )
    return source_html


def sync_product_page_vehicle_summary_markup(
    source_html: str,
    vehicles: Any,
    language: str = "en",
) -> str:
    """Refresh the PDP's visible Compatible Vehicles row from approved catalogue fitment."""
    vehicle_values = values(vehicles)
    fallback = {
        "en": "Confirm vehicle application",
        "hi": "वाहन अनुप्रयोग की पुष्टि करें",
        "bn": "গাড়ির প্রয়োগ নিশ্চিত করুন",
    }.get(str(language or "en").lower(), "Confirm vehicle application")
    summary = ", ".join(vehicle_values) if vehicle_values else fallback

    row_pattern = re.compile(
        r'(<div\b[^>]*class=["\'][^"\']*\bpdp-row\b[^"\']*["\'][^>]*>\s*'
        r'<strong>\s*(?:Compatible Vehicles|संगत वाहन|उपयुक्त वाहन|সামঞ্জস্যপূর্ণ যানবাহন|সামঞ্জস্যপূর্ণ গাড়ি|উপযুক্ত যানবাহন|উপযুক্ত গাড়ি)\s*</strong>\s*<span>)(.*?)(</span>)',
        flags=re.I | re.S,
    )
    return row_pattern.sub(
        lambda match: match.group(1) + html.escape(summary, quote=False) + match.group(3),
        source_html,
        count=1,
    )
