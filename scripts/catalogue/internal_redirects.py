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
    """Compile exact root-relative and canonical absolute redirects once.

    The returned function scans a page once, regardless of how many concrete
    redirect rules exist. Longest-first ordering ensures specific product paths
    win over their shorter root aliases. Query strings and fragments remain
    untouched because the path-boundary assertion stops before '?' and '#'.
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

    alternatives = "|".join(
        re.escape(reference)
        for reference in sorted(references, key=lambda item: (-len(item), item))
    )
    pattern = re.compile(
        r"(?<![A-Za-z0-9._~%/-])(?P<reference>"
        + alternatives
        + r")(?![A-Za-z0-9._~%/-])"
    )

    def rewrite(value: str) -> str:
        return pattern.sub(
            lambda match: references[match.group("reference")],
            value,
        )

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
