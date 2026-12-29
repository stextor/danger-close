#!/usr/bin/env python3
"""controls_v670_retired.py — negative controls for t133 (docs/SCOPE_D105_PAST_RETIREMENT.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v670.jsx (the target occurs exactly once), rebuilds qa/app_v670.mjs and qa/dom_v670.cjs as mk_runfolder.sh builds them, runs
  t133 on the v670 leg, then RESTORES the files and hash-checks them. P1-P4 mutate the built page instead, and I1 METHODOLOGY.md.
Run from the ROOT of a COPY of a v669 -> v670 run folder:  python3 qa/tools/controls_v670_retired.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v670.jsx"); MOD = os.path.join(QA, "app_v670.mjs"); DOM = os.path.join(QA, "dom_v670.cjs"); PAGE = os.path.join(ROOT, "index.html"); METH = os.path.join(QA, "METHODOLOGY.md") if os.path.exists(os.path.join(QA, "METHODOLOGY.md")) else os.path.join(ROOT, "METHODOLOGY.md")
for p in (SRC, MOD, DOM, os.path.join(QA, "t133_past_retirement.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v669.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v669 -> v670 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
M = {   # name: (what is wrong, old text, new text, the checks that must turn red, the sections to run)
 "C0": ("unmutated", None, None, [], "A,B,C,D,E,F,G,H,W,P,I"),
 # where a projection starts
 "K1": ("every projection starts at the retirement year again", "  return Math.max(Number(retireYr) || 0, (tl && tl.asOfYear) || 0);", "  return Number(retireYr) || 0;", ["A-2", "A-4", "A-8", "B-1", "C-1"], "A,B,C"),
 "K2": ("the Withdrawal schedule's first year", "\n          for (let yr = _startYr; yr <= _horizonYr; yr++) {", "\n          for (let yr = retireYear; yr <= _horizonYr; yr++) {", ["A-2", "A-4", "B-1", "C-1"], "A,B,C"),
 "K3": ("…its opening money, a year on", "planDollarFactor(_startYr, _tlW.asOfYear)", "planDollarFactor(_startYr + 1, _tlW.asOfYear)", ["A-1", "A-2"], "A"),
 "K4": ("…its opening money, back at the retirement year", "planDollarFactor(_startYr, _tlW.asOfYear)", "planDollarFactor(retireYear, _tlW.asOfYear)", ["A-2", "C-1"], "A,C"),
 "K5": ("the Taxes tab's first year", "th = BASE_GROWTH;\n  for (let yr = _startYr; yr <= _horizonYr", "th = BASE_GROWTH;\n  for (let yr = _retireYr; yr <= _horizonYr", ["B-1", "C-1"], "B,C"),
 "K6": ("…and its opening money", "h's inflation.\n  const _kY = yr => planDollarFactor(yr, _asOfYr);\n  const _rb = planDollarFactor(_startYr, _asOfYr)", "h's inflation.\n  const _kY = yr => planDollarFactor(yr, _asOfYr);\n  const _rb = planDollarFactor(_retireYr, _asOfYr)", ["A-2", "C-1"], "A,C"),
 "K7": ("the IRMAA tab's first year", " _merged = false;\n  for (let yr = _startYr; yr <= _horizonYr", " _merged = false;\n  for (let yr = _retireYr; yr <= _horizonYr", ["B-1", "C-1"], "B,C"),
 "K8": ("…and its opening money", "ear's dollars.\n  const _kY = yr => planDollarFactor(yr, _asOfYr);\n  const _rb = planDollarFactor(_startYr, _asOfYr)", "ear's dollars.\n  const _kY = yr => planDollarFactor(yr, _asOfYr);\n  const _rb = planDollarFactor(_retireYr, _asOfYr)", ["A-2", "C-1"], "A,C"),
 "K9": ("the Roth comparison's first year", "    for (let yr = _startYr; yr <= P.horizonYr; yr++) {", "    for (let yr = P.retireYr; yr <= P.horizonYr; yr++) {", ["B-1", "C-1"], "B,C"),
 "K10": ("…and its opening money", "planDollarFactor(_startYr, P.asOfYr)", "planDollarFactor(P.retireYr, P.asOfYr)", ["C-1"], "B,C"),
 "K11": ("the years What Breaks averages its tax over", "  for (let y = projStart(retireYear); y <= horizonYr; y++) {", "  for (let y = retireYear; y <= horizonYr; y++) {", ["B-1"], "B"),
 "K12": ("a space is lost where a sentence was split", '{" "}{stressStartYear(retireYear) === retireYear ? "Losses at the start', '{stressStartYear(retireYear) === retireYear ? "Losses at the start', ["G-4", "H-10"], "G,H,W"),
 "K13": ("the first required withdrawal, in a year gone by", "yr = Math.max(first, projStart(retireYear));", "yr = Math.max(first, retireYear);", ["C-1"], "C"),
 "K14": ("the plan's own conversion window", "  const rothLadderStart = Math.max(targetRetireYear, asOf.year);", "  const rothLadderStart = targetRetireYear;", ["B-1"], "B"),
 # money that arrived at retirement
 "K15": ("the Withdrawal schedule asks for the home move by the start year", "const _hmD = homeMoveAtRetirement(retireYear, _tlW);", "const _hmD = homeMoveAtRetirement(_startYr, _tlW);", ["D-1", "D-3"], "D"),
 "K16": ("What Breaks' tax is handed the start year", "whatBreaksAnnualTax(retireYear, _horizonYr,", "whatBreaksAnnualTax(_retireYr, _horizonYr,", ["D-3"], "D"),
 "K17": ("a home move is never counted", "  return tl && tl.asOf && mcQuarterOf(tl, { year: retireYr, month: 1 }) >= 0 ? homeMoveCash() : 0;", "  return 0;", ["D-2", "G-1"], "D,G"),
 # the Medicare years
 "K18": ("nothing stands for a year lived in retirement", "const lived = wy >= _retireYr, magi = lived ? (rows[0] ? rows[0].magi * _kY(wy) : 0)", "const lived = wy >= _retireYr, magi = lived ? 0", ["E-2", "E-3"], "A,E"),
 "K19": ("…its income is not taken back to its own year", "rows[0].magi * _kY(wy)", "rows[0].magi", ["E-1", "E-2"], "E"),
 "K20": ("…the last working years' box sets it", "const lived = wy >= _retireYr, magi = lived ?", "const lived = wy >= _retireYr, magi = lived && !workMagi() ?", ["E-7"], "E"),
 "K21": ("…a working year left blank is guessed", "const lived = wy >= _retireYr, magi = lived ?", "const lived = wy >= _retireYr, magi = lived || !workMagi() ?", ["E-6", "G-1"], "E,G"),
 "K22": ("the Roth comparison leaves them out", "(Number(P.livedMagi) || 0) * planDollarFactor(_wy, _startYr)", "0", ["E-4"], "E"),
 "K23": ("a plan in its retirement year has a lived year too", "const lived = wy >= _retireYr, magi", "const lived = wy >= _retireYr - 1, magi", ["E-5", "E-8", "G-1"], "E,G"),
 "K24": ("the reminder never stops", "  if (lb >= Number(retireYr)) return null;", "  if (false) return null;", ["E-9"], "E"),
 "K25": ("the Monte Carlo is not billed the first two premiums", "for (const r of cRows) if (r.surchargeToday > 0 && r.irmaaYr in taxByYr)", "for (const r of cRows) if (r.surchargeToday > 0 && !r.lived && r.irmaaYr in taxByYr)", ["E-3"], "E"),
 # the stress tests
 "K26": ("their bad years are at the retirement year again", "  return retireYr > tl.asOf.year ? retireYr : tl.asOf.year + ((tl.asOf.month || 1) > 3 ? 1 : 0);", "  return retireYr;", ["A-5", "F-1", "F-2", "F-3"], "A,F"),
 "K27": ("…or in what is left of this year, however little", "tl.asOf.year + ((tl.asOf.month || 1) > 3 ? 1 : 0);", "tl.asOf.year;", ["A-5", "F-3"], "A,F"),
 "K28": ("…one year late for everyone", "const retireOffset = stressStartYear(retireYear) - PLAN_TIMELINE.asOfYear;", "const retireOffset = stressStartYear(retireYear) - PLAN_TIMELINE.asOfYear + 1;", ["G-1"], "G"),
 "K29": ("the page looks for the recovery at the retirement year", "stressRecovery(aiBubble, stressStartYear(retireYear))", "stressRecovery(aiBubble, retireYear)", ["H-5"], "H"),
 # the page
 "K30": ("three buttons for everyone", "const offsets = retired ? [0] : tl.targetRetireYear === tl.asOfYear ? [0, 1] : [-1, 0, 1];", "const offsets = [-1, 0, 1];", ["A-7", "H-4", "H-8"], "A,H"),
 "K31": ("the button for a year earlier changes color", '"-1": "var(--info)"', '"-1": "var(--warn)"', ["G-1"], "G"),
 "K32": ("the line does not say the first year is whole", "const whole = start === tl.asOfYear && mo > 1 ?", "const whole = false ?", ["A-6c", "H-1"], "A,H"),
 "K33": ("the line shows in January too", "const whole = start === tl.asOfYear && mo > 1 ?", "const whole = start === tl.asOfYear && mo > 0 ?", ["A-6", "A-6b", "H-8"], "A,H"),
 "K34": ("one tab goes without the line", '                {startNote("irmaa")}\n', "", ["H-1"], "H"),
 "K35": ("the Roth tab has boxes for years gone by", "          const _ladderStart = startYear;", "          const _ladderStart = retireYear;", ["H-2"], "H"),
 "K36": ("a lived year is called the plan's entry", "{r.working && !r.lived && <span data-dc-irmaa-work-row", "{r.working && <span data-dc-irmaa-work-row", ["H-3"], "H"),
 "K37": ("an accumulation run for a retired plan", "const runA = retireYear <= PLAN_TIMELINE.asOfYear ? null : runExtendedMC(", "const runA = runExtendedMC(", ["H-6"], "H"),
 "K38": ("the Income tab's gap runs from the retirement year", "          const retireYM = startYear * 12 + 1;", "          const retireYM = retireYear * 12 + 1;", ["H-6"], "H"),
 "K39": ("Backtest starts at the retirement year", "_tlB.ssB_date.year;\n          const _retireYr = startYear;", "_tlB.ssB_date.year;\n          const _retireYr = retireYear;", ["H-6b"], "H"),
 "K40": ("What Breaks starts at the retirement year", "ps the larger check\n          const _retireYr = startYear;", "ps the larger check\n          const _retireYr = retireYear;", ["H-6b"], "H"),
 "K41": ("the Social Security tab's table starts at the retirement year", "                  for (let yr = startYear; yr <= endYear; yr++) {", "                  for (let yr = retireYear; yr <= endYear; yr++) {", ["H-6b"], "H"),
 "K42": ("the Dashboard still says the first three retirement years", "{stressStartYear(retireYear) === retireYear ? \"your first three retirement years\"", "{true ? \"your first three retirement years\"", ["H-7"], "H"),
 "K43": ("the mortgage slider opens on a loan", "const [vmPrincipal, setVmPrincipal] = useState(0);", "const [vmPrincipal, setVmPrincipal] = useState(125000);", ["H-9"], "H"),
 "K44": ("a word changes for a plan still to retire", '{isRetired ? "Retired" : "Target"}: {retireYear}', '{isRetired ? "Retired" : "Planned"}: {retireYear}', ["H-10"], "H,W"),
 "K45": ("an engine changes that should not", "function mcTaxForYear(sched, yr) {", "function mcTaxForYear(sched, yr) { void 0;", ["G-3"], "G"),
 "K46": ("the Field Manual does not say it", "The first year is counted whole, whatever month the plan is dated,", "The first year is counted,", ["I-1"], "I"),
 # the built page, and METHODOLOGY
 "P1": ("the page is wider than a phone", "</head>", "<style>body{min-width:1400px}</style></head>", ["P-1"], "P"),
 "P2": ("the line runs off the page", "</head>", "<style>[data-dc-start-note]{position:relative;left:2000px}</style></head>", ["P-2"], "P"),
 "P3": ("a second button", "</head>", "<script>setInterval(function(){var b=document.querySelectorAll('button.rbtn');if(b.length===1){var c=b[0].cloneNode(true);b[0].parentNode.appendChild(c)}},50)</script></head>", ["P-3"], "P"),
 "P4": ("the slider is moved", "</head>", "<script>setInterval(function(){var e=document.querySelector(\"input[type=range][max='300000']\");if(e&&e.value==='0')e.value=125000},50)</script></head>", ["P-4"], "P"),
 "I1": ("METHODOLOGY has no such section", "## Where a projection starts (v6.70)", "## Where it starts", ["I-2"], "I"),
}
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
START = {p: md5(p) for p in (SRC, MOD, DOM, PAGE, METH)}; SAVED = {p: open(p, "rb").read() for p in (SRC, MOD, DOM, PAGE, METH)}
def restore():
    for p, b in SAVED.items(): open(p, "wb").write(b)
def build():
    subprocess.run(["./qa/mk_testable.sh", "v670"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v670.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic", "--outfile=qa/dom_v670.cjs", "--log-level=error"], cwd=ROOT, check=True, capture_output=True)
want = sys.argv[1:] or list(M); good = 0; done = 0
for k in want:
    what, old, new, checks, sections = M[k]; done += 1
    try:
        if old is not None:
            f = PAGE if k[0] == "P" else METH if k[0] == "I" else SRC; t = open(f, encoding="utf-8").read(); n = t.count(old)
            if n < 1 or (n != 1 and k[0] != "P"): print(f"  ✗ {k} {what}: its target occurs {n} times, not once"); continue
            open(f, "w", encoding="utf-8").write(t.replace(old, new) if k[0] != "P" else new.join(t.rsplit(old, 1)))   # the page: its own closing tag is the last one
            if f == SRC: build()
        r = subprocess.run(["node", "t133_past_retirement.mjs", "v670"], cwd=QA, capture_output=True, text=True, timeout=2400, env={**os.environ, "T133_SECTIONS": sections})
    finally: restore()
    red = re.findall(r"✗ ([A-Z]-\d+[a-z]?)", r.stdout); tot = re.search(r"t133 SUITE \(v670\): (\d+) passed, (\d+) failed", r.stdout)
    ok = bool(tot) and ((not checks and tot.group(2) == "0" and not red) or (bool(checks) and all(c in red for c in checks)))
    good += ok; print(f"  {'✓' if ok else '✗'} {k} {what}: {'silent' if not red else 'red ' + ' '.join(red)}{'' if ok else ' — expected ' + (' '.join(checks) or 'silence') + ('' if tot else ' (the suite did not finish)')}", flush=True)
same = all(md5(p) == h for p, h in START.items())
print(f"controls_v670_retired: {good} of {done} as expected; files restored: {'YES' if same else 'NO'}"); sys.exit(0 if good == done and same else 1)
