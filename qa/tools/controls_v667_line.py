#!/usr/bin/env python3
"""controls_v667_line.py — negative controls for t130 (docs/SCOPE_INCOME_VIEW.md, Release 2). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v667.jsx (the target occurs exactly once), rebuilds qa/app_v667.mjs and qa/dom_v667.cjs as mk_runfolder.sh builds them, runs
  t130 on the v667 leg, then RESTORES the files and hash-checks them. A PAGE control edits the built ./index.html instead, for §P.
Run from the ROOT of a COPY of a v666 -> v667 run folder:  python3 qa/tools/controls_v667_line.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v667.jsx"); MOD = os.path.join(QA, "app_v667.mjs"); DOM = os.path.join(QA, "dom_v667.cjs"); PAGE = os.path.join(ROOT, "index.html")
for p in (SRC, MOD, DOM, PAGE, os.path.join(QA, "t130_income_line.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v666.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v666 -> v667 run folder (missing {p})")
ORIG, PORIG = (open(p, encoding="utf-8").read() for p in (SRC, PAGE))
STAY = 'stay: Math.max(0, top - Math.max(ACA_LIMIT_GAP, cushion * k)), used: rate'
# label: (what, "page" for a page control, old, new, checks that must go red)
M = {
 "C0": ('unmutated', None, None, None, []),
 "K1": ('no cushion on the picked line', None, STAY, 'stay: top, used: rate', ['A-4', 'B-1', 'B-2']),
 "K2": ("the cushion left in today's dollars", None, STAY, STAY.replace('cushion * k', 'cushion'), ['A-2', 'B-2']),
 "K3": ('the $5 that covers rounding left out', None, STAY, STAY.replace('Math.max(ACA_LIMIT_GAP, cushion * k)', 'cushion * k'), ['A-4', 'B-2']),
 "K4": ('the marketplace line forgotten', None, '...(m && Number.isFinite(m.line) ? [{', '...(false ? [{', ['A-1', 'B-1', 'C-5']),
 "K5": ('the untaxed part of Social Security not counted for the marketplace', None, 'used: r.magi_y - r.ssTaxable + r.ssTotal }', 'used: r.magi_y }', ['B-1', 'B-3']),
 "K6": ("the Medicare line of a year too early", None, '(r.filingSingle ? T.SGL : T.MFJ)[0], false, c.irmaaYr)', '(r.filingSingle ? T.SGL : T.MFJ)[0], false, c.irmaaYr - 1)', ['A-3', 'B-1']),
 "K7": ('the Medicare line always for a couple', None, '(r.filingSingle ? T.SGL : T.MFJ)[0], false, c.irmaaYr)', 'T.MFJ[0], false, c.irmaaYr)', ['B-1', 'B-2']),
 "K8": ('the Medicare line read against the wrong income', None, 'used: rate ? r.taxableOrdinary : c.magi }', 'used: r.taxableOrdinary }', ['A-3', 'B-1']),
 "K9": ('the room as the line minus the income', None, 'const most = mostUnder(g, cap);', 'const most = g(0) > 0 ? null : Math.min(cap, Math.floor(-g(0)));', ['B-1', 'C-4']),
 "K10": ('the search stops a dollar over', None, 'else { hi = c; gh = v; }\n  }\n  return lo;', 'else { hi = c; gh = v; }\n  }\n  return hi;', ['A-1', 'B-1']),
 "K11": ('a year held by the switch counted as one with room', None, 'return q.held[y] === "held" ? Math.max(1, d) : d; };', 'return d; };', ['B-1', 'C-1']),
 "K12": ("the fill asks for more than the Withdrawal tab has", None, 'Math.min(at(all.tax, y).conv_y, at(all.draws, y).conv_y)', 'at(all.tax, y).conv_y', ['B-4']),
 "K13": ('the fill forgets what earlier years converted', None, 'if (fill) byYear[y] = most || 0;', '', ['C-2', 'C-4']),
 "K14": ('a year with no money left said to have room', None, 'spent: most === cap,', 'spent: false,', ['B-1', 'G-9']),
 "K15": ('the QCD ignored', None, 'tax: computeTaxPlan({ ...inputs, qcdAnnual, ...W }).rows, med', 'tax: computeTaxPlan({ ...inputs, qcdAnnual: 0, ...W }).rows, med', ['B-8']),
 "K16": ("the page's dividend yield ignored", None, 'const inputs = { retireYear, rothAmount: { all: 0, byYear: by }, taxYield }', 'const inputs = { retireYear, rothAmount: { all: 0, byYear: by }, taxYield: 2 }', ['B-9']),
 "K17": ('inside the cushion called over the line', None, 'state: now.some(x => x.used > x.at) ?', 'state: now.some(x => x.used > x.stay) ?', ['D-2']),
 "K18": ('the words for a held year lost', None, 'if (r.state === "held") return "held at the limit";', '', ['D-1', 'G-16']),
 "K19": ('the loader drops the choice', None, '{ all, byYear } : { all, byYear, line }, said };', '{ all, byYear } : { all, byYear }, said };', ['E-2', 'G-12']),
 "K20": ('an unreadable choice replaced in silence', None, "if (v.line != null && line !== String(v.line)) said.push(", "if (false) said.push(", ['E-3']),
 "K21": ("the plan's scenario not used by the table", None, 'const _roomIn = { retireYear, rothAmount, qcdAnnual, taxYield, scenarioPreset, line: rothLine };', 'const _roomIn = { retireYear, rothAmount, qcdAnnual, taxYield, scenarioPreset: "bear", line: rothLine };', ['F-2', 'G-1']),
 "K22": ('the table not worked out again when the line changes', None, 'scenarioPreset, rothLine, acaRegime, ssCut]', 'scenarioPreset, acaRegime, ssCut]', ['F-3', 'G-7']),
 "K23": ('the choice never stored', None, 'keepRothPlan(line === ROTH_LINE_OPENING ? amounts : { ...amounts, line })', 'keepRothPlan(amounts)', ['G-7', 'G-12']),
 "K24": ('the opening choice stored too', None, 'keepRothPlan(line === ROTH_LINE_OPENING ? amounts : { ...amounts, line })', 'keepRothPlan({ ...amounts, line })', ['G-8']),
 "K25": ('a refused save not told', None, '{ ...amounts, line }).then(setRothKept);', '{ ...amounts, line });', ['G-21']),
 "K26": ('a year over its line printed without the minus', None, 'q.room < 0 ? `−${D(-q.room)}`', 'q.room < 0 ? `${D(-q.room)}`', ['G-1']),
 "K27": ("the button's note says nothing of advice", None, "It is the model's arithmetic on this plan, not advice. State tax", "State tax", ['G-5']),
 "K28": ("the headroom before the year's own conversion again (D-100)", None, 'projectBrackets(rows[0].year).brackets[3].upper - rows[0].taxableIncome)', 'projectBrackets(rows[0].year).brackets[3].upper - rows[0].taxableIncome + rows[0].rothConv)', ['G-2']),
 "K29": ('the RMD card back to first words (D-100)', None, '{nA}: {_rmdSays(_firstRmd.A, "noConv")}', '{nA.split(" ")[0]}: {_rmdSays(_firstRmd.A, "noConv")}', ['G-3']),
 "K30": ('the cushion box back under the switch', None, '<input inputMode="decimal" data-dc-aca-cushion style={inp}', '<input inputMode="decimal" {...(acaHold ? { "data-dc-aca-cushion": "" } : {})} style={inp}', ['G-14']),
 "K31": ('Step 3 calls the line minus the income "Room left" again', None, '"The line", "Under it by", "Credit"', '"The line", "Room left", "Credit"', ['G-19']),
 "K32": ("a dollar added to the Taxes tab's income", None, 'const ordinaryIncome = pen_y + work_y + otherOrd_y + rmdTax_y + conv_y + ordDraw_y;', 'const ordinaryIncome = pen_y + work_y + otherOrd_y + rmdTax_y + conv_y + ordDraw_y + 1;', ['F-1']),
 "K33": ('a sentence changed on the IRMAA tab', None, 'means within $15K. The Roth', 'means within $15K! The Roth', ['H-1']),
 "K34": ('the manual silent on what the fill leaves out', None, 'What it leaves out: state tax', 'It is thorough: state tax', ['I-2']),
 "K35": ('the YEAR column see-through', "page", 'linear-gradient(var(--panel), var(--panel)), var(--bg)', 'var(--panel)', ['P-7']),
 "K36": ('the YEAR column scrolls away', "page", 'position:"sticky",left:0,background:"linear', 'position:"static",left:0,background:"linear', ['P-6']),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM, PAGE); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v667"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v667.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v667.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, where, old, new, want = M[label]; f, orig = (PAGE, PORIG) if where == "page" else (SRC, ORIG)
    try:
        if old is not None:
            if orig.count(old) != 1: return f"{label} TARGET occurs {orig.count(old)}x (must be 1) — control INVALID"
            open(f, "w", encoding="utf-8").write(orig.replace(old, new))
            if where != "page": build()
        r = subprocess.run(["node", "t130_income_line.mjs", "v667"], cwd=QA, capture_output=True, timeout=1500,
                           env={**os.environ, **({"T130_SECTIONS": ",".join(sorted({w[0] for w in want}))} if want else {})})   # only the sections the control names
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t130 SUITE \(v667\): (\d+) passed, (\d+) failed", out)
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
