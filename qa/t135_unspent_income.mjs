// t135 — v6.72: income above spending pays the year's tax. docs/SCOPE_D91_UNSPENT_INCOME.md, FG-1 to FG-3 (a); D-91.
//   §A  by hand: one couple's 2027 in the Roth comparison (all of the tax, part of it, a conversion with tax withheld, a July plan) and in both Monte Carlos
//   §B  the books: every year of every plan, with what paid the year's bills as its own line
//   §C  EXTINCTION: more income never lowers an estate, a success rate or a median
//   §D  EXTINCTION: in the Monte Carlo a bill the income covers costs savings nothing on any path, and a guardrail's cut is not income
//   §E  Stay under IRMAA stays under, and its estimate is the engine's income
//   §F  by parser: every tax and one-time charge is handed the quarter's unspent income, from one function
//   §G  nothing else moves: every plan with no unspent income, to the bit, in every engine; the declarations that changed
//   §H  the rendered app: the line on the Roth and Monte Carlo tabs, on a plan with such years and not on one without; every tab against v6.71's
//   §P  the built page in Chromium: the line at four widths
//   §I  the Field Manual and METHODOLOGY
// T135_SECTIONS is the negative controls' switch; W is H-6, the comparison of every tab with v6.71's.
// usage: node t135_unspent_income.mjs v672   (the v6.71 leg pins the fault)
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { fedModel } from "./tables_v649.mjs";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "671";           // the prior build — spelled so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2026-12-30, D-91 — flips at v6.72]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T135_SECTIONS || process.env.T135_SECTIONS.split(",").includes(x));
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .005) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e, sum = a => a.reduce((t, x) => t + x, 0), usd = x => `$${Math.round(x).toLocaleString("en-US")}`;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(135); Math.random = () => _src();   // before the app loads
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const engine = async v => { const m = await import(`./app_${v}.mjs`); return { ...m.__test, ...m.__g, ...m.__engines }; };
const g = await engine(VER), fx = await import("./tools/fixture/households.mjs");
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (p, x = X0, G = g, pre = "bull") => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x), incomeFromForm: true }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PORTFOLIO(); };
const withP = f => { const p = clone(P0); f(p); return p; }, and = (...f) => p => f.forEach(x => x(p));
const row = (label, amount, start, end = "2060-12", freq = "monthly") => ({ cat: "Other", label, amount, freq, start, end, deductible: false, phase: "post" }), once = (label, amount, ym) => row(label, amount, ym, ym, "once"), LIVE = a => [row("Living", a, "2015-01")];
const inp = (R, o = {}) => ({ retireYear: R, rothAmount: 70000, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull", ...o });
const all = (G, R, o) => { const q = inp(R, o), W = G.withdrawalPlanSeries(q); return { D: G.computeWithdrawalPlan(q), B: G.computeTaxPlan({ ...q, ...W }), C: G.computeIrmaaPlan({ ...q, ...W }), S: G.mcIncomeTaxSchedule(R, q), T: G.rothYearTable(q), W }; };
// the scope's couple: 69 and 67 in 2027, $55,200 of Social Security, $1,500,000 of holdings and $147,000 beside them, no saving, no work, no home move
const NOWORK = [{ label: "none", type: "rental", monthly: 0, start: "2018-01", end: "2019-01", owner: "A", cola: false }];
const COUPLE = (R, asOf = "2027-01-04", f = () => {}) => withP(p => { p.asOf = asOf; p.dobA = "1958-06-01"; p.dobB = "1960-03-01"; p.retireYear = R; p.retireYearB = R; p.homeMoveCash = 0; p.workMagi = 0; p.incomeStreams = NOWORK; p.contributions = { ...p.contributions, contribPreTaxA: 0, contribRothA: 0, monthly401k: 0, contribPreTaxB: 0, contribRothB: 0, spouseBMonthly: 0, annualBonus: 0 }; f(p); });
const PEN = m => p => { p.incomeSources = { ...p.incomeSources, pension: typeof p.incomeSources.pension === "object" ? { ...p.incomeSources.pension, amount: m, monthly: m } : m }; };
const RENT = m => p => { p.incomeStreams = [{ label: "Rental", type: "rental", monthly: m, start: "2018-01", end: "2070-12", owner: "A", cola: true }]; }, ALONE = p => { p.single = true; p.incomeSources = { ...p.incomeSources, ssB: { ...p.incomeSources.ssB, planned: 0 } }; };
// marketplace years ahead of Medicare, with the pension above spending
const YOUNG = p => { p.dobA = "1965-06-01"; p.dobB = "1966-03-01"; p.ssClaimA = null; p.ssStartA = "2032-06"; p.ssStartB = "2033-03"; p.acaBridge = { ...(p.acaBridge || {}), premium: 3200, size: 2 }; };
const D27 = "2027-01-04", PLANS = [["pension $4,000, spends $6,700", COUPLE(2027, D27, PEN(4000)), LIVE(6700)], ["pension $2,500, spends $6,700", COUPLE(2027, D27, PEN(2500)), LIVE(6700)], ["pension $6,000, spends $8,000", COUPLE(2027, D27, PEN(6000)), LIVE(8000)],
  ["rental $3,000 with a COLA, spends $6,700", COUPLE(2027, D27, RENT(3000)), LIVE(6700)], ["spends $4,000", COUPLE(2027), LIVE(4000)], ["one person, pension $3,000, spends $4,500", COUPLE(2027, D27, and(ALONE, PEN(3000))), LIVE(4500)],
  ["a marketplace plan, pension $5,000, spends $4,200", COUPLE(2027, D27, and(YOUNG, PEN(5000))), LIVE(4200)], ["the same, pension $7,500", COUPLE(2027, D27, and(YOUNG, PEN(7500))), LIVE(4200)]];
const HH = [["the example", P0], ["the couple", COUPLE(2027)], ["one person", withP(p => { p.single = true; })], ["a spouse who works five years longer", withP(p => { p.retireYearB = p.retireYear + 5; p.contributions = { ...p.contributions, contribPreTaxB: 2000, spouseBMonthly: 2000 }; })]];
for (const k of Object.keys(fx.HOUSEHOLDS)) { load(P0); HH.push([k, fx.build(g, k)]); }
const JUST_UNDER = COUPLE(2027, D27, RENT(1500));
const planP = (over = {}, G = g) => { const tl = G.PLAN_TIMELINE(), P = G.PORTFOLIO(), R = tl.targetRetireYear, eA = tl.dobA.year + tl.lifeExpA, eB = tl.dobB.year + tl.lifeExpB;
  return { single: !!tl.single, asOfYr: tl.asOfYear, retireYr: R, horizonYr: tl.single ? eA : Math.max(eA, eB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB.year, deathYr1: tl.single ? Infinity : Math.min(eA, eB),
    ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ...G.spousalTopUpFields(tl), ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month, pen: G.getPension(), penOwner: G.getPensionOwner(),
    stateRate: tl.stateTaxRate || 0, stateCode: P.stateCode || null, convTaxFunding: "taxable", taxableGainFrac: 0, acaPremium: (P.acaBridge || {}).premium || 0, acaSize: (P.acaBridge || {}).size || 0, ...G.retireStartBalances(R), laterB: G.laterBContribSeries(R),
    ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB, survivor: tl.single ? "A" : eA >= eB ? "A" : "B", taxableInit: G.taxableInitAll(), homeMove: G.homeMoveAtRetirement(R), workMagi: G.workMagi(), livedMagi: G.livedMagiFor(inp(R)), taxYieldPct: 2, currentConv: 70000, spendByYr: G.rothSpendByYr(R), ...G.rothFirstYear(R), ...over }; };
const FIX = a => [{ key: "f", label: "", policy: { kind: "fixed", amount: a } }], MENU = [...FIX(0), { key: "g", label: "70", policy: { kind: "fixed", amount: 70000 } }, { key: "h", label: "200", policy: { kind: "fixed", amount: 200000 } }, { key: "b12", label: "FILL12", policy: { kind: "fillBracket", rate: 12 } }, { key: "b22", label: "FILL22", policy: { kind: "fillBracket", rate: 22 } }, { key: "i", label: "IRMAA", policy: { kind: "irmaaCap" } }];
const worth = r => r.endTrad + r.endRoth + r.endTaxable;
// both Monte Carlos on the plan last loaded, on the same random numbers each time
const flat = (v, to = 2060) => Object.fromEntries([...Array(34)].map((_, k) => [2027 + k, 2027 + k <= to ? v : 0]));   // a run past the last year goes on paying the last year's tax
const runs = (p, x, sched, { n = 300, pre = "base", G = g, seed = 11, o = {} } = {}) => { load(p, x, G, pre); const R = G.PLAN_TIMELINE().targetRetireYear, t = sched ? { taxSchedule: sched } : { taxInputs: inp(R, { scenarioPreset: pre }) };
  _src = mulberry(seed); const X = G.runExtendedMC(R, 30, n, { ltcShocks: true, mortality: true, ...t, ...o }); _src = mulberry(seed); const Q = G.runMonteCarlo(R, n, sched ? t : inp(R, { scenarioPreset: pre })); return { X, Q }; };

if (!DUMP) console.log(`\nt135 — income above spending pays the year's tax (${VER})`);

if (ON("A")) {
  console.log("  A — by hand: $48,000 of pension and $55,200 of Social Security");
  const one = (p, x, a, o) => { load(p, x); return g.runRothStrategies(planP({ horizonYr: 2027, ...o }), FIX(a))[0]; }, C4 = COUPLE(2027, D27, PEN(4000));
  // 2027's return, from the published tables: half of Social Security counts, 85% of what is over $44,000 of it and $6,000; the $21,000 of brokerage money pays $420 of dividends
  const f = (load(C4, LIVE(6700)), fedModel(VER, g.expectedInflation())), br = f.brackets(false, 2027), due = ti => { let t = 0, lo = 0; for (const [r, hi] of br) { t += Math.max(0, Math.min(ti, hi) - lo) * r; lo = hi; if (ti <= hi) break; } return t; };
  const ss = 55200, back = c => { const pi = 48000 + 420 + ss / 2 + c; return Math.min(.85 * ss, 6000 + .85 * (pi - 44000)); }, DED = 33200 + 2 * 1700, bill0 = due(48000 + back(0) - DED), bill70 = due(48000 + 70000 + back(70000) - DED) + .15 * 420;
  T("A-0 SETUP: the tax by hand is $4,842 with nothing converted and $17,376 with $70,000", near(bill0, 4842.04) && near(bill70, 17376.4) && br[0][1] === 25600 && br[1][1] === 104050, J([bill0, bill70]));
  const a = one(C4, LIVE(6700), 0), b = one(C4, LIVE(8500), 0);
  T(`A-1 $103,200 coming in and $80,400 going out: ${POST ? "the $22,800 over pays the tax, and the whole $1,647,000 grows" : `${KD} the $22,800 over is dropped, and savings pay the tax`}`, a.totTax === 4842 && near(worth(a), (1647000 - (POST ? 0 : bill0)) * 1.045, 1.6) && a.spendByYr[2027].need === 0, J([a.totTax, worth(a)]));
  T(`A-2 …spending $102,000: ${POST ? "the $1,200 over pays its part and after-tax money the rest" : KD + " after-tax money pays all of it"}`, near(b.endTaxable, (36000 - bill0 + (POST ? 1200 : 0)) * 1.045, 1) && b.endTrad === a.endTrad && b.endRoth === a.endRoth, J([b.endTaxable, (36000 - bill0 + 1200) * 1.045]));
  const c = one(C4, LIVE(8000), 70000, { convTaxFunding: "withhold" }), d = one(C4, LIVE(6700), 70000, { convTaxFunding: "withhold" }), R0 = 315000;
  T(`A-3 $70,000 converted, its tax withheld, spending $96,000: ${POST ? "$7,200 of the $17,376 comes from income, so $59,824 reaches the Roth; spending $80,400, all $70,000 does" : KD + " $52,624 reaches the Roth either way"}`, near(c.endRoth, (R0 + 70000 - bill70 + (POST ? 7200 : 0)) * 1.045, 1) && near(d.endRoth, (R0 + 70000 - (POST ? 0 : bill70)) * 1.045, 1) && c.endTaxable === d.endTaxable, J([c.endRoth, d.endRoth]));
  // dated July 10 of a year already under way: half the income, the spending and the bill are still to come
  const h = COUPLE(2024, "2027-07-10", PEN(4000)), e = one(h, LIVE(6700), 0), k = one(h, LIVE(8500), 0), half = Math.sqrt(1.045);
  T(`A-4 dated July 10: ${POST ? "$11,400 over pays the half of the tax still to come; at $8,500 a month the $600 over pays $600 of it" : KD + " savings pay it"}`, near(worth(e), (1647000 - (POST ? 0 : bill0 / 2)) * half, 1.6) && near(worth(k), (1647000 - bill0 / 2 + (POST ? 600 : 0)) * half, 1.6), J([worth(e), worth(k), (1647000 - bill0 / 2 + 600) * half]));
  // a $22,000 cost in March, already paid: the whole year's return has $800 over, but the months from July have $11,400, and those pay their half of the bill
  const m = one(h, [...LIVE(6700), once("Roof", 22000, "2027-03")], 0);
  T(`A-4b …and it is the months' own income that pays, not the year's, where a cost in March is behind the plan${POST ? "" : " " + KD}`, near(worth(m), (1647000 - (POST ? 0 : bill0 / 2)) * half, 1.6), J([worth(m), 1647000 * half]));
  if (POST) T("A-5 …and the year says so: what is over, and the part of it that paid a bill", near(a.spendByYr[2027].spare, 22800) && near(a.spendByYr[2027].sparePaid, bill0) && near(b.spendByYr[2027].sparePaid, 1200) && near(e.spendByYr[2027].spare, 11400) && near(e.spendByYr[2027].sparePaid, bill0 / 2) && near(k.spendByYr[2027].sparePaid, 600), J([a, b, e, k].map(r => [r.spendByYr[2027].spare, r.spendByYr[2027].sparePaid])));
  // the Monte Carlo's planned path: $8,000 of tax a year, a $5,000 cost in February; prices and Social Security up a quarter's inflation, the pension not
  const X = [...LIVE(6700), once("Roof", 5000, "2027-02")], S = flat(8000), hand = pen => { load(C4, X, g, "base"); const i = 1 + g.expectedInflation() / 4, over = Math.max(0, 3 * (4600 * i + pen - 6700 * i)), draw = Math.max(0, 3 * (6700 * i - 4600 * i - pen)), tax = 2000 * i, roof = 5000 * i, u = POST ? over : 0;
    return { over, tax, roof, end: (1647000 - draw - Math.max(0, tax - u) - Math.max(0, roof - Math.max(0, u - tax))) * (1 + .045 / 4) }; };
  for (const [n, pen, say] of [["A-6", 4000, "pays the quarter's tax and part of the roof"], ["A-7", 2500, "pays part of the tax and none of the roof"], ["A-8", 1500, "is nothing, and all three come out of savings"]]) { const w = hand(pen), r = runs(COUPLE(2027, D27, PEN(pen)), X, S, { n: 2 });
    T(`${n} the first quarter on both planned paths, a $${pen.toLocaleString()} pension: ${usd(w.over)} over ${POST ? say : pen === 1500 ? "" : KD + " and dropped"}`, near(r.X.plannedPath[1], w.end) && near(r.Q.plannedPath[1], w.end) && (pen === 4000 ? w.over > w.tax && w.over < w.tax + w.roof : pen === 2500 ? w.over > 0 && w.over < w.tax : w.over === 0), J([r.X.plannedPath[1], r.Q.plannedPath[1], w])); }
  if (POST) { const u = g.mcUnspentIncome, qs = { tax: [1000], oneTime: [700] };
    T("A-9 the three functions by hand: $10,000 in and $9,000 spent is $3,000 a quarter; a cut to $8,100 adds nothing to it and a raise to $9,450 takes from it; half a quarter is half", u(10000, 9000, 9000, 1) === 3000 && u(10000, 8100, 9000, 1) === 3000 && u(10000, 9450, 9000, 1) === 1650 && u(8800, 8100, 9000, 1) === 0 && u(10000, 9000, 9000, .5) === 1500, J([u(10000, 8100, 9000, 1), u(10000, 9450, 9000, 1)]));
    T("A-10 …$1,000 of tax and a $700 cost at prices up a tenth: $1,870 with nothing over, $970 with $900 over, $270 with $1,600, and nothing with $1,870", [[0, 1870], [900, 970], [1600, 270], [1870, 0], [9000, 0]].every(([x, y]) => near(g.mcTaxCharge(qs, 0, 1.1, 1, x) + g.mcOneTimeCharge(qs, 0, 1.1, 1, x), y, 1e-9)) && near(g.mcTaxCharge(qs, 0, 1.1, 1, 900), 200, 1e-9) && near(g.mcOneTimeCharge(qs, 0, 1.1, 1, 1600), 270, 1e-9)); }
}

if (ON("B") && POST) {
  console.log("  B — the books");
  let nB = 0, over = 0, aca = 0, part = 0, bad = [], badS = [];
  for (const [nm, p, x] of [...PLANS, ...HH.filter(([k]) => ["the example", "selfEmployed"].includes(k)), ["dated July 10", COUPLE(2024, "2027-07-10", PEN(4000)), LIVE(6700)]]) for (const fund of ["taxable", "withhold"]) {
    load(p, x); const P = planP({ convTaxFunding: fund, taxableGainFrac: .4 }), y0 = Math.max(P.retireYr, P.asOfYr), full = g.runRothStrategies(P, MENU), cut = [...Array(P.horizonYr - y0 + 1)].map((_, i) => g.runRothStrategies({ ...P, horizonYr: y0 + i }, MENU));
    const o = full[0]._openA, open = { totTax: 0, totIrmaa: 0, totAcaLoss: 0, unpaidToday: 0, endTrad: o.tradA + o.tradB, endRoth: o.rothA + o.rothB, endTaxable: o.taxBal };
    MENU.forEach((m, j) => { for (let i = 0; i < cut.length; i++) { const y = y0 + i, s = nm === "dated July 10" && !i ? .5 : 1, a = i ? cut[i - 1][j] : open, b = cut[i][j], sp = full[j].spendByYr[y], lost = b.totAcaLoss - a.totAcaLoss, paid = ((b.totTax - a.totTax) + (b.totIrmaa - a.totIrmaa) + lost) * s, lb = (P.laterB || {})[y] || {}, short = (b.unpaidToday - a.unpaidToday) * g.planDollarFactor(y, P.asOfYr);
      nB++; if (sp.spare > 1) over++; if (sp.spare > 1 && lost > 1) aca++; if (sp.spare > 1 && sp.spare < paid - 5) part++;
      const step = nm === "dated July 10" && i === 1 ? Math.sqrt(1 + g.expectedInflation()) : 1;   // January raises a part year's balances by the inflation of the months gone
      const want = (worth(a) * step - sp.need - (paid - sp.sparePaid) + short) * 1.045 ** s + (lb.trad || 0) + (lb.roth || 0); if (!near(worth(b), want, 9)) bad.push(`${nm} ${fund} ${m.label || "none"} ${y}: ${Math.round(worth(b) - want)}`);
      // what is over pays all of the bill, or all of itself
      if (!(sp.spare >= 0 && sp.sparePaid >= 0 && sp.sparePaid <= sp.spare + .01 && (near(sp.sparePaid, sp.spare, .01) || near(sp.sparePaid, paid, 6)))) badS.push(`${nm} ${fund} ${m.label || "none"} ${y}: ${Math.round(sp.sparePaid)} of ${Math.round(sp.spare)}, bill ${Math.round(paid)}`); } });
  }
  T(`B-1 each year's money is the last year's, less spending and the part of the year's bills that income above spending did not pay, grown at 4.5% (${nB} years, ${over} with income over, ${aca} of them losing a marketplace credit)`, !bad.length && nB > 2800 && over > 1200 && aca > 20, J(bad.length) + bad.slice(0, 5).join(" | "));
  T(`B-2 …and in each of those years it pays the whole bill or all of itself, never more (${part} years it pays part)`, !badS.length && part > 100, J(badS.length) + badS.slice(0, 5).join(" | "));
}

if (ON("C")) {
  console.log("  C — EXTINCTION: more income never lowers a plan");
  let steps = 0, down = 0, worst = 0, solved = 0; const where = [];
  for (const s of [5500, 6700, 8000]) { let prev = null; for (let m = 0; m <= 8000; m += 250) { load(COUPLE(2027, D27, PEN(m)), LIVE(s)); const r = g.runRothStrategies(planP(), MENU).map(z => z.estateToday); if (prev) r.forEach((v, j) => { if (j < 3) steps++; if (v < prev[j] - 1) { const d = v - prev[j]; if (j < 3) { down++; if (d < worst) worst = d; where.push(`${s} ${m} #${j} ${Math.round(d)}`); } else solved = Math.min(solved, d); } }); prev = r; } }
  if (POST) { T(`C-1 a pension raised $250 a month at a time from nothing to $8,000, at three levels of spending: no set conversion's estate falls by more than $500, which is a Medicare line crossed (${steps} steps; ${down} fall, the most by ${usd(-worst)})`, down < 10 && worst > -500 && steps === 288, J([down, worst, where.slice(0, 6)]));
    T("C-2 …and an approach that sizes its own conversions to a line never loses more than $5,000", solved > -5000, usd(solved)); }
  else T(`C-1 ${KD} raising the pension lowers the estate, by up to ${usd(-worst)} a step`, down > 100 && worst < -15000, J([down, worst]));
  const L = [0, 1000, 2000, 3000, 4000, 6000, 8000, 12000].map(m => { const { X, Q } = runs(COUPLE(2027, D27, PEN(m)), LIVE(6700), null, { n: 1500 }); return [X.success, X.p50, X.p10, Q.results.success ?? sum(Object.values(Q.results).map(v => (v && v.success) || 0))]; });
  const falls = L.slice(1).filter((v, k) => v[0] < L[k][0] - .004 || v[1] < L[k][1] * .995).length;
  if (POST) T("C-3 …nor does the 30-year success rate, or the median, on the same random numbers", falls === 0 && L.at(-1)[0] > L[2][0] + .03, J(L.map(v => [v[0], Math.round(v[1])])));
  else T(`C-3 ${KD} from $3,000 on, each raise lowers the 30-year success rate or the median`, falls >= 4 && L.at(-1)[0] < L[2][0] - .05, J(L.map(v => [v[0], Math.round(v[1])])));
}

if (ON("D")) {
  console.log("  D — EXTINCTION: the Monte Carlo's paths");
  // spouse A, whose pension it is, dies in mid-2038 on the plan's dates; the bills here end before that. $30,000 a month covers them even on a path whose spending has been raised ten times
  const C = COUPLE(2027, D27, PEN(30000)), ev = (S, x = LIVE(6700)) => { const r = runs(C, x, S); return [J([r.X.endVals, r.X.plannedPath]), J(r.Q)]; }, none = ev(flat(0)), tax = ev(flat(24000, 2037)), roof = ev(flat(24000, 2037), [...LIVE(6700), ...[2029, 2032, 2036].map(y => once(`Cost ${y}`, 9000, `${y}-05`))]);
  if (POST) { T("D-1 $24,000 a year of tax that the income covers costs savings nothing: 300 thirty-year paths and 300 six-year ones, the same to the bit as with no tax at all", tax[0] === none[0] && tax[1] === none[1]);
    T("D-2 …nor do three $9,000 costs the same quarters' income covers", roof[0] === none[0] && roof[1] === none[1]); }
  else T(`D-1 ${KD} savings pay a tax the income covers, on every path`, tax[0] !== none[0] && tax[1] !== none[1] && roof[0] !== tax[0]);
  // care costs and a what-if mortgage are not the household's yearly bills: they come out of savings whatever is over, so $30,000 more a month of pension spares savings nothing
  const lone = (m, o) => J(runs(COUPLE(2027, D27, PEN(m)), LIVE(6700), flat(0), { o }).X.endVals), plain = { ltcShocks: false }, care = {}, loan = { ltcShocks: false, futureHomeMortgage: 250000 }, sus = { sustainedLTC: true };
  T("D-3 a care cost comes out of savings, on every path, whatever income is over", lone(30000, care) === lone(60000, care) && lone(30000, care) !== lone(30000, plain) && lone(30000, sus) === lone(60000, sus) && lone(30000, sus) !== lone(30000, care));
  T("D-3b …and so does the payment on a what-if mortgage: a dearer one costs savings more", lone(30000, loan) === lone(60000, loan) && lone(30000, loan) !== lone(30000, plain) && lone(30000, loan) !== lone(30000, { ...loan, futureHomeMortgageRate: .08 }));
  // $6,100 a month of income that keeps up with prices, $6,700 of spending: never over it, but over what a 10% cut leaves. These are v6.71's figures, typed; both legs read them
  const k = runs(JUST_UNDER, LIVE(6700), flat(9000), { n: 1000, pre: "bear" }).X, k2 = runs(JUST_UNDER, LIVE(6700), flat(9000), { n: 1000 }).X;
  T("D-4 a guardrail's cut is not income: a plan whose income is under its spending but over what a 10% cut leaves reads as v6.71 had it, in the Bear and the Base scenario", near(k.p50, 259942.72, .01) && k.success === .336 && near(k2.p50, 1648679.53, .01) && near(k2.p10, 596250.82, .01) && k2.success === .92, J([k.p50, k.success, k2.p50, k2.p10, k2.success]));
}

if (ON("E") && POST) {
  console.log("  E — Stay under IRMAA");
  let n = 0, tight = 0, nA = 0, sold = 0; const bad = [], badA = [];
  // the marketplace couple again, before either spouse's Social Security, so all of its income is taxable: the income the credit is figured on is the year's own, with only the part of a lost credit still
  // sold for in it. On v6.72 a year whose after-tax account is emptied is left out: its estimate was not held to what was in it (D-108, closed at v6.73)
  for (const m of [5000, 5500, 6000, 6500, 7000, 7500, 8000]) { load(COUPLE(2027, D27, and(YOUNG, PEN(m))), LIVE(4200)); for (const y of [2027, 2028]) for (const [j, r] of g.runRothStrategies(planP({ taxableGainFrac: .4, horizonYr: y }), MENU).entries()) { const a = r.acaByYr[y]; if (!a || (VER === "v672" && r.endTaxable < 100)) continue; nA++; const sale = r.magiByYr[y] - r.incomeByYr[y].pen - r.incomeByYr[y].otherOrd - (r.convByYr[y] || 0); if (r.spendByYr[y].sparePaid > 1 && a.ref - a.credit > 100 && sale > 500) sold++; if (!near(a.counted, r.magiByYr[y], 2)) badA.push(`${m} ${MENU[j].label || "none"} ${y}: ${Math.round(a.counted)} for ${Math.round(r.magiByYr[y])}`); } }
  T(`E-2 a marketplace year's credit is figured on the income that year ends with, to $2 (${nA} years, ${sold} of them selling for what is left of a lost credit)`, !badA.length && nA > 30 && sold > 8, J([badA.length, nA, sold]) + badA.slice(0, 5).join(" | "));
  for (const [nm, p, x] of PLANS) for (const gain of [0, .4]) for (const fund of ["taxable", "withhold"]) { load(p, x); const r = g.runRothStrategies(planP({ taxableGainFrac: gain, convTaxFunding: fund }), MENU)[5]; for (const y in r.irmaaSolveByYr) { const s = r.irmaaSolveByYr[y], magi = r.magiByYr[y]; if (!(s.conv > 0)) continue; n++; if (s.est1 > s.target) tight++; if (magi > s.target + 1 || !near(magi, s.est, 1.5)) bad.push(`${nm} ${gain} ${fund} ${y}: ${Math.round(magi - s.target)} over, ${Math.round(magi - s.est)} off`); } }
  T(`E-1 no year it converts in is over its line, its estimate is the year's income to $1.50, and where the line is what stops it a dollar more would cross (${n} years, ${tight} at the line)`, !bad.length && n > 150 && tight > 60, J([bad.length, n, tight]) + bad.slice(0, 5).join(" | "));
}

if (ON("F") && POST) {
  console.log("  F — by parser");
  const { Parser } = require("acorn"), AST = Parser.extend(require("acorn-jsx")()).parse(SRC, { ecmaVersion: 2022, sourceType: "module" }), fn = n => AST.body.map(s => s.declaration || s).find(s => s.type === "FunctionDeclaration" && s.id.name === n), src = n => SRC.slice(n.start, n.end).replace(/\s+/g, " ");
  const calls = (node, name) => { const out = []; (function w(x) { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(w); if (typeof x.type !== "string") return; if (x.type === "CallExpression" && x.callee.name === name) out.push(x); for (const k of Object.keys(x)) if (!["loc", "start", "end"].includes(k)) w(x[k]); })(node); return out; };
  const E2 = [fn("runMonteCarlo"), fn("runExtendedMC")], every = (name, k) => E2.flatMap(f => calls(f, name)).map(c => src(c.arguments[k] || c)), u = E2.flatMap(f => calls(f, "mcUnspentIncome"));
  T("F-1 each of the four tax charges and four one-time charges is handed the quarter's unspent income, and the app has no other", J(every("mcTaxCharge", 4)) === J(Array(4).fill("_unspent")) && J(every("mcOneTimeCharge", 4)) === J(Array(4).fill("_unspent")) && calls(AST.body, "mcTaxCharge").length === 4 && calls(AST.body, "mcOneTimeCharge").length === 4, J([every("mcTaxCharge", 4), every("mcOneTimeCharge", 4)]));
  T("F-2 …worked out in one function, and on a path from the plan's own spending, not what a guardrail left of it", u.length === 4 && J(u.map(c => src(c.arguments[2]))) === J(["monthlyExp", "baseMonthlyExp * inflationCum", "exp_m", "baseMonthlyExp * inflationCum * livingAdj"]) && J(u.map(c => src(c.arguments[1]))) === J(["monthlyExp", "adjMonthlyExp", "exp_m", "adjMonthlyExp"]), J(u.map(src)));
}

if (ON("G") && POST) {
  console.log("  G — nothing else moves");
  if (!existsSync(join(HERE, `app_${C_PRIOR}.jsx`))) console.log("    (G skipped: no prior build in this folder)");
  else {
    const h = await engine(C_PRIOR), bad = [], differ = []; let n = 0;
    const strip = (k, v) => k === "spare" || k === "sparePaid" ? undefined : v;
    const engines = (G, parts) => { const R = G.PLAN_TIMELINE().targetRetireYear, o = {}; for (const pre of ["bull", "bear"]) { G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); const x = all(G, R, { scenarioPreset: pre }); o["tabs " + pre] = [x.D.schedule, x.D.avgWR, x.B.rows, x.B.today, x.C.rows, x.S, x.T, G.whatBreaksAnnualTax(R, R + 25, inp(R)), G.rothRoomYears(inp(R, { line: "irmaa", scenarioPreset: pre }))];
        o["roth " + pre] = [G.runRothStrategies(planP({}, G), MENU), G.runRothStrategies(planP({ convTaxFunding: "withhold", taxableGainFrac: .4 }, G), MENU)]; }
      _src = mulberry(20261230); o.six = G.runMonteCarlo(R, 150, {}); _src = mulberry(20261230); o.thirty = G.runExtendedMC(R, 30, 150, { ltcShocks: true, mortality: true }); _src = mulberry(20261230); o.care = G.runExtendedMC(R, 30, 150, { sustainedLTC: true, mortality: true, stochasticMortality: true }); return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, J(v, strip)])); };
    const off = (p, x) => { const r = [h, g].map(G => { load(p, x, G); return engines(G); }); return Object.keys(r[0]).filter(k => r[0][k] !== r[1][k]); };
    const none = (p, x) => { load(p, x); return g.unspentIncomeYears(g.PLAN_TIMELINE().targetRetireYear).years.length === 0; };
    const still = HH.filter(([, p]) => none(p, X0)); for (const [nm, p] of [...still, ["income just under spending", JUST_UNDER]]) { n++;
      // with a random death age, some paths leave this one couple's survivor with income over spending: there, and only there, it moves
      const d = off(p, nm === "income just under spending" ? LIVE(6700) : X0).filter(k => !(nm === "income just under spending" && k === "care")); if (d.length) bad.push(`${nm}: ${d}`); }
    T(`G-1 every engine, both Roth settings and three Monte Carlos are v6.71's to the bit on ${n} plans whose income never tops their spending`, !bad.length && n > 20, bad.join(" | "));
    for (const [nm, p, x] of PLANS) differ.push(off(p, x)); const want = ["roth bull", "roth bear", "six", "thirty", "care"].sort();
    T("G-2 …and on the eight plans where it does, the Roth comparison and the Monte Carlo move and no other tab", differ.every(d => d.every(k => want.includes(k))) && differ.filter(d => J([...d].sort()) === J(want)).length >= 6, J(differ));
    const clean = x => Array.isArray(x) ? x.map(clean) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : clean(v)])) : typeof x === "string" ? x.replace(/v6\.(71|72)\b/g, "v6.xx") : x, { Parser } = require("acorn"), JSXP = Parser.extend(require("acorn-jsx")());
    const tops = s => { const m = new Map(); for (const st of JSXP.parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; while (m.has(k)) k += "'"; m.set(k, J(clean(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort(), LIST = ["DOCS_HTML", "DangerCloseMain", "mcOneTimeCharge", "mcTaxCharge", "mcUnspentIncome", "runExtendedMC", "runMonteCarlo", "runRothStrategies", "unspentIncomeNote", "unspentIncomeYears"].sort();
    T(`G-3 of ${A.size} top-level declarations these ${LIST.length} alone differ`, J(moved) === J(LIST), J([moved.filter(k => !LIST.includes(k)), LIST.filter(k => !moved.includes(k))]));
  }
}

if (ON("H") || ON("W") || DUMP) {
  if (!DUMP) console.log("  H — the rendered app");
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
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); root = null; } };
  const mount = async () => { await unmount(); _src = mulberry(20261230); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = X0) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); await mount(); };
  const QA = s => [...BD().querySelectorAll(s)], btn = re => QA("button").find(b => re.test(b.textContent || ""));
  const text = (e = BD()) => { const w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
  const tabNames = () => QA("button.tab").map(b => b.textContent.trim().toLowerCase());
  const tab = async n => { if (!tabNames().includes(n)) await click(btn(/SHOW ALL TABS/)); await click(QA("button.tab").find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); return text(); };
  const settle = async n => { let a = await tab(n), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  if (DUMP) { const o = {}; for (const [k, p, x] of [["ahead", withP(p => { p.asOf = "2026-08-14"; p.retireYearB = p.retireYear + 2; p.contributions = { ...p.contributions, contribPreTaxB: 1500, spouseBMonthly: 1500 }; }), X0], ["retired", COUPLE(2024, "2027-07-04"), LIVE(7500)]]) { await open(p, x); await flush(2500); if (tabNames().length < 20) await click(btn(/SHOW ALL TABS/)); for (const n of tabNames()) if (!/^(docs|skins)$/.test(n)) { await settle(n); o[`${k}: ${n}`] = text(); } } writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }
  if (ON("H")) {
    const notes = () => QA("[data-dc-unspent-note]").map(x => [x.getAttribute("data-dc-unspent-note"), x.textContent]), names = () => tabNames().filter(n => !/^(docs|skins)$/.test(n));
    const PAYS = "The extra pays that year's tax, Medicare surcharge and any lost marketplace credit before savings do", LEFT = "What is left after that is not counted as saved.", ALSO = ", then a one-time cost in the same quarter";
    await open(...PLANS[0].slice(1)); await flush(1500); if (tabNames().length < 20) await click(btn(/SHOW ALL TABS/)); const seen = {}, body = {}; for (const n of names()) { body[n] = ["roth", "monte carlo"].includes(n) ? await settle(n) : await tab(n); seen[n] = notes(); }
    load(PLANS[0][1], PLANS[0][2]); const e = g.runRothStrategies(planP({ currentConv: 0 }), FIX(0))[0].estateToday, fm = v => `$${(v / 1e6).toFixed(2)}M`;
    if (POST) { const HEAD = "Income is above spending in every one of this plan's 21 projected years. ";
      T("H-1 a plan whose income is over its spending every year: the Roth and Monte Carlo tabs each say so once, and what the extra pays; no other tab does", J(seen.roth) === J([["roth", `${HEAD}${PAYS}. ${LEFT}`]]) && J(seen["monte carlo"]) === J([["montecarlo", `${HEAD}${PAYS}${ALSO}. ${LEFT}`]]) && Object.keys(seen).length > 20 && Object.keys(seen).every(n => ["roth", "monte carlo"].includes(n) || !seen[n].length), J(seen).slice(0, 500)); }
    else T(`H-1 ${KD} no tab says what becomes of the extra`, Object.keys(seen).length > 20 && Object.keys(seen).every(n => !seen[n].length));
    T(`H-2 the Roth tab's estate with no conversions is the engine's, ${fm(e)}`, body.roth.includes(fm(e)) && (POST ? e > 2.2e6 : e < 2e6), J([e, (body.roth.match(/projects the largest estate.{0,160}/) || [""])[0]]));
    if (POST) { await open(...PLANS[1].slice(1)); await flush(1200); await settle("roth"); const a = notes();
      T("H-3 income over spending in 11 of 21 years: the count, and the first", a.length === 1 && a[0][1] === `Income is above spending in 11 of this plan's 21 projected years (the first is 2027). ${PAYS}. ${LEFT}`, J(a));
      await open(COUPLE(2027), LIVE(6700)); await flush(1200); await settle("roth"); const b = notes(); await settle("monte carlo"); T("H-4 none on a plan with no such year, on either tab", !b.length && !notes().length, J([b, notes()]));
      load(COUPLE(2027), LIVE(6700)); T("H-5 …where the function's own answer is empty", g.unspentIncomeNote(2027, "roth") === "" && g.unspentIncomeNote(2027, "montecarlo") === ""); }
  }
  if (ON("W") && POST) {
    if (!existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) console.log("    (H-6 skipped: no prior build in this folder)");
    else { const err = [], dump = v => { const f = join(HERE, `.t135_${process.pid}_${v}.json`), r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { encoding: "utf8", timeout: 2400000 }), o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f); if (!o) err.push(v, (r.stderr || "").slice(0, 200)); return o; };
      const a = dump(VER), b = dump(C_PRIOR), v = s => String(s).replace(/v6\.(71|72)/g, "v6.xx"), names = a && b ? Object.keys(b) : [], off = names.filter(n => v(a[n]) !== v(b[n]));
      T(`H-6 on a plan still to retire, and on one retired three years ago, both with spending above income, every tab reads word for word as v6.71's (${names.length} tabs)`, !err.length && names.length > 45 && !off.length, err.join(" ") || off.map(n => { const x = v(a[n]), y = v(b[n]); let i = 0; while (x[i] === y[i]) i++; return `${n}: “${x.slice(Math.max(0, i - 60), i + 80)}” was “${y.slice(Math.max(0, i - 60), i + 80)}”`; }).join(" | ")); }
  }
  await unmount();
}

if (ON("P") && POST) {
  console.log("  P — the built page, in Chromium");
  const page = ["..", "../.."].map(d => join(HERE, d, "index.html")).find(existsSync), PAGE_IS = page && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `);
  if (page && !PAGE_IS) console.log("    (P skipped: the page in this folder is another build's)");
  else {
    const r = spawnSync("python3", [join(HERE, "tools", "unspent_income_page.py"), page || ""], { encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
    T("P-0 SETUP: Chromium opened this build's page", !!o && !o.error && o.footer.includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `), (o && o.error) || (r.stderr || "").slice(-400));
    if (o && !o.error) { const W = Object.keys(o.at); T("P-1 at 1280, 390, 360 and 320 px the line is on both tabs, whole and inside the page; nothing scrolls sideways and no tab throws", W.length === 4 && W.every(w => ["ROTH", "MONTE CARLO"].every(t => { const c = o.at[w].tabs[t]; return c && c.count === 1 && /^Income is above spending in every one of this plan's 21 projected years\./.test(c.says) && c.inside && c.px >= 11 && !c.sideways; }) && !o.at[w].errors.length), J(o.at).slice(0, 600)); }
  }
}

if (ON("I") && POST) {
  console.log("  I — the Field Manual and METHODOLOGY");
  const d = g.DOCS_HTML ? (typeof g.DOCS_HTML === "function" ? g.DOCS_HTML() : g.DOCS_HTML) : SRC, plain = String(d).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  T("I-1 the Field Manual says what the extra pays, on the Roth tab and in the Monte Carlo, that the rest is not saved, that a guardrail's cut is not income, and what v6.71 did", /Income above spending pays the year’s tax \(v6\.72\)\./.test(plain) && /The app does not count the extra as saved/.test(plain) && /took the tax on that income out of your savings/.test(plain) && /In a year when income is above spending, the extra pays that year’s tax/.test(plain) && /money a guardrail cut frees up is not counted as income/.test(plain) && /Care costs and the mortgage what-if still come from savings/.test(plain) && !/pays each year’s tax out of the accounts;/.test(plain));
  const md = ["..", "."].map(x => join(HERE, x, "METHODOLOGY.md")).find(existsSync), m = md ? readFileSync(md, "utf8").replace(/\s+/g, " ") : "";
  T("I-2 METHODOLOGY has its section, with the rule, the guardrail's cut, what still comes from savings, and what is left", /## Income above spending \(v6\.72\)/.test(m) && /D-107/.test(m) && /guardrail/i.test(m) && /\$22,800/.test(m) && !m.includes("{{"), md || "no METHODOLOGY.md here");
}

finished = true; console.log(`\nt135 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
