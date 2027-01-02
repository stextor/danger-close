// t122 — v6.59: expense dates the engines can match (D-86) and the asset mix of a plan with no holdings (D-87). docs/SCOPE_D86_D87.md
//   §A  D-86: every odd date loads as its plain twin — the rows equal, so every engine is; what is said; what is left alone
//   §B  EXTINCTION: after any load every readable expense date is a real year and month, and the shares sum to 1 when a plan holds money
//   §C  D-87: plans with no holdings, against twins with one $0 holding, by account type and engine; old plans with no lists
//   §D  the mix entered in My Data: each engine reads it, a typed 60/40 is the assumed plan to the bit, damaged entries
//   §E  nothing else moved: plans with holdings bit for bit; every other declaration the same program as v6.58's
//   §F  the copy
//   §G  the pages: typed dates, a no-holdings plan on every tab, the entry through a save, a reload and a backup
// The v6.58 leg pins the defects. usage: node t122_no_holdings.mjs v659
import { existsSync, readFileSync } from "fs";
import { createRequire } from "module";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v659", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "658";           // §E's prior leg — spelled so the registrar cannot widen it
const KD = id => `[KNOWN DEFECT 2026-12-24, ${id} — flips at v6.59]`;
const ON = x => !process.env.T122_SECTIONS || process.env.T122_SECTIONS.split(",").includes(x);   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + d : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(122); Math.random = () => _src();   // installed BEFORE the app loads: d3 captures Math.random at load
const seed = () => { _src = mulberry(20261224); };
const g = (await import(`./app_${VER}.mjs`)).__g, P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (G, p, x = X0) => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x) }); return G.PORTFOLIO(); };
const withP = f => { const p = clone(P0); f(p); return p; };
const ry = G => G.PLAN_TIMELINE().targetRetireYear, wplan = (G, roth = 70000, sc = "base") => G.computeWithdrawalPlan({ retireYear: ry(G), rothAmount: roth, scenarioPreset: sc }), end = G => Math.round(wplan(G).schedule.at(-1).portfolioTotal);
const shares = P => [1, 2, 3, 4].map(k => P.bucketActuals[k] || 0), sum = a => a.reduce((t, x) => t + x, 0);
// every engine, seeded, as one string
let FULL = true;   // the stress tests take over a second, so only some plans run them
const engines = G => { const o = [wplan(G).schedule, wplan(G, 0, "bear").schedule]; seed(); o.push(G.runMonteCarlo(ry(G), 60, {})); seed(); o.push(G.runExtendedMC(ry(G), 30, 60, {})); if (FULL) { seed(); o.push(G.runStressTests(ry(G), {})); } return J(o); };
console.log(`\nt122 — expense dates, and a plan with no holdings (${VER})`);

const row = (start, e, freq = "once") => [...X0, { cat: "Other", label: "Cart", amount: freq === "once" ? 100000 : 2000, freq, start, end: e, deductible: false }];
// [start, end, freq, plain start, plain end, notices]
const DATES = [["2032.5-06", "2032.5-06", "once", "2032-06", "2032-06", 1], ["2032-6", "2032-6", "once", "2032-06", "2032-06", 1], ["2032", "2032", "once", "2032-06", "2032-06", 1], ["2032-", "2032-", "once", "2032-06", "2032-06", 1],
  [" 2032-06", " 2032-06", "once", "2032-06", "2032-06", 1], ["2032-13", "2032-13", "once", "2032-06", "2032-06", 1], ["2032-00", "2032-00", "once", "2032-06", "2032-06", 1], ["2032.999-11", "2032.999-11", "once", "2032-11", "2032-11", 1], ["2032-6-15", "2032-6-15", "once", "2032-06", "2032-06", 1],
  ["2032.5-04", "2040-12", "monthly", "2032-04", "2040-12", 1], ["2032-4", "2040-12", "monthly", "2032-04", "2040-12", 1], ["2032", "2040", "monthly", "2032-01", "2040-12", 2], ["2032-04", "2040-9", "monthly", "2032-04", "2040-09", 1], ["2032-04", "2040.5-09", "monthly", "2032-04", "2040-09", 1], ["2032-00", "2040-13", "monthly", "2032-01", "2040-12", 2]];
if (ON("A")) {
  console.log("  A — expense dates");
  if (POST) {
    for (const [s, e, f, s2, e2, n] of DATES) { FULL = s === "2032.5-06";
      const P = load(g, P0, row(s, e, f)), a = clone(g.EXPENSES()), adj = P._importAdjusted || [], ea = engines(g); load(g, P0, row(s2, e2, f)); const b = clone(g.EXPENSES()), eb = engines(g);
      T(`A-1 ${f} ${J(s)} to ${J(e)} loads as ${s2} to ${e2}, and every engine is its twin's`, J(a) === J(b) && ea === eb, J(a.at(-1)));
      T(`A-2 …${n} line(s) say so`, adj.length === n && adj.every(m => /^Expense "Cart"(, start|, end)?: .* → \d{4}-\d\d$/.test(m)), J(adj));
      T("A-3 …and the twin is not announced", !g.PORTFOLIO()._importAdjusted);
    }
    const no = (load(g, P0), end(g));
    const every = () => { const o = []; for (let y = 2025; y < 2062; y++) for (let m = 1; m < 13; m++) { const d = `${y}-${String(m).padStart(2, "0")}`; o.push(g.getMonthlyExpense(d) + g.getOneTimeExpenses(d)); } return J(o); }; load(g, P0); const none = every();
    for (const [s, e, f] of [["32-06", "32-06", "once"], ["next year", "x", "once"], ["32-04", "2040-12", "monthly"], ["202-04", "2040-12", "monthly"], ["12-04", "2040-12", "monthly"], ["20320-04", "2040-12", "monthly"], ["06/2032", "2040-12", "monthly"], ["12032-06", "12032-06", "once"]]) {
      const P = load(g, P0, row(s, e, f)), r = clone(g.EXPENSES().at(-1)), m = (P._importAdjusted || [])[0] || "", ev = every(), en = end(g);
      T(`A-4 ${f} ${J(s)}: no four-digit year — kept, charged in no month of any year, and one line says NOT being charged and what a save will do`, r.start === "? " + s && en === no && ev === none && (P._importAdjusted || []).length === 1 && m.startsWith(`Expense "Cart": its start (${J(s)}) has no four-digit year, so it is NOT being charged. Enter the year below`) && m.endsWith(f === "once" ? "puts it in your retirement year" : "starts it this year"), J([r, m, en, no]));
      const Q = load(g, P0, clone(g.EXPENSES())); T("A-4b …and the same after a second load", J(g.EXPENSES().at(-1)) === J(r) && (Q._importAdjusted || [])[0] === m, J(g.EXPENSES().at(-1)));
    }
    const yr = new Date().getFullYear(); load(g, P0, row(`${yr}-01`, "2040-12", "monthly")); const fromNow = every();
    for (const b of ["", null, "  "]) { const P = load(g, P0, row(b, "2040-12", "monthly")); T(`A-10 a monthly row with no start (${J(b)}) starts this year, as My Data saves it, and one line says so`, every() === fromNow && J(P._importAdjusted) === J([`Expense "Cart": its start is blank, so it starts this year, ${yr}-01`]), J(P._importAdjusted)); }
    load(g, withP(p => { p.lifeExpA = 95.5; p.lifeExpB = 80; }), row("2032-04", "", "monthly")); T("A-11 a fractional life expectancy gives a whole horizon year", /^20\d\d-12$/.test(g.EXPENSES().at(-1).end), g.EXPENSES().at(-1).end);
    const P5 = load(g, P0, row("2032-04", "", "monthly")), t = g.PLAN_TIMELINE(), hz = Math.max(t.dobA.year + t.lifeExpA, t.dobB.year + t.lifeExpB), e5 = end(g), r5 = g.EXPENSES().at(-1).end; load(g, P0, row("2032-04", `${hz}-12`, "monthly"));
    T("A-5 a monthly row with no end runs to the plan's horizon, and one line says so", r5 === `${hz}-12` && e5 === end(g) && (P5._importAdjusted || []).length === 1 && P5._importAdjusted[0].endsWith(`so it runs to the end of the plan, ${hz}`), J([r5, P5._importAdjusted]));
    const plain = [...row("2032-06-15", "2032-06-15"), { cat: "Other", label: "M", amount: 5, freq: "monthly", start: "2031-02-28", end: "2033-04-01" }], keep = clone(plain); load(g, P0, plain);
    T("A-6 a plain date is untouched and unannounced, a day kept", J(g.EXPENSES().slice(-2)) === J(keep.slice(-2)) && !g.PORTFOLIO()._importAdjusted, J(g.EXPENSES().slice(-2)));
    const mine = clone(row("2032.5-06", "2032.5-06")), was = J(mine); g.applyLoadedData({ portfolio: clone(P0), expenses: mine }); T("A-7 the rows handed to the loader are not written to", J(mine) === was);
    const once = J(g.EXPENSES()); g.applyLoadedData({ portfolio: clone(P0), expenses: clone(g.EXPENSES()) }); T("A-8 a second load changes and says nothing", J(g.EXPENSES()) === once && !g.PORTFOLIO()._importAdjusted);
    // hand figure: in the month's row, once
    load(g, P0, row("2032.5-06", "2032.5-06")); T("A-9 by hand: $100,000 dated 2032.5-06 is charged in June 2032 and in no other month from 2026 to 2055", (() => { const hit = []; for (let y = 2026; y < 2056; y++) for (let m = 1; m < 13; m++) { const d = `${y}-${String(m).padStart(2, "0")}`; if (g.getOneTimeExpenses(d) >= 100000) hit.push(d); } return J(hit) === '["2032-06"]'; })());
  } else {
    load(g, P0); const base = end(g); const d = (...a) => { load(g, P0, row(...a)); return end(g) - base; };
    T(`A-1 ${KD("D-86")}: $100,000 once costs $268,845 by the end dated 2032-06, and nothing dated 2032.5-06, 2032-6 or 2032`, d("2032-06", "2032-06") === -268845 && ["2032.5-06", "2032-6", "2032"].every(x => d(x, x) === 0), String(d("2032-06", "2032-06")));
    T(`A-2 ${KD("D-86")}: $2,000 a month from April 2032 costs $525,617; from "2032.5-04" $479,050, unannounced`, d("2032-04", "2040-12", "monthly") === -525617 && d("2032.5-04", "2040-12", "monthly") === -479050 && !g.PORTFOLIO()._importAdjusted, String(d("2032.5-04", "2040-12", "monthly")));
  }
}

// ── D-87 ──
const NC = { monthly401k: 0, hsaMonthly: 0, spouseBMonthly: 0, contribPreTaxA: 0, contribRothA: 0, contribPreTaxB: 0, contribRothB: 0, allocations: {} };
const Z = { 1: 0, 2: 0, 3: 0, 4: 0 };
const NH = (type, { contrib = false, mix, row0 = false, t401 = 0, amt = 1500000 } = {}) => withP(p => { p.positions = row0 ? [{ ...p.positions[0], balance: 0, trad: 0, roth: 0 }] : []; p.otherAccounts = [{ name: "Big", balance: amt, taxType: type, owner: "A" }];
  p.household = amt; p.total401k = t401; p.bucketActuals = clone(Z); if (!contrib) p.contributions = clone(NC); else p.contributions = { ...p.contributions, allocations: {} }; if (mix) p.noHoldingsMix = mix; });
const TYPES = ["taxable", "trad", "roth", "hsa", "annuity"];
if (ON("B") && POST) {
  console.log("  B — extinction");
  let s = 20261224; const rnd = () => { s = (1103515245 * s + 12345) % 2147483648; return s / 2147483648; }, pick = a => a[Math.floor(rnd() * a.length)], bad = [];
  const junk = () => { const y = 2027 + Math.floor(rnd() * 25), m = Math.floor(rnd() * 15); return pick([`${y}`, `${y}-${m}`, `${y}.${m}-${String(m).padStart(2, "0")}`, `${y}-${String(m).padStart(2, "0")}-${m}`, ` ${y}-${m} `, `${y % 100}-06`, `${Math.floor(y / 10)}-04`, `${y}0-04`, `${y % 20}-0${1 + m % 9}`, `${y}-06`]); };
  for (let i = 0; i < 500; i++) {
    const x = [...X0]; for (let k = 0; k < 4; k++) { const a = junk(), f = pick(["once", "monthly"]); x.push({ cat: "Other", label: "r" + k, amount: 100, freq: f, start: a, end: f === "once" ? a : junk() }); }
    const p = pick([() => P0, () => NH(pick(TYPES), { row0: rnd() < .5, contrib: rnd() < .5, t401: pick([0, 1500000]) }), () => NH(pick(TYPES), { mix: { stocks: pick([rnd() * 100, "", -5, "x"]), bonds: pick([rnd() * 100, 0]), cash: pick([rnd() * 9, null]) } }), () => withP(q => { q.positions = q.positions.slice(0, 2); })])();
    const P = load(g, p, x), said = (P._importAdjusted || []).join("|");
    for (const e of g.EXPENSES()) { const ok = d => /^\d{4}-(0[1-9]|1[0-2])/.test(d); if (!ok(e.start) && !said.includes(`Expense "${e.label}": its start (${J(e.start.replace(/^\? /, ""))}) has no four-digit year, so it is NOT being charged`)) bad.push(J(e)); else if (!ok(e.start) && ["2025-01", "2030-06", "2061-12"].some(d => d >= e.start)) bad.push("charged " + J(e)); else if (ok(e.start) && !ok(e.end)) bad.push(J(e)); }
    if (P.household > 0 && !near(sum(shares(P)), 1)) bad.push("shares " + J(P.bucketActuals));
  }
  T("B-1 [EXTINCTION] after 500 damaged loads every expense date is a real year and month, or is named as not charged; the shares sum to 1", bad.length === 0, `${bad.length}: ${bad[0]}`);
}
if (ON("C")) {
  console.log("  C — no holdings");
  if (POST) {
    for (const ty of TYPES) for (const contrib of [false, true]) { FULL = ty === "taxable";
      const P = load(g, NH(ty, { contrib })), a = engines(g), sh = shares(P), from = P._mixFrom, t4 = P.total401k, op = wplan(g).schedule[0].portfolioTotal; const Q = load(g, NH(ty, { contrib, row0: true }));
      T(`C-1 ${ty}${contrib ? ", contributing" : ""}: assumed 60/40, retirement total $0, and every engine is the twin's with one $0 holding`, J(sh) === "[0,0.4,0.6,0]" && from === "assumed" && t4 === 0 && a === engines(g) && Q._mixFrom === "assumed", J([sh, from, t4]));
      const w = load(g, NH(ty, { contrib, t401: 1500000 })); T("C-2 …and is the plan's that v6.58 saved with the whole household as its retirement total", w.total401k === 0 && engines(g) === a, String(w.total401k));
      T("C-3 …the Withdrawal tab's first year holds the money", op > 1000000, String(op));
    }
    load(g, NH("taxable")); seed(); const mc = g.runExtendedMC(ry(g), 30, 4000, {});
    T("C-4 the 30-year Monte Carlo earns on the money: the share ending above $500,000 is over 70% (it was a third)", mc.success > 0.7 && mc.ruin < 0.1, J([mc.success, mc.ruin]));
    // by hand: the first year's growth of the taxable pot is 60/40 of the base outlook's stock and bond returns
    const pr = g.PROB_PRESETS().base.probs, er = k => sum(Object.entries(pr).map(([r, q]) => q * (g.SCENARIOS()[r][k] || 0))), r0 = wplan(g).schedule, i = 3, grown = (r0[i].taxable) / (r0[i - 1].taxable - r0[i].drawFromTaxable);
    T("C-5 by hand: a year's growth on that money is 0.6 × stocks + 0.4 × bonds", near(grown, 1 + 0.6 * er("equity") + 0.4 * er("bond"), 2e-3), J([grown, 1 + 0.6 * er("equity") + 0.4 * er("bond")]));
    load(g, NH("taxable", { contrib: true })); { const r = wplan(g, 0).schedule[0], gr = wplan(g, 0).growth, b = [r.b1 / (1 + gr.b1), r.b2 / (1 + gr.b2), r.b3 / (1 + gr.b3)], t = sum(b);
      T("C-10 new contributions with no holding to land in are invested at the mix in the Withdrawal plan too, not left in cash", r.b1 === 0 && near(b[1] / t, 0.4, 1e-9) && near(b[2] / t, 0.6, 1e-9), J(b)); }
    const old = withP(p => { delete p.positions; delete p.otherAccounts; delete p.total401k; p.household = 900000; p.bucketActuals = { 1: 0.1, 2: 0.3, 3: 0.6, 4: 0 }; }), O = load(g, old);
    T("C-6 an old plan with neither list keeps its own shares and the whole household as its retirement total", O.total401k === 900000 && J(shares(O)) === "[0.1,0.3,0.6,0]" && O._mixFrom === undefined, J([O.total401k, shares(O), O._mixFrom]));
    const none = load(g, withP(p => { p.positions = []; p.otherAccounts = []; p.household = 0; p.total401k = 0; p.bucketActuals = clone(Z); })); const TO_COME = ["v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // v6.68 (D-89 b): money still to come has a mix. The example contributes, so its emptied plan has one; t131 §E holds each kind of money
    T(`C-7 a plan with no money ${TO_COME ? "yet, that contributes, has the assumed mix; one with none to come" : ""} has no mix`, TO_COME ? none._mixFrom === "assumed" && J(shares(none)) === "[0,0.4,0.6,0]" && (() => { const q = load(g, withP(p => { p.positions = []; p.otherAccounts = []; p.household = 0; p.total401k = 0; p.bucketActuals = clone(Z); p.contributions = {}; p.homeMoveCash = 0; })); return q._mixFrom === undefined && sum(shares(q)) === 0; })() : none._mixFrom === undefined && sum(shares(none)) === 0);
    load(g, NH("taxable")); const re = clone(g.PORTFOLIO()); re.positions = clone(P0.positions); const R = load(g, { ...clone(P0), _mixFrom: "assumed" }); T("C-8 a flag left in a backup does not outlive a holding", R._mixFrom === undefined && near(sum(shares(R)), 1));
    const again = load(g, clone(load(g, NH("trad")))); T("C-9 a second load is the same plan", again._mixFrom === "assumed" && J(shares(again)) === "[0,0.4,0.6,0]" && again.total401k === 0);
  } else {
    const P = load(g, NH("taxable")), s = wplan(g).schedule;
    T(`C-1 ${KD("D-87")}: $1,500,000 under Other accounts opens the Withdrawal plan at $0 and the shares are 0`, P.total401k === 1500000 && sum(shares(P)) === 0 && s[0].portfolioTotal === 0, J([P.total401k, s[0].portfolioTotal]));
    load(g, NH("taxable", { row0: true })); seed(); const mc = g.runExtendedMC(ry(g), 30, 4000, {}); T(`C-2 ${KD("D-87")}: with a $0 holding the 30-year Monte Carlo still earns nothing: about a third end above $500,000`, mc.success > 0.25 && mc.success < 0.4, String(mc.success));
  }
}
if (ON("D") && POST) {
  console.log("  D — the entry"); FULL = false;
  const run = mix => { const P = load(g, NH("taxable", { mix })); return { P: clone(P), e: engines(g), end: end(g) }; }, blank = run();
  const typed = run({ stocks: 60, bonds: 40, cash: 0 }), prop = run({ stocks: 3, bonds: 2 }), text = run({ stocks: "60", bonds: "40", cash: "" });
  FULL = true; const fullBlank = run().e, fullTyped = run({ stocks: 60, bonds: 40, cash: 0 }).e; FULL = false;
  T("D-1 a typed 60/40, 3 to 2, or text from a backup is the blank plan in every engine, to the bit; flagged as entered", [typed, prop, text].every(r => r.e === blank.e && r.P._mixFrom === "entered") && blank.P._mixFrom === "assumed" && fullBlank === fullTyped, J([typed, prop, text].map(r => r.end)));
  const R = { stock: run({ stocks: 100 }), bond: run({ bonds: 100 }), cash: run({ cash: 100 }) };
  T("D-2 the shares are the entry's", J(shares(R.stock.P)) === "[0,0,1,0]" && J(shares(R.bond.P)) === "[0,1,0,0]" && J(shares(R.cash.P)) === "[1,0,0,0]");
  const pr = g.PROB_PRESETS().base.probs, er = k => sum(Object.entries(pr).map(([r, q]) => q * (g.SCENARIOS()[r][k] || 0)));
  for (const [k, a] of [["stock", "equity"], ["bond", "bond"], ["cash", "cash"]]) { load(g, NH("taxable", { mix: { stocks: +(k === "stock"), bonds: +(k === "bond"), cash: +(k === "cash") } })); const s = wplan(g).schedule, gr = s[3].taxable / (s[2].taxable - s[3].drawFromTaxable);
    T(`D-3 by hand, all ${k}: the Withdrawal tab grows the money at that asset's expected return`, near(gr, 1 + er(a), 2e-3), J([gr, 1 + er(a)])); }
  T("D-4 the three give three different plans in every engine", new Set(Object.values(R).map(r => r.e)).size === 3);
  for (const m of [{}, { stocks: 0, bonds: 0, cash: 0 }, { stocks: "", bonds: "", cash: "" }]) { const r = run(m); T(`D-5 an empty entry ${J(m)} is the assumed mix, unannounced`, r.P._mixFrom === "assumed" && r.e === blank.e && !r.P._importAdjusted && r.P.noHoldingsMix === undefined); }
  for (const [m, w, k] of [[{ stocks: -20, bonds: 50 }, "[0,1,0,0]", "stocks"], [{ stocks: "abc", cash: 10 }, "[1,0,0,0]", "stocks"], [{ stocks: 50, bonds: 50, cash: "1e999" }, "[0,0.5,0.5,0]", "cash"]]) { const r = run(m); T(`D-6 a damaged figure ${J(m)} is read as 0 and one line says so`, J(shares(r.P)) === w && r.P._importAdjusted?.length === 1 && r.P._importAdjusted[0] === `Asset mix without holdings: ${k} was not a number of zero or more and is read as 0`, J([shares(r.P), r.P._importAdjusted])); }
  for (const m of ["60/40", 5, [], true]) T(`D-7 a value that is no entry at all (${J(m)}) loads as the assumed mix`, run(m).P._mixFrom === "assumed");
  const h = load(g, withP(p => { p.noHoldingsMix = { cash: 100 }; })), eh = engines(g); load(g, P0); T("D-8 with holdings the entry is kept and not read", J(h.noHoldingsMix) === '{"cash":100}' && h._mixFrom === undefined && eh === engines(g));
  const c1 = load(g, NH("taxable", { contrib: true, mix: { cash: 100 } })), w = g.contribBucketWeights(); T("D-9 contributions with no holding to land in follow the entry", J([w[1], w[2], w[3], w[4]]) === "[1,0,0,0]" && c1.contributions.monthly401k > 0);
}
const src = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0];
if (ON("E") && POST && existsSync(join(HERE, `app_${C_PRIOR}.mjs`)) && src(C_PRIOR)) {
  console.log("  E — nothing else moved"); FULL = true;
  const h = (await import(`./app_${C_PRIOR}.mjs`)).__g, bad = []; let n = 0;
  const some = withP(p => { p.positions = [{ ...p.positions[0], balance: 50000, trad: 50000, roth: 0 }]; p.total401k = 50000; p.otherAccounts = [{ name: "x", balance: 700000, taxType: "taxable", owner: "A" }]; p.household = 750000; p.bucketActuals = { 1: 0, 2: 0, 3: 1, 4: 0 }; });
  for (const [nm, p, x] of [["example", P0, X0], ["single", withP(p => { p.single = true; }), X0], ["one small holding", some, X0], ["old plan", withP(p => { delete p.positions; delete p.otherAccounts; delete p.total401k; }), X0], ["large row", P0, row("2028-03", "2028-03")], ["dated with a day", P0, row("2032-06-15", "2032-06-15")]]) {
    const r = [h, g].map(G => { load(G, p, x); const { _importAdjusted, ...q } = clone(G.PORTFOLIO()); return engines(G) + J(q) + J(G.EXPENSES()); }); n++; if (r[0] !== r[1]) bad.push(nm); }
  T(`E-1 every engine, the plan and the expenses are v6.58's bit for bit with holdings and plain dates (${n} plans)`, bad.length === 0, bad.join(", "));
  const { Parser } = require("acorn"), jsx = require("acorn-jsx");
  const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "string" ? x.replace(/v6\.5[89]\b/g, "v6.x") : x;
  const tops = s => { const m = new Map(); for (const st of Parser.extend(jsx()).parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || st.type; while (m.has(k)) k += "+"; m.set(k, J(strip(st))); } return m; };
  const A = tops(src(VER)), B = tops(src(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort().join();
  T(`E-2 of ${A.size} top-level declarations these alone differ as programs`, moved === ["DOCS_HTML", "DangerCloseMain", "MyDataEditor", "NO_HOLDINGS_MIX", "applyLoadedDataUnchecked", "computeWithdrawalPlan", "mixText", "noHoldingsMixOf", "planMixWithoutHoldings", "wholeExpenseDates"].sort().join(), moved);
}
if (ON("F")) {
  console.log("  F — the copy");
  const D = g.DOCS_HTML(), s13 = D.slice(D.indexOf("Plans with no holdings, and expense dates"), D.indexOf("Whole years and ages, and a large expense"));
  T("F-1 the Field Manual's §13 names both, what was wrong, which way, and the assumed mix", POST ? /opened at \$0/.test(s13) && /earned that money nothing/.test(s13) && /60% stocks and 40% bonds/.test(s13) && /made the plan look better than it was/.test(s13) && /not charged, and My Data says so until you enter its year/.test(s13) : s13 === "", s13.slice(0, 200));
}
if (ON("G")) {
  console.log("  G — the pages");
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
  const type = async (i, v) => { try { await act(async () => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(i, v); i.dispatchEvent(new window.Event("input", { bubbles: true })); }); } catch (e) {} await flush(20); };
  const mount = async (p, x = X0) => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); } if (p) { window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); }
    el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(300); };
  const btn = re => [...BD().querySelectorAll("button")].find(b => re.test(b.textContent || "")), text = () => (BD().textContent || "").replace(/\s+/g, " ");
  const tabs = async () => { await click(btn(/SHOW ALL TABS/)); return [...BD().querySelectorAll("button.tab")].map(b => b.textContent.trim().toLowerCase()); };
  const tab = async n => { await tabs(); await click([...BD().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === n)); await flush(250); return text(); };
  const stored = () => JSON.parse(window.localStorage.getItem(PX + K.portfolio));
  // D-86: a year typed with a fraction, and one of two digits
  await mount(P0); await tab("my data");
  const yb = () => [...BD().querySelectorAll("input")].filter(i => /^20\d\d$/.test(i.value) && i.closest("table,div")); const once = X0.filter(e => e.freq === "once")[0], hit = yb().filter(i => i.value === once.start.slice(0, 4));
  const label = [...BD().querySelectorAll("input")].find(i => i.value === once.label), rowEl = (() => { let x = label; while (x && ![...x.querySelectorAll("input")].some(i => i.value === once.start.slice(0, 4))) x = x.parentElement; return x; })(), box = rowEl && [...rowEl.querySelectorAll("input")].find(i => i.value === once.start.slice(0, 4));
  T("G-0 the first one-time row's year box is found", !!box, `${once.label} ${hit.length}`);
  if (box) {
    await type(box, "2032.5"); await click(btn(/save & apply/i)); await flush(400); const e1 = DG.EXPENSES().find(e => e.label === once.label && e.freq === "once"), md = await tab("my data"), mo = once.start.slice(5, 7);
    if (POST) T("G-1 2032.5 typed on a one-time row and saved is charged in 2032, and My Data says so", e1.start === `2032-${mo}` && md.includes(`2032.5-${mo} → 2032-${mo}`) && /were dates it could not read\. Check them below/.test(md), J([e1, (md.match(/Some values in this plan.{0,260}/) || [""])[0]]));
    else T(`G-1 ${KD("D-86")}: 2032.5 is stored and nothing is said`, e1.start === `2032.5-${mo}` && !/Some values in this plan/.test(md), e1.start);
  }
  // D-87: the no-holdings plan on every tab
  await mount(NH("trad")); const names = await tabs(), nan = []; let wd = "", tj = "", bt = "", all = "";
  for (const n of names) { const t = await tab(n); if (/\bNaN\b|NaN%|Infinity/.test(t)) nan.push(n); if (n === "withdrawal") wd = t; if (/trajectory/.test(n)) tj = t; if (/backtest/.test(n)) bt = t; all += ` [${n}] ${t}`; }
  if (POST) {
    T(`G-2 [EXTINCTION] no tab prints NaN for a plan with no holdings (${names.length} tabs)`, nan.length === 0 && names.length > 8, nan.join());
    T("G-3 the Withdrawal tab opens with the money; the Trajectory tab projects it", !/Starting balance: \$0K/.test(wd) && !/no portfolio to project/.test(tj) && /What's in this projection: the whole household/.test(tj), (wd.match(/Starting balance.{0,30}/) || [""])[0]);
    T("G-4 the asset strip says the mix is assumed, with dollars", /No holdings are entered, so this mix \(60% stocks, 40% bonds\) is assumed\./.test(wd) && /\$900K/.test(wd) && /\$600K/.test(wd), (wd.match(/No holdings are entered.{0,120}/) || ["no line"])[0]);
    T("G-5 Backtest says so too", /an assumed asset mix, because no holdings are entered/.test(bt) && /Survival rate \(assumed asset mix\)/.test(bt), bt.slice(0, 100));
  } else T(`G-2 ${KD("D-87")}: the Withdrawal tab prints NaN and opens at $0; the Trajectory tab has "no portfolio"`, nan.includes("withdrawal") && /Starting balance: \$0K/.test(wd) && /no portfolio to project/.test(tj), nan.join());
  if (POST) {
    T("G-14 the Stress tab, the plan notes, Grade and the Monte Carlo say so", /of the mix assumed \(no holdings entered\)/.test(all) && /Assumed mix \(no holdings entered\): equities 60\.0%/.test(all) && /this is an assumed mix, not yours\. The equity share/.test(all) && /years of expenses \(assumed mix: no holdings entered\)/.test(all) && /so the asset mix is assumed, applied to the whole balance/.test(all) && !/Of retirement accounts, as held|holdings are used only to infer/.test(all), J([...all.matchAll(/.{40}no holdings entered.{40}/g)].map(m => m[0])));
    const m0 = await tab("my data"), mix = () => [...BD().querySelectorAll("[data-dc-nohold-mix] input")];
    T("G-6 My Data shows the three boxes, blank, with 60, 40 and 0 behind them", J(mix().map(i => [i.value, i.placeholder])) === '[["","60"],["","40"],["","0"]]' && /With nothing above 0 in these boxes, the projections assume 60% stocks, 40% bonds/.test(m0) && /Asset mix \(assumed\)/.test(m0), J(mix().map(i => [i.value, i.placeholder])));
    await type(mix()[0], "60"); T("G-6b one box filled: the other two show 0 behind them, and the line says 100% stocks", J(mix().map(i => i.placeholder)) === '["0","0","0"]' && /will use yours: 100% stocks/.test(text()), J(mix().map(i => i.placeholder)));
    await type(mix()[0], "-20"); T("G-6c a negative alone is no entry", /With nothing above 0 in these boxes, the projections assume 60% stocks/.test(text()));
    await type(mix()[0], "30"); await type(mix()[1], "30"); await type(mix()[2], "30"); const t1 = text();
    T("G-7 30, 30 and 30 is read in proportion, and the line says so", /will use yours: 33% stocks, 33% bonds, 33% cash \(your figures do not add to 100, so they are read in proportion; a blank box is 0\)/.test(t1) && /Asset mix \(yours\)/.test(t1), (t1.match(/will use yours.{0,120}/) || [""])[0]);
    await type(mix()[0], "20"); await type(mix()[1], "50"); await click(btn(/save & apply/i)); await flush(400);
    const P = DG.PORTFOLIO(); T("G-8 20/50/30 saved: stored, and the plan's shares", J(stored().noHoldingsMix) === '{"stocks":20,"bonds":50,"cash":30}' && J([1, 2, 3, 4].map(k => +P.bucketActuals[k].toFixed(6))) === "[0.3,0.5,0.2,0]" && P._mixFrom === "entered", J([stored().noHoldingsMix, P.bucketActuals, P._mixFrom]));
    T("G-15 …Ask AI is told it is the user's entry", /equity 20% \/ hedge 0% \(entered by the user: no holdings are entered\)/.test(DG.MASTER_PROMPT()), (DG.MASTER_PROMPT().match(/Asset mix.{0,140}/) || [""])[0]);
    const w2 = await tab("withdrawal"); T("G-9 …the strip names it as the one set in My Data", /this mix \(20% stocks, 50% bonds, 30% cash\) is the one you set in My Data\./.test(w2), (w2.match(/No holdings are entered.{0,120}/) || [""])[0]);
    const back = clone(stored()); await mount(); const again = DG.PORTFOLIO(); await tab("my data"); T("G-10 …and it survives a reload, back in the boxes", again._mixFrom === "entered" && J(mix().map(i => i.value)) === '["20","50","30"]', J(mix().map(i => i.value)));
    g.applyLoadedData({ portfolio: back, expenses: clone(X0) }); T("G-11 …and a backup's round trip", g.PORTFOLIO()._mixFrom === "entered" && near(g.PORTFOLIO().bucketActuals[2], 0.5));
    for (const i of mix()) await type(i, ""); await click(btn(/save & apply/i)); await flush(400); T("G-12 cleared and saved, the entry is gone and the mix is assumed", stored().noHoldingsMix === undefined && DG.PORTFOLIO()._mixFrom === "assumed", J(stored().noHoldingsMix));
    await mount(P0); const mp = await tab("my data"); T("G-13 a plan with holdings shows no boxes and no line", mix().length === 0 && !/No holdings are entered/.test(mp) && !/\(assumed\)/.test(mp));
  }
  try { await act(async () => { root.unmount(); }); } catch (e) {}
}
finished = true;
console.log(`\nt122 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
