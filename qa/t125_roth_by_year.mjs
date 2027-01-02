// t125 — v6.62: a Roth conversion amount for each year, kept with the plan (D-92). docs/SCOPE_ROTH_BY_YEAR.md, Release 1, EB-1 to EB-3 (a).
//   §A  the helpers, by hand: reading an amount, reading what was typed, saying it, checking what was saved
//   §B  nothing moves: a table holding one amount in every year is, to the bit, that number — in every engine, every household, and v6.61's
//   §C  EXTINCTION: an amount typed for one year changes nothing in an earlier year; every engine converts the same amount in the same year;
//       and the years after one spouse's window, as the tab describes them
//   §D  years worked by hand
//   §E  the source: no engine, and nothing on the page, uses the amount except through its readers; no text calls it a slider
//   §F  the rendered app: the boxes, saving, reload, backup, draft, wipe, an old plan, a damaged plan, the example, copy and undo, every tab that names
//       the amounts, and every figure on every other tab against v6.61's
//   §G  the Events reminder, by date          §P  typing, clicking and tabbing in a real browser (tools/roth_typing.py)
// usage: node t125_roth_by_year.mjs v662   (the v6.61 leg pins the defect)
import { countsMonths } from "./months_v669.mjs";   // v6.69 (D-103): the planned contributions counted by the month
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "661";           // the prior build — spelled so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2026-12-25, D-92 — flips at v6.62]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T125_SECTIONS || process.env.T125_SECTIONS.split(",").includes(x));   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .51) => Math.abs(a - b) <= e;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(125); Math.random = () => _src();   // before the app loads
const M = await import(`./app_${VER}.mjs`), g = { ...M.__test, ...M.__g, ...M.__engines };
const { FED_T } = await import("./tables_v649.mjs"), fx = await import("./tools/fixture/households.mjs");
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0];
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (p, pre = "bull", x = X0, G = g) => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x) }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PLAN_TIMELINE(); };
const scaled = k => { const p = clone(P0); for (const q of p.positions) for (const f of ["balance", "trad", "roth"]) if (typeof q[f] === "number") q[f] *= k; for (const a of p.otherAccounts || []) a.balance *= k; p.total401k *= k; p.household *= k; return p; };
const HH = [["example", P0], ["example single", { ...clone(P0), single: true }], ["example ×2", scaled(2)]]; for (const n of Object.keys(fx.HOUSEHOLDS)) { load(P0, "base"); HH.push([`fixture:${n}`, fx.build(g, n)]); }
// the plan the Roth tab builds, from the module's own accessors (t124's)
const planP = (amt = 70000, G = g) => { const tl = G.PLAN_TIMELINE(), P = G.PORTFOLIO(), R = tl.targetRetireYear, eA = tl.dobA.year + tl.lifeExpA, eB = tl.dobB.year + tl.lifeExpB;
  return { single: !!tl.single, asOfYr: tl.asOfYear, retireYr: R, horizonYr: Math.max(eA, eB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB.year, deathYr1: tl.single ? Infinity : Math.min(eA, eB),
    ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ...G.spousalTopUpFields(tl), ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month, pen: G.getPension(), penOwner: G.getPensionOwner(),
    stateRate: tl.stateTaxRate || 0, stateCode: P.stateCode || null, convTaxFunding: "taxable", taxableGainFrac: 0, acaPremium: (P.acaBridge || {}).premium || 0, acaSize: (P.acaBridge || {}).size || 0, ...G.retireStartBalances(R), laterB: G.laterBContribSeries(R),
    ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB, survivor: tl.single ? "A" : eA >= eB ? "A" : "B", taxableInit: G.taxableInitAll(), homeMove: Number(P.homeMoveCash) || 0, workMagi: G.workMagi(), taxYieldPct: 2, currentConv: amt, spendByYr: G.rothSpendByYr(R) }; };
const FIX = amount => [{ key: "x", label: "x", policy: { kind: "fixed", amount } }];
// one household, every engine, at one set of amounts
const engines = (a, pre, G = g) => { const tl = G.PLAN_TIMELINE(), R = tl.targetRetireYear, w = G.withdrawalPlanSeries({ retireYear: R, rothAmount: a, scenarioPreset: pre }), q = { retireYear: R, rothAmount: a, qcdAnnual: 0, taxYield: 2, ...w };
  return { D: G.computeWithdrawalPlan({ retireYear: R, rothAmount: a, scenarioPreset: pre }).schedule, B: G.computeTaxPlan(q).rows, C: G.computeIrmaaPlan(q).rows.filter(r => !r.working), S: G.mcIncomeTaxSchedule(R, { rothAmount: a, qcdAnnual: 0, taxYield: 2, scenarioPreset: pre }), A: G.runRothStrategies(planP(a, G), FIX(a))[0] }; };
const flat = e => J([e.D, e.B, e.C, e.S.byYr, e.S.taxByYr, e.S.irmaaByYr, { ...e.A, policy: 0 }, e.A.convByYr, e.A.spendByYr, e.A.magiByYr]);
if (!DUMP) console.log(`\nt125 — a Roth amount for each year (${VER})`);

if (ON("A")) {
  console.log("  A — the helpers, by hand");
  if (POST) {
    const a = { all: 70000, byYear: { 2029: 0, 2031: 36500 } };
    T("A-1 a year's own amount, a typed $0 included; any other year the every-year amount; a plain number is every year's", g.convFor(a, 2029) === 0 && g.convFor(a, 2030) === 70000 && g.convFor(a, 2031) === 36500 && g.convFor(55000, 2031) === 55000 && g.convFor(0, 2031) === 0 && g.convFor({ all: 0, byYear: {} }, 2031) === 0);
    const typed = [["36000", 36000], ["$36,000", 36000], ["36k", 36000], ["36.5K", 36500], [" $ 1,250 ", 1250], ["0", 0], ["$0", 0], ["1234.56", 1235], [".6", 1], ["10000000", 10000000], ["10000001", null], ["50036000", null], ["1.5M", 1500000], ["5m", 5000000], ["70.000", null], ["70.25", 70], ["1.234k", 1234], ["", null], ["  ", null], ["abc", null], ["-5000", null], ["12-14", null], ["$", null], ["1e5", null], ["5000 a year", null], ["36,0005", null], ["1,25", null], ["36 000", 36000], ["1,234,567", 1234567]];
    T("A-2 what was typed: dollars, commas, a k or an m; whole dollars; anything else, or over $10,000,000, is not an amount", typed.every(([s, v]) => g.parseRothAmount(s) === v), J(typed.filter(([s, v]) => g.parseRothAmount(s) !== v).map(([s]) => [s, g.parseRothAmount(s)])));
    const s1 = g.rothSays({ all: 70000, byYear: {} }, 2029, 2040), s2 = g.rothSays(a, 2029, 2033), s3 = g.rothSays({ all: 0, byYear: { 2050: 9 } }, 2029, 2040), s4 = g.rothSays({ all: 1, byYear: { 2029: 5000, 2030: 5000 } }, 2029, 2030);
    T("A-3 in words: level, by year, none; judged over the plan's own years", s1.short === "$70K/yr" && s1.level && s1.any && s1.amount === 70000 && s2.short === "$0–$70K a year, set by year" && s2.amount === null && s2.runs === "2029 $0; 2030 $70,000; 2031 $36,500; 2032–2033 $70,000" && !s3.any && s3.short === "$0/yr" && s4.level && s4.amount === 5000, J([s1, s2, s3, s4]));
    T("A-4 …exact where it is not a round thousand, and in millions", g.rothSays(36500, 2029, 2030).short === "$36,500/yr" && g.rothSays(2000000, 2029, 2030).short === "$2M/yr" && g.rothSays(999, 2029, 2030).short === "$999/yr");
    const c1 = g.cleanRothPlan({ all: "50000", byYear: { 2029: "0", 2030: 12000.4, 2031: -5, 2032: "x", 2033: null, 9: 5, "2034 ": 5, 2035: 2e9, 2036: "" } });
    T("A-5 a saved table: numbers as text are read; out of range is brought in; what cannot be read is dropped, and each change is said (five by name, then a count)", J(c1.plan) === J({ all: 50000, byYear: { 2029: 0, 2030: 12000, 2031: 0, 2035: 10000000 } }) && c1.said.length === 6 && /3 more adjusted/.test(c1.said[5]) && /Roth amount for 2030: 12000\.4 → 12000/.test(c1.said.join("|")), J(c1));
    T("A-6 …a table that is no table goes, and says every year is $70,000; a missing every-year amount becomes $70,000", ["x", 5, [], null].every(v => { const c = g.cleanRothPlan(v); return c.plan === null && /every year is \$70,000/.test(c.said[0]); }) && g.cleanRothPlan({ byYear: { 2029: 1 } }).plan.all === 70000 && g.cleanRothPlan({ all: 1, byYear: [1] }).said.length === 1 && J(g.cleanRothPlan({ all: 1 })) === J({ plan: { all: 1, byYear: {} }, said: [] }));
    const p = { rothPlan: { all: 5, byYear: { 2029: 6 } } }, q = g.rothPlanOf(p); q.byYear[2029] = 7;
    T("A-7 the page's copy is a copy; a plan with none opens at $70,000 in every year", p.rothPlan.byYear[2029] === 6 && J(g.rothPlanOf({})) === J({ all: 70000, byYear: {} }) && J(g.rothPlanOf(null)) === J({ all: 70000, byYear: {} }));
    load(P0); const before = J(g.PORTFOLIO()); g.keepRothPlan({ all: 1, byYear: {} }); const after = clone(g.PORTFOLIO()); delete after.rothPlan;
    T("A-8 keeping amounts adds one field to the plan and changes nothing else in it", J(after) === before && g.PORTFOLIO().rothPlan.all === 1);
  } else T(`A-1 ${KD}: nothing reads an amount by year`, g.convFor === undefined && g.keepRothPlan === undefined);
}

if (ON("B")) {
  console.log("  B — nothing moves");
  if (POST) {
    const PM = existsSync(join(HERE, `app_${C_PRIOR}.mjs`)) ? await import(`./app_${C_PRIOR}.mjs`) : null, og = PM && { ...PM.__test, ...PM.__g, ...PM.__engines };
    let n = 0; const bad = [];
    for (const [nm, P] of HH) for (const pre of ["bull", "base"]) for (const a of [0, 70000, 250000]) {
      if (og) load(P, pre, X0, og); const tl = load(P, pre), R = tl.targetRetireYear, own = { all: 1, byYear: {} }; for (let y = R; y <= tl.rothLadderEnd; y++) own.byYear[y] = a;
      const t = flat(engines(a, pre)); n++;
      if (flat(engines({ all: a, byYear: {} }, pre)) !== t) bad.push([nm, pre, a, "every year"]); if (flat(engines(own, pre)) !== t) bad.push([nm, pre, a, "year by year"]); if (og && flat(engines(a, pre, og)) !== t) bad.push([nm, pre, a, C_PRIOR]);
    }
    T(`B-1 one amount in every year — as the every-year amount, or typed year by year — is that number to the bit, in Engines A, B, C, D and the Monte Carlo's schedule (${n} runs, ${HH.length} households)${og ? ", and v6.61's figures" : ""}`, n >= 100 && !bad.length, J(bad.slice(0, 5)));
    if (!og) console.log(`     (B-1: no app_${C_PRIOR}.mjs in this run folder — v6.61's figures were compared at the v6.62 build)`);
    load(P0); const R = g.PLAN_TIMELINE().targetRetireYear, wb = a => J(g.whatBreaksAnnualTax(R, 2056, { rothAmount: a, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull" }));
    T("B-2 What Breaks' yearly tax too, and it moves when one year does", wb(70000) === wb({ all: 70000, byYear: {} }) && wb(70000) !== wb({ all: 70000, byYear: { [R]: 0 } }));
    const lab = c => g.runRothStrategies({ ...planP(c) }).find(r => r.key === "current").label;
    T("B-3 the comparison's own row is named for your amounts", lab(70000) === "YOUR AMOUNTS ($70K/YR)" && lab({ all: 36500, byYear: {} }) === "YOUR AMOUNTS ($36,500/YR)" && lab({ all: 70000, byYear: { [R]: 0 } }) === "YOUR AMOUNTS (BY YEAR)" && lab(0) === "YOUR AMOUNTS ($0/YR)", J([lab(70000), lab({ all: 70000, byYear: { [R]: 0 } })]));
  } else { load(P0); const R = g.PLAN_TIMELINE().targetRetireYear; let how = "a figure"; try { const e = engines({ all: 70000, byYear: { [R]: 0 } }, "bull"); if (!Number.isFinite(e.B[0].totalTax)) how = "no figure"; } catch (e) { how = "a crash"; }
    T(`B-1 ${KD}: the engines take one number, not an amount by year`, how !== "a figure", how); }
}

if (ON("C") && POST) {
  console.log("  C — EXTINCTION");
  const THIN = "fixture:capBinds";   // built to have little Traditional money: its engines run out of it, so there an engine may convert less, never more
  let n = 0; const early = [], same = [], still = [], late = []; let lateRuns = 0;
  for (const [nm, P] of HH) {
    const tl = load(P), R = tl.targetRetireYear, end = tl.rothLadderEnd, both = tl.single ? end : Math.min(tl.rothLadderEndA, tl.rothLadderEndB); if (end - R < 4) continue;
    const base = { all: 20000, byYear: {} }, e0 = engines(base, "bull");
    for (const y of [R + 1, R + 3, end]) for (const v of [0, 45000]) {
      const e1 = engines({ all: 20000, byYear: { [y]: v } }, "bull"); n++;
      const cut = (e, k) => J([e.D.filter(r => r.yr < k), e.B.filter(r => r.yr < k), e.C.filter(r => r.yr < k), ...["convByYr", "spendByYr", "magiByYr", "wealthByYr"].map(f => Object.entries(e.A[f] || {}).filter(([q]) => +q < k)), ...["taxByYr", "irmaaByYr"].map(f => Object.entries(e.S[f]).filter(([q]) => +q < k))]);
      if (cut(e1, y) !== cut(e0, y)) early.push([nm, y, v]);
      if (y <= both && J(e1.B.find(r => r.yr === y)) === J(e0.B.find(r => r.yr === y))) still.push([nm, y, v]);
    }
    // a different amount in every year, small enough that no engine runs out of Traditional money to convert
    const own = { all: 0, byYear: {} }; for (let y = R; y <= end; y++) own.byYear[y] = (y - R) % 3 === 0 ? 0 : 1000 + 137 * (y - R); const e = engines(own, "bull");
    for (let y = R; y <= both; y++) { const c = [e.D.find(r => r.yr === y).conv_y, e.B.find(r => r.yr === y).conv_y, e.C.find(r => r.yr === y).conv_y, e.A.convByYr[y] || 0]; if (c.some(x => nm === THIN ? x > own.byYear[y] + .01 : !near(x, own.byYear[y], .01))) same.push([nm, y, own.byYear[y], c]); }
    // after one spouse's own window: the comparison converts only the other's money; the other three convert from both (what the tab's note says)
    if (!tl.single && tl.rothLadderEndA !== tl.rothLadderEndB) { const y = both + 1, ALL = { all: 0, byYear: { [y]: 9000000 } }, q = engines(ALL, "bull"), b0 = g.retireStartBalances(R), oneHas = tl.rothLadderEndA > tl.rothLadderEndB ? b0.tradInitA : b0.tradInitB, allHas = b0.tradInitA + b0.tradInitB;
      if (allHas > oneHas * 1.05 && nm !== THIN) { lateRuns++; if (!((q.A.convByYr[y] || 0) < .97 * q.B.find(r => r.yr === y).conv_y)) late.push([nm, y, q.A.convByYr[y], q.B.find(r => r.yr === y).conv_y]); } }
  }
  T(`C-1 EXTINCTION: an amount typed for one year changes no engine's figures in any earlier year (${n} runs)`, n > 60 && !early.length, J(early.slice(0, 6)));
  T("C-2 …and it does change that year", !still.length, J(still.slice(0, 6)));
  T("C-3 EXTINCTION: with a different amount in every year, Engines A, B, C and D all convert that year's own amount in every year both spouses can convert", !same.length, J(same.slice(0, 4)));
  { // why the page warns after a copy: STAY UNDER IRMAA's own years, put into the plan, cross its line on the IRMAA tab
    let over = 0, yrs = 0; const by = []; for (const [, P] of HH) { const tl = load(P), R = tl.targetRetireYear, r = g.runRothStrategies(planP()).find(q => q.key === "irmaa1"), byYear = {}; for (let y = R; y <= tl.rothLadderEnd; y++) byYear[y] = Math.floor(r.convByYr[y] || 0); const e = engines({ all: 0, byYear }, "bull"); if (r.totIrmaaToday !== 0) by.push(NaN); for (const q of e.C) if (q.yr <= tl.rothLadderEnd) { yrs++; if (q.surchargeAnnual > 0) { over++; by.push(q.magi - r.magiByYr[q.yr]); } } }
    const mid = Math.round(by.sort((x, y) => x - y)[Math.floor(by.length / 2)] / 100) * 100;
    T(`C-5 the warning is needed: STAY UNDER IRMAA, which pays no surcharge in the comparison, copied, is over the first line on the IRMAA tab in ${over} of ${yrs} years on ${HH.length} households, the tab's income above the comparison's by $${mid} at the median`, over > 0 && yrs > 150 && by.every(Number.isFinite) && (!["v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) || (over === (countsMonths(VER) ? 100 : 101) && yrs === 234 && HH.length === 20 && mid === (countsMonths(VER) ? 5100 : 4700))), `${over}/${yrs}/${HH.length}/${mid}`); }
  T(`C-4 after one spouse's window closes, the comparison converts only the other's money and the Withdrawal, Taxes and IRMAA tabs convert from both, as the tab's note says (${lateRuns} households)`, lateRuns >= 5 && !late.length, J(late.slice(0, 4)));
  // the page's ladder is not a module function: §F reads it off the page
}

if (ON("D") && POST) {
  console.log("  D — by hand");
  load({ ...clone(P0), incomeStreams: [{ kind: "other", label: "none", monthly: 0, startYear: 2099, endYear: 2099, cola: false, owner: "joint", tax: "ordinary" }] });   // a stream row of $0: the example's built-in wages are out
  const BASE = { single: false, asOfYr: 2026, retireYr: 2026, horizonYr: 2027, ladderEnd: 2040, ladderEndA: 2040, ladderEndB: 2040, dobAYr: 1970, dobBYr: 1970, deathYr1: 2090, ssA: 0, ssB: 0, ssAYr: 2090, ssAMo: 1, ssBYr: 2090, ssBMo: 1, pen: 0, stateRate: 0, stateCode: null,
    convTaxFunding: "taxable", taxableGainFrac: 0, acaPremium: 0, tradInitB: 0, rothInitB: 0, taxYieldPct: 0, survivor: "A", currentConv: 0, workMagi: 0, taxableInit: 100000, tradInitA: 400000, rothInitA: 0, spendByYr: { 2026: 0, 2027: 0 } };
  const run = byYear => g.runRothStrategies(BASE, FIX({ all: 999999, byYear }))[0];
  // 2026, married, 56, no other income. Convert $57,000: less the $32,200 deduction is $24,800, all of it in the 10% bracket: $2,480 from the after-tax account.
  // 2027: convert $0. Balances at the 4.5% growth: Traditional 343,000 × 1.045², Roth 57,000 × 1.045², after-tax (100,000 − 2,480) × 1.045².
  const a = run({ 2026: 57000, 2027: 0 }), k = 1.045 ** 2;
  T("D-1 convert $57,000 in 2026 and nothing in 2027: $2,480 of tax, and each balance", a.totTax === 2480 && a.totConv === 57000 && near(a.endTrad, 343000 * k, 1) && near(a.endRoth, 57000 * k, 1) && near(a.endTaxable, 97520 * k, 1), J([a.totTax, a.totConv, a.endTrad, a.endRoth, a.endTaxable]));
  // The other way round: nothing in 2026, then in 2027 the 2027 deduction plus $10,000: 10% of $10,000 = $1,000.
  const d27 = FED_T[2027].STD.M, b = run({ 2026: 0, 2027: d27 + 10000 });
  T("D-2 nothing in 2026, then $10,000 more than the 2027 deduction ($33,200): $1,000 of tax, in 2027", d27 === 33200 && b.totTax === 1000 && near(b.convByYr[2027], d27 + 10000, .01) && (b.convByYr[2026] || 0) === 0 && near(b.endTrad, (400000 * 1.045 - d27 - 10000) * 1.045, 1.5), J([d27, b.totTax, b.endTrad]));
  // a year asks for more than there is: 2026 takes all $400,000, 2027 has none left
  const c = run({ 2026: 5000000, 2027: 50000 });
  T("D-3 more than the Traditional money there is converts what there is, and the next year nothing", c.totConv === 400000 && c.endTrad === 0 && (c.convByYr[2027] || 0) === 0, J([c.totConv, c.endTrad, c.convByYr]));
}

const SRC = DUMP ? "" : source(VER);
if (ON("E")) {
  console.log("  E — the source");
  const { Parser } = require("acorn"), AST = Parser.extend(require("acorn-jsx")()).parse(SRC, { ecmaVersion: 2022, sourceType: "module", locations: true });
  const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc") continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
  const all = (root, pred, out = [], anc = []) => { if (pred(root, anc)) out.push({ n: root, anc: [...anc] }); anc.push(root); for (const c of kids(root)) all(c, pred, out, anc); anc.pop(); return out; };
  const fnOf = anc => { for (const a of anc) if (a.type === "FunctionDeclaration" && a.id) return a.id.name; return "<top>"; };
  const READERS = ["convFor", "rothSays"];
  const calls1 = (f, name) => all(f, q => q.type === "CallExpression" && q.callee.name === name).length > 0 && !all(f, q => q.type === "JSXElement").length;   // a handler, not the page
  // v6.67: picking the Roth tab's income line stores it beside the amounts, unchanged; and the room under it starts from each year's amount. An array, so the next registration widens it.
  const LINE = ["v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
  const ok = ({ n, anc }) => { const p = anc[anc.length - 1], gp = anc[anc.length - 2];
    if (LINE && p.type === "CallExpression" && p.arguments[0] === n && p.callee.name === "keepRoth" && anc.some(a => a.type === "VariableDeclarator" && a.id.name === "pickRothLine")) return true;
    if (p.type === "CallExpression" && p.arguments[0] === n && READERS.includes(p.callee.name)) return true;      // read through a reader
    if (p.type === "Property" && (p.shorthand || p.value === n || p.key === n)) return true;                       // a parameter, or handed to an engine
    if (p.type === "ArrayExpression" || p.type === "ArrayPattern") return true;                                                                 // an effect's dependencies, or useState's pair
    if (p.type === "MemberExpression" && p.object === n && ["all", "byYear"].includes(p.property.name)) return anc.some(a => a.type === "ArrowFunctionExpression" && calls1(a, "setRoth")) || anc.some(a => a.type === "JSXElement" && a.openingElement.attributes.some(q => q.name && q.name.name === "data-dc-roth-unset"));   // a box or a copy changing one part; the line that prints the every-year amount
    if (anc.some(a => a.type === "VariableDeclarator" && a.id.name === "setRoth")) return true;                     // the setter: which amounts an undo goes back to
    return p.type === "AssignmentPattern" && gp.type === "Property"; };
  const uses = all(AST, n => n.type === "Identifier" && n.name === "rothAmount"), bad = uses.filter(u => !ok(u));
  if (POST) {
    T(`E-1 EXTINCTION: every use of the amounts (${uses.length}) reads them through ${READERS.join(" or ")}, hands them on, or edits a box — no engine or page line does arithmetic on them, compares them or prints them`, uses.length > 40 && !bad.length, bad.slice(0, 6).map(u => `${fnOf(u.anc)}:${u.n.loc.start.line}`).join(", "));
    // v6.65 (D-94): the income limit counts the year's own conversion before it settles the draw, so Engines A and D each read the amount once more. An array, so the next registration widens it.
    const LIM = ["v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
    const pol = all(AST, n => n.type === "MemberExpression" && n.object.type === "Identifier" && n.object.name === "policy" && n.property.name === "amount");
    T(`E-2 …and so does the comparison's own engine (policy.amount, ${LIM ? "twice: the limit counts it" : "once"})`, pol.length === (LIM ? 2 : 1) && pol.every(ok), pol.map(p => p.n.loc.start.line).join());
    const cur = all(AST, n => n.type === "MemberExpression" && n.property.name === "currentConv" && !n.computed), curBad = cur.filter(({ n, anc }) => { const p = anc[anc.length - 1]; return !(p.type === "Property" || p.type === "LogicalExpression" && anc[anc.length - 2].type === "CallExpression" && anc[anc.length - 2].callee.name === "rothSays"); });
    T("E-3 …and the plan's currentConv", cur.length >= 2 && !curBad.length, curBad.map(c => c.n.loc.start.line).join());
    const tax = all(AST, n => n.type === "MemberExpression" && n.property.name === "taxRoth"); T("E-4 …and the copy kept with the Monte Carlo's results", tax.length === 2 && tax.every(({ anc }) => anc.some(a => a.type === "CallExpression" && a.callee.name === "rothSays")), J(tax.map(t => t.n.loc.start.line)));
    const calls = nm => all(AST, n => n.type === "CallExpression" && n.callee.name === nm).map(({ anc }) => fnOf(anc)).sort();
    const ONE = ["v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // v6.71 (D-106): the Withdrawal schedule reads the year's amount once, for its two parts. An array, so the next registration widens it.
    T(`E-5 the ${ONE ? "five" : "six"} places an amount enters a year${LIM ? ", the two where the income limit counts it" : ""}${LINE ? ", the room under the line" : ""}, and no other engine line`, J(calls("convFor").filter(f => !["DangerCloseMain", "rothSays", "computePlanEvents"].includes(f))) === J(["computeIrmaaPlan", "computeTaxPlan", "computeWithdrawalPlan", ...(ONE ? [] : ["computeWithdrawalPlan"]), ...(LIM ? ["computeWithdrawalPlan"] : []), ...(LINE ? ["rothRoomYears"] : []), "runRothStrategies", ...(LIM ? ["runRothStrategies"] : [])]), J(calls("convFor")));
    const writes = all(AST, n => n.type === "CallExpression" && n.callee.name === "keepRothPlan"); T("E-6 one place on the page changes them, and it always keeps them with the plan", writes.length === 1 && fnOf(writes[0].anc) === "DangerCloseMain");
  } else T(`E-1 ${KD}: engines do arithmetic on one number`, bad.length > 20, String(bad.length));
  // the wording: text that calls the conversion amount a slider
  const strs = all(AST, n => (n.type === "Literal" && typeof n.value === "string") || n.type === "JSXText" || n.type === "TemplateElement").map(({ n }) => ({ l: n.loc.start.line, t: String(n.type === "TemplateElement" ? n.value.cooked : n.value).replace(/<[^>]+>/g, "").replace(/\s+/g, " ") }));
  const SL = /(?:Roth|conver[a-z]+)[^.;:]{0,60}\bsliders?\b|\bsliders?\b[^.;:]{0,60}(?:Roth|conver)|\byour slider\b|\bslider pick\b/gi;
  const hits = strs.flatMap(s => [...s.t.matchAll(SL)].map(m => ({ l: s.l, t: s.t.slice(Math.max(0, m.index - 60), m.index + 120) })));
  const past = h => /QCD what-if slider/.test(h.t) && !/Roth slider|conversion slider/.test(h.t) || /Through v6\.61 the Roth tab had one slider|you moved the slider, so its ranks could disagree/.test(h.t) || /with the slider above \$0, a line above/.test(h.t);   // §13's notes of what past versions did
  if (POST) T("E-7 no text on any tab, in the Field Manual or sent to Ask AI still calls the amounts a slider, except §13's notes of past versions", !hits.filter(h => !past(h)).length, J(hits.filter(h => !past(h)).slice(0, 5)));
  else T(`E-7 ${KD}: the tabs call it a slider`, hits.length > 15, String(hits.length));
}

if (ON("F") || DUMP) {
  if (!DUMP) console.log("  F — the rendered app");
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; globalThis.FileReader = window.FileReader; window.confirm = () => true;
  const PX = "dc:"; window.storage = {
    async get(k) { const v = window.localStorage.getItem(PX + k); if (v === null) throw new Error("key not found: " + k); return { key: k, value: v }; },
    async set(k, v) { window.localStorage.setItem(PX + k, v); return { key: k, value: v }; }, async delete(k) { window.localStorage.removeItem(PX + k); return { key: k, deleted: true }; },
    async list(q = "") { const keys = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i); if (k.startsWith(PX + q)) keys.push(k.slice(PX.length)); } return { keys }; } };
  let blob = null; const grabBlob = b => { blob = b; return "blob:t125"; }; for (const U of [window.URL, globalThis.URL]) { U.createObjectURL = grabBlob; U.revokeObjectURL = () => {}; }
  require(`./dom_${VER}.cjs`);
  const React = require("react"), DG = window.__g, BD = () => window.document.body, K = DG.STORAGE_KEYS(); let root = null, act, el;
  const { rothControl } = await import("./roth_input.mjs");
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(120); return true; };
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); root = null; } };
  const put = (k, v) => window.localStorage.setItem(PX + K[k], J(v)), stored = () => { const v = window.localStorage.getItem(PX + K.portfolio); return v === null ? null : JSON.parse(v); };
  const render = async () => { await unmount(); _src = mulberry(20261225); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = X0) => { await unmount(); window.localStorage.clear(); if (p) { put("portfolio", p); put("expenses", x); } await render(); };
  const btns = () => [...BD().querySelectorAll("button")], btn = re => btns().find(b => re.test(b.textContent || ""));
  const text = () => { const w = window.document.createTreeWalker(BD(), 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += " " + n.nodeValue; } return s.replace(/\s+/g, " "); };
  const showAll = async () => { await click(btn(/SHOW ALL TABS/)); }, tabNames = () => [...BD().querySelectorAll("button.tab")].map(b => b.textContent.trim().toLowerCase());
  const tab = async n => { if (!tabNames().includes(n)) await showAll(); await click([...BD().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === n)); await flush(250); return text(); };
  const settle = async n => { let a = n ? await tab(n) : text(), b; for (let i = 0; i < 40; i++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  const Q = s => BD().querySelector(s);
  if (DUMP) { await open(P0); await flush(2500); const o = {}; await showAll(); for (const n of tabNames()) if (!/^(docs|my data|skins)$/.test(n)) o[n] = await settle(n); writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }

  if (!POST) {
    await open(P0); await tab("roth"); const c = rothControl(window, f => act(f));
    await c.set(120000); T(`F-1 ${KD}: SETUP — the slider moves to $120,000`, c.get() === 120000);
    await tab("my data"); await click(btn(/SAVE\s*&\s*APPLY/)); await flush(400); await tab("roth"); T(`F-2 ${KD}: Save & Apply puts it back to $70,000, and the saved plan holds no amount`, c.get() === 70000 && !("rothPlan" in stored()));
    await c.set(120000); await render(); await tab("roth"); T(`F-3 ${KD}: so does a reload`, c.get() === 70000);
  } else {
    const boxes = () => [...BD().querySelectorAll("[data-dc-roth-year]")], amt = e => Number(e.value.replace(/[$,]/g, "")), table = () => Object.fromEntries(boxes().map(b => [b.getAttribute("data-dc-roth-year"), amt(b)]));
    const ctl = rothControl(window, f => act(f)), yr = async (y, v) => { await ctl.type(Q(`[data-dc-roth-year="${y}"]`), v); await flush(120); }, every = async v => { await ctl.set(v); await flush(120); };
    const ladder = () => { const h = [...BD().querySelectorAll("div")].find(d => d.children.length === 0 && d.textContent === "ROTH BAL"), c = h ? [...h.parentElement.children].map(x => x.textContent.trim()) : []; const o = {}, W = Math.max(9, c.findIndex(x => /^\d{4}$/.test(x))) /* nine cells a row through v6.66, twelve from v6.67 */; for (let i = W; i + 8 < c.length; i += W) o[c[i]] = c[i + 1]; return o; };
    const Y = [...Array(12)].map((_, i) => 2029 + i), level = v => J(table()) === J(Object.fromEntries(Y.map(y => [y, v])));
    const raw0 = J(P0); await open(P0); await tab("roth");
    T("F-1 a saved plan with no amounts opens at $70,000 in each of its twelve conversion years, and nothing is written into it", boxes().length === 12 && level(70000) && ctl.get() === 70000 && !("rothPlan" in stored()) && J(stored()) === raw0, J(table()));
    T("F-2 the slider is gone; the tab says the amounts are saved with the plan and go into its backups", ![...BD().querySelectorAll("input[type=range]")].some(r => r.max === "400000") && /Your amounts are saved with your plan in this browser and go into its backups/.test(Q("[data-dc-roth-kept]").textContent));
    await yr(2029, "0"); await yr(2030, "$0"); await yr(2031, "36k"); await yr(2032, "41,250");
    const want = { ...Object.fromEntries(Y.map(y => [y, 70000])), 2029: 0, 2030: 0, 2031: 36000, 2032: 41250 };
    T("F-3 typed amounts: nothing for two years, then $36,000 and $41,250; the every-year box says the years vary", J(table()) === J(want) && Number.isNaN(ctl.get()) && Q("[data-dc-roth-every]").placeholder === "varies" && Q("[data-dc-roth-now]").textContent === "$0–$70K a year, set by year", J(table()));
    { const l = ladder(); T("F-4 the ladder converts each year's own amount", l[2029] === "$0K" && l[2030] === "$0K" && l[2031] === "$36K" && l[2032] === "$41K" && l[2033] === "$70K" && l[2040] === "$70K", J(l)); }
    { const s = stored(), { rothPlan, ...rest } = s; T("F-5 the saved plan gains the amounts, and not one other character of it changes", J(rothPlan) === J({ all: 70000, byYear: { 2029: 0, 2030: 0, 2031: 36000, 2032: 41250 } }) && J(rest) === raw0, J(rothPlan)); }
    // boxes that must not act
    const b33 = () => Q('[data-dc-roth-year="2033"]'), setN = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set, typeOnly = async v => { await act(async () => { setN.call(b33(), v); b33().dispatchEvent(new window.Event("input", { bubbles: true })); }); }, key = async k => { await act(async () => { b33().dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true })); }); await flush(); }, leave = async () => { await act(async () => { b33().dispatchEvent(new window.FocusEvent("focusout", { bubbles: true })); }); await flush(); };
    await typeOnly("5"); const mid = J(stored().rothPlan) === J({ all: 70000, byYear: { 2029: 0, 2030: 0, 2031: 36000, 2032: 41250 } }) && ladder()[2033] === "$70K"; await key("Escape"); const esc = b33().value;
    await typeOnly(""); await leave(); const emp = b33().value; await typeOnly("lots"); await leave(); const wrd = b33().value; await typeOnly("52000"); await leave(); const lef = amt(b33());
    T("F-6 nothing applies part-way through a number; Escape, an empty box and a word put the amount back; leaving the box applies it", mid && esc === "$70,000" && emp === "$70,000" && wrd === "$70,000" && lef === 52000 && stored().rothPlan.byYear[2033] === 52000, J([mid, esc, emp, wrd, lef])); want[2033] = 52000;
    // every tab that names or uses them
    const tx = await settle("taxes"), wd = await settle("withdrawal"), im = await settle("irmaa"), gr = await settle("grade"), inc = await settle("income"), mc = await settle("monte carlo");
    T("F-7 the other tabs name them: Taxes, Withdrawal (three places), IRMAA, Grade, Income and Monte Carlo", /driven by the Roth tab's amounts \(currently \$0–\$70K a year, set by year/.test(tx) && /each year's Roth conversion amount, set on the Roth tab \(currently \$0–\$70K a year, set by year/.test(wd) && /The Roth tab's amount for each year \( ?\$0–\$70K a year, set by year ?\) moves Traditional money to Roth/.test(wd) && /each year's amount from the Roth tab/.test(wd)
      && /Your Roth conversions \( ?\$0–\$70K a year, set by year ?, from the Roth tab\) are one term/.test(im) && /Roth conversions: \$0–\$70K a year, set by year, 2029–2040\./.test(gr) && /at your Roth conversion amounts \(\$0–\$70K a year, set by year\)/.test(inc) && /at your Roth conversion amounts \( ?\$0–\$70K a year, set by year ?\), QCD and/.test(mc), J([tx.match(/driven by.{90}/), wd.match(/each year's Roth.{90}/), im.match(/Your Roth conv.{90}/), gr.match(/Roth conversions:.{60}/), inc.match(/at your Roth.{60}/), mc.match(/at your Roth.{60}/)]));
    { const want1 = Math.round(DG.mcIncomeTaxSchedule(2029, { rothAmount: { all: 70000, byYear: { 2029: 0, 2030: 0, 2031: 36000, 2032: 41250, 2033: 52000 } }, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull" }).taxByYr[2029]), flat1 = Math.round(DG.mcIncomeTaxSchedule(2029, { rothAmount: 70000, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull" }).taxByYr[2029]);
      await tab("income"); const card = Q("[data-dc-mc-tax-card]").textContent; T("F-8 the Monte Carlo pays the tax of those amounts: the Income tab's first year is a fresh calculation's, and lower than at $70,000", card === `$${want1.toLocaleString()}/yr` && want1 < flat1, J([card, want1, flat1])); }
    { await tab("ask ai"); let p = null; for (let i = 0; i < 200 && !p; i++) { const d = [...BD().querySelectorAll("details")].find(x => /EXACTLY WHAT/.test(x.textContent || "")), q = d && d.querySelector("pre"); p = q && /LIVE PORTFOLIO CONTEXT/.test(q.textContent || "") ? q.textContent : null; if (!p) await flush(400); }
      T("F-9 Ask AI is told each run of years and its amount", /Roth conversions by year, the amounts these results ran at: 2029–2030 \$0; 2031 \$36,000; 2032 \$41,250; 2033 \$52,000; 2034–2040 \$70,000/.test(p || ""), (/Roth conv.{160}/.exec(p || "") || ["none"])[0]); }
    // Save & Apply, reload, backup
    await tab("my data"); await click(btn(/SAVE\s*&\s*APPLY/)); await flush(500); await tab("roth"); T("F-10 Save & Apply on My Data keeps them", J(table()) === J(want) && J(stored().rothPlan.byYear) === J({ 2029: 0, 2030: 0, 2031: 36000, 2032: 41250, 2033: 52000 }), J(table()));
    await render(); await tab("roth"); T("F-11 so does a reload", J(table()) === J(want), J(table()));
    await tab("my data"); blob = null; await click(btn(/EXPORT BACKUP/i)); await flush(400); const bk = blob ? JSON.parse(await blob.text()) : null;
    T("F-12 a backup holds them", !!bk && bk.portfolio.rothPlan.byYear[2031] === 36000 && bk.portfolio.rothPlan.byYear[2029] === 0, J(bk && bk.portfolio.rothPlan));
    const restore = async data => { await tab("my data"); const inp = [...BD().querySelectorAll('input[type="file"]')].find(i => /json/.test(i.getAttribute("accept") || "")); Object.defineProperty(inp, "files", { value: [new window.File([J(data)], "b.json", { type: "application/json" })], configurable: true }); await act(async () => { inp.dispatchEvent(new window.Event("change", { bubbles: true })); }); await flush(900); };
    await tab("roth"); await every(10000); const e1 = level(10000); await restore(bk); await tab("roth"); T("F-13 …and restoring it brings them back over whatever was set since", e1 && J(table()) === J(want), J(table()));
    { const old = clone(bk); delete old.portfolio.rothPlan; await restore(old); await tab("roth"); T("F-14 a backup from before v6.62 opens at $70,000 in every year, with no notice about it", level(70000) && !/Roth amounts? (?:for|by) /.test(await tab("my data"))); }
    { const bad = clone(bk); bad.portfolio.rothPlan = { all: "sixty", byYear: { 2029: "0", 2030: -9000, 2031: "a lot", 2032: 41250 } }; await restore(bad); await tab("roth"); const t = table(), m = await tab("my data");
      T("F-15 a damaged one is mended, and My Data lists each change", t[2029] === 0 && t[2030] === 0 && t[2031] === 70000 && t[2032] === 41250 && t[2040] === 70000 && /Roth amount for every year: could not be read — now \$70,000/.test(m) && /Roth amount for 2030: -9000 → 0/.test(m) && /Roth amount for 2031: could not be read and was removed \(that year uses \$70,000\)/.test(m), J([t, (/Roth amount.{200}/.exec(m) || [""])[0]])); }
    // the every-year box, undo, copy
    await tab("roth"); for (const y of Y) await yr(y, String(1000 * (y - 2028))); const mine = J(table()); T("F-16 SETUP: a different amount in every year; no undo is offered for single edits", Object.values(table()).every((v, i) => v === 1000 * (i + 1)) && !Q("[data-dc-roth-undo]"));
    await every("36,000"); T("F-17 the every-year box sets them all to exactly $36,000 (the slider gave $35,000), and offers the old amounts back", level(36000) && J(stored().rothPlan) === J({ all: 36000, byYear: {} }) && /before you set every year at once/.test((Q("[data-dc-roth-undo]") || {}).textContent));
    await click(Q("[data-dc-roth-undo]")); T("F-18 undo puts every one of them back, in the saved plan too", J(table()) === mine && !Q("[data-dc-roth-undo]") && stored().rothPlan.byYear[2040] === 12000, J(table()));
    const estate = key => { const b = [...BD().querySelectorAll("[data-dc-roth-copy]")], names = [...BD().querySelectorAll("div")].filter(d => /^(★ )?YOUR AMOUNTS \(/.test(d.textContent) && d.children.length === 0); const cell = key === "current" ? names[0] : b.find(x => x.getAttribute("data-dc-roth-copy") === key).parentElement; const r = []; let n = cell; for (let i = 0; i < 7; i++) { n = n.nextElementSibling; r.push(n.textContent); } return r; };
    { const P = planP(70000, DG), amts = { all: 0, byYear: Object.fromEntries(Y.map(y => [y, 1000 * (y - 2028)])) }, cells = DG.runRothStrategies(P, [...Array(21)].map((_, i) => ({ key: `g${i}`, label: "", policy: { kind: "fixed", amount: i * 10000 } })).concat([12, 22, 24].map(q => ({ key: `f${q}`, label: "", policy: { kind: "fillBracket", rate: q } })), [{ key: "i", label: "", policy: { kind: "irmaaCap" } }])), c = DG.runRothStrategies(P, FIX(amts))[0], rk = cells.filter(q => DG.rothRowOrder(q, c, z => z.estateToday, (x, y) => x > y) < 0).length + 1, t = text();
      T("F-18b the grid's own card scores the year-by-year amounts: its rank and estate are a fresh calculation's", new RegExp(`◉ YOU · ?by year · rank # ?${rk} of 25 \\$${(c.estateToday / 1e6).toFixed(2)}M`).test(t), J([rk, c.estateToday, (/◉ YOU.{80}/.exec(t) || [""])[0]])); }
    const every0 = stored().rothPlan.all, beCard = () => /BREAK-EVEN — WEALTH CROSSOVER vs NO CONVERSIONS/.test(text());
    const keys = [...BD().querySelectorAll("[data-dc-roth-copy]")].map(b => b.getAttribute("data-dc-roth-copy")), R = {}, eng = DG.runRothStrategies(planP(70000, DG));
    for (const k of keys) { const row = J(estate(k)); await click(Q(`[data-dc-roth-copy="${k}"]`)); await flush(200); const r = eng.find(q => q.key === k), w = Object.fromEntries(Y.map(y => [y, Math.floor((r.convByYr[y] || 0) + 1e-6)])); R[k] = { same: J(table()) === J(w), row: J(estate("current")) === row, all0: stored().rothPlan.all === every0 && (k === "none" ? !Q("[data-dc-roth-copied]") : new RegExp(`Copied from ${r.label.replace(/[()$]/g, ".")}, worked out in Step 3's own projection\\..*can go over a line there that the approach stays under ${["v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? "in Step 3\\. The table shows which years do" : "here\\. The IRMAA and Taxes tabs show which years do"}`).test((Q("[data-dc-roth-copied]") || {}).textContent || "")) && beCard() === Object.values(w).some(v => v > 0), a: estate("current"), b: row }; await click(Q("[data-dc-roth-undo]")); await flush(120); }
    T("F-19 \"Copy to my years\", on every row but yours (six with a marketplace premium): each year's box takes that row's own conversion, in whole dollars rounded down, and YOUR AMOUNTS then shows that row's figures; the tab warns that the other tabs can put them over a line, except after a copy of no conversions; the break-even card is there whenever some year converts", keys.join() === "none,fill12,fill22,fill24,irmaa1,acaCliff" && Object.values(R).every(x => x.same && x.row && x.all0), J([keys, Object.entries(R).filter(([, x]) => !(x.same && x.row && x.all0))]));
    T("F-20 …and each undo gave the typed amounts back, and took the warning away", J(table()) === mine && !Q("[data-dc-roth-copied]"));
    // one copy after another, and an edit between two
    const cp = async k => { await click(Q(`[data-dc-roth-copy="${k}"]`)); await flush(150); }, un = async () => { await click(Q("[data-dc-roth-undo]")); await flush(150); };
    await cp("fill12"); await cp("fill22"); await cp("irmaa1"); await un(); const once = J(table()) === mine && !Q("[data-dc-roth-undo]") && stored().rothPlan.byYear[2040] === 12000;
    await cp("fill12"); await yr(2031, "777"); const edited = J(table()); await cp("fill22"); await un(); const back1 = J(table()) === edited; await un();
    T("F-20b three copies in a row are undone at once, to the amounts that were typed; with an edit between two, each undo goes back one step, and none is lost", once && back1 && J(table()) === mine && !Q("[data-dc-roth-undo]"), J([once, back1, table()]));
    await cp("none"); await yr(2031, "36000"); T("F-20c filling in years after a copy of no conversions brings no warning: that approach stays under no line", !Q("[data-dc-roth-copied]") && table()[2031] === 36000 && table()[2032] === 0); await un();
    T("F-21 the tab says a copy is a starting point, not a recommendation", /puts an approach's own yearly amounts into your boxes, as a starting point to edit; it is not a recommendation/.test(text()));
    // the years: a second retirement year, one spouse's own years, a year that converts less
    const pick = async t => { await click([...BD().querySelectorAll("button.rbtn")].find(x => (x.textContent || "").includes(t))); await flush(300); };
    await every("50000"); await yr(2029, "0"); await pick("-1 YEAR"); await tab("roth"); T("F-22 the −1 YEAR button adds 2028 at the every-year amount", boxes().length === 13 && table()[2028] === 50000 && table()[2029] === 0, J(table()));
    await cp("none"); T("F-23 …where it is a box like any other, so a copy there fills it too", table()[2028] === 0 && stored().rothPlan.byYear[2028] === 0); await pick("PLANNED"); await tab("roth");
    await every("41000"); await yr(2029, "9000"); await pick("+1 YEAR"); await tab("roth"); await cp("fill12"); const hid = stored().rothPlan; await pick("PLANNED"); await tab("roth");
    T("F-23b a copy fills only the years shown: 2029, hidden at +1 YEAR, keeps its typed $9,000, and the every-year amount stays", !!hid && hid.byYear[2029] === 9000 && hid.all === 41000 && table()[2029] === 9000 && /An earlier retirement year, as with the −1 YEAR button, adds a box here; until you set it, that year converts the every-year amount, \$41,000\./.test(Q("[data-dc-roth-unset]").textContent), J([hid, table()[2029]]));
    const tl = DG.PLAN_TIMELINE(), first = Math.min(tl.rothLadderEndA, tl.rothLadderEndB) + 1; if (["v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) T(`F-24 (v6.66, FB-3 (a)) no box is marked: the table converts from both spouses in every year, and the note says Step 3 alone keeps each spouse's own last year (from ${first})`, !boxes().some(b => / only$/.test(b.parentElement.firstChild.textContent)) && new RegExp(`From ${first}, Step 3 converts only .*'s Traditional money: there, .*'s conversion years end in ${first - 1}`).test(Q("[data-dc-roth-one]").textContent) && /The table below and the Withdrawal, Taxes and IRMAA tabs convert from both spouses' Traditional money through/.test(Q("[data-dc-roth-one]").textContent), (Q("[data-dc-roth-one]") || {}).textContent);
    else T(`F-24 the years only one spouse still converts are marked (from ${first}), and the note says whose, and which tabs differ`, boxes().every(b => / only$/.test(b.parentElement.firstChild.textContent) === Number(b.getAttribute("data-dc-roth-year")) >= first) && new RegExp(`From ${first} only .*'s Traditional money converts, in the table below and in Step 3: .*'s conversion years end in ${first - 1}`).test(Q("[data-dc-roth-one]").textContent), (Q("[data-dc-roth-one]") || {}).textContent);
    await every("70000"); const none = !Q("[data-dc-roth-short]"); await yr(2035, "9,000,000"); { const n = (Q("[data-dc-roth-short]") || {}).textContent || "", l = ladder(); T("F-25 a year asked for more than there is says what it converts instead, and so do the empty years after it; no such line at $70,000", none && /converts less than you set in 2035 \(\$[\d,]+ of \$9,000,000\), 2036 \(\$0 of \$70,000\)/.test(n) && l[2036] === "$0K", n); }
    // what is refused is said; an edit clears it
    await every("70000"); await yr(2031, "50036000"); const said1 = Q("[data-dc-roth-refused]").textContent, kept1 = table()[2031]; await ctl.set("a lot"); const said2 = Q("[data-dc-roth-refused]").textContent; await yr(2031, "500"); const said3 = Q("[data-dc-roth-refused]").textContent;
    T("F-25b an entry that is not an amount changes nothing and is said, with what the year keeps; the next good entry clears the line", kept1 === 70000 && said1 === '"50036000" is not an amount from $0 to $10,000,000. 2031 keeps $70,000.' && said2 === '"a lot" is not an amount from $0 to $10,000,000. Every year keeps its amount.' && said3 === "" && Q("[data-dc-roth-refused]").getAttribute("role") === "status", J([kept1, said1, said2, said3]));
    // the stored plan replaced by another window; a browser that refuses to store
    { const k0 = window.localStorage.getItem(PX + K.meta), other = J({ ...clone(P0), nameA: "Someone Else", rothPlan: stored().rothPlan }), mineP = window.localStorage.getItem(PX + K.portfolio); window.localStorage.setItem(PX + K.meta, J({ loadedAt: "2031-01-01T00:00:00.000Z" })); window.localStorage.setItem(PX + K.portfolio, other); await yr(2031, "1234"); await flush(200);
      const o1 = window.localStorage.getItem(PX + K.portfolio) === other, m1 = Q("[data-dc-roth-kept]").textContent; window.localStorage.setItem(PX + K.meta, k0); window.localStorage.setItem(PX + K.portfolio, mineP); const set0 = window.storage.set; window.storage.set = async () => { throw new Error("full"); }; await yr(2031, "4321"); await flush(200); const m2 = Q("[data-dc-roth-kept]").textContent; window.storage.set = set0; await yr(2031, "4322"); await flush(200); const m3 = Q("[data-dc-roth-kept]").textContent;
      T("F-25c when another window has stored a different plan, nothing is written into it and the tab says so; when the browser refuses to store, it says that; a later save that works says saved", o1 && /Not saved: the plan stored in this browser has changed since this page last read it/.test(m1) && /Not saved: this browser refused to store your plan/.test(m2) && /^Your amounts are saved/.test(m3) && stored().rothPlan.byYear[2031] === 4322 && stored().nameA === P0.nameA, J([o1, m1, m2, m3])); }
    // the same plan open in another window, which has set an amount since; and Save & Apply itself refused
    { const p = stored(); p.rothPlan = { ...p.rothPlan, byYear: { ...p.rothPlan.byYear, 2036: 36036 } }; const other = J(p); window.localStorage.setItem(PX + K.portfolio, other); await yr(2037, "37037"); await flush(200);
      T("F-25d an amount another window has set in the same plan is not written over, and the tab says so", window.localStorage.getItem(PX + K.portfolio) === other && /has changed since this page last read it, perhaps in another window\. Reloading shows the stored plan and drops the amounts set here/.test(Q("[data-dc-roth-kept]").textContent), Q("[data-dc-roth-kept]").textContent); }
    { await open(P0); const set0 = window.storage.set; window.storage.set = async () => { throw new Error("full"); }; await tab("my data"); await click(btn(/SAVE\s*&\s*APPLY/)); await flush(500); await tab("roth"); const m1 = Q("[data-dc-roth-kept]").textContent; await yr(2031, "4321"); await flush(200); const m2 = Q("[data-dc-roth-kept]").textContent, was = J(stored()) === raw0;
      window.storage.set = set0; await yr(2031, "4322"); await flush(200); const m3 = Q("[data-dc-roth-kept]").textContent; await tab("my data"); await click(btn(/SAVE\s*&\s*APPLY/)); await flush(500); await tab("roth"); const m4 = Q("[data-dc-roth-kept]").textContent;
      T("F-25e when the browser refused Save & Apply itself, the tab says not saved, before an edit and after one, and does not blame another window; once a save works it says saved, with the amounts in it", [m1, m2, m3].every(m => /Not saved: this browser refused to store your plan/.test(m)) && was && /^Your amounts are saved/.test(m4) && stored().rothPlan.byYear[2031] === 4322, J([m1, m2, m3, m4, was])); }
    // a single plan; nothing to convert
    await open({ ...clone(P0), single: true }); await tab("roth"); T("F-26 a single plan has no one-spouse note", boxes().length > 5 && !Q("[data-dc-roth-one]") && boxes().every(b => /^\d{4}$/.test(b.parentElement.firstChild.textContent)));
    await open({ ...clone(P0), retireYear: 2045 }); await tab("roth"); T("F-26a a plan with no conversion years has no boxes, and no sentence about a year that would add one", !boxes().length && !Q("[data-dc-roth-unset]") && /no conversion years: the selected retirement year, 2045, is after the last one \(2040\)/.test(text()));
    await open({ ...clone(P0), retireYear: 2022 }); await tab("roth"); if (["v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) T("F-26b (v6.70, D-105) a plan already retired has a box for the plan's own year and each after it, none for a year gone by, and keeps no word about them", boxes()[0].getAttribute("data-dc-roth-year") === String(DG.PLAN_TIMELINE().asOfYear) && !boxes().some(b => /past/.test(b.parentElement.firstChild.textContent)) && !Q("[data-dc-roth-past]") && ladder()[2022] === undefined && ladder()[DG.PLAN_TIMELINE().asOfYear] === "$70K", J([boxes().map(b => b.parentElement.firstChild.textContent), ladder()]));
    else T("F-26b a plan already retired marks the years that have passed, and says the model converts in them", boxes()[0].getAttribute("data-dc-roth-year") === "2022" && boxes().filter(b => / · past/.test(b.parentElement.firstChild.textContent)).length === DG.PLAN_TIMELINE().asOfYear - 2022 && /it converts in the years already past too/.test((Q("[data-dc-roth-past]") || {}).textContent) && ladder()[2022] === "$70K", J(boxes().map(b => b.parentElement.firstChild.textContent)));
    // the draft: My Data's unsaved edits, restored after the amounts changed
    await open(P0); await tab("roth"); await yr(2030, "11000"); await tab("my data"); const nm = [...BD().querySelectorAll("input")].find(i => i.value === P0.nameA || /name/i.test(i.placeholder || "")); await act(async () => { setN.call(nm, "Alex"); nm.dispatchEvent(new window.Event("input", { bubbles: true })); }); await flush(2600);
    const dr = JSON.parse(window.localStorage.getItem(PX + K.draft) || "null"); await tab("roth"); await click(btn(/DISCARD/i)); await flush(200); if (!Q("[data-dc-roth-year]")) await tab("roth"); await yr(2030, "22000"); await tab("my data"); const rb = btn(/RESTORE & APPLY DRAFT/i); await click(rb); await flush(900); await tab("roth");
    T("F-27 restoring an older My Data draft brings back its edits and leaves the newer amounts", !!dr && dr.portfolio.rothPlan.byYear[2030] === 11000 && !!rb && stored().nameA === "Alex" && table()[2030] === 22000 && stored().rothPlan.byYear[2030] === 22000, J([!!dr, !!rb, stored() && stored().nameA, table()[2030]]));
    // …and a draft restored after another plan was loaded: that plan's amounts are not the draft's
    await open(P0); await tab("roth"); await yr(2030, "36000"); await tab("my data"); { const n2 = [...BD().querySelectorAll("input")].find(i => i.value === P0.nameA); await act(async () => { setN.call(n2, "Alex"); n2.dispatchEvent(new window.Event("input", { bubbles: true })); }); await flush(2600); }
    await click(btn(/LOAD SAMPLE DATA/i)); await flush(900); await tab("roth"); await every("5000"); const smp = level(5000); await tab("my data"); await click(btn(/RESTORE & APPLY DRAFT/i)); await flush(900); await tab("roth");
    T("F-27b restored after the sample was loaded and given its own amounts, the draft brings its own plan's back", smp && stored().nameA === "Alex" && table()[2030] === 36000 && table()[2031] === 70000, J([smp, stored() && stored().nameA, table()]));
    // Clear All Data; the example, not saved
    await tab("my data"); await click(btn(/CLEAR ALL DATA/i)); await flush(200); await click(btns().filter(b => /DELETE EVERYTHING|YES|CONFIRM|ERASE|CLEAR EVERYTHING/i.test(b.textContent || "")).pop()); await flush(600); const wiped = stored() === null;
    await click(btns().concat([...BD().querySelectorAll("div")]).find(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)); await flush(900); await tab("roth");
    T("F-28 Clear All Data removes them: the example then opens at $70,000", wiped && level(70000), J([wiped, table()]));
    const said = Q("[data-dc-roth-kept]").textContent; await yr(2029, "0"); await flush(200); T("F-29 on the example, which is not saved, they last for the visit, the tab says so, and nothing is written", /This plan is not saved in this browser, so these amounts last for this visit/.test(said) && table()[2029] === 0 && stored() === null);
    await tab("taxes"); await tab("roth"); const kept = table()[2029] === 0; await tab("my data"); await click(btn(/SAVE\s*&\s*APPLY/)); await flush(500); await tab("roth"); T("F-30 …through a change of tab, and Save & Apply then saves the plan with them", kept && table()[2029] === 0 && stored().rothPlan.byYear[2029] === 0);
    await tab("my data"); await click(btn(/LOAD SAMPLE DATA/i)); await flush(900); await tab("roth"); T("F-31 the built-in example itself was never changed: loading it again opens at $70,000", level(70000) && !("rothPlan" in stored()), J([table()[2029], stored() && stored().rothPlan]));
    // a stored plan that cannot be read is not written into
    await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J({ positions: "broken" })); window.localStorage.setItem(PX + K.expenses, J(X0)); await render(); await click(btns().concat([...BD().querySelectorAll("div")]).find(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)); await flush(900); await tab("roth"); await yr(2029, "0"); await flush(200);
    T("F-32 with a stored plan the app could not read, amounts typed on the example are not written into it, and the tab says they last for the visit", J(stored()) === J({ positions: "broken" }) && table()[2029] === 0 && /This plan is not saved in this browser/.test(Q("[data-dc-roth-kept]").textContent), J([stored(), Q("[data-dc-roth-kept]").textContent]));
    await unmount();
    // the figures: every tab against v6.61's, each version in its own process
    if (process.env.T125_NODUMP) { /* the negative controls' switch only */ } else if (existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) {
      const [a, b] = [VER, C_PRIOR].map(v => { const f = join(HERE, `_t125_${v}_${process.pid}.json`); spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { stdio: "ignore", timeout: 900000 }); const o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {}; if (existsSync(f)) unlinkSync(f); return o; });
      // set aside on the Roth tab: the comparison row's name (v6.61 printed its amount twice), and the "in Step 1" the new wording points to
      const norm = (n, t) => { let s = t.replace(/v6\.\d\d/g, "v"); if (n === "roth") { const i = s.search(/Traditional at retirement/i); s = s.slice(i).replace(/YOUR SLIDER \(\$70K\/YR\) \(\$ ?70 ?K\/yr\)/g, "YOUR ROW ($70K/YR)").replace(/YOUR AMOUNTS \(\$70K\/YR\)/g, "YOUR ROW ($70K/YR)").replace(/ in Step 1\b/g, ""); } if (n === "events") s = s.replace(" ($70,000 in every year)", ""); return s; };
      const nums = s => (s.match(/[−+-]?\$? ?\d[\d,]*(?:\.\d+)?/g) || []).map(x => x.replace(/[ ,]/g, "")), ks = Object.keys(a), off = ks.filter(k => J(nums(norm(k, a[k]))) !== J(nums(norm(k, b[k] || "")))), same = ks.filter(k => norm(k, a[k]) === norm(k, b[k] || ""));
      T(`F-33 no figure moved: on the example every number on every tab but Docs, My Data and Skins, in order, is v6.61's (${ks.length} tabs; ${same.length} of them word for word)`, ks.length >= 21 && Object.keys(b).length === ks.length && !off.length && same.length >= 12, J([ks.length, same.length, off, off[0] && (() => { const [p, q] = [nums(norm(off[0], a[off[0]])), nums(norm(off[0], b[off[0]]))]; let k = 0; while (p[k] === q[k]) k++; return [p.slice(k - 3, k + 8), q.slice(k - 3, k + 8)]; })()]));
    } else console.log(`     (F-33: no dom_${C_PRIOR}.cjs in this run folder — every tab was compared with v6.61 at the v6.62 build)`);
  }
}

if (ON("G")) {
  console.log("  G — the Events reminder, by date");
  if (POST) {
    const at = (plan, d) => { load(plan ? { ...clone(P0), rothPlan: plan } : P0); return g.computePlanEvents(new Date(d)).find(e => e.key === "roth"); }, byYear = { 2029: 0, 2030: 0, 2032: 45000 };
    const L = ["2026-12-25T12:00:00", "2029-12-05T12:00:00", "2030-06-01T12:00:00", "2031-11-01T12:00:00", "2032-12-20T12:00:00", "2041-02-01T12:00:00"].map(d => at({ all: 70000, byYear }, d));
    T("G-1 a year set to $0 raises no alarm, in December or June: it is tracked, and names the next year with an amount", L[1].state === "future" && L[2].state === "future" && /your Roth amount for 2029 is \$0; the next year with one is 2031 \(\$70,000\)/.test(L[1].when), J([L[1].state, L[1].when, L[2].state]));
    T("G-2 a year with an amount names it, yellow from October and red in December", L[3].state === "yellow" && /a conversion for 2031 \(\$70,000 on the Roth tab\) must be completed by Dec 31/.test(L[3].when) && L[4].state === "red" && /a conversion for 2032 \(\$45,000 on the Roth tab\)/.test(L[4].when), J([L[3].when, L[4].when]));
    T("G-3 before the first year it names the first year with an amount; after the last it is past", L[0].state === "future" && /ladder runs 2029–2040; the first year with an amount is 2031/.test(L[0].when) && L[5].state === "past", L[0].when);
    T("G-4 its text lists the amounts, by year or as one", /it converts the amount set for each year on the Roth tab \(2029–2030 \$0; 2031 \$70,000; 2032 \$45,000; 2033–2040 \$70,000\)\./.test(L[0].instructions) && /on the Roth tab \(\$70,000 in every year\)\./.test(at(null, "2026-12-25").instructions), L[0].instructions.slice(0, 260));
    const z = at({ all: 0, byYear: {} }, "2029-12-05T12:00:00"); T("G-5 a plan that converts nothing raises none", z.state === "future" && /every remaining conversion year is set to \$0/.test(z.when) && /\(\$0 in every year\)/.test(z.instructions), J(z.when));
    { load({ ...clone(P0), retireYear: 2045 }); const n = g.computePlanEvents(new Date("2026-12-25T12:00:00")).find(e => e.key === "roth"); T("G-7 a plan with no conversion years says that, and names no amount", n.state === "future" && /no conversion years: the target retirement year, 2045, is after the last one \(2040\)/.test(n.when) && /^The model converts nothing for this plan/.test(n.instructions) && !/\$/.test(n.when + n.instructions.slice(0, 200)), J([n.when, n.instructions.slice(0, 160)])); }
    const o = at(null, "2029-12-05T12:00:00"); T("G-6 a plan with no saved amounts keeps v6.61's December alarm", o.state === "red" && /year 1 of 12 of the model's conversion years/.test(o.when), o.when);
  } else { load(P0); const e = g.computePlanEvents(new Date("2029-12-05T12:00:00")).find(q => q.key === "roth"); T(`G-1 ${KD}: the reminder knows no amount`, e.state === "red" && /converts the Roth-tab slider amount in each of those years/.test(e.instructions)); }
}

if (ON("P")) {
  // The checks above set a box's value directly. This types, clicks and tabs in Chromium on the built page (../index.html), which is the only way to see
  // where the cursor lands. It FAILS without a browser, as t45 does.
  const page = ["..", "../.."].map(d => join(HERE, d, "index.html")).find(existsSync), PAGE_IS = page && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `);
  // the folder holds one page, the newest build's: an earlier leg has none to type into. The newest leg always runs, so a missing or wrong page fails P-0.
  if (POST && !PAGE_IS && VER !== KNOWN_VERSIONS[KNOWN_VERSIONS.length - 1]) console.log("     (P: the page in this run folder is a later build's — skipped on this leg)");
  else if (POST) {
    console.log("  P — typed in a real browser");
    const r = spawnSync("python3", [join(HERE, "tools", "roth_typing.py"), page || ""], { encoding: "utf8", timeout: 240000 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
    T("P-0 SETUP: Chromium opened this build's page", !!o && !o.error && o.footer.includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `), (o && o.error) || (r.stderr || "").slice(-300));
    if (o && !o.error) {
      T("P-1 a second try in the same box, after Enter and a click, replaces the first (was \"$36,04000000\")", o.again === "$40,000" && o.small === "$36,000", J([o.again, o.small]));
      T("P-1b …and typing straight on after Enter, or three tries with no pause while the page recalculates, drops no digit", o.enterAgain === "$41,000" && o.burst === "$33,000", J([o.enterAgain, o.burst]));
      T("P-1c a click selects the amount again when the cursor had been moved into it", o.afterEnd === "$44,000", o.afterEnd);
      T("P-2 Tab to the next box, then click it and type: the amount is replaced", o.tabClick === "$0", o.tabClick);
      T("P-3 the every-year box the same", o.every === "$52,000" && o.everyAll, J([o.every, o.everyAll]));
      T("P-4 twelve amounts typed in one run, Tab between them, all land, in the saved plan too", o.run && o.runStored, J(o.runBoxes));
      T("P-5 a click away applies; a reload keeps them", o.away === "$8,000" && o.reload === "$8,000", J([o.away, o.reload]));
      T("P-7 on a phone, by touch: a tap in a box already entered selects the amount, and a second try replaces the first", o.tap === "$40,000" && o.tapSmall === "$36,000" && o.tapCaret === "$45,000", J([o.tap, o.tapSmall, o.tapCaret]));
      const D95 = ["v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
      T(D95 ? "P-6 the first key typed on My Data after the tab opens is kept (D-95, fixed at v6.63; t126 edits every box)" : "[KNOWN DEFECT 2026-12-25, D-95 — flips at v6.63] P-6 the first key typed on My Data after the tab opens is lost: \"Spouse A\" + XYZ reads \"Spouse AYZ\"", o.myData === (D95 ? "Spouse AXYZ" : "Spouse AYZ"), o.myData);
    }
  }
}

if (ON("H") && POST) {
  const D = g.DOCS_HTML().replace(/<[^>]+>/g, "").replace(/\s+/g, " "), i = D.indexOf("A Roth amount for each year (v6.62).");
  T("H-1 the Field Manual: §13's v6.62 note first, the controls list, and the four steps", i > 0 && i < D.indexOf("The Roth comparison spends your money (v6.61).") && /A plan saved before v6\.62 opens at \$70,000 in every year, so no figure moves until you change an amount/.test(D) && /Roth conversion amounts \(Roth tab\) — a box for each conversion year/.test(D) && /① your conversion amounts, a box for each year/.test(D));
  const MD = ["", ".."].map(d => join(HERE, d, "METHODOLOGY.md")).filter(existsSync).map(f => readFileSync(f, "utf8").replace(/\s+/g, " "))[0] || "";
  T("H-2 METHODOLOGY has the section", /A Roth amount for each year \(v6\.62\)/.test(MD));
}
finished = true;
console.log(`\nt125 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
