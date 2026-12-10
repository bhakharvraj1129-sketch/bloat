#!/usr/bin/env python3
"""Build the food-name list from USDA FoodData Central (D56, owner's decision of 10 Dec 2026).

Names only. No nutrient, portion, ingredient or category value is copied: each entry keeps the
FoodData Central id, the name as shown, and which dataset it came from.

Usage (download the two JSON zips from https://fdc.nal.usda.gov/download-datasets first, into a
folder of their own):

    python3 -I scripts/build-fdc-names.py SURVEY_ZIP FOUNDATION_ZIP > content/food-names/fdc-names.json

The rules below are recorded in docs/upgrade-2026-12/food-catalogue.md. Change them only with a new
version string (FDC_NAMES_VERSION), because each saved meal stores the version it used.
"""
import hashlib
import json
import pathlib
import re
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent

SURVEY = {"code": "S", "dataset": "Survey Foods (FNDDS 2021-2023)", "release": "2024-10-31", "member": "surveyDownload.json", "key": "SurveyFoods"}
FOUNDATION = {"code": "F", "dataset": "Foundation Foods", "release": "2026-10-29", "member": "FoodData_Central_foundation_food_json_2026-10-29.json", "key": "FoundationFoods"}
VERSION = f"fdc-survey-{SURVEY['release']}+foundation-{FOUNDATION['release']}"

# Left out, with the reason recorded for each group.
INFANT_CATEGORIES = {"Human milk", "Formula, prepared from powder", "Formula, ready-to-feed", "Baby juice", "Baby water"}
COMPONENT_CATEGORY = "Not included in a food category"


def banned_phrases() -> list[str]:
    """The app's own banned phrases (src/lib/wording.ts), plus the extra words the wording test checks."""
    text = (ROOT / "src/lib/wording.ts").read_text(encoding="utf-8")
    block = re.search(r"BANNED_PHRASES = \[(.*?)\];", text, re.S)
    if not block:
        sys.exit("BANNED_PHRASES not found in src/lib/wording.ts")
    return re.findall(r'"([^"]+)"', block.group(1)) + ["clinically", "validated", "no warning signs", "nothing to worry about", "trigger found", "your trigger is"]


def load(zip_path: str, spec: dict) -> tuple[list[dict], str]:
    raw = pathlib.Path(zip_path).read_bytes()
    with zipfile.ZipFile(zip_path) as archive:
        foods = json.loads(archive.read(spec["member"]).decode("utf-8"))[spec["key"]]
    return foods, hashlib.sha256(raw).hexdigest()


def display(description: str) -> str:
    """The name as shown: the published description with the abbreviation clause ", NFS" (not further specified) removed."""
    name = re.sub(r", NFS(?=,|$)", "", description.strip())
    return re.sub(r"\s+", " ", name).strip(" ,")


def match_key(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", name.lower()).strip()


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    banned = banned_phrases()
    counts = {"infant": 0, "component": 0, "brand": 0, "unspecified": 0, "energy": 0, "banned": 0, "duplicate": 0}
    names: dict[str, list] = {}
    sources = []
    for zip_path, spec in ((sys.argv[1], SURVEY), (sys.argv[2], FOUNDATION)):
        foods, digest = load(zip_path, spec)
        kept = 0
        for food in foods:
            description = food["description"]
            category = (food.get("wweiaFoodCategory") or {}).get("wweiaFoodCategoryDescription") or ""
            if category in INFANT_CATEGORIES or category.startswith("Baby food"):
                counts["infant"] += 1  # Bloat Buddy is for adults.
                continue
            if category == COMPONENT_CATEGORY:
                counts["component"] += 1  # Recipe parts ("as ingredient", "not reconstituted"), not foods as eaten.
                continue
            if re.search(r"\([^)]*[A-Z][^)]*\)", description):
                counts["brand"] += 1  # A product or brand in brackets ("(Clif Bar)"): not a general food name.
                continue
            if "NS as to" in description:
                counts["unspecified"] += 1  # An unspecified detail; the general entry covers it.
                continue
            name = display(description)
            if "NFS" in name:
                counts["unspecified"] += 1
                continue
            lowered = name.lower()
            if re.search(r"\bcalories?\b|\bkcal\b", lowered):
                counts["energy"] += 1  # Energy wording ("low calorie"): the app shows no calorie wording at all (Q104).
                continue
            if any(re.search(r"\b" + re.escape(p) + r"\b", lowered) for p in banned):
                counts["banned"] += 1
                continue
            key = match_key(name)
            if key in names:
                counts["duplicate"] += 1  # The first in published order is kept; Survey Foods come first.
                continue
            names[key] = [food["fdcId"], name, spec["code"]]
            kept += 1
        sources.append({
            "code": spec["code"], "dataset": spec["dataset"], "release": spec["release"],
            "file": pathlib.Path(zip_path).name, "sha256": digest, "published_count": len(foods), "kept": kept,
        })
    entries = sorted(names.values(), key=lambda e: (e[1].lower(), e[0]))
    out = {
        "meta": {
            "version": VERSION,
            "source": "USDA FoodData Central",
            "url": "https://fdc.nal.usda.gov/",
            "licence": "CC0 1.0 Universal (public domain)",
            "licence_url": "https://creativecommons.org/publicdomain/zero/1.0/",
            "citation": "U.S. Department of Agriculture, Agricultural Research Service. FoodData Central. fdc.nal.usda.gov.",
            "contains": "Food names and FoodData Central ids only. No nutrient values, portions, ingredients or categories.",
            "built_by": "scripts/build-fdc-names.py",
            "sources": sources,
            "left_out": counts,
        },
        "names": entries,
    }
    json.dump(out, sys.stdout, ensure_ascii=False, separators=(",", ":"))
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
