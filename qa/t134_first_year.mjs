// t134 — v6.71: the first projected year, counted by the month. docs/SCOPE_D106_FIRST_YEAR.md, FF-1 to FF-4 (a); D-106, and two display items, F-40 and F-41.
//   §A  by hand: one July plan's first year, on the Withdrawal, Taxes, IRMAA and Roth engines and in What Breaks' tax
//   §B  the New Year test: December against the same money dated the next January, on every household
//   §C  EXTINCTION: a one-time cost dated before the plan's month is charged nowhere, and one after it is never missed
//   §D  the first tax and Medicare rows are the whole year's, whatever month the plan is dated
//   §E  Backtest and What Breaks: the months left by hand, and no crash cut short
//   §G  nothing else moves: plans still to retire and plans dated in January, to the bit; the declarations that changed; the spaces at a line break
//   §H  the rendered app: the line on each tab, the first row, the counts of months, and every tab against v6.70's
//   §P  the built page in Chromium: the first row on a phone, and the Verify tab at every pixel from 320 to 460 (F-40)
//   §I  the Field Manual and METHODOLOGY
// T134_SECTIONS is the negative controls' switch; W is H-9, the comparison of every tab with v6.70's.
// usage: node t134_first_year.mjs v671   (the v6.70 leg pins each fault)
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "670";           // the prior build — spelled so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2026-12-29, D-106 — flips at v6.71]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T134_SECTIONS || process.env.T134_SECTIONS.split(",").includes(x));
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .005) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e, sum = a => a.reduce((t, x) => t + x, 0), usd = x => `$${Math.round(x).toLocaleString("en-US")}`;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(134); Math.random = () => _src();   // before the app loads
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
// Backtest's and What Breaks' own loops are inside the page: they are lifted out of the source as they stand (as t123 does), handed what the page defines around them
const lift = async v => {
  const s = source(v), cut = (a, b) => { const i = s.indexOf(a), j = i < 0 ? -1 : s.indexOf(b, i + a.length); if (j < 0) { console.log(`\n  ✗ FATAL: lift anchor not found in ${v}: ${a.slice(0, 60)}`); process.exit(1); } return s.slice(i, j).split("\n").slice(1).join("\n"); };
  const bt = cut('{activeTab === "backtest" && (() => {', '          // v6.32 (F-26, DF-4): "worst"'), wb = cut('{activeTab === "whatbreaks" && (() => {', "          const spendHeadroomPct");
  const app = ["", ".."].map(d => join(HERE, d, `app_${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], out = join(HERE, `_t134_${v}_${process.pid}.mjs`);
  const top = "const startYear = projStart(retireYear), isRetired = retireYear < startYear, livedMagi = 0, startPart = typeof firstYearPart === 'undefined' ? { share: 1, mo: 1, step: 1 } : firstYearPart(startYear);";
  writeFileSync(out, require("esbuild").transformSync(`${app}
function __BT(retireYear) { ${top}
${bt}
  return { surv: survBucket, med: medianEndBucket, start: startBal, runs: sweepBucket, run: y => runSequence(y, "bucket"), w: [wB1, wB2, wB3, wB4] }; }
function __WB(retireYear, { rothAmount = 70000, qcdAnnual = 0, taxYield = 2, scenarioPreset = "bull" } = {}) { ${top}
${wb}
  return { maxSpendMult, maxShock, minReturn, maxCrashYears, wr: baseDrawWR, start: startBal, tax: estAnnualTax, ret: baseRealReturn, inf: expInf, years: planYears, project, projectWithCrash }; }
export const __t = { BT: __BT, WB: __WB, HIST: HISTORICAL_RETURNS };`, { loader: "jsx", jsx: "automatic", format: "esm" }).code);
  try { const m = await import(out); return { ...m.__test, ...m.__g, ...m.__engines, ...m.__t }; } finally { unlinkSync(out); }
};
const g = await lift(VER), fx = await import("./tools/fixture/households.mjs"), two = m => String(m).padStart(2, "0");
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (p, x = X0, G = g, pre = "bull") => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x), incomeFromForm: true }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PORTFOLIO(); };
const withP = f => { const p = clone(P0); f(p); return p; };
const row = (label, amount, start, end = "2060-12", freq = "monthly") => ({ cat: "Other", label, amount, freq, start, end, deductible: false, phase: "post" }), once = (label, amount, ym) => row(label, amount, ym, ym, "once"), LIVE = a => [row("Living", a, "2015-01")];
const inp = (R, o = {}) => ({ retireYear: R, rothAmount: 70000, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull", ...o });
const all = (G, R, o) => { const q = inp(R, o), W = G.withdrawalPlanSeries(q); return { D: G.computeWithdrawalPlan(q), B: G.computeTaxPlan({ ...q, ...W }), C: G.computeIrmaaPlan({ ...q, ...W }), S: G.mcIncomeTaxSchedule(R, q), T: G.rothYearTable(q), W }; };
// the scope's couples: $1,500,000 of holdings and $147,000 beside them, $1,296,000 of it Traditional; no saving, no work, no home move. One is 69 and 67 in 2027 and draws little; one waits for Social Security
const NOWORK = [{ label: "none", type: "rental", monthly: 0, start: "2018-01", end: "2019-01", owner: "A", cola: false }];
const COUPLE = (R, asOf = "2027-01-04", f = () => {}) => withP(p => { p.asOf = asOf; p.dobA = "1958-06-01"; p.dobB = "1960-03-01"; p.retireYear = R; p.retireYearB = R; p.homeMoveCash = 0; p.workMagi = 0; p.incomeStreams = NOWORK; p.contributions = { ...p.contributions, contribPreTaxA: 0, contribRothA: 0, monthly401k: 0, contribPreTaxB: 0, contribRothB: 0, spouseBMonthly: 0, annualBonus: 0 }; f(p); });
const WAITS = p => { p.dobA = "1965-06-01"; p.dobB = "1966-03-01"; p.ssClaimA = null; p.ssStartA = "2032-06"; p.ssStartB = "2033-03"; }, IN_RMD = p => { p.dobA = "1951-06-01"; p.dobB = "1953-03-01"; };
const HH = [["the example", P0], ["the couple", COUPLE(2027)], ["one person", withP(p => { p.single = true; })], ["a spouse who works five years longer", withP(p => { p.retireYearB = p.retireYear + 5; p.contributions = { ...p.contributions, contribPreTaxB: 2000, spouseBMonthly: 2000 }; })]];
for (const k of Object.keys(fx.HOUSEHOLDS)) { load(P0); HH.push([k, fx.build(g, k)]); }
const planP = (over = {}, G = g) => { const tl = G.PLAN_TIMELINE(), P = G.PORTFOLIO(), R = tl.targetRetireYear, eA = tl.dobA.year + tl.lifeExpA, eB = tl.dobB.year + tl.lifeExpB;
  return { single: !!tl.single, asOfYr: tl.asOfYear, retireYr: R, horizonYr: tl.single ? eA : Math.max(eA, eB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB.year, deathYr1: tl.single ? Infinity : Math.min(eA, eB),
    ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ...G.spousalTopUpFields(tl), ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month, pen: G.getPension(), penOwner: G.getPensionOwner(),
    stateRate: tl.stateTaxRate || 0, stateCode: P.stateCode || null, convTaxFunding: "taxable", taxableGainFrac: 0, acaPremium: (P.acaBridge || {}).premium || 0, acaSize: (P.acaBridge || {}).size || 0, ...G.retireStartBalances(R), laterB: G.laterBContribSeries(R),
    ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB, survivor: tl.single ? "A" : eA >= eB ? "A" : "B", taxableInit: G.taxableInitAll(), homeMove: G.homeMoveAtRetirement(R), workMagi: G.workMagi(), livedMagi: G.livedMagiFor(inp(R)), taxYieldPct: 2, currentConv: 70000, spendByYr: G.rothSpendByYr(R), ...(G.rothFirstYear ? G.rothFirstYear(R) : {}), ...over }; };
const NONE = [{ key: "none", label: "NONE", policy: { kind: "fixed", amount: 0 } }], MENU = [...NONE, { key: "f", label: "70", policy: { kind: "fixed", amount: 70000 } }, { key: "b12", label: "FILL12", policy: { kind: "fillBracket", rate: 12 } }, { key: "i", label: "IRMAA", policy: { kind: "irmaaCap" } }, { key: "b24", label: "FILL24", policy: { kind: "fillBracket", rate: 24 } }];
const endToday = x => { const l = x.D.schedule.at(-1); return l.portfolioTotal / g.planDollarFactor(l.yr, g.PLAN_TIMELINE().asOfYear); };

if (!DUMP) console.log(`\nt134 — the first projected year, by the month (${VER})`);

if (ON("A")) {
  console.log("  A — by hand: dated July 10, 2027");
  const X = [...LIVE(7500), once("Roof", 40000, "2027-03"), once("Car", 12000, "2027-11")], d = "2027-07-10";
  load(COUPLE(2027, d), X); const i = g.expectedInflation(), x = all(g, 2027), s = x.D.schedule[0], n = x.D.schedule[1], o = x.D._opening, G = x.D.growth;
  const mon = g.getSSA() + g.getSSB() + g.getPension() + (g.spousalTopUp("A").monthly || 0) + (g.spousalTopUp("B").monthly || 0), draw = POST ? 6 * 7500 + 12000 - 6 * mon : 12 * 7500 + 52000 - 12 * mon;
  const h = (v, r) => v * Math.sqrt(1 + r);   // half a year
  if (POST) {
    const part = (R, dt) => { load(COUPLE(R, dt)); return J(g.firstYearPart(g.projStart(R))); }, whole = J({ share: 1, mo: 1, step: 1 });
    T("A-0 the part of the year counted: none of it cut for a plan still to retire or dated in January; from the plan's own month otherwise", part(2030, "2027-08-10") === whole && part(2027, "2027-01-31") === whole && part(2020, "2027-01-02") === whole && part(2028, "2027-12-20") === whole
      && [2, 3, 7, 12].every(m => { load(COUPLE(2024, `2027-${two(m)}-28`)); const q = g.firstYearPart(2027); return near(q.share, (13 - m) / 12, 1e-12) && q.mo === m && near(q.step, (1 + i) ** ((m - 1) / 12), 1e-12); }), J([part(2030, "2027-08-10"), part(2027, "2027-01-31"), part(2024, "2027-12-20")]));
    T(`A-1 July to December: six months at $7,500 and the car, not the roof: $57,000; six months of Social Security and pension; ${usd(draw)} drawn; half of the $70,000 converted`, s.yr === 2027 && near(s.exp_y, 57000) && near(s.guaranteed, 6 * mon) && near(s.totalDraw, draw) && near(s.conv_y, 35000) && draw > 0, J([s.exp_y, s.guaranteed, s.totalDraw, s.conv_y, mon]));
    T("A-2 …and half a year's growth on each sleeve, after the draw", near(s.b1, h(o.b1, G.b1), .01) && near(s.b2, h(o.b2, G.b2), .01) && near(s.b3, h(o.b3, G.b3), .01) && near(s.taxable, h(147000 - draw, G.tax), .01) && o.b3 > 800000, J([s.b1, s.b2, s.b3, s.taxable, o]).slice(0, 400));
    T("A-3 January 2028 raises each by six months' inflation, then the year runs whole: 12 months at $7,500 and one year's inflation, $70,000 converted", near(n.b3, s.b3 * Math.sqrt(1 + i) * (1 + G.b3), .02) && near(n.taxable, (s.taxable * Math.sqrt(1 + i) - n.totalDraw) * (1 + G.tax), .02) && near(n.exp_y, 90000 * (1 + i), .01) && near(n.conv_y, 70000), J([n.b3, n.taxable, n.exp_y, n.conv_y]));
    // the brokerage money in the first pool: $21,000, all of it basis (the rest is IRA, annuity and HSA money)
    const s27 = draw * 21000 / 147000, basis = 21000 - s27, pool = s.taxGainPool * Math.sqrt(1 + i), s28 = n.totalDraw * pool / (s.taxable * Math.sqrt(1 + i));
    T("A-3b …and the step is not income: the gain realized in 2028 is the growth and the step on the brokerage money sold, its cost unchanged", near(s.capGain_y, 0) && near(s.taxGainPool, h(basis, G.tax), .01) && near(n.capGain_y, s28 * (1 - basis / pool), .01) && n.capGain_y > 50, J([s.capGain_y, s.taxGainPool, n.capGain_y, s28 * (1 - basis / pool)]));
    const tr = v => v * Math.sqrt(1 + i); T("A-4 the holdings' Traditional follows: today's $1,185,000, less the $35,000, half a year's growth; then January's step and a year", near(s.tradNotional, (1185000 - 35000) / 1500000 * (s.b1 + s.b2 + s.b3 + s.b4), .5) && near(n.tradNotional, (tr(s.tradNotional) - 70000) / tr(s.b1 + s.b2 + s.b3 + s.b4) * (n.b1 + n.b2 + n.b3 + n.b4), .5), J([s.tradNotional, n.tradNotional]));
    T("A-5 the row's bracket and MAGI are the whole year's return, and it says what part of the year it counts", s.part && near(s.part.share, .5) && s.part.mo === 7 && s.magi === s.part.ret.magi && s.bracket === s.part.ret.bracket && near(s.part.ret.conv_y, 70000) && !n.part, J(s.part));
    T(`A-6 the average withdrawal rate is over ten full years, 2028 to 2037`, near(x.D.avgWR, sum(x.D.schedule.slice(1, 11).map(r => r.totalDraw / r.portfolioTotal)) * 10, 1e-9), x.D.avgWR);
  } else {
    T(`A-1 ${KD} all twelve months and both one-time costs, the roof already paid included: ${usd(142000)}; $70,000 converted`, near(s.exp_y, 142000) && near(s.totalDraw, draw) && near(s.conv_y, 70000), J([s.exp_y, s.totalDraw, s.conv_y]));
    T(`A-2 ${KD} a whole year's growth on each sleeve`, near(s.b3, o.b3 * (1 + G.b3), .01));
  }
  // both spouses already taking required withdrawals, whose income and withdrawals cover the spending: nothing else leaves
  load(COUPLE(2024, d, IN_RMD), LIVE(6700)); const y = all(g, 2024, { rothAmount: 0 }), rb = g.retireStartBalances(2024), A = rb.rmdInitA, Bb = rb.rmdInitB, ann = rb.tradInitB - Bb, dv = g.rmdDivisor, rA = A / dv(76), rB = Bb / dv(74), q = y.D.schedule[0], half = POST ? .5 : 1;
  T(`A-7 ages 76 and 74: the 2027 return holds the year's whole required withdrawal, ${usd(rA + rB)}, and the Withdrawal tab takes ${POST ? "half of it" : `[KNOWN DEFECT] all of it`}`, near(y.B.rows[0].rmd_y, rA + rB, .01) && near(y.C.rows.find(r => r.yr === 2027).rmd_y, rA + rB, .01) && near(q.rmd_y, (rA + rB) * half, .01), J([y.B.rows[0].rmd_y, q.rmd_y, rA + rB]));
  const st = POST ? Math.sqrt(1 + i) : 1, g45 = POST ? Math.sqrt(1.045) : 1.045, r28 = (A - rA * half) * g45 * st / dv(77) + (Bb - rB * half) * g45 * st / dv(75), left = near(q.totalDraw, (rA + rB) * half, .01);
  T(`A-8 …so 2028's is figured on ${POST ? "half a year's growth, less half the withdrawal, and January's step" : "[KNOWN DEFECT] a whole year's growth"}, on the Taxes and the IRMAA tab alike`, left && near(y.B.rows[1].rmd_y, r28, .01) && near(y.C.rows.find(r => r.yr === 2028).rmd_y, r28, .01), J([left, y.B.rows[1].rmd_y, r28]));
  // the same couple spending $20,000 a month draws Traditional money beyond the required part: what leaves the balance is the months' draw, not the year's
  { load(COUPLE(2024, d, IN_RMD), LIVE(20000)); const z = all(g, 2024, { rothAmount: 0 }), w = z.D.schedule[0], dr = w.ordDraw_y, fA = (A - rA) / (A - rA + Bb + ann - rB), nx = (A - rA * half - dr * fA) * g45 * st / dv(77) + (Bb - rB * half - dr * (1 - fA) * Bb / (Bb + ann)) * g45 * st / dv(75);
    T(`A-8b …and beside a draw of ${usd(dr)} for ${POST ? "the months left" : "[KNOWN DEFECT] the whole year"}, the same on both tabs`, dr > 20000 && (!POST || dr < .6 * w.part.ret.ordDraw_y) && near(z.B.rows[1].rmd_y, nx, .01) && near(z.C.rows.find(r => r.yr === 2028).rmd_y, nx, .01), J([dr, w.part && w.part.ret.ordDraw_y, z.B.rows[1].rmd_y, z.C.rows.find(r => r.yr === 2028).rmd_y, nx]));
    load(COUPLE(2024, d, IN_RMD), LIVE(6700)); }
  // the Roth comparison, stopped at the end of the first year, nothing converted
  const a = g.runRothStrategies(planP({ horizonYr: 2027 }), NONE)[0], bill = 6700 * 12 * half - 12 * half * (g.getSSA() + g.getSSB() + g.getPension() + (g.spousalTopUp("A").monthly || 0) + (g.spousalTopUp("B").monthly || 0)), kept = (rA + rB) * half - bill, tax = a.totTax + a.totIrmaa;
  T(`A-9 the Roth comparison: 2027's return is whole (${usd(a.totTax)}); ${POST ? "half of the tax, the spending and the withdrawal" : "[KNOWN DEFECT] all of the tax, the spending and the withdrawal"} leaves the accounts`, a.totTax > 4000 && kept > 0 && ann === 7000 && near(a.endTrad, (A - rA * half + Bb + ann - rB * half) * g45, 1.5) && near(a.endTaxable, (36000 + kept - tax * half) * g45, 1.5), J([a.endTrad, (A - rA * half + Bb + ann - rB * half) * g45, a.endTaxable, (36000 + kept - tax * half) * g45, tax, kept]));
  const last = y.B.rows.at(-1).yr, w = g.whatBreaksAnnualTax(2024, last, inp(2024, { rothAmount: 0 })), S = y.S.byYr, yrs = Object.keys(S).map(Number).filter(v => v > 2027 && v <= last);
  T(`A-10 What Breaks' average tax counts 2027 for ${POST ? "half a year" : "[KNOWN DEFECT] a year"}`, near(w.annual, (S[2027] * half + sum(yrs.map(v => S[v]))) / (half + yrs.length), .01) && near(w.years, half + yrs.length, 1e-9), J([w.annual, w.years, yrs.length]));
  // $30,000 to live on from December, at $5,000 a month: enough for the month left, not for the year
  const POOR = p => { WAITS(p); p.positions = p.positions.map((q, k) => ({ ...q, balance: 0, trad: 0, roth: 0 })); p.total401k = 0; p.otherAccounts = [{ name: "Cash", balance: 30000, taxType: "taxable", owner: "A" }]; p.household = 30000; };
  load(COUPLE(2027, "2027-12-20", POOR), LIVE(5000)); const out = g.runRothStrategies(planP(), NONE)[0]; T(`A-12 $30,000 and a $5,000 month from December: the Roth comparison runs out in ${POST ? "2028" : "2027 " + KD}`, out.outYr === (POST ? 2028 : 2027), J([out.outYr, out.unpaidToday]));
  // a check that starts inside the year: spouse B's from September; and one that started in March
  const claim = born => { load(COUPLE(2027, d, p => { p.dobB = born; }), LIVE(7500));   // spouse B claims at 63
    const tl = g.PLAN_TIMELINE(), r = g.computeWithdrawalPlan(inp(2027)).schedule[0]; return [tl.ssB_date.year, tl.ssB_date.month, r.ssB_y / g.getSSB()]; };
  const c9 = claim("1964-09-15"), c3 = claim("1964-03-15"); if (c9[1] === 9 && c3[1] === 3) T(`A-11 a claim in September 2027 pays four months, and one in March ${POST ? "six, from July" : "[KNOWN DEFECT] ten"}`, near(c9[2], 4, 1e-9) && near(c3[2], POST ? 6 : 10, 1e-9), J([c9, c3])); else T("A-11 SETUP: the two claims load as typed", false, J([c9, c3]));
}

if (ON("B")) {
  console.log("  B — the New Year test: December 10 against January 4");
  const gap = [], roth = [], order = []; for (const [nm, p] of HH) { load(p); const R = g.PLAN_TIMELINE().targetRetireYear, one = asOf => { load({ ...clone(p), asOf }); const tl = g.PLAN_TIMELINE(), k = g.planDollarFactor, r = g.runRothStrategies(planP(), MENU); return { end: endToday(all(g, R)), roth: r.map(z => z.outYr ? 0 : z.estateToday), best: [...r].sort((u, v) => (u.outYr ? 1 : 0) - (v.outYr ? 1 : 0) || v.estateToday - u.estateToday)[0].key }; };
    const a = one(`${R + 2}-12-10`), b = one(`${R + 3}-01-04`); gap.push([nm, a.end - b.end]); roth.push([nm, ...a.roth.map((v, k) => v - b.roth[k])]); if (a.best !== b.best) order.push([nm, a.best, b.best]); }
  const worst = Math.max(...gap.map(v => Math.abs(v[1])));
  if (POST) {
    T(`B-1 on ${HH.length} households the Withdrawal tab ends within $10,000 of the next January's: ${usd(worst)} at most`, worst < 10000 && gap.length > 20, J(gap.map(v => [v[0], Math.round(v[1])])));
    const w = Math.max(...roth.map(v => Math.max(...v.slice(1, 5).map(Math.abs)))), w24 = Math.max(...roth.map(v => Math.abs(v[5])));
    T(`B-2 …the Roth comparison within $16,000 (${usd(w)}), its 24% fill within $45,000 (${usd(w24)}), and the same strategy first on every one`, w < 16000 && w24 < 45000 && !order.length, J([roth.map(v => v.map(z => typeof z === "number" ? Math.round(z / 1000) : z)), order]));
  } else T(`B-1 ${KD} they are up to ${usd(worst)} apart, some high and some low`, worst > 50000 && gap.some(v => v[1] > 15000) && gap.some(v => v[1] < -15000), J(gap.map(v => [v[0], Math.round(v[1])])));
  for (const [nm, f, amt, conv, was, now, jan] of [["draws little, converts $70,000", () => {}, 6700, 70000, 2161, 2141, 2141], ["draws $85,000 before Social Security", WAITS, 7500, 0, 1589, 1662, 1671], ["draws little, converts nothing", () => {}, 6700, 0, 2181, 2157, 2158]]) {
    const at = asOf => { load(COUPLE(2027, asOf, f), LIVE(amt)); return Math.round(endToday(all(g, 2027, { rothAmount: conv })) / 1000); }, v = [at("2027-12-20"), at("2028-01-04")];
    T(`B-3 the scope's couple, ${nm}: $${POST ? now : was}K dated December 20, ${POST ? "" : KD + " "}$${jan}K dated January 4`, J(v) === J([POST ? now : was, jan]), J(v)); }
  if (POST) { const m = [4, 7, 10, 12].map(k => { load(COUPLE(2027, `2027-${two(k)}-20`, WAITS), LIVE(7500)); return Math.round(endToday(all(g, 2027, { rothAmount: 0 })) / 1000); }); T("B-4 …and it moves steadily through the year: $1,609K, $1,629K, $1,649K, $1,662K", J(m) === J([1609, 1629, 1649, 1662]), J(m)); }
}

if (ON("C")) {
  console.log("  C — one-time costs");
  const bad = [], first = r => (r.year || r).need; let n = 0;
  for (let m = 1; m <= 12; m++) { const p = COUPLE(2027, `2027-${two(m)}-15`, WAITS), read = x => { load(p, x); const D = g.computeWithdrawalPlan(inp(2027)).schedule[0], a = g.runRothStrategies(planP({ horizonYr: 2027 }), NONE)[0].spendByYr[2027], wb = g.WB(2027), bt = g.BT(2027).run(1982).path[0].draw; return [D.exp_y, a.need, bt, wb.project({ realReturn: 0, inflation: 0 }).endReal + wb.tax * (wb.years - 1 + (POST ? (13 - m) / 12 : 1))]; }, base = read(LIVE(7500));
    for (let k = 1; k <= 12; k++) { n++; const w = read([...LIVE(7500), once("Roof", 40000, `2027-${two(k)}`)]), want = k >= m ? 40000 : 0, d = w.map((v, q) => Math.abs(v - base[q])); if (!d.every(v => near(v, want, .01))) bad.push(`dated ${m}, cost in ${k}: ${d.map(Math.round)}`); } }
  if (POST) T(`C-1 EXTINCTION: a $40,000 cost dated before the plan's month is charged on none of the Withdrawal tab, the Roth comparison, Backtest and What Breaks; from that month on, on all four, once — ${n} pairs of months`, n === 144 && !bad.length, bad.slice(0, 5).join(" | "));
  else T(`C-1 ${KD} a cost already paid is charged again: ${bad.length} of ${n} pairs of months, every one with the cost before the plan's month`, bad.length === 66 && bad.every(b => { const [, a, k] = b.match(/dated (\d+), cost in (\d+)/); return +k < +a; }), J(bad.slice(0, 3)));
}

if (ON("D")) {
  console.log("  D — the first tax and Medicare rows");
  const bad = [], ret = []; let n = 0; for (const [nm, p] of HH) { load(p); const R = g.PLAN_TIMELINE().targetRetireYear, one = m => { load({ ...clone(p), asOf: `${R + 2}-${two(m)}-10` }); const x = all(g, R), a = g.runRothStrategies(planP(), MENU); return { taxes: x.B.rows[0], irmaa: x.C.rows.filter(r => r.yr <= R + 2), "the Monte Carlo's tax": x.S.byYr[R + 2], "the Roth table": { ...x.T.rows[0], tradBal: 0, rothBal: 0 }, "the Withdrawal tab's bracket": [x.D.schedule[0].bracket, x.D.schedule[0].magi, x.D.schedule[0].ssTaxable], "the Roth comparison": a.map(r => [r.magiByYr[R + 2], r.convByYr[R + 2]]) }; }, jan = one(1);
    for (const m of [2, 5, 8, 12]) { n++; const v = one(m); for (const k of Object.keys(jan)) if (J(v[k]) !== J(jan[k])) bad.push(`${nm}, month ${m}: ${k}`); } }
  T(`D-1 the first year's income, tax, surcharge, brackets and conversions are the whole year's, the same to the bit whether the plan is dated in January, February, May, August or December — ${n} plans`, n > 80 && !bad.length, `${bad.length}: ${bad.slice(0, 6).join(" | ")}`);
}

if (ON("D") && POST) {
  const bad = []; let n = 0; for (const [nm, f] of [["draws little", () => {}], ["waits for Social Security", WAITS], ["required withdrawals", IN_RMD]]) for (const line of ["12", "irmaa"]) { const one = d => { load(COUPLE(2024, d, f), LIVE(7500)); const r = g.rothRoomYears(inp(2024, { line }))[0]; return r && [r.year, r.line, r.at, r.used, r.conv, r.most, r.cap, r.room, r.state]; }, a = one("2027-01-10"), b = one("2027-10-10"); if (!a) continue; n++; if (J(a) !== J(b)) bad.push(`${nm}, ${line}: ${J([a, b])}`); }
  T(`D-2 …and so is the room under the Roth tab's line for that year, dated January or October (${n} cases)`, n >= 4 && !bad.length, bad.join(" | "));
}

if (ON("E")) {
  console.log("  E — Backtest and What Breaks");
  const X = LIVE(7500), at = d => { load(COUPLE(2027, d, WAITS), X); return { bt: g.BT(2027), wb: g.WB(2027) }; }, r9 = y => g.HIST.find(r => r[0] === y), port = (w, r) => w[0] * r[3] + w[1] * r[2] + w[2] * r[1] + w[3] * r[3];
  const dec = at("2027-12-20"), inc = 12 * g.getPension() + ["A", "B"].reduce((t, w) => t, 0), AVG = [0, .099, .049, .033, .03], q = dec.bt.run(1973), w = dec.bt.w, share = POST ? 1 / 12 : 1;
  const ssB = g.PLAN_TIMELINE().ssB_date.year <= 2027 ? g.getSSB() * 12 : 0, need = 90000 - inc - ssB, e0 = (dec.bt.start - need * share) * (1 + port(w, POST ? AVG : r9(1973))) ** share;
  T(`E-1 by hand, dated December 20: ${POST ? "one month's spending, and one month at the long-run averages" : KD + " a whole year's spending, and 1973 in full"}`, near(q.path[0].draw, need * share, .01) && near(q.path[0].bal, e0, .5), J([q.path[0], need * share, e0]));
  if (POST) {
    const e1 = (q.path[0].bal - q.path[1].draw) * (1 + port(w, r9(1973))); T("E-2 …then 1973, whole, in 2028", q.path[1].year === 2028 && q.path[1].histYr === 1973 && near(q.path[1].bal, e1, .5) && q.path[0].histYr === null, J(q.path.slice(0, 2)));
    const bad = []; for (let m = 1; m <= 12; m++) { const v = at(`2027-${two(m)}-10`), off = m > 3 ? 1 : 0; for (const y of [1929, 1937, 1973, 2000, 2008]) { const p = v.bt.run(y).path; if (p[off].histYr !== y || (off && p[0].histYr !== null)) bad.push(`month ${m}, ${y}`); } }
      T("E-3 EXTINCTION: dated April to December, a start in 1929, 1937, 1973, 2000 or 2008 plays that year whole, the next January; dated January to March, in the plan's own year", !bad.length, bad.slice(0, 5).join(", "));
    const jan = at("2028-01-04"), pct = (a, b) => Math.abs(a / b - 1), ends = [1929, 1966, 1973, 2000, 2008].map(y => pct(dec.bt.run(y).endReal, jan.bt.run(y).endReal));
    T("E-4 the New Year test: five hard start years and the median end within 2% of the same money dated January 4", ends.every(v => v < .02) && pct(dec.bt.med, jan.bt.med) < .02 && dec.bt.surv === jan.bt.surv, J([ends, dec.bt.med, jan.bt.med]));
    T("E-5 …and What Breaks: the same crash years, spending within 0.05×, the lowest return within half a point", dec.wb.maxCrashYears === jan.wb.maxCrashYears && near(dec.wb.maxSpendMult, jan.wb.maxSpendMult, .0501) && near(dec.wb.minReturn, jan.wb.minReturn, .00501) && Math.abs(dec.wb.maxShock - jan.wb.maxShock) <= 100000, J([dec.wb.maxCrashYears, jan.wb.maxCrashYears, dec.wb.maxSpendMult, jan.wb.maxSpendMult, dec.wb.minReturn, jan.wb.minReturn, dec.wb.maxShock, jan.wb.maxShock]));
    // by hand: What Breaks at a 0% real return and no inflation: every year's bill less its income, 2027 for one month
    const z = dec.wb.project({ realReturn: 0, inflation: 0 }), z2 = dec.wb.project({ realReturn: 0, inflation: 0, oneTimeShock: 1000, shockYearIdx: 0 }); load(COUPLE(2027, "2027-12-20", WAITS), X);
    const x27 = dec.wb.project({ realReturn: 0, inflation: 0, spendMult: 1.1 }), months = (dec.wb.years - 1) * 12 + 1; T("E-6 by hand: at 0% real and no inflation, a tenth more spending costs $750 for each of the plan's months, the first year's one included (three quarters of it after the first death)", (() => { const tl = g.PLAN_TIMELINE(), d1 = Math.min(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB), after = (2027 + dec.wb.years - d1) * 12, k = .75; return near(z.endReal - x27.endReal, 750 * (months - after) + 750 * k * after, 1); })() && near(z.endReal - z2.endReal, 1000, .01), J([z.endReal - x27.endReal, months, z.endReal - z2.endReal]));
    const cut = [2, 4, 9, 12].map(m => at(`2027-${two(m)}-10`).wb.maxCrashYears); T("E-7 EXTINCTION: no month of the year makes the plan survive more crash years than the next January's does", cut.every(v => v <= jan.wb.maxCrashYears), J([cut, jan.wb.maxCrashYears]));
  }
}

if (ON("F") && POST) {
  console.log("  F — a marketplace year held to the income limit");
  // the switch that holds a marketplace year's income under the line: the months left are held as the whole year is
  const HOLD = d => COUPLE(2027, d, p => { WAITS(p); p.acaBridge = { ...(p.acaBridge || {}), premium: 3200, size: 2, hold: true }; p.otherAccounts = [{ name: "Brokerage", balance: 300000, taxType: "taxable", owner: "A" }, { name: "IRA", balance: 200000, taxType: "trad", owner: "A" }]; p.household = p.total401k + 500000; });
  const read = d => { load(HOLD(d), LIVE(13500)); return g.computeWithdrawalPlan(inp(2027, { rothAmount: 30000 })).schedule[0]; }, jan = read("2027-01-10"), jul = read("2027-07-10");
  const holds = jan.acaHold_y === "held"; T("F-1 SETUP: the plan's 2027 is a year the limit has to hold", holds, J([jan.acaHold_y, jan.magi, jan.ordDraw_y, jan.totalDraw]));
  if (holds) T("F-2 dated July, the row still says held, and pre-tax money pays the same share of the draw as in the whole year: 28%, where an unheld year takes 40%", jul.acaHold_y === "held" && near(jul.ordDraw_y / jul.totalDraw, jan.ordDraw_y / jan.totalDraw, .005) && near(jan.ordDraw_y / jan.totalDraw, .275, .005) && near(jul.totalDraw, jan.totalDraw / 2, .01), J([jul.ordDraw_y, jul.totalDraw, jan.ordDraw_y, jan.totalDraw]));
}

if (ON("G") && POST) {
  console.log("  G — nothing else moves");
  if (!existsSync(join(HERE, `app_${C_PRIOR}.jsx`))) console.log("    (G skipped: no prior build in this folder)");
  else {
    const h = await lift(C_PRIOR), bad = [], differ = []; let n = 0, nj = 0;
    const strip = r => ({ ...r, runs: r.runs.map(z => [z.histStartYear, z.failedYear, z.endBal, z.endReal, z.path.map(p => [p.year, p.bal, p.draw])]), run: 0 });
    const engines = G => { const R = G.PLAN_TIMELINE().targetRetireYear, o = []; for (const pre of ["bull", "bear"]) { G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); const x = all(G, R, { scenarioPreset: pre }); o.push(x.D.schedule, x.D.avgWR, x.D._opening, x.B.rows, x.B.today, x.C.rows, x.S, x.T, G.rothRoomYears(inp(R, { line: "irmaa", scenarioPreset: pre })), G.runRothStrategies(planP({}, G), MENU), G.whatBreaksAnnualTax(R, R + 25, inp(R)), G.projStartNote(R)); }
      const w = G.WB(R); o.push(strip(G.BT(R)), { ...w, project: 0, projectWithCrash: 0 }); _src = mulberry(20261229); o.push(G.runMonteCarlo(R, 60, {})); _src = mulberry(20261229); o.push(G.runExtendedMC(R, 30, 60, { ltcShocks: true, mortality: true })); return J(o); };
    const same = p => { const r = [h, g].map(G => { load(p, X0, G); return engines(G); }); return r[0] === r[1]; };
    for (const [nm, p] of HH) { load(p); const R = g.PLAN_TIMELINE().targetRetireYear; for (const [k, d] of [[4, "06-10"], [1, "12-20"]]) { n++; if (!same({ ...clone(p), asOf: `${R - k}-${d}` })) bad.push(`${nm}, ${k} before`); }
      for (const k of [0, 2, 6]) { nj++; if (!same({ ...clone(p), asOf: `${R + k}-01-10` })) bad.push(`${nm}, January ${k} after`); }
      if (!same({ ...clone(p), asOf: `${R + 2}-02-10` })) differ.push(nm); }
    T(`G-1 every engine, both Monte Carlos, Backtest and What Breaks are v6.70's to the bit on ${n} plans still to retire and ${nj} already retired and dated in January`, !bad.length && n > 35 && nj > 55, bad.join(", "));
    T("G-2 …and the comparison can fail: dated in February, they differ", differ.length === HH.length, J([HH.length, differ.length]));
    const clean = x => Array.isArray(x) ? x.map(clean) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : clean(v)])) : typeof x === "string" ? x.replace(/v6\.(70|71)\b/g, "v6.xx") : x, { Parser } = require("acorn"), JSXP = Parser.extend(require("acorn-jsx")());
    const tops = s => { const m = new Map(); for (const st of JSXP.parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; while (m.has(k)) k += "'"; m.set(k, J(clean(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort(), LIST = ["DOCS_HTML", "DangerCloseMain", "buildVerificationChecks", "computeIrmaaPlan", "computeTaxPlan", "computeWithdrawalPlan", "firstYearPart", "forPart", "mcIncomeTaxSchedule", "monthsSpan", "paidMonths", "projStartNote", "rothFirstYear", "rothRoomYears", "rothYearTable", "runRothStrategies", "spousalTopUpYear", "tableYearExpense", "whatBreaksAnnualTax", "withdrawalPlanSeries", "yearConvOf"].sort();
    T(`G-3 of ${A.size} top-level declarations these ${LIST.length} alone differ: neither Monte Carlo engine nor the stress tests are among them`, J(moved) === J(LIST), J([moved.filter(k => !LIST.includes(k)), LIST.filter(k => !moved.includes(k))]));
    const calls = [], objs = []; (function w(x) { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(w); if (typeof x.type !== "string") return;
      if (x.type === "CallExpression" && ["computeTaxPlan", "computeIrmaaPlan"].includes(x.callee.name)) calls.push([x.callee.name, x.arguments[0].properties.some(q => q.type === "SpreadElement" && /^(_w|W|on\.W|_bridgeI?|withdrawalPlanSeries\()/.test(SRC.slice(q.argument.start, q.argument.end)))]);
      if (x.type === "ObjectExpression" && x.properties.some(q => q.key && q.key.name === "spendByYr" && /^rothSpendByYr\(/.test(SRC.slice(q.value.start, q.value.end)))) objs.push(x.properties.some(q => q.type === "SpreadElement" && SRC.slice(q.argument.start, q.argument.end) === "rothFirstYear(retireYear)"));
      for (const k of Object.keys(x)) if (!["loc", "start", "end"].includes(k)) w(x[k]); })(JSXP.parse(SRC, { ecmaVersion: 2022, sourceType: "module" }).body);
    T(`G-5 by parser: each of the ${calls.length} calls of the Taxes and IRMAA engines is handed the whole of the Withdrawal tab's bridge, and each of the page's ${objs.length} Roth comparisons its first year`, calls.length >= 9 && calls.every(c => c[1]) && objs.length === 3 && objs.every(Boolean), J([calls, objs]));
    const joints = s => { const out = [], inl = y => y && (y.type === "JSXExpressionContainer" ? y.expression.type !== "JSXEmptyExpression" && !(y.expression.type === "Literal" && /^\s*$/.test(String(y.expression.value))) : y.type === "JSXElement" && ["span", "strong", "b", "em", "i", "a", "code", "button"].includes(y.openingElement.name.name));
      (function w(x) { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(w); if (typeof x.type !== "string") return;
        if (x.type === "JSXElement" || x.type === "JSXFragment") x.children.forEach((t, i) => { if (t.type !== "JSXText" || !t.value.trim()) return; const say = t.value.trim().replace(/\s+/g, " ");
          if (inl(x.children[i + 1]) && /\n\s*$/.test(t.value)) out.push(say.slice(-60) + " ⏎{"); if (inl(x.children[i - 1]) && /^\s*\n/.test(t.value)) out.push("}⏎ " + say.slice(0, 60)); });
        for (const k of Object.keys(x)) if (!["loc", "start", "end"].includes(k)) w(x[k]); })(JSXP.parse(s, { ecmaVersion: 2022, sourceType: "module" }).body); return out; };
    const ja = joints(SRC), jb = joints(source(C_PRIOR)), less = (a, b) => { const c = [...b]; return a.filter(x => { const k = c.indexOf(x); if (k < 0) return true; c.splice(k, 1); return false; }); }, lost = less(ja, jb), mended = less(jb, ja);
    T(`G-4 (F-41) no text of the page loses the space at a line break beside an expression that v6.70 kept, and the two that lost theirs have it`, !lost.length && mended.length === 2 && mended.some(x => /\)\. ⏎\{$/.test(x)) && mended.some(x => /^\}⏎ \(cash/.test(x)), J([lost, mended]));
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
  const mount = async () => { await unmount(); _src = mulberry(20261228); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = X0) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); await mount(); };
  const QA = s => [...BD().querySelectorAll(s)], btn = re => QA("button").find(b => re.test(b.textContent || ""));
  // the page exactly as it reads: nothing put between two pieces, so a space lost between them shows
  const text = (e = BD()) => { const w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
  const tabNames = () => QA("button.tab").map(b => b.textContent.trim().toLowerCase());
  const tab = async n => { if (!tabNames().includes(n)) await click(btn(/SHOW ALL TABS/)); await click(QA("button.tab").find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); return text(); };
  const settle = async n => { let a = await tab(n), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  const AHEAD = withP(p => { p.asOf = "2026-08-14"; p.retireYearB = p.retireYear + 2; p.contributions = { ...p.contributions, contribPreTaxB: 1500, spouseBMonthly: 1500 }; }), JAN = COUPLE(2024, "2027-01-04", WAITS);
  if (DUMP) { const o = {}; for (const [k, p, x] of [["ahead", AHEAD, X0], ["january", JAN, LIVE(7500)]]) { await open(p, x); await flush(2500); if (tabNames().length < 20) await click(btn(/SHOW ALL TABS/)); for (const n of tabNames()) if (!/^(docs|skins)$/.test(n)) { await settle(n); o[`${k}: ${n}`] = text(); } } writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }
  const notes = () => QA("[data-dc-start-note]").map(x => x.textContent), part = () => QA("[data-dc-part-year]").map(x => [x.getAttribute("data-dc-part-year"), x.textContent]);
  if (ON("H")) {
    const HEAD = "You retired in 2024. This projection starts in Jul 2027, the month this plan is dated", SAY = { ss: ", and counts only the months left of 2027.", withdrawal: ", and counts only the months left of 2027. The bracket on the 2027 row is the whole year's.",
      roth: ". The 2027 row is the whole year's tax return. Only the share of its conversion and tax for the months left is still to come: the months gone are taken to have gone to plan.", taxes: ". The 2027 row is the whole year's tax return, and the lifetime totals include all of it.",
      irmaa: ". The 2027 row is the whole year's income, because Medicare looks at the whole year.", backtest: ", and counts only the months left of 2027, at average returns. Each start year in history begins in January 2028.", "what breaks": ", and counts only the months left of 2027, at average returns. The crash years begin in January 2028." };
    await open(COUPLE(2024, "2027-07-04"), [...LIVE(6700), once("Roof", 40000, "2027-03")]); await flush(1500);
    const seen = {}, body = {}, rows = {}; for (const n of Object.keys(SAY)) { body[n] = await settle(n); seen[n] = notes(); rows[n] = part(); }
    if (POST) {
      T("H-1 each of the seven tabs says, once, the month it starts in and what it counts for the first year", Object.keys(SAY).every(n => seen[n].length === 1 && seen[n][0] === HEAD + SAY[n]), J(Object.keys(SAY).filter(n => seen[n][0] !== HEAD + SAY[n]).map(n => [n, seen[n]])));
      T("H-2 the first row reads 2027, Jul–Dec, on the Withdrawal and Social Security tabs, and on no other", J(rows.withdrawal) === J([["withdrawal", "Jul–Dec"]]) && J(rows.ss) === J([["ss", "Jul–Dec"]]) && ["roth", "taxes", "irmaa", "backtest", "what breaks"].every(n => !rows[n].length) && /2027Jul–Dec69\/67/.test(body.withdrawal) && /Avg wr \(10 full yr\)/.test(body.withdrawal), J(rows));
      T("H-3 the Withdrawal tab explains January's price step", /to re-run\. Prices rise once a year, in January, so in January 2028 the balances are raised by the inflation of the 6 months of 2027 already gone\. That keeps their real worth and earns nothing\. The Conv column/.test(body.withdrawal), (body.withdrawal.match(/to re-run.{0,260}/) || [""])[0]);
    } else T(`H-1 ${KD} the tabs say the first year is counted whole`, Object.keys(SAY).every(n => seen[n].length === 1 && /It counts the whole of 2027, though the plan is dated Jul 2027/.test(seen[n][0])), J(seen).slice(0, 300));
    await open(COUPLE(2027, "2027-12-20", WAITS), LIVE(7500)); await flush(1500); const b = {}; for (const n of ["income", "ss", "grade", "exit plan", "withdrawal", "backtest", "what breaks", "taxes"]) b[n] = await settle(n);
    const card = (b.income.match(/(\d+) months([A-Z][a-z]{2} \d{4}) → ([A-Z][a-z]{2} \d{4}) without .{0,40}?Portfolio draw during gap\$([\d,]+)/i) || []).slice(1);
    const tl = g.PLAN_TIMELINE && (load(COUPLE(2027, "2027-12-20", WAITS), LIVE(7500)), g.PLAN_TIMELINE()), gone = POST ? 12 : 1, mo = (tl.ssA_date.year - 2027) * 12 + tl.ssA_date.month - gone;
    T(`H-4 the Income tab's gap runs from ${POST ? "December" : KD + " January"} 2027: ${mo} months`, card[0] === String(mo) && card[1] === (POST ? "Dec 2027" : "Jan 2027") && /\$/.test("$" + card[3]), J(card));
    T("H-5 …and the Social Security and Grade tabs count the same months", b.ss.includes(`Income gap (${mo} months)`) && b.grade.includes(`${mo} months between ${POST ? "Dec 2027" : "retirement"} and`), J([(b.ss.match(/Income gap \(.{0,20}/) || [""])[0], (b.grade.match(/\d+ months between .{0,40}/) || [""])[0]]));
    if (POST) {
      T("H-6 …the gap card's sentence, the Social Security tab's and the Exit Plan's start there too", /The gap runs \d+ months, from Dec 2027 to/.test(b.income) && /vs your plan, Dec 2027 to .{0,20}Months already gone are not counted\./.test(b.ss) && /the model draws what is left of the gap, from Dec 2027, from the portfolio/.test(b["exit plan"]) && !/Jan 2027 →/.test(b.income), J([(b.income.match(/The gap runs .{0,60}/) || [""])[0], (b.ss.match(/vs your plan, .{0,80}/) || [""])[0]]));
      const s7 = b.ss.match(/2027Dec\$(\d+)K/), s8 = b.ss.match(/2028\$(\d+)K/); T("H-7 the Social Security tab's 2027 row is one month's draw, a twelfth of 2028's", !!s7 && !!s8 && +s7[1] > 0 && Math.abs(s7[1] * 12 - s8[1]) <= 6 + +s8[1] * .05, J([s7 && s7[1], s8 && s8[1]]) + (b.ss.match(/2027Dec.{0,40}/) || b.ss.match(/2027.{0,30}/) || [""])[0]);
      await open(COUPLE(2027, "2028-01-04", WAITS), LIVE(7500)); await flush(1500); const j = {}; for (const n of ["withdrawal", "backtest", "what breaks"]) j[n] = await settle(n); const k = x => [(x["what breaks"].match(/([\d.]+)× current spending/) || [])[1], (x["what breaks"].match(/(\d+) consecutive/) || [])[1], (x.backtest.match(/Median ending \(real \$\)\$([\d.]+)M/i) || [])[1]].map(Number), u = k(b), v = k(j);
      T("H-8 the New Year test on the page: What Breaks' spending and crash years, and Backtest's median, dated December 20 and January 4", u.every(Number.isFinite) && v.every(Number.isFinite) && near(u[0], v[0], .0501) && u[1] === v[1] && near(u[2], v[2], .05) && J([...new Set(notes())]) === J(["You retired in 2027. This projection starts in 2028, the year this plan is dated."]), J([u, v, notes()]));
      load(COUPLE(2027, "2027-02-10")); const n2 = g.projStartNote(2027, undefined, "backtest"), n3 = g.projStartNote(2027, undefined, "whatbreaks"), n0 = (load(COUPLE(2030, "2027-02-10")), g.projStartNote(2030, undefined, "taxes")), n1 = (load(COUPLE(2022, "2027-01-10")), g.projStartNote(2022, undefined, "taxes"));
      T("H-8b dated February the crash is in the plan's own year and the line does not move it; none while retirement is ahead; and January's is as it was", n2 === "This projection starts in Feb 2027, the month this plan is dated, and counts only the months left of 2027." && n3 === n2 && n0 === "" && n1 === "You retired in 2022. This projection starts in 2027, the year this plan is dated.", J([n2, n3, n0, n1]));
    }
  }
  if (ON("W") && POST) {
    if (!existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) console.log("    (H-9 skipped: no prior build in this folder)");
    else { const err = [], dump = v => { const f = join(HERE, `.t134_${process.pid}_${v}.json`), r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { encoding: "utf8", timeout: 2400000 }), o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f); if (!o) err.push(v, (r.stderr || "").slice(0, 200)); return o; };
      // what this release changes on every plan: the version, two spaces (F-41), and the spaces in four of the Verify tab's formulas (F-40)
      const a = dump(VER), b = dump(C_PRIOR), v = s => String(s).replace(/v6\.(70|71)/g, "v6.xx").replace(/income`?\)\. ?(MFJ|Single) brackets/g, "income). $1 brackets").replace(/asset mix ?\(cash/g, "asset mix (cash").replace(/monthlies \(([\d.]+) ?\+ ?([\d.]+)\) ?× ?12/g, "monthlies ($1 + $2) × 12"), names = a && b ? Object.keys(b) : [], off = names.filter(n => v(a[n]) !== v(b[n]));
      T(`H-9 on a plan still to retire, and on one retired three years ago and dated in January, every tab reads word for word and space for space as v6.70's (${names.length} tabs)`, !err.length && names.length > 45 && !off.length, err.join(" ") || off.map(n => { const x = v(a[n]), y = v(b[n]); let i = 0; while (x[i] === y[i]) i++; return `${n}: “${x.slice(Math.max(0, i - 60), i + 80)}” was “${y.slice(Math.max(0, i - 60), i + 80)}”`; }).join(" | "));
      T("H-10 (F-41) …but for the two spaces, which are there", !!a && !!b && Object.keys(a).some(n => /: taxes$/.test(n) && /\)\. (MFJ|Single) brackets/.test(a[n]) && !/\)\.(MFJ|Single) brackets/.test(a[n]) && /\)\.(MFJ|Single) brackets/.test(b[n])) && Object.keys(a).some(n => /: backtest$/.test(n) && /asset mix \(cash/.test(a[n]) && /asset mix\(cash/.test(b[n]))); }
  }
  await unmount();
}

if (ON("P")) {
  console.log("  P — the built page, in Chromium");
  const page = ["..", "../.."].map(d => join(HERE, d, "index.html")).find(existsSync), PAGE_IS = page && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `);
  if (page && !PAGE_IS) console.log("    (P skipped: the page in this folder is another build's)");
  else {
    const r = spawnSync("python3", [join(HERE, "tools", "first_year_page.py"), page || ""], { encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
    T("P-0 SETUP: Chromium opened this build's page", !!o && !o.error && o.footer.includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `), (o && o.error) || (r.stderr || "").slice(-400));
    if (o && !o.error) { const W = Object.keys(o.at);
      T(`P-1 (F-40) the Verify tab fits at every width from 320 to 460 px, one pixel at a time (${o.verify.tried} widths)`, o.verify.tried === 141 && !o.verify.wide.length, J(o.verify).slice(0, 300));
      T("P-2 a plan dated in July of its first year, at 1280, 390, 360 and 320 px: nothing scrolls sideways and no tab throws", W.length === 4 && W.every(w => !o.at[w].sideways.length && !o.at[w].errors.length && o.at[w].tabs > 20), J(o.at).slice(0, 500));
      T("P-3 …the months under 2027 are in sight, inside their cell and on one line, on both tabs", W.every(w => ["WITHDRAWAL", "SS"].every(t => { const c = o.at[w].cells[t]; return c && c.says === "Jul–Dec" && c.inside && c.lines === 1; })), J(W.map(w => o.at[w].cells)));
      T("P-4 …and the seven lines are inside the page", W.every(w => o.at[w].notes === 7 && o.at[w].outside === 0), J(W.map(w => [o.at[w].notes, o.at[w].outside]))); }
  }
}

if (ON("I") && POST) {
  console.log("  I — the Field Manual and METHODOLOGY");
  const d = g.DOCS_HTML ? (typeof g.DOCS_HTML === "function" ? g.DOCS_HTML() : g.DOCS_HTML) : SRC, plain = String(d).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  T("I-1 the Field Manual says what is counted by the month, what stays the whole year's, the conversion's rule, the price step, and where a crash starts", /The first year is counted by the month \(v6\.71\)\./.test(plain) && /The tax return stays the whole year’s/.test(plain) && /it takes the months gone to have gone as the plan says/.test(plain) && /the next January raises the balance by the inflation of the months already gone/.test(plain) && /so that no crash is cut short/.test(plain) && !/The first year is counted whole/.test(plain));
  const md = ["..", "."].map(x => join(HERE, x, "METHODOLOGY.md")).find(existsSync), m = md ? readFileSync(md, "utf8").replace(/\s+/g, " ") : "";
  T("I-2 METHODOLOGY has its section, with the rule, the step, the crash rule and what is left at New Year", /## The first year, by the month \(v6\.71\)/.test(m) && /price step/.test(m) && /\$82K/.test(m) && /\$9K/.test(m) && /1973/.test(m) && !m.includes("{{"), md || "no METHODOLOGY.md here");
}

finished = true; console.log(`\nt134 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
