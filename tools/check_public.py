#!/usr/bin/env python3
"""Leak check: fail if a folder that is going to GitHub contains something it must not.

    python3 tools/check_public.py                              # this repository, generic rules only
    python3 tools/check_public.py --private DIR [--terms FILE] FOLDER [FOLDER...] [--private-folder FOLDER]

Generic rules, every folder:   forbidden product / tool wording, e-mail addresses.
Public folders in addition:    no Greek characters (contents or file names); no file over 1 MB; no binary file except icons, screenshots and the bundled fonts;
                               no race-style time (m:ss.cc) at all; and, with --private DIR (the private data folder:
                               DIR/data/*.json), none of the real names, times or set texts found in that data.
--terms FILE                   extra forbidden words, one per line (kept outside the public repository).
--private-folder FOLDER        a folder that may hold the real data but still has to pass the wording rules.
Nothing private is written into this script: the words to look for are read from the private files at run time.
"""
import json, os, re, sys

WORDING = [r"cl" + r"aude", r"anth" + r"ropic", r"generated\s+with", r"co-auth" + r"ored-by", r"art" + r"ifact", r"\bAI[- ]generated", r"chat" + r"gpt", r"open" + r"ai\b", r"cop" + r"ilot"]
EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")
GREEK = re.compile("[\u0370-\u03FF\u1F00-\u1FFF]")      # the public folders are English only
RACE_TIME = re.compile(r"(?<![\d:.])\d{1,2}:\d{2}\.\d{2}(?!\d)")
BINARY_OK = (".png", ".ico", ".woff2")
TEXT_EXT = (".html", ".js", ".css", ".json", ".md", ".txt", ".py", ".svg", ".webmanifest", ".yml", ".yaml", ".sh", "")
MAX_BYTES = 1024 * 1024


def walk(folder):
    for root, dirs, files in os.walk(folder):
        dirs[:] = sorted(d for d in dirs if d != ".git")
        for f in sorted(files):
            yield os.path.join(root, f)


def strings(o, out):
    if isinstance(o, str):
        out.append(o)
    elif isinstance(o, dict):
        for k, v in o.items():
            out.append(str(k))
            strings(v, out)
    elif isinstance(o, list):
        for v in o:
            strings(v, out)
    return out


def fmt_time(sec):
    m, s = divmod(round(float(sec) * 100), 6000)
    return ("%d:%05.2f" % (m, s / 100.0)) if m else "%.2f" % (s / 100.0)


def private_terms(folder, terms_file):
    """(names, times, texts) taken from the private data."""
    names, times, texts = set(), set(), set()
    data = os.path.join(folder, "data")
    for fn in sorted(os.listdir(data)) if os.path.isdir(data) else []:
        if not fn.endswith(".json"):
            continue
        with open(os.path.join(data, fn), encoding="utf-8") as f:
            j = json.load(f)
        ss = strings(j, [])
        for s in ss:
            times.update(RACE_TIME.findall(s))
            if len(s) >= 24 and not re.fullmatch(r"[\d\s:x×@./–-]+", s):
                texts.add(s)
        if fn.startswith("plan-"):
            for g in (j.get("groups") or {}).values():
                for full in [g.get("name") or ""] + list((g.get("member_names") or {}).values()):
                    for part in re.split(r"\s*\+\s*", full):
                        part = part.strip()
                        if len(part) >= 4:
                            names.add(part)
                        for w in part.split():
                            if len(w.strip(".")) >= 4:
                                names.add(w.strip("."))
            for m in j.get("meets") or []:
                if len(m.get("n") or "") >= 6:
                    names.add(m["n"])
        if fn == "roster.json":
            for lg in (j.get("names") or {}).values():
                names.update(v for v in lg.values() if len(v) >= 4)
            for p in (j.get("profiles") or {}).values():
                for k in ("pb", "goal"):
                    times.update(fmt_time(v) for v in (p.get(k) or {}).values())
                if p.get("born"):
                    names.add(str(p["born"]) + "-")          # a date of birth written as YYYY-..
            for x in (j.get("roster") or []):                 # swimmers outside the plan: names and best times are private too
                for v in ("name", "full"):
                    vals = x.get(v).values() if isinstance(x.get(v), dict) else [x.get(v) or ""]
                    for full in vals:
                        names.update(w for w in full.split() if len(w.strip(".")) >= 4)
                for k in ("pb", "goal"):
                    times.update(fmt_time(v) for v in ((x.get("profile") or {}).get(k) or {}).values())
            for k in ("subtitle", "coachLine"):
                for w in re.findall(r"[^\W\d_]{5,}", j.get(k) or ""):
                    if w.lower() not in ("swimming", "coach", "themis", "greece"):
                        names.add(w)
    if terms_file and os.path.exists(terms_file):
        with open(terms_file, encoding="utf-8") as f:
            names.update(l.strip() for l in f if l.strip() and not l.startswith("#"))
    return names, times, texts


def check(folder, public, priv, problems):
    names, times, texts = priv
    wording = re.compile("|".join(WORDING), re.I)
    n = 0
    for path in walk(folder):
        rel = os.path.relpath(path, os.path.dirname(folder.rstrip(os.sep)))
        n += 1
        size, ext = os.path.getsize(path), os.path.splitext(path)[1].lower()
        if public and GREEK.search(rel):
            problems.append("%s: Greek characters in the file name" % ascii(rel))
        if wording.search(os.path.basename(path)):
            problems.append("%s: forbidden wording in the file name" % rel)
        with open(path, "rb") as f:
            raw = f.read()
        binary = b"\0" in raw[:8192] or ext in BINARY_OK
        if public and size > MAX_BYTES:
            problems.append("%s: %d bytes (over 1 MB)" % (rel, size))
        if binary:
            if public and ext not in BINARY_OK:
                problems.append("%s: binary file that is not an icon, a screenshot or a font" % rel)
            text = raw.decode("latin-1")            # still look for plain words inside (metadata)
        else:
            text = raw.decode("utf-8", "replace")
            if public and ext not in TEXT_EXT and not os.path.basename(path).startswith("."):
                problems.append("%s: unexpected file type" % rel)
        for m in wording.finditer(text):
            problems.append("%s: forbidden wording '%s'" % (rel, m.group(0)))
            break
        if binary:
            continue
        for m in EMAIL.finditer(text):
            problems.append("%s: e-mail address" % rel)
            break
        if not public:
            continue
        n_gr = len(GREEK.findall(text))
        if n_gr:
            problems.append("%s: %d Greek character(s)" % (rel, n_gr))
        m = RACE_TIME.search(text)
        if m:
            problems.append("%s: a race-style time (%s)" % (rel, m.group(0) if m.group(0) not in times else "one of the REAL times"))
        low = text.lower()
        for t in sorted(names):
            if t.lower() in low:
                problems.append("%s: contains a real name or private word (%d letters, starts with '%s')" % (rel, len(t), t[:2]))
        hit = sum(1 for t in texts if t in text)
        if hit:
            problems.append("%s: contains %d text line(s) of the private plan / set data" % (rel, hit))
    return n


def main(argv):
    priv_dir = terms = None
    public, private = [], []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == "--private":
            priv_dir = argv[i + 1]; i += 2
        elif a == "--terms":
            terms = argv[i + 1]; i += 2
        elif a == "--private-folder":
            private.append(argv[i + 1]); i += 2
        else:
            public.append(a); i += 1
    if not public and not private:
        public = [os.path.dirname(os.path.dirname(os.path.abspath(__file__)))]
    priv = private_terms(priv_dir, terms) if priv_dir else (set(), set(), set())
    print("leak check: %d private names/words, %d private times, %d private text lines to look for" % (len(priv[0]), len(priv[1]), len(priv[2])))
    problems = []
    for folder, pub in [(f, True) for f in public] + [(f, False) for f in private]:
        n = check(folder, pub, priv, problems)
        print("  %-8s %s: %d files" % ("public" if pub else "private", folder, n))
    for p in problems:
        print("  PROBLEM  " + p)
    print("leak check: %s" % ("FAILED, %d problem(s)" % len(problems) if problems else "ok"))
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
