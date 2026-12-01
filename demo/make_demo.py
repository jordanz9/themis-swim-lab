#!/usr/bin/env python3
"""Write the DEMO data of the public web app: one generic training week in the JSON shape the app reads.

    python3 demo/make_demo.py        ->  demo/plan-en.json, alt-en.json, alt-index.json, notebook-sets.json

English only. Everything here is invented for the demo: plain textbook sets, round send-offs, swimmers shown as initials and age.
It is NOT a training plan. The app moves the week to the current week when it loads (build info "demo" = MONDAY).
"""
import datetime, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
MONDAY = "2026-01-05"
ROSTER = {"AM": "A.M.D. (15)", "AX": "A.F. (13)", "MV": "M.V. (12)", "ML": "A.M. (12)"}
PULSE = {"W": "22-23", "P": "24-25", "R": "26-27", "B": "28-29", "V": "29-30", "G": "30+", "": ""}
TX = {
    "en": {"MO": "MORNING", "PM": "AFTERNOON", "pool": "50 m (demo)", "stroke": "STROKE group (demo)", "dist": "DISTANCE group (demo)",
           "wu": "Warm up", "s1": "1st set", "s2": "2nd set", "s3": "3rd set", "wd": "Warm down", "du": "Days until: Sample meet (demo) %d",
           "meet": "Sample meet (demo)", "city": "demo", "phase": "Sample week (demo) – not a real plan", "motto": "Demo.",
           "eq": {"fins": "fins", "board": "kickboard", "buoy": "pull-buoy", "paddles": "paddles"}},
}


def L(reps, dist, text, so, zone="W", depth=0):
    return ("L", depth, reps, dist, text, so, zone)


def RD(n):
    return ("R", 0, n)


def N(text):
    return ("N", 0, text)


def rows(spec, lg):
    out, mult, total = [], 1, 0
    for r in spec:
        if r[0] == "R":
            mult = r[2]
            out.append(["R", 0, "%d RD:" % r[2], "", "", ""])
        elif r[0] == "N":
            out.append(["N", 0, r[2], "", "", ""])
        else:
            _, depth, reps, dist, text, so, zone = r
            if depth == 0:
                mult = 1
            total += reps * dist * mult
            out.append(["L", depth, "%d x %d %s" % (reps, dist, text), so, PULSE[zone], zone])
    return out, total


# ---- generic sets (free = freestyle, IM = individual medley, STK = own stroke) --------------------------------------
WU_A = [L(1, 400, "free easy", "8:00"), L(4, 100, "IM drill / swim", "2:10"), L(4, 50, "free build", "1:00", "P")]
WU_B = [L(1, 300, "free easy", "6:00"), L(1, 200, "kick with board", "4:40"), L(6, 50, "STK drill / swim", "1:05")]
KICK = [L(8, 50, "kick with board", "1:10", "P"), L(4, 100, "kick with fins", "1:50", "P")]
PULL = [L(4, 200, "free pull with buoy", "3:10", "P"), L(4, 50, "free easy", "1:10")]
DRILL = [L(8, 50, "STK: 25 drill + 25 swim", "1:10"), L(4, 100, "IM easy", "2:00")]
WD = [L(1, 200, "easy choice", "5:00")]
WD3 = [L(1, 300, "easy choice", "7:00")]
MAIN = {
    "s_100": ("Demo: 8 x 100", [L(8, 100, "free", "1:40", "R"), L(1, 100, "easy", "3:00"), L(8, 50, "STK strong", "1:00", "B"), L(1, 200, "easy", "5:00")], "8 x 100: average"),
    "s_200": ("Demo: 6 x 200", [L(6, 200, "free", "3:10", "R"), L(1, 100, "easy", "3:00"), L(6, 100, "IM", "1:50", "P")], "6 x 200: every time"),
    "s_rd": ("Demo: 3 rounds", [RD(3), L(4, 100, "STK", "1:50", "R", 1), L(2, 50, "STK fast", "1:30", "B", 1), L(1, 100, "easy", "3:00", "W", 1)], "average of the 100s in every round"),
    "s_50": ("Demo: 16 x 50", [L(16, 50, "STK: 1 fast + 1 easy", "1:10", "V"), L(1, 200, "easy", "5:00"), L(4, 100, "free pull", "1:40", "P")], "the fast 50s"),
    "d_400": ("Demo: 5 x 400", [L(5, 400, "free", "5:40", "R"), L(1, 100, "easy", "3:00"), L(8, 100, "free", "1:35", "R")], "5 x 400: every time"),
    "d_100": ("Demo: 30 x 100", [L(30, 100, "free", "1:30", "R"), L(1, 200, "easy", "5:00")], "30 x 100: average of each ten"),
    "d_800": ("Demo: 3 x 800", [L(3, 800, "free", "11:00", "P"), L(1, 100, "easy", "3:00"), L(10, 50, "free strong", "0:55", "B")], "3 x 800: every time"),
    "d_200": ("Demo: 12 x 200", [L(12, 200, "free", "2:50", "R"), L(1, 200, "easy", "5:00"), L(8, 50, "free fast", "1:00", "B")], "12 x 200: average"),
}
MORNING = ("Demo: aerobic", [L(3, 400, "free", "6:00"), L(6, 100, "IM", "1:55", "P"), L(8, 50, "kick", "1:10", "P")], "")
# PM sessions Mon-Sat: (stroke main set, distance main set, first set), mornings on Tue and Thu
WEEK = [("s_100", "d_400", KICK, False), ("s_rd", "d_100", DRILL, True), ("s_200", "d_800", PULL, False),
        ("s_50", "d_200", KICK, True), ("s_100", "d_100", DRILL, False), ("s_rd", "d_400", PULL, False)]


def clock(t0, mins):
    a = "%02d:%02d" % divmod(t0, 60)
    b = "%02d:%02d" % divmod(t0 + mins, 60)
    return "%s–%s" % (a, b)


def session(lg, code, start, blocks, equip, zones):
    """blocks: [(k, kind, title key, minutes, [(who or None, set id, title, spec, key, extra)])]"""
    t, out, t0, tot = TX[lg], [], start, {"AM": 0, "AX": 0}
    for bi, (k, kind, tk, mins, groups) in enumerate(blocks):
        gs = []
        for who, fn, title, spec, key, extra in groups:
            r, m = rows(spec, lg)
            g = {"w": who, "m": m, "r": r, "fn": fn, "t": title or t[tk], "key": key, "gap": 0 if k == "WD" else 20}
            g.update(extra or {})
            gs.append(g)
            for w in ([who] if who else ["AM", "AX"]):
                tot[w] += m
        out.append({"k": k, "kind": kind, "t": t[tk], "c": clock(t0, mins), "bi": bi, "min": mins, "g": gs})
        t0 += mins
    dur = t0 - start
    ath = {w: {"m": tot[w], "dur": dur, "mode": "load", "extra": "", "km": round(tot[w] / 1000.0, 2)} for w in ("AM", "AX")}
    ath["AX"]["members"] = ["AX", "MV", "ML"]
    return {"s": code, "sess": t[code], "time": clock(start, dur), "pool": t["pool"], "zones": zones, "joint": True, "ath": ath,
            "secs": [{"who": None, "whos": ["AM", "AX"], "blocks": out}],
            "target": [{"w": "AM", "g": t["stroke"], "t": "demo", "main": blocks[2][4][0][2] or "demo"}, {"w": "AX", "g": t["dist"], "t": "demo", "main": blocks[2][4][-1][2] or "demo"}],
            "equip": [t["eq"][e] for e in equip], "min": dur, "hol": False}


def plan(lg):
    t, days, d0 = TX[lg], [], datetime.date.fromisoformat(MONDAY)
    for i in range(7):
        d = d0 + datetime.timedelta(days=i)
        ss = []
        if i < 6:
            sm, dm, first, morning = WEEK[i]
            if morning:
                ss.append(session(lg, "MO", 6 * 60 + 15, [
                    ("WU", "WU", "wu", 15, [(None, "demo_wu_b", "", WU_B, "", None)]),
                    (0, "PRE", "s1", 15, [(None, "demo_drill", "", DRILL, "", None)]),
                    (1, "A", "s2", 40, [(None, "demo_aer", MORNING[0], MORNING[1], MORNING[2], None)]),
                    ("WD", "WD", "wd", 5, [(None, "demo_wd", "", WD, "", None)])], ["board", "fins"], "W → P"))
            extra = None
            if i == 1:   # one example of per-swimmer targets and of a second send-off for the younger swimmers
                extra = {"targets": {"0": {"AX": "1:20-1:24", "MV": "1:28-1:32", "ML": "1:28-1:32"}}, "sendoff2": {"0": "1:40"}}
            ss.append(session(lg, "PM", 16 * 60, [
                ("WU", "WU", "wu", 20, [(None, "demo_wu_a", "", WU_A, "", None)]),
                (0, "PRE", "s1", 20, [(None, "demo_first%d" % i, "", first, "", None)]),
                (1, "S", "s2", 65, [("AM", "demo_" + sm, MAIN[sm][0], MAIN[sm][1], MAIN[sm][2], None), ("AX", "demo_" + dm, MAIN[dm][0], MAIN[dm][1], MAIN[dm][2], extra)]),
                ("WD", "WD", "wd", 10, [(None, "demo_wd3", "", WD3, "", None)])], ["board", "fins", "buoy"], "W → P → R → B"))
        days.append({"d": d.isoformat(), "du": t["du"] % (19 - i), "other": [], "gym": "", "motto": t["motto"], "ph": "DEMO", "ss": ss,
                     "mode": {"AM": "load" if ss else "off", "AX": "load" if ss else "off"}})
    meet = d0 + datetime.timedelta(days=19)
    names = ROSTER
    return {"demo": True, "days": days,
            "meets": [{"k": "DEMO", "a": meet.isoformat(), "b": meet.isoformat(), "n": t["meet"], "city": t["city"], "who": ["AM", "AX"], "pri": "B", "race": {}}],
            "phases": [{"a": MONDAY, "code": "DEMO", "n": t["phase"]}], "freeze": MONDAY,
            "groups": {"AM": {"name": names["AM"], "group": t["stroke"], "members": ["AM"]},
                       "AX": {"name": " + ".join(names[k] for k in ("AX", "MV", "ML")), "group": t["dist"], "members": ["AX", "MV", "ML"],
                              "member_names": {k: names[k] for k in ("AX", "MV", "ML")}}},
            "roster": [{"id": "MF", "name": "M.F.", "group": "AM"}],
            "hdr_past": {}, "ladder": []}


def alts(lg):
    """Swap choices for the main set of every afternoon: the other demo sets of the same group."""
    out, d0 = {}, datetime.date.fromisoformat(MONDAY)
    for i in range(6):
        d = (d0 + datetime.timedelta(days=i)).isoformat()
        for who, mine, pre in (("AM", WEEK[i][0], "s_"), ("AX", WEEK[i][1], "d_")):
            items = []
            for fn in sorted(MAIN):
                if fn.startswith(pre) and fn != mine:
                    r, m = rows(MAIN[fn][1], lg)
                    items.append({"fn": "demo_" + fn, "m": m, "key": MAIN[fn][2], "r": r, "t": MAIN[fn][0]})
            out["%s|PM|%s|2" % (d, who)] = items
    return out


def notebook():
    def one(i, kind, title, spec):
        le, m = rows(spec, "en")
        lines = [r[2] + (" @" + r[3] if r[3] else "") for r in le]
        return {"id": "DEMO-%d" % i, "d": "", "g": "demo", "w": "squad", "tl": title + " (demo)", "te": title + " (demo)", "ll": lines, "le": lines, "m": m, "eq": [], "k": kind}
    return {"v": 1, "demo": True, "sets": [one(1, "WU", "Warm up", WU_B), one(2, "S", "10 x 100", [L(10, 100, "free", "1:45", "R")]),
                                         one(3, "S", "Kick", KICK), one(4, "WD", "Warm down", WD)]}


def main():
    def dump(name, obj):
        with open(os.path.join(HERE, name), "w", encoding="utf-8", newline="\n") as f:
            f.write(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n")
    dump("plan-en.json", plan("en"))
    dump("alt-en.json", alts("en"))
    dump("alt-index.json", sorted(alts("en")))
    dump("notebook-sets.json", notebook())
    print("demo data written to", HERE)


if __name__ == "__main__":
    main()
