#!/usr/bin/env python3
"""controls_v658_whole.py — negative controls for t121 (docs/SCOPE_D74_D80_D85.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v658.jsx (the target occurs exactly once), rebuilds qa/app_v658.mjs and qa/dom_v658.cjs as mk_runfolder.sh builds them, runs
  t121 on the v658 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v657 -> v658 run folder:  python3 qa/tools/controls_v658_whole.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v658.jsx"); MOD = os.path.join(QA, "app_v658.mjs"); DOM = os.path.join(QA, "dom_v658.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t121_whole_numbers.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v657.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v657 -> v658 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
_i = ORIG.find("<li><strong>Whole years and ages, and a large expense before retirement (v6.58).</strong>")
NOTE_LI = ORIG[_i:ORIG.find("</li>", _i) + 5] if _i >= 0 else "<missing>"
# label: (what, unused, old, new, checks that must go red)
M = {
 "C0": ("unmutated", None, None, None, []),
 "K1": ("claim ages not made whole", None, '"Social Security claim age (first person)", true, Math.round);', '"Social Security claim age (first person)", true);', ["A-1", "A-2", "B-1"]),
 "K2": ("the spouse's claim age not made whole", None, '"Social Security claim age (second person)", true, Math.round);', '"Social Security claim age (second person)", true);', ["A-1", "B-1"]),
 "K3": ("the retirement year not made whole", None, '"Retirement year", false, Math.floor);', '"Retirement year", false);', ["A-1", "B-1", "F-1", "F-2"]),
 "K4": ("the retirement year rounded to the nearest", None, '"Retirement year", false, Math.floor);', '"Retirement year", false, Math.round);', ["A-1", "F-1"]),
 "K5": ("the second person's year unchecked", None, '    _clampField(PORTFOLIO, "retireYearB", 1950, thisYr + 60, "Retirement year (second person)", true, Math.floor);\n', "", ["A-1", "A-5", "B-1"]),
 "K6": ("a claim age rounded down", None, '"Social Security claim age (first person)", true, Math.round);', '"Social Security claim age (first person)", true, Math.floor);', ["A-1"]),
 "K7": ("text left as text", None, 'else if (whole && typeof v !== "number")', 'else if (false)', ["A-1", "A-2", "A-3"]),
 "K8": ("text made a number and nothing said", None, "if (whole === Math.round) _note(what, `${JSON.stringify(v)} (stored as text)`, c);", "", ["A-2", "A-3"]),
 "K9": ("the guided setup prices before rounding", None, "genSSTable(n(ssAmtA), claimA)", "genSSTable(n(ssAmtA), Number(ssAgeA))", ["F-4"]),
 "K10": ("the guided setup's empty box is 63", None, "claimB = wholeClaimAge(ssAgeB, 67)", "claimB = wholeClaimAge(ssAgeB, 63)", ["F-7"]),
 "K11": ("the guided setup's year not whole", None, "retW = Math.floor(Number(retY)) || yr + 3;", "retW = Number(retY) || yr + 3;", ["F-5", "F-6"]),
 "K12": ("the Review line shows the typed age", None, "/mo @{claimA}{single", "/mo @{ssAgeA}{single", ["F-5"]),
 "K13": ("the rest of a large expense dropped again", None, "if (_oweP > 0) {", "if (false) {", ["C-1", "C-2", "C-3", "C-4", "C-5", "C-6"]),
 "K14": ("the pool falls but its ordinary part does not", None, "taxable *= _k; taxOrd *= _k; taxRmdA *= _k; taxRmdB *= _k; }", "taxable *= _k; taxRmdA *= _k; taxRmdB *= _k; }", ["C-2", "C-3"]),
 "K15": ("spouse B's RMD base does not fall", None, "taxOrd *= _k; taxRmdA *= _k; taxRmdB *= _k; }", "taxOrd *= _k; taxRmdA *= _k; }", ["C-3"]),
 "K16": ("the rest charged in today's dollars, not the retirement year's", None, "const _oweP = _owe - _bk;", "const _oweP = _preLeft - _bk;", ["C-1", "C-4"]),
 "K17": ("the buckets' share charged twice", None, "const _oweP = _owe - _bk;", "const _oweP = _owe;", ["C-4"]),
 "K18": ("an unrelated engine changed", None, "taxYear: yr, fedIncomeTax: fed + qdcgTax + amt,", "taxYear: yr, fedIncomeTax: fed + qdcgTax,", ["D-2"]),
 "K19": ("§13's note removed", None, NOTE_LI, "", ["E-1", "E-2"]),
 "K20": ("the Income tab's fallback label back", None, "${getSSB().toLocaleString()}/mo (planned age ${_tlInc.ssB_age})", "${getSSB().toLocaleString()}/mo (planned age ${_src.ssB?.plannedAge || 67})", ["F-8"]),
 "K22": ("My Data's previews and the Ask AI context read the typed year", None, "const retireYr = _wholeYr(retireYrBox)", "const retireYr = retireYrBox", ["F-1", "F-2b"]),
 "K23": ("spouse A's RMD base does not fall", None, "taxOrd *= _k; taxRmdA *= _k; taxRmdB *= _k; }", "taxOrd *= _k; taxRmdB *= _k; }", ["C-2", "C-3"]),
 "K24": ("an empty retirement year loads as 1950 again", None, "Math.floor(Number(retY)) || yr + 3;", "Math.floor(Number(retY));", ["F-7b"]),
 "K25": ("the trackers skipped when the pool is $0", None, "if (_oweP > 0) { const _k", "if (_oweP > 0 && taxable > 0) { const _k", ["C-7"]),
 "K21": ("the notice says only 'outside the range'", None, "outside the range Danger Close models, or were not whole numbers, and were adjusted.", "outside the range Danger Close models, and were adjusted.", ["F-2"]),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v658"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v658.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v658.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, c, old, new, want = M[label]
    try:
        if old is not None:
            i, j = 0, len(ORIG); part = ORIG
            if part.count(old) != 1: return f"{label} TARGET occurs {part.count(old)}x (must be 1) — control INVALID"
            open(SRC, "w", encoding="utf-8").write(ORIG[:i] + part.replace(old, new) + ORIG[j:]); build()
        r = subprocess.run(["node", "t121_whole_numbers.mjs", "v658"], cwd=QA, capture_output=True, timeout=900)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t121 SUITE \(v658\): (\d+) passed, (\d+) failed", out)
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
