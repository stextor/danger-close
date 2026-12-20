#!/usr/bin/env python3
"""controls_v653_streams.py — negative controls for t116 (docs/SCOPE_D82_STREAMS_TODAYS_DOLLARS.md; D-82). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v653.jsx (each target occurs exactly once), rebuilds qa/app_v653.mjs and qa/dom_v653.cjs as mk_runfolder.sh builds
  them, runs t116 on the v653 leg (T116_SECTIONS limits it to the sections the control reads; §C and §D compare with v6.52's rendered tabs and
  are the slow ones), then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v652 -> v653 run folder:  python3 qa/tools/controls_v653_streams.py [K1 ...]
    K1  the helper does not deflate (a factor of 1: every stream at face) ......................... A-1, B-2, C-2, C-3, C-4, C-5, C-7
    K2  the helper deflates past the as-of year's floor (no clamp: a past year raises a stream) ...... A-1, B-2, B-3
    K3  the helper divides a COLA'd stream too (it reads the streams at a factor of 1, then ÷ F) ...... A-1, B-1
    K4  the Income tab's _stAt at a factor of 1 again ................................................ A-2, A-3, C-2
    K5  the Stress sentence at a factor of 1 again (`undefined` passed: the default) ................. A-2, A-3, C-7
    K6  the steady state reads the streams at the last Medicare month again (DQ-3) .................... A-5, C-12
    K7  a new display read through streamsAnnualAt with no colaFactor (the Roth tab) ................. A-2
    K8  an engine (computeTaxPlan) reads the helper .................................................. A-4, D-0
    K9  §13's v6.53 note removed ...................................................................... E-1
    K10 the stream list's note (DQ-2) removed ......................................................... E-2, C-6
    K11 the Stress sentence's alive flags swapped (the survivor's own streams dropped) ............... A-3, C-7
    K12 the Stress sentence keeps the dead spouse's own streams (no alive flags) ..................... A-3, C-13
    K13 the ending-stream warning reads only the last Medicare month's streams again .................. A-7
    K14 a stream reader passed through an alias in the component ...................................... A-6
    C0  unmutated ...................................................................................... t116 passes
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v653.jsx"); MOD = os.path.join(QA, "app_v653.mjs"); DOM = os.path.join(QA, "dom_v653.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t116_streams_todays_dollars.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(QA, "dom_entry_v653.jsx"),
          os.path.join(QA, "env_dom.mjs"), os.path.join(QA, "dom_v652.cjs"), os.path.join(QA, "tools", "fixture", "f20_streams_plan.json")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v652 -> v653 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
_i = ORIG.find("<li><strong>Income streams without a COLA in today’s dollars (v6.53).</strong>")
_j = ORIG.find("</li>", _i) + 5 if _i >= 0 else -1
_k = _j
if _i >= 0 and ORIG[_j:_j + 2] == "\\n":
    _k = _j + 2
    while ORIG[_k] == " ": _k += 1
NOTE_LI = ORIG[_i:_k] if _i >= 0 else "<missing>"
RET = "  return streamsMonthlyAt(yr, F, opts) / F;"
CLAMP = "  const y = Math.max(Number(yr) || 0, tl.asOfYear);\n  const F = planDollarFactor(y, tl.asOfYear);"
DQ2 = " This tab's income figures count a stream without COLA in today's dollars in the year each figure describes, as they count the pension (v6.53)."
M = {
 "C0": ("unmutated", [], ["-"], "A,B,C,D,E"),
 "K1": ("the helper at face", [(RET, "  return streamsMonthlyAt(yr, 1, opts);")], ["A-1", "B-2", "C-2", "C-3", "C-4", "C-5", "C-7"], "A,B,C"),
 "K2": ("the helper unclamped", [(CLAMP, "  const y = Number(yr) || 0;\n  const F = planDollarFactor(y, tl.asOfYear);")], ["A-1", "B-2", "B-3"], "A,B"),
 "K3": ("a COLA'd stream divided too", [(RET, "  return streamsMonthlyAt(yr, 1, opts) / F;")], ["A-1", "B-1"], "A,B"),
 "K4": ("the Income tab at a factor of 1", [("const _stAt = (ym) => Math.round(streamsTodayAt(Math.floor((ym - 1) / 12)));", "const _stAt = (ym) => Math.round(streamsMonthlyAt(Math.floor((ym - 1) / 12), 1));")], ["A-2", "A-3", "C-2"], "A,C"),
 "K5": ("the Stress sentence at the default", [("Math.round(streamsTodayAt(E.from, { aliveA: E.survivorIsA, aliveB: !E.survivorIsA }))", "Math.round(streamsMonthlyAt(E.from, undefined, { aliveA: E.survivorIsA, aliveB: !E.survivorIsA }))")], ["A-2", "A-3", "C-7"], "A,C"),
 "K6": ("the steady state at the last Medicare month", [("const _steadyInc = _incAt(_steadyYM) + _stAt(_steadyYM);", "const _steadyInc = _incAt(_steadyYM) + _stAt(ph3Start);")], ["A-5", "C-12"], "A,C"),
 "K7": ("a display read at no colaFactor", [("streamsAnnualAt(year, { tax: \"ordinary\", colaFactor: _kYL(year) })", "streamsAnnualAt(year, { tax: \"ordinary\" })")], ["A-2"], "A"),
 "K8": ("an engine reads the helper", [("ordDrawByYr: _ordDrawByYr = {} }) {", "ordDrawByYr: _ordDrawByYr = {} }) {\n  const _k8 = streamsTodayAt(2030);")], ["A-4", "D-0"], "A,D"),
 "K9": ("§13's v6.53 note removed", [(NOTE_LI, "")], ["E-1"], "E"),
 "K10": ("the list's note removed", [(DQ2, "")], ["E-2", "C-6"], "C,E"),
 "K12": ("the dead spouse's streams kept", [("streamsTodayAt(E.from, { aliveA: E.survivorIsA, aliveB: !E.survivorIsA })", "streamsTodayAt(E.from, {})")], ["A-3", "C-13"], "A,C"),
 "K13": ("the warning at the last Medicare month only", [("..._countedAt(Math.floor((_steadyYM - 1) / 12)), ", "")], ["A-7"], "A"),
 "K14": ("an alias of a stream reader", [("const _stAt = (ym) => Math.round(streamsTodayAt(Math.floor((ym - 1) / 12)));", "const _smA = streamsMonthlyAt; const _stAt = (ym) => Math.round(streamsTodayAt(Math.floor((ym - 1) / 12)) + 0 * _smA(0, 1));")], ["A-6"], "A"),
 "K11": ("the alive flags swapped", [("streamsTodayAt(E.from, { aliveA: E.survivorIsA, aliveB: !E.survivorIsA })", "streamsTodayAt(E.from, { aliveA: !E.survivorIsA, aliveB: E.survivorIsA })")], ["A-3", "C-7"], "A,C"),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v653"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v653.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v653.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, pairs, want, secs = M[label]
    try:
        if pairs:
            text = ORIG
            for old, new in pairs:
                if text.count(old) != 1: return f"{label} TARGET occurs {text.count(old)}x (must be 1) — control INVALID"
                text = text.replace(old, new)
            open(SRC, "w", encoding="utf-8").write(text); build()
        env = dict(os.environ, T116_SECTIONS=secs)
        r = subprocess.run(["node", "t116_streams_todays_dollars.mjs", "v653"], cwd=QA, capture_output=True, timeout=5400, env=env)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t116 SUITE \(v653\): (\d+) passed, (\d+) failed", out)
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
