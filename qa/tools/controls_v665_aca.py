#!/usr/bin/env python3
"""controls_v665_aca.py — negative controls for t128 (docs/SCOPE_ROTH_BY_YEAR.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v665.jsx (the target occurs exactly once), rebuilds qa/app_v665.mjs and qa/dom_v665.cjs as mk_runfolder.sh builds them, runs
  t128 on the v665 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v664 -> v665 run folder:  python3 qa/tools/controls_v665_aca.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v665.jsx"); MOD = os.path.join(QA, "app_v665.mjs"); DOM = os.path.join(QA, "dom_v665.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t128_aca_years.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v664.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v664 -> v665 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
PAGE = os.path.join(ROOT, "index.html"); PAGE0 = open(PAGE, encoding="utf-8").read()   # §P types into the built page, so its two controls edit that
PAGE_NEW = {"K50": 'className:"",style:{minWidth:"470px",marginTop:6', "K51": '"--dc-floor":"100px",marginTop:6'}
_i = ORIG.find("<li><strong>Losing the marketplace credit costs something on every tab that pays tax, and a limit can keep it (v6.65).</strong>")
NOTE_LI = ORIG[_i:ORIG.find("</li>", _i) + 5] if _i >= 0 else "<missing>"
# label: (what, unused, old, new, checks that must go red)
M = {
 "C0": ("unmutated", None, None, None, []),
 "K1": ("the Monte Carlo is not charged", None, "+ (irmaaByYr[y] || 0) + (acaByYr[y] || 0);", "+ (irmaaByYr[y] || 0);", ["A-6", "C-5"]),
 "K2": ("charged in the year's own dollars", None, "if (a.lostToday > 0) acaByYr[a.yr] = a.lostToday;", "if (a.lostToday > 0) acaByYr[a.yr] = a.lost;", ["C-2", "C-8"]),
 "K3": ("a plan over the line with nothing converted charged nothing", None, "acaCreditAt(f, acaOverLine(f, countedNoConv) ? f.limit : countedNoConv)", "acaCreditAt(f, countedNoConv)", ["C-2", "C-6"]),
 "K4": ("only the taxable part of Social Security counted", None, "const countedOf = r => r.magi_y - r.ssTaxable + r.ssTotal", "const countedOf = r => r.magi_y", ["C-2"]),
 "K5": ("spouse B counted from the plan's first retirement", None, "yr - q.dobBYr < 65 && yr >= rB;", "yr - q.dobBYr < 65;", ["E-1", "E-2"]),
 "K6": ("one person priced at the couple's benchmark", None, "bench: fullBenchAt(yr) * (q.single ? 1 : heads / 2), k };", "bench: fullBenchAt(yr), k };", ["C-2", "E-3"]),
 "K7": ("What Breaks leaves it out", None, "    total += mcTaxForYear(schedule, y);\n    tax +=", "    total += mcTaxForYear(schedule, y) - (schedule.acaByYr[y] || 0);\n    tax +=", ["C-5"]),
 "K8": ("a year can gain a credit", None, "const lost = Math.max(0, ref - credit);", "const lost = ref - credit;", ["C-2"]),
 "K9": ("the cushion ignored", None, "line - Math.max(ACA_LIMIT_GAP, acaCushionOf(q) * k)", "line - ACA_LIMIT_GAP", ["C-2"]),
 "K10": ("the cushion not grown to the year", None, "line - Math.max(ACA_LIMIT_GAP, acaCushionOf(q) * k)", "line - Math.max(ACA_LIMIT_GAP, acaCushionOf(q))", ["C-2"]),
 "K11": ("the wrong spouse left after a first death", None, "return (q.dobBYr > q.dobAYr ? onB : onA) ? 1 : 0;", "return onA ? 1 : 0;", ["E-2"]),
 "K12": ("a damaged switch turns the limit on", None, "acaHold: b.hold === true,", "acaHold: !!b.hold,", ["G-2"]),
 "K13": ("the limit on unless turned off", None, "acaHold: b.hold === true,", "acaHold: b.hold !== false,", ["B-2"]),
 "K14": ("the gain on the sale not counted", None, "_fixed + o + t + realizeGain(n * _hGainShare, taxGainPool, gainBasis).gain", "_fixed + o + t", ["D-1", "D-2"]),
 "K15": ("dividends not counted toward the limit", None, "streamsOrd_y + rmd_y + _acaDiv * _wInflator(yr), _amt", "streamsOrd_y + rmd_y, _amt", ["D-2"]),
 "K16": ("the conversion not counted toward the limit", None, "+ Math.min(_amt, Math.max(0, tradNotional_boy - _bkRmd - t)", "+ Math.min(0, Math.max(0, tradNotional_boy - _bkRmd - t)", ["D-2"]),
 "K17": ("Roth spent before after-tax money", None, "afterFirst = c => Math.min(c, u.moreAfter);", "afterFirst = c => Math.max(0, c - u.moreRoth);", ["D-1", "D-5"]),
 "K18": ("a year that cannot be held spends Roth all the same", None, "least(0, swap, x => draw(most, afterFirst(most) - x)) : { cannot: true };", "least(0, swap, x => draw(most, afterFirst(most) - x)) : draw(most, n0);", ["D-5"]),
 "K19": ("all the pre-tax money replaced, not just the excess", None, "return least(0, most, c => draw(c, afterFirst(c)));", "return draw(most, afterFirst(most));", ["D-1", "D-3"]),
 "K20": ("a held year's Traditional draw still in proportion", None, "const _tradSpent = _held ? _held.trad :", "const _tradSpent = _held && false ? _held.trad :", ["D-1"]),
 "K21": ("a held year's Other-accounts draw taxed in proportion", None, "const othOrdDraw = _held ? _held.ord :", "const othOrdDraw = _held && false ? _held.ord :", ["D-2"]),
 "K22": ("the Other-account IRA not drawn down as the hold left it", None, "const _spendShrink = _held ? (_hOrd0 > 0 ? _held.ord / _hOrd0 : 0) :", "const _spendShrink = _held && false ? 0 :", ["D-8"]),
 "K23": ("the comparison never held", None, "if (!_h.cannot) { fromTrad = _h.trad; fromRoth = _h.roth; }", "", ["D-2"]),
 "K24": ("a year held for nothing stays held", None, "if (_over && acaHoldYr[yr] === \"held\") return run(", "if (false) return run(", ["D-6"]),
 "K25": ("the schedule's draws not told the dividend yield", None, "= withdrawalPlanSeries({ retireYear, rothAmount, scenarioPreset, taxYield });\n  const { rows } =", "= withdrawalPlanSeries({ retireYear, rothAmount, scenarioPreset });\n  const { rows } =", ["A-4"]),
 "K26": ("the limit acts where the law has no line", None, "holds: prem > 0 && !!q.hold && ACA_REGIME === \"current\",", "holds: prem > 0 && !!q.hold,", ["F-1"]),
 "K27": ("the table shows another figure", None, "[a.yr, K(a.counted), line ? K(a.line)", "[a.yr, K(a.countedNoConv), line ? K(a.line)", ["G-4"]),
 "K28": ("the table's sentence adds the wrong dollars", None, "const lost = acaYears.reduce((t, a) => t + a.lostToday, 0), holds", "const lost = acaYears.reduce((t, a) => t + a.lost, 0), holds", ["G-5"]),
 "K29": ("the Income tab says nothing", None, "{_t1 != null && _ay.length > 0 && <div data-dc-mc-aca-card", "{false && <div data-dc-mc-aca-card", ["G-6"]),
 "K30": ("the switch not saved", None, "hold: acaHold, cushion: acaCushionOf(", "hold: false, cushion: acaCushionOf(", ["G-10"]),
 "K31": ("the switch forgotten on a reload", None, "useState((PORTFOLIO.acaBridge || {}).hold === true);", "useState(false);", ["G-11"]),
 "K32": ("a blank cushion saved as $0", None, "String(acaCushion).trim() === \"\" ? null : num(acaCushion)", "num(acaCushion) || 0", ["G-12"]),
 "K33": ("the Withdrawal tab does not name the held years", None, "schedule.filter(x => x.acaHold_y === \"held\").map(x => x.yr); return h.length ?", "schedule.filter(x => x.acaHold_y === \"held\").map(x => x.yr); return false ?", ["G-14"]),
 "K34": ("the credit on My Data in the wrong dollars", None, "Math.round(a.ref / a.k / 12)", "Math.round(a.ref / 12)", ["G-7"]),
 "K35": ("§13's note removed", None, NOTE_LI, "", ["H-2"]),
 "K36": ("a figure moved on a plan with no premium", None, "const IRMAA_SOLVER_MARGIN = 500;", "const IRMAA_SOLVER_MARGIN = 501;", ["B-1"]),
 "K37": ("two years joined wrongly in words", None, "b === a + 1 ? [`${a}`, `${b}`] : [`${a}–${b}`]", "[`${a}–${b}`]", ["G-19"]),
 "K38": ("the main run not redrawn on a change of law", None, "rothAmount, qcdAnnual, taxYield, acaRegime]); // v6.20: the three tax", "rothAmount, qcdAnnual, taxYield]); // v6.20: the three tax", ["A-7"]),
 "K50": ("the table pushes the page sideways on a phone (index.html)", None, "PAGE", "className:\"dc-scrollx\",style:\\{\"--dc-floor\":\"470px\",marginTop:6", ["P-5"]),
 "K51": ("the table's columns squeezed on a phone (index.html)", None, "PAGE", "\"--dc-floor\":\"470px\",marginTop:6", ["P-5"]),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM, PAGE); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v665"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v665.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v665.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, c, old, new, want = M[label]
    try:
        if old == "PAGE":
            if len(re.findall(new, PAGE0)) != 1: return f"{label} PAGE TARGET occurs {len(re.findall(new, PAGE0))}x (must be 1) — control INVALID"
            open(PAGE, "w", encoding="utf-8").write(re.sub(new, PAGE_NEW[label], PAGE0))
        elif old is not None:
            i, j = 0, len(ORIG); part = ORIG
            if part.count(old) != 1: return f"{label} TARGET occurs {part.count(old)}x (must be 1) — control INVALID"
            open(SRC, "w", encoding="utf-8").write(ORIG[:i] + part.replace(old, new) + ORIG[j:]); build()
        r = subprocess.run(["node", "t128_aca_years.mjs", "v665"], cwd=QA, capture_output=True, timeout=1500,
                           env={**os.environ, **({"T128_SECTIONS": ",".join(sorted({w[0] for w in want}))} if want else {}), **{}})   # only the sections the control names
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t128 SUITE \(v665\): (\d+) passed, (\d+) failed", out)
        if label == "C0": return f"C0 {'OK' if r.returncode == 0 and tally and tally.group(2) == '0' else 'BAD'} unmutated: {tally.group(0) if tally else 'no tally'}"
        if not tally: return f"{label} CRASHED — {desc}: {r.stderr.decode('utf-8', 'replace')[-300:]}"
        got = [cid(l) or l.strip()[:60] for l in out.splitlines() if l.startswith("  ✗ ")]
        hit = [w for w in want if w in got]
        return f"{label} {'FIRED' if len(hit) == len(want) else ('PARTIAL' if hit else 'SILENT')} — {desc}: want {want}, red {got}"
    finally:
        if old == "PAGE": open(PAGE, "w", encoding="utf-8").write(PAGE0)
        elif old is not None: open(SRC, "w", encoding="utf-8").write(ORIG); build()
labels = sys.argv[1:] or list(M.keys())
res = []
for l in labels:
    res.append(run(l)); print(res[-1], flush=True)
after = tuple(md5(p) for p in WATCH)
print("files restored:", "YES" if after == BEFORE else f"NO — {BEFORE} vs {after}")
bad = [x for x in res if not (x.startswith("C0 OK") or " FIRED " in x)]
sys.exit(1 if bad or after != BEFORE else 0)
