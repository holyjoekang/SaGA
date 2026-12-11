#!/usr/bin/env python3
"""Validate research snapshots and require a detailed history update."""
import argparse
import csv
import json
import subprocess
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
MARKER = "<!-- HISTORY:START -->"


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True)


def check(condition, message):
    if not condition:
        raise ValueError(message)


def check_pair(stem):
    folder = ROOT / "docs/planning"
    records = json.loads((folder / (stem + ".json")).read_text(encoding="utf-8"))
    with (folder / (stem + ".csv")).open(encoding="utf-8-sig", newline="") as stream:
        csv_records = list(csv.DictReader(stream))
    expected = [{key: str(value) for key, value in row.items()} for row in records]
    check(csv_records == expected, f"{stem}: CSV and JSON differ")
    check(bool(records), f"{stem}: empty dataset")
    for row in records:
        url = urlsplit(row["url"])
        check(url.scheme in {"http", "https"} and bool(url.netloc), f"Invalid source URL in {stem}")
    return records


def check_history(base):
    history = (ROOT / "readmd.md").read_text(encoding="utf-8")
    check(MARKER in history, "readmd.md: history marker missing")
    for heading in ["요청과 목적", "변경 파일", "검증 결과", "남은 과제"]:
        check(heading in history, f"readmd.md: missing section {heading}")
    if not base:
        return
    if set(base) == {"0"}:
        changed = git("ls-files").splitlines()
        old = ""
    else:
        resolved = git("rev-parse", "--verify", base + "^{commit}").strip()
        # Compare the base with the working tree, so this works before committing too.
        changed = git("diff", "--name-only", resolved, "--").splitlines()
        changed += git("ls-files", "--others", "--exclude-standard").splitlines()
        prior_files = git("ls-tree", "--name-only", resolved, "--", "readmd.md").splitlines()
        old = git("show", resolved + ":readmd.md") if prior_files else ""
    check(not changed or "readmd.md" in changed, "Changes require an update to readmd.md")
    if changed and old:
        old_entries = old.split(MARKER, 1)[-1].strip()
        new_entries = history.split(MARKER, 1)[1].strip()
        check(old_entries in new_entries, "Preserve prior history; add a correction entry instead")
        check(len(new_entries) > len(old_entries), "Add a new detailed history entry")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", help="Commit before the change or GitHub push/PR base SHA")
    args = parser.parse_args()
    sources = check_pair("03-source-catalogue")
    excerpts = check_pair("04-jiphyeonjeon-excerpts")
    ids = [row["id"] for row in sources]
    check(len(ids) == len(set(ids)), "Duplicate source IDs")
    by_id = {row["id"]: row for row in sources}
    occurrences = set()
    for row in excerpts:
        check(row["source_id"] in by_id, "Excerpt refers to an unknown source")
        check(row["url"] == by_id[row["source_id"]]["url"], "Excerpt source URL differs")
        key = (row["source_id"], row["occurrence"])
        check(key not in occurrences, "Duplicate excerpt occurrence")
        occurrences.add(key)
    counts = Counter(row["source_id"] for row in excerpts)
    for row in sources:
        if row["category"] == "SaGA 소식지":
            check(counts[row["id"]] == row["jiphyeonjeon_count"], "Newsletter occurrence count differs")
    check_history(args.base)
    print(f"PASS: {len(sources)} sources; {len(excerpts)} excerpts; {len(counts)} excerpt sources; history valid")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        print(f"FAIL: {error}", file=sys.stderr)
        sys.exit(1)
