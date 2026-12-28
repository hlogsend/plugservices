#!/usr/bin/env python3
"""Measure a finished vertical film and say what fails. Needs ffmpeg and ffprobe.

  python3 studio/tools/qa_film.py film.mp4
  python3 studio/tools/qa_film.py film.mp4 --sheet frames.jpg --json report.json

It checks what a machine can check: file format, loudness, cutting rhythm, frozen or black picture.
It does not judge faces, hands, lips, acting, spelling, rights or the AI label. A pass here is not approval:
a person still has to watch the film, once with sound and once without.
Exit code 0 = no failures, 1 = at least one failure, 2 = the film could not be read.
"""
import argparse, json, re, subprocess, sys

LIMITS = {"duration": 30.0, "min_shots": 11, "max_shot": 4.2, "first_cut": 3.0, "freeze": 0.6,
          "lufs": (-15.5, -12.5), "peak": -0.9, "lra": 5.0}


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path):
    r = run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path])
    if r.returncode or not r.stdout.strip():
        return None
    return json.loads(r.stdout)


def shots_from(cuts, end, gap=0.25):
    """Turn cut times into shot lengths; cuts closer than `gap` are one cut."""
    kept = []
    for c in sorted(cuts):
        if c > 0.2 and end - c > 0.1 and (not kept or c - kept[-1] >= gap):
            kept.append(c)
    edges = [0.0] + kept + [end]
    return kept, [round(b - a, 2) for a, b in zip(edges, edges[1:])]


def judge(m, limits=LIMITS):
    """Return (failures, warnings) for a dict of measurements."""
    bad, warn = [], []
    if (m["width"], m["height"]) != (1080, 1920):
        bad.append(f"size is {m['width']}x{m['height']}, needs 1080x1920")
    if m["vcodec"] != "h264" or m["acodec"] != "aac":
        bad.append(f"codecs are {m['vcodec']}/{m['acodec']}, need h264/aac")
    if abs(m["duration"] - limits["duration"]) > 0.06:
        bad.append(f"length is {m['duration']:.2f} s, needs {limits['duration']:.1f} s")
    if len(m["shots"]) < limits["min_shots"]:
        bad.append(f"only {len(m['shots'])} shots, needs {limits['min_shots']} or more")
    if m["shots"] and max(m["shots"]) > limits["max_shot"]:
        warn.append(f"longest shot is {max(m['shots'])} s: check that it earns it")
    if m["shots"] and m["shots"][0] > limits["first_cut"]:
        warn.append(f"first cut only at {m['shots'][0]} s")
    for a, d in m["black"]:
        if a < m["duration"] - 6:
            bad.append(f"black picture at {a:.1f} s for {d:.1f} s")
    for a, d in m["freeze"]:
        (warn if a > m["duration"] - 6 else bad).append(f"picture frozen at {a:.1f} s for {d:.1f} s")
    if m["lufs"] is None:
        bad.append("no loudness could be measured")
    else:
        if not limits["lufs"][0] <= m["lufs"] <= limits["lufs"][1]:
            bad.append(f"loudness is {m['lufs']} LUFS, needs {limits['lufs'][0]} to {limits['lufs'][1]}")
        if m["peak"] > limits["peak"]:
            bad.append(f"true peak is {m['peak']} dB, needs {limits['peak']} or lower")
        if m["lra"] < limits["lra"]:
            warn.append(f"loudness range is only {m['lra']}: the sound has no quiet before the hit")
    return bad, warn


def measure(path):
    info = probe(path)
    if not info:
        return None
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    if not v:
        return None
    dur = float(v.get("duration") or info["format"]["duration"])
    pic = run(["ffmpeg", "-hide_banner", "-i", path, "-an", "-vf",
               "scale=270:-2,scdet=t=9,blackdetect=d=0.05:pix_th=0.08,"
               f"freezedetect=n=0.0006:d={LIMITS['freeze']}", "-f", "null", "-"]).stderr
    cuts = [float(x) for x in re.findall(r"lavfi\.scd\.time: *([\d.]+)", pic)]
    black = [(float(s), float(d)) for s, d in re.findall(r"black_start:([\d.]+).*?black_duration:([\d.]+)", pic)]
    starts = [float(x) for x in re.findall(r"freeze_start: *([\d.]+)", pic)]
    ends = [float(x) for x in re.findall(r"freeze_end: *([\d.]+)", pic)]
    freeze = [(s, (ends[i] if i < len(ends) else dur) - s) for i, s in enumerate(starts)]
    lufs = lra = peak = None
    if a:
        snd = run(["ffmpeg", "-hide_banner", "-i", path, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
        tail = snd[snd.rfind("Summary:"):]
        get = lambda p: (lambda x: float(x.group(1)) if x else None)(re.search(p, tail))
        lufs, lra, peak = get(r"I: *(-?[\d.]+) LUFS"), get(r"LRA: *(-?[\d.]+) LU"), get(r"Peak: *(-?[\d.]+) dBFS")
    kept, shots = shots_from(cuts, dur)
    return {"file": path, "width": v["width"], "height": v["height"], "vcodec": v["codec_name"],
            "acodec": a["codec_name"] if a else None, "fps": v.get("avg_frame_rate"), "duration": dur,
            "cuts": kept, "shots": shots, "black": black, "freeze": freeze, "lufs": lufs, "lra": lra, "peak": peak}


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("film")
    p.add_argument("--sheet", help="also write a contact sheet, two frames a second")
    p.add_argument("--json", help="also write the measurements here")
    o = p.parse_args()
    m = measure(o.film)
    if m is None:
        print(f"cannot read a picture from {o.film}")
        return 2
    bad, warn = judge(m)
    if o.sheet:
        run(["ffmpeg", "-v", "error", "-y", "-i", o.film, "-vf", "fps=2,scale=180:-2,tile=12x5", "-frames:v", "1",
             "-q:v", "4", o.sheet])
    if o.json:
        json.dump(dict(m, failures=bad, warnings=warn), open(o.json, "w"), indent=1)
    print(f"{o.film}: {m['duration']:.2f} s, {m['width']}x{m['height']}, {len(m['shots'])} shots, "
          f"{m['lufs']} LUFS, range {m['lra']}, peak {m['peak']}")
    for x in bad:
        print("  FAIL", x)
    for x in warn:
        print("  look", x)
    print("  machine checks failed" if bad else "  machine checks passed; a person must still watch it")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
