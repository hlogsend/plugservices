#!/usr/bin/env python3
"""Make every platform version of one approved, watermark-free 1080x1920 master.

  python3 studio/tools/export_sizes.py MASTER.mp4 OUTDIR [--only name,name] [--hls]

The whole picture is always kept: wide and square versions get a soft, dark copy of
the film at the sides, because cropping would cut subtitles and the end card.
Files are checked after export. This tool does not publish anything.
"""
import argparse, json, pathlib, subprocess, sys

# name: width, height, video kbit/s, audio kbit/s, largest file in MB (None = no limit set here)
SIZES = {
    "tiktok": (1080, 1920, 12000, 192, None),
    "instagram-reel": (1080, 1920, 10000, 192, None),
    "facebook-reel": (1080, 1920, 10000, 192, None),
    "youtube-short": (1080, 1920, 12000, 192, None),
    "whatsapp-chat": (1080, 1920, 3200, 128, 15),
    "whatsapp-status": (720, 1280, 2400, 128, 15),
    "feed-4x5": (1080, 1350, 8000, 192, None),
    "feed-square": (1080, 1080, 7000, 192, None),
    "youtube-wide": (1920, 1080, 10000, 192, None),
    "website-720": (720, 1280, 2200, 128, None),
    "website-480": (480, 854, 900, 96, None),
}
HLS = [(1080, 1920, 5000), (720, 1280, 2500), (480, 854, 1000)]


def run(args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *map(str, args)], check=True)


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
                         check=True, capture_output=True, text=True).stdout
    d = json.loads(out)
    v = next(s for s in d["streams"] if s["codec_type"] == "video")
    audio = any(s["codec_type"] == "audio" for s in d["streams"])
    return v["width"], v["height"], float(d["format"]["duration"]), audio


def picture(w, h):
    if abs(w / h - 9 / 16) < 0.01:
        return f"[0:v]scale={w}:{h}:flags=lanczos,setsar=1[v]"
    return (f"[0:v]split[a][b];[a]scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},"
            f"boxblur=28:2,eq=brightness=-0.18:saturation=0.8[bg];"
            f"[b]scale=-2:{h}:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:0,setsar=1[v]")


def encode(src, dst, w, h, kbps, akbps):
    run(["-i", src, "-filter_complex", picture(w, h), "-map", "[v]", "-map", "0:a", "-c:v", "libx264",
         "-preset", "medium", "-profile:v", "high", "-pix_fmt", "yuv420p", "-b:v", f"{kbps}k",
         "-maxrate", f"{int(kbps * 1.3)}k", "-bufsize", f"{kbps * 2}k", "-c:a", "aac", "-b:a", f"{akbps}k",
         "-ar", 48000, "-movflags", "+faststart", dst])


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("master"); p.add_argument("outdir")
    p.add_argument("--only", help="comma-separated names: " + ", ".join(SIZES))
    p.add_argument("--hls", action="store_true", help="also make the adaptive stream for the website and app")
    a = p.parse_args(argv)
    names = a.only.split(",") if a.only else list(SIZES)
    unknown = [n for n in names if n not in SIZES]
    if unknown:
        p.error("unknown size: " + ", ".join(unknown))
    w, h, length, audio = probe(a.master)
    if (w, h) != (1080, 1920) or not audio:
        print(f"REFUSED: the master must be 1080x1920 with sound; this is {w}x{h}, sound: {audio}")
        return 2
    out = pathlib.Path(a.outdir); out.mkdir(parents=True, exist_ok=True)
    stem = pathlib.Path(a.master).stem
    bad = 0
    for n in names:
        tw, th, kbps, akbps, cap = SIZES[n]
        if cap:
            kbps = min(kbps, int(cap * 8000 / length * 0.93) - akbps)
        dst = out / f"{stem}_{n}.mp4"
        encode(a.master, dst, tw, th, kbps, akbps)
        gw, gh, gl, ga = probe(dst)
        mb = dst.stat().st_size / 1e6
        ok = (gw, gh) == (tw, th) and abs(gl - length) < 0.15 and ga and (not cap or mb <= cap)
        bad += not ok
        print(f"{'OK  ' if ok else 'FAIL'} {dst.name}  {gw}x{gh}  {gl:.1f}s  {mb:.1f} MB")
    run(["-ss", min(1.0, length / 2), "-i", a.master, "-frames:v", 1, "-q:v", 3, out / f"{stem}_poster.jpg"])
    if a.hls:
        lines = ["#EXTM3U", "#EXT-X-VERSION:3"]
        for tw, th, kbps in HLS:
            d = out / "hls" / f"{th}"; d.mkdir(parents=True, exist_ok=True)
            run(["-i", a.master, "-vf", f"scale={tw}:{th}", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-b:v",
                 f"{kbps}k", "-maxrate", f"{int(kbps * 1.2)}k", "-bufsize", f"{kbps * 2}k",
                 "-force_key_frames", "expr:gte(t,n_forced*2)", "-sc_threshold", 0, "-c:a", "aac", "-b:a", "128k",
                 "-hls_time", 4, "-hls_playlist_type", "vod", "-hls_segment_filename", d / "%03d.ts", d / "index.m3u8"])
            lines += [f"#EXT-X-STREAM-INF:BANDWIDTH={int(kbps * 1.2 + 128) * 1000},RESOLUTION={tw}x{th}", f"{th}/index.m3u8"]
        (out / "hls" / "master.m3u8").write_text("\n".join(lines) + "\n")
        print("OK   hls/master.m3u8")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
