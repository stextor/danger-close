#!/usr/bin/env python3
"""controls_v676_ss_cut.py — negative controls for t139 (docs/SCOPE_D111_SS_CUT_EVERYWHERE.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v676.jsx (the target occurs exactly once), rebuilds qa/app_v676.mjs and qa/dom_v676.cjs as mk_runfolder.sh builds them, runs
  t139 on the v676 leg, then RESTORES the files and hash-checks them. I1 mutates METHODOLOGY.md instead.
Run from the ROOT of a COPY of a v675 -> v676 run folder:  python3 qa/tools/controls_v676_ss_cut.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v676.jsx"); MOD = os.path.join(QA, "app_v676.mjs"); DOM = os.path.join(QA, "dom_v676.cjs"); PAGE = os.path.join(ROOT, "index.html"); METH = os.path.join(QA, "METHODOLOGY.md") if os.path.exists(os.path.join(QA, "METHODOLOGY.md")) else os.path.join(ROOT, "METHODOLOGY.md")
for p in (SRC, MOD, DOM, os.path.join(QA, "t139_ss_cut.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v675.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v675 -> v676 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
M = {   # name: (what is wrong, old text, new text, the checks that must turn red, the sections to run)
 "C0": ("unmutated", None, None, [], "A,C,F,G,H,K,U,W,R,I,P"),
 # each projection leaves the cut out again
 "K1": ("the Withdrawal tab pays spouse A in full", '_limD("A", yr, from)) * ssDepletionFactor(yr);', '_limD("A", yr, from));', ["A-1", "A-4", "C-1", "F-1"], "A,C,F"),
 "K2": ("…or spouse B", '_limD("B", yr, from)) * ssDepletionFactor(yr);', '_limD("B", yr, from));', ["A-1", "A-7", "C-1", "F-1"], "A,C,F"),
 "K3": ("the Taxes tab pays spouse A in full", '_limT("A", yr)) * ssDepletionFactor(yr) * _kY(yr);', '_limT("A", yr)) * _kY(yr);', ["A-2", "C-1", "F-1"], "A,C,F"),
 "K4": ("…or spouse B", '_limT("B", yr)) * ssDepletionFactor(yr) * _kY(yr);', '_limT("B", yr)) * _kY(yr);', ["A-2", "A-7", "C-1", "F-1"], "A,C,F"),
 "K5": ("the IRMAA tab pays spouse A in full", '_limI("A", yr)) * ssDepletionFactor(yr) * _kY(yr);', '_limI("A", yr)) * _kY(yr);', ["A-3", "C-1", "F-1"], "A,C,F"),
 "K6": ("…or spouse B", '_limI("B", yr)) * ssDepletionFactor(yr) * _kY(yr);', '_limI("B", yr)) * _kY(yr);', ["A-3", "C-1", "F-1"], "A,C,F"),
 "K7": ("Backtest pays both in full", "annualSSLim(_yrG)) * ssDepletionFactor(_yrG) * ssCola", "annualSSLim(_yrG)) * ssCola", ["F-1", "W-1"], "F,W"),
 "K8": ("What Breaks pays both in full", "annualSSFull(k) * ssDepletionFactor(_retireYr + k);", "annualSSFull(k);", ["F-1", "W-1"], "F,W"),
 "K9": ("the Roth comparison pays spouse A in full", '_limA("A", yr, from)) * ssDepletionFactor(yr) * _kY(yr);', '_limA("A", yr, from)) * _kY(yr);', ["C-1", "F-1"], "C,F"),
 "K10": ("the 30-year run pays in full", "ssHousehold * ssCola(inflationCum) * ssDepletionFactor(calYear);", "ssHousehold * ssCola(inflationCum);", ["C-1", "F-1", "G-2"], "C,F,G"),
 "K11": ("the cut is a year late", "SS_HAIRCUT.on && calYear >= SS_HAIRCUT.year ?", "SS_HAIRCUT.on && calYear > SS_HAIRCUT.year ?", ["A-1", "A-2"], "A"),
 "K12": ("the Withdrawal tab works the limit on earnings out from full checks", "const _ssLimD = ssLimitCut(retireYear, _tlW)", "const _ssLimD = ssLimitFor(retireYear, _tlW)", ["A-7", "F-1"], "A,F"),
 "K13": ("…and the Taxes tab", "const _ssLimT = ssLimitCut(_retireYr, _tlT)", "const _ssLimT = ssLimitFor(_retireYr, _tlT)", ["A-7", "F-1"], "A,F"),
 # the helpers
 "K14": ("a cut after the plan ends is said to be on", "return SS_HAIRCUT.year <= end ?", "return true ?", ["A-10", "H-4"], "A,H"),
 "K15": ("everything has started before the cut does", "Math.max(allChecksYear(tl, retireYr), ssCutFrom(tl) || 0); }", "allChecksYear(tl, retireYr); }", ["A-10", "K-2", "U-1"], "A,K,U"),
 "K16": ("the household's checks once it has started are the full ones", "return f === 1 ? t : Math.round(t * f);", "return t;", ["A-10", "H-5", "U-1", "U-2"], "A,H,U"),
 # the pages
 "K17": ("the line at the top is gone", "{ssCutFrom() != null && <span data-dc-ss-cut-head", "{false && <span data-dc-ss-cut-head", ["H-1", "H-3"], "H"),
 "K18": ("no tab says it", 'const t = ssCutSay(); return t ? <div data-dc-ss-cut={tab}', 'const t = ssCutSay(); return false ? <div data-dc-ss-cut={tab}', ["H-1", "H-3", "H-4"], "H"),
 "K19": ("the card shows a cut that never comes", "{ssCutFrom() == null ? <><strong", "{false ? <><strong", ["H-4"], "H"),
 "K20": ("Ask AI is not told", '${ssCutFrom() == null ? "" : `Social Security cut scenario ON', '${true ? "" : `Social Security cut scenario ON', ["H-5"], "H"),
 "K21": ("the draw table pays full checks", "_paidM = m => ssDepletionFactor(Math.floor((m - 1) / 12));", "_paidM = m => 1;", ["H-6"], "H"),
 "K22": ("the Income tab takes nothing off", "return f === 1 ? 0 : ss - Math.round(ss * f); };", "return 0; };", ["K-1", "K-2", "K-3", "W-1"], "K,W"),
 "K23": ("the Income tab has no card for it", "...(_cutYM && Math.min(ssAYM, ssBYM) <= Math.max(_cutYM, retireYM) ? [_cutYM] : [])]", "]", ["K-1", "K-4"], "K"),
 "K24": ("…or one before anyone claims", "...(_cutYM && Math.min(ssAYM, ssBYM) <= Math.max(_cutYM, retireYM) ? [_cutYM] : [])]", "...(_cutYM ? [_cutYM] : [])]", ["K-5"], "K"),
 "K25": ("the gap before A's claim counts B's full check", "_gapByMonth = _gapLim || _gapCut;", "_gapByMonth = _gapLim;", ["K-4"], "K"),
 "K26": ("the draw after the payments end is dated before the cut", "POST_PAYMENTS.from.month, _cutYM || 0) : 0, _ppFrom", "POST_PAYMENTS.from.month, 0) : 0, _ppFrom", ["K-6"], "K"),
 "K27": ("the list hides what is taken off", "_cutAll > 0 && { label: `Social Security cut", "false && { label: `Social Security cut", ["K-2"], "K"),
 "K28": ("Survivor works on full checks", "const _f = ssDepletionFactor(_deathYrC),", "const _f = 1,", ["U-4", "W-1"], "U,W"),
 "K29": ("…and does not say what a later cut leaves", "_cutS != null && _cutS > _deathYrC && _cutS <= survivorDeathYr ? _cutS : null;", "null;", ["U-4"], "U"),
 "K30": ("Stress states the survivor's check in full", '_cutF = ssDepletionFactor(E.from), _lineS', '_cutF = 1, _lineS', ["F-1", "W-1"], "F,W"),
 "K31": ("the Dashboard's line is gone", "{_cutD != null && (() => {", "{false && (() => {", ["U-2"], "U"),
 "K32": ("Backtest's line gives the full checks", "const fullGuar = ssSteady(_tlB, _retireYr) * 12", "const fullGuar = (_ssA + _ssB) * 12", ["F-1", "W-1"], "F,W"),
 "K33": ("the marketplace years are kept from before the switch", 'activeTab === "roth" || activeTab === "mydata" ? acaYearsFor(retireYear, { rothAmount, qcdAnnual, taxYield, scenarioPreset }) : [],\n    [activeTab, retireYear, rothAmount, qcdAnnual, taxYield, scenarioPreset, acaRegime, ssCut]);   // v6.76', 'acaYearsFor(retireYear, { rothAmount, qcdAnnual, taxYield, scenarioPreset }),\n    [retireYear, rothAmount, qcdAnnual, taxYield, scenarioPreset, acaRegime]);   // v6.76', ["R-1"], "R"),
 "K34": ("the Social Security tab still lists tabs that keep full benefits", "While it is on, every tab that pays Social Security pays", "The Withdrawal tab keeps scheduled benefits. While it is on, every tab that pays Social Security pays", ["F-3"], "F"),
 "K35": ("the Field Manual has no note", "The Social Security cut, on every tab (v6.76).", "The Social Security cut, on every tab.", ["I-1"], "I"),
 "I1": ("METHODOLOGY has no such section", "## The Social Security cut, in every projection (v6.76)", "## The Social Security cut, in every projection", ["I-2"], "I"),
 "P1": ("a tab's note is wider than a phone", "</head>", "<style>[data-dc-ss-cut]{min-width:700px}</style></head>", ["P-2"], "P"),
}
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
FILES = [SRC, MOD, os.path.join(QA, "app_v676.jsx"), DOM, PAGE, METH]
START = {p: md5(p) for p in FILES}; SAVED = {p: open(p, "rb").read() for p in FILES}
def restore():
    for p, b in SAVED.items(): open(p, "wb").write(b)
def build():
    subprocess.run(["./qa/mk_testable.sh", "v676"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v676.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic", "--outfile=qa/dom_v676.cjs", "--log-level=error"], cwd=ROOT, check=True, capture_output=True)
want = sys.argv[1:] or list(M); good = 0; done = 0
for k in want:
    what, old, new, checks, sections = M[k]; done += 1
    try:
        if old is not None:
            f = PAGE if k[0] == "P" else METH if k[0] == "I" else SRC; t = open(f, encoding="utf-8").read(); n = t.count(old)
            if n < 1 or (n != 1 and k[0] != "P"): print(f"  ✗ {k} {what}: its target occurs {n} times, not once"); continue
            open(f, "w", encoding="utf-8").write(t.replace(old, new) if k[0] != "P" else new.join(t.rsplit(old, 1)))   # the page: its own closing tag is the last one
            if f == SRC: build()
        r = subprocess.run(["node", "t139_ss_cut.mjs", "v676"], cwd=QA, capture_output=True, text=True, timeout=2400, env={**os.environ, "T139_SECTIONS": sections})
    finally: restore()
    red = re.findall(r"✗ ([A-Z]-\d+[a-z]?)", r.stdout); tot = re.search(r"t139 SUITE \(v676\): (\d+) passed, (\d+) failed", r.stdout)
    ok = bool(tot) and ((not checks and tot.group(2) == "0" and not red) or (bool(checks) and all(c in red for c in checks)))
    good += ok; print(f"  {'✓' if ok else '✗'} {k} {what}: {'silent' if not red else 'red ' + ' '.join(red)}{'' if ok else ' — expected ' + (' '.join(checks) or 'silence') + ('' if tot else ' (the suite did not finish)')}", flush=True)
same = all(md5(p) == h for p, h in START.items())
print(f"controls_v676_ss_cut: {good} of {done} as expected; files restored: {'YES' if same else 'NO'}"); sys.exit(0 if good == done and same else 1)
