// t136 — v6.73: in the Roth comparison an unspent required withdrawal pays the year's bills. docs/SCOPE_D107_RMD_PAYS_TAX.md, FH-1 (a); D-107, D-108.
//   §A  by hand, 2027 to the dollar: all of the tax, part of it, a sale that no longer happens, tax withheld, a Medicare surcharge, a lost credit, a July plan
//   §B  by hand: a marketplace year whose credit was lost to a sale larger than the after-tax account
//   §C  EXTINCTION, from the balances: in a year that ends with withdrawal cash no account paid a bill; every year's cash pays the whole bill or all of itself
//   §D  EXTINCTION, by parser: every gain counted as income comes from a sale held to its account
//   §E  Stay under IRMAA stays under, and the credit's income is the year's income
//   §F  what it is worth on the plans the scope measured
//   §G  nothing else moves: every other engine, every plan with neither case, the declarations that changed
//   §H  the rendered app: the Roth tab's figure and sentence; every other tab against v6.72's
//   §I  the Field Manual and METHODOLOGY
// T136_SECTIONS is the negative controls' switch; W is H-3, the comparison of every other tab with v6.72's.
// usage: node t136_rmd_pays_tax.mjs v673   (the v6.72 leg pins both faults)
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { fedModel, IRMAA_T } from "./tables_v649.mjs";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "672";           // the prior build — spelled so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2026-12-31, D-107 — flips at v6.73]", KD8 = "[KNOWN DEFECT 2026-12-31, D-108 — flips at v6.73]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T136_SECTIONS || process.env.T136_SECTIONS.split(",").includes(x));
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .005) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(136); Math.random = () => _src();   // before the app loads
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const engine = async v => { const m = await import(`./app_${v}.mjs`); return { ...m.__test, ...m.__g, ...m.__engines }; };
const g = await engine(VER), fx = await import("./tools/fixture/households.mjs");
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (p, x = X0, G = g, pre = "bull") => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x), incomeFromForm: true }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PORTFOLIO(); };
const withP = f => { const p = clone(P0); f(p); return p; }, and = (...f) => p => f.forEach(x => x(p));
const row = (label, amount, start, end = "2060-12", freq = "monthly") => ({ cat: "Other", label, amount, freq, start, end, deductible: false, phase: "post" }), once = (label, amount, ym) => row(label, amount, ym, ym, "once"), LIVE = a => [row("Living", a, "2015-01")];
const inp = (R, o = {}) => ({ retireYear: R, rothAmount: 70000, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull", ...o });
const all = (G, R, o) => { const q = inp(R, o), W = G.withdrawalPlanSeries(q); return { D: G.computeWithdrawalPlan(q), B: G.computeTaxPlan({ ...q, ...W }), C: G.computeIrmaaPlan({ ...q, ...W }), S: G.mcIncomeTaxSchedule(R, q), T: G.rothYearTable(q), W }; };
// t135's couple: $55,200 of Social Security; $1,090,000 of Traditional in A's name and $206,000 in B's, $7,000 of it an annuity; $315,000 of Roth; $36,000 after tax, $15,000 of it an HSA
const NOWORK = [{ label: "none", type: "rental", monthly: 0, start: "2018-01", end: "2019-01", owner: "A", cola: false }];
const COUPLE = (R, asOf = "2027-01-04", f = () => {}) => withP(p => { p.asOf = asOf; p.dobA = "1958-06-01"; p.dobB = "1960-03-01"; p.retireYear = R; p.retireYearB = R; p.homeMoveCash = 0; p.workMagi = 0; p.incomeStreams = NOWORK; p.contributions = { ...p.contributions, contribPreTaxA: 0, contribRothA: 0, monthly401k: 0, contribPreTaxB: 0, contribRothB: 0, spouseBMonthly: 0, annualBonus: 0 }; f(p); });
const PEN = m => p => { p.incomeSources = { ...p.incomeSources, pension: typeof p.incomeSources.pension === "object" ? { ...p.incomeSources.pension, amount: m, monthly: m } : m }; };
const BORN = (a, b) => p => { p.dobA = a; p.dobB = b; }, ALONE = p => { p.single = true; p.incomeSources = { ...p.incomeSources, ssB: { ...p.incomeSources.ssB, planned: 0 } }; }, PREMIUM = (premium, size) => p => { p.acaBridge = { ...(p.acaBridge || {}), premium, size }; };
const OLD = BORN("1952-06-01", "1954-03-01"), APART = BORN("1953-06-01", "1966-03-01"), SMALL = k => p => { p.positions = (p.positions || []).map(x => ({ ...x, balance: Math.round((x.balance || 0) * k), trad: x.trad != null ? Math.round(x.trad * k) : x.trad, roth: x.roth != null ? Math.round(x.roth * k) : x.roth })); };
const YOUNG = p => { p.dobA = "1965-06-01"; p.dobB = "1966-03-01"; p.ssClaimA = null; p.ssStartA = "2032-06"; p.ssStartB = "2033-03"; PREMIUM(3200, 2)(p); };
const D27 = "2027-01-04", HH = [["the example", P0], ["the couple", COUPLE(2027)], ["one person", withP(p => { p.single = true; })], ["a spouse who works five years longer", withP(p => { p.retireYearB = p.retireYear + 5; p.contributions = { ...p.contributions, contribPreTaxB: 2000, spouseBMonthly: 2000 }; })]];
for (const k of Object.keys(fx.HOUSEHOLDS)) { load(P0); HH.push([k, fx.build(g, k)]); }
const PLANS = [["74 and 73, pension $2,000", COUPLE(2027, D27, and(BORN("1953-01-02", "1954-03-01"), PEN(2000))), LIVE(6700)], ["74 and 61 on a marketplace plan, pension $2,000", COUPLE(2027, D27, and(APART, PEN(2000), PREMIUM(1600, 1))), LIVE(6700)],
  ["the same with less saved, spends $4,500", COUPLE(2027, D27, and(APART, SMALL(.3), PREMIUM(1600, 1))), LIVE(4500)], ["the same, $4,500, more saved", COUPLE(2027, D27, and(APART, SMALL(.6), PREMIUM(1600, 1))), LIVE(4500)], ["one person of 75, pension $1,000", COUPLE(2027, D27, and(ALONE, PEN(1000), p => { p.dobA = "1952-06-01"; })), LIVE(4500)],
  ["pension $2,500, spends $6,700", COUPLE(2027, D27, PEN(2500)), LIVE(6700)], ["pension $6,000, spends $8,000", COUPLE(2027, D27, PEN(6000)), LIVE(8000)]];
const JULY = ["75 and 73, dated July 10", COUPLE(2024, "2027-07-10", and(OLD, PEN(1000))), LIVE(6000)];
const planP = (over = {}, G = g) => { const tl = G.PLAN_TIMELINE(), P = G.PORTFOLIO(), R = tl.targetRetireYear, eA = tl.dobA.year + tl.lifeExpA, eB = tl.dobB.year + tl.lifeExpB;
  return { single: !!tl.single, asOfYr: tl.asOfYear, retireYr: R, horizonYr: tl.single ? eA : Math.max(eA, eB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB.year, deathYr1: tl.single ? Infinity : Math.min(eA, eB),
    ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ...G.spousalTopUpFields(tl), ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month, pen: G.getPension(), penOwner: G.getPensionOwner(),
    stateRate: tl.stateTaxRate || 0, stateCode: P.stateCode || null, convTaxFunding: "taxable", taxableGainFrac: 0, acaPremium: (P.acaBridge || {}).premium || 0, acaSize: (P.acaBridge || {}).size || 0, ...G.retireStartBalances(R), laterB: G.laterBContribSeries(R),
    ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB, survivor: tl.single ? "A" : eA >= eB ? "A" : "B", taxableInit: G.taxableInitAll(), homeMove: G.homeMoveAtRetirement(R), workMagi: G.workMagi(), livedMagi: G.livedMagiFor(inp(R)), taxYieldPct: 2, currentConv: 70000, spendByYr: G.rothSpendByYr(R), ...G.rothFirstYear(R), ...over }; };
const FIX = a => [{ key: "f", label: "", policy: { kind: "fixed", amount: a } }], MENU = [...FIX(0), { key: "g", label: "70", policy: { kind: "fixed", amount: 70000 } }, { key: "h", label: "200", policy: { kind: "fixed", amount: 200000 } }, { key: "b12", label: "FILL12", policy: { kind: "fillBracket", rate: 12 } }, { key: "b22", label: "FILL22", policy: { kind: "fillBracket", rate: 22 } }, { key: "i", label: "IRMAA", policy: { kind: "irmaaCap" } }];
const worth = r => r.endTrad + r.endRoth + r.endTaxable;

if (!DUMP) console.log(`\nt136 — an unspent required withdrawal pays the year's bills (${VER})`);

if (ON("A")) {
  console.log("  A — by hand: a couple of 75 and 73, $55,200 of Social Security and $12,000 of pension");
  const one = (p, x, a = 0, o = {}) => { load(p, x); return g.runRothStrategies(planP({ horizonYr: 2027, ...o }), FIX(a))[0]; }, W = r => r.spendByYr[2027];
  // the Uniform Lifetime Table: 24.6 at 75 and 26.5 at 73, on what is not annuity money
  const RA = 1090000 / 24.6, RB = 199000 / 26.5, R = RA + RB, ROTH = 315000, G = 1.045, half = Math.sqrt(G);
  const f = (load(COUPLE(2027), LIVE(6000)), fedModel(VER, g.expectedInflation())), br = f.brackets(false, 2027), due = ti => { let t = 0, lo = 0; for (const [r, hi] of br) { t += Math.max(0, Math.min(ti, hi) - lo) * r; lo = hi; if (ti <= hi) break; } return t; };
  // half of Social Security counts, then 85% of it over $44,000, and $6,000; $33,200 off the return and $1,700 for each spouse past 65
  const tax = (rmd, conv, past65, div = 0, SS = 55200) => { const other = 12000 + rmd + conv, ss = Math.min(.85 * SS, 6000 + .85 * (other + div + SS / 2 - 44000)); return { t: due(other + ss - 33200 - 1700 * past65), agi: other + div + ss }; };
  const b0 = tax(R, 0, 2), P = COUPLE(2027, D27, and(OLD, PEN(1000))), NONE = { taxableInit: 0 };
  T("A-0 SETUP: by hand the two withdrawals are $44,308.94 and $7,509.43 and the tax on the year is $8,310.88", near(RA, 44308.94) && near(RB, 7509.43) && near(b0.t, 8310.88) && near(b0.agi, 110124, .01), J([RA, RB, b0]));
  const a = one(P, LIVE(6000), 0, NONE), over = R - 4800;
  T(`A-1 no after-tax money, spending $72,000: the withdrawals leave $47,018, and ${POST ? "that pays the tax; Roth is not touched" : KD + " Roth pays the tax beside it"}`, near(a.endRoth, (ROTH - (POST ? 0 : b0.t)) * G, 1) && near(a.endTaxable, (over - (POST ? b0.t : 0)) * G, 1) && near(a.endTrad, (1296000 - R) * G, 1) && a.totTax === 8311, J([a.endRoth, a.endTaxable, a.endTrad, a.totTax]));
  const b = one(P, LIVE(9500), 0, NONE), ob = R - 46800;
  T(`A-2 …spending $114,000 leaves $5,018: ${POST ? "all of it goes to the tax and Roth pays the other $3,293" : KD + " it is saved, and Roth pays all of the tax"}`, near(b.endTaxable, POST ? 0 : ob * G, 1) && near(b.endRoth, (ROTH - b0.t + (POST ? ob : 0)) * G, 1), J([b.endTaxable, b.endRoth, ob]));
  // $36,000 after tax, four tenths of it gain; the $21,000 that is not the HSA pays $420 of dividends. At 0% on the gain the ends match; the year's income does not
  const c = one(P, LIVE(6000), 0, { taxableGainFrac: .4 }), bc = tax(R, 0, 2, 420);
  T(`A-3 $36,000 after tax, 40% of it gain: ${POST ? "nothing is sold, so the year's income is $110,901" : KD + " $8,354 is sold beside the cash, and its gain is income"}`, near(c.magiByYr[2027], bc.agi + (POST ? 0 : .4 * bc.t), 1) && near(c.endTaxable, (36000 + over - bc.t) * G, 1) && near(c.endRoth, ROTH * G, 1), J([c.magiByYr[2027], bc]));
  // A is 75 and B 61: only A's withdrawal and A's $39,600 of Social Security, and B converts $40,000 with its tax withheld. One spouse past 65
  const Q = COUPLE(2027, D27, and(BORN("1952-06-01", "1966-03-01"), PEN(1000), PREMIUM(0, 0))), d = one(Q, LIVE(7500), 40000, { ...NONE, convTaxFunding: "withhold" }), e = one(Q, LIVE(6000), 40000, { ...NONE, convTaxFunding: "withhold" }), bd = tax(RA, 40000, 1, 0, 39600), od = RA - 38400;
  T(`A-4 B converts $40,000 and has the tax withheld: ${POST ? "the $5,909 left of A's withdrawal pays first and only the rest is withheld; with more left than the tax, none is" : KD + " all of the tax is withheld either way"}`, near(d.endRoth, (ROTH + 40000 - bd.t + (POST ? od : 0)) * G, 1) && near(e.endRoth, (ROTH + 40000 - (POST ? 0 : bd.t)) * G, 1) && near(e.endTaxable, (RA - 20400 - (POST ? bd.t : 0)) * G, 1) && od > 5900 && od < bd.t, J([d.endRoth, e.endRoth, e.endTaxable, bd, od]));
  // $300,000 of income in each of the last two working years: the third row of 2027's table for a couple, both on Medicare
  const h = one({ ...P, workMagi: 300000 }, LIVE(6000), 0, NONE), sur = 2 * IRMAA_T[2027].SUR[2];
  T(`A-5 a $5,980 Medicare surcharge ${POST ? "is paid from it too" : KD + " comes out of Roth too"}`, sur === 5980 && h.totIrmaa === sur && near(h.endRoth, (ROTH - (POST ? 0 : b0.t + sur)) * G, 1) && near(h.endTaxable, (over - (POST ? b0.t + sur : 0)) * G, 1), J([h.totIrmaa, h.endRoth, h.endTaxable]));
  // B on a marketplace plan, whose whole credit the conversion loses. $51,600 comes in and $50,400 goes out, so $1,200 of income is over as well
  const m = one(COUPLE(2027, D27, and(BORN("1952-06-01", "1966-03-01"), PEN(1000), PREMIUM(1600, 1))), LIVE(4200), 40000, NONE), lost = m.acaByYr[2027].ref - m.acaByYr[2027].credit;
  T(`A-6 income over spending pays first, then ${POST ? "the withdrawal, the tax and then a lost marketplace credit" : KD + " Roth, though $44,309 of the withdrawal is in hand"}`, lost > 900 && near(W(m).sparePaid, 1200) && near(m.endRoth, (ROTH + 40000 - (POST ? 0 : bd.t + lost - 1200)) * G, 1) && near(m.endTaxable, (RA - (POST ? bd.t + lost - 1200 : 0)) * G, 1), J([lost, W(m), m.endRoth, m.endTaxable]));
  // dated July 10 of a year already under way: half of the withdrawal, the spending and the bill are still to come
  const k = one(JULY[1], LIVE(6000), 0, NONE), k2 = one(JULY[1], LIVE(9500), 0, NONE);
  T(`A-7 dated July 10: ${POST ? "half of what the withdrawals leave pays the half of the tax still to come; at $9,500 a month it pays all it has" : KD + " Roth pays it"}`, near(k.endRoth, (ROTH - (POST ? 0 : b0.t / 2)) * half, 1.5) && near(k.endTaxable, (over - (POST ? b0.t : 0)) / 2 * half, 1.5) && near(k2.endRoth, (ROTH - (b0.t - (POST ? ob : 0)) / 2) * half, 1.5) && near(k2.endTaxable, POST ? 0 : ob / 2 * half, 1.5), J([k.endRoth, k.endTaxable, k2.endRoth, k2.endTaxable]));
  // a $40,000 cost in March, already paid: the whole year's withdrawal has $7,018 over, but the months from July have $23,509, and those pay their half of the bill
  const n = one(JULY[1], [...LIVE(6000), once("Roof", 40000, "2027-03")], 0, NONE);
  T(`A-8 …and it is the months' own, where a cost in March is behind the plan${POST ? "" : " " + KD}`, near(n.endRoth, (ROTH - (POST ? 0 : b0.t / 2)) * half, 1.5) && near(n.endTaxable, (over - (POST ? b0.t : 0)) / 2 * half, 1.5), J([n.endRoth, n.endTaxable]));
  if (POST) T("A-9 …and the year says so: what spending left of the withdrawal, and the part of it that paid a bill", near(W(a).rmdOver, over) && near(W(a).rmdPaid, b0.t) && near(W(b).rmdOver, ob) && near(W(b).rmdPaid, ob) && near(W(h).rmdPaid, b0.t + sur) && near(W(m).rmdPaid, bd.t + lost - 1200) && near(W(k).rmdOver, over / 2) && near(W(k).rmdPaid, b0.t / 2), J([a, b, h, m, k].map(r => [W(r).rmdOver, W(r).rmdPaid])));
}

if (ON("B")) {
  console.log("  B — by hand: a marketplace couple, $24,000 of pension, $4,350 a month of spending, $40,000 converted, 60% of the after-tax money gain");
  load(COUPLE(2027, D27, and(YOUNG, PEN(2000))), LIVE(4350)); const r = g.runRothStrategies(planP({ horizonYr: 2027, taxableGainFrac: .6 }), FIX(40000))[0], a = r.acaByYr[2027];
  // the $36,000 is all sold: $28,200 for spending and the last $7,800 toward the bills. The line is four times the 2026 poverty guideline for two
  const income = 24000 + 40000 + .6 * 36000 + 420, line = 4 * (15960 + 5680);
  T(`B-1 the year's income is $86,020, under the $86,560 line: ${POST ? "the credit is $38,400 of premium less 10.22% of it, $29,609" : KD8 + " it is figured on $104,719, and all of the credit is lost"}`, income === 86020 && line === 86560 && r.magiByYr[2027] === income && (POST ? near(a.counted, income) && !a.over && near(a.credit, 38400 - .1022 * income) : near(a.counted, 104718.98) && a.over && a.credit === 0), J([income, line, r.magiByYr[2027], a]));
  const w = [30000, 40000].map(c => g.runRothStrategies(planP({ taxableGainFrac: .6 }), FIX(c))[0]), k = w.map(x => Math.round(x.estateToday / 1000));
  T(`B-2 …over the plan ${POST ? "no year is over the line, and $40,000 a year ends above $30,000" : KD8 + " 2027 and 2029 read as over it, and $40,000 a year ends below $30,000"}`, J(Object.entries(w[1].acaByYr).filter(([, x]) => x.over).map(([y]) => y)) === J(POST ? [] : ["2027", "2029"]) && J(k) === J(POST ? [2417, 2425] : [2417, 2323]), J([k, w[1].acaByYr]));
}

if (ON("C") && POST) {
  console.log("  C — the books, account by account");
  let n = 0, left = 0, part = 0, acaN = 0, bad = [], badS = [], badA = [];
  for (const [nm, p, x] of [...PLANS, JULY, ...HH.filter(([k]) => ["the example", "rmd73", "a spouse who works five years longer", "selfEmployed"].includes(k))]) for (const fund of ["taxable", "withhold"]) {
    load(p, x); const P = planP({ convTaxFunding: fund, taxableGainFrac: .4 }), y0 = Math.max(P.retireYr, P.asOfYr), full = g.runRothStrategies(P, MENU), cut = [...Array(P.horizonYr - y0 + 1)].map((_, i) => g.runRothStrategies({ ...P, horizonYr: y0 + i }, MENU));
    const o = full[0]._openA, open = { totTax: 0, totIrmaa: 0, totAcaLoss: 0, unpaidToday: 0, endTrad: o.tradA + o.tradB, endRoth: o.rothA + o.rothB, endTaxable: o.taxBal };
    MENU.forEach((m, j) => { for (let i = 0; i < cut.length; i++) { const y = y0 + i, july = nm === JULY[0], s = july && !i ? .5 : 1, a = i ? cut[i - 1][j] : open, b = cut[i][j], sp = full[j].spendByYr[y], lost = b.totAcaLoss - a.totAcaLoss, paid = ((b.totTax - a.totTax) + (b.totIrmaa - a.totIrmaa) + lost) * s, lb = (P.laterB || {})[y] || {}, short = (b.unpaidToday - a.unpaidToday) * g.planDollarFactor(y, P.asOfYr);
      const step = july && i === 1 ? Math.sqrt(1 + g.expectedInflation()) : 1, gr = 1.045 ** s, tag = `${nm} ${fund} ${m.label || "none"} ${y}`; n++;   // January raises a part year's balances by the inflation of the months gone
      const want = (worth(a) * step - sp.need - (paid - sp.sparePaid) + short) * gr + (lb.trad || 0) + (lb.roth || 0); if (!near(worth(b), want, 9)) bad.push(`${tag}: ${Math.round(worth(b) - want)}`);
      if (sp.rmdOver > 1 && sp.rmdOver < paid - sp.sparePaid - 6) part++; if (sp.rmdPaid > 1 && lost > 1) acaN++;
      if (!(sp.rmdOver >= 0 && sp.rmdPaid >= 0 && sp.rmdPaid <= sp.rmdOver + .01 && (near(sp.rmdPaid, sp.rmdOver, .01) || near(sp.rmdPaid + sp.sparePaid, Math.max(0, paid), 6)))) badS.push(`${tag}: ${Math.round(sp.rmdPaid)} of ${Math.round(sp.rmdOver)}, bill ${Math.round(paid)}`);
      // a year that ends with some of it: Traditional gave up spending's part, the withdrawal and the conversion, Roth gave up spending's part, after-tax money spending's part, and no account paid a bill
      if (sp.rmdOver - sp.rmdPaid > 1) { left++; const cv = (full[j].convByYr[y] || 0) * s, k = v => Math.round(v), dT = b.endTrad - ((a.endTrad * step - sp.fromTrad - sp.fromRmd - sp.rmdOver - cv) * gr + (lb.trad || 0)), dR = b.endRoth - ((a.endRoth * step - sp.fromRoth + cv) * gr + (lb.roth || 0)), dX = b.endTaxable - (a.endTaxable * step - sp.fromTaxable + sp.rmdOver - sp.rmdPaid - Math.min(0, lost)) * gr;
        if (![dT, dR, dX].every(v => near(v, 0, 5))) badA.push(`${tag}: ${[dT, dR, dX].map(k)}`); } } });
  }
  T(`C-1 [EXTINCTION] in each of the ${left} years that end with withdrawal cash in hand, no account paid a bill: Traditional, Roth and after-tax money each move by spending, the withdrawal and the conversion alone`, !badA.length && left > 900, J([badA.length, left]) + badA.slice(0, 5).join(" | "));
  T(`C-2 in every year it pays the whole bill or all of itself, never more (${part} years it pays part, ${acaN} it meets a lost marketplace credit)`, !badS.length && part > 100 && acaN > 10, J([badS.length, part, acaN]) + badS.slice(0, 5).join(" | "));
  T(`C-3 …and each year's money is the last year's, less spending and the bills unspent income did not pay, grown at 4.5% (${n} years)`, !bad.length && n > 2300, J([bad.length, n]) + bad.slice(0, 5).join(" | "));
}

if (ON("D")) {
  console.log("  D — by parser");
  const { Parser } = require("acorn"), AST = Parser.extend(require("acorn-jsx")()).parse(SRC, { ecmaVersion: 2022, sourceType: "module" }), fn = AST.body.map(s => s.declaration || s).find(s => s.type === "FunctionDeclaration" && s.id.name === "runRothStrategies"), src = x => SRC.slice(x.start, x.end).replace(/\s+/g, " ");
  const calls = [], sets = []; (function w(x, up) { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(y => w(y, up)); if (typeof x.type !== "string") return; const here = [...up, x];
    if (x.type === "CallExpression" && x.callee.name === "realizeGain") calls.push([x, up]); if (x.type === "VariableDeclarator" && x.init && x.id.type === "Identifier") sets.push([x.id.name, x.init, x.start]); if (x.type === "AssignmentExpression" && x.operator === "=" && x.left.type === "Identifier") sets.push([x.left.name, x.right, x.start]);
    for (const k of Object.keys(x)) if (!["loc", "start", "end"].includes(k)) w(x[k], here); })(fn, []);
  // a sale is held when it is Math.min(…) with its own pool in it, there or at the last place it was set; one inside ltcgF(…) only sizes the next sale
  const held = (e, pool) => e.type === "CallExpression" && src(e.callee) === "Math.min" && e.arguments.some(q => new RegExp(`\\b${pool}\\b`).test(src(q)));
  const kind = ([c, up]) => { const [sale, pool] = c.arguments; if (up.some(q => q.type === "CallExpression" && q.callee.name === "ltcgF")) return "sizes"; if (held(sale, src(pool))) return "held"; const last = sale.type === "Identifier" && sets.filter(q => q[0] === sale.name && q[2] < c.start).pop(); return last && held(last[1], src(pool)) ? "held" : "free"; };
  const got = calls.map(kind), count = k => got.filter(x => x === k).length, free = calls.filter((c, i) => got[i] === "free").map(([c]) => src(c));
  T(`D-1 [EXTINCTION] of the ${calls.length} gains the Roth comparison works out, three size a sale and ${POST ? "the other seven come from a sale held to its account" : KD8 + " one of the other seven is on a sale that is not held to its account"}`, calls.length === 10 && count("sizes") === 3 && (POST ? count("held") === 7 : count("held") === 6 && J(free) === J(["realizeGain(_saleI, taxBal, taxBasisA)"])), J([got, free]));
}

if (ON("E") && POST) {
  console.log("  E — Stay under IRMAA, and the credit's income");
  let n = 0, tight = 0, cash = 0; const bad = [];
  for (const [nm, p, x] of [...PLANS, ...HH]) for (const gain of [0, .4]) for (const fund of ["taxable", "withhold"]) { load(p, x); const r = g.runRothStrategies(planP({ taxableGainFrac: gain, convTaxFunding: fund }), MENU)[5]; for (const y in r.irmaaSolveByYr) { const s = r.irmaaSolveByYr[y], magi = r.magiByYr[y]; if (!(s.conv > 0)) continue; n++; if (s.est1 > s.target) tight++; if (r.spendByYr[y].rmdPaid > 1) cash++; if (magi > s.target + 1 || !near(magi, s.est, 1.5)) bad.push(`${nm} ${gain} ${fund} ${y}: ${Math.round(magi - s.target)} over, ${Math.round(magi - s.est)} off`); } }
  T(`E-1 no year Stay under IRMAA converts in is over its line, and its estimate is the year's income to $1.50 (${n} years, ${tight} at the line, ${cash} with withdrawal cash paying a bill)`, !bad.length && n > 700 && tight > 600 && cash > 25, J([bad.length, n, tight, cash]) + bad.slice(0, 5).join(" | "));
  // before any Social Security all of the income is taxable, so the income the credit is figured on is the year's own: a young couple, and one whose older spouse has withdrawals and no benefit
  const NOSS = p => { p.incomeSources = { ...p.incomeSources, ssA: { ...p.incomeSources.ssA, planned: 0 }, ssB: { ...p.incomeSources.ssB, planned: 0 } }; }; let nA = 0, empty = 0, nR = 0; const badA = [], badR = [];
  for (const m of [0, 1000, 2000, 3000, 5000, 7000]) for (const s of [3000, 4350, 6700]) for (const gain of [.2, .6]) { load(COUPLE(2027, D27, and(YOUNG, PEN(m))), LIVE(s)); for (const y of [2027, 2028]) for (const c of [0, 20000, 40000, 70000]) { const r = g.runRothStrategies(planP({ taxableGainFrac: gain, horizonYr: y }), FIX(c))[0], a = r.acaByYr[y]; if (!a) continue; nA++; if (r.endTaxable < 100) empty++; if (!near(a.counted, r.magiByYr[y], 9)) badA.push(`${m} ${s} ${gain} ${c} ${y}: ${Math.round(a.counted)} for ${Math.round(r.magiByYr[y])}`); } }
  for (const k of [.15, .2, .3, .4]) for (const s of [1500, 2500, 3500]) for (const gain of [.3, .6]) { load(COUPLE(2027, D27, and(APART, NOSS, SMALL(k), PREMIUM(1600, 1), PEN(2000))), LIVE(s)); for (const y of [2027, 2028]) for (const c of [0, 10000, 20000, 40000]) { const r = g.runRothStrategies(planP({ taxableGainFrac: gain, horizonYr: y }), FIX(c))[0], a = r.acaByYr[y]; if (!a) continue; const sp = r.spendByYr[y]; if (sp.rmdPaid > 1 && a.ref - a.credit > 100) nR++; if (!near(a.counted, r.magiByYr[y], 9)) badR.push(`${k} ${s} ${gain} ${c} ${y}: ${Math.round(a.counted)} for ${Math.round(r.magiByYr[y])}`); } }
  T(`E-2 a marketplace year's credit is figured on the income that year ends with, to $9, whatever is left after tax (${nA} years, ${empty} of them ending with nothing there)`, !badA.length && nA > 250 && empty > 100, J([badA.length, nA, empty]) + badA.slice(0, 5).join(" | "));
  T(`E-3 …and where a withdrawal pays part of a lost credit, on the sale that is left (${nR} years)`, !badR.length && nR > 40, J([badR.length, nR]) + badR.slice(0, 5).join(" | "));
}

if (ON("F")) {
  console.log("  F — what it is worth");
  const k = (p, x, o) => { load(p, x); return g.runRothStrategies(planP(o), MENU).map(r => Math.round(r.estateToday / 1000)); }, a = k(P0), b = k(PLANS[0][1], PLANS[0][2]), c = k(PLANS[1][1], PLANS[1][2]), d = k(PLANS[5][1], PLANS[5][2]);
  const WANT = POST ? [[1335, 1375, 1311, 1389, 1297, 1327], 1800, [2057, 2089, 2041, 2101, 2086, 2097], [2039, 2089, 2067, 2092, 2068, 2080]] : [[1333, 1375, 1311, 1389, 1297, 1327], 1792, [2042, 2084, 2038, 2093, 2085, 2096], [2033, 2084, 2063, 2087, 2064, 2076]];
  T(`F-1 the example: $${WANT[0][0].toLocaleString("en-US")}K with nothing converted, and filling the 12% bracket is still its best of six`, J(a) === J(WANT[0]) && Math.max(...a) === a[3], J(a));
  T(`F-2 a couple of 74 and 73 who no longer convert: $${WANT[1].toLocaleString("en-US")}K whatever is asked for`, b.every(v => v === WANT[1]), J(b));
  T(`F-3 a couple of 74 and 61: ${POST ? "filling the 12% bracket is best" : KD + " staying under IRMAA reads best"}`, J(c) === J(WANT[2]) && Math.max(...c) === c[POST ? 3 : 5], J(c));
  T("F-4 a $2,500 pension, spending $6,700", J(d) === J(WANT[3]), J(d));
}

if (ON("G") && POST) {
  console.log("  G — nothing else moves");
  if (!existsSync(join(HERE, `app_${C_PRIOR}.jsx`))) console.log("    (G skipped: no prior build in this folder)");
  else {
    const h = await engine(C_PRIOR), bad = [], stray = []; let n = 0, bare = 0;
    const engines = G => { const R = G.PLAN_TIMELINE().targetRetireYear, o = {}; for (const pre of ["bull", "bear"]) { G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); const x = all(G, R, { scenarioPreset: pre }); o["tabs " + pre] = [x.D.schedule, x.D.avgWR, x.B.rows, x.B.today, x.C.rows, x.S, x.T, x.W, G.whatBreaksAnnualTax(R, R + 25, inp(R)), G.rothRoomYears(inp(R, { line: "irmaa", scenarioPreset: pre }))]; }
      _src = mulberry(20261231); o.six = G.runMonteCarlo(R, 150, {}); _src = mulberry(20261231); o.thirty = G.runExtendedMC(R, 30, 150, { ltcShocks: true, mortality: true }); return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, J(v)])); };
    const roth = (G, o = {}) => [planP(o, G), planP({ convTaxFunding: "withhold", taxableGainFrac: .4, ...o }, G)].map(P => G.runRothStrategies(P, MENU));
    for (const [nm, p, x] of [...HH, ...PLANS, JULY]) { n++; const r = [h, g].map(G => { load(p, x, G); return engines(G); }), d = Object.keys(r[0]).filter(k => r[0][k] !== r[1][k]); if (d.length) bad.push(`${nm}: ${d}`);
      const q = [h, g].map(G => { load(p, x, G); return [roth(G), roth(G, { spendByYr: undefined, acaPremium: 0 })]; }), used = q[1][0].flat().some(s => Object.values(s.spendByYr).some(v => v.rmdPaid > 0)), aca = q[1][0].flat().some(s => Object.keys(s.acaByYr).length), same = J(q[0][0]) === J(q[1][0]);
      if (!used && !aca ? !same : used && same) stray.push(nm); if (J(q[0][1]) !== J(q[1][1])) stray.push(nm + " without spending"); if (q[1][1].flat().every(s => !s.spendByYr || !Object.keys(s.spendByYr).length)) bare++; }
    T(`G-1 the Withdrawal, Taxes, IRMAA and What Breaks figures, the Roth tab's year table and both Monte Carlos are v6.72's to the bit on ${n} plans`, !bad.length && n > 25, bad.join(" | "));
    // spending so high that nothing of a withdrawal is ever left, and nobody on a marketplace plan
    const HIGH = [[OLD, 12000], [OLD, 14000], [BORN("1958-06-01", "1960-03-01"), 10500], [and(ALONE, BORN("1952-06-01", "1954-03-01")), 9000], [and(OLD, PEN(3000)), 13500]].map(([f, s]) => { const r = [h, g].map(G => { load(COUPLE(2027, D27, f), LIVE(s), G); return roth(G); }); return [J(r[0]) === J(r[1]), r[1].flat().every(q => Object.values(q.spendByYr).every(v => v.rmdPaid === 0))]; });
    T(`G-2 …and so is the Roth comparison on each plan with no withdrawal left unspent and no marketplace year (${HIGH.length} plans); it moves on the plans that have one; and a run handed no spending reads as it did, on all ${bare}`, !stray.length && bare === n && HIGH.length === 5 && HIGH.every(q => q[0] && q[1]), J([stray, bare, HIGH]));
    const clean = x => Array.isArray(x) ? x.map(clean) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : clean(v)])) : typeof x === "string" ? x.replace(/v6\.(72|73)\b/g, "v6.xx") : x, { Parser } = require("acorn"), JSXP = Parser.extend(require("acorn-jsx")());
    const tops = s => { const m = new Map(); for (const st of JSXP.parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; while (m.has(k)) k += "'"; m.set(k, J(clean(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort(), LIST = ["DOCS_HTML", "DangerCloseMain", "runRothStrategies"];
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
  const mount = async () => { await unmount(); _src = mulberry(20261231); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = X0) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); await mount(); };
  const QA = s => [...BD().querySelectorAll(s)], btn = re => QA("button").find(b => re.test(b.textContent || ""));
  const text = (e = BD()) => { const w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
  const tabNames = () => QA("button.tab").map(b => b.textContent.trim().toLowerCase());
  const tab = async n => { if (!tabNames().includes(n)) await click(btn(/SHOW ALL TABS/)); await click(QA("button.tab").find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); return text(); };
  const settle = async n => { let a = await tab(n), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  if (DUMP) { const o = {}; await open(PLANS[0][1], PLANS[0][2]); await flush(2500); if (tabNames().length < 20) await click(btn(/SHOW ALL TABS/)); for (const n of tabNames()) if (!/^(docs|skins)$/.test(n)) { await settle(n); o[n] = text(); } writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }
  const SAYS = "and pays its taxes from them too, out of any required withdrawal left unspent before anything is sold, so its lifetime tax", fm = v => `$${(v / 1e6).toFixed(2)}M`;
  if (ON("H")) {
    load(P0); const e = g.runRothStrategies(planP({ currentConv: 0 }), FIX(0))[0].estateToday; await open(P0); await flush(1500); const t = await settle("roth"), s = (t.match(/projects the largest estate.{0,160}/) || [""])[0];
    T(`H-1 the Roth tab on the example compares its best with no conversions at the engine's ${fm(e)}`, s.includes(`vs ${fm(e)} with no conversions`) && fm(e) === (POST ? "$1.34M" : "$1.33M"), J([e, s]));
    T(`H-2 …and ${POST ? "says what the taxes come out of first" : KD + " does not say what the taxes come out of first"}`, t.includes(SAYS) === POST, (t.match(/each one pays for your spending.{0,260}/) || [""])[0]);
  }
  if (ON("W") && POST) {
    if (!existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) console.log("    (H-3 skipped: no prior build in this folder)");
    else { const err = [], dump = v => { const f = join(HERE, `.t136_${process.pid}_${v}.json`), r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { encoding: "utf8", timeout: 2400000 }), o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f); if (!o) err.push(v, (r.stderr || "").slice(0, 200)); return o; };
      const a = dump(VER), b = dump(C_PRIOR), v = s => String(s).replace(/v6\.(72|73)/g, "v6.xx"), names = a && b ? Object.keys(b) : [], off = names.filter(n => v(a[n]) !== v(b[n]));
      T(`H-3 on a couple of 74 and 73 with cash left of every withdrawal, the Roth tab alone reads differently from v6.72's (${names.length} tabs)`, !err.length && names.length > 22 && J(off) === J(["roth"]), err.join(" ") || J(off) + off.filter(n => n !== "roth").map(n => { const x = v(a[n]), y = v(b[n]); let i = 0; while (x[i] === y[i]) i++; return `${n}: “${x.slice(Math.max(0, i - 60), i + 80)}” was “${y.slice(Math.max(0, i - 60), i + 80)}”`; }).join(" | ")); }
  }
  await unmount();
}

if (ON("I") && POST) {
  console.log("  I — the Field Manual and METHODOLOGY");
  const d = g.DOCS_HTML ? (typeof g.DOCS_HTML === "function" ? g.DOCS_HTML() : g.DOCS_HTML) : SRC, plain = String(d).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  T("I-1 the Field Manual says what the withdrawal cash pays and when, that the rest is saved, what v6.72 did, and the credit's fault beside it", /An unspent required withdrawal pays the year’s tax \(v6\.73\)\./.test(plain) && /What spending leaves of the year’s required withdrawal pays those bills next, before anything is sold or withheld from a conversion, and the rest of it goes to after-tax savings \(from v6\.73\)\./.test(plain) && /pays each year’s tax out of that extra income, then an unspent required withdrawal, then the accounts;/.test(plain) && /or out of your Roth while the cash sat there/.test(plain) && /count gain on a bigger sale than the after-tax account holds/.test(plain));
  const md = ["..", "."].map(x => join(HERE, x, "METHODOLOGY.md")).find(existsSync), m = md ? readFileSync(md, "utf8").replace(/\s+/g, " ") : "";
  T("I-2 METHODOLOGY has its section, with both hand cases, and no longer says the withdrawal does not pay", /## An unspent required withdrawal \(v6\.73\)/.test(m) && /\$9,628/.test(m) && /\$104,719/.test(m) && /D-107/.test(m) && /D-108/.test(m) && !/\*\*An unspent required withdrawal\*\* does not pay the year's tax first/.test(m) && !m.includes("{{"), md || "no METHODOLOGY.md here");
}

finished = true; console.log(`\nt136 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
