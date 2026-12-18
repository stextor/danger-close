#!/usr/bin/env python3
"""controls_v651_rothrules.py — negative controls for t114 (docs/SCOPE_F37_D56_D79.md; F-37, D-56's 5-year lines, D-79). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v651.jsx (each target occurs exactly once), rebuilds qa/app_v651.mjs and qa/dom_v651.cjs as mk_runfolder.sh builds
  them, runs t114 on the v651 leg (T114_SECTIONS limits it to the sections the control reads; §C and §D compare with v6.50's rendered tabs and
  are the slow ones), then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v650 -> v651 run folder:  python3 qa/tools/controls_v651_rothrules.py [K1 ...]
    K1  the ladder's header says "State tax per My Data" again ........................................ A-1, B-1
    K2  the rules box's state line says "as on the Taxes tab" again ................................... A-1, A-2, B-4, B-5
    K3  the two fixed 5-year lines back ............................................................... A-3, B-2
    K4  spouse B's first RMD year read from spouse A's birth year ..................................... A-4, B-1, B-2, B-7
    K5  Backtest's pension at face again .............................................................. A-6, C-2, C-3
    K6  Backtest's pension multiplied by the inflation to retirement, not divided ...................... A-6, C-2, C-3
    K7  the rules box names spouse A's RMD start only ................................................. B-2, B-7
    K8  a single plan given a spouse B's RMD ........................................................... A-4, B-3
    K9  §13's v6.51 note removed ...................................................................... E-1
    K10 a module-level constant moved (BASE_GROWTH 0.045 → 0.0451): an engine change §D must see ...... D-0
    C0  unmutated ...................................................................................... t114 passes
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v651.jsx"); MOD = os.path.join(QA, "app_v651.mjs"); DOM = os.path.join(QA, "dom_v651.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t114_roth_rules_backtest_pen.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(QA, "dom_entry_v651.jsx"),
          os.path.join(QA, "env_dom.mjs"), os.path.join(QA, "dom_v650.cjs")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v650 -> v651 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
_i = ORIG.find("<li><strong>The Roth ladder’s rules text, and Backtest’s pension (v6.51).</strong>")
_j = ORIG.find("</li>", _i) + 5 if _i >= 0 else -1
_k = _j
if _i >= 0 and ORIG[_j:_j + 2] == "\\n":
    _k = _j + 2
    while ORIG[_k] == " ": _k += 1
NOTE_LI = ORIG[_i:_k] if _i >= 0 else "<missing>"
HDR = "Federal tax only (state tax: Taxes tab, and the comparator below)"
WHERE = "const _ST_WHERE = \"charged on the Taxes tab and by the comparator below; this ladder's tax is federal\";"
FIVE = "Roth 5-year rules: not modelled — every Roth withdrawal is treated as qualified (no tax, no penalty)"
RMDB = "const _rmdBR = _singleR ? null : { age: _tlRoth.rmdAgeB, year: _tlRoth.dobB.year + _tlRoth.rmdAgeB };"
PEN = "const annualPen = () => _pen * 12 / _rbBT;"
BOX = "{_rmdBR && <> and {_rmdBR.year} ({nB} age {_rmdBR.age})</>}"
M = {
 "C0": ("unmutated", [], ["-"], "A,B,C,D,E"),
 "K1": ("the header's state text back", [(HDR, "State tax per My Data")], ["A-1", "B-1"], "A,B"),
 "K2": ("the box's state line back", [(WHERE, "const _ST_WHERE = \"as on the Taxes tab\";")], ["A-1", "A-2", "B-4", "B-5"], "A,B"),
 "K3": ("the fixed 5-year lines back", [(FIVE, "Roth 401K 5-year rule: satisfied<br/>Roth IRA 5-year clock: started (example)")], ["A-3", "B-2"], "A,B"),
 "K4": ("spouse B's RMD year from A's birth year", [(RMDB, RMDB.replace("_tlRoth.dobB.year", "_tlRoth.dobA.year"))], ["A-4", "B-1", "B-2", "B-7"], "A,B"),
 "K5": ("Backtest's pension at face", [(PEN, "const annualPen = () => _pen * 12;")], ["A-6", "C-2", "C-3"], "A,C"),
 "K6": ("Backtest's pension multiplied", [(PEN, "const annualPen = () => _pen * 12 * _rbBT;")], ["A-6", "C-2", "C-3"], "A,C"),
 "K7": ("the box names spouse A only", [(BOX, "")], ["B-2", "B-7"], "B"),
 "K8": ("a single plan given spouse B's RMD", [(RMDB, RMDB.replace("_singleR ? null :", "false ? null :"))], ["A-4", "B-3"], "A,B"),
 "K9": ("§13's v6.51 note removed", [(NOTE_LI, "")], ["E-1"], "E"),
 "K10": ("a module-level constant moved", [("const BASE_GROWTH = 0.045;", "const BASE_GROWTH = 0.0451;")], ["D-0"], "D"),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v651"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v651.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v651.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, pairs, want, secs = M[label]
    try:
        if pairs:
            text = ORIG
            for old, new in pairs:
                if text.count(old) != 1: return f"{label} TARGET occurs {text.count(old)}x (must be 1) — control INVALID"
                text = text.replace(old, new)
            open(SRC, "w", encoding="utf-8").write(text); build()
        env = dict(os.environ, T114_SECTIONS=secs)
        r = subprocess.run(["node", "t114_roth_rules_backtest_pen.mjs", "v651"], cwd=QA, capture_output=True, timeout=5400, env=env)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t114 SUITE \(v651\): (\d+) passed, (\d+) failed", out)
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
