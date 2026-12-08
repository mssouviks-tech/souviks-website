"""Exact URL-path rewriting for internal legacy redirects.

Redirect sources are full URL paths, not arbitrary substrings. In particular,
a root alias such as /products must never rewrite /en/products or
/assets/images/products.
"""
from __future__ import annotations

import re


def _replace_bounded_reference(value: str, source: str, destination: str) -> str:
    """Replace a URL reference only when it is not embedded in a larger path."""
    if not source:
        return value
    pattern = re.compile(
        r"(?<![A-Za-z0-9._~%/-])"
        + re.escape(source)
        + r"(?![A-Za-z0-9._~%/-])"
    )
    return pattern.sub(lambda _match: destination, value)


def compile_exact_redirect_rewriter(
    redirects: dict[str, str],
    base_url: str,
):
    """Build a one-pass exact URL-reference rewriter for a static HTML page.

    Each HTML document is tokenized once. URL paths are looked up directly in
    the concrete redirect map, avoiding one full-document regex scan for every
    redirect and avoiding a large alternation over hundreds of URL patterns.
    Query strings and fragments are preserved verbatim.
    """
    base = base_url.rstrip("/")
    references: dict[str, str] = {}
    for source_path, destination_path in redirects.items():
        if not source_path.startswith("/") or not destination_path.startswith("/"):
            continue
        references[source_path] = destination_path
        if base:
            references[base + source_path] = base + destination_path

    if not references:
        return lambda value: value

    canonical_prefix = re.escape(base) if base else ""
    prefix_pattern = f"(?:{canonical_prefix})?" if canonical_prefix else ""
    pattern = re.compile(
        r"(?<![A-Za-z0-9._~%/-])(?P<reference>"
        + prefix_pattern
        + r"/[^\\s\"'<>?#]+)(?P<suffix>[?#][^\\s\"'<>]*)?"
    )

    def rewrite(value: str) -> str:
        def replace(match: re.Match) -> str:
            reference = match.group("reference")
            suffix = match.group("suffix") or ""
            destination = references.get(reference)
            punctuation = ""
            if destination is None:
                # A URL written as prose can be followed by punctuation. Peel
                # only terminal punctuation to test the exact path, then put
                # it back after the rewritten URL.
                candidate = reference
                while candidate and candidate[-1] in ".,;:!)]}":
                    punctuation = candidate[-1] + punctuation
                    candidate = candidate[:-1]
                    destination = references.get(candidate)
                    if destination is not None:
                        break
            if destination is None:
                return match.group(0)
            return destination + punctuation + suffix

        return pattern.sub(replace, value)

    return rewrite

def replace_exact_redirect_reference(
    value: str,
    source_path: str,
    destination_path: str,
    base_url: str,
) -> str:
    """Rewrite one exact absolute or root-relative URL path, preserving query/hash."""
    return compile_exact_redirect_rewriter(
        {source_path: destination_path}, base_url
    )(value)
