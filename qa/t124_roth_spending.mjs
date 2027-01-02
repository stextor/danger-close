// t124 — v6.61: the Roth comparison pays for the household's spending from each strategy's own accounts (D-68), and its ranked grid is computed on the
// settings in force (D-90). docs/SCOPE_D68_ROTH_SPENDING.md, EA-1 to EA-4 (a).
//   §A  years worked by hand, and ten years against a loop written here
//   §B  every household: the need is the Withdrawal tab's, each year's books balance, STAY UNDER IRMAA stays under
//   §C  EXTINCTION: more spending never raises an estate, lengthens a plan, or leaves less unpaid; no cell depends on the slider
//   §D  running out: the year, what is unpaid, and the ranking
//   §E  the source: the three plans built for the engine; the grid's settings and their order; without the spending the engine is v6.60's to the bit
//   §F  the rendered Roth tab: the first view, each setting changed, a plan that runs out; the copy; every other tab v6.60's
// usage: node t124_roth_spending.mjs v661   (the v6.60 leg pins the defects)
import { countsMonths } from "./months_v669.mjs";   // v6.69 (D-103): the planned contributions counted by the month
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "660";           // the prior leg — spelled so the registrar cannot widen it
const KD = id => `[KNOWN DEFECT 2026-12-25, ${id} — flips at v6.61]`;
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T124_SECTIONS || process.env.T124_SECTIONS.split(",").includes(x));   // the negative controls' switch only
const PAYS_FIRST = ["v672", "v673", "v674", "v675", "v676"].includes(VER);   // v6.72 (D-91): income above spending pays the year's tax before the accounts do; an array, so the next registration widens it
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 600) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .51) => Math.abs(a - b) <= e;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(124); Math.random = () => _src();   // before the app loads
const M = await import(`./app_${VER}.mjs`), g = { ...M.__test, ...M.__g };
const { fedModel } = await import("./tables_v649.mjs"), fx = await import("./tools/fixture/households.mjs");
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0];
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (p, pre = "bull", x = X0, G = g) => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x) }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PLAN_TIMELINE(); };
const scaled = k => { const p = clone(P0); for (const q of p.positions) for (const f of ["balance", "trad", "roth"]) if (typeof q[f] === "number") q[f] *= k; for (const a of p.otherAccounts || []) a.balance *= k; p.total401k *= k; p.household *= k; return p; };
const HH = [["example", P0], ["example single", { ...clone(P0), single: true }], ["example ×2", scaled(2)]]; for (const n of Object.keys(fx.HOUSEHOLDS)) { load(P0, "base"); HH.push([`fixture:${n}`, fx.build(g, n)]); }
// the plan the Roth tab builds, from the module's own accessors
const planP = ({ slider = 70000, pre = "bull", over = {} } = {}, G = g) => { const tl = G.PLAN_TIMELINE(), P = G.PORTFOLIO(), R = tl.targetRetireYear, eA = tl.dobA.year + tl.lifeExpA, eB = tl.dobB.year + tl.lifeExpB;
  return { single: !!tl.single, asOfYr: tl.asOfYear, retireYr: R, horizonYr: Math.max(eA, eB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB.year, deathYr1: tl.single ? Infinity : Math.min(eA, eB),
    ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ...G.spousalTopUpFields(tl), ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month, pen: G.getPension(), penOwner: G.getPensionOwner(),
    stateRate: tl.stateTaxRate || 0, stateCode: P.stateCode || null, convTaxFunding: "taxable", taxableGainFrac: 0, acaPremium: (P.acaBridge || {}).premium || 0, acaSize: (P.acaBridge || {}).size || 0, ...G.retireStartBalances(R), laterB: G.laterBContribSeries(R),
    ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB, survivor: tl.single ? "A" : eA >= eB ? "A" : "B", taxableInit: G.taxableInitAll(), homeMove: Number(P.homeMoveCash) || 0, workMagi: G.workMagi(), taxYieldPct: 2, currentConv: slider,
    ...(G.rothSpendByYr ? { spendByYr: G.rothSpendByYr(R) } : { ordDrawByYr: G.withdrawalPlanSeries({ retireYear: R, rothAmount: slider, scenarioPreset: pre }).ordDrawByYr }), ...over }; };
const GRID = [...Array(21)].map((_, i) => ({ key: `g${i * 10}`, label: `$${i * 10}K/yr`, policy: { kind: "fixed", amount: i * 10000 } })).concat([12, 22, 24].map(r => ({ key: `f${r}`, label: `FILL ${r}%`, policy: { kind: "fillBracket", rate: r } })), [{ key: "irmaa", label: "UNDER IRMAA", policy: { kind: "irmaaCap" } }]);
const UP = countsMonths(VER) ? 1.49 : 1.5;   // spending at which some strategies run out and some last
const byEstate = rows => [...rows].sort((a, b) => g.rothRowOrder(a, b, r => r.estateToday, (x, y) => x > y));
const FIX = amount => [{ key: "x", label: "x", policy: { kind: "fixed", amount } }];
if (!DUMP) console.log(`\nt124 — the Roth comparison spends the money (${VER})`);

if (ON("A")) {
  console.log("  A — by hand");
  load({ ...clone(P0), incomeStreams: [{ kind: "other", label: "none", monthly: 0, startYear: 2099, endYear: 2099, cola: false, owner: "joint", tax: "ordinary" }] });   // a stream row of $0: the example's built-in wages are out
  const BASE = { single: false, asOfYr: 2026, retireYr: 2026, horizonYr: 2026, ladderEnd: 2040, ladderEndA: 2040, ladderEndB: 2040, dobAYr: 1970, dobBYr: 1970, deathYr1: 2090, ssA: 0, ssB: 0, ssAYr: 2090, ssAMo: 1, ssBYr: 2090, ssBMo: 1, pen: 0, stateRate: 0, stateCode: null,
    convTaxFunding: "taxable", taxableGainFrac: 0, acaPremium: 0, tradInitB: 0, rothInitB: 0, taxYieldPct: 0, survivor: "A", currentConv: 0, workMagi: 0 };
  const one = (o, conv = 0) => g.runRothStrategies({ ...BASE, ...o }, FIX(conv))[0];
  if (POST) {
    // 2026, married, 56: spend $160,000 with $60,000 after-tax, $600,000 Traditional, $200,000 Roth. The $100,000 left splits 3 : 1 — $75,000 and $25,000.
    // Tax: $75,000 − $32,200 = $42,800 → 10% of $24,800 + 12% of $18,000 = $4,640, paid from Roth (the after-tax money is gone).
    const a = one({ taxableInit: 60000, tradInitA: 600000, rothInitA: 200000, spendByYr: { 2026: 160000 } });
    T("A-1 by hand: after-tax money first, then Traditional and Roth in proportion; the Traditional part is taxed ($4,640) and nothing is spent twice", a.totTax === 4640 && near(a.endTrad, 525000 * 1.045) && near(a.endRoth, (175000 - 4640) * 1.045) && a.endTaxable === 0 && a.outYr === null && a.unpaidToday === 0, J([a.totTax, a.endTrad, a.endRoth, a.endTaxable]));
    // 76 and 70: a $474,000 Traditional balance ÷ 23.7 is a $20,000 RMD. Spend $50,000: the RMD, then $10,000 after-tax (half of it gain), then $20,000 over $454,000 and $546,000: $9,080 and $10,920. No tax: $29,080 + $5,000 is under $35,500.
    const R = { dobAYr: 1950, dobBYr: 1956, tradInitA: 474000, rothInitA: 546000, taxableInit: 10000, taxableGainFrac: .5 };
    const b = one({ ...R, spendByYr: { 2026: 50000 } }), s = b.spendByYr[2026];
    T("A-2 by hand: the RMD pays first, then after-tax money with its gain, then the two in proportion after the RMD", near(s.fromRmd, 20000) && s.fromTaxable === 10000 && near(s.gain, 5000) && near(s.fromTrad, 9080) && near(s.fromRoth, 10920) && b.totTax === 0 && near(b.magiByYr[2026], 34080) && near(b.endTrad, 444920 * 1.045) && near(b.endRoth, 535080 * 1.045) && b.endTaxable === 0, J([s, b.totTax, b.magiByYr[2026]]));
    const c = one({ ...R, spendByYr: { 2026: 5000 } });
    T("A-3 by hand: only the $15,000 of the RMD that spending did not use reaches the after-tax account", near(c.endTaxable, 25000 * 1.045) && near(c.endTrad, 454000 * 1.045) && near(c.endRoth, 546000 * 1.045), J([c.endTaxable, c.endTrad]));
    // spend $500,000 of $300,000: $200,000 unpaid, and the $7,640 tax on $100,000 of Traditional with it
    const d = one({ taxableInit: 100000, tradInitA: 100000, rothInitA: 100000, spendByYr: { 2026: 500000 } });
    T("A-4 by hand: more than the plan holds — out of money in 2026, $207,640 of spending and tax unpaid, nothing left and nothing below 0", d.outYr === 2026 && d.unpaidToday === 207640 && d.endTrad === 0 && d.endRoth === 0 && d.endTaxable === 0, J([d.outYr, d.unpaidToday]));
    // 90, $122,000 of Traditional and nothing else: a $10,000 RMD (÷ 12.2), spend $122,000. The $9,884 of tax has nothing left to come from: the RMD was spent. $122,000 − $35,500 (the couple's
    // deduction with two over 65) = $86,500 → $2,480 + 12% of $61,700 = $9,884
    const d2 = one({ dobAYr: 1936, dobBYr: 1940, taxableInit: 0, tradInitA: 122000, rothInitA: 0, spendByYr: { 2026: 122000 } });
    T("A-4b by hand: an RMD already spent does not also pay the tax — all $9,884 of it is unpaid", d2.totTax === 9884 && d2.outYr === 2026 && d2.unpaidToday === 9884 && d2.endTrad === 0 && d2.endTaxable === 0, J([d2.totTax, d2.unpaidToday, d2.spendByYr[2026]]));
    // $300,000 of Traditional, all of it converted, nothing else: $267,800 taxed at 10%, 12%, 22% and 24% = $49,468 (typed table), so $250,532 reaches the Roth
    const d3 = one({ taxableInit: 0, tradInitA: 300000, rothInitA: 0, spendByYr: { 2026: 0 } }, 1e9);
    T("A-4c by hand: a conversion that has to pay its own tax puts only what is left in the Roth", d3.totTax === 49468 && near(d3.endRoth, (300000 - 49468) * 1.045) && d3.endTrad === 0 && d3.outYr === null, J([d3.totTax, d3.endRoth, d3.endTrad]));
    // two owners and an annuity: the draw leaves each Traditional in proportion, annuity dollars with it
    const e = one({ tradInitA: 300000, tradInitB: 100000, rothInitA: 0, taxableInit: 0, annShareA: .5, spendByYr: { 2026: 40000 } }, 1e9);
    T("A-5 by hand: $40,000 leaves the two spouses' Traditional 3 : 1, half of A's part annuity money, and the conversion is what is left of the rest", near(e.spendByYr[2026].fromTrad, 40000) && near(e.convByYr[2026], 135000 + 90000, 1), J([e.convByYr[2026], e.spendByYr[2026]]));
    // 76, $948,000 of Traditional, half annuity: the RMD is on the other $474,000 — $20,000, none of it annuity money. Spend $120,000: $100,000 more over the $928,000 left takes annuity
    // dollars at 474/928, so $474,000 × (1 − 100/928) = $422,922 of annuity stays and $848,000 − $422,922 − $20,000 = $405,078 can convert (half of $848,000 less the RMD would be $404,000).
    const e2 = one({ dobAYr: 1950, dobBYr: 1956, tradInitA: 948000, annShareA: .5, rothInitA: 0, taxableInit: 0, spendByYr: { 2026: 120000 } }, 1e9);
    T("A-5b by hand: after an RMD the annuity's share is re-taken on the dollars left, so $405,078 can convert", near(e2.spendByYr[2026].fromRmd, 20000) && near(e2.convByYr[2026], 405078, 1), J([e2.convByYr[2026], e2.spendByYr[2026]]));
    // a pension above spending: nothing is drawn, and the excess is not saved
    const f = one({ taxableInit: 50000, tradInitA: 100000, rothInitA: 100000, pen: 5000, spendByYr: { 2026: 30000 } });
    T(`A-6 income above spending draws nothing and is not saved${PAYS_FIRST ? ", and from v6.72 pays the year's tax" : ""}`, f.spendByYr[2026].need === 0 && near(f.endTaxable, (50000 - (PAYS_FIRST ? 0 : f.totTax)) * 1.045) && f.totTax === 2840, J([f.endTaxable, f.totTax]));
    const f2 = one({ taxableInit: 0, tradInitA: 0, rothInitA: 0, pen: 5000, spendByYr: { 2026: 30000 } });
    T("A-6b by hand: a $60,000 pension covers $30,000 of spending and its own tax, so an empty account is not running out", f2.totTax === 2840 && f2.outYr === null && f2.unpaidToday === 0, J([f2.totTax, f2.outYr, f2.unpaidToday]));
    // seven years, a $40,000 conversion, against a loop written here (typed tables; no gain tax is due at these incomes; both under 63, so no IRMAA)
    const inf = g.expectedInflation(), fm = fedModel(VER, inf), spend = {}; for (let y = 2026; y <= 2032; y++) spend[y] = 90000 * Math.pow(1 + inf, y - 2026);
    const r = g.runRothStrategies({ ...BASE, horizonYr: 2032, taxableInit: 150000, tradInitA: 700000, rothInitA: 100000, spendByYr: spend }, FIX(40000))[0];
    let t = 150000, tr = 700000, ro = 100000, tax = 0; for (let y = 2026; y <= 2032; y++) { let n = spend[y]; const a1 = Math.min(n, t); t -= a1; n -= a1; const k = n / (tr + ro), dT = tr * k; tr -= dT; ro -= ro * k; const cv = Math.min(40000, tr); let ti = Math.max(0, dT + cv - fm.std(false, y)), w = 0, pv = 0; for (const [rt, u] of fm.brackets(false, y)) { w += Math.max(0, Math.min(ti, u) - pv) * rt; pv = u; if (ti <= u) break; } tax += w; const p1 = Math.min(t, w); t -= p1; ro -= w - p1; tr = (tr - cv) * 1.045; ro = (ro + cv) * 1.045; t *= 1.045; }
    T("A-7 seven years of spending and a $40,000 conversion are the loop written here, to $2", near(r.endTrad, tr, 2) && near(r.endRoth, ro, 2) && near(r.endTaxable, t, 2) && near(r.totTax, tax, 2) && tax > 5000 && t === 0, J([r.endTrad, tr, r.endRoth, ro, r.totTax, tax]));
  } else {
    const a = one({ taxableInit: 60000, tradInitA: 600000, rothInitA: 200000, ordDrawByYr: { 2026: 75000 } });
    T(`A-1 ${KD("D-68")}: $75,000 spent from Traditional is taxed ($4,640) and still there at year end, with everything else that was spent`, a.totTax === 4640 && near(a.endTrad, 600000 * 1.045) && near(a.endRoth, 200000 * 1.045) && near(a.endTaxable, (60000 - 4640) * 1.045), J([a.totTax, a.endTrad, a.endRoth, a.endTaxable]));
  }
}

if (ON("B") && POST) {
  console.log("  B — every household");
  let nY = 0, badN = [], nB = 0, badB = [], nI = 0, badI = [], seenAca = 0, seenOut = 0;
  const hard = clone(X0); for (const e of hard) if (e.freq !== "once") e.amount *= 1.5;
  const tradOnly = { ...clone(P0), homeMoveCash: 0 }; tradOnly.positions = [{ ...tradOnly.positions[0], balance: 900000, trad: 900000, roth: 0 }]; tradOnly.otherAccounts = []; tradOnly.total401k = tradOnly.household = 900000;
  for (const [nm, p, xx] of [...HH, ["example, spending ×1.5", P0, hard], ["example ×2, spending ×1.5", scaled(2), hard], ["Traditional only", tradOnly]]) for (const pre of ["base", "bull"]) {
    load(p, pre, xx || X0); const P = planP({ pre }), D = Object.fromEntries(g.computeWithdrawalPlan({ retireYear: P.retireYr, rothAmount: 70000, scenarioPreset: pre }).schedule.map(r => [r.yr, r.drawNeeded]));
    const menu = [GRID[7], GRID[20], GRID[21], GRID[24]], full = g.runRothStrategies(P, menu), ir = full[3];
    for (const y in full[0].spendByYr) { nY++; if (!near(full[0].spendByYr[y].need, D[y], .01)) badN.push(`${nm} ${pre} ${y}`); }
    for (const y in ir.irmaaSolveByYr) { const s = ir.irmaaSolveByYr[y]; if (s.conv > 0) { nI++; if (ir.magiByYr[y] > s.target + 1) badI.push(`${nm} ${y}`); } }
    if (pre === "base") continue;
    // the books, with no seam but the year's need: end both accounts and lifetime charges a year earlier, and the difference is that year's
    const cut = [...Array(P.horizonYr - P.retireYr + 1)].map((_, i) => g.runRothStrategies({ ...P, horizonYr: P.retireYr + i }, menu));
    const o = full[0]._openA, open = { totTax: 0, totIrmaa: 0, totAcaLoss: 0, unpaidToday: 0, endTrad: o.tradA + o.tradB, endRoth: o.rothA + o.rothB, endTaxable: o.taxBal };
    menu.forEach((m, j) => { for (let i = 0; i < cut.length; i++) { const y = P.retireYr + i, a = i ? cut[i - 1][j] : open, b = cut[i][j], sp = full[j].spendByYr[y]; if (b.outYr !== null) seenOut++; if (!PAYS_FIRST && sp.need === 0 && b.outYr !== null) continue;   // income above spending may be covering a bill then; from v6.72 the year says how much of its bills it paid
      const paid = (b.totTax - a.totTax) + (b.totIrmaa - a.totIrmaa) + (b.totAcaLoss - a.totAcaLoss) - (PAYS_FIRST ? sp.sparePaid : 0), lb = (P.laterB || {})[y] || {}, W = r => r.endTrad + r.endRoth + r.endTaxable, short = (b.unpaidToday - a.unpaidToday) * g.planDollarFactor(y, P.asOfYr); if (b.totAcaLoss !== a.totAcaLoss) seenAca++;
      nB++; if (!near(W(b), (W(a) - sp.need - paid + short) * 1.045 + (lb.trad || 0) + (lb.roth || 0), 8)) badB.push(`${nm} ${m.label} ${y}: ${Math.round(W(b) - (W(a) - sp.need - paid + short) * 1.045)}`); } });
  }
  T(`B-1 the year's need is the Withdrawal tab's, to the cent (${nY} years, ${HH.length} households, two scenarios)`, badN.length === 0 && nY > 900, badN.slice(0, 5).join(" | "));
  T(`B-2 each year's money is the last year's less spending, tax, IRMAA and lost subsidy, grown at 4.5%, from the first year through every year out of money, where what is unpaid makes up the difference (${nB} years; ${seenAca} with a subsidy change; ${seenOut} out of money)`, badB.length === 0 && nB > 1500 && seenAca > 20 && seenOut > 50, badB.slice(0, 5).join(" | "));
  T(`B-3 STAY UNDER IRMAA stays under its target with spending in (${nI} conversion years)`, badI.length === 0 && nI > 300, badI.slice(0, 5).join(" | "));
  load(P0); const r = g.runRothStrategies(planP()), k = v => Math.round(v / 1000);
  const EST = ["v673", "v674", "v675", "v676"].includes(VER) ? [1335, 1389, 1297, 1197, 1327, 1375, 1210] /* v6.73, D-107 */ : countsMonths(VER) ? [1333, 1389, 1297, 1197, 1327, 1375, 1210] /* v6.69, D-103 */ : [1343, 1400, 1307, 1202, 1337, 1385, 1215];
  T(`B-4 the example at $70,000, as measured: estates ${["none", "fill 12%", "fill 22%", "fill 24%", "under IRMAA", "your slider", "ACA cliff"].map((q, i) => `$${EST[i].toLocaleString("en-US")}K ${q}`).join(", ")}`, J(r.map(x => k(x.estateToday))) === J(EST), J(r.map(x => [x.key, k(x.estateToday)])));
  const _s = g.mcIncomeTaxSchedule(planP().retireYr, { rothAmount: 70000, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull" }), sumOf = o => Object.values(o || {}).reduce((a, b) => a + b, 0);   // v6.65: the schedule also carries the marketplace credit lost, which is neither
  const tab = sumOf(_s.byYr) - sumOf(_s.acaByYr), cur = r.find(x => x.key === "current");
  T("B-5 …and its lifetime tax and IRMAA are within 3% of the Taxes and IRMAA tabs' (22% above through v6.60)", Math.abs((cur.totTaxToday + cur.totIrmaaToday) / tab - 1) < .03, String((cur.totTaxToday + cur.totIrmaaToday) / tab));
}

if (ON("C") && POST) {
  console.log("  C — extinction");
  const bad = [], sl = []; let n = 0;
  for (const [nm, p] of HH) { load(p); const P = planP(); let prev = null;
    for (const k of [0, .5, .8, 1, 1.2, 1.5, 2]) { const sp = Object.fromEntries(Object.entries(P.spendByYr).map(([y, v]) => [y, v * k])), rows = g.runRothStrategies({ ...P, spendByYr: sp }, [GRID[0], GRID[7], GRID[13]]);
      if (prev) rows.forEach((r, i) => { n++; const q = prev[i]; if (r.estateToday > q.estateToday + 1 || (r.outYr ?? 9999) > (q.outYr ?? 9999) || r.unpaidToday < q.unpaidToday - 1) bad.push(`${nm} ${r.label} ×${k}`); }); prev = rows; }
    const f = s => J(g.runRothStrategies(planP({ slider: s }), GRID)); if (f(0) !== f(70000) || f(0) !== f(250000)) sl.push(nm); }
  T(`C-1 [EXTINCTION] more spending never raises an estate, never makes the money last longer and never leaves less unpaid (${n} steps)`, bad.length === 0, bad.slice(0, 6).join(" | "));
  T(`C-2 [EXTINCTION] none of the 25 cells depends on the slider, on any household`, sl.length === 0, sl.join());
}
if (ON("C") && !POST) { load(P0); const f = s => J(g.runRothStrategies(planP({ slider: s }), GRID).map(r => r.estateToday)); T(`C-2 ${KD("D-68")}: the 25 cells the tab calls fixed move with the slider`, f(0) !== f(70000));
  const x = clone(X0); for (const e of x) if (e.freq !== "once") e.amount *= 1.5; load(P0, "bull", x); T(`C-1 ${KD("D-68")}: with monthly spending half as high again the example shows a best estate above $2,000,000`, Math.max(...g.runRothStrategies(planP(), GRID).map(r => r.estateToday)) > 2e6); }

if (ON("D") && POST) {
  console.log("  D — running out");
  const o = (a, b, better = (x, y) => x > y) => g.rothRowOrder(a, b, r => r.s, better), L = (s) => ({ s, outYr: null, unpaidToday: 0 }), O = (y, u, s = 0) => ({ s, outYr: y, unpaidToday: u });
  T("D-1 a strategy that lasts ranks above one that runs out, for a goal to raise or to lower", o(L(1), O(2051, 5, 99)) === -1 && o(O(2051, 5, 99), L(1)) === 1 && o(L(9), O(2051, 5, 1), (x, y) => x < y) === -1);
  T("D-2 two that run out rank by what is left unpaid, least first, whatever the year or the score", o(O(2040, 10), O(2050, 20, 9)) < 0 && o(O(2050, 20), O(2040, 10)) > 0);
  T("D-3 two that last rank by the goal, and a tie keeps the listed order", o(L(2), L(1)) === -1 && o(L(2), L(1), (x, y) => x < y) === 1 && o(L(3), L(3)) === 0);
  const x = clone(X0); for (const e of x) if (e.freq !== "once") e.amount *= UP; load(P0, "bull", x); const r = byEstate(g.runRothStrategies(planP(), GRID)), outs = r.filter(q => q.outYr !== null), firstOut = r.findIndex(q => q.outYr !== null);
  // v6.65 (D-93): at this spending the example is over the marketplace line with nothing converted, so every cell is charged the credit at the limit: $1,999 more in
  // today's dollars than v6.64 charged, and five more run out in the last years. With no premium entered v6.64 and v6.65 agree (t128 B-1). An array, so the next registration widens it.
  // v6.69 (D-103): with 33 months of contributions, not 36, every cell runs out at half as high again; 1.49 times leaves some that last, which is what this checks (`UP`).
  const [nOut, nLast] = countsMonths(VER) ? [11, 14] : ["v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? [23, 2] : [18, 7];
  T(`D-4 the example with monthly spending ${UP} times as high: ${nOut} of the 25 cells run out, in 2051 or 2053, and all rank below the ${nLast} that last`, outs.length === nOut && outs.every(q => q.outYr === 2051 || q.outYr === 2053) && firstOut === nLast && r.slice(nLast).every((q, i, a) => !i || q.unpaidToday >= a[i - 1].unpaidToday), J([outs.length, firstOut, [...new Set(outs.map(q => q.outYr))]]));
}

if (ON("E")) {
  console.log("  E — the source");
  const { Parser } = require("acorn"), jsx = require("acorn-jsx"), S = source(VER), ast = Parser.extend(jsx()).parse(S, { ecmaVersion: 2022, sourceType: "module" }), objs = [], memo = [], all = [];
  (function w(n, up) { if (!n || typeof n !== "object") return; if (Array.isArray(n)) return n.forEach(q => w(q, up)); if (typeof n.type === "string") { all.push(n);
    if (n.type === "ObjectExpression") { const ks = n.properties.map(q => q.key && q.key.name); if (ks.includes("taxableInit") && ks.includes("ladderEndA")) objs.push([ks.includes("spendByYr"), ks.includes("ordDrawByYr")]); }
    if (n.type === "VariableDeclarator" && n.id.name === "rothSolve") memo.push(n); } for (const q in n) if (q !== "start" && q !== "end") w(n[q], n); })(ast);
  const deps = memo[0].init.arguments[1].elements.map(e => e.name).sort().join();
  if (POST) {
    T("E-1 the three plans built for the engine pass the spending, and none passes a shared draw series", J(objs) === J([[true, false], [true, false], [true, false]]), J(objs));
    const at = f => all.filter(f).map(n => n.start), P = memo[0].start, main = all.find(n => n.type === "FunctionDeclaration" && n.id.name === "DangerCloseMain");
    const inMain = p => p > main.start && p < main.end, asg = nm => at(n => n.type === "AssignmentExpression" && n.left.name === nm).filter(inMain), app = at(n => n.type === "CallExpression" && n.callee.name === "applyScenarioProbs").filter(inMain);
    T("E-2 [EXTINCTION] the scenario, the ACA law and the Social Security cut are all in force before the grid is computed, and each is in its dependencies; the slider is not", deps === (["v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? "acaRegime,livedMagi,retireYear,rothGainPct,rothTaxFunding,scenarioPreset,ssCut,taxYield" : "acaRegime,retireYear,rothGainPct,rothTaxFunding,scenarioPreset,ssCut,taxYield")   /* v6.70 (D-105): livedMagi is 0 for a plan still to retire */
      && asg("SS_HAIRCUT").length === 1 && asg("ACA_REGIME").length === 1 && asg("SS_HAIRCUT")[0] < P && asg("ACA_REGIME")[0] < P && Math.min(...app) < P, deps);
  } else T(`E-2 ${KD("D-90")}: the ACA law and the Social Security cut are not in the grid's dependencies`, !/acaRegime|ssCut/.test(deps) && J(objs) === J([[false, true], [false, true], [false, true]]), deps);
  if (POST && existsSync(join(HERE, `app_${C_PRIOR}.mjs`))) {
    const O = await import(`./app_${C_PRIOR}.mjs`), h = { ...O.__test, ...O.__g }; let n = 0; const bad = [];
    for (const [nm, p] of HH) for (const pre of ["base", "bull"]) for (const o of [{}, { taxableGainFrac: .5 }, { convTaxFunding: "withhold" }]) { load(p, pre, X0, h); const P = planP({ pre, over: o }, h); load(p, pre); for (const m of [undefined, GRID]) { n++; if (J(g.runRothStrategies(P, m)) !== J(h.runRothStrategies(P, m))) bad.push(nm); } }
    T(`E-3 without the spending series the engine is v6.60's bit for bit (${n} runs)`, bad.length === 0, bad.slice(0, 5).join());
    const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "string" ? x.replace(/v6\.(60|61)\b/g, "v6.x") : x;
    const tops = s => { const m = new Map(); for (const st of Parser.extend(jsx()).parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || st.type; while (m.has(k)) k += "+"; m.set(k, J(strip(st))); } return m; };
    const A = tops(S), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort().join();
    T(`E-4 of ${A.size} top-level declarations these alone differ as programs`, moved === ["DOCS_HTML", "DangerCloseMain", "rothRowOrder", "rothSpendByYr", "runRothStrategies"].sort().join(), moved);
  } else if (POST) console.log(`     (E-3, E-4: no app_${C_PRIOR}.mjs in this run folder — skipped)`);
}

if (ON("F") || DUMP) {
  if (!DUMP) console.log("  F — the rendered tab");
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; globalThis.FileReader = window.FileReader; window.confirm = () => true;
  const PX = "dc:"; window.storage = {
    async get(k) { const v = window.localStorage.getItem(PX + k); if (v === null) throw new Error("key not found: " + k); return { key: k, value: v }; },
    async set(k, v) { window.localStorage.setItem(PX + k, v); return { key: k, value: v }; }, async delete(k) { window.localStorage.removeItem(PX + k); return { key: k, deleted: true }; },
    async list(q = "") { const keys = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i); if (k.startsWith(PX + q)) keys.push(k.slice(PX.length)); } return { keys }; } };
  require(`./dom_${VER}.cjs`);
  const React = require("react"), DG = window.__g, BD = () => window.document.body, K = DG.STORAGE_KEYS(); let root = null, act, el;
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(120); return true; };
  const mount = async (p, x = X0) => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); } window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); _src = mulberry(20261225);
    el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const btns = () => [...BD().querySelectorAll("button")], text = () => { const w = window.document.createTreeWalker(BD(), 4); let s = "", n; while ((n = w.nextNode())) s += " " + n.nodeValue; return s.replace(/\s+/g, " "); };
  const tabNames = async () => { await click(btns().find(b => /SHOW ALL TABS/.test(b.textContent || ""))); return [...BD().querySelectorAll("button.tab")].map(b => b.textContent.trim().toLowerCase()); };
  const tab = async n => { await click([...BD().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === n)); await flush(300); return text(); };
  if (DUMP) { await mount(P0); await flush(2500); const o = {}; for (const n of await tabNames()) if (!/^(roth|docs|my data|skins)$/.test(n)) { let a = await tab(n), b; for (let i = 0; i < 12; i++) { await flush(700); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } o[n] = a.replace(/v6\.\d\d/g, "v6.x"); } writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }
  const card = t => { const m = /YOUR (?:CURRENT SLIDER PICK|AMOUNTS) \(live\)(.*?)Model's ranked sweep/i.exec(t), c = m ? m[1] : ""; return { rank: Number((/rank # ?(\d+) of/.exec(c) || [])[1]), gap: (/([−+]\$[\d.]+[KM]) vs #1|= #1/.exec(c) || [""])[0], text: c.replace(/\s+/g, " ") }; };
  const cells = t => { const i = t.search(/ranked sweep — top 10/i), s = t.slice(i, t.indexOf("Top 10 of", i)); return [...s.matchAll(/# ?(\d+)(?: BEST)? · (.*?) (?:\$|runs)/g)].map(m => m[2].trim()); };
  const best = t => (/Model's best cell: (.*?) → (\S+)/.exec(t) || []).slice(1).map(x => x.trim());
  const { rothControl } = await import("./roth_input.mjs");   // v6.62 (D-92): the slider, or the "every year" box
  const slide = async v => { await rothControl(window, act).set(v); await flush(150); };
  const GOALS = { estate: [x => x.estateToday, (a, b) => a > b], tax: [x => x.totTaxToday + x.totIrmaaToday, (a, b) => a < b], widow: [x => x.widowTaxToday, (a, b) => a < b] };
  const fresh = (goal = "estate", slider = 70000) => { const [f, bt] = GOALS[goal], P = planP({}, DG), rows = DG.runRothStrategies(P, GRID), r = [...rows].sort((a, b) => DG.rothRowOrder(a, b, f, bt)), c = DG.runRothStrategies(P, FIX(slider))[0]; return { cells: r.slice(0, 10).map(x => x.label), rank: r.filter(x => DG.rothRowOrder(x, c, f, bt) < 0).length + 1, plain: r.filter(x => bt(f(x), f(c))).length + 1, out: c.outYr }; };
  const pickGoal = async v => { const e = [...BD().querySelectorAll("select")].find(x => [...x.options].some(o => o.value === "widow")), set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set; await act(async () => { set.call(e, v); e.dispatchEvent(new window.Event("change", { bubbles: true })); }); await flush(150); };
  await mount(P0); await tabNames(); let t = await tab("roth");
  if (POST) {
    let f = fresh(); const same = (t, f) => J(cells(t)) === J(f.cells) && card(t).rank === f.rank;
    const TOP = countsMonths(VER) ? "$1.39M" : "$1.40M"; T(`F-1 first view: the ten cells and the slider's rank are a fresh calculation's on the scenario in force — #8, Fill 12% best at ${TOP}`, same(t, f) && f.rank === 8 && J(best(t)) === J(["FILL 12%", TOP]), J([cells(t), f, card(t).rank, best(t)]));
    const roth = t => t.slice(t.indexOf("Step 3 · strategy comparator")), sees = roth(t); await slide(60000); const moved = roth(text()); await slide(70000); T("F-2 …so moving the slider and putting it back leaves the table and the grid as they were", roth(text()) === sees && moved !== sees);
    await slide(200000); T("F-3 the ranked cells do not move with the slider, as the tab says", J(cells(text())) === J(f.cells) && /[Ss]o (?:moving the slider|changing your amounts) updates your live comparison, not the ranked cells/.test(text())); await slide(70000);
    await click(btns().find(b => /ENHANCED EXTENDED/.test(b.textContent || ""))); f = fresh(); t = text(); T("F-4 switching the ACA law moves the grid with the slider's card", same(t, f) && roth(t) !== sees, J([cells(t), f, card(t).rank])); await click(btns().find(b => /CURRENT LAW \(400%/.test(b.textContent || "")));
    await tab("monte carlo"); await click(btns().find(b => (b.textContent || "").trim() === "BASE")); await flush(300); t = await tab("roth"); f = fresh(); T("F-5 changing the scenario moves it too", same(t, f) && best(t)[1] !== TOP, J([cells(t), f, card(t).rank, best(t)])); const preCut = roth(t);
    await tab("ss"); { const c = btns().find(b => /OASI fund alone/.test(b.textContent || "")); T("F-6 SETUP: a Social Security cut is found and applied", !!c && await click(c)); } t = await tab("roth"); f = fresh(); T("F-7 the Social Security cut moves it too", same(t, f) && roth(t) !== preCut, J([cells(t), f, card(t).rank, best(t)]));
    // a plan that runs out
    const x = clone(X0); for (const e of x) if (e.freq !== "once") e.amount *= UP; await mount(P0, x); await tabNames(); t = await tab("roth");
    const nOut = DG.runRothStrategies(planP({}, DG)).filter(q => q.outYr !== null).length;
    T("F-8 a plan where some strategies run out: each says the year in place of its estate, and the line under the table counts them as a fresh calculation does (5; 4 from v6.69)", nOut === (countsMonths(VER) ? 4 : 5) && (t.match(/runs out 20\d\d/g) || []).length === nOut && new RegExp(`${nOut} strategies in the table run out of money before the plan ends in 2053 and rank below those that last`).test(t) && !/NaN|undefined/.test(roth(t)), (t.match(/.{80}below those that last/) || [""])[0]);
    await slide(150000); for (const gl of ["estate", "tax", "widow"]) { await pickGoal(gl); t = text(); f = fresh(gl, 150000); T(`F-8b …for the ${gl} goal, a $150,000 slider that runs out ranks where a fresh calculation puts it, among those that run out`, f.out !== null && same(t, f) && (gl === "widow" || f.rank !== f.plain), J([cells(t), f, card(t).rank])); }
    const poor = scaled(.5); await mount(poor, x); await tabNames(); t = await tab("roth");
    T("F-9 a plan where every strategy runs out says so, names the one that leaves least unpaid, and claims no largest estate", /Every strategy runs out of money before the plan ends in 2053 ?\. ★ .* leaves the least spending and tax unpaid: \$[\d.]+[KM] in today's dollars, from 20\d\d/.test(t) && !/projects the largest estate/.test(t), (t.match(/Every strategy.{120}/) || ["none"])[0]);
    T("F-10 …its break-even card says the money runs out first, and its grid cards carry the year and no dollar gap", /No break-even: the money runs out first/i.test(t) && /runs out in 20\d\d/.test(card(t).text) && card(t).gap === "" && /Model's best cell: .*? → runs out in 20\d\d/.test(t), card(t).text);
  } else {
    const c = card(t); T(`F-1 ${KD("D-90")}: on first view the slider's card says rank #1 and a gap to #1 at once`, c.rank === 1 && /^−\$\d+K vs #1/.test(c.gap), c.text); const b = J(cells(t)) + best(t); await slide(60000); await slide(70000); T(`F-2 ${KD("D-90")}: moving the slider and putting it back moves the grid, and the card to #11`, J(cells(text())) + best(text()) !== b && card(text()).rank === 11, card(text()).text);
    T(`F-3 ${KD("D-68")}: the tab says its strategies tax the spending without taking it out, and names no estate that is short of money`, /taxes your spending from Traditional without taking it out of the balance/.test(t));
  }
  const D = DG.DOCS_HTML().replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  if (POST) {
    await mount(P0); await tabNames(); t = await tab("roth");
    T("F-11 the tab says how each strategy pays, and prints the 4.5% growth the engine uses", /each one pays for your spending from its own accounts \(the year's required withdrawal first, then after-tax money, then Traditional and Roth in proportion\) and pays its taxes from them too/.test(t) && !/without taking it out|fixed 5 ?%|under BASE assumptions/.test(t) && /fixed 4\.5 ?% growth/.test(t));
    const i = D.indexOf("The Roth comparison spends your money (v6.61).");
    T("F-12 the Field Manual: the Roth entry, §13's v6.61 note first, no passage that still says the balances keep what was spent", i > 0 && i < D.indexOf("Home-move cash and other income count on every tab (v6.60).") && /on the example \$2\.60M where it is now \$1\.39M/.test(D) && /(?:Each|In both, each) spouse’s conversions end the year before that spouse’s own required withdrawals begin/.test(D) && !/do not yet take those draws out|a later release addresses/.test(D));
    const MD = ["", ".."].map(d => join(HERE, d, "METHODOLOGY.md")).filter(existsSync).map(f => readFileSync(f, "utf8").replace(/\s+/g, " "))[0] || "";
    T("F-13 METHODOLOGY has the section", /The Roth comparison pays for the household's spending \(v6\.61\)/.test(MD));
    if (existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) {
      const [a, b] = [VER, C_PRIOR].map(v => { const f = join(HERE, `_t124_${v}_${process.pid}.json`); spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { stdio: "ignore", timeout: 800000 }); const o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {}; if (existsSync(f)) unlinkSync(f); return o; }), ks = Object.keys(a), off = ks.filter(k => a[k] !== b[k]);
      T(`F-14 every other tab reads as v6.60's on the example (${ks.length} tabs, each version rendered in its own process)`, ks.length >= 20 && Object.keys(b).length === ks.length && off.length === 0, J([ks.length, Object.keys(b).length, off, off[0] && (() => { let k = 0; while (a[off[0]][k] === b[off[0]][k]) k++; return [a[off[0]].slice(k - 40, k + 80), b[off[0]].slice(k - 40, k + 80)]; })()]));
    }
  } else T(`F-12 ${KD("D-68")}: the Field Manual says each strategy keeps the overstated balance`, /every strategy keeps the same overstated Traditional balance, which a later release addresses/.test(D));
  try { await act(async () => { root.unmount(); }); } catch (e) {}
}
finished = true;
console.log(`\nt124 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
