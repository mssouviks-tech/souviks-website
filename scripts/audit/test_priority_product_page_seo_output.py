#!/usr/bin/env python3
"""Validate rendered SEO metadata for priority, high-intent product pages."""
from __future__ import annotations

import json
import re
import sys
import unittest
from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_SCRIPTS = str(ROOT / "scripts" / "catalogue")
if CATALOGUE_SCRIPTS not in sys.path:
    sys.path.insert(0, CATALOGUE_SCRIPTS)

from product_seo import schema_availability_url, schema_item_condition_url
from sync_product_actions import render_actions, request_part_url
from product_identity_suppressions import apply_product_schema_identity_suppressions

BASE = "https://www.souviks.co.in"

TARGETS = {
    "885425092829-set-of-3-cp-pr-crb-190-dia": {
        "part": "885425092829",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("190 Dia",),
    },
    "885425102829-kit-clpr-plate-tata-ace-wbrg": {
        "part": "885425102829",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("170 mm Clutch Cover & Disc",),
        "required_description_terms": (
            "170 mm clutch cover",
            "disc set",
            "release bearing",
            "bush",
            "Tata Ace/Magic",
            "885425102829",
        ),
        "forbid_description": ("bearing and (part no.",),
    },
    "554629100109-concentric-slave-cylinder-assy-bs6": {
        "part": "554629100109",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Concentric Slave Cylinder Assy. BS6",),
        "max_title_length": 80,
    },
    "554629100110-clutch-master-cylinder-with-hose-bs6": {
        "part": "554629100110",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Clutch Master Cylinder with Hose BS6",),
        "max_title_length": 80,
    },
    "272425000235-clutch-set-assy-dia-215-bs6": {
        "part": "272425000235",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Clutch Set Assy. Dia 215 BS6",),
        "max_title_length": 80,
        "emission_variant": True,
    },
    "272425400235-clutch-cover-assy-dia-215-bs6": {
        "part": "272425400235",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Clutch Cover Assy. Dia 215 BS6",),
        "max_title_length": 80,
        "emission_variant": True,
    },
    "278618999994-oil-filter-element-spinon-bs4": {
        "part": "278618999994",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Oil Filter Element Spinon BS4",),
        "max_title_length": 80,
        "emission_variant": True,
    },
    "570918130102-oil-filter-element-spinon-bs4": {
        "part": "570918130102",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Oil Filter Element Spinon BS4",),
        "max_title_length": 80,
        "emission_variant": True,
    },
    "tata-genuine-208230100108-accelerator-cable-3105-mm-bs3": {
        "part": "208230100108",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Accelerator Cable 3105 mm BS3",),
        "max_title_length": 80,
        "emission_variant": True,
    },
    "886409000006-kit-filter-element-15l22l-bs6": {
        "part": "886409000006",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Fuel Filter Element", "BS6"),
        "emission_variant": True,
    },
    "texspin-tx-6396sc-clutch-release-bearing-for-ashok-leyland-1-75-6s-gb-380-dia-bs6": {
        "part": "TX 6396SC",
        "brand": "Texspin",
        "required_title_terms": ("Clutch Release Bearing", "BS6"),
        "emission_variant": True,
    },
    "886335000005-ace-crown-wheel-and-pinion-set-39x8": {
        "part": "886335000005",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Crown Wheel & Pinion",),
        "required_description_terms": (
            "39x8 crown wheel and pinion set",
            "Tata Ace",
            "Tata Ace Gold",
            "axle ratio",
            "886335000005",
        ),
    },
    "278609990141-fuel-filter-spinon-bs4": {
        "part": "278609990141",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Fuel Filter Spinon BS4",),
        "required_description_terms": (
            "BS4 diesel fuel filter spin-on",
            "Tata Ace",
            "Tata Magic",
            "current price",
            "278609990141",
        ),
    },
    "29068161-clutch-master-cylinder": {
        "part": "29068161",
        "brand": "TVS Girling",
        "required_title_terms": ("Clutch Master Cylinder",),
        "required_description_terms": (
            "clutch master cylinder",
            "clutch hydraulic system",
            "Tata TML LPO-series",
            "clutch actuation variant",
            "29068161",
        ),
        "forbid_description": ("Tata LPT",),
    },
    "886720000003-assy-water-pump-tata-acemagic": {
        "part": "886720000003",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Water Pump ACE/Magic",),
        "required_description_terms": (
            "Tata Ace water pump assembly",
            "Tata Magic",
            "Tata Super Ace",
            "Tata Venture",
            "engine variant",
        ),
        "expected_schema_name": "Assy. Water Pump ACE/Magic/Super Ace/Venture",
    },
    "4pk-986spv-v-belt-mahindra-bolero": {
        "part": "4PK-986SPV",
        "brand": "Fenner",
        "required_title_terms": ("V Belt",),
        "required_description_terms": (
            "V belt",
            "Mahindra Bolero Pik-Up",
            "Mahindra Bolero MaXX Pik-Up",
            "current price",
        ),
    },
    "tata-genuine-parts-886399000003-tata-genuine-def-20l-bucket": {
        "part": "886399000003",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("DEF 20L Bucket",),
        "required_description_terms": (
            "20 L bucket",
            "diesel exhaust fluid",
            "SCR-equipped vehicles",
            "current price",
        ),
        "forbid_description": ("universal fitment",),
        "expected_schema_name": "Tata Genuine DEF 20L bucket",
    },
    "886720000004-water-pump-2518-e3-mod-high-flow": {
        "part": "886720000004",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("High Flow",),
    },
    "19606200-filter-assy-kit": {
        "part": "LF19662",
        "brand": "Fleetguard",
        "required_title_terms": ("LF19662",),
        "forbidden_meta_part_numbers": ("278609113002", "278609110106"),
    },
    "278803990113-piston-ring-ace-bs34": {
        "part": "278803990113",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Piston Ring ACE BS3/4",),
        "required_description_terms": (
            "Tata Ace piston ring",
            "278803990113",
            "Tata Genuine Parts",
            "BS3/BS4 listing",
            "engine code",
            "ring grade",
            "current price",
        ),
    },
    "tata-genuine-parts-885418032516-set-of-3-filter-9902-9904-9916": {
        "part": "885418032516",
        "brand": "Tata Genuine Parts",
        "required_title_terms": ("Set of 3 filter",),
        "required_description_terms": (
            "three-filter set",
            "9902",
            "9904",
            "9916",
            "Tata Ace",
            "engine variant",
            "housing",
            "each element",
        ),
        "required_visible_terms": (
            "Tata Genuine Parts 885418032516 is a set of three filter items",
            "Tata e-Dukaan Service Kit catalogue confirms these three references",
            "9902",
            "9904",
            "9916",
            "Bosch's commercial-vehicle filter catalogue",
            "Ace XL 0.7D",
            "Ace Gold",
            "filter medium",
            "housing arrangement",
        ),
        "forbidden_visible_terms": (
            "replacement component for the vehicle filtration system for air, fuel, oil, hydraulic or coolant service",
        ),
    },
    "txl-3-5sg-5kg-txl-3-5sg-5kg": {
        "part": "TXL 3 - 5SG + 5KG",
        "brand": "Texspin",
        "expected_sku": "SVKS000556",
        "expected_schema_name": "Superior Grease",
        "required_title_terms": ("Superior Grease",),
        "required_description_terms": ("Superior Grease",),
        "required_visible_terms": (
            "The Texspin TXL 3 - 5SG + 5KG Superior Grease",
            "reduce friction and wear",
        ),
    },
    "premium-grease-5kg-texspin": {
        "part": "TXL 3 - 5SG + 5KG",
        "brand": "Texspin",
        "expected_sku": "SVKS000770",
        "expected_schema_name": "Premium Grease 5KG Texspin",
        "required_title_terms": ("Premium Grease 5KG Texspin",),
        "part_required_in_meta": False,
        "part_required_in_title": False,
        "expect_no_mpn": True,
        "required_description_terms": (
            "Premium Grease",
            "5 kg pack",
            "product code",
            "current pack label",
        ),
        "required_visible_terms": (
            "Texspin Premium Grease is listed as a 5 kg pack",
            "exact product code and grease grade",
            "current pack label and supplier invoice",
            "equipment manufacturer's grease specification",
            "compatibility with the grease already in use",
            "Available on request",
        ),
    },
    "premium-grease-10kg-txl1-10lp": {
        "part": "TXL 3 - 10SG + 10KG",
        "brand": "Texspin",
        "expected_sku": "SVKS000769",
        "expected_schema_name": "Premium Grease 10KG TXL1-10LP",
        "required_title_terms": ("Premium Grease 10KG TXL1-10LP",),
        "part_required_in_meta": False,
        "part_required_in_title": False,
        "expect_no_mpn": True,
        "forbidden_meta_part_numbers": ("TXL 3 - 10SG + 10KG",),
        "required_description_terms": ("Premium Grease 10KG TXL1-10LP",),
        "required_visible_terms": ("Available on request",),
        "forbidden_visible_terms": ("TXL 3 - 10SG + 10KG",),
    },
    "29068117-clutch-master-cylinder": {
        "part": "29068117",
        "brand": "TVS Girling",
        "required_title_terms": ("Clutch Master Cylinder",),
        "forbidden_meta_part_number": "278229100111",
    },
    "29068117-cmc-assy-29066705-tml-25153515": {
        "part": "29068117",
        "brand": "TVS Girling",
        "required_title_terms": ("CMC Assy 29066705",),
        "forbidden_meta_part_number": "278229100111",
    },
    "lf0902800-lf9028": {
        "part": "LF9028",
        "brand": "Fleetguard",
        "required_title_terms": ("LF9028",),
        "oem_reference": "252718130145",
        "oem_reference_label": "OEM / Manufacturer Reference",
        "forbidden_meta_part_number": "252718130145",
    },
    "wabco-300003086-ddu-repair-kit": {
        "part": "300003086",
        "brand": "WABCO",
        "required_title_terms": ("DDU Repair Kit",),
        "oem_reference": "885444202516",
        "forbidden_meta_part_number": "885444202516",
    },
    "wabco-300003079-relay-valve-kit": {
        "part": "300003079",
        "brand": "WABCO",
        "required_title_terms": ("Relay Valve Kit",),
        "required_description_terms": (
            "Ashok Leyland",
            "twin-cylinder 704 cc",
            "flange-mounted compressor",
            "Verify fitment",
        ),
        "required_visible_terms": (
            "supplier invoice lists WABCO 300003079 as a Relay Valve Kit",
            "Kit: Valve",
            "Ashok Leyland",
            "704 cc",
            "flange-mounted compressor",
            "does not specify an exact truck model",
        ),
    },
    "sias7705-air-spring-for-tata-16wheels": {
        "part": "SIAS7705",
        "brand": "TVS Girling",
        "required_title_terms": ("Air Spring", "TATA HDT 16 Wheel"),
        "required_description_terms": (
            "RLM48-30",
            "main air spring",
            "Tata Motors HDT 16-wheel",
            "Verify mounting",
        ),
        "required_visible_terms": (
            "RLM48-30 main air spring",
            "Tata Motors HDT (16 Wheel)",
            "air-suspension system",
            "mounting plate",
            "bellows dimensions",
            "exact model and variant",
        ),
        "forbidden_visible_terms": ("braking system",),
    },
    "19606200-filter-assy-kit": {
        "part": "LF19662",
        "brand": "Fleetguard",
        "required_title_terms": ("Filter Assy. Kit",),
        "required_description_terms": (
            "filter assembly kit",
            "matching filter housing",
            "fluid circuit",
            "element",
            "housing reference",
        ),
        "forbidden_meta_part_number": "278609113002",
    },
}



# This priced PDP follows the purchase-cart path and correctly has no
# product-detail enquiry form. Keep it explicit so the enquiry-panel test
# doesn't turn every SEO target into a forced RFQ page.
PURCHASE_ONLY_TARGETS = {
    "tata-genuine-208230100108-accelerator-cable-3105-mm-bs3",
}


class ProductMetadataParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.metadata: dict[str, str] = {}
        self.title_parts: list[str] = []
        self.jsonld_scripts: list[str] = []
        self.canonical = ""
        self.in_title = False
        self.in_script = False
        self.visible_text_parts: list[str] = []
        self.current_script: list[str] | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key.casefold(): value or "" for key, value in attrs}
        if tag == "meta":
            key = values.get("name") or values.get("property")
            if key:
                self.metadata[key.casefold()] = values.get("content", "")
        elif tag == "link" and "canonical" in values.get("rel", "").casefold().split():
            self.canonical = values.get("href", "")
        elif tag == "title":
            self.in_title = True
        elif tag == "script":
            self.in_script = True
            if values.get("type", "").casefold() == "application/ld+json":
                self.current_script = []

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self.in_title = False
        elif tag == "script":
            if self.current_script is not None:
                self.jsonld_scripts.append("".join(self.current_script))
                self.current_script = None
            self.in_script = False

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self.current_script is not None:
            self.current_script.append(data)
        elif not self.in_script and not self.in_title:
            self.visible_text_parts.append(data)


def _structured_product(parser: ProductMetadataParser) -> dict:
    for raw in parser.jsonld_scripts:
        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            continue
        objects = payload if isinstance(payload, list) else payload.get("@graph", [payload])
        if isinstance(objects, dict):
            objects = [objects]
        for item in objects:
            if isinstance(item, dict) and item.get("@type") == "Product":
                return item
    return {}


@lru_cache(maxsize=1)
def _catalogue_products_by_slug() -> dict[str, dict]:
    """Load canonical product facts used to validate visible PDP offer claims."""
    payload = json.loads((ROOT / "assets" / "data" / "products.json").read_text(encoding="utf-8"))
    records = payload if isinstance(payload, list) else payload.get("products", [])
    return {
        str(product.get("slug") or "").strip(): product
        for product in records
        if isinstance(product, dict) and str(product.get("slug") or "").strip()
    }


def _assert_offer_facts_match_catalogue(
    test_case: unittest.TestCase,
    parser: ProductMetadataParser,
    source_html: str,
    slug: str,
    language: str,
) -> None:
    """Require visible stock/condition text and Offer JSON-LD to match explicit source facts."""
    language = language if language in {"en", "bn", "hi"} else "en"
    catalogue_product = _catalogue_products_by_slug().get(slug)
    test_case.assertIsNotNone(catalogue_product, f"Missing canonical catalogue record for {slug}")

    product_schema = _structured_product(parser)
    offers = product_schema.get("offers")
    offers = offers if isinstance(offers, dict) else {}

    expected_availability = schema_availability_url(catalogue_product)
    test_case.assertEqual(
        offers.get("availability"),
        expected_availability,
        "Product Offer availability must match the explicitly recorded catalogue stock state.",
    )
    visible_text = " ".join(parser.visible_text_parts).casefold()
    stock_labels = {
        "en": "In Stock",
        "bn": "স্টকে উপলব্ধ",
        "hi": "स्टॉक में उपलब्ध",
    }
    confirmation_labels = {
        "en": "Availability subject to confirmation",
        "bn": "উপলভ্যতা নিশ্চিতকরণ সাপেক্ষে",
        "hi": "उपलब्धता की पुष्टि आवश्यक",
    }
    if expected_availability == "https://schema.org/InStock":
        test_case.assertIn(stock_labels[language].casefold(), visible_text)
    elif expected_availability is None:
        test_case.assertIn(confirmation_labels[language].casefold(), visible_text)
        test_case.assertNotIn(stock_labels[language].casefold(), visible_text)
    else:
        test_case.assertNotIn(stock_labels[language].casefold(), visible_text)

    expected_condition = schema_item_condition_url(catalogue_product)
    test_case.assertEqual(
        offers.get("itemCondition"),
        expected_condition,
        "Product Offer condition must match the explicitly recorded catalogue condition.",
    )
    condition_values = {
        "NewCondition": {
            "en": ("Condition", "New"),
            "bn": ("অবস্থা", "নতুন"),
            "hi": ("स्थिति", "नया"),
        },
        "UsedCondition": {
            "en": ("Condition", "Used"),
            "bn": ("অবস্থা", "ব্যবহৃত"),
            "hi": ("स्थिति", "पुराना"),
        },
        "RefurbishedCondition": {
            "en": ("Condition", "Refurbished"),
            "bn": ("অবস্থা", "পুনর্নবীকৃত"),
            "hi": ("स्थिति", "नवीनीकृत"),
        },
        "DamagedCondition": {
            "en": ("Condition", "Damaged"),
            "bn": ("অবস্থা", "ক্ষতিগ্রস্ত"),
            "hi": ("स्थिति", "क्षतिग्रस्त"),
        },
    }
    condition_row_pattern = re.compile(
        r"""<div\b(?=[^>]*class=["'][^"']*\bpdp-row\b[^"']*["'])[^>]*>\s*"""
        r"""<strong>\s*(?:Condition|Product Condition|स्थिति|अवस्था|অবস্থা|পণ্যের অবস্থা)\s*</strong>""",
        flags=re.I | re.S,
    )
    if expected_condition:
        condition_enum = expected_condition.rsplit("/", 1)[-1]
        label, value = condition_values[condition_enum][language]
        test_case.assertIn(label.casefold(), visible_text)
        test_case.assertIn(value.casefold(), visible_text)
        test_case.assertRegex(source_html, condition_row_pattern)
    else:
        test_case.assertIsNone(offers.get("itemCondition"))
        test_case.assertNotRegex(source_html, condition_row_pattern)


class PriorityProductSeoOutputTests(unittest.TestCase):
    def test_generated_priority_pdp_enquiry_fields_are_not_form_serialized(self) -> None:
        for slug in TARGETS:
            with self.subTest(slug=slug):
                path = ROOT / "en" / "products" / f"{slug}.html"
                source = path.read_text(encoding="utf-8")
                aside = re.search(
                    r'(<aside\b(?=[^>]*\bclass=["\'][^"\']*\bpdp-inquiry\b[^"\']*["\'])[^>]*>)([\s\S]*?)(</aside\s*>)',
                    source,
                    flags=re.I | re.S,
                )
                if slug in PURCHASE_ONLY_TARGETS:
                    self.assertIsNone(aside, "A priced purchase-cart PDP must not render the quote-only enquiry panel")
                    self.assertRegex(source, r"\badd-to-purchase-cart\b", "Expected the priced PDP purchase action")
                    self.assertNotRegex(
                        source,
                        r'id=["\']pdpInquiry(?:Name|Phone|Vehicle|PartNumber|Requirement)["\']',
                        "A purchase-only PDP must not include stale enquiry fields",
                    )
                    continue

                self.assertIsNotNone(aside, "Missing PDP enquiry panel")
                controls = re.findall(
                    r'<(?:input|textarea|select)\b[^>]*>',
                    aside.group(2),
                    flags=re.I,
                )
                self.assertTrue(controls, "PDP enquiry controls should be present")
                for control in controls:
                    with self.subTest(control=control[:100]):
                        self.assertRegex(control, r'\bid=["\'][^"\']+["\']')
                        self.assertNotRegex(control, r'\bname\s*=')

    def test_rendered_product_metadata_is_complete_and_consistent(self) -> None:
        for slug, expected in TARGETS.items():
            with self.subTest(slug=slug):
                path = ROOT / "en" / "products" / f"{slug}.html"
                self.assertTrue(path.is_file(), f"Missing generated product page: {path}")
                parser = ProductMetadataParser()
                parser.feed(path.read_text(encoding="utf-8"))

                title = "".join(parser.title_parts).strip()
                description = parser.metadata.get("description", "").strip()
                self.assertTrue(title, "Missing document title")
                self.assertLessEqual(len(title), expected.get("max_title_length", 70), title)
                self.assertGreaterEqual(len(description), 70, description)
                self.assertLessEqual(len(description), 158, description)
                if expected.get("part_required_in_meta", True):
                    self.assertIn(expected["part"], description)
                elif "part_required_in_meta" in expected:
                    self.assertNotIn(expected["part"], description)
                self.assertIn(expected["brand"].casefold(), title.casefold())
                if expected.get("part_required_in_title", True):
                    self.assertIn(expected["part"], title)
                elif "part_required_in_title" in expected:
                    self.assertNotIn(expected["part"], title)
                for term in expected["required_title_terms"]:
                    self.assertIn(term.casefold(), title.casefold())
                self.assertFalse(
                    re.search(r"\b(?:and|or|with|of|for|plus|[&+])\s*(?:\|\s*)souviks$",
                               title, flags=re.IGNORECASE),
                    title,
                )
                self.assertEqual(parser.metadata.get("og:title"), title)
                self.assertEqual(parser.metadata.get("twitter:title"), title)
                self.assertEqual(parser.metadata.get("og:description"), description)
                self.assertEqual(parser.metadata.get("twitter:description"), description)
                self.assertEqual(
                    parser.canonical,
                    f"{BASE}/en/products/{slug}",
                )
                lower_description = description.casefold()
                for required in expected.get("required_description_terms", ()):
                    self.assertIn(required.casefold(), lower_description)
                for forbidden in expected.get("forbid_description", ()):
                    self.assertNotIn(forbidden, lower_description)

                forbidden_meta_part_number = expected.get("forbidden_meta_part_number")
                if forbidden_meta_part_number:
                    mislabelled_reference = re.search(
                        rf"\bPart No\.\s*{re.escape(forbidden_meta_part_number)}\b",
                        description,
                        flags=re.IGNORECASE,
                    )
                    self.assertIsNone(
                        mislabelled_reference,
                        "An OEM/cross-reference must not be labelled as the primary Part No.",
                    )
                for forbidden_reference in expected.get("forbidden_meta_part_numbers", ()):
                    self.assertNotIn(
                        forbidden_reference,
                        description,
                        "OEM/manufacturer references must not be copied into the search snippet as primary identity.",
                    )
                product = _structured_product(parser)
                self.assertTrue(product, "Missing Product JSON-LD")
                expected_schema_name = expected.get("expected_schema_name")
                if expected_schema_name:
                    self.assertEqual(product.get("name"), expected_schema_name)
                if expected.get("expected_sku"):
                    self.assertEqual(product.get("sku"), expected["expected_sku"])
                if expected.get("expect_no_mpn"):
                    self.assertNotIn("mpn", product, "Unverified colliding reference must not be published as Product.mpn.")
                    self.assertNotIn("identifier", product, "Unverified colliding reference must not be published as Product.identifier.")
                else:
                    self.assertEqual(product.get("mpn"), expected["part"])
                self.assertEqual(product.get("brand", {}).get("name"), expected["brand"])
                self.assertTrue(product.get("sku"), "Missing catalogue SKU")
                visible_text = " ".join(parser.visible_text_parts)
                for required_term in expected.get("required_visible_terms", ()):
                    self.assertIn(required_term.casefold(), visible_text.casefold())
                for forbidden_term in expected.get("forbidden_visible_terms", ()):
                    self.assertNotIn(forbidden_term.casefold(), visible_text.casefold())
                if expected.get("oem_reference"):
                    self.assertIn(
                        expected["oem_reference"],
                        visible_text,
                        "OEM reference must remain visible separately from Product.mpn.",
                    )
                if expected.get("oem_reference_label"):
                    self.assertIn(
                        expected["oem_reference_label"],
                        visible_text,
                        "OEM/reference values must retain a separate, accurate field label.",
                    )
                _assert_offer_facts_match_catalogue(self, parser, path.read_text(encoding="utf-8"), slug, "en")



    def test_current_sensor_meta_description_is_clean_in_every_locale(self) -> None:
        """Guard the rendered PDP snippet against duplicate/split Part No. text."""
        slug = "leyparts-x7826200-current-sensor"
        for language in ("en", "hi", "bn"):
            with self.subTest(language=language):
                path = ROOT / language / "products" / f"{slug}.html"
                self.assertTrue(path.is_file(), f"Missing generated Current Sensor PDP: {path}")
                parser = ProductMetadataParser()
                parser.feed(path.read_text(encoding="utf-8"))
                description = parser.metadata.get("description", "").strip()
                self.assertGreaterEqual(len(description), 70, description)
                self.assertLessEqual(len(description), 158, description)
                self.assertEqual(description.count("X7826200"), 1, description)
                self.assertIn("Haulage BSIII", description)
                self.assertNotRegex(description, r"\(Part No\.\s*Application:")
                self.assertNotRegex(description, r"\(Part No\.\s*X7826200\)\s*\(Part No\.")
                self.assertEqual(parser.metadata.get("og:description"), description)
                self.assertEqual(parser.metadata.get("twitter:description"), description)

    def test_unverified_texspin_references_are_suppressed_in_action_renderers(self) -> None:
        products = {
            "SVKS000769": {
                "id": "SVKS000769",
                "brand": "Texspin",
                "brand_name": "Texspin",
                "product_name": "Premium Grease 10KG TXL1-10LP",
                "part_number": "TXL 3 - 10SG + 10KG",
            },
            "SVKS000770": {
                "id": "SVKS000770",
                "brand": "Texspin",
                "brand_name": "Texspin",
                "product_name": "Premium Grease 5KG Texspin",
                "part_number": "TXL 3 - 5SG + 5KG",
            },
            "SVKS000556": {
                "id": "SVKS000556",
                "brand": "Texspin",
                "brand_name": "Texspin",
                "product_name": "Superior Grease",
                "part_number": "TXL 3 - 5SG + 5KG",
            },
        }
        apply_product_schema_identity_suppressions(products)

        for product_id, part_number in (
            ("SVKS000769", "TXL 3 - 10SG + 10KG"),
            ("SVKS000770", "TXL 3 - 5SG + 5KG"),
        ):
            with self.subTest(product_id=product_id):
                product = {
                    **products[product_id],
                    "selling_price": 100,
                    "active": True,
                }
                self.assertTrue(product.get("suppress_public_part_number"))
                self.assertTrue(product.get("suppress_product_schema_identifiers"))
                actions = render_actions(product, "en")
                self.assertIn('data-part=""', actions)
                self.assertNotIn(part_number, actions)

                request_url = request_part_url(product, "en")
                self.assertNotIn("part_number=", request_url)
                self.assertNotIn(part_number.replace(" ", "%20"), request_url)
                self.assertNotIn(part_number, request_url)

        # The shared 5 kg reference remains visible for the confirmed Superior SKU.
        verified = {
            **products["SVKS000556"],
            "selling_price": 100,
            "active": True,
        }
        self.assertFalse(verified.get("suppress_public_part_number"))
        self.assertIn('data-part="TXL 3 - 5SG + 5KG"', render_actions(verified, "en"))

    def test_texspin_premium_and_superior_5kg_pages_are_distinct_products(self) -> None:
        pages = {
            "superior": ("txl-3-5sg-5kg-txl-3-5sg-5kg", "SVKS000556", "Superior Grease"),
            "premium": ("premium-grease-5kg-texspin", "SVKS000770", "Premium Grease 5KG Texspin"),
        }
        for family, (slug, expected_sku, expected_name) in pages.items():
            for language in ("en", "bn", "hi"):
                with self.subTest(family=family, language=language):
                    html_source = (ROOT / language / "products" / f"{slug}.html").read_text(encoding="utf-8")
                    parser = ProductMetadataParser()
                    parser.feed(html_source)
                    product = _structured_product(parser)
                    title = "".join(parser.title_parts).strip()
                    description = parser.metadata.get("description", "")
                    self.assertEqual(product.get("sku"), expected_sku)
                    self.assertEqual(product.get("name"), expected_name)
                    self.assertEqual(parser.canonical, f"{BASE}/{language}/products/{slug}")
                    if family == "premium":
                        self.assertNotIn("TXL 3 - 5SG + 5KG", title)
                        self.assertNotIn("TXL 3 - 5SG + 5KG", description)
                        visible_text = " ".join(parser.visible_text_parts)
                        self.assertIn("Available on request", visible_text)
                        product_data_match = re.search(r'window\.SOUVIKS_PRODUCT_PAGE_DATA\s*=\s*(\{.*?\});', html_source, flags=re.S)
                        self.assertIsNotNone(product_data_match, "Missing embedded product data")
                        product_data = json.loads(product_data_match.group(1))
                        self.assertEqual(product_data.get("part_number"), "")
                        self.assertEqual(product_data.get("manufacturer_part_number"), "")
                        self.assertEqual(product_data.get("manufacturer_part_numbers"), [])
                        purchase_button = re.search(r'<button\b(?=[^>]*\bpdp-add-to-purchase-cart\b)[^>]*>', html_source, flags=re.I | re.S)
                        self.assertIsNotNone(purchase_button, "Missing purchase control")
                        self.assertNotIn("TXL 3 - 5SG + 5KG", purchase_button.group(0))
                        inquiry_input = re.search(r'<input\b(?=[^>]*\bid=["\']pdpInquiryPartNumber["\'])[^>]*>', html_source, flags=re.I | re.S)
                        self.assertIsNotNone(inquiry_input, "Missing part-number inquiry control")
                        self.assertNotIn("TXL 3 - 5SG + 5KG", inquiry_input.group(0))
                    if family == "superior":
                        self.assertEqual(product.get("mpn"), "TXL 3 - 5SG + 5KG")
                        self.assertIn("identifier", product)
                    else:
                        self.assertNotIn("mpn", product)
                        self.assertNotIn("identifier", product)


    def test_texspin_premium_grease_part_numbers_are_suppressed_in_lubricants_cards(self) -> None:
        def card_for_sku(source: str, sku: str) -> str:
            token = f'data-id="{sku}"'
            position = source.find(token)
            self.assertGreaterEqual(position, 0, f"Missing {sku} from generated Lubricants cards")
            start = source.rfind('<article class="product-card"', 0, position)
            end = source.find("</article>", position)
            self.assertGreaterEqual(start, 0, f"Missing product-card wrapper for {sku}")
            self.assertGreaterEqual(end, 0, f"Unclosed product-card wrapper for {sku}")
            return source[start:end + len("</article>")]

        for language in ("en", "bn", "hi"):
            with self.subTest(language=language):
                source = (ROOT / language / "categories" / "lubricants.html").read_text(encoding="utf-8")
                for sku in ("SVKS000770", "SVKS000769"):
                    with self.subTest(sku=sku):
                        card = card_for_sku(source, sku)
                        self.assertIn('data-part=""', card)
                        self.assertIn("product-part-number-empty", card)
                        self.assertNotIn("TXL 3 - 5SG + 5KG", card)
                        self.assertNotIn("TXL 3 - 10SG + 10KG", card)
                superior = card_for_sku(source, "SVKS000556")
                self.assertIn('data-part="TXL 3 - 5SG + 5KG"', superior)
                self.assertIn("TXL 3 - 5SG + 5KG", superior)

    def test_texspin_premium_10kg_unverified_reference_is_suppressed_across_locales(self) -> None:
        slug = "premium-grease-10kg-txl1-10lp"
        expected_name = "Premium Grease 10KG TXL1-10LP"
        for language in ("en", "bn", "hi"):
            with self.subTest(language=language):
                html_source = (ROOT / language / "products" / f"{slug}.html").read_text(encoding="utf-8")
                parser = ProductMetadataParser()
                parser.feed(html_source)
                product = _structured_product(parser)
                title = "".join(parser.title_parts).strip()
                description = parser.metadata.get("description", "")
                visible_text = " ".join(parser.visible_text_parts)

                self.assertEqual(product.get("sku"), "SVKS000769")
                self.assertEqual(product.get("name"), expected_name)
                self.assertEqual(parser.canonical, f"{BASE}/{language}/products/{slug}")
                self.assertIn(expected_name.casefold(), title.casefold())
                self.assertNotIn("TXL 3 - 10SG + 10KG", title)
                self.assertNotIn("TXL 3 - 10SG + 10KG", description)
                self.assertNotIn("TXL 3 - 10SG + 10KG", visible_text)
                self.assertIn("Available on request", visible_text)
                self.assertNotIn("mpn", product)
                self.assertNotIn("identifier", product)

                product_data_match = re.search(
                    r'window\.SOUVIKS_PRODUCT_PAGE_DATA\s*=\s*(\{.*?\});',
                    html_source,
                    flags=re.S,
                )
                self.assertIsNotNone(product_data_match, "Missing embedded product data")
                product_data = json.loads(product_data_match.group(1))
                self.assertEqual(product_data.get("id"), "SVKS000769")
                self.assertEqual(product_data.get("product_name"), expected_name)
                self.assertEqual(product_data.get("part_number"), "")
                self.assertEqual(product_data.get("manufacturer_part_number"), "")
                self.assertEqual(product_data.get("manufacturer_part_numbers"), [])

                purchase_button = re.search(
                    r'<button\b(?=[^>]*\bpdp-add-to-purchase-cart\b)[^>]*>',
                    html_source,
                    flags=re.I | re.S,
                )
                self.assertIsNotNone(purchase_button, "Missing purchase control")
                self.assertIn('data-id="SVKS000769"', purchase_button.group(0))
                self.assertIn('data-part=""', purchase_button.group(0))
                inquiry_input = re.search(
                    r'<input\b(?=[^>]*\bid=["\']pdpInquiryPartNumber["\'])[^>]*>',
                    html_source,
                    flags=re.I | re.S,
                )
                self.assertIsNotNone(inquiry_input, "Missing part-number inquiry control")
                self.assertIn('value=""', inquiry_input.group(0))

    def test_emission_variant_titles_and_mpn_are_consistent_across_locales(self) -> None:
        for slug, expected in TARGETS.items():
            if not expected.get("emission_variant"):
                continue
            for language in ("en", "bn", "hi"):
                with self.subTest(slug=slug, language=language):
                    source = (ROOT / language / "products" / f"{slug}.html").read_text(encoding="utf-8")
                    parser = ProductMetadataParser()
                    parser.feed(source)
                    title = "".join(parser.title_parts).strip()
                    self.assertLessEqual(len(title), expected.get("max_title_length", 70))
                    for term in expected["required_title_terms"]:
                        self.assertIn(term.casefold(), title.casefold())
                    self.assertEqual(parser.canonical, f"{BASE}/{language}/products/{slug}")
                    self.assertIn(expected["part"], title)
                    self.assertIn(expected["part"], parser.metadata.get("description", ""))
                    product = _structured_product(parser)
                    self.assertEqual(product.get("mpn"), expected["part"])
                    _assert_offer_facts_match_catalogue(self, parser, source, slug, language)
                    for hreflang in ("en-IN", "bn-IN", "hi-IN", "x-default"):
                        self.assertIn(f'hreflang="{hreflang}"', source)

if __name__ == "__main__":
    unittest.main(verbosity=2)
