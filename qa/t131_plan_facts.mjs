// t131 — v6.68: dates, ages and asset classes a plan got wrong without saying so. docs/SCOPE_D48_D88_D89.md, FC-1 to FC-4 (a); D-48, D-88, D-89, D-102, D-104.
//   §A  the date a plan is saved under: the user's own day, in five time zones, on both sides of midnight and of UTC's
//   §B  EXTINCTION, by parser: no plan is dated any other way
//   §C  ages and years: a blank or impossible one is removed and named, a fraction is made whole, and each plan is its plainly written twin's to the bit
//   §D  EXTINCTION: 500 damaged plans
//   §E  asset classes and the mix of money still to come
//   §F  the rendered app: a plan that ends before it retires, the guided setup, My Data, a retirement date already past
//   §G  nothing else moves: engines to the bit on every fixture household, and the declarations that changed
//   §H  every tab, word for word, against v6.67's
//   §P  in Chromium on the built page: the date by clock and time zone, the guided setup's boxes, every tab of a plan that ends early, phones
//   §I  the Field Manual and METHODOLOGY
// usage: node t131_plan_facts.mjs v668   (the v6.67 leg pins each fault)
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "667";           // the prior build — spelled so the registrar cannot widen it
const KD = id => `[KNOWN DEFECT 2026-12-28, ${id} — flips at v6.68]`;
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T131_SECTIONS || process.env.T131_SECTIONS.split(",").includes(x));   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e, sum = a => a.reduce((t, x) => t + x, 0);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(131); Math.random = () => _src();   // before the app loads
const M = await import(`./app_${VER}.mjs`), g = { ...M.__test, ...M.__g, ...M.__engines };
const fx = await import("./tools/fixture/households.mjs");
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES()), NOW = new Date().getFullYear();
const load = (p, x = X0, G = g, more = {}) => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(x), incomeFromForm: true, ...more }); G.applyScenarioProbs(G.PROB_PRESETS().bull.probs); return G.PORTFOLIO(); };
const withP = f => { const p = clone(P0); f(p); return p; }, said = (G = g) => G.PORTFOLIO()._importAdjusted || [];
const shares = (P = g.PORTFOLIO()) => [1, 2, 3, 4].map(k => +((P.bucketActuals || {})[k] || 0).toFixed(6));
// every engine on the plan now loaded, seeded, as one string
const engines = (G = g, stress = false) => { const R = G.PLAN_TIMELINE().targetRetireYear, o = []; for (const [amt, pre] of [[70000, "bull"], [0, "bear"]]) { const W = G.withdrawalPlanSeries({ retireYear: R, rothAmount: amt, scenarioPreset: pre, taxYield: 2 }), q = { retireYear: R, rothAmount: amt, qcdAnnual: 0, taxYield: 2, ...W }; o.push(W.schedule, G.computeTaxPlan(q).rows, G.computeIrmaaPlan(q).rows); }
  _src = mulberry(20261228); o.push(G.runMonteCarlo(R, 60, {})); _src = mulberry(20261228); o.push(G.runExtendedMC(R, 30, 60, { ltcShocks: true, mortality: true })); if (stress) { _src = mulberry(20261228); o.push(G.runStressTests(R, {})); } return J(o); };
const share500 = (n = 4000) => { const R = g.PLAN_TIMELINE().targetRetireYear; _src = mulberry(20261228); return g.runExtendedMC(R, 30, n, { ltcShocks: true, mortality: true, taxInputs: { rothAmount: 70000, qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull" }, rng: mulberry(11) }).success; };
// the guided setup's plan, $900,000 + $80,000, as it writes one
const GS = (o = {}) => ({ asOf: "2026-01-01", nameA: "Sam", nameB: "Pat", single: false, dobA: "1964-06", dobB: "1966-06", retireYear: 2029, retireYearB: 2029, lifeExpA: 88, lifeExpB: 90,
  positions: [{ ticker: "STOCKS", name: "Stock funds (entered total)", balance: 540000, bucket: 3, type: "equity-lb", roth: 150000, trad: 390000, er: .05, planType: "ira", owner: "A" }, { ticker: "BONDS", name: "Bond funds (entered total)", balance: 270000, bucket: 2, type: "bond", roth: 0, trad: 270000, er: .05, planType: "ira", owner: "A" }, { ticker: "CASH", name: "Cash / money market", balance: 90000, bucket: 1, type: "cash", roth: 0, trad: 90000, er: 0, planType: "ira", owner: "A" }],
  otherAccounts: [{ name: "Cash & taxable outside retirement (entered)", balance: 80000 }], household: 980000, bucketActuals: { 1: .1, 2: .3, 3: .6, 4: 0 }, contributions: { monthly401k: 0, hsaMonthly: 0, spouseBMonthly: 0, contribPreTaxA: 0, contribRothA: 0, contribPreTaxB: 0, contribRothB: 0, allocations: {} },
  stateName: "Florida", stateTaxRate: 0, stateCode: "FL", _incomeFromForm: true, homeMoveCash: 0, carRowsV621: true, workRowsV623: true, incomeSources: { ssA: { tableByAge: g.genSSTable(3100, 67), planned: 3100, plannedAge: 67 }, ssB: { tableByAge: g.genSSTable(1900, 67), planned: 1900, plannedAge: 67 }, pension: { amount: 0, owner: "A" } }, ...o });
const GX = [{ cat: "Other", label: "Living expenses (wizard)", amount: 7500, freq: "monthly", start: "2026-01", end: "2028-12", deductible: false, phase: "pre" }, { cat: "Other", label: "Living expenses (wizard)", amount: 6500, freq: "monthly", start: "2029-01", end: "2056-12", deductible: false, phase: "post" }];
if (!DUMP) console.log(`\nt131 — dates, ages and asset classes (${VER})`);

if (ON("A")) {
  console.log("  A — the date");
  if (!POST) T("A-1 there is no helper on this build: §B pins the two UTC dates and the typed 1 January", g.localDay === undefined);
  else {
    // Each zone in a process of its own. The expected day comes from Intl with the zone named, never from the process's own clock.
    const ZONES = ["America/New_York", "Europe/London", "Asia/Tokyo", "Pacific/Honolulu", "America/St_Johns"], bad = []; let n = 0, crossed = 0;
    const code = `const {localDay}=(await import(${J(join(HERE, `app_${VER}.mjs`))})).__g;const o=[];for(const [y,m,d] of [[2026,11,31],[2027,0,1],[2026,2,31],[2026,3,1],[2026,5,30],[2026,8,30],[2028,1,29],[2026,2,8],[2026,10,1]])for(const [h,q] of [[0,0],[0,30],[2,30],[8,0],[12,0],[18,59],[19,0],[20,30],[23,59]]){const t=new Date(y,m,d,h,q);o.push([t.getTime(),localDay(t),t.toISOString().slice(0,10)]);}console.log(JSON.stringify(o));`;
    for (const z of ZONES) {
      const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8", env: { ...process.env, TZ: z }, timeout: 120000 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) { bad.push(z + (r.stderr || "").slice(0, 100)); continue; }
      const f = new Intl.DateTimeFormat("en-CA", { timeZone: z, year: "numeric", month: "2-digit", day: "2-digit" });
      for (const [t, got, utc] of o) { n++; const p = Object.fromEntries(f.formatToParts(new Date(t)).map(x => [x.type, x.value])), want = `${p.year}-${p.month}-${p.day}`; if (got !== want) bad.push([z, got, want]); if (utc !== want) crossed++; }
    }
    T(`A-1 the plan's date is the user's own day at ${n} moments in ${ZONES.length} time zones, among them year ends, quarter ends, a leap day and both clock changes`, !bad.length && n === 405, J(bad.slice(0, 4)));
    T(`A-2 …and at ${crossed} of them the UTC date would have been another day, so the test can fail`, crossed > 100, crossed);
  }
}

if (ON("B")) {
  console.log("  B — by parser");
  const { Parser } = require("acorn"), ast = Parser.extend(require("acorn-jsx")()).parse(SRC, { ecmaVersion: 2022, sourceType: "module" }), S = n => SRC.slice(n.start, n.end);
  const dates = [], iso = [], day = [];
  (function walk(n, fn) { if (!n || typeof n !== "object") return; if (Array.isArray(n)) return n.forEach(x => walk(x, fn)); if (typeof n.type !== "string") return;
    let f = fn; if (/Function/.test(n.type) && n.id) f = [...fn, n.id.name]; if (n.type === "VariableDeclarator" && n.init && /Function/.test(n.init.type) && n.id.name) f = [...fn, n.id.name];
    if (n.type === "ObjectExpression") { const k = n.properties.filter(p => p.key).map(p => p.key.name), a = n.properties.find(p => p.key && p.key.name === "asOf"); if (a && k.includes("positions") && !a.shorthand) dates.push([f.slice(0, 2).join(">"), S(a.value)]); }
    if (n.type === "MemberExpression" && n.property.name === "toISOString") iso.push(f.slice(0, 2).join(">"));
    if (n.type === "CallExpression" && n.callee.name === "localDay") day.push(f.slice(0, 2).join(">"));
    for (const k of Object.keys(n)) if (k !== "start" && k !== "end") walk(n[k], f); })(ast, []);
  const DOORS = ["DataLoader>startFresh", "GuidedWizard>build", "MyDataEditor>buildPortfolio"];
  if (POST) {
    T("B-1 [EXTINCTION] every plan the app writes is dated by localDay(), at its three doors; the example's own date is the only typed one", J(dates.filter(d => d[0]).map(d => d[0]).sort()) === J(DOORS) && dates.filter(d => d[0]).every(d => d[1] === "localDay()") && dates.filter(d => !d[0]).length === 1 && J(day.sort()) === J(DOORS), J(dates));
    T("B-2 [EXTINCTION] toISOString is left in two places, both a moment and neither a plan's date: the save's stamp and the backup's", J(iso.sort()) === J(["MyDataEditor>handleExport", "saveToStorage"]), J(iso));
  } else T(`B-1 ${KD("D-48")}: My Data and Start Fresh date a plan in UTC, and the guided setup on 1 January`, iso.length === 4 && dates.some(d => d[0] === DOORS[1] && d[1] === "`${yr}-01-01`") && dates.some(d => d[0] === DOORS[2] && /toISOString/.test(d[1])), J([dates, iso]));
}

const TEXT = age => `Social Security Benefit Tables\nSpouse A — 62:$2,483  63:$2,676  64:$2,886  65:$3,160  **${age}:$3,716**  70:$4,707\n`;
if (ON("C")) {
  console.log("  C — ages and years");
  const twin = (nm, a, b, line, x = X0) => { const A = load(a, x), n = said().slice(), ea = engines(), ta = J(g.PLAN_TIMELINE()); load(b, x); const same = ea === engines(), t = g.PLAN_TIMELINE(), tb = J(t); return { A, n, same, tl: ta === tb, line: n.some(m => line.test(m)), nm }; };
  const ok = (id, r, one = true) => T(`${id} ${r.nm}`, r.same && r.line && (!one || r.n.length === 1), J([r.same, r.n]));
  if (POST) {
    for (const v of [0, "", "  ", "0", false]) ok("C-1", twin(`a plan-to age left blank (${J(v)}) is removed, the model uses 90, and every engine reads the plan that says 90`, withP(p => { p.lifeExpA = v; }), withP(p => { p.lifeExpA = 90; }), /^Life expectancy \(first person\): none was entered; the model uses 90$/));
    ok("C-2", twin("…the spouse's too", withP(p => { p.lifeExpB = 0; }), withP(p => { p.lifeExpB = 90; }), /^Life expectancy \(second person\): none was entered; the model uses 90$/));
    for (const v of [8, 49, 49.9, "8", -3]) ok("C-3", twin(`a plan-to age under 50 (${J(v)}) is removed, not raised to 50`, withP(p => { p.lifeExpA = v; }), withP(p => { p.lifeExpA = 90; }), new RegExp(`^Life expectancy \\(first person\\): ${J(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} is under 50 and was removed; the model uses 90$`)));
    for (const [v, w] of [[87.5, 88], [87.01, 88], ["86.2", 87], [119.5, 120], [130, 120], [50.1, 51]]) ok("C-4", twin(`${J(v)} becomes ${w}: a fraction goes up, 120 is the most`, withP(p => { p.lifeExpB = v; }), withP(p => { p.lifeExpB = w; }), new RegExp(`^Life expectancy \\(second person\\): ${v} → ${w}$`)));
    for (const v of [50, 88, 120, "88"]) { load(withP(p => { p.lifeExpA = v; })); T(`C-5 a whole age in range (${J(v)}) is kept, as a number, unannounced`, g.PORTFOLIO().lifeExpA === Number(v) && !said().length, J([g.PORTFOLIO().lifeExpA, said()])); }
    for (const v of ["abc", 1e999]) ok("C-6", twin(`${J(v) === "null" ? "1e999" : J(v)} is not a number: removed, 90 named`, withP(p => { p.lifeExpA = v === Infinity ? "1e999" : v; }), withP(p => { p.lifeExpA = 90; }), /was not a number and was removed; the model uses 90$/));
    { const p = withP(q => { q.single = true; q.lifeExpB = 0; q.dobB = "66"; }); load(p); const n = said(); T("C-7 on a plan for one person, the second person's blank age and unreadable date say they are not used", n.length === 2 && n.every(m => /; this plan is for one person, so it is not used$/.test(m)), J(n)); }
    ok("C-8", twin("an unreadable birth year is removed and the notice names the date the model uses", withP(p => { p.dobA = "64-06"; }), withP(p => { p.dobA = "1963-09"; }), /^Birth date \(first person\): "64-06" could not be read and was removed; the model uses Sep 1963$/));
    ok("C-9", twin("…and the spouse's", withP(p => { p.dobB = "1970.5-06"; }), withP(p => { p.dobB = "1966-03"; }), /the model uses Mar 1966$/));
    for (const v of [0, "", " "]) ok("C-10", twin(`a retirement year of ${J(v)} is a missing one, not 1950: the model uses 2029`, withP(p => { p.retireYear = v; p.retireYearB = 2029; }), withP(p => { p.retireYear = 2029; p.retireYearB = 2029; }), /^Retirement year: none was entered, so the model uses 2029$/));
    ok("C-11", twin("a retirement year that is not a number names 2029 too", withP(p => { p.retireYear = "soon"; p.retireYearB = 2029; }), withP(p => { p.retireYear = 2029; p.retireYearB = 2029; }), /^Retirement year: "soon" was not a number and was removed; the model uses 2029$/));
    const rent = (a, b) => withP(p => { p.incomeStreams = [{ label: "Rent", kind: "rental", owner: "joint", monthly: 1500, startYear: a, endYear: b, cola: true, tax: "ordinary" }]; });
    { const r = twin("a stream from 2030.5 to 2040.5 becomes 2031 to 2040, and the notice says both", rent(2030.5, 2040.5), rent(2031, 2040), /^Income stream "Rent" start year: 2030\.5 → 2031$/); T(`C-12 ${r.nm}`, r.same && r.n.length === 2 && r.n[1] === 'Income stream "Rent" end year: 2040.5 → 2040', J(r.n)); }
    { load(rent("abc", "x")); T("C-13 a start or end that is not a number says how it is read", said().length === 2 && /it is read as already started$/.test(said()[0]) && /it is read as for life$/.test(said()[1]), J(said())); }
    for (const [v, w] of [[60, 62], [72, 70]]) { const p = withP(q => { delete q._incomeFromForm; delete q.incomeSources; }); g.applyLoadedData({ portfolio: clone(p), expenses: clone(X0), masterPrompt: TEXT(v) }); T(`C-14 a claim age of ${v} read from the plan's text is ${w}, and is named`, g.PLAN_TIMELINE().ssA_age === w && said().some(m => m === `Social Security claim age (first person, from the plan's text): ${v} → ${w}`), J([g.PLAN_TIMELINE().ssA_age, said()])); }
    { const p = withP(q => { delete q._incomeFromForm; delete q.incomeSources; }); g.applyLoadedData({ portfolio: clone(p), expenses: clone(X0), masterPrompt: TEXT(67) }); T("C-15 …and one of 67 is kept, unannounced", g.PLAN_TIMELINE().ssA_age === 67 && g.PORTFOLIO().incomeSources.ssA.planned === 3716 && !said().length, J([g.PLAN_TIMELINE().ssA_age, g.PORTFOLIO().incomeSources.ssA, said()])); }
    { load(withP(p => { p.lifeExpA = 0; p.dobA = "x"; })); const once = J({ ...g.PORTFOLIO(), _importAdjusted: null }), n = said().length; load(g.PORTFOLIO()); T("C-16 a second load of the plan changes nothing and says nothing", n === 2 && !said().length && J({ ...g.PORTFOLIO(), _importAdjusted: null }) === once, J(said())); }
    // the size of it, on the plan the scope measured
    load(GS(), GX); const both = share500(); load(GS({ lifeExpA: 0 }), GX); const blank = share500(); load(GS({ lifeExpA: 90 }), GX); const ninety = share500(); load(GS({ lifeExpA: 50 }), GX); const fifty = share500();
    T("C-17 the guided setup's $980,000 plan with a blank age reads as the plan to 90, not the better-looking one to 50", blank === ninety && Math.abs(blank - both) < .05 && fifty - both > .1, J([both, blank, ninety, fifty]));
  } else {
    load(withP(p => { p.lifeExpA = 0; })); const z = g.PORTFOLIO().lifeExpA, n = said().slice(); load(withP(p => { p.lifeExpA = 8; })); T(`C-1 ${KD("D-88")}: a blank plan-to age, and an 8, become 50`, z === 50 && g.PORTFOLIO().lifeExpA === 50 && /0 → 50/.test(n[0]), J([z, n]));
    load(GS(), GX); const both = share500(); load(GS({ lifeExpA: 0 }), GX); const a = share500(); load(GS({ lifeExpB: 0 }), GX); const b = share500(); T(`C-2 ${KD("D-88")}: the guided setup's plan looks better by over 10 points with the first person's age blank, and by over 20 with the spouse's`, a - both > .1 && b - both > .2, J([both, a, b]));
    load(withP(p => { p.lifeExpB = 87.5; })); T(`C-3 ${KD("D-88")}: 87.5 is kept, unannounced`, g.PORTFOLIO().lifeExpB === 87.5 && !said().length);
    load(withP(p => { p.retireYear = 0; })); T(`C-4 ${KD("D-88")}: a retirement year of 0 becomes 1950`, g.PORTFOLIO().retireYear === 1950);
    load(withP(p => { p.dobA = "64-06"; })); T(`C-5 ${KD("D-88")}: an unreadable birth year is removed and the date used instead is not named`, /could not be read and was removed$/.test(said()[0]) && g.PLAN_TIMELINE().dobA.year === 1963, J(said()));
    load(withP(p => { p.incomeStreams = [{ label: "Rent", kind: "rental", owner: "joint", monthly: 1500, startYear: 2030.5, endYear: 2040.5 }]; })); T(`C-6 ${KD("D-88")}: a stream's half years are kept, unannounced`, g.PORTFOLIO().incomeStreams[0].startYear === 2030.5 && !said().length);
    const p = withP(q => { delete q._incomeFromForm; delete q.incomeSources; }); g.applyLoadedData({ portfolio: p, expenses: clone(X0), masterPrompt: TEXT(60) }); T(`C-7 ${KD("D-88")}: a claim age of 60 in the plan's text is paid from 60`, g.PLAN_TIMELINE().ssA_age === 60, g.PLAN_TIMELINE().ssA_age);
  }
}

if (ON("D") && POST) {
  console.log("  D — extinction");
  const rnd = mulberry(668), pick = a => a[Math.floor(rnd() * a.length)], bad = [], seen = {};
  const age = () => pick([0, "", " ", 8, 49.5, 50, 62, 87.5, 88, "88", "87.2", 130, "x", -4, null, undefined, 1e9]), yr = () => pick([0, "", 1949, 2027, 2029.5, 2031, "2033", "2034.5", 2300, "soon", null]), cl = () => pick([0, "", 60, 62, 65.4, "67", 70, 72, "x", null]), dob = () => pick(["1964-06", "64-06", "1970.5-06", "1964-01-01", "", "x", "9999-01-01", null]), sy = () => pick([0, "", 1800, 2030.5, 2031, "2032", "2032.5", "x", 9999, 1e9]);
  const TY = ["cash", "tips", "bond", "equity-lb", "equity-intl", "hedge-gold", undefined, "odd"], CLASS = { cash: 1, tips: 2, bond: 2, "equity-lb": 3, "equity-intl": 3, "hedge-gold": 4 };
  for (let i = 0; i < 500; i++) {
    const p = clone(P0); p.single = rnd() < .4; for (const [k, f] of [["lifeExpA", age], ["lifeExpB", age], ["retireYear", yr], ["retireYearB", yr], ["dobA", dob], ["dobB", dob]]) if (rnd() < .5) { p[k] = f(); if (p[k] == null) delete p[k]; }
    for (const k of ["ssA", "ssB"]) if (rnd() < .5) { p.incomeSources[k].plannedAge = cl(); if (p.incomeSources[k].plannedAge == null) delete p.incomeSources[k].plannedAge; }
    if (rnd() < .5) p.incomeStreams = [0, 1].map(n => ({ label: `S${n}`, kind: "rental", owner: "joint", monthly: 100, startYear: sy(), endYear: sy(), cola: true, tax: "ordinary" }));
    if (rnd() < .5) p.positions.forEach(q => { if (rnd() < .5) { q.type = pick(TY); if (q.type === undefined) delete q.type; const b = pick([undefined, 0, 7, "2", null, "x"]); if (b === undefined) delete q.bucket; else q.bucket = b; } });
    if (rnd() < .3) p.bucketActuals = pick([{ 1: 0, 2: 0, 3: 0, 4: 0 }, undefined, {}]); if (rnd() < .2) delete p.total401k; if (rnd() < .1) { p.positions = []; p.otherAccounts = []; p.household = 0; p.total401k = 0; p.bucketActuals = { 1: 0, 2: 0, 3: 0, 4: 0 }; }
    const in0 = clone(p); let P; try { P = load(p); } catch (e) { bad.push(["threw", e.message, J(in0).slice(0, 200)]); continue; }
    const tl = g.PLAN_TIMELINE(), N = said(), has = re => N.some(m => re.test(m)), whole = v => Number.isInteger(v), out = (why, ...x) => bad.push([i, why, ...x, N]);
    // ages: whole, 50 to 120, never raised to 50; every change named, with the value used
    for (const [k, who] of [["lifeExpA", "first"], ["lifeExpB", "second"]]) { const v = in0[k], line = N.filter(m => m.startsWith(`Life expectancy (${who} person)`)), n = Number(v), real = v != null && Number.isFinite(n) && n >= 50;
      if (v == null) { if (line.length || P[k] !== undefined) out("missing age", v, P[k]); }
      else if (!real) { if (P[k] !== undefined || line.length !== 1 || !(p.single && k === "lifeExpB" ? /it is not used$/ : new RegExp(`the model uses ${tl[k]}$`)).test(line[0]) || (!(p.single && k === "lifeExpB") && tl[k] !== 90)) out("bad age", v, P[k], tl[k]); seen.age = (seen.age || 0) + 1; }
      else { const w = Math.min(120, Math.ceil(n)); if (P[k] !== w || typeof P[k] !== "number" || line.length !== (w !== n ? 1 : 0)) out("age", v, P[k]); } }
    for (const [k, nm] of [["retireYear", "Retirement year:"], ["retireYearB", "Retirement year (second person):"]]) { const v = in0[k], n = Number(v); if (P[k] !== undefined && P[k] !== 0 && P[k] !== "" && !(whole(P[k]) && P[k] >= 1950 && P[k] <= NOW + 60)) out("year", v, P[k]); if (k === "retireYear" && v != null && n === 0 && (P[k] !== undefined || !has(/^Retirement year: none was entered, so the model uses 2029$/))) out("blank year", v, P[k]); if (v != null && n !== 0 && P[k] !== n && !N.some(m => m.startsWith(nm))) out("year unsaid", v, P[k]); }
    if (!whole(tl.targetRetireYear) || !whole(tl.lifeExpA) || !whole(tl.lifeExpB) || !whole(tl.dobA.year) || tl.dobA.year < 1900) out("timeline", J(tl).slice(0, 200));
    for (const [k, who] of [["dobA", "first"], ["dobB", "second"]]) { const v = in0[k]; if (v && !/\d{4}-\d/.test(v) && !N.some(m => m.startsWith(`Birth date (${who} person)`) && (p.single && who === "second" ? /not used$/ : /the model uses [A-Z][a-z]{2} \d{4}$/).test(m))) out("date unsaid", v); }
    for (const k of ["ssA", "ssB"]) { const v = P.incomeSources[k].plannedAge; if (v && !(whole(v) && v >= 62 && v <= 70)) out("claim", in0.incomeSources[k].plannedAge, v); }
    for (const [n, s] of (P.incomeStreams || []).entries()) for (const f of ["startYear", "endYear"]) { const v = in0.incomeStreams[n][f], w = s[f]; if (w && !whole(w)) out("stream", v, w); if (v && Number(v) !== w && !N.some(m => m.includes(`"S${n}" ${f === "startYear" ? "start" : "end"} year`))) out("stream unsaid", v, w); if (Number.isFinite(Number(v)) && Number(v) >= 1900 && Number(v) <= 9999 && w !== (f === "startYear" ? Math.ceil : Math.floor)(Number(v))) out("stream rounding", v, w); }
    // classes: 1 to 4 everywhere; a missing one from the type, else stocks, and named; the shares add to 1 and are the holdings' when the plan had none
    P.positions.forEach((q, n) => { const v = in0.positions[n], h = Number(v.bucket), had = [1, 2, 3, 4].includes(h); if (q.bucket !== (had ? h : CLASS[v.type] || 3)) out("class", v.bucket, v.type, q.bucket); if (!had && !N.some(m => m.startsWith(`Holding "${v.name}": it has no asset class`))) out("class unsaid", v.name); if (!had) seen.cls = (seen.cls || 0) + 1; });
    if (!near(sum(shares(P)), 1, 1e-5)) out("shares", J(P.bucketActuals));
    if (P.positions.length && !sum([1, 2, 3, 4].map(k => Number((in0.bucketActuals || {})[k]) || 0))) { const t = sum(P.positions.map(q => q.balance)), w = [1, 2, 3, 4].map(b => +(sum(P.positions.filter(q => q.bucket === b).map(q => q.balance)) / t).toFixed(6)); if (J(w) !== J(shares(P)) || !has(/^Asset mix: the plan carried no shares/)) out("shares not worked out", w, shares(P)); seen.sh = (seen.sh || 0) + 1; }
    const tot = sum(P.positions.map(q => q.balance)); if (tot && P.total401k !== tot) out("retirement total", P.total401k, tot);
    if (N.some(m => typeof m !== "string" || /undefined|NaN|null/.test(m))) out("a notice that says nothing");
    const first = J({ ...P, _importAdjusted: null }); load(P); if (said().length || J({ ...g.PORTFOLIO(), _importAdjusted: null }) !== first) out("second load", J(said()));
  }
  T("D-1 [EXTINCTION] on 500 damaged plans every age, year and class is whole and in range, no age was raised to 50, every change is named with what is used instead, and a second load changes nothing", bad.length === 0, `${bad.length}: ${J(bad[0])}`);
  T("D-2 …and the damage was there to find: ages, classes and shares by the hundred", seen.age > 100 && seen.cls > 200 && seen.sh > 100, J(seen));
}

if (ON("E")) {
  console.log("  E — asset classes, and money still to come");
  const Z = { 1: 0, 2: 0, 3: 0, 4: 0 }, one = (type, more = {}) => withP(p => { p.positions = [{ ticker: "X", name: "X fund", balance: 900000, trad: 900000, roth: 0, owner: "A", planType: "ira", er: 0, ...(type ? { type } : {}), ...more }]; p.total401k = 900000; p.household = 1050000; p.otherAccounts = [{ name: "Savings", balance: 150000, owner: "JT", taxType: "taxable" }]; p.bucketActuals = clone(Z); });
  const nothing = (f = () => {}) => withP(p => { p.positions = []; p.otherAccounts = []; p.total401k = 0; p.household = 0; p.bucketActuals = clone(Z); p.homeMoveCash = 0; f(p); }), penny = f => { const p = nothing(f); p.otherAccounts = [{ name: "Savings", balance: .01, owner: "JT", taxType: "taxable" }]; p.household = .01; return p; };
  const own = (w, o = {}) => withP(p => { p.positions = []; p.otherAccounts = [{ name: "Savings", balance: 1500000, owner: "JT", taxType: "taxable" }]; p.total401k = 0; p.household = 1500000; p.bucketActuals = w; Object.assign(p, o); });
  if (POST) {
    for (const [t, b] of [["cash", 1], ["tips", 2], ["bond", 2], ["equity-lb", 3], ["hedge-gold", 4], [undefined, 3], ["odd", 3]]) { const P = load(one(t)), e = engines(g, b === 2), n = said(); const Q = load({ ...one(t, { bucket: b }), bucketActuals: { ...Z, [b]: 1 } }); T(`E-1 a $900,000 holding with ${t ? `the type "${t}"` : "no type"} and no class is class ${b}: every engine is its classed twin's, and the notice names it`, P.positions.length === 1 && e === engines(g, b === 2) && Q.positions[0].bucket === b && n.length === 2 && n[0].startsWith('Holding "X fund": it has no asset class, so it is read as ') && /worked out from the holdings \(100% /.test(n[1]), J([e === engines(g, b === 2), n])); }
    load(one("equity-lb", { bucket: 3 })); { const n = said(); T("E-2 a class that is there with shares all zero: worked out from the holdings, and named", J(shares()) === "[0,0,1,0]" && n.length === 1 && /^Asset mix: the plan carried no shares, so they were worked out from the holdings \(100% stocks\)$/.test(n[0]), J(n)); }
    { load(P0); const e = engines(); for (const v of [undefined, {}, clone(Z)]) { load(withP(p => { if (v) p.bucketActuals = v; else delete p.bucketActuals; })); let r; try { r = engines(); } catch (x) { r = "threw " + x.message; } T(`E-3 the example with its shares ${v ? J(v) : "missing"} is the example to the bit`, r === e, J([shares(), r.slice(0, 60)])); } }
    { load(P0); const e = engines(); load(withP(p => { p.positions.forEach(q => { q.bucket = String(q.bucket); }); })); T("E-4 classes stored as text are read as numbers, unannounced", engines() === e && !said().length && g.PORTFOLIO().positions.every(q => typeof q.bucket === "number")); }
    { load(P0); const e = engines(); const w = withP(p => { const q = p.positions[0], t = p.total401k - q.balance; p.positions.forEach(x => { p.bucketActuals[x.bucket] = 0; }); p.positions.slice(1).forEach(x => { p.bucketActuals[x.bucket] += x.balance / t; }); p.total401k = t; delete q.bucket; }); load(w); T("E-5 a plan v6.67 restored without the holding that had no class (its total and shares leave it out) is put right, and says so", engines() === e && g.PORTFOLIO().total401k === P0.total401k && said().some(m => /the plan's shares left a holding out/.test(m)), J([g.PORTFOLIO().total401k, said()])); }
    // money still to come
    const R40 = p => { p.retireYear = 2041; p.retireYearB = 2041; p.contributions = { contribPreTaxA: 4000, contribRothA: 0, contribPreTaxB: 0, contribRothB: 0, hsaMonthly: 0, allocations: {} }; };
    { const p50 = p => { load(p); _src = mulberry(20261228); const r = g.runExtendedMC(g.PLAN_TIMELINE().targetRetireYear, 20, 400, { rng: mulberry(9) }); return r.p50; }, a = p50(nothing(R40)), b = p50(penny(R40)); load(nothing(R40)); T("E-6 nothing saved yet and $4,000 a month to come: the mix is the assumed 60/40, and the Monte Carlo's median is that of the same plan with a cent saved", J(shares()) === "[0,0.4,0.6,0]" && g.PORTFOLIO()._mixFrom === "assumed" && near(a, b, 5) && a > 100000, J([shares(), a, b])); }
    load(nothing(p => { R40(p); p.noHoldingsMix = { stocks: 20, bonds: 50, cash: 30 }; })); T("E-7 …or the mix entered in My Data", J(shares()) === "[0.3,0.5,0.2,0]" && g.PORTFOLIO()._mixFrom === "entered", J(shares()));
    for (const [nm, f, w] of [["a Roth contribution", p => { p.contributions = { contribRothA: 10 }; }, true], ["the spouse's", p => { p.contributions = { contribPreTaxB: 10 }; }, true], ["the spouse's on a plan for one", p => { p.single = true; p.contributions = { contribPreTaxB: 10 }; }, false], ["an HSA", p => { p.contributions = { hsaMonthly: 5 }; }, true], ["a bonus deferral", p => { p.contributions = { annualBonus: 10000, bonusDeferralPct: 6 }; }, true], ["a bonus with nothing deferred", p => { p.contributions = { annualBonus: 10000 }; }, false], ["cash from a home move", p => { p.contributions = {}; p.homeMoveCash = 200000; }, true], ["a home move that costs money", p => { p.contributions = {}; p.homeMoveCash = -200000; }, false], ["nothing", p => { p.contributions = {}; }, false]]) { load(nothing(f)); T(`E-8 nothing saved, and ${nm}: ${w ? "a mix" : "no mix, as before"}`, (g.PORTFOLIO()._mixFrom === "assumed") === w && near(sum(shares()), w ? 1 : 0), J([g.PORTFOLIO()._mixFrom, shares()])); }
    load(own({ 1: .1, 2: .7, 3: .2, 4: 0 })); T("E-9 an old plan with shares of its own keeps them in the projections, unannounced", J(shares()) === "[0.1,0.7,0.2,0]" && g.PORTFOLIO()._mixFrom === undefined && !said().length);
  } else {
    const P = load(one("bond")), W = g.withdrawalPlanSeries({ retireYear: 2029, rothAmount: 0, scenarioPreset: "bull", taxYield: 2 }).schedule[0]; T(`E-1 ${KD("D-89")}: a $900,000 bond fund with no class leaves the shares at 0 and the Withdrawal tab without it`, sum(shares(P)) === 0 && !said().length && W.b1 + W.b2 + W.b3 + W.b4 < 200000, J([shares(P), W.b1, W.b2, W.b3, W.b4]));
    load(nothing()); T(`E-2 ${KD("D-89")}: with nothing saved yet, $${P0.contributions.contribPreTaxA || P0.contributions.monthly401k} a month to come has no mix`, sum(shares()) === 0 && g.PORTFOLIO()._mixFrom === undefined);
  }
}

if (ON("F") || DUMP) {
  if (!DUMP) console.log("  F — the rendered app");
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
  const type = async (x, v) => { if (!x) return false; const d = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value"); try { await act(async () => { d.set.call(x, v); x.dispatchEvent(new window.Event("input", { bubbles: true })); }); } catch (e) {} await flush(40); return true; };
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); root = null; } };
  const mount = async () => { await unmount(); _src = mulberry(20261228); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = X0) => { await unmount(); window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); await mount(); };
  const btns = () => [...BD().querySelectorAll("button")], btn = re => btns().find(b => re.test(b.textContent || "")), Q = s => BD().querySelector(s), QA = s => [...BD().querySelectorAll(s)];
  const text = (e = BD()) => { const w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += " " + n.nodeValue; } return s.replace(/\s+/g, " ").trim(); };
  const tx = e => (e ? e.textContent : "").replace(/\s+/g, " ").trim();   // as printed: no space between a sentence's pieces
  const field = (re, k = 0) => { const l = QA("label").filter(x => re.test(x.textContent || ""))[k]; return l && l.parentElement.querySelector("input"); };
  const tabNames = () => QA("button.tab").map(b => b.textContent.trim().toLowerCase()), showAll = async () => { await click(btn(/SHOW ALL TABS/)); };
  const tab = async n => { if (!tabNames().includes(n)) await showAll(); await click(QA("button.tab").find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); return text(); };
  const settle = async n => { let a = n ? await tab(n) : text(), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  const stored = () => JSON.parse(window.localStorage.getItem(PX + K.portfolio) || "{}"), broken = () => /Something went wrong/.test(text());
  if (DUMP) { const which = process.argv[5] || "example", p = which === "example" ? P0 : which === "guided" ? GS() : fx.build(g, which); await open(p, which === "guided" ? GX : X0); await flush(2500); const o = {}; await showAll(); for (const n of tabNames()) if (!/^(docs|skins)$/.test(n)) o[n] = await settle(n); writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }
  const OPEN = ["my data", "expenses", "checklist", "exit plan", "positions", "skins", "docs", "verify", "events"];
  const single = (le, o = {}) => withP(p => { p.single = true; p.lifeExpA = le; Object.assign(p, o); });   // born 1964: to 65 is 2029, the retirement year
  if (POST) {
    // 1 · a plan that ends before it retires
    for (const [nm, p, year, words, plus] of [["one person to 64", single(64), 2028, /This plan ends in 2028, before it retires in 2029\. Check the plan-to age on My Data\./, 0], ["a couple to 64 and 62", withP(q => { q.lifeExpA = 64; q.lifeExpB = 62; }), 2028, /This plan ends in 2028, before it retires in 2029\. Check the plan-to ages on My Data\./, 0],
      ["one person to 65, the retirement year, moved a year later", single(65), 2029, /This plan ends in 2029, before it retires in 2030\. Check the plan-to age on My Data, or go back to retiring in 2029 with the cards above\./, 1], ["one person who retired in 2020 with a plan that ran to 2024", single(60, { retireYear: 2020 }), 2024, new RegExp(`This plan ends in 2024, and it is dated ${P0.asOf}, so it has no year left\\. Check the plan-to age on My Data\\.`), 0]]) {
      await open(p); await showAll(); if (plus) await click(QA("button.rbtn")[2]); await flush(600); const shown = [], off = [], names = tabNames();
      for (const n of names) { const t = await tab(n), m = Q("[data-dc-plan-ends-early]"); if (broken() || /NaN|undefined|Infinity/.test(t)) off.push([n, (t.match(/.{40}(NaN|undefined|Infinity).{20}/) || ["crash"])[0]]); if (m) { shown.push(n); if (!words.test(tx(m))) off.push([n, tx(m)]); } const on = QA("button.tab.on").map(b => b.textContent.trim().toLowerCase()); if (J(on) !== J([n])) off.push([n, "selected", on]); }
      T(`F-1 ${nm}: every tab that projects says when the plan ends, the nine that do not stay open, and nothing breaks`, names.length === 26 && !off.length && J(names.filter(n => !shown.includes(n)).sort()) === J([...OPEN].sort()), J([off.slice(0, 3), names.filter(n => !shown.includes(n))]));
      const head = text(QA("div").find(d => /^\s*Success rate/i.test(d.textContent) && d.children.length >= 3)), cards = QA("button.rbtn").map(b => text(b)); T("F-2 …no success rate in the heading, and the cards say when the plan ends", /—/.test(head) && !/\d%/.test(head) && cards.some(c => c.includes(`The plan ends in ${year}`)) && cards.filter(c => c.includes("The plan ends in")).every(c => !/%|median/.test(c)), J([head.slice(0, 80), cards]));
      if (plus) { await tab("taxes"); await click(QA("button.rbtn")[1]); await flush(600); T("F-3 …and back at the planned year the Taxes tab is there again", !Q("[data-dc-plan-ends-early]") && /Social Security/i.test(text()) && !broken()); }
      else if (/couple/.test(nm)) { await tab("taxes"); await click(Q("[data-dc-plan-ends-early] button")); T("F-4 the message's button opens My Data", tx(Q("button.tab.on")).toLowerCase() === "my data" && !!field(/plan to age/i)); await type(field(/plan to age/i, 0), "88"); await click(btn(/save & apply/i)); await flush(500); await tab("taxes"); T("F-5 …and with an age of 88 saved the tabs are back", !Q("[data-dc-plan-ends-early]") && !broken() && stored().lifeExpA === 88, J([stored().lifeExpA, text().slice(0, 200)])); }
    }
    { await open(single(65)); await showAll(); const off = []; for (const n of tabNames()) { const t = await tab(n); if (broken() || Q("[data-dc-plan-ends-early]") || /NaN|undefined/.test(t)) off.push(n); } T("F-6 a plan that ends in its retirement year still has that year: every tab is drawn", !off.length, J(off)); await flush(1500); const sys = (window.__sys = "", await tab("ask ai")); T("F-7 …and Ask AI is not given a success rate for the later year, which the plan does not reach", /Retire 2029: success/.test(sys) && !/Retire 2030: success/.test(sys), (sys.match(/Retire 20\d\d: success.{0,40}/g) || []).join(" | ")); }
    { await open(withP(p => { p.lifeExpA = 64; })); await showAll(); const off = []; for (const n of ["taxes", "withdrawal", "backtest", "survivor"]) { const t = await tab(n); if (broken() || Q("[data-dc-plan-ends-early]") || /NaN|undefined/.test(t)) off.push(n); } T("F-26 a couple whose first person does not reach retirement is still projected: the plan runs to the spouse's age", !off.length && DG.planEndYear() === 1966 + P0.lifeExpB, J([off, DG.planEndYear()])); }
    // 2 · a retirement date already past (D-104)
    { await open(withP(p => { p.asOf = "2026-12-28"; p.retireYear = 2027; p.retireYearB = 2027; })); await flush(2500); const c = QA("button.rbtn").map(b => text(b)); T("F-8 a retirement date before the plan's own says so where $NaNM stood; the others keep their median", /Jan 1, 2026/.test(c[0]) && /this date has passed/.test(c[0]) && !/NaN/.test(c.join()) && /median@retire: \$\d/.test(c[1]) && /median@retire: \$\d/.test(c[2]), J(c)); await showAll(); const a = await tab("ask ai"); T("F-9 …and the Ask AI context says so too", /Retire 2026: success[^;]*, this date is before the plan's own date, so no balance at retirement, end p10/.test(a) && !/NaN/.test(a), (a.match(/Retire 2026.{0,140}/) || [""])[0]); }
    // 3 · the guided setup
    const wiz = async (one = false) => { await unmount(); window.localStorage.clear(); await mount(); await click(btn(/guided setup/i)); if (one) await click(btn(/JUST ME/)); }, nx = () => click(btn(/^NEXT/)), step = () => (text().match(/STEP (\d) OF 6/) || [])[1], need = () => { return tx(Q("[data-dc-wizard-needs]")); };
    { const off = []; await wiz(); T("F-10 the guided setup opens with nothing asked for", !need() && step() === "1");
      for (const v of ["", "64", "1970.5", "0", "1899", String(NOW + 1), "19640", "-1964"]) for (const k of [0, 1]) { await type(field(/BIRTH YEAR/i, k), v); await nx(); const w = need(), who = k ? "Your spouse" : "You"; if (step() !== "1" || !w.includes(`${who}: enter the four-digit birth year, such as ${NOW - 62}.`) || w.split("⚠").length !== 2) off.push([v, k, step(), w]); await type(field(/BIRTH YEAR/i, k), "1964"); if (need()) off.push([v, k, "still asked", need()]); }
      T("F-11 a birth year that is blank, two digits, a fraction or impossible stops at NEXT and says what is needed, for each person, until it is right", !off.length, J(off.slice(0, 3))); }
    { const off = []; await type(field(/BIRTH YEAR/i, 1), "1966"); await type(field(/FIRST NAME — SPOUSE/i), "Pat"); await nx(); if (step() !== "2") off.push("did not go on");
      for (const [v, re] of [["", /enter a whole plan-to age from 50 to 120, such as 88\./], ["8", /enter a whole plan-to age/], ["87.5", /enter a whole plan-to age/], ["121", /enter a whole plan-to age/], ["55", /age 55 was in 20\d\d\. Enter an age still ahead, such as 88\./], [String(NOW - 1964), new RegExp(`age ${NOW - 1964} is in ${NOW}\\. Enter an age still ahead`)]]) for (const k of [0, 1]) { if (k && v === String(NOW - 1964)) continue; await type(field(/PLAN-TO AGE/i, k), v); await nx(); const w = need(); if (step() !== "2" || !re.test(w) || !w.includes(k ? "Pat:" : "You:") || w.split("⚠").length !== 2) off.push([v, k, step(), w]); await type(field(/PLAN-TO AGE/i, k), "88"); if (need()) off.push([v, k, "still asked"]); }
      T("F-12 a plan-to age that is blank, short, a fraction, over 120 or already past stops there too", !off.length, J(off.slice(0, 3)));
      await type(field(/PLAN-TO AGE/i, 1), "90"); await nx(); await type(field(/ALL RETIREMENT ACCOUNTS/), "900000"); await nx(); await type(field(/SOCIAL SECURITY — YOU/), "3100"); await type(field(/SOCIAL SECURITY — SPOUSE/), "1900"); await nx(); await type(field(/EXPECTED SPENDING IN RETIREMENT/), "6500"); await nx(); const rev = (tx(BD()).match(/Review.{0,330}/) || [""])[0]; T("F-13 the Review line gives both birth years and plan-to ages, and a dollar sign on each benefit", /You \(born 1964, to age 88\) & Pat \(born 1966, to age 90\) · retire 20\d\d · \$900,000/.test(rev) && /SS \$3,100\/mo @67 \+ \$1,900\/mo @67/.test(rev), rev);
      const d0 = DG.localDay(); await click(btn(/BUILD MY PLAN/)); await flush(500); const p = stored(), d1 = DG.localDay(); T("F-14 the plan is built with those ages and dated today", p.lifeExpA === 88 && p.lifeExpB === 90 && p.dobA === "1964-06" && p.dobB === "1966-06" && [d0, d1].includes(p.asOf) && !(p._importAdjusted || []).length, J([p.asOf, d0, p.lifeExpA, p.dobA, p._importAdjusted])); }
    { await wiz(true); await type(field(/BIRTH YEAR/i), ""); await nx(); const a = need(); await type(field(/BIRTH YEAR/i), "1964"); await nx(); await type(field(/PLAN-TO AGE/i), ""); await nx(); const b = need(); T("F-15 for one person only the one box is asked for", a.split("⚠").length === 2 && b.split("⚠").length === 2 && /^⚠ You: /.test(a) && /^⚠ You: /.test(b), J([a, b])); }
    // a first plan by Start Fresh
    { await unmount(); window.localStorage.clear(); await mount(); await click(btn(/start fresh/i)); await flush(500); T("F-16 Start Fresh dates its plan today", stored().asOf === DG.localDay(), stored().asOf); }
    // 4 · My Data
    { await open(withP(p => { p.lifeExpA = 50; })); await tab("my data"); const w = tx(Q("[data-dc-age-passed-notice]")); T("F-17 a saved plan-to age of 50 is pointed out: already reached, looks better than it is, and where it came from; nothing is changed", /plan-to age, 50, was reached in 2014, before this plan begins/.test(w) && /much better than it is/.test(w) && /left blank in the guided setup was saved as 50/.test(w) && DG.PORTFOLIO().lifeExpA === 50, w); await type(field(/plan to age/i, 0), "88"); T("F-18 …and goes as it is corrected", !Q("[data-dc-age-passed-notice]")); }
    { await open(P0); await tab("my data"); T("F-19 …and is not there on the example", !Q("[data-dc-age-passed-notice]") && !Q("[data-dc-import-adjusted]")); await type(field(/plan to age/i, 0), "8"); await click(btn(/save & apply/i)); await flush(500); await tab("my data"); const t = text(); T("F-20 an 8 typed there is saved as no age, the model uses 90, and My Data says both", stored().lifeExpA === undefined && DG.PLAN_TIMELINE().lifeExpA === 90 && /Life expectancy \(first person\): 8 is under 50 and was removed; the model uses 90/.test(t) && /Some values in this plan were missing, were outside the range/.test(t), J([stored().lifeExpA, (t.match(/Life expectancy.{0,90}/) || [""])[0]])); T("F-21 a save is dated today", stored().asOf === DG.localDay(), stored().asOf); }
    { const bond = withP(p => { p.positions.forEach(q => { if (q.type === "bond" || q.type === "tips") delete q.bucket; }); }), n = bond.positions.filter(q => !q.bucket).length; await open(bond); await tab("my data"); await click(btn(/save & apply/i)); await flush(500); const s = stored(); T(`F-22 the example's ${n} bond holdings with no class are saved as bonds, and the shares with them`, n > 0 && s.positions.filter(q => q.type === "bond" || q.type === "tips").every(q => q.bucket === 2) && J([1, 2, 3, 4].map(k => +s.bucketActuals[k].toFixed(4))) === J([1, 2, 3, 4].map(k => +P0.bucketActuals[k].toFixed(4))), J([n, s.bucketActuals])); }
    const oldPlan = w => withP(p => { p.positions = []; p.otherAccounts = [{ name: "Savings", balance: 1500000, owner: "JT", taxType: "taxable" }]; p.total401k = 0; p.household = 1500000; p.bucketActuals = w; }), mixBoxes = () => QA("[data-dc-nohold-mix] input").map(i => i.value);
    { await open(oldPlan({ 1: .1, 2: .7, 3: .2, 4: 0 })); await tab("my data"); const b = mixBoxes(), w = tx(Q("[data-dc-nohold-mix]")); await click(btn(/save & apply/i)); await flush(500); const s = stored(); T("F-23 an old plan with shares of its own opens the three boxes at them, and an unedited save keeps them", J(b) === J(["20", "70", "10"]) && !/hedges/.test(w) && J([1, 2, 3, 4].map(k => +DG.PORTFOLIO().bucketActuals[k].toFixed(6))) === "[0.1,0.7,0.2,0]" && J(s.noHoldingsMix) === J({ stocks: 20, bonds: 70, cash: 10 }), J([b, s.noHoldingsMix, DG.PORTFOLIO().bucketActuals])); }
    { await open(oldPlan({ 1: .05, 2: .7, 3: .2, 4: .05 })); await tab("my data"); const w = tx(Q("[data-dc-nohold-mix]")); T("F-24 a share in hedges is counted as cash there, and the note says so", J(mixBoxes()) === J(["20", "70", "10"]) && /This plan carries 5% in hedges\. There is no box for hedges, so that share is counted as cash here, and Save & Apply stores it that way\./.test(w), J([mixBoxes(), w])); }
    { await open(withP(p => { p.positions = []; p.otherAccounts = []; p.total401k = 0; p.household = 0; p.bucketActuals = { 1: 0, 2: 0, 3: 0, 4: 0 }; })); await tab("my data"); const w = tx(Q("[data-dc-nohold-mix]")); T("F-25 with nothing saved and money to come, My Data asks for the mix and says what earns it", /^ASSET MIX OF THE MONEY TO COME/.test(w) && /no balance under Holdings or Other accounts yet/.test(w) && /assume 60% stocks, 40% bonds/.test(w) && /grow your contributions, and any cash from a home move, at it/.test(w), w); }
  } else {
    await open(single(64)); await showAll(); await tab("taxes"); T(`F-1 ${KD("D-102")}: a plan that ends before it retires takes the page down from the Taxes tab`, broken(), text().slice(0, 160));
    await open(single(65)); await showAll(); await tab("taxes"); const ok = !broken(); await click(QA("button.rbtn")[2]); await flush(500); T(`F-2 ${KD("D-102")}: …and +1 YEAR does it to a plan that ends in its retirement year`, ok && broken());
    await open(withP(p => { p.asOf = "2026-12-28"; p.retireYear = 2027; p.retireYearB = 2027; })); await flush(2500); const c = QA("button.rbtn").map(b => text(b)); T(`F-3 ${KD("D-104")}: the card for a retirement date already past reads $NaNM`, /median@retire: \$NaNM/.test(c[0]) && !/NaN/.test(c[1]), J(c));
    await unmount(); window.localStorage.clear(); await mount(); await click(btn(/guided setup/i)); await click(btn(/^NEXT/)); await type(field(/PLAN-TO AGE/i, 0), ""); await click(btn(/^NEXT/)); await type(field(/ALL RETIREMENT ACCOUNTS/), "900000"); for (let n = 0; n < 3; n++) await click(btn(/^NEXT/)); await click(btn(/BUILD MY PLAN/)); await flush(500); T(`F-4 ${KD("D-88")}: the guided setup takes a blank plan-to age, stores 50, and dates the plan 1 January`, stored().lifeExpA === 50 && stored().asOf === `${NOW}-01-01`, J([stored().lifeExpA, stored().asOf]));
  }
  await unmount();
}

if (ON("G") && POST) {
  console.log("  G — nothing else moves");
  if (!existsSync(join(HERE, `app_${C_PRIOR}.mjs`)) || !source(C_PRIOR)) console.log("    (G skipped: no prior build in this folder)");
  else {
    const m = await import(`./app_${C_PRIOR}.mjs`), h = { ...m.__test, ...m.__g, ...m.__engines }, bad = [], sort = o => o && typeof o === "object" && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sort(o[k])])) : Array.isArray(o) ? o.map(sort) : o; let n = 0;
    const HH = [["the example", P0, X0], ["one person", withP(p => { p.single = true; }), X0], ["the guided setup's", GS(), GX], ["retired", withP(p => { p.retireYear = 2024; p.retireYearB = 2024; }), X0]]; for (const k of Object.keys(fx.HOUSEHOLDS)) { load(P0); HH.push([`fixture ${k}`, fx.build(g, k), X0]); }
    const rnd = mulberry(4); for (let i = 0; i < 24; i++) HH.push([`random ${i}`, withP(p => { p.single = rnd() < .4; p.lifeExpA = 70 + Math.floor(rnd() * 30); p.lifeExpB = 70 + Math.floor(rnd() * 30); p.retireYear = 2027 + Math.floor(rnd() * 9); p.retireYearB = p.retireYear + Math.floor(rnd() * 3); p.asOf = `2026-${String(1 + Math.floor(rnd() * 12)).padStart(2, "0")}-15`; p.incomeStreams = rnd() < .5 ? [{ label: "R", kind: "rental", owner: "joint", monthly: 900, startYear: 2028, endYear: 2044, cola: rnd() < .5, tax: "ordinary" }] : []; }), X0]);
    for (const [nm, p, x] of HH) { const r = [h, g].map(G => { load(p, x, G); return J([sort(G.PORTFOLIO()), G.PLAN_TIMELINE(), G.EXPENSES()]) + engines(G, /example|one person/.test(nm)); }); n++; if (r[0] !== r[1]) bad.push(nm); }
    T(`G-1 the plan as read, its timeline and every engine are v6.67's to the bit on ${n} households with whole ages and years and some money`, !bad.length && n > 30, bad.join(", "));
    const { Parser } = require("acorn"), strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "string" ? x.replace(/v6\.6[78]\b/g, "v6.xx") : x;
    const tops = s => { const m = new Map(); for (const st of Parser.extend(require("acorn-jsx")()).parse(s, { ecmaVersion: 2022, sourceType: "module" }).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; while (m.has(k)) k += "'"; m.set(k, J(strip(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort();
    T(`G-2 of ${A.size} top-level declarations these alone differ, and no engine is among them`, J(moved) === J(["DOCS_HTML", "DangerCloseMain", "DataLoader", "GuidedWizard", "MyDataEditor", "OPEN_TABS", "applyLoadedDataUnchecked", "assetClassOf", "localDay", "moneyToCome", "planEndYear", "planMixWithoutHoldings"].sort()), J(moved));
  }
}

if (ON("H") && POST) {
  console.log("  H — every tab against v6.67's");
  if (!existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) console.log("    (H skipped: no prior build in this folder)");
  else for (const which of ["example", "guided"]) { const err = [], dump = v => { const f = join(HERE, `.t131_${process.pid}_${v}.json`), q = spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f, which], { encoding: "utf8", timeout: 600000 }), o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f); if (!o) err.push(v, (q.stderr || "").slice(0, 200)); return o; };
    const old = dump(C_PRIOR), now = dump(VER) || {}, norm = s => (s || "").replace(/v6\.6[78]/g, "v#").replace(/v66[78]/g, "v#"), moved = old ? Object.keys(now).filter(n => norm(now[n]) !== norm(old[n])) : ["no dump"];
    const at = n => { const a = norm(old[n]), b = norm(now[n]); let i = 0; while (a[i] === b[i]) i++; return [n, a.slice(i - 40, i + 60), b.slice(i - 40, i + 60)]; };
    T(`H-1 ${which === "example" ? "the example" : "the guided setup's plan"}: its ${Object.keys(now).length} tabs, My Data among them, read as v6.67's, word for word`, !!old && !moved.length && Object.keys(now).length > 20, J([moved, err, old && moved[0] ? at(moved[0]) : ""])); }
}

if (ON("P")) {
  const page = ["..", "../.."].map(d => join(HERE, d, "index.html")).find(existsSync), PAGE_IS = page && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `);
  if (!PAGE_IS && VER !== KNOWN_VERSIONS[KNOWN_VERSIONS.length - 1]) console.log("     (P: the page in this run folder is a later build's — skipped on this leg)");
  else {
    console.log("  P — in Chromium on the built page");
    const r = spawnSync("python3", [join(HERE, "tools", "plan_facts_page.py"), page || ""], { encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
    T("P-0 SETUP: Chromium opened this build's page", !!o && !o.error && o.footer.includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `), (o && o.error) || (r.stderr || "").slice(-400));
    if (o && !o.error) {
      T(`P-1 a plan saved on My Data, begun with Start Fresh or built by the guided setup is dated by the clock on the wall, in ${new Set(o.dates.map(d => d.zone)).size} time zones on both sides of midnight (${o.dates.length} plans)`, o.dates.length === 24 && o.dates.every(d => d.got === d.want), J(o.dates.filter(d => d.got !== d.want)));
      T("P-2 …and in most of them the UTC date was another day", o.dates.filter(d => d.utc !== d.want).length >= 12, J(o.dates.map(d => [d.zone, d.want, d.utc])));
      T(`P-3 the guided setup by keyboard: ${o.stops.length} blank or impossible boxes stopped at NEXT, said what was needed, and let it on once right`, o.stops.length >= 10 && o.stops.every(s => s.stopped && s.said && s.on), J(o.stops.filter(s => !(s.stopped && s.said && s.on))));
      T("P-4 …and the plan built has the ages shown on its Review line", o.built.leA === 88 && o.built.leB === 90 && /born 1964, to age 88\) & .*born 1966, to age 90/.test(o.review), J([o.built, o.review]));
      T(`P-5 every tab of ${o.early.length} plans that end early, for one person and a couple and with +1 YEAR: no crash, no NaN, the message on the 17 that project`, o.early.length === 4 && o.early.every(e => e.tabs === 26 && !e.bad.length && e.message === 17), J(o.early));
      T("P-6 …the plan is still there after a reload, and correcting the age on My Data brings the tabs back", o.back.reload && o.back.fixed, J(o.back));
      T(`P-7 on phones (${o.phone.map(x => x.width).join(", ")} px) the setup's request and the message fit: nothing scrolls sideways, no text prints over other text, and the button can be pressed`, o.phone.length === 3 && o.phone.every(x => !x.sideways && !x.overlaps.length && x.press >= 24 && x.menu === "taxes"), J(o.phone));
    }
  }
}

if (ON("I") && POST) {
  console.log("  I — the documents"); const doc = g.DOCS_HTML(), plain = doc.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const notes = [...doc.matchAll(/<li><strong>([^<]*\(v(\d)\.(\d+)[^<)]*\)[^<]*)<\/strong>/g)].map(m => m[1]), a = notes.findIndex(x => /v6\.68/.test(x)), b = notes.findIndex(x => /v6\.67/.test(x));
  T("I-1 §13's v6.68 note comes before v6.67's, and gives each fault, which way it erred, and what stays with older plans", a >= 0 && a < b && /was saved as 50\. That person had then already died, and the plan looked much better than it was/.test(plain) && /A plan built that way earlier still carries the 50, and My Data points it out/.test(plain) && /from 7 pm Eastern \(8 pm in summer\) it had been tomorrow’s/.test(plain) && /keeps January 1 until you next press Save & Apply on My Data/.test(plain.replace(/&amp;/g, "&")) && /where they had earned nothing/.test(plain));
  T("I-2 the backup paragraph no longer says an age is pulled up to 50", !/life expectancy to 50–120/.test(plain) && /A plan-to age that is blank or under 50 is removed, and the model uses 90/.test(plain));
  T("I-3 the Guided Setup row says the app never guesses an age", /stops at NEXT: the app never guesses an age/.test(plain));
  const md = ["..", "."].map(d => join(HERE, d, "METHODOLOGY.md")).find(existsSync), m = md ? readFileSync(md, "utf8").replace(/\s+/g, " ") : "";
  T("I-4 METHODOLOGY has the section, and its line on the UTC date is brought up to date", /## The plan's own date, blank ages and money with no asset class \(v6\.68\)/.test(m) && !/My Data's as-of date is the UTC date of saving/.test(m) && /D-103/.test(m), md);
}
finished = true;
if (!DUMP) { console.log(`\nt131 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }
