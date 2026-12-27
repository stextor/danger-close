#!/usr/bin/env python3
"""controls_v666_table.py — negative controls for t129 (docs/SCOPE_INCOME_VIEW.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v666.jsx (the target occurs exactly once), rebuilds qa/app_v666.mjs and qa/dom_v666.cjs as mk_runfolder.sh builds them, runs
  t129 on the v666 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v665 -> v666 run folder:  python3 qa/tools/controls_v666_table.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v666.jsx"); MOD = os.path.join(QA, "app_v666.mjs"); DOM = os.path.join(QA, "dom_v666.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t129_roth_table.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v665.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v665 -> v666 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
# label: (what, unused, old, new, checks that must go red)
M = {
 "C0": ('unmutated', None, None, None, []),
 "K1": ("the plan's spending left out again", None, 'computeTaxPlan({ retireYear, rothAmount, qcdAnnual, taxYield, ...W }).rows };', 'computeTaxPlan({ retireYear, rothAmount, qcdAnnual, taxYield, ...W, ordDrawByYr: {} }).rows };', ['A-3', 'B-1', 'G-1', 'G-2']),
 "K2": ('realized gains left out', None, 'computeTaxPlan({ retireYear, rothAmount, qcdAnnual, taxYield, ...W }).rows };', 'computeTaxPlan({ retireYear, rothAmount, qcdAnnual, taxYield, ...W, gainByYr: {} }).rows };', ['A-3', 'B-1']),
 "K3": ('the QCD ignored', None, 'computeTaxPlan({ retireYear, rothAmount, qcdAnnual, taxYield, ...W }).rows };', 'computeTaxPlan({ retireYear, rothAmount, qcdAnnual: 0, taxYield, ...W }).rows };', ['B-1']),
 "K4": ('the surcharge read a year out', None, 'const c = at(irmaa, r.yr), w =', 'const c = at(irmaa, r.yr + 1), w =', ['B-1', 'G-1']),
 "K5": ('a surcharge shown with nobody on Medicare', None, 'irmaaRisk: c.surchargeAnnual > 0,', 'irmaaRisk: c.tier > 0,', ['B-1']),
 "K6": ("the two spouses' withdrawals swapped", None, 'return r ? (who === "A" ? r.rmdA_y : r.rmdB_y) : null;', 'return r ? (who === "B" ? r.rmdA_y : r.rmdB_y) : null;', ['C-1', 'C-3']),
 "K7": ('the no-conversion card read with the conversions', None, 'noConv: pick(off.tax) };', 'noConv: pick(on.tax) };', ['C-1', 'C-3', 'G-4']),
 "K8": ('the tax column leaves out capital-gains tax', None, 'const fed = r => r.fedTax + r.capGainsTax + r.niit_y + r.amt_y;', 'const fed = r => r.fedTax + r.niit_y + r.amt_y;', ['A-3', 'B-1', 'G-3']),
 "K9": ('the rate taken from the Withdrawal tab', None, 'marginalRate: r.bracket / 100,', 'marginalRate: w.bracket / 100,', ['B-1']),
 "K10": ('the balance without the money under Other accounts', None, 'tradBal: w.tradBal_y,', 'tradBal: w.tradNotional,', ['B-1']),
 "K11": ("the engine's Traditional balance forgets Other accounts", None, 'tradBal_y: tradNotional_eoy + taxOrd,', 'tradBal_y: tradNotional_eoy,', ['D-1', 'D-4']),
 "K12": ("the engine's Roth balance counts after-tax money", None, 'Math.max(0, taxable - taxOrd - taxGainPool),', 'Math.max(0, taxable - taxOrd),', ['D-1']),
 "K13": ('a spouse who has died still has a card', None, 'yr >= lifeEnd[who];', 'false && yr >= lifeEnd[who];', ['C-4']),
 "K14": ('a plan that starts late does not say so', None, 'late: yr > first,', 'late: false,', ['C-6']),
 "K15": ("the table stops at the earlier spouse's last year", None, 'on.tax.filter(r => r.yr <= tl.rothLadderEnd)', 'on.tax.filter(r => r.yr <= Math.min(tl.rothLadderEndA, tl.rothLadderEndB))', ['B-1']),
 "K16": ("today's dollars not divided", None, 'const totalTaxToday = _sumL("tax", true)', 'const totalTaxToday = _sumL("tax")', ['G-3']),
 "K17": ('all the tax blamed on converting', None, '_taxOfConv = totalTax - _sumL("taxNoConv")', '_taxOfConv = totalTax', ['G-3']),
 "K18": ('the reduction adds the cards up', None, 't + Math.round(p.noConv) - Math.round(p.amount)', 't + Math.round(p.noConv) + Math.round(p.amount)', ['G-4']),
 "K19": ('the note on the scenario names another', None, 'at year end, in the {PROB_PRESETS[scenarioPreset].label} scenario', 'at year end, in the {PROB_PRESETS.base.label} scenario', ['G-5']),
 "K20": ('years where the tabs convert different amounts not named', None, 'return _apart.length > 0 && (', 'return false && (', ['G-10']),
 "K21": ("the calendar shows the Taxes tab's MAGI", None, 'MAGI ${(r.irmaaMagi / 1000).toFixed(0)}K', 'MAGI ${(r.magi / 1000).toFixed(0)}K', ['G-1']),
 "K22": ('the table in the base scenario whatever is chosen', None, 'rothYearTable({ retireYear, rothAmount, qcdAnnual, taxYield, scenarioPreset });', 'rothYearTable({ retireYear, rothAmount, qcdAnnual, taxYield, scenarioPreset: "base" });', ['E-5', 'G-3', 'G-10']),
 "K23": ('the page leaves out its QCD', None, 'rothYearTable({ retireYear, rothAmount, qcdAnnual, taxYield, scenarioPreset });', 'rothYearTable({ retireYear, rothAmount, qcdAnnual: 0, taxYield, scenarioPreset });', ['E-5']),
 "K24": ('the old note comes back', None, "Where the table's figures come from.</span>", "Where the table's figures come from. One term is still missing.</span>", ['E-3', 'G-5']),
 "K25": ('the tab works out Social Security again', None, '          const _sumL = (k, today) =>', '          const _again = taxableSS86(1, 2, false); const _sumL = (k, today) =>', ['E-1']),
 "K26": ("a dollar added to the Taxes tab's income", None, 'const ordinaryIncome = pen_y + work_y + otherOrd_y + rmdTax_y + conv_y + ordDraw_y;', 'const ordinaryIncome = pen_y + work_y + otherOrd_y + rmdTax_y + conv_y + ordDraw_y + 1;', ['F-1']),
 "K27": ("the comparison's engine touched", None, 'const pen = P.pen * 12;   // v6.30 (D-60): a fixed amount', 'const pen = P.pen * 12.01;   // v6.30 (D-60): a fixed amount', ['F-3']),
 "K28": ('the HSA named on a plan without one', None, '(_rsbL.othHsa || 0) > 0 ? " ROTH BAL', 'true ? " ROTH BAL', ['G-9']),
 "K29": ("the cards do not say they come before a home's cost", None, 'preRetireOneTime(retireYear) > 0 || homeMoveAtRetirement(retireYear, _tlRoth) < 0', 'false', ['G-9']),
 "K30": ("the old tag back on the later years' boxes", None, 'const tag = y < _tlRoth.asOfYear ? " · past" : "";', 'const tag = y >= _oneFrom ? " · B only" : "";', ['G-6']),
 "K31": ('a plan that converts nothing told what converting costs', None, '{totalConverted > 0 && <div data-dc-ladder-tax="conv"', '{true && <div data-dc-ladder-tax="conv"', ['G-8']),
 "K33": ('holdings of no tax type counted as Roth', None, '(_noType ? 0 : rothNotional_eoy)', 'rothNotional_eoy', ['D-4']),
 "K32": ('a sentence changed on the IRMAA tab', None, 'means within $15K. The Roth', 'means within $15K! The Roth', ['H-1']),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v666"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v666.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v666.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, c, old, new, want = M[label]
    try:
        if old is not None:
            i, j = 0, len(ORIG); part = ORIG
            if part.count(old) != 1: return f"{label} TARGET occurs {part.count(old)}x (must be 1) — control INVALID"
            open(SRC, "w", encoding="utf-8").write(ORIG[:i] + part.replace(old, new) + ORIG[j:]); build()
        r = subprocess.run(["node", "t129_roth_table.mjs", "v666"], cwd=QA, capture_output=True, timeout=1500,
                           env={**os.environ, **({"T129_SECTIONS": ",".join(sorted({w[0] for w in want}))} if want else {}), **{}})   # only the sections the control names
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t129 SUITE \(v666\): (\d+) passed, (\d+) failed", out)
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
