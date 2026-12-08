"""Brace-aware extraction of embedded product JSON from static PDP HTML.

The PDP record is JSON embedded in a JavaScript assignment. A non-greedy
regular expression can stop at a literal "};" inside a JSON string value.
This scanner tracks JSON string escapes and nested object braces instead.
"""

from __future__ import annotations

import json
import re


class ProductPageDataMatch:
    """Small match-compatible wrapper for the assignment and its JSON object."""

    def __init__(
        self,
        source: str,
        assignment_start: int,
        object_start: int,
        object_end: int,
        assignment_end: int,
    ) -> None:
        self._source = source
        self._assignment_start = assignment_start
        self._object_start = object_start
        self._object_end = object_end
        self._assignment_end = assignment_end

    def start(self, group: int = 0) -> int:
        if group == 0:
            return self._assignment_start
        if group == 1:
            return self._object_start
        raise IndexError(f"no such group: {group}")

    def end(self, group: int = 0) -> int:
        if group == 0:
            return self._assignment_end
        if group == 1:
            return self._object_end
        raise IndexError(f"no such group: {group}")

    def group(self, group: int = 0) -> str:
        if group == 0:
            return self._source[self._assignment_start:self._assignment_end]
        if group == 1:
            return self._source[self._object_start:self._object_end]
        raise IndexError(f"no such group: {group}")


def find_product_page_data(source: str) -> ProductPageDataMatch | None:
    """Find the complete JSON object assigned to SOUVIKS_PRODUCT_PAGE_DATA.

    Returns a match-like object with group(1), start(1), and end(1) referring
    to the JSON object, while the unnumbered methods cover the full assignment.
    The caller remains responsible for validating the extracted text with
    json.loads().
    """

    assignment = re.search(
        r"window\.SOUVIKS_PRODUCT_PAGE_DATA\s*=\s*",
        source,
    )
    if assignment is None:
        return None

    object_start = assignment.end()
    while object_start < len(source) and source[object_start].isspace():
        object_start += 1
    if object_start >= len(source) or source[object_start] != "{":
        return None

    depth = 0
    in_string = False
    escaped = False
    object_end = None

    for index in range(object_start, len(source)):
        character = source[index]

        if in_string:
            if escaped:
                escaped = False
            elif character == "\\":
                escaped = True
            elif character == '"':
                in_string = False
            continue

        if character == '"':
            in_string = True
        elif character == "{":
            depth += 1
        elif character == "}":
            depth -= 1
            if depth == 0:
                object_end = index + 1
                break

    if object_end is None:
        return None

    assignment_end = object_end
    while assignment_end < len(source) and source[assignment_end].isspace():
        assignment_end += 1
    if assignment_end < len(source) and source[assignment_end] == ";":
        assignment_end += 1

    return ProductPageDataMatch(
        source=source,
        assignment_start=assignment.start(),
        object_start=object_start,
        object_end=object_end,
        assignment_end=assignment_end,
    )


def replace_product_page_data(
    source: str,
    data: dict,
    *,
    indent: int | None = None,
) -> str:
    """Replace the embedded JSON object using offsets from the current HTML.

    Call this after any markup edits: previously returned match offsets become
    invalid as soon as text before the product-data script changes length.
    """
    match = find_product_page_data(source)
    if match is None:
        raise ValueError("HTML has no valid SOUVIKS_PRODUCT_PAGE_DATA assignment")

    options = {"ensure_ascii": False}
    if indent is None:
        options["separators"] = (",", ":")
    else:
        options["indent"] = indent

    serialized = json.dumps(data, **options)
    return source[:match.start(1)] + serialized + source[match.end(1):]
