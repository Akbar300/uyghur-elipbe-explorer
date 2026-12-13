#!/usr/bin/env python3
"""
Uyghur Literacy Curriculum Sanitizer
Cleans raw PDF-extracted tokens from `uyghur_curriculum_data.json` for Antigravity.

Usage:
    python3 scripts/clean_curriculum.py \
        --input data/uyghur_curriculum_data.json \
        --output data/uyghur_curriculum_clean.json \
        --manifest data/manifest.json
"""

import argparse
import json
import re
import unicodedata
from pathlib import Path
from typing import Any, Dict, List, Tuple

BOILERPLATE_SUBSTRINGS = (
    "نەشىر ھوقۇقىنى",
    "zdik&zmom",
    "momz&kidz",
    "ten.zdikdnazmom.www",
    "moc.zdikdnazmom.www",
    "moc.amlahsat.www",
    "www.momzandkidz",
    "www.tashalma",
)

SPLIT_CATEGORIES = {
    "fast_literacy_vocab",
    "syllable_and_word_lists",
}

ROTATED_PAGES = {
    ("doc_09", 8),
    ("doc_10", 9),
    ("doc_18", 10),
    ("doc_18", 23),
    ("doc_21", 10),
    ("doc_21", 11),
}

DIGITS_ONLY_RE = re.compile(r"^[0-9٠-٩۰-۹]+$")


def normalize_nfkc(text: str) -> str:
    if not text:
        return ""
    return unicodedata.normalize("NFKC", text)


def is_boilerplate(text: str) -> bool:
    lowered = text.lower()
    return any(marker in lowered for marker in BOILERPLATE_SUBSTRINGS)


def is_bottom_page_number(text: str, y_pos: float) -> bool:
    stripped = text.strip()
    return y_pos > 750 and bool(DIGITS_ONLY_RE.match(stripped))


def split_token_preserving_segments(token: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Splits a multi-word token on whitespace while preserving character-level
    syllable color segments across each resulting word.
    """
    raw_segments = token.get("segments") or []
    if not raw_segments:
        words = normalize_nfkc(token.get("text", "")).split()
        return [
            {
                "text": w,
                "has_syllable_colors": False,
                "segments": [{"text": w, "color": "#000000"}],
            }
            for w in words
            if w
        ]

    word_buckets: List[List[Dict[str, str]]] = []
    current_bucket: List[Dict[str, str]] = []

    for seg in raw_segments:
        seg_text = normalize_nfkc(seg.get("text", ""))
        seg_color = seg.get("color", "#000000")
        if not seg_text:
            continue

        # Split while preserving runs of whitespace as separators
        parts = re.split(r"(\s+)", seg_text)
        for part in parts:
            if not part:
                continue
            if part.isspace():
                if current_bucket:
                    word_buckets.append(current_bucket)
                    current_bucket = []
            else:
                # Merge adjacent segments with identical color inside the same word
                if current_bucket and current_bucket[-1]["color"] == seg_color:
                    current_bucket[-1]["text"] += part
                else:
                    current_bucket.append({"text": part, "color": seg_color})

    if current_bucket:
        word_buckets.append(current_bucket)

    results: List[Dict[str, Any]] = []
    for bucket in word_buckets:
        word_text = "".join(s["text"] for s in bucket)
        unique_colors = {s["color"].lower() for s in bucket}
        has_colors = len(unique_colors) > 1 or (
            len(unique_colors) == 1 and next(iter(unique_colors)) not in ("#000000", "#000", "black")
        )
        results.append(
            {
                "text": word_text,
                "has_syllable_colors": has_colors,
                "segments": bucket,
            }
        )
    return results


def clean_single_token(token: Dict[str, Any]) -> Dict[str, Any]:
    cleaned_segments = []
    for seg in token.get("segments") or []:
        t = normalize_nfkc(seg.get("text", ""))
        if t:
            cleaned_segments.append({"text": t, "color": seg.get("color", "#000000")})

    text = normalize_nfkc(token.get("text", "")).strip()
    if not text and cleaned_segments:
        text = "".join(s["text"] for s in cleaned_segments).strip()

    unique_colors = {s["color"].lower() for s in cleaned_segments}
    has_colors = bool(token.get("has_syllable_colors")) and (
        len(unique_colors) > 1
        or (len(unique_colors) == 1 and next(iter(unique_colors)) not in ("#000000", "#000", "black"))
    )
    return {
        "text": text,
        "has_syllable_colors": has_colors,
        "segments": cleaned_segments or [{"text": text, "color": "#000000"}],
    }


def sanitize_dataset(data: Dict[str, Any], skip_rotated_single_chars: bool = True) -> Tuple[Dict[str, Any], Dict[str, int]]:
    stats = {
        "documents": 0,
        "tokens_in": 0,
        "tokens_out": 0,
        "colored_tokens_out": 0,
        "boilerplate_removed": 0,
        "page_numbers_removed": 0,
        "rotated_lines_removed": 0,
        "multiword_splits": 0,
    }

    # Fix manifest metadata if embedded
    if isinstance(data.get("manifest"), list):
        for entry in data["manifest"]:
            if entry.get("id") == "doc_08" and entry.get("focus") == "letter_unknown":
                entry["focus"] = "letter_ھ"
    elif isinstance(data.get("manifest"), dict) and isinstance(data["manifest"].get("documents"), list):
        for entry in data["manifest"]["documents"]:
            if entry.get("id") == "doc_08" and entry.get("focus") == "letter_unknown":
                entry["focus"] = "letter_ھ"

    cleaned_docs = []
    for doc in data.get("documents", []):
        stats["documents"] += 1
        doc_id = doc.get("id", "")
        category = doc.get("category", "")
        focus = "letter_ھ" if (doc_id == "doc_08" and doc.get("focus") == "letter_unknown") else doc.get("focus")
        should_split = category in SPLIT_CATEGORIES

        cleaned_pages = []
        for page in doc.get("pages", []):
            page_num = page.get("page", 0)
            is_rotated_page = (doc_id, page_num) in ROTATED_PAGES
            cleaned_lines = []

            for line in page.get("lines", []):
                y_pos = float(line.get("y", 0))
                raw_tokens = line.get("tokens", [])
                stats["tokens_in"] += len(raw_tokens)

                # Check full-line boilerplate first
                line_text = " ".join(normalize_nfkc(t.get("text", "")) for t in raw_tokens).strip()
                if not line_text or is_boilerplate(line_text):
                    stats["boilerplate_removed"] += 1
                    continue

                # Optionally skip vertical/rotated 1-char PDF label lines
                if skip_rotated_single_chars and is_rotated_page and len(line_text.replace(" ", "")) <= 1:
                    stats["rotated_lines_removed"] += 1
                    continue

                cleaned_tokens = []
                for tok in raw_tokens:
                    norm_text = normalize_nfkc(tok.get("text", "")).strip()
                    if not norm_text:
                        continue
                    if is_boilerplate(norm_text):
                        stats["boilerplate_removed"] += 1
                        continue
                    if is_bottom_page_number(norm_text, y_pos):
                        stats["page_numbers_removed"] += 1
                        continue

                    if should_split and any(ch.isspace() for ch in norm_text):
                        split_toks = split_token_preserving_segments(tok)
                        if len(split_toks) > 1:
                            stats["multiword_splits"] += 1
                        cleaned_tokens.extend(split_toks)
                    else:
                        cleaned_tokens.append(clean_single_token(tok))

                if cleaned_tokens:
                    stats["tokens_out"] += len(cleaned_tokens)
                    stats["colored_tokens_out"] += sum(1 for t in cleaned_tokens if t["has_syllable_colors"])
                    cleaned_lines.append({"y": y_pos, "tokens": cleaned_tokens})

            cleaned_pages.append({"page": page_num, "lines": cleaned_lines})

        cleaned_doc = dict(doc)
        cleaned_doc["focus"] = focus
        cleaned_doc["pages"] = cleaned_pages
        cleaned_docs.append(cleaned_doc)

    cleaned_data = dict(data)
    cleaned_data["documents"] = cleaned_docs
    cleaned_data["sanitization_stats"] = stats
    return cleaned_data, stats


def main() -> None:
    parser = argparse.ArgumentParser(description="Sanitize Uyghur curriculum JSON for Antigravity.")
    parser.add_argument("--input", default="data/uyghur_curriculum_data.json", help="Path to raw JSON")
    parser.add_argument("--output", default="data/uyghur_curriculum_clean.json", help="Path to cleaned JSON")
    parser.add_argument("--manifest", default="data/manifest.json", help="Optional standalone manifest.json to patch")
    parser.add_argument("--keep-rotated", action="store_true", help="Keep single-character rotated lines")
    args = parser.parse_args()

    in_path = Path(args.input)
    out_path = Path(args.output)
    with in_path.open("r", encoding="utf-8") as f:
        raw_data = json.load(f)

    cleaned_data, stats = sanitize_dataset(raw_data, skip_rotated_single_chars=not args.keep_rotated)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with out_path.open("w", encoding="utf-8") as f:
        json.dump(cleaned_data, f, ensure_ascii=False, indent=2)

    manifest_path = Path(args.manifest)
    if manifest_path.exists():
        with manifest_path.open("r", encoding="utf-8") as f:
            manifest_data = json.load(f)
        entries = manifest_data if isinstance(manifest_data, list) else manifest_data.get("documents", [])
        for entry in entries:
            if entry.get("id") == "doc_08" and entry.get("focus") == "letter_unknown":
                entry["focus"] = "letter_ھ"
        with manifest_path.open("w", encoding="utf-8") as f:
            json.dump(manifest_data, f, ensure_ascii=False, indent=2)

    print("Sanitization complete:", json.dumps(stats, indent=2))


if __name__ == "__main__":
    main()
