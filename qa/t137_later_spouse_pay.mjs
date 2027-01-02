// t137 — v6.74: the pay of a spouse who retires later, and what comes out of it. docs/SCOPE_D75_LATER_SPOUSE_PAY.md, FI-1 to FI-4 (a); D-75.
//   §A  by hand, 2027 to the dollar, in every engine: the salary counts, and the contributions come out of it
//   §B  what comes out: Roth contributions, contributions larger than the pay, no pay, a self-employed row, a salary typed with a $ and commas
//   §C  job rows: the salary only makes up what they do not reach
//   §D  which years: B's retirement and death, projected and on a Monte Carlo path, the ±1 year buttons, a first year under way, who has no such years
//   §E  state tax: Pennsylvania taxes the contribution
//   §F  EXTINCTION: a salary is a fixed job row, bit for bit, in every engine; the same dollars are never spent and saved; every reader of the rows is known
//   §G  nothing else moves: every plan with no pay for a later-retiring spouse, the declarations that changed
//   §H  the rendered app: H My Data's lines; N the notice and its end; K the Income tab, each tab's sentence and Ask AI's facts; W a couple who stop together
//   §I  the Field Manual and METHODOLOGY
//   §P  the built page at four widths
// T137_SECTIONS is the negative controls' switch. usage: node t137_later_spouse_pay.mjs v674   (the v6.73 leg pins both faults)
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { fedModel } from "./tables_v649.mjs";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "673";           // the prior build — spelled so the registrar cannot widen it
const U675 = ["v675", "v676"].includes(VER);   // v6.75 (D-110): with this pay and a claim at 63, part of B's Social Security is held back to 67 and the check rises there (t138)
const KD = "[KNOWN DEFECT 2026-12-31, D-75 — flips at v6.74]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T137_SECTIONS || process.env.T137_SECTIONS.split(",").includes(x));
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .005) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(137); Math.random = () => _src();   // before the app loads
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const engine = async v => { const m = await import(`./app_${v}.mjs`); return { ...m.__test, ...m.__g, ...m.__engines }; };
const g = await engine(VER), fx = await import("./tools/fixture/households.mjs");
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (p, x = X0, G = g, pre = "bull") => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x), incomeFromForm: true }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PORTFOLIO(); };
const withP = f => { const p = clone(P0); f(p); return p; }, and = (...f) => p => f.forEach(x => x(p));
const LIVE = a => [{ cat: "Other", label: "Living", amount: a, freq: "monthly", start: "2015-01", end: "2060-12", deductible: false, phase: "post" }];
const inp = (R, o = {}) => ({ retireYear: R, rothAmount: 0, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull", ...o });
// the couple: A born June 1962 retires at the start of 2027, B born March 1966 at the start of 2033. $4,800 a year of pension and no Social Security before 2029. $1,090,000 of
// Traditional in A's name and $206,000 in B's, $315,000 of Roth, $36,000 after tax, $15,000 of it an HSA. A $0 row keeps the example's built-in work out
const NONE = { label: "none", type: "rental", kind: "rental", monthly: 0, startYear: 2018, endYear: 2019, owner: "A", cola: false, tax: "ordinary" };
const JOB = (monthly, o = {}) => ({ label: "Bo's job", kind: "work", owner: "B", monthly, startYear: 2027, endYear: 2032, cola: true, tax: "ordinary", ...o });
const PUT = (pre, roth = 0) => p => { p.contributions = { ...p.contributions, contribPreTaxA: 0, contribRothA: 0, monthly401k: 0, contribPreTaxB: pre, contribRothB: roth, spouseBMonthly: pre + roth, annualBonus: 0 }; };
const PAY = s => p => { p.salaryB = s; }, ROWS = (...r) => p => { p.incomeStreams = [NONE, ...r]; }, WHEN = (rA, rB, asOf = "2027-01-04") => p => { p.retireYear = rA; p.retireYearB = rB; p.asOf = asOf; }, STATE = (c, r) => p => { p.stateCode = c; p.stateTaxRate = r; };
const PAIR = (...f) => withP(p => { p.nameA = "Ann"; p.nameB = "Bo"; p.dobA = "1962-06-01"; p.dobB = "1966-03-01"; p.homeMoveCash = 0; p.workMagi = 0; p.acaBridge = { ...(p.acaBridge || {}), premium: 0 }; and(WHEN(2027, 2033), ROWS(), PUT(500), ...f)(p); });
const planP = (over = {}, G = g) => { const tl = G.PLAN_TIMELINE(), P = G.PORTFOLIO(), R = over.R || tl.targetRetireYear, eA = tl.dobA.year + tl.lifeExpA, eB = tl.dobB.year + tl.lifeExpB;
  return { single: !!tl.single, asOfYr: tl.asOfYear, retireYr: R, horizonYr: tl.single ? eA : Math.max(eA, eB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB.year, deathYr1: tl.single ? Infinity : Math.min(eA, eB),
    ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ...G.spousalTopUpFields(tl), ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month, pen: G.getPension(), penOwner: G.getPensionOwner(),
    stateRate: tl.stateTaxRate || 0, stateCode: P.stateCode || null, convTaxFunding: "taxable", taxableGainFrac: 0, ...G.acaPlanFields(P, tl), ...G.retireStartBalances(R), laterB: G.laterBContribSeries(R),
    ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB, survivor: tl.single ? "A" : eA >= eB ? "A" : "B", taxableInit: G.taxableInitAll(), homeMove: G.homeMoveAtRetirement(R), workMagi: G.workMagi(), livedMagi: G.livedMagiFor(inp(R)), taxYieldPct: 2, currentConv: 70000, spendByYr: G.rothSpendByYr(R), ...G.rothFirstYear(R), ...over }; };
const FIX = a => [{ key: "f", label: "", policy: { kind: "fixed", amount: a } }], MENU = [...FIX(0), { key: "g", label: "70", policy: { kind: "fixed", amount: 70000 } }, { key: "b12", label: "FILL12", policy: { kind: "fillBracket", rate: 12 } }, { key: "b22", label: "FILL22", policy: { kind: "fillBracket", rate: 22 } }, { key: "i", label: "IRMAA", policy: { kind: "irmaaCap" } }];
const tabs = (R, o = {}, G = g) => { const q = inp(R, o), W = G.withdrawalPlanSeries(q); return { D: G.computeWithdrawalPlan(q).schedule, B: G.computeTaxPlan({ ...q, ...W }).rows, C: G.computeIrmaaPlan({ ...q, ...W }).rows }; };
const see = (p, x, R = 2027, o) => { load(p, x); return tabs(R, o); }, first = r => ({ D: r.D[0], B: r.B[0], C: r.C[0] }), one = (p, x, o = {}, a = 0) => { load(p, x); return g.runRothStrategies(planP({ horizonYr: 2027, ...o }), FIX(a))[0]; };
const SIXTY = PAIR(PAY(60000)), ROWED = PAIR(ROWS(JOB(5000))), BARE = PAIR();
// both Monte Carlos on one tax bill, so what differs between two plans is the cash alone
const FLAT = p => { load(p, LIVE(6700), g, "base"); return g.mcIncomeTaxSchedule(2027, inp(2027, { scenarioPreset: "base" })); };
const thirty = (p, S, { spend = 6700, ...o } = {}) => { load(p, LIVE(spend), g, "base"); const x = g.runExtendedMC(2027, 30, 300, { mortality: true, ltcShocks: true, rng: mulberry(9), taxSchedule: S, ...o }); return J([x.success, x.p10, x.p50, x.p90, x.finals && x.finals.slice(0, 40)]); };
const six = (p, S) => { load(p, LIVE(6700), g, "base"); _src = mulberry(11); return J(g.runMonteCarlo(2027, 300, { taxSchedule: S })); };

if (!DUMP) console.log(`\nt137 — the pay of a spouse who retires later (${VER})`);

if (ON("A")) {
  console.log("  A — by hand: B earns $60,000 and puts $500 a month into a pre-tax 401(k); $4,800 of pension");
  const f = (load(SIXTY, LIVE(4000)), fedModel(VER, g.expectedInflation())), br = f.brackets(false, 2027), due = ti => { let t = 0, lo = 0; for (const [r, hi] of br) { t += Math.max(0, Math.min(ti, hi) - lo) * r; lo = hi; if (ti <= hi) break; } return t; };
  const a = first(see(SIXTY, LIVE(6700))), b = first(see(ROWED, LIVE(6700)));
  T(`A-1 Withdrawal, spending $80,400: ${POST ? "$54,000 of the pay is there to spend, and $21,600 comes from savings" : KD + " none of the pay is, and all but the pension comes from savings"}`, near(a.D.guaranteed, POST ? 58800 : 4800) && near(a.D.drawNeeded, POST ? 21600 : 75600) && near(a.D.workAll_y, POST ? 54000 : 0), J([a.D.guaranteed, a.D.drawNeeded, a.D.workAll_y]));
  T(`A-2 …the same pay typed as a job row: ${POST ? "the same" : KD + " $6,000 of it is spent, and saved as well"}`, near(b.D.guaranteed, POST ? 58800 : 64800) && near(b.D.drawNeeded, POST ? 21600 : 15600), J([b.D.guaranteed, b.D.drawNeeded]));
  // spending $48,000, so nothing is sold. $420 is the dividends on the $21,000 that is not the HSA. Off the return: $33,200, $1,700 for A at 65 and, on the Taxes tab, $6,000 more for A
  const c = first(see(SIXTY, LIVE(4000))), wages = 54000, agi = wages + 4800 + 420, fica = .0765 * 60000, taxB = due(wages + 4800 - 33200 - 1700 - 6000) + fica, taxA = due(wages + 4800 - 33200 - 1700) + fica;
  T("A-3 SETUP: by hand the year's income is $59,220, payroll tax $4,590, and the year's tax $6,380, or $6,980 without A's extra $6,000", agi === 59220 && near(fica, 4590) && near(taxB, 6380) && near(taxA, 6980), J([agi, fica, taxB, taxA]));
  T(`A-4 Taxes and IRMAA: ${POST ? "$54,000 of wages, payroll tax on all $60,000, $59,220 of income" : KD + " no wages and no payroll tax"}`, POST ? near(c.B.work_y, wages) && near(c.B.fica, fica) && near(c.B.totalTax, taxB) && near(c.B.magi_y, agi) && near(c.C.magi, agi) : c.B.work_y === 0 && c.B.fica === 0 && !near(c.C.magi, agi, 100), J([c.B.work_y, c.B.fica, c.B.totalTax, c.B.magi_y, c.C.magi]));
  const r = one(SIXTY, LIVE(4000)), G = 1.045;
  T(`A-5 the Roth comparison: ${POST ? "the same income, and the $10,800 the pay leaves over spending pays the $6,980 of tax" : KD + " the pay is not there"}; B's $6,000 is saved at the end of the year`, near(r.endTrad, POST ? 1296000 * G + 6000 : r.endTrad, 1) && (POST ? near(r.magiByYr[2027], agi) && near(r.totTax, taxA, 1) && near(r.spendByYr[2027].spare, 10800) && near(r.spendByYr[2027].sparePaid, taxA, 1) && near(r.endRoth, 315000 * G, 1) && near(r.endTaxable, 36000 * G, 1) : r.spendByYr[2027].need > 43000), J([r.magiByYr[2027], r.totTax, r.spendByYr[2027], r.endTrad, r.endRoth, r.endTaxable]));
  load(SIXTY); const s = [2026, 2027, 2032, 2033].map(y => g.streamPartsAt(y)); load(ROWED); const t = g.streamPartsAt(2027);
  T(`A-6 Backtest and What Breaks: ${POST ? "$54,000 a year of fixed dollars to 2032; a job row that keeps up with inflation, less a fixed $6,000" : KD + " nothing for the salary, and the whole of a job row"}`, J(s.slice(1, 3)) === J(POST ? [{ cola: 0, flat: 54000 }, { cola: 0, flat: 54000 }] : [{ cola: 0, flat: 0 }, { cola: 0, flat: 0 }]) && s[0].flat === 0 && s[3].flat === 0 && J(t) === J({ cola: 60000, flat: POST ? -6000 : 0 }), J([s, t]));
  // the Monte Carlo: the salary less the contribution is $4,500 a month of fixed income, whatever it is called
  // (B claims at 67 here: before that, from v6.75, pay holds back Social Security and rent does not)
  const AT67 = p => { p.incomeSources = { ...p.incomeSources, ssB: { ...p.incomeSources.ssB, planned: 1800, plannedAge: 67 } }; }, PAID = PAIR(PAY(60000), AT67), S = FLAT(PAID), RENT = PAIR(AT67, ROWS({ ...NONE, label: "Rent", owner: "B", monthly: 4500, startYear: 2027, endYear: 2032 })), m = [thirty(PAID, S), thirty(RENT, S), six(PAID, S), six(RENT, S)];
  T(`A-7 both Monte Carlos, on one tax bill: ${POST ? "every path ends as with $4,500 a month of fixed income of B's" : KD + " the pay is not there"}`, (m[0] === m[1]) === POST && (m[2] === m[3]) === POST, J(m.map(q => q.slice(0, 90))));
}

if (ON("B") && POST) {
  console.log("  B — what comes out of the pay");
  const a = first(see(PAIR(PAY(60000), PUT(300, 200)), LIVE(6700))), ra = one(PAIR(PAY(60000), PUT(300, 200)), LIVE(4000));
  T("B-1 $300 pre-tax and $200 Roth a month: both come out of the cash, only the $3,600 out of taxable wages, neither out of payroll tax", near(a.D.guaranteed, 58800) && near(a.B.work_y, 56400) && near(a.B.fica, 4590) && near(ra.magiByYr[2027], 56400 + 4800 + 420) && near(ra.spendByYr[2027].spare, 10800) && near(ra.endRoth, 315000 * 1.045 + 2400, 1), J([a.D.guaranteed, a.B.work_y, a.B.fica, ra.magiByYr[2027], ra.spendByYr[2027].spare, ra.endRoth]));
  const LOW = PAIR(PAY(20000), PUT(2000, 500)), b = first(see(LOW, LIVE(6700))), rb = one(LOW, LIVE(4000)), S = FLAT(LOW), Z = PAIR(PUT(2000, 500));
  T("B-2 $30,000 of contributions on $20,000 of pay: all of the pay goes, four fifths of it pre-tax, and no more than the pay", near(b.D.guaranteed, 4800) && near(b.B.work_y, 4000) && near(b.C.magi, b.B.magi_y) && near(b.B.fica, 1530) && near(rb.spendByYr[2027].need, 43200) && thirty(LOW, S) === thirty(Z, S) && six(LOW, S) === six(Z, S), J([b.D.guaranteed, b.B.work_y, b.B.fica, rb.spendByYr[2027].need]));
  const ALL = PAIR(PAY(20000), PUT(2500)), c = first(see(ALL, LIVE(6700))), rc = one(ALL, LIVE(6700));
  T("B-3 with every dollar put in pre-tax there are no taxable wages, and payroll tax is still due on $20,000", near(c.B.work_y, 0) && near(c.B.fica, 1530) && near(rc.totTax - one(Object.assign(clone(ALL), { salaryB: 0 }), LIVE(6700)).totTax, 1530, 1), J([c.B.work_y, c.B.fica, rc.totTax]));
  const d = first(see(BARE, LIVE(6700)));
  T("B-4 no pay entered: nothing comes out, and the contributions are added as before", near(d.D.guaranteed, 4800) && d.B.work_y === 0 && near(one(BARE, LIVE(4000)).endTrad, one(PAIR(PUT(0)), LIVE(4000)).endTrad + 6000, 1), J([d.D.guaranteed, d.B.work_y]));
  const e = first(see(PAIR(ROWS(JOB(5000, { selfEmployed: true }))), LIVE(6700)));
  T("B-5 a self-employed row of B's: the contribution leaves taxable income, and both halves of payroll tax are due on all of it, $8,477.73", near(e.B.work_y, 54000) && near(e.B.fica, 60000 * .9235 * .153, .01), J([e.B.work_y, e.B.fica]));
  const h = ["60000", "$60,000", 60000].map(s => (load(PAIR(PAY(s))), g.streamsAnnualAt(2027))), bad = ["", "none", -5, null, undefined, NaN].map(s => (load(PAIR(PAY(s))), g.streamsAnnualAt(2027)));
  T("B-6 a salary stored as text counts, one that cannot be read or is negative does not", h.every(v => v === 60000) && bad.every(v => v === 0), J([h, bad]));
  // the ends of each kind of query: B's, a paycheck's, ordinary income's; not A's, not a self-employed row's, not tax-free, not "everything but work"
  load(SIXTY); const q = o => g.streamsAnnualAt(2027, o);
  T("B-7 the pay answers as an employee's job row of B's", [{}, { owner: "B" }, { kind: "work" }, { tax: "ordinary" }, { se: false }].every(o => q(o) === 60000) && [{ owner: "A" }, { owner: "joint" }, { kind: "rental" }, { excludeKind: "work" }, { tax: "taxfree" }, { se: true }, { aliveB: false }].every(o => q(o) === 0));
}

if (ON("C") && POST) {
  console.log("  C — beside job rows");
  const w = (p, y, k = 1) => { load(p); return g.streamsAnnualAt(y, { kind: "work", colaFactor: k }); }, all = p => { const r = see(p, LIVE(6700)); return J([r, g.runRothStrategies(planP(), MENU), g.streamPartsAt(2030)]); };
  T("C-1 a job row for all of it: the salary adds nothing, in any engine", all(PAIR(PAY(60000), ROWS(JOB(5000)))) === all(ROWED) && all(PAIR(PAY(48000), ROWS(JOB(5000)))) === all(ROWED));
  const PART = PAIR(PAY(60000), ROWS(JOB(2000, { endYear: 2029 })));
  T("C-2 a $2,000 row to 2029: the salary makes up the other $36,000 in those years, fixed, and all $60,000 after", w(PART, 2027) === 60000 && near(w(PART, 2029, 1.1), 24000 * 1.1 + 36000) && w(PART, 2030, 1.1) === 60000, J([w(PART, 2027), w(PART, 2029, 1.1), w(PART, 2030, 1.1)]));
  const x = [["B", "work", 0], ["joint", "work", 0], ["A", "work", 24000], ["B", "rental", 24000]].map(([owner, kind, over]) => { load(PAIR(PAY(60000), ROWS(JOB(2000, { owner, kind })))); return [g.streamsAnnualAt(2027), 60000 + over]; });
  T("C-3 a joint job row counts toward it as B's does; A's job and B's rent do not", x.every(([a, b]) => a === b), J(x));
  const TWO = PAIR(PAY(60000), ROWS(JOB(5000), JOB(1000, { label: "side" })));
  T("C-4 a second job on top counts when both are entered as rows", w(TWO, 2027) === 72000);
  const J1 = PAIR(ROWS(JOB(5000, { owner: "joint" }))), j = first(see(J1, LIVE(6700)));
  T("C-5 B's contributions come out of a joint job row too", near(j.D.guaranteed, 58800) && near(j.B.work_y, 54000), J([j.D.guaranteed, j.B.work_y]));
}

if (ON("D")) {
  console.log("  D — which years");
  const yrs = (r, k) => r[k].filter(v => (k === "D" ? v.workAll_y : v.work_y) > 1).map(v => v.yr), span = (a, b) => J(Array.from({ length: b - a + 1 }, (_, i) => a + i));
  const a = see(SIXTY, LIVE(6700)), plain = see(BARE, LIVE(6700)), up = a.C.filter((v, i) => v.yr < 2037 && v.magi - plain.C[i].magi > 1000).map(v => v.yr);   // from 2037 A's required withdrawals are larger, on more savings
  T(`D-1 ${POST ? "2027 to 2032, the year before B retires, in Withdrawal and Taxes; IRMAA's income is higher in the same years" : KD + " none"}`, POST ? J(yrs(a, "D")) === span(2027, 2032) && J(yrs(a, "B")) === span(2027, 2032) && J(up) === span(2027, 2032) : !yrs(a, "D").length && !yrs(a, "B").length, J([yrs(a, "D"), yrs(a, "B"), up]));
  // B's plan-to age is 64, which B reaches in 2030
  const SOON = p => { p.lifeExpB = 64; }, d = see(PAIR(PAY(60000), SOON), LIVE(6700)), E = PAIR(PAY(60000), SOON, WHEN(2027, 2030)), D = PAIR(PAY(60000), SOON), S = FLAT(E);
  if (POST) T("D-2 B's projected death in 2030 ends the pay with 2029", J(yrs(d, "D")) === span(2027, 2029) && J(yrs(d, "B")) === span(2027, 2029), J([yrs(d, "D"), yrs(d, "B")]));
  const m = [thirty(D, S), thirty(E, S)];
  T(`D-3 …and on the Monte Carlo ${POST ? "the contributions with it: the same as a B who retires in 2030" : KD + " the contributions run on to 2033"}`, (m[0] === m[1]) === POST, J(m.map(q => q.slice(0, 80))));
  // $1 a month of spending and no care costs, so nothing but the contributions and the tax moves the money, and the guardrails have nothing to adjust
  const L = PAIR(PAY(60000), WHEN(2027, 2029)), SL = FLAT(L), IN29 = { deathYearB: 2029, spend: 1, ltcShocks: false }, n = [thirty(SIXTY, SL, IN29), thirty(L, SL, IN29)];
  T(`D-4 a path on which B dies in 2029 ${POST ? "has neither from then on" : KD + " keeps the contributions"}`, (n[0] === n[1]) === POST, J(n.map(q => q.slice(0, 80))));
  const SOON6 = PAIR(PAY(60000), SOON), SX = FLAT(PAIR(PAY(60000), SOON, WHEN(2027, 2030))), z = [six(SOON6, SX), six(PAIR(PAY(60000), SOON, WHEN(2027, 2030)), SX)];
  T(`D-5 …as does the six-year run from B's projected death${POST ? "" : " " + KD + " it does not"}`, (z[0] === z[1]) === POST, J(z.map(q => q.slice(0, 80))));
  if (POST) {
    const Q = PAIR(PAY(60000), WHEN(2030, 2033)), SAME = PAIR(PAY(60000), WHEN(2030, 2030)), s = [2029, 2030, 2031].map(R => yrs(see(Q, LIVE(6700), R), "D")), e = [2029, 2030].map(R => yrs(see(SAME, LIVE(6700), R), "D"));
    T("D-6 the ±1 year buttons move the first year, not the last: a year earlier counts one more; a couple who stop together has one year of it a year earlier", J(s) === J([[2029, 2030, 2031, 2032], [2030, 2031, 2032], [2031, 2032]]) && J(e) === J([[2029], []]), J([s, e]));
    // dated July 10 of a year already under way, A retired since 2024: six months of pay, six of contributions, and a tax return for the whole year
    const K = PAIR(PAY(60000), WHEN(2024, 2033, "2027-07-10")), k = first(see(K, LIVE(6700), 2024)), put = g.laterBContribAt(2027, 2024).trad, rk = one(K, LIVE(6700), { R: 2024 }), base = one(PAIR(PAY(60000), PUT(0), WHEN(2024, 2033, "2027-07-10")), LIVE(6700), { R: 2024 });
    T("D-7 dated July 10 of its first year: half of the pay less half of the contributions to spend, and the return is the whole year's", near(k.D.workAll_y, 27000) && near(k.D.guaranteed, 29400) && near(k.B.work_y, 54000) && near(k.B.fica, 4590) && near(put, 3000) && near(rk.spendByYr[2027].need - base.spendByYr[2027].need, 3000, .01), J([k.D.workAll_y, k.D.guaranteed, k.B.work_y, rk.spendByYr[2027].need, base.spendByYr[2027].need]));
    const none = [["one person", p => { p.single = true; }], ["B stops first", WHEN(2027, 2025)], ["B stops with A", WHEN(2027, 2027)]].map(([nm, f]) => [nm, yrs(see(PAIR(PAY(60000), f), LIVE(6700)), "D").length]);
    T("D-8 one person, a B who stops first and one who stops with A have no such years", none.every(([, v]) => v === 0), J(none));
    const EX = f => withP(and(p => { p.retireYearB = p.retireYear + 4; }, f)), ex = [EX(() => {}), EX(PAY(60000))].map(p => { load(p); const R = p.retireYear; return [g.builtinWorkApplies(), tabs(R).D.slice(0, 5).map(v => Math.round(v.work_y)), g.streamsAnnualAt(R)]; });
    T("D-9 the example's built-in $20,000, $18,000 and $15,000 give way to a salary, and stay without one", J(ex) === J([[true, [20000, 18000, 15000, 0, 0], 0], [false, [0, 0, 0, 0, 0], 60000]]), J(ex));
  }
}

if (ON("E") && POST) {
  console.log("  E — state tax");
  const st = (code, rate, pre) => { const p = PAIR(PAY(60000), PUT(pre), STATE(code, rate)); return [see(p, LIVE(4000)).B[0].stateTax, one(p, LIVE(4000)).totTax]; };
  const pa = st("PA", .0307, 500), pa0 = st("PA", .0307, 0), fl = st(null, .05, 500), none = st("FL", 0, 500), none0 = st("FL", 0, 0);
  T("E-1 Pennsylvania taxes the contribution: 3.07% of the whole $60,000 and the $420 of dividends, $1,854.89, on Taxes and in the Roth comparison", near(pa[0], .0307 * 60420, .01) && near(pa0[0], pa[0]) && near(pa[1] - none[1], pa[0], 1.5) && near(pa0[1] - none0[1], pa[0], 1.5), J([pa, pa0, none, none0]));
  T("E-2 a flat 5% elsewhere is on the wages less the contribution, the pension and the dividends: $2,961", near(fl[0], .05 * (54000 + 4800 + 420), .01) && near(fl[1] - none[1], fl[0], 1.5), J(fl));
  load(P0); const R = g.STATE_RULES, on = Object.keys(typeof R === "function" ? R() : R).filter(k => (typeof R === "function" ? R() : R)[k].taxesDeferrals); T("E-3 only Pennsylvania's row says so", J(on) === J(["PA"]), J(on));
}

if (ON("F") && POST) {
  console.log("  F — EXTINCTION");
  // the salary as the job row it stands for: B's, fixed dollars, to the year before B retires
  const AS = p => { const q = clone(p), s = q.salaryB; delete q.salaryB; q.incomeStreams = [...q.incomeStreams, JOB(s / 12, { startYear: 2015, endYear: q.retireYearB - 1, cola: false })]; return q; };
  const OLDA = p => { p.dobA = "1952-06-01"; }, YOUNG = p => { p.dobA = "1965-02-01"; p.retireYearB = 2031; p.acaBridge = { ...p.acaBridge, premium: 2200, size: 2, hold: true }; };
  const CASES = [["$60,000", SIXTY, 6700], ["$140,000, Roth and pre-tax", PAIR(PAY(140000), PUT(1000, 500)), 6700], ["$25,000, putting in more", PAIR(PAY(25000), PUT(2500)), 5000], ["A on required withdrawals", PAIR(PAY(60000), OLDA), 6700], ["A on a marketplace plan, income held", PAIR(PAY(40000), YOUNG), 5200], ["Ohio, retiring in 2030", PAIR(PAY(80000), WHEN(2030, 2034), STATE("OH", .035)), 6700], ["dated July 10, A retired", PAIR(PAY(60000), WHEN(2024, 2033, "2027-07-10")), 6700]];
  const every = (p, a) => { const o = []; load(p, LIVE(a)); const R = g.PLAN_TIMELINE().targetRetireYear; for (const pre of ["bull", "bear"]) { load(p, LIVE(a), g, pre); const S = g.mcIncomeTaxSchedule(R, inp(R, { rothAmount: 70000, scenarioPreset: pre })); o.push(tabs(R, { rothAmount: 70000, scenarioPreset: pre }), S, g.whatBreaksAnnualTax(R, R + 25, inp(R)), g.acaYearsFor(R, inp(R)), g.unspentIncomeYears(R)); _src = mulberry(5); o.push(g.runMonteCarlo(R, 120, { taxSchedule: S })); o.push(g.runExtendedMC(R, 30, 120, { mortality: true, ltcShocks: true, stochasticMortality: true, rng: mulberry(6), taxSchedule: S })); }
    load(p, LIVE(a)); o.push(g.runRothStrategies(planP({ taxableGainFrac: .3 }), MENU), g.runRothStrategies(planP({ convTaxFunding: "withhold" }), MENU), Array.from({ length: 20 }, (_, i) => [g.streamPartsAt(2027 + i), g.streamsTodayAt(2027 + i)])); return o.map(v => J(v)); };
  const off = CASES.flatMap(([nm, p, a]) => { const x = every(p, a), y = every(AS(p), a); return x.map((v, i) => v === y[i] ? null : `${nm} #${i}`).filter(Boolean); });
  T(`F-1 [EXTINCTION] on ${CASES.length} plans the salary reads as that job row of B's, to the bit: Withdrawal, Taxes, IRMAA, What Breaks's tax, the marketplace years, both Monte Carlos, the Roth comparison, Backtest's income`, !off.length, off.join(" | "));
  // the same plan with and without the contributions: what they add to savings is what they take from the year's cash
  const twice = []; let n = 0;
  for (const [nm, p, a] of [...CASES.filter(([nm]) => !/more/.test(nm)), ["a job row", ROWED, 6700], ["a joint row", PAIR(ROWS(JOB(5000, { owner: "joint" }))), 6700], ["a row and the salary", PAIR(PAY(60000), ROWS(JOB(2000))), 6700]]) {
    const q = clone(p); PUT(0)(q); load(p, LIVE(a)); const R = g.PLAN_TIMELINE().targetRetireYear, add = y => { const v = g.laterBContribAt(y, R); return [v.trad + v.roth, v.trad]; }, last = g.PLAN_TIMELINE().targetRetireYearB, x = tabs(R), put = x.D.map(v => add(v.yr)); const half = i => i === 0 && /July/.test(nm) ? 2 : 1, y = see(q, LIVE(a), R);
    x.D.forEach((v, i) => { if (v.yr >= last) return; n++; if (!near(y.D[i].guaranteed - v.guaranteed, put[i][0], .01)) twice.push(`${nm} ${v.yr} cash`); if (!near(y.B[i].work_y - x.B[i].work_y, put[i][1] * half(i), .01)) twice.push(`${nm} ${v.yr} wages`); if (y.B[i].fica !== x.B[i].fica) twice.push(`${nm} ${v.yr} payroll`); }); }
  T(`F-2 [EXTINCTION] in each of ${n} years what B's contributions add to savings is what they take from the cash; the pre-tax part leaves taxable wages, and payroll tax does not change`, !twice.length && n > 40, J([n, twice.slice(0, 6)]));
  // every place that reads the income rows, so a new one is looked at
  const { Parser } = require("acorn"), AST = Parser.extend(require("acorn-jsx")()).parse(SRC, { ecmaVersion: 2022, sourceType: "module" }), got = {}, NAMES = ["streamsMonthlyAt", "streamsAnnualAt", "laterBOutAt", "mcLaterBOut", "streamPartsAt", "streamsTodayAt"];
  for (const st of AST.body) { const d = st.declaration || st, k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || d.type; (function w(x) { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(w); if (x.type === "CallExpression" && NAMES.includes(x.callee.name)) { got[k] = got[k] || {}; got[k][x.callee.name] = (got[k][x.callee.name] || 0) + 1; } for (const q of Object.keys(x)) if (!["loc", "start", "end"].includes(q)) w(x[q]); })(d); }
  const WANT = { streamsAnnualAt: { streamsMonthlyAt: 1 }, streamPartsAt: { streamsMonthlyAt: 2, laterBOutAt: 1 }, laterBJobMonthlyAt: { streamsMonthlyAt: 2 }, laterBOutYears: { laterBOutAt: 1 }, streamsTodayAt: { streamsMonthlyAt: 1, laterBOutAt: 1 }, workEarners: { streamsAnnualAt: 3 }, runMonteCarlo: { streamsMonthlyAt: 2, mcLaterBOut: 2 }, runExtendedMC: { streamsMonthlyAt: 2, mcLaterBOut: 2 },
    runRothStrategies: { laterBOutAt: 1, streamsAnnualAt: 2, streamsMonthlyAt: 1 }, computeIrmaaPlan: { streamsAnnualAt: 1, laterBOutAt: 1 }, computeWithdrawalPlan: { laterBOutAt: 1, streamsMonthlyAt: 3 }, computeTaxPlan: { streamsAnnualAt: 2, laterBOutAt: 1 }, DangerCloseMain: { streamsTodayAt: 3, laterBOutAt: 3, streamPartsAt: 3 } };
  if (U675) WANT.ssEarnedIn = { streamsMonthlyAt: 1 };   // v6.75: what A earns before A retires, for Social Security's limit; B's contributions do not lower it
  const sort = o => J(Object.keys(o).sort().map(k => [k, Object.entries(o[k]).sort()]));
  T(`F-3 [EXTINCTION] every reader of the income rows is one of these ${Object.keys(WANT).length}, and each takes B's contributions out`, sort(got) === sort(WANT), J(got));
}

if (ON("G") && POST) {
  console.log("  G — nothing else moves");
  if (!existsSync(join(HERE, `app_${C_PRIOR}.jsx`))) console.log("    (G skipped: no prior build in this folder)");
  else {
    const h = await engine(C_PRIOR), bad = [], HH = [["the example", P0], ["one person", withP(p => { p.single = true; })], ["the example, B five years longer", withP(p => { p.retireYearB = p.retireYear + 5; p.contributions = { ...p.contributions, contribPreTaxB: 2000, spouseBMonthly: 2000 }; })]];
    for (const k of Object.keys(fx.HOUSEHOLDS)) { load(P0); HH.push([k, fx.build(g, k)]); }
    const RENT = ROWS({ ...NONE, label: "Rent", owner: "joint", monthly: 1500, startYear: 2027, endYear: 2040, cola: true });
    HH.push(["a salary, both stop together", PAIR(PAY(60000), WHEN(2027, 2027))], ["a salary, B stops first", PAIR(PAY(60000), WHEN(2029, 2027))], ["contributions and no pay", BARE], ["contributions, no pay, and rent", PAIR(RENT)], ["a job row of B's from B's retirement", PAIR(ROWS(JOB(2000, { startYear: 2033, endYear: 2036 })))], ["B's job row and no contributions", PAIR(PUT(0), ROWS(JOB(4000)))], ["one person with a stored salary for B", PAIR(PAY(60000), p => { p.single = true; })], ["A's job row", PAIR(PUT(0), PAY(60000), WHEN(2027, 2027), ROWS(JOB(2000, { owner: "A" })))]);
    const engines = G => { const R = G.PLAN_TIMELINE().targetRetireYear, o = {}; for (const pre of ["bull", "bear"]) { G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); const q = { rothAmount: 70000, scenarioPreset: pre }; o["tabs " + pre] = [tabs(R, q, G), G.mcIncomeTaxSchedule(R, inp(R, q)), G.whatBreaksAnnualTax(R, R + 25, inp(R)), G.rothYearTable ? G.rothYearTable(inp(R, q)) : 0]; }
      o.roth = [planP({}, G), planP({ convTaxFunding: "withhold", taxableGainFrac: .4 }, G)].map(P => G.runRothStrategies(P, MENU)); _src = mulberry(20261231); o.six = G.runMonteCarlo(R, 150, {}); o.thirty = G.runExtendedMC(R, 30, 150, { ltcShocks: true, mortality: true, rng: mulberry(3) }); o.rows = Array.from({ length: 30 }, (_, i) => [G.streamPartsAt(R - 1 + i), G.streamsTodayAt(R - 1 + i)]); return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, J(v)])); };
    for (const [nm, p] of HH) { const r = [h, g].map(G => { load(p, X0, G); return engines(G); }), d = Object.keys(r[0]).filter(k => r[0][k] !== r[1][k]); if (d.length) bad.push(`${nm}: ${d}`); }
    T(`G-1 every engine reads v6.73's figures to the bit on ${HH.length} plans with no pay for a later-retiring spouse, or no contributions to take from it`, !bad.length && HH.length > 25, bad.join(" | "));
    const clean = x => Array.isArray(x) ? x.map(clean) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : clean(v)])) : typeof x === "string" ? x.replace(/v6\.(73|74)\b/g, "v6.xx") : x, { Parser } = require("acorn"), JSXP = Parser.extend(require("acorn-jsx")());
    const tops = s => { const m = new Map(); for (const st of JSXP.parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; while (m.has(k)) k += "'"; m.set(k, J(clean(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort();
    const NEW = ["SS_EARNINGS_LIMIT", "_NO_OUT", "laterBAlso", "laterBJobMonthlyAt", "laterBLastWorkYear", "laterBOutAt", "laterBOutYears", "laterBPayMonthlyAt", "laterBPayRuns", "laterBPaySay", "laterBRowsMonthly", "laterBWorksIn", "laterPayNotice", "mcLaterBOut", "moneyIn", "runsSay", "salaryRuns", "salaryTopUpMonthly", "stateWageAddBack"], CHANGED = G2LIST();
    T(`G-2 of ${A.size} top-level declarations ${NEW.length} are new and ${CHANGED.length} changed`, J(moved) === J([...NEW, ...CHANGED].sort()) && NEW.every(k => !B.has(k)) && CHANGED.every(k => B.has(k)), J([moved.filter(k => ![...NEW, ...CHANGED].includes(k)), [...NEW, ...CHANGED].filter(k => !moved.includes(k))]));
  }
}
function G2LIST() { return ["DEFAULT_PORTFOLIO", "DOCS_HTML", "DangerCloseMain", "DataLoader", "GuidedWizard", "MyDataEditor", "STATE_RULES", "aiPlanFacts", "applyLoadedDataUnchecked", "builtinWorkApplies", "computeIrmaaPlan", "computeTaxPlan", "computeWithdrawalPlan", "runExtendedMC", "runMonteCarlo", "runRothStrategies", "spouseBWorkTaper", "streamPartsAt", "streamsMonthlyAt", "streamsTodayAt"]; }
if (["H", "N", "K", "W"].some(ON) || DUMP) {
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
  const type = async (x, v) => { if (!x) return false; const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; try { await act(async () => { set.call(x, v); x.dispatchEvent(new window.Event("input", { bubbles: true })); }); } catch (e) {} await flush(100); return true; };
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); root = null; } };
  const mount = async () => { await unmount(); _src = mulberry(20261231); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = X0) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); await mount(); };
  const QA = s => [...BD().querySelectorAll(s)], btn = re => QA("button").find(b => re.test(b.textContent || "")), say = s => QA(s).map(e => e.textContent.replace(/\s+/g, " ").trim());
  const text = (e = BD()) => { const w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
  const tabNames = () => QA("button.tab").map(b => b.textContent.trim().toLowerCase());
  const tab = async n => { if (!tabNames().includes(n)) await click(btn(/SHOW ALL TABS/)); await click(QA("button.tab").find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); return text(); };
  const settle = async n => { let a = await tab(n), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  const TOGETHER = PAIR(PAY(60000), WHEN(2027, 2027)), ANY = "[data-dc-later-pay],[data-dc-later-pay-notice],[data-dc-later-pay-mydata],[data-dc-later-pay-match]";
  if (DUMP) { const o = {}; await open(TOGETHER, LIVE(6700)); await flush(2500); if (tabNames().length < 20) await click(btn(/SHOW ALL TABS/)); for (const n of tabNames()) if (!/^(docs|skins)$/.test(n)) { await settle(n); o[n] = text(); } writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }
  const NEWP = p => { p.laterPayV674 = true; }, OLDP = p => { delete p.laterPayV674; }, SS63 = p => { p.incomeSources = { ...p.incomeSources, ssB: { ...p.incomeSources.ssB, planned: 1300, plannedAge: 63 } }; }, SS67 = p => { p.incomeSources = { ...p.incomeSources, ssB: { ...p.incomeSources.ssB, planned: 1800, plannedAge: 67 } }; };
  if (ON("H")) {
    const mine = async (...f) => { await open(PAIR(NEWP, SS67, ...f), LIVE(6700)); await tab("my data"); return Object.fromEntries(QA("[data-dc-later-pay-mydata]").map(e => [e.getAttribute("data-dc-later-pay-mydata"), e.textContent.replace(/\s+/g, " ").trim()])); };
    const a = await mine(PAY(60000), SS63), match = say("[data-dc-later-pay-match]");
    T(`H-1 My Data says ${POST ? "the years and the amount the salary counts, that contributions come out, and to leave an employer match out" : KD + " nothing about it"}`, POST ? a.counted === "ⓘ Bo works 6 years longer than Ann, so Bo's salary counts as income in every projection: $60,000 a year in 2027–2032, with no raises, less Bo's contributions below. If it will rise, or change, enter it as a job row above instead." && /An employer match does not: if this includes one, the plan reads slightly low\./.test(match[0]) : !Object.keys(a).length && !match.length, J([a, match]));
    if (POST) {
      if (U675) T("H-2 …and no longer that the projections leave Social Security's limit on earnings out: they apply it from v6.75, and the line that says so is t138's", !a.ssa && QA("[data-dc-ss-limit-mydata]").length === 1, J(a));
      else T("H-2 …and, claiming at 63 on $60,000 of pay, that Social Security would hold some back and the projections do not", /^⚠ Bo plans to claim Social Security at 63, in 2029, while still earning \$60,000 a year\. Until full retirement age, 67, Social Security holds back \$1 for every \$2 earned over \$25,560 \(2027\)\. The projections do not hold it back/.test(a.ssa || "") && J(g.SS_EARNINGS_LIMIT()) === J({ year: 2027, amount: 25560 }), J(a.ssa));
      const held = Math.max(...(SRC.match(/const WAGE_BASE_TABLES = \{([^}]*)\}/)[1].match(/\b20\d\d(?=:)/g) || []).map(Number));
      T("H-2b [EXTINCTION] the earnings limit is for the newest year the Social Security wage base is held for, so one cannot be refreshed without the other", held === g.SS_EARNINGS_LIMIT().year, J([held, g.SS_EARNINGS_LIMIT()]));
      const boxes = QA("input").filter(x => x.placeholder === "e.g. 24,000"); await type(boxes[0], "20000"); const typed = say("[data-dc-later-pay-mydata]");
      T("H-3 …from what is typed, before it is saved: $20,000 is under the limit, and the warning goes", boxes.length === 1 && typed.length === 1 && /\$20,000 a year in 2027–2032/.test(typed[0]), J(typed));
      const b = await mine(PAY(60000), ROWS(JOB(2000, { endYear: 2029 }))), c = await mine(PAY(60000), ROWS(JOB(5000))), d = await mine(), e = await mine(PAY(20000), PUT(2500)), h = await mine(ROWS(JOB(5000))), f = await mine(PAY(60000), WHEN(2027, 2027));
      T("H-4 a job row to 2029: $36,000 while it runs, $60,000 after, and how to count a second job", /\$36,000 a year in 2027–2029, \$60,000 in 2030–2032/.test(b.counted) && /only makes up what Bo's job rows do not reach\. To count a second job on top of it, enter both as rows\./.test(b.counted), J(b));
      T("H-5 a job row for all of it: the salary adds nothing", /^ⓘ Bo's job rows already cover this salary in 2027–2032, so it adds nothing\./.test(c.rows) && !c.counted && !c.short, J(c));
      T("H-6 contributions and no pay entered: the money comes out of nothing, and where to fix it; with a job row, nothing to say", /^⚠ Bo puts in \$500 a month until 2033, but no pay is entered for 2027–2032\. The money is added to savings and comes out of nothing, so the plan reads too high\. Enter Bo's salary above\.$/.test(d.short) && !d.counted && !Object.keys(h).length, J([d, h]));
      T("H-7 more put in than earned: only the pay is used up", /\$30,000 a year, are more than Bo's pay in 2027–2032\. Only the pay is used up/.test(e.short) && !!e.counted && !e.ssa, J(e));
      T("H-8 a couple who stop together: no line, and no words under the box", !Object.keys(f).length && !say("[data-dc-later-pay-match]").length, J(f));
    }
  }
  if (ON("N")) {   // the notice: a plan saved before v6.74
    const notice = async p => { await open(p, LIVE(6700)); await flush(800); const o = {}; for (const n of ["my data", "roth", "monte carlo", "withdrawal"]) { await settle(n); o[n] = say("[data-dc-later-pay-notice]"); } return o; };
    const n1 = await notice(PAIR(PAY(60000), OLDP));
    T(`H-9 a plan saved before v6.74 is told ${POST ? "on My Data, Roth and Monte Carlo that the pay now counts, and to undo another way of allowing for it" : KD + " nothing"}`, POST ? ["my data", "roth", "monte carlo"].every(k => n1[k].length === 1 && /^⚠ New in v6\.74: Bo works on after Ann retires, and this plan now counts Bo's salary as income: \$60,000 a year in 2027–2032\. Bo's own contributions come out of it\./.test(n1[k][0]) && /lowering your spending or adding it as "Other" income, undo that/.test(n1[k][0])) && !n1.withdrawal.length : Object.values(n1).every(v => !v.length), J(n1));
    if (POST) {
      const n2 = await notice(PAIR(ROWS(JOB(5000)), OLDP)), n3 = await notice(PAIR(PAY(60000), WHEN(2027, 2027), OLDP)), n4 = await notice(PAIR(PAY(60000), NEWP)), n5 = await notice(PAIR(OLDP));
      T("H-10 …with the pay in a job row, that the contributions counted twice before; not a couple who stop together, a plan with no pay, or one saved since", n2["my data"].length === 1 && /contributions now come out of Bo's job pay in 2027–2032\. Earlier versions counted that money twice/.test(n2["my data"][0]) && [n3, n4, n5].every(n => Object.values(n).every(v => !v.length)), J([n2, n3, n4, n5]));
      await open(PAIR(PAY(60000), OLDP), LIVE(6700)); await tab("my data"); await click(QA("button").filter(b => /SAVE & APPLY/.test(b.textContent)).pop()); await flush(900); const o = {}; for (const n of ["my data", "roth", "monte carlo"]) { await settle(n); o[n] = say("[data-dc-later-pay-notice]").length; } const st = JSON.parse(window.localStorage.getItem(PX + K.portfolio));
      await mount(); await flush(800); await settle("monte carlo");
      T("H-11 Save & Apply ends it, now and on the next visit, and keeps the salary", J(o) === J({ "my data": 0, roth: 0, "monte carlo": 0 }) && st.laterPayV674 === true && st.salaryB === 60000 && !say("[data-dc-later-pay-notice]").length, J([o, st.laterPayV674, st.salaryB]));
      const marks = (SRC.match(/^\s*laterPayV674: true,/gm) || []).length; T("H-12 every way of making a plan writes the field: the example, Start Fresh, the guided setup, My Data", marks === 4, marks);
    }
  }
  if (ON("K") && POST) {   // the Income tab, and each tab's words
      let t; await open(PAIR(PAY(60000), NEWP, SS63), LIVE(6700)); t = await settle("income"); const cards = [...t.matchAll(/PHASE — ([A-Z ,—]+?)([A-Z][a-z]{2} \d{4})( – [A-Z][a-z]{2} \d{4}| onward)/g)].map(m => [m[1].trim(), m[2] + m[3]]);
      T("H-13 Income: each card to December 2032 says Bo is still working, and a card starts in January 2033", cards.length === (U675 ? 6 : 5) && cards.slice(0, 4).every(c => / — BO STILL WORKING$/.test(c[0])) && cards[3][1].endsWith("Dec 2032") && J(cards[4]) === J(["ALL INCOME ACTIVE", U675 ? "Jan 2033 – Jan 2033" : "Jan 2033 onward"]), J(cards));
      T("H-14 …the first counts $4,900: $400 of pension and $4,500 of the pay; the last does not count it, nor does the steady state", /INCOME \$4,900/.test(t) && (U675 ? /income is flowing \(Feb 2033\+\)/ : /and Bo has stopped work \(Jan 2033\+\)/).test(t) && /Bo's salary2027–2032/.test(t) && !/figures above count Bo's salary/.test(t) && !/other income streams still active then/.test(t), (t.match(/INCOME \$[\d,]+/g) || []).join(" "));
      // Ann claims in June 2032 and Bo stops at the start of 2030, so the gap outlasts the pay: 36 months at $1,800 and 29 at $6,300
      await open(PAIR(PAY(60000), NEWP, SS67, WHEN(2027, 2030), p => { p.incomeSources = { ...p.incomeSources, ssA: { ...p.incomeSources.ssA, plannedAge: 70, planned: 4100 } }; }), LIVE(6700)); t = await settle("income");
      T("H-15 …a gap before Social Security that outlasts the pay is priced in two parts, $247,500", /\$247,500/.test(t) && /\$1,800\/mo × 36 months, then \$6,300\/mo × 29 months from Bo's retirement/.test(t), (t.match(/PORTFOLIO DRAW DURING GAP.{0,160}/i) || [""])[0]);
      // each tab's words
      const SAY = "Bo works on after this projection starts, so Bo's salary counts as income: $60,000 a year in 2027–2032, with no raises. Bo's contributions, $500 a month, come out of it"; await open(PAIR(PAY(60000), NEWP, SS67), LIVE(6700)); const w = {}; for (const n of ["income", "withdrawal", "roth", "taxes", "monte carlo", "backtest", "what breaks"]) { t = await settle(n); w[n] = [say("[data-dc-later-pay]"), t]; }
      T("H-16 Income, Withdrawal, Roth, Taxes and Monte Carlo each say it once", ["income", "withdrawal", "roth", "taxes", "monte carlo"].every(n => w[n][0].length === 1 && w[n][0][0].startsWith(SAY)), J(Object.entries(w).map(([n, v]) => [n, v[0].length])));
      T("H-17 …Taxes names the pay in the year's list, Withdrawal in its Work column, Backtest and What Breaks among what they count", /Earned income \(Bo's salary, less pre-tax contributions\)/.test(w.taxes[1]) && /Other Income Streams, and Bo's salary\) separately/.test(w.withdrawal[1]) && ["backtest", "what breaks"].every(n => /and Bo's salary while Bo still works/.test(w[n][1])), J([/Earned income \([^)]*\)/.exec(w.taxes[1]), /and Bo's salary while/.test(w.backtest[1]), /and Bo's salary while/.test(w["what breaks"][1])]));
      const ai = p => { load(p); return g.aiPlanFacts(g.PORTFOLIO(), "Ann", "Bo", false); }, y = ai(PAIR(PAY(60000))), z = ai(PAIR(PAY(60000), WHEN(2027, 2027)));
      T("H-18 Ask AI is told that the salary counts, until when, and what comes out of it; not for a couple who stop together", /Bo works on after Ann retires, so the projections count Bo's salary as income from 2027 until Bo retires in 2033, with no raises and less Bo's contributions/.test(y) && !/works on after/.test(z) && /Bo \$60,000/.test(z), y.slice(-400));
      await open(TOGETHER, LIVE(6700)); await flush(500); await tab("my data"); if (tabNames().length < 20) await click(btn(/SHOW ALL TABS/)); let any = []; for (const n of tabNames()) { await tab(n); if (QA(ANY).length) any.push(n); }
      T("H-19 a couple who stop together sees none of it on any tab", !any.length, J(any));
  }
  if (ON("W") && POST) {
    if (!existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) console.log("    (W skipped: no prior build in this folder)");
    else { const err = [], dump = v => { const f = join(HERE, `.t137_${process.pid}_${v}.json`), r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { encoding: "utf8", timeout: 2400000 }), o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f); if (!o) err.push(v, (r.stderr || "").slice(0, 200)); return o; };
      const a = dump(VER), b = dump(C_PRIOR), v = s => String(s).replace(/v6\.(73|74)/g, "v6.xx"), names = a && b ? Object.keys(b) : [], off = names.filter(n => v(a[n]) !== v(b[n]));
      T(`W-1 a couple who stop together, with a salary and contributions entered for both: every tab reads as v6.73's (${names.length} tabs)`, !err.length && names.length > 22 && !off.length, err.join(" ") || off.map(n => { const x = v(a[n]), y = v(b[n]); let i = 0; while (x[i] === y[i]) i++; return `${n}: “${x.slice(Math.max(0, i - 60), i + 80)}” was “${y.slice(Math.max(0, i - 60), i + 80)}”`; }).join(" | ")); }
  }
  await unmount();
}

if (ON("I") && POST) {
  console.log("  I — the Field Manual and METHODOLOGY");
  const plain = String(g.DOCS_HTML()).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  T("I-1 the Field Manual says what counts, what comes out, what happens beside a job row, and what is not modeled; the v6.44 note no longer says pay is not modeled", /The pay of a spouse who retires later \(v6\.74\)\./.test(plain) && /B’s salary now counts as income until the year before B retires, at the same amount every year\./.test(plain) && /both kinds out of the cash, the pre-tax kind out of taxable income too, neither out of payroll tax\./.test(plain) && /the salary only makes up what the row does not reach/.test(plain) && /Not modeled: Social Security holding back part of B’s benefit/.test(plain) && !/The wages of a spouse who works on are not modeled/.test(plain));
  const md = ["..", "."].map(x => join(HERE, x, "METHODOLOGY.md")).find(existsSync), m = md ? readFileSync(md, "utf8").replace(/\s+/g, " ") : "";
  T("I-2 METHODOLOGY has its section, with the hand case and the sources, and no longer says B's wages are not modeled", /## The pay of a spouse who retires later \(v6\.74\)/.test(m) && /\$21,600/.test(m) && /\$4,590/.test(m) && /D-75/.test(m) && /3121\(v\)\(1\)\(A\)/.test(m) && /\$25,560/.test(m) && !/\*\*Spouse B's wages in the years between the two retirements are not modeled\*\*/.test(m) && !m.includes("{{"), md || "no METHODOLOGY.md here");
}

if (ON("P") && POST) {
  console.log("  P — the built page, in Chromium");
  const page = [join(HERE, "..", "index.html"), join(HERE, "index.html")].find(existsSync), py = join(HERE, "tools", "later_pay_page.py");
  // the folder holds one page, the newest build's: an older leg leaves it alone, and the newest always runs, so a missing or wrong page still fails there (as t128 does it)
  const MINE = VER === KNOWN_VERSIONS[KNOWN_VERSIONS.length - 1] || (page && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `));
  if (!MINE) console.log("    (P: the page in this run folder is a later build's; skipped on this leg)"); else {
  const r = page && existsSync(py) ? spawnSync("python3", [py, page], { encoding: "utf8", timeout: 900000 }) : { stdout: "" }; let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
  const w = o && o.at ? Object.entries(o.at) : [];
  T("P-1 the page is this version's, with no error on any tab at 1280, 390, 360 and 320 pixels", !!o && new RegExp(`DANGER CLOSE v6\\.${VER.slice(2)}`).test(o.footer || "") && w.length === 4 && w.every(([, x]) => x.tabs > 22 && !x.errors.length), J(o).slice(0, 600));
  T("P-2 no tab scrolls sideways, and each new line is inside the screen", w.length === 4 && w.every(([, x]) => !x.sideways.length && !x.outside.length && x.lines === (U675 ? 10 : 11)), J(w.map(([k, x]) => [k, x.lines, x.sideways, x.outside])));
  }
}

finished = true; console.log(`\nt137 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
