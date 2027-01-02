// t123 — v6.60: the home-move cash on every tab that starts at retirement (D-39), and the plan's other income in Backtest and What Breaks
// (D-57). docs/SCOPE_D39_D57.md, DY-1 to DY-4 (a).
//   §A  the cash: the start of each projection by hand; a positive figure against the same money in a taxable account; a negative one
//   §B  the tax engines' after-tax money, and the Roth comparison's pool and ranking
//   §C  other income: Backtest and What Breaks against loops written here, by kind of stream, owner and death
//   §D  the crash question counts a later-retiring spouse's contributions
//   §E  EXTINCTION: more home-move cash never lowers a projection, and more income never makes either tab worse
//   §F  nothing else moved: no move, no streams, no later contributions is v6.59's to the bit; the declarations that differ
//   §G  the copy and the pages
// Backtest, What Breaks and the Roth tab's plan live inside the component, so they are LIFTED here: their own source text, cut at fixed
// anchors, is compiled as functions beside the module (a missing anchor stops the suite). usage: node t123_home_cash_income.mjs v660
import { countsMonths } from "./months_v669.mjs";   // v6.69 (D-103): the planned contributions counted by the month
import { existsSync, readFileSync, writeFileSync, unlinkSync } from "fs";
import { createRequire } from "module";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v660", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "659";           // §F's prior leg — spelled so the registrar cannot widen it
const KD = id => `[KNOWN DEFECT 2026-12-24, ${id} — flips at v6.60]`;
const ON = x => !process.env.T123_SECTIONS || process.env.T123_SECTIONS.split(",").includes(x);   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + d : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), sum = a => a.reduce((t, x) => t + x, 0);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(123); Math.random = () => _src();   // before the app loads: d3 captures Math.random at load
const seed = () => { _src = mulberry(20261224); };
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0];
const lift = async v => {
  const s = source(v), cut = (a, b, from = 0) => { const i = s.indexOf(a, from), j = i < 0 ? -1 : s.indexOf(b, i + a.length); if (i < 0 || j < 0) { console.log(`\n  ✗ FATAL: lift anchor not found in ${v}: ${a.slice(0, 60)}`); process.exit(1); } return s.slice(i, j); };
  const bt = cut('{activeTab === "backtest" && (() => {', '          // v6.32 (F-26, DF-4): "worst"').split("\n").slice(1).join("\n"), wb = cut('{activeTab === "whatbreaks" && (() => {', "          const spendHeadroomPct").split("\n").slice(1).join("\n");
  const rp = cut("const _tlR = PLAN_TIMELINE;\n                const P = {", "const res = runRothStrategies(P);");
  const app = ["", ".."].map(d => join(HERE, d, `app_${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], out = join(HERE, `_t123_${v}_${process.pid}.mjs`);
  const code = app + `
function __BT(retireYear) { const startYear = typeof projStart === "undefined" ? retireYear : projStart(retireYear), isRetired = retireYear < startYear, livedMagi = 0, startPart = typeof firstYearPart === "undefined" ? { share: 1, mo: 1, step: 1 } : firstYearPart(startYear);   // v6.70 (D-105), v6.71 (D-106): what the page defines around these blocks
  ${bt}
  return { surv: survBucket, med: medianEndBucket, start: startBal, runs: sweepBucket.map(r => [r.histStartYear, r.failedYear, r.endBal, r.endReal]), run: y => runSequence(y, "bucket"), w: [wB1, wB2, wB3, wB4] }; }
function __WB(retireYear, { rothAmount = 70000, qcdAnnual = 0, taxYield = 2, scenarioPreset = "base" } = {}) { const startYear = typeof projStart === "undefined" ? retireYear : projStart(retireYear), isRetired = retireYear < startYear, livedMagi = 0, startPart = typeof firstYearPart === "undefined" ? { share: 1, mo: 1, step: 1 } : firstYearPart(startYear);   // v6.70 (D-105), v6.71 (D-106): what the page defines around these blocks
  ${wb}
  return { maxSpendMult, maxShock, minReturn, baseSurvives, maxCrashYears, wr: baseDrawWR, start: startBal, tax: estAnnualTax, ret: baseRealReturn, inf: expInf, years: planYears, project, projectWithCrash }; }
function __R({ retireYear, rothAmount = 70000, taxYield = 2, scenarioPreset = "base", rothTaxFunding = "taxable", rothGainPct = 0 }) { const startYear = typeof projStart === "undefined" ? retireYear : projStart(retireYear), isRetired = retireYear < startYear, livedMagi = 0, startPart = typeof firstYearPart === "undefined" ? { share: 1, mo: 1, step: 1 } : firstYearPart(startYear);   // v6.70 (D-105), v6.71 (D-106): what the page defines around these blocks
  ${rp} return runRothStrategies(P); }
export const __t = { BT: __BT, WB: __WB, R: __R, table: tableYearExpense, F: planDollarFactor, taxPlan: computeTaxPlan, irmaaPlan: computeIrmaaPlan, sched: mcIncomeTaxSchedule, taxableInitAll, laterB: laterBContribAt, top: spousalTopUp, topYear: spousalTopUpYear, parts: retireStartTodayParts, note: retireStartNote };
`;
  writeFileSync(out, require("esbuild").transformSync(code, { loader: "jsx", jsx: "automatic", format: "esm" }).code);
  try { const m = await import(out); return { ...m.__g, ...m.__t, g: m.__g }; } finally { unlinkSync(out); }
};
const g = await lift(VER), P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (G, p, x = X0) => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x) }); return G.PORTFOLIO(); };
const withP = f => { const p = clone(P0); f(p); return p; };
const cash = (c, f = () => {}) => withP(p => { p.homeMoveCash = c; f(p); });
const ry = G => G.PLAN_TIMELINE().targetRetireYear, plan = (G, y = ry(G), roth = 70000) => G.computeWithdrawalPlan({ retireYear: y, rothAmount: roth, scenarioPreset: "base" });
const S = (kind, monthly, startYear, endYear, cola, owner = "joint", tax = "ordinary") => ({ kind, label: kind, monthly, startYear, endYear, cola, tax, owner });
const RENT = S("rental", 1500, 2029, 2099, true), JOB = S("work", 2500, 2029, 2033, true, "A"), ANN = S("annuity", 1000, 2029, 2099, false);
const small = (p, k = .6) => { for (const q of p.positions) for (const f of ["balance", "trad", "roth"]) if (q[f]) q[f] *= k; for (const o of p.otherAccounts || []) o.balance *= k; p.household *= k; p.total401k *= k; };
console.log(`\nt123 — home-move cash and other income (${VER})`);

if (ON("A")) {
  console.log("  A — the cash at the start");
  load(g, cash(0)); const y = ry(g), as = g.PLAN_TIMELINE().asOfYear, F = Math.pow(1 + g.expectedInflation(), y - as), o0 = plan(g)._opening, b0 = g.BT(y).start, w0 = g.WB(y).start, bk = o => o.b1 + o.b2 + o.b3 + o.b4;
  if (POST) {
    load(g, cash(130000)); const o = plan(g)._opening;
    T("A-1 by hand: $130,000 joins the after-tax money at the amount typed and at full basis; nothing else in the opening moves", near(o.taxable - o0.taxable, 130000) && near(o.taxGainPool - o0.taxGainPool, 130000) && near(o.gainBasis - o0.gainBasis, 130000) && bk(o) === bk(o0) && o.taxOrd === o0.taxOrd && o.taxRmdA === o0.taxRmdA && o.tradFrac === o0.tradFrac, J([o, o0]));
    T("A-2 by hand: Backtest and What Breaks start $130,000 ÷ the inflation to retirement higher", near(g.BT(y).start - b0, 130000 / F) && near(g.WB(y).start - w0, 130000 / F), J([g.BT(y).start - b0, 130000 / F]));
    T("A-3 …and the line under each names it", g.note(y).endsWith(`plus $${Math.round(130000 / F / 1000)}K of cash from your home move, in today's dollars`), g.note(y));
    load(g, cash(-105000)); const n = plan(g)._opening, fromGain = Math.min(105000, o0.taxGainPool), k = (bk(o0) - (105000 - fromGain)) / bk(o0);
    T("A-4 by hand: −$105,000 empties the after-tax money first, its basis with it, then takes the rest from the four buckets in proportion", near(n.taxGainPool, o0.taxGainPool - fromGain) && near(o0.taxable - n.taxable, fromGain) && ["b1", "b2", "b3", "b4"].every(b => near(n[b], o0[b] * k)) && n.tradFrac === o0.tradFrac && fromGain < 105000 && near(n.gainBasis, 0), J([n, fromGain]));
    load(g, cash(-20000, p => { p.taxableGainPct = 30; })); { const q = plan(g)._opening; load(g, cash(0, p => { p.taxableGainPct = 30; })); const q0 = plan(g)._opening; T("A-4b a small negative figure takes its share of the basis: the gain share is unchanged", near(q.taxGainPool, q0.taxGainPool - 20000) && near(q.gainBasis / q.taxGainPool, q0.gainBasis / q0.taxGainPool) && q0.gainBasis < q0.taxGainPool && q.b3 === q0.b3, J([q, q0])); }
    load(g, cash(-105000)); T("A-5 …Backtest and What Breaks start that much lower, and the line says for your home move", near(b0 - g.BT(y).start, 105000 / F) && near(w0 - g.WB(y).start, 105000 / F) && /less \$\d+K of cash for your home move, in today's dollars$/.test(g.note(y)), g.note(y));
    load(g, cash(-9000000)); const z = plan(g)._opening; T("A-6 more than the plan holds leaves every pool at 0, never below", near(bk(z) + z.taxable, 0) && [z.b1, z.b2, z.b3, z.b4, z.taxable, z.taxOrd, z.taxRmdA, z.taxGainPool, z.gainBasis].every(v => v >= 0) && g.BT(y).start === 0 && g.WB(y).start === 0 && plan(g).schedule.every(r => Number.isFinite(r.portfolioTotal) && r.portfolioTotal >= 0), J(z));
    const ira = c => cash(c, p => { p.positions = [{ ...p.positions[0], balance: 100000, trad: 100000, roth: 0 }]; p.total401k = 100000; p.otherAccounts = [{ name: "IRA", balance: 900000, taxType: "trad", owner: "A" }]; p.household = 1000000; for (const q of Object.keys(p.contributions)) if (typeof p.contributions[q] === "number") p.contributions[q] = 0; p.contributions.allocations = {}; });
    load(g, ira(0)); const i0 = plan(g)._opening; load(g, ira(-400000)); const i1 = plan(g)._opening, left = 400000 - bk(i0), ki = (i0.taxable - left) / i0.taxable;
    T("A-7 by hand: with $100,000 of holdings and a $900,000 IRA under Other accounts, −$400,000 empties the holdings and the rest comes off the IRA, its ordinary and RMD parts with it", near(bk(i1), 0) && near(i1.taxable, i0.taxable * ki) && near(i1.taxOrd, i0.taxOrd * ki) && near(i1.taxRmdA, i0.taxRmdA * ki), J([i0, i1]));
    // the twin: the same money already in a taxable account today, worth the amount at retirement
    const tw = (c, G = g) => { load(G, cash(0, p => { p.otherAccounts = [...p.otherAccounts, { name: "twin", balance: c / F, taxType: "taxable", owner: "A" }]; p.household += c / F; })); return [plan(G).schedule, G.BT(y)]; };
    for (const c of [130000, 400000]) { const [ts, tb] = tw(c); load(g, cash(c)); const s = plan(g).schedule, b = g.BT(y);
      T(`A-8 $${c.toLocaleString()} is the plan with that money in a taxable account: every year's total, and every Backtest start year`, s.every((r, i) => near(r.portfolioTotal, ts[i].portfolioTotal)) && b.runs.every((r, i) => near(r[2], tb.runs[i][2])), J([s.at(-1).portfolioTotal, ts.at(-1).portfolioTotal])); }
    for (const d of [-1, 0, 1]) { load(g, cash(0)); const a = plan(g, y + d)._opening.taxable, e = g.BT(y + d).start; load(g, cash(130000)); T(`A-9 at the ${d < 0 ? "−1" : d ? "+1" : "0"} YEAR button it arrives in the selected year`, near(plan(g, y + d)._opening.taxable - a, 130000) && near(g.BT(y + d).start - e, 130000 / Math.pow(1 + g.expectedInflation(), y + d - as)), String(plan(g, y + d)._opening.taxable - a)); }
    const ret = c => cash(c, p => { p.retireYear = as; }); load(g, ret(0)); const r0 = [J(plan(g, as)), J(g.BT(as).runs), g.WB(as).start]; load(g, ret(130000)); const path = c => { load(g, ret(c)); seed(); return J(g.runExtendedMC(as, 5, 3, {}).plannedPath); };
    T("A-10 a plan retired before its as-of quarter gets none, on any tab, as in the Monte Carlo", J(r0) === J([J(plan(g, as)), J(g.BT(as).runs), g.WB(as).start]) && path(0) === path(130000), String(as));
    load(g, P0); { const W = g.WB(y), e = plan(g).schedule.at(-1).portfolioTotal, t = g.sched(y, { rothAmount: 70000, qcdAnnual: 0, taxYield: 2, scenarioPreset: "base" }).taxByYr[y];
      T("A-11 MEASURED, the example as it ships (BASE): What Breaks reads 1.35×, $0.80M, −3.2%, 2 years; the Withdrawal plan ends with $2,412K ($2,392K from v6.69, D-103); 2029's tax is $14,087 in today's dollars", W.maxSpendMult.toFixed(2) === "1.35" && W.maxShock === 800000 && (W.minReturn * 100).toFixed(1) === "-3.2" && W.maxCrashYears === 2 && Math.round(e / 1000) === (countsMonths(VER) ? 2392 : 2412) && Math.round(t) === 14087, J([W.maxSpendMult, W.maxShock, W.minReturn, W.maxCrashYears, e, t])); }
  } else {
    load(g, cash(130000)); T(`A-1 ${KD("D-39")}: $130,000 of home-move cash changes neither the Withdrawal plan's opening nor Backtest's or What Breaks' start`, J(plan(g)._opening) === J(o0) && g.BT(y).start === b0 && g.WB(y).start === w0);
  }
}
if (ON("B")) {
  console.log("  B — tax and the Roth comparison");
  const y0 = (load(g, cash(0)), ry(g)), F = Math.pow(1 + g.expectedInflation(), y0 - g.PLAN_TIMELINE().asOfYear), rows = c => { load(g, cash(c)); return [g.taxPlan({ retireYear: y0, rothAmount: 0, qcdAnnual: 0, taxYield: 2 }), g.irmaaPlan({ retireYear: y0, rothAmount: 0, qcdAnnual: 0, taxYield: 2 })]; };
  const R = (c, o = {}) => { load(g, cash(c)); return g.R({ retireYear: y0, ...o }); }, first = r => g.sched(y0, { rothAmount: 70000, qcdAnnual: 0, taxYield: 2, scenarioPreset: "base" }).taxByYr[y0];
  if (POST) {
    const [a] = rows(0), [b, bi] = rows(130000), [, ai] = rows(0), i = 3, k = Math.pow(1 + g.expectedInflation(), a.rows[i].yr - g.PLAN_TIMELINE().asOfYear);
    T("B-1 by hand: the Taxes tab's dividends rise by 2% of the cash's value today, grown to the year", b.rows.every((r, j) => Number.isFinite(r.div_y)) ? near(b.rows[i].div_y - a.rows[i].div_y, 130000 / F * .02 * k, .01) : false, J([b.rows[i].div_y, a.rows[i].div_y, 130000 / F * .02 * k]));
    T("B-2 …and the IRMAA tab's MAGI by those dollars, up to 1.85 times them (more Social Security becomes taxable)", (() => { const d = b.rows[i].div_y - a.rows[i].div_y, m = bi.rows[i].magi - ai.rows[i].magi; return d > 2000 && m >= d - 1 && m <= 1.85 * d + 1; })(), J([bi.rows[i].magi, ai.rows[i].magi]));
    load(g, cash(-105000)); const base = g.taxableInitAll(), rn = rows(-105000)[0].rows[i].div_y; T("B-3 a negative figure larger than the after-tax money leaves no dividends, never negative ones", base < 105000 / F && rn === 0, J([base, rn]));
    load(g, cash(0)); const t0 = first(); load(g, cash(130000)); const t1 = first(); T("B-4 the Monte Carlo's own tax sees the cash: the example's first retirement year costs less tax than without it", t1 < t0 - 3000, J([t0, t1]));
    const r0 = R(0), r1 = R(130000), rN = R(-9000000), oA = r => r[0]._openA;
    T("B-5 by hand: the Roth comparison's after-tax pool opens $130,000 higher, at full basis", near(oA(r1).taxBal - oA(r0).taxBal, 130000) && near(oA(r1).basis - oA(r0).basis, 130000) && oA(r1).tradA === oA(r0).tradA, J([oA(r1), oA(r0)]));
    T("B-6 …at a 40% profit setting the cash still carries no gain", (() => { const a = oA(R(0, { rothGainPct: 40 })), b = oA(R(130000, { rothGainPct: 40 })); return near(b.basis - a.basis, 130000); })());
    const r4 = R(-400000), a0 = oA(r0), a4 = oA(r4), ret = a => a.tradA + a.tradB + a.rothA + a.rothB, k4 = (ret(a0) - (400000 - a0.taxBal)) / ret(a0);
    T("B-7 by hand: −$400,000 empties the pool and the rest comes off the retirement accounts in proportion; more than everything leaves 0, never below", a4.taxBal === 0 && a4.basis === 0 && ["tradA", "tradB", "rothA", "rothB"].every(q => near(a4[q], a0[q] * k4)) && k4 < 1 && ret(oA(rN)) === 0 && oA(rN).taxBal === 0 && rN.every(r => Number.isFinite(r.estate)), J([a0, a4]));
    const order = r => [...r].sort((a, b) => b.estateToday - a.estateToday).map(x => x.key).join(" ");
    if (["v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) T("B-8 the example's strategy order now that each strategy pays for the spending (v6.61): fill 12% first and the slider second either way; the cash moves only the near-tie for third", order(r1) === "fill12 current none irmaa1 fill22 acaCliff fill24" && order(r0) === (countsMonths(VER) ? "fill12 current none irmaa1 fill22 acaCliff fill24" /* v6.69 (D-103): with less put in, the near-tie for third falls the same way without the cash */ : "fill12 current irmaa1 none fill22 acaCliff fill24"), J([order(r1), order(r0)]));
    else T("B-8 the example's strategy order, both ways of paying: the top five are v6.59's; the last two, $3K apart, trade places when paid from cash", order(r1) === "fill12 current irmaa1 fill22 none fill24 acaCliff" && order(r0) === "fill12 current irmaa1 fill22 none acaCliff fill24", J([order(r1), order(r0)]));
  } else {
    T(`B-1 ${KD("D-39")}: the Taxes and IRMAA rows, the Monte Carlo's tax and the Roth comparison are the same with and without $130,000`, (() => { const f = c => [J(rows(c).map(x => x.rows)), J(R(c)), first()]; return J(f(0)) === J(f(130000)); })());
  }
}

// ── the loops, written here ──
const guarOf = (G, y, k, cum, flatF, deaths) => {   // a year's income in the projection's units: SS + COLA'd streams × inflation, pension + fixed streams at what was fixed
  const tl = G.PLAN_TIMELINE(), yr = y + k; let c = 0, f = G.getPension() * 12 / flatF;
  for (const s of G.PORTFOLIO().incomeStreams || []) { const own = s.owner === "A" ? tl.dobA.year + tl.lifeExpA : s.owner === "B" ? tl.dobB.year + tl.lifeExpB : 9999;
    if (yr < s.startYear || yr > s.endYear || yr >= own) continue; if (s.cola) c += s.monthly * 12; else f += s.monthly * 12 / flatF; }
  return [c, f];
};
const btLoop = (G, y, h) => { const F = G.F(y, G.PLAN_TIMELINE().asOfYear), tl = G.PLAN_TIMELINE(), w = G.BT(y).w, n = Math.max(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB) - y + 1; let bal = G.BT(y).start, cum = 1, out = null;
  for (let k = 0; k < n; k++) { const row = G.HISTORICAL_RETURNS().find(r => r[0] === h + k) || [0, .099, .049, .033, .03], yr = y + k, [c, f] = guarOf(G, y, k, cum, F), ss = ["A", "B"].map(o => { const d = tl[`ss${o}_date`].year, t = G.top(o, tl); return (yr >= d ? (o === "A" ? G.getSSA() : G.getSSB()) * 12 : 0) + (t.monthly > 0 && yr >= t.date.year ? t.monthly * 12 : 0); });
    bal -= Math.max(0, G.table(yr) * cum - (ss[0] + ss[1] + c) * cum - f); if (bal <= 0) { out ??= yr; bal = 0; }
    bal *= 1 + w[0] * row[3] + w[1] * row[2] + w[2] * row[1] + w[3] * row[3]; cum *= 1 + row[4]; const l = G.laterB(yr, y); bal += (l.trad + l.roth) / F; }
  return [bal, out]; };
const wbLoop = (G, y, W, { real = W.ret, crash = 0 } = {}) => { const tl = G.PLAN_TIMELINE(), F = G.F(y, tl.asOfYear), d1 = Math.min(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB); let bal = W.start, cum = 1, ok = true;
  for (let k = 0; k < W.years; k++) { const yr = y + k, [c, f] = guarOf(G, y, k, cum, F), ss = o => { const d = tl[`ss${o}_date`], b = o === "A" ? G.getSSA() : G.getSSB(); return (yr > d.year ? b * 12 : yr === d.year ? b * Math.max(0, 13 - d.month) : 0) + G.topYear(G.top(o, tl), yr); };
    const s = yr >= d1 ? Math.max(G.getSSA(), G.getSSB()) * 12 : ss("A") + ss("B");
    bal -= Math.max(0, (G.table(yr, d1) + W.tax) * cum - (s + c) * cum - f); if (bal <= 0) { ok = false; bal = 0; }
    bal *= k < crash ? .8 : 1 + real + W.inf; cum *= 1 + W.inf; const l = G.laterB(yr, y); bal += (l.trad + l.roth) / F; }
  return [bal / cum, ok]; };
const STREAMS = [["rent, joint, COLA", [RENT]], ["a job for five years", [JOB]], ["an annuity, no COLA", [ANN]], ["all three", [RENT, JOB, ANN]], ["B's rent, B living longer", [{ ...RENT, owner: "B" }]], ["A's fixed annuity, A dying first", [{ ...ANN, owner: "A" }]], ["income starting later", [S("other", 2000, 2035, 2042, false, "joint", "taxfree")]]];
if (ON("C")) {
  console.log("  C — other income");
  if (POST) {
    for (const [nm, st] of [["none", []], ...STREAMS]) { load(g, withP(p => { p.incomeStreams = st; })); const y = ry(g), B = g.BT(y), W = g.WB(y), hs = [1929, 1966, 1973, 2000, 2015];
      T(`C-1 ${nm}: Backtest is the loop written here, for five start years`, hs.every(h => { const [b, o] = btLoop(g, y, h), r = B.run(h); return near(r.endBal, b) && r.failedYear === o; }), J(hs.map(h => [B.run(h).endBal, btLoop(g, y, h)[0]])));
      const a = wbLoop(g, y, W), r = W.project({ realReturn: W.ret }); T(`C-2 ${nm}: What Breaks is the loop written here`, near(r.endReal, a[0]) && r.survived === a[1], J([r, a]));
      T(`C-3 ${nm}: …and its crash loop, for 0 to 4 years`, [0, 1, 2, 3, 4].every(c => W.projectWithCrash(c) === wbLoop(g, y, W, { crash: c })[1])); }
    const poor = st => { load(g, cash(0, p => { small(p); p.incomeStreams = st; })); return g.WB(ry(g)); }, w = poor([RENT]);
    T("C-4 the plan What Breaks said would run out — 60% of the example with $1,500 a month of rent — survives, with room", w.baseSurvives && w.maxSpendMult > 1.1 && w.maxShock >= 300000, J([w.baseSurvives, w.maxSpendMult, w.maxShock]));
    load(g, withP(p => { p.incomeStreams = []; })); const y = ry(g), W0 = g.WB(y); load(g, withP(p => { p.incomeStreams = [ANN]; })); const W1 = g.WB(y), F = g.F(y, g.PLAN_TIMELINE().asOfYear);
    T("C-5 by hand: the last year's draw rate falls by the fixed annuity's worth that year", near(W0.wr - W1.wr, 12000 / F / Math.pow(1 + W1.inf, W1.years - 1) / W1.start * 100, 1e-6), J([W0.wr, W1.wr]));
    load(g, withP(p => { p.incomeStreams = [{ ...RENT, monthly: 20000 }]; })); T("C-6 income above spending is a 0% draw, not a negative one", g.WB(y).wr === 0, String(g.WB(y).wr));
    load(g, withP(p => { p.single = true; p.incomeStreams = [{ ...RENT, owner: "B" }]; })); const s1 = g.BT(ry(g)).med; load(g, withP(p => { p.single = true; p.incomeStreams = []; })); T("C-7 on a single plan a stream stored under spouse B is the one person's", s1 > g.BT(ry(g)).med);
  } else {
    load(g, cash(0)); const y = ry(g), b = J(g.BT(y).runs); load(g, cash(0, p => { p.incomeStreams = [RENT]; })); const b1 = J(g.BT(y).runs), W = g.WB(y); load(g, cash(0, p => { small(p); p.incomeStreams = [RENT]; }));
    T(`C-1 ${KD("D-57")}: $1,500 a month of rent changes nothing in Backtest`, b === b1);
    T(`C-2 ${KD("D-57")}: What Breaks pays its tax and says a plan runs out that the Withdrawal tab ends with over $1,000,000`, W.tax > 10000 && g.WB(y).baseSurvives === false && plan(g).schedule.at(-1).portfolioTotal > 1e6, J([W.tax, g.WB(y).baseSurvives]));
  }
}
if (ON("D")) {
  console.log("  D — the crash question");
  load(g, cash(0, p => { p.retireYearB = 2036; p.contributions = { ...p.contributions, contribPreTaxB: 2000, spouseBMonthly: 2000 }; })); const y = ry(g), W = g.WB(y), mine = (() => { let c = 0; while (c < W.years && wbLoop(g, y, W, { crash: c + 1 })[1]) c++; return c; })();
  T("D-0 SETUP: spouse B contributes in the years after the first retirement", g.laterB(y + 2, y).trad === 24000);
  if (POST) T("D-1 the crash years survived are the loop's written here, which adds those contributions", W.maxCrashYears === mine && mine >= 2, J([W.maxCrashYears, mine]));
  else T(`D-1 ${KD("DY-4")}: the crash question leaves them out and reads a year low`, W.maxCrashYears < mine, J([W.maxCrashYears, mine]));
}
if (ON("E") && POST) {
  console.log("  E — extinction");
  const views = p => { load(g, p); const y = ry(g), W = g.WB(y), r = p2 => g.R({ retireYear: y }).find(x => x.key === "none").estateToday; seed(); return { withdrawal: plan(g, y).schedule.at(-1).portfolioTotal, backtest: g.BT(y).med, whatBreaks: W.project({ realReturn: W.ret }).endReal, roth: r(), monteCarlo: g.runExtendedMC(y, 25, 20, {}).plannedPath.at(-1), spend: W.maxSpendMult, surv: g.BT(y).surv, shock: W.maxShock }; };
  const bases = [["example", () => {}], ["60%", p => small(p)], ["single", p => { p.single = true; }], ["late B", p => { p.retireYearB = 2034; p.contributions.contribPreTaxB = 1000; p.contributions.spouseBMonthly = 1000; }]];
  for (const [nm, f] of bases) {
    const v = [-900000, -400000, -105000, 0, 130000, 400000].map(c => views(cash(c, f))), ks = Object.keys(v[0]), up = ["withdrawal", "backtest", "whatBreaks", "monteCarlo", "roth"];
    T(`E-1 [EXTINCTION] ${nm}: more home-move cash raises every projection, and lowers nothing`, v.slice(1).every((x, i) => ks.every(k => x[k] >= v[i][k]) && up.every(k => x[k] > v[i][k] || (x[k] === 0 && v[i][k] === 0))), J(v.map(x => up.map(k => Math.round(x[k] / 1000)))));
    for (const [sn, st] of STREAMS) { const b = views(cash(0, p => { f(p); p.incomeStreams = [S("other", .01, 2029, 2029, true, "joint", "taxfree")]; })), a = views(cash(0, p => { f(p); p.incomeStreams = st; }));   // a cent of income: the example's built-in wages are out of both
      T(`E-2 [EXTINCTION] ${nm}, ${sn}: income never makes Backtest or What Breaks worse`, a.backtest > b.backtest && a.whatBreaks >= b.whatBreaks && a.spend >= b.spend && a.surv >= b.surv && a.shock >= b.shock, J([a, b])); }
  }
}
if (ON("F") && POST && source(C_PRIOR) && existsSync(join(HERE, `app_${C_PRIOR}.jsx`))) {
  console.log("  F — nothing else moved");
  const h = await lift(C_PRIOR), bad = []; let n = 0;
  const all = (G, p) => { load(G, p); const y = ry(G), o = []; for (const d of [0, 1]) { const { _opening, ...w } = plan(G, y + d); o.push(w, G.BT(y + d).runs, (({ project, projectWithCrash, ...x }) => x)(G.WB(y + d)), G.note(y + d), G.R({ retireYear: y + d }), G.taxPlan({ retireYear: y + d, rothAmount: 70000, qcdAnnual: 0, taxYield: 2 }).rows, G.irmaaPlan({ retireYear: y + d, rothAmount: 70000, qcdAnnual: 0, taxYield: 2 }).rows); } seed(); o.push(G.runMonteCarlo(y, 60, {})); seed(); o.push(G.runExtendedMC(y, 30, 60, {})); return J(o); };
  for (const [nm, f] of [["example, no move", () => {}], ["no field", p => { delete p.homeMoveCash; }], ["single", p => { p.single = true; }], ["60%", p => small(p)], ["no holdings", p => { p.positions = []; p.otherAccounts = [{ name: "x", balance: 1500000, taxType: "taxable", owner: "A" }]; p.household = 1500000; p.total401k = 0; }], ["one-time row before retirement", null]]) {
    const p = cash(0, f || (() => {})); if (!f) p.retireYear = 2030; n++; if (all(h, p) !== all(g, p)) bad.push(nm); }
  T(`F-1 no move, no streams, no later contributions: every engine and both tabs are v6.59's bit for bit (${n} plans, two retirement years)`, bad.length === 0, bad.join());
  const { Parser } = require("acorn"), jsx = require("acorn-jsx");
  const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "string" ? x.replace(/v6\.(59|60)\b/g, "v6.x") : x;
  const tops = s => { const m = new Map(); for (const st of Parser.extend(jsx()).parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || st.type; while (m.has(k)) k += "+"; m.set(k, J(strip(st))); } return m; };
  const A = tops(source(VER)), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort().join();
  { // the three plans built for the Roth engine, and the ladder: each passes the cash
    const objs = [], bases = []; (function w(n) { if (!n || typeof n !== "object") return; if (Array.isArray(n)) return n.forEach(w); if (n.type === "ObjectExpression") { const ks = n.properties.map(q => q.key && q.key.name); if (ks.includes("taxableInit") && ks.includes("ladderEndA")) objs.push(ks.includes("homeMove")); } if (n.type === "VariableDeclarator" && n.id.name === "_divLadder") bases.push(/"name":"taxableBaseAt"/.test(J(strip(n.init)))); for (const q in n) w(n[q]); })(Parser.extend(jsx()).parse(source(VER), { ecmaVersion: 2022, sourceType: "module" }));
    T("F-3 all three plans built for the Roth engine carry the home-move cash, and the Roth ladder's dividends read it", J(objs) === "[true,true,true]" && J(bases) === "[true]", J([objs, bases])); }
  T(`F-2 of ${A.size} top-level declarations these alone differ as programs`, moved === ["DOCS_HTML", "DangerCloseMain", "MyDataEditor", "applyLoadedDataUnchecked", "computeIrmaaPlan", "computeTaxPlan", "computeWithdrawalPlan", "homeMoveAtRetirement", "homeMoveToday", "retireStartNote", "retireStartTodayParts", "runRothStrategies", "streamPartsAt", "taxableBaseAt"].sort().join(), moved);
}
if (ON("G")) {
  console.log("  G — the copy and the pages");
  const D = g.DOCS_HTML().replace(/<[^>]+>/g, ""), s13 = D.slice(D.indexOf("Home-move cash and other income count on every tab"), D.indexOf("Plans with no holdings, and expense dates"));
  if (POST) T("G-1 the Field Manual says who counts what now, in §13 and at the four older passages", /only in the Monte Carlo/.test(s13) && /Backtest charges no income tax, so there the income counts in full/.test(s13) && !/tabs do not include this cash|not Backtest or What Breaks|count no income stream:|only income it counts|income streams beyond Social Security|and the cash from a home move\. For/.test(D) && /from v6\.60 the Withdrawal, Taxes, IRMAA, Roth, Backtest and What Breaks tabs count this cash too/.test(D), s13.slice(0, 200));
  else T("G-1 the Field Manual says both tabs leave streams out", /count no income stream:/.test(D) && s13 === "");
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; globalThis.FileReader = window.FileReader; window.confirm = () => true;
  const PX = "dc:"; window.storage = {
    async get(k) { const v = window.localStorage.getItem(PX + k); if (v === null) throw new Error("key not found: " + k); return { key: k, value: v }; },
    async set(k, v) { window.localStorage.setItem(PX + k, v); return { key: k, value: v }; }, async delete(k) { window.localStorage.removeItem(PX + k); return { key: k, deleted: true }; },
    async list(q = "") { const keys = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i); if (k.startsWith(PX + q)) keys.push(k.slice(PX.length)); } return { keys }; } };
  require(`./dom_${VER}.cjs`);
  const React = require("react"), DG = window.__g, BD = () => window.document.body, K = DG.STORAGE_KEYS(); let root = null, act, el;
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(); return true; };
  const mount = async p => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); } window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(X0));
    el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(300); };
  const btn = re => [...BD().querySelectorAll("button")].find(b => re.test(b.textContent || "")), text = () => (BD().textContent || "").replace(/\s+/g, " ");
  const tabs = async () => { await click(btn(/SHOW ALL TABS/)); return [...BD().querySelectorAll("button.tab")].map(b => b.textContent.trim().toLowerCase()); };
  const tab = async re => { const n = (await tabs()).find(x => re.test(x)); await click([...BD().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === n)); await flush(250); return text(); };
  const OLD = "HOME MOVE: cash from a home move at retirement $130,000 (added to the portfolio in the retirement year; the Monte Carlo tabs only).";
  await mount(P0); let wd = await tab(/^withdrawal/), bt = await tab(/backtest/), wb = await tab(/what breaks/), md = await tab(/my data/);
  if (POST) {
    T("G-2 the Withdrawal tab says the cash joins its after-tax money, and when", /the \$130K of cash from your home move joins it in 2029 \(from v6\.60\)/.test(wd), (wd.match(/.{60}home move.{80}/) || [""])[0]);
    T("G-3 Backtest and What Breaks name it in the portfolio they start from", [bt, wb].every(t => /plus \$\d+K of cash from your home move, in today's dollars/.test(t)), (bt.match(/.{40}home move.{60}/) || ["bt"])[0] + "|" + (wb.match(/.{40}home move.{60}/) || ["wb"])[0]);
    T("G-4 no tab still says that one of these is left out", ![wd, bt, wb, md].some(t => /not your other income streams|income streams beyond Social Security|tabs do not include it|not Backtest or What Breaks|Only the Monte Carlo, Stress and Dashboard/.test(t)));
    const L = [["withdrawal", /^withdrawal/], ["taxes", /^taxes/], ["income", /^income/], ["monte", /monte/]], seen = {}; for (const [k, re] of L) seen[k] = await tab(re);
    T("G-5 the Taxes tab's yield line says the cash is included; the Monte Carlo tab says every tab counts it", /detected taxable holdings \(your home-move cash included\)/.test(seen.taxes) && /From v6\.60 the Withdrawal, Taxes, IRMAA, Roth, Backtest and What Breaks tabs count it too/.test(seen.monte) && !/leave streams out/.test(seen.income));
    T("G-10 on the example both tabs say its built-in wages are left out", /built-in part-time wages for spouse B are left out/.test(bt) && /built-in part-time wages for spouse B do not, though the tax on them is charged/.test(wb));
    T("G-11 the Withdrawal tab's pool starts with the cash in it, and says when it runs out", !/\$0 at retirement — the schedule starts with the holdings/.test(seen.withdrawal) && /plus the \$130K of cash from your home move, as entered \(from v6\.60\)/.test(seen.withdrawal));
    g.applyLoadedData({ portfolio: clone(cash(5000)), expenses: clone(X0), masterPrompt: "A plan.\n" + OLD + "\nMore." }); T("G-12 a saved plan description's old phrase is brought up to date at load", g.MASTER_PROMPT() === "A plan.\nHOME MOVE: cash from a home move at retirement $130,000 (added to the portfolio in the retirement year, in every projection).\nMore.", g.MASTER_PROMPT());
    await mount(withP(p => { p.otherAccounts = []; p.household = p.total401k; })); wd = await tab(/^withdrawal/); T("G-13 with nothing under Other accounts the pool is the cash alone, not $0", /Starting balance: \$0K today; the \$130K of cash/.test(wd) && !/\$0 at retirement — the schedule starts/.test(wd), (wd.match(/Drawn first:.{0,90}/) || [""])[0]);
    await mount(withP(p => { p.retireYear = 2026; })); T("G-14 a plan retired before its as-of quarter is told the cash is not counted", /not counted on any tab: retirement in 2026 falls before/.test(await tab(/monte/)));
    await mount(cash(-9000000)); wd = await tab(/^withdrawal/); wb = await tab(/what breaks/); T("G-15 a figure larger than the plan prints a dash, not NaN or Infinity", ![wd, wb].some(t => /NaN|Infinity/.test(t)), (wb.match(/.{30}Infinity.{20}/) || wd.match(/.{30}NaN.{20}/) || [""])[0]);
    await mount(cash(-105000, p => { p.incomeStreams = [RENT, JOB]; })); wd = await tab(/^withdrawal/); bt = await tab(/backtest/); wb = await tab(/what breaks/);
    T("G-6 a negative figure reads as money taken out", /the \$105K of cash for your home move comes out of its after-tax money in 2029, then out of your retirement holdings, then the rest/.test(wd) && /less \$\d+K of cash for your home move/.test(wb), (wd.match(/.{60}home move.{80}/) || [""])[0]);
    T("G-7 with streams, Backtest's coverage line counts the income paid that year", /Social Security, the pension and your other income \(≈ \$\d+K\/yr in today's dollars in 20\d\d\)/.test(bt), (bt.match(/Why the survival rate.{0,160}/) || ["no card"])[0]);
    T("G-8 no NaN on either tab", ![bt, wb, wd].some(t => /\bNaN\b|NaN%/.test(t)));
    await mount(cash(0)); wd = await tab(/^withdrawal/); T("G-9 with no move no line is shown", !/for your home move|from your home move/.test(wd));
  } else T(`G-2 ${KD("D-39, D-57")}: Backtest says it leaves the streams out, and My Data that six tabs leave the cash out`, /not your other income streams/.test(bt) && /tabs do not include it/.test(md));
  try { await act(async () => { root.unmount(); }); } catch (e) {}
}
finished = true;
console.log(`\nt123 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
