#!/usr/bin/env python3
"""Check the studio's agents, skills and CLAUDE.md. Exit 1 on any problem. Needs PyYAML."""
import pathlib, re, sys

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[2]
AGENTS = set("""drama-orchestrator executive-producer creative-director head-screenwriter story-architect
audience-psychologist culture-language-advisor script-reviewer casting-continuity-director cinematography-director
video-generation-specialist voice-sound-director video-editor brand-integration-specialist social-media-manager
publishing-manager community-manager growth-specialist analytics-compliance-auditor""".split())
SKILLS = set("""drama-master-producer drama-story-architect drama-scriptwriter drama-script-auditor
drama-character-bible drama-cinematic-production drama-video-generation drama-voice-production drama-video-editing
drama-multilingual-adaptation plugservices-brand-integration social-media-distribution social-media-growth
organiser-acquisition audience-analytics copyright-compliance daily-drama-production weekly-growth-review""".split())
READ_ONLY = set("""executive-producer creative-director audience-psychologist culture-language-advisor script-reviewer
brand-integration-specialist analytics-compliance-auditor""".split())
AGENT_SECTIONS = ["Role", "Responsibilities", "Inputs", "Outputs", "Quality criteria", "Reject when", "Reporting"]
SKILL_SECTIONS = ["Steps", "Output format", "Quality bar", "Stop conditions"]
PLANNED = set()  # tools that are named in the docs but not built yet
ON_USE = ("studio/private/approvals", "studio/private/production", "studio/private/reports")  # made when first needed
PRIVATE = ROOT / "studio" / "private"
PATH = re.compile(r"(?<![\w/.])((?:studio|\.claude|public|netlify)/[\w./<>-]*)")
errs, notes = [], set()


def check_text(where, text, known):
    for ref in PATH.findall(text):
        ref = re.split(r"/?[^/]*<", ref)[0].rstrip("./")  # check the fixed part of studio/private/series/<CODE>/...
        if ref.startswith(ON_USE) or (ROOT / ref).exists():
            continue
        if ref in PLANNED:
            notes.add(f"planned, not built yet: {ref}")
        elif ref.startswith("studio/private") and not PRIVATE.exists():
            notes.add(f"private folder absent, not checked: {ref}")
        else:
            errs.append(f"{where}: mentions missing file {ref}")
    for name in re.findall(r"`([a-z]+(?:-[a-z]+)+)`", text):
        if name not in known:
            errs.append(f"{where}: `{name}` is not an agent or skill")
    for mail in re.findall(r"[\w.+-]+@[\w-]+\.\w+", text):
        errs.append(f"{where}: contains an email address")


def check_leaks(where, text):
    """Names in the private universe file must not appear in public files."""
    universe = PRIVATE / "UNIVERSE.md"
    if not universe.exists():
        return
    private = universe.read_text(encoding="utf-8")
    names = set(re.findall(r"\*\*(?:The )?([A-Z][\w']+(?: [A-Z][\w']+)+)\*\*", private))
    rows = re.findall(r"^\| ([A-Z]{3}) \| ([^|]+) \|", private, re.M)
    names |= {cell.strip() for row in rows for cell in row}
    for name in names:
        if re.search(rf"\b{re.escape(name)}\b", text):
            errs.append(f"{where}: contains a private name or series code")  # do not print the name itself


def check_doc(path, name, sections, known):
    where, text = path.relative_to(ROOT), path.read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n(.*)", text, re.S)
    if not m:
        errs.append(f"{where}: no frontmatter")
        return None, {}
    try:
        meta = yaml.safe_load(m[1])
        assert isinstance(meta, dict)
    except (yaml.YAMLError, AssertionError):
        errs.append(f"{where}: frontmatter is not valid YAML")
        return None, {}
    if meta.get("name") != name:
        errs.append(f"{where}: name '{meta.get('name')}' should be '{name}'")
    if not isinstance(meta.get("description"), str) or not 40 <= len(meta["description"]) <= 1024:
        errs.append(f"{where}: description missing or not 40-1024 characters")
    elif "Use " not in meta["description"]:
        errs.append(f"{where}: description does not say when to use it")
    parts = re.split(r"^## (.+)$", m[2], flags=re.M)
    bodies = dict(zip((p.strip() for p in parts[1::2]), parts[2::2]))
    errs.extend(f"{where}: section '{s}' missing or empty" for s in sections if not bodies.get(s, "").strip())
    check_text(where, text, known)
    check_leaks(where, text)
    return meta.get("name"), meta


def main():
    known, names = AGENTS | SKILLS, []
    agents = {p.stem: p for p in (ROOT / ".claude/agents").glob("*.md")}
    skills = {p.parent.name: p for p in (ROOT / ".claude/skills").glob("*/SKILL.md")}
    for kind, found, want in (("agents", agents, AGENTS), ("skills", skills, SKILLS)):
        if set(found) != want:
            errs.append(f"{kind}: missing {sorted(want - set(found))}, unexpected {sorted(set(found) - want)}")
    for name, path in agents.items():
        got, meta = check_doc(path, name, AGENT_SECTIONS, known)
        names.append(got)
        tools = [t.strip() for t in str(meta.get("tools", "")).split(",") if t.strip()]
        if not tools:
            errs.append(f"{name}: no tools listed, so it would inherit every tool")
        if name in READ_ONLY and {"Write", "Edit", "Bash", "Agent"} & set(tools):
            errs.append(f"{name}: a reviewer must be read-only")
    for name, path in skills.items():
        names.append(check_doc(path, name, SKILL_SECTIONS, known)[0])
    errs.extend(f"name used twice: {n}" for n in {n for n in names if n and names.count(n) > 1})
    main_file = ROOT / "CLAUDE.md"
    text = main_file.read_text(encoding="utf-8") if main_file.exists() else ""
    if not text or len(text.splitlines()) >= 120:
        errs.append("CLAUDE.md: missing, or 120 lines or more")
    check_text("CLAUDE.md", text, known)
    check_leaks("CLAUDE.md", text)
    print(f"{len(agents)} agents, {len(skills)} skills: {'OK' if not errs else str(len(errs)) + ' problems'}")
    for line in errs:
        print("  -", line)
    for line in sorted(notes):
        print("  note:", line)
    return bool(errs)


if __name__ == "__main__":
    sys.exit(main())
