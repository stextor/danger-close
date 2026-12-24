#!/usr/bin/env python3
"""controls_v659_mix.py — negative controls for t122 (docs/SCOPE_D86_D87.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v659.jsx (the target occurs exactly once), rebuilds qa/app_v659.mjs and qa/dom_v659.cjs as mk_runfolder.sh builds them, runs
  t122 on the v659 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v658 -> v659 run folder:  python3 qa/tools/controls_v659_mix.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v659.jsx"); MOD = os.path.join(QA, "app_v659.mjs"); DOM = os.path.join(QA, "dom_v659.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t122_no_holdings.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v658.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v658 -> v659 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
_i = ORIG.find("<li><strong>Plans with no holdings, and expense dates the app could not read (v6.59).</strong>")
NOTE_LI = ORIG[_i:ORIG.find("</li>", _i) + 5] if _i >= 0 else "<missing>"
# label: (what, unused, old, new, checks that must go red)
M = {
 "C0": ("unmutated", None, None, None, []),
 "K1": ('dates not normalised at load', None, 'EXPENSES = _x.rows;', '', ['A-1', 'B-1', 'G-1']),
 "K2": ('a fraction rounds the year up', None, '    return `${m[1]}-${String(mo', '    return `${Math.round(Number(String(v).match(/^\\s*\\d{4}(\\.\\d+)?/)[0]))}-${String(mo', ['A-1']),
 "K3": ('a one-time row with no month becomes January', None, 'let a = read(e.start, once ? 6 : 1),', 'let a = read(e.start, 1),', ['A-1']),
 "K4": ('a monthly end with no month is January', None, ': read(e.end, 12);', ': read(e.end, 1);', ['A-1']),
 "K5": ('a one-digit month not padded', None, '.padStart(2, "0")}`;\n  };\n  const out', '}`;\n  };\n  const out', ['A-1', 'B-1']),
 "K6": ('changes not announced', None, '    if (a !== e.start && !blank) notes.push(', '    if (false) notes.push(', ['A-2', 'G-1']),
 "K7": ('an uncharged row not announced', None, '      notes.push(`${nm}: its start (${JSON.stringify(typed)})', '      if (false) notes.push(`${nm}: its start (${JSON.stringify(typed)})', ['A-4', 'B-1']),
 "K8": ('a day stripped from a plain date', None, 'if (typeof v === "string" && PLAIN.test(v)) return v;', 'if (typeof v === "string" && PLAIN.test(v)) return v.slice(0, 7);', ['A-6']),
 "K9": ('a missing end left missing', None, '    if (b === null) { b = `${horizonYr}-12`;', '    if (b === null) { b = e.end;', ['A-5']),
 "K10": ("the caller's rows written to", None, ': { ...e, start: a, end: b };', ': Object.assign(e, { start: a, end: b });', ['A-7']),
 "K11": ('the retirement total is the whole household again', None, 'PORTFOLIO.total401k = _othT > 0 ? Math.max(0, _hhT - _othT) : PORTFOLIO.household;', 'PORTFOLIO.total401k = PORTFOLIO.household;', ['C-1']),
 "K12": ('a total saved by v6.58 not corrected', None, '  if (_noList && _othT > 0 && Number(PORTFOLIO.total401k) > Math.max(0, _hhT - _othT)) PORTFOLIO.total401k = Math.max(0, _hhT - _othT);\n', '', ['C-2']),
 "K13": ('no mix at all', None, 'if (_mx) { PORTFOLIO.bucketActuals = _mx.w;', 'if (_mx) {', ['B-1', 'C-1', 'C-4', 'D-2']),
 "K14": ('the assumed mix is all cash', None, 'const NO_HOLDINGS_MIX = { stocks: 60, bonds: 40, cash: 0 };', 'const NO_HOLDINGS_MIX = { stocks: 0, bonds: 0, cash: 100 };', ['C-1', 'D-1', 'G-4']),
 "K15": ("an old plan's own shares overwritten", None, '  if (own > 0 && !P._mixFrom) return null;\n', '', ['C-6']),
 "K16": ('the flag outlives a holding', None, 'PORTFOLIO._mixFrom = _mx.from; } else delete PORTFOLIO._mixFrom; }', 'PORTFOLIO._mixFrom = _mx.from; } }', ['C-8']),
 "K17": ('the entry read with holdings', None, '.some(q => q && Number(q.balance) > 0)) return null;', '.some(q => q && Number(q.balance) > 0 && !P.noHoldingsMix)) return null;\n  if (P.noHoldingsMix) P = { ...P, _mixFrom: 1 };', ['D-8']),
 "K18": ('the Withdrawal tab ignores the entry', None, 'if (PORTFOLIO._mixFrom === "entered") growth.tax =', 'if (false) growth.tax =', ['D-3']),
 "K19": ("the entry's bonds use the other sleeve", None, '+ _expReturn("bond") * PORTFOLIO.bucketActuals[2] +', '+ growth.b2 * PORTFOLIO.bucketActuals[2] +', ['D-1']),
 "K20": ('a damaged entry not announced', None, 'if (portfolio && _bad.length) PORTFOLIO._importAdjusted', 'if (false) PORTFOLIO._importAdjusted', ['D-6']),
 "K21": ('clearing the boxes keeps the entry', None, 'noHoldingsMix: _nhOwn ? { stocks: Math.max(0, _nhNum.stocks), bonds: Math.max(0, _nhNum.bonds), cash: Math.max(0, _nhNum.cash) } : undefined,', '...(_nhOwn ? { noHoldingsMix: { stocks: _nhNum.stocks, bonds: _nhNum.bonds, cash: _nhNum.cash } } : {}),', ['G-12']),
 "K22": ('the boxes not reloaded', None, 'const _nhm = src.noHoldingsMix || {};', 'const _nhm = {};', ['G-10']),
 "K23": ('the boxes shown with holdings', None, 'const _noHold = !(total401k > 0) && otherTotal > 0,', 'const _noHold = otherTotal > 0,', ['G-13']),
 "K24": ('the strip silent', None, '{PORTFOLIO._mixFrom && (\n        <div data-dc-mix-note', '{false && (\n        <div data-dc-mix-note', ['G-4', 'G-9']),
 "K25": ('the Trajectory tab empty again', None, '{current && (PORTFOLIO.household > 0) && (', '{current && (PORTFOLIO.household > 0) && (PORTFOLIO.positions && PORTFOLIO.positions.length > 0) && (', ['G-3']),
 "K26": ('Backtest calls it yours', None, 'Survival rate ({PORTFOLIO._mixFrom === "assumed" ? "assumed" : "your"} asset mix)', 'Survival rate (your asset mix)', ['G-5']),
 "K27": ('Ask AI not told', None, '${_noHold ? ` (${_nhOwn ? "entered by the user" : "assumed"}: no holdings are entered)` : ""}', '', ['G-15']),
 "K28": ('an unrelated engine changed', None, 'taxYear: yr, fedIncomeTax: fed + qdcgTax + amt,', 'taxYear: yr, fedIncomeTax: fed + qdcgTax,', ['E-2']),
 "K29": ("§13's note removed", None, NOTE_LI, "", ["F-1"]),
 "K30": ("new contributions left in cash", None, ": PORTFOLIO._mixFrom ? PORTFOLIO.bucketActuals : { 1: 1, 2: 0, 3: 0, 4: 0 });   // v6.59 (D-87): the plan's mix, as the Monte Carlo reads it\n            const _acc", ': { 1: 1, 2: 0, 3: 0, 4: 0 });\n            const _acc', ["C-10"]),
 "K31": ("an unreadable start left to sort as text", None, 'return { ...e, start: "? " + typed };', 'return e;', ["A-4", "B-1"]),
 "K32": ("a blank monthly start not charged", None, 'if (a === null && !once && (e.start == null', 'if (false && (e.start == null', ["A-10"]),
 "K33": ("the horizon year not whole", None, "_x = wholeExpenseDates(EXPENSES, Math.floor(Math.max(", "_x = wholeExpenseDates(EXPENSES, Math.abs(Math.max(", ["A-11"]),
 "K34": ("Grade silent about the assumed mix", None, '${PORTFOLIO._mixFrom === "assumed" ? " (assumed mix: no holdings entered)" : ""}', "", ["G-14"]),
 "K35": ("the other boxes still show 40 and 0", None, 'placeholder={_nhOwn ? "0" : String(NO_HOLDINGS_MIX[k])}', 'placeholder={String(NO_HOLDINGS_MIX[k])}', ["G-6b"]),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v659"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v659.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v659.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, c, old, new, want = M[label]
    try:
        if old is not None:
            i, j = 0, len(ORIG); part = ORIG
            if part.count(old) != 1: return f"{label} TARGET occurs {part.count(old)}x (must be 1) — control INVALID"
            open(SRC, "w", encoding="utf-8").write(ORIG[:i] + part.replace(old, new) + ORIG[j:]); build()
        r = subprocess.run(["node", "t122_no_holdings.mjs", "v659"], cwd=QA, capture_output=True, timeout=900)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t122 SUITE \(v659\): (\d+) passed, (\d+) failed", out)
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
