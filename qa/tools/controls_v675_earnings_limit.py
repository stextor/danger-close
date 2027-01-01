#!/usr/bin/env python3
"""controls_v675_earnings_limit.py — negative controls for t138 (docs/SCOPE_D110_EARNINGS_LIMIT.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v675.jsx (the target occurs exactly once), rebuilds qa/app_v675.mjs and qa/dom_v675.cjs as mk_runfolder.sh builds them, runs
  t138 on the v675 leg, then RESTORES the files and hash-checks them. I1 mutates METHODOLOGY.md instead.
Run from the ROOT of a COPY of a v674 -> v675 run folder:  python3 qa/tools/controls_v675_earnings_limit.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v675.jsx"); MOD = os.path.join(QA, "app_v675.mjs"); DOM = os.path.join(QA, "dom_v675.cjs"); PAGE = os.path.join(ROOT, "index.html"); METH = os.path.join(QA, "METHODOLOGY.md") if os.path.exists(os.path.join(QA, "METHODOLOGY.md")) else os.path.join(ROOT, "METHODOLOGY.md")
for p in (SRC, MOD, DOM, os.path.join(QA, "t138_earnings_limit.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v674.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v674 -> v675 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
M = {   # name: (what is wrong, old text, new text, the checks that must turn red, the sections to run)
 "C0": ("unmutated", None, None, [], "A,B,C,D,F,G,H,K,S,U,W,I,P"),
 # the rule
 "K1": ("nothing is held back: v6.74", "  if (!Y.any) return _NO_LIMIT;", "  return _NO_LIMIT;", ["A-2", "A-3", "A-5", "B-1", "B-3", "B-4", "B-10", "B-11", "C-1", "F-1"], "A,B,C,F"),
 "K2": ("held back and never paid back", "    if (p.months > 0) p.raise =", "    if (0) p.raise =", ["A-2", "B-1", "B-5", "B-11", "F-1"], "A,B,F"),
 "K3": ("a dollar for every dollar", '(e[w] - ssEarningsLimitAt(yr, "under")) / 2', '(e[w] - ssEarningsLimitAt(yr, "under"))', ["A-2", "B-3", "C-1"], "A,B,C"),
 "K4": ("the limit does not grow", "return SS_EARNINGS_LIMITS[y][which] * Math.pow(1 + cpiuRate(), yr - y); };", "return SS_EARNINGS_LIMITS[y][which]; };", ["A-2", "B-3", "D-1"], "A,B,D"),
 "K5": ("nothing in the year of turning 67", 'yr === fy ? (e[w] * before / 12 - ssEarningsLimitAt(yr, "reaching")) / 3 : 0;', "0;", ["B-1"], "B"),
 "K6": ("that year counts the whole year's pay", "(e[w] * before / 12 - ssEarningsLimitAt", "(e[w] - ssEarningsLimitAt", ["B-1"], "B"),
 "K7": ("…or the lower limit", 'before / 12 - ssEarningsLimitAt(yr, "reaching")', 'before / 12 - ssEarningsLimitAt(yr, "under")', ["B-1"], "B"),
 "K8": ("checks from 67 on are held back too", "if (jan + m < p.ym || jan + m >= p.fraYm) continue;", "if (jan + m < p.ym) continue;", ["B-1b"], "B"),
 "K9": ("a month held back in part earns no credit", "p.total += o; if (ym < p.fraYm) p.months++; }", "p.total += o; if (ym < p.fraYm && o > p.own * cut - 1e-6) p.months++; }", ["A-2", "B-5"], "A,B"),
 "K10": ("a spouse's benefit on the worker's record is paid in full", 'for (const grp of [[w + m, "t" + oth + m], ["t" + w + m]]) {', 'for (const grp of [[w + m], ["t" + w + m]]) {', ["B-4"], "B"),
 "K11": ("the spouse's job holds back the worker's checks", 'for (const grp of [[w + m, "t" + oth + m], ["t" + w + m]]) {', 'for (const grp of [[w + m, "t" + oth + m, oth + m], ["t" + w + m]]) {', ["A-6", "B-6"], "A,B"),
 "K12": ("a spouse's own job leaves a spouse's benefit alone", 'for (const grp of [[w + m, "t" + oth + m], ["t" + w + m]]) {', 'for (const grp of [[w + m, "t" + oth + m]]) {', ["B-6"], "B"),
 "K13": ("a spouse's benefit is never raised", "    if (p.monthsTop > 0) p.raiseTop =", "    if (0) p.raiseTop =", ["B-5"], "B"),
 "K14": ("a self-employed person's profit does not count", "(e.w[i] || 0) + (e.se[i] || 0)", "(e.w[i] || 0)", ["B-8"], "B"),
 "K15": ("a survivor's pay holds nothing back", "  return up - Math.min(line, x / Math.min(12, q.fraYm - yr * 12));", "  return up;", ["B-10"], "B"),
 "K16": ("the years before A retires earn no credit", "  if (yr < retireYr && yr < dA) {", "  if (0) {", ["B-11"], "B"),
 "K17": ("the Social Security cut does not reach what is held back", "ssLimitFor(retireYr, tl, at, years, ssDepletionFactor);", "ssLimitFor(retireYr, tl, at, years);", ["B-12"], "B"),
 "K18": ("…or reaches the tabs that do not make it", "years = null, cutAt = () => 1) {", "years = null, cutAt = ssDepletionFactor) {", ["B-12"], "B"),
 # each place the checks are paid
 "K19": ("the Withdrawal tab leaves it out", "const _ssLimD = ssLimitFor(retireYear, _tlW),", "const _ssLimD = _NO_LIMIT,", ["A-2", "F-1", "F-2"], "A,F"),
 "K20": ("the Taxes tab leaves it out", "const _ssLimT = ssLimitFor(_retireYr, _tlT),", "const _ssLimT = _NO_LIMIT,", ["A-3", "C-1", "F-1"], "A,C,F"),
 "K21": ("the IRMAA tab leaves it out", "const _ssLimI = ssLimitFor(_retireYr, _tlI),", "const _ssLimI = _NO_LIMIT,", ["A-4", "F-1"], "A,F"),
 "K22": ("the Roth comparison leaves it out", "  const _limA = (w, yr, from) => ssLimitYear(P.ssLim, w,", "  const _limA = (w, yr, from) => ssLimitYear(null, w,", ["A-5", "B-12", "F-1"], "A,B,F"),
 "K23": ("the six-year run leaves it out", "const _limMq = ssLimitQuarters(ssLimitCut(retireYear, _tlM), _tlM, totalQ);", "const _limMq = () => 0;", ["F-1", "F-2"], "F"),
 "K24": ("the 30-year run leaves it out", "const _limXq = ssLimitQuarters(ssLimitCut(retireYear, _tl), _tl, totalQ);", "const _limXq = () => 0;", ["F-1", "F-2"], "F"),
 "K25": ("Backtest leaves it out", "const _ssLimB = ssLimitFor(retireYear, _tlB),", "const _ssLimB = _NO_LIMIT,", ["U-3"], "U"),
 "K26": ("What Breaks leaves it out", "const _ssLimW = ssLimitFor(retireYear, _tlW),", "const _ssLimW = _NO_LIMIT,", ["U-3"], "U"),
 "K27": ("the IRMAA tab holds back ten checks of a claim year and pays twelve", "return t > 0 && Math.floor(start / 12) === yr ? t * 12 / (12 - start % 12) : t; };", "return t; };", ["A-4", "A-8"], "A"),
 "K28": ("the Monte Carlo's quarters take the quarter's last month for all three", "for (let j = first; j < 3; j++) t += ssLimitMonth(L, w, end - 2 + j, sv);", "for (let j = first; j < 3; j++) t += ssLimitMonth(L, w, end, sv);", ["A-7"], "A"),
 # the figures held
 "K29": ("the limits fall behind the wage base", ", 2027: { under: 25560, reaching: 67920 } };", " };", ["D-1", "D-2"], "D"),
 "K30": ("a digit of the higher limit is wrong", "reaching: 67920", "reaching: 69720", ["D-1"], "D"),
 # the screens
 "K31": ("My Data says nothing", "            return t && <div key={who} data-dc-ss-limit-mydata={who}", "            return 0 && <div key={who} data-dc-ss-limit-mydata={who}", ["H-1", "H-3", "H-4"], "H"),
 "K32": ("My Data compares a fixed salary with this year's limit", 'if (Math.max(job, own) > ssEarningsLimitAt(y, "under")) return', "if (Math.max(job, own) > SS_EARNINGS_LIMIT.amount) return", ["H-2"], "H"),
 "K33": ("D-109 again: “At retirement”", 'start: _ssStart("B")', 'start: "At retirement"', ["K-1", "K-2"], "K"),
 "K34": ("the Income tab has no month in which the check rises", "for (const w of _limWho) if (_upOf(w) > 0) _events.push(", "for (const w of _limWho) if (0) _events.push(", ["K-3"], "K"),
 "K35": ("the Roth tab does not say it", '{(t => t && <div data-dc-ss-limit="roth"', '{(t => 0 && <div data-dc-ss-limit="roth"', ["K-6"], "K"),
 "K36": ("the Stress tab calls a check held back in part the larger of the two", "{_ssCut ? `, less what is held back", "{0 ? `, less what is held back", ["K-7"], "K"),
 "K37": ("the Social Security tab's sliders ignore it", "const _limSS = ageA => !_limYrs.any ?", "const _limSS = ageA => true ?", ["S-1", "S-5"], "S"),
 "K37b": ("spouse B's breakeven card ignores it", "const _Lb = ssLimitFor(retireYear, _tlB),", "const _Lb = _NO_LIMIT,", ["S-2", "S-6"], "S"),
 "K38": ("the claiming grid ignores it", "const _Lg = !_limYG.any ?", "const _Lg = true ?", ["S-3", "S-4"], "S"),
 "K39": ("the figures once every check has started leave the raise out", "function ssRaiseSteady(retireYr, tl = PLAN_TIMELINE) { const L = ssLimitFor(retireYr, tl); return L.on ?", "function ssRaiseSteady(retireYr, tl = PLAN_TIMELINE) { const L = ssLimitFor(retireYr, tl); return 0 ?", ["U-1", "U-2"], "U"),
 "K40": ("…and read the pension in the year of the last claim", "tl.single ? 0 : tl.ssB_date.year, ssRaiseYear(retireYr, tl));", "tl.single ? 0 : tl.ssB_date.year);", ["U-1"], "U"),
 "K41": ("the Field Manual still says it is not modeled", "Not modeled: full retirement ages below 67, the family maximum,", "Not modeled: the retirement earnings test, full retirement ages below 67, the family maximum,", ["I-1"], "I"),
 "I1": ("METHODOLOGY has no such section", "## Social Security's limit on earnings (v6.75)", "## Social Security's limit on earnings", ["I-2"], "I"),
 "P1": ("a new line is wider than a phone", "</head>", "<style>[data-dc-ss-limit]{min-width:700px}</style></head>", ["P-2"], "P"),
}
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
FILES = [SRC, MOD, os.path.join(QA, "app_v675.jsx"), DOM, PAGE, METH]
START = {p: md5(p) for p in FILES}; SAVED = {p: open(p, "rb").read() for p in FILES}
def restore():
    for p, b in SAVED.items(): open(p, "wb").write(b)
def build():
    subprocess.run(["./qa/mk_testable.sh", "v675"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v675.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic", "--outfile=qa/dom_v675.cjs", "--log-level=error"], cwd=ROOT, check=True, capture_output=True)
want = sys.argv[1:] or list(M); good = 0; done = 0
for k in want:
    what, old, new, checks, sections = M[k]; done += 1
    try:
        if old is not None:
            f = PAGE if k[0] == "P" else METH if k[0] == "I" else SRC; t = open(f, encoding="utf-8").read(); n = t.count(old)
            if n < 1 or (n != 1 and k[0] != "P"): print(f"  ✗ {k} {what}: its target occurs {n} times, not once"); continue
            open(f, "w", encoding="utf-8").write(t.replace(old, new) if k[0] != "P" else new.join(t.rsplit(old, 1)))   # the page: its own closing tag is the last one
            if f == SRC: build()
        r = subprocess.run(["node", "t138_earnings_limit.mjs", "v675"], cwd=QA, capture_output=True, text=True, timeout=2400, env={**os.environ, "T138_SECTIONS": sections})
    finally: restore()
    red = re.findall(r"✗ ([A-Z]-\d+[a-z]?)", r.stdout); tot = re.search(r"t138 SUITE \(v675\): (\d+) passed, (\d+) failed", r.stdout)
    ok = bool(tot) and ((not checks and tot.group(2) == "0" and not red) or (bool(checks) and all(c in red for c in checks)))
    good += ok; print(f"  {'✓' if ok else '✗'} {k} {what}: {'silent' if not red else 'red ' + ' '.join(red)}{'' if ok else ' — expected ' + (' '.join(checks) or 'silence') + ('' if tot else ' (the suite did not finish)')}", flush=True)
same = all(md5(p) == h for p, h in START.items())
print(f"controls_v675_earnings_limit: {good} of {done} as expected; files restored: {'YES' if same else 'NO'}"); sys.exit(0 if good == done and same else 1)
