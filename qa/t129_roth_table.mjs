// t129 — v6.66: the Roth tab's year table and its first-year RMD cards show the other tabs' own figures (D-99). docs/SCOPE_INCOME_VIEW.md, Release 1,
// FB-1 to FB-3 (a).
//   §A  the example's 2029 worked by hand, from its accounts to its federal tax
//   §B  EXTINCTION: every figure in the table is the Taxes, IRMAA or Withdrawal tab's, on every household, at three amounts, in three scenarios
//   §C  the first-year RMD cards: against the Taxes tab, against a balance rolled forward here, and for a spouse whose plan ends first
//   §D  the balances: they add up to the household's own total in every year, and open at the two cards above the table
//   §E  the source: nothing on the Roth tab works out a year's income, tax, withdrawal or balance
//   §F  nothing else moves: Engines A to D are v6.65's to the bit
//   §G  the rendered app: the table against the Taxes and IRMAA tabs as printed; the cards; the words
//   §H  every other tab, word for word, against v6.65's
// usage: node t129_roth_table.mjs v666   (the v6.65 leg pins the defect)
import { countsMonths } from "./months_v669.mjs";   // v6.69 (D-103): the planned contributions counted by the month
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "665";           // the prior build — spelled so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2026-12-27, D-99 — flips at v6.66]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T129_SECTIONS || process.env.T129_SECTIONS.split(",").includes(x));   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .51) => Math.abs(a - b) <= e;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(129); Math.random = () => _src();   // before the app loads
const M = await import(`./app_${VER}.mjs`), g = { ...M.__test, ...M.__g, ...M.__engines };
const { FED_T } = await import("./tables_v649.mjs"), fx = await import("./tools/fixture/households.mjs");
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0];
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (p, pre = "bull", x = X0, G = g) => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x) }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PLAN_TIMELINE(); };
const noCash = { homeMoveCash: 0 };
const HH = [["example", P0], ["example, no home cash", { ...clone(P0), ...noCash }], ["example single", { ...clone(P0), single: true }], ["retire 61/59", { ...clone(P0), ...noCash, dobA: "1968-01-01", dobB: "1970-01-01" }]];
for (const n of Object.keys(fx.HOUSEHOLDS)) { load(P0, "base"); HH.push([`fixture:${n}`, fx.build(g, n)]); }
const usD = v => `$${v.toLocaleString("en-US")}`, RMD1 = countsMonths(VER) ? [66113, 12979, 37451, 6332] : [66575, 13053, 37896, 6413];   // the example's first-year cards: the two without conversions, the two with $70,000 a year
const AMTS = [["$0", 0], ["$70,000", 70000], ["by year", { all: 30000, byYear: { 2029: 400000, 2030: 0, 2031: 120000 } }]];
// what each tab works out, called as that tab calls it
const tabs = (R, amt, pre, qcd = 0, G = g) => { const W = G.withdrawalPlanSeries({ retireYear: R, rothAmount: amt, scenarioPreset: pre, taxYield: 2 }), q = { retireYear: R, rothAmount: amt, qcdAnnual: qcd, taxYield: 2, gainByYr: W.gainByYr, ordDrawByYr: W.ordDrawByYr };
  return { D: G.computeWithdrawalPlan({ retireYear: R, rothAmount: amt, scenarioPreset: pre, taxYield: 2 }), B: G.computeTaxPlan(q).rows, C: G.computeIrmaaPlan(q).rows.filter(r => !r.working) }; };
const fedOf = r => r.fedTax + r.capGainsTax + r.niit_y + r.amt_y;
if (!DUMP) console.log(`\nt129 — the Roth tab's year table, on the other tabs' figures (${VER})`);

// ── the hand calculation: the example, 2029, $70,000 converted. Inputs are the example's own entries; the rest is arithmetic and the published 2027 tables.
const i = 0.02535, k = (1 + i) ** 3, c2 = (1 + i - .0025) ** 2;   // the plan's inflation in BULL-LEANING; three years from 2026; brackets two years on from 2027's at chained CPI
const HAND = (() => {
  const need = 136129.10 - (4800 + 20000 + 1300 * 12 * k);        // the expense table's 2029 (t81 works it out), less the pension, spouse B's work and spouse B's benefit from 63
  const others = 147000 * k + 130000, pretax = 111000 * k, gainPool = 21000 * k + 130000, embedded = 21000 * (k - 1);   // Other accounts carried to 2029, and the home-move cash
  const share = need / others, draw = pretax * share, gain = Math.round(embedded * share);                              // spent first, in proportion
  const div = Math.round(Math.round((147000 - 111000 - 15000 + 130000 / k) * .02 * k));                                 // 2% on the after-tax money, HSA apart
  const ss = 1300 * 12 * k, other = 4800 + 20000 + 70000 + draw, prov = other + gain + div + ss / 2, tss = Math.min(.85 * ss, .85 * (prov - 44000) + Math.min(6000, .5 * ss));
  const F = FED_T[2027], ded = Math.round(F.STD.M * c2) + Math.round(F.SR.M * c2), ord = other + tss - ded;             // one spouse is 65
  let tax = 0, lo = 0, rate = 0; for (const [q, up] of F.BR.M) { const hi = up * c2, s = Math.min(ord, hi) - lo; if (s > 0) { tax += s * q; rate = q; } lo = hi; }
  let ltcg = 0, st = ord, left = gain + div; for (const [q, up] of F.LT.M) { const hi = up * c2, s = Math.min(left, Math.max(0, hi - st)); ltcg += s * q; st += s; left -= s; }
  return { draw, gain, div, tss, magi: other + tss + gain + div, ord, rate, tax: tax + ltcg };
})();

if (ON("A")) {
  console.log("  A — by hand");
  load(P0); const b = tabs(2029, 70000, "bull").B[0];
  T("A-1 SETUP: the hand figures for 2029 — $39,204 of pre-tax spending, a $537 gain, $151,889 of income, $111,785 taxable at 22%", near(HAND.draw, 39204.40, 1) && HAND.gain === 537 && near(HAND.magi, 151888.60, 1.5) && near(HAND.ord, 111784.60, 1.5) && HAND.rate === .22, J(HAND));
  T("A-2 the Taxes tab's 2029 is that, to the dollar", near(b.ordDraw_y, HAND.draw, 1) && near(b.magi_y, HAND.magi, 1.5) && near(b.taxableOrdinary, HAND.ord, 1.5) && b.bracket === 22 && near(fedOf(b), HAND.tax, 1), J([b.magi_y, b.taxableOrdinary, fedOf(b), HAND]));
  if (POST) { const r = g.rothYearTable({ retireYear: 2029, rothAmount: 70000, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull" }).rows[0];
    T("A-3 and so is the Roth tab's", r.year === 2029 && r.conversion === 70000 && near(r.magi, HAND.magi, 1.5) && near(r.taxableIncome, HAND.ord, 1.5) && r.marginalRate === .22 && near(r.tax, HAND.tax, 1), J([r, HAND])); }
  else T(`A-3 ${KD}: the Roth tab has no such function`, g.rothYearTable === undefined);
}

if (ON("B") && POST) {
  console.log("  B — every figure is another tab's");
  const bad = {}, hit = (n, x) => { (bad[n] = bad[n] || []).push(x); }; let years = 0, cross = 0, half = 0, over = 0, single = 0, qRows = 0;
  for (const pre of ["base", "bear", "bull"]) for (const [name, p] of HH) for (const [an, amt] of AMTS) for (const qcd of an === "$0" ? [0, 20000] : [0]) {
    const tl = load(p, pre), R = tl.targetRetireYear, Z = tabs(R, amt, pre, qcd), N = tabs(R, 0, pre, qcd), t = g.rothYearTable({ retireYear: R, rothAmount: amt, qcdAnnual: qcd, taxYield: 2, scenarioPreset: pre });
    const w = `${pre} ${name} ${an} ${qcd}`, want = Z.B.filter(r => r.yr <= tl.rothLadderEnd); if (J(t.rows.map(r => r.year)) !== J(want.map(r => r.yr))) hit("the years", w);
    t.rows.forEach((r, n) => { const b = want[n], c = Z.C.find(x => x.yr === r.year), d = Z.D.schedule.find(x => x.yr === r.year), z = N.B.find(x => x.yr === r.year), q = `${w} ${r.year}`; years++;
      if (r.conversion !== b.conv_y) hit("conversion", q); if (r.taxableIncome !== b.taxableOrdinary) hit("taxable income", q); if (r.marginalRate !== b.bracket / 100) hit("rate", q); if (r.magi !== b.magi_y) hit("MAGI", q);
      if (r.tax !== fedOf(b)) hit("tax", q); if (r.taxNoConv !== fedOf(z)) hit("tax with none", q); if (r.dollarFactor !== b.dollarFactor) hit("dollars", q);
      if (r.irmaaYear !== c.irmaaYr || r.irmaaMagi !== c.magi || r.irmaaOver !== (c.tier > 0) || r.irmaaRisk !== (c.surchargeAnnual > 0)) hit("IRMAA", q);
      if (c.tier === 0 && Number.isFinite(c.headroom) && !near(r.irmaaLine, c.magi + c.headroom, .01)) hit("the first line", q); if (c.tier === 1 && !(c.magi > r.irmaaLine)) hit("the first line", q);
      if (r.convW !== d.conv_y || r.tradBal !== d.tradBal_y || r.rothBal !== d.rothBal_y) hit("balances", q);
      cross += r.irmaaRisk; half += b.magi_y !== c.magi; over += r.irmaaOver && !r.irmaaRisk; single += b.filingSingle; qRows += b.qcd_y > 0; }); }
  T(`B-1 EXTINCTION: in ${years.toLocaleString()} household-years (${HH.length} households, three scenarios, $0, $70,000 and amounts by year, and a QCD), not one figure differs from its own tab's`, !Object.keys(bad).length && years > 2500, J(Object.fromEntries(Object.entries(bad).map(([a, v]) => [a, [v.length, v[0]]]))));
  T("B-2 COVERAGE: years with a surcharge, years over the line with nobody on Medicare, single returns, years with a QCD, and part-year Social Security where the two tabs' MAGI differ", cross > 20 && over > 0 && single > 100 && qRows > 20 && half > 10, J([cross, over, single, qRows, half]));
}

if (ON("C")) {
  console.log("  C — the first-year RMD cards");
  if (POST) {
    const bad = []; let n = 0; const seen = { late: 0, none: 0 };
    for (const [name, p] of HH) for (const amt of [0, 70000]) { const tl = load(p), R = tl.targetRetireYear, Z = tabs(R, amt, "bull").B, N = tabs(R, 0, "bull").B, F = g.rothYearTable({ retireYear: R, rothAmount: amt, taxYield: 2, scenarioPreset: "bull" }).firstRmd;
      for (const w of ["A", "B"]) { const f = F[w]; if (w === "B" && tl.single) { if (f !== null) bad.push(name + " single B"); continue; } const dob = w === "A" ? tl.dobA.year : tl.dobB.year, first = dob + (dob >= 1960 ? 75 : 73);
        const r = Z.find(x => x.yr === f.yr), z = N.find(x => x.yr === f.yr), both = r && r.rmdA_y + r.rmdB_y; n++;
        if (f.yr !== Math.max(first, R) || f.age !== f.yr - dob) bad.push([name, w, "year", f]); if (r && !near(both, r.rmd_y, 1e-6)) bad.push([name, w, "parts", both, r.rmd_y]);
        if (r && f.amount !== null && (f.amount !== r[`rmd${w}_y`] || f.noConv !== z[`rmd${w}_y`])) bad.push([name, w, "figure", f]); seen.late += f.late; seen.none += f.amount === null; } }
    T(`C-1 ${n} cards: each spouse's own part of the Taxes tab's required withdrawal, in that spouse's first year (73 if born before 1960, else 75)`, !bad.length && n >= 80, J(bad.slice(0, 4)));
    // a balance rolled forward here, on a plan with one owner, no annuity and nothing planned: less the withdrawal, the conversion and the plan's spending, then 4.5%
    const p = { ...clone(P0), single: true }; p.otherAccounts = (p.otherAccounts || []).filter(a => a.taxType !== "annuity"); const out = [];
    for (const amt of [0, 70000]) { const tl = load(p), R = tl.targetRetireYear, Z = tabs(R, amt, "bull").B, s = g.carryStartBalances(g.retireStartBalances(R), g.planDollarFactor(R, tl.asOfYear)); let bal = s.tradInitA + s.tradInitB;
      for (const r of Z) { if (r.yr === tl.dobA.year + 75) { out.push([amt, bal / 24.6, amt ? g.rothYearTable({ retireYear: R, rothAmount: amt, taxYield: 2, scenarioPreset: "bull" }).firstRmd.A.amount : g.rothYearTable({ retireYear: R, rothAmount: 70000, taxYield: 2, scenarioPreset: "bull" }).firstRmd.A.noConv]); break; } bal = (bal - r.conv_y - r.ordDraw_y) * 1.045; } }
    T("C-2 rolled forward by hand to the year it falls and divided by 24.6 (IRS Uniform Lifetime, 75), both cards to the dollar", out.length === 2 && out.every(([, a, b]) => near(a, b, 1)) && out[0][1] > out[1][1], J(out));
    { const tl = load(P0), F = g.rothYearTable({ retireYear: 2029, rothAmount: 70000, taxYield: 2, scenarioPreset: "bull" }).firstRmd; T(`C-3 the example: ${usD(RMD1[0])} and ${usD(RMD1[1])} with nothing converted, ${usD(RMD1[2])} and ${usD(RMD1[3])} at $70,000 a year${countsMonths(VER) ? " (v6.69, D-103: 33 months of contributions; $66,575, $13,053, $37,896 and $6,413 with 36)" : " (through v6.65 the first card said $79,859 and $15,657)"}`, J([F.A.noConv, F.B.noConv, F.A.amount, F.B.amount].map(Math.round)) === J(RMD1) && tl.dobA.year === 1964, J(F)); }
    const cards = q => { const tl = load(q), R = tl.targetRetireYear; return g.rothYearTable({ retireYear: R, rothAmount: 0, taxYield: 2, scenarioPreset: "bull" }).firstRmd; };
    { const F = cards({ ...clone(P0), lifeExpA: 72, lifeExpB: 90 }); T("C-4 a spouse whose projected life ends before their first required withdrawal has none, and the card carries the year; the survivor's is there", F.A.amount === null && F.A.noConv === null && F.A.endYr === 1964 + 72 && F.B.amount > 0, J(F)); }
    { const F = cards({ ...clone(P0), single: true, lifeExpA: 70 }); T("C-5 …and the same for one person whose plan ends first", F.A.amount === null && F.B === null, J(F)); }
    { const F = cards({ ...clone(P0), dobA: "1950-01-01", dobB: "1952-01-01" }); T("C-6 a plan that starts after the first one was due shows its own first year, and says so", F.A.late && F.A.yr === g.PLAN_TIMELINE().targetRetireYear && F.A.amount > 0 && F.A.age === F.A.yr - 1950, J(F)); }
  } else T(`C-1 ${KD}: the cards are worked out in the page`, g.rothYearTable === undefined);
}

if (ON("D") && POST) {
  console.log("  D — the balances");
  let n = 0, worst = 0; const open = [];
  for (const pre of ["base", "bear", "bull"]) for (const [name, p] of HH) for (const amt of [0, 70000]) { const tl = load(p, pre), R = tl.targetRetireYear, D = g.computeWithdrawalPlan({ retireYear: R, rothAmount: amt, scenarioPreset: pre, taxYield: 2 });
    for (const r of D.schedule) { n++; worst = Math.max(worst, Math.abs(r.tradBal_y + r.rothBal_y + r.taxGainPool - r.portfolioTotal)); }
    if (pre === "bull" && !amt) { const o = D._opening, b = o.b1 + o.b2 + o.b3 + o.b4, s = g.retireStartBalances(R), c = g.carryStartBalances(s, g.planDollarFactor(R, tl.asOfYear)); if (!near(b * o.tradFrac + o.taxOrd, c.tradInitA + c.tradInitB, 1) || !near(b * o.rothFrac + o.taxable - o.taxOrd - o.taxGainPool - (s.othHsa || 0) * g.planDollarFactor(R, tl.asOfYear), c.rothInitA + c.rothInitB, 1)) open.push(name); } }
  T(`D-1 Traditional, Roth with HSA, and after-tax money add up to the Withdrawal tab's own total in all ${n.toLocaleString()} years`, n > 3000 && worst < .02, `worst $${worst}`);
  T("D-2 and they open at the two cards above the table, HSA apart, except on the plan that puts cash into a home", J(open) === J(["fixture:homeMoveNeg"]), J(open));
  // by hand: one person, nothing spent, $500,000 of Traditional and $200,000 of Roth, all in stocks, no contributions, $20,000 converted a year. Each year the
  // conversion moves over and then both grow at the scenario's expected stock return, read here from the scenario table.
  const none = X0.map(r => ({ ...r, amount: 0 })), hold = (trad, roth) => ({ ticker: "VTI", owner: "A", name: "Stocks", balance: trad + roth, bucket: 3, type: "equity-lb", trad, roth, er: 0, planType: "ira" });
  const bare = (positions, other = []) => { const p = clone(P0), n = positions.reduce((s, x) => s + x.balance, 0), o = other.reduce((s, x) => s + x.balance, 0); return { ...p, ...noCash, single: true, positions, otherAccounts: other, total401k: n, household: n + o, bucketActuals: { 1: 0, 2: 0, 3: 1, 4: 0 }, contributions: { ...p.contributions, monthly401k: 0, spouseBMonthly: 0, hsaMonthly: 0, contribPreTaxA: 0, contribPreTaxB: 0, contribRothA: 0, contribRothB: 0 } }; };
  const runD = (p, amt) => { const tl = load(p, "bull", none), R = tl.targetRetireYear; return { tl, R, s: g.computeWithdrawalPlan({ retireYear: R, rothAmount: amt, scenarioPreset: "bull", taxYield: 2 }).schedule, k: g.planDollarFactor(R, tl.asOfYear) }; };
  { const { tl, s, k: c } = runD(bare([hold(500000, 200000)]), 20000), pr = g.PROB_PRESETS().bull.probs, S = g.SCENARIOS(), e = Object.entries(pr).reduce((t, [n, w]) => t + w * S[n].equity, 0); let T0 = 500000 * c, R0 = 200000 * c, bad = [], n = 0;
    for (const r of s) { if (r.yr > tl.rothLadderEnd || r.yr >= tl.dobA.year + 75) break; T0 = (T0 - 20000) * (1 + e); R0 = (R0 + 20000) * (1 + e); n++; if (!near(r.tradBal_y, T0, 1) || !near(r.rothBal_y, R0, 1)) bad.push([r.yr, r.tradBal_y, T0, r.rothBal_y, R0]); }
    T(`D-3 by hand, to the dollar: Traditional and Roth over ${n} conversion years, stocks only at ${(e * 100).toFixed(2)}%`, n >= 8 && !bad.length, J(bad.slice(0, 2))); }
  { const noRoth = runD(bare([hold(500000, 0)]), 0).s, noTrad = runD(bare([hold(0, 200000)]), 20000).s, ira = runD(bare([], [{ name: "IRA", balance: 300000, owner: "A", taxType: "trad", planType: "ira" }]), 10000), rothIra = runD(bare([], [{ name: "Roth IRA", balance: 80000, owner: "A", taxType: "roth" }]), 0), untyped = runD({ ...bare([], [{ name: "Brokerage", balance: 900000, owner: "JT", taxType: "taxable" }]), household: 1647000 }, 0).s;
    T("D-4 no Roth and nothing converted: no Roth in any year; no Traditional: none in any year; an IRA and a Roth IRA under Other accounts are each in their own column; and holdings no row describes are in neither",
      noRoth.every(r => near(r.rothBal_y, 0, .01) && r.tradBal_y > 0) && noTrad.every(r => near(r.tradBal_y, 0, .01) && r.rothBal_y > 0 && r.conv_y === 0) && near(ira.s[0].tradBal_y + ira.s[0].rothBal_y, ira.s[0].portfolioTotal, .02) && ira.s[0].rothBal_y > 10000 && ira.s[0].rothBal_y < 11500 && ira.s[0].tradBal_y > 290000 * ira.k
        && near(rothIra.s[0].rothBal_y, rothIra.s[0].portfolioTotal, .02) && rothIra.s.every(r => near(r.tradBal_y, 0, .01)) && untyped.every(r => near(r.tradBal_y + r.rothBal_y, 0, .01)), J([noRoth[0].rothBal_y, noTrad[0].tradBal_y, ira.s[0], rothIra.s[0].rothBal_y, untyped[0].rothBal_y])); }
}

if (ON("E")) {
  console.log("  E — the source");
  const acorn = require("acorn"), jsx = require("acorn-jsx"), walk = (n, f, p = null) => { if (!n || typeof n !== "object") return; if (Array.isArray(n)) return n.forEach(x => walk(x, f, p)); if (typeof n.type !== "string") return; f(n, p); for (const q of Object.keys(n)) if (q !== "loc") walk(n[q], f, n); };
  const S = source(VER), ast = acorn.Parser.extend(jsx()).parse(S, { ecmaVersion: "latest", sourceType: "module" }); let render = null;
  walk(ast, n => { if (n.type === "LogicalExpression" && n.operator === "&&" && /^activeTab === "roth"$/.test(S.slice(n.left.start, n.left.end))) render = n.right; });
  const calls = {}, names = new Set(); walk(render, (n, p) => { if (n.type === "CallExpression" && n.callee.type === "Identifier") calls[n.callee.name] = (calls[n.callee.name] || 0) + 1; if (n.type === "Identifier" && !(p.type === "MemberExpression" && p.property === n && !p.computed)) names.add(n.name); });
  const own = ["taxableSS86", "rmdDivisor", "laterBContribAt", "computeTaxPlan", "computeIrmaaPlan", "computeWithdrawalPlan", "withdrawalPlanSeries", "streamsAnnualAt", "spouseBWorkTaper"].filter(x => names.has(x)), maths = ["taxableSS", "nonSSincome", "grossTaxable", "tradGrowth", "tradBalA", "_divLadder", "_perRmd"].filter(x => names.has(x));
  if (POST) {
    T("E-1 EXTINCTION: nothing on the Roth tab reaches for a tax rule, a withdrawal table, a yearly income or another tab's engine; its rows come from one call", !!render && !own.length && calls.rothYearTable === 1, J([own, calls.rothYearTable]));
    T("E-2 …and none of the old projection's names is left there", !maths.length, J(maths));
    const said = S.slice(render.start, render.end); T("E-3 the note that called the gap small is gone, and the new one names where each figure comes from", !/One term is still missing|On this plan the gap is small/.test(S) && /Where the table's figures come from/.test(said));
    const growth = []; walk(render, (n, p) => { if (n.type === "Identifier" && n.name === "BASE_GROWTH") growth.push(S.slice(p.start, p.end)); }); T("E-4 the fixed growth rate appears there only in words", growth.length > 0 && growth.every(x => /^\(?BASE_GROWTH \* 100\)?/.test(x)), J(growth));
    const args = f => { const o = []; walk(ast, n => { if (n.type === "CallExpression" && n.callee.name === f && n.arguments[0]) o.push(S.slice(n.arguments[0].start, n.arguments[0].end).replace(/\s+/g, " ")); }); return o; };
    T("E-5 the page hands it the same settings it hands the Taxes and IRMAA tabs: the year, the amounts, the QCD, the yield and the scenario", J(args("rothYearTable")) === J(["{ retireYear, rothAmount, qcdAnnual, taxYield, scenarioPreset }"])
      // v6.71 (D-106): the two pages spread the whole bridge, which carries a third series. An array, so the next registration widens it.
      && (["v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? [["computeTaxPlan", "_bridge"], ["computeIrmaaPlan", "_bridgeI"]].every(([f, v]) => args(f).includes(`{ retireYear, rothAmount, qcdAnnual, taxYield, ...${v} }`))
        : args("computeTaxPlan").includes("{ retireYear, rothAmount, qcdAnnual, taxYield, gainByYr: _gainByYr, ordDrawByYr: _ordDrawByYr }") && args("computeIrmaaPlan").includes("{ retireYear, rothAmount, qcdAnnual, taxYield, gainByYr: _gainByYrI, ordDrawByYr: _ordDrawByYrI }")) && args("withdrawalPlanSeries").filter(x => x === "{ retireYear, rothAmount, scenarioPreset, taxYield }").length >= 2, J([args("rothYearTable"), args("computeTaxPlan")]));
  } else T(`E-1 ${KD}: the tab works out Social Security, withdrawals and balances itself`, own.includes("taxableSS86") && own.includes("rmdDivisor") && maths.includes("tradGrowth"), J([own, maths]));
}

if (ON("F") && POST) {
  console.log("  F — nothing else moves");
  const PM = existsSync(join(HERE, `app_${C_PRIOR}.mjs`)) ? await import(`./app_${C_PRIOR}.mjs`) : null, og = PM && { ...PM.__test, ...PM.__g, ...PM.__engines };
  if (!og) console.log("    (F skipped: no prior build in this folder)");
  else {
    const strip = rows => rows.map(({ rmdA_y, rmdB_y, tradBal_y, rothBal_y, ...r }) => r), FIX = [{ key: "x", label: "x", policy: { kind: "fixed", amount: 70000 } }, { key: "f", label: "f", policy: { kind: "fillBracket", rate: 12 } }]; const bad = []; let n = 0;
    for (const pre of ["base", "bull"]) for (const [name, p] of HH) for (const amt of [0, 70000]) { const o = [og, g].map(G => { const tl = load(p, pre, X0, G), R = tl.targetRetireYear, Z = tabs(R, amt, pre, 0, G); return J([strip(Z.D.schedule), strip(Z.B), Z.C, G.mcIncomeTaxSchedule(R, { rothAmount: amt, qcdAnnual: 0, taxYield: 2, scenarioPreset: pre })]); }); n++; if (o[0] !== o[1]) bad.push(`${pre} ${name} ${amt}`); }
    T(`F-1 Engines B, C and D, and the Monte Carlo's tax schedule, are v6.65's to the bit in ${n} runs, the four published fields apart`, !bad.length && n > 80, J(bad.slice(0, 4)));
    load(P0); const r = tabs(2029, 70000, "bull"); T("F-2 …which are only published: the two spouses' withdrawals sum to the year's", r.B.every(x => near(x.rmdA_y + x.rmdB_y, x.rmd_y, 1e-9)) && r.D.schedule.every(x => Number.isFinite(x.tradBal_y) && Number.isFinite(x.rothBal_y)));
    const A = [og, g].map(G => String(G.runRothStrategies)); T("F-3 the strategy comparison's engine has not one character changed", A[0] === A[1] && A[0].length > 5000);
  }
}

if (ON("G") || DUMP) {
  if (!DUMP) console.log("  G — the rendered app");
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; window.confirm = () => true;
  const PX = "dc:"; window.storage = {
    async get(q) { const v = window.localStorage.getItem(PX + q); if (v === null) throw new Error("key not found: " + q); return { key: q, value: v }; },
    async set(q, v) { window.localStorage.setItem(PX + q, v); return { key: q, value: v }; }, async delete(q) { window.localStorage.removeItem(PX + q); return { key: q, deleted: true }; },
    async list(q = "") { const keys = []; for (let n = 0; n < window.localStorage.length; n++) { const x = window.localStorage.key(n); if (x.startsWith(PX + q)) keys.push(x.slice(PX.length)); } return { keys }; } };
  require(`./dom_${VER}.cjs`);
  const React = require("react"), DG = window.__g, BD = () => window.document.body, K = DG.STORAGE_KEYS(); let root = null, act, el;
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(120); return true; };
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); root = null; } };
  const open = async (p, x = X0) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); _src = mulberry(20261227); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const btns = () => [...BD().querySelectorAll("button")], btn = re => btns().find(b => re.test(b.textContent || "")), Q = s => BD().querySelector(s);
  const text = () => { const w = window.document.createTreeWalker(BD(), 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += " " + n.nodeValue; } return s.replace(/\s+/g, " "); };
  const tabNames = () => [...BD().querySelectorAll("button.tab")].map(b => b.textContent.trim().toLowerCase()), showAll = async () => { await click(btn(/SHOW ALL TABS/)); };
  const tab = async n => { if (!tabNames().includes(n)) await showAll(); await click([...BD().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === n)); await flush(250); return text(); };
  const settle = async n => { let a = n ? await tab(n) : text(), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  if (DUMP) { await open(P0); await flush(2500); const o = {}; await showAll(); for (const n of tabNames()) if (!/^(docs|my data|skins)$/.test(n)) o[n] = await settle(n); writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }

  const YW = ["v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? 12 : 9;   // cells a row of the year table: v6.67 adds LINE, ROOM LEFT and STATUS after the nine
  const grid = (head, w) => { const h = [...BD().querySelectorAll("div")].find(d => d.children.length === 0 && d.textContent.trim() === head); if (!h) return []; const c = [...h.parentElement.children].map(x => x.textContent.replace(/\s+/g, " ").trim()), o = []; for (let n = w; n + w - 1 < c.length; n += w) o.push(c.slice(n, n + w)); return o; };
  const kd = v => `$${(v / 1000).toFixed(0)}K`, first = s => (/^\$[\d,]+K?/.exec(s) || ["—"])[0];
  const plan = (p, amt) => ({ ...clone(p), rothPlan: { all: amt, byYear: {} } });
  const cases = [["example", P0], ["retire 61/59", HH[3][1]], ["example single", HH[2][1]], ...["fixture:rmd73", "fixture:months"].map(n => HH.find(h => h[0] === n))];   // the last: Social Security from mid-year, where the IRMAA tab's MAGI is not the Taxes tab's
  let rows = 0, ticks = 0; const off = {};
  for (const [name, p] of cases) for (const amt of [0, 70000]) { await open(plan(p, amt)); await tab("roth"); const r = grid("YEAR", YW), cal = [...BD().querySelectorAll("div")].filter(d => /^Convert\d{4}IRMAA hit\d{4}MAGI \$\d+KThr \$\d+K$/.test(d.textContent)).map(d => d.textContent);
    await tab("taxes"); const t = Object.fromEntries(grid("Gross Taxable", 11).map(x => [x[0], x])); const irText = await tab("irmaa"); const irHead = [...BD().querySelectorAll("div")].find(d => d.children.length === 0 && /^Headroom to next/i.test(d.textContent.trim())), w = irHead ? [...irHead.parentElement.children].findIndex(d => /^\d{4}/.test(d.textContent.trim())) : 0; const I = {}; if (w > 0) { const c = [...irHead.parentElement.children].map(x => x.textContent.replace(/\s+/g, " ").trim()); for (let n = w; n + w - 1 < c.length; n += w) I[c[n].slice(0, 4)] = c.slice(n, n + w); }
    for (const x of r) { rows++; const y = x[0], tx = t[y], ir = I[y]; const say = (n, a) => { (off[n] = off[n] || []).push(`${name} ${amt} ${y}: ${a}`); }; if (!tx || !ir) { say("a row on each tab", J([tx, ir])); continue; }
      if (x[1] !== (first(tx[3]) === "—" ? "$0K" : first(tx[3]))) say("conversion", `${x[1]} / ${tx[3]}`); if (x[3] !== tx[10]) say("rate", `${x[3]} / ${tx[10]}`); const mg = ir.find((s, n) => n > 1 && /^\$[\d,]+/.test(s)); const irK = mg && (/K/.test(mg) ? first(mg) : kd(Number(mg.replace(/[$,]/g, ""))));
      const c = cal.find(s => s.startsWith(`Convert${y}`)); if (!c || !c.includes(`MAGI ${irK}Thr`)) say("the calendar's MAGI", `${c} / ${mg}`);
      const charged = /^\$[1-9]/.test(ir[ir.length - 1]) || /\$[1-9][\d,.]*K?/.test(ir[ir.length - 1]); if (/⚠/.test(x[6]) !== charged) say("surcharge", `${x[6]} / ${ir[ir.length - 1]}`); ticks += charged; } }
  const nOff = Object.values(off).reduce((s, v) => s + v.length, 0);
  if (POST) T(`G-1 EXTINCTION, as printed: ${rows} rows on five plans at two amounts — the conversion and rate are the Taxes tab's, the calendar's MAGI and the surcharge mark are the IRMAA tab's`, rows > 80 && ticks > 0 && !nOff, J([rows, ticks, Object.fromEntries(Object.entries(off).map(([a, v]) => [a, [v.length, v[0]]]))]));
  else T(`G-1 ${KD}: the printed rate differs from the Taxes tab's in many rows, and the MAGI from the IRMAA tab's in most`, rows > 80 && (off.rate || []).length > 20 && (off["the calendar's MAGI"] || []).length > rows / 2, J([rows, Object.fromEntries(Object.entries(off).map(([a, v]) => [a, [v.length, v[0]]]))]));

  await open(plan(P0, 70000)); const tx = await tab("roth"), r29 = grid("YEAR", YW)[0];
  if (!POST) { T(`G-2 ${KD}: the example's 2029 reads $112K at 12%, under a note that says the gap is small`, r29[5] === "$112K" && r29[3] === "12%" && /On this plan the gap is small/.test(tx), J(r29)); finished = true; }
  else {
    T("G-2 the example's 2029 reads as worked by hand: $112K taxable at 22%, $13.7K of tax, $152K of income", J(r29.slice(0, 6)) === J(["2029", "$70K", "$112K", "22%", "$13.7K", "$152K"]) && kd(HAND.ord) === "$112K" && kd(HAND.magi) === "$152K" && `$${(HAND.tax / 1000).toFixed(1)}K` === "$13.7K", J(r29));
    { load(P0); const Z = tabs(2029, 70000, "bull").B.filter(r => r.yr <= 2040), N = tabs(2029, 0, "bull").B.filter(r => r.yr <= 2040), s = (a, q = () => 1) => a.reduce((t, r) => t + fedOf(r) / q(r), 0), us = v => `$${Math.round(v).toLocaleString()}`;
      T("G-3 the tax card: the federal tax on all income in those years, the same in today's dollars, and how much comes from converting", Q('[data-dc-ladder-tax="all"]').textContent === us(s(Z)) && Q('[data-dc-today-ladder="tax"]').textContent.startsWith(us(s(Z, r => r.dollarFactor))) && Q('[data-dc-ladder-tax="conv"]').textContent === `${us(s(Z) - s(N))} of it comes from converting` && us(s(Z)) === (countsMonths(VER) ? "$162,713" : "$162,901") && us(s(Z) - s(N)) === (countsMonths(VER) ? "$113,157" : "$113,163") && !/Total tax cost/.test(tx), J([Q('[data-dc-ladder-tax="all"]').textContent, Q('[data-dc-ladder-tax="conv"]').textContent, s(Z), s(N)])); }
    { const c = q => Q(`[data-dc-first-rmd="${q}"]`).textContent; T("G-4 the RMD cards, and the reduction is the difference of the figures printed", J(["A-noConv", "B-noConv", "A-amount", "B-amount"].map(c)) === J(RMD1.map(usD)) && new RegExp(`Combined RMDs reduced by \\$ ?${usD(RMD1[0] + RMD1[1] - RMD1[2] - RMD1[3]).slice(1)} ?/yr`).test(tx), J([c("A-noConv"), c("B-noConv"), c("A-amount"), c("B-amount"), (/Combined RMDs.{40}/.exec(tx) || [""])[0]])); }
    { const n = Q("[data-dc-ladder-sources]").textContent; T("G-5 the footnote names the tab behind each figure, the scenario on the page, the two known differences and the HSA", /The CONVERT, TAXABLE \(ordinary income after deductions\), RATE and MAGI columns are the Taxes tab's/.test(n) && /in the BULL-LEANING scenario/.test(n) && /grows at 4\.5% a year/.test(n) && /that tab counts the full year/.test(n) && /ROTH BAL includes your HSA/.test(n) && !/QCD set there/.test(n) && !/One term is still missing/.test(tx), n); }
    T("G-6 a couple's later years: the box carries no \"only\" tag; the note says Step 3 alone keeps each spouse's own year, and the table converts from both", ![...BD().querySelectorAll("[data-dc-roth-amounts] label")].some(l => /only/.test(l.textContent)) && /From 2039 ?, Step 3 converts only Spouse B 's Traditional money: there, Spouse A 's conversion years end in 2038/.test(tx) && /The table below and the Withdrawal, Taxes and IRMAA tabs convert from both spouses' Traditional money through 2040/.test(tx), (/From 2039.{330}/.exec(tx) || [""])[0]);
    T("G-7 on the example the two tabs convert the same dollars, so there is no note about it", !Q("[data-dc-roth-apart]"));
    await open(plan(P0, 0)); await tab("roth"); T("G-8 with nothing converted the card gives the tax and says nothing of converting; both RMD cards agree", !Q('[data-dc-ladder-tax="conv"]') && Q('[data-dc-ladder-tax="all"]').textContent === (countsMonths(VER) ? "$49,557" : "$49,738") && Q('[data-dc-first-rmd="A-noConv"]').textContent === Q('[data-dc-first-rmd="A-amount"]').textContent, Q('[data-dc-ladder-tax="all"]').textContent);
    // no HSA; a home bought with cash at retirement; the spouse who has no required withdrawal
    { const p = plan(P0, 70000); p.otherAccounts = p.otherAccounts.filter(a => a.taxType !== "hsa"); p.lifeExpA = 72; p.lifeExpB = 90; p.homeMoveCash = -60000; await open(p); const t = await tab("roth");
      T("G-9 without an HSA the footnote does not mention one; a spouse whose projected life ends first reads \"none\"; and a plan that puts cash into a home says the cards come before it", !/includes your HSA/.test(t) && /none in this plan: their projected life ends in 2036, and the first would be in 2039/.test(Q('[data-dc-first-rmd="A-noConv"]').textContent) && /before any one-time cost ahead of retirement or cash put into a home/.test(Q('[data-dc-ladder-start-note="trad"]').textContent), J([Q('[data-dc-first-rmd="A-noConv"]').textContent, Q('[data-dc-ladder-start-note="trad"]').textContent])); }
    { const p = plan({ ...clone(P0), single: true, lifeExpA: 70 }, 70000); await open(p); const x = await tab("roth"), n = grid("YEAR", YW); T("G-9b a plan that ends before the conversion years do: the table stops with it, and the total counts the years it has", n.length === 6 && n[5][0] === "2034" && /Total conversion \( ?6 ?yr\)/.test(x), J([n.map(r => r[0]), (/Total conversion.{20}/.exec(x) || [""])[0]])); }
    // a scenario in which the Withdrawal tab's Traditional money runs out first
    { const p = plan(HH[3][1], 70000); await open(p); const bear = btns().find(b => /BEAR/i.test(b.textContent || "") && !/BULL/i.test(b.textContent)); if (!bear) { await tab("monte carlo"); } await click(btns().find(b => /BEAR/i.test(b.textContent || "") && !/BULL/i.test(b.textContent))); await flush(300); await tab("roth"); const n = Q("[data-dc-roth-apart]"), s = n ? n.textContent : "", tl = load(p, "bear"), t = g.rothYearTable({ retireYear: tl.targetRetireYear, rothAmount: 70000, taxYield: 2, scenarioPreset: "bear" }).rows.filter(r => Math.abs(r.conversion - r.convW) > 1);
      T("G-10 where one tab runs out of Traditional money first, the years are named with both amounts", t.length > 0 && t.every(r => s.includes(`${r.year} ($${Math.round(r.conversion).toLocaleString()} on the Taxes tab, $${Math.round(r.convW).toLocaleString()} on the Withdrawal tab)`)) && /BEAR/.test(s), J([t.map(r => [r.year, r.conversion, r.convW]), s])); }
    finished = true;
  }
  await unmount();
}

if (ON("H") && POST) {
  console.log("  H — every other tab");
  // every other tab, as printed, against v6.65's
  if (!existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) console.log("    (H skipped: no prior build in this folder)");
  else { const err = [], dump = v => { const f = join(HERE, `.t129_${process.pid}_${v}.json`), q = spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { encoding: "utf8", timeout: 600000 }), o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f); if (!o) err.push(v, (q.stderr || "").slice(0, 200)); return o; };
    const old = dump(C_PRIOR), now = dump(VER) || {};   // each in a process of its own, so both draw the same random numbers
    const OB = ["the Roth conversion ladder does not apply the OBBBA deduction, so the two tabs can differ for any ladder year", "the Roth tab's strategy comparison does not apply the OBBBA deduction, so the two can differ for any conversion year"];   // the Taxes tab's one reworded sentence
    const norm = s => (s || "").replace(/v6\.6[56]/g, "v#").replace(/v66[56]/g, "v#").replace(OB[0], "#ob").replace(OB[1], "#ob"), moved = old ? Object.keys(now).filter(n => norm(now[n]) !== norm(old[n])) : ["no dump"];
    T(`H-1 of the ${Object.keys(now).length} tabs, only the Roth tab reads differently from v6.65's, word for word, the Taxes tab's one reworded sentence apart`, !!old && old.taxes.includes(OB[0]) && now.taxes.includes(OB[1]) && J(moved) === J(["roth"]) && Object.keys(now).length > 15, J([moved, err, moved.filter(n => n !== "roth").map(n => { const a = norm(now[n]), b = norm((old || {})[n]); let x = 0; while (x < a.length && a[x] === b[x]) x++; return [n, b.slice(Math.max(0, x - 60), x + 80), a.slice(Math.max(0, x - 60), x + 80)]; }).slice(0, 2)])); }
}
finished = true;
if (!DUMP) { console.log(`\nt129 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }
