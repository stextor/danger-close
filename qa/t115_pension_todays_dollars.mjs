// t115 — THE PENSION IN TODAY'S DOLLARS ON THE DISPLAY LINES (D-81) (docs/SCOPE_D81_PENSION_TODAYS_DOLLARS.md, DP-1 to DP-4 (a)).
// NEW at v6.52. Both legs; the v6.51 leg pins the defect as `[KNOWN DEFECT 2026-12-19, D-81 — flips at v6.52]`.
//   Run: node t115_pension_todays_dollars.mjs v652   |   node t115_pension_todays_dollars.mjs v651
//
// WHAT WAS WRONG (v6.51). A pension is fixed in nominal dollars (PENSION_HAS_COLA is false). Eight tabs added it at face to Social Security and set
// the sum against the expense table — both in today's dollars — so it was counted high by the plan's inflation from the as-of year to the date
// each line describes: the Income tab (phases, gap, coverage, the fixed-income total), the Social Security tab (the draw comparison, the
// shortfall card, the combined-income card), the Grade tab's Income Floor, the Ranking tab's income replacement, the Dashboard's spending floor,
// Backtest's coverage line, the Survivor tab's income before and after a death, and the Stress tab's survivor sentence (which said "in today's
// dollars"). What Breaks (v6.30) and Backtest's projection (v6.51) already deflated it.
//
// SECTIONS. §A the source by AST: the helper `pensionTodayAt` (face ÷ planDollarFactor(year, as-of), at least the as-of year, to the dollar) and
// `allChecksYear`; EXTINCTION — no pension read at face is added to or subtracted from a figure in the eight tabs' blocks; each block reads the
// helper. §B the helper against arithmetic. §C the eight tabs rendered against v6.51's (dumped in a child process to a file; runs where
// dom_v651.cjs is in the folder): on the example each figure falls by exactly face − round(face ÷ (1 + i)^(year − as-of)) for its own year (i the
// rendered app's expectedInflation()); a plan with no pension reads identically on all eight tabs. §D every module-level declaration but the
// component, the Field Manual and the two helpers identical to v6.51's; the tabs outside §2 read identically. §E the copy.
import { createRequire } from "module";
import { existsSync, readFileSync, writeFileSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath, pathToFileURL } from "url";
import "./env_dom.mjs";
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(115); Math.random = () => _src();
globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.FileReader = window.FileReader;
console.error = () => {}; console.warn = () => {};

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v652";
const DUMP = process.argv[3] === "--dumpdom";
const KNOWN_VERSIONS = ["v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST = ["v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v651";                // §C/§D's prior leg — a constant, so the registrar cannot widen it
const KD = `[KNOWN DEFECT 2026-12-19, D-81 — flips at v6.52]`;
const require = createRequire(import.meta.url);
const clone = o => JSON.parse(JSON.stringify(o));
const normVer = t => t.replace(/v6\.(51|52)\b/g, "v6.xx").replace(/\bv6(51|52)\b/g, "v6xx");
const ON = x => !process.env.T115_SECTIONS || process.env.T115_SECTIONS.split(",").includes(x);   // the negative controls' switch only
const SKIP = x => console.log(`     (§${x}: skipped by T115_SECTIONS — the controls' switch)`);
const TABS8 = ["income", "ss", "grade", "ranking", "dashboard", "backtest", "survivor", "stress"];
const OTHER = ["withdrawal", "taxes", "irmaa", "what breaks", "monte carlo", "roth", "expenses"];

// ── the rendered app (t114's mount) ──────────────────────────────────────────────────────────────────────────────────────────────────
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
  const visit = async (P, tabs) => { await unmount(); window.localStorage.clear(); put("portfolio", P); put("expenses", DX0); _src = mulberry(115); await render();
    if (btn(/SHOW ALL TABS/)) await click(btn(/SHOW ALL TABS/));
    const out = { infl: DG.expectedInflation(), asOf: DG.PLAN_TIMELINE().asOfYear };
    for (const t of tabs) { _src = mulberry(115); const b = tabBtn(t); if (!b) { out[t] = "(no tab)"; continue; } await click(b); await flush(150); await settle(); out[t] = cards(); }
    return out; };
  return { DG, DP0, DX0, visit, unmount };
};

const PLANS = {
  example: P => clone(P),
  single: P => { const Q = clone(P); Q.single = true; return Q; },
  noPension: P => { const Q = clone(P); Q.incomeSources.pension = { ...Q.incomeSources.pension, amount: 0 }; return Q; },
  // spouse A claims at 70 (January 2034), after spouse B's Medicare (2031): the steady state's pension year is the later claim (the build review)
  lateA: P => { const Q = clone(P); const t = Q.incomeSources.ssA.tableByAge || {}; Q.incomeSources.ssA = { ...Q.incomeSources.ssA, plannedAge: 70, planned: t[70] || t["70"] || 4092 }; return Q; },
};
const C_PLANS = ["example", "single", "noPension", "lateA"];
const tabsFor = nm => nm === "example" || nm === "single" ? [...TABS8, ...OTHER] : nm === "lateA" ? ["income"] : TABS8;

if (DUMP) {
  const app = await mountApp(VER), out = {};
  for (const nm of C_PLANS) out[nm] = await app.visit(PLANS[nm](app.DP0), tabsFor(nm));
  await app.unmount();
  writeFileSync(process.argv[4], JSON.stringify(out));
  process.exit(0);
}

const SRC = readFileSync(join(HERE, "..", `${VER}.jsx`), "utf8");
const { Parser } = require("acorn"); const jsx = require("acorn-jsx");
const parse = src => Parser.extend(jsx()).parse(src, { ecmaVersion: 2022, sourceType: "module", locations: true, ranges: true });
const AST = parse(SRC);
const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc" || k === "range") continue; const v = n[k];
  if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
const all = (root, pred, out = []) => { if (pred(root)) out.push(root); for (const c of kids(root)) all(c, pred, out); return out; };
const SRCOF = n => SRC.slice(n.range[0], n.range[1]);
const topDecl = name => AST.body.flatMap(s => s.type === "VariableDeclaration" ? s.declarations : s.type === "FunctionDeclaration" ? [s] : []).find(d => d.id && d.id.name === name);
const DOCS = (() => { const d = topDecl("DOCS_HTML"); const n = d && d.init; return n && n.type === "Literal" ? n.value : n && n.type === "TemplateLiteral" ? n.quasis.map(q => q.value.cooked).join("") : ""; })();
const METH = existsSync(join(HERE, "..", "METHODOLOGY.md")) ? readFileSync(join(HERE, "..", "METHODOLOGY.md"), "utf8") : "";

let pass = 0, fail = 0, finished = false;
const T = (n, ok, d = "") => { if (ok) { pass++; if (process.env.T115_VERBOSE) console.log(`  ✓ ${n}`); } else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 600) : ""}`); } };
process.on("exit", () => { if (!finished) { console.log(`t115 SUITE (${VER}): ${pass} passed, ${fail + 1} failed (DIED before the end)`); process.exitCode = 1; } });
console.log(`t115 — THE PENSION IN TODAY'S DOLLARS ON THE DISPLAY LINES (${VER})`);

// The eight tabs' blocks: `activeTab === "<id>" && (() => { … })()` (the Social Security tab has several such blocks; all are read).
// The block is the outermost `&&` chain whose leftmost operand is the test (the Grade tab's reads `activeTab === "grade" && current && (() => …)`).
const leftmost = n => n.type === "LogicalExpression" && n.operator === "&&" ? leftmost(n.left) : n;
const isTest = (n, id) => n.type === "BinaryExpression" && n.operator === "===" && n.left.type === "Identifier" && n.left.name === "activeTab" && n.right.type === "Literal" && n.right.value === id;
const blocksOf = id => { const c = all(AST, n => n.type === "LogicalExpression" && n.operator === "&&" && isTest(leftmost(n), id));
  return c.filter(n => !c.some(o => o !== n && o.range[0] <= n.range[0] && n.range[1] <= o.range[1])); };
// A pension read at face: a call `getPension()`, a `.pension.amount` read, a name bound in the same block to a face value (aliases followed), a
// local arrow that returns one, and a face value inside `× n`, a conditional, `||`, `Number(…)` or `Math.round/floor/ceil(…)`. A sum is a `+`/`-`
// (not string building) or a `+=`/`-=` with a face operand. (The build review's list of what the first draft missed.)
const isGP = n => n && n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === "getPension";
const isPenAmt = n => n && n.type === "MemberExpression" && !n.computed && n.property.name === "amount" && n.object.type === "MemberExpression" && !n.object.computed && n.object.property.name === "pension";
const isStr = n => n && ((n.type === "Literal" && typeof n.value === "string") || n.type === "TemplateLiteral");
const faceSums = blk => {
  const decls = all(blk, n => n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.init);
  const bound = new Set(), wrappers = new Set();
  const isFace = n => { if (!n) return false;
    if (isGP(n) || isPenAmt(n)) return true;
    if (n.type === "Identifier") return bound.has(n.name);
    if (n.type === "BinaryExpression" && n.operator === "*") return isFace(n.left) || isFace(n.right);
    if (n.type === "ConditionalExpression") return isFace(n.consequent) || isFace(n.alternate);
    if (n.type === "LogicalExpression") return isFace(n.left) || isFace(n.right);
    if (n.type === "CallExpression") {
      if (n.callee.type === "Identifier" && wrappers.has(n.callee.name)) return true;
      if ((n.callee.type === "Identifier" && n.callee.name === "Number") || (n.callee.type === "MemberExpression" && n.callee.object.type === "Identifier" && n.callee.object.name === "Math"
        && ["round", "floor", "ceil"].includes(n.callee.property.name))) return n.arguments.some(isFace);
    }
    return false; };
  for (let k = 0; k < 4; k++) for (const d of decls) {   // a fixpoint: aliases of aliases, wrappers of wrappers
    if (isFace(d.init)) bound.add(d.id.name);
    if (d.init.type === "ArrowFunctionExpression" && d.init.body.type !== "BlockStatement" && isFace(d.init.body)) wrappers.add(d.id.name); }
  return all(blk, n => (n.type === "BinaryExpression" && (n.operator === "+" || n.operator === "-") && (isFace(n.left) || isFace(n.right)) && !isStr(n.left) && !isStr(n.right))
      || (n.type === "AssignmentExpression" && (n.operator === "+=" || n.operator === "-=") && isFace(n.right)))
    .map(n => `L${n.loc.start.line}: ${SRCOF(n).slice(0, 70)}`);
};
const helperCalls = blk => all(blk, n => n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === "pensionTodayAt").length;

// ── §A · the source ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  A — the source");
if (!ON("A")) SKIP("A"); else {
  const face = {}, calls = {};
  for (const id of TABS8) { const bs = blocksOf(id); face[id] = bs.flatMap(faceSums); calls[id] = bs.reduce((s, b) => s + helperCalls(b), 0); T(`A-0 the ${id} tab's block is found`, bs.length > 0); }
  const helper = topDecl("pensionTodayAt"), ack = topDecl("allChecksYear");
  if (POST) {
    const hs = helper ? SRCOF(helper) : "";
    T("A-1 `pensionTodayAt(yr, tl)`: the pension ÷ planDollarFactor(year, the as-of year), the year at least the as-of year, rounded to the dollar; 0 for no pension",
      !!helper && /getPension\(\)/.test(hs) && /planDollarFactor\(y, tl\.asOfYear\)/.test(hs) && /Math\.max\(Number\(yr\) \|\| 0, tl\.asOfYear\)/.test(hs) && /Math\.round\(p \/ planDollarFactor/.test(hs) && /if \(p <= 0\) return p/.test(hs), hs.slice(0, 300));
    T("A-2 `allChecksYear(tl, retireYr)`: the later of the retirement year and each spouse's claim year (one spouse on a single plan); from v6.75 (D-110) also the year a check held back for work rises",
      !!ack && /Math\.max\(Number\(retireYr\) \|\| 0, tl\.ssA_date\.year, tl\.single \? 0 : tl\.ssB_date\.year\)/.test(SRCOF(ack).replace(["v675", "v676"].includes(VER) ? ", ssRaiseYear(retireYr, tl))" : "@", ")")));
    const bad = TABS8.filter(id => face[id].length);
    T(`A-3 EXTINCTION (D-81): no pension read at face is added to or subtracted from a figure in the eight tabs' blocks (${bad.map(id => `${id}: ${face[id].join(" ; ")}`).join(" | ") || "none"})`, bad.length === 0);
    const none = TABS8.filter(id => calls[id] === 0);
    T(`A-4 each of the eight tabs reads the pension through pensionTodayAt (${TABS8.map(id => `${id} ${calls[id]}`).join(", ")})`, none.length === 0);
    const eng = ["runMonteCarlo", "runExtendedMC", "computeIrmaaPlan", "computeWithdrawalPlan", "computeTaxPlan", "runRothStrategies"].filter(nm => { const d = topDecl(nm); return d && helperCalls(d) > 0; });
    T(`A-5 no engine reads the helper — the engines pay the pension in each year's own dollars (${eng.join(", ") || "none"})`, eng.length === 0);
  } else {
    const hit = TABS8.filter(id => face[id].length);
    T(`A-1 ${KD}: the eight tabs add the pension at face (${hit.length} of 8: ${hit.join(", ")})`, hit.length === 8, TABS8.map(id => `${id}: ${face[id].length}`).join(", "));
    T(`A-2 ${KD}: no helper`, !helper);
  }
}

// ── §B · the helper, by arithmetic ─────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  B — the helper");
if (!ON("B")) SKIP("B"); else if (!POST) console.log("     (§B: the v6.51 leg has no helper — §A pins it)"); else {
  const M = await import(pathToFileURL(join(HERE, `app_${VER}.mjs`)).href);
  const g = M.__g, tst = M.__test, tl = g.PLAN_TIMELINE(), i = g.expectedInflation(), face = Number(g.getPension()) || 0, a = tl.asOfYear;
  const want = y => Math.round(face / Math.pow(1 + i, Math.max(y, a) - a));
  const ys = [a - 3, a, a + 3, a + 5, a + 18];
  const got = ys.map(y => tst.pensionTodayAt(y, tl)), exp = ys.map(want);
  T(`B-1 the example's $${face} at years ${ys.join(", ")} (as-of ${a}, inflation ${(i * 100).toFixed(3)}%): ${got.join(", ")} = ${exp.join(", ")}; a year before the as-of year is today's (face)`,
    face === 400 && JSON.stringify(got) === JSON.stringify(exp) && got[0] === face && got[1] === face && got[2] < face && got[4] < got[3]);
  // hand figures for the rendered app's preset (BULL-LEANING, 2.535%): 400 ÷ 1.02535^3, ^5, ^18
  const hand = [[3, 371], [5, 353], [18, 255]].map(([n, v]) => Math.round(400 / Math.pow(1.02535, n)) === v);
  T("B-2 the scope's figures, by hand: $400 ÷ 1.02535³ = $371, ÷ 1.02535⁵ = $353, ÷ 1.02535¹⁸ = $255", hand.every(Boolean));
  const y0 = tst.allChecksYear(tl), yR = tst.allChecksYear(tl, 2040);
  T(`B-3 allChecksYear on the example: ${y0} (retiring ${tl.retireDate.year}; claims ${tl.ssA_date.year} and ${tl.ssB_date.year}); retiring in 2040, 2040`,
    y0 === Math.max(tl.retireDate.year, tl.ssA_date.year, tl.ssB_date.year) && yR === 2040);
}

// ── §C/§D need the rendered app and the prior leg's dump ───────────────────────────────────────────────────────────────────────────
let prior = null, cur = null;
if ((ON("C") || ON("D")) && POST && existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) {
  const f = join(tmpdir(), `t115_${process.pid}.json`);
  const r = spawnSync(process.execPath, [join(HERE, "t115_pension_todays_dollars.mjs"), C_PRIOR, "--dumpdom", f], { cwd: HERE, encoding: "utf8", timeout: 3000000, maxBuffer: 1 << 26 });
  prior = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f);
  if (!prior) T(`C-0 the v6.51 dump ran (rc ${r.status})`, false, (r.stderr || "").slice(-300));
  else { const app = await mountApp(VER); cur = {}; for (const nm of C_PLANS) cur[nm] = await app.visit(PLANS[nm](app.DP0), tabsFor(nm)); await app.unmount(); }
}

// ── §C · the eight tabs, against v6.51 ─────────────────────────────────────────────────────────────────────────────────────────────
console.log("  C — the eight tabs");
const num = s => s == null ? NaN : Number(String(s).replace(/[$,]/g, ""));
const grab = (t, re) => { const m = (t || "").match(re); return m ? m.slice(1) : null; };
if (!ON("C")) SKIP("C"); else if (!POST) console.log("     (§C: the v6.51 leg — §A pins the defect)");
else if (!prior) console.log(`     (§C: no dom_${C_PRIOR}.cjs in this run folder — skipped)`);
else {
  const E0 = prior.example, E1 = cur.example, i = E1.infl, a = E1.asOf;
  const pt = y => Math.round(400 / Math.pow(1 + i, Math.max(y, a) - a)), drop = y => 400 - pt(y);
  T(`C-1 the rendered app's inflation and as-of year are v6.51's (${(i * 100).toFixed(3)}%, ${a})`, i === E0.infl && a === E0.asOf && i > 0);
  // the year each line describes, on the example: every check started (the later claim); the Income tab's steady state (the last Medicare)
  const yAll = 2031, ySteady = 2031;
  // Income tab
  const tot = t => grab(t, /TOTAL \(all flowing(?:, today's dollars)?\)\s*\$([\d,]+)\/mo/);
  T(`C-2 Income: the fixed-income total falls by $${drop(yAll)} (${yAll}), the pension's row reads $${pt(yAll)} with the amount as paid, and the label says today's dollars`,
    tot(E0.income) && tot(E1.income) && num(tot(E1.income)[0]) === num(tot(E0.income)[0]) - drop(yAll)
    && E1.income.includes(`At retirement — $400/mo as paid; in today's dollars in ${yAll}`) && E1.income.includes("TOTAL (all flowing, today's dollars)"), `${tot(E0.income)} → ${tot(E1.income)}`);
  const cov = t => grab(t, /Income Coverage \(full SS\)\s*(\d+)%\s*\$([\d,]+) of \$([\d,]+)\/mo/);
  T(`C-3 Income: the steady-state coverage's income falls by $${drop(ySteady)}, its spending unchanged; the floor sentence says "in today's dollars"`,
    cov(E0.income) && cov(E1.income) && num(cov(E1.income)[1]) === num(cov(E0.income)[1]) - drop(ySteady) && cov(E1.income)[2] === cov(E0.income)[2]
    && /, in today's dollars, covers \d+% of expenses/.test(E1.income), `${cov(E0.income)} → ${cov(E1.income)}`);
  // spouse A at 70 (2034): the steady-state coverage and the total both read the pension in 2034 — $400 ÷ 1.02535⁸ = $327 (by hand) — not 2031's
  const L0 = prior.lateA.income, L1 = cur.lateA.income;
  T(`C-3b spouse A claiming at 70 (2034, after the last Medicare month): the steady-state coverage and the fixed-income total each fall by $${drop(2034)} ($${pt(2034)} in 2034), not 2031's $${drop(2031)}`,
    pt(2034) === 327 && cov(L0) && cov(L1) && num(cov(L1)[1]) === num(cov(L0)[1]) - drop(2034) && tot(L0) && tot(L1) && num(tot(L1)[0]) === num(tot(L0)[0]) - drop(2034), `${cov(L0)} → ${cov(L1)}; ${tot(L0)} → ${tot(L1)}`);
  // Social Security tab: the combined-income card at the sliders' ages (as the tab opens: the plan's ages)
  const comb = t => grab(t, /Combined income \(all SS\)\s*\$([\d,]+)\/mo/);
  T(`C-4 Social Security: the combined-income card falls by $${drop(yAll)}, and its line reads "Pension $${pt(yAll)} (in today's dollars in ${yAll}; $400 as paid)"`,
    comb(E0.ss) && comb(E1.ss) && num(comb(E1.ss)[0]) === num(comb(E0.ss)[0]) - drop(yAll) && E1.ss.includes(`Pension $${pt(yAll)} (in today's dollars in ${yAll}; $400 as paid)`), `${comb(E0.ss)} → ${comb(E1.ss)}`);
  const sf = t => grab(t, /Shortfall after [^$]*?\$ ?([\d,]+) ?\/mo/);
  T(`C-4b Social Security: the shortfall card, when the car payment ends (2034), rises by $${drop(2034)}`, sf(E0.ss) && sf(E1.ss) && num(sf(E1.ss)[0]) === num(sf(E0.ss)[0]) + drop(2034), `${sf(E0.ss)} → ${sf(E1.ss)}`);
  // Grade, Ranking, Dashboard
  const gr = t => grab(t, /Social Security and the pension: \$([\d,]+)\/mo/);
  T(`C-5 Grade: the Income Floor's income falls by $${drop(yAll)} and says "in today's dollars"`,
    gr(E0.grade) && gr(E1.grade) && num(gr(E1.grade)[0]) === num(gr(E0.grade)[0]) - drop(yAll) && /Social Security and the pension: \$[\d,]+\/mo in today's dollars, \d+% of/.test(E1.grade), `${gr(E0.grade)} → ${gr(E1.grade)}`);
  const rk = t => grab(t, /\$([\d,]+)\/mo(?: in today's dollars)? covers (\d+)% of need/);
  T(`C-6 Ranking: income replacement's income falls by $${drop(yAll)} and says "in today's dollars"`,
    rk(E0.ranking) && rk(E1.ranking) && num(rk(E1.ranking)[0]) === num(rk(E0.ranking)[0]) - drop(yAll) && /\/mo in today's dollars covers \d+% of need/.test(E1.ranking), `${rk(E0.ranking)} → ${rk(E1.ranking)}`);
  const dash = t => grab(t, /guaranteed income (?:in today's dollars )?covers \$([\d,]+)\/mo, leaving a portfolio draw of \$([\d,]+)\/mo/);
  T(`C-7 Dashboard: the spending floor falls by $${drop(yAll)} and its draw rises by the same; "in today's dollars"`,
    dash(E0.dashboard) && dash(E1.dashboard) && num(dash(E1.dashboard)[0]) === num(dash(E0.dashboard)[0]) - drop(yAll) && num(dash(E1.dashboard)[1]) === num(dash(E0.dashboard)[1]) + drop(yAll)
    && /guaranteed income in today's dollars covers/.test(E1.dashboard), `${dash(E0.dashboard)} → ${dash(E1.dashboard)}`);
  // Backtest's coverage line: ≈ $XK/yr — (SS + the pension) × 12, the Social Security part read from the Income total at face (planned ages)
  const bt = t => grab(t, /Social Security and the pension \(≈ \$(\d+)K\/yr(?: in today's dollars)?/);
  const ss = tot(E0.income) ? num(tot(E0.income)[0]) - 400 : NaN;
  T(`C-8 Backtest: the coverage line is (Social Security + $${pt(yAll)}) × 12 = ≈ $${Math.round((ss + pt(yAll)) * 12 / 1000)}K/yr in today's dollars (v6.51: ≈ $${bt(E0.backtest)}K at face)`,
    bt(E1.backtest) && num(bt(E1.backtest)[0]) === Math.round((ss + pt(yAll)) * 12 / 1000) && num(bt(E0.backtest)[0]) === Math.round((ss + 400) * 12 / 1000) && /\/yr in today's dollars once both SS checks flow/.test(E1.backtest),
    `${bt(E0.backtest)} → ${bt(E1.backtest)}`);
  // Survivor: two cases; each card pair falls by face − the pension in the case's death year, and the drop is unchanged
  const sv = t => [...(t || "").matchAll(/Monthly income before\s*\$([\d,]+)\s*Monthly income after\s*\$([\d,]+)\s*Income drop\s*−(\d+)%/g)].map(m => m.slice(1).map(num));
  const svY = [...(E1.survivor || "").matchAll(/— \$([\d,]+)\/mo in today's dollars in (\d{4}), the figure in the income cards above/g)].map(m => [num(m[1]), +m[2]]);
  const s0 = sv(E0.survivor), s1 = sv(E1.survivor);
  T(`C-9 Survivor: both cases' income before and after fall by the pension's loss in the case's death year (${svY.map(([v, y]) => `$${v} in ${y}`).join(", ")}), and "the figure in the income cards" is stated`,
    s0.length === 2 && s1.length === 2 && svY.length === 2 && svY.every(([v, y]) => v === pt(y)) && svY.map(x => x[1]).sort().join() === "2029,2044"   // by hand: A's plan-to year 1964 + 80; B's case anchored at retirement
    && s1.every((c, k) => c[0] === s0[k][0] - drop(svY[k][1]) && c[1] === s0[k][1] - drop(svY[k][1])), JSON.stringify({ s0, s1, svY }));
  // Stress: the survivor sentence, in the year the survivor is alone from
  const st = t => grab(t, /dies at 70 \((\d{4})\)[\s\S]*?\+ pension \$([\d,]+)\/mo \(paid in full to the survivor\) = ~\$?([\d,]+)\/mo/);
  const st0 = st(E0.stress), st1 = st(E1.stress);
  T(`C-10 Stress: the survivor's pension is $${st1 ? pt(+st1[0]) : "?"} in today's dollars in ${st1 ? st1[0] : "?"} (was $400), and the total falls by the same`,
    st0 && st1 && st1[0] === "2034" && num(st0[1]) === 400 && num(st1[1]) === pt(2034) && num(st1[2]) === num(st0[2]) - drop(+st1[0]), `${st0} → ${st1}`);
  // (C-10's year, by hand: spouse A dies at 70 in 1964 + 70 = 2034; C-9's: spouse A's plan-to year 1964 + 80 = 2044, and spouse B's case anchored at retirement, 2029)
  // no pension: the eight tabs read exactly as v6.51's but for DP-3's wording (", today's dollars" / " in today's dollars", which v6.52 adds on every plan)
  const W3 = t => normVer(t).replace(/ \(today's dollars\)/g, "").replace(/, today's dollars\)/g, ")").replace(/, in today's dollars,/g, "").replace(/ in today's dollars/g, "");
  const diff = TABS8.filter(t => W3(cur.noPension[t]) !== W3(prior.noPension[t]) || cur.noPension[t].length < 300);
  T(`C-11 a plan with no pension: the eight tabs read exactly as v6.51's but for the wording "in today's dollars" (${diff.join(", ") || "all eight"})`, diff.length === 0,
    diff.slice(0, 2).map(t => { const x = W3(cur.noPension[t]), y = W3(prior.noPension[t]); let k = 0; while (k < x.length && x[k] === y[k]) k++; return `${t} @${k}: …${x.slice(k - 50, k + 50)}… vs …${y.slice(k - 50, k + 50)}…`; }).join(" ‖ "));
  // single: the Income total and the Grade figure fall by the pension's loss in the single plan's year
  const S0 = prior.single, S1 = cur.single;
  T(`C-12 a single plan: the Income total and the Grade tab's income each fall by $${drop(yAll)} (${yAll}, the claim year)`,
    tot(S0.income) && tot(S1.income) && num(tot(S1.income)[0]) === num(tot(S0.income)[0]) - drop(yAll) && gr(S0.grade) && gr(S1.grade) && num(gr(S1.grade)[0]) === num(gr(S0.grade)[0]) - drop(yAll),
    `${tot(S0.income)} → ${tot(S1.income)}; ${gr(S0.grade)} → ${gr(S1.grade)}`);
}

// ── §D · nothing else moved ────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  D — nothing else moved");
if (!ON("D")) SKIP("D"); else if (!POST) console.log("     (§D: the v6.51 leg has nothing to compare with)"); else {
  if (existsSync(join(HERE, "..", `${C_PRIOR}.jsx`))) {
    const PSRC = readFileSync(join(HERE, "..", `${C_PRIOR}.jsx`), "utf8"), PAST = parse(PSRC);
    const keyOf = st => { const d = st.type === "VariableDeclaration" ? st.declarations[0] : st.type === "ExportNamedDeclaration" || st.type === "ExportDefaultDeclaration" ? st.declaration : st;
      return (d && d.id && d.id.name) || (d && d.declarations && d.declarations[0].id.name) || `#${st.type}`; };
    const tops = (ast, src) => { const m = new Map(); ast.body.forEach(st => { let k = keyOf(st); while (m.has(k)) k += "'"; m.set(k, normVer(src.slice(st.range[0], st.range[1]))); }); return m; };
    const A = tops(AST, SRC), B = tops(PAST, PSRC), skip = new Set(["DOCS_HTML", "DangerCloseMain"]);
    const moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => !skip.has(k) && A.get(k) !== B.get(k));
    T(`D-0 every module-level declaration but the component, the Field Manual and the two new helpers reads as v6.51's (moved: ${moved.join(", ") || "none"})`,
      moved.slice().sort().join() === "allChecksYear,pensionTodayAt" && !B.has("pensionTodayAt") && A.size > 250);
  } else console.log(`     (§D-0: no ${C_PRIOR}.jsx in this run folder — skipped)`);
  if (prior) {
    const diffs = [];
    for (const nm of ["example", "single"]) for (const t of OTHER) { const x = normVer(cur[nm][t]), y = normVer(prior[nm][t]); if (x !== y || x.length < 300) { let k = 0; while (k < x.length && x[k] === y[k]) k++; diffs.push(`${nm}/${t} @${k}: …${x.slice(Math.max(0, k - 50), k + 50)}…`); } }
    T(`D-1 the Withdrawal, Taxes, IRMAA, What Breaks, Monte Carlo, Roth and Expenses tabs read exactly as v6.51's on the example and a single plan`, diffs.length === 0, diffs.slice(0, 3).join(" ‖ "));
  }
}

// ── §E · the copy ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  E — the copy");
if (!ON("E")) SKIP("E"); else {
  const i = DOCS.indexOf("<li><strong>The pension in today’s dollars on the display lines (v6.52).</strong>");
  if (POST) {
    const li = i < 0 ? "" : DOCS.slice(i, DOCS.indexOf("</li>", i));
    const notes = [...DOCS.matchAll(/<li><strong>[^<]*\((v\d\.\d\d)\)\.?<\/strong>/g)].map(m => m[1]);
    const at = notes.indexOf("v6.52");
    T(`E-1 §13's v6.52 note is first (or follows only later releases' notes), names the eight tabs and the streams left (first: ${notes[0]})`,
      at >= 0 && notes.slice(0, at).every(v => v > "v6.52") && ["Income tab", "Social Security tab", "Grade tab", "Ranking tab", "Dashboard", "Backtest", "Survivor tab", "Stress tab"].every(w => li.includes(w)) && /without a COLA/.test(li));
    if (METH) { const s = METH.indexOf("## The pension in today's dollars on the display lines (v6.52)"), sec = s < 0 ? "" : METH.slice(s, METH.indexOf("\n## ", s + 5));
      T("E-2 METHODOLOGY: the new section (DP-1 to DP-4, measured), and the simplification no longer says the lines quote the pension at face", s > 0 && /DP-1/.test(sec) && /DP-4/.test(sec) && /Measured/.test(sec) && !/still quote\s+it at face/.test(METH)); }
  } else T(`E-1 ${KD}: no v6.52 note`, i < 0);
}

finished = true;
console.log(`\nt115 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
