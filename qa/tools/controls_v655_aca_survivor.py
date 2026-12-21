#!/usr/bin/env python3
"""controls_v655_aca_survivor.py — negative controls for t118 (docs/SCOPE_D83_ACA_SURVIVOR_FAMILY.md; D-83). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v655.jsx (each target occurs exactly once), rebuilds qa/app_v655.mjs and qa/dom_v655.cjs as mk_runfolder.sh builds
  them, runs t118 on the v655 leg (T118_SECTIONS limits it to the sections the control reads), then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v654 -> v655 run folder:  python3 qa/tools/controls_v655_aca_survivor.py [K1 ...]
    K1  the smaller size from the year of death (>=, not >) ............................................... A-1, B-1
    K2  the survivor's size always 1 ......................................................................... A-1, B-2, C-3
    K3  the cliff reads the entered size again ................................................................ A-2, A-3, C-2
    K4  the subsidy reads the entered size through an alias ................................................... A-2, A-3
    K5  the floor reads the entered size again ................................................................ A-2, A-3, B-3
    K6  the survivor's size may fall to 0 — acaFplFor and the subsidy floor a size at 1, so only the source shows it .... A-1
    K7  the engine's old comment back ......................................................................... A-4
    K8  §13's v6.55 note removed .............................................................................. D-1
    K9  an unrelated engine changed (computeTaxPlan) ........................................................... C-4
    K10 the conversion solver's subsidy estimate at the entered size ........................................... A-2, A-3, A-5
    K11 the cliff through a passed-in poverty-line function (an alias A-2 cannot see) ........................ A-3, A-5, C-2
    C0  unmutated .............................................................................................. t118 passes
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v655.jsx"); MOD = os.path.join(QA, "app_v655.mjs"); DOM = os.path.join(QA, "dom_v655.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t118_aca_survivor_family.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(QA, "dom_entry_v655.jsx"),
          os.path.join(QA, "app_v654.mjs"), os.path.join(ROOT, "v654.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v654 -> v655 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
H = "const acaFamilyAt = yr => (!P.single && yr > P.deathYr1) ? Math.max(1, acaSize - 1) : acaSize;"
_i = ORIG.find("<li><strong>The survivor\u2019s ACA family size (v6.55).</strong>")
_j = ORIG.find("</li>", _i) + 5 if _i >= 0 else -1
NOTE_LI = ORIG[_i:_j] + "\\n      " if _i >= 0 else "<missing>"
M = {
 "C0": ("unmutated", [], ["-"], "A,B,C,D"),
 "K1": ("from the year of death", [(H, H.replace("yr > P.deathYr1", "yr >= P.deathYr1"))], ["A-1", "B-1"], "A,B"),
 "K2": ("always 1", [(H, H.replace("Math.max(1, acaSize - 1)", "1"))], ["A-1", "B-2", "C-3"], "A,B,C"),
 "K3": ("the cliff at the entered size", [("ACA_CONSTS.cliffMult * acaFplFor(yr, acaFamilyAt(yr))", "ACA_CONSTS.cliffMult * acaFplFor(yr, acaSize)")], ["A-2", "A-3", "C-2"], "A,C"),
 "K4": ("an alias", [(H, H + " const _sz0 = acaSize;"), ("let subY = acaSubsidyAnnual(acaMagi, yr, acaFamilyAt(yr), benchY, ACA_REGIME);", "let subY = acaSubsidyAnnual(acaMagi, yr, _sz0, benchY, ACA_REGIME);")], ["A-2", "A-3"], "A"),
 "K5": ("the floor at the entered size", [("acaFloorYrs[yr] = acaMagi / acaFplFor(yr, acaFamilyAt(yr));", "acaFloorYrs[yr] = acaMagi / acaFplFor(yr, acaSize);")], ["A-2", "A-3", "B-3"], "A,B"),
 "K6": ("down to 0", [(H, H.replace("Math.max(1, acaSize - 1)", "Math.max(0, acaSize - 1)"))], ["A-1"], "A,B"),
 "K7": ("the old comment back", [("dropping to one Social Security check, the spousal rollover, and the ACA heads on the bridge.", "dropping to one Social Security check, the spousal rollover, and ACA household size.")], ["A-4"], "A"),
 "K8": ("§13's v6.55 note removed", [(NOTE_LI, "")], ["D-1"], "D"),
 "K9": ("an unrelated engine changed", [("function computeTaxPlan(", "function computeTaxPlan(/* K9 */")], ["C-4"], "C"),
 "K10": ("the sale-year subsidy at the entered size", [("acaSubsidyAnnual(Math.min(_magiC, _magiCapC), yr, acaFamilyAt(yr),", "acaSubsidyAnnual(Math.min(_magiC, _magiCapC), yr, acaSize,")], ["A-2", "A-3", "A-5"], "A,C"),
 "K11": ("an alias of a poverty-line function", [("ACA_CONSTS.cliffMult * acaFplFor(yr, acaFamilyAt(yr))", "ACA_CONSTS.cliffMult * ((f) => f(yr, acaSize))(acaFplFor)")], ["A-3", "A-5", "C-2"], "A,C"),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v655"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v655.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v655.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, pairs, want, secs = M[label]
    try:
        if pairs:
            text = ORIG
            for old, new in pairs:
                if text.count(old) != 1: return f"{label} TARGET occurs {text.count(old)}x (must be 1) — control INVALID"
                text = text.replace(old, new)
            open(SRC, "w", encoding="utf-8").write(text); build()
        env = dict(os.environ, T118_SECTIONS=secs)
        r = subprocess.run(["node", "t118_aca_survivor_family.mjs", "v655"], cwd=QA, capture_output=True, timeout=5400, env=env)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t118 SUITE \(v655\): (\d+) passed, (\d+) failed", out)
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
