#!/usr/bin/env python3
"""PreToolUse guard. Exit 2 blocks the call and shows the reason to Claude.

1. git add / git commit may never carry anything under studio/private/.
2. A publish call needs an owner approval record in studio/private/approvals/ that lists
   the platform and the exact media (URL, file or post text) being published.

A seatbelt against mistakes, not a security boundary: scripts that hide the command get past it.
"""
import json, os, pathlib, re, shlex, subprocess, sys

ROOT = pathlib.Path(os.environ.get("CLAUDE_PROJECT_DIR") or pathlib.Path(__file__).parents[2]).resolve()
PRIVATE = ROOT / "studio" / "private"
PLATFORM = r"(instagram|facebook|youtube|tiktok)"
WRITES = r"(publish|upload|create|update|change|mutating)"
HOSTS = {"graph.facebook.com": "facebook", "graph-video.facebook.com": "facebook", "graph.instagram.com": "instagram",
         "googleapis.com/upload/youtube": "youtube", "googleapis.com/youtube": "youtube", "open.tiktokapis.com": "tiktok"}


def block(reason):
    print("BLOCKED by studio_guard: " + reason, file=sys.stderr)
    sys.exit(2)


def git(*args, cwd=ROOT):
    return subprocess.run(["git", "-C", str(cwd), *args], capture_output=True, text=True)


def check_git(command, cwd):
    try:
        lexer = shlex.shlex(command.replace("\\\n", " ").replace("\n", " ; "), posix=True, punctuation_chars=True)
        lexer.whitespace_split, lexer.commenters = True, ""
        tokens = list(lexer)
    except ValueError:  # unbalanced quotes, e.g. in a heredoc
        tokens = re.split(r"\s+|([;&|()]+)", command)
    segments = [[]]
    for token in filter(None, tokens):
        if re.fullmatch(r"[;&|()]+", token):
            segments.append([])
        else:
            segments[-1].append(token)
    for words in filter(None, segments):
        if words[0] == "cd":
            cwd = (cwd / os.path.expanduser(words[1] if len(words) > 1 else "~")).resolve()
        elif os.path.basename(words[0]) in ("bash", "sh", "zsh") and "-c" in words[:-1]:
            check_git(words[words.index("-c") + 1], cwd)
        else:
            check_git_words(words, cwd)


def check_git_words(words, cwd):
    at = next((i for i, w in enumerate(words) if os.path.basename(w) == "git"), None)
    if at is None:
        return
    words = words[at + 1:]
    while words and words[0].startswith("-"):
        if words[0] == "-C" and len(words) > 1:
            cwd = (cwd / words[1]).resolve()
        words = words[2 if words[0] in ("-C", "-c") else 1:]
    if not words or words[0] not in ("add", "stage", "commit"):
        return
    paths, skip, adding = [], False, words[0] != "commit"
    for w in words[1:]:
        if skip:
            skip = False
        elif not adding and re.fullmatch(r"-[a-zA-Z]*[mFCct]|--(message|file|author|date|template)", w):
            skip = True  # the next word is a message or other value, not a path
        elif not w.startswith("-"):
            paths.append(w)
    # `git add .` is safe only while .gitignore covers the folder and -f is not used
    sweeping = adding and (any(re.fullmatch(r"--force|-[a-zA-Z]*f[a-zA-Z]*", w) for w in words)
                           or git("check-ignore", "-q", "studio/private/x").returncode != 0)
    if sweeping and any(re.fullmatch(r"--all|-[a-zA-Z]*A[a-zA-Z]*", w) for w in words):
        paths.append(str(ROOT))
    for p in paths:
        full = pathlib.Path(os.path.normpath(cwd / p.split("*")[0]))
        if full == PRIVATE or PRIVATE in full.parents or (sweeping and full in PRIVATE.parents):
            block(f"'{p}' would put studio/private/ into this PUBLIC repository.")
    if not adding and git("ls-files", "--", "studio/private").stdout.strip():
        block("files under studio/private/ are staged or tracked. Run: git rm -r --cached studio/private")


def strings(value):
    if isinstance(value, str):
        return [value]
    items = value.values() if isinstance(value, dict) else value if isinstance(value, list) else []
    return [s for v in items for s in strings(v)]


def publish_platform(tool, args):
    """Which platform this call would publish to, or None."""
    name = tool.lower()
    if tool.startswith("mcp__"):
        hit = re.search(PLATFORM + r".*" + WRITES, name)
        if hit and "status" not in name:
            return hit[1]
        if re.search(r"execute|run_workflow|manage_social_posts", name) and "read_action" not in name:
            for s in strings(args):  # app and action ids such as INSTAGRAM_CREATE_POST
                hit = re.fullmatch(r"[\w.-]*?" + PLATFORM + r"[\w.-]*", s.lower())
                if hit and not re.search(r"get|list|find|search|insight|report", s.lower()):
                    return hit[1]
    command = args.get("command") or ""
    if isinstance(command, str) and re.search(r"\b(curl|wget|python3?|node|http)\b", command):
        return next((p for host, p in HOSTS.items() if host in command), None)
    return None


def approved(platform, args):
    text = "\n".join(strings(args))
    for record in sorted((PRIVATE / "approvals").glob("*.json")):
        try:
            r = json.loads(record.read_text(encoding="utf-8"))
            ok = r["gate"] == "publish" and r["status"] == "approved" and r["approved_by"] == "owner" and r["owner_words"]
            if ok and platform in r["platforms"] and any(
                    len(m) >= 8 and re.search(r"(?<![\w-])" + re.escape(m) + r"(?![\w-])", text) for m in r["media"]):
                return True
        except (ValueError, KeyError, TypeError):
            continue  # a broken record approves nothing
    return False


def main():
    call = json.load(sys.stdin)
    tool, args = call.get("tool_name", ""), call.get("tool_input") or {}
    if tool == "Bash" and "git" in args.get("command", ""):
        check_git(args["command"], pathlib.Path(call.get("cwd") or ROOT).resolve())
    platform = publish_platform(tool, args)
    if platform and not approved(platform, args):
        block(f"no owner approval in studio/private/approvals/ covers this media on {platform}. "
              "Ask the owner; record format is in CLAUDE.md. Never write a record the owner did not give.")


if __name__ == "__main__":
    main()
