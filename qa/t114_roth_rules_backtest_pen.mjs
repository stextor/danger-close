// t114 — THE ROTH LADDER'S RULES TEXT (F-37, D-56's 5-year lines) AND BACKTEST'S PENSION (D-79) (docs/SCOPE_F37_D56_D79.md, DN-1 to DN-5 (a)).
// NEW at v6.51. Both legs; the v6.50 leg pins each defect as `[KNOWN DEFECT 2026-12-18, F-37 / D-56 / D-79 — flips at v6.51]`.
//   Run: node t114_roth_rules_backtest_pen.mjs v651   |   node t114_roth_rules_backtest_pen.mjs v650
//
// WHAT WAS WRONG (v6.50).
//   F-37: the Roth ladder's header said "State tax per My Data" and its rules box "…its own state income tax, as on the Taxes tab" — the
//         ladder's tax is the federal bracket walk alone (state tax is charged on the Taxes tab and by the strategy comparator lower on the
//         tab). The header printed spouse A's RMD age beside the household's ladder end + 1 — the LATER spouse's year (the example: 2041 for
//         A, whose RMDs start in 2039).
//   D-56: two lines told every plan "Roth 401K 5-year rule: satisfied" and "Roth IRA 5-year clock: started (example)" — the model tracks no
//         five-year clock; METHODOLOGY says every Roth withdrawal is treated as qualified.
//   D-79: Backtest counted a fixed pension at its face amount in a projection that starts in today's dollars at the retirement date, so it was
//         counted high by the inflation from the as-of year to retirement; What Breaks, in the same frame, divides by that (v6.30, D-60).
//
// SECTIONS. §A the source by AST. §B the Roth tab rendered on six plans (the example; single; Georgia; a flat 3.5% "Ohio" with no state
// chosen; no state; a plan whose spouses' RMDs start in different years with B first). §C Backtest rendered against v6.50's (dumped in a child
// process to a file): identical with no pension, and for a plan retiring in its as-of year (factor 1); on the example and a plan retiring
// six years later, every real balance no higher and some lower, the change growing with the years to retirement (a plan retiring in 2035). §D every module-level declaration (the engines) identical to v6.50's, and every other tab's
// text identical to v6.50's on the example and a single plan (the Roth tab's but for the five masked texts; Backtest excluded). §E the copy.
// Backtest is computed inside the component, so its figures are read from the rendered tab at its precision ($0.01M; OPERATIONS §M).
import { createRequire } from "module";
import { existsSync, readFileSync, writeFileSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath, pathToFileURL } from "url";
import "./env_dom.mjs";
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(114); Math.random = () => _src();
globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.FileReader = window.FileReader;
console.error = () => {}; console.warn = () => {};

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v651";
const DUMP = process.argv[3] === "--dumpdom";
const KNOWN_VERSIONS = ["v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST = ["v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v650";                // §C/§D's prior leg — a constant, so the registrar cannot widen it
const KD = id => `[KNOWN DEFECT 2026-12-18, ${id} — flips at v6.51]`;
const require = createRequire(import.meta.url);
const clone = o => JSON.parse(JSON.stringify(o));
const normVer = t => t.replace(/v6\.(50|51)\b/g, "v6.xx").replace(/\bv6(50|51)\b/g, "v6xx");
const ON = x => !process.env.T114_SECTIONS || process.env.T114_SECTIONS.split(",").includes(x);   // the negative controls' switch only
const SKIP = x => console.log(`     (§${x}: skipped by T114_SECTIONS — the controls' switch)`);
const ST_OLD = "as on the Taxes tab", ST_NEW = "charged on the Taxes tab and by the comparator below; this ladder's tax is federal";
const FIVE_NEW = "Roth 5-year rules: not modelled — every Roth withdrawal is treated as qualified (no tax, no penalty)";

// ── the rendered app (t113's mount) ──────────────────────────────────────────────────────────────────────────────────────────────────
const PREFIX = "dc:";
window.confirm = () => true;
window.storage = {
  async get(key) { const v = window.localStorage.getItem(PREFIX + key); if (v === null) throw new Error("key not found: " + key); return { key, value: v }; },
  async set(key, value) { window.localStorage.setItem(PREFIX + key, value); return { key, value }; },
  async delete(key) { window.localStorage.removeItem(PREFIX + key); return { key, deleted: true }; },
  async list(prefix = "") { const keys = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i);
    if (k.startsWith(PREFIX) && k.slice(PREFIX.length).startsWith(prefix)) keys.push(k.slice(PREFIX.length)); } return { keys }; },
};
const mountApp = async ver => {
  require(`./dom_${ver}.cjs`);
  const React = require("react");
  const DG = window.__g, K = DG.STORAGE_KEYS();
  const body = () => window.document.body;
  let root = null, act, el;
  const flush = async (ms = 40) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(); return true; };
  const btn = re => [...body().querySelectorAll("button")].find(b => re.test(b.textContent || ""));
  const tabBtn = name => [...body().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === name);
  // textContent, not t113's spaced text-node walk: React renders "RMDs start {yr} ({nA} …" as separate text nodes, and the texts this suite
  // reads are matched as they read on screen. (A <br/> joins two lines with no space: the 5-year masks below allow for it.)
  const textOf = node => (node.textContent || "").replace(/\s+/g, " ");
  const text = () => textOf(body());
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} } if (el) el.remove(); root = null; };
  const render = async () => { await unmount(); el = window.document.createElement("div"); body().appendChild(el); let DangerClose; ({ root, act, DangerClose } = window.__mount(el));
    try { await act(async () => { root.render(React.createElement(DangerClose)); }); } catch (e) {} for (let i = 0; i < 4; i++) await flush(); };
  const put = (k, v) => window.localStorage.setItem(PREFIX + K[k], JSON.stringify(v));
  const settle = async () => { let t0 = text(); for (let i = 0; i < 20; i++) { await flush(100); const t1 = text(); if (t1 === t0) break; t0 = t1; } return t0; };
  window.localStorage.clear(); await render();
  await click([...body().querySelectorAll("button, [role=button], div")].filter(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)[0]);
  for (let i = 0; i < 3; i++) await flush();
  const DP0 = clone(DG.PORTFOLIO()), DX0 = clone(DG.EXPENSES());
  const cards = () => [...body().querySelectorAll(".card")].map(textOf).join(" | ");
  const visit = async (P, tabs) => { await unmount(); window.localStorage.clear(); put("portfolio", P); put("expenses", DX0); _src = mulberry(114); await render();
    if (btn(/SHOW ALL TABS/)) await click(btn(/SHOW ALL TABS/));
    const out = {}; for (const t of tabs) { _src = mulberry(114); const b = tabBtn(t); if (!b) { out[t] = "(no tab)"; continue; } await click(b); await flush(150); await settle(); out[t] = cards(); }
    return out; };
  return { DG, DP0, DX0, visit, unmount };
};

// the plans (each from a fresh copy of the example; the example retires in January 2029, dated 2026-04-18, Florida, a $400/month pension)
const PLANS = {
  example: P => clone(P),
  single: P => { const Q = clone(P); Q.single = true; return Q; },
  georgia: P => { const Q = clone(P); Q.stateCode = "GA"; Q.stateName = "Georgia"; return Q; },
  ohioFlat: P => { const Q = clone(P); Q.stateCode = null; Q.stateName = "Ohio"; Q.stateTaxRate = 0.035; return Q; },
  noState: P => { const Q = clone(P); Q.stateCode = null; Q.stateName = ""; Q.stateTaxRate = 0; return Q; },
  // spouse B born 1958 (RMDs at 73 in 2031) before spouse A (born 1964, 75 in 2039)
  bFirst: P => { const Q = clone(P); Q.dobB = "1958-06-01"; return Q; },
  noPension: P => { const Q = clone(P); Q.incomeSources.pension = { ...Q.incomeSources.pension, amount: 0 }; return Q; },
  // dated in its retirement year: the factor from the as-of year to retirement is 1
  asOfRetire: P => { const Q = clone(P); Q.asOf = "2029-01-15"; return Q; },
  // retiring six years after the example (2035, spouse A 71): more inflation between the as-of year and retirement
  late6: P => { const Q = clone(P); Q.retireYear = 2035; return Q; },
};
const C_PLANS = ["example", "noPension", "asOfRetire", "late6", "single"];
const D_TABS = ["withdrawal", "taxes", "irmaa", "what breaks", "income", "ss", "monte carlo"];

if (DUMP) {
  const app = await mountApp(VER), out = {};
  for (const nm of C_PLANS) out[nm] = await app.visit(PLANS[nm](app.DP0), ["backtest", "roth", ...(nm === "example" || nm === "single" ? D_TABS : [])]);
  await app.unmount();
  writeFileSync(process.argv[4], JSON.stringify(out));
  process.exit(0);
}

const M = await import(pathToFileURL(join(HERE, `app_${VER}.mjs`)).href);
const g = M.__g;
const SRC = readFileSync(join(HERE, "..", `${VER}.jsx`), "utf8");
const { Parser } = require("acorn"); const jsx = require("acorn-jsx");
const AST = Parser.extend(jsx()).parse(SRC, { ecmaVersion: 2022, sourceType: "module", locations: true, ranges: true });
const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc" || k === "range") continue; const v = n[k];
  if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
const all = (root, pred, out = [], anc = []) => { if (pred(root, anc)) out.push({ n: root, anc: [...anc] }); anc.push(root); for (const c of kids(root)) all(c, pred, out, anc); anc.pop(); return out; };
const SRCOF = n => SRC.slice(n.range[0], n.range[1]);
const topDecl = name => AST.body.flatMap(s => s.type === "VariableDeclaration" ? s.declarations : []).find(d => d.id && d.id.name === name);
const DOCS = (() => { const d = topDecl("DOCS_HTML"); const n = d && d.init; return n && n.type === "TemplateLiteral" ? n.quasis.map(q => q.value.cooked).join("") : n && n.type === "Literal" ? n.value : ""; })();
const docsNode = topDecl("DOCS_HTML");
const METH = existsSync(join(HERE, "..", "METHODOLOGY.md")) ? readFileSync(join(HERE, "..", "METHODOLOGY.md"), "utf8") : "";

let pass = 0, fail = 0, finished = false;
const T = (n, ok, d = "") => { if (ok) { pass++; if (process.env.T114_VERBOSE) console.log(`  ✓ ${n}`); } else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 500) : ""}`); } };
process.on("exit", () => { if (!finished) { console.log(`t114 SUITE (${VER}): ${pass} passed, ${fail + 1} failed (DIED before the end)`); process.exitCode = 1; } });
console.log(`t114 — THE ROTH LADDER'S RULES TEXT AND BACKTEST'S PENSION (${VER})`);

// ── §A · the source, by AST ──────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  A — the source");
if (!ON("A")) SKIP("A"); else {
  // every user-facing text outside the Field Manual: string literals, template quasis, JSX text
  const inDocs = r => docsNode && r.n.range[0] >= docsNode.range[0] && r.n.range[1] <= docsNode.range[1];
  const texts = all(AST, n => (n.type === "Literal" && typeof n.value === "string") || n.type === "TemplateElement" || n.type === "JSXText").filter(r => !inDocs(r))
    .map(r => ({ line: r.n.loc.start.line, s: r.n.type === "TemplateElement" ? r.n.value.cooked : r.n.value }));
  const hits = re => texts.filter(t => re.test(t.s)).map(t => `L${t.line}`);
  const stateOld = hits(/as on the Taxes tab/), stateHdr = hits(/State tax per My Data/), five = hits(/5-year rule: satisfied|5-year clock: started/);
  // Backtest's and What Breaks' pension divisors: `const <x> = planDollarFactor(_retireYr, <timeline>.asOfYear)`, and the pension term `_pen * 12 / <x>`
  const div = all(AST, n => n.type === "VariableDeclarator" && n.init && n.init.type === "CallExpression" && n.init.callee.name === "planDollarFactor"
    && n.init.arguments.length === 2 && SRCOF(n.init.arguments[0]) === "_retireYr" && /^_tl[A-Z]\.asOfYear$/.test(SRCOF(n.init.arguments[1])));
  const penAt = nm => all(AST, n => n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.id.name === nm && n.init && n.init.type === "ArrowFunctionExpression");
  const pens = [...penAt("annualPen"), ...penAt("annualPenGuar")].map(r => SRCOF(r.n.init.body));
  const btPen = penAt("annualPen").map(r => SRCOF(r.n.init.body)).filter(b => !/yr/.test(b));   // Backtest's has no year parameter (Engines B and D's do)
  if (POST) {
    T(`A-1 EXTINCTION (F-37): no text outside the Field Manual says "as on the Taxes tab" or "State tax per My Data" (got ${[...stateOld, ...stateHdr].join(", ") || "none"})`, stateOld.length === 0 && stateHdr.length === 0);
    T(`A-2 the rules box says where the state's tax is charged: "${ST_NEW}" (once, got ${hits(new RegExp(ST_NEW.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).length})`, texts.filter(t => t.s.includes(ST_NEW)).length === 1);
    T(`A-3 EXTINCTION (D-56): no text says a Roth 5-year rule is satisfied or a clock started (got ${five.join(", ") || "none"}); the one line in their place says they are not modelled`, five.length === 0 && texts.filter(t => t.s.includes("Roth 5-year rules: not modelled")).length === 1);
    const rmdDecl = nm => all(AST, n => n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.id.name === nm)[0];
    const a = rmdDecl("_rmdAR"), b = rmdDecl("_rmdBR");
    T("A-4 (F-37) the ladder's RMD texts read each spouse's own RMD age and birth year from the timeline (`_rmdAR`, `_rmdBR`; none for a single plan)",
      !!a && !!b && /_tlRoth\.rmdAgeA/.test(SRCOF(a.n.init)) && /_tlRoth\.dobA\.year/.test(SRCOF(a.n.init)) && /_tlRoth\.rmdAgeB/.test(SRCOF(b.n.init)) && /_tlRoth\.dobB\.year/.test(SRCOF(b.n.init)) && /_singleR \? null/.test(SRCOF(b.n.init)));
    const ladderEndRmd = texts.length && all(AST, n => n.type === "JSXExpressionContainer" && /_ladderEnd \+ 1/.test(SRCOF(n))).length;
    T(`A-5 EXTINCTION (F-37): no rendered RMD year is the ladder end + 1 (got ${ladderEndRmd})`, ladderEndRmd === 0);
    T(`A-6 (D-79) Backtest's pension divides by the inflation from the as-of year to retirement — the same expression as What Breaks' (divisors: ${div.map(r => r.n.id.name).join(", ")}; terms: ${pens.join(" | ")})`,
      div.length === 2 && div.map(r => r.n.id.name).sort().join() === "_rbBT,_rbWB" && btPen.length === 1 && btPen[0] === "_pen * 12 / _rbBT" && pens.includes("_pen * 12 / _rbWB"));
  } else {
    T(`A-1 ${KD("F-37")}: the header says "State tax per My Data" and the box "as on the Taxes tab"`, stateHdr.length === 1 && stateOld.length === 2);
    T(`A-2 ${KD("D-56")}: the two fixed 5-year lines are in the source`, five.length >= 1);
    T(`A-3 ${KD("D-79")}: Backtest's pension is at face (\`_pen * 12\`); only What Breaks divides`, btPen.length === 1 && btPen[0] === "_pen * 12" && div.length === 1);
  }
}

// ── §B and §C need the rendered app, and §C/§D the prior leg's dump ─────────────────────────────────────────────────────────────────
const app = (ON("B") || ON("C") || ON("D")) ? await mountApp(VER) : null;
let prior = null;
if ((ON("C") || ON("D")) && POST && existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) {
  const f = join(tmpdir(), `t114_${process.pid}.json`);
  const r = spawnSync(process.execPath, [join(HERE, "t114_roth_rules_backtest_pen.mjs"), C_PRIOR, "--dumpdom", f], { cwd: HERE, encoding: "utf8", timeout: 3000000, maxBuffer: 1 << 26 });
  prior = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f);
  if (!prior) T(`C-0 the v6.50 dump ran (rc ${r.status})`, false, (r.stderr || "").slice(-300));
}

// ── §B · the Roth tab ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  B — the Roth tab");
if (!ON("B")) SKIP("B"); else {
  const nA = app.DP0.nameA || "Spouse A", nB = app.DP0.nameB || "Spouse B";
  const R = {}; for (const nm of ["example", "single", "georgia", "ohioFlat", "noState", "bFirst"]) R[nm] = (await app.visit(PLANS[nm](app.DP0), ["roth"])).roth;
  const ex = R.example;
  if (POST) {
    T(`B-1 the example's header: federal tax only, and each spouse's first RMD — ${nA} at 75 (2039), ${nB} at 75 (2041)`,
      ex.includes("Federal tax only (state tax: Taxes tab, and the comparator below)") && ex.includes(`RMDs: ${nA} at 75 (2039), ${nB} at 75 (2041)`) && !/State tax per My Data/.test(ex),
      (ex.match(/Tax brackets \(current law\).{0,160}/) || [""])[0]);
    T(`B-2 the example's rules box: Florida — no state income tax (unchanged); RMDs start 2039 (${nA} age 75) and 2041 (${nB} age 75); the 5-year line`,
      ex.includes("Florida — no state income tax") && ex.includes(`RMDs start 2039 (${nA} age 75) and 2041 (${nB} age 75) — conversion reduces these`) && ex.includes(FIVE_NEW) && !/5-year rule: satisfied|5-year clock: started/.test(ex),
      (ex.match(/RMDs start.{0,80}/) || [""])[0]);
    T(`B-3 a single plan: one RMD in the header (75, 2039) and in the box`, R.single.includes("RMDs at 75 (2039)") && R.single.includes(`RMDs start 2039 (${nA} age 75) — conversion reduces these`) && !/RMDs: /.test(R.single),
      (R.single.match(/│ RMDs.{0,40}/) || [""])[0]);
    T(`B-4 Georgia: "${`Georgia — its own state income tax, ${ST_NEW}`}"`, R.georgia.includes(`Georgia — its own state income tax, ${ST_NEW}`) && !R.georgia.includes(ST_OLD));
    T(`B-5 a flat 3.5% "Ohio" with no state chosen: named with its rate and where it is charged`, R.ohioFlat.includes(`Ohio — a flat 3.50% state tax on taxable income, ${ST_NEW}`));
    const NOST = "No state chosen — the model charges no state income tax. Choose your state in My Data to model it.";
    T("B-6 no state: the no-state message, unchanged (NO_STATE_CHOSEN_MSG), and no where-charged clause", R.noState.includes(NOST) && !R.noState.includes(ST_NEW), (R.noState.match(/Florida|No state.{0,120}/) || [""])[0]);
    T(`B-7 spouse B born 1958 (RMDs at 73 in 2031) before A: each named with their own year — ${nB} at 73 (2031), ${nA} at 75 (2039)`,
      R.bFirst.includes(`RMDs: ${nA} at 75 (2039), ${nB} at 73 (2031)`) && R.bFirst.includes(`RMDs start 2039 (${nA} age 75) and 2031 (${nB} age 73)`), (R.bFirst.match(/│ RMDs.{0,60}/) || [""])[0]);
  } else {
    T(`B-1 ${KD("F-37")}: the example's header says "State tax per My Data" and "RMDs at 75 (2041)" — A's age, the later spouse's year`, ex.includes("State tax per My Data") && ex.includes("RMDs at 75 (2041)"));
    T(`B-2 ${KD("D-56")}: every plan reads "Roth 401K 5-year rule: satisfied" and "Roth IRA 5-year clock: started (example)"`,
      ["example", "single", "georgia"].every(k => R[k].includes("Roth 401K 5-year rule: satisfied") && R[k].includes("Roth IRA 5-year clock: started (example)")));
    T(`B-3 ${KD("F-37")}: Georgia's line says "as on the Taxes tab"`, R.georgia.includes(`Georgia — its own state income tax, ${ST_OLD}`));
  }
}

// ── §C · Backtest against v6.50 ────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  C — Backtest");
const money = t => [...t.matchAll(/\$(\d+\.\d\d)M/g)].map(m => +m[1]);
if (!ON("C")) SKIP("C"); else if (!POST) {
  console.log("     (§C: the v6.50 leg — Backtest's face-value pension is pinned by §A)");
} else if (!prior) {
  console.log(`     (§C: no dom_${C_PRIOR}.cjs in this run folder — skipped)`);
} else {
  const cur = {}; for (const nm of C_PLANS) cur[nm] = (await app.visit(PLANS[nm](app.DP0), ["backtest"])).backtest;
  for (const nm of ["noPension", "asOfRetire"]) T(`C-1 ${nm === "noPension" ? "with no pension" : "dated in its retirement year (the factor is 1)"}, Backtest reads exactly as v6.50's`,
    normVer(cur[nm]) === normVer(prior[nm].backtest) && cur[nm].length > 500, (() => { const a = normVer(cur[nm]), b = normVer(prior[nm].backtest); let i = 0; while (i < a.length && a[i] === b[i]) i++; return `@${i}: …${a.slice(i - 40, i + 40)}… vs …${b.slice(i - 40, i + 40)}…`; })());
  const cmp = nm => { const a = money(cur[nm]), b = money(prior[nm].backtest); return { n: a.length, same: a.length === b.length, up: a.filter((x, i) => x > b[i] + 1e-9).length, down: a.filter((x, i) => x < b[i] - 1e-9).length, drop: b.reduce((s, x, i) => s + (x - a[i]), 0) }; };
  const ex = cmp("example"), late = cmp("late6");
  T(`C-2 the example: every real balance Backtest prints (${ex.n}) is no higher than v6.50's, and ${ex.down} are lower — the pension counted at its worth at retirement`,
    ex.same && ex.n >= 8 && ex.up === 0 && ex.down > 0, JSON.stringify(ex));
  T(`C-3 retiring six years later (2035): no balance higher, and the total fall larger than the example's (${late.drop.toFixed(2)}M against ${ex.drop.toFixed(2)}M) — more inflation to retirement`,
    late.same && late.up === 0 && late.down > 0 && late.drop > ex.drop, JSON.stringify(late));
}

// ── §D · nothing else moved ────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  D — every other tab");
if (ON("D") && POST && existsSync(join(HERE, "..", `${C_PRIOR}.jsx`))) {
  // D-0: every top-level statement outside the component and the Field Manual reads as v6.50's (the version strings normalised) — the engines
  // (A to D, both Monte Carlo engines, the timeline, the tax code) are module-level, so this release cannot have touched one.
  const PSRC = readFileSync(join(HERE, "..", `${C_PRIOR}.jsx`), "utf8");
  const PAST = Parser.extend(jsx()).parse(PSRC, { ecmaVersion: 2022, sourceType: "module", ranges: true });
  const keyOf = (st, i) => { const d = st.type === "VariableDeclaration" ? st.declarations[0] : st.type === "ExportNamedDeclaration" || st.type === "ExportDefaultDeclaration" ? st.declaration : st;
    return (d && d.id && d.id.name) || (d && d.declarations && d.declarations[0].id.name) || `#${st.type}`; };
  const tops = (ast, src) => { const m = new Map(); ast.body.forEach((st, i) => { let k = keyOf(st, i); while (m.has(k)) k += "'"; m.set(k, normVer(src.slice(st.range[0], st.range[1]))); }); return m; };
  const a = tops(AST, SRC), b = tops(PAST, PSRC), skip = new Set(["DOCS_HTML", "DangerCloseMain"]);
  const moved = [...new Set([...a.keys(), ...b.keys()])].filter(k => !skip.has(k) && a.get(k) !== b.get(k));
  T(`D-0 every module-level declaration but the component and the Field Manual reads as v6.50's (${a.size} statements; moved: ${moved.join(", ") || "none"})`,
    moved.length === 0 && a.size > 250 && a.has("DangerCloseMain") && a.has("DOCS_HTML"));
}
if (!ON("D")) SKIP("D"); else if (!POST) console.log("     (§D: the v6.50 leg has nothing to compare with)");
else if (!prior) console.log(`     (§D: no dom_${C_PRIOR}.cjs in this run folder — skipped)`);
else {
  const diffs = [];
  for (const nm of ["example", "single"]) { const cur = await app.visit(PLANS[nm](app.DP0), [...D_TABS, "roth"]);
    for (const t of D_TABS) { const a = normVer(cur[t]), b = normVer(prior[nm][t]); if (a !== b || a.length < 300) { let i = 0; while (i < a.length && a[i] === b[i]) i++; diffs.push(`${nm}/${t} @${i}: …${a.slice(Math.max(0, i - 50), i + 50)}…`); } }
    // the Roth tab with the five changed texts masked on both sides, each exactly once a side
    const mk = (s, side) => { let n = 0; const sub = (re) => { s = s.replace(re, () => { n++; return "#"; }); };
      sub(side ? /State tax per My Data/ : /Federal tax only \(state tax: Taxes tab, and the comparator below\)/);
      sub(side ? /RMDs at \d+ \(\d{4}\)/ : (nm === "single" ? /RMDs at \d+ \(\d{4}\)/ : /RMDs: .{1,40}? at \d+ \(\d{4}\), .{1,40}? at \d+ \(\d{4}\)/));
      sub(side ? /RMDs start \d{4} \([^)]*\)/ : (nm === "single" ? /RMDs start \d{4} \([^)]*\)/ : /RMDs start \d{4} \([^)]*\) and \d{4} \([^)]*\)/));
      sub(side ? /Roth 401K 5-year rule: satisfied\s*Roth IRA 5-year clock: started \(example\)/ : /Roth 5-year rules: not modelled — every Roth withdrawal is treated as qualified \(no tax, no penalty\)/);
      return { s, n }; };
    const a = mk(normVer(cur.roth), false), b = mk(normVer(prior[nm].roth), true);
    if (a.s !== b.s || a.n !== 4 || b.n !== 4) { let i = 0; while (i < a.s.length && a.s[i] === b.s[i]) i++; diffs.push(`${nm}/roth masks ${a.n}/${b.n} @${i}: …${a.s.slice(Math.max(0, i - 60), i + 60)}… vs …${b.s.slice(Math.max(0, i - 60), i + 60)}…`); } }
  T(`D-1 on the example and a single plan, the Withdrawal, Taxes, IRMAA, What Breaks, Income, Social Security and Monte Carlo tabs read as v6.50's, and the Roth tab does but for its header's state and RMD texts, the box's RMD line and the 5-year line (Florida's state line unchanged)`,
    diffs.length === 0, diffs.slice(0, 3).join(" ‖ "));
}

// ── §E · the copy ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  E — the copy");
if (!ON("E")) SKIP("E"); else {
  const i = DOCS.indexOf("<li><strong>The Roth ladder’s rules text, and Backtest’s pension (v6.51).</strong>");
  if (POST) {
    const li = i < 0 ? "" : DOCS.slice(i, DOCS.indexOf("</li>", i));
    const notes = [...DOCS.matchAll(/<li><strong>[^<]*\((v\d\.\d\d)\)\.?<\/strong>/g)].map(m => m[1]);
    // v6.52: a later release's note goes above it — the v6.51 note is first among the notes of v6.51 and earlier.
    const at651 = notes.indexOf("v6.51");
    T(`E-1 §13's v6.51 note is its first release note (or follows only later releases' notes) and names all three (first: ${notes[0]})`, at651 >= 0 && notes.slice(0, at651).every(v => v > "v6.51") && /federal tax only/.test(li) && /first RMD year/.test(li) && /not modelled/.test(li) && /What Breaks has since v6\.30/.test(li));
    if (METH) { const s = METH.indexOf("## The Roth ladder's rules text, and Backtest's pension (v6.51)"), sec = s < 0 ? "" : METH.slice(s, METH.indexOf("\n## ", s + 5));
      const bt = METH.slice(METH.indexOf("## 2. Historical backtest"), METH.indexOf("## 3. Mortality"));
      T("E-2 METHODOLOGY: the new section (DN-1 to DN-4, measured) and §2 Historical backtest's pension at its real worth at retirement", s > 0 && /DN-1/.test(sec) && /DN-4/.test(sec) && /Measured/.test(sec) && /real worth at retirement/.test(bt)); }
  } else T(`E-1 ${KD("F-37")}: no v6.51 note`, i < 0);
}

if (app) await app.unmount();
finished = true;
console.log(`\nt114 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
