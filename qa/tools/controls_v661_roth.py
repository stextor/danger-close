#!/usr/bin/env python3
"""controls_v661_roth.py — negative controls for t124 (docs/SCOPE_D68_ROTH_SPENDING.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v661.jsx (the target occurs exactly once), rebuilds qa/app_v661.mjs and qa/dom_v661.cjs as mk_runfolder.sh builds them, runs
  t124 on the v661 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v660 -> v661 run folder:  python3 qa/tools/controls_v661_roth.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v661.jsx"); MOD = os.path.join(QA, "app_v661.mjs"); DOM = os.path.join(QA, "dom_v661.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t124_roth_spending.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v660.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v660 -> v661 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
_i = ORIG.find("<li><strong>The Roth comparison spends your money (v6.61).</strong>")
NOTE_LI = ORIG[_i:ORIG.find("</li>", _i) + 5] if _i >= 0 else "<missing>"
# label: (what, unused, old, new, checks that must go red)
M = {
 "C0": ("unmutated", None, None, None, []),
 "K1": ("the strategies spend nothing", None, "const need = Math.max(0, (SPEND[yr] || 0) - _inc)", "const need = 0 * Math.max(0, (SPEND[yr] || 0) - _inc)", ["A-1", "A-7", "B-1", "B-4", "D-4"]),
 "K2": ("the whole RMD saved, as through v6.60", None, "_spentA = fromRmd * rmdA / rmd; _spentB = fromRmd - _spentA; }", "_spentA = 0; _spentB = 0; }", ["A-3", "B-2", "B-4"]),
 "K3": ("the RMD does not pay for spending", None, "fromRmd = Math.min(rmd, need);", "fromRmd = 0;", ["A-2"]),
 "K4": ("the sale's gain left out", None, "taxBal -= fromTaxable; div_y += gain;", "taxBal -= fromTaxable;", ["A-2", "B-4"]),
 "K5": ("the basis stays behind", None, "gain = _rg.gain; taxBasisA = _rg.basis; taxBal -= fromTaxable;", "gain = _rg.gain; taxBal -= fromTaxable;", ["B-4"]),
 "K6": ("all Traditional before Roth", None, "fromTrad = _pT + _pR > 0 ? _pay * _pT / (_pT + _pR) : 0", "fromTrad = Math.min(_pay, _pT)", ["A-1", "A-2", "A-7"]),
 "K7": ("the split ignores the RMD already due", None, "const _pA = Math.max(0, tradA - rmdA), _pB = Math.max(0, tradB - rmdB), _pT = _pA + _pB, _pR = Math.max(0, rothA + rothB);", "const _pA = tradA, _pB = tradB, _pT = _pA + _pB, _pR = Math.max(0, rothA + rothB);", ["A-2"]),
 "K8": ("the draw taxed but not taken", None, "          tradA -= _drawA; tradB -= _dB;\n", "", ["A-1", "A-5", "A-7", "B-2"]),
 "K9": ("the draw taken but not taxed", None, "        draw_y = fromTrad;\n", "", ["A-1", "A-7", "B-4"]),
 "K10": ("the Roth part not taken", None, "if (fromRoth > 0) { const _k = Math.max(0, 1 - fromRoth / _pR);", "if (false) { const _k = Math.max(0, 1 - fromRoth / _pR);", ["A-1", "A-7", "B-2"]),
 "K11": ("the annuity share not re-taken", None, "          _annShA = tradA > 0 ? Math.min(1, _nA / tradA) : 0; _annShB = tradB > 0 ? Math.min(1, _nB / tradB) : 0;\n        }", "        }", ["A-5b"]),
 "K12": ("the draw all taken from spouse A", None, "_drawA = fromTrad * _pA / _pT;", "_drawA = Math.min(fromTrad, _pA);", ["A-5"]),
 "K13": ("unmet spending not recorded", None, "        _unpaid(left - _pay, yr);\n", "", ["A-4", "D-4"]),
 "K14": ("unpaid tax not recorded", None, "        if (SPEND) _unpaid(_fromTrad(due), yr);", "        if (SPEND) _fromTrad(due);", ["A-4"]),
 "K15": ("the lost subsidy dropped when the account is empty", None, "            if (_rest > 0) {\n              const _rp", "            if (false) {\n              const _rp", ["B-2", "B-4"]),
 "K16": ("other income not counted against the need", None, "spouseBWorkTaper(yr, P.retireYr) + streamsMonthlyAt(yr, _kY(yr)) * 12;\n        const need", "spouseBWorkTaper(yr, P.retireYr);\n        const need", ["B-1"]),
 "K17": ("the built-in wages not counted", None, "const _inc = ss + pen + spouseBWorkTaper(yr, P.retireYr) +", "const _inc = ss + pen +", ["B-1"]),
 "K18": ("a couple's spending after the first death", None, "tableYearExpense(y, death1) * planDollarFactor(y, tl.asOfYear)", "tableYearExpense(y) * planDollarFactor(y, tl.asOfYear)", ["B-1"]),
 "K19": ("spending in today's dollars", None, "tableYearExpense(y, death1) * planDollarFactor(y, tl.asOfYear)", "tableYearExpense(y, death1)", ["B-1"]),
 "K20": ("a strategy that runs out ranks by its estate", None, "if (ao !== bo) return ao ? 1 : -1;", "", ["D-1"]),
 "K21": ("two that run out rank by year", None, "if (ao) return a.unpaidToday - b.unpaidToday;", "if (ao) return b.outYr - a.outYr;", ["D-2"]),
 "K22": ("a tie reorders", None, "return better(x, y) ? -1 : better(y, x) ? 1 : 0;", "return better(x, y) ? -1 : 1;", ["D-3"]),
 "K23": ("one builder passes no spending", None, "                  taxYieldPct: taxYield, currentConv: rothAmount,\n                  spendByYr: rothSpendByYr(retireYear),   // v6.61 (D-68, EA-1 (a)): each strategy pays the household's spending from its own accounts\n                };\n                const res", "                  taxYieldPct: taxYield, currentConv: rothAmount,\n                };\n                const res", ["E-1", "F-8"]),
 "K24": ("the scenario applied after the grid", None, "  applyScenarioProbs(PROB_PRESETS[scenarioPreset].probs);\n  const rothSolve", "  const rothSolve", ["E-2", "F-1"]),
 "K25": ("the ACA law not a trigger", None, "scenarioPreset, acaRegime, ssCut]);", "scenarioPreset, ssCut]);", ["E-2", "F-4"]),
 "K26": ("the Social Security cut not a trigger", None, "scenarioPreset, acaRegime, ssCut]);", "scenarioPreset, acaRegime]);", ["E-2", "F-7"]),
 "K27": ("the harness path changed", None, "let draw_y = SPEND ? 0 : Math.max(0, DRAW[yr] || 0), _drawA = 0;", "let draw_y = SPEND ? 0 : Math.max(0, DRAW[yr] || 0) * .99, _drawA = 0;", ["E-3"]),
 "K28": ("an unrelated engine changed", None, "const rfRate = 0.04;", "const rfRate = 0.03;", ["E-4"]),
 "K29": ("the table prints a $0 estate", None, "ci === (_hasAca ? 6 : 5) ? (r.outYr != null ?", "ci === (_hasAca ? 6 : 5) ? (false ?", ["F-8"]),
 "K30": ("the summary claims a largest estate when all run out", None, "{best.outYr != null\n", "{false\n", ["F-9"]),
 "K31": ("the break-even card ignores running out", None, "const beShort = _beOut < Infinity &&", "const beShort = false && _beOut < Infinity &&", ["F-10"]),
 "K32": ("the grid card prints a dollar gap", None, "row.outYr != null || best.outYr != null) return \"\";", "false) return \"\";", ["F-10"]),
 "K33": ("the old sentence back on the tab", None, "each one pays for your spending from its own accounts (the year's", "it taxes your spending from Traditional without taking it out of the balance (the year's", ["F-11"]),
 "K34": ("the growth printed rounded", None, "cell at a fixed {BASE_GROWTH * 100}% growth", "cell at a fixed {Math.round(BASE_GROWTH * 100)}% growth", ["F-11"]),
 "K38": ("a spent RMD pays the tax too", None, "const a = Math.max(0, tradA - _spentA), b = Math.max(0, tradB - _spentB), t", "const a = tradA, b = tradB, t", ["A-4b", "B-2"]),
 "K39": ("a conversion credited in full after paying its tax", None, "        convA = cA; convB = cB; rmdA = oA;", "        rmdA = oA;", ["A-4c"]),
 "K40": ("income above spending does not cover a bill", None, "const u = Math.min(_spare, Math.max(0, x0))", "const u = Math.min(0, Math.max(0, x0))", ["A-6b"]),
 "K35": ("§13's note removed", None, NOTE_LI, "", ["F-12"]),
 "K36": ("the slider's rank on the plain score", None, "ranked.filter(r => rothRowOrder(r, currentRow, obj.score, obj.better) < 0).length + 1 : null;", "ranked.filter(r => obj.better(obj.score(r), obj.score(currentRow))).length + 1 : null;", ["F-8b"]),
  "K37": ("another tab changed", None, "CHECK THE NUMBERS THIS PLAN RESTS ON", "CHECK THE NUMBERS THIS PLAN RESTS UPON", ["F-14"]),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v661"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v661.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v661.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, c, old, new, want = M[label]
    try:
        if old is not None:
            i, j = 0, len(ORIG); part = ORIG
            if part.count(old) != 1: return f"{label} TARGET occurs {part.count(old)}x (must be 1) — control INVALID"
            open(SRC, "w", encoding="utf-8").write(ORIG[:i] + part.replace(old, new) + ORIG[j:]); build()
        r = subprocess.run(["node", "t124_roth_spending.mjs", "v661"], cwd=QA, capture_output=True, timeout=1500,
                           env={**os.environ, **({"T124_SECTIONS": ",".join(sorted({w[0] for w in want}))} if want else {})})   # only the sections the control names
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t124 SUITE \(v661\): (\d+) passed, (\d+) failed", out)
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
