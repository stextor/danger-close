// t133 — v6.70: a plan whose retirement year has passed. docs/SCOPE_D105_PAST_RETIREMENT.md, FE-1 to FE-4 (a); D-105, and F-39 (the mortgage what-if opens at $0).
//   §A  by hand: the first year, its money, its draw and its conversions; the stress tests' year; the line on the tabs; the buttons
//   §B  EXTINCTION: no projection has a year already gone, on every household dated in each of the ten years after it retires
//   §C  the same plan with the current year typed: the same figures, to the bit
//   §D  a home move's cash is never counted again
//   §E  the Medicare surcharge in the first two years
//   §F  EXTINCTION: the three stress tests that force a crash have it
//   §G  nothing else moves: engines to the bit on plans still to retire, and the declarations that changed
//   §H  the rendered app: a retired plan's tabs, the mortgage slider, and every tab of a plan still to retire against v6.69's
//   §P  the built page in Chromium, on a computer and three phones
//   §I  the Field Manual and METHODOLOGY
// T133_SECTIONS (the negative controls' switch) takes W for H-10, the comparison of every tab with v6.69's.
// usage: node t133_past_retirement.mjs v670   (the v6.69 leg pins each fault)
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const U671 = ["v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // v6.71 (D-106): the first year is counted by the month, and the lines on the tabs say so (t134); F-40 fixed; an array
const C_PRIOR = "v" + "669";           // the prior build — spelled so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2026-12-29, D-105 — flips at v6.70]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T133_SECTIONS || process.env.T133_SECTIONS.split(",").includes(x));   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .005) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e, sum = a => a.reduce((t, x) => t + x, 0);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(133); Math.random = () => _src();   // before the app loads
const M = await import(`./app_${VER}.mjs`), g = { ...M.__test, ...M.__g, ...M.__engines };
const fx = await import("./tools/fixture/households.mjs");
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES()), two = m => String(m).padStart(2, "0");
const load = (p, x = X0, G = g, pre = "bull") => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x), incomeFromForm: true }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PORTFOLIO(); };
const withP = f => { const p = clone(P0); f(p); return p; };
const inp = (R, o = {}) => ({ retireYear: R, rothAmount: 70000, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull", ...o });
const all = (G, R, o) => { const q = inp(R, o), W = G.withdrawalPlanSeries(q); return { D: G.computeWithdrawalPlan(q), B: G.computeTaxPlan({ ...q, ...W }), C: G.computeIrmaaPlan({ ...q, ...W }), S: G.mcIncomeTaxSchedule(R, q), T: G.rothYearTable(q), W }; };
// the couple of the scope: born 1958 and 1960, both claimed, $1,500,000 of holdings and $147,000 beside them, $1,296,000 of it Traditional; no saving, no work, no home move
const NOWORK = [{ label: "none", type: "rental", monthly: 0, start: "2018-01", end: "2019-01", owner: "A", cola: false }], QUIET = p => { p.homeMoveCash = 0; p.workMagi = 0; p.incomeStreams = p.incomeStreams && p.incomeStreams.length ? p.incomeStreams : NOWORK; };
const COUPLE = (R, asOf = "2027-01-04", f = () => {}) => withP(p => { p.asOf = asOf; p.dobA = "1958-06-01"; p.dobB = "1960-03-01"; p.retireYear = R; p.retireYearB = R; QUIET(p); p.contributions = { ...p.contributions, contribPreTaxA: 0, contribRothA: 0, monthly401k: 0, contribPreTaxB: 0, contribRothB: 0, spouseBMonthly: 0, annualBonus: 0 }; f(p); });
const HH = [["the example", P0], ["the couple", COUPLE(2027)], ["one person", withP(p => { p.single = true; })], ["a spouse who works five years longer", withP(p => { p.retireYearB = p.retireYear + 5; p.contributions = { ...p.contributions, contribPreTaxB: 2000, spouseBMonthly: 2000 }; })]];
for (const k of Object.keys(fx.HOUSEHOLDS)) { load(P0); HH.push([k, fx.build(g, k)]); }
// Engine A's inputs, as the Roth tab builds them
const planP = (over = {}, G = g) => { const tl = G.PLAN_TIMELINE(), P = G.PORTFOLIO(), R = tl.targetRetireYear, eA = tl.dobA.year + tl.lifeExpA, eB = tl.dobB.year + tl.lifeExpB;
  return { single: !!tl.single, asOfYr: tl.asOfYear, retireYr: R, horizonYr: Math.max(eA, eB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB.year, deathYr1: tl.single ? Infinity : Math.min(eA, eB),
    ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ...G.spousalTopUpFields(tl), ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month, pen: G.getPension(), penOwner: G.getPensionOwner(),
    stateRate: tl.stateTaxRate || 0, stateCode: P.stateCode || null, convTaxFunding: "taxable", taxableGainFrac: 0, acaPremium: (P.acaBridge || {}).premium || 0, acaSize: (P.acaBridge || {}).size || 0, ...G.retireStartBalances(R), laterB: G.laterBContribSeries(R),
    ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB, survivor: tl.single ? "A" : eA >= eB ? "A" : "B", taxableInit: G.taxableInitAll(), homeMove: G.homeMoveAtRetirement ? G.homeMoveAtRetirement(R) : 0, workMagi: G.workMagi(), taxYieldPct: 2, currentConv: 70000, spendByYr: G.rothSpendByYr(R), ...over }; };
const NONE = [{ key: "none", label: "NONE", policy: { kind: "fixed", amount: 0 } }], SOME = [...NONE, { key: "f", label: "70", policy: { kind: "fixed", amount: 70000 } }, { key: "b", label: "FILL", policy: { kind: "fillBracket", rate: 22 } }, { key: "i", label: "IRMAA", policy: { kind: "irmaaCap" } }];
const rowsA = (P, s = NONE) => { const r = g.runRothStrategies(P, s); return r.rows || r; };

if (!DUMP) console.log(`\nt133 — a plan whose retirement year has passed (${VER})`);

if (ON("A")) {
  console.log("  A — by hand");
  // dated January 2027, today's money is the first year's opening money: nothing is carried, back or forward
  const open = R => { load(COUPLE(R)); const x = all(g, R), o = x.D._opening, s = x.D.schedule[0]; return { yr: s.yr, buckets: o.b1 + o.b2 + o.b3 + o.b4, B: x.B._tradStart.A + x.B._tradStart.B, C: x.C._tradStart.A + x.C._tradStart.B, wb: g.retireStartToday(R), draw: s.totalDraw, conv: x.D.schedule.reduce((t, r) => t + r.conv_y, 0), n: x.D.schedule.length, x }; };
  const now = open(2027), was = open(2022), F = g.planDollarFactor(2022, 2027);
  T("A-1 with 2027 typed: the holdings' $1,500,000, $1,296,000 of Traditional in the Taxes and IRMAA tabs, and $1,647,000 for What Breaks and Backtest", now.yr === 2027 && near(now.buckets, 1500000) && near(now.B, 1296000) && near(now.C, 1296000) && now.wb === 1647000, J({ ...now, x: 0 }));
  if (POST) T("A-2 with 2022 typed: the same first year and the same money", was.yr === 2027 && near(was.buckets, 1500000) && near(was.B, 1296000) && near(was.C, 1296000) && was.wb === 1647000, J({ ...was, x: 0 }));
  else T(`A-2 ${KD} with 2022 typed it starts in 2022, on today's money taken back five years: the holdings open at $1,500,000 × ${F.toFixed(4)}`, was.yr === 2022 && near(was.buckets, 1500000 * F) && near(was.B, 1296000 * F) && F < .9, J({ ...was, x: 0 }));
  // the first year's draw: $6,700 × 12 less the year's Social Security (what is over one year's RMDs is not here: the first is born 1958, 73 in 2031)
  load(COUPLE(2022)); const need = 6700 * 12 - 12 * (g.getSSA() + g.getSSB() + g.getPension()) - 12 * ((g.spousalTopUp("A").monthly || 0) + (g.spousalTopUp("B").monthly || 0));
  if (POST) T(`A-3 its first year draws the year's $80,400 less the year's income: $${Math.round(need).toLocaleString("en-US")}`, need > 0 && near(was.draw, need, 1) && near(now.draw, need, 1), J([was.draw, now.draw, need]));
  // conversions: $70,000 a year, 2027 to the year before the second spouse's required withdrawals (born 1960: 75 in 2035)
  T(`A-4 ${POST ? "" : KD + " "}$70,000 is converted in ${POST ? "eight years, 2027 to 2034" : "thirteen years, five of them already gone"}`, near(was.conv, 70000 * (POST ? 8 : 13), 1), was.conv);
  if (POST) {
    const at = (R, m, y = 2027) => { load(COUPLE(R, `${y}-${two(m)}-10`)); return g.stressStartYear(R); };
    T("A-5 the stress tests' first bad year: the retirement year while it is ahead; the plan's own year when dated January to March; from April the next", J([at(2030, 1), at(2030, 12), at(2028, 12), at(2027, 1), at(2027, 3), at(2027, 4), at(2027, 12), at(2024, 2), at(2024, 7), at(2018, 12)]) === J([2030, 2030, 2028, 2027, 2027, 2028, 2028, 2027, 2028, 2028]), J([at(2030, 1), at(2030, 12), at(2028, 12), at(2027, 1), at(2027, 3), at(2027, 4), at(2027, 12), at(2024, 2), at(2024, 7), at(2018, 12)]));
    const say = (R, d) => { load(COUPLE(R, d)); return g.projStartNote(R); };
    T("A-6 the line on the tabs: none while retirement is ahead, or in January of its own year", say(2030, "2027-08-10") === "" && say(2027, "2027-01-10") === "", J([say(2030, "2027-08-10"), say(2027, "2027-01-10")]));
    T("A-6b …the year it starts in, once retirement has passed", say(2022, "2027-01-10") === "You retired in 2022. This projection starts in 2027, the year this plan is dated.", say(2022, "2027-01-10"));
    if (U671) T("A-6c …and the month it starts in, from February on", say(2022, "2027-07-04") === "You retired in 2022. This projection starts in Jul 2027, the month this plan is dated, and counts only the months left of 2027." && say(2027, "2027-02-01") === "This projection starts in Feb 2027, the month this plan is dated, and counts only the months left of 2027.", J([say(2022, "2027-07-04"), say(2027, "2027-02-01")]));
    else T("A-6c …and that the first year is counted whole, from February on", say(2022, "2027-07-04") === "You retired in 2022. This projection starts in 2027, the year this plan is dated. It counts the whole of 2027, though the plan is dated Jul 2027. The Monte Carlo counts only the months left." && say(2027, "2027-02-01") === "This projection counts the whole of 2027, though the plan is dated Feb 2027. The Monte Carlo counts only the months left.", J([say(2022, "2027-07-04"), say(2027, "2027-02-01")]));
    const opt = R => { load(COUPLE(R)); return Object.entries(g.RETIRE_OPTIONS()).map(([y, o]) => `${y} ${o.tag}`).join(", "); };
    T("A-7 the buttons: three while retirement is ahead, two in its own year, one once it has passed", opt(2029) === "2028 -1 YEAR, 2029 PLANNED, 2030 +1 YEAR" && opt(2027) === "2027 PLANNED, 2028 +1 YEAR" && opt(2022) === "2022 RETIRED", J([opt(2029), opt(2027), opt(2022)]));
    T("A-8 the start itself, at its edges", (load(COUPLE(2027)), J([g.projStart(2030), g.projStart(2027), g.projStart(2020), g.projStart("2031"), g.projStart(""), g.projStart(null), g.projStart(undefined), g.projStart("x")]) === J([2030, 2027, 2027, 2031, 2027, 2027, 2027, 2027])));
  }
}

if (ON("B")) {
  console.log("  B — no projection has a year already gone");
  const bad = []; let n = 0, first = 0;
  for (const [nm, p] of HH) { const R = load(p) && g.PLAN_TIMELINE().targetRetireYear;
    for (let k = 1; k <= 10; k++) { const y = R + k; load({ ...clone(p), asOf: `${y}-${two((k * 5) % 12 + 1)}-15` }); const tl = g.PLAN_TIMELINE(), end = Math.max(tl.dobA.year + tl.lifeExpA, tl.single ? 0 : tl.dobB.year + tl.lifeExpB); if (end <= y) continue; n++; try {
      const x = all(g, R), room = g.rothRoomYears(inp(R, { line: "12" })), a = rowsA(planP({ livedMagi: g.livedMagiFor ? g.livedMagiFor(inp(R)) : 0 }))[0], w = g.whatBreaksAnnualTax(R, end, inp(R)), aca = g.acaYearsFor ? g.acaYearsFor(R, inp(R)) : [];
      const starts = { withdrawal: x.D.schedule[0].yr, taxes: x.B.rows[0].yr, irmaa: x.C.rows.find(r => !r.working).yr, "roth table": x.T.rows.length ? x.T.rows[0].year : y, room: room.length ? room[0].year : y, "tax schedule": x.S.firstYr, "roth comparison": Math.min(...Object.keys(a.wealthByYr).map(Number)), "what breaks' tax": end - Math.ceil(w.years) + 1, marketplace: aca.length ? Math.min(...aca.map(r => r.yr)) : y, "surcharges billed": Math.min(y, ...Object.keys(x.S.irmaaByYr).map(Number)), "the ladder": Math.max(tl.rothLadderStart, y) === tl.rothLadderStart ? y : tl.rothLadderStart };
      const off = Object.entries(starts).filter(([, v]) => v !== y).map(([t, v]) => `${t} ${v}`); if (off.length) { bad.push(`${nm} dated ${y}: ${off.join(", ")}`); if (starts.withdrawal === R) first++; } } catch (e) { bad.push(`${nm} dated ${y}: ${e.message}`); } } }
  if (POST) T(`B-1 EXTINCTION: every projection starts in the plan's own year — ${n} plans, each household dated in the ten years after it retires`, !bad.length && n > 150, `${bad.length} of ${n}: ${bad.slice(0, 4).join(" | ")}`);
  else T(`B-1 ${KD} on all ${n} plans the projections start at the retirement year, one to ten years gone`, bad.length === n && first === n, J([n, bad.length, first]));
}

if (ON("C") && POST) {
  console.log("  C — the same plan with the current year typed");
  const bad = [], plans = HH.map(([nm, p]) => [nm, (() => { const q = clone(p); QUIET(q); return q; })()]); let n = 0;
  for (const [nm, p] of plans) { load(p); const R = g.PLAN_TIMELINE().targetRetireYear, RB = g.PLAN_TIMELINE().targetRetireYearB;
    for (const k of [1, 3, 8]) { const y = R + k, asOf = `${y}-${two((k * 4) % 12 + 1)}-15`, one = RR => { load({ ...clone(p), asOf, retireYear: RR, retireYearB: RB }); const tl = g.PLAN_TIMELINE(), end = Math.max(tl.dobA.year + tl.lifeExpA, tl.single ? 0 : tl.dobB.year + tl.lifeExpB); if (end <= y) return null;
        const x = all(g, RR); return { D: x.D.schedule, B: x.B.rows, C: x.C.rows.filter(r => !r.working), S: { tax: x.S.taxByYr, aca: x.S.acaByYr }, T: x.T, room: g.rothRoomYears(inp(RR, { line: "22" })), A: rowsA(planP(), SOME).map(r => [r.key, r.totTax, r.endTrad, r.endRoth, r.endTaxable, r.wealthByYr]), wb: g.retireStartToday(RR), tax: g.whatBreaksAnnualTax(RR, end, inp(RR)).taxTotal }; };
      let a, b; try { a = one(R); b = one(y); } catch (e) { n++; bad.push(`${nm} +${k}: ${e.message}`); continue; } if (!a) continue; n++; for (const q of Object.keys(a)) if (J(a[q]) !== J(b[q])) bad.push(`${nm} +${k}: ${q}`); } }
  T(`C-1 the Withdrawal, Taxes and IRMAA tabs, the Monte Carlo's tax, the Roth tab's table, room and comparison, and What Breaks' money are the same to the bit whether the year typed is the real one or the current one — ${n} plans with no home move and no work of their own`, !bad.length && n > 50, `${bad.length}: ${bad.slice(0, 6).join(" | ")}`);
}

if (ON("D")) {
  console.log("  D — money that arrived at retirement");
  const at = (R, d) => { load(COUPLE(R, d, p => { p.homeMoveCash = 130000; })); const s = g.retireStartTodayParts(R); return [s.homeMove, s.start, g.computeWithdrawalPlan(inp(R))._opening.homeMove, g.taxableBaseAt(R) - g.taxableInitAll()]; };
  const past = [2026, 2024, 2018].map(R => at(R, "2027-01-04")), ahead = at(2027, "2027-01-04");
  T("D-1 $130,000 from a home move is counted on no tab once retirement has passed: it is in the balances", past.every(v => J(v) === J([0, 1647000, 0, 0])), J(past));
  T("D-2 …and is counted by the same plan with the current year typed, which is why the two years are kept apart", ahead[0] === 130000 && ahead[1] === 1777000 && ahead[2] === 130000 && ahead[3] === 130000, J(ahead));
  if (POST) {   // so nothing that asks what arrived at retirement may be handed the year a projection starts in
    const { Parser } = require("acorn"), ast = Parser.extend(require("acorn-jsx")()).parse(SRC, { ecmaVersion: 2022, sourceType: "module", locations: true }), bad = []; let n = 0;
    const F = new Set(["computeWithdrawalPlan", "computeTaxPlan", "computeIrmaaPlan", "withdrawalPlanSeries", "mcIncomeTaxSchedule", "whatBreaksAnnualTax", "livedMagiFor", "rothYearTable", "rothRoomYears", "acaYearsFor", "acaPlanYears", "acaContextOf", "homeMoveAtRetirement", "homeMoveToday", "taxableBaseAt", "retireStartToday", "retireStartTodayParts", "retireStartNote", "runMonteCarlo", "runExtendedMC", "runStressTests", "projStartNote"]);
    (function w(x, top) { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(y => w(y, top)); if (typeof x.type !== "string") return; if (x.type === "FunctionDeclaration" && !top) top = x.id.name;
      if (x.type === "CallExpression" && F.has(x.callee.name) && x.arguments[0]) { n++; const a = x.arguments[0], pr = a.type === "ObjectExpression" ? a.properties.find(q => q.key && q.key.name === "retireYear") : null, t = pr ? SRC.slice(pr.value.start, pr.value.end) : a.type === "ObjectExpression" ? "" : SRC.slice(a.start, a.end); if (/startYear|_startYr|projStart|_ladderStart/.test(t) || (top === "DangerCloseMain" && t === "_retireYr")) bad.push(`${x.loc.start.line} ${x.callee.name}(${t})`); }
      for (const k of Object.keys(x)) if (!["loc", "start", "end"].includes(k)) w(x[k], top); })(ast.body, null);
    T(`D-3 EXTINCTION, by parser: none of the ${n} calls that take the retirement year is handed the start year`, n > 60 && !bad.length, J([n, bad]));
  }
}

if (ON("E")) {
  console.log("  E — the Medicare surcharge in the first two years");
  const ONE = (R, f = () => {}) => COUPLE(R, "2027-01-04", p => { p.single = true; f(p); }), q = R => inp(R, { rothAmount: 150000 });
  const C = R => { const x = g.computeIrmaaPlan({ ...q(R), ...g.withdrawalPlanSeries(q(R)) }).rows; return { prem: y => x.find(r => r.irmaaYr === y) || {}, rows: x }; };
  load(ONE(2022)); const c = C(2022), p7 = c.prem(2027), p8 = c.prem(2028), p9 = c.prem(2029);
  if (!POST) T(`E-1 ${KD} the 2027 and 2028 premiums are priced on income projected for 2025 and 2026, years already lived`, p7.yr === 2025 && !p7.working && p7.conv_y > 0 && p8.yr === 2026 && p8.conv_y > 0, J([p7, p8]).slice(0, 400));
  else {
    const i = g.expectedInflation(), M = p9.magi, up = g.irmaaTableFor(2027).SGL, tier = up.findIndex(u => M / (1 + i) ** 2 <= u), sur = g.irmaaTableFor(2027).SUR[tier];
    T("E-1 one person retired since 2022, converting $150,000: 2027's income, less two years' and one year's inflation, sets the 2027 and 2028 premiums", p7.lived && p7.working && p8.lived && near(p7.magi, M / (1 + i) ** 2, 1) && near(p8.magi, M / (1 + i), 1) && p7.conv_y === 0, J([p7.magi, p8.magi, M, i]));
    T(`E-2 …against the published 2027 single table: tier ${tier}, $${Math.round(sur).toLocaleString("en-US")} — the same in today's dollars as 2029's`, tier > 0 && near(p7.surchargeAnnual, sur, .5) && near(p7.surchargeToday, p9.surchargeToday, 60) && near(p8.surchargeToday, p9.surchargeToday, 60), J([p7.surchargeAnnual, sur, p7.surchargeToday, p8.surchargeToday, p9.surchargeToday]));
    const S = g.mcIncomeTaxSchedule(2022, q(2022)); T("E-3 the Monte Carlo is charged both", near(S.irmaaByYr[2027], p7.surchargeToday) && near(S.irmaaByYr[2028], p8.surchargeToday), J(S.irmaaByYr).slice(0, 200));
    const lm = g.livedMagiFor(q(2022)), on = rowsA(planP({ livedMagi: lm }), SOME), off = rowsA(planP(), SOME);
    T("E-4 the Roth comparison charges every strategy the same two, whatever it converts now", near(lm, M) && on.every((r, k) => near(r.totIrmaaToday - off[k].totIrmaaToday, p7.surchargeToday + p8.surchargeToday, 2)), J([lm, on.map((r, k) => r.totIrmaaToday - off[k].totIrmaaToday), p7.surchargeToday + p8.surchargeToday]));
    load(ONE(2026, p => { p.workMagi = 400000; })); const w = C(2026), a7 = w.prem(2027), a8 = w.prem(2028);
    T("E-5 retired last year: 2025 was a working year, so My Data's $400,000 sets 2027's premium; 2026 was lived in retirement", a7.working && !a7.lived && a7.magi === 400000 && a8.lived && near(a8.magi, w.prem(2029).magi / (1 + g.expectedInflation()), 1), J([a7, a8]).slice(0, 500));
    load(ONE(2026)); const b = C(2026); T("E-6 …and with that box blank, 2027's premium has no row: nothing is guessed about a working year", b.prem(2027).yr === undefined && b.prem(2028).lived, J(b.rows.slice(0, 2)).slice(0, 300));
    load(ONE(2022, p => { p.workMagi = 400000; })); const z = C(2022); T("E-7 retired since 2022, the $400,000 typed for the last working years sets neither: both are E-1's", z.prem(2027).magi === p7.magi && z.prem(2028).magi === p8.magi && z.prem(2027).lived && z.prem(2028).lived, J([z.prem(2027).magi, z.prem(2028).magi, p7.magi, p8.magi]));
    load(ONE(2027, p => { p.workMagi = 400000; })); const r = C(2027); T("E-8 a plan retiring in its own year reads as it did: both from My Data, and no lived year", r.prem(2027).magi === 400000 && r.prem(2028).magi === 400000 && !r.rows.some(x => x.lived) && g.livedMagiFor(q(2027)) === 0);
    const flag = (R, y) => g.workMagiFlag(300000, 0, true, R, y, { workMagi: 0 }); T("E-9 the reminder to enter that income: shown while a premium still to come looks back at a working year, and not after", !!flag(2027, 2027) && !!flag(2026, 2027) && flag(2025, 2027) === null && flag(2018, 2027) === null, J([flag(2027, 2027), flag(2026, 2027), flag(2025, 2027)]));
  }
}

if (ON("F")) {
  console.log("  F — the stress tests keep their crash");
  const run = (R, d) => { load(COUPLE(R, d)); _src = mulberry(20261229); const r = g.runStressTests(R, {}), y = POST ? g.stressStartYear(R) : R; return { p10: ["aiBubble", "stagflation", "sequence"].map(k => Math.round(r[k].p10 / 1000)), rec: g.stressRecovery(r.aiBubble, y) }; };
  const now = run(2027, "2027-01-04"), was = run(2024, "2027-01-04"), late = run(2027, "2027-12-20");
  if (POST) { T("F-1 EXTINCTION: retired in 2024 or in 2027, the three tests end at the same 10th percentiles", J(now.p10) === J(was.p10), J([now.p10, was.p10]));
    T("F-2 …the recovery note is there, and counts from the crash", was.rec && now.rec && J(was.rec) === J(now.rec) && was.rec.troughYear >= 2027 && was.rec.troughYear <= 2029 && was.rec.troughVal < was.rec.preVal, J(was.rec));
    T("F-3 …and a plan dated December 20 of its retirement year has a whole crash year, 2028: within 6% of the same plan dated in January", Math.abs(late.p10[0] / now.p10[0] - 1) < .06 && late.rec.troughYear >= 2028, J([late.p10, now.p10, late.rec])); }
  else { T(`F-1 ${KD} retired in 2024, the AI Bubble test has no crash in it: its 10th percentile is over 45% higher`, was.p10[0] > 1.45 * now.p10[0] && was.p10[1] > now.p10[1] * 1.15 && was.p10[2] > now.p10[2] * 1.05, J([now.p10, was.p10]));
    T(`F-2 ${KD} …and no recovery note`, was.rec === null && !!now.rec); T(`F-3 ${KD} …and dated December 20 of its retirement year, its crash lasts a few weeks: over 30% higher`, late.p10[0] > 1.3 * now.p10[0], J([late.p10, now.p10])); }
}

if (ON("G") && POST) {
  console.log("  G — nothing else moves");
  const f = join(HERE, `app_${C_PRIOR}.mjs`);
  if (!existsSync(f)) console.log("    (G skipped: no prior build in this folder)");
  else {
    const N = await import(f), h = { ...N.__test, ...N.__g, ...N.__engines }, bad = [], differ = []; let n = 0;
    const engines = (G, stress) => { const R = G.PLAN_TIMELINE().targetRetireYear, o = []; for (const pre of ["bull", "bear"]) { G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); const x = all(G, R, { scenarioPreset: pre }); o.push(x.D.schedule, x.D._opening, x.B.rows, x.C.rows, x.S, x.T, G.rothRoomYears(inp(R, { line: "irmaa", scenarioPreset: pre })), G.retireStartTodayParts(R), (G.runRothStrategies(planP({}, G), SOME).rows || G.runRothStrategies(planP({}, G), SOME)), G.whatBreaksAnnualTax(R, R + 25, inp(R))); }
      _src = mulberry(20261229); o.push(G.runMonteCarlo(R, 60, {})); _src = mulberry(20261229); o.push(G.runExtendedMC(R, 30, 60, { ltcShocks: true, mortality: true })); if (stress) { _src = mulberry(20261229); o.push(G.runStressTests(R, {})); } o.push(Object.entries(G.RETIRE_OPTIONS()).map(([y, v]) => [y, v.tag, v.color, v.label, v.description()])); return J(o); };
    const same = (p, st) => { const r = [h, g].map(G => { load(p, X0, G); return engines(G, st); }); return r[0] === r[1]; };
    for (const [nm, p] of HH) { load(p); const R = g.PLAN_TIMELINE().targetRetireYear; for (const [k, d] of [[4, "06-10"], [1, "12-20"]]) { n++; if (!same({ ...clone(p), asOf: `${R - k}-${d}` }, nm === "the example")) bad.push(`${nm}, ${k} before`); }
      if (!same({ ...clone(p), asOf: `${R + 2}-01-10` })) differ.push(nm); }
    T(`G-1 every engine, both Monte Carlos, the stress tests and the buttons are v6.69's to the bit on ${n} plans still to retire`, !bad.length && n > 35, bad.join(", "));
    T("G-2 …and the comparison can fail: two years after they retire, they differ", differ.length === HH.length, J([HH.length, differ.length]));
    const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "string" ? x.replace(/v6\.(69|70)\b/g, "v6.xx") : x, { Parser } = require("acorn");
    const tops = s => { const m = new Map(); for (const st of Parser.extend(require("acorn-jsx")()).parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; while (m.has(k)) k += "'"; m.set(k, J(strip(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort(), LIST = ["DOCS_HTML", "DangerCloseMain", "acaYearsFor", "buildPlanTimeline", "buildRetireOptions", "computeIrmaaPlan", "computePlanEvents", "computeTaxPlan", "computeWithdrawalPlan", "livedMagiFor", "projStart", "projStartNote", "rothRoomYears", "rothYearTable", "runRothStrategies", "runStressTests", "stressStartYear", "whatBreaksAnnualTax", "workMagiFlag"].sort();
    T(`G-3 of ${A.size} top-level declarations these ${LIST.length} alone differ: neither Monte Carlo is among them`, J(moved) === J(LIST), J([moved.filter(k => !LIST.includes(k)), LIST.filter(k => !moved.includes(k))]));
    // JSX drops a line break, and the space it stands for, between a text and an expression or an inline element beside it
    const joints = s => { const out = [], inl = y => y && (y.type === "JSXExpressionContainer" ? y.expression.type !== "JSXEmptyExpression" && !(y.expression.type === "Literal" && /^\s*$/.test(String(y.expression.value))) : y.type === "JSXElement" && ["span", "strong", "b", "em", "i", "a", "code", "button"].includes(y.openingElement.name.name));
      (function w(x) { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(w); if (typeof x.type !== "string") return;
        if (x.type === "JSXElement" || x.type === "JSXFragment") x.children.forEach((t, i) => { if (t.type !== "JSXText" || !t.value.trim()) return; const say = t.value.trim().replace(/\s+/g, " ");
          if (inl(x.children[i + 1]) && /\n\s*$/.test(t.value)) out.push(say.slice(-60) + " ⏎{"); if (inl(x.children[i - 1]) && /^\s*\n/.test(t.value)) out.push("}⏎ " + say.slice(0, 60)); });
        for (const k of Object.keys(x)) if (!["loc", "start", "end"].includes(k)) w(x[k]); })(Parser.extend(require("acorn-jsx")()).parse(s, { ecmaVersion: 2022, sourceType: "module" }).body); return out; };
    const ja = joints(SRC), jb = joints(source(C_PRIOR)), lost = ja.filter(x => !jb.includes(x));
    T(`G-4 no text of the page loses the space at a line break beside an expression: the ${ja.length} such places are v6.69's`, ja.length > 10 && !lost.length && ja.length === jb.length, J(lost));
  }
}

if (ON("H") || DUMP) {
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
  const type = async (x, v) => { if (!x) return false; const d = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value"); try { await act(async () => { d.set.call(x, v); x.dispatchEvent(new window.Event("input", { bubbles: true })); }); } catch (e) {} await flush(60); return true; };
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); root = null; } };
  const mount = async () => { await unmount(); _src = mulberry(20261228); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = X0) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); await mount(); };
  const QA = s => [...BD().querySelectorAll(s)], btn = re => QA("button").find(b => re.test(b.textContent || ""));
  const text = (e = BD()) => { const w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += " " + n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
  // …and exactly as it reads: nothing put between two pieces, so a space lost between them shows (v6.70's own build lost one; only t45 saw it)
  const exact = () => { const w = window.document.createTreeWalker(BD(), 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
  const field = (re, k = 0) => { const l = QA("label").filter(x => re.test(x.textContent || ""))[k]; return l && l.parentElement.querySelector("input"); };
  const tabNames = () => QA("button.tab").map(b => b.textContent.trim().toLowerCase()), showAll = async () => { await click(btn(/SHOW ALL TABS/)); };
  const tab = async n => { if (!tabNames().includes(n)) await showAll(); await click(QA("button.tab").find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); return text(); };
  const settle = async n => { let a = n ? await tab(n) : text(), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  const sq = x => String(x).replace(/\s+/g, "");   // the page's text without spaces: a word in two pieces reads as one
  const slider = () => QA("input[type=range]").find(x => x.max === "300000" && x.step === "5000"), slide = async v => { const d = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value"), x = slider(); if (!x) return false; try { await act(async () => { d.set.call(x, String(v)); x.dispatchEvent(new window.Event("input", { bubbles: true })); }); } catch (e) {} await flush(600); return true; };
  const what = () => { const d = QA("div").filter(x => /^◉ FUTURE HOME MORTGAGE WHAT-IF/.test(x.textContent || "")).pop(); return d ? text(d.parentElement) : ""; };
  // a plan still to retire, with a later spouse and savings, dated two years ahead: every tab, word for word, with the mortgage slider where v6.69 opened it
  const AHEAD = withP(p => { p.asOf = "2026-08-14"; p.retireYearB = p.retireYear + 2; p.contributions = { ...p.contributions, contribPreTaxB: 1500, spouseBMonthly: 1500 }; });
  if (DUMP) { await open(AHEAD); await flush(2500); const o = {}; await showAll(); for (const n of tabNames()) if (!/^(docs|skins)$/.test(n)) { if (n === "monte carlo") { await tab(n); await slide(125000); } await settle(n); o[n] = exact(); if (n === "monte carlo") o.slider = slider().value; } writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }
  const notes = () => QA("[data-dc-start-note]").map(x => x.textContent), RET = COUPLE(2024, "2027-07-04"), NAMES = ["withdrawal", "roth", "taxes", "irmaa", "ss", "backtest", "what breaks"];
  const SAY = "You retired in 2024. This projection starts in 2027, the year this plan is dated. It counts the whole of 2027, though the plan is dated Jul 2027. The Monte Carlo counts only the months left.";
  await open(RET); await flush(1500);
  if (!POST) {
    let r = await settle("roth"); T(`H-1 ${KD} the Roth tab has boxes for 2024 to 2034, three of them gone, and no tab says so but by the word “past”`, /2024 · past/.test(r) && /ROTH CONVERSION STRATEGY — 2024–2034/.test(r) && !notes().length, r.slice(0, 200));
    await open(P0); await tab("monte carlo"); T(`H-9 [v6.69's own start] the mortgage what-if opens on a $125,000 loan nobody entered`, slider() && slider().value === "125000", slider() && slider().value);
  } else {
    const seen = {}, body = {}; for (const n of [...NAMES, "income", "stress", "monte carlo", "dashboard", "exit plan"]) { body[n] = await settle(n); seen[n] = notes(); }
    T(`H-1 the seven tabs that start at retirement each say it once: when you retired, where this starts, and ${U671 ? "in which month" : "that the first year is whole"}`, NAMES.every(n => seen[n].length === 1 && (U671 ? seen[n][0].startsWith("You retired in 2024. This projection starts in Jul 2027, the month this plan is dated") : seen[n][0] === SAY)), J(Object.fromEntries(NAMES.map(n => [n, seen[n]]))));
    T("H-2 the Roth tab: 2027 to 2034, a box for each and none for a year already gone", /ROTH CONVERSION STRATEGY — 2027–2034/.test(body.roth) && !/· past|2024 \$|2026 \$/.test(body.roth) && !/−1 YEAR button/.test(body.roth) && /today's holdings, in 2027's dollars/.test(body.roth), (body.roth.match(/ROTH CONVERSION STRATEGY.{0,60}/) || [""])[0]);
    T("H-3 the IRMAA tab: 2025 and 2026 are marked as already lived, and the text says whose income stands for them", (sq(body.irmaa).match(/·alreadylived/g) || []).length === 3 && sq(body.irmaa).includes(sq("You retired in 2024, so this projection has no income of its own for 2025 and 2026, which set the premiums of 2027 and 2028. It uses 2027's projected income for them, in those years' dollars")) && !/your entry/.test(body.irmaa), J([(sq(body.irmaa).match(/·alreadylived/g) || []).length, (body.irmaa.match(/You retired in 2024, so.{0,300}|You retired in .{0,40}so .{0,300}/) || [""])[0]]));
    const b = QA("button.rbtn").map(x => text(x)); T("H-4 one button, with the date they retired", b.length === 1 && /^Jan 1, 2024 RETIRED The projections start in 2027, the year this plan is dated\./.test(b[0]), J(b));
    T("H-5 the Stress tab says when the crash is, and has its recovery note", sq(body.stress).includes(sq("A forced crisis year in 2028, the first full year still to come (US stocks")) && sq(body.stress).includes(sq("Three forced stagflation years from 2028: inflation")) && /Themedianbalanceacrossthesimulationsfallsfrom\$[\d.]+M\(Jul2027/.test(sq(body.stress)), (body.stress.match(/Recovery.{0,200}/) || [""])[0]);
    T("H-6 the Monte Carlo tab runs no accumulation years, and the Income tab's gap is the part still to come", !/RUN A/.test(body["monte carlo"]) && /Two runs \(the years of saving are over\)/.test(body["monte carlo"]) && !/Jan 2024 →/.test(body.income), (body["monte carlo"].match(/.{0,20}runs? \(.{0,80}/) || [""])[0]);
    const end = Math.max(1958 + g.PLAN_TIMELINE().lifeExpA, 1960 + g.PLAN_TIMELINE().lifeExpB), yrs = end - 2027 + 1;
    T(`H-6b Backtest, What Breaks and the Social Security tab's yearly table run from 2027: ${yrs} years, to ${end}`, body.backtest.includes(`HISTORICAL BACKTEST — ${yrs} -YEAR RETIREMENT`) && new RegExp(`\\( ?2027 ?– ?${end} ?\\)`).test(body["what breaks"]) && (U671 ? / 2027 Jul–Dec \$ ?\d/ : / 2027 \$ ?\d/).test(body.ss) && !/ 202[456] \$ ?\d+ ?K/.test(body.ss), J([(body.backtest.match(/HISTORICAL BACKTEST.{0,30}/) || [""])[0], (body["what breaks"].match(/\(20\d\d.{0,12}/) || [""])[0], (body.ss.match(/ 202\d \$.{0,20}/) || [""])[0]]));
    T("H-7 the Dashboard and the Exit Plan say it as it is", /poor returns into the three years from 2028/.test(body.dashboard) && !/— the model draws the gap from the portfolio/.test(body["exit plan"]), (body.dashboard.match(/poor returns.{0,60}/) || [""])[0]);
    await open(COUPLE(2027, "2027-01-04")); const q = {}; for (const n of NAMES) { await settle(n); q[n] = notes().length; } T("H-8 a plan dated in January of its own retirement year shows no such line, and two buttons", Object.values(q).every(v => v === 0) && QA("button.rbtn").length === 2, J([q, QA("button.rbtn").length]));
    // F-39
    await open(P0); await settle("monte carlo"); const w = what(); T("H-9 the mortgage what-if opens at $0: both columns alike, no difference, and a line that says to slide it up", slider().value === "0" && /\$0KMORTGAGE@6\.5%/.test(sq(w)) && /FINANCINGvsCASH\+0\.0ptssuccessrate\+\$0Kmedianend/.test(sq(w)) && /Slide the principal up/.test(w) && (() => { const m = sq(w).match(/Cashpurchase([\d.]+)%.*?@30yr(\$[\d.]+M).*?@6\.5%([\d.]+)%.*?P&I(\$[\d.]+M)/); return !!m && m[1] === m[3] && m[2] === m[4]; })(), w.slice(-420));
    if (!ON("W")) {} else if (!existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) console.log("    (H-10 skipped: no prior build in this folder)");
    else { const err = [], dump = v => { const f = join(HERE, `.t133_${process.pid}_${v}.json`), r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { encoding: "utf8", timeout: 1200000 }), o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f); if (!o) err.push(v, (r.stderr || "").slice(0, 200)); return o; };
      const a = dump(VER), b = dump(C_PRIOR), v = s => String(s).replace(/v6\.(69|70)/g, "v6.xx"), names = a && b ? Object.keys(b) : [], off = names.filter(n => v(a[n]) !== v(b[n]));
      T(`H-10 on a plan still to retire every tab reads word for word, and space for space, as v6.69's (${names.length - 1} tabs), the mortgage what-if at $125,000 included`, !err.length && names.length > 20 && !off.length && a.slider === "125000" && b.slider === "125000", err.join(" ") || off.map(n => { const x = v(a[n]), y = v(b[n]); let i = 0; while (x[i] === y[i]) i++; return `${n}: “${x.slice(Math.max(0, i - 60), i + 80)}” was “${y.slice(Math.max(0, i - 60), i + 80)}”`; }).join(" | ")); }
  }
  await unmount();
}

if (ON("P") && POST) {
  console.log("  P — the built page, in Chromium");
  const page = ["..", "../.."].map(d => join(HERE, d, "index.html")).find(existsSync), PAGE_IS = page && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `);
  if (page && !PAGE_IS) console.log("    (P skipped: the page in this folder is another build's)");
  else {
    const r = spawnSync("python3", [join(HERE, "tools", "retired_page.py"), page || ""], { encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
    T("P-0 SETUP: Chromium opened this build's page", !!o && !o.error && o.footer.includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `), (o && o.error) || (r.stderr || "").slice(-400));
    if (o && !o.error) { const W = Object.keys(o.at);
      T(`P-1 a plan retired three years ago, at 1280, 390, 360 and 320 px: nothing scrolls sideways and no tab throws${U671 ? "" : " (but the Verify tab at 360 px, which does for every plan: F-40, open)"}`, W.length === 4 && W.every(w => !o.at[w].sideways.filter(t => U671 || !(w === "360" && t === "VERIFY")).length && !o.at[w].errors.length && o.at[w].tabs > 20), J(o.at).slice(0, 600));
      T("P-2 …the line is on its seven tabs, in sight and inside the page", W.every(w => o.at[w].notes.length === 7 && o.at[w].outside === 0), J(W.map(w => [w, o.at[w].notes, o.at[w].outside])));
      T("P-3 …with one button", W.every(w => o.at[w].buttons === 1), J(W.map(w => o.at[w].buttons)));
      T("P-4 the mortgage slider sits at its left end and says $0", o.slider.value === "0" && /^\$0$/.test(o.slider.says), J(o.slider)); }
  }
}

if (ON("I") && POST) {
  console.log("  I — the Field Manual and METHODOLOGY");
  const d = g.DOCS_HTML ? (typeof g.DOCS_HTML === "function" ? g.DOCS_HTML() : g.DOCS_HTML) : SRC, plain = String(d).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  T("I-1 the Field Manual says where a retired plan starts, what the first year counts, and what sets the first two premiums", /A plan that has already retired starts from its own year \(v6\.70\)\./.test(plain) && (U671 ? /In v6\.70 the first year was still counted whole, whatever month the plan was dated; from v6\.71 it is counted by the month/ : /The first year is counted whole/).test(plain) && /the first projected year’s own income/.test(plain) && /the first full year still to come once the retirement year has begun or passed/.test(plain));
  const md = ["..", "."].map(x => join(HERE, x, "METHODOLOGY.md")).find(existsSync), m = md ? readFileSync(md, "utf8").replace(/\s+/g, " ") : "";
  T("I-2 METHODOLOGY has its section, with the first year's rule and its size, and the look-back", /## Where a projection starts \(v6\.70\)/.test(m) && /\$82K/.test(m) && /\$23K/.test(m) && /stands for/.test(m) && !m.includes("{{"), md || "no METHODOLOGY.md here");
}

finished = true; console.log(`\nt133 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
