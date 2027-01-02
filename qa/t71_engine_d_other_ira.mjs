// t71 — ENGINE D CONVERTS AN OTHER-ACCOUNTS TRADITIONAL IRA, AND CARRIES IT CORRECTLY (v6.08, D-34)
// Run: node t71_engine_d_other_ira.mjs v608   |   node t71_engine_d_other_ira.mjs v607
//
// THE DEFECTS THIS EXISTS FOR (docs/SCOPE_D34_ENGINE_D_OTHER_IRA_V608.md). Engine D — `computeWithdrawalPlan`, the Withdrawal tab, whose
// spending-draw series Engines A, B and C also read — holds a Traditional IRA entered under Other accounts in its Priority-1 pool, tracked
// by `taxOrd` (ordinary money) and `taxRmdA`/`taxRmdB` (the RMD-bearing part). Through v6.07:
//   · its Roth conversion was `min(slider, tradNotional_boy − rmd_y)`, figured BEFORE the draws: the cap subtracted that IRA's RMD from
//     bucket money, ignored the year's bucket spending draw (so where the slider outran the buckets it converted money already spent), and
//     the IRA itself was NEVER converted, though Engines B and C convert it;
//   · the IRA's RMD tracker had no growth site, so its RMD was figured on the opening balance less withdrawals — never on the account's
//     prior year-end balance (Treas. Reg. §1.408-8(b)(2)) — and its own RMD left it pro rata across the whole pool instead of whole.
// From v6.08 the conversion is figured after the draws, bucket money first and then the IRA (never annuity money); the tracker grows
// inside the ordinary sub-pool and the RMD leaves it as identified dollars.
//
// GATED PER LEG (OPERATIONS §B2). The v6.07 leg pins the defects ([KNOWN DEFECT]); the v6.08 leg asserts the fix.
// INDEPENDENCE (§B): an oracle re-implements the pool's trackers, the RMD and the conversion year by year with its OWN Uniform Lifetime
// divisors (Pub 590-B) and SECURE 2.0 start ages, in BOTH rule sets. It takes from the engine only the mechanical series — the bucket and
// pool draws and the published end-of-year balances — and must reproduce the engine to the cent under the leg's own rules, and FAIL to
// under the other leg's rules (so the fixtures exercise the change). The seeds are the portfolio rows and `retireStartBalances`' primitives.
import { contribMonths, contribBonuses } from "./months_v669.mjs";   // v6.69 (D-103): the planned contributions counted by the month
import { createRequire } from "module";
import { existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath, pathToFileURL } from "url";
import "./env_dom.mjs";
let _s = 42; Math.random = () => { _s = (_s * 1103515245 + 12345) & 0x7fffffff; return _s / 0x7fffffff; };
if (!globalThis.URL.createObjectURL) globalThis.URL.createObjectURL = () => "blob:stub";
if (!window.URL.createObjectURL) window.URL.createObjectURL = () => "blob:stub";
globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true;
console.error = () => {}; console.warn = () => {};

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v608";
const KNOWN_VERSIONS = ["v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST = ["v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so register_tag2 widens it each release
const U662 = ["v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // v6.62 (D-92): the Roth amounts by year, not a slider; an array, so the next registration widens it
const { __g: g, __engines: E } = await import(pathToFileURL(join(HERE, `app_${VER}.mjs`)).href);
if (["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) g.PORTFOLIO().homeMoveCash = 0;   // v6.60 (D-39): the example's $130,000 of home-move cash now reaches these tabs; this suite's subject is not that cash, so it runs without it and every v6.59 pin must hold as it stood. t123 holds the cash. An array, so the next registration widens it
// v6.18 (D-41): Engine D reads the expense table year by year, which moved three §D figures (lifetime RMDs and a cap-year conversion). PIN18 picks the v6.18 figures (measured at the build);
// the v6.18 leg is ALSO run with DC_V617_SPENDING=1 — each plan loaded with v6.17's spending as a table (qa/tools/v617_spending.mjs, split
// at that plan's own Medicare year) — where every v6.17 figure must still come out exactly: the attribution of each move to the read.
const POST_D41 = ["v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the registrar widens it
const SPEND17 = POST_D41 && process.env.DC_V617_SPENDING === "1";
const PIN18 = POST_D41 && !SPEND17;
const P41 = (v617, v618) => PIN18 ? v618 : v617;
// v6.21 (D-42): the example's table carries four $40,000 car rows from 2037, which Engine D now spends, so every example figure here that
// rides on its draws after 2036 moved. PIN21 picks the v6.21 figures (measured at the build). The v6.21 leg is ALSO run with
// DC_V620_TABLE=1 — the example's table without its car rows, which is v6.20's — and there every v6.20 figure must come out exactly: that
// second run attributes each move to the rows alone (runsuite.sh, "<suite>-<cur>-table620"; t84 C proves v6.21 on that table IS v6.20).
const POST_D42 = ["v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the registrar widens it
const TABLE620 = POST_D42 && process.env.DC_V620_TABLE === "1";
const PIN21 = POST_D42 && !TABLE620;
const P42 = (v620, v621) => PIN21 ? v621 : v620;
// v6.30 (D-60; docs/SCOPE_D60_DOLLAR_UNITS_V630.md): Engine D carries today's balances to the retirement year at the plan's inflation (DU-7 (a))
// — the buckets, the pool and its ordinary, gains and RMD-bearing trackers — and leaves the cost basis nominal. The oracle seeds the same way:
// × RB = (1+i)^(retire − as-of), i the base preset's inflation (Σ prob × inflation over this module's SCENARIOS table), never the engine's
// helper; 1 on every earlier leg. §D's lifetime-RMD and conversion pins are then the VALIDATED oracle's own figures on the v6.30 leg.
const U630 = ["v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so register_tag2 widens it each release
const RBof = W => U630 ? Math.pow(1 + Object.values(g.SCENARIOS()).reduce((t, sc) => t + sc.prob * sc.inflation, 0), W._tlW.targetRetireYear - W._tlW.asOfYear) : 1;
const { v617Table } = await import(pathToFileURL(join(HERE, "tools", "v617_spending.mjs")).href);
if (SPEND17) console.log("  (DC_V617_SPENDING=1 — v6.17's spending, as a table: every v6.17 figure must come out exactly)");
if (TABLE620) console.log("  (DC_V620_TABLE=1 — v6.20's table, the car rows removed: every v6.20 figure must come out exactly)");
const EX0 = JSON.parse(JSON.stringify(g.EXPENSES())).filter(e => !(TABLE620 && e && e.label === "Replacement car"));   // v6.21: TABLE620 → v6.20's table

let pass = 0, fail = 0;
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + d : ""}`); } };
const usd = n => "$" + Math.round(n).toLocaleString();
const clone = o => JSON.parse(JSON.stringify(o));
const sum = (rows, k) => rows.reduce((s, r) => s + (r[k] || 0), 0);
console.log(`t71 — ENGINE D AND AN OTHER-ACCOUNTS TRADITIONAL IRA (${VER})\n`);

// ── fixtures ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// `household`, `total401k` and `bucketActuals` are re-derived the way My Data derives them (holdings + Other accounts), or Engine D would
// read a pool that does not match the rows. NO_PRETAX zeroes planned pre-tax contributions, which otherwise accrue Traditional money.
const BASE = clone(g.PORTFOLIO());
const consistent = p => { const t = (p.positions || []).reduce((s, r) => s + (r.balance || 0), 0), o = (p.otherAccounts || []).reduce((s, a) => s + (a.balance || 0), 0);
  const bs = { 1: 0, 2: 0, 3: 0, 4: 0 }; (p.positions || []).forEach(r => { if (r.bucket >= 1 && r.bucket <= 4) bs[r.bucket] += r.balance || 0; });
  return { ...p, total401k: t, household: t + o, bucketActuals: t > 0 ? { 1: bs[1] / t, 2: bs[2] / t, 3: bs[3] / t, 4: bs[4] / t } : p.bucketActuals }; };
// v6.23 (D-49): through v6.22 a plan with no streams was paid the built-in spouse-B work ($20,000, $18,000 and $15,000 in its retirement
// year and the two after), so every fixture here ran on those wages. From v6.23 only a plan holding the example's holdings is paid them, and
// §D's pins moved with the wages. NO_PRETAX's fixtures (none holds the example's holdings) therefore DECLARE the wages they ran on, as job
// rows (qa/tools/example_work_rows.mjs). Measured: every t71 figure is unchanged on both legs. EXAMPLE and NO_OTHER_TRAD keep the example's
// holdings and are still paid the built-in work; SINGLE is paid none from v6.23, which moves no figure here.
const { exampleWorkRows } = await import("./tools/example_work_rows.mjs");
const RY_EX = g.PLAN_TIMELINE().targetRetireYear;
const NO_PRETAX = p => ({ ...p, incomeStreams: exampleWorkRows(RY_EX), contributions: { ...p.contributions, monthly401k: 0, spouseBMonthly: 0, contribPreTaxA: 0, contribPreTaxB: 0 } });
const scale = f => BASE.positions.map(p => ({ ...p, balance: p.balance * f, trad: (p.trad || 0) * f, roth: (p.roth || 0) * f }));
const F = {
  EXAMPLE: BASE,                                                        // $104,000 of Other-account IRA, spent before RMD age
  NAMED_IRA: consistent(NO_PRETAX({ ...BASE, positions: [               // a $900,000 rollover IRA; $150,000 of holdings
    { ticker: "VMFXX", owner: "A", name: "MM", balance: 100000, bucket: 1, type: "cash", roth: 100000, trad: 0, er: 0.1, planType: "ira" },
    { ticker: "BND", owner: "A", name: "Bond", balance: 50000, bucket: 2, type: "bond", roth: 0, trad: 50000, er: 0.03, planType: "ira" }],
    otherAccounts: [{ name: "Cash", balance: 300000, owner: "JT", taxType: "taxable" },
                    { name: "Rollover IRA", balance: 900000, owner: "A", taxType: "trad", planType: "ira" }] })),
  MIXED: consistent(NO_PRETAX({ ...BASE, positions: scale(0.2), otherAccounts: [   // both spouses' IRAs, an annuity, little cash
    { name: "Cash", balance: 40000, owner: "JT", taxType: "taxable" },
    { name: "Rollover IRA A", balance: 700000, owner: "A", taxType: "trad", planType: "ira" },
    { name: "IRA B", balance: 200000, owner: "B", taxType: "trad", planType: "ira" },
    { name: "Annuity B", balance: 100000, owner: "B", taxType: "annuity" }] })),
  ANN_ONLY: consistent(NO_PRETAX({ ...BASE, positions: scale(0.2), otherAccounts: [   // the pool's pre-tax money is ALL annuity
    { name: "Cash", balance: 40000, owner: "JT", taxType: "taxable" },
    { name: "Contract A", balance: 900000, owner: "A", taxType: "annuity" }] })),
  NO_OTHER_TRAD: consistent({ ...BASE, otherAccounts: BASE.otherAccounts.filter(a => a.taxType !== "trad") }),
  SINGLE: { ...BASE, single: true },
};
const load = p => { g.applyLoadedData({ portfolio: clone(p), expenses: clone(EX0) });
  if (SPEND17) g.applyLoadedData({ portfolio: clone(p), expenses: v617Table(g, EX0) }); return g.buildPlanTimeline(); };
const plan = (p, amt) => { const tl = load(p); return { tl, W: g.computeWithdrawalPlan({ retireYear: tl.targetRetireYear, rothAmount: amt, scenarioPreset: "base" }), P: g.PORTFOLIO(), rsb: g.retireStartBalances(tl.targetRetireYear) }; };

// ── the oracle ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
const DIV = { 72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8,
  85: 16.0, 86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8,
  100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2, 104: 4.9, 105: 4.6, 106: 4.3, 107: 4.1, 108: 3.9, 109: 3.7, 110: 3.5, 111: 3.4, 112: 3.3, 113: 3.1,
  114: 3.0, 115: 2.9, 116: 2.8, 117: 2.7, 118: 2.5, 119: 2.3, 120: 2.0 };   // IRS Pub 590-B, Uniform Lifetime Table (Appendix B, Table III)
const dv = age => DIV[Math.min(120, age)];
const startAge = by => by <= 1950 ? 72 : by <= 1959 ? 73 : 75;            // SECURE 2.0 §107
// v6.43 (D-64, docs/SCOPE_D64_D70_V643.md): Engine D opens with the planned contributions in its buckets — at face value, never below 0, a
// later-retiring spouse B only to A's retirement year (DD-7 (a)). Computed HERE from the plan's own contribution fields and dates (the v5.10
// rule, not the app's `openingAccrual`); the full accrual inside `retireStartBalances`' primitives is taken back out first, so the holdings'
// own Traditional and Roth are what the shares start from. 0 on every earlier leg, where the buckets held today's holdings only.
const U643 = ["v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const accOpen = (P, tl) => {
  if (!U643) return { T: 0, R: 0, TB: 0 };
  const c = P.contributions || {}, Ry = tl.targetRetireYear, asOf = tl.asOfYear, z = x => Math.max(0, Number(x) || 0);
  // v6.69 (D-103): by the month from the plan's own; twelve for every year through v6.68
  const rB = tl.single ? Ry : Math.min(tl.targetRetireYearB || Ry, Ry), mo = tl.asOf.month || 1, mA = contribMonths(VER, Ry, asOf, mo), mB = contribMonths(VER, rB, asOf, mo), nBon = contribBonuses(VER, Ry, asOf, mo);
  const bonus = (Number(c.annualBonus) || 0) * (((Number(c.bonusDeferralPct) || 0) + (Number(c.bonusMatchPct) || 0)) / 100);
  const TA = z((c.contribPreTaxA || 0) * mA + bonus * nBon), RA = z((c.contribRothA || 0) * mA);
  const TB = tl.single ? 0 : z((c.contribPreTaxB || 0) * mB), RB_ = tl.single ? 0 : z((c.contribRothB || 0) * mB);
  return { T: TA + TB, R: RA + RB_, TB };
};
function oracle({ W, P, rsb }, amt, rules) {
  const R608 = rules === "v608";
  const dobA = W._dobAYr, dobB = W._tlW.dobB.year, single = !!W._tlW.single, rA = startAge(dobA), rB = startAge(dobB), gr = W.growth.tax;
  const oth = P.otherAccounts || [], bal = f => oth.filter(f).reduce((s, a) => s + (a.balance || 0), 0);
  const taxInit = Math.max(0, (P.household || 0) - (P.total401k || 0));
  const ordInit = bal(a => a.taxType === "trad" || a.taxType === "annuity"), hsaInit = bal(a => a.taxType === "hsa");
  const shareOpen = (P.taxableGainPct != null ? P.taxableGainPct : 40) / 100;
  const RB = RBof(W);   // v6.30: the carry to retirement (1 before)
  let T = taxInit * RB, taxOrd = Math.min(ordInit, taxInit) * RB;
  let tA = bal(a => a.taxType === "trad" && a.owner !== "B") * RB, tB = bal(a => a.taxType === "trad" && a.owner === "B") * RB;   // "B or else A"
  const gp0 = Math.max(0, Math.min(taxInit, Math.max(0, taxInit - ordInit - hsaInit)));
  let gp = gp0 * RB, basis = Math.max(0, gp0 * (1 - shareOpen));   // the basis is nominal: opened on today's money, never carried
  const b0 = [1, 2, 3, 4].map(i => P.bucketActuals[i] * P.total401k * RB), bsum0 = b0[0] + b0[1] + b0[2] + b0[3];
  // the buckets' Traditional and Roth shares are today's (retireStartBalances' primitives); the carried sum takes them to retirement (v6.30).
  // v6.43: the holdings' own (the full accrual taken out), plus the opening contributions (accOpen) — see above.
  const bsumU = bsum0 / RB, ac = accOpen(P, W._tlW);
  const aT = U643 ? (rsb.accTradA || 0) + (rsb.accTradB || 0) : 0, aR = U643 ? (rsb.accRothA || 0) + (rsb.accRothB || 0) : 0, aTB = U643 ? (rsb.accTradB || 0) : 0;
  let tradBoy = bsum0 * (bsumU > 0 ? (rsb.posTrad - aT) / bsumU : 0) + ac.T, rothBoy = bsum0 * (bsumU > 0 ? (rsb.rothInit - aR) / bsumU : 0) + ac.R, bsumBoy = bsum0 + ac.T + ac.R;
  const fracB = U643 ? (tradBoy > 0 ? (bsum0 * (bsumU > 0 ? (rsb.posTradB - aTB) / bsumU : 0) + ac.TB) / tradBoy : 0) : (rsb.posTrad > 0 ? rsb.posTradB / rsb.posTrad : 0);
  const out = [];
  for (const R of W.schedule) {
    const ageA = R.yr - dobA, ageB = R.yr - dobB, tradFracBoy = bsumBoy > 0 ? tradBoy / bsumBoy : 0;
    const baseA = tradBoy * (1 - fracB) + tA, baseB = tradBoy * fracB + tB;
    const onA = ageA >= rA && baseA > 0, onB = !single && ageB >= rB && baseB > 0;
    const rmdBk = (onA ? tradBoy * (1 - fracB) / dv(ageA) : 0) + (onB ? tradBoy * fracB / dv(ageB) : 0);
    const sRA = onA ? tA / dv(ageA) : 0, sRB = onB ? tB / dv(ageB) : 0, rmdS = sRA + sRB, rmd = rmdBk + rmdS;
    const bkRmdTaken = Math.min(rmdBk, bsumBoy), bkDraw = R.drawFromB1 + R.drawFromB2 + R.drawFromB3 + R.drawFromB4, spendBk = bkDraw - bkRmdTaken;
    const T_boy = T, sleeve = Math.min(Math.max(0, rmdS), T_boy), spend = R.drawFromTaxable - sleeve, post = Math.max(0, T_boy - sleeve);
    const ordFrac = post > 0 ? Math.min(1, Math.max(0, taxOrd - sleeve) / post) : 0, othOrd = Math.max(0, spend) * ordFrac;
    const gShare = post > 0 ? Math.min(1, gp / post) : 0, sale = Math.max(0, spend) * gShare, bFrac = gp > 0 ? Math.min(1, basis / gp) : 1;
    basis = Math.max(0, basis - sale * bFrac); gp = Math.max(0, gp - sale);
    taxOrd = Math.max(0, taxOrd - othOrd - sleeve);
    if (R608) {
      const k = rmdS > 0 ? sleeve / rmdS : 0; tA = Math.max(0, tA - sRA * k); tB = Math.max(0, tB - sRB * k);
      const sh = post > 0 ? Math.max(0, spend) / post : 0; tA = Math.max(0, tA - tA * sh); tB = Math.max(0, tB - tB * sh);
    } else {
      const sh = T_boy > 0 ? R.drawFromTaxable / T_boy : 0; tA = Math.max(0, tA - tA * sh); tB = Math.max(0, tB - tB * sh);
    }
    const on = R.yr <= W._ladderEnd;
    let capB, capS, cB, cS;
    if (R608) {
      capB = Math.max(0, tradBoy - bkRmdTaken - spendBk * tradFracBoy); capS = Math.max(0, tA + tB);
      cB = on ? Math.min(amt, capB) : 0; cS = on ? Math.min(amt - cB, capS) : 0;
      if (cS > 0) { const cA = tA / (tA + tB); tA = Math.max(0, tA - cS * cA); tB = Math.max(0, tB - cS * (1 - cA)); taxOrd = Math.max(0, taxOrd - cS); }
    } else { capB = Math.max(0, tradBoy - rmd); capS = 0; cB = on ? Math.min(amt, capB) : 0; cS = 0; }
    // the buckets' Traditional share after the year: only the BUCKET part of the conversion moves it (v6.08; on v6.07 that was all of it)
    const rothFracBoy = bsumBoy > 0 ? rothBoy / bsumBoy : 0, conv = cB + cS;
    const tAmt = Math.max(0, tradBoy - bkRmdTaken - spendBk * tradFracBoy - cB), rAmt = Math.max(0, rothBoy - spendBk * rothFracBoy + cB);
    const bsumPost = bsumBoy - bkDraw, fracNew = bsumPost > 0 ? (tAmt + rAmt > 0 ? tAmt / (tAmt + rAmt) : 0) : tradFracBoy;
    const tradEoy = (R.b1 + R.b2 + R.b3 + R.b4) * fracNew;
    T = T_boy - R.drawFromTaxable;
    const u = Math.max(0, R.taxable / (1 + gr) - T); T += u; gp += u; basis += u;
    T *= (1 + gr); gp = Math.min(T, gp * (1 + gr)); taxOrd = Math.min(T - gp, taxOrd * (1 + gr));
    if (R608) { const gR = (tA + tB) * (1 + gr), kG = gR > taxOrd && gR > 0 ? Math.max(0, taxOrd) / gR : 1; tA *= (1 + gr) * kG; tB *= (1 + gr) * kG; }
    out.push({ yr: R.yr, rmd, rmdS, rmdBk, conv, cB, cS, capB, capS, T, taxOrd, tIra: tA + tB, on, tradBoy, othOrd, tradEoy });
    tradBoy = R.tradNotional; rothBoy = R.rothNotional; bsumBoy = R.b1 + R.b2 + R.b3 + R.b4;
  }
  return out;
}
// worst per-year gap between the oracle and the engine on the fields both rule sets define (and, on v6.08, the IRA's own parts)
const gap = (W, O, withParts) => W.schedule.reduce((m, R, i) => Math.max(m, Math.abs(R.conv_y - O[i].conv), Math.abs(R.rmd_y - O[i].rmd),
  Math.abs(R.taxable - O[i].T), Math.abs(R.othOrdDraw - O[i].othOrd), Math.abs(R.tradNotional - O[i].tradEoy), withParts ? Math.abs((R.convSleeve_y || 0) - O[i].cS) : 0, withParts ? Math.abs((R.rmdSleeve_y || 0) - O[i].rmdS) : 0), 0);
const RULES = POST ? "v608" : "v607", OTHER = POST ? "v607" : "v608";

// ── §A · the engine publishes what the oracle reads ──────────────────────────────────────────────────────────────────────────
{
  const { W } = plan(F.EXAMPLE, 70000), r = W.schedule[0];
  T(POST ? "A-1: each schedule row publishes `convSleeve_y` and `rmdSleeve_y` (v6.08: the IRA's parts of conv_y and rmd_y)"
         : "A-1 (prior leg): the schedule publishes neither `convSleeve_y` nor `rmdSleeve_y`",
    POST ? "convSleeve_y" in r && "rmdSleeve_y" in r : !("convSleeve_y" in r) && !("rmdSleeve_y" in r), Object.keys(r).filter(k => /Sleeve/.test(k)).join(","));
}

// ── §B · THE ORACLE: the leg's own rules reproduce the engine to the cent; the other leg's do not ──────────────────────────────
for (const [name, amt] of [["NAMED_IRA", 0], ["NAMED_IRA", 70000], ["NAMED_IRA", 200000], ["MIXED", 0], ["MIXED", 70000], ["MIXED", 200000],
                           ["EXAMPLE", 70000], ["EXAMPLE", 200000], ["ANN_ONLY", 400000], ["SINGLE", 200000]]) {
  const run = plan(F[name], amt), O = oracle(run, amt, RULES), w = gap(run.W, O, POST);
  T(`B-${name}@${amt / 1000}K: the ${RULES} oracle reproduces conv_y, rmd_y, the pool, its ordinary draw and the buckets' Traditional share${POST ? " (and the IRA's parts)" : ""} to the cent, every year`,
    w < 0.01, `worst |Δ| ${w.toFixed(6)}`);
}
{
  const disc = ["NAMED_IRA", "MIXED"].map(name => { const run = plan(F[name], 70000); return gap(run.W, oracle(run, 70000, OTHER), false); });
  T(`B-X: DISCRIMINATION — the ${OTHER} oracle misses this leg by more than $1,000 in some year on both IRA fixtures (they exercise the change)`,
    disc.every(x => x > 1000), disc.map(x => usd(x)).join(", "));
}

// ── §C · extinction invariants (v6.08): every fixture × four sliders, through the validated oracle ────────────────────────────
if (POST) {
  const viol = { over: [], short: [], ann: [], cons: [], late: [] };
  for (const [name, p] of Object.entries(F)) for (const amt of [0, 70000, 200000, 400000]) {
    const run = plan(p, amt), O = oracle(run, amt, "v608");
    run.W.schedule.forEach((R, i) => { const o = O[i], tag = `${name}@${amt / 1000}K ${R.yr}`;
      if (R.conv_y > amt + 0.005 || o.cB > o.capB + 0.005 || o.cS > o.capS + 0.005) viol.over.push(tag);
      if (o.on && R.conv_y < amt - 0.005 && o.capB + o.capS >= amt - 0.005) viol.short.push(tag);
      if (name === "ANN_ONLY" && (R.convSleeve_y > 0 || o.tIra > 0)) viol.ann.push(tag);
      if (o.tIra > o.taxOrd + 0.01) viol.cons.push(tag);
      if (!o.on && R.conv_y > 0) viol.late.push(tag); });
  }
  T("C-1: a conversion never exceeds the slider, nor what is left of the bucket money or the IRA after the year's RMD and draws", !viol.over.length, viol.over.slice(0, 3).join("; "));
  T("C-2: a conversion never falls short of the slider while non-annuity pre-tax money remains (buckets + the Other-account IRA)", !viol.short.length, viol.short.slice(0, 3).join("; "));
  T("C-3: an all-annuity pool converts nothing — annuity money is never in the IRA's tracker (D-33 holds in Engine D)", !viol.ann.length, viol.ann.slice(0, 3).join("; "));
  T("C-4: the IRA's RMD-bearing money never exceeds the pool's ordinary money (a dollar cannot be RMD-bearing and not ordinary)", !viol.cons.length, viol.cons.slice(0, 3).join("; "));
  T("C-5: nothing converts after the ladder window", !viol.late.length, viol.late.slice(0, 3).join("; "));
}

// ── §D · the defects, pinned on v6.07 and flipped on v6.08 (dollar-exact; the oracle in §B is what makes these figures trustworthy) ──
{
  const n70 = plan(F.NAMED_IRA, 70000), o70 = oracle(n70, 70000, RULES);
  const standing = o70.filter(o => o.on && o.conv < 70000 - 0.5 && o.tIra > 1000).length;
  T(POST ? "D-1: NAMED_IRA at $70,000 converts $840,000 — every ladder year, the rollover IRA included"
         : "D-1 [KNOWN DEFECT D-34]: NAMED_IRA at $70,000 converts $50,000 — the bucket money only, while the $900,000 rollover IRA stands",
    Math.round(n70.W.totalConverted) === (POST ? 840000 : 50000) && (POST ? standing === 0 : standing > 0),
    `${usd(n70.W.totalConverted)}; ladder years short with the IRA standing: ${standing}`);
  const n0 = plan(F.NAMED_IRA, 0);
  T(U630 ? "D-2 (v6.30): NAMED_IRA with no conversion — lifetime RMD is the validated oracle's: the IRA's RMD is figured on a balance that grows" : POST ? `D-2: NAMED_IRA with no conversion — lifetime RMD ${P41("$653,901", P42("$671,413 (v6.18, D-41; $653,901 at v6.08–v6.17)", "$615,820 (v6.21, D-42: the car rows; $671,413 at v6.18–v6.20)"))}: the IRA's RMD is figured on a balance that grows`
         : "D-2 [KNOWN DEFECT D-34]: NAMED_IRA with no conversion — lifetime RMD $430,216: the IRA's RMD tracker never grows",
    U630 ? Math.abs(sum(n0.W.schedule, "rmd_y") - sum(oracle(n0, 0, RULES), "rmd")) < 0.01 && (SPEND17 || TABLE620 || Math.round(sum(n0.W.schedule, "rmd_y")) === 658147)
         : Math.round(sum(n0.W.schedule, "rmd_y")) === (POST ? P41(653901, P42(671413, 615820)) : 430216), usd(sum(n0.W.schedule, "rmd_y")) + (U630 ? ` (v6.30: the validated oracle's ${usd(sum(oracle(n0, 0, RULES), "rmd"))}; $658,147 on the example's table)` : ""));
  // The identified RMD, separated from growth: MIXED's pool holds an annuity and cash beside the IRAs, so a pro-rata shrink takes LESS than
  // the RMD out of the IRA. The oracle's v6.08 rules with the shrink swapped back would give a different figure — asserted in §B (B-X).
  const m0 = plan(F.MIXED, 0);
  T(U630 ? "D-3 (v6.30): MIXED with no conversion — lifetime RMD is the validated oracle's (the IRA grows, and its RMD leaves it whole)" : POST ? `D-3: MIXED with no conversion — lifetime RMD ${P41("$792,387", P42("$800,869 (v6.18, D-41; $792,387 at v6.08–v6.17)", "$746,375 (v6.21, D-42: the car rows; $800,869 at v6.18–v6.20)"))} (the IRA grows, and its RMD leaves it whole)`
         : "D-3 [KNOWN DEFECT D-34]: MIXED with no conversion — lifetime RMD $576,672",
    U630 ? Math.abs(sum(m0.W.schedule, "rmd_y") - sum(oracle(m0, 0, RULES), "rmd")) < 0.01 && (SPEND17 || TABLE620 || Math.round(sum(m0.W.schedule, "rmd_y")) === 800310)
         : Math.round(sum(m0.W.schedule, "rmd_y")) === (POST ? P41(792387, P42(800869, 746375)) : 576672), usd(sum(m0.W.schedule, "rmd_y")) + (U630 ? ` (v6.30: the oracle's; $800,310 on the example's table)` : ""));
  // The cap-year over-conversion: at $200,000 the example household's buckets run out in 2035; the year's spending draw has already taken
  // $2,672 of the pre-tax money v6.07's cap counted.
  const e2 = plan(F.EXAMPLE, 200000), r35 = e2.W.schedule.find(r => r.yr === 2035), oe = oracle(e2, 200000, "v608").find(o => o.yr === 2035);
  // v6.18 (D-41): the example's 2029 one-time rows draw the buckets down sooner, so 2035's cap is $86,883 — still exactly what the year's
  // spending draw left (the oracle's capB), which is the statement; $103,185 holds under DC_V617_SPENDING=1.
  T(U630 ? "D-4 (v6.30): the example at $200,000 converts, in 2035, the slider or what the year's spending draw left, whichever is less — the cap, $194,409, on the example's table" : POST ? `D-4: the example at $200,000 converts ${P41("$103,185 in 2035 — what the year's spending draw left, not $105,857", "$86,883 in 2035 — what the year's spending draw left (v6.18, D-41; $103,185 at v6.08–v6.17)")}`
         : "D-4 [KNOWN DEFECT D-34]: the example at $200,000 converts $105,857 in 2035 — $2,672 more than the spending draw left",
    // v6.30: the rule on every leg — the conversion is the slider or what the year's draw left, whichever is less (on the v6.17 table the
    // carried buckets leave more than $200,000 in 2035, so the slider binds there); on the example's table the cap binds, at $194,409.
    // v6.43 (D-64): the buckets open with the $102,600 of contributions, so in 2035 they leave $273,185 and the slider binds on the example's
    // table too (MEASURED at the v6.43 build). D-4b below keeps the binding cap exercised.
    U630 ? !!r35 && Math.abs(r35.conv_y - Math.min(200000, oe.capB)) < 0.01 && (SPEND17 || TABLE620 || (U643 ? oe.capB > 200000 && Math.round(r35.conv_y) === 200000 : oe.capB < 200000 && Math.round(r35.conv_y) === 194409))
         : !!r35 && Math.round(r35.conv_y) === (POST ? P41(103185, 86883) : 105857) && Math.round(oe.capB) === P41(103185, 86883), r35 ? `${usd(r35.conv_y)}, left ${usd(oe.capB)}${U630 ? " (v6.30: the oracle's cap, to the cent; $194,409 on the example's table)" : ""}` : "row missing");
  // v6.43: the cap binding is no longer reached in 2035 on the example's table, so it is held where it does bind — every conversion year whose
  // spending draw left less than the slider converts exactly what was left (the oracle's capB, to the cent), and there is at least one.
  if (U630) { const oa = oracle(e2, 200000, "v608"), bind = oa.filter(o => o.capB < 200000 && o.capB > 0 && e2.W.schedule.some(r => r.yr === o.yr && r.conv_y > 0));
    T(`D-4b: at $200,000 the cap binds in ${bind.length} year(s) (${bind.map(o => o.yr).join(", ")}), and in each the conversion is what the year's spending draw left, to the cent`,
      bind.length > 0 && bind.every(o => { const r = e2.W.schedule.find(x => x.yr === o.yr); return !!r && Math.abs(r.conv_y - o.capB) < 0.01; }),
      bind.slice(0, 3).map(o => `${o.yr}: ${usd(e2.W.schedule.find(x => x.yr === o.yr).conv_y)} vs ${usd(o.capB)}`).join("; ")); }
  // The IRA's RMD inside the bucket cap. It can bind only in an RMD year inside the ladder window (2039–2040 here: A's first RMD year is
  // 2039, the window ends 2040), with the buckets' pre-tax money between the slider and the slider plus the whole RMD — so this needs its own
  // fixture (found by a sweep at the build; the IRA-heavy fixtures above run out of bucket money first). Holdings at 40 %, a $900,000 IRA, a
  // $50,000 slider.
  // v6.30: carried to retirement at inflation, 40 % holdings leave $118,952 of bucket money in 2039 — past slider + both RMDs — so the fixture
  // no longer reaches the case. Re-swept at the build on all three legs: 36.5–37.5 % holdings reach it everywhere; 37 % is used.
  const RC = consistent(NO_PRETAX({ ...BASE, positions: scale(U630 ? 0.37 : 0.4), otherAccounts: [{ name: "Cash", balance: 40000, owner: "JT", taxType: "taxable" },
    { name: "Rollover IRA A", balance: 900000, owner: "A", taxType: "trad", planType: "ira" }] }));
  const rc = plan(RC, 50000), r39 = rc.W.schedule.find(r => r.yr === 2039), o39 = oracle(rc, 50000, RULES).find(o => o.yr === 2039);
  const onlyRmd = !!o39 && o39.tradBoy - o39.rmdBk >= 50000 && o39.tradBoy - o39.rmd < 50000 && o39.rmdS > 0;
  T("D-5a: PRECONDITION — in 2039 the bucket money after its own RMD covers the $50,000 slider, and the bucket money less BOTH RMDs does not", onlyRmd,
    o39 ? `buckets ${usd(o39.tradBoy)}, their RMD ${usd(o39.rmdBk)}, the IRA's ${usd(o39.rmdS)}` : "row missing");
  // On v6.08 the IRA would top up any shortfall, so the full $50,000 alone cannot show the fix — that it is ALL bucket money does.
  T(POST ? "D-5: …and 2039 converts the full $50,000, all of it bucket money — the IRA's RMD no longer comes off it, so the IRA is not needed"
         : "D-5 [KNOWN DEFECT D-34]: …yet 2039 converts only the bucket money less BOTH RMDs — the IRA's RMD taken off bucket money",
    !!r39 && (POST ? Math.abs(r39.conv_y - 50000) < 0.005 && r39.convSleeve_y === 0
                   : Math.abs(r39.conv_y - (o39.tradBoy - o39.rmd)) < 0.01 && r39.conv_y < 50000 - 1),
    r39 ? `${usd(r39.conv_y)}${POST ? `, from the IRA ${usd(r39.convSleeve_y)}` : ""}` : "row missing");
}

// ── §E · cross-leg invariance (v6.08 run beside v6.07): the households the release must not move ──────────────────────────────
const PRIOR = join(HERE, "app_v607.mjs");
if (POST && existsSync(PRIOR)) {
  const M0 = await import(pathToFileURL(PRIOR).href);
  const strat = (G, p, amt) => { G.applyLoadedData({ portfolio: clone(p) }); const tl = G.buildPlanTimeline(), retireYear = tl.targetRetireYear;
    return G.runRothStrategies({ single: !!tl.single, asOfYr: tl.asOfYear, retireYr: retireYear,
      horizonYr: Math.max(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB.year,
      deathYr1: tl.single ? Infinity : Math.min(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB),
      ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month,
      pen: G.getPension(), penOwner: G.getPensionOwner(), stateRate: tl.stateTaxRate || 0, stateCode: G.PORTFOLIO().stateCode || null,
      convTaxFunding: "taxable", taxableGainFrac: 0, acaPremium: 0, acaSize: 0, ...G.retireStartBalances(retireYear),
      ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB,
      survivor: tl.single ? "A" : ((tl.dobA.year + tl.lifeExpA) >= (tl.dobB.year + tl.lifeExpB) ? "A" : "B"),
      taxableInit: G.taxableInitAll(), taxYieldPct: 2.0, currentConv: amt,
      ordDrawByYr: G.withdrawalPlanSeries({ retireYear, rothAmount: amt, scenarioPreset: "base" }).ordDrawByYr }); };
  const engines = (M, p, amt) => { const G = M.__g, EE = M.__engines; G.applyLoadedData({ portfolio: clone(p) }); const tl = G.buildPlanTimeline(), retireYear = tl.targetRetireYear;
    const A = { retireYear, rothAmount: amt, qcdAnnual: 0, taxYield: 2.0 }, S = G.withdrawalPlanSeries({ retireYear, rothAmount: amt, scenarioPreset: "base" });
    return { D: G.computeWithdrawalPlan({ retireYear, rothAmount: amt, scenarioPreset: "base" }).schedule.map(({ convSleeve_y, rmdSleeve_y, ...k }) => k),
             B: EE.computeTaxPlan({ ...A, ...S }).rows, C: EE.computeIrmaaPlan({ ...A, ...S }).rows, A: strat(G, p, amt) }; };
  for (const [name, amt] of [["EXAMPLE", 0], ["EXAMPLE", 70000], ["NO_OTHER_TRAD", 70000], ["SINGLE", 70000]]) {
    const a = engines(M0, F[name], amt), b = engines({ __g: g, __engines: E }, F[name], amt);
    T(`E-${name}@${amt / 1000}K: Engine D's schedule is bit-identical to v6.07 (the two new fields set aside)`, JSON.stringify(a.D) === JSON.stringify(b.D));
    T(`E-${name}@${amt / 1000}K: the Taxes and IRMAA tabs' engines are bit-identical to v6.07`, JSON.stringify([a.B, a.C]) === JSON.stringify([b.B, b.C]));
    T(`E-${name}@${amt / 1000}K: the Roth tab's strategies are bit-identical to v6.07`, JSON.stringify(a.A) === JSON.stringify(b.A));
  }
  const a = engines(M0, F.EXAMPLE, 200000), b = engines({ __g: g, __engines: E }, F.EXAMPLE, 200000);
  const moved = []; a.D.forEach((r, i) => Object.keys(r).forEach(k => { if (r[k] !== b.D[i][k]) moved.push(`${r.yr}:${k}`); }));
  T("E-EXAMPLE@200K: Engine D moves in ONE year only (2035), and only its conversion, MAGI and bracket", moved.length > 0 &&
    moved.every(m => m.startsWith("2035:") && /:(conv_y|magi|bracket)$/.test(m)), moved.join(" "));
  T("E-EXAMPLE@200K: the Taxes and IRMAA tabs and the strategies do not move (Engine D's conversion is not in the series they read)",
    JSON.stringify([a.B, a.C, a.A]) === JSON.stringify([b.B, b.C, b.A]));
} else if (POST) {
  console.log("  (§E skipped: app_v607.mjs not in this run folder — the differential needs the prior leg)");
}

// ── §F · the Withdrawal tab: the new sentence, and the conversion it now reports ──────────────────────────────────────────────
{
  const require = createRequire(import.meta.url);
  require(`./dom_${VER}.cjs`);
  if (["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) window.__g.PORTFOLIO().homeMoveCash = 0;
  const { root, act, DangerClose } = window.__mount(window.document.getElementById("root"));
  const React = require("react");
  const flush = async () => { await act(async () => { await new Promise(res => setTimeout(res, 30)); }); };
  const body = () => window.document.body;
  const click = async el => { await act(async () => { el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); await flush(); };
  const gotoTab = async (name) => { const t = [...body().querySelectorAll("button,div,span")].find(el => (el.textContent || "").trim().toLowerCase() === name);
    if (t) { await click(t); await flush(); await flush(); } return !!t; };
  await act(async () => { root.render(React.createElement(DangerClose)); });
  await flush(); await flush();
  const ex = [...body().querySelectorAll("button,[role=button],div")].filter(el => /use example data/i.test(el.textContent || "") && el.children.length === 0)[0];
  await click(ex); await flush(); await flush();
  const onTab = await gotoTab("withdrawal");
  const txt0 = body().textContent || "";
  const SENT = /A conversion takes the buckets' pre-tax money first, then a Traditional IRA you entered under Other accounts, and never annuity money — that order is the model's assumption, not a rule\./;
  T("F-0: PRECONDITION — the Withdrawal tab opens and renders its Section A note", onTab && (U662 ? /Conv\s*column reflects each year's Roth conversion amount, set on the Roth tab/ : /Conv\s*column reflects the annual Roth conversion/).test(txt0));
  T(POST ? "F-1: the Withdrawal tab says where a conversion comes from (bucket money first, then the IRA, never an annuity — the model's assumption)"
         : "F-1 (prior leg): the Withdrawal tab carries no such sentence", POST ? SENT.test(txt0) : !SENT.test(txt0));
  // applyLoadedData takes a WRAPPER and does not re-render, so park off the target tab first (t16's §C pattern).
  await gotoTab("taxes");
  await act(async () => { window.__test.applyLoadedData({ portfolio: clone(F.NAMED_IRA) }); });
  await flush(); await flush(); await gotoTab("withdrawal");
  const txt1 = body().textContent || "", m = txt1.match(/Roth converted\s*\$([\d,]+)K/);
  T(POST ? "F-2: on NAMED_IRA at the opening $70,000 slider the Withdrawal tab reports $840K converted — the rollover IRA included"
         : "F-2 [KNOWN DEFECT D-34]: on NAMED_IRA at the opening $70,000 slider the Withdrawal tab reports $50K converted — the IRA never converts",
    !!m && +m[1].replace(/,/g, "") === (POST ? 840 : 50), m ? `$${m[1]}K` : "card not found");
  root.unmount();
}

console.log(`\nt71 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
