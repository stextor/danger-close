// t118 — THE SURVIVOR'S ACA FAMILY SIZE (D-83) (docs/SCOPE_D83_ACA_SURVIVOR_FAMILY.md, DH-1 to DH-3 (a)).
// NEW at v6.55. Both legs; the v6.54 leg pins the defect as `[KNOWN DEFECT 2026-12-21, D-83 — flips at v6.55]`.
//   Run: node t118_aca_survivor_family.mjs v655   |   node t118_aca_survivor_family.mjs v654
//
// WHAT WAS WRONG (v6.54). The Roth tab's strategy comparator (`runRothStrategies`) set the family size for the ACA poverty line once
// (`acaSize`) and used it in every year, including the years after a first death, when the survivor files alone and the family on the return
// is one fewer (26 U.S.C. §36B(d)(1)). The engine's own comment said the size followed the death; the code did not. From v6.55 a helper,
// `acaFamilyAt(yr)`, reads the entered size through the year of death (a joint return, as the engine files it) and one fewer, at least 1,
// from the next year. The direction is mixed (the scope's §3): a smaller poverty line lowers the survivor's subsidy and the cliff.
//
// SECTIONS. §A the source by AST: the helper; EXTINCTION — no ACA call inside runRothStrategies (`acaSubsidyAnnual`, `acaFplFor`,
// `acaBelowFloor`) passes the entered size itself, by name or through an alias; the engine's comment. §B the engine (the module), on a couple
// whose first death (2027) falls in the bridge, spouse B alone and under 65 in 2028–2030 — the no-conversion row's subsidy does not feed its
// balances, so it shows the size used: in the survivor's years an entered 2 reads as an entered 1 and an entered 3 as an entered 2; the year of
// death reads the entered size; the floor's share of the poverty line moves by exactly the ratio of the one- and two-person lines. §C against
// v6.54's module (where app_v654.mjs is in the folder): the same plan with the death after the bridge, a single plan, and t33's ACA plan read
// identically in every field of every strategy (and a death in the year the younger spouse turns 64, which leaves no survivor year on the bridge);
// a death in 2029 moves only 2030; the bridge-death plan moves as the scope measured, its best cell included; every module-level
// declaration but runRothStrategies identical. §D the copy: the Field Manual's Roth sentence and §13 note, METHODOLOGY.
import { existsSync, readFileSync } from "fs";
import { createRequire } from "module";
import { dirname, join } from "path";
import { fileURLToPath, pathToFileURL } from "url";

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v655";
const KNOWN_VERSIONS = ["v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST = ["v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v654";                // §C's prior leg — a constant, so the registrar cannot widen it
const KD = `[KNOWN DEFECT 2026-12-21, D-83 — flips at v6.55]`;
const ON = x => !process.env.T118_SECTIONS || process.env.T118_SECTIONS.split(",").includes(x);   // the negative controls' switch only
const SKIP = x => console.log(`     (§${x}: skipped by T118_SECTIONS — the controls' switch)`);
const require = createRequire(import.meta.url);

let pass = 0, fail = 0, finished = false;
const T = (n, ok, d = "") => { if (ok) { pass++; if (process.env.T118_VERBOSE) console.log(`  ✓ ${n}`); } else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 500) : ""}`); } };
process.on("exit", () => { if (!finished) { console.log(`t118 SUITE (${VER}): ${pass} passed, ${fail + 1} failed (DIED before the end)`); process.exitCode = 1; } });
console.log(`t118 — THE SURVIVOR'S ACA FAMILY SIZE (${VER})`);

const SRC = readFileSync(join(HERE, "..", `${VER}.jsx`), "utf8");
const { Parser } = require("acorn"); const jsx = require("acorn-jsx");
const parse = src => Parser.extend(jsx()).parse(src, { ecmaVersion: 2022, sourceType: "module", locations: true, ranges: true });
const AST = parse(SRC);
const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc" || k === "range") continue; const v = n[k];
  if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
const all = (root, pred, out = []) => { if (pred(root)) out.push(root); for (const c of kids(root)) all(c, pred, out); return out; };
const SRCOF = (n, src = SRC) => src.slice(n.range[0], n.range[1]);
const topDecl = (name, ast = AST) => ast.body.flatMap(s => s.type === "VariableDeclaration" ? s.declarations : s.type === "FunctionDeclaration" ? [s] : s.type === "ExportDefaultDeclaration" || s.type === "ExportNamedDeclaration" ? [s.declaration] : []).find(d => d && d.id && d.id.name === name);
const docsOf = ast => { const d = topDecl("DOCS_HTML", ast); const n = d && d.init; return n && n.type === "Literal" ? n.value : n && n.type === "TemplateLiteral" ? n.quasis.map(q => q.value.cooked).join("") : ""; };
const DOCS = docsOf(AST);
const METH = existsSync(join(HERE, "..", "METHODOLOGY.md")) ? readFileSync(join(HERE, "..", "METHODOLOGY.md"), "utf8") : "";
const ACA_FNS = ["acaSubsidyAnnual", "acaFplFor", "acaBelowFloor"];
const SIZE_ARG = { acaSubsidyAnnual: 2, acaFplFor: 1, acaBelowFloor: 2 };

// ── §A · the source ──────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  A — the source");
if (!ON("A")) SKIP("A"); else {
  const rr = topDecl("runRothStrategies");
  T("A-0 runRothStrategies is found", !!rr);
  const calls = rr ? all(rr, n => n.type === "CallExpression" && n.callee.type === "Identifier" && ACA_FNS.includes(n.callee.name)) : [];
  // names bound to the entered size: `acaSize` and any local `const x = acaSize` (an alias)
  const aliases = new Set(["acaSize", ...(rr ? all(rr, n => n.type === "VariableDeclarator" && n.init && n.init.type === "Identifier" && n.init.name === "acaSize").map(n => n.id.name) : [])]);
  const bare = calls.filter(c => { const a = c.arguments[SIZE_ARG[c.callee.name]]; return a && a.type === "Identifier" && aliases.has(a.name); }).map(c => `L${c.loc.start.line}: ${SRCOF(c).slice(0, 70)}`);
  const viaHelper = calls.filter(c => { const a = c.arguments[SIZE_ARG[c.callee.name]]; return a && a.type === "CallExpression" && a.callee.name === "acaFamilyAt" && a.arguments.length === 1 && a.arguments[0].name === "yr"; });
  // v6.65 (D-93): the comparison reads the marketplace context every engine reads (`acaContext`), so the rule and the entered size live there, once, under the
  // names `familyAt` and `size0`; here `acaFamilyAt` is that rule by another name. An array, so the next registration widens it.
  const U665 = ["v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER), cx = U665 ? topDecl("acaContext") : null, ruleOf = cx ? all(cx, n => n.type === "VariableDeclarator" && n.id.name === "familyAt") : [];
  const helper = rr ? all(rr, n => n.type === "VariableDeclarator" && n.id.name === "acaFamilyAt") : [];
  if (POST) {
    T(`A-1 the helper: \`acaFamilyAt = yr => (!P.single && yr > P.deathYr1) ? Math.max(1, acaSize - 1) : acaSize\` (DH-1, DH-2 (a))`,
      U665 ? helper.length === 1 && SRCOF(helper[0].init) === "acaCx.familyAt" && ruleOf.length === 1 && SRCOF(ruleOf[0].init).replace(/\s+/g, "") === "yr=>(!q.single&&yr>q.deathYr1)?Math.max(1,size0-1):size0"
        : helper.length === 1 && SRCOF(helper[0].init).replace(/\s+/g, "") === "yr=>(!P.single&&yr>P.deathYr1)?Math.max(1,acaSize-1):acaSize");
    T(`A-2 EXTINCTION (D-83): no ACA call in runRothStrategies passes the entered size itself, by name or alias (${bare.join(" ; ") || "none"})`, bare.length === 0 && calls.length === 6);
    T(`A-3 all six ACA calls read the size through the helper at the year (${viaHelper.length} of ${calls.length})`, viaHelper.length === 6 && viaHelper.length === calls.length);
    const refs = all(rr, n => n.type === "Identifier" && n.name === "acaSize").length
      - all(rr, n => n.type === "MemberExpression" && !n.computed && n.property.name === "acaSize").length;   // \`P.acaSize\` is the input, not the variable
    const fnRefs = all(rr, n => n.type === "Identifier" && ACA_FNS.includes(n.name)).length;
    T(`A-5 the entered size is named only where it is declared and inside the helper (${refs} mentions), and every mention of an ACA function in runRothStrategies is a direct call (${fnRefs} mentions, ${calls.length} calls) — no alias, \`.call\` or inline poverty-line arithmetic that A-2 could not see (the build review)`,
      refs === (U665 ? 0 : 3) && fnRefs === calls.length && (!U665 || all(cx, n => n.type === "Identifier" && n.name === "size0").length === 3));
    T("A-4 the engine's comment says the family size follows the filing status, not the death", rr && /The ACA family size follows the filing status instead: joint for the death year, the survivor's\s*\/\/\s*own return from the next \(`acaFamilyAt`, v6\.55, D-83\)/.test(SRCOF(rr)) && !/the spousal rollover, and ACA household size\./.test(SRCOF(rr)));
  } else {
    T(`A-1 ${KD}: no helper; all six ACA calls pass the entered size (${bare.length})`, helper.length === 0 && bare.length === 6);
    T(`A-2 ${KD}: the engine's comment says ACA household size follows the death`, rr && /the spousal rollover, and ACA household size\./.test(SRCOF(rr)));
  }
}

// ── §B · the engine ──────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  B — the engine");
const baseP = (o = {}) => ({ single: false, asOfYr: 2026, retireYr: 2027, horizonYr: 2058, ladderEnd: 2037, ladderEndA: 2037, ladderEndB: 2039,
  dobAYr: 1964, dobBYr: 1966, deathYr1: 2027, survivor: "B", ssA: 2800, ssB: 1400, ssAYr: 2031, ssAMo: 3, ssBYr: 2033, ssBMo: 6,
  pen: 800, stateRate: 0.04, stateCode: "GA", convTaxFunding: "taxable", taxableGainFrac: 0.5, acaPremium: 1800, acaSize: 2, taxYieldPct: 1.5,
  currentConv: 70000, tradInit: 1000000, rothInit: 200000, tradInitA: 600000, tradInitB: 400000, rothInitA: 150000, rothInitB: 50000,
  taxableInit: 300000, ...o });
const loadMod = async v => { const M = await import(pathToFileURL(join(HERE, `app_${v}.mjs`)).href); M.__g.PORTFOLIO().incomeStreams = []; return M.__g; };
let G = null;
if (ON("B") || ON("C")) G = await loadMod(VER);
const none = (g, o) => g.runRothStrategies(baseP(o)).find(r => r.key === "none");
const SURV = [2028, 2029];
if (!ON("B")) SKIP("B"); else {
  const n1 = none(G, { acaSize: 1 }), n2 = none(G, { acaSize: 2 }), n3 = none(G, { acaSize: 3 });
  const sub = (r, y) => Math.round(r.acaSubByYr[y] || 0);
  T("B-0 SETUP: the no-conversion row's balances do not depend on the size (its subsidy is shown, not spent); the survivor's years have a subsidy; 2030 is below the poverty line",
    n1.totTax === n2.totTax && n2.totTax === n3.totTax && n1.endTaxable === n3.endTaxable && SURV.every(y => sub(n2, y) > 0) && n2.acaFloorYrs[2030] > 0);
  T("B-1 the year of death (2027, a joint return) reads the entered size: entered 1, 2 and 3 give three different subsidies",
    sub(n1, 2027) < sub(n2, 2027) && sub(n2, 2027) < sub(n3, 2027), `${sub(n1, 2027)} ${sub(n2, 2027)} ${sub(n3, 2027)}`);
  const eq = (a, b) => SURV.every(y => sub(a, y) === sub(b, y)) && Math.abs(a.acaFloorYrs[2030] - b.acaFloorYrs[2030]) < 1e-12;
  if (POST) {
    T(`B-2 DH-1 (a): in the survivor's years (2028–2029; 2030 is below the floor, B-3) an entered 2 reads as an entered 1 (${SURV.map(y => sub(n2, y)).join(", ")}) and an entered 3 as an entered 2`,
      eq(n2, n1) && SURV.every(y => sub(n3, y) > sub(n2, y)),
      `${SURV.map(y => `${sub(n1, y)}/${sub(n2, y)}/${sub(n3, y)}`).join(" ")}`);
    // the floor's share is MAGI ÷ the poverty line, and MAGI is the same at every size (B-0): an entered 2 reads a one-person line and an
    // entered 3 a two-person line, so the shares stand in the ratio of the two lines
    const fp1 = G.acaFplFor(2030, 1), fp2 = G.acaFplFor(2030, 2);
    T(`B-3 the 2030 floor share moves by exactly the ratio of the two poverty lines (${fp2.toFixed(0)} ÷ ${fp1.toFixed(0)})`,
      Math.abs(n2.acaFloorYrs[2030] / n3.acaFloorYrs[2030] - fp2 / fp1) < 1e-9, `${n2.acaFloorYrs[2030]} ${n3.acaFloorYrs[2030]}`);
  } else {
    T(`B-2 ${KD}: in the survivor's years (2028–2029) the entered size is still read — entered 1, 2 and 3 give three different subsidies`,
      SURV.every(y => sub(n1, y) < sub(n2, y) && sub(n2, y) < sub(n3, y)), `${SURV.map(y => `${sub(n1, y)}/${sub(n2, y)}/${sub(n3, y)}`).join(" ")}`);
  }
  const sg = g => g.runRothStrategies(baseP({ single: true, deathYr1: Infinity, acaSize: 1 }));
  T("B-5 a single plan runs and has its bridge subsidy (the helper never changes a single plan — §C compares it with v6.54)", sg(G).find(r => r.key === "none").acaSubByYr[2027] > 0);
}

// ── §C · against v6.54 ───────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  C — against v6.54");
if (!ON("C")) SKIP("C"); else if (!POST) console.log("     (§C: the v6.54 leg has nothing to compare with)");
else if (!existsSync(join(HERE, `app_${C_PRIOR}.mjs`)) || !existsSync(join(HERE, "..", `${C_PRIOR}.jsx`))) console.log(`     (§C: no app_${C_PRIOR}.mjs / ${C_PRIOR}.jsx in this run folder — skipped)`);
else {
  const GP = await loadMod(C_PRIOR);
  const strip = rows => JSON.stringify(rows.map(r => { const o = { ...r }; delete o.policy; return o; }));
  const plans = { "the death after the bridge (2052)": { deathYr1: 2052 }, "a single plan": { single: true, deathYr1: Infinity, acaSize: 1 },
    "t33's ACA plan (group E)": { deathYr1: 2052, taxableInit: 400000, taxYieldPct: 0, acaPremium: 1800, acaSize: 2, currentConv: 250000 },
    "the bridge death with no ACA premium": { acaPremium: 0 },
    "the death in 2030, the year the younger spouse turns 64 (she turns 65 the next year, so no survivor year is on the bridge)": { deathYr1: 2030 } };
  const diff = Object.entries(plans).filter(([, o]) => strip(G.runRothStrategies(baseP(o))) !== strip(GP.runRothStrategies(baseP(o)))).map(([k]) => k);
  T(`C-1 every field of every strategy reads as v6.54's on: ${Object.keys(plans).join("; ")} (${diff.join(", ") || "all identical"})`, diff.length === 0);
  // the scope's §3, measured on a scratch copy of v6.54 patched as built: the bridge-death plan
  const want = { fill12: [358096, 29565], fill22: [310426, 29565], fill24: [306963, 29565], irmaa1: [302097, 29565], current: [323336, 29565], acaCliff: [362802, 10305] };
  const was = { fill12: [359588, 20319], fill22: [310517, 31259], fill24: [306933, 31259], irmaa1: [302131, 31259], current: [323774, 27545], acaCliff: [359195, 19354] };
  const now = Object.fromEntries(G.runRothStrategies(baseP()).map(r => [r.key, [Math.round(r.totTax), Math.round(r.totAcaLoss)]]));
  const old = Object.fromEntries(GP.runRothStrategies(baseP()).map(r => [r.key, [Math.round(r.totTax), Math.round(r.totAcaLoss)]]));
  T("C-2 the bridge-death plan moves as the scope measured (lifetime tax and subsidy lost, every strategy) — v6.54's figures as the scope recorded them",
    Object.keys(want).every(k => JSON.stringify(now[k]) === JSON.stringify(want[k]) && JSON.stringify(old[k]) === JSON.stringify(was[k])), JSON.stringify({ now, old }));
  const pn = (o) => GP.runRothStrategies(baseP(o)).find(r => r.key === "none");
  const n3 = none(G, { acaSize: 3 }), p2 = pn({ acaSize: 2 });
  T("C-3 an entered 3 now reads in the survivor's years exactly as an entered 2 did at v6.54 (subsidy 2028–2029, the 2030 floor share)",
    [2028, 2029].every(y => n3.acaSubByYr[y] === p2.acaSubByYr[y]) && n3.acaFloorYrs[2030] === p2.acaFloorYrs[2030]);
  // the death in 2029: the survivor's one bridge year is 2030 (below the floor) — the years through 2029 read as v6.54's
  const d29 = G.runRothStrategies(baseP({ deathYr1: 2029 })), p29 = GP.runRothStrategies(baseP({ deathYr1: 2029 }));
  const thru = r => JSON.stringify([2027, 2028, 2029].map(y => r.acaSubByYr[y] || 0));
  T("C-5 a death in 2029 moves only the survivor's year, 2030: every strategy's subsidy through 2029 reads as v6.54's, and some row moves",
    d29.every((r, k) => thru(r) === thru(p29[k])) && strip(d29) !== strip(p29));
  // the ranking measure (estate in today's dollars) on the bridge-death plan: the model's best cell changes (the build review)
  const best = rows => rows.reduce((a, r) => r.estateToday > a.estateToday ? r : a);
  const bN = best(G.runRothStrategies(baseP())), bO = best(GP.runRothStrategies(baseP()));
  T(`C-6 on the bridge-death plan the best estate moves from Fill 12% ($2,226,416) to your slider ($2,214,003) — the scope's measured figures (${bO.key} $${Math.round(bO.estateToday)} → ${bN.key} $${Math.round(bN.estateToday)})`,
    bO.key === "fill12" && Math.round(bO.estateToday) === 2226416 && bN.key === "current" && Math.round(bN.estateToday) === 2214003);
  const normVer = t => String(t).replace(/v6\.(54|55)\b/g, "v6.xx").replace(/\bv6(54|55)\b/g, "v6xx");
  const PSRC = readFileSync(join(HERE, "..", `${C_PRIOR}.jsx`), "utf8"), PAST = parse(PSRC);
  const keyOf = st => { const d = st.type === "VariableDeclaration" ? st.declarations[0] : st.type === "ExportNamedDeclaration" || st.type === "ExportDefaultDeclaration" ? st.declaration : st;
    return (d && d.id && d.id.name) || (d && d.declarations && d.declarations[0].id.name) || `#${st.type}`; };
  const tops = (ast, src) => { const m = new Map(); ast.body.forEach(st => { let k = keyOf(st); while (m.has(k)) k += "'"; m.set(k, normVer(src.slice(st.range[0], st.range[1]))); }); return m; };
  const A = tops(AST, SRC), B = tops(PAST, PSRC);
  const moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => k !== "DOCS_HTML" && A.get(k) !== B.get(k));
  T(`C-4 every module-level declaration but runRothStrategies and the Field Manual reads as v6.54's (moved: ${moved.join(", ") || "none"})`, moved.join() === "runRothStrategies" && A.size > 250);
}

// ── §D · the copy ────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  D — the copy");
if (!ON("D")) SKIP("D"); else {
  const NOTE = "<li><strong>The survivor’s ACA family size (v6.55).</strong>";
  if (POST) {
    const i = DOCS.indexOf(NOTE), li = i < 0 ? "" : DOCS.slice(i, DOCS.indexOf("</li>", i));
    const notes = [...DOCS.matchAll(/<li><strong>[^<]*\((v\d\.\d\d)\)\.?<\/strong>/g)].map(m => m[1]);
    const at = notes.indexOf("v6.55");
    T(`D-1 §13's v6.55 note is first (or follows only later releases' notes), says one fewer from the year after the death and that it can move either way (first: ${notes[0]})`,
      at >= 0 && notes.slice(0, at).every(v => v > "v6.55") && /one fewer \(at least 1\), from the year after the death/.test(li) && /either way/.test(li), li.slice(0, 200));
    T("D-2 the Roth section's assumptions say the same", DOCS.includes("After a first death the survivor’s family for the poverty line is one fewer than you entered (at least 1), from the year after the death — the year of death is a joint return (v6.55)."));
    if (METH) { const s = METH.indexOf("## The survivor's ACA family size (v6.55)"), sec = s < 0 ? "" : METH.slice(s, METH.indexOf("\n## ", s + 5));
      T("D-3 METHODOLOGY: the new section (DH-1 to DH-3, measured, the mixed direction), and the ACA paragraph no longer says the size is kept after a death",
        s > 0 && /DH-1/.test(sec) && /DH-3/.test(sec) && /Measured/.test(sec) && /either way|mixed/.test(sec) && !/It is\s+not reduced after a first death/.test(METH), sec.slice(0, 200));
    } else console.log("     (§D-3: no METHODOLOGY.md beside this run folder — skipped)");
  } else T(`D-1 ${KD}: no v6.55 note`, DOCS.indexOf(NOTE) < 0);
}

finished = true;
console.log(`\nt118 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
