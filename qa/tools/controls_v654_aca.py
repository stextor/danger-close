#!/usr/bin/env python3
"""controls_v654_aca.py — negative controls for t117 (docs/SCOPE_F38_ACA_FIELDS.md; F-38). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v654.jsx (each target occurs exactly once), rebuilds qa/app_v654.mjs and qa/dom_v654.cjs as mk_runfolder.sh builds
  them, runs t117 on the v654 leg (T117_SECTIONS limits it to the sections the control reads), then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v653 -> v654 run folder:  python3 qa/tools/controls_v654_aca.py [K1 ...]
    K1  the premium's label the same on both plans (the couple's on a single plan) ..................... A-1, B-4
    K2  the size's label back to "Household size for FPL" ............................................... A-2, A-5, B-1
    K3  the couple sentence shown on a single plan too ................................................... A-3, B-4
    K4  the notice's married test dropped (a single plan with 1 warned) .................................. A-4, B-4
    K5  the notice dropped ................................................................................ A-4, B-2
    K6  the notice sets the size to 2 (overrules the input) ............................................... A-4, B-2
    K7  "enter a blended figure if that misstates yours" back in the help text ........................... A-5
    K8  the Field Manual's old "half the household premium is assumed." back ............................. A-5, A-6 (C-2 stays green: it holds only that nothing else moved)
    K9  an engine change slipped in (the ACA trend +3 points, not +2) ...................................... C-1
    K10 the notice at size 2 too ............................................................................ A-4, B-1, B-3
    K11 the notice with the feature off (premium 0) ......................................................... A-4, B-5
    K12 the notice rounds differently from the save (floor: 1.5 warned) ...................................... A-4, B-3
    K13 the save changed (size at least 2) — inside MyDataEditor, so C-1 cannot see it ......................... C-3
    C0  unmutated ......................................................................................... t117 passes
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v654.jsx"); MOD = os.path.join(QA, "app_v654.mjs"); DOM = os.path.join(QA, "dom_v654.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t117_aca_fields.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(QA, "dom_entry_v654.jsx"),
          os.path.join(QA, "env_dom.mjs"), os.path.join(ROOT, "v653.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v653 -> v654 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
PL = '{single ? "Benchmark silver premium $/month" : "Benchmark silver premium for the two of you, $/month"}'
COND = "{!single && num(acaPremium) > 0 && Math.round(num(acaSize)) === 1 && ("
CS = '{single ? "" : " Enter the two-person figure'
NDIV = '<div style={{ fontSize: 12, color: "var(--warn)", lineHeight: 1.6, marginTop: 8 }}>\n              \u26a0 A married couple can generally claim'
FMN = "half the two-person premium is assumed (from v6.54 My Data\u2019s labels ask a couple for the two-person figure; through v6.53 they said only \u201chousehold\u201d, and the help text suggested a blended figure)."
M = {
 "C0": ("unmutated", [], ["-"], "A,B,C"),
 "K1": ("one premium label", [(PL, '{"Benchmark silver premium for the two of you, $/month"}')], ["A-1", "B-4"], "A,B"),
 "K2": ("the old size label", [("<label style={lbl}>People on your tax return (0 = auto)</label>", "<label style={lbl}>Household size for FPL (0 = auto)</label>")], ["A-2", "A-5", "B-1"], "A,B"),
 "K3": ("the couple sentence on a single plan", [(CS, '{false ? "" : " Enter the two-person figure')], ["A-3", "B-4"], "A,B"),
 "K4": ("no married test", [(COND, "{num(acaPremium) > 0 && Math.round(num(acaSize)) === 1 && (")], ["A-4", "B-4"], "A,B"),
 "K5": ("the notice dropped", [(COND, "{false && !single && num(acaPremium) > 0 && Math.round(num(acaSize)) === 1 && (")], ["A-4", "B-2"], "A,B"),
 "K6": ("the notice overrules the input", [(NDIV, NDIV.replace("<div style=", "<div ref={() => setAcaSize(2)} style="))], ["A-4", "B-2"], "A,B"),
 "K7": ("the blended-figure sentence back", [("(medical trend).{single ?", "(medical trend); enter a blended figure if that misstates yours.{single ?")], ["A-5"], "A"),
 "K8": ("the Field Manual's old sentence back", [(FMN, "half the household premium is assumed.")], ["A-5", "A-6"], "A,C"),
 "K10": ("the notice at 2 too", [(COND, "{!single && num(acaPremium) > 0 && Math.round(num(acaSize)) <= 2 && (")], ["A-4", "B-1", "B-3"], "A,B"),
 "K11": ("the notice with the feature off", [(COND, "{!single && Math.round(num(acaSize)) === 1 && (")], ["A-4", "B-5"], "A,B"),
 "K12": ("the notice rounds differently from the save", [(COND, "{!single && num(acaPremium) > 0 && Math.floor(num(acaSize)) === 1 && (")], ["A-4", "B-3"], "A,B"),
 "K13": ("the save changed", [("acaBridge: { premium: Math.max(0, num(acaPremium) || 0), size: Math.max(0, Math.round(num(acaSize) || 0)) },", "acaBridge: { premium: Math.max(0, num(acaPremium) || 0), size: Math.max(2, Math.round(num(acaSize) || 0)) },")], ["C-3"], "C"),
 "K9": ("an engine change", [("const acaTrend = expectedInflation() + ACA_CONSTS.premiumTrendBonus;", "const acaTrend = expectedInflation() + ACA_CONSTS.premiumTrendBonus + 0.01;")], ["C-1"], "C"),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v654"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v654.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v654.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, pairs, want, secs = M[label]
    try:
        if pairs:
            text = ORIG
            for old, new in pairs:
                if text.count(old) != 1: return f"{label} TARGET occurs {text.count(old)}x (must be 1) — control INVALID"
                text = text.replace(old, new)
            open(SRC, "w", encoding="utf-8").write(text); build()
        env = dict(os.environ, T117_SECTIONS=secs)
        r = subprocess.run(["node", "t117_aca_fields.mjs", "v654"], cwd=QA, capture_output=True, timeout=5400, env=env)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t117 SUITE \(v654\): (\d+) passed, (\d+) failed", out)
        if label == "C0": return f"C0 {'OK' if r.returncode == 0 and tally and tally.group(2) == '0' else 'BAD'} unmutated: {tally.group(0) if tally else 'no tally'}"
        if not tally: return f"{label} CRASHED — {desc}: {r.stderr.decode('utf-8', 'replace')[-300:]}"
        got = [cid(l) or l.strip()[:60] for l in out.splitlines() if l.startswith("  ✗ ")]
        hit = [w for w in want if w in got]
        return f"{label} {'FIRED' if len(hit) == len(want) else ('PARTIAL' if hit else 'SILENT')} — {desc}: want {want}, red {got}"
    finally:
        if pairs:
            open(SRC, "w", encoding="utf-8").write(ORIG); build()
labels = sys.argv[1:] or list(M.keys())
res = []
for l in labels:
    res.append(run(l)); print(res[-1], flush=True)
after = tuple(md5(p) for p in WATCH)
print("files restored:", "YES" if after == BEFORE else f"NO — {BEFORE} vs {after}")
bad = [x for x in res if not (x.startswith("C0 OK") or " FIRED " in x)]
sys.exit(1 if bad or after != BEFORE else 0)
