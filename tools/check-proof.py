#!/usr/bin/env python3
"""Standalone date-visibility proof checker for the Midnight Jazz bus shelter.

Independently measures how much date ink each camera mask covers, using only
Pillow and the supplied PNGs. Browser ratios in cases.json are compared
against, never trusted.
"""

import hashlib
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
CASES_PATH = "evidence/jazz/cases.json"
IMAGE_TEMPLATE = "evidence/jazz/{case}.png"
MASK_TEMPLATE = "app/public/site/{camera}-mask.png"
PROOF_PATH = "evidence/jazz/proof.json"

CAMERAS = ("Left", "Center", "Right")
CANVAS = (800, 1200)
# Exclusive right/bottom.
STRIP = (40, 820, 760, 1030)
MASK_THRESHOLD = 128
ORIGINAL_CASE = "before"
PROPOSED_CASE = "after"


def sha256(rel):
    path = ROOT / rel
    if not path.is_file():
        return None
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def alpha_sum(band):
    return sum(value * count for value, count in enumerate(band.histogram()))


def within_strip(box):
    left, top, right, bottom = box
    return (left >= STRIP[0] and top >= STRIP[1]
            and right <= STRIP[2] and bottom <= STRIP[3])


def valid_bounds(bounds):
    return (isinstance(bounds, list) and len(bounds) == 4
            and all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in bounds)
            and bounds[0] < bounds[2] and bounds[1] < bounds[3])


def load_masks():
    masks, errors = {}, []
    for camera in CAMERAS:
        rel = MASK_TEMPLATE.format(camera=camera)
        path = ROOT / rel
        if not path.is_file():
            errors.append(f"missing mask {rel}")
            continue
        try:
            with Image.open(path) as im:
                im.load()
                if im.size != CANVAS:
                    errors.append(f"mask {rel} is {im.size[0]}x{im.size[1]}, expected {CANVAS[0]}x{CANVAS[1]}")
                    continue
                gray = im.convert("L")
        except Exception as exc:  # unreadable/corrupt file
            errors.append(f"unreadable mask {rel}: {exc}")
            continue
        masks[camera] = gray.point(lambda v: 255 if v >= MASK_THRESHOLD else 0)
    return masks, errors


def check_case(name, spec, masks, mask_errors):
    image_rel = IMAGE_TEMPLATE.format(case=name)
    spec = spec if isinstance(spec, dict) else {}
    bounds = spec.get("bounds")
    browser = spec.get("ratios")
    result = {
        "case": name,
        "revision": spec.get("revision"),
        "image": image_rel,
        "input_hashes": {image_rel: sha256(image_rel)},
        "bounds": bounds,
        "ink_bbox": None,
        "total_alpha": None,
        "cameras": {},
        "verdict": "rejected",
        "reason": None,
        "browser_ratios": browser,
        "browser_verdict": None,
        "browser_disagreement": None,
    }
    for camera in CAMERAS:
        rel = MASK_TEMPLATE.format(camera=camera)
        result["input_hashes"][rel] = sha256(rel)

    if isinstance(browser, list) and len(browser) == len(CAMERAS) and all(
            isinstance(v, (int, float)) for v in browser):
        result["browser_verdict"] = "clear" if all(v == 0 for v in browser) else "obstructed"

    reasons = []
    if not isinstance(result["revision"], str) or not result["revision"]:
        reasons.append("missing revision")
    if not valid_bounds(bounds):
        reasons.append(f"malformed bounds {bounds!r}")
    elif not within_strip(bounds):
        reasons.append(f"text bounds {bounds} outside allowed strip {list(STRIP)}")
    reasons.extend(mask_errors)

    date = None
    if not (ROOT / image_rel).is_file():
        reasons.append(f"missing date image {image_rel}")
    else:
        try:
            with Image.open(ROOT / image_rel) as im:
                im.load()
                if im.size != CANVAS:
                    reasons.append(f"date image {image_rel} is {im.size[0]}x{im.size[1]}, "
                                   f"expected {CANVAS[0]}x{CANVAS[1]}")
                elif "A" not in im.getbands() and "transparency" not in im.info:
                    reasons.append(f"date image {image_rel} has no alpha channel")
                else:
                    date = im.convert("RGBA").getchannel("A")
        except Exception as exc:
            reasons.append(f"unreadable date image {image_rel}: {exc}")

    if date is not None:
        total = alpha_sum(date)
        result["total_alpha"] = total
        bbox = date.getbbox()
        result["ink_bbox"] = list(bbox) if bbox else None
        if total == 0 or bbox is None:
            reasons.append("empty date ink")
        else:
            if not within_strip(bbox):
                reasons.append(f"date ink {list(bbox)} outside allowed strip {list(STRIP)}")
            for i, camera in enumerate(CAMERAS):
                mask = masks.get(camera)
                if mask is None:
                    continue
                covered = alpha_sum(ImageChops.multiply(date, mask))
                entry = {
                    "mask": MASK_TEMPLATE.format(camera=camera),
                    "covered_alpha": covered,
                    "total_alpha": total,
                    "ratio": covered / total,
                    "status": "clear" if covered == 0 else "obstructed",
                }
                if result["browser_verdict"] is not None:
                    b = browser[i]
                    entry["browser_ratio"] = b
                    entry["browser_delta"] = covered / total - b
                    entry["browser_agrees"] = (covered == 0) == (b == 0)
                result["cameras"][camera] = entry

    if reasons:
        result["verdict"] = "rejected"
        result["reason"] = "; ".join(reasons)
    else:
        blocked = [c for c, e in result["cameras"].items() if e["covered_alpha"] > 0]
        if blocked:
            result["verdict"] = "obstructed"
            result["reason"] = "date ink covered by " + ", ".join(
                f"{c} ({result['cameras'][c]['ratio']:.6f})" for c in blocked)
        else:
            result["verdict"] = "clear"
            result["reason"] = "zero date alpha under every camera mask"

    if result["browser_verdict"] is not None and result["verdict"] != "rejected":
        result["browser_disagreement"] = result["verdict"] != result["browser_verdict"]
    return result


def main():
    proof = {
        "checker": "tools/check-proof.py",
        "inputs": {"cases": CASES_PATH},
        "input_hashes": {CASES_PATH: sha256(CASES_PATH)},
        "rules": {
            "canvas": list(CANVAS),
            "allowed_strip_exclusive": list(STRIP),
            "mask_threshold": MASK_THRESHOLD,
            "clear_only_if_covered_alpha_is": 0,
        },
        "original": ORIGINAL_CASE,
        "proposed": PROPOSED_CASE,
        "revisions": [],
        "revision": None,
        "verdict": "rejected",
        "reason": None,
    }

    cases = None
    try:
        cases = json.loads((ROOT / CASES_PATH).read_text())
        if not isinstance(cases, dict) or not cases:
            raise ValueError("cases.json must be a non-empty object")
    except Exception as exc:
        proof["reason"] = f"cannot load {CASES_PATH}: {exc}"
        cases = None

    if cases is not None:
        masks, mask_errors = load_masks()
        for camera in CAMERAS:
            rel = MASK_TEMPLATE.format(camera=camera)
            proof["input_hashes"][rel] = sha256(rel)
        for name in cases:
            rel = IMAGE_TEMPLATE.format(case=name)
            proof["input_hashes"][rel] = sha256(rel)
        for required in (ORIGINAL_CASE, PROPOSED_CASE):
            if required not in cases:
                cases[required] = {}
        proof["revisions"] = [check_case(n, s, masks, mask_errors) for n, s in cases.items()]

        proposed = next(r for r in proof["revisions"] if r["case"] == PROPOSED_CASE)
        proof["revision"] = proposed["revision"]
        proof["verdict"] = proposed["verdict"]
        proof["reason"] = f"proposed case '{PROPOSED_CASE}': {proposed['reason']}"
        proof["browser_disagreements"] = [
            r["case"] for r in proof["revisions"] if r["browser_disagreement"]]

    out = ROOT / PROOF_PATH
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(proof, indent=2) + "\n")

    for r in proof["revisions"]:
        ratios = [round(r["cameras"][c]["ratio"], 6) if c in r["cameras"] else None for c in CAMERAS]
        flag = ""
        if r["browser_disagreement"]:
            flag = "  <-- DISAGREES WITH BROWSER"
        print(f"{r['case']:>8} {r['revision']}: {r['verdict']:<10} computed={ratios} "
              f"browser={r['browser_ratios']} ({r['browser_verdict']}){flag}")
        print(f"         reason: {r['reason']}")
    print(f"verdict: {proof['verdict']} ({proof['reason']})")
    print(f"wrote {PROOF_PATH}")

    if cases is None:
        return 2
    return 0 if proof["verdict"] == "clear" else 1


if __name__ == "__main__":
    sys.exit(main())
