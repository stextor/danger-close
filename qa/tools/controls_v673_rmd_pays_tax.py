#!/usr/bin/env python3
"""controls_v673_rmd_pays_tax.py — negative controls for t136 (docs/SCOPE_D107_RMD_PAYS_TAX.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v673.jsx (the target occurs exactly once), rebuilds qa/app_v673.mjs and qa/dom_v673.cjs as mk_runfolder.sh builds them, runs
  t136 on the v673 leg, then RESTORES the files and hash-checks them. I1 mutates METHODOLOGY.md instead.
Run from the ROOT of a COPY of a v672 -> v673 run folder:  python3 qa/tools/controls_v673_rmd_pays_tax.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v673.jsx"); MOD = os.path.join(QA, "app_v673.mjs"); DOM = os.path.join(QA, "dom_v673.cjs"); PAGE = os.path.join(ROOT, "index.html"); METH = os.path.join(QA, "METHODOLOGY.md") if os.path.exists(os.path.join(QA, "METHODOLOGY.md")) else os.path.join(ROOT, "METHODOLOGY.md")
for p in (SRC, MOD, DOM, os.path.join(QA, "t136_rmd_pays_tax.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v672.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v672 -> v673 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
M = {   # name: (what is wrong, old text, new text, the checks that must turn red, the sections to run)
 "C0": ("unmutated", None, None, [], "A,B,C,D,E,F,G,H,W,I"),
 # the withdrawal's cash
 "K1": ("the cash never pays: v6.72's order", "      const _rmdOver = SPEND ? (q =>", "      const _rmdOver = SPEND && 0 ? (q =>", ["A-1", "A-2", "A-3", "A-4", "A-5", "A-6", "A-7", "A-8", "A-9", "F-1", "H-1"], "A,F,H"),
 "K2": ("it pays the tax but not a lost marketplace credit", "          const _lostS = _fromCash(Math.max(0, lost));", "          const _lostS = _fromSpare(Math.max(0, lost));", ["A-6", "A-9", "C-1", "C-2"], "A,C"),
 "K3": ("it pays a lost credit but not the tax", "      let due = _fromCash(tax + irmaa);", "      let due = _fromSpare(tax + irmaa);", ["A-1", "A-4", "A-5", "C-1"], "A,C"),
 "K4": ("it pays before unspent income does", "        const y = _fromSpare(x), u = Math.min(_rmdCash, Math.max(0, y));", "        const v = Math.min(_rmdCash, Math.max(0, x)), y = _fromSpare(x - v) + v, u = v;", ["A-6"], "A"),
 "K5": ("the same cash pays twice", "        if (u > 0) { _rmdCash -= u; _spentA", "        if (u > 0) { _spentA", ["A-9", "C-2"], "A,C"),
 "K6": ("what paid a bill is saved as well", "_spentA = Math.min(rmdA, _spentA + u * rmdA / rmd); _spentB = Math.min(rmdB, _spentB + u * rmdB / rmd); }", "}", ["A-1", "A-2", "A-5", "C-3"], "A,C"),
 "K7": ("…or only spouse A's part is taken off", "_spentB = Math.min(rmdB, _spentB + u * rmdB / rmd); }", "}", ["A-1", "C-3"], "A,C"),
 "K8": ("a first year under way uses the whole year's withdrawal", "(q => Math.max(0, rmd * q - spendHist[yr].fromRmd) / q)(_part ? _part.share : 1)", "Math.max(0, rmd - _spentA - _spentB)", ["A-8"], "A"),
 "K9": ("…or saves in full what paid its bills", " - _left.paid.fromRmd - (_rmdOver - _rmdCash) * _q);", " - _left.paid.fromRmd);", ["A-7", "A-8"], "A"),
 "K10": ("…or reports the whole year's as paid", "spendHist[yr].rmdPaid = (_rmdOver - _rmdCash) * _q; }", "spendHist[yr].rmdPaid = _rmdOver - _rmdCash; }", ["A-9", "C-2"], "A,C"),
 "K11": ("a conversion's tax is withheld first", "      let due = _fromCash(tax + irmaa);", "      let due = P.convTaxFunding === \"withhold\" && conv > 0 ? _fromSpare(tax + irmaa) : _fromCash(tax + irmaa);", ["A-4", "C-1"], "A,C"),
 # the two estimates and the credit's income
 "K12": ("Stay under IRMAA is not told that the cash pays the tax", "const dueC = _billC - Math.min(_cashC, _billC);", "const dueC = _billC - Math.min(_spare, _billC);", ["E-1"], "E"),
 "K13": ("the sale for a lost credit is worked out without it", "- subY) - _spare - _rmdCash);", "- subY) - _spare);", ["E-3"], "E"),
 "K14": ("the credit's sale is not held to the account", "realizeGain(Math.min(Math.max(0, taxBal), _saleI), taxBal, taxBasisA).gain;", "realizeGain(_saleI, taxBal, taxBasisA).gain;", ["B-1", "B-2", "D-1", "E-2"], "B,D,E"),
 "K15": ("another sale is let go past its account", "            _acaGainC = realizeGain(Math.min(_poolC, _saleAcaC), _poolC, _basisC).gain;", "            _acaGainC = realizeGain(_saleAcaC, _poolC, _basisC).gain;", ["D-1"], "D"),
 # what must not move
 "K16": ("a run handed no spending pays from the withdrawal too", "      const _rmdOver = SPEND ? (q => Math.max(0, rmd * q - spendHist[yr].fromRmd) / q)(_part ? _part.share : 1) : 0;", "      const _rmdOver = SPEND ? (q => Math.max(0, rmd * q - spendHist[yr].fromRmd) / q)(_part ? _part.share : 1) : rmd;", ["G-2"], "G"),
 "K17": ("the Withdrawal tab changes", "            const drawNeeded = Math.max(0, exp_y - guaranteed);", "            const drawNeeded = Math.max(0, exp_y - guaranteed) + 1;", ["G-1", "G-3"], "G"),
 # the words
 "K18": ("the Roth tab does not say it", ", out of any required withdrawal left unspent before anything is sold, so its lifetime tax", ", so its lifetime tax", ["H-2"], "H"),
 "K19": ("another tab's words change", '{isRetired ? "Retired" : "Target"}: {retireYear}', '{isRetired ? "Retired already" : "Planned"}: {retireYear}', ["H-3"], "W"),
 "K20": ("the Field Manual does not say it", "pays those bills next, before anything is sold or withheld from a conversion, and the rest of it goes to after-tax savings (from v6.73).", "goes to after-tax savings.", ["I-1"], "I"),
 "I1": ("METHODOLOGY has no such section", "## An unspent required withdrawal (v6.73)", "## An unspent required withdrawal", ["I-2"], "I"),
}
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
FILES = [SRC, MOD, os.path.join(QA, "app_v673.jsx"), DOM, PAGE, METH]
START = {p: md5(p) for p in FILES}; SAVED = {p: open(p, "rb").read() for p in FILES}
def restore():
    for p, b in SAVED.items(): open(p, "wb").write(b)
def build():
    subprocess.run(["./qa/mk_testable.sh", "v673"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v673.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic", "--outfile=qa/dom_v673.cjs", "--log-level=error"], cwd=ROOT, check=True, capture_output=True)
want = sys.argv[1:] or list(M); good = 0; done = 0
for k in want:
    what, old, new, checks, sections = M[k]; done += 1
    try:
        if old is not None:
            f = PAGE if k[0] == "P" else METH if k[0] == "I" else SRC; t = open(f, encoding="utf-8").read(); n = t.count(old)
            if n < 1 or (n != 1 and k[0] != "P"): print(f"  ✗ {k} {what}: its target occurs {n} times, not once"); continue
            open(f, "w", encoding="utf-8").write(t.replace(old, new) if k[0] != "P" else new.join(t.rsplit(old, 1)))   # the page: its own closing tag is the last one
            if f == SRC: build()
        r = subprocess.run(["node", "t136_rmd_pays_tax.mjs", "v673"], cwd=QA, capture_output=True, text=True, timeout=2400, env={**os.environ, "T136_SECTIONS": sections})
    finally: restore()
    red = re.findall(r"✗ ([A-Z]-\d+[a-z]?)", r.stdout); tot = re.search(r"t136 SUITE \(v673\): (\d+) passed, (\d+) failed", r.stdout)
    ok = bool(tot) and ((not checks and tot.group(2) == "0" and not red) or (bool(checks) and all(c in red for c in checks)))
    good += ok; print(f"  {'✓' if ok else '✗'} {k} {what}: {'silent' if not red else 'red ' + ' '.join(red)}{'' if ok else ' — expected ' + (' '.join(checks) or 'silence') + ('' if tot else ' (the suite did not finish)')}", flush=True)
same = all(md5(p) == h for p, h in START.items())
print(f"controls_v673_rmd_pays_tax: {good} of {done} as expected; files restored: {'YES' if same else 'NO'}"); sys.exit(0 if good == done and same else 1)
