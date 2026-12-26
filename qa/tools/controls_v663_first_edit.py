#!/usr/bin/env python3
"""controls_v663_first_edit.py — negative controls for t126 (docs/SCOPE_D95_FIRST_EDIT.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v663.jsx (the target occurs exactly once), rebuilds qa/app_v663.mjs and qa/dom_v663.cjs as mk_runfolder.sh builds them, runs
  t126 on the v663 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v662 -> v663 run folder:  python3 qa/tools/controls_v663_first_edit.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v663.jsx"); MOD = os.path.join(QA, "app_v663.mjs"); DOM = os.path.join(QA, "dom_v663.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t126_mydata_first_edit.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v662.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v662 -> v663 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
PAGE = os.path.join(ROOT, "index.html"); PAGE0 = open(PAGE, encoding="utf-8").read()   # §P types into the built page, so its three page controls edit that
PAGE_NEW = {'P1': 'onInputCapture:()=>{', 'P2': 'onInput:()=>{\\1||\\2(!0)},onChange:()=>{', 'P3': 'onDoubleClick:()=>{'}
_i = ORIG.find("<li><strong>The first change you make on My Data is kept (v6.63).</strong>")
NOTE_LI = ORIG[_i:ORIG.find("</li>", _i) + 5] if _i >= 0 else "<missing>"
# label: (what, unused, old, new, checks that must go red)
M = {
 "C0": ("unmutated", None, None, None, []),
 "K1": ("the capture-phase handler back (source)", None, "<div onChange={() => { if (!dirty) setDirty(true); }}>", "<div onInputCapture={() => { if (!dirty) setDirty(true); }} onChangeCapture={() => { if (!dirty) setDirty(true); }}>", ["A-1", "A-2", "A-3"]),
 "K2": ("onInput beside onChange, the fix first recorded (source)", None, "<div onChange={() => { if (!dirty) setDirty(true); }}>", "<div onInput={() => { if (!dirty) setDirty(true); }} onChange={() => { if (!dirty) setDirty(true); }}>", ["A-2", "A-3"]),
 "K3": ("the form is never marked", None, "<div onChange={() => { if (!dirty) setDirty(true); }}>", "<div onChange={() => {}}>", ["A-2", "B-1", "B-3"]),
 "K4": ("a capture handler on another tab", None, "<div className=\"dc-tabgrid\" style=", "<div className=\"dc-tabgrid\" onKeyDownCapture={() => {}} style=", ["A-1", "A-5"]),
 "K5": ("a page-wide listener in the capture phase", None, "window.addEventListener(\"beforeunload\", h);", "window.addEventListener(\"beforeunload\", h, true);", ["A-1", "A-6"]),
 "K6": ("a box that keeps its edit to itself", None, "onChange={e => setNameA(e.target.value)}", "onChange={e => { e.stopPropagation(); setNameA(e.target.value); }}", ["A-4", "B-1"]),
 "K7": ("a second place marks the form", None, "  const discardDraft = () => {", "  const discardDraft = () => { setDirty(true);", ["A-2", "A-6"]),
 "K8": ("a figure moved elsewhere", None, "const rfRate = 0.04;", "const rfRate = 0.03;", ["A-5"]),
 "K9": ("a save leaves the draft behind", None, "  const handleSave = () => {\n    dropDraft();\n", "  const handleSave = () => {\n", ["B-4"]),
 "K10": ("no draft is kept", None, "    if (!dirty) return;\n    const t = setTimeout", "    if (true) return;\n    const t = setTimeout", ["B-3"]),
 "K11": ("deleting a row marks the form (D-97's fix would turn its pin)", None, "const delRow = ", "const delRow = (id) => { setDirty(true); delRow0(id); }; const delRow0 = ", ["A-2", "B-5"]),
 "K12": ("§13's note removed", None, NOTE_LI, "", ["D-1"]),
 "P1": ("the built page: the capture handler back", None, "PAGE", "onChange:\\(\\)=>\\{(?=(\\w+)\\|\\|(\\w+)\\(!0\\)\\},children:\\[)", ["P-1", "P-3", "P-4", "P-5", "P-6"]),
 "P2": ("the built page: onInput beside onChange", None, "PAGE", "onChange:\\(\\)=>\\{(?=(\\w+)\\|\\|(\\w+)\\(!0\\)\\},children:\\[)", ["P-1"]),
 "P3": ("the built page: the form is not marked by an edit", None, "PAGE", "onChange:\\(\\)=>\\{(?=(\\w+)\\|\\|(\\w+)\\(!0\\)\\},children:\\[)", ["P-2", "P-5"]),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM, PAGE); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v663"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v663.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v663.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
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
        r = subprocess.run(["node", "t126_mydata_first_edit.mjs", "v663"], cwd=QA, capture_output=True, timeout=1500,
                           env={**os.environ, **({"T126_SECTIONS": ",".join(sorted({w[0] for w in want}))} if want else {}), "T126_EVERY": "13" if want else "1"})   # only the sections the control names, and one box in thirteen
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t126 SUITE \(v663\): (\d+) passed, (\d+) failed", out)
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
