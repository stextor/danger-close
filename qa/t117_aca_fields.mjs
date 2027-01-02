// t117 — THE ACA BRIDGE FIELDS SAY WHAT TO ENTER (F-38) (docs/SCOPE_F38_ACA_FIELDS.md, DF-1 to DF-3 (a)).
// NEW at v6.54. Both legs; the v6.53 leg pins the old copy as `[KNOWN DEFECT 2026-12-20, F-38 — flips at v6.54]`.
//   Run: node t117_aca_fields.mjs v654   |   node t117_aca_fields.mjs v653
//
// WHAT WAS WRONG (v6.53). My Data's ACA BRIDGE block asked for a "Benchmark silver premium $/month" and a "Household size for FPL (0 = auto)".
// The Roth tab's comparator (runRothStrategies) reads the premium as the couple's two-person benchmark and prices half of it in a year one
// spouse is on Medicare (`benchY = acaBenchAt(yr) * (P.single ? 1 : acaH / 2)`), and the size as the family on the tax return (26 U.S.C. §36B(d)(1)). The
// labels said neither; the help text suggested "a blended figure"; a married plan with size 1 was taken silently. Presentation only: no engine
// or stored-plan change.
//
// SECTIONS. §A the source by AST: the premium's label by plan (DF-2), the size's label, the help text's couple sentence by plan, the notice's
// condition (DF-3: a married plan, a size of 1; the value kept), and EXTINCTION — no "blended figure", "Household size for FPL" or "half the
// household premium" in any string of the source, the Field Manual included. §B My Data rendered: a couple's labels and sentence; the notice at
// size 1 and not at 2; a single plan's label, no couple sentence and no notice at 1. §C nothing else moved: every module-level declaration but
// MyDataEditor and the Field Manual identical to v6.53's (runs where v653.jsx is in the folder), and the Field Manual identical but for its two
// ACA sentences.
import { createRequire } from "module";
import { existsSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import "./env_dom.mjs";
globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true;
console.error = () => {}; console.warn = () => {};

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v654";
const KNOWN_VERSIONS = ["v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST = ["v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v653";                // §C's prior leg — a constant, so the registrar cannot widen it
const KD = `[KNOWN DEFECT 2026-12-20, F-38 — flips at v6.54]`;
const ON = x => !process.env.T117_SECTIONS || process.env.T117_SECTIONS.split(",").includes(x);   // the negative controls' switch only
const SKIP = x => console.log(`     (§${x}: skipped by T117_SECTIONS — the controls' switch)`);
const require = createRequire(import.meta.url);

const L_COUPLE = "Benchmark silver premium for the two of you, $/month", L_SINGLE = "Benchmark silver premium $/month";
const L_SIZE = "People on your tax return (0 = auto)", L_SIZE_OLD = "Household size for FPL (0 = auto)";
// v6.65: a spouse still at work is not on the marketplace either, and the sentence says so. An array, so the next registration widens it.
const U665 = ["v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
const S_COUPLE = U665 ? " Enter the two-person figure even if one of you will be on Medicare during the bridge: in a year when only one of you is on the marketplace (the other is on Medicare or still at work, or has died), the model prices half of it. People on your tax return is 2 for a joint return, more with dependents — whether or not one of you is on Medicare." : " Enter the two-person figure even if one of you will be on Medicare during the bridge: in a year when only one of you is under 65 (or a survivor is), the model prices half of it. People on your tax return is 2 for a joint return, more with dependents — whether or not one of you is on Medicare.";
const NOTICE = "⚠ A married couple can generally claim the premium tax credit only on a joint return, which counts 2 people (more with dependents). 1 prices the poverty line for one person.";
const FM1 = " — for a couple, the two-person figure, even if one of you will be on Medicare during the bridge — and the people on your tax return (2 for a joint return, more with dependents).";
const FM1_OLD = ".";
const FM2 = "half the two-person premium is assumed (from v6.54 My Data’s labels ask a couple for the two-person figure; through v6.53 they said only “household”, and the help text suggested a blended figure).";
const FM2_OLD = "half the household premium is assumed.";
const GONE = [/enter a blended figure/i, /household size for FPL/i, /half the household premium/i];   // case-insensitive (the build review)

let pass = 0, fail = 0, finished = false;
const T = (n, ok, d = "") => { if (ok) { pass++; if (process.env.T117_VERBOSE) console.log(`  ✓ ${n}`); } else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 500) : ""}`); } };
process.on("exit", () => { if (!finished) { console.log(`t117 SUITE (${VER}): ${pass} passed, ${fail + 1} failed (DIED before the end)`); process.exitCode = 1; } });
console.log(`t117 — THE ACA BRIDGE FIELDS SAY WHAT TO ENTER (${VER})`);

const SRC = readFileSync(join(HERE, "..", `${VER}.jsx`), "utf8");
const { Parser } = require("acorn"); const jsx = require("acorn-jsx");
const parse = src => Parser.extend(jsx()).parse(src, { ecmaVersion: 2022, sourceType: "module", locations: true, ranges: true });
const AST = parse(SRC);
const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc" || k === "range") continue; const v = n[k];
  if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
const all = (root, pred, out = []) => { if (pred(root)) out.push(root); for (const c of kids(root)) all(c, pred, out); return out; };
const SRCOF = (n, src = SRC) => src.slice(n.range[0], n.range[1]);
const topDecl = (name, ast = AST) => ast.body.flatMap(s => s.type === "VariableDeclaration" ? s.declarations : s.type === "FunctionDeclaration" ? [s] : s.type === "ExportDefaultDeclaration" || s.type === "ExportNamedDeclaration" ? [s.declaration] : []).find(d => d && d.id && d.id.name === name);
// every string the source can show: string literals, JSX text, template quasis (the Field Manual is one literal)
const strings = root => all(root, n => (n.type === "Literal" && typeof n.value === "string") || n.type === "JSXText" || n.type === "TemplateElement")
  .map(n => n.type === "TemplateElement" ? n.value.cooked : n.value);
const docsOf = ast => { const d = topDecl("DOCS_HTML", ast); const n = d && d.init; return n && n.type === "Literal" ? n.value : n && n.type === "TemplateLiteral" ? n.quasis.map(q => q.value.cooked).join("") : ""; };
const DOCS = docsOf(AST);

// ── §A · the source ──────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  A — the source");
if (!ON("A")) SKIP("A"); else {
  const ed = topDecl("MyDataEditor");
  T("A-0 MyDataEditor is found", !!ed);
  const lits = ed ? strings(ed) : [];
  const labels = ed ? all(ed, n => n.type === "JSXElement" && n.openingElement.name.name === "label") : [];
  const labelSrc = labels.map(l => SRCOF(l));
  if (POST) {
    const prem = labels.filter(l => all(l, n => n.type === "ConditionalExpression" && n.test.type === "Identifier" && n.test.name === "single"
      && n.consequent.value === L_SINGLE && n.alternate.value === L_COUPLE).length === 1);
    T(`A-1 DF-2: the premium's label is "${L_COUPLE}" on a couple's plan and "${L_SINGLE}" on a single's (one <label>, a conditional on \`single\`)`, prem.length === 1);
    T(`A-2 the size's label is "${L_SIZE}"`, labelSrc.filter(s => s.includes(L_SIZE)).length === 1);
    const cs = all(ed, n => n.type === "ConditionalExpression" && n.test.type === "Identifier" && n.test.name === "single" && n.consequent.value === "" && n.alternate.value === S_COUPLE);
    T("A-3 the help text's couple sentence (the two-person figure; the people on the return) shows on a couple's plan only", cs.length === 1);
    // the notice: `!single && Math.round(num(acaSize)) === 1 && (<div>…</div>)`
    const nt = all(ed, n => n.type === "LogicalExpression" && n.operator === "&&" && n.right.type === "JSXElement" && strings(n.right).some(t => t.trim() === NOTICE));
    const cond = nt.length === 1 ? SRCOF(nt[0].left).replace(/\s+/g, "") : "";
    T(`A-4 DF-3: the notice shows on a married plan with the feature on and a size of 1 (${cond || "not found"}), and nothing in it sets the size`,
      nt.length === 1 && cond === "!single&&num(acaPremium)>0&&Math.round(num(acaSize))===1" && !/setAcaSize/.test(SRCOF(nt[0])));
    const hits = GONE.map(re => [re, strings(AST).filter(t => re.test(t)).length]).filter(([, k]) => k > 0);
    T(`A-5 EXTINCTION (F-38): no string of the source, the Field Manual included, says ${GONE.map(String).join(", ")} (${hits.map(([r, k]) => `${r} ×${k}`).join("; ") || "none"})`,
      hits.length === 0 && DOCS.length > 100000);
    T("A-6 the Field Manual's Roth section asks a couple for the two-person figure and the people on the return, and says half the two-person premium is assumed",
      DOCS.includes("under My Data → ACA BRIDGE" + FM1) && DOCS.includes("In years where one spouse has reached Medicare, " + (U665 ? "or is still at work (from v6.65; each spouse counts from their own retirement), " : "") + FM2));
  } else {
    T(`A-1 ${KD}: the premium's label is "${L_SINGLE}" on every plan, the size's "${L_SIZE_OLD}"`, labelSrc.some(s => s.includes(`>${L_SINGLE}<`)) && labelSrc.some(s => s.includes(L_SIZE_OLD)));
    T(`A-2 ${KD}: the help text suggests "a blended figure"; no notice`, lits.some(t => /enter a blended figure if that misstates yours/.test(t)) && !lits.some(t => t.trim() === NOTICE));
  }
}

// ── §B · My Data, rendered ───────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  B — My Data, rendered");
if (!ON("B")) SKIP("B"); else {
  require(`./dom_${VER}.cjs`);
  const React = require("react");
  const body = () => window.document.body;
  let root, act, DangerClose, el;
  const flush = async () => { try { await act(async () => { await new Promise(r => setTimeout(r, 30)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(); return true; };
  const tabBtn = name => [...body().querySelectorAll("button.tab")].find(b => b.textContent.trim() === name);
  const text = () => (body().textContent || "").replace(/\s+/g, " ");
  const sizeInput = () => { const l = [...body().querySelectorAll("label")].find(x => /^(People on your tax return|Household size for FPL) \(0 = auto\)$/.test(x.textContent.trim()));
    return l ? l.parentElement.querySelector("input") : null; };
  const setVal = async (inp, v) => { if (!inp) return false; try { await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(inp, v); inp.dispatchEvent(new window.Event("input", { bubbles: true })); }); } catch (e) {} await flush(); return true; };
  const norm = s => s.replace(/\s+/g, " ").trim();
  const has = s => text().includes(norm(s));
  window.localStorage.clear();
  el = window.document.createElement("div"); body().appendChild(el);
  ({ root, act, DangerClose } = window.__mount(el));
  try { await act(async () => { root.render(React.createElement(DangerClose)); }); } catch (e) {}
  await flush(); await flush();
  await click([...body().querySelectorAll("button, div")].filter(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)[0]); await flush();
  if (!tabBtn("my data") && [...body().querySelectorAll("button")].find(b => /SHOW ALL TABS/.test(b.textContent))) await click([...body().querySelectorAll("button")].find(b => /SHOW ALL TABS/.test(b.textContent)));
  await click(tabBtn("my data")); await flush();
  const inp = sizeInput();
  T("B-0 setup: My Data shows the ACA BRIDGE block and its size field, at 2 on the example", has("ACA BRIDGE (only if retiring before 65)") && !!inp && inp.value === "2", inp && inp.value);
  if (POST) {
    T("B-1 the example (a couple): the couple's premium label, the size's label and the couple sentence; no notice",
      has(L_COUPLE) && has(L_SIZE) && has(S_COUPLE) && !has(NOTICE) && !has(L_SIZE_OLD));
    await setVal(inp, "1");
    T("B-2 DF-3: size 1 on the couple's plan shows the notice and keeps the 1", has(NOTICE) && sizeInput().value === "1");
    await setVal(sizeInput(), "0");
    const at0 = !has(NOTICE) && sizeInput().value === "0";
    await setVal(sizeInput(), "2"); const at2 = !has(NOTICE) && sizeInput().value === "2";
    await setVal(sizeInput(), "1.4"); const at14 = has(NOTICE);
    await setVal(sizeInput(), "1.5"); const at15 = !has(NOTICE) && sizeInput().value === "1.5";
    T("B-3 no notice at 0 (auto), 2 or 1.5; the notice at 1.4 — it rounds as the save does (1.4 is saved as 1, 1.5 as 2)", at0 && at2 && at14 && at15, `${at0} ${at2} ${at14} ${at15}`);
    const premInput = () => { const l = [...body().querySelectorAll("label")].find(x => /^Benchmark silver premium/.test(x.textContent.trim())); return l ? l.parentElement.querySelector("input") : null; };
    await setVal(sizeInput(), "1"); await setVal(premInput(), "0"); const off = !has(NOTICE) && sizeInput().value === "1";
    await setVal(premInput(), "1600"); const on = has(NOTICE);
    T("B-5 with the feature off (premium 0) size 1 shows no notice; with the premium back, it does", off && on, `${off} ${on}`);
    await setVal(sizeInput(), "2");
    await click([...body().querySelectorAll("button")].find(b => b.textContent.trim() === "Single"));
    await setVal(sizeInput(), "1");
    T("B-4 DF-2: on a single plan the premium's label is the single one, the couple sentence is gone, and size 1 shows no notice",
      has(L_SINGLE) && !has(L_COUPLE) && !has(S_COUPLE) && !has(NOTICE) && has(L_SIZE) && sizeInput().value === "1");
  } else {
    T(`B-1 ${KD}: the old labels and the blended-figure sentence render on the example`, has(L_SINGLE) && has(L_SIZE_OLD) && has("enter a blended figure if that misstates yours"));
    await setVal(inp, "1");
    T(`B-2 ${KD}: size 1 on the couple's plan is taken with no notice`, !has(NOTICE) && sizeInput().value === "1");
  }
  try { await act(async () => { root.unmount(); }); } catch (e) {}
}

// ── §C · nothing else moved ──────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  C — nothing else moved");
if (!ON("C")) SKIP("C"); else if (!POST) console.log("     (§C: the v6.53 leg has nothing to compare with)");
else if (!existsSync(join(HERE, "..", `${C_PRIOR}.jsx`))) console.log(`     (§C: no ${C_PRIOR}.jsx in this run folder — skipped)`);
else {
  const normVer = t => String(t).replace(/v6\.(53|54)\b/g, "v6.xx").replace(/\bv6(53|54)\b/g, "v6xx");
  const PSRC = readFileSync(join(HERE, "..", `${C_PRIOR}.jsx`), "utf8"), PAST = parse(PSRC);
  const keyOf = st => { const d = st.type === "VariableDeclaration" ? st.declarations[0] : st.type === "ExportNamedDeclaration" || st.type === "ExportDefaultDeclaration" ? st.declaration : st;
    return (d && d.id && d.id.name) || (d && d.declarations && d.declarations[0].id.name) || `#${st.type}`; };
  const tops = (ast, src) => { const m = new Map(); ast.body.forEach(st => { let k = keyOf(st); while (m.has(k)) k += "'"; m.set(k, normVer(src.slice(st.range[0], st.range[1]))); }); return m; };
  const A = tops(AST, SRC), B = tops(PAST, PSRC);
  const moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => k !== "DOCS_HTML" && A.get(k) !== B.get(k));
  T(`C-1 every module-level declaration but MyDataEditor and the Field Manual reads as v6.53's — the engines untouched (moved: ${moved.join(", ") || "none"})`,
    moved.join() === "MyDataEditor" && A.size > 250);
  // MyDataEditor moved only inside its ACA block: cut the block (its header to the next note) from both and compare — the save
  // (buildPortfolio, `acaBridge: { premium, size }`) and every other field included (the build review)
  const cutAca = t => { const i = t.indexOf("ACA BRIDGE (only if retiring before 65)"), j = t.indexOf("The app estimates the other claiming ages", i); return i > 0 && j > i ? t.slice(0, i) + t.slice(j) : null; };
  const ea = cutAca(A.get("MyDataEditor") || ""), eb = cutAca(B.get("MyDataEditor") || "");
  T("C-3 MyDataEditor reads as v6.53's outside its ACA BRIDGE block — the save and the stored plan's acaBridge untouched", ea != null && ea === eb && /acaBridge: \{ premium: Math\.max\(0, num\(acaPremium\) \|\| 0\), size: Math\.max\(0, Math\.round\(num\(acaSize\) \|\| 0\)\) \}/.test(ea));
  const PD = docsOf(PAST);
  const back = normVer(DOCS.replace("under My Data → ACA BRIDGE" + FM1, "under My Data → ACA BRIDGE" + FM1_OLD).replace(FM2, FM2_OLD));
  T("C-2 the Field Manual reads as v6.53's but for its two ACA sentences", back === normVer(PD) && DOCS !== PD);
}

finished = true;
console.log(`\nt117 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
