#!/usr/bin/env python3
"""Build the Themis Swim LAB web app from src/ and demo/ into docs/ (python3, standard library only).

    python3 build.py

docs/ is a self-contained static site (GitHub Pages: branch main, folder /docs). Every path in it is relative,
so it works under https://<user>.github.io/<repo>/. It ships in English with the DEMO data of demo/ only; a real plan (and
any other language) is loaded at run time from a private data repository (Profile > Data connection in the app).
"""
import hashlib, json, os, shutil, sys

VERSION = "1.0.0"
HERE = os.path.dirname(os.path.abspath(__file__))
SRC, DEMO, OUT = os.path.join(HERE, "src"), os.path.join(HERE, "demo"), os.path.join(HERE, "docs")
SCRIPTS = ["store.js", "github-sync.js", "app.js", "standalone.js"]
DATA = ["plan-en.json", "alt-en.json", "alt-index.json", "notebook-sets.json"]
DEMO_MONDAY = "2026-01-05"             # the Monday used by demo/make_demo.py


def read(*p):
    with open(os.path.join(*p), encoding="utf-8") as f:
        return f.read()


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def main():
    css, body = read(SRC, "app.css").rstrip(), read(SRC, "shell.html").strip().replace("{{SUBTITLE}}", "Demo").replace("{{LANG_LABEL}}", "Language").replace("{{LOADING}}", "Loading…")
    parts = [(n, read(SRC, n)) for n in SCRIPTS]
    digest = hashlib.sha256()
    for chunk in [css, body] + [c for _, c in parts]:
        digest.update(chunk.encode("utf-8"))
    for n in DATA:
        with open(os.path.join(DEMO, n), "rb") as f:
            digest.update(f.read())
    build = digest.hexdigest()[:8]
    info = {"target": "app", "host": "pages", "version": "%s (%s)" % (VERSION, build), "build": build, "notebook": True, "demo": DEMO_MONDAY}
    tags = ["<script>\nwindow.TSL_BUILD = %s;\n</script>" % json.dumps(info)]
    for name, code in parts:
        if "</script" in code.lower():
            sys.exit("build: %s contains '</script'" % name)
        tags.append("<script>\n/* %s */\n%s\n</script>" % (name, code.rstrip()))

    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    doc = read(SRC, "standalone.html").replace("{{LANG}}", "en")
    doc = doc.replace("{{DESCRIPTION}}", "Themis Swim LAB: a coach's deck tool for daily swim sessions. Plan view, set swap, times and feeling, reports.")
    doc = doc.replace("connect-src 'self'", "connect-src 'self' https://api.github.com")
    doc = doc.replace("/*{{FONTS}}*/", read(SRC, "fonts", "fonts.css").strip()).replace("/*{{CSS}}*/", css)
    doc = doc.replace("<!--{{BODY}}-->", body).replace("<!--{{SCRIPTS}}-->", "\n".join(tags))
    write(os.path.join(OUT, "index.html"), doc)
    write(os.path.join(OUT, "404.html"), '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
          '<title>Themis Swim LAB</title>\n<meta http-equiv="refresh" content="0; url=./">\n</head>\n<body style="font: 16px system-ui, sans-serif; padding: 24px">\n'
          '<p>Page not found. <a href="./">Open Themis Swim LAB</a></p>\n</body>\n</html>\n')
    write(os.path.join(OUT, ".nojekyll"), "")
    for n in DATA:
        shutil.copy2(os.path.join(DEMO, n), os.path.join(OUT, n))
    os.makedirs(os.path.join(OUT, "fonts"))
    for fn in sorted(os.listdir(os.path.join(SRC, "fonts"))):
        if fn.endswith(".woff2") or fn == "OFL-NOTICE.txt":
            shutil.copy2(os.path.join(SRC, "fonts", fn), os.path.join(OUT, "fonts", fn))
    shutil.copytree(os.path.join(SRC, "icons"), os.path.join(OUT, "icons"))
    manifest = {
        "id": "./", "name": "Themis Swim LAB", "short_name": "Swim LAB",
        "description": "A coach's deck tool for daily swim sessions: plan view, set swap, times and feeling, reports.",
        "lang": "en", "dir": "ltr", "start_url": "./", "scope": "./", "display": "standalone",
        "orientation": "any", "background_color": "#14100F", "theme_color": "#14100F", "categories": ["sports"],
        "icons": [
            {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
            {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
            {"src": "icons/maskable-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable"},
            {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
    write(os.path.join(OUT, "manifest.webmanifest"), json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    files = ["./"]
    for root, _, fns in sorted(os.walk(OUT)):
        for fn in sorted(fns):
            rel = os.path.relpath(os.path.join(root, fn), OUT).replace(os.sep, "/")
            if rel not in ("sw.js", "404.html", ".nojekyll") and not rel.endswith(".txt"):
                files.append("./" + rel)
    sw = read(SRC, "sw.template.js").replace("__VERSION__", "%s-%s" % (VERSION, build)).replace("__FILES__", json.dumps(files, indent=1))
    write(os.path.join(OUT, "sw.js"), sw)
    print("build %s (%s): %s, %d files in the offline cache" % (VERSION, build, OUT, len(files)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
