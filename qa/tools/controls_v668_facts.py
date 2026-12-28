#!/usr/bin/env python3
"""controls_v668_facts.py — negative controls for t131 (docs/SCOPE_D48_D88_D89.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v668.jsx (the target occurs exactly once), rebuilds qa/app_v668.mjs and qa/dom_v668.cjs as mk_runfolder.sh builds them, runs
  t131 on the v668 leg, then RESTORES the files and hash-checks them. A PAGE control edits the built ./index.html instead, for §P.
Run from the ROOT of a COPY of a v667 -> v668 run folder:  python3 qa/tools/controls_v668_facts.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v668.jsx"); MOD = os.path.join(QA, "app_v668.mjs"); DOM = os.path.join(QA, "dom_v668.cjs"); PAGE = os.path.join(ROOT, "index.html")
for p in (SRC, MOD, DOM, PAGE, os.path.join(QA, "t131_plan_facts.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v667.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v667 -> v668 run folder (missing {p})")
ORIG, PORIG = (open(p, encoding="utf-8").read() for p in (SRC, PAGE))
M = {
 "C0": ('unmutated', None, None, None, []),
 "K1": ('My Data dates a plan in UTC again', None, '      asOf: localDay(),\n      single,', '      asOf: new Date().toISOString().slice(0, 10),\n      single,', ['B-1', 'B-2']),
 "K2": ('the guided setup dates a plan 1 January again', None, 'asOf: localDay(),   // v6.68 (D-48, FC-3 (a))', 'asOf: `${yr}-01-01`,   // v6.68 (D-48, FC-3 (a))', ['B-1', 'F-14']),
 "K3": ('the helper reads the UTC day', None, 'return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;', 'return d.toISOString().slice(0, 10);', ['A-1', 'B-2']),
 "K4": ('the month without its zero', None, 'String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;', 'd.getMonth() + 1}-${String(d.getDate()).padStart(2, "0")}`;', ['A-1']),
 "K5": ('an age under 50 raised to 50 again', None, "if (!Number.isFinite(n) || n < 50) { delete PORTFOLIO[k]; _note(nm, v, null, Number.isFinite(n) ? \"is under 50\" : \"was not a number\", use); continue; }", "if (n < 50) { PORTFOLIO[k] = 50; _note(nm, v, 50); continue; }\n      if (!Number.isFinite(n)) { delete PORTFOLIO[k]; _note(nm, v, null, null, use); continue; }", ['C-3', 'D-1', 'F-20']),
 "K6": ('a blank age read as 50', None, 'if (_isBlank(v)) { delete PORTFOLIO[k]; _adj.push(tl => `${nm}: none was entered; ${use(tl)}`); continue; }', 'if (_isBlank(v)) { PORTFOLIO[k] = 50; continue; }', ['C-1', 'C-2', 'C-17', 'D-1']),
 "K7": ('a fraction of an age goes down', None, 'PORTFOLIO[k] = Math.min(120, Math.ceil(n));', 'PORTFOLIO[k] = Math.min(120, Math.floor(n));', ['C-4', 'D-1']),
 "K8": ('an age made whole without a word', None, 'if (PORTFOLIO[k] !== n) _note(nm, v, PORTFOLIO[k]);', '', ['C-4', 'D-1']),
 "K9": ('the notice silent on what is used instead', None, 'and was removed${use ? `; ${use(tl)}` : ""}`', 'and was removed`', ['C-3', 'C-8', 'C-11']),
 "K10": ("the second person's blank said to be used on a plan for one", None, 'tl => isB && tl.single ? "this plan is for one person, so it is not used" : `the model uses', 'tl => false ? "" : `the model uses', ['C-7', 'D-1']),
 "K11": ('a retirement year of 0 becomes 1950 again', None, 'if (PORTFOLIO.retireYear != null && _isBlank(PORTFOLIO.retireYear))', 'if (false)', ['C-10', 'D-1']),
 "K12": ("a stream's start goes down", None, 'start year`, true, Math.ceil,', 'start year`, true, Math.floor,', ['C-12', 'D-1']),
 "K13": ("a stream's end goes up", None, 'end year`, true, Math.floor,', 'end year`, true, Math.ceil,', ['C-12', 'D-1']),
 "K14": ("a claim age in the plan's text not checked", None, 'if (sources[k] && sources[k].planned) _clampField(', 'if (false) _clampField(', ['C-14']),
 "K15": ('a holding with no class always stocks', None, 'return [1, 2, 3, 4].includes(b) ? b : t ? t.bucket : 3;', 'return [1, 2, 3, 4].includes(b) ? b : 3;', ['E-1', 'D-1']),
 "K16": ('a missing class filled without a word', None, 'if (!had) _adj.push(`Holding', 'if (false) _adj.push(`Holding', ['E-1', 'D-1']),
 "K17": ('shares all zero left at zero', None, 'if (_t > 0 && (_none || _short)) {', 'if (_t > 0 && _short) {', ['E-2', 'E-3', 'D-1']),
 "K18": ('a plan restored without its unclassed holding left as it is', None, 'if (_t > 0 && (_none || _short)) {', 'if (_t > 0 && _none) {', ['E-5']),
 "K19": ('money to come earns nothing again', None, 'if (!P || !(Number(P.household) > 0 || moneyToCome(P)) ||', 'if (!P || !(Number(P.household) > 0) ||', ['E-6', 'E-7', 'E-8']),
 "K20": ("a single plan's spouse counted as money to come", None, '(P && P.single ? 0 : n("spouseBMonthly"))', 'n("spouseBMonthly")', ['E-8']),
 "K21": ('cash from a home move not counted', None, ' + Math.max(0, Number(P && P.homeMoveCash) || 0) > 0;', ' > 0;', ['E-8']),
 "K22": ("My Data opens an old plan's own shares at 60/40 again", None, 'const _nhm = _ownShares ? {', 'const _nhm = false ? {', ['F-23', 'F-24']),
 "K23": ('hedges dropped in silence', None, '_ownShares && _pct(4) > 0 ? ` This plan', 'false ? ` This plan', ['F-24']),
 "K24": ('My Data does not ask for the mix of money to come', None, '(otherTotal > 0 || moneyToCome({', '(otherTotal > 0 || false && moneyToCome({', ['F-25']),
 "K25": ('the tabs drawn for a plan that ends early', None, 'const activeTab = endsEarly(retireYear) && !OPEN_TABS.includes(tabChosen) ? "" : tabChosen;', 'const activeTab = tabChosen;', ['F-1', 'F-4']),
 "K26": ('one projecting tab left open', None, 'const OPEN_TABS = ["mydata", "expenses",', 'const OPEN_TABS = ["mydata", "taxes", "expenses",', ['F-1']),
 "K27": ('My Data closed too', None, 'const OPEN_TABS = ["mydata", "expenses",', 'const OPEN_TABS = ["expenses",', ['F-1', 'F-4']),
 "K28": ("the planned year read instead of the selected one", None, 'const activeTab = endsEarly(retireYear)', 'const activeTab = endsEarly(PLAN_TIMELINE.targetRetireYear)', ['F-1']),
 "K29": ('a plan already over still projected', None, 'planEnds < Math.max(y, PLAN_TIMELINE.asOfYear + 1);', 'planEnds < y;', ['F-1']),
 "K30": ('a couple measured by the first person alone', None, 'Math.max(tl.dobA.year + tl.lifeExpA, tl.single ? 0 : tl.dobB.year + tl.lifeExpB);', 'tl.dobA.year + tl.lifeExpA;', ['F-26']),
 "K31": ('a success rate in the heading of a plan that ends early', None, 'const current = endsEarly(retireYear) ? undefined : simData[retireYear];', 'const current = simData[retireYear];', ['F-2']),
 "K32": ('Ask AI given a year the plan does not reach', None, '.filter(([yr]) => !endsEarly(Number(yr)))', '', ['F-7']),
 "K33": ('$NaNM back on a date already past (D-104)', None, 'const medianAtRetire = rq + 1 < 0 ? null : ', 'const medianAtRetire = ', ['F-8', 'F-9']),
 "K34": ('NEXT lets a blank birth year through', None, 'const needs = step === 0 ? people', 'const needs = step === 9 ? people', ['F-11', 'F-15']),
 "K35": ('NEXT lets a blank plan-to age through', None, ': step === 1 ? people.map(', ': step === 8 ? people.map(', ['F-12', 'F-15']),
 "K36": ('a plan-to age already past let through', None, ': birthYr(b) + planTo(a) <= yr ?', ': false ?', ['F-12']),
 "K37": ("the spouse's box not looked at", None, '...(single ? [] : [[nB || "Your spouse", byB, leB]])', '', ['F-11', 'F-12']),
 "K38": ('the Review line without the ages', None, ' & ${nB || "spouse"} (born ${birthYr(byB)}, to age ${planTo(leB)})`', ' & ${nB || "spouse"}`', ['F-13']),
 "K39": ('an age already passed not pointed out', None, '.filter(g => g.at < _tl.asOfYear && g.box === g.le)', '.filter(g => false)', ['F-17']),
 "K40": ("every plan's shares worked out again", None, 'if (_t > 0 && (_none || _short)) {', 'if (_t > 0) {', ['G-1']),
 "K41": ('a sentence changed on the IRMAA tab', None, 'means within $15K. The Roth', 'means within $15K! The Roth', ['H-1']),
 "K42": ('the manual says 50 to 120 again', None, 'and life expectancy to 120 at most.', 'and life expectancy to 50–120.', ['I-2']),
 "K43": ("the built page's date in UTC", "page", None, None, ['P-1']),
}
_m = re.search(r"return`\$\{(\w+)\.getFullYear\(\)\}-\$\{String\(\1\.getMonth\(\)\+1\)\.padStart\(2,\"0\"\)\}-\$\{String\(\1\.getDate\(\)\)\.padStart\(2,\"0\"\)\}`", PORIG)
if not _m: sys.exit("the built page's date helper was not found")
M["K43"] = (M["K43"][0], "page", _m.group(0), f"return {_m.group(1)}.toISOString().slice(0,10)", M["K43"][4])
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM, PAGE); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v668"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v668.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v668.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, where, old, new, want = M[label]; f, orig = (PAGE, PORIG) if where == "page" else (SRC, ORIG)
    try:
        if old is not None:
            if orig.count(old) != 1: return f"{label} TARGET occurs {orig.count(old)}x (must be 1) — control INVALID"
            open(f, "w", encoding="utf-8").write(orig.replace(old, new))
            if where != "page": build()
        r = subprocess.run(["node", "t131_plan_facts.mjs", "v668"], cwd=QA, capture_output=True, timeout=1500,
                           env={**os.environ, **({"T131_SECTIONS": ",".join(sorted({w[0] for w in want}))} if want else {})})   # only the sections the control names
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t131 SUITE \(v668\): (\d+) passed, (\d+) failed", out)
        if label == "C0": return f"C0 {'OK' if r.returncode == 0 and tally and tally.group(2) == '0' else 'BAD'} unmutated: {tally.group(0) if tally else 'no tally'}"
        if not tally: return f"{label} CRASHED — {desc}: {r.stderr.decode('utf-8', 'replace')[-300:]}"
        got = [cid(l) or l.strip()[:60] for l in out.splitlines() if l.startswith("  ✗ ")]
        hit = [w for w in want if w in got]
        return f"{label} {'FIRED' if len(hit) == len(want) else ('PARTIAL' if hit else 'SILENT')} — {desc}: want {want}, red {got}"
    finally:
        if old is not None:
            open(f, "w", encoding="utf-8").write(orig)
            if where != "page": build()
labels = sys.argv[1:] or list(M.keys())
res = []
for l in labels:
    res.append(run(l)); print(res[-1], flush=True)
after = tuple(md5(p) for p in WATCH)
print("files restored:", "YES" if after == BEFORE else f"NO — {BEFORE} vs {after}")
bad = [x for x in res if not (x.startswith("C0 OK") or " FIRED " in x)]
sys.exit(1 if bad or after != BEFORE else 0)
