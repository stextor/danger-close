#!/usr/bin/env python3
"""controls_v649_ty2027.py — negative controls for t99 (docs/SCOPE_TY2027_REFRESH_V633_V634.md §3; the 2027 tax figures). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v649.jsx (each target occurs exactly once), rebuilds qa/app_v649.mjs and qa/dom_v649.cjs as mk_runfolder.sh builds
  them, runs t99 on the v649 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v648 -> v649 run folder:  python3 qa/tools/controls_v649_ty2027.py [K1 ...]
    K1  no 2027 federal table held ........................................................ A-6, B-1, A-15
    K2  a 2027 figure mistyped (the joint standard deduction $33,100) ..................... A-7, A-16, B-3, E-1
    K3  no 2027 IRMAA table held (2026's indexed forward) ................................. A-10, B-8, C-1
    K4  a 2027 surcharge left at 2026's (tier 1 $1,150) .................................. A-12, C-2
    K5  the 2027 top tier indexed off its freeze (single $512,000) ......................... A-13, B-8, C-1
    K6  no 2027 wage base held .............................................................. A-9, B-6
    K7  the ACA 2027 top band left at 2026's 9.96% ........................................ A-14, D-1
    K8  the 2027 QCD limit left at 2026's $111,000 ......................................... A-7, A-16, G-5
    K9  the Roth tab's rules box reads the 2026 table again ................................ G-6
    K10 §13's v6.49 note removed ............................................................ F-5, F-6
    K11 the Verify tab's intro names one tax year again (the build review's finding) ....... G-7
    K12 My Data's 402(g) line reads the 2026 table whatever the plan's year ................ G-10
    C0  unmutated ............................................................................ t99 passes
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v649.jsx"); MOD = os.path.join(QA, "app_v649.mjs"); DOM = os.path.join(QA, "dom_v649.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t99_ty2027.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(QA, "dom_entry_v649.jsx"),
          os.path.join(QA, "env_dom.mjs")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v648 -> v649 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
_i = ORIG.find("<li><strong>The 2027 tax figures (v6.49).</strong>")
_j = ORIG.find("</li>", _i) + 5 if _i >= 0 else -1
_k = _j
if _i >= 0 and ORIG[_j:_j + 2] == "\\n":
    _k = _j + 2
    while ORIG[_k] == " ": _k += 1
NOTE_LI = ORIG[_i:_k] if _i >= 0 else "<missing>"
M = {
 "C0": ("unmutated", [], ["-"]),
 "K1": ("no 2027 federal table held", [("const FED_TABLES = { 2026: TAX_CONSTS, 2027: TAX_CONSTS_2027 };", "const FED_TABLES = { 2026: TAX_CONSTS };")], ["A-6", "B-1", "A-15"]),
 "K2": ("a 2027 figure mistyped", [("  SGL_STD: 16600, MFJ_STD: 33200,", "  SGL_STD: 16600, MFJ_STD: 33100,")], ["A-7", "A-16", "B-3"]),
 "K3": ("no 2027 IRMAA table held", [("const IRMAA_TABLES = { 2026: IRMAA_CONSTS, 2027: IRMAA_CONSTS_2027 };", "const IRMAA_TABLES = { 2026: IRMAA_CONSTS };")], ["A-10", "B-8", "C-1"]),
 "K4": ("a 2027 surcharge left at 2026's", [("  SUR: [0, 1190, 2990, 4790, 6590, 7190],", "  SUR: [0, 1150, 2990, 4790, 6590, 7190],")], ["A-12", "C-2"]),
 "K5": ("the 2027 top tier off its freeze", [("  SGL: [112000, 141000, 177000, 212000, 500000, Infinity],", "  SGL: [112000, 141000, 177000, 212000, 512000, Infinity],")], ["A-13", "B-8", "C-1"]),
 "K6": ("no 2027 wage base held", [("const WAGE_BASE_TABLES = { 2026: TAX_CONSTS.SS_WAGE_BASE, 2027: TAX_CONSTS_2027.SS_WAGE_BASE };", "const WAGE_BASE_TABLES = { 2026: TAX_CONSTS.SS_WAGE_BASE };")], ["A-9", "B-6"]),
 "K7": ("the ACA 2027 top band left at 9.96%", [("[2.5, 3.0, 0.0866, 0.1022], [3.0, 4.0, 0.1022, 0.1022]", "[2.5, 3.0, 0.0866, 0.0996], [3.0, 4.0, 0.0996, 0.0996]")], ["A-14", "D-1"]),
 "K8": ("the 2027 QCD limit left at $111,000", [("  QCD_LIMIT: 114000,", "  QCD_LIMIT: 111000,")], ["A-7", "A-16", "G-5"]),
 "K9": ("the rules box reads the 2026 table", [("const _fedNewR = FED_TABLES[TAX_CONSTANTS_YEAR], stdDedNewest", "const _fedNewR = FED_TABLES[2026], stdDedNewest")], ["G-6"]),
 "K10": ("§13's v6.49 note removed", [(NOTE_LI, "")], ["F-5", "F-6"]),
 "K11": ("the Verify intro names one tax year", [("the constants are for tax years {FED_YEARS_LABEL}.", "the constants are for tax year {TAX_CONSTANTS_YEAR}.")], ["G-7"]),
 "K12": ("the 402(g) line reads the 2026 table", [("_lim402 = FED_TABLES[_y402].LIMIT_402G;", "_lim402 = TAX_CONSTS.LIMIT_402G;")], ["G-10"]),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v649"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v649.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v649.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, pairs, want = M[label]
    try:
        if pairs:
            text = ORIG
            for old, new in pairs:
                if text.count(old) != 1: return f"{label} TARGET occurs {text.count(old)}x (must be 1) — control INVALID"
                text = text.replace(old, new)
            open(SRC, "w", encoding="utf-8").write(text); build()
        r = subprocess.run(["node", "t99_ty2027.mjs", "v649"], cwd=QA, capture_output=True, timeout=3600)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t99 SUITE \(v649\): (\d+) passed, (\d+) failed", out)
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
