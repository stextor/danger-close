#!/usr/bin/env python3
"""controls_v660_cash.py — negative controls for t123 (docs/SCOPE_D39_D57.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v660.jsx (the target occurs exactly once), rebuilds qa/app_v660.mjs and qa/dom_v660.cjs as mk_runfolder.sh builds them, runs
  t123 on the v660 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v659 -> v660 run folder:  python3 qa/tools/controls_v660_cash.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v660.jsx"); MOD = os.path.join(QA, "app_v660.mjs"); DOM = os.path.join(QA, "dom_v660.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t123_home_cash_income.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v659.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v659 -> v660 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
_i = ORIG.find("<li><strong>Home-move cash and other income count on every tab (v6.60).</strong>")
NOTE_LI = ORIG[_i:ORIG.find("</li>", _i) + 5] if _i >= 0 else "<missing>"
# label: (what, unused, old, new, checks that must go red)
M = {
 "C0": ("unmutated", None, None, None, []),
 "K1": ('the Withdrawal plan ignores the cash', None, 'const _hmD = homeMoveAtRetirement(retireYear, _tlW);', 'const _hmD = 0;', ['A-1', 'A-8', 'E-1']),
 "K2": ('the cash carries no basis', None, 'taxGainPool += _hmD; gainBasis += _hmD; }', 'taxGainPool += _hmD; }', ['A-1']),
 "K3": ('the cash sits outside the after-tax money', None, '{ taxable += _hmD; taxGainPool += _hmD; gainBasis += _hmD; }', '{ taxable += _hmD; }', ['A-1']),
 "K4": ('a negative figure leaves the basis', None, 'if (_f > 0) { gainBasis *= (taxGainPool - _f) / taxGainPool; taxGainPool -= _f; taxable -= _f; _o -= _f; }\n            const _bk', 'if (_f > 0) { taxGainPool -= _f; taxable -= _f; _o -= _f; }\n            const _bk', ['A-4']),
 "K5": ('a negative figure stops at the after-tax money', None, '            if (_o > 0 && _bk > 0) { const _k = Math.max(0, _bk - _o) / _bk;', '            if (false) { const _k = Math.max(0, _bk - _o) / _bk;', ['A-4', 'A-6']),
 "K6": ('the last pool not charged', None, '            if (_o > 0 && taxable > 0) { const _k = Math.max(0, taxable - _o) / taxable;', '            if (false) { const _k = Math.max(0, taxable - _o) / taxable;', ['A-7']),
 "K7": ('the retired-already rule dropped', None, 'mcQuarterOf(tl, { year: retireYr, month: 1 }) >= 0 ? homeMoveCash() : 0;', 'true ? homeMoveCash() : 0;', ['A-10']),
 "K8": ('the start takes the cash at face', None, 'return c === 0 ? 0 : c / planDollarFactor(retireYr, tl.asOfYear);', 'return c;', ['A-2', 'A-8', 'B-1']),
 "K9": ('Backtest and What Breaks start without it', None, 'start: home === 0 ? before : Math.max(0, before + home) };', 'start: before };', ['A-2', 'A-5', 'E-1']),
 "K10": ('the line under the start silent', None, '  if (p.homeMove !== 0) out.push(', '  if (false) out.push(', ['A-3', 'G-3']),
 "K11": ("the Taxes tab's dividends without it", None, 'const _taxableInit = taxableBaseAt(_retireYr);', 'const _taxableInit = taxableInitAll();', ['B-1']),
 "K12": ("the IRMAA tab's dividends without it", None, 'const _taxableInitI = taxableBaseAt(_retireYr);', 'const _taxableInitI = taxableInitAll();', ['B-2']),
 "K13": ('the dividend base goes negative', None, 'return c === 0 ? taxableInitAll() : Math.max(0, taxableInitAll() + c);', 'return c === 0 ? taxableInitAll() : Math.abs(taxableInitAll() + c);', ['B-3']),
 "K14": ('the Roth pool without it', None, 'const _hmA = Number(P.homeMove) || 0;', 'const _hmA = 0;', ['B-5', 'B-6', 'B-7']),
 "K15": ("the Roth pool's basis without it", None, '{ taxBal += _hmA; taxBasisA += _hmA; }', '{ taxBal += _hmA; }', ['B-5', 'B-6']),
 "K16": ("the Roth tab's plan does not pass it", None, 'homeMove: homeMoveAtRetirement(retireYear), workMagi: workMagi(),   // v6.35 (D-65): the last working years, for the IRMAA lookback\n                  taxYieldPct: taxYield, currentConv: rothAmount,\n                  ordDrawByYr: withdrawalPlanSeries({ retireYear: retireYear, rothAmount, scenarioPreset }).ordDrawByYr, // v5.84 (D-7, H-2 a): the bridge B and C use\n                };\n                const res = runRothStrategies(P);', 'workMagi: workMagi(),   // v6.35 (D-65): the last working years, for the IRMAA lookback\n                  taxYieldPct: taxYield, currentConv: rothAmount,\n                  ordDrawByYr: withdrawalPlanSeries({ retireYear: retireYear, rothAmount, scenarioPreset }).ordDrawByYr, // v5.84 (D-7, H-2 a): the bridge B and C use\n                };\n                const res = runRothStrategies(P);', ['B-5']),
 "K17": ('Backtest leaves the streams out', None, '                + (_st.cola * ssCola(cumInflation) + _st.flat / _rbBT);', '                + 0;', ['C-1', 'E-2']),
 "K18": ('Backtest indexes a fixed stream', None, '_st.flat / _rbBT);', '_st.flat / _rbBT * cumInflation);', ['C-1']),
 "K19": ('What Breaks leaves the streams out', None, 'return _st.cola * ssCola(cumInf) + _st.flat / _rbWB; };', 'return 0; };', ['C-2', 'C-4', 'E-2']),
 "K20": ('What Breaks takes a fixed stream at face', None, 'return _st.cola * ssCola(cumInf) + _st.flat / _rbWB; };', 'return _st.cola * ssCola(cumInf) + _st.flat; };', ['C-2']),
 "K21": ('the two parts of a stream swapped', None, 'return { cola: streamsMonthlyAt(yr, 1) * 12 - flat, flat };', 'return { flat: streamsMonthlyAt(yr, 1) * 12 - flat, cola: flat };', ['C-1', 'C-2']),
 "K22": ('the main projection only, not the crash loop', None, "              const guar = annualSSGuar(k) * ssCola(cumInf) + annualPenGuar() * penCola(cumInf) + streamGuar(k, cumInf); // SS COLA'd; pension flat; streams each its own way\n              bal -= Math.max(0, gross - guar);", "              const guar = annualSSGuar(k) * ssCola(cumInf) + annualPenGuar() * penCola(cumInf); // SS COLA'd; pension flat; streams each its own way\n              bal -= Math.max(0, gross - guar);", ['C-3']),
 "K23": ("the crash loop leaves B's contributions out", None, '              { const _lb = laterBContribAt(_retireYr + k, _retireYr), _la = _lb.trad + _lb.roth;\n                if (_la > 0) bal += _la / _rbWB; }\n            }\n            return !failed;', '            }\n            return !failed;', ['D-1']),
 "K24": ("the last year's draw without the streams", None, ' - (_stL.cola + _stL.flat / _rbWB / Math.pow(1 + expInf, planYears - 1))) / startBal) * 100);', ') / startBal) * 100);', ['C-5']),
 "K25": ('a negative draw rate shown', None, 'const baseDrawWR = Math.max(0, (', 'const baseDrawWR = Math.max(-1e9, (', ['C-6']),
 "K26": ('the coverage line without the streams', None, 'const _fullStreams = streamsTodayAt(allChecksYear(_tlB, _retireYr), {}, _tlB) * 12;', 'const _fullStreams = 0;', ['G-7']),
 "K27": ('the Withdrawal tab silent', None, '{_wpOpen.homeMove !== 0 && <span data-dc-pool-homemove>', '{false && <span data-dc-pool-homemove>', ['G-2', 'G-6']),
 "K28": ("the Taxes tab's line silent", None, '{homeMoveToday(retireYear) !== 0 ? ` (your home-move cash', '{false ? ` (your home-move cash', ['G-5']),
 "K29": ("an unrelated engine changed", None, "const rfRate = 0.04;", "const rfRate = 0.03;", ["F-2"]),
 "K30": ("§13's note removed", None, NOTE_LI, "", ["G-1"]),
 "K31": ("the Roth comparison drops what the pool cannot cover", None, "if (_left > 0 && _ret > 0) {", "if (false) {", ["B-7", "E-1"]),
 "K32": ("a saved description keeps the old phrase", None, 'the Monte Carlo tabs only\\)/, "$1', 'the Monte Carlo tabs onlyx\\)/, "$1', ["G-12"]),
 "K33": ("the pool line tests today's balance", None, "if (!(_wpOpen.taxable >= 1)) return", "if (!(_taxInit >= 1)) return", ["G-13"]),
 "K34": ("the Roth ladder's dividends without the cash", None, "Math.max(0, taxableBaseAt(retireYear) - (_rsbL.othHsa || 0))", "Math.max(0, taxableInitAll() - (_rsbL.othHsa || 0))", ["F-3"]),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v660"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v660.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v660.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, c, old, new, want = M[label]
    try:
        if old is not None:
            i, j = 0, len(ORIG); part = ORIG
            if part.count(old) != 1: return f"{label} TARGET occurs {part.count(old)}x (must be 1) — control INVALID"
            open(SRC, "w", encoding="utf-8").write(ORIG[:i] + part.replace(old, new) + ORIG[j:]); build()
        r = subprocess.run(["node", "t123_home_cash_income.mjs", "v660"], cwd=QA, capture_output=True, timeout=900)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t123 SUITE \(v660\): (\d+) passed, (\d+) failed", out)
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
