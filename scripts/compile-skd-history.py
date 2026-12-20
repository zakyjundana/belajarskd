"""Run from repository root with a folder of official PDFs named by source key."""
from collections import defaultdict
import hashlib
import json
from pathlib import Path
import re
import sys

sources = json.loads(Path("scripts/skd-sources.json").read_text())
catalog = json.loads(Path("data/cpns-2026.json").read_text())


def aggregate(group):
    if "passed" in group:
        passed = group.pop("passed")
        scores = group.pop("scores")
        group.update(n=len(passed), total=sum(passed), lo=min(passed),
                     hi=max(passed), low=min(scores))
        assert len(scores) == group["expected"][0]
    participants, graduates = group.pop("expected")
    assert graduates == group["n"] and 0 < graduates <= participants
    group.update(participants=participants, min=group.pop("lo"), max=group.pop("hi"),
                 lowSKB=group.pop("low"), avg=round(group["total"]/graduates, 2))
    assert 0 <= group["lowSKB"] <= group["min"] <= group["avg"] <= group["max"] <= 550
    return group


def norm(value):
    return re.sub(r"\s+", "", value.upper()).replace("S-1", "S1").replace("S-2", "S2")


def location(source, value):
    parts = [norm(x) for x in value.split("|") if x.strip()]
    if source == "19b":
        if parts[0].isdigit():
            parts = parts[1:]
        elif parts[0].startswith("KEMENTERIANPENDIDIKAN,"):
            parts = parts[1:]
            if parts and parts[0] == "PERGURUANTINGGINEGERI":
                parts = parts[1:]
        # Keep campus and faculty. Drop only repeated parent labels in the unit name.
        parts = [part.replace("PROGRAMSTUDI", "PRODI") for part in parts]
        for i in range(1, len(parts)):
            suffix = "," + parts[i-1]
            if parts[i].endswith(suffix):
                parts[i] = parts[i][:-len(suffix)]
    if source == "6" and parts == ["KEJAKSAANAGUNGJAKARTA"]:
        return ("KEJAKSAANAGUNG",)
    if source == "22final" and re.fullmatch(r"[A-Z]{3}-MAHKAMAHAGUNGRI", norm(value)):
        return ("MAHKAMAHAGUNGRI",)
    return tuple(parts)


def degrees(value):
    return {norm(x).replace("SLTA/SMASEDERAJAT", "SLTASEDERAJAT")
            for x in re.split(r"\s*\|\s*|/\s+", value) if x.strip()}


def reviewed_matches(groups):
    # Only include manually reviewed placements. Never infer a posting from
    # the parent hospital alone (many posts are at a different regional RS).
    pending = json.loads(Path("scripts/skd-reviewed-units.json").read_text())
    for target, a, r, l, k, e, *_ in catalog["rows"]:
        if target not in pending:
            continue
        key = pending.pop(target)
        g = groups[key]
        _, role, area, kind, edu = [d[i] for d, i in zip(catalog["dicts"], (a,r,l,k,e))]
        current = tuple(norm(unit) for unit in area.split("|"))
        past = tuple(norm(unit) for unit in g["area"].split("|"))
        valid = (norm(role) == norm(g["role"]) and kind == g["kind"]
                 and bool(degrees(edu) & degrees(g["edu"])))
        if (a, g["source"]) == (14, "14"):
            valid = (valid and degrees(edu) == degrees(g["edu"])
                     and len(current) == len(past) == 5
                     and current[2:4] == past[2:4]
                     and current[2].startswith("RUMAHSAKIT")
                     and current[3] == "DIREKTORATMEDIKDANKEPERAWATAN"
                     and current[4].startswith("DEPARTEMEN") and past[4].startswith("KSM"))
        elif (a, g["source"]) == (18, "19b"):
            valid = (valid and current[-1] == past[-1]
                     and current[-1].startswith(("BALAI", "PUSAT", "BIRO")))
        else:
            valid = False
        if not valid:
            raise ValueError(f"Recheck placement {target} against {key}")
        yield target, [key, True]
    if pending:
        raise ValueError(f"Missing placements: {list(pending)}")


def compile_history(groups):
    index = defaultdict(list)
    by_agency = {}
    for key, g in groups.items():
        source = g["source"]
        if source in ("2", "9"):
            continue  # Preserve curated BPK mappings. No regional mapping for Sulteng.
        by_agency[int(re.match(r"\d+", source)[0])] = source
        index[source, norm(g["role"]), location(source, g["area"]), g["kind"]].append(key)
    matches = {}
    for target, a, r, l, k, e, *_ in catalog["rows"]:
        source = by_agency.get(a)
        if not source:
            continue
        _, role, area, kind, edu = [d[i] for d, i in zip(catalog["dicts"], (a,r,l,k,e))]
        if not edu:
            continue
        current = degrees(edu)
        candidates = index[source, norm(role), location(source, area), kind]
        valid = [x for x in candidates if current & degrees(groups[x]["edu"])]
        if len(valid) == 1:
            key = valid[0]
            g = groups[key]
            related = (source == "19b" or norm(area) != norm(g["area"])
                       or current != degrees(g["edu"]))
            matches[target] = [key, related]
    for target, match in reviewed_matches(groups):
        if target in matches:
            raise ValueError(f"Duplicate mapping: {target}")
        matches[target] = match
    return matches


def publish(groups):
    matches = compile_history(groups)
    matched = {key: groups[key] for key, _ in matches.values()}
    data = dict(sources=sources, groups=matched, matches=matches, count=len(groups))
    Path("data/skd-archive.json").write_text(json.dumps(list(groups.values()), ensure_ascii=False, separators=(",", ":"))+"\n")
    Path("data/skd-history.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"))+"\n")


if __name__ == "__main__":
    from skd_pdf import extract
    groups = {}
    for key, source in sources.items():
        pdf = Path(sys.argv[1]) / (key + ".pdf")
        if hashlib.sha256(pdf.read_bytes()).hexdigest() != source["sha256"]:
            raise ValueError(f"Unexpected PDF revision: {key}")
        for group in extract(pdf, wide=key == "20b"):
            groups[f"{key}-{group['page']}"] = dict(source=key, **aggregate(group))
    publish(groups)
