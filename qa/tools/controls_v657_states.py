#!/usr/bin/env python3
"""controls_v657_states.py — negative controls for t120 (docs/SCOPE_D18_STATE_REFRESH_2027.md; D-18). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v657.jsx (one row's one figure, put back to v6.56's or otherwise wrong; the target occurs exactly once in that row),
  rebuilds qa/app_v657.mjs and qa/dom_v657.cjs as mk_runfolder.sh builds them, runs t120 on the v657 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v656 -> v657 run folder:  python3 qa/tools/controls_v657_states.py [K1 ...]
    One control per changed state (K-AZ … K-VA), and:
    K-RIage  Rhode Island's age test on Social Security put back ................................................ A-8, D-1
    K-NYrec  New York's recapture left at 5.9 % / 5.4 % while the brackets move ................................. A-9, B-1NY, C-NY2
    K-VAend  Virginia's increase without its end year .......................................................... D-6, D-7
    K-COlow  Colorado at the amendment's rates below $500,000 .................................................. A-1CO, C-CO1
    K-UT     a row that should not move, moved ................................................................. A-10
    K-note   a note left with last year's figure ............................................................... E-6IL
    K-eng    an engine changed (computeTaxPlan) ................................................................ F-1
    K-rate, K-box  the rate saved with the plan shown again .................................................... F-0 with H-1, H-2 / H-3
    K-MTx, K-COss, K-VTage  an unchanged figure or age on a changed row, moved ................................. A-13
    K-man    §13's v6.57 note removed .......................................................................... G-1
    C0       unmutated ......................................................................................... t120 passes
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v657.jsx"); MOD = os.path.join(QA, "app_v657.mjs"); DOM = os.path.join(QA, "dom_v657.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t120_state_2027.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v656.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v656 -> v657 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
def row(c):
    i = ORIG.index(f"\n  {c}: {{ name:", ORIG.index("const STATE_RULES = {")) + 1
    j = re.compile(r"\n  [A-Z]{2}: \{ name:|\n\};").search(ORIG, i).start()
    return i, j
_i = ORIG.find("<li><strong>State income tax for 2027 (v6.57).</strong>")
NOTE_LI = ORIG[_i:ORIG.find("</li>", _i) + 5] if _i >= 0 else "<missing>"
# label: (what, row or None for the whole file, old, new, checks that must go red)
M = {
 "C0": ("unmutated", None, None, None, []),
 "K-AZ": ("Arizona's deduction at 2025's", "AZ", "single: 16100, joint: 32200", "single: 15750, joint: 31500", ["B-1AZ", "C-AZ"]),
 "K-CA": ("California's first line at 2025's", "CA", "single: [[11456, 0.01]", "single: [[11079, 0.01]", ["A-1CA", "B-1CA", "C-CA"]),
 "K-CO": ("Colorado flat 4.4 % above $500,000", "CO", "joint: [[500000, 0.044], [750000, 0.074]", "joint: [[500000, 0.044], [750000, 0.044]", ["A-1CO", "B-1CO", "C-CO1", "D-9"]),
 "K-GA": ("Georgia at $65,000", "GA", "excl65: 70000", "excl65: 65000", ["A-5", "C-GA1", "C-GA2"]),
 "K-HI": ("Hawaii's second rate at 3.2 %", "HI", "joint: [[28800, 0.014], [38400, 0.025]", "joint: [[28800, 0.014], [38400, 0.032]", ["A-1HI", "B-1HI", "C-HI1"]),
 "K-IL": ("Illinois's exemption at 2026's", "IL", "amt: 3025", "amt: 2925", ["B-1IL", "C-IL1"]),
 "K-IN": ("Indiana at 2.95 %", "IN", "rate: 0.029", "rate: 0.0295", ["A-3IN", "B-1IN", "C-IN"]),
 "K-IA": ("Iowa on the 2026 federal deduction", "IA", "single: 16600, joint: 33200", "single: 16100, joint: 32200", ["B-1IA", "C-IA"]),
 "K-KY": ("Kentucky's deduction at 2026's", "KY", "amt: 3470", "amt: 3360", ["B-1KY", "C-KY"]),
 "K-LA": ("Louisiana's deduction at 2025's", "LA", "single: 12838, joint: 25676", "single: 12500, joint: 25000", ["B-1LA", "C-LA"]),
 "K-ME": ("Maine's surcharge line at 2026's $1,000,000", "ME", "[1030400, 0.0715]", "[1000000, 0.0715]", ["A-1ME", "B-1ME", "C-ME3"]),
 "K-MI": ("Michigan's cap at 2025's", "MI", "retCap: { single: 67610, joint: 135220 }", "retCap: { single: 65897, joint: 131794 }", ["A-6", "C-MI1", "C-MI2"]),
 "K-MN": ("Minnesota's Social Security line at 2026's", "MN", "joint: 114370 }", "joint: 110780 }", ["A-7", "C-MN3"]),
 "K-MS": ("Mississippi at 4 %", "MS", "joint: [[10000, 0], [null, 0.0375]]", "joint: [[10000, 0], [null, 0.04]]", ["A-1MS", "B-1MS"]),
 "K-MO": ("Missouri's top line at 2026's", "MO", "joint: [[1392, 0], [2784, 0.02], [4176, 0.025], [5568, 0.03], [6960, 0.035], [8352, 0.04], [9744, 0.045]", "joint: [[1392, 0], [2784, 0.02], [4176, 0.025], [5568, 0.03], [6960, 0.035], [8352, 0.04], [9436, 0.045]", ["A-1MO", "B-1MO"]),
 "K-MT": ("Montana's upper rate at 5.65 %", "MT", "joint: [[130000, 0.047], [null, 0.054]]", "joint: [[130000, 0.047], [null, 0.0565]]", ["A-1MT", "B-1MT", "C-MT"]),
 "K-NE": ("Nebraska's joint lines at the head-of-household amounts", "NE", "joint: [[8520, 0.0246], [51150, 0.0351]", "joint: [[7960, 0.0246], [40910, 0.0351]", ["A-1NE", "B-1NE"]),
 "K-NM": ("New Mexico on the 2026 federal deduction", "NM", "single: 16600, joint: 33200", "single: 16100, joint: 32200", ["B-1NM", "C-NM"]),
 "K-NY": ("New York's fourth rate at 5.4 %", "NY", "[161550, 0.053]", "[161550, 0.054]", ["A-1NY", "B-1NY", "C-NY1"]),
 "K-NC": ("North Carolina at 3.99 %", "NC", "rate: 0.0349", "rate: 0.0399", ["A-3NC", "B-1NC", "C-NC"]),
 "K-ND": ("North Dakota on the 2026 federal deduction", "ND", "single: 16600, joint: 33200", "single: 16100, joint: 32200", ["B-1ND", "C-ND"]),
 "K-OR": ("Oregon's second cap step at 2025's", "OR", "[130000, 7000, \"lt\"]", "[130000, 6800, \"lt\"]", ["B-1OR", "C-OR2"]),
 "K-RI": ("Rhode Island's phase-out start at 2026's on the exemption only", "RI", "amt: 5400, phase: { on: \"base\", shape: \"steps\", start: 269550", "amt: 5400, phase: { on: \"base\", shape: \"steps\", start: 261000", ["B-1RI", "C-RI1"]),
 "K-VT": ("Vermont's addition at 65 at 2025's", "VT", "add: { age: 65, amt: 1300 }", "add: { age: 65, amt: 1250 }", ["B-1VT", "C-VT"]),
 "K-VA": ("Virginia's increase at 2026's $5,750 / $11,500", "VA", "amt: { single: 6200, joint: 12400 }", "amt: { single: 5750, joint: 11500 }", ["B-1VA", "D-6", "D-7"]),
 "K-RIage": ("Rhode Island's age test back", "RI", "ssRule: { kind: \"cliff\", cmp: \"lt\",", "ssRule: { kind: \"cliff\", ageMin: 67, cmp: \"lt\",", ["A-8", "D-1"]),
 "K-NYrec": ("New York's recapture left behind", "NY", "flat: { single: 0.058, joint: 0.053 }", "flat: { single: 0.059, joint: 0.054 }", ["A-9", "B-1NY", "C-NY2"]),
 "K-VAend": ("Virginia's increase never ends", "VA", "years: [2019, 2029]", "years: [2019, 2099]", ["D-6", "D-7"]),
 "K-COlow": ("Colorado at the amendment's lower rates", "CO", "joint: [[500000, 0.044]", "joint: [[25000, 0.037], [100000, 0.042], [500000, 0.044]", ["A-1CO", "C-CO1", "D-9"]),
 "K-UT": ("Utah's row moved", "UT", "single: 966, joint: 1932", "single: 996, joint: 1992", ["A-10"]),
 "K-note": ("Illinois's note names 2026's exemption", "IL", "($3,025 each", "($2,925 each", ["E-5IL", "E-6IL"]),
 "K-eng": ("an engine changed", None, "taxYear: yr, fedIncomeTax: fed + qdcgTax + amt,", "taxYear: yr, fedIncomeTax: fed + qdcgTax,", ["F-1"]),
 "K-rate": ("the plan's timeline reads the saved rate again", None, "const stateTaxRate = _stRow ? _stRow.rate : (", "const stateTaxRate = (", ["F-0", "H-1", "H-2"]),
 "K-box": ("My Data's box reads the saved rate again", None, "useState(src.stateCode && STATE_RULES[src.stateCode] ?", "useState(false ?", ["F-0", "H-3"]),
 "K-MTx": ("Montana's $5,660 mistyped", "MT", "excl65: 5660", "excl65: 5560", ["A-13", "A-14"]),
 "K-COss": ("a figure that should not move, moved: Colorado's Social Security line", "CO", "joint: 95000 }", "joint: 96000 }", ["A-13"]),
 "K-VTage": ("Vermont's addition from 66", "VT", "add: { age: 65, amt: 1300 }", "add: { age: 66, amt: 1300 }", ["A-13"]),
 "K-man": ("§13's v6.57 note removed", None, NOTE_LI, "", ["G-1"]),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v657"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v657.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v657.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, c, old, new, want = M[label]
    try:
        if old is not None:
            i, j = row(c) if c else (0, len(ORIG)); part = ORIG[i:j]
            if part.count(old) != 1: return f"{label} TARGET occurs {part.count(old)}x (must be 1) — control INVALID"
            open(SRC, "w", encoding="utf-8").write(ORIG[:i] + part.replace(old, new) + ORIG[j:]); build()
        r = subprocess.run(["node", "t120_state_2027.mjs", "v657"], cwd=QA, capture_output=True, timeout=900)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t120 SUITE \(v657\): (\d+) passed, (\d+) failed", out)
        if label == "C0": return f"C0 {'OK' if r.returncode == 0 and tally and tally.group(2) == '0' else 'BAD'} unmutated: {tally.group(0) if tally else 'no tally'}"
        if not tally: return f"{label} CRASHED — {desc}: {r.stderr.decode('utf-8', 'replace')[-300:]}"
        got = [cid(l) or l.strip()[:60] for l in out.splitlines() if l.startswith("  ✗ ")]
        hit = [w for w in want if w in got]
        return f"{label} {'FIRED' if len(hit) == len(want) else ('PARTIAL' if hit else 'SILENT')} — {desc}: want {want}, red {got}"
    finally:
        if old is not None: open(SRC, "w", encoding="utf-8").write(ORIG); build()
labels = sys.argv[1:] or list(M.keys())
res = []
for l in labels:
    res.append(run(l)); print(res[-1], flush=True)
after = tuple(md5(p) for p in WATCH)
print("files restored:", "YES" if after == BEFORE else f"NO — {BEFORE} vs {after}")
bad = [x for x in res if not (x.startswith("C0 OK") or " FIRED " in x)]
sys.exit(1 if bad or after != BEFORE else 0)
