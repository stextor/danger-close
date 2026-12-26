#!/usr/bin/env python3
"""controls_v664_saves.py — negative controls for t127 (docs/SCOPE_D96_D97_SAVES.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v664.jsx (the target occurs exactly once), rebuilds qa/app_v664.mjs and qa/dom_v664.cjs as mk_runfolder.sh builds them, runs
  t127 on the v664 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v663 -> v664 run folder:  python3 qa/tools/controls_v664_saves.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v664.jsx"); MOD = os.path.join(QA, "app_v664.mjs"); DOM = os.path.join(QA, "dom_v664.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t127_unsaved_refused.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v663.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v663 -> v664 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
PAGE = os.path.join(ROOT, "index.html"); PAGE0 = open(PAGE, encoding="utf-8").read()   # §P types into the built page, so its four page controls (P1 to P4) edit that
PAGE_NEW = {'P1': '', 'P2': 'width:"460px"', 'P3': 'width:"min(400px, calc(100vw - 28px))",background:"var(--panel2)"', 'P4': '=\\1=>(...\\2)=>{\\1(...\\2)}'}
_i = ORIG.find("<li><strong>Unsaved changes, and saves the browser refuses (v6.64).</strong>")
NOTE_LI = ORIG[_i:ORIG.find("</li>", _i) + 5] if _i >= 0 else "<missing>"
# label: (what, unused, old, new, checks that must go red)
M = {
 "C0": ("unmutated", None, None, None, []),
 "K1": ("deleting a holding does not mark the form", None, "const delRow = edits((id) =>", "const delRow = ((id) =>", ["A-1", "A-2", "D-1", "D-3"]),
 "K2": ("Couple / Single does not", None, "if (opt.k !== single) edits(setSingle)(opt.k);", "if (opt.k !== single) setSingle(opt.k);", ["A-1", "A-2", "D-1"]),
 "K3": ("a new button, neither marked nor named", None, "      {/* Danger zone", "      <button onClick={() => setRows([])}>Empty the list</button>\n      {/* Danger zone", ["A-1", "A-2"]),
 "K4": ("edits() runs the button and marks nothing", None, "(...a) => { mark(); fn(...a); };", "(...a) => { fn(...a); };", ["A-3", "D-1", "D-3"]),
 "K5": ("choosing what is already chosen marks the form", None, "if (opt.k !== single) edits(", "edits(", ["D-2"]),
 "K6": ("the save forgets it was refused", None, "PLAN_REFUSED = !refused ? false :", "PLAN_REFUSED = true ? false :", ["C-2", "C-3", "C-4", "C-6", "E-1", "E-4"]),
 "K7": ("what was written is not put back", None, "for (const [k] of done) { try { await put(k, old[k]); }", "for (const [k] of []) { try { await put(k, old[k]); }", ["C-2", "C-3", "C-8", "E-4"]),
 "K8": ("the save goes on after a refusal", None, "refused = true; break; }", "refused = true; }", ["C-5"]),
 "K9": ("put back in the order written", None, "    done.sort((a, b) =>", "    [].sort((a, b) =>", ["C-3", "C-5"]),
 "K10": ("the app does not check that the old plan is whole", None, "let whole = true; if (refused) for (const [k] of done) whole", "let whole = true; if (false) for (const [k] of done) whole", ["C-4"]),
 "K11": ("a good save stores one thing more", None, "  const read = (k) => st.get(k)", "  writes.push([\"danger_close:extra\", \"1\"]);\n  const read = (k) => st.get(k)", ["C-1", "C-9"]),
 "K12": ("a plan without notes keeps the old ones", None, "writes.push([STORAGE_KEYS.prompt, masterPrompt || null]);", "if (masterPrompt) writes.push([STORAGE_KEYS.prompt, masterPrompt]);", ["C-1b", "C-9"]),
 "K13": ("the refusal flashes for three seconds", None, "setApplyNotice({ refused: PLAN_REFUSED });", "flashNotice({ refused: PLAN_REFUSED });", ["A-5", "E-3"]),
 "K14": ("Save & Apply does not ask what became of it", None, "sayStored(\"✓ SAVED & APPLIED", "flashNotice(\"✓ SAVED & APPLIED", ["A-4", "A-5", "E-1"]),
 "K15": ("nor does a restored backup", None, "sayStored(PORTFOLIO._importAdjusted ?", "flashNotice(PORTFOLIO._importAdjusted ?", ["A-4", "A-5", "E-7", "E-10"]),
 "K16": ("nor does the sample", None, "sayStored(\"✓ SAMPLE DATA", "flashNotice(\"✓ SAMPLE DATA", ["A-4", "A-5", "E-8"]),
 "K17": ("the first screen says it only for a backup", None, "    sayStored(payload && PORTFOLIO", "    if (payload) sayStored(payload && PORTFOLIO", ["E-11", "E-12"]),
 "K18": ("it always says an earlier plan is there", None, "applyNotice.refused === \"old\" ?", "true ?", ["E-11", "E-12", "E-13"]),
 "K19": ("the notice outlives its plan", None, "if (PLAN_IS_STORED && PLAN_REFUSED) setApplyNotice", "if (PLAN_REFUSED) setApplyNotice", ["E-15"]),
 "K20": ("My Data's early \"✓ Saved\" back", None, "        {exported && (exportMode", "        <span>✓ Saved — every tab updated &amp; cached for next session</span>\n        {exported && (exportMode", ["A-5", "E-1"]),
 "K21": ("the notice cannot be closed", None, "<button onClick={() => setApplyNotice(\"\")}", "<button onClick={() => {}}", ["E-3"]),
 "K22": ("a figure moved elsewhere", None, "const rfRate = 0.04;", "const rfRate = 0.03;", ["A-7"]),
 "K23": ("§13's note removed", None, NOTE_LI, "", ["H-1"]),
 "P1": ("the built page: what was written is not put back", None, "PAGE", "for\\(const\\[(\\w+)\\]of (\\w+)\\)try\\{await (\\w+)\\(\\1,(\\w+)\\[\\1\\]\\)\\}catch\\{\\}", ["P-1"]),
 "P2": ("the built page: a notice too wide for a phone", None, "PAGE", "width:\"min\\(400px, calc\\(100vw - 28px\\)\\)\"", ["P-5"]),
 "P3": ("the built page: the notice on the panel colour, unreadable on one skin", None, "PAGE", "width:\"min\\(400px, calc\\(100vw - 28px\\)\\)\",background:\"var\\(--bg\\)\"", ["P-6"]),
 "P4": ("the built page: buttons mark nothing", None, "PAGE", "=(\\w+)=>\\(\\.\\.\\.(\\w+)\\)=>\\{\\w+\\(\\),\\1\\(\\.\\.\\.\\2\\)\\}", ["P-4"]),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM, PAGE); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v664"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v664.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v664.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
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
        r = subprocess.run(["node", "t127_unsaved_refused.mjs", "v664"], cwd=QA, capture_output=True, timeout=1500,
                           env={**os.environ, **({"T127_SECTIONS": ",".join(sorted({w[0] for w in want}))} if want else {})})   # only the sections the control names
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t127 SUITE \(v664\): (\d+) passed, (\d+) failed", out)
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
