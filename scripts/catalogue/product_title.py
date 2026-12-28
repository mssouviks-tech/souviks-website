"""Product title shortening and deterministic variant disambiguation."""
from __future__ import annotations

import re
from collections import defaultdict
from typing import Any

# A few trailing suffixes distinguish otherwise identical commercial-vehicle
# parts. Keep these when fitting a title into the site's 70-character cap.
DISTINGUISHING_SUFFIX_RE = re.compile(
    r"(?P<suffix>\s+(?:"
    r"\d+(?:\.\d+)?\s*mm\s+THICKNESS|"
    r"\d+(?:\.\d+)?\s+(?:MM|DIA)|"
    r"\d+(?:st|nd|rd|th)\s+(?:O/S|U/S)|"
    r"STANDARD|STD|"
    r"BS[0-9]+|"
    r"P\d+\s+(?:LH|RH)|"
    r"HYWA\s+(?:LH|RH)|"
    r"(?:[A-Z][A-Z-]*\s+){1,2}TYPE\s+[A-Z0-9]+|"
    r"(?:MAIN|AUX)\s+LEAF\s+AUX-[A-Z0-9]+|"
    r"TYPE\s+[A-Z0-9]+|"
    r"AUX-[A-Z0-9]+|"
    r"SPINON(?:\s+BS[0-9]+)?|"
    r"HIGH\s+FLOW|"
    r"(?:LH|RH|LHS|RHS|L/H|R/H|LEFT(?:-HAND)?|RIGHT(?:-HAND)?|N/S|O/S)"
    r")\s*[.)]?)$",
    flags=re.IGNORECASE,
)


INCOMPLETE_TRAILING_WORDS = {"and", "or", "with", "of", "for", "plus"}

# GSC-supported concise product-name projections. These values affect only the
# document-title string; the catalogue name, H1, description, fitment and schema
# retain the full verified source identity.
SEO_PRODUCT_NAME_OVERRIDES: dict[str, str] = {
    "SVKS000981": "DEF 20L Bucket",
    "SVKS000188": "Water Pump ACE/Magic",
}


def seo_product_name_for_title(product_id: str, product_name: str) -> str:
    """Return an evidence-backed compact name for the HTML title only."""
    key = re.sub(r"\s+", " ", str(product_id or "")).strip()
    return SEO_PRODUCT_NAME_OVERRIDES.get(key, str(product_name or "").strip())



def _trim_incomplete_product_phrase(fragment: str) -> str:
    """Avoid SEO titles ending with a dangling operator or an open qualifier."""
    value = str(fragment or "").rstrip(" ,;:-+&/(")

    # Do not publish a partial parenthetical component list such as
    # "(CP + PR +" when its closing bracket and remaining items were truncated.
    opening = value.rfind("(")
    closing = value.rfind(")")
    if opening > closing:
        value = value[:opening].rstrip(" ,;:-+&/(")

    words = value.split()
    while words and words[-1].casefold() in INCOMPLETE_TRAILING_WORDS:
        words.pop()
    return " ".join(words).rstrip(" ,;:-+&/(")


def _complete_word_prefix(value: str, limit: int) -> str:
    """Keep a whole final word when the limit lands exactly on its boundary."""
    fragment = value[:limit]
    if len(value) > limit and not value[limit].isspace():
        fragment = fragment.rsplit(" ", 1)[0]
    return fragment


def shorten_product_name_for_title(name: str, max_length: int) -> str:
    """Shorten a product name at word boundaries, retaining a terminal variant."""
    value = re.sub(r"\s+", " ", str(name or "")).strip()
    limit = max(0, int(max_length))
    if len(value) <= limit:
        return value
    if limit == 0:
        return ""

    match = DISTINGUISHING_SUFFIX_RE.search(value)
    if match:
        suffix = match.group("suffix")
        stem = value[:match.start()].rstrip(" ,;:-")
        stem_budget = limit - len(suffix)
        if stem_budget >= 3:
            fragment = _trim_incomplete_product_phrase(
                _complete_word_prefix(stem, stem_budget)
            )
            if not fragment:
                fragment = _trim_incomplete_product_phrase(stem[:stem_budget])
            candidate = fragment + suffix
            if candidate and len(candidate) <= limit:
                return candidate

    fragment = _trim_incomplete_product_phrase(
        _complete_word_prefix(value, limit)
    )
    if not fragment:
        fragment = _trim_incomplete_product_phrase(value[:limit])
    return fragment or value[:limit]


def unique_vehicle_title_variants(products: list[dict[str, Any]]) -> dict[str, str]:
    """Return recorded fitment qualifiers for otherwise identical product identities.

    Only records sharing brand, manufacturer part number and normalized product
    name qualify. Every member must have a non-empty, non-Universal vehicle
    profile, and each member's complete profile must differ. Multi-vehicle and
    overlapping fitment sets are allowed because the qualifier describes the
    exact fitment recorded for that catalogue record. This changes titles only;
    it does not alter fitment, product data, URLs or canonical records.
    """
    groups: dict[tuple[str, str, str], list[tuple[str, tuple[str, ...]]]] = defaultdict(list)
    for product in products:
        product_id = re.sub(r"\s+", " ", str(product.get("id") or "")).strip()
        brand = re.sub(
            r"\s+", " ", str(product.get("brand_name") or product.get("brand") or "")
        ).strip()
        part = re.sub(
            r"\s+",
            " ",
            str(
                product.get("manufacturer_part_number")
                or product.get("part_number")
                or product.get("partNumber")
                or ""
            ),
        ).strip()
        name = re.sub(
            r"\s+", " ", str(product.get("product_name") or product.get("name") or "")
        ).strip()
        raw_vehicles = product.get("vehicles") or []
        if isinstance(raw_vehicles, str):
            candidates = re.split(r"[,;]", raw_vehicles)
        elif isinstance(raw_vehicles, (list, tuple, set)):
            candidates = list(raw_vehicles)
        else:
            candidates = []

        vehicles: list[str] = []
        seen_vehicles: set[str] = set()
        for candidate in candidates:
            vehicle = re.sub(r"\s+", " ", str(candidate or "")).strip()
            key = vehicle.casefold()
            if not vehicle or key == "universal" or key in seen_vehicles:
                continue
            seen_vehicles.add(key)
            vehicles.append(vehicle)

        if not product_id or not brand or not part or not name or not vehicles:
            continue
        key = (brand.casefold(), part.casefold(), name.casefold())
        groups[key].append((product_id, tuple(vehicles)))

    variants: dict[str, str] = {}
    for members in groups.values():
        if len(members) < 2:
            continue
        profile_keys = [tuple(value.casefold() for value in profile) for _, profile in members]
        if len(set(profile_keys)) != len(members):
            # At least two records have identical recorded fitment; do not imply
            # they are distinct by adding a qualifier to only some members.
            continue
        for product_id, profile in members:
            variants[product_id] = ", ".join(profile)
    return variants


def build_product_page_title(
    brand: str,
    part_number: str,
    product_name: str,
    vehicle_qualifier: str | None = None,
    max_length: int = 70,
) -> str:
    """Build a bounded product title, adding verified vehicle fitment if useful."""
    suffix = " | Souviks"
    brand = re.sub(r"\s+", " ", str(brand or "")).strip()
    part = re.sub(r"\s+", " ", str(part_number or "")).strip()
    name = re.sub(r"\s+", " ", str(product_name or "")).strip()
    vehicle = re.sub(r"\s+", " ", str(vehicle_qualifier or "")).strip()
    has_part_identity = bool(part and part.casefold() not in name.casefold())
    lead_parts = [value for value in (brand, part if has_part_identity else "") if value]
    lead = " - ".join(lead_parts)

    # Preserve complete BS6 product identities when the branded title still fits
    # within 80 characters. Other titles retain the normal 70-character budget.
    if max_length == 70 and re.search(r"\bBS[0-9]+\s*$", name, flags=re.I):
        full_joiner = " " if has_part_identity and brand and name else (" - " if name else "")
        full_vehicle = f" for {vehicle}" if vehicle else ""
        full_candidate = f"{lead}{full_joiner}{name}{full_vehicle}{suffix}"
        if len(full_candidate) <= 80:
            max_length = 80

    if vehicle and lead:
        joiner = " " if has_part_identity and brand and name else (" - " if name else "")
        vehicle_suffix = f" for {vehicle}"
        available_name = max_length - len(suffix) - len(lead) - len(joiner) - len(vehicle_suffix)
        if available_name > 0:
            name_part = shorten_product_name_for_title(name, available_name)
            candidate = f"{lead}{joiner}{name_part}{vehicle_suffix}{suffix}"
            if name_part and len(candidate) <= max_length:
                return candidate

    if lead:
        joiner = " " if has_part_identity and brand and name else (" - " if name else "")
        available_name = max_length - len(suffix) - len(lead) - len(joiner)
        if available_name > 0:
            name_part = shorten_product_name_for_title(name, available_name)
            title_prefix = f"{lead}{joiner}{name_part}".rstrip(" -")
        else:
            title_prefix = lead[: max_length - len(suffix)].rstrip(" -")
        return title_prefix + suffix

    name_part = shorten_product_name_for_title(name, max_length - len(suffix))
    return name_part + suffix
