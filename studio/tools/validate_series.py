#!/usr/bin/env python3
"""Check a series folder (bible.md + episodes.json) against the 30-second episode rules."""
import collections, json, pathlib, re, sys

KINDS = [("0-3", "hook"), ("3-10", "conflict"), ("10-20", "escalation"), ("20-26", "revelation"), ("26-30", "cliffhanger")]
CLIFFS = {"face", "message", "arrival", "object", "confession", "decision", "reversal"}
BANNED = ["everything changes", "never be the same", "little did", "i can explain", "you don't understand", "not what it looks like", "plugservices"]
NEED = ["id", "ep", "title_en", "title_fr", "logline", "tone", "locations", "cast", "beats", "card_en", "card_fr", "answers", "question", "cliff_type", "continuity", "cta"]


def words(text):
    return len(re.findall(r"[^\W_]+(?:['’\-][^\W_]+)*", text))


def check(folder):
    folder = pathlib.Path(folder)
    code, errs = folder.name, []
    bible = (folder / "bible.md").read_text(encoding="utf-8")
    eps = json.loads((folder / "episodes.json").read_text(encoding="utf-8"))
    if len(eps) != 30:
        errs.append(f"{len(eps)} episodes, need 30")
    seen_lines, prev = collections.Counter(), None
    for i, e in enumerate(eps, 1):
        tag = e.get("id", f"#{i}")
        missing = [k for k in NEED if e.get(k) in (None, "", [])]
        if missing:
            errs.append(f"{tag}: missing {missing}")
            continue
        if e["ep"] != i or e["id"] != f"{code}-{i:03d}":
            errs.append(f"{tag}: wrong number")
        if [(b.get("t"), b.get("kind")) for b in e["beats"]] != KINDS:
            errs.append(f"{tag}: beats must be {KINDS}")
        lines = [l for b in e["beats"] for l in b.get("lines", [])]
        en, fr = sum(words(l["en"]) for l in lines), sum(words(l["fr"]) for l in lines)
        if not 3 <= len(lines) <= 6:
            errs.append(f"{tag}: {len(lines)} lines, need 3-6")
        if en > 45 or fr > 52:
            errs.append(f"{tag}: too wordy (en {en}/45, fr {fr}/52)")
        if len({l["who"] for l in lines}) > 3:
            errs.append(f"{tag}: more than 3 speakers")
        if len(e["locations"]) > 2:
            errs.append(f"{tag}: more than 2 locations")
        for who in set(e["cast"]) | {l["who"] for l in lines}:
            if who not in bible:
                errs.append(f"{tag}: character id '{who}' is not in the bible")
        for loc in e["locations"]:
            if loc not in bible:
                errs.append(f"{tag}: location id '{loc}' is not in the bible")
        if any(not b.get("visual") for b in e["beats"]):
            errs.append(f"{tag}: a beat has no visual")
        if e["cliff_type"] not in CLIFFS:
            errs.append(f"{tag}: cliff_type {e['cliff_type']}")
        if e["cliff_type"] == prev:
            errs.append(f"{tag}: same cliffhanger type as the episode before")
        prev = e["cliff_type"]
        text = " ".join(l["en"] for l in lines).lower()
        errs += [f"{tag}: banned phrase '{b}'" for b in BANNED if b in text]
        for l in lines:
            if words(l["en"]) > 3:
                seen_lines[l["en"].lower()] += 1
    errs += [f"line used {n} times: {t}" for t, n in seen_lines.items() if n > 1]
    for key in ("title_en", "title_fr", "logline"):
        dup = [t for t, n in collections.Counter(e.get(key) for e in eps).items() if n > 1]
        if dup:
            errs.append(f"repeated {key}: {dup}")
    cta = collections.Counter(e.get("cta") for e in eps)
    if cta["none"] < 10 or cta["organizer"] > 6 or set(cta) - {"none", "user", "organizer"}:
        errs.append(f"cta mix {dict(cta)}")
    tone = collections.Counter(e.get("tone") for e in eps)
    if tone["comedy"] < 6 or tone["quiet"] < 4:
        errs.append(f"tone mix {dict(tone)}")
    return eps, errs


if __name__ == "__main__":
    bad = 0
    for folder in sys.argv[1:]:
        eps, errs = check(folder)
        bad += bool(errs)
        print(f"{folder}: {len(eps)} episodes, {'OK' if not errs else str(len(errs)) + ' problems'}")
        for e in errs:
            print("  -", e)
    sys.exit(bool(bad))
