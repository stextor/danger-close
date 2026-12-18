#!/usr/bin/env python3
"""controls_v650_claim62.py — negative controls for t113 (docs/SCOPE_D78_CLAIM_AT_62.md; D-78, a claim at 62). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v650.jsx (each target occurs exactly once), rebuilds qa/app_v650.mjs and qa/dom_v650.cjs as mk_runfolder.sh builds
  them, runs t113 on the v650 leg (T113_SECTIONS limits it to the sections the control reads; §D's v6.49 comparison is the slow one), then
  RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v649 -> v650 run folder:  python3 qa/tools/controls_v650_claim62.py [K1 ...]
    K1  the day ignored: every claim in the birth month again ........................................ B-1, B-2, C-1, C-4
    K2  the day rule at the 1st only (a birthday on the 2nd paid the month after) .................... B-1, B-2
    K3  December not rolled into January (month 13 of the same year) ................................. B-1, B-2, C-5
    K4  a date with no day read as the 1st (the birth month) ........................................ B-1, B-2
    K5  the rule applied at every claim age, not only 62 ............................................. B-1, B-2
    K6  the Social Security tab's claim dates from the birth month again (both spouses) ............... A-4, E-1, E-1b, E-8
    K7  the Exit Plan's claim age a year difference again ............................................ A-6, E-5
    K8  the tab's spousal top-up from the birth month again (spousalTopUpAtAges) ..................... A-4, A-5
    K9  §13's v6.50 note removed ...................................................................... F-2
    K10 the timeline's spouse-B claim date from the birth month again ................................ A-3, B-1
    K11 the tab's spouse-B top-up from her birth month (spousalTopUpAtAges) ......................... E-9
    K12 the tab's breakeven and cumulative counts from the birth month at 62 ......................... E-1b
    C0  unmutated ...................................................................................... t113 passes
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v650.jsx"); MOD = os.path.join(QA, "app_v650.mjs"); DOM = os.path.join(QA, "dom_v650.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t113_claim_at_62.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(QA, "dom_entry_v650.jsx"),
          os.path.join(QA, "env_dom.mjs")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v649 -> v650 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
_i = ORIG.find("<li><strong>A claim at 62 (v6.50).</strong>")
_j = ORIG.find("</li>", _i) + 5 if _i >= 0 else -1
_k = _j
if _i >= 0 and ORIG[_j:_j + 2] == "\\n":
    _k = _j + 2
    while ORIG[_k] == " ": _k += 1
NOTE_LI = ORIG[_i:_k] if _i >= 0 else "<missing>"
RULE = "  if (age === 62 && !(dayEntered && dob.day <= 2)) {"
ROLL = "return m === 12 ? { year: dob.year + 63, month: 1 } : { year: dob.year + 62, month: m + 1 }; }"
DAY = "function _dobDayEntered(who) { return /^\\s*\\d{4}-\\d{1,2}-\\d{1,2}/.test("
M = {
 "C0": ("unmutated", [], ["-"], "A,B,C,E,F"),
 "K1": ("the day ignored", [(RULE, "  if (false && age === 62 && !(dayEntered && dob.day <= 2)) {")], ["B-1", "B-2", "C-1", "C-4"], "B,C"),
 "K2": ("the day rule at the 1st only", [(RULE, "  if (age === 62 && !(dayEntered && dob.day <= 1)) {")], ["B-1", "B-2"], "B"),
 "K3": ("December not rolled", [(ROLL, "return { year: dob.year + 62, month: m + 1 }; }")], ["B-1", "B-2", "C-5"], "B,C"),
 "K4": ("a date with no day read as the 1st", [(DAY, "function _dobDayEntered(who) { return true || /^\\s*\\d{4}-\\d{1,2}-\\d{1,2}/.test(")], ["B-1", "B-2"], "B"),
 "K5": ("the rule at every age", [(RULE, "  if (age >= 62 && !(dayEntered && dob.day <= 2)) {"),
                                 (ROLL, "return m === 12 ? { year: dob.year + age + 1, month: 1 } : { year: dob.year + age, month: m + 1 }; }")], ["B-1", "B-2"], "B"),
 "K6": ("the tab's claim dates from the birth month", [("          const _claimDateA = age => ssClaimDate(_tlSS.dobA, age, _dobDayEntered(\"A\")), _claimDateB = age => ssClaimDate(_tlSS.dobB, age, _dobDayEntered(\"B\"));",
                                                        "          const _claimDateA = age => ({ year: _tlSS.dobA.year + age, month: _tlSS.dobA.month }), _claimDateB = age => ({ year: _tlSS.dobB.year + age, month: _tlSS.dobB.month });")], ["A-4", "E-1", "E-1b", "E-8"], "A,E"),
 "K7": ("the Exit Plan's claim age a year difference", [("          const claimAgeA = tl.ssA_age;", "          const claimAgeA = tl.ssA_date.year - tl.dobA.year;")], ["A-6", "E-5"], "A,E"),
 "K8": ("the tab's top-up from the birth month", [("const yA = _ssYm(ssClaimDate(tl.dobA, ageA, _dobDayEntered(\"A\")))",
                                                   "const yA = (tl.dobA.year + ageA) * 12 + ((tl.dobA.month || 1) - 1)")], ["A-4", "A-5"], "A"),
 "K11": ("the tab's spouse-B top-up from her birth month", [("yB = _ssYm(ssClaimDate(tl.dobB, ageB, _dobDayEntered(\"B\")));",
                                                            "yB = (tl.dobB.year + ageB) * 12 + ((tl.dobB.month || 1) - 1);")], ["E-9"], "E"),
 "K12": ("the tab's breakeven and cumulative counts from 62's birth month again", [("          const _lateA = age => { const d = _claimDateA(age);", "          const _lateA = age => { const d = { year: _dobAYear + age, month: _tlSS.dobA.month };")], ["E-1b"], "E"),
 "K9": ("§13's v6.50 note removed", [(NOTE_LI, "")], ["F-2"], "F"),
 "K10": ("spouse B's claim date from the birth month", [("  const ssB_date = ssClaimDate(dobB, ssB_age, _dobDayEntered(single ? \"A\" : \"B\"));",
                                                          "  const ssB_date = { year: dobB.year + ssB_age, month: dobB.month };")], ["A-3", "B-1"], "A,B"),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v650"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v650.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v650.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, pairs, want, secs = M[label]
    try:
        if pairs:
            text = ORIG
            for old, new in pairs:
                if text.count(old) != 1: return f"{label} TARGET occurs {text.count(old)}x (must be 1) — control INVALID"
                text = text.replace(old, new)
            open(SRC, "w", encoding="utf-8").write(text); build()
        env = dict(os.environ, T113_SECTIONS=secs)
        r = subprocess.run(["node", "t113_claim_at_62.mjs", "v650"], cwd=QA, capture_output=True, timeout=5400, env=env)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t113 SUITE \(v650\): (\d+) passed, (\d+) failed", out)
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
