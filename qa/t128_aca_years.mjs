// t128 — v6.65: the marketplace credit charged everywhere, and the income limit (D-93, D-94). docs/SCOPE_ROTH_BY_YEAR.md Release 2, EB-4 (a), EB-5 (a), EB-6 (a).
//   §A  the source, by parser. EXTINCTION: one context says who is on the marketplace, where the line is and what the credit is; one place reads the plan's fields
//   §B  bit-identical to v6.64: with no premium, everything; with one and the limit off, every draw, tax and surcharge
//   §C  the credit against an independent calculator (tools/aca_oracle.mjs), year by year. EXTINCTION: the Roth comparison and the Monte Carlo earn the same credit
//       on the same income; a plan already over the line is charged in both
//   §D  the limit: first years by closed form, to the cent. EXTINCTION: a year marked held is never over the line in any engine; the limit never touches a year that
//       was under it, or one off the marketplace; a held year spends the same and swaps no more than it must
//   §E  each spouse from their own retirement      §F  the enhanced-credits scenario
//   §G  the plan's fields: damaged values, a save, a backup, Ask AI; the rendered tabs, every figure against the engine's rows
//   §P  the switch in Chromium on the built page, by mouse and keyboard, and at phone widths (tools/aca_page.py). It FAILS without a browser
//   §H  the documents
// usage: node t128_aca_years.mjs v665   (the v6.64 leg pins the defects)
import { countsMonths } from "./months_v669.mjs";   // v6.69 (D-103): the planned contributions counted by the month
import { existsSync, readFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { credit, guideline, people65, swap, year } from "./tools/aca_oracle.mjs";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "664";           // the prior build — spelled so the registrar cannot widen it
const KD = d => `[KNOWN DEFECT 2026-12-25, ${d} — flips at v6.65]`;
const ON = x => !process.env.T128_SECTIONS || process.env.T128_SECTIONS.split(",").includes(x);   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = 0.01) => Math.abs(a - b) <= e;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(128); Math.random = () => _src();   // before the app loads
const load = async v => { const M = await import(`./app_${v}.mjs`); return { ...M.__test, ...M.__g, ...M.__engines }; }, g = await load(VER);
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
console.log(`\nt128 — the marketplace credit everywhere, and the income limit (${VER})`);

const put = (G, p, pre = "bull") => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(X0) }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); const tl = G.PLAN_TIMELINE(); return { tl, R: tl.targetRetireYear, i: G.expectedInflation() }; };
const fx = await import("./tools/fixture/households.mjs"), HH = [["the example", clone(P0)], ["the example made single", { ...clone(P0), single: true }]];
{ const k = clone(P0); k.positions.forEach(q => { for (const f of ["balance", "trad", "roth"]) if (typeof q[f] === "number") q[f] *= 3; }); (k.otherAccounts || []).forEach(a => a.balance *= 3); k.total401k *= 3; k.household *= 3; k.stateCode = "NY"; k.stateName = "New York"; HH.push(["New York x3", k]); }
for (const n of Object.keys(fx.HOUSEHOLDS)) { put(g, P0); HH.push([n, clone(fx.build(g, n))]); }
const aca = (p, o) => ({ ...clone(p), acaBridge: { premium: 3200, size: p.single ? 1 : 2, ...o } }), noCash = { homeMoveCash: 0 };
const VARY = [["as it is", {}], ["no home-move cash", noCash], ["both retire at 61 and 59", { ...noCash, dobA: "1968-01-01", dobB: "1970-01-01" }], ["spouse B works to 2031", { ...noCash, dobB: "1968-03-10", retireYearB: 2031 }], ["spouse A is 74", { ...noCash, dobA: "1955-06-15", dobB: "1968-01-01" }]];
const AMTS = [0, 20000, 70000, { all: 70000, byYear: { 2029: 0, 2030: 0 } }, 300000];
const D = (G, R, a, pre, extra = {}) => G.computeWithdrawalPlan({ retireYear: R, rothAmount: a, scenarioPreset: pre, ...extra }), S = (G, R, a, pre, o = {}) => G.mcIncomeTaxSchedule(R, { rothAmount: a, qcdAnnual: 0, taxYield: 2, scenarioPreset: pre, ...o });
const mkP = (G, a, o = {}) => { const tl = G.PLAN_TIMELINE(), P = G.PORTFOLIO(), R = o.R || tl.targetRetireYear, b = P.acaBridge || {}, eA = tl.dobA.year + tl.lifeExpA, eB = tl.dobB.year + tl.lifeExpB;
  return { single: !!tl.single, asOfYr: tl.asOfYear, retireYr: R, horizonYr: Math.max(eA, eB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB.year, deathYr1: tl.single ? Infinity : Math.min(eA, eB),
    ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ...G.spousalTopUpFields(tl), ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month, pen: G.getPension(), penOwner: G.getPensionOwner(),
    stateRate: tl.stateTaxRate || 0, stateCode: P.stateCode || null, convTaxFunding: "taxable", taxableGainFrac: 0, ...(G.acaPlanFields ? G.acaPlanFields() : { acaPremium: b.premium || 0, acaSize: b.size || 0 }),
    ...G.retireStartBalances(R), laterB: G.laterBContribSeries(R), ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB, survivor: tl.single ? "A" : (eA >= eB ? "A" : "B"),
    taxableInit: G.taxableInitAll(), homeMove: Number(P.homeMoveCash) || 0, workMagi: G.workMagi(), taxYieldPct: 2, currentConv: a, spendByYr: G.rothSpendByYr(R) }; };
const facts = (p, c, o = {}) => { const { tl, R, i } = c; return { premium: p.acaBridge.premium, size: p.acaBridge.size, single: !!tl.single, retA: o.R || R, retB: tl.single ? null : tl.targetRetireYearB, dobA: tl.dobA.year, dobB: tl.dobB.year,
  death1: tl.single ? Infinity : Math.min(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB), asOf: tl.asOfYear, i, cushion: p.acaBridge.cushion ?? 2500, enhanced: !!o.enhanced }; };
// what counts, from Engine B's own printed legs: all of Social Security, never the taxable part
const counts = r => r.ssTotal + r.pen_y + r.work_y + r.otherOrd_y + r.rmdTax_y + r.conv_y + r.ordDraw_y + r.div_y + r.capGains_y;
const engB = (G, R, a, pre, y = 2) => G.computeTaxPlan({ retireYear: R, rothAmount: a, qcdAnnual: 0, taxYield: y, ...G.withdrawalPlanSeries({ retireYear: R, rothAmount: a, scenarioPreset: pre, taxYield: y }) }).rows;

if (ON("A")) {
  console.log("  A — the source");
  const { Parser } = require("acorn"), parse = s => Parser.extend(require("acorn-jsx")()).parse(s, { ecmaVersion: 2022, sourceType: "module", locations: true }), AST = parse(SRC);
  const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc") continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
  const all = (root, pred, out = [], anc = []) => { if (pred(root, anc)) out.push({ n: root, anc: [...anc] }); anc.push(root); for (const c of kids(root)) all(c, pred, out, anc); anc.pop(); return out; };
  const code = n => SRC.slice(n.start, n.end).replace(/\s+/g, " "), call = (n, ...f) => n.type === "CallExpression" && n.callee.type === "Identifier" && f.includes(n.callee.name);
  const top = anc => { for (const a of anc) { if (a.type === "FunctionDeclaration") return a.id.name; if (a.type === "VariableDeclarator" && a.id.name) return a.id.name; } return "(module)"; }, inside = f => all(AST, f).map(h => top(h.anc)), uniq = a => [...new Set(a)].sort().join();
  const reads = uniq(inside(n => n.type === "MemberExpression" && !n.computed && n.property.name === "acaBridge"));
  if (POST) {
    T("A-1 [EXTINCTION] the plan's marketplace fields are read in one place for the engines (`acaPlanFields`); elsewhere only by the loader, My Data, Ask AI's text and the tab's own prompt", reads === "DangerCloseMain,MyDataEditor,acaPlanFields,aiPlanFacts,applyLoadedDataUnchecked", reads);
    const sub = uniq(inside(n => call(n, "acaSubsidyAnnual"))), fpl = uniq(inside(n => call(n, "acaFplFor"))), heads = all(AST, n => n.type === "VariableDeclarator" && /^acaHeads$|^headsAt$/.test(n.id.name || ""));
    T("A-2 …the credit is worked out by one function, called from one helper, the comparison and the Verify tab; the poverty line likewise", sub === "acaCreditAt,buildVerificationChecks,runRothStrategies" && fpl === "acaBelowFloor,acaContext,acaSubsidyAnnual,buildVerificationChecks,runRothStrategies", J([sub, fpl]));
    T("A-3 …and one rule says who is on the marketplace: the comparison's is the shared one by another name", heads.length === 2 && uniq(heads.map(h => top(h.anc))) === "acaContext,runRothStrategies" && code(heads.find(h => h.n.id.name === "acaHeads").n.init) === "acaCx.headsAt", J(heads.map(h => code(h.n).slice(0, 80))));
    const D1 = all(AST, n => call(n, "computeWithdrawalPlan", "withdrawalPlanSeries")), noY = D1.filter(({ n }) => !(n.arguments[0].type === "ObjectExpression" && n.arguments[0].properties.some(p => p.key && p.key.name === "taxYield")));
    T(`A-4 all ${D1.length} calls of the Withdrawal plan are given the dividend yield, which the limit counts`, D1.length === (["v672", "v673", "v674", "v675", "v676"].includes(VER) ? 10 : ["v670", "v671"].includes(VER) ? 9 : ["v667", "v668", "v669"].includes(VER) ? 8 : ["v666"].includes(VER) ? 7 : 6) /* the seventh from v6.66: the Roth tab's year table; the eighth from v6.67: the room under its line; the ninth from v6.70: livedMagiFor; the tenth from v6.72: unspentIncomeYears */ && !noY.length, J(noY.map(h => h.n.loc.start.line)));
    const b3 = all(AST, n => n.type === "SpreadElement" && call(n.argument, "acaPlanFields")), pb = all(AST, n => n.type === "Property" && n.key.name === "convTaxFunding");
    T("A-5 each of the three plans built for the comparison carries the limit, the cushion and spouse B's own retirement year", b3.length === 3 && pb.length === 3 && b3.every(h => pb.some(q => q.anc.at(-1) === h.anc.at(-1))), J([b3.length, pb.length]));
    const by = all(AST, n => n.type === "AssignmentExpression" && code(n).startsWith("byYr[y] =") && top([]) === "(module)").map(h => code(h.n)); T("A-6 the schedule's year is the tax, the surcharge and the lost credit", by.length === 1 && by[0] === "byYr[y] = taxByYr[y] + (irmaaByYr[y] || 0) + (acaByYr[y] || 0)", J(by));
    const deps = all(AST, n => n.type === "CallExpression" && ["useMemo", "useEffect"].includes(n.callee.name) && n.arguments[1] && n.arguments[1].type === "ArrayExpression" && n.arguments[1].elements.some(e => e && e.name === "acaRegime")), fx3 = deps.filter(h => all(h.n.arguments[0], n => call(n, "mcIncomeTaxSchedule", "acaYearsFor", "runRothStrategies")).length);
    const sched = all(AST, (n, anc) => call(n, "mcIncomeTaxSchedule") && top(anc) === "DangerCloseMain"), stale = sched.filter(h => { const e = [...h.anc].reverse().find(a => a.type === "CallExpression" && a.callee.name === "useEffect"); return !e || !(e.arguments[1].elements.some(x => x.name === "acaRegime") || e.arguments[1].elements.some(x => x.name === "extendedSim")); });
    T("A-7 a change of the credit law redraws whatever it moves: the grid, the marketplace years, the main run (which clears the long runs' cache) and the mortgage what-if", fx3.length === 4 && sched.length === 3 && !stale.length, J([fx3.map(h => h.n.loc.start.line), sched.length, stale.length]));
  } else T(`A-1 ${KD("D-93")}: only the comparison's own fields read the premium, and nothing charges the Monte Carlo for it`, !/acaByYr|acaPlanYears/.test(SRC) && reads === "DangerCloseMain,MyDataEditor,aiPlanFacts,applyLoadedDataUnchecked", reads);
  if (POST && source(C_PRIOR)) {
    const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw", "loc"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "bigint" ? String(x) : x;
    const tops = s => { const m = new Map(); for (const st of parse(s).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || st.type; while (m.has(k)) k += "'"; m.set(k, J(strip(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), keys = [...new Set([...A.keys(), ...B.keys()])], fresh = keys.filter(k => !B.has(k)).sort().join(), gone = keys.filter(k => !A.has(k)).join(), moved = keys.filter(k => A.has(k) && B.has(k) && A.get(k) !== B.get(k)).sort().join();
    T(`A-8 of ${A.size} declarations only these differ from v6.64's: Engines B and C, the loader and every other tab's code are the same program`, A.size > 300 && !gone && moved === "DOCS_HTML,DangerCloseMain,DataLoader,MyDataEditor,aiPlanFacts,computeWithdrawalPlan,mcIncomeTaxSchedule,runRothStrategies,whatBreaksAnnualTax,withdrawalPlanSeries"
      && fresh === "ACA_CUSHION_DEFAULT,acaContext,acaContextOf,acaCreditAt,acaCushionOf,acaHeldDraw,acaOverLine,acaPlanFields,acaPlanYears,acaRefCredit,acaYearsFor,yearsSay", J({ moved, fresh, gone }));
  }
}

const O = existsSync(join(HERE, `app_${C_PRIOR}.mjs`)) && POST ? await load(C_PRIOR) : null;
if (ON("B") && POST) {
  if (O) {
    console.log("  B — against v6.64, to the bit"); let n = 0, bad = [], bad2 = [], n2 = 0, movedMC = 0, movedA = 0;
    for (const [nm, p] of HH) for (const [vn, ch] of VARY) for (const a of [0, 70000, AMTS[3]]) for (const prem of [0, 3200]) {
      const q = aca({ ...p, ...ch }, { premium: prem }), c = put(g, q); put(O, q); const d = J(D(g, c.R, a, "bull").schedule) === J(D(O, c.R, a, "bull").schedule), s = S(g, c.R, a, "bull"), o = S(O, c.R, a, "bull"), A = J(g.runRothStrategies(mkP(g, a))) === J(O.runRothStrategies(mkP(O, a)));
      if (!prem) { n++; if (!d || J(s.byYr) !== J(o.byYr) || !A || s.acaYears.length || J(g.computeIrmaaPlan({ retireYear: c.R, rothAmount: a, qcdAnnual: 0, taxYield: 2, ...g.withdrawalPlanSeries({ retireYear: c.R, rothAmount: a, scenarioPreset: "bull", taxYield: 2 }) }).rows) !== J(O.computeIrmaaPlan({ retireYear: c.R, rothAmount: a, qcdAnnual: 0, taxYield: 2, ...O.withdrawalPlanSeries({ retireYear: c.R, rothAmount: a, scenarioPreset: "bull" }) }).rows)) bad.push([nm, vn, J(a)]); }
      else { n2++; if (!d || J(s.taxByYr) !== J(o.taxByYr) || J(s.irmaaByYr) !== J(o.irmaaByYr) || Object.keys(s.byYr).some(y => s.byYr[y] !== s.taxByYr[y] + (s.irmaaByYr[y] || 0) + (s.acaByYr[y] || 0) || s.byYr[y] < o.byYr[y])) bad2.push([nm, vn, J(a)]); if (J(s.byYr) !== J(o.byYr)) movedMC++; if (!A) movedA++; }
    }
    T(`B-1 [EXTINCTION] no premium entered: Engines A, B, C and D and the Monte Carlo's schedule are v6.64's on all ${n} plans`, n >= 200 && !bad.length, J(bad.slice(0, 5)));
    T(`B-2 a premium and the limit off: every draw, tax and surcharge is v6.64's on all ${n2} plans, and the schedule differs only upward, by the credit`, !bad2.length, J(bad2.slice(0, 5)));
    T(`B-3 …and the change is there to see: the schedule moves on ${movedMC} of them and the comparison on ${movedA}`, movedMC > 100 && movedA > 20, J([movedMC, movedA]));
  } else console.log(`     (B: no app_${C_PRIOR}.mjs in this run folder — every plan was compared with v6.64 at the v6.65 build)`);
}

if (ON("C")) {
  console.log("  C — the credit");
  { const i = 0.027; T("C-1 the calculator itself, by hand: a couple's 2027 line is 4 × ($15,960 + $5,680) = $86,560; at $86,560 the credit on a $38,400 benchmark is 38,400 − 10.22% × 86,560 = $29,553.57, and a dollar more earns none; at 175% of the line, 5.54%",
    4 * guideline(2027, 2, i) === 86560 && near(credit(86560, 2027, 2, 38400, i), 38400 - .1022 * 86560) && near(38400 - .1022 * 86560, 29553.57) && credit(86561, 2027, 2, 38400, i) === 0 && near(credit(37870, 2027, 2, 38400, i), 38400 - .0554 * 37870)); }
  if (POST) {
    let n = 0, bad = [], over0 = 0, sum = [], na = 0, badA = [], same = 0, wb = [];
    for (const [nm, p] of HH) for (const [vn, ch] of VARY) for (const pre of ["bull", "base"]) for (const a of AMTS) {
      const q = aca({ ...p, ...ch }), c = put(g, q), F = facts(q, c), s = S(g, c.R, a, pre), rows = engB(g, c.R, a, pre), zero = Object.fromEntries(engB(g, c.R, 0, pre).map(r => [r.yr, counts(r)]));
      const want = rows.map(r => [r, year(r.yr, F)]).filter(([, f]) => f); if (want.length !== s.acaYears.length) bad.push(["years", nm, vn, want.length, s.acaYears.length]);
      want.forEach(([r, f], k) => { n++; const y = s.acaYears[k], x = counts(r), z = zero[r.yr], ref = f.credit(z > f.line ? f.limit : z), lost = Math.max(0, ref - f.credit(x)); if (z > f.line) over0++;
        if (!y || y.yr !== r.yr || !near(y.counted, x) || !near(y.line, f.line) || !near(y.limit, f.limit) || !near(y.credit, f.credit(x)) || !near(y.ref, ref) || !near(y.lostToday, lost / f.k) || !near(s.acaByYr[r.yr] || 0, lost / f.k) || y.over !== x > f.line) bad.push([nm, vn, pre, J(a), r.yr, y && [y.counted, x, y.line, f.line, y.ref, ref, y.lostToday, lost / f.k]]); });
      if (pre === "bull" && J(a) === "70000") { const H = Math.max(c.tl.dobA.year + c.tl.lifeExpA, c.tl.single ? 0 : c.tl.dobB.year + c.tl.lifeExpB), w = g.whatBreaksAnnualTax(c.R, H, { rothAmount: a, qcdAnnual: 0, taxYield: 2, scenarioPreset: pre }), t = Object.values(s.acaByYr).reduce((x, y) => x + y, 0); wb.push(near(w.acaTotal, t) && near(w.annual * w.years, w.taxTotal + w.irmaaTotal + t)); sum.push(t); }
      if (pre === "bull") for (const r of g.runRothStrategies(mkP(g, a))) for (const y in r.acaByYr) { const h = r.acaByYr[y], f = year(+y, F); na++; if (!near(h.credit, f.credit(h.counted)) || h.over !== h.counted > f.line) badA.push([nm, vn, r.key, y]); else same++; }
    }
    T(`C-2 [EXTINCTION] ${n} marketplace years on ${HH.length * VARY.length} plans: income counted from its own parts, the line, the credit, the credit it is compared with and the loss are the calculator's, to the cent, and the Monte Carlo pays exactly that`, n > 2000 && !bad.length, J(bad.slice(0, 3)));
    T(`C-3 …${over0} of them are over the line with nothing converted, and are compared with the credit at the limit`, over0 > 300, over0);
    T(`C-4 [EXTINCTION] the Roth comparison earns the same credit on the same income: ${na} years`, na > 5000 && !badA.length, J(badA.slice(0, 4)));
    T("C-5 What Breaks' yearly tax carries the lost credit, averaged with the rest", wb.length > 50 && wb.every(Boolean) && sum.filter(x => x > 0).length > 20);
    // the comparison's charge: a plan over the line with nothing converted
    { let seen = 0, wrong = [], most = 0; for (const [nm, p] of HH) for (const [vn, ch] of VARY) { const z = aca({ ...p, ...ch }), c1 = put(g, z), F1 = facts(z, c1), R = Object.fromEntries(g.runRothStrategies(mkP(g, 70000)).map(r => [r.key, r])), h = R.none.acaByYr, ys = Object.keys(h).filter(y => h[y].over);
        const lost = Object.keys(h).reduce((t, y) => t + (h[y].ref - h[y].credit) / year(+y, F1).k, 0), y0 = ys[0]; if (ys.length) { seen++; most = Math.max(most, lost); }   // a year paid for changes the years after it a little, so every year is summed
        if (!near(R.none.totAcaLossToday, lost, 2) || (y0 && !near(h[y0].ref, year(+y0, F1).credit(year(+y0, F1).limit))) || (!y0 && Math.abs(lost) > 2)) wrong.push([nm, vn, R.none.totAcaLossToday, lost]); }
      T(`C-6 the NO CONVERSIONS row is charged, against the credit at the limit, on the ${seen} plans whose comparison is over the line itself (up to $${Math.round(most).toLocaleString()} today), and nothing on the others`, seen > 5 && !wrong.length, J([seen, wrong.slice(0, 3)])); }
    const q = aca({ ...P0, ...VARY[2][1] }), c = put(g, q);
    // and it is money: the same seeded runs with the schedule and without the credit
    const s = S(g, c.R, 70000, "bull"), bare = {}; for (const y in s.byYr) bare[y] = s.taxByYr[y] + (s.irmaaByYr[y] || 0); const run = sch => { _src = mulberry(7); const r = g.runExtendedMC(c.R, 30, 3000, { taxSchedule: sch, rng: mulberry(5), ltcShocks: true, mortality: true }); return [r.success800, r.p50]; }, w1 = run(s), w0 = run(bare);
    T(`C-7 the Monte Carlo pays it: on that couple the median 30-year balance falls (${Math.round(w0[1] / 1000)}K to ${Math.round(w1[1] / 1000)}K) and so does success`, w1[1] < w0[1] * .7 && w1[0] < w0[0], J([w0, w1]));
    // the scope's measurements, which decided the release
    const lostAt = (p, a) => { const c2 = put(g, p); return Math.round(Object.values(S(g, c2.R, a, "bull").acaByYr).reduce((x, y) => x + y, 0) / 100) * 100; };
    T(`C-8 the scope's measured losses: $5,700 on the example; with a $3,200 premium and no home-move cash $24,100; retiring at 61 and 59, ${countsMonths(VER) ? "$162,600 (v6.69, D-103; $162,500 before it)" : "$162,500"}`, J([lostAt(P0, 70000), lostAt(aca({ ...P0, ...noCash }), 70000), lostAt(q, 70000)]) === (countsMonths(VER) ? "[5700,24100,162600]" : "[5700,24100,162500]"), J([lostAt(P0, 70000), lostAt(aca({ ...P0, ...noCash }), 70000), lostAt(q, 70000)]));
  } else {
    const q = aca({ ...P0, ...VARY[2][1] }), c = put(g, q), s = S(g, c.R, 70000, "bull"), F = facts(q, c), rows = engB(g, c.R, 70000, "bull").filter(r => year(r.yr, F)), over = rows.filter(r => counts(r) > year(r.yr, F).line);
    T(`C-2 ${KD("D-93")}: all six marketplace years are over the line, and the Monte Carlo pays only tax and IRMAA in them`, rows.length === 6 && over.length === 6 && Object.keys(s.byYr).every(y => s.byYr[y] === s.taxByYr[y] + (s.irmaaByYr[y] || 0)));
    T(`C-3 ${KD("D-93")}: a plan over the line with nothing converted is charged nothing in the comparison`, engB(g, c.R, 0, "bull").some(r => year(r.yr, F) && counts(r) > year(r.yr, F).line) && g.runRothStrategies(mkP(g, 0)).find(r => r.key === "none").totAcaLossToday === 0);
  }
}

if (ON("D") && POST) {
  console.log("  D — the income limit");
  // first years, from the plan's own opening state: the usual draw and the swap by closed form
  let n = 0, heldN = 0, cannotN = 0, both = 0, bad = [];
  for (const [nm, p] of HH) for (const [vn, ch] of VARY.slice(0, 4)) for (const pre of ["bull", "base"]) for (const a of AMTS) for (const cu of [2500, 0, 15000]) for (const gain of [0, 60]) {
    const q = aca({ ...p, ...ch, taxableGainPct: gain }, { hold: true, cushion: cu }), c = put(g, q), W = D(g, c.R, a, pre), o = W._opening, r = W.schedule[0], f = year(r.yr, facts(q, c)); if (!f || r.rmd_y > 0 || (g.PORTFOLIO().incomeStreams || []).some(s => s.tax === "free")) continue;
    const need = Math.max(0, r.exp_y - r.guaranteed), O1 = Math.min(o.taxable, o.taxOrd), N1 = o.taxable - O1, bk = o.b1 + o.b2 + o.b3 + o.b4, uP = Math.min(need, o.taxable), uB = Math.min(need - uP, bk), uO = o.taxable > 0 ? uP * O1 / o.taxable : 0, uN = uP - uO, uT = uB * o.tradFrac, uR = uB * o.rothFrac;
    const gd = N1 > 0 && o.taxGainPool > 0 ? o.taxGainPool / N1 * (1 - Math.min(1, o.gainBasis / o.taxGainPool)) : 0, rsb = g.retireStartBalances(c.R), k = (1 + c.i) ** (r.yr - c.tl.asOfYear), div = Math.max(0, (g.taxableInitAll() * k + (Number(q.homeMoveCash) || 0)) / k - (rsb.othHsa || 0)) * .02 * k;
    const amt = r.yr <= c.tl.rothLadderEnd ? (typeof a === "object" ? a.byYear[r.yr] ?? a.all : a) : 0; if (amt > bk * o.tradFrac - uT) continue;
    const over = r.guaranteed + div + uO + uT + gd * uN + amt - f.limit, w = swap({ over, C: uO + uT, N: N1 - uN, R: Math.min(bk - uB, (bk - uB) * o.rothFrac), g: gd }), x = w ? w.x : 0, y = w ? w.y : 0; n++;
    const ord = uO + uT - x - y, share = bk * o.tradFrac - uT + Math.min(x + y, uT) - amt, roth = bk * o.rothFrac - uR - y + amt, says = over <= 0 ? undefined : w ? "held" : "cannot"; if (says === "held") heldN++; if (says === "cannot") cannotN++; if (x > 1 && y > 1) both++;
    if (r.acaHold_y !== says || !near(r.ordDraw_y, ord) || !near(r.capGain_y, gd * (uN + x)) || !near(r.totalDraw, uP + uB) || (r.tradNotional + r.rothNotional > 0 && !near(r.rothNotional / (r.tradNotional + r.rothNotional), roth / (share + roth), 1e-6))) bad.push([nm, vn, pre, J(a), cu, gain, r.acaHold_y, says, Math.round(r.ordDraw_y - ord), Math.round(r.capGain_y - gd * (uN + x))]);
  }
  T(`D-1 ${n} first years by closed form, to the cent: the pre-tax draw, the gain on what is sold in its place, the total drawn and the Roth left (${heldN} held, ${both} of them with after-tax money and Roth together; ${cannotN} that cannot be)`, n > 800 && heldN > 200 && cannotN > 100 && both > 5 && !bad.length, J(bad.slice(0, 4)));
  // every marketplace year, every engine
  let yrs = 0, offOver = 0, onOver = 0, st = { held: 0, cannot: 0, under: 0 }, b2 = [], aHeld = 0, aCannot = 0, tight = 0, cOver = [], fixable = 0, fixed = 0;
  for (const [nm, p] of HH) for (const [vn, ch] of VARY) for (const a of AMTS) for (const cu of a === 70000 ? [2500, 0, 15000] : [2500]) {
    const base = { ...p, ...ch }, get = h => { const q = aca(base, { hold: h, cushion: cu }), c = put(g, q); return { c, q, F: facts(q, c), W: D(g, c.R, a, "bull").schedule, s: S(g, c.R, a, "bull"), B: Object.fromEntries(engB(g, c.R, a, "bull").map(r => [r.yr, r])), C: Object.fromEntries(g.computeIrmaaPlan({ retireYear: c.R, rothAmount: a, qcdAnnual: 0, taxYield: 2, ...g.withdrawalPlanSeries({ retireYear: c.R, rothAmount: a, scenarioPreset: "bull", taxYield: 2 }) }).rows.map(r => [r.yr, r])), A: g.runRothStrategies(mkP(g, a)) }; };
    const off = get(false), on = get(true); let clean = true;
    on.W.forEach((r, k) => { const f = year(r.yr, on.F), o = off.W[k], h = r.acaHold_y; if (!f && h) b2.push(["touched off the marketplace", nm, vn, r.yr]);
      if (clean && h !== "held" && J({ ...r, acaHold_y: undefined }) !== J(o)) b2.push(["moved though not held", nm, vn, r.yr]); if (clean && !near(r.totalDraw, o.totalDraw)) b2.push(["spends differently", nm, vn, r.yr]); if (h === "held") clean = false;
      if (!f) return; yrs++; const y = on.s.acaYears.find(z => z.yr === r.yr), x = counts(on.B[r.yr]); if (counts(off.B[r.yr]) > f.line) offOver++; if (x > f.line) onOver++; st[y.hold]++;
      if (h === "held") { if (x > f.line) b2.push(["held but over in Engine B", nm, vn, r.yr]); if (r.rmd_y === 0 && Math.abs(x - f.limit) < 3) tight++; else if (r.rmd_y === 0) b2.push(["not at the limit", nm, vn, r.yr, x - f.limit]);
        const cc = on.C[r.yr], b = on.B[r.yr]; const claim = [on.c.tl.ssA_date, on.c.tl.ssB_date].some(d => d.year === r.yr && d.month > 1);   /* Engine C pays a claim's first year whole, as it always has */ if (claim ? !near(cc.ordDraw_y, b.ordDraw_y) : !near(cc.magi, b.magi_y, 2)) cOver.push([nm, vn, r.yr, cc.magi, b.magi_y]); }
      if (x > f.line && y.hold !== "cannot") b2.push(["over and not named", nm, vn, r.yr, x - f.line]); });
    for (const r of on.A) for (const y in r.acaByYr) { const z = r.acaByYr[y]; if (z.hold === "held") { aHeld++; if (z.over) b2.push(["comparison: held but over", nm, vn, r.key, y]); } if (z.hold === "cannot") aCannot++; }
    if (a === 0 && VARY.findIndex(v => v[0] === vn) < 2) { const w = off.s.acaYears.some(y => y.over); if (w) { fixable++; if (!on.s.acaYears.some(y => y.over)) fixed++; } }
  }
  T(`D-2 [EXTINCTION] ${yrs} marketplace years with the limit on: none marked held is over the line on the Withdrawal, Taxes or IRMAA tabs or in the comparison (${aHeld} held there); none off the marketplace or already under is touched; a held year spends the same; every year still over is named on the page`, yrs > 700 && aHeld > 1000 && aCannot > 500 && !b2.length && !cOver.length, J([b2.slice(0, 4), cOver.slice(0, 2)]));
  T(`D-3 …and each of the ${st.held} held years gives up no more than it must: its income sits at the limit`, st.held > 250 && tight > 250, J([st, tight]));
  T(`D-4 it does its work: ${offOver} years over the line without it, ${onOver} with; with nothing converted, all ${fixable} of the households that were over, as they are or without home-move cash, come under`, onOver < offOver * .7 && fixable > 15 && fixed === fixable, J([offOver, onOver, fixable, fixed]));
  // the pure solver, against a search of every split
  { const rnd = mulberry(9); let bad3 = [], m = 0, none = 0, mix = 0; for (let t = 0; t < 4000; t++) { const u = { ord: rnd() < .4 ? 0 : rnd() * 5e4, trad: rnd() * 6e4, after: rnd() * 3e4, roth: rnd() * 3e4, moreAfter: rnd() < .3 ? 0 : rnd() * 5e4, moreRoth: rnd() < .2 ? 0 : rnd() * 5e4 }, gd = rnd() * .9, base = rnd() * 5e4, cnt = (o, tr, a) => base + o + tr + gd * a, lim = rnd() * 1.4e5, r = g.acaHeldDraw(u, cnt, lim), C = u.ord + u.trad;
      const over = cnt(u.ord, u.trad, u.after) - lim, w = swap({ over, C, N: u.moreAfter, R: u.moreRoth, g: gd }); m++;
      let any = false; for (let i = 0; i <= 40 && !any; i++) for (let j = 0; j <= 40 && !any; j++) { const x = u.moreAfter * i / 40, y = u.moreRoth * j / 40; if (x + y <= C && cnt(0, C - x - y, u.after + x) <= lim) any = true; }
      if (over <= 0 ? r !== null : r.cannot ? w || any : !w || !near(r.after - u.after, w.x, .01) || !near(r.roth - u.roth, w.y, .01) || !near(r.ord + r.trad + r.after + r.roth, C + u.after + u.roth, 1e-6) || r.ord < 0 || r.trad < 0) bad3.push(J([u, lim, r, w])); if (r && r.cannot) none++; if (w && w.x > 1 && w.y > 1) mix++; }
    T(`D-5 the solver on ${m} random draws: the closed form's split to the cent, and where it says a year cannot be held a search of 1,681 splits finds none (${none}); ${mix} need both`, !bad3.length && none > 300 && mix > 300, bad3[0]); }
  // conversions sized by a strategy: the draw is not held for nothing
  { let seen = 0, wrong = [], cl = 0, clBad = []; for (const [nm, p] of HH) for (const [vn, ch] of VARY) { const get = h => { put(g, aca({ ...p, ...ch }, { hold: h })); return Object.fromEntries(g.runRothStrategies(mkP(g, 70000)).map(r => [r.key, r])); }, R0 = get(false), R1 = get(true);
      for (const k of ["fill12", "fill22", "fill24", "irmaa1"]) { const y = Object.keys(R1[k].acaByYr).find(q => R1[k].acaByYr[q].hold); if (!y || R1[k].acaByYr[y].hold !== "cannot") continue; seen++; if (!R1[k].acaByYr[y].over || J(R1[k].spendByYr[y]) !== J(R0[k].spendByYr[y])) wrong.push([nm, vn, k, y]); }
      if (R1.acaCliff) for (const y in R1.acaCliff.acaByYr) { cl++; const z = R1.acaCliff.acaByYr[y]; if (z.over && z.hold !== "cannot" && R1.acaCliff.convByYr[y] > 0) clBad.push([nm, vn, y]); } }
    T(`D-6 a strategy that sizes its own conversion and goes over anyway is drawn as usual that year, to the bit, and the year is named (${seen} cases)`, seen > 20 && !wrong.length, J([seen, wrong.slice(0, 4)]));
    T(`D-7 STAY UNDER ACA CLIFF never converts itself over the line with the limit on (${cl} years)`, cl > 100 && !clBad.length, J(clBad.slice(0, 4)));
    // the Traditional IRA under Other accounts: a held year that spends less of it leaves the rest there. All of what is pre-tax is converted the year after, so
    // that conversion, that year's own pre-tax draw and the holdings' part show what the IRA still held, off against on.
    const oth = [["IRA", 300000, "A", "trad"], ["Brokerage", 100000, "JT", "taxable"]].map(([name, balance, owner, taxType]) => ({ name, balance, owner, taxType, ...(taxType === "trad" ? { planType: "ira" } : {}) }));
    const go = hold => { const c = put(g, aca({ ...clone(P0), ...noCash, dobB: "1965-06-15", household: P0.total401k + 400000, otherAccounts: oth }, { hold, cushion: 20000 })), W = D(g, c.R, { all: 1e7, byYear: { 2029: 0 } }, "bull"), [y1, y2] = W.schedule; return { all: W._opening.taxOrd, ira: W._opening.taxRmdA, y1, left: y2.conv_y + y2.ordDraw_y - y1.tradNotional }; }, on = go(true), off = go(false);
    T(`D-8 a held year leaves the IRA under Other accounts what it did not spend (${Math.round(off.y1.othOrdDraw - on.y1.othOrdDraw).toLocaleString()} dollars), and the next year has it`, on.y1.acaHold_y === "held" && near(on.all, on.ira) && off.y1.othOrdDraw - on.y1.othOrdDraw > 5000 && near(on.left / off.left, (on.all - on.y1.othOrdDraw) / (off.all - off.y1.othOrdDraw), 1e-6), J([on.y1.acaHold_y, on.y1.othOrdDraw, off.y1.othOrdDraw, on.left, off.left, on.all])); }
} else if (ON("D")) { const q = aca({ ...P0, ...VARY[2][1] }, { hold: true, cushion: 2500 }), c = put(g, q), h = J(D(g, c.R, 0, "bull").schedule); put(g, aca({ ...P0, ...VARY[2][1] })); T(`D-1 ${KD("D-94")}: nothing holds a year under the line — a plan asking for it is drawn the same`, h === J(D(g, c.R, 0, "bull").schedule)); }

if (ON("E")) {
  console.log("  E — each spouse from their own retirement");
  const q = aca({ ...P0, ...VARY[3][1] }), c = put(g, q), F = facts(q, c), hd = y => people65(y, F);
  if (POST) {
    const s = S(g, c.R, 70000, "bull"), cx = g.acaContextOf(c.R);
    T("E-1 spouse B, born 1968 and at work to 2031, is not on the marketplace in 2029 and 2030; both the pages and the comparison start in 2031", J([2029, 2030, 2031, 2032, 2033].map(y => cx.headsAt(y))) === J([0, 0, 1, 1, 0]) && s.acaYears[0].yr === 2031 && Object.keys(g.runRothStrategies(mkP(g, 70000))[0].acaByYr)[0] === "2031", J([s.acaYears.map(y => y.yr), [2029, 2030, 2031, 2032, 2033].map(y => cx.headsAt(y))]));
    let bad = [], n = 0; for (const [nm, p] of HH) for (const rb of [undefined, 2027, 2029, 2030, 2033]) for (const db of ["1960-05-05", "1966-01-01", "1971-12-31"]) for (const le of [80, 66]) for (const dR of [-1, 0, 1]) { const z = aca({ ...p, retireYearB: rb, dobB: db, lifeExpA: le }), c2 = put(g, z), F2 = facts(z, c2, { R: c2.R + dR }), x2 = g.acaContextOf(c2.R + dR); for (let y = 2026; y < 2045; y++) { n++; if (x2.headsAt(y) !== people65(y, F2)) bad.push([nm, rb, db, le, dR, y, x2.headsAt(y), people65(y, F2)]); } }
    T(`E-2 [EXTINCTION] ${n} plan-years: who is counted, with a second retirement before, with or after the first, a death in the marketplace years, and the ±1 YEAR button`, !bad.length, J(bad.slice(0, 4)));
    T("E-3 two retired and under 65 are priced at the whole benchmark, one at half", (() => { const z = aca({ ...P0, ...VARY[2][1] }), c2 = put(g, z), x2 = g.acaContextOf(c2.R), k = (1 + c2.i + .02) ** (2029 - c2.tl.asOfYear); return near(x2.at(2029).bench, 38400 * k) && near(x2.at(2034).bench, 19200 * (1 + c2.i + .02) ** (2034 - c2.tl.asOfYear)); })());
  } else T(`E-1 ${KD("D-93")}: the comparison counts spouse B on the marketplace in 2029 and 2030, at work`, hd(2029) === 0 && Object.keys(g.runRothStrategies(mkP(g, 70000))[0].acaSubByYr)[0] === "2029");
}

if (ON("F") && POST) {
  console.log("  F — the enhanced-credits scenario"); const was = g.setAcaRegime("enhanced");
  try { const q = aca({ ...P0, ...VARY[2][1] }, { hold: true }), c = put(g, q), F = facts(q, c, { enhanced: true }), s = S(g, c.R, 70000, "bull"), rows = engB(g, c.R, 70000, "bull"), zero = Object.fromEntries(engB(g, c.R, 0, "bull").map(r => [r.yr, counts(r)])), W = J(D(g, c.R, 70000, "bull").schedule); put(g, aca({ ...P0, ...VARY[2][1] }));
    T("F-1 no line: the switch does nothing, no year is over, and each loses only what converting costs, by the calculator", W === J(D(g, c.R, 70000, "bull").schedule) && s.acaYears.length === 6 && s.acaYears.every(y => !y.over && y.hold === null && y.line === Infinity) && rows.filter(r => year(r.yr, F)).every((r, k) => { const f = year(r.yr, F); return near(s.acaYears[k].lost, Math.max(0, f.credit(zero[r.yr]) - f.credit(counts(r)))); }) && s.acaYears.some(y => y.lost > 100), J(s.acaYears.map(y => Math.round(y.lost))));
  } finally { g.setAcaRegime(was); }
}

if (ON("G")) {
  console.log("  G — the plan's fields, and the pages");
  if (POST) {
    const cu = v => g.acaCushionOf({ cushion: v }); T("G-1 the cushion: $0 to $50,000; blank, missing, text or damaged is $2,500", J([0, 1200, "900", 60000, -5, "", null, undefined, "x", NaN, {}, [], true].map(cu)) === J([0, 1200, 900, 50000, 0, 2500, 2500, 2500, 2500, 2500, 2500, 2500, 2500]) && g.acaCushionOf(null) === 2500 && g.acaCushionOf({}) === 2500);
    const bad = []; for (const h of ["yes", 1, "true", null, {}, []]) { const c = put(g, aca({ ...P0, ...noCash }, { hold: h, cushion: { a: 1 } })); if (g.acaContextOf(c.R).holds || !Object.values(S(g, c.R, 0, "bull").byYr).every(Number.isFinite)) bad.push(J(h)); } T("G-2 only a true switch turns it on; a damaged one is off, and every figure is a number", !bad.length, bad.join());
    const f = o => { const p = aca(P0, o); return g.aiPlanFacts(p, { single: false }); }; let on = "", off = ""; try { put(g, aca(P0, { hold: true, cushion: 4000 })); on = f({ hold: true, cushion: 4000 }); off = f({}); } catch (e) { on = String(e); } T("G-3 Ask AI is told the limit and the cushion when it is on, and not when it is off", /Income is held under the marketplace \(ACA\) line where it can be, with a cushion of \$4,000\./.test(on) && !/marketplace/.test(off), on.slice(-300));
  }
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; globalThis.FileReader = window.FileReader; window.confirm = () => true;
  const PX = "dc:"; window.storage = {
    async get(k) { const v = window.localStorage.getItem(PX + k); if (v === null) throw new Error("key not found: " + k); return { key: k, value: v }; },
    async set(k, v) { window.localStorage.setItem(PX + k, v); return { key: k, value: v }; }, async delete(k) { window.localStorage.removeItem(PX + k); return { key: k, deleted: true }; },
    async list(q = "") { const keys = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i); if (k.startsWith(PX + q)) keys.push(k.slice(PX.length)); } return { keys }; } };
  let blob = null; const grabBlob = b => { blob = b; return "blob:t128"; }; for (const U of [window.URL, globalThis.URL]) { U.createObjectURL = grabBlob; U.revokeObjectURL = () => {}; }
  require(`./dom_${VER}.cjs`);
  const React = require("react"), DG = window.__g, BD = () => window.document.body, K = DG.STORAGE_KEYS(); let root = null, act, el;
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(120); return true; };
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); root = null; } };
  const keep = (k, v) => window.localStorage.setItem(PX + K[k], J(v)), stored = () => { const v = window.localStorage.getItem(PX + K.portfolio); return v === null ? null : JSON.parse(v); };
  const render = async () => { await unmount(); _src = mulberry(20261226); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async p => { await unmount(); window.localStorage.clear(); keep("portfolio", p); keep("expenses", X0); await render(); };
  const btn = re => [...BD().querySelectorAll("button")].find(b => re.test(b.textContent || "")), Q = s => BD().querySelector(s), tx = e => e ? e.textContent.replace(/\s+/g, " ") : "";
  const tabs = () => [...BD().querySelectorAll("button.tab")], nameOf = b => b.textContent.trim().toLowerCase(), page = () => BD().textContent.replace(/\s+/g, " ");
  const tab = async n => { if (!tabs().some(b => nameOf(b) === n)) await click(btn(/SHOW ALL TABS/)); await click(tabs().find(b => nameOf(b) === n)); await flush(300); };
  const settle = async () => { let a = page(), b; for (let i = 0; i < 40; i++) { await flush(500); b = page(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return b; };
  const type = async (e, v) => { if (!e) return;   /* a box that is not there: the check after it goes red, not the suite */ const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; await act(async () => { set.call(e, v); e.dispatchEvent(new window.Event("input", { bubbles: true })); }); await flush(80); };
  const long = { ...clone(P0), ...VARY[2][1], rothPlan: { all: 70000, byYear: {} } }, premiumBox = () => [...BD().querySelectorAll("label")].find(l => /^Benchmark silver premium/.test(l.textContent.trim()))?.parentElement.querySelector("input");
  const save = async () => { await click(btn(/SAVE\s*&\s*APPLY/)); await flush(700); };
  if (POST) {
    const usd = v => `$${Math.round(v).toLocaleString()}`, rowsOf = () => { const G = Q("[data-dc-aca-years] .dc-scrollx > div"); const c = G ? [...G.children].map(x => x.textContent.trim()) : []; const o = []; for (let i = 7; i + 6 < c.length + 1; i += 7) o.push(c.slice(i, i + 7)); return o; };
    const same = s => J(rowsOf()) === J(s.acaYears.map(y => [String(y.yr), usd(y.counted), usd(y.line), y.over ? `−${usd(y.counted - y.line)}` : usd(y.line - y.counted), usd(y.credit), y.lost > .5 ? usd(y.lost) : "—", y.below ? "below 100% FPL: not modelled" : y.over ? (y.hold ? "over: cannot be held" : "over") : y.hold === "held" ? "held under" : "under"]));
    const eng = (p, a) => { const c = put(g, p); g.applyScenarioProbs(g.PROB_PRESETS()[DG.DEFAULT_SCENARIO_PRESET ? DG.DEFAULT_SCENARIO_PRESET() : "bull"].probs); return S(g, c.R, a, "bull"); };
    // 1 · the example as it opens
    await open(P0); await tab("roth"); const s0 = eng(P0, 70000); T("G-4 the Roth tab lists the example's marketplace years, each figure the schedule's own", s0.acaYears.length === 2 && same(s0), J(rowsOf()));
    const says = tx(Q("[data-dc-aca-says]")), t0 = s0.acaYears.reduce((x, y) => x + y.lostToday, 0); T(`G-5 …says what they lose (${usd(t0)}), who charges it, which years are over, and that My Data has a switch, off`, says.includes(`These years lose ${usd(t0)} of credit in all, in today's dollars`) && /The Monte Carlo, the Stress tab and What Breaks charge it\. Over the line in 2029 and 2030\. My Data has a switch, "Keep income under the marketplace line", and it is off\./.test(says), says);
    await tab("income"); await settle(); const card = tx(Q("[data-dc-mc-aca-card]")); T("G-6 the Income tab's card names it beside the tax", card === `plus marketplace credit lost in 2029 and 2030: ${usd(t0)} in all (today's dollars) — the Roth tab's table of marketplace years`, card);
    // 2 · My Data: the switch appears with a premium, off; the credit to check the row against
    await tab("my data"); const box = () => Q("[data-dc-aca-hold]"), cus = () => Q("[data-dc-aca-cushion]"), line = tx(Q("[data-dc-aca-credit]")); const ALWAYS = ["v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // v6.67 (FB-5 (a)): the cushion serves the Roth tab's line too, so its box is there without the switch
    T(`G-7 My Data: the switch is off, ${ALWAYS ? "the cushion box shows the opening $2,500" : "no cushion box shows"}, and the model's own credit is given a month in today's dollars for each year`, !!box() && !box().checked && (ALWAYS ? !!cus() && cus().value === "2500" : !cus()) && s0.acaYears.every(y => line.includes(`${y.yr} ${usd(y.ref / y.k / 12)}`)) && /read as the price after this credit\. A row that holds the full price counts a lost credit twice\./.test(line), line);
    await type(premiumBox(), "0"); T("G-8 with no premium there is no switch", !box()); await type(premiumBox(), "3200");
    // 3 · on, saved, reloaded, backed up
    await open({ ...long, rothPlan: { all: 0, byYear: {} } }); await tab("my data"); await type(premiumBox(), "3200"); await click(box()); T("G-9 ticking it shows the cushion, $2,500, and marks the form", box().checked && cus() && cus().value === "2500" && /● Unsaved changes/.test(page()));
    await type(cus(), "4,000"); await save(); const a1 = stored().acaBridge; T("G-10 Save & Apply stores the switch and the cushion", J(a1) === J({ premium: 3200, size: 2, hold: true, cushion: 4000 }), J(a1));
    await render(); await tab("my data"); T("G-11 …and a reload brings both back", box().checked && cus().value === "4000"); await type(cus(), ""); await click(btn(/EXPORT BACKUP|Export Backup/)); await flush(300); let txt = ""; try { txt = await (blob.text ? blob.text() : new Response(blob).text()); } catch (e) { txt = String(e); } const bk = (() => { try { const o = JSON.parse(txt); return (o.portfolio || o).acaBridge; } catch (e) { return txt.slice(0, 80); } })();
    T("G-12 a backup carries them; a blank cushion is saved as $2,500", bk && bk.hold === true && bk.cushion === 2500, J(bk));
    // 4 · the tabs with the limit on
    // how many years are held depends on the day this is run, as the plan is saved here and dated that day: four when saved in 2026, two in 2027, on every build. Through
    // v6.74 this asked for more than two, and began to fail on January 1, 2027. The sentence has to name the engine's own years, whatever they are
    const live = stored(); await tab("roth"); if (btn(/DISCARD/)) await click(btn(/DISCARD/)); await tab("roth"); await flush(300); const s1 = eng(live, 0), hy = s1.acaYears.filter(y => y.hold === "held").map(y => y.yr), h1 = tx(Q("[data-dc-aca-says]")); T(`G-13 with it on the table shows ${hy.length} years held, and says how`, hy.length > 0 && same(s1) && h1.includes(`In ${g.yearsSay(hy)} after-tax money and then Roth pay for part of what Traditional money would have`) && !/it is off/.test(h1), h1);
    await tab("withdrawal"); const wd = tx(Q("[data-dc-aca-held]")); T("G-14 the Withdrawal tab's Step 4 names the same years, and Step 6 says what the schedule does not charge", wd.includes(`In ${g.yearsSay(hy)} the income limit on My Data changes that`) && /no IRMAA and no marketplace credit lost/.test(page()), wd);
    // 5 · a year it cannot hold
    await open({ ...long, acaBridge: { premium: 3200, size: 2, hold: true } }); await tab("roth"); const s2 = eng({ ...long, acaBridge: { premium: 3200, size: 2, hold: true } }, 70000), cy = s2.acaYears.filter(y => y.hold === "cannot").map(y => y.yr), h2 = tx(Q("[data-dc-aca-says]")); T(`G-15 at $70,000 a year ${g.yearsSay(cy)} cannot be held, and the tab says so and why`, cy.length === 2 && same(s2) && h2.includes(`${g.yearsSay(cy)} cannot be held: with the year's Roth amount and other income, changing which money pays for spending is not enough, so they are drawn as usual.`), h2);
    // 6 · the law toggle: the table and the Monte Carlo both follow
    await tab("income"); await settle(); const c1 = tx(Q("[data-dc-mc-aca-card]")); await tab("roth"); await click(btn(/ENHANCED EXTENDED/)); await flush(300); const t2 = rowsOf(), h3 = tx(Q("[data-dc-aca-years]")); await tab("income"); await settle(); const c2 = tx(Q("[data-dc-mc-aca-card]")); T("G-16 under the enhanced credits there is no line to hold, and the Monte Carlo's charge is worked out again", t2.length === 6 && t2.every(r => r[2] === "—" && r[6] === "no line") && /This law scenario has no line/.test(h3) && c1 && c2 && c1 !== c2, J([c1, c2]));
    await tab("my data"); T("G-17 …and My Data says the switch does nothing there", /which has no line, so this does nothing until that is changed/.test(page()));
    // 7 · no premium: nothing on any page
    await open(aca(P0, { premium: 0 })); await tab("roth"); const q0 = Q("[data-dc-aca-years]"); await tab("income"); await settle(); T("G-18 with no premium entered no page shows any of it", !q0 && !Q("[data-dc-mc-aca-card]"));
    T("G-19 yearsSay: single years, pairs and runs", J([[], [2029], [2030, 2029], [2029, 2030, 2031], [2029, 2031], [2029, 2030, 2032, 2033, 2034, 2036]].map(g.yearsSay)) === J(["", "2029", "2029 and 2030", "2029–2031", "2029 and 2031", "2029, 2030, 2032–2034 and 2036"]));
    const said = async (n, re) => { await tab(n); return re.test(await settle()); }; await open(P0);
    T("G-20 the Monte Carlo, What Breaks and Backtest tabs say who charges it", await said("monte carlo", /any marketplace premium credit that year's income loses \(the Roth tab lists the years\)/) && await said("what breaks", /any marketplace credit lost \(from v6\.65\)/) && await said("backtest", /the IRMAA tab's surcharges and any marketplace credit lost, which this backtest omits/));
  } else { await open(P0); await tab("roth"); const r = !!Q("[data-dc-aca-years]"); await tab("my data"); T(`G-1 ${KD("D-94")}: no switch on My Data and no list of the years on the Roth tab`, !r && !Q("[data-dc-aca-hold]") && !!premiumBox()); }
  await unmount();
}

if (ON("P") && POST) {
  console.log("  P — in Chromium on the built page"); const page = join(HERE, "..", "index.html"), PAGE_IS = existsSync(page) && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `);
  // the folder holds one page, the newest build's. The newest leg always runs, so a missing or wrong page still fails there (as t125, t126 and t127 do it).
  if (!PAGE_IS && VER !== KNOWN_VERSIONS[KNOWN_VERSIONS.length - 1]) console.log("     (P: the page in this run folder is a later build's — skipped on this leg)");
  else if (!existsSync(page)) T("P-0 SETUP: the built index.html is at the run folder's root", false);
  else { const r = spawnSync("python3", [join(HERE, "tools", "aca_page.py"), page], { encoding: "utf8", timeout: 400000, maxBuffer: 1 << 26 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
    if (!o) T("P-0 SETUP: a browser ran", false, (r.stderr || "").slice(-600)); else {
      T("P-1 the page is this version's", new RegExp(`DANGER CLOSE v${VER[1]}\\.${VER.slice(2)} `).test(o.footer), o.footer);
      T("P-2 by keyboard and mouse: a premium typed, the switch ticked, the cushion changed, saved, and all three there after a reload", J(o.saved) === J({ premium: 3200, size: 2, hold: true, cushion: 6000 }) && o.back === true, J([o.saved, o.back]));
      T("P-3 …the first of those edits is kept when it is the first thing done on the tab (D-95's class)", o.first === true && o.firstTick === true, J([o.first, o.firstTick]));
      T("P-4 the Roth tab's table then shows the held years", o.held > 0 && /held under/.test(o.table), o.table);
      T(`P-5 on phones (${o.phone.map(x => x.width).join(", ")} px) neither page scrolls sideways, no text prints over other text, and the switch can be pressed`, o.phone.length === 3 && o.phone.every(x => !x.sideways && !x.overlaps.length && x.tick >= 24), J(o.phone));
    } }
}

if (ON("H") && POST) {
  console.log("  H — the documents"); const doc = g.DOCS_HTML(), plain = doc.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  T("H-1 the Field Manual's marketplace entry says what is charged and where, and what the limit does and costs", /Your marketplace years \(v6\.65\): .*it is what the Monte Carlo, the Stress tab and What Breaks charge/.test(plain) && /The income limit \(v6\.65\): .*first with after-tax money still there, then with Roth.*The price is Roth money spent sooner/.test(plain) && !/feeds only the Roth tab/.test(plain));
  const notes = [...doc.matchAll(/<li><strong>([^<]*\(v(\d)\.(\d+)[^<)]*\)[^<]*)<\/strong>/g)].map(m => m[1]); T("H-2 §13's v6.65 note comes before v6.64's", notes.findIndex(x => /v6\.65/.test(x)) >= 0 && notes.findIndex(x => /v6\.65/.test(x)) < notes.findIndex(x => /v6\.64/.test(x)), J(notes.slice(0, 3)));
  const md = ["..", "."].map(d => join(HERE, d, "METHODOLOGY.md")).find(existsSync), m = md ? readFileSync(md, "utf8").replace(/\s+/g, " ") : ""; T("H-3 METHODOLOGY has the section, with the rule, the order and what is not charged", /## The marketplace credit on every tab that pays tax, and the income limit \(v6\.65\)/.test(m) && /first with after-tax money still there, then with Roth/.test(m) && /The Withdrawal tab and Backtest/.test(m));
}

finished = true; console.log(`\nt128 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
