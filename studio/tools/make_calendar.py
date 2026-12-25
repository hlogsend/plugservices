#!/usr/bin/env python3
"""Build the year's publishing calendar from studio/private/series/<CODE>/episodes.json.

  python3 studio/tools/make_calendar.py                              one film a day from 2027-01-11
  python3 studio/tools/make_calendar.py --resume-date 2027-02-01     pilots passed: slot 6 restarts here
  python3 studio/tools/make_calendar.py --times 12:00,18:00          two films a day

studio/private/launch-order.json lists the series in pairs; each pair shares 60 slots, taking turns.
After the 180 scripted slots a row names a type of content, never an invented episode title.
Until --resume-date is given, everything after the five pilots is held for the pilot decision.
"""
import argparse, csv, datetime as dt, json, pathlib, re, sys, zoneinfo
from urllib.parse import urlencode

REPO = pathlib.Path(__file__).resolve().parents[2]
PRIVATE = REPO / "studio" / "private"
TZ = zoneinfo.ZoneInfo("America/Edmonton")
PER_SERIES, PILOTS = 30, 5
PLATFORMS, LANGS = ["tiktok", "instagram", "facebook", "youtube"], ["en", "fr"]
COLUMNS = ["date", "slot", "series", "episode_id", "title_en", "title_fr", "platforms", "time_mountain", "cta"] + [
    f"utm_{p}_{l}" for p in PLATFORMS for l in LANGS] + ["status"]
# One week of content once the scripts run out: (id prefix, English label, French label, cta)
AFTER = [
    ("S2", "[Season 2 episode: not written]", "[Épisode de la saison 2 : à écrire]", ""),
    ("CHAR", "[Character introduction]", "[Présentation d'un personnage]", "none"),
    ("S2", "[Season 2 episode: not written]", "[Épisode de la saison 2 : à écrire]", ""),
    ("ORG", "[Organizer feature: written consent needed]", "[Portrait d'organisateur : accord écrit requis]", "organizer"),
    ("S2", "[Season 2 episode: not written]", "[Épisode de la saison 2 : à écrire]", ""),
    ("COMP", "[Compilation of published episodes]", "[Compilation d'épisodes publiés]", "user"),
    ("POLL", "[Audience poll]", "[Sondage]", "none"),
]
BTS = ("BTS", "[Behind the scenes: how the AI film is made]", "[Coulisses : comment le film est fait avec l'IA]", "none")


def utm(platform, content_id, lang):
    return "https://plugservices.ca/?" + urlencode({
        "utm_source": platform, "utm_medium": "video", "utm_campaign": "originals",
        "utm_content": f"{content_id}-{lang}-calgary"})


def load_order(path):
    if not path.exists():
        raise SystemExit(f"{path} is missing. Example: [[\"AAA\", \"BBB\"], [\"CCC\", \"DDD\"]]")
    pairs = json.loads(path.read_text(encoding="utf-8"))
    codes = [c for pair in pairs for c in pair]
    if not codes or len(codes) != len(set(codes)) or not all(re.fullmatch("[A-Z]{3}", c) for c in codes):
        raise SystemExit(f"{path}: need pairs of different three-letter codes")
    return pairs


def load_series(root, pairs):
    """{code: {episode number: episode}}. A missing file is allowed; a broken one is an error."""
    out = {}
    for code in (c for pair in pairs for c in pair):
        path = pathlib.Path(root) / code / "episodes.json"
        out[code] = {}
        if not path.exists():
            continue
        try:
            episodes = json.loads(path.read_text(encoding="utf-8"))
        except ValueError as err:
            raise SystemExit(f"{path}: not valid JSON ({err})")
        for e in episodes:
            n = e["ep"]
            if e["id"] != f"{code}-{n:03d}" or not 1 <= n <= PER_SERIES or n in out[code]:
                raise SystemExit(f"{path}: bad or repeated episode {e['id']} (ep {n})")
            out[code][n] = e
    return out


def content(series, pairs):
    """Yield (series, id, title_en, title_fr, cta, status) for ever."""
    for pair in pairs:
        for n in range(1, PER_SERIES + 1):
            for code in pair:
                e = series[code].get(n)
                yield (code, e["id"], e["title_en"], e["title_fr"], e["cta"], "planned") if e else (
                    code, f"{code}-{n:03d}", "", "", "", "awaiting-script")
    codes, count, i = [c for pair in pairs for c in pair], {}, 0
    while True:
        week, day = divmod(i, 7)
        prefix, en, fr, cta = BTS if day == 6 and week % 2 else AFTER[day]
        count[prefix] = count.get(prefix, 0) + 1
        code = codes[(count[prefix] - 1) % len(codes)] if prefix in ("S2", "CHAR", "COMP") else ""
        yield code, f"{prefix}-{count[prefix]:03d}", en, fr, cta, "concept"
        i += 1


def build(series, pairs, start, days=365, times=("18:00",), resume=None):
    pilot_days = -(-PILOTS // len(times))
    if resume and resume < start + dt.timedelta(days=pilot_days):
        raise SystemExit("--resume-date falls before the pilots are finished")
    rows, source = [], content(series, pairs)
    for i in range(days * len(times)):
        slot = i + 1
        if resume and slot > PILOTS:
            date = resume + dt.timedelta(days=(slot - PILOTS - 1) // len(times))
            clock = times[(slot - PILOTS - 1) % len(times)]
        else:
            date, clock = start + dt.timedelta(days=i // len(times)), times[i % len(times)]
        when = dt.datetime.combine(date, dt.time.fromisoformat(clock), tzinfo=TZ)
        code, cid, en, fr, cta, status = next(source)
        if status == "planned":
            status = "pilot" if slot <= PILOTS else "planned" if resume else "held-for-pilot-result"
        row = dict(date=date.isoformat(), slot=slot, series=code, episode_id=cid, title_en=en, title_fr=fr,
                   platforms="|".join(PLATFORMS), time_mountain=when.isoformat()[11:16] + when.isoformat()[-6:],
                   cta=cta, status=status)
        row.update({f"utm_{p}_{l}": utm(p, cid, l) for p in PLATFORMS for l in LANGS})
        rows.append(row)
    return rows


def guard(path):
    """The repository is public: refuse to write the calendar anywhere in it except studio/private."""
    path = pathlib.Path(path).resolve()
    if path.is_relative_to(REPO) and not path.is_relative_to(PRIVATE):
        raise SystemExit(f"refusing to write {path}: story and business data stay under {PRIVATE}")
    return path


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--start", type=dt.date.fromisoformat, default=dt.date(2027, 1, 11))
    ap.add_argument("--days", type=int, default=365)
    ap.add_argument("--times", default="18:00", help="Calgary clock times, comma separated; one film each")
    ap.add_argument("--resume-date", type=dt.date.fromisoformat, help="set only once the pilots pass")
    ap.add_argument("--series", default=PRIVATE / "series")
    ap.add_argument("--order", type=pathlib.Path, default=PRIVATE / "launch-order.json")
    ap.add_argument("--out", default=PRIVATE / "calendar-365.csv")
    a = ap.parse_args(argv)
    times = a.times.split(",")
    if any(not re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", t) for t in times) or times != sorted(set(times)):
        raise SystemExit("--times must be HH:MM values in order, without repeats")
    if a.days < 1:
        raise SystemExit("--days must be at least 1")
    if dt.datetime(2027, 1, 11, tzinfo=TZ).utcoffset() != dt.timedelta(hours=-6):
        print("WARNING: old time-zone data. Alberta has been UTC-6 all year since 2026-11-01; update tzdata.", file=sys.stderr)
    out = guard(a.out)
    pairs = load_order(a.order)
    rows = build(load_series(a.series, pairs), pairs, a.start, a.days, times, a.resume_date)
    with open(out, "w", newline="", encoding="utf-8-sig") as f:   # BOM so Excel shows French accents
        w = csv.DictWriter(f, COLUMNS)
        w.writeheader()
        w.writerows(rows)
    tally = {}
    for r in rows:
        tally[r["status"]] = tally.get(r["status"], 0) + 1
    print(f"{out}: {len(rows)} rows, {rows[0]['date']} to {rows[-1]['date']}, {tally}")


if __name__ == "__main__":
    main()
