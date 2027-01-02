// t139 — v6.76: the Social Security cut reaches every projection and every tab. docs/SCOPE_D111_SS_CUT_EVERYWHERE.md, FK-1 to FK-5; D-111.
//   §A  by hand: each year's Social Security on the Withdrawal, Taxes and IRMAA tabs, a later cut, one in force already, one that never comes; with the limit on earnings; a survivor
//   §C  EXTINCTION, the twin: benefits cut to 75% from a plan's first year come to what the same plan reads with benefits three quarters the size, in every engine, to the digit
//   §F  EXTINCTION: every function that reads a benefit, and how often each applies the cut; what in the component keeps scheduled benefits
//   §G  with the cut off every engine is v6.75's to the bit; the declarations that changed
//   §H  the rendered app: H the switch, pressed; the line at the top; a year after the plan ends. K the Income tab by hand. U the figures "once everything has started".
//       W the twin again, on every tab. R what is recalculated when the switch changes
//   §I  the Field Manual and METHODOLOGY
//   §P  the built page in Chromium
// T139_SECTIONS is the negative controls' switch. usage: node t139_ss_cut.mjs v676   (the v6.75 leg pins the fault)
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "675";           // the prior build — spelled so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2027-01-01, D-111 — flips at v6.76]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T139_SECTIONS || process.env.T139_SECTIONS.split(",").includes(x));
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 900) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .01) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e, r0 = v => Math.round(v);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(139); Math.random = () => _src();   // before the app loads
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

const cutTo = (year, pct, f, G = g) => { G.setSSCut({ on: true, year, pct }); try { return f(); } finally { G.setSSCut({ on: false, year: 2033, pct: .78 }); } };
// The couple of t138 with nobody at work: A, born June 2, 1962, is paid $3,200 a month from June 2029; B, born March 2, 1966, $1,500 from March 2029
const TWO = (...f) => PAIR(PAY(0), WHEN(2027, 2027), ...f);
if (!DUMP) console.log(`\nt139 — the Social Security cut, on every tab (${VER})`);

if (ON("A")) {
  console.log("  A — by hand");
  const full = { A: { 2028: 0, 2029: 22400, 2030: 38400, 2032: 38400, 2033: 38400, 2034: 38400 }, B: { 2028: 0, 2029: 15000, 2030: 18000, 2032: 18000, 2033: 18000, 2034: 18000 } };
  const want = (o, y0, p) => Object.fromEntries(Object.entries(o).map(([y, v]) => [y, POST && +y >= y0 ? v * p : v]));
  const at = (y0, pct, p = TWO()) => cutTo(y0, pct, () => see(p)), d = at(2033, .78), noted = POST ? "" : " " + KD + " paid in full";
  T(`A-1 the Withdrawal tab pays 78% of both checks from 2033 and all of them before${noted}`, same(paid(d.D, "A"), want(full.A, 2033, .78)) && same(paid(d.D, "B"), want(full.B, 2033, .78)), cents(paid(d.D, "A")) + cents(paid(d.D, "B")));
  T(`A-2 so does the Taxes tab${noted}`, same(paid(d.B, "A"), want(full.A, 2033, .78)) && same(paid(d.B, "B"), want(full.B, 2033, .78)), cents(paid(d.B, "A")));
  const gap = d.C.filter(r => r.yr >= 2030 && r.yr <= 2040).map(r => r.magi - d.B.find(b => b.yr === r.yr).magi_y), off = see(TWO()), m = (x, y) => x.C.find(r => r.yr === y).magi;
  T(`A-3 and IRMAA's income is the Taxes tab's in every year from 2030 to 2040, lower than without the cut from 2033${POST ? "" : " " + KD + " it is the same with the cut as without"}`, gap.length === 11 && gap.every(v => near(v, 0, 1)) && (POST ? m(d, 2034) !== m(off, 2034) : m(d, 2034) === m(off, 2034)) && m(d, 2032) === m(off, 2032), J([gap.map(r0), m(d, 2034), m(off, 2034)]));
  const need = (x, y) => x.D.find(r => r.yr === y).drawNeeded, more = y => (need(d, y) - need(off, y)) / F(y);
  T(`A-4 what the plan no longer gets, savings pay: $${POST ? "1,034 a month more from 2033" : "0"}${noted}`, near(more(2032), 0) && [2033, 2034, 2040].every(y => near(more(y), POST ? (38400 + 18000) * .22 : 0, .05)), J([2032, 2033, 2034, 2040].map(more)));
  const now = at(2020, .5), late = at(3033, .78), whole = at(2030, 1);
  T(`A-5 a cut dated before the plan is in force from its first year${POST ? "" : " " + KD}`, same(paid(now.D, "A"), want(full.A, 2020, .5)), cents(paid(now.D, "A")));
  T("A-6 a cut dated after the plan ends, or one that pays 100%, changes no year on any of the three", J([late.D, late.B, late.C]) === J([off.D, off.B, off.C]) && J([whole.D, whole.B, whole.C]) === J([off.D, off.B, off.C]));
  // B at work on $60,000 and claiming at 63 (t138's couple), the cut from 2031: the same dollars held back come out of smaller checks
  const cut = y => y >= 2031 ? .78 : 1, h = hand({ ...BO, cut }), w = cutTo(2031, .78, () => see(PAIR())), h0 = hand(BO);
  T(`A-7 with the limit on earnings: 45 checks touched, not 41, and the check raised $467 at 67, not $422; the Withdrawal and Taxes tabs pay that, cut${POST ? "" : " " + KD + " they pay the uncut plan"}`, h.credit === 45 && h.raise === 467 && h0.credit === 41 && same(paid(w.D, "B"), POST ? h.out : h0.out) && same(paid(w.B, "B"), POST ? h.out : h0.out), J([cents(h.out), cents(paid(w.D, "B"))]));
  const s = cutTo(2033, .78, () => see(TWO(p => { p.lifeExpA = 73; }))), sv = (x, y) => paid(x, "A")[y] + paid(x, "B")[y];
  T(`A-8 a survivor keeps the larger check, and that one is cut: $${POST ? "29,952" : "38,400"} a year${noted}`, [2036, 2040].every(y => near(sv(s.D, y), POST ? 29952 : 38400) && near(sv(s.B, y), POST ? 29952 : 38400)), J([sv(s.D, 2036), sv(s.B, 2040)]));
  // a marketplace year after the cut: A 62 and B 60 when they stop, in 2027; A's check from 62 is $2,240 a month
  const MK = PAIR(BORN("1965-01-02", "1967-03-02"), WHEN(2027, 2027), PAY(0), CLAIM(SS(3200, 62), SS(2000, 67)), p => { p.acaBridge = { premium: 2200, size: 2, hold: false }; });
  const y29 = on => { const f = () => { load(MK, LIVE(5200)); return { ...g.acaYearsFor(2027, inp(2027)).find(v => v.yr === 2029), drawn: (v => v.ordDraw_y + v.capGains_y)(tabs(2027).B.find(v => v.yr === 2029)) }; }; return on ? cutTo(2029, .78, f) : f(); }, [c0, c1] = [y29(0), y29(1)], drop = (c0.counted - c1.counted) / F(2029), more9 = (c1.drawn - c0.drawn) / F(2029);
  T(`A-9 a marketplace year's income: $5,914 less Social Security, plus the pre-tax savings and gains drawn in its place${POST ? ", so a slightly larger credit" : " " + KD + " the same as without the cut"}`, POST ? more9 > 3000 && near(drop, 26880 * .22 - more9, .05) && c1.credit > c0.credit : c0.counted === c1.counted, J([drop, more9, c0.credit, c1.credit]));
  if (POST) {
    const S = (y, p) => cutTo(y, p, () => { load(TWO()); return [g.ssCutFrom(), g.steadyYear(), g.ssSteady(), g.ssCutSay()]; });
    T("A-10 the helpers: when it starts, the first year everything has started, the household's checks then, and the sentence", J(S(2033, .78)) === J([2033, 2033, 3666, "Your Social Security cut is on: from 2033 every check is paid at 78% (set on the SS tab)."]) && J(S(2020, .5).slice(0, 3)) === J([2027, 2029, 2350]) && J(S(3033, .78)) === J([null, 2029, 4700, "Your Social Security cut is set to start in 3033, after this plan ends, so it changes nothing."]) && J(S(2033, 1)) === J([null, 2029, 4700, ""]), J([S(2033, .78), S(2020, .5), S(3033, .78), S(2033, 1)]));
  }
}

const TW = [["a couple", TWO()], ["spending more than it lasts", TWO(), 11000], ["a spouse with no record, claiming at 67", TWO(CLAIM(0, { planned: 0, plannedAge: 67, tableByAge: {} }))], ["A dies at 73", TWO(p => { p.lifeExpA = 73; })], ["one person", TWO(p => { p.single = true; })],
  ["a marketplace plan", TWO(BORN("1965-01-02", "1966-03-02"), CLAIM(SS(3200, 62), SS(2000, 63)), p => { p.acaBridge = { premium: 2200, size: 2, hold: true }; }), 5200], ["in Colorado, with rent and a pension", TWO(p => { p.stateCode = "CO"; p.incomeSources.pension = { ...p.incomeSources.pension, amount: 900 }; }, ROWS(JOB(18000, { kind: "rental", type: "rental", owner: "joint", endYear: 2060 })))]];
const small = p => { const q = clone(p), k = b => { if (!b) return; b.planned = (b.planned || 0) * .75; for (const a of Object.keys(b.tableByAge || {})) b.tableByAge[a] *= .75; }; k(q.incomeSources.ssA); k(q.incomeSources.ssB); return q; };
if (ON("C")) {
  console.log("  C — EXTINCTION: the twin");
  const every = (p, a = 6700) => { const o = {}; for (const pre of ["bull", "bear"]) for (const c of [0, 70000]) { load(p, LIVE(a), g, pre); const q = { rothAmount: c, scenarioPreset: pre }, t = tabs(2027, q), k = ` ${pre} ${c}`, S = g.mcIncomeTaxSchedule(2027, inp(2027, q));
      o["withdrawal" + k] = t.D; o["taxes" + k] = t.B; o["irmaa" + k] = t.C; o["roth table" + k] = g.rothYearTable(inp(2027, q)); o["marketplace" + k] = g.acaYearsFor(2027, inp(2027, q)); o["the Monte Carlo's tax" + k] = S; o["what breaks' tax" + k] = g.whatBreaksAnnualTax(2027, 2052, inp(2027, q));
      _src = mulberry(5); o["six years" + k] = g.runMonteCarlo(2027, 120, { taxSchedule: S }); o["thirty" + k] = g.runExtendedMC(2027, 30, 120, { mortality: true, ltcShocks: true, rng: mulberry(6), taxSchedule: S }); }
    load(p, LIVE(a)); o["roth comparison"] = g.runRothStrategies(planP({ taxableGainFrac: .3 }), MENU); return o; };
  const diff = (x, y, at = "") => { if (typeof x === "number" && typeof y === "number") return x === y || (Number.isNaN(x) && Number.isNaN(y)) || Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(x)) ? null : `${at} ${x} ≠ ${y}`; if (!x || !y || typeof x !== "object" || typeof y !== "object") return x === y ? null : `${at} ${x} ≠ ${y}`; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { const d = diff(x[k], y[k], at + "." + k); if (d) return d; } return null; };
  const off = {}, n = {}; for (const [nm, p, a] of TW) { const x = cutTo(2027, .75, () => every(p, a)), y = every(small(p), a); for (const k of Object.keys(x)) { const e = k.replace(/ (bull|bear) \d+$/, ""); n[e] = (n[e] || 0) + 1; const d = diff(x[k], y[k]); if (d) (off[e] = off[e] || []).push(`${nm}, ${k}: ${d}`); } }
  const wrong = Object.keys(off).sort(), OLD = ["irmaa", "marketplace", "roth table", "six years", "taxes", "the Monte Carlo's tax", "thirty", "what breaks' tax", "withdrawal"];
  T(`C-1 [EXTINCTION] a 75% cut from the first year is the plan with benefits three quarters the size, in ${Object.values(n).reduce((a, b) => a + b, 0)} results of ${Object.keys(n).length} kinds on ${TW.length} plans${POST ? "" : " " + KD + " only the Roth comparison is, and that on some"}`, POST ? !wrong.length && Object.keys(n).length === 10 : OLD.every(k => wrong.includes(k)), J(POST ? Object.values(off).flat().slice(0, 4) : wrong));
}

const AST = s => { const { Parser } = require("acorn"); return Parser.extend(require("acorn-jsx")()).parse(s, { ecmaVersion: 2022, sourceType: "module" }); };
if (ON("F") && POST) {
  console.log("  F — EXTINCTION: who reads a benefit");
  // per top-level function, and inside the component per tab: [benefits read, the cut applied (ssDepletionFactor, ssSteady), the limit worked out from cut checks, and from scheduled ones]
  const got = {}, KIND = { getSSA: 0, getSSB: 0, ssDepletionFactor: 1, ssSteady: 1, ssLimitCut: 2, ssLimitFor: 3 };
  const walk = (x, k) => { if (!x || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(v => walk(v, k)); let here = k;
    if (k.startsWith("DangerCloseMain") && x.type === "LogicalExpression" && x.operator === "&&") { let l = x; while (l.type === "LogicalExpression") l = l.left; if (l.type === "BinaryExpression" && l.left.name === "activeTab") here = "DangerCloseMain " + l.right.value; }
    if (x.type === "CallExpression" && KIND[x.callee.name] != null) (got[here] = got[here] || [0, 0, 0, 0])[KIND[x.callee.name]]++;
    for (const q of Object.keys(x)) if (!["loc", "start", "end"].includes(q)) walk(x[q], here); };
  for (const st of AST(SRC).body) { const d = st.declaration || st; walk(st, (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || d.type); }
  const WANT = F1WANT(), sortd = o => J(Object.entries(o).sort());
  T(`F-1 [EXTINCTION] every reader of a Social Security benefit is one of these ${Object.keys(WANT).length}, and how often each makes the cut is known`, sortd(got) === sortd(WANT), J(got));
  const bare = Object.entries(got).filter(([, [r, c]]) => r && !c).map(([k]) => k).sort();
  T("F-2 …and those that read one without making the cut are the spousal rule, the limit's own (told which share is paid), My Data, and the Roth tab's inputs, whose engine makes it", J(bare) === J(["DangerCloseMain roth", "MyDataEditor", "spousalTopUp", "ssLimitFor"]), J(bare));
  T("F-3 no text in the app or the Field Manual still says a tab keeps scheduled benefits under the cut, outside the notes of older releases", !/keep(s)? (full )?scheduled benefits|scheduled amount even|Social Security at its scheduled amount/.test(SRC.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n").replace(/\/\/ .*$/gm, "").replace(/before, about half of these kept scheduled benefits/, "")), (SRC.match(/.{60}keeps? (full )?scheduled benefits.{40}/g) || []).join(" | "));
}
function F1WANT() { return { ssSteady: [2, 1, 0, 0], runMonteCarlo: [4, 4, 1, 0], runExtendedMC: [4, 3, 1, 0], runRothStrategies: [0, 2, 0, 0], computeIrmaaPlan: [2, 2, 1, 0], computeWithdrawalPlan: [2, 2, 1, 0], computeTaxPlan: [2, 2, 1, 0], DangerCloseMain: [4, 1, 1, 0], "DangerCloseMain income": [3, 1, 1, 0], "DangerCloseMain ss": [5, 5, 2, 1],
  "DangerCloseMain grade": [0, 1, 0, 0], "DangerCloseMain ranking": [0, 1, 0, 0], "DangerCloseMain roth": [4, 0, 3, 0], "DangerCloseMain taxes": [0, 1, 1, 0], "DangerCloseMain dashboard": [0, 2, 0, 0], "DangerCloseMain montecarlo": [0, 0, 1, 0], "DangerCloseMain backtest": [2, 2, 1, 0], "DangerCloseMain whatbreaks": [2, 1, 1, 0], "DangerCloseMain survivor": [2, 1, 0, 0], "DangerCloseMain stress": [2, 1, 1, 0],
  spousalTopUp: [2, 0, 0, 0], ssLimitFor: [2, 0, 0, 0], ssLimitCut: [0, 0, 0, 1], ssRaiseOwn: [0, 0, 1, 0], ssRaiseSteady: [0, 0, 1, 0], ssRaiseYear: [0, 0, 1, 0], ssLimitSay: [0, 0, 1, 0], MyDataEditor: [2, 0, 0, 0] }; }

if (ON("G") && POST) {
  console.log("  G — nothing moves with the cut off");
  if (!existsSync(join(HERE, `app_${C_PRIOR}.jsx`))) console.log("    (G skipped: no prior build in this folder)");
  else {
    const h = await engine(C_PRIOR), bad = [], HH = [["the example", P0], ["one person", withP(p => { p.single = true; })], ["B at work, claiming at 63", PAIR()], ...TW.map(([n, p]) => [n, p])];
    for (const k of Object.keys(fx.HOUSEHOLDS)) { load(P0); HH.push([k, fx.build(g, k)]); }
    const engines = G => { const R = G.PLAN_TIMELINE().targetRetireYear, o = {}; for (const pre of ["bull", "bear"]) { G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); const q = { rothAmount: 70000, scenarioPreset: pre }; o["tabs " + pre] = [tabs(R, q, G), G.mcIncomeTaxSchedule(R, inp(R, q)), G.whatBreaksAnnualTax(R, R + 25, inp(R)), G.rothYearTable(inp(R, q)), G.acaYearsFor(R, inp(R))]; }
      o.roth = G.runRothStrategies(planP({}, G), MENU); _src = mulberry(20270101); o.six = G.runMonteCarlo(R, 120, {}); o.thirty = G.runExtendedMC(R, 30, 120, { ltcShocks: true, mortality: true, rng: mulberry(3) }); o.steady = [G.allChecksYear(), G.ssLimitSay(R), G.ssRaiseSteady(R)]; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, J(v)])); };
    for (const [nm, p] of HH) for (const cut of [null, { on: true, year: 3033, pct: .78 }]) { const r = [h, g].map(G => { load(p, X0, G); if (cut) G.setSSCut(cut); const o = engines(G); G.setSSCut({ on: false, year: 2033, pct: .78 }); return o; }), d = Object.keys(r[0]).filter(k => r[0][k] !== r[1][k]); if (d.length) bad.push(`${nm}${cut ? ", 3033" : ""}: ${d}`); }
    T(`G-1 every engine reads v6.75's figures to the bit on ${HH.length} plans with the cut off, and with one that starts after the plan`, !bad.length && HH.length > 25, bad.join(" | "));
    load(TWO(), LIVE(6700), h); load(TWO(), LIVE(6700)); const mc = [h, g].map(G => { const S = { taxSchedule: G.mcIncomeTaxSchedule(2027, inp(2027)) }; return cutTo(2033, .78, () => J([G.runExtendedMC(2027, 30, 120, { ...S, mortality: true, ltcShocks: true, rng: mulberry(4) }), (_src = mulberry(9), G.runMonteCarlo(2027, 120, S))]), G); });
    T("G-2 the Monte Carlos themselves made the cut already: given the same tax they read v6.75's with it on", mc[0] === mc[1]);
    const clean = x => Array.isArray(x) ? x.map(clean) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : clean(v)])) : typeof x === "string" ? x.replace(/v6\.(75|76)\b/g, "v6.xx") : x;
    const tops = s => { const m = new Map(); for (const st of AST(s).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; while (m.has(k)) k += "'"; m.set(k, J(clean(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort(), NEW = ["ssCutFrom", "ssCutPct", "ssCutSay", "ssSteady", "steadyYear"], CHANGED = ["DOCS_HTML", "DangerCloseMain", "computeIrmaaPlan", "computeTaxPlan", "computeWithdrawalPlan", "ssLimitSay", "ssRaiseOwn", "ssRaiseSteady", "ssRaiseYear"];
    T(`G-3 of ${A.size} top-level declarations ${NEW.length} are new and ${CHANGED.length} changed`, J(moved) === J([...NEW, ...CHANGED].sort()) && NEW.every(k => !B.has(k)) && CHANGED.every(k => B.has(k)), J(moved));
  }
}

if (["H", "K", "U", "W", "R"].some(ON)) {
  console.log("  H — the rendered app");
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
  const mount = async () => { await unmount(); _src = mulberry(20270102); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = LIVE(6700)) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); await mount(); };
  const QA = s => [...BD().querySelectorAll(s)], btn = re => QA("button").find(b => re.test(b.textContent || "")), say = s => QA(s).map(e => e.textContent.replace(/\s+/g, " ").trim());
  const text = (e = BD()) => { const w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
  const tabNames = () => QA("button.tab").map(b => b.textContent.trim().toLowerCase());
  const tab = async n => { if (!tabNames().includes(n)) await click(btn(/SHOW ALL TABS/)); await click(QA("button.tab").find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); return text(); };
  const settle = async n => { let a = await tab(n), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  const CUTKEY = K.ssCut, openCut = async (p, cut, x = LIVE(6700)) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); if (cut) window.localStorage.setItem(PX + CUTKEY, J(cut)); await mount(); await flush(300); };
  const C33 = { on: true, year: 2033, pct: 78 }, CAR = [...LIVE(6700), { cat: "Loans", label: "Car Payment", amount: 400, freq: "monthly", start: "2024-05", end: "2034-04", deductible: false, phase: "post" }], grab = (t, re) => (t.match(re) || [""])[0], chip = () => say("[data-dc-ss-cut-head]");
  const cards = t => [...t.matchAll(/PHASE — (.+?)((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}(?: – \w{3} \d{4}| onward))/g)].map((m, i, a) => { const s = t.slice(m.index, a[i + 1] ? a[i + 1].index : m.index + 900), v = (s.match(/INCOME \$([\d,]+)/) || [])[1]; return [m[1], m[2], v ? +v.replace(/,/g, "") : null]; });
  if (ON("H") && POST) {
    await openCut(TWO(), null); await tab("ss"); const before = [chip().length, QA("[data-dc-ss-cut]").length];
    await click(btn(/2033 → 78% — OASI fund alone/)); await flush(700); const on = [chip(), say('[data-dc-ss-cut="ss"]')], stored = window.localStorage.getItem(PX + CUTKEY), said = text();
    T("H-1 pressing the switch: the line at the top says it, the draw table says what it counts, and nothing said it before", J(before) === "[0,0]" && J(on[0]) === J(["│ SS cut: 78% from 2033"]) && on[1].length === 1 && /^Your Social Security cut is on: from 2033 every check is paid at 78% \(set on the SS tab\)\. The draws, the gain and the shortfall here count it;/.test(on[1][0]) && J(JSON.parse(stored)) === J(C33), J([before, on, stored]));
    T("H-2 the card: what it does to each check, and where to see it", /Ann: \$3,200 → \$2,496\/mo/.test(said) && /Bo: \$1,500 → \$1,170\/mo/.test(said) && /household: \$4,700 → \$3,666\/mo/.test(said) && /Where to see it: the Income tab has a card that starts with the cut/.test(said) && !/It changes nothing/.test(said), grab(said, /WHAT THIS SCENARIO.{0,500}/));
    const seen = {}; for (const n of ["income", "withdrawal", "roth", "taxes", "irmaa", "backtest", "what breaks", "survivor"]) { await tab(n); seen[n] = say("[data-dc-ss-cut]").concat(chip()); }
    T("H-3 eight more tabs say it under their heading, and the top line is on each", Object.values(seen).every(v => v.length === 2 && v[0] === "Your Social Security cut is on: from 2033 every check is paid at 78% (set on the SS tab)." && /78% from 2033/.test(v[1])), J(seen));
    await openCut(TWO(), { on: true, year: 3033, pct: 78 }); const t = await tab("ss"), l = chip().length, inc = await tab("income");
    T("H-4 [FK-5] 3033 typed for 2033: the card says it changes nothing in this plan, the top line stays quiet, and the Income tab has no cut in it but the note", /It changes nothing in this plan: 3033 is after the last year it covers\./.test(t) && l === 0 && !/SS AT|cut starts|Social Security cut \(/.test(inc) && say('[data-dc-ss-cut="income"]')[0] === "Your Social Security cut is set to start in 3033, after this plan ends, so it changes nothing.", J([l, say('[data-dc-ss-cut="income"]')]));
    await openCut(TWO(), C33); await tab("ask ai"); const ai = text();
    T("H-5 Ask AI is told: the year, the share, the household's checks then, and that it is the user's choice", /Social Security cut scenario ON \(the user's choice, not a forecast\): from 2033 every check is paid at 78%, so Social Security once everything has started is \$3,666\/mo, not the full amounts above; every projection counts it\./.test(ai), grab(ai, /Social Security cut.{0,200}/));
    await tab("ss"); const row = say("[data-dc-ss-cut]").length, tx = text(), yr = y => { const m = tx.match(new RegExp(`${y}\\$(\\d+)K\\$(\\d+)K[—+−$\\dK]*\\$([\\d,]+)\\$([\\d,]+)`)); return m ? [m[1], m[3], m[4]] : null; };
    T("H-6 that tab's draw table pays the cut, its claim cards do not", row === 1 && yr(2032) && yr(2034) && yr(2032)[1] === "3,200" && yr(2034)[1] === "2,496" && /COMBINED INCOME \(ALL SS\)|Combined income \(all SS\)/i.test(tx) && /\$4,700/.test(tx), J([yr(2032), yr(2034)]));
  }
  if (ON("K")) {
    await openCut(TWO(), C33, CAR); let t = await settle("income"), c = cards(t); const pen = y => { load(TWO()); return g.pensionTodayAt(y); }, P33 = pen(2033), P34 = pen(2034), P29 = pen(2029);
    T(`K-1 Income: the cards${POST ? ": all of both checks to the end of 2032, and a card from January 2033 at 78%" : " " + KD + " pay both checks in full for good, and no card starts in 2033"}`, POST ? J(c.slice(-2).map(x => x.slice(0, 2))) === J([["ALL INCOME ACTIVE", "Mar 2031 – Dec 2032"], ["ALL INCOME ACTIVE — SS AT 78%", "Jan 2033 onward"]]) && c[c.length - 1][2] === 3666 + P33 && c[c.length - 2][2] === 4700 + pen(2031) : !/2033/.test(J(c)) && c[c.length - 1][2] === 4700 + pen(2031), J([c, P33]));
    T(`K-2 the list: ${POST ? "both checks as planned, a row that takes $1,034 off, and a total that adds up" : KD + " a total of both checks in full"}`, POST ? /Social Security cut \(78% of each check paid\)From Jan 2033: your scenario on the SS tab−\$1,034\/mo/.test(t) && t.includes(`TOTAL (all flowing, after the cut, today's dollars)$${(3666 + P33).toLocaleString()}/mo`) : t.includes("TOTAL (all flowing, today's dollars)$") && !/Social Security cut/.test(grab(t, /FIXED INCOME SOURCES.{0,600}/i)), grab(t, /TOTAL \(all.{0,80}/));
    if (POST) {
      const ev = grab(t, /Jan 2033Social Security cut starts.{0,90}/), sh = 7100 - 3666 - P33, sp = 6700 - 3666 - P34;
      T("K-3 the timeline, the steady state and the draw after the car is paid, all with the cut", ev.startsWith("Jan 2033Social Security cut starts78% of every check is paid: $1,034/mo less (your scenario on the SS tab)") && t.includes(`-$${sh.toLocaleString()}`) && t.includes(`-$${sp.toLocaleString()}`) && /and your Social Security cut has started \(Jan 2033\+\)/.test(t) && P29 > 0, J([ev, sh, sp, grab(t, /KEY INCOME METRICS.{0,420}/i)]));
      // A claims at 70, in June 2032; the cut starts in 2030, inside the wait, when only B's check is flowing
      await openCut(TWO(CLAIM(SS(3200, 70))), { on: true, year: 2030, pct: 78 }, LIVE(6700)); t = await settle("income"); c = cards(t); const gap = grab(t, /\$[\d,]+\/mo × 26 months.{0,140}/), b = [6700 - 1500, 6700 - 1170].map(v => `$${(v - (+J(P0.incomeSources.pension.amount) || 0)).toLocaleString()}/mo`);
      T("K-4 a cut inside the wait for A's check: B's smaller check from that month, named in the gap's own line", /months from the Social Security cut/.test(gap) && gap.startsWith("$") && c.some(x => /SS AT 78%/.test(x[0]) && x[1].startsWith("Jan 2030")), J([gap, b, c]));
      await openCut(TWO(CLAIM(SS(3200, 70), SS(2000, 70))), { on: true, year: 2030, pct: 78 }); t = await settle("income"); c = cards(t);
      T("K-5 before anyone claims, the cut starts no card of its own; each claim's line says what is paid of it", !c.some(x => x[1].startsWith("Jan 2030")) && c.filter(x => /SS AT 78%/.test(x[0])).length === 2 && (t.match(/78% of it is paid, under your cut scenario/g) || []).length === 2, J(c));
      await openCut(TWO(), { on: true, year: 2036, pct: 78 }, CAR); t = await settle("income");
      T("K-6 a cut after the car is paid off: the draw after the payments end is dated when the cut starts, not two years before it", /\/mo shortfall × 12, from Jan 2036/.test(t) && !/from May 2034/.test(t), grab(t, /DRAW AFTER.{0,120}/i));
    }
  }
  if (ON("U")) {
    const P31 = (load(TWO()), g.pensionTodayAt(2031)), P33 = g.pensionTodayAt(2033), v = {}; await openCut(TWO(), C33); await flush(2500);
    for (const n of ["grade", "ranking", "dashboard", "backtest", "survivor", "stress"]) v[n] = await settle(n);
    const usd = x => `$${x.toLocaleString()}`, a = 3666 + P33;
    T(`U-1 Grade and Ranking: the checks once the cut has started${POST ? "" : " " + KD + " in full"}`, POST ? v.grade.includes(`Social Security and the pension: ${usd(a)}/mo in today's dollars`) && /and your cut to 78% has started/.test(v.grade) && v.ranking.includes(`${usd(a)}/mo in today's dollars, with your Social Security cut, covers`) : /pension: \$5,0\d\d\/mo/.test(v.grade) && /\$5,0\d\d\/mo in today's dollars covers/.test(v.ranking), J([a, grab(v.grade, /Social Security and the pension:.{0,140}/), grab(v.ranking, /\$[\d,]+\/mo in today's dollars.{0,60}/)]));
    if (POST) {
      T("U-2 the Dashboard gives the floor and the draw the cut leaves, and it is the Income tab's figure", say('[data-dc-ss-cut="dashboard"]')[0] === undefined && v.dashboard.includes(`⚠ From 2033 your Social Security cut pays every check at 78%: that floor becomes ${usd(a)}/mo and the draw ${usd(6700 - a)}/mo. The success rate above already counts it.`), grab(v.dashboard, /⚠ From 2033.{0,200}/));
      T("U-3 Backtest's line says its figure is after the cut", !/Why the survival rate is high/.test(v.backtest) || /in today's dollars once both SS checks flow, after your Social Security cut\)/.test(v.backtest), grab(v.backtest, /Why the survival.{0,200}/));
      const sv = say("[data-dc-ss-cut-case]");
      await tab("survivor"); const s2 = say("[data-dc-ss-cut-case]"), P50 = g.pensionTodayAt(2050);
      T("U-4 Survivor: a death after the cut is worked out on cut checks; one before it says what is left once it starts", s2.length === 2 && s2.some(x => /^Every check here is at 78%, your Social Security cut\.$/.test(x)) && s2.some(x => x === `From 2033 your Social Security cut pays 78% of the check: ${/Bo/.test(x) ? "Bo" : "Ann"}'s monthly income, pension included, is then ${usd(2496 + P33)}.`) && /Household drops from \$3,666\/mo \(both checks\) to \$2,496\/mo/.test(v.survivor), J([sv, s2, grab(v.survivor, /Household drops.{0,120}/), P50]));
      T("U-5 Stress: the survivor's income after an early death uses the check as it is paid that year", /Social Security \$2,496\/mo .{0,160}at 78% under your cut scenario|Social Security \$3,200\/mo .{0,200}the run cuts Social Security to 78% from 2033 \(your cut scenario\)/.test(v.stress), grab(v.stress, /income after .{0,330}/));
    }
  }
  if (ON("W")) {
    // the twin of §C on the page: what names the cut is taken out, and the rest must be word for word
    const say2 = e => { const c = e.cloneNode ? null : null, w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { let p = n.parentNode, skip = false; for (let q = p; q && q.getAttribute; q = q.parentNode) if (q.nodeName === "STYLE" || q.nodeName === "SCRIPT" || q.hasAttribute("data-dc-ss-cut") || q.hasAttribute("data-dc-ss-cut-head") || q.hasAttribute("data-dc-ss-cut-case")) { skip = true; break; } if (!skip) s += n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
    const mask = s => s.replace(/, at 75%\)/g, ")").replace(/, with Social Security at 75% under your cut scenario/g, "").replace(/ and your cut to 75% has started/g, "").replace(/, with your Social Security cut,/g, "").replace(/, after your Social Security cut\)/g, ")");
    const SKIP = /^(docs|skins|verify|events|ask ai|command|ss|my data|income)$/, all = async (p, cut) => { const o = {}; await openCut(p, cut, CAR); await flush(2500); if (tabNames().length < 20) await click(btn(/SHOW ALL TABS/)); for (const n of tabNames()) if (!SKIP.test(n)) { _src = mulberry(77); await settle(n); o[n] = mask(say2(BD())); } await settle("income"); o["income's cards"] = J(cards(text()).map(c => [c[0].replace(/ — SS AT 75%/, ""), c[1], c[2]])); return o; };
    const X = await all(TWO(), { on: true, year: 2027, pct: 75 }), Y = await all(small(TWO()), null), MC = /\d+(\.\d+)?%|\$[\d.,]+[MK]?|−?\d[\d.,]*/g, off = Object.keys(X).filter(n => (["monte carlo", "stress", "trajectory", "guardrails", "dashboard"].includes(n) ? x => x.replace(MC, "#") : x => x)(X[n]) !== (["monte carlo", "stress", "trajectory", "guardrails", "dashboard"].includes(n) ? x => x.replace(MC, "#") : x => x)(Y[n]));
    const first = n => { const a = X[n], b = Y[n]; let i = 0; while (i < a.length && a[i] === b[i]) i++; return `${n}: …${a.slice(Math.max(0, i - 50), i + 70)} ≠ ${b.slice(Math.max(0, i - 10), i + 70)}`; };
    T(`W-1 [EXTINCTION] the twin on the page: ${Object.keys(X).length} tabs read alike but for the words that name the cut${POST ? "" : " " + KD + ": Withdrawal, Taxes, IRMAA, Backtest, What Breaks, Survivor, Grade, Ranking and Income's cards do not"}`, POST ? !off.length && Object.keys(X).length >= 17 : ["withdrawal", "taxes", "irmaa", "backtest", "what breaks", "survivor", "grade", "ranking", "income's cards"].every(n => off.includes(n)), POST ? off.slice(0, 3).map(first).join(" | ") : J(off));
  }
  if (ON("R") && POST) {
    await openCut(TWO(BORN("1965-01-02", "1966-03-02"), CLAIM(SS(3200, 62), SS(2000, 63)), p => { p.acaBridge = { premium: 2200, size: 2, hold: false }; }), null, LIVE(5200)); const read = async () => { await tab("roth"); await flush(400); return text(); }, a = await read();
    await tab("ss"); await type(QA("input").find(x => x.type === "number" && x.max === "2060"), "2028"); await flush(900); const b = await read(), rows = t => grab(t, /MARKETPLACE YEARS.{0,900}/i);
    await openCut(TWO(BORN("1965-01-02", "1966-03-02"), CLAIM(SS(3200, 62), SS(2000, 63)), p => { p.acaBridge = { premium: 2200, size: 2, hold: false }; }), { on: true, year: 2028, pct: 78 }, LIVE(5200)); const c = await read();
    T("R-1 after the cut is switched on, the Roth tab's marketplace years are what a fresh page shows, and not what they were", rows(a).length > 200 && rows(a) !== rows(b) && rows(b) === rows(c), J([rows(a).slice(0, 260), rows(b).slice(0, 260), rows(c).slice(0, 260)]));
  }
  await unmount();
}

if (ON("I") && POST) {
  console.log("  I — the documents");
  const DOCS = SRC.split("\n").find(l => l.startsWith("const DOCS_HTML")), MD = ["..", "../..", "."].map(d => join(HERE, d, "METHODOLOGY.md")).filter(existsSync).map(f => readFileSync(f, "utf8"))[0] || "";
  T("I-1 the Field Manual: the note for v6.76, the tab's own entry and the question on planning for a cut", DOCS.indexOf("The Social Security cut, on every tab (v6.76).") > 0 && DOCS.indexOf("The Social Security cut, on every tab (v6.76).") < DOCS.indexOf("limit on earnings (v6.75).") && DOCS.includes("turn it on and every projection pays the smaller checks from that year") && DOCS.includes("every tab that pays Social Security recomputes with the smaller checks"));
  T("I-2 METHODOLOGY has its section, and its older statements point to it", /## .*The Social Security cut, in every projection \(v6\.76\)/.test(MD) && (MD.match(/from v6\.76/g) || []).length >= 2, (MD.match(/^#+ .*v6\.76.*$/gm) || []).join(" | "));
}

if (ON("P") && POST) {
  const PAGE = [join(HERE, "..", "index.html")].filter(existsSync).filter(f => readFileSync(f, "utf8").includes("DANGER CLOSE v" + VER.replace(/^v(\d)/, "$1.")))[0];
  if (!PAGE) console.log("    (P skipped: the folder's page is another build)");
  else {
    console.log("  P — the built page");
    const r = spawnSync("python3", [join(HERE, "tools", "ss_cut_page.py"), PAGE], { encoding: "utf8", timeout: 900000 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
    const w = Object.entries((o && o.at) || {});
    T("P-1 the page is this version's, with no error on any tab at 1280, 390, 360 and 320 pixels", !!o && new RegExp(`DANGER CLOSE v6\\.${VER.slice(2)}`).test(o.footer || "") && w.length === 4 && w.every(([, x]) => x.tabs > 22 && !x.errors.length), J(o).slice(0, 600));
    T("P-2 no tab scrolls sideways, and the line at the top, each tab's note and each survivor case's line are inside the screen", w.length === 4 && w.every(([, x]) => !x.sideways.length && !x.outside.length && x.lines > 34 && x.lines === w[0][1].lines), J(w.map(([k, x]) => [k, x.lines, x.sideways, x.outside])));
  }
}
finished = true;
console.log(`\nt139 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
