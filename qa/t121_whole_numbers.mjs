// t121 — v6.58: whole years and claim ages at load (D-80, D-85) and a large one-time expense before retirement (D-74). docs/SCOPE_D74_D80_D85.md
//   §A  the loader: every damaged value loads as its whole-number twin — the plan and the timeline equal, so every engine is
//   §B  EXTINCTION: after any load, years, ages and claim dates are whole numbers (random damaged plans)
//   §C  D-74: hand cases to the cent by account type; the opening is What Breaks' and Backtest's on a grid of expenses
//   §D  nothing else moved: bit-identical schedules where the first pots cover the row; every other declaration the same program as v6.57's
//   §E  the copy
//   §F  the pages: My Data typed with 2029.5, the guided setup typed with 65.4, 72 and an empty box, the Income tab's labels
// The v6.57 leg pins the three defects. usage: node t121_whole_numbers.mjs v658
import { countsMonths } from "./months_v669.mjs";   // v6.69 (D-103): the planned contributions counted by the month
import { existsSync, readFileSync } from "fs";
import { createRequire } from "module";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v658", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "657";           // §D's prior leg — spelled so the registrar cannot widen it
const KD = id => `[KNOWN DEFECT 2026-12-23, ${id} — flips at v6.58]`;
const ON = x => !process.env.T121_SECTIONS || process.env.T121_SECTIONS.split(",").includes(x);   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + d : ""}`); } };
const near = (a, b, e = 0.005) => Math.abs(a - b) <= e, J = JSON.stringify, clone = o => JSON.parse(J(o));
const g = (await import(`./app_${VER}.mjs`)).__g;
if (["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) g.PORTFOLIO().homeMoveCash = 0;   // v6.60 (D-39): the example's $130,000 of home-move cash now reaches these tabs; this suite's subject is not that cash, so it runs without it and every v6.59 pin must hold as it stood. t123 holds the cash. An array, so the next registration widens it
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (G, p, x = X0) => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x) }); return G.PLAN_TIMELINE(); };
const withP = f => { const p = clone(P0); f(p); return p; };
const wplan = (G, roth = 0) => G.computeWithdrawalPlan({ retireYear: G.PLAN_TIMELINE().targetRetireYear, rothAmount: roth, scenarioPreset: "base" });
const state = p => { const t = load(g, p); const { _importAdjusted, ...P } = clone(g.PORTFOLIO()); return { P: J(P), t: J(t), w: J(wplan(g).schedule), adj: _importAdjusted || [] }; };
console.log(`\nt121 — whole years and ages, and a large expense before retirement (${VER})`);

// what each value must become: [field, stored, whole twin, announced?]
const age = w => (p, v) => { p.incomeSources[w].plannedAge = v; }, yr = k => (p, v) => { p[k] = v; };
const CASES = [];
for (const w of ["ssA", "ssB"]) for (const [v, n, said] of [["65", 65, true], [" 65", 65, true], ["65.4", 65, true], [65.4, 65, true], [65.5, 66, true], [65.6, 66, true], [61.5, 62, true], [62.4, 62, true], [70.4, 70, true], [65, 65, false], [62, 62, false], [70, 70, false]]) CASES.push([w, age(w), v, n, said]);
for (const k of ["retireYear", "retireYearB"]) for (const [v, n, said] of [[2030.5, 2030, true], [2030.99, 2030, true], ["2030.5", 2030, true], [2031.0001, 2031, true], ["2030", 2030, false], [2030, 2030, false]]) CASES.push([k, yr(k), v, n, said]);
if (ON("A")) {
  console.log("  A — the loader");
  if (POST) {
    for (const [k, set, v, n, said] of CASES) {
      const a = state(withP(p => set(p, v))), b = state(withP(p => set(p, n)));
      T(`A-1 ${k} stored ${J(v)} loads as ${n}: the plan, the timeline and the Withdrawal plan are its twin's`, a.P === b.P && a.t === b.t && a.w === b.w, `${a.t.slice(0, 0)}${a.P === b.P} ${a.t === b.t} ${a.w === b.w}`);
      T(`A-2 …and ${said ? "one line says so" : "nothing is said"}`, a.adj.length === (said ? 1 : 0) && (!said || a.adj[0].endsWith(`→ ${n}`)), J(a.adj));
    }
    T("A-3 the notices read as sentences a person can check", state(withP(p => { p.retireYear = 2029.5; })).adj[0] === "Retirement year: 2029.5 → 2029"
      && state(withP(p => { p.incomeSources.ssA.plannedAge = "65"; })).adj[0] === 'Social Security claim age (first person): "65" (stored as text) → 65', J(state(withP(p => { p.incomeSources.ssA.plannedAge = "65"; })).adj));
    for (const v of [0, "", null]) T(`A-4 an absent claim age (${J(v)}) is left alone: the timeline's 67 and 63`, (() => { const s = state(withP(p => { p.incomeSources.ssA.plannedAge = v; p.incomeSources.ssB.plannedAge = v; })), t = JSON.parse(s.t); return t.ssA_age === 67 && t.ssB_age === 63 && s.adj.length === 0; })());
    T("A-5 the second person's year joins the range check: 99999 is clamped and said", (() => { const s = state(withP(p => { p.retireYearB = 99999; })); return s.adj.length === 1 && /^Retirement year \(second person\): 99999 → 20\d\d$/.test(s.adj[0]); })());
  } else {
    const t = load(g, withP(p => { p.incomeSources.ssA.plannedAge = "65"; })), end = wplan(g).schedule.at(-1).portfolioTotal;
    T(`A-1 ${KD("D-80")}: a claim age "65" is the claim year "196465", never paid; the example ends at $304,477`, t.ssA_date.year === "196465" && Math.round(end) === 304477, `${J(t.ssA_date)} ${end}`);
    load(g, withP(p => { p.retireYear = 2029.5; }));
    T(`A-2 ${KD("D-85")}: a retirement year of 2029.5 runs on 2029.5, 2030.5… and ends at $2,403,038, above 2029's $2,067,608, unannounced`, wplan(g, 70000).schedule[1].yr === 2030.5 && Math.round(wplan(g, 70000).schedule.at(-1).portfolioTotal) === 2403038 && !g.PORTFOLIO()._importAdjusted);
  }
}
if (ON("B") && POST) {
  console.log("  B — extinction");
  let s = 20261223; const rnd = () => { s = (1103515245 * s + 12345) % 2147483648; return s / 2147483648; }, bad = [];
  const junk = (lo, hi) => { const v = lo + rnd() * (hi - lo), k = Math.floor(rnd() * 5); return [v, String(v), Math.round(v * 2) / 2, ` ${v.toFixed(1)} `, Math.round(v)][k]; };
  for (let i = 0; i < 600; i++) {
    const p = withP(q => { q.incomeSources.ssA.plannedAge = junk(58, 74); q.incomeSources.ssB.plannedAge = junk(58, 74); q.retireYear = junk(2027, 2040); q.retireYearB = junk(2027, 2044); if (rnd() < .2) { q.single = true; } });
    const t = load(g, p), P = g.PORTFOLIO();
    const vals = [t.ssA_age, t.ssB_age, t.targetRetireYear, t.targetRetireYearB, t.ssA_date.year, t.ssB_date.year, t.ssAQuarter, t.ssBQuarter, P.incomeSources.ssA.plannedAge, P.incomeSources.ssB.plannedAge, P.retireYear, P.retireYearB];
    if (!vals.every(Number.isInteger)) bad.push(J(vals));
    if (!wplan(g).schedule.every(r => Number.isInteger(r.yr))) bad.push("schedule years " + i);
  }
  T("B-1 [EXTINCTION] after 600 damaged loads every claim age, retirement year, claim date and schedule year is a whole number", bad.length === 0, `${bad.length}: ${bad[0]}`);
}

// ── D-74 ──────────────────────────────────────────────────────────────────────────────────────────
const NC = { monthly401k: 0, hsaMonthly: 0, spouseBMonthly: 0, contribPreTaxA: 0, contribRothA: 0, contribPreTaxB: 0, contribRothB: 0, allocations: {} };
// $100,000 of holdings and $950,000 under Other accounts, $50,000 of it brokerage
const HH = (others, contrib) => withP(p => { p.positions = [{ ...p.positions[0], balance: 100000, trad: 100000, roth: 0, owner: "A" }]; p.otherAccounts = [...others, { name: "Brokerage", balance: 50000, taxType: "taxable", owner: "JT" }]; p.total401k = 100000; p.household = 100000 + p.otherAccounts.reduce((a, o) => a + o.balance, 0); if (!contrib) p.contributions = clone(NC); });
const ROW = amt => [...X0.filter(e => e.freq !== "once" || e.start >= "2029"), ...(amt ? [{ cat: "Other", label: "Large", amount: amt, freq: "once", start: "2028-03", end: "2028-03", deductible: false }] : [])];
const one = t => [{ name: "Big", balance: 900000, taxType: t, owner: "A" }];
const MIX = [{ name: "a", balance: 600000, taxType: "trad", owner: "A" }, { name: "b", balance: 100000, taxType: "trad", owner: "B" }, { name: "c", balance: 100000, taxType: "annuity", owner: "A" }, { name: "d", balance: 60000, taxType: "hsa", owner: "JT" }, { name: "e", balance: 40000, taxType: "roth", owner: "A" }];
const open = (G, p, amt) => { load(G, p, ROW(amt)); const t = G.PLAN_TIMELINE(), o = wplan(G)._opening, f = Math.pow(1 + G.expectedInflation(), t.targetRetireYear - t.asOfYear); return { o, f, today: (o.b1 + o.b2 + o.b3 + o.b4 + o.taxable) / f, wb: G.retireStartToday(t.targetRetireYear) }; };
if (ON("C")) {
  console.log("  C — a large expense before retirement");
  if (POST) {
    for (const [t, ord, rmd] of [["trad", 1, 1], ["annuity", 1, 0], ["hsa", 0, 0], ["roth", 0, 0]]) {
      const { o, f, today } = open(g, HH(one(t)), 300000);
      T(`C-1 ${t}: a $300,000 row takes the $50,000 of brokerage, the $100,000 of holdings and $150,000 of the $900,000 — $750,000 left`, near(today, 750000) && near(o.b1 + o.b2 + o.b3 + o.b4, 0) && near(o.taxGainPool, 0), String(today));
      T(`C-2 …of it ordinary $${ord * 750000}, RMD-bearing $${rmd * 750000}`, near(o.taxOrd / f, ord * 750000) && near(o.taxRmdA / f, rmd * 750000), `${o.taxOrd / f} ${o.taxRmdA / f}`);
    }
    const { o, f } = open(g, HH(MIX), 300000);   // the $150,000 left is a sixth of the $900,000 that is not brokerage
    T("C-3 five accounts, pro rata (five sixths kept): pool $750,000, ordinary $666,666.67, A's RMD base $500,000, B's $83,333.33", near(o.taxable / f, 750000) && near(o.taxOrd / f, 2000000 / 3) && near(o.taxRmdA / f, 500000) && near(o.taxRmdB / f, 250000 / 3), [o.taxable, o.taxOrd, o.taxRmdA, o.taxRmdB].map(x => (x / f).toFixed(2)).join(" "));
    const bad = []; let n = 0, deep = 0;
    for (const p of [HH(one("trad")), HH(MIX), HH(MIX, true), HH(one("hsa"), true), P0]) for (let a = 0; a <= 2000000; a += 12500) { const r = open(g, p, a); n++; if (r.o.preLeft > 0) deep++; if (!near(r.today, r.wb, 0.01)) bad.push(`$${a}: ${r.today} vs ${r.wb}`); }
    T(`C-4 the Withdrawal tab opens on What Breaks' and Backtest's money at ${n} plans and rows ($0 to $2M; ${deep} past the after-tax money and holdings)`, bad.length === 0 && deep > 200, `${bad.length} off: ${bad[0]}`);
    const z = open(g, HH(one("trad")), 1300000);
    T("C-5 a row larger than everything leaves $0, never less, and nothing taxable", z.today === 0 && z.o.taxOrd === 0 && z.o.taxRmdA === 0 && wplan(g).schedule.every(r => r.portfolioTotal >= 0 && Number.isFinite(r.magi)));
    load(g, HH(one("trad")), ROW(300000)); const s = wplan(g).schedule;
    T("C-6 on the IRA household the money now runs out in 2047 (2053 through v6.57)", s.find(r => r.portfolioTotal < 1).yr === 2047, String((s.find(r => r.portfolioTotal < 1) || {}).yr));
    const hel = HH([{ name: "IRA", balance: 30000, taxType: "trad", owner: "A" }, { name: "HELOC", balance: -80000, taxType: "taxable", owner: "JT" }]); hel.household = 100000;
    T("C-7 with a debt that leaves the pool at $0, a row past the holdings leaves no ordinary or RMD-bearing money behind", (() => { const q = open(g, hel, 1900000).o; return q.taxOrd === 0 && q.taxRmdA === 0; })());
  } else {
    const r = open(g, HH(one("trad")), 300000);
    T(`C-1 ${KD("D-74")}: a $300,000 row leaves the Withdrawal tab $900,000 where What Breaks has $750,000`, near(r.today, 900000) && near(r.wb, 750000), `${r.today} ${r.wb}`);
  }
}
const src = v => { const p = join(HERE, "..", `${v}.jsx`); return existsSync(p) ? readFileSync(p, "utf8") : ""; };
if (ON("D") && POST && existsSync(join(HERE, `app_${C_PRIOR}.mjs`)) && src(C_PRIOR)) {
  console.log("  D — nothing else moved");
  const h = (await import(`./app_${C_PRIOR}.mjs`)).__g; const bad = []; let n = 0;
  for (const [nm, p] of [["example", P0], ["trad", HH(one("trad"))], ["mix", HH(MIX)], ["mix+contributions", HH(MIX, true)]]) for (const a of [0, 20000, 50000, 90000, 149999, 150000]) for (const roth of [0, 70000]) {
    const r = [h, g].map(G => { load(G, p, ROW(a)); return J(wplan(G, roth).schedule) + J(G.PLAN_TIMELINE()); }); n++; if (r[0] !== r[1]) bad.push(`${nm} $${a}`); }
  T(`D-1 the schedule and the timeline are v6.57's bit for bit where the after-tax money and holdings cover the row (${n} plans)`, bad.length === 0, bad.join(", "));
  const { Parser } = require("acorn"), jsx = require("acorn-jsx");
  const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "string" ? x.replace(/v6\.5[78]\b/g, "v6.xx") : x;
  const tops = s => { const m = new Map(); for (const st of Parser.extend(jsx()).parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; while (m.has(k)) k += "'"; m.set(k, J(strip(st))); } return m; };
  const A = tops(src(VER)), B = tops(src(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort().join();
  T(`D-2 of ${A.size} top-level declarations these alone differ as programs`, moved === ["DOCS_HTML", "DangerCloseMain", "GuidedWizard", "MyDataEditor", "applyLoadedDataUnchecked", "computeWithdrawalPlan", "ssTabClaimAge", "wholeClaimAge"].sort().join(), moved);
}
if (ON("E")) {
  console.log("  E — the copy");
  const D = g.DOCS_HTML(), li = (D.split("<li><strong>Whole years and ages, and a large expense before retirement (v6.58).</strong>")[1] || "").split("</li>")[0];
  if (POST) {
    const notes = [...D.matchAll(/<li><strong>[^<]*\((v\d\.\d\d)\)\.?<\/strong>/g)].map(m => m[1]), at = notes.indexOf("v6.58");
    T("E-1 §13's v6.58 note is first, or follows only later ones", at >= 0 && notes.slice(0, at).every(v => v > "v6.58"), notes[0]);
    T("E-2 it names both roundings, the $335,000, the text age, the accounts drawn and the tax left out", /rounded down and a claim age to the nearest whole age, 62 to 70/.test(li) && /about \$335,000 better at the end than 2029/.test(li) && /stored as text in a backup written outside My Data was never paid/.test(li) && /IRA, annuity, HSA and Roth money under Other accounts too, in proportion/.test(li) && /No tax is charged on money taken for such an expense/.test(li), li.slice(0, 80));
    const e = v => { load(g, withP(p => { p.retireYear = v; })); return wplan(g, 70000).schedule.at(-1).portfolioTotal; };
    T(`E-3 …and the $335,000 is v6.57's $2,403,038 less 2029's end${countsMonths(VER) ? ", which v6.69 (D-103) puts $20,000 lower: three months fewer of contributions" : ""}`, Math.round((2403038 - e(2029)) / 1000) === (countsMonths(VER) ? 355 : 335), String(e(2029)));
    T("E-4 [EXTINCTION] the manual no longer says a part is still not charged", !/together is still not charged/.test(D) && /together was still not charged until v6\.58/.test(D));
    const mp = [join(HERE, "..", "docs", "METHODOLOGY.md"), join(HERE, "..", "METHODOLOGY.md")].find(existsSync);
    if (mp) { const m = readFileSync(mp, "utf8"); T("E-5 METHODOLOGY has the section, and its old sentences are updated", m.includes("## Whole years and ages, and a large expense before retirement (v6.58)") && !m.includes("**Still not charged, stated:**") && m.includes("fixed at v6.58, where the plan loads")); }
  } else T(`E-1 ${KD("D-74")}: the manual says the part is still not charged`, /together is still not charged/.test(D));
}
if (ON("F")) {
  console.log("  F — the pages");
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; globalThis.FileReader = window.FileReader; window.confirm = () => true;
  const PX = "dc:"; window.storage = {
    async get(k) { const v = window.localStorage.getItem(PX + k); if (v === null) throw new Error("key not found: " + k); return { key: k, value: v }; },
    async set(k, v) { window.localStorage.setItem(PX + k, v); return { key: k, value: v }; }, async delete(k) { window.localStorage.removeItem(PX + k); return { key: k, deleted: true }; },
    async list(q = "") { const keys = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i); if (k.startsWith(PX + q)) keys.push(k.slice(PX.length)); } return { keys }; } };
  require(`./dom_${VER}.cjs`);
  if (["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) window.__g.PORTFOLIO().homeMoveCash = 0;   // v6.60 (D-39): the example's $130,000 of home-move cash now reaches these tabs; this suite's subject is not that cash, so it runs without it and every v6.59 pin must hold as it stood. t123 holds the cash. An array, so the next registration widens it
  const React = require("react"), DG = window.__g, B = () => window.document.body; let root = null, act, el;
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(); return true; };
  const type = async (i, v) => { try { await act(async () => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(i, v); i.dispatchEvent(new window.Event("input", { bubbles: true })); }); } catch (e) {} await flush(20); };
  const mount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); } el = window.document.createElement("div"); B().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} for (let i = 0; i < 3; i++) await flush(); };
  const btn = re => [...B().querySelectorAll("button")].find(b => re.test(b.textContent || "")), text = () => (B().textContent || "").replace(/\s+/g, " ");
  const field = (re, k = 0) => { const l = [...B().querySelectorAll("label")].filter(x => re.test(x.textContent || ""))[k]; return l && l.parentElement.querySelector("input"); };
  const tab = async n => { await click(btn(/SHOW ALL TABS/)); await click([...B().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === n)); await flush(150); };
  // My Data
  window.localStorage.clear(); await mount();
  await click([...B().querySelectorAll("button, [role=button], div")].filter(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)[0]);
  await tab("my data"); const box = field(/retirement year/i); T("F-0 My Data's retirement-year box is found, at 2029", !!box && box.value === "2029");
  await type(box, "2029.5"); await click(btn(/save & apply/i)); await flush(400);
  const saved = DG.PORTFOLIO().retireYear, ctx = DG.MASTER_PROMPT(); await tab("withdrawal"); const wd = text(); await tab("my data"); const md = text(), box2 = field(/retirement year/i);
  if (POST) {
    T("F-1 My Data typed with 2029.5 and saved: 2029 is stored, and neither the Withdrawal tab nor the Ask AI context names a half year", saved === 2029 && !/20\d\d\.5/.test(wd) && /Target retirement year: 2029\./.test(ctx) && !/20\d\d\.5/.test(ctx), `${saved} ${(ctx.match(/Target retirement year.{0,30}/) || [""])[0]}`);
    T("F-2 …My Data says so and shows 2029", /were not whole numbers, (?:and were adjusted|or were dates it could not read)\. Check them below: *· Retirement year: 2029\.5 → 2029/.test(md) && box2.value === "2029", (md.match(/Some values in this plan.{0,220}/) || ["no notice"])[0]);
  } else T(`F-1 ${KD("D-85")}: My Data stores 2029.5 and the Withdrawal tab lists half years`, saved === 2029.5 && /2030\.5/.test(wd), String(saved));
  // unsaved state: a new job row and the contribution line take the whole year before any save
  if (POST) { await type(field(/retirement year/i), "2031.5"); await click(btn(/add.*job|\+.*(work|job)/i));
    const nums = [...B().querySelectorAll("input")].map(i => i.value).filter(v => /^20\d\d(\.5)?$/.test(v)), t = text();
    T("F-2b before a save, with 2031.5 in the box: a new job row runs 2031 to 2034, and the contribution line says 2031", nums.filter(v => v === "2031.5").length <= 1 && !nums.includes("2034.5") && nums.includes("2034") && !/\(2031\.5\)|in 2031\.5/.test(t) && /2031/.test(t), J(nums)); }
  // the guided setup
  const wiz = async (retY, aA, aB) => { window.localStorage.clear(); await mount(); await click(btn(/guided setup/i)); await click(btn(/^NEXT/));
    await type(field(/Target retirement year/), retY); await click(btn(/^NEXT/)); await type(field(/ALL RETIREMENT ACCOUNTS/), "900000"); await click(btn(/^NEXT/));
    await type(field(/SOCIAL SECURITY — YOU/), "2600"); await type(field(/SOCIAL SECURITY — SPOUSE/), "1500"); await type(field(/^Claim age/, 0), aA); await type(field(/^Claim age/, 1), aB);
    await click(btn(/^NEXT/)); await click(btn(/^NEXT/)); const rev = (text().match(/Review.{0,260}/) || [""])[0]; await click(btn(/BUILD MY PLAN/)); await flush(400); const p = DG.PORTFOLIO();
    return { rev, y: p.retireYear, yb: p.retireYearB, a: p.incomeSources.ssA, b: p.incomeSources.ssB, tl: DG.PLAN_TIMELINE(), exp: DG.EXPENSES() }; };
  const w = await wiz("2031.5", "65.4", "72");
  if (POST) {
    T("F-3 the guided setup with 2031.5, 65.4 and 72 builds 2031, 65 and 70", w.y === 2031 && w.yb === 2031 && w.a.plannedAge === 65 && w.b.plannedAge === 70, J([w.y, w.yb, w.a, w.b]));
    T("F-4 …prices the benefit at that age: $2,600 at 65 is $3,000 at 67; $1,500 at 70 is $1,210", w.a.tableByAge[67] === 3000 && w.a.tableByAge[65] === 2600 && w.b.tableByAge[67] === 1210 && w.b.tableByAge[70] === 1500, J([w.a.tableByAge, w.b.tableByAge]));
    T("F-5 …its Review line shows what it builds", /retire 2031 ·/.test(w.rev) && /2,600\/mo @65 \+ /.test(w.rev) && /1,500\/mo @70 ·/.test(w.rev), w.rev);
    T("F-6 …and its spending rows meet at the year boundary", w.exp.some(e => e.end === "2030-12") && w.exp.some(e => e.start === "2031-01"), J(w.exp.map(e => [e.start, e.end])));
    const e = await wiz("2031", "", ""); const z = await wiz("", "67", "67"), y3 = new Date().getFullYear() + 3; T("F-7b an empty retirement year is the year the box opens with, three from now (it loaded as 1950)", z.y === y3 && new RegExp(`retire ${y3} ·`).test(z.rev), J([z.y, z.rev])); T("F-7 empty claim-age boxes are 67, the value they open with, for both", e.a.plannedAge === 67 && e.b.plannedAge === 67 && e.tl.ssB_age === 67, J([e.a.plannedAge, e.b.plannedAge]));
  } else {
    T(`F-3 ${KD("D-80")}: the guided setup stores 65.4, and prices $2,600 at 65 as the full-retirement-age amount`, w.a.plannedAge === 65.4 && w.a.tableByAge[67] === 2600, J(w.a));
    const e = await wiz("2031", "", ""); T(`F-4 ${KD("D-80")}: an emptied spouse's box is stored as 0 and read as 63`, e.b.plannedAge === 0 && e.tl.ssB_age === 63, J([e.b.plannedAge, e.tl.ssB_age]));
  }
  // the Income tab's label for a spouse with no stored age
  const K = DG.STORAGE_KEYS(); window.localStorage.clear(); const p = withP(q => { delete q.incomeSources.ssB.plannedAge; q._incomeFromForm = true; }); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(X0)); await mount(); await tab("income");
  const lab = [...text().matchAll(/\(planned age (\d+)\)/g)].map(m => m[1]);
  T(POST ? "F-8 the Income tab names the spouse's claim age the plan uses, 63" : `F-8 ${KD("D-80")}: the Income tab says 67 where the plan uses 63`, DG.PLAN_TIMELINE().ssB_age === 63 && (POST ? lab.includes("63") : !lab.includes("63")), J(lab));
  try { await act(async () => { root.unmount(); }); } catch (e) {}
}
finished = true;
console.log(`\nt121 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
