"""Panselnas 2024 layouts. Keep only scores needed for aggregation in memory."""
import re
import pymupdf

HEADER = re.compile(
    r"Jabatan Formasi\s+\S+\s+(.*?)\s+\d+\s+:.*?Instansi.*?\n-\s+\d+\s+"
    r"(.*?)\s+\d+\s+Lokasi Formasi.*?Jenis Formasi\s+\d+\s+(.*?)\s+\d+\s+:"
    r".*?Pendidikan\s+(.*?)\s+\d+\s*$", re.S)
PASS = re.compile(r"P/L(?:-[12](?:/[12])?)?")


def header(page, words, wide):
    match = HEADER.search(page.get_text().split("REKAP HASIL")[0])
    labels = {s for x, y, s in words if x < 105 and y}
    if not match or not {"Lokasi", "Jenis", "Pendidikan"} <= labels:
        return None
    role, area, kind, edu = (" ".join(t.split()) for t in match.groups())
    numbers = [(x,y,int(s)) for x,y,s in sorted(words) if s.isdigit()]
    if wide:
        row = max((y for x,y,n in numbers if 170 < x < 200 and 300 < y < 535), default=0)
        counts = [n for x,y,n in numbers if abs(y-row) < 2 and 160 < x < 660]
    else:
        counts = [n for x,y,n in numbers if 370 < y < 700]
    if len(counts) != 10:
        return None
    return dict(page=page.number+1, role=role, area=area, kind=kind, edu=edu,
                expected=[counts[0], counts[-1]], scores=[], passed=[])


def extract(path, wide=False):
    left, right, scaled_left, scaled_right, weight = (
        (518,536,555,590,40) if wide else (350,360,407,430,100))
    group = None
    with pymupdf.open(path) as doc:
        for page in doc:
            words = [(x,y,s) for x,y,_,_,s,*_ in page.get_text("words")]
            if any(s == "REKAP" for x,y,s in words):
                if complete(group):
                    yield group
                group = header(page, words, wide)
                continue
            if not group:
                continue
            for x,y,s in words:
                if not (left < x < right and y > 120 and s.isdigit() and 150 <= int(s) <= 550):
                    continue
                score = int(s)
                if not any(scaled_left < u < scaled_right and abs(v-y) < 2
                           and re.fullmatch(r"[0-9.]+", t)
                           and abs(float(t)-score*weight/550) < .01 for u,v,t in words):
                    continue
                group["scores"].append(score)
                if any((u > 756 and abs(v-y) < 2 if wide else u > 530 and 20 < v-y < 80)
                       and PASS.fullmatch(t) for u,v,t in words):
                    group["passed"].append(score)
        if complete(group):
            yield group


def complete(group):
    return (group and group["passed"] and
            [len(group["scores"]),len(group["passed"])] == group["expected"])
