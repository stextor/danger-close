// t138 — v6.75: Social Security's limit on earnings before full retirement age. docs/SCOPE_D110_EARNINGS_LIMIT.md, FJ-1 to FJ-4 (a); D-110, D-109.
//   §A  by hand, to the dollar, in every engine: what is held back each year, and the raise at 67
//   §B  the rules one at a time: the year of turning 67, a late claim, two at work, a spouse's benefit on the worker's record, a joint row, self-employment, the survivor,
//       a claim before A retires, the Social Security cut, a first year under way, one person
//   §C  a marketplace plan: a benefit held back is not income
//   §D  the two held years of the limits
//   §F  EXTINCTION: a job that holds back every check makes a claim at 63 the same as a claim at 67, in every engine; every reader of the checks is known and reads the limit
//   §G  nothing else moves: every plan with nothing held back, the declarations that changed
//   §H  the rendered app: H My Data's lines; K the Income tab (D-109) and each tab's sentence; S the Social Security tab; U the figures "once every check has started"
//       W every tab of a plan with nothing held back, word for word against v6.74
//   §I  the Field Manual and METHODOLOGY
//   §P  the built page at four widths
// T138_SECTIONS is the negative controls' switch. usage: node t138_earnings_limit.mjs v675   (the v6.74 leg pins both faults)
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "674";           // the prior build — spelled so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2027-01-01, D-110 — flips at v6.75]", KD9 = "[KNOWN DEFECT 2027-01-01, D-109 — flips at v6.75]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T138_SECTIONS || process.env.T138_SECTIONS.split(",").includes(x));
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 900) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .01) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e, r0 = v => Math.round(v);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(138); Math.random = () => _src();   // before the app loads
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const engine = async v => { const m = await import(`./app_${v}.mjs`); return { ...m.__test, ...m.__g, ...m.__engines }; };
const g = await engine(VER), fx = await import("./tools/fixture/households.mjs");
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (p, x = X0, G = g, pre = "bull") => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x), incomeFromForm: true }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PORTFOLIO(); };
const withP = f => { const p = clone(P0); f(p); return p; }, and = (...f) => p => f.forEach(x => x(p));
const LIVE = a => [{ cat: "Other", label: "Living", amount: a, freq: "monthly", start: "2015-01", end: "2060-12", deductible: false, phase: "post" }];
const inp = (R, o = {}) => ({ retireYear: R, rothAmount: 0, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull", ...o });
// The couple: A, born June 2, 1962, retires at the start of 2027 and claims $3,200 a month at 67, in June 2029. B, born March 2, 1966, earns $60,000 a year until the start of 2033 and
// claims at 63, in March 2029: $1,500 a month, which is 75% of $2,000 at 67. A $0 row keeps the example's built-in work out
const FACT = { 62: .70, 63: .75, 64: .80, 65: .8667, 66: .9333, 67: 1, 68: 1.08, 69: 1.16, 70: 1.24 };
const SS = (pia, age) => ({ planned: Math.round(pia * FACT[age]), plannedAge: age, tableByAge: Object.fromEntries(Object.entries(FACT).map(([k, f]) => [k, Math.round(pia * f)])) });
const NONE = { label: "none", type: "rental", kind: "rental", monthly: 0, startYear: 2018, endYear: 2019, owner: "A", cola: false, tax: "ordinary" };
const JOB = (year, o = {}) => ({ label: "the job", kind: "work", owner: "B", monthly: year / 12, startYear: 2027, endYear: 2032, cola: true, tax: "ordinary", ...o });
const ROWS = (...r) => p => { p.incomeStreams = [NONE, ...r]; }, PAY = s => p => { p.salaryB = s; }, PUT = m => p => { p.contributions = { ...p.contributions, contribPreTaxB: m, spouseBMonthly: m }; };
const WHEN = (rA, rB, asOf = "2027-01-04") => p => { p.retireYear = rA; p.retireYearB = rB; p.asOf = asOf; }, BORN = (a, b) => p => { p.dobA = a; p.dobB = b; }, CLAIM = (a, b) => p => { p.incomeSources = { ...p.incomeSources, ...(a && { ssA: { ...p.incomeSources.ssA, ...a } }), ...(b && { ssB: { ...p.incomeSources.ssB, ...b } }) }; };
const PAIR = (...f) => withP(p => { p.nameA = "Ann"; p.nameB = "Bo"; p.homeMoveCash = 0; p.workMagi = 0; p.laterPayV674 = true; p.contributions = { ...p.contributions, contribPreTaxA: 0, contribRothA: 0, monthly401k: 0, contribPreTaxB: 0, contribRothB: 0, spouseBMonthly: 0, annualBonus: 0 };
  p.acaBridge = { ...(p.acaBridge || {}), premium: 0 }; and(BORN("1962-06-02", "1966-03-02"), WHEN(2027, 2033), ROWS(), PAY(60000), CLAIM(SS(3200, 67), SS(2000, 63)), ...f)(p); });
const planP = (over = {}, G = g) => { const tl = G.PLAN_TIMELINE(), P = G.PORTFOLIO(), R = over.R || tl.targetRetireYear, eA = tl.dobA.year + tl.lifeExpA, eB = tl.dobB.year + tl.lifeExpB;
  return { single: !!tl.single, asOfYr: tl.asOfYear, retireYr: R, horizonYr: tl.single ? eA : Math.max(eA, eB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB.year, deathYr1: tl.single ? Infinity : Math.min(eA, eB),
    ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ...G.spousalTopUpFields(tl), ...(G.ssLimitCut ? { ssLim: G.ssLimitCut(R) } : {}), ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month, pen: G.getPension(), penOwner: G.getPensionOwner(),
    stateRate: tl.stateTaxRate || 0, stateCode: P.stateCode || null, convTaxFunding: "taxable", taxableGainFrac: 0, ...G.acaPlanFields(P, tl), ...G.retireStartBalances(R), laterB: G.laterBContribSeries(R),
    ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB, survivor: tl.single ? "A" : eA >= eB ? "A" : "B", taxableInit: G.taxableInitAll(), homeMove: G.homeMoveAtRetirement(R), workMagi: G.workMagi(), livedMagi: G.livedMagiFor(inp(R)), taxYieldPct: 2, currentConv: 70000, spendByYr: G.rothSpendByYr(R), ...G.rothFirstYear(R), ...over }; };
const FIX = a => [{ key: "f", label: "", policy: { kind: "fixed", amount: a } }], MENU = [...FIX(0), { key: "g", label: "70", policy: { kind: "fixed", amount: 70000 } }, { key: "b12", label: "FILL12", policy: { kind: "fillBracket", rate: 12 } }, { key: "b22", label: "FILL22", policy: { kind: "fillBracket", rate: 22 } }, { key: "i", label: "IRMAA", policy: { kind: "irmaaCap" } }];
const tabs = (R, o = {}, G = g) => { const q = inp(R, o), W = G.withdrawalPlanSeries(q); return { D: G.computeWithdrawalPlan(q).schedule, B: G.computeTaxPlan({ ...q, ...W }).rows, C: G.computeIrmaaPlan({ ...q, ...W }).rows }; };
const see = (p, x = LIVE(6700), R = 2027, o) => { load(p, x); return tabs(R, o); };
const I = (load(P0), g.expectedInflation()), F = (y, from = 2027) => Math.pow(1 + I, y - from);   // a dollar of `from` in year y
// a person's Social Security for each year in today's dollars (D, the Withdrawal tab; B, the Taxes tab)
const paid = (rows, w, asOf = 2027) => Object.fromEntries(rows.map(r => [r.yr, r["ss" + w + "_y"] / F(r.yr, asOf)]));

// ── BY HAND, apart from the app: one person, in each year's own dollars, month by month as SSA does it ──
// `pay(y)` and the benefit `full` at 67 and `check` at the claim are in today's dollars unless the pay is fixed (`fixed`). Months count from 0 = January of year 0
const UNDER = { 2026: 24480, 2027: 25560 }, REACH = { 2026: 65160, 2027: 67920 };
const hand = ({ full, check, claim, fra, pay, fixed = false, asOf = 2027, to = 2036, cut = () => 1 }) => {
  const c = claim[0] * 12 + claim[1] - 1, f = fra[0] * 12 + fra[1] - 1, out = {}, held = {}; let credit = 0;
  for (let y = asOf; y <= Math.min(to, fra[0]); y++) {
    const P = pay(y) * (fixed ? 1 : F(y, asOf)), before = f - y * 12, over = y < fra[0] ? (P - UNDER[2027] * F(y)) / 2 : (P * before / 12 - REACH[2027] * F(y)) / 3;
    let left = Math.max(0, over); held[y] = 0;
    for (let m = y * 12; m < y * 12 + 12 && left > 1e-9; m++) { if (m < c || m >= f) continue; const k = Math.min(left, check * cut(y) * F(y, asOf)); left -= k; held[y] += k / F(y, asOf); credit++; }
  }
  const early = f - c, share = e => e <= 36 ? 1 - e / 180 : .8 - (e - 36) / 240, raised = credit ? Math.round(full * share(early - credit)) : check;
  for (let y = asOf; y <= to; y++) { let t = 0; for (let m = y * 12; m < y * 12 + 12; m++) t += m < c ? 0 : m < f ? check * cut(y) : raised * cut(y); out[y] = t - (held[y] || 0); }
  return { out, held, credit, raise: raised - check, total: Object.values(held).reduce((a, b) => a + b, 0) };
};
const BO = { full: 2000, check: 1500, claim: [2029, 3], fra: [2033, 3], pay: y => y < 2033 ? 60000 : 0, fixed: true };
const same = (got, want, e = .01) => Object.keys(want).every(y => near(got[y] || 0, want[y], e)), cents = o => J(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 100) / 100])));

if (!DUMP) console.log(`\nt138 — Social Security's limit on earnings (${VER})`);

if (ON("A")) {
  console.log("  A — by hand: B earns $60,000 and claims $1,500 a month at 63");
  const h = hand(BO), d = see(PAIR()), W0 = { 2029: 15000, 2030: 18000, 2031: 18000, 2032: 18000, 2033: 18000, 2034: 18000 }, W = POST ? h.out : W0;
  T("A-1 SETUP by hand: $58,101 is held back over 41 months of 2029–2032, so at 67 the check is $1,922 a month, as if claimed 7 months early", r0(h.total) === 58101 && h.credit === 41 && h.raise === 422 && J([2029, 2030, 2031, 2032, 2033, 2034].map(y => r0(h.out[y]))) === J([0, 2951, 3639, 4310, 22220, 23064]), J([h.total, h.credit, h.raise, h.out]));
  T(`A-2 Withdrawal: ${POST ? "B's checks each year, to the cent" : KD + " paid in full from March 2029, and never raised"}`, same(paid(d.D, "B"), W), cents(paid(d.D, "B")));
  T(`A-3 Taxes: the same${POST ? "" : " " + KD}`, same(paid(d.B, "B"), W), cents(paid(d.B, "B")));
  const c = d.C.filter(r => r.yr <= 2034 && r.yr !== 2029).map(r => [r.yr, r.magi - d.B.find(b => b.yr === r.yr).magi_y]), c29 = [PAIR(), PAIR(CLAIM(0, SS(2000, 67)))].map(p => see(p).C.find(r => r.yr === 2029).magi);
  T(`A-4 IRMAA's income is Taxes' in every year to 2034 but 2029, which it pays from January; there B's claim ${POST ? "adds nothing, as all of it is held back" : KD + " adds to it"}`, c.length === 7 && c.every(([, v]) => near(v, 0, 1)) && near(c29[0], c29[1]) === POST, J([c, c29]));
  // the Roth comparison: what the year needs from savings, against the same couple with B claiming $2,000 at 67, which nothing touches
  const need = p => { load(p, LIVE(12000)); return g.runRothStrategies(planP({ horizonYr: 2036 }), FIX(0))[0].spendByYr; }, n = need(PAIR()), m = need(PAIR(CLAIM(0, SS(2000, 67)))), B67 = y => y < 2033 ? 0 : y === 2033 ? 20000 : 24000, got = Object.fromEntries([2029, 2030, 2031, 2032, 2033, 2034].map(y => [y, (m[y].need - n[y].need) / F(y) + B67(y)]));
  T(`A-5 the Roth comparison: B's checks, from what each year needs${POST ? "" : " " + KD}`, same(got, Object.fromEntries(Object.keys(got).map(y => [y, W[y]])), .05), cents(got));
  T("A-6 nothing else of the couple's moves: A's $3,200 from June 2029 is paid in full", same(paid(d.D, "A"), { 2028: 0, 2029: 22400, 2030: 38400, 2033: 38400 }), cents(paid(d.D, "A")));
  if (POST) {
    load(PAIR()); const tl = g.PLAN_TIMELINE(), L = g.ssLimitFor(2027), q = g.ssLimitQuarters(L, tl, 40), y = {}; for (let i = 0; i < 40; i++) y[2027 + Math.floor(i / 4)] = (y[2027 + Math.floor(i / 4)] || 0) + 3 * q("B", i, null);
    const chg = Object.fromEntries([2028, 2029, 2030, 2031, 2032, 2033, 2034].map(v => [v, v < 2029 ? 0 : h.out[v] - W0[v]]));
    T("A-7 the Monte Carlos' quarters add up to the same years", same(y, chg, .05), cents(y));
    T("A-8 …and so do the whole years Backtest and the IRMAA tab use, from the first full one", [2030, 2031, 2032, 2033, 2034].every(v => near(g.ssLimitWholeYear(L, "B", v), chg[v])) && near(g.ssLimitWholeYear(L, "B", 2029), -18000), J([2029, 2030, 2033].map(v => g.ssLimitWholeYear(L, "B", v))));
  }
}

if (ON("B") && POST) {
  console.log("  B — the rules one at a time");
  const AB = (p, R = 2027, x) => { const r = see(p, x, R); return [paid(r.D, "A", +p.asOf.slice(0, 4)), paid(r.D, "B", +p.asOf.slice(0, 4)), r]; }, ZERO = { months: 0, monthsTop: 0, raise: 0, raiseTop: 0, total: 0, by: { A: 0, B: 0 } }, SAFE = l => l.on ? l : { on: false, who: [], A: ZERO, B: ZERO }, L = (R = 2027) => SAFE(g.ssLimitFor(R));
  // $150,000 to the end of 2034, born September 20, 1966
  const s = hand({ ...BO, claim: [2029, 9], fra: [2033, 9], pay: y => y < 2035 ? 150000 : 0 }), a = AB(PAIR(PAY(150000), BORN("1962-06-02", "1966-09-20"), WHEN(2027, 2035)));
  T("B-1 the year of turning 67: $1 for every $3 over the higher limit, counting the eight months before; nothing after, though the pay goes on two years", same(a[1], s.out) && s.held[2033] > 5000 && s.held[2033] < 8000 && near(a[1][2034], (1500 + s.raise) * 12), J([cents(s.held), cents(a[1])]));
  const s2 = hand({ ...BO, claim: [2029, 9], fra: [2033, 9], pay: y => y < 2035 ? 500000 : 0 }), a2 = AB(PAIR(PAY(500000), BORN("1962-06-02", "1966-09-20"), WHEN(2027, 2035)));
  T("B-1b …on $500,000 all eight checks before 67 go, and the four from September are paid whole, at $2,000", same(a2[1], s2.out) && near(a2[1][2033], 8000) && near(a2[1][2032], 0), J([cents(s2.held), cents(a2[1])]));
  const n = hand({ ...BO, claim: [2029, 11], fra: [2033, 11] }), b = AB(PAIR(BORN("1962-06-02", "1966-11-20")));
  T("B-2 a claim in November: the two checks of that year, and what is left over is not carried into the next", n.held[2029] === 3000 && same(b[1], n.out), J([cents(n.held), cents(b[1])]));
  // two people at work: A, born January 2, 1965, claims $2,240 at 62 and earns $45,000 a year, rising; B earns $70,000
  const YOUNG = and(BORN("1965-01-02", "1966-03-02"), CLAIM(SS(3200, 62))), hA = hand({ full: 3200, check: 2240, claim: [2027, 1], fra: [2032, 1], pay: y => y < 2032 ? 45000 : 0 }), hB = hand({ ...BO, pay: y => y < 2033 ? 70000 : 0 }), c = AB(PAIR(YOUNG, PAY(70000), ROWS(JOB(45000, { owner: "A", endYear: 2031 }))));
  T("B-3 two people at work: each one's pay holds back that one's own checks, and each is raised", near(hA.held[2028], 9720) && same(c[0], hA.out) && same(c[1], hB.out), J([cents(c[0]), cents(hA.out), cents(c[1]), cents(hB.out)]));
  // B, born March 2, 1964, has no record: $1,120 a month on A's at 63, from March 2027. A earns $60,000, rising: $17,220 a year is held back
  const ON_A = and(BORN("1965-01-02", "1964-03-02"), CLAIM(SS(3200, 62), { planned: 0, plannedAge: 63, tableByAge: {} }), PAY(0), WHEN(2027, 2027)), d = AB(PAIR(ON_A, ROWS(JOB(60000, { owner: "A", endYear: 2031 })))), top = g.spousalTopUp("B"), LD = L();
  T("B-4 a spouse paid on the worker's record loses a share: $3,360 a month between them, two thirds A's", near(top.monthly, 1120) && near(d[0][2027], 26880 - 4480 - 12740 * 2 / 3) && near(d[1][2027], 11200 - 12740 / 3) && [2028, 2029, 2030].every(y => near(d[0][y], 26880 - 11480) && near(d[1][y], 13440 - 5740)) && near(d[0][2031] + d[1][2031], 26880 + 2 * 1120 + 10 * (1120 + LD.B.raiseTop) - 17220), J([top, cents(d[0]), cents(d[1])]));
  T("B-5 …and both are raised at 67: A's own for 30 months of 60, $2,667; B's for 24 of 48, $1,333", LD.A.months === 30 && LD.A.raise === 427 && LD.B.monthsTop === 24 && LD.B.raiseTop === 213 && near(d[0][2033], 2667 * 12) && near(d[1][2033], 1333 * 12), J([LD.A.months, LD.A.raise, LD.B.monthsTop, LD.B.raiseTop, d[0][2033], d[1][2033]]));
  const e = AB(PAIR(ON_A, ROWS(JOB(60000, { owner: "B", endYear: 2030 }))));
  T("B-6 the other way round, the spouse's own job holds back the spouse's benefit and not the worker's: all 46 checks to the end of 2030, so $1,578 a month from 67", [2027, 2028, 2031, 2033].every(y => near(e[0][y], 26880)) && [2027, 2028, 2029, 2030].every(y => near(e[1][y], 0)) && near(e[1][2033], 1578 * 12), J([cents(e[0]), cents(e[1])]));
  const held = (...f) => { load(PAIR(YOUNG, PAY(0), WHEN(2027, 2027), ...f)); const l = L(); return l.on ? [l.A.by.A, l.B.by.B].map(r0) : [0, 0]; }, j = held(ROWS(JOB(60000, { owner: "joint", endYear: 2031 })));
  T("B-7 a joint job row is half each: $30,000, so $2,220 a year of each one's", j[0] === 5 * 2220 && j[1] === 3 * 2220, J(j));
  T("B-8 a self-employed person's profit counts as pay does; rent, an annuity and the pension do not", J(held(ROWS(JOB(60000, { owner: "A", selfEmployed: true })))) === J(held(ROWS(JOB(60000, { owner: "A" })))) && held(ROWS(JOB(60000, { owner: "A" })))[0] > 50000 && J(held(ROWS(JOB(60000, { owner: "A", kind: "rental", type: "rental" }), JOB(60000, { owner: "B", kind: "annuity", type: "annuity" })))) === "[0,0]", J(held(ROWS(JOB(60000, { owner: "A", selfEmployed: true })))));
  const k = [PAIR(), PAIR(PUT(2000))].map(p => { load(p); return L().B.by.B; });
  T("B-9 what B puts into a 401(k) does not lower the pay Social Security counts", k[0] === k[1] && k[0] > 58000, J(k));
  // A dies at 68, in 2030. B keeps A's $3,200 and goes on earning $60,000 to the end of 2032
  const sv = AB(PAIR(p => { p.lifeExpA = 68; })), x = y => (60000 / F(y) - 25560) / 2;
  T("B-10 a survivor who works has it taken from the check the survivor keeps", [2031, 2032].every(y => near(sv[0][y] + sv[1][y], 38400 - x(y), .05)) && near(sv[0][2034] + sv[1][2034], 38400), J([cents(sv[0]), cents(sv[1]), x(2031)]));
  // A claims at 62 in January 2027 on a $120,000 salary and retires at the start of 2029
  const pr = PAIR(YOUNG, PAY(0), WHEN(2029, 2029), p => { p.salaryA = 120000; }), v = AB(pr, 2029), P = L(2029), full = Math.round(3200 * (1 - 36 / 180)) - 2240;
  T("B-11 [FJ-4 (a)] checks held back before A retires raise A's at 67: 24 months of 60, $320 a month", P.A.months === 24 && P.A.raise === full && full === 320 && near(v[0][2029], 26880) && near(v[0][2032], 2560 * 12), J([P.A.months, P.A.raise, cents(v[0])]));
  // the Social Security cut scenario: 78% from 2031
  // the Social Security cut from 2031: the Roth comparison, the Monte Carlo and the grid make it; the Withdrawal tab from v6.76
  const cut = y => y >= 2031 ? .78 : 1, hc = hand({ ...BO, cut }), CUT = f => { g.setSSCut({ on: true, year: 2031, pct: .78 }); const v = f(); g.setSSCut({ on: false }); return v; };
  const w = CUT(() => AB(PAIR())), lc = (load(PAIR()), SAFE(CUT(() => g.ssLimitCut(2027)))), kept = Object.fromEntries([2030, 2031, 2032].map(y => [y, 18000 * cut(y) - hc.held[y]])), got = Object.fromEntries([2030, 2031, 2032].map(y => [y, (18000 + g.ssLimitYear(lc, "B", y)) * cut(y)]));
  const need = (p, on) => { load(p, LIVE(12000)); const f = () => g.runRothStrategies(planP({ horizonYr: 2034, ssLim: g.ssLimitCut(2027) }), FIX(0))[0].spendByYr; return on ? CUT(f) : f(); }, n1 = need(PAIR(), 1), n2 = need(PAIR(CLAIM(0, SS(2000, 67))), 1);
  T("B-12 where the Social Security cut applies, the same dollars come out of smaller checks, so more of them: 45, and a check raised as if claimed 3 months early; " + (["v676"].includes(VER) ? "from v6.76 (D-111) the Withdrawal tab makes the cut too" : "a tab that keeps scheduled benefits is as before"), hc.credit === 45 && lc.B.months === 45 && lc.B.raise === hc.raise && hc.raise === 467 && same(got, kept) && [2030, 2031, 2032].every(y => near((n2[y].need - n1[y].need) / F(y), kept[y], .05)) && same(w[1], ["v676"].includes(VER) ? hc.out : hand(BO).out), J([hc.credit, hc.raise, lc.B.months, cents(got), cents(kept), cents(w[1])]));
  // dated July 10 of 2029, A retired since 2027: $40,000 holds back $7,220 less the limit's growth, which the checks from March pay first
  const late = PAIR(PAY(40000), WHEN(2027, 2033, "2029-07-10")), ov = (40000 - 25560 * F(2029)) / 2, lt = AB(late, 2027);
  T("B-13 dated July 10 of 2029: the checks from March cover it first, so only the last of it comes out of July's", ov > 6000 && ov < 7500 && near(lt[1][2029], 9000 - (ov - 6000), .05), J([ov, cents(lt[1])]));
  load(PAIR(YOUNG, PAY(0), p => { p.single = true; }, ROWS(JOB(45000, { owner: "A", endYear: 2031 })))); const o1 = L();
  T("B-14 one person: the same as A's in a couple", o1.who.length === 1 && near(o1.A.total, hA.total) && o1.A.raise === hA.raise, J([o1.A.total, hA.total]));
  const first = PAIR(BORN("1962-06-02", "1966-03-01"), PAY(200000)), fb = AB(first), Lf = L();
  T("B-16 born on March 1, B reaches 67 in February (20 CFR 404.102): the check rises that month, to what a claim one month early would have brought: 46 of 47 were held back", Lf.B.fraYm === 2033 * 12 + 1 && Lf.B.months === 46 && near(fb[1][2033], 1500 + 11 * (1500 + Lf.B.raise)) && Lf.B.raise === Math.round(1500 * (1 - 5 / 900) / (.8 - 11 * 5 / 1200)) - 1500, J([Lf.B.fraYm - 2033 * 12, Lf.B.months, Lf.B.raise, fb[1][2033]]));
  const quiet = [["$25,000 a year", PAIR(PAY(25000))], ["a claim at 67", PAIR(CLAIM(0, SS(2000, 67)))], ["a claim at 70", PAIR(CLAIM(0, SS(2000, 70)))], ["retired together", PAIR(WHEN(2027, 2027))]].map(([nm, p]) => { load(p); const l = L(); return [nm, l.on ? l.A.total + l.B.total + l.A.raise + l.B.raise : 0, g.ssLimitSay(2027)]; });
  T("B-15 nothing is held back, raised or said for $25,000 a year, a claim at 67 or 70, or a couple who stop together", quiet.every(q => q[1] === 0 && q[2] === ""), J(quiet));
}

if (ON("C")) {
  console.log("  C — a marketplace plan");
  // retired at 62 and 61 on a $2,200 marketplace premium; A has a $60,000 job to the end of 2031 and claims at 62
  const MK = PAIR(BORN("1965-01-02", "1966-03-02"), WHEN(2027, 2027), PAY(0), CLAIM(SS(3200, 62), SS(2000, 67)), ROWS(JOB(60000, { owner: "A", endYear: 2031 })), p => { p.acaBridge = { premium: 2200, size: 2, hold: false }; });
  load(MK, LIVE(5200)); const y = g.acaYearsFor(2027, inp(2027))[0];
  T(`C-1 the income the 2027 credit is worked out on ${POST ? "leaves out the $17,220 held back: $74,880, under the $86,560 line, and a credit of $18,747" : KD + " counts checks that do not arrive: $92,100, over the $86,560 line, and no credit"}`, r0(y.line) === 86560 && (POST ? r0(y.counted) === 74880 && r0(y.credit) === 18747 : r0(y.counted) === 92100 && !y.credit), J(y));
}

if (ON("D") && POST) {
  console.log("  D — the limits held");
  T("D-1 SSA's figures: $24,480 and $65,160 for 2026, $25,560 and $67,920 for 2027; a later year's is 2027's grown at the plan's inflation", J(g.SS_EARNINGS_LIMITS()) === J({ 2026: { under: 24480, reaching: 65160 }, 2027: { under: 25560, reaching: 67920 } }) && g.ssEarningsLimitAt(2026, "under") === 24480 && near(g.ssEarningsLimitAt(2030, "reaching"), 67920 * F(2030)), J(g.SS_EARNINGS_LIMITS()));
  const held = Math.max(...(SRC.match(/const WAGE_BASE_TABLES = \{([^}]*)\}/)[1].match(/\b20\d\d(?=:)/g) || []).map(Number));
  T("D-2 [EXTINCTION] they are held for the same newest year as the Social Security wage base, so one cannot be refreshed without the other", held === Math.max(...Object.keys(g.SS_EARNINGS_LIMITS()).map(Number)), held);
}

const AST = s => { const { Parser } = require("acorn"); return Parser.extend(require("acorn-jsx")()).parse(s, { ecmaVersion: 2022, sourceType: "module" }); };
if (ON("F")) {
  console.log("  F — EXTINCTION");
  // $200,000 a year holds back every one of B's 48 checks from January 2029 (born January 2, 1966), so a claim at 63 comes to what a claim at 67 does
  const FULL = (pay, age, ...f) => PAIR(BORN("1962-06-02", "1966-01-02"), PAY(pay), CLAIM(0, SS(2000, age)), ...f), YOUNG = and(BORN("1965-01-02", "1966-01-02"), CLAIM(SS(3200, 67)));
  const CASES = [["the couple", 200000, 7500, []], ["A dies at 68, B at work", 200000, 7500, [p => { p.lifeExpA = 68; }]], ["A with a job too", 150000, 7500, [YOUNG, ROWS(JOB(30000, { owner: "A", endYear: 2030 }))]], ["A on a marketplace plan", 140000, 6000, [YOUNG, p => { p.acaBridge = { premium: 2200, size: 2, hold: false }; }]], ["retired in 2029, a year earlier and later", 200000, 7500, [WHEN(2030, 2033)]]];
  const every = (p, a) => { const o = {}; for (const pre of ["bull", "bear"]) { load(p, LIVE(a), g, pre); const R = g.PLAN_TIMELINE().targetRetireYear; for (const r of R > 2028 ? [R - 1, R, R + 1] : [R]) { const q = inp(r, { rothAmount: 70000, scenarioPreset: pre }), S = g.mcIncomeTaxSchedule(r, q), k = pre + r; const t = tabs(r, { rothAmount: 70000, scenarioPreset: pre }); o["withdrawal " + k] = t.D; o["taxes " + k] = t.B; o["IRMAA " + k] = t.C; o["the tax the Monte Carlo pays " + k] = S;
      o["what breaks' tax " + k] = g.whatBreaksAnnualTax(r, r + 25, q); _src = mulberry(5); o["six years " + k] = g.runMonteCarlo(r, 150, { taxSchedule: S }); o["thirty " + k] = [{}, { deathYearA: 2030 }, { deathYearA: 2031, contribRate: 1.19 }].map(m => g.runExtendedMC(r, 30, 150, { mortality: true, ltcShocks: true, rng: mulberry(6), taxSchedule: S, ...m })); } }
    load(p, LIVE(a)); o.roth = g.runRothStrategies(planP({ taxableGainFrac: .3 }), MENU); o.withheld = g.runRothStrategies(planP({ convTaxFunding: "withhold" }), MENU); return o; };
  // (random lifetimes are left out: should B die before claiming, A is paid B's planned check, which is a different amount for the two ages)
  // figures that only restate the claim itself, or a running total's last digits, are not compared: numbers agree to a millionth of a dollar
  const drop = new Set(["ssBYr", "ssBMo"]), diff = (x, y, at = "") => { if (typeof x === "number" && typeof y === "number") return x === y || (Number.isNaN(x) && Number.isNaN(y)) || Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(x)) ? null : `${at} ${x} ≠ ${y}`; if (!x || !y || typeof x !== "object" || typeof y !== "object") return x === y ? null : `${at} ${x} ≠ ${y}`; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { if (drop.has(k)) continue; const d = diff(x[k], y[k], `${at}.${k}`); if (d) return d; } return null; };
  const off = []; let n = 0; for (const [nm, pay, a, f] of CASES) { const x = every(FULL(pay, 63, ...f), a), y = every(FULL(pay, 67, ...f), a); for (const k of Object.keys(x)) { n++; const d = diff(x[k], y[k]); if (d) off.push(`${nm}, ${k}: ${d}`); } }
  T(`F-1 [EXTINCTION] with every check before 67 held back, a claim at 63 comes to what a claim at 67 does, in each of ${n} results of every engine on ${CASES.length} couples${POST ? "" : " " + KD + " none does"}`, POST ? !off.length : off.length > n / 2, `${off.length}: ${off.slice(0, 4).join(" | ")}`);
  if (POST) {
    // every declaration that reads a benefit, and how many times each reads the limit, so a new reader is looked at
    const got = {}, READ = ["getSSA", "getSSB"], LIM = ["ssLimitFor", "ssLimitCut", "ssRaiseSteady", "ssRaiseOwn", "ssRaiseYear", "ssLimitSay", "ssLimitQuarters", "ssLimitYear", "ssLimitWholeYear"];
    for (const st of AST(SRC).body) { const d = st.declaration || st, k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || d.type; (function w(x) { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(w); if (x.type === "CallExpression" && (READ.includes(x.callee.name) || LIM.includes(x.callee.name))) { got[k] = got[k] || [0, 0]; got[k][READ.includes(x.callee.name) ? 0 : 1]++; } for (const q of Object.keys(x)) if (!["loc", "start", "end"].includes(q)) w(x[q]); })(d); }
    const WANT = F2WANT();
    T(`F-2 [EXTINCTION] every reader of a Social Security benefit is one of these ${Object.keys(WANT).length}, and how often each reads the benefits and the limit is known`, J(Object.entries(got).sort()) === J(Object.entries(WANT).sort()), J(got));
  }
}
function F2WANT() { return { allChecksYear: [0, 1], runMonteCarlo: [4, 2], runExtendedMC: [4, 2], runRothStrategies: [0, 1], computeIrmaaPlan: [2, 2], computeWithdrawalPlan: [2, 2], computeTaxPlan: [2, 2], DangerCloseMain: [32, 38], spousalTopUp: [2, 0], ssLimitFor: [2, 0], ssLimitCut: [0, 1], ssLimitWholeYear: [0, 2], ssRaiseOwn: [0, 1], ssRaiseSteady: [0, 1], ssRaiseYear: [0, 1], ssLimitSay: [0, 1], MyDataEditor: [2, 0], ...(["v676"].includes(VER) ? { DangerCloseMain: [24, 33], ssSteady: [2, 1] } : {}) }; }   // v6.76 (D-111): Grade, Ranking and the Dashboard read one helper for the checks once everything has started; an array, so the next registration widens it

if (ON("G") && POST) {
  console.log("  G — nothing else moves");
  if (!existsSync(join(HERE, `app_${C_PRIOR}.jsx`))) console.log("    (G skipped: no prior build in this folder)");
  else {
    const h = await engine(C_PRIOR), bad = [], HH = [["the example", P0], ["one person", withP(p => { p.single = true; })], ["the example, B five years longer", withP(p => { p.retireYearB = p.retireYear + 5; p.contributions = { ...p.contributions, contribPreTaxB: 2000, spouseBMonthly: 2000 }; })]];
    for (const k of Object.keys(fx.HOUSEHOLDS)) { load(P0); HH.push([k, fx.build(g, k)]); }
    HH.push(["$25,000 of pay", PAIR(PAY(25000))], ["$60,000, a claim at 67", PAIR(CLAIM(0, SS(2000, 67)))], ["$200,000, a claim at 70", PAIR(PAY(200000), CLAIM(0, SS(2000, 70)))], ["claims at 62 and 63, no work", PAIR(PAY(0), BORN("1965-01-02", "1966-03-02"), CLAIM(SS(3200, 62)))], ["a spouse's benefit, no work", PAIR(PAY(0), CLAIM(0, { planned: 0, plannedAge: 63, tableByAge: {} }))], ["pay that stops before the claim", PAIR(WHEN(2027, 2029))], ["rent and an annuity", PAIR(PAY(0), ROWS(JOB(60000, { kind: "rental", type: "rental" }), JOB(40000, { kind: "annuity", type: "annuity" })))]);
    const engines = G => { const R = G.PLAN_TIMELINE().targetRetireYear, o = {}; for (const pre of ["bull", "bear"]) { G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); const q = { rothAmount: 70000, scenarioPreset: pre }; o["tabs " + pre] = [tabs(R, q, G), G.mcIncomeTaxSchedule(R, inp(R, q)), G.whatBreaksAnnualTax(R, R + 25, inp(R)), G.rothYearTable(inp(R, q)), G.acaYearsFor(R, inp(R))]; }
      o.roth = [planP({}, G), planP({ convTaxFunding: "withhold", taxableGainFrac: .4 }, G)].map(P => G.runRothStrategies(P, MENU)); _src = mulberry(20270101); o.six = G.runMonteCarlo(R, 150, {}); o.thirty = G.runExtendedMC(R, 30, 150, { ltcShocks: true, mortality: true, rng: mulberry(3) }); o.steady = G.allChecksYear ? G.allChecksYear() : 0; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, J(v)])); };
    for (const [nm, p] of HH) { const r = [h, g].map(G => { load(p, X0, G); return engines(G); }), d = Object.keys(r[0]).filter(k => r[0][k] !== r[1][k]); if (d.length) bad.push(`${nm}: ${d}`); }
    T(`G-1 every engine reads v6.74's figures to the bit on ${HH.length} plans with nothing to hold back`, !bad.length && HH.length > 25, bad.join(" | "));
    const clean = x => Array.isArray(x) ? x.map(clean) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : clean(v)])) : typeof x === "string" ? x.replace(/v6\.(74|75)\b/g, "v6.xx") : x;
    const tops = s => { const m = new Map(); for (const st of AST(s).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; while (m.has(k)) k += "'"; m.set(k, J(clean(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort(), [NEW, CHANGED] = G2LIST();
    T(`G-2 of ${A.size} top-level declarations ${NEW.length} are new and ${CHANGED.length} changed`, J(moved) === J([...NEW, ...CHANGED].sort()) && NEW.every(k => !B.has(k)) && CHANGED.every(k => B.has(k)), J([moved.filter(k => !B.has(k)), moved.filter(k => B.has(k))]));
  }
}
function G2LIST() { return [["SS_EARNINGS_LIMITS", "_NO_LIMIT", "_ssOwnPaid", "_ssTopPaid", "ssEarnedIn", "ssEarningsLimitAt", "ssHeldIn", "ssHeldYears", "ssLimitCut", "ssLimitFor", "ssLimitMonth", "ssLimitQuarters", "ssLimitSay", "ssLimitTyped", "ssLimitWholeYear", "ssLimitYear", "ssLimitYears", "ssRaiseOwn", "ssRaiseSteady", "ssRaiseYear"],
  ["DOCS_HTML", "DangerCloseMain", "MyDataEditor", "SS_EARNINGS_LIMIT", "allChecksYear", "computeIrmaaPlan", "computeTaxPlan", "computeWithdrawalPlan", "runExtendedMC", "runMonteCarlo", "runRothStrategies"]]; }

if (["H", "K", "S", "U", "W"].some(ON) || DUMP) {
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
  const mount = async () => { await unmount(); _src = mulberry(20270101); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = LIVE(6700)) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); await mount(); };
  const QA = s => [...BD().querySelectorAll(s)], btn = re => QA("button").find(b => re.test(b.textContent || "")), say = s => QA(s).map(e => e.textContent.replace(/\s+/g, " ").trim());
  const text = (e = BD()) => { const w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
  const tabNames = () => QA("button.tab").map(b => b.textContent.trim().toLowerCase());
  const tab = async n => { if (!tabNames().includes(n)) await click(btn(/SHOW ALL TABS/)); await click(QA("button.tab").find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); return text(); };
  const settle = async n => { let a = await tab(n), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  if (DUMP) { const o = {}; for (const [k, p, x] of [["", PAIR(PAY(25000), PUT(500)), [...LIVE(6700), { cat: "Loans", label: "Car Payment", amount: 391.5, freq: "monthly", start: "2024-05", end: "2034-04", deductible: false, phase: "post" }]], ["the example, ", P0, X0]]) { await open(p, x); await flush(2500); if (tabNames().length < 20) await click(btn(/SHOW ALL TABS/)); for (const n of tabNames()) if (!/^(docs|skins)$/.test(n)) { await settle(n); o[k + n] = text(); } } writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }
  const near2 = (t, re) => (t.match(re) || [""])[0];
  const SAYS = "Bo claims Social Security before 67 and still works, so $58,101 of Bo's benefits is held back in 2029–2032. From Mar 2033 it is $422 a month higher, to make up for the months held back. (Social Security's limit on earnings; today's dollars.)";
  if (ON("H")) {
    const mine = async (...f) => { await open(PAIR(...f)); await tab("my data"); return [say("[data-dc-ss-limit-mydata]"), say('[data-dc-later-pay-mydata="ssa"]')]; };
    const a = await mine(), boxes = () => QA("input").filter(x => x.placeholder === "e.g. 24,000");
    T(`H-1 My Data ${POST ? "says that Social Security would hold some back, pays it back from 67, and that every projection does both" : KD + " says the projections do not hold it back"}`, POST ? a[0].length === 1 && a[0][0] === "ⓘ Bo plans to claim Social Security at 63, in 2029, and earns $60,000 that year. Before 67, Social Security holds back $1 for every $2 earned over $25,560 (the 2027 limit), then pays a higher check from 67 to make up for it. Every projection does both." && !a[1].length : !a[0].length && /The projections do not hold it back/.test(a[1][0]), J(a));
    if (POST) {
      await type(boxes()[0], "26000"); const typed = say("[data-dc-ss-limit-mydata]");
      const A62 = await mine(BORN("1965-01-02", "1966-03-02"), CLAIM(SS(3200, 62)), PAY(0), WHEN(2027, 2027), ROWS(JOB(45000, { owner: "A", endYear: 2031 }))), both = await mine(BORN("1965-01-02", "1966-03-02"), CLAIM(SS(3200, 62)), ROWS(JOB(45000, { owner: "A", endYear: 2031 }))), pre = await mine(BORN("1965-01-02", "1966-03-02"), CLAIM(SS(3200, 62)), PAY(0), WHEN(2029, 2029), p => { p.salaryA = 120000; }), one = await mine(p => { p.single = true; p.nameA = ""; }, BORN("1965-01-02", "1966-03-02"), CLAIM(SS(3200, 62)), PAY(0), ROWS(JOB(45000, { owner: "A", endYear: 2031 }))), none = await mine(CLAIM(0, SS(2000, 67)));
      T("H-2 …from what is typed, before it is saved: $26,000 is under 2029's limit, and the line goes", boxes().length === 1 && !typed.length, J(typed));
      T("H-3 …for spouse A's job, for both, and for a salary earned before retiring; not for a claim at 67", /^ⓘ Ann plans to claim Social Security at 62, in 2027, and earns \$45,000 that year\./.test(A62[0][0]) && A62[0].length === 1 && both[0].length === 2 && /^ⓘ Ann plans .* earns \$120,000 that year\./.test(pre[0][0]) && !none[0].length, J([A62[0], both[0].length, pre[0], none[0]]));
      T("H-4 …and for one person, once", one[0].length === 1 && /^ⓘ Spouse A plans to claim Social Security at 62, in 2027, and earns \$45,000 that year\./.test(one[0][0]), J(one[0]));
    }
  }
  if (ON("K")) {
    await open(PAIR()); let t = await settle("income"); const list = near2(t, /FIXED INCOME SOURCES.{0,420}/i);
    T(`K-1 Income, spouse B's row in the list: ${POST ? "the month and the planned age, as spouse A's" : KD9 + " “At retirement”, whatever date B claims"}`, /Ann Social SecurityJun 2029 \(planned age 67\)/.test(list) && (POST ? /Bo Social SecurityMar 2029 \(planned age 63\); \$1,500\/mo until Mar 2033\$1,922\/mo/.test(list) : /Bo Social SecurityAt retirement\$1,500\/mo/.test(list)), list);
    if (POST) {
      const rows = []; (function w(x) { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(w); if (x.type === "ObjectExpression") { const q = Object.fromEntries(x.properties.filter(v => v.key).map(v => [v.key.name, SRC.slice(v.value.start, v.value.end)])); if (q.label && q.start && /Social Security/.test(q.label)) rows.push(q.start); } for (const q of Object.keys(x)) if (!["loc", "start", "end"].includes(q)) w(x[q]); })(AST(SRC));
      T("K-2 [EXTINCTION] both Social Security rows take their start from one function of the claim date, and neither is a fixed phrase", J(rows.filter(v => !/_cutYM/.test(v)).sort()) === J(['_ssStart("A")', '_ssStart("B")']) && rows.length <= 2 + ["v676"].includes(VER), J(rows));   // v6.76: and the row that takes the Social Security cut off, which starts when the cut does
      T("K-3 …the timeline gives what is held back, and the month B's check rises", /Mar 2029Bo Social Security\$1,500\/mo \(planned age 63\); \$58,101 held back for work in 2029–2032/.test(t) && /Mar 2033Bo SS rises \(age 67\)\$422\/mo more, for the months held back/.test(t), near2(t, /Mar 2029Bo.{0,160}/) + " … " + near2(t, /Mar 2033Bo.{0,100}/));
      const cards = [...t.matchAll(/PHASE — ([A-Z ,—]+?)([A-Z][a-z]{2} \d{4})( – [A-Z][a-z]{2} \d{4}| onward).*?INCOME \$([\d,]+)/g)].map(m => [m[2] + m[3], +m[4].replace(/,/g, "")]);
      T("K-4 …each card counts what is paid: $1,500 a month less what is held back, and $1,922 from March 2033", cards.length === 6 && cards[5][0] === "Mar 2033 onward" && cards[5][1] - cards[4][1] === 422 && /Social Security holds back \$1,500 a month of this on average, for work before 67/.test(t), J(cards));
      T("K-5 …the total once everything has started counts the raise", /TOTAL \(all flowing, today's dollars\)\$5,466\/mo/.test(t), near2(t, /TOTAL \(all flowing.{0,60}/));
      const w = {}; for (const n of ["withdrawal", "roth", "taxes", "monte carlo", "income", "ss"]) { await settle(n); w[n] = say("[data-dc-ss-limit]"); }
      T("K-6 Withdrawal, Roth, Taxes, Monte Carlo, Income and Social Security each say it once, with the hand figures", ["withdrawal", "roth", "taxes", "monte carlo", "income"].every(n => w[n].length === 1 && w[n][0] === SAYS) && w.ss.length === 1 && w.ss[0] === `At the claim ages on the sliders: ${SAYS} The figures on this tab count both.`, J(w));
      const sent = []; window.fetch = globalThis.fetch = async (u, i) => { sent.push(String((i && i.body) || "")); return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ content: [{ type: "text", text: "ok" }] }), text: async () => "{}" }; };
      await unmount(); window.localStorage.setItem(PX + "danger_close:api_key_v1", "sk-ant-T138-00000000"); await mount(); await tab("ask ai"); const ta = QA("textarea.ai-in")[0], put = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
      for (let i = 0; i < 20 && ta && !sent.length; i++) { await act(async () => { put.call(ta, "What does my job do?"); ta.dispatchEvent(new window.Event("input", { bubbles: true })); }); await flush(60); const b = QA("button.ai-btn").find(v => !/attach|clear/i.test(v.textContent || "")); if (b && !b.disabled) await click(b); await flush(400); }
      T("K-9 Ask AI is told it in the same words", sent.length > 0 && sent[0].includes(SAYS), `${sent.length} ${near2(sent[0] || "", /Income in retirement.{0,400}/)}`);
      await settle("stress"); const st = say("[data-dc-stress-survivor-income]");
      load(PAIR()); const q = g.ssLimitFor(2027), hit = (60000 / F(2032) - 25560) / 2;
      T("K-7 Stress, A dying at 70 in 2032: B's income is A's $3,200 less what B's work holds back that year", st.length === 1 && st[0].includes(`Social Security $${Math.round(3200 - hit / 12).toLocaleString()}/mo (the larger of the two benefits, less what is held back for Bo's work that year)`), J(st));
      const seen = async p => { await open(p); const out = []; if (tabNames().length < 20) await click(btn(/SHOW ALL TABS/)); for (const n of tabNames()) { const x = await tab(n); if (QA("[data-dc-ss-limit],[data-dc-ss-limit-card],[data-dc-ss-limit-mydata]").length) out.push(n); else if (!/^(docs|verify)$/.test(n) && /held back for (work|the months)|holds back \$/.test(x)) out.push("words on " + n); } return out; };
      const q1 = await seen(PAIR(PAY(25000))), q2 = await seen(PAIR(CLAIM(0, SS(2000, 67))));
      T("K-8 $25,000 of pay: none of it on any tab; $60,000 and a claim at 67: only the claiming grid's note, as its other ages do hold checks back", !q1.length && J(q2) === J(["words on ss"]), J([q1, q2]));
    }
  }
  if (ON("S") && POST) {
    await open(PAIR(PAY(60000), p => { p.lifeExpB = 90; })); let t = await settle("ss");
    const slide = async (i, v) => { const x = QA('input[type="range"]').filter(r => +r.min === 62 && +r.max === 70)[i]; await type(x, String(v)); await flush(300); return text(); };
    T("S-1 the Social Security tab's cards: $1,500 at 63, $58,101 held back in 2029–2032, $1,922 from March 2033, and both checks together $5,122 and the pension", /\$58,101 held back for work in 2029–2032; \$1,922\/mo from Mar 2033/.test(t) && say("[data-dc-ss-limit-card]").length === 1 && /Ann \$3,200 \+ Bo \$1,922/.test(t), J([say("[data-dc-ss-limit-card]"), near2(t, /COMBINED INCOME.{0,120}/)]));
    const best = near2(t, /model's best cell under those assumptions: .{0,60}/), h1 = hand(BO), lost = Math.round(48 * 1500 - h1.total);
    T(`S-2 …B's breakeven: waiting gives up $${lost.toLocaleString()}, not $72,000, for $78 a month more`, t.includes(`$${lost.toLocaleString()}$1,500/mo × 48 months, less $58,101 held back for work`) && /MONTHLY GAIN \(LATER CLAIM\)\$78\/mo/i.test(t) && t.includes(`${Math.ceil(lost / 78)} months after age 67`), near2(t, /FORGONE BENEFITS.{0,260}/));
    // the grid, by hand for the nine ages of B with A at 67: whole years, both checks while both live, the larger after A
    const cells = QA("table").map(x => [...x.querySelectorAll("tr")].map(r => [...r.children].map(c => c.textContent.trim()))).find(x => x[0] && /Bo/.test(x[0][0]) && x[0].length === 10), row = cells && cells.find(r => r[0] === "67"), tl = (load(PAIR(p => { p.lifeExpB = 90; })), g.PLAN_TIMELINE()), dA = 1962 + tl.lifeExpA, BEN = a => { const m = (a - 67) * 12; return m < 0 ? (-m <= 36 ? 2000 * (1 + m / 180) : 2000 * (.8 - (-m - 36) / 240)) : 2000 * (1 + m / 150); };
    const byHand = a => { const c = BEN(a), x = hand({ ...BO, check: c, claim: [1966 + a, 3], to: 2056 }), old = y => y - 1966 >= a ? c * 12 : 0; let s = 0; for (let y = 2027; y < 2056; y++) { const A = y >= 2029 ? 38400 : 0, B = a >= 67 ? old(y) : y - 1966 < a ? 0 : y === 1966 + a && x.held[y] > 0 ? 12 * c - Math.min(12 * c, x.held[y] >= 10 * c - .01 ? 12 * c : x.held[y] * 12 / 10) : x.out[y]; s += y < dA ? A + B : Math.max(38400, B); } return s; };
    const mine = [62, 63, 64, 65, 66, 67, 68, 69, 70].map(byHand), shown = row ? row.slice(1).map(v => +v.replace(/[^\d]/g, "")) : [];
    T("S-3 …the claiming grid's row for Ann at 67 is the hand count, to $1K", shown.length === 9 && shown.every((v, i) => Math.abs(v - mine[i] / 1000) <= 1), J([shown, mine.map(v => Math.round(v / 1000))]));
    T("S-4 …and it names 65 as Bo's best age, as working until 67 makes it; the note under it says why", / Bo at 65 → /.test(best) && /checks held back for work before 67, and the higher check after, are counted at each cell's ages/.test(t), best);
    t = await slide(1, 66); const c66 = say('[data-dc-ss-limit="ss"]'); t = await slide(1, 67); const c67 = say("[data-dc-ss-limit],[data-dc-ss-limit-card]");
    T("S-5 …it follows the slider: another amount at 66, nothing at 67, and the other tabs keep the plan's", c66.length === 1 && !c66[0].includes("$58,101") && /in 2032/.test(c66[0]) && !c67.length, J([c66, c67]));
    await open(PAIR(PAY(200000), BORN("1962-06-02", "1966-01-02"))); t = await settle("ss");
    T("S-6 …with every check held back there is no breakeven: a claim at 63 comes to what one at 67 does", /BREAKEVEN AGE \(Bo\)None/.test(t) && /Bo's job holds back most of the checks before 67, and from 67 the check is what a claim at 67 would pay\./.test(t) && !/NaN|Infinity/.test(t), near2(t, /FORGONE BENEFITS.{0,330}/));
  }
  if (ON("U") && POST) {   // "once every check has started"
    await open(PAIR()); const w = {}; for (const n of ["grade", "ranking", "dashboard", "backtest", "survivor", "my data"]) w[n] = await settle(n);
    const pen = Math.round(400 / F(2033)), all = 3200 + 1922 + pen, D = n => "$" + n.toLocaleString();
    T(`U-1 Grade, Ranking and Dashboard: ${D(all)} a month, with B's check as it is from 67 and the pension in 2033's dollars`, [["grade", "Social Security and the pension: " + D(all) + "/mo"], ["ranking", D(all) + "/mo in today's dollars covers"], ["dashboard", "guaranteed income in today's dollars covers " + D(all) + "/mo"]].every(([n, s]) => w[n].includes(s)), J(["grade", "ranking", "dashboard"].map(n => near2(w[n], new RegExp(`.{40}(${D(3200 + 1500 + pen).replace("$", "\\$")}|${D(all).replace("$", "\\$")}).{20}`)))));
    T("U-2 Backtest and Survivor the same: both checks are $5,122, and B's own is $1,922", w.backtest.includes(`≈ $${Math.round(all * 12 / 1000)}K/yr`) && /Household drops from \$5,122\/mo \(both checks\)/.test(w.survivor) && /Bo's own \$1,922\/mo steps up/.test(w.survivor), J([near2(w.backtest, /Social Security and the pension \(.{0,60}/), near2(w.survivor, /Household drops from.{0,120}/)]));
    // Backtest and What Breaks work their years out inside the tab: with every check before 67 held back, both read as for a claim at 67
    const r = []; for (const age of [63, 67]) { await open(PAIR(PAY(200000), BORN("1962-06-02", "1966-01-02"), CLAIM(0, SS(2000, age))), LIVE(9000)); const o = {}; for (const n of ["backtest", "what breaks"]) { const t = await settle(n); o[n] = t.slice(t.search(n === "backtest" ? /SURVIVAL ACROSS ALL HISTORICAL/i : /this solves for the edges/i)); } r.push(o); }
    const gap = n => { const [x, y] = [r[0][n], r[1][n]]; let i = 0; while (i < x.length && x[i] === y[i]) i++; return x === y ? "" : `${n}: “${x.slice(Math.max(0, i - 60), i + 60)}” against “${y.slice(Math.max(0, i - 60), i + 60)}”`; };
    T("U-3 [EXTINCTION] Backtest and What Breaks: with every check before 67 held back, a claim at 63 reads as a claim at 67 does", r[0].backtest.length > 1500 && r[0]["what breaks"].length > 1000 && !gap("backtest") && !gap("what breaks"), `${r[0].backtest.length} ${r[0]["what breaks"].length} ${gap("backtest")} ${gap("what breaks")}`);
  }
  if (ON("W") && POST) {
    if (!existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) console.log("    (W skipped: no prior build in this folder)");
    else { const err = [], dump = v => { const f = join(HERE, `.t138_${process.pid}_${v}.json`), r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { encoding: "utf8", timeout: 2400000 }), o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f); if (!o) err.push(v, (r.stderr || "").slice(0, 200)); return o; };
      // D-109's words apart: the month and the age where v6.74 says "At retirement"
      const a = dump(VER), b = dump(C_PRIOR), v = s => String(s).replace(/v6\.(74|75)/g, "v6.xx").replace(/(Fixed income sources(?:Bo|Spouse B) Social Security)[A-Z][a-z]{2} \d{4} \(planned age \d+\)/i, "$1At retirement"), names = a && b ? Object.keys(b) : [], off = names.filter(n => v(a[n]) !== v(b[n]));
      T(`W-1 a couple whose B earns $25,000 and claims at 63, and the example: every tab reads as v6.74's, but for the month in place of “At retirement” (${names.length} tabs)`, !err.length && names.length > 46 && !off.length, err.join(" ") || off.map(n => { const x = v(a[n]), y = v(b[n]); let i = 0; while (x[i] === y[i]) i++; return `${n}: “${x.slice(Math.max(0, i - 60), i + 80)}” was “${y.slice(Math.max(0, i - 60), i + 80)}”`; }).join(" | ")); }
  }
  await unmount();
}

if (ON("I") && POST) {
  console.log("  I — the Field Manual and METHODOLOGY");
  const plain = String(g.DOCS_HTML()).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  T("I-1 the Field Manual says what is held back, what the check becomes, and what is not modeled; it no longer lists the earnings test as missing", /Working and claiming before 67 \(from v6\.75\)\./.test(plain) && /holds back \$1 of benefit for every \$2 someone earns over a yearly limit: \$25,560 for 2027\. In the year they turn 67 the limit is \$67,920/.test(plain) && /SSA’s monthly rule for the first year of retirement is not modeled/.test(plain) && /Social Security’s limit on earnings \(v6\.75\)\./.test(plain) && !/Not modeled: the retirement earnings test/.test(plain) && /\(modeled from v6\.75, above\)/.test(plain));
  const md = ["..", "."].map(x => join(HERE, x, "METHODOLOGY.md")).find(existsSync), m = md ? readFileSync(md, "utf8").replace(/\s+/g, " ") : "";
  T("I-2 METHODOLOGY has its section, with the hand case and the sources, and no longer says it is not modeled", /## Social Security's limit on earnings \(v6\.75\)/.test(m) && /\$58,101/.test(m) && /\$422/.test(m) && /D-110/.test(m) && /404\.434/.test(m) && /404\.415/.test(m) && /RS 00615\.482/.test(m) && /86\(d\)\(1\)/.test(m) && !/the retirement earnings test is not modeled/i.test(m) && !m.includes("{{"), md || "no METHODOLOGY.md here");
}

if (ON("P") && POST) {
  console.log("  P — the built page, in Chromium");
  const page = [join(HERE, "..", "index.html"), join(HERE, "index.html")].find(existsSync), py = join(HERE, "tools", "earnings_limit_page.py");
  // the folder holds one page, the newest build's: an older leg leaves it alone, and the newest always runs, so a missing or wrong page still fails there (as t128 does it)
  const MINE = VER === KNOWN_VERSIONS[KNOWN_VERSIONS.length - 1] || (page && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `));
  if (!MINE) console.log("    (P: the page in this run folder is a later build's; skipped on this leg)"); else {
  const r = page && existsSync(py) ? spawnSync("python3", [py, page], { encoding: "utf8", timeout: 900000 }) : { stdout: "" }; let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
  const w = o && o.at ? Object.entries(o.at) : [];
  T("P-1 the page is this version's, with no error on any tab at 1280, 390, 360 and 320 pixels", !!o && new RegExp(`DANGER CLOSE v6\\.${VER.slice(2)}`).test(o.footer || "") && w.length === 4 && w.every(([, x]) => x.tabs > 22 && !x.errors.length), J(o).slice(0, 600));
  T("P-2 no tab scrolls sideways, and each new line is inside the screen", w.length === 4 && w.every(([, x]) => !x.sideways.length && !x.outside.length && x.lines === 8), J(w.map(([k, x]) => [k, x.lines, x.sideways, x.outside])));
  }
}

finished = true; console.log(`\nt138 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
