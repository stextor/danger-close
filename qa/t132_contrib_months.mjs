// t132 — v6.69: contributions counted by the month, on every tab. docs/SCOPE_D103_CONTRIB_MONTHS.md, FD-1 (a); D-103.
//   §A  by hand: twelve plan dates, with and without a yearly bonus
//   §B  EXTINCTION: every tab's contributions are the ones the Monte Carlo itself adds, to the cent, on every fixture household and every month
//   §C  EXTINCTION, by parser: one count, one formula, no difference of years
//   §D  a spouse who goes on working after the first has retired
//   §E  1 January: a plan dated the day before differs by one month
//   §F  nothing else moves: engines to the bit where the count was already right, and the declarations that changed
//   §G  the rendered app: My Data's line before and after a save, and every tab of a plan dated in January against v6.68's
//   §H  the Field Manual and METHODOLOGY
// usage: node t132_contrib_months.mjs v669   (the v6.68 leg pins the fault)
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "668";           // the prior build — spelled so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2026-12-28, D-103 — flips at v6.69]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T132_SECTIONS || process.env.T132_SECTIONS.split(",").includes(x));   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .005) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e, sum = a => a.reduce((t, x) => t + x, 0);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(132); Math.random = () => _src();   // before the app loads
const M = await import(`./app_${VER}.mjs`), g = { ...M.__test, ...M.__g, ...M.__engines };
const fx = await import("./tools/fixture/households.mjs");
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES()), two = m => String(m).padStart(2, "0");
const load = (p, x = X0, G = g, pre = "bull") => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x), incomeFromForm: true }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PORTFOLIO(); };
const withP = f => { const p = clone(P0); f(p); return p; }, C = o => p => { p.contributions = { ...p.contributions, ...o }; };
const total = a => a.tradA + a.tradB + a.rothA + a.rothB, R0 = () => g.PLAN_TIMELINE().targetRetireYear;
// a plan with larger savings and a bonus: $2,800 a month pre-tax for the first person, $1,500 pre-tax and $500 Roth for the second, and 21% of a $20,000 bonus, to 2033
const SAVER = p => { p.retireYear = 2033; p.retireYearB = 2033; C({ contribPreTaxA: 2800, monthly401k: 2800, contribRothA: 0, contribPreTaxB: 1500, contribRothB: 500, spouseBMonthly: 2000, annualBonus: 20000, bonusDeferralPct: 15, bonusMatchPct: 6 })(p); };

if (!DUMP) console.log(`\nt132 — contributions counted by the month (${VER})`);

if (ON("A")) {
  console.log("  A — by hand");
  // the example: $2,500 and $350 a month to January 2029. Dated January 2026 there are 36 months; each later month is $2,850 less
  const EX = [102600, 99750, 96900, 94050, 91200, 88350, 85500, 82650, 79800, 76950, 74100, 71250];
  // the saver: $4,800 a month to January 2033 (84 months from January 2026) and $4,200 of bonus money each spring; that of 2026 counts 1, 2/3, 1/3, then none
  const SV = [432600, 426400, 420200, 414000, 409200, 404400, 399600, 394800, 390000, 385200, 380400, 375600];
  const at = (f, y) => EX.map((_, i) => { load(withP(p => { f(p); p.asOf = `${y}-${two(i + 1)}-28`; })); return total(g.openingAccrual(R0())); });
  const ex = at(() => {}, 2026), sv = at(SAVER, 2026);
  if (POST) { T("A-1 the example, dated in each month of 2026, adds $2,850 for every month from its own to December 2028", ex.every((v, i) => near(v, EX[i])), J(ex));
    T("A-2 …and with a yearly bonus, its share of the first quarter: $4,200, $2,800, $1,400, then none of that year's", sv.every((v, i) => near(v, SV[i])), J(sv)); }
  else { T(`A-1 ${KD} the example adds 36 months whatever month of 2026 it is dated`, ex.every(v => v === EX[0]) , J(ex)); T(`A-2 ${KD} …and with a yearly bonus, seven of them`, sv.every(v => v === SV[0]), J(sv)); }
  T("A-3 dated in January the two rules agree", near(ex[0], EX[0]) && near(sv[0], SV[0]), J([ex[0], sv[0]]));
  load(withP(p => { SAVER(p); p.asOf = "2026-09-30"; })); const a = g.contribAccrual(2033);
  T("A-4 …by person, account and employer: dated September, $2,800 × 76 + $4,200 × 6 = $238,000 pre-tax ($25,200 of it the bonus), $1,500 × 76 = $114,000 and $500 × 76 = $38,000", POST ? near(a.tradA, 238000) && near(a.tradEmpA, 25200) && a.rothA === 0 && near(a.tradB, 114000) && near(a.rothB, 38000) : near(a.tradA, 264600) && near(a.tradEmpA, 29400) && near(a.tradB, 126000) && near(a.rothB, 42000), J(a));
  if (POST) { load(withP(p => { p.asOf = "2026-09-30"; })); const m = g.contribMonthsTo, b = g.contribBonusesTo;
    T("A-5 the count at its edges: the plan's own year, a year gone by, text, a fraction, and nothing at all", J([m(2026), m(2020), m(2027), m("2029"), m(2029.5), m(""), m(0), m(null), m(undefined), m("x"), m(-5)]) === J([0, 0, 4, 28, 28, 0, 0, 0, 0, 0, 0]), J([m(2026), m(2020), m(2027), m("2029"), m(2029.5), m(""), m(0), m(null), m(undefined), m("x"), m(-5)]));
    T("A-6 …and the bonuses", J([b(2026), b(2020), b(2027), b(2029), b(2029.5), b(""), b("x")]) === J([0, 0, 0, 2, 2, 0, 0]), J([b(2026), b(2020), b(2027), b(2029), b(2029.5), b(""), b("x")])); }
  // what each tab opens with, on the example as it ships (dated April 2026), under BULL-LEANING
  load(P0); const F = g.planDollarFactor(2029, 2026), n = POST ? 94050 : 102600, b = g.carryStartBalances(g.retireStartBalances(2029), F), o = g.computeWithdrawalPlan({ retireYear: 2029, rothAmount: 70000, scenarioPreset: "bull" })._opening, s = g.retireStartTodayParts(2029);
  T(`A-7 ${POST ? "" : KD + " "}the example as it opens: $${n.toLocaleString("en-US")} of contributions in the Roth, Taxes and IRMAA tabs' start ($1,296,000 carried), the Withdrawal tab's buckets ($1,500,000 carried) and What Breaks' and Backtest's money`, near(b.tradInitA + b.tradInitB, 1296000 * F + n) && near(sum([o.b1, o.b2, o.b3, o.b4]), 1500000 * F + n) && near(s.contributions, n / F), J([b.tradInitA + b.tradInitB, o, s]));
}

if (ON("B")) {
  console.log("  B — the Monte Carlo's own contributions");
  // Read back from the engine: its planned path with the plan's contributions less the same path without them, the tax held at nothing in both, is what was put in and what it has
  // earned at 4.5% a year. Taking each quarter's growth off leaves the contribution of that quarter. The HSA is left out: the other tabs leave it out by design.
  const G4 = .045 / 4, NONE = { monthly401k: 0, hsaMonthly: 0, spouseBMonthly: 0, contribPreTaxA: 0, contribRothA: 0, contribPreTaxB: 0, contribRothB: 0, annualBonus: 0 };
  const mcByYear = p => { const path = o => { load(withC(p, o)); return g.runExtendedMC(R0(), 30, 1, { ltcShocks: false, mortality: false, taxSchedule: {} }).plannedPath; }, A = path({ hsaMonthly: 0 }), Z = path(NONE), tl = g.PLAN_TIMELINE(), out = {}; let min = Infinity;
    for (let q = 0; q < A.length - 1; q++) { const f = g.mcQuarterFrac(tl, q), c = (A[q + 1] - Z[q + 1]) / (1 + G4 * f) - (A[q] - Z[q]), y = g.mcQuarterDate(tl, q).calYear; if (y < (tl.targetRetireYearB || 0) || y < R0()) { out[y] = (out[y] || 0) + c; min = Math.min(min, Z[q + 1]); } } return { out, min }; };
  const withC = (p, o) => { const q = clone(p); q.contributions = { ...q.contributions, ...o }; return q; };
  const rich = p => { p.positions = p.positions.map(x => ({ ...x, balance: x.balance * 6, trad: (x.trad || 0) * 6, roth: (x.roth || 0) * 6 })); p.household *= 6; };   // so that no path is held at $0
  const HH = [["the example", P0], ["the saver", withP(SAVER)], ["one person", withP(p => { SAVER(p); p.single = true; })], ["a later spouse", withP(p => { p.retireYearB = 2034; C({ contribPreTaxB: 2000, contribRothB: 400, spouseBMonthly: 2400 })(p); })],
    ["the first already retired", withP(p => { p.retireYear = 2026; p.retireYearB = 2031; C({ contribPreTaxA: 0, monthly401k: 0, contribPreTaxB: 2000, contribRothB: 400, spouseBMonthly: 2400 })(p); })],
    ["an earlier spouse", withP(p => { p.retireYear = 2032; p.retireYearB = 2028; C({ contribPreTaxB: 1200, spouseBMonthly: 1200 })(p); })], ["cents", withP(C({ contribPreTaxA: 2500.55, monthly401k: 2500.55, contribPreTaxB: 350.25, spouseBMonthly: 350.25, annualBonus: 23111, bonusDeferralPct: 15.5, bonusMatchPct: 6 }))]];
  for (const k of Object.keys(fx.HOUSEHOLDS)) { load(P0); HH.push([k, fx.build(g, k)]); }
  const rnd = mulberry(9), pick = (a, b) => a + Math.floor(rnd() * (b - a + 1)); for (let i = 0; i < 20; i++) HH.push([`random ${i}`, withP(p => { p.single = rnd() < .25; p.retireYear = pick(2027, 2040); p.retireYearB = p.retireYear + pick(-2, 4); const a = pick(0, 4000), ra = pick(0, 900), b = pick(0, 2500), rb = pick(0, 600); C({ contribPreTaxA: a, contribRothA: ra, monthly401k: a + ra, contribPreTaxB: p.single ? 0 : b, contribRothB: p.single ? 0 : rb, spouseBMonthly: p.single ? 0 : b + rb, annualBonus: rnd() < .5 ? pick(5000, 60000) : 0, bonusDeferralPct: pick(0, 20), bonusMatchPct: pick(0, 8) })(p); })]);
  const bad = [], over = []; let n = 0, moved = 0, floor = Infinity, laterN = 0;
  for (const [nm, p] of HH) for (let m = 1; m <= 12; m++) { const q = clone(p); q.asOf = `2026-${two(m)}-11`; rich(q); const mc = mcByYear(q); floor = Math.min(floor, mc.min); load(q); const R = R0(), tl = g.PLAN_TIMELINE(), yrs = Object.keys(mc.out).map(Number);
    const mcOpen = sum(yrs.filter(y => y < R).map(y => mc.out[y])), tabs = total(g.openingAccrual(R)), later = yrs.filter(y => y >= R).map(y => { const v = g.laterBContribAt(y, R); return [y, v.trad + v.roth, mc.out[y]]; }); n++; laterN += later.filter(l => l[2] > 1).length;
    if (Math.abs(tabs - mcOpen) > .01 || later.some(l => Math.abs(l[1] - l[2]) > .01)) { bad.push(`${nm} ${m}: ${tabs.toFixed(2)} vs ${mcOpen.toFixed(2)}`); over.push(tabs - mcOpen); } if (m > 1 && mcOpen > 1) moved++;
    const ra = g.retireStartBalances(R), acc = ra.accTradA + ra.accTradB + ra.accRothA + ra.accRothB; if (Math.abs(acc - tabs) > .001) bad.push(`${nm} ${m}: the tax tabs ${acc} vs ${tabs}`); }
  T("B-0 SETUP: no planned path is held at $0, and most of the cases are dated after January with something to add", floor > 0 && moved > 200 && laterN > 60, J([floor, moved, laterN]));
  if (POST) T(`B-1 EXTINCTION: on ${HH.length} households in each of 12 months (${n} plans) every projection's contributions are the Monte Carlo's own, to the cent, before the first retirement and in each later year`, !bad.length, bad.slice(0, 5).join(" | "));
  else T(`B-1 ${KD} on ${n} plans the other tabs add more than the Monte Carlo, never less, in ${bad.length}; by up to a year's`, bad.length > 200 && over.every(x => x > -.01), J([bad.length, Math.min(...over)]));
  const hsa = withP(p => { p.asOf = "2026-09-11"; rich(p); }), x = mcByYear(hsa); load(hsa);
  T("B-2 SETUP: the HSA the comparison leaves out is on the example ($300 a month), and adds nothing to the other tabs", P0.contributions.hsaMonthly === 300 && near(total(g.openingAccrual(2029)), total((load(withC(hsa, { hsaMonthly: 0 })), g.openingAccrual(2029)))) && Object.keys(x.out).length === 3, J(x.out));
}

if (ON("C") && POST) {
  console.log("  C — by parser");
  const { Parser } = require("acorn"), ast = Parser.extend(require("acorn-jsx")()).parse(SRC, { ecmaVersion: 2022, sourceType: "module", locations: true }), hits = [];
  const walk = (n, f, anc) => { if (!n || typeof n !== "object") return; if (Array.isArray(n)) { for (const x of n) walk(x, f, anc); return; } if (typeof n.type !== "string") return; let h = f; const p = anc[anc.length - 1];
    if (/Function/.test(n.type)) { const nm = (n.id && n.id.name) || (p && p.type === "VariableDeclarator" && p.id.name) || ""; if (nm && !f) h = nm; } hits.push([n, h, p]); const a = [...anc, n]; for (const k of Object.keys(n)) if (!["loc", "start", "end", "type"].includes(k)) walk(n[k], h, a); };
  walk(ast, "", []); const txt = n => SRC.slice(n.start, n.end), calls = nm => hits.filter(([n]) => n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === nm).map(([, f]) => f).sort();
  T("C-1 one count: the months are counted by `contribMonthsTo` for the formula (each person) and for a later spouse's year, and the bonuses by `contribBonusesTo` for the formula alone", J(calls("contribMonthsTo")) === J(["contribFace", "contribFace", "laterBContribAt", "laterBContribAt"]) && J(calls("contribBonusesTo")) === J(["contribFace"]), J([calls("contribMonthsTo"), calls("contribBonusesTo")]));
  T("C-2 one formula: `contribFace` is called by the engines' accrual and by My Data's line, and nowhere else", J(calls("contribFace")) === J(["MyDataEditor", "contribAccrual"]), J(calls("contribFace")));
  const AS = /asOfYear|asOfYr|_asOf|asOf\.year/, FIELD = /contribPreTax|contribRoth|monthly401k|spouseBMonthly|rothAMo|spouseContribMo|spouseRothMo|bonusAnnual|_bonusYr/;
  const fns = hits.filter(([n]) => n.type === "FunctionDeclaration" && ["contribAccrual", "contribFace", "laterBContribAt", "openingAccrual", "laterBContribSeries"].includes(n.id.name)).map(([n]) => n), inside = n => fns.some(f => n.start >= f.start && n.end <= f.end);
  const years = hits.filter(([n]) => n.type === "BinaryExpression" && n.operator === "-" && AS.test(txt(n)) && inside(n)).map(([n]) => txt(n));
  T("C-3 EXTINCTION: none of the contribution functions takes one year from another", fns.length === 5 && !years.length, J([fns.length, years]));
  // a contribution times a number of years: any product, anywhere, whose text holds a contribution field and a name for years
  const YRS = /\b_?(yrs|years)[A-Z]?\b|yearsTo|_yrs/, prod = hits.filter(([n, , p]) => n.type === "BinaryExpression" && n.operator === "*" && !(p && p.type === "BinaryExpression" && p.operator === "*") && FIELD.test(txt(n)) && YRS.test(txt(n))).map(([n, f]) => `${f}: ${txt(n).slice(0, 80)}`);
  T("C-4 EXTINCTION: no contribution is multiplied by a number of years anywhere in the app", !prod.length, J(prod));
  const line = hits.filter(([n]) => (n.type === "JSXText" || n.type === "Literal") && typeof n.value === "string" && /Projected added by retirement/.test(n.value));
  T("C-5 SETUP: My Data's line is there once, and what it says of the count is the months'", line.length === 1 && hits.filter(([n]) => n.type === "JSXText" && /× the months to retirement, counted from /.test(n.value)).length === 1 && !hits.some(([n]) => (n.type === "JSXText" || n.type === "Literal") && typeof n.value === "string" && n.value.length < 100000 && /× the years to retirement/.test(n.value)), line.length);
}

if (ON("D")) {
  console.log("  D — a later spouse");
  // the first person retired in 2024 or 2026; the second puts in $2,000 a month pre-tax and $400 Roth until 2031
  const plan = (R, m) => withP(p => { p.asOf = `2026-${two(m)}-20`; p.retireYear = R; p.retireYearB = 2031; C({ contribPreTaxA: 0, monthly401k: 0, contribPreTaxB: 2000, contribRothB: 400, spouseBMonthly: 2400 })(p); }), bad = [], next = [];
  for (const R of [2024, 2026]) for (let m = 1; m <= 12; m++) { load(plan(R, m)); const v = g.laterBContribAt(2026, R0()), w = g.laterBContribAt(2027, R0()), left = POST ? 13 - m : 12; if (v.trad !== 2000 * left || v.roth !== 400 * left) bad.push([R, m, v]); if (w.trad !== 24000 || w.roth !== 4800) next.push([R, m, w]); }
  T(POST ? "D-1 with the first person already retired, the plan's own year adds the months left in it: twelve in January, one in December" : `D-1 ${KD} the plan's own year adds twelve months whenever in it the plan is dated`, !bad.length, J(bad.slice(0, 3)));
  T("D-2 …and every later year twelve, to the year before that spouse retires", !next.length && (load(plan(2026, 9)), g.laterBContribAt(2030, 2026).trad === 24000 && g.laterBContribAt(2031, 2026).trad === 0 && g.laterBContribAt(2025, 2024).trad === 0), J(next.slice(0, 3)));
  load(plan(2026, 12)); const s = g.laterBContribSeries(2026), want = (POST ? 2400 : 28800) + 4 * 28800;
  T("D-3 the yearly list the Roth comparison takes, and the total the notes read, are the same", sum(Object.values(s).map(v => v.trad + v.roth)) === want && g.laterBTotal(2026) === want && Object.keys(s).length === 5, J(s));
  // the Withdrawal schedule's first year, against the same plan with nothing put in
  const end = o => { load({ ...plan(2026, 12), contributions: { ...plan(2026, 12).contributions, ...o } }); return g.computeWithdrawalPlan({ retireYear: 2026, rothAmount: 0, scenarioPreset: "base" }).schedule[0].portfolioTotal; }, up = end({}) - end({ contribPreTaxB: 0, contribRothB: 0, spouseBMonthly: 0 });
  T(`D-4 the Withdrawal tab ends that first year ${POST ? "$2,400" : "$28,800"} higher for them`, near(up, POST ? 2400 : 28800, .01), up);
  load(withP(p => { p.asOf = "2026-10-20"; p.retireYearB = 2033; C({ contribPreTaxB: 2000, spouseBMonthly: 2000 })(p); }));
  T("D-5 with both still working, the years after the first retirement are whole years, as they were", [2029, 2030, 2031, 2032].every(y => g.laterBContribAt(y, 2029).trad === 24000) && g.laterBContribAt(2028, 2029).trad === 0);
}

if (ON("E")) {
  console.log("  E — 1 January");
  const at = d => { load(withP(p => { p.asOf = d; })); return [total(g.openingAccrual(2029)), g.retireStartToday(2029)]; }, a = at("2026-12-31"), b = at("2027-01-01");
  if (POST) T("E-1 the example dated December 31 and January 1 adds $71,250 and $68,400: one month apart, and its money at retirement moves by about $2,000 overnight", near(a[0], 71250) && near(b[0], 68400) && Math.abs(a[1] - b[1]) < 2500, J([a, b]));
  else T(`E-1 ${KD} the example dated December 31 and January 1 adds $102,600 and $68,400, and its money at retirement drops by about $27,000 overnight`, a[0] === 102600 && b[0] === 68400 && a[1] - b[1] > 27000 && a[1] - b[1] < 27200, J([a, b]));
}

if (ON("F") && POST) {
  console.log("  F — nothing else moves");
  const f = join(HERE, `app_${C_PRIOR}.mjs`);
  if (!existsSync(f)) console.log("    (F skipped: no prior build in this folder)");
  else {
    const N = await import(f), h = { ...N.__test, ...N.__g, ...N.__engines }, bad = [], differ = []; let n = 0;
    const engines = (G, stress) => { const R = G.PLAN_TIMELINE().targetRetireYear, o = []; for (const [amt, pre] of [[70000, "bull"], [0, "bear"]]) { const W = G.withdrawalPlanSeries({ retireYear: R, rothAmount: amt, scenarioPreset: pre, taxYield: 2 }), q = { retireYear: R, rothAmount: amt, qcdAnnual: 0, taxYield: 2, ...W }; o.push(G.computeWithdrawalPlan({ retireYear: R, rothAmount: amt, scenarioPreset: pre }).schedule, G.computeTaxPlan(q).rows, G.computeIrmaaPlan(q).rows, G.retireStartTodayParts(R)); }
      _src = mulberry(20261228); o.push(G.runMonteCarlo(R, 60, {})); _src = mulberry(20261228); o.push(G.runExtendedMC(R, 30, 60, { ltcShocks: true, mortality: true })); if (stress) { _src = mulberry(20261228); o.push(G.runStressTests(R, {})); } return J(o); };
    const HH = [["the example", P0], ["the saver", withP(SAVER)], ["one person", withP(p => { p.single = true; })], ["a later spouse", withP(p => { p.retireYearB = 2034; C({ contribPreTaxB: 2000, spouseBMonthly: 2000 })(p); })]]; for (const k of Object.keys(fx.HOUSEHOLDS)) { load(P0); HH.push([k, fx.build(g, k)]); }
    const same = p => { const r = [h, g].map(G => { load(p, X0, G); return engines(G, p === HH[0][1]); }); return r[0] === r[1]; };
    for (const [nm, p] of HH) { n++; if (!same({ ...clone(p), asOf: "2026-01-20" })) bad.push(`${nm}, dated January`);
      const none = { ...clone(p), contributions: { ...p.contributions, contribPreTaxA: 0, contribRothA: 0, monthly401k: 0, contribPreTaxB: 0, contribRothB: 0, spouseBMonthly: 0, annualBonus: 0 } }; if (!same({ ...none, asOf: "2026-10-05" })) bad.push(`${nm}, nothing contributed`);
      if (!same({ ...clone(p), asOf: "2026-10-05" })) differ.push(nm); }
    T(`F-1 every engine is v6.68's to the bit on ${n} households dated in January, and on the same ones dated October with nothing contributed`, !bad.length && n > 20, bad.join(", "));
    T("F-2 …and the comparison can fail: dated October with their contributions, they differ", differ.length >= n - 6, J([n, differ.length]));
    const { Parser } = require("acorn"), strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "string" ? x.replace(/v6\.6[89]\b/g, "v6.xx") : x;
    const tops = s => { const m = new Map(); for (const st of Parser.extend(require("acorn-jsx")()).parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; while (m.has(k)) k += "'"; m.set(k, J(strip(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort();
    T(`F-3 of ${A.size} top-level declarations these seven alone differ: no engine, and neither Monte Carlo, is among them`, J(moved) === J(["DOCS_HTML", "MyDataEditor", "contribAccrual", "contribBonusesTo", "contribFace", "contribMonthsTo", "laterBContribAt"].sort()), J(moved));
  }
}

if (ON("G") || DUMP) {
  if (!DUMP) console.log("  G — the rendered app");
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; globalThis.FileReader = window.FileReader; window.confirm = () => true;
  const PX = "dc:"; window.storage = {
    async get(q) { const v = window.localStorage.getItem(PX + q); if (v === null) throw new Error("key not found: " + q); return { key: q, value: v }; },
    async set(q, v) { window.localStorage.setItem(PX + q, v); return { key: q, value: v }; }, async delete(q) { window.localStorage.removeItem(PX + q); return { key: q, deleted: true }; },
    async list(q = "") { const keys = []; for (let n = 0; n < window.localStorage.length; n++) { const x = window.localStorage.key(n); if (x.startsWith(PX + q)) keys.push(x.slice(PX.length)); } return { keys }; } };
  require(`./dom_${VER}.cjs`);
  const React = require("react"), DG = window.__g, BD = () => window.document.body, K = DG.STORAGE_KEYS(); let root = null, act, el;
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(100); return true; };
  const type = async (x, v) => { if (!x) return false; const d = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value"); try { await act(async () => { d.set.call(x, v); x.dispatchEvent(new window.Event("input", { bubbles: true })); }); } catch (e) {} await flush(60); return true; };
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); root = null; } };
  const mount = async () => { await unmount(); _src = mulberry(20261228); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = X0) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); await mount(); };
  const QA = s => [...BD().querySelectorAll(s)], btn = re => QA("button").find(b => re.test(b.textContent || ""));
  const text = (e = BD()) => { const w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += " " + n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
  const field = (re, k = 0) => { const l = QA("label").filter(x => re.test(x.textContent || ""))[k]; return l && l.parentElement.querySelector("input"); };
  const tabNames = () => QA("button.tab").map(b => b.textContent.trim().toLowerCase()), showAll = async () => { await click(btn(/SHOW ALL TABS/)); };
  const tab = async n => { if (!tabNames().includes(n)) await showAll(); await click(QA("button.tab").find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); return text(); };
  const settle = async n => { let a = n ? await tab(n) : text(), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  // the plan the tabs are compared on: the saver, with a spouse who retires later, dated in January, when both rules give the same count
  const JAN = withP(p => { SAVER(p); p.retireYearB = 2035; p.asOf = "2026-01-14"; });
  if (DUMP) { await open(JAN); await flush(2500); const o = {}; await showAll(); for (const n of tabNames()) if (!/^(docs|skins)$/.test(n)) o[n] = await settle(n); writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }
  const line = () => { const s = QA("span").find(x => /^Projected added by retirement/.test(x.textContent || "")); return s ? s.parentElement.textContent.replace(/\s+/g, " ").trim() : ""; };
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], now = new Date(), left = (2033 - now.getFullYear()) * 12 - now.getMonth();
  const nm = [P0.nameA || "Spouse A", P0.nameB || "Spouse B"];
  await open(P0); await tab("my data"); let L = line();
  if (!POST) { T(`G-1 ${KD} My Data's line counts the example's three whole years`, L.includes(`$90K Trad / $0K Roth (3 yrs)`) && L.includes("$13K Trad / $0K Roth (3 yrs)") && /× the years to retirement/.test(L), L); }
  else {
    T("G-1 My Data's line on the example, dated April 2026: 33 months, $82,500 and $11,550, and where they are counted from", L.includes(`${nm[0]} $83K Trad / $0K Roth (33 months)`) && L.includes(`${nm[1]} $12K Trad / $0K Roth (33 months)`) && /× the months to retirement, counted from Apr 2026, the month this plan is dated \(Save & Apply dates it again, to the day you save\)/.test(L), L);
    const S = withP(p => { SAVER(p); p.asOf = "2026-02-10"; }); await open(S); await tab("my data"); L = line();
    T("G-2 …on the saver, dated February: $2,800 × 83 and $4,200 × 6⅔ is $260K; $1,500 × 83 is $125K and $500 × 83 is $42K (rounded)", L.includes("$260K Trad / $0K Roth (83 months)") && /\$12[45]K Trad \/ \$4[12]K Roth \(83 months\)/.test(L) && /counted from Feb 2026/.test(L), L);
    await type(field(/Roth \(401k\/IRA\) \$\/month/, 0), "1000"); await type(field(/Annual lump \$/), "0"); L = line();
    T("G-3 …it follows what is typed, before a save: $1,000 a month of Roth is $83K, and no bonus leaves $232K", L.includes("$232K Trad / $83K Roth (83 months)"), L);
    await click(btn(/^\s*(✓\s*)?SAVE & APPLY/i)); await flush(600); await tab("my data"); L = line(); const st = JSON.parse(window.localStorage.getItem(PX + K.portfolio) || "{}"), k = v => `$${Math.round(v / 1000)}K`;
    T(`G-4 …and after Save & Apply it counts from the day of the save (${left} months)`, String(st.asOf || "").startsWith(`${now.getFullYear()}-${two(now.getMonth() + 1)}`) && L.includes(`${k(2800 * left)} Trad / ${k(1000 * left)} Roth (${left} month${left === 1 ? "" : "s"})`) && L.includes(`counted from ${MON[now.getMonth()]} ${now.getFullYear()},`), J([st.asOf, L]));
    await open(withP(p => { p.asOf = "2028-12-05"; p.single = true; })); await tab("my data"); L = line();
    T("G-5 one month is “1 month”, and a plan for one person names one", /\$3K Trad \/ \$0K Roth \(1 month\)/.test(L) && !L.includes(" · "), L);
    await open(withP(p => { p.asOf = "2030-06-05"; })); await tab("my data"); L = line();
    T("G-6 a plan already retired reads 0 months and $0", (L.match(/\$0K Trad \/ \$0K Roth \(0 months\)/g) || []).length === 2, L);
    const W = (await open(withP(p => { p.asOf = "2026-12-20"; })), await settle("withdrawal")), F = (load(withP(p => { p.asOf = "2026-12-20"; }), X0, g, "bull"), g.planDollarFactor(2029, 2026));
    T("G-7 the Withdrawal tab's card on the example dated December opens with 25 months: the holdings' $1,185,000 of Traditional carried, and $71,250", W.replace(/ /g, "").includes(`Traditional$${Math.round((1185000 * F + 71250) / 1000)}K;Roth$${Math.round(315000 * F / 1000)}K`), (W.match(/At the start of \d{4}.{0,140}/) || [""])[0]);
    if (!existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) console.log("    (G-8 skipped: no prior build in this folder)");
    else { const err = [], dump = v => { const f = join(HERE, `.t132_${process.pid}_${v}.json`), q = spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { encoding: "utf8", timeout: 900000 }), o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f); if (!o) err.push(v, (q.stderr || "").slice(0, 200)); return o; };
      const old = dump(C_PRIOR), nw = dump(VER) || {}, norm = s => (s || "").replace(/v6\.6[89]/g, "v#").replace(/v66[89]/g, "v#").replace(/\( ?(\d+) yr ?s? ?\)/g, (m, y) => `( ${12 * y} months )`).replace("× the years to retirement,", "× the months to retirement, counted from Jan 2026 , the month this plan is dated (Save & Apply dates it again, to the day you save),");
      const moved = old ? Object.keys(nw).filter(n => norm(nw[n]) !== norm(old[n])) : ["no dump"], at = n => { const a = norm(old[n]), b = norm(nw[n]); let i = 0; while (a[i] === b[i]) i++; return [n, a.slice(i - 40, i + 90), b.slice(i - 40, i + 90)]; };
      T(`G-8 the ${Object.keys(nw).length} tabs of a plan dated in January read as v6.68's, word for word, but for the wording of My Data's line`, !!old && !moved.length && Object.keys(nw).length > 20, J([moved, err, old && moved[0] ? at(moved[0]) : ""])); }
  }
  await unmount();
}

if (ON("H") && POST) {
  console.log("  H — the documents"); const plain = g.DOCS_HTML().replace(/<[^>]+>/g, " ").replace(/\s+/g, " "), doc = g.DOCS_HTML();
  const notes = [...doc.matchAll(/<li><strong>([^<]*\(v(\d)\.(\d+)[^<)]*\)[^<]*)<\/strong>/g)].map(m => m[1]), a = notes.findIndex(x => /v6\.69/.test(x)), b = notes.findIndex(x => /v6\.68/.test(x));
  T("H-1 §13's v6.69 note comes before v6.68's, and says which way it erred, by how much, and which plans do not move", a >= 0 && a < b && /up to eleven months too many, which made a plan look better than it was/.test(plain) && /A plan saved in January reads as it did/.test(plain) && /as the Monte Carlo has always done/.test(plain));
  const md = ["..", "."].map(d => join(HERE, d, "METHODOLOGY.md")).find(existsSync), m = md ? readFileSync(md, "utf8").replace(/\s+/g, " ") : "";
  T("H-2 METHODOLOGY has the section, gives the rule where the accrual is described, and no longer calls D-103 open", /## Contributions counted by the month \(v6\.69\)/.test(m) && !/\(D-103, open\)/.test(m) && !/are summed at face value: `12 x monthly x years`/.test(m), md);
}
finished = true;
if (!DUMP) { console.log(`\nt132 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }
