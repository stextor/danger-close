// t116 — INCOME STREAMS WITHOUT A COLA IN TODAY'S DOLLARS ON THE DISPLAY LINES (D-82) (docs/SCOPE_D82_STREAMS_TODAYS_DOLLARS.md, DQ-1 to DQ-4 (a)).
// NEW at v6.53. Both legs; the v6.52 leg pins the defect as `[KNOWN DEFECT 2026-12-19, D-82 — flips at v6.53]`.
//   Run: node t116_streams_todays_dollars.mjs v653   |   node t116_streams_todays_dollars.mjs v652
//
// WHAT WAS WRONG (v6.52). A stream entered without a COLA is fixed in nominal dollars, as the pension is. Two display lines read the streams
// with a COLA factor of 1 — the Income tab's `_stAt` (every income figure on the tab) and the Stress tab's survivor sentence (`_str`, which
// says "in today's dollars") — so a no-COLA stream was counted at the amount paid in a later year, beside Social Security, the pension (in
// today's dollars from v6.52, D-81) and the expense table, all in today's dollars. A COLA'd stream was right. The engines pay a no-COLA stream
// at face in each year's own dollars, which is right, and are not touched.
//
// SECTIONS. §A the source by AST: the helper `streamsTodayAt` (streamsMonthlyAt(year, F) ÷ F, F the plan's dollar factor to the year, at least
// the as-of year); EXTINCTION — no call in the component reads the streams with a COLA factor of 1 (a literal 1, or none given, which
// defaults to 1); the two sites read the helper; no engine does; the steady state reads the streams at the pension's date (DQ-3). §B the
// helper against arithmetic. §C the Income and Stress tabs rendered against v6.52's (dumped in a child process to a file; runs where
// dom_v652.cjs is in the folder): on the streams fixture each figure moves by exactly the no-COLA streams' loss in its own year, computed
// here from the fixture's entries and the rendered app's inflation; the example (no streams) and the fixture with every stream COLA'd read
// identically; a variant (spouse A at 70; A's consulting to 2036) shows DQ-3's date and the survivor rule. §D every module-level declaration but the component, the Field Manual and the helper identical to v6.52's; every other tab
// identical on all three plans. §E the copy: the Field Manual, METHODOLOGY and the stream list's note (DQ-2).
import { createRequire } from "module";
import { existsSync, readFileSync, writeFileSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath, pathToFileURL } from "url";
import "./env_dom.mjs";
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(116); Math.random = () => _src();
globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.FileReader = window.FileReader;
console.error = () => {}; console.warn = () => {};

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v653";
const DUMP = process.argv[3] === "--dumpdom";
const KNOWN_VERSIONS = ["v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST = ["v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const U674 = ["v674", "v675", "v676"].includes(VER);   // v6.74 (D-75): the pay of a spouse who retires later counts
const C_PRIOR = "v652";                // §C/§D's prior leg — a constant, so the registrar cannot widen it
const KD = `[KNOWN DEFECT 2026-12-19, D-82 — flips at v6.53]`;
const require = createRequire(import.meta.url);
const clone = o => JSON.parse(JSON.stringify(o));
const normVer = t => String(t).replace(/v6\.(52|53)\b/g, "v6.xx").replace(/\bv6(52|53)\b/g, "v6xx");
// The two texts v6.53 adds on every plan: the stream list's note (DQ-2; on any plan with a stream) and §13's note (the Field Manual tab).
const DQ2 = " This tab's income figures count a stream without COLA in today's dollars in the year each figure describes, as they count the pension (v6.53).";
const FMN = /Income streams without a COLA in today’s dollars \(v6\.53\)\.[\s\S]*?in its own year’s dollars\./;
const norm = t => normVer(String(t).split(DQ2).join("").replace(FMN, ""));
const ON = x => !process.env.T116_SECTIONS || process.env.T116_SECTIONS.split(",").includes(x);   // the negative controls' switch only
const SKIP = x => console.log(`     (§${x}: skipped by T116_SECTIONS — the controls' switch)`);
const FIXP = join(HERE, "tools", "fixture", "f20_streams_plan.json");
const FIX = existsSync(FIXP) ? JSON.parse(readFileSync(FIXP, "utf8")) : null;
const ENGINES = ["runMonteCarlo", "runExtendedMC", "computeIrmaaPlan", "computeWithdrawalPlan", "computeTaxPlan", "runRothStrategies", "workEarners"];

// ── the rendered app (t115's mount) ──────────────────────────────────────────────────────────────────────────────────────────────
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
  const tabBtns = () => [...body().querySelectorAll("button.tab")];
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
  const visit = async (P, X, only = null) => { await unmount(); window.localStorage.clear(); put("portfolio", P); put("expenses", X); _src = mulberry(116); await render();
    if (btn(/SHOW ALL TABS/)) await click(btn(/SHOW ALL TABS/));
    const tl = DG.PLAN_TIMELINE(), ym = d => d.year * 12 + (d.month || 1);
    const last = tl.single ? ym(tl.medicareA) : ym(tl.medicareB), R = tl.retireDate.year, ph3 = Math.max(R * 12 + 1, last);
    const out = { infl: DG.expectedInflation(), asOf: tl.asOfYear, retire: R, ph3Year: Math.floor((ph3 - 1) / 12),
      allYear: Math.max(R, tl.ssA_date.year, tl.single ? 0 : tl.ssB_date.year), tabs: {} };
    for (const b of tabBtns()) { const nm = b.textContent.trim().toLowerCase(); if (only && !only.includes(nm)) continue; _src = mulberry(116); const bb = tabBtns().find(x => x.textContent.trim().toLowerCase() === nm);
      await click(bb); await flush(150); await settle(); out.tabs[nm] = cards(); }
    return out; };
  return { DG, DP0, DX0, visit, unmount };
};

const PLANS = FIX ? {
  fixture: () => [clone(FIX.P), clone(FIX.X)],
  allCola: () => { const P = clone(FIX.P); P.incomeStreams = P.incomeStreams.map(s => ({ ...s, cola: true })); return [P, clone(FIX.X)]; },
  // the build review's variant: spouse A claims at 70 (2034), after the last Medicare month (2031), so the steady state's date (DQ-3) is 2034,
  // not 2031; and spouse A's consulting runs to 2036, so a stream of the spouse who dies at 70 (2034) is running when the survivor is alone
  lateA: () => { const P = clone(FIX.P), t = P.incomeSources.ssA.tableByAge || {};
    P.incomeSources.ssA = { ...P.incomeSources.ssA, plannedAge: 70, planned: t[70] || t["70"] || P.incomeSources.ssA.planned };
    P.incomeStreams = P.incomeStreams.map(s => s.owner === "A" ? { ...s, endYear: 2036 } : s); return [P, clone(FIX.X)]; },
} : {};
const C_PLANS = ["fixture", "allCola", "example", "lateA"];
const ALL_TABS = ["fixture", "allCola", "example"];   // the plans whose every tab is read (§D-1); lateA reads the Income and Stress tabs only
const runPlans = async ver => { const app = await mountApp(ver), out = {};
  for (const nm of C_PLANS) { const [P, X] = nm === "example" ? [clone(app.DP0), clone(app.DX0)] : PLANS[nm](); out[nm] = await app.visit(P, X, ALL_TABS.includes(nm) ? null : ["income", "stress"]); }
  await app.unmount(); return out; };

if (DUMP) { const out = await runPlans(VER); writeFileSync(process.argv[4], JSON.stringify(out)); process.exit(0); }

const SRC = readFileSync(join(HERE, "..", `${VER}.jsx`), "utf8");
const { Parser } = require("acorn"); const jsx = require("acorn-jsx");
const parse = src => Parser.extend(jsx()).parse(src, { ecmaVersion: 2022, sourceType: "module", locations: true, ranges: true });
const AST = parse(SRC);
const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc" || k === "range") continue; const v = n[k];
  if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
const all = (root, pred, out = []) => { if (pred(root)) out.push(root); for (const c of kids(root)) all(c, pred, out); return out; };
const SRCOF = n => SRC.slice(n.range[0], n.range[1]);
const topDecl = name => AST.body.flatMap(s => s.type === "VariableDeclaration" ? s.declarations : s.type === "FunctionDeclaration" ? [s] : s.type === "ExportDefaultDeclaration" || s.type === "ExportNamedDeclaration" ? [s.declaration] : []).find(d => d && d.id && d.id.name === name);
const DOCS = (() => { const d = topDecl("DOCS_HTML"); const n = d && d.init; return n && n.type === "Literal" ? n.value : n && n.type === "TemplateLiteral" ? n.quasis.map(q => q.value.cooked).join("") : ""; })();
const METH = existsSync(join(HERE, "..", "METHODOLOGY.md")) ? readFileSync(join(HERE, "..", "METHODOLOGY.md"), "utf8") : "";

let pass = 0, fail = 0, finished = false;
const T = (n, ok, d = "") => { if (ok) { pass++; if (process.env.T116_VERBOSE) console.log(`  ✓ ${n}`); } else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 600) : ""}`); } };
process.on("exit", () => { if (!finished) { console.log(`t116 SUITE (${VER}): ${pass} passed, ${fail + 1} failed (DIED before the end)`); process.exitCode = 1; } });
console.log(`t116 — INCOME STREAMS WITHOUT A COLA IN TODAY'S DOLLARS ON THE DISPLAY LINES (${VER})`);

// The tab blocks: the outermost `&&` chain whose leftmost operand is `activeTab === "<id>"`.
const leftmost = n => n.type === "LogicalExpression" && n.operator === "&&" ? leftmost(n.left) : n;
const isTest = (n, id) => n.type === "BinaryExpression" && n.operator === "===" && n.left.type === "Identifier" && n.left.name === "activeTab" && n.right.type === "Literal" && n.right.value === id;
const blocksOf = id => { const c = all(AST, n => n.type === "LogicalExpression" && n.operator === "&&" && isTest(leftmost(n), id));
  return c.filter(n => !c.some(o => o !== n && o.range[0] <= n.range[0] && n.range[1] <= o.range[1])); };
const callsTo = (root, name) => all(root, n => n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === name);
// A read at a COLA factor of 1: `streamsMonthlyAt(y)` / `streamsMonthlyAt(y, 1)` / `streamsMonthlyAt(y, 1.0, …)` / `streamsMonthlyAt(y, undefined, …)`
// or `void 0` (the default, 1 — the controls' K5), or `streamsAnnualAt(y)` /
// `streamsAnnualAt(y, { … })` whose object has no `colaFactor` key, or has `colaFactor: 1` (its `opts.colaFactor || 1` default). An object
// built elsewhere (`streamsAnnualAt(y, o)`) is not resolved here and is reported, so a future one is looked at rather than passed.
const isOne = n => !!n && ((n.type === "Literal" && n.value === 1) || (n.type === "Identifier" && n.name === "undefined")
  || (n.type === "UnaryExpression" && n.operator === "void"));   // 1, or a value that leaves the default (1) in place
const atFactorOne = root => [
  ...callsTo(root, "streamsMonthlyAt").filter(c => c.arguments.length < 2 || isOne(c.arguments[1])),
  ...callsTo(root, "streamsAnnualAt").filter(c => { const o = c.arguments[1]; if (!o) return true; if (o.type !== "ObjectExpression") return true;
    const p = o.properties.find(q => q.type === "Property" && !q.computed && (q.key.name || q.key.value) === "colaFactor"); return !p || isOne(p.value) || (p.value.type === "Literal" && !p.value.value); }),   // `opts.colaFactor || 1`: a falsy literal is 1 too
].map(c => `L${c.loc.start.line}: ${SRCOF(c).slice(0, 80)}`);

// ── §A · the source ──────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  A — the source");
if (!ON("A")) SKIP("A"); else {
  const comp = topDecl("DangerCloseMain"), helper = topDecl("streamsTodayAt");
  T("A-0 the component and the Income and Stress tabs' blocks are found", !!comp && blocksOf("income").length > 0 && blocksOf("stress").length > 0);
  const one = comp ? atFactorOne(comp) : ["(no component)"];
  if (POST) {
    const hs = helper ? SRCOF(helper) : "";
    T(`A-1 \`streamsTodayAt(yr, opts, tl)\`: streamsMonthlyAt(yr, F, opts)${U674 ? ", less what comes out of a working spouse B's pay," : ""} ÷ F, F = planDollarFactor(the year, at least the as-of year)`,
      !!helper && /const y = Math\.max\(Number\(yr\) \|\| 0, tl\.asOfYear\)/.test(hs) && /const F = planDollarFactor\(y, tl\.asOfYear\)/.test(hs) && (U674 ? hs.includes("return (streamsMonthlyAt(yr, F, opts) - (opts.aliveB === false ? 0 : laterBOutAt(yr, F).all / 12)) / F") : /return streamsMonthlyAt\(yr, F, opts\) \/ F/.test(hs)));
    T(`A-2 EXTINCTION (D-82): no call in the component reads the streams at a COLA factor of 1 (${one.join(" ; ") || "none"})`, one.length === 0);
    const inc = blocksOf("income").reduce((s, b) => s + callsTo(b, "streamsTodayAt").length, 0), str = blocksOf("stress").reduce((s, b) => s + callsTo(b, "streamsTodayAt").length, 0);
    T(`A-3 the Income tab's _stAt and the Stress tab's survivor line read streamsTodayAt (Income ${inc}, Stress ${str})`, inc >= 1 && str >= 1
      && blocksOf("income").some(b => all(b, n => n.type === "VariableDeclarator" && n.id.name === "_stAt" && /streamsTodayAt\(/.test(SRCOF(n.init))).length === 1)
      && blocksOf("stress").some(b => all(b, n => n.type === "VariableDeclarator" && n.id.name === "_str" && /streamsTodayAt\(E\.from, \{ aliveA: E\.survivorIsA, aliveB: !E\.survivorIsA \}\)/.test(SRCOF(n.init))).length === 1));
    const eng = ENGINES.filter(nm => { const d = topDecl(nm); return !d || callsTo(d, "streamsTodayAt").length > 0; });
    T(`A-4 no engine reads the helper — the engines pay a stream without a COLA at face in each year's own dollars (${eng.join(", ") || "none"}); each engine is found`, eng.length === 0);
    const refs = all(comp, n => n.type === "Identifier" && ["streamsMonthlyAt", "streamsAnnualAt", "streamsTodayAt"].includes(n.name)).length;
    const callees = all(comp, n => n.type === "CallExpression" && n.callee.type === "Identifier" && ["streamsMonthlyAt", "streamsAnnualAt", "streamsTodayAt"].includes(n.callee.name)).length;
    T(`A-6 every mention of a stream reader in the component is a direct call — no alias, \`.call\` or pass-through that A-2 could not see (${refs} mentions, ${callees} calls)`, refs === callees && callees >= 3);
    const fe = blocksOf("income").flatMap(b => all(b, n => n.type === "VariableDeclarator" && n.id.name === "_firstEnd")).map(n => SRCOF(n.init));
    T("A-7 the warning about a counted stream that ends reads the streams at the steady state's date too (the build review: after DQ-3 a stream can count there and not at the last Medicare month)",
      fe.length === 1 && /_countedAt\(Math\.floor\(\(_steadyYM - 1\) \/ 12\)\)/.test(fe[0]) && /_countedAt\(Math\.floor\(\(ph3Start - 1\) \/ 12\)\)/.test(fe[0]));
    const sy = blocksOf("income").flatMap(b => all(b, n => n.type === "VariableDeclarator" && ["_steadyYM", "_steadyInc"].includes(n.id.name))).map(n => `${n.id.name}=${SRCOF(n.init).replace(/\s+/g, "")}`).sort();
    T(`A-5 DQ-3: the steady state reads the streams at the pension's date (${sy.join(" ; ")})`,
      sy.join(" ; ") === "_steadyInc=_incAt(_steadyYM)+_stAt(_steadyYM) ; _steadyYM=Math.max(ph3Start,_allYrInc*12+1" + (U674 ? ",_bStopYM||0)" : ")"));
  } else {
    T(`A-1 ${KD}: no helper`, !helper);
    T(`A-2 ${KD}: the component reads the streams at a COLA factor of 1 at two sites, the Income tab's and the Stress tab's (${one.join(" ; ")})`,
      one.length === 2 && blocksOf("income").some(b => atFactorOne(b).length === 1) && blocksOf("stress").some(b => atFactorOne(b).length === 1));
  }
}

// ── §B · the helper, by arithmetic ───────────────────────────────────────────────────────────────────────────────────────────
console.log("  B — the helper");
if (!ON("B")) SKIP("B"); else if (!POST) console.log("     (§B: the v6.52 leg has no helper — §A pins it)"); else {
  const M = await import(pathToFileURL(join(HERE, `app_${VER}.mjs`)).href);
  const g = M.__g, tst = M.__test, tl = g.PLAN_TIMELINE(), i = g.expectedInflation(), a = tl.asOfYear, keep = g.PORTFOLIO().incomeStreams;
  const set = arr => { g.PORTFOLIO().incomeStreams = arr; };
  const S = (m, cola, extra = {}) => ({ label: "s", kind: "other", owner: "joint", monthly: m, startYear: a - 10, endYear: 9999, cola, tax: "ordinary", ...extra });
  const f = y => Math.pow(1 + i, Math.max(y, a) - a), ys = [a - 3, a, a + 3, a + 5, a + 20];
  const near = (x, y) => Math.abs(x - y) < 1e-9;
  set([S(1000, true)]);
  T(`B-1 a COLA'd stream is unchanged in every year (${ys.join(", ")}): $1,000`, ys.every(y => near(tst.streamsTodayAt(y, {}, tl), 1000)), ys.map(y => tst.streamsTodayAt(y, {}, tl)).join());
  set([S(2000, false)]);
  T(`B-2 a stream without a COLA is the amount ÷ (1 + ${(i * 100).toFixed(3)}%)^(year − ${a}), unrounded`, ys.every(y => near(tst.streamsTodayAt(y, {}, tl), 2000 / f(y))) && tst.streamsTodayAt(a + 5, {}, tl) < 2000,
    ys.map(y => tst.streamsTodayAt(y, {}, tl)).join());
  T("B-3 a year at or before the as-of year is today: the amount as paid", near(tst.streamsTodayAt(a - 3, {}, tl), 2000) && near(tst.streamsTodayAt(a, {}, tl), 2000));
  set([S(1000, true), S(2000, false), S(500, false, { startYear: a + 4, endYear: a + 6 }), S(700, false, { owner: "A" })]);
  const y5 = a + 5, want5 = 1000 + (2000 + 500 + 700) / f(y5);
  T(`B-4 a mixed list, ${y5}: $1,000 + ($2,000 + $500 + $700) ÷ ${f(y5).toFixed(6)} = ${want5.toFixed(4)}; the $500 stream outside its years is left out`,
    near(tst.streamsTodayAt(y5, {}, tl), want5) && near(tst.streamsTodayAt(a + 7, {}, tl), 1000 + 2700 / f(a + 7)), tst.streamsTodayAt(y5, {}, tl));
  T("B-5 the options pass through: spouse A not alive drops A's stream; a kind filter", near(tst.streamsTodayAt(y5, { aliveA: false }, tl), 1000 + 2500 / f(y5))
    && near(tst.streamsTodayAt(y5, { kind: "work" }, tl), 0));
  set([]);
  T("B-6 no streams: 0", tst.streamsTodayAt(a + 5, {}, tl) === 0);
  set(keep);
  // the scope's figures, by hand (BULL-LEANING 2.535%, as-of 2026): 2029 $1,200 + $2,500 ÷ 1.02535³ = $3,519; 2031 $1,200 + ($2,500 + $12,500 + $600) ÷ 1.02535⁵ = $14,965
  const r = 1.02535;
  T("B-7 the scope's figures, by hand: $3,519 at retirement (2029) and $14,965 at the steady state (2031), against $3,700 and $16,800 at face",
    Math.round(1200 + 2500 / r ** 3) === 3519 && Math.round(1200 + 15600 / r ** 5) === 14965);
}

// ── §C/§D need the rendered app and the prior leg's dump ─────────────────────────────────────────────────────────────────────
let prior = null, cur = null;
if ((ON("C") || ON("D")) && POST && FIX && existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) {
  const f = join(tmpdir(), `t116_${process.pid}.json`);
  const r = spawnSync(process.execPath, [join(HERE, "t116_streams_todays_dollars.mjs"), C_PRIOR, "--dumpdom", f], { cwd: HERE, encoding: "utf8", timeout: 3000000, maxBuffer: 1 << 26 });
  prior = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f);
  if (!prior) T(`C-0 the v6.52 dump ran (rc ${r.status})`, false, (r.stderr || "").slice(-300));
  else cur = await runPlans(VER);
}

// ── §C · the Income and Stress tabs, against v6.52 ───────────────────────────────────────────────────────────────────────────
console.log("  C — the Income and Stress tabs");
const num = s => s == null ? NaN : Number(String(s).replace(/[$,]/g, ""));
const grab = (t, re) => { const m = (t || "").match(re); return m ? m.slice(1) : null; };
// The fixture's streams, read here from the JSON (not from the app): the amount at face in a year, and in today's dollars at the rendered
// app's inflation and as-of year. alive: which spouse's own streams still run (a joint stream always does).
const streamsOf = P => P.incomeStreams || [];
const faceAt = (P, y, alive = { A: true, B: true }) => streamsOf(P).filter(s => y >= s.startYear && y <= s.endYear && (s.owner === "joint" || alive[s.owner])).reduce((t, s) => t + s.monthly, 0);
const todayAt = (P, y, infl, a, alive = { A: true, B: true }) => streamsOf(P).filter(s => y >= s.startYear && y <= s.endYear && (s.owner === "joint" || alive[s.owner]))
  .reduce((t, s) => t + (s.cola ? s.monthly : s.monthly / Math.pow(1 + infl, Math.max(y, a) - a)), 0);
if (!ON("C")) SKIP("C"); else if (!POST) console.log("     (§C: the v6.52 leg — §A pins the defect)");
else if (!prior) console.log(`     (§C: no dom_${C_PRIOR}.cjs or no fixture in this run folder — skipped)`);
else {
  const F0 = prior.fixture, F1 = cur.fixture, P = FIX.P, i = F1.infl, a = F1.asOf;
  const face = y => faceAt(P, y), today = y => Math.round(todayAt(P, y, i, a));
  T(`C-1 the rendered app's inflation, as-of year and dates are v6.52's (${(i * 100).toFixed(3)}%, ${a}; retiring ${F1.retire}, last Medicare ${F1.ph3Year}, every check ${F1.allYear})`,
    i === F0.infl && a === F0.asOf && i > 0 && F1.retire === F0.retire && F1.ph3Year === F0.ph3Year && F1.allYear === F0.allYear);
  const I0 = F0.tabs.income, I1 = F1.tabs.income, R = F1.retire, yOld = F1.ph3Year, ySteady = Math.max(F1.ph3Year, F1.allYear);
  // the coverage before spouse A's Social Security: at retirement
  const covA = t => grab(t, /Income Coverage \(pre-Spouse A SS\)\s*(\d+)%\s*\$([\d,]+) of \$([\d,]+)\/mo/);
  T(`C-2 Income: the coverage before spouse A's Social Security moves by $${today(R) - face(R)} (${R}: $${face(R).toLocaleString()} at face → $${today(R).toLocaleString()}), its spending unchanged`,
    covA(I0) && covA(I1) && num(covA(I1)[1]) === num(covA(I0)[1]) - face(R) + today(R) && covA(I1)[2] === covA(I0)[2] && today(R) < face(R), `${covA(I0)} → ${covA(I1)}`);
  // the steady state: v6.52 read the streams at the last Medicare month's year at face; v6.53 at the pension's year (DQ-3) in today's dollars
  const covF = t => grab(t, /Income Coverage \(full SS\)\s*(\d+)%\s*\$([\d,]+) of \$([\d,]+)\/mo/);
  T(`C-3 Income: the steady-state coverage's income moves from $${face(yOld).toLocaleString()} of streams (${yOld}, at face) to $${today(ySteady).toLocaleString()} (${ySteady}, today's dollars)`,
    covF(I0) && covF(I1) && num(covF(I1)[1]) === num(covF(I0)[1]) - face(yOld) + today(ySteady) && covF(I1)[2] === covF(I0)[2], `${covF(I0)} → ${covF(I1)}`);
  const sent = t => grab(t, /fixed income plus \$([\d,]+)\/mo of other income/);
  T(`C-4 Income: the steady-state sentence names $${today(ySteady).toLocaleString()}/mo of other income (v6.52: $${face(yOld).toLocaleString()})`,
    sent(I0) && sent(I1) && num(sent(I0)[0]) === face(yOld) && num(sent(I1)[0]) === today(ySteady), `${sent(I0)} → ${sent(I1)}`);
  // the after-payments figure, when the fixture's car payment ends
  const ppM = t => grab(t, /Monthly Shortfall \(after ([^)]+) ends\)\s*(-?\$[\d,]+)\s*(?:income exceeds spending by \$([\d,]+)\/mo|income equals spending|\$[\d,]+\/yr from portfolio), from (\w+) (\d{4})/);
  const pp0 = ppM(I0), pp1 = ppM(I1);
  if (pp0 && pp1) { const yP = +pp1[4], d = today(yP) - face(yP);
    const sur = x => x[2] != null ? num(x[2]) : -num(x[1].replace("-", ""));   // a surplus as +, a shortfall as −
    T(`C-5 Income: after ${pp1[0]} ends (${pp1[3]} ${yP}) the figure moves by $${d} (${yP}: $${face(yP).toLocaleString()} → $${today(yP).toLocaleString()})`,
      pp0[3] === pp1[3] && pp0[4] === pp1[4] && sur(pp1) === sur(pp0) + d, `${pp0} → ${pp1}`);
  } else T("C-5 Income: the after-payments figure is found on both legs", false, `${pp0} / ${pp1}`);
  // the phase cards: each phase's income at its start; the first phase's draw by the same, the other way
  const phases = t => [...(t || "").matchAll(/PHASE — [A-Z +]+?(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})[^|]*?INCOME \$([\d,]+)(?:DRAW −\$([\d,]+)\/mo)?/g)].map(m => [+m[1], num(m[2]), m[3] == null ? null : num(m[3])]);
  const ph0 = phases(I0), ph1 = phases(I1);
  T(`C-10 Income: each phase card's income moves by its start year's change (${ph1.map(([y]) => `${y}: $${today(y) - face(y)}`).join(", ")}), and a phase's draw by the same, the other way`,
    ph0.length >= 2 && ph0.length === ph1.length && ph1.every(([y, v, d], k) => y === ph0[k][0] && v === ph0[k][1] - face(y) + today(y) && (d == null ? ph0[k][2] == null : d === ph0[k][2] + face(y) - today(y))) && ph1.some(x => x[2] != null),
    `${JSON.stringify(ph0)} → ${JSON.stringify(ph1)}`);
  // the stream list states each amount as entered (DQ-2), and its note says the income figures read today's dollars
  T("C-6 Income: the stream list still states each stream's amount as entered ($2,500, $12,500, $600, $1,200), and its note carries DQ-2's sentence",
    ["$2,500", "$12,500", "$600", "$1,200"].every(s => I1.includes(s)) && I1.includes("This tab's income figures count a stream without COLA in today's dollars in the year each figure describes, as they count the pension (v6.53).")
    && !I0.includes("as they count the pension (v6.53)"));
  // Stress: the survivor's other income, in the year the survivor is alone from
  const S0 = F0.tabs.stress, S1 = F1.tabs.stress;
  const sv = t => grab(t, /dies at 70 \((\d{4})\)[\s\S]*?income after [^:]*?'s death, in today's dollars:[\s\S]*?\+ other income \$([\d,]+)\/mo \(in (\d{4})\) = ~\$([\d,]+)\/mo/);
  const s0 = sv(S0), s1 = sv(S1);
  if (s0 && s1) { const yF = +s1[2], alive = { A: false, B: true };   // spouse A dies at 70 (the sentence's lead); spouse B is the survivor
    const fA = faceAt(P, yF, alive), tA = Math.round(todayAt(P, yF, i, a, alive));
    T(`C-7 Stress: the survivor's other income in ${yF} is $${tA.toLocaleString()} in today's dollars (v6.52: $${fA.toLocaleString()} at face), spouse B's and the joint streams, and the total moves by the same`,
      s0[2] === s1[2] && num(s0[1]) === fA && num(s1[1]) === tA && tA < fA && s1[0] === String(FIX.P.dobA.slice(0, 4) * 1 + 70) && s1[0] === s1[2]
      && num(s1[3]) === num(s0[3]) - fA + tA, `${s0} → ${s1}`);
  } else T("C-7 Stress: the survivor's income sentence with other income is found on both legs", false, `${s0} / ${s1}`);
  // the variant: spouse A claims at 70 (the steady state's date, DQ-3, is 2034) and spouse A's consulting runs to 2036
  const V0 = prior.lateA, V1 = cur.lateA, PV = PLANS.lateA()[0], vf = (y, al) => faceAt(PV, y, al), vt = (y, al) => Math.round(todayAt(PV, y, i, a, al));
  const yS0 = V1.ph3Year, yS1 = Math.max(V1.ph3Year, V1.allYear);
  T(`C-11 SETUP: in the variant the last Medicare month's year (${yS0}) is before the year every check has started (${yS1})`, yS0 === 2031 && yS1 === 2034 && V0.allYear === 2034, `${yS0} ${yS1}`);
  T(`C-12 Income, DQ-3: the steady-state sentence names $${vt(yS1).toLocaleString()}/mo — the streams in ${yS1}, the pension's date, in today's dollars (v6.52: $${vf(yS0).toLocaleString()}, ${yS0}, at face) — and the steady coverage's income moves by the same`,
    sent(V0.tabs.income) && sent(V1.tabs.income) && num(sent(V0.tabs.income)[0]) === vf(yS0) && num(sent(V1.tabs.income)[0]) === vt(yS1) && vt(yS1) !== vf(yS0)
    && covF(V0.tabs.income) && covF(V1.tabs.income) && num(covF(V1.tabs.income)[1]) === num(covF(V0.tabs.income)[1]) - vf(yS0) + vt(yS1), `${sent(V0.tabs.income)} → ${sent(V1.tabs.income)}; ${covF(V0.tabs.income)} → ${covF(V1.tabs.income)}`);
  const w0 = sv(V0.tabs.stress), w1 = sv(V1.tabs.stress), dead = { A: false, B: true };
  T(`C-13 Stress: in the variant spouse A's consulting runs in ${w1 ? w1[2] : "?"} and is left out of the survivor's income: $${w1 ? vt(+w1[2], dead).toLocaleString() : "?"} (with it, $${w1 ? vt(+w1[2]).toLocaleString() : "?"})`,
    w0 && w1 && w1[2] === "2034" && num(w1[1]) === vt(2034, dead) && num(w0[1]) === vf(2034, dead) && vt(2034) > vt(2034, dead), `${w0} → ${w1}`);
  // the example (no streams) and the fixture with every stream COLA'd: the Income and Stress tabs read exactly as v6.52's
  for (const nm of ["example", "allCola"]) {
    const d = ["income", "stress"].filter(t => norm(cur[nm].tabs[t]) !== norm(prior[nm].tabs[t]) || (cur[nm].tabs[t] || "").length < 300);
    T(`C-8 ${nm === "example" ? "the example (no streams)" : "the fixture with every stream COLA'd"}: the Income and Stress tabs read exactly as v6.52's but for DQ-2's note (${d.join(", ") || "both"})`, d.length === 0,
      d.map(t => { const x = norm(cur[nm].tabs[t]), y = norm(prior[nm].tabs[t]); let k = 0; while (k < x.length && x[k] === y[k]) k++; return `${t} @${k}: …${x.slice(k - 60, k + 60)}… vs …${y.slice(k - 60, k + 60)}…`; }).join(" ‖ "));
    if (nm === "allCola") T("C-9 the all-COLA plan's Income tab carries DQ-2's note (any plan with a stream does)", cur[nm].tabs.income.includes(DQ2.trim()));
  }
}

// ── §D · nothing else moved ──────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  D — nothing else moved");
if (!ON("D")) SKIP("D"); else if (!POST) console.log("     (§D: the v6.52 leg has nothing to compare with)"); else {
  if (existsSync(join(HERE, "..", `${C_PRIOR}.jsx`))) {
    const PSRC = readFileSync(join(HERE, "..", `${C_PRIOR}.jsx`), "utf8"), PAST = parse(PSRC);
    const keyOf = st => { const d = st.type === "VariableDeclaration" ? st.declarations[0] : st.type === "ExportNamedDeclaration" || st.type === "ExportDefaultDeclaration" ? st.declaration : st;
      return (d && d.id && d.id.name) || (d && d.declarations && d.declarations[0].id.name) || `#${st.type}`; };
    const tops = (ast, src) => { const m = new Map(); ast.body.forEach(st => { let k = keyOf(st); while (m.has(k)) k += "'"; m.set(k, normVer(src.slice(st.range[0], st.range[1]))); }); return m; };
    const A = tops(AST, SRC), B = tops(PAST, PSRC), skip = new Set(["DOCS_HTML", "DangerCloseMain"]);
    const moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => !skip.has(k) && A.get(k) !== B.get(k));
    T(`D-0 every module-level declaration but the component, the Field Manual and the new helper reads as v6.52's (moved: ${moved.join(", ") || "none"})`,
      moved.join() === "streamsTodayAt" && !B.has("streamsTodayAt") && A.size > 250);
  } else console.log(`     (§D-0: no ${C_PRIOR}.jsx in this run folder — skipped)`);
  if (prior) {
    const diffs = [];
    for (const nm of ALL_TABS) {
      const names = [...new Set([...Object.keys(cur[nm].tabs), ...Object.keys(prior[nm].tabs)])].filter(t => !(nm === "fixture" && (t === "income" || t === "stress")));
      for (const t of names) { const x = norm(cur[nm].tabs[t] || ""), y = norm(prior[nm].tabs[t] || ""); if (x !== y || x.length < 100) { let k = 0; while (k < x.length && x[k] === y[k]) k++; diffs.push(`${nm}/${t} @${k}: …${x.slice(k - 50, k + 50)}…`); } }
    }
    const n = Object.keys(cur.fixture.tabs).length;
    T(`D-1 every other tab (${n} tabs found) reads exactly as v6.52's on the fixture, the all-COLA plan and the example — the Income tab but for DQ-2's note (the Field Manual's text is §E's)`,
      diffs.length === 0 && n >= 20, diffs.slice(0, 3).join(" ‖ "));
    // on the fixture's Stress tab only the survivor's income line moves
    const cut = t => normVer(t).replace(/\+ other income \$[\d,]+\/mo \(in (\d{4})\) = ~\$[\d,]+\/mo/g, "+ other income $X/mo (in $1) = ~$Y/mo");
    T("D-2 the fixture's Stress tab reads as v6.52's but for the survivor's other-income figure and its total", cut(cur.fixture.tabs.stress) === cut(prior.fixture.tabs.stress) && cur.fixture.tabs.stress !== prior.fixture.tabs.stress);
  }
}

// ── §E · the copy ────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  E — the copy");
if (!ON("E")) SKIP("E"); else {
  const i = DOCS.indexOf("<li><strong>Income streams without a COLA in today’s dollars (v6.53).</strong>");
  if (POST) {
    const li = i < 0 ? "" : DOCS.slice(i, DOCS.indexOf("</li>", i));
    const notes = [...DOCS.matchAll(/<li><strong>[^<]*\((v\d\.\d\d)\)\.?<\/strong>/g)].map(m => m[1]);
    const at = notes.indexOf("v6.53");
    T(`E-1 §13's v6.53 note is first (or follows only later releases' notes), names the Income tab, the Stress tab and the stream list's amounts, and says the tax figures and the Monte Carlo are unchanged (first: ${notes[0]})`,
      at >= 0 && notes.slice(0, at).every(v => v > "v6.53") && /Income tab/.test(li) && /Stress tab/.test(li) && /as entered/.test(li) && /The tax figures and the Monte Carlo are unchanged/.test(li), li.slice(0, 300));
    T("E-2 the stream list's note (DQ-2) is in the source once", SRC.split("This tab's income figures count a stream without COLA in today's dollars in the year each figure describes, as they count the pension (v6.53).").length === 2);
    if (METH) { const s = METH.indexOf("## Income streams without a COLA in today's dollars on the display lines (v6.53)"), sec = s < 0 ? "" : METH.slice(s, METH.indexOf("\n## ", s + 5));
      T("E-3 METHODOLOGY: the new section (DQ-1 to DQ-4, measured), and no simplification still says streams without a COLA are at face on the display lines",
        s > 0 && /DQ-1/.test(sec) && /DQ-4/.test(sec) && /Measured/.test(sec) && !/D-82[^\n]*(?:open|OPEN|not yet)/.test(METH), sec.slice(0, 200));
    } else console.log("     (§E-3: no METHODOLOGY.md beside this run folder — skipped)");
  } else T(`E-1 ${KD}: no v6.53 note`, i < 0);
}

finished = true;
console.log(`\nt116 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
