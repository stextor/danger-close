#!/usr/bin/env python3
"""controls_v671_first_year.py — negative controls for t134 (docs/SCOPE_D106_FIRST_YEAR.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v671.jsx (the target occurs exactly once), rebuilds qa/app_v671.mjs and qa/dom_v671.cjs as mk_runfolder.sh builds them, runs
  t134 on the v671 leg, then RESTORES the files and hash-checks them. P1-P4 mutate the built page instead, and I1 METHODOLOGY.md.
Run from the ROOT of a COPY of a v670 -> v671 run folder:  python3 qa/tools/controls_v671_first_year.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v671.jsx"); MOD = os.path.join(QA, "app_v671.mjs"); DOM = os.path.join(QA, "dom_v671.cjs"); PAGE = os.path.join(ROOT, "index.html"); METH = os.path.join(QA, "METHODOLOGY.md") if os.path.exists(os.path.join(QA, "METHODOLOGY.md")) else os.path.join(ROOT, "METHODOLOGY.md")
for p in (SRC, MOD, DOM, os.path.join(QA, "t134_first_year.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v670.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v670 -> v671 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
M = {   # name: (what is wrong, old text, new text, the checks that must turn red, the sections to run)
 "C0": ("unmutated", None, None, [], "A,B,C,D,E,F,G,H,W,P,I"),
 # the part of the year, and the step
 "K1": ("the first year is counted whole again", "  if (!tl || startYr !== tl.asOfYear || !(mo > 1)) return { share: 1, mo: 1, step: 1 };", "  return { share: 1, mo: 1, step: 1 };", ["A-0", "A-1", "B-1", "B-3", "C-1", "E-1", "E-4"], "A,B,C,E"),
 "K2": ("the plan's own month is left out", "  const share = (13 - mo) / 12;\n  return { share, mo,", "  const share = (12 - mo) / 12;\n  return { share, mo,", ["A-0", "A-1"], "A"),
 "K3": ("a plan dated in February counts the whole year", "|| !(mo > 1)) return", "|| !(mo > 2)) return", ["A-0"], "A"),
 "K4": ("…and one still to retire", "startYr !== tl.asOfYear || !(mo > 1)", "!(mo > 1)", ["A-0", "G-1"], "A,G"),
 "K5": ("January has no price step", "step: Math.pow(planDollarFactor(startYr + 1, startYr), 1 - share) };", "step: 1 };", ["A-0", "A-3", "A-8", "B-1", "B-3"], "A,B"),
 "K6": ("…a whole year's inflation instead", "step: Math.pow(planDollarFactor(startYr + 1, startYr), 1 - share) };", "step: planDollarFactor(startYr + 1, startYr) };", ["A-0", "A-3"], "A"),
 # the Withdrawal schedule
 "K7": ("the Withdrawal schedule: the year's return is worked on the months' spending", "const _from = _share < 1 ? _fy.mo : 1;", "const _from = _fy.share < 1 && yr === _startYr ? _fy.mo : 1;", ["D-1", "A-8b"], "A,D"),
 "K8": ("…the second run starts where the first ended", "else if (_share < 1) ({ b1, b2, b3, b4, taxable, taxOrd, taxRmdA, taxRmdB, taxGainPool, gainBasis, tradFrac, rothFrac, _fracB } = _fyOpen);", "else if (_share < 1) ({ taxOrd, taxRmdA, taxRmdB, taxGainPool, gainBasis, tradFrac, rothFrac, _fracB } = _fyOpen);", ["A-2", "B-1"], "A,B"),
 "K9": ("…no step on the holdings", "              b1 *= _st; b2 *= _st; b3 *= _st; b4 *= _st; taxable *= _st;", "              taxable *= _st;", ["A-3", "B-1"], "A,B"),
 "K10": ("…the step is booked as cost", "taxRmdB *= _st; taxGainPool *= _st;", "taxRmdB *= _st; taxGainPool *= _st; gainBasis *= _st;", ["A-3b"], "A"),
 "K11": ("…all twelve months of spending", "const exp_y = annualExpense(yr, _from);", "const exp_y = annualExpense(yr);", ["A-1", "C-1"], "A,C"),
 "K12": ("…a one-time cost already paid", "    once += getOneTimeExpenses(d);\n  }\n  return monthly", "    once += getOneTimeExpenses(d);\n  }\n  for (let m = 1; m < fromMo; m++) once += getOneTimeExpenses(`${yr}-${String(m).padStart(2, \"0\")}`);\n  return monthly", ["A-1", "C-1"], "A,C"),
 "K13": ("…all twelve months of Social Security", "paidMonths = (yr, startYr, startMo, from = 1) => yr > startYr ? 13 - from :", "paidMonths = (yr, startYr, startMo, from = 1) => yr > startYr ? 12 :", ["A-1", "A-9"], "A"),
 "K14": ("…a claim inside the year, from January", "Math.max(0, 13 - Math.max(startMo, from)) : 0;", "Math.max(0, 13 - from) : 0;", ["A-11"], "A"),
 "K15": ("…all twelve months of the pension", "const pen_y = annualPen(yr) * penCola(_wInflator(yr)) * _share;", "const pen_y = annualPen(yr) * penCola(_wInflator(yr));", ["A-1"], "A"),
 "K16": ("…the whole required withdrawal", "rmdBaseA / rmdDivisor(ageA) * _share : 0;", "rmdBaseA / rmdDivisor(ageA) : 0;", ["A-7"], "A"),
 "K17": ("…taken from the holdings whole", "const _divA = rmdDivisor(ageA) / _share,", "const _divA = rmdDivisor(ageA),", ["A-8"], "A"),
 "K18": ("…the whole conversion", "const _convAmt = _share < 1 ? _fyRet.conv_y * _share :", "const _convAmt = _share < 1 ? _fyRet.conv_y :", ["A-1", "A-4"], "A"),
 "K19": ("…a whole year's growth on stocks", "b3 *= forPart(1 + growth.b3, _share);", "b3 *= 1 + growth.b3;", ["A-2", "B-1"], "A,B"),
 "K20": ("…and on the first pool", "const _gT = forPart(1 + growth.tax, _share);", "const _gT = 1 + growth.tax;", ["A-2"], "A"),
 "K21": ("…the row shows the months' own bracket and MAGI", "bracket: _ret ? _ret.bracket : bracket, magi: _ret ? _ret.magi : magi,", "bracket, magi,", ["A-5", "D-1"], "A,D"),
 "K22": ("…the average withdrawal rate counts the part year", "const _fullYrs = _fy.share < 1 && schedule.length > 1 ? schedule.slice(1) : schedule;", "const _fullYrs = schedule;", ["A-6"], "A"),
 "K23": ("a held year: the months left against the whole year's limit", "}, _counted, _acaF.limit * _share);", "}, _counted, _acaF.limit);", ["F-2"], "F"),
 # the bridge, Taxes and IRMAA
 "K24": ("the bridge hands on the months' draw as the year's", "    const y = r.part ? r.part.ret : r;", "    const y = r;", ["D-1"], "D"),
 "K25": ("…and not what is still to be drawn", "    if (r.part) leftByYr = { [r.yr]: r.ordDraw_y || 0 };", "    if (r.part) leftByYr = { [r.yr]: r.part.ret.ordDraw_y || 0 };", ["A-8b"], "A"),
 "K26": ("the Taxes tab: the whole withdrawal leaves", "(_share === 1 ? _postA : Math.max(0, tradA - rmdA * _share)) - _outA), _pB = Math.max(0, (_share === 1 ? _postB : Math.max(0, tradB - rmdB * _share)) - _outB);\n      _annShareA = _pA > 0 ? Math.min(1, _nA / _pA) : 0; _annShareB = _pB > 0 ? Math.min(1, _nB / _pB) : 0;\n      tradA = _pA * forPart(1 + tradGrowth", "_postA - _outA), _pB = Math.max(0, _postB - _outB);\n      _annShareA = _pA > 0 ? Math.min(1, _nA / _pA) : 0; _annShareB = _pB > 0 ? Math.min(1, _nB / _pB) : 0;\n      tradA = _pA * forPart(1 + tradGrowth", ["A-8"], "A"),
 "K27": ("…a whole year's growth", "tradA = _pA * forPart(1 + tradGrowth, _share); tradB = _pB * forPart(1 + tradGrowth, _share); }", "tradA = _pA * (1 + tradGrowth); tradB = _pB * (1 + tradGrowth); }", ["A-8"], "A"),
 "K28": ("the IRMAA tab: a whole year's growth", "tradA = _pA * forPart(1.045, _share); tradB = _pB * forPart(1.045, _share); }", "tradA = _pA * 1.045; tradB = _pB * 1.045; }", ["A-8"], "A"),
 "K29": ("the Taxes page passes two series by name", "computeTaxPlan({ retireYear, rothAmount, qcdAnnual, taxYield, ..._bridge });", "computeTaxPlan({ retireYear, rothAmount, qcdAnnual, taxYield, gainByYr: _bridge.gainByYr, ordDrawByYr: _bridge.ordDrawByYr });", ["G-5"], "G"),
 "K30": ("What Breaks' average counts the part year as a year", "    const q = firstYearPart(y).share;", "    const q = 1;", ["A-10"], "A"),
 "K31": ("the room under the line is capped at the months' conversion", "const yearConvOf = r => r.part ? r.part.ret.conv_y : r.conv_y;", "const yearConvOf = r => r.conv_y;", ["D-1", "D-2"], "D"),
 # the Roth comparison
 "K32": ("the Roth comparison is not told of the first year", "  return { firstMo: mo, firstSpend:", "  return { firstSpend:", ["A-9", "A-12", "B-2"], "A,B"),
 "K33": ("…pays the whole year's tax", "Y = _left.year, M = _left.months, mix = (m, y, end) => Math.max(0, m + (end - y) * _q);", "Y = _left.year, M = _left.months, mix = (m, y, end) => Math.max(0, m + (end - y));", ["A-9"], "A"),
 "K34": ("…grows a whole year", "const _gA = forPart(1 + GROWTH, _part ? _part.share : 1);", "const _gA = 1 + GROWTH;", ["A-9"], "A"),
 "K35": ("…has no step", "if (_fy && yr === _startYr + 1) { tradA *= _fy.step;", "if (false) { tradA *= _fy.step;", ["B-2"], "B"),
 "K36": ("…loses the withdrawal it did not spend", "        const _k = Math.max(0, (rmdA + rmdB) * _q - _left.paid.fromRmd);", "        const _k = 0;", ["A-9"], "A"),
 "K37": ("…runs out on the whole year's bill", "outYr = M.outYr !== null ? M.outYr : _owed > 1 ? yr : null;", "outYr = outYr !== null ? outYr : M.outYr;", ["A-12"], "A"),
 "K38": ("…one of its three uses on the page is not told", "                  spendByYr: rothSpendByYr(retireYear), ...rothFirstYear(retireYear),   // v6.61 (D-68, EA-1 (a)): each strategy pays the household's spending from its own accounts\n                };\n                const res", "                  spendByYr: rothSpendByYr(retireYear),\n                };\n                const res", ["G-5"], "G"),
 # Backtest and What Breaks
 "K39": ("Backtest cuts a year of history to the months left", "const _histLater = Math.max(0, stressStartYear(retireYear) - _retireYr);", "const _histLater = 0;", ["E-1", "E-2", "E-3", "E-4"], "E"),
 "K40": ("…spends the whole year", "tableYearExpense(_retireYr + planYrIdx, Infinity, planYrIdx === 0 ? startPart.mo : 1) / 12;", "tableYearExpense(_retireYr + planYrIdx) / 12;", ["C-1", "E-1"], "C,E"),
 "K41": ("…grows the months left for a year", "bal = bal * forPart(1 + portReturn, _q);", "bal = bal * (1 + portReturn);", ["E-1"], "E"),
 "K42": ("What Breaks: a crash year is cut to the months left", "_crash0 = Math.max(0, stressStartYear(retireYear) - _retireYr);", "_crash0 = 0;", ["E-5", "E-7"], "E"),
 "K43": ("…the first year's spending is whole", "tableYearExpense(_retireYr + k, _deathYr1W, k === 0 ? startPart.mo : 1) / 12;", "tableYearExpense(_retireYr + k, _deathYr1W) / 12;", ["C-1", "E-6"], "C,E"),
 # the page
 "K44": ("the lines still say the year is counted whole", "left = `, and counts only the months left of ${start}`", "left = `, and counts the whole of ${start}`", ["H-1", "H-8b"], "H"),
 "K45": ("one tab's line does not say its own part", 'const t = projStartNote(retireYear, PLAN_TIMELINE, tab);', 'const t = projStartNote(retireYear, PLAN_TIMELINE);', ["H-1"], "H"),
 "K46": ("the Withdrawal row does not say its months", "{r.part ? <span>{r.yr}<div", "{false ? <span>{r.yr}<div", ["H-2"], "H"),
 "K47": ("January's step is not explained", "{startPart.mo > 1 && <span data-dc-price-step>", "{false && <span data-dc-price-step>", ["H-3"], "H"),
 "K48": ("the Income tab counts from January", "          const retireYM = startYM;", "          const retireYM = startYear * 12 + 1;", ["H-4", "H-6"], "H"),
 "K49": ("the Grade tab counts from January", "                const _retMo = startYM;", "                const _retMo = startYear * 12 + 1;", ["H-5"], "H"),
 "K50": ("the Social Security tab counts from January", "for (let mo = yr === startYear ? startPart.mo : 1; mo <= 12; mo++)", "for (let mo = 1; mo <= 12; mo++)", ["H-7"], "H"),
 "K51": ("the Exit Plan says January", "date.year * 12 + (date.month || 1) > startYM ? ` — the model draws what is left of the gap, from ${startPart.mo > 1 ? fmtMonthYear(startYear, startPart.mo) :", "date.year * 12 + (date.month || 1) > startYM ? ` — the model draws what is left of the gap, from ${false ? fmtMonthYear(startYear, startPart.mo) :", ["H-6"], "H"),
 "K52": ("a word changes for every plan", '{isRetired ? "Retired" : "Target"}: {retireYear}', '{isRetired ? "Retired already" : "Planned"}: {retireYear}', ["H-9"], "W"),
 "K53": ("a sentence loses its space again", "% of taxable income`}).{\" \"}\n                  {FILING} brackets", "% of taxable income`}).\n                  {FILING} brackets", ["G-4", "H-10"], "G,W"),
 "K54": ("a Monte Carlo function changes", "function mcTaxForYear(sched, yr) {", "function mcTaxForYear(sched, yr) { void 0;", ["G-3"], "G"),
 "K55": ("the Field Manual does not say it", "it takes the months gone to have gone as the plan says.", "it guesses.", ["I-1"], "I"),
 # the built page, and METHODOLOGY
 "P1": ("a formula a phone cannot break", "(502.40 + 96.40) × 12", "(502.40+96.40)×12", ["P-1"], "P"),
 "P2": ("the page is wider than a phone", "</head>", "<style>body{min-width:1400px}</style></head>", ["P-1", "P-2"], "P"),
 "P3": ("the months run out of their cell", "</head>", "<style>[data-dc-part-year]{font-size:22px !important;width:200px}</style></head>", ["P-3"], "P"),
 "P4": ("the lines run off the page", "</head>", "<style>[data-dc-start-note]{position:relative;left:2000px}</style></head>", ["P-4"], "P"),
 "I1": ("METHODOLOGY has no such section", "## The first year, by the month (v6.71)", "## The first year", ["I-2"], "I"),
}
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
FILES = [SRC, MOD, os.path.join(QA, "app_v671.jsx"), DOM, PAGE, METH]   # the .jsx copy too: t134 lifts Backtest and What Breaks out of it
START = {p: md5(p) for p in FILES}; SAVED = {p: open(p, "rb").read() for p in FILES}
def restore():
    for p, b in SAVED.items(): open(p, "wb").write(b)
def build():
    subprocess.run(["./qa/mk_testable.sh", "v671"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v671.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic", "--outfile=qa/dom_v671.cjs", "--log-level=error"], cwd=ROOT, check=True, capture_output=True)
want = sys.argv[1:] or list(M); good = 0; done = 0
for k in want:
    what, old, new, checks, sections = M[k]; done += 1
    try:
        if old is not None:
            f = PAGE if k[0] == "P" else METH if k[0] == "I" else SRC; t = open(f, encoding="utf-8").read(); n = t.count(old)
            if n < 1 or (n != 1 and k[0] != "P"): print(f"  ✗ {k} {what}: its target occurs {n} times, not once"); continue
            open(f, "w", encoding="utf-8").write(t.replace(old, new) if k[0] != "P" else new.join(t.rsplit(old, 1)))   # the page: its own closing tag is the last one
            if f == SRC: build()
        r = subprocess.run(["node", "t134_first_year.mjs", "v671"], cwd=QA, capture_output=True, text=True, timeout=2400, env={**os.environ, "T134_SECTIONS": sections})
    finally: restore()
    red = re.findall(r"✗ ([A-Z]-\d+[a-z]?)", r.stdout); tot = re.search(r"t134 SUITE \(v671\): (\d+) passed, (\d+) failed", r.stdout)
    ok = bool(tot) and ((not checks and tot.group(2) == "0" and not red) or (bool(checks) and all(c in red for c in checks)))
    good += ok; print(f"  {'✓' if ok else '✗'} {k} {what}: {'silent' if not red else 'red ' + ' '.join(red)}{'' if ok else ' — expected ' + (' '.join(checks) or 'silence') + ('' if tot else ' (the suite did not finish)')}", flush=True)
same = all(md5(p) == h for p, h in START.items())
print(f"controls_v671_first_year: {good} of {done} as expected; files restored: {'YES' if same else 'NO'}"); sys.exit(0 if good == done and same else 1)
