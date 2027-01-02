// t23 — ROTH TAB LADDER: the omitted-RMD term (v5.41 extinction invariants)
// Run: node t23_roth_ladder_rmd.mjs v541   |   node t23_roth_ladder_rmd.mjs v540
//
// WHAT THIS PINS, AND AT WHAT PRECISION (OPERATIONS §M).
// The Roth ladder is a COMPONENT-INLINE engine: it is computed inside the DangerClose
// component body, so it has no module-level binding and `shim.txt` cannot reach its row
// array. Its only output path is the rendered DOM. That splits this suite in two:
//
//   · MAGI and the balance column render as `Math.round(x / 1000)` + "K" → ceiling ±$500.
//     Stated rather than wished away. The effect being measured is +$44,991 / +$46,902,
//     which exceeds that ceiling by ~90x, so the ceiling does not threaten the finding —
//     but a dollar-exact MAGI assertion is NOT available without hoisting the block to
//     module level, and §M requires that hoist to be its own release.
//   · The RMD CARDS render `toLocaleString()` — FULL DOLLARS. So the RMD itself, its
//     Pub. 590-B basis, and the recursion unification ARE pinned to the dollar here.
//
// GATED PER LEG (OPERATIONS §B2). v5.40 and earlier legitimately omit the term; each leg
// asserts what was true for its own build. This is not a defect pin dressed up — the v540
// leg asserts the PRE-FIX figures deliberately, and its greenness is the before/after
// witness for the release.
import { exampleMonths } from "./months_v669.mjs";   // v6.69 (D-103): the planned contributions counted by the month
import { createRequire } from "module";
import "./env_dom.mjs";
// TRAP (OPERATIONS §C): seed Math.random BEFORE importing the bundle.
let _s = 42; Math.random = () => { _s = (_s * 1103515245 + 12345) & 0x7fffffff; return _s / 0x7fffffff; };
if (!globalThis.URL.createObjectURL) globalThis.URL.createObjectURL = () => "blob:stub";
if (!window.URL.createObjectURL) window.URL.createObjectURL = () => "blob:stub";
globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true;

const VER = process.argv[2] || "v541";
const KNOWN_VERSIONS = ["v539", "v540", "v541", "v542", "v543", "v544", "v545", "v546", "v547", "v548", "v549", "v550", "v551", "v552", "v553", "v554", "v555", "v556", "v557", "v558", "v559", "v560", "v561", "v562", "v563", "v564", "v565", "v566", "v567", "v568", "v569", "v570", "v571", "v572", "v573", "v574", "v575", "v576", "v577", "v578", "v579", "v580", "v581", "v582", "v583", "v584", "v585", "v586", "v587", "v588", "v589", "v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  \u2717 FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST_FIX = VER === "v541" || VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))); // v5.42 carries v5.41's RMD term forward; the §86 fix is $0 at this suite's $70,000 default
// v6.07 (D-33 — docs/SCOPE_D33_ANNUITY_CONVERSION_V607.md): the ladder no longer converts spouse B's $7,000 annuity, so B's convertible
// balance is smaller and more of each year's conversion is allocated to spouse A — A's 31 Dec 2038 balance falls and the card with it,
// $44,991 -> $44,842. A holds no annuity; this is the cross-person effect, reproduced to the dollar by t70 §E's independent ladder
// recursion. An array, so register_tag2 widens it each release.
const POST_D33 = ["v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
const A_CARD = POST_D33 ? 44842 : 44991;

let pass = 0, fail = 0;
const T = (name, ok, detail = "") => {
  if (ok) { pass++; } else { fail++; console.log(`  \u2717 ${name}${detail ? " — " + detail : ""}`); }
};

const require = createRequire(import.meta.url);
require(`./dom_${VER}.cjs`);
const { isTabs, noSpending, tabsYear } = await import("./ladder_v666.mjs"); if (isTabs(VER)) noSpending(window.__g);   // v6.66 (D-99): the table counts the plan's spending; this suite is about the RMD
if (["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) window.__g.PORTFOLIO().homeMoveCash = 0;   // v6.60 (D-39): the example's $130,000 of home-move cash now reaches these tabs; this suite's subject is not that cash, so it runs without it and every v6.59 pin must hold as it stood. t123 holds the cash. An array, so the next registration widens it
const { root, act, DangerClose } = window.__mount(window.document.getElementById("root"));
const React = require("react");
const flush = async () => { await act(async () => { await new Promise(r => setTimeout(r, 30)); }); };
const body = () => window.document.body;
const click = async el => {
  await act(async () => { el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); });
  await flush();
};

console.log(`t23 — ROTH LADDER RMD TERM (${VER})\n`);

await act(async () => { root.render(React.createElement(DangerClose)); });
await flush(); await flush();
const ex = [...body().querySelectorAll("button,[role=button],div")]
  .filter(el => /use example data/i.test(el.textContent || "") && el.children.length === 0)[0];
T("SETUP: landing offers Use Example Data", !!ex);
await click(ex); await flush(); await flush();
const tab = [...body().querySelectorAll("button,div,span")]
  .find(el => (el.textContent || "").trim().toLowerCase() === "roth");
T("SETUP: Roth tab reachable", !!tab);
await click(tab); await flush(); await flush();

const txt = body().textContent || "";

// ─── the ladder table, as rendered ───────────────────────────────────────────────────
const rowRe = /(20\d\d)\$(-?\d+)K\$(-?\d+)K(\d+)%\$(-?[\d.]+)K\$(-?\d+)K/g;
const rows = []; let m;
while ((m = rowRe.exec(txt)) !== null)
  rows.push({ year: +m[1], conv: +m[2], taxable: +m[3], rate: +m[4], tax: +m[5], magi: +m[6] });
T("LADDER: 12 rows render (2029–2040)", rows.length === 12, `got ${rows.length}`);
const byYear = Object.fromEntries(rows.map(r => [r.year, r]));

// ─── v6.30 (D-60; docs/SCOPE_D60_DOLLAR_UNITS_V630.md) — the ladder in each year's own dollars ─────────────────────────────────────
// From v6.30 the ladder table is in each year's own dollars: the seed balances are carried from the as-of year to the ladder start at the plan's
// inflation, Social Security and the dividend × (1+i)^(y − as-of); the pension, the taper and the slider are fixed amounts. So the frozen K-figures
// below are v6.29-unit facts. On the v6.30 leg every figure is computed instead by an INDEPENDENT ladder recursion written here (the t24 model:
// Pub. 590-B prior-31-Dec basis, the §86 statute oracle in tools/hand_86.mjs, the D-33 annuity carve-out), with `i` read from the app's live
// SCENARIOS table under its default preset (Σ prob × inflation, units_v630.mjs) — the inputs, never the app's own helpers or output.
const L = { on: false };
{ const { isV630, planInflation } = await import("./units_v630.mjs");
  if (isV630(VER)) {
    const { existsSync } = await import("fs"); const { join, dirname } = await import("path"); const { fileURLToPath, pathToFileURL } = await import("url");
    const HERE = dirname(fileURLToPath(import.meta.url));
    const ORACLE = [join(HERE, "hand_86.mjs"), join(HERE, "tools", "hand_86.mjs")].find(p => existsSync(p));
    const { statute86 } = await import(pathToFileURL(ORACLE).href);
    const _app = (await import(`./app_${VER}.mjs`)).__g;
    if (["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) _app.PORTFOLIO().homeMoveCash = 0;
    const _tl = _app.PLAN_TIMELINE();
    const DIV = Math.round(Math.max(0, _app.taxableInitAll() - (_app.retireStartBalances(_tl.rothLadderStart).othHsa || 0)) * (2.0 / 100));
    const i = planInflation(window.__g.SCENARIOS()), asOf = window.__g.PLAN_TIMELINE().asOfYear;
    const k = y => Math.pow(1 + i, y - asOf), START = 2029, END = 2040, RB = k(START);
    // Example household (the t24 constants): tradInitA/B at the ladder start, the D-33 annuity row, pension/SS ×12, the spouse-B work taper.
    const G = 0.045, ULT = { 75: 24.6, 76: 23.7 }, A0 = 1180000 - 2500 * (36 - exampleMonths(VER)), B0 = 218600 - 350 * (36 - exampleMonths(VER)), NB0 = 7000, PEN = 4800, SSA = 39600, SSB = 15600, CONV = 70000;
    const taper = y => (y === 2029 ? 20000 : y === 2030 ? 18000 : y === 2031 ? 15000 : 0);
    // v6.30 (D-60, DU-7 (a)): the holdings are carried, the planned-contribution accrual inside A0/B0 stays at face value — the example's
    // $2,500/mo (A) and $350/mo (B) pre-tax contributions to December 2028 (the build review's finding; t93 §O): 36 months through v6.68, 33 from v6.69 (D-103).
    const ACC_A = 2500 * exampleMonths(VER), ACC_B = 350 * exampleMonths(VER);
    let a = (A0 - ACC_A) * RB + ACC_A, b = (B0 - ACC_B) * RB + ACC_B, nb = NB0 * RB; const rows = {};
    for (let y = START; y <= END; y++) {
      const rA = y - 1964 >= 75 ? a / ULT[y - 1964] : 0, rB = y - 1966 >= 75 ? Math.max(0, b - nb) / ULT[y - 1966] : 0;
      const rmd = Math.round(rA + rB), aPrior = a;
      const gA = a * (1 + G), gB = b * (1 + G);
      const capA = Math.max(0, (y <= 2038 ? gA : 0) - rA), capB = Math.max(0, gB - nb * (1 + G) - rB);
      let conv = Math.min(CONV, capA + capB); const cA = (capA + capB) > 0 ? conv * (capA / (capA + capB)) : 0;
      if (isTabs(VER)) { const t = tabsYear({ a, b, nB: nb, rA, rB, amount: CONV }); conv = t.conv; a = t.a; b = t.b; nb = t.nB; }
      else { a = Math.max(0, gA - cA - rA); b = Math.max(0, gB - (conv - cA) - rB); nb = Math.min(nb * (1 + G), b); }
      const ss = ((y >= 2031 ? SSA : 0) + SSB) * k(y), divY = Math.round(DIV * k(y));
      const nonSS = PEN + taper(y) + conv + rmd + divY;
      const magi = nonSS + Math.round(statute86(ss, nonSS, true));
      rows[y] = { magi, rmd, rA, aPrior, magiNoRmd: magi - rmd };
    }
    Object.assign(L, { on: true, i, asOf, rows, K: n => Math.round(n / 1000) });
    console.log(`  (v6.30 model: plan inflation ${(i * 100).toFixed(3)}%, as-of ${asOf}, seed carry ×${RB.toFixed(5)})`);
  } }

// A-1 · NON-RMD YEARS ARE UNMOVED. This is what keeps the release honest about being the
// RMD term ONLY: if these move, something else came along with it. Identical on both legs.
if (L.on) {
  // v6.30: no year before spouse A's 75th carries an RMD (the model's own term is zero there), and every one reads the model's MAGI.
  for (let y = 2029; y <= 2038; y++)
    T(`A-1 (v6.30 units): ${y} MAGI is the model's $${L.K(L.rows[y].magi)}K and carries no RMD`,
      byYear[y] && byYear[y].magi === L.K(L.rows[y].magi) && L.rows[y].rmd === 0, byYear[y] ? `$${byYear[y].magi}K` : "row missing");
} else {
  for (const y of [2032, 2033, 2034, 2035, 2036, 2037, 2038]) {
    T(`A-1: ${y} MAGI unmoved at $122K (pre-RMD year, both legs)`,
      byYear[y] && byYear[y].magi === 122, byYear[y] ? `$${byYear[y].magi}K` : "row missing");
  }
  T("A-1: 2029 MAGI $108K (spouse-B work taper year, both legs)", byYear[2029] && byYear[2029].magi === 108);
  T("A-1: 2030 MAGI $106K (both legs)", byYear[2030] && byYear[2030].magi === 106);
  T("A-1: 2031 MAGI $137K (taper + spouse-A SS starts, both legs)", byYear[2031] && byYear[2031].magi === 137);
}

// A-2 · THE TAIL YEARS — the defect itself.
// Spouse A attains 75 in 2039 (dobA 1964, SECURE 2.0 §107: 75 for 1960+), so the RMD tail
// inside the ladder is 2039–2040, TWO years. Derived before the code existed.
//   post-fix 2039: $121,720 + $44,991 = $166,711 → renders $167K
//   post-fix 2040: $121,720 + $46,902 = $168,622 → renders $169K
//   pre-fix  both: $121,720                       → renders $122K
if (L.on) {
  for (const y of [2039, 2040]) {
    T(`A-2 (v6.30 units): ${y} MAGI includes the RMD — the model's $${L.K(L.rows[y].magi)}K`,
      byYear[y] && byYear[y].magi === L.K(L.rows[y].magi), byYear[y] ? `$${byYear[y].magi}K` : "row missing");
    // Direction and size: the rendered tail exceeds the same year WITHOUT its RMD by the RMD (K rounding on both sides, ±$1K).
    T(`A-2 (v6.30 units): ${y}'s MAGI exceeds its RMD-free figure by the RMD ($${L.K(L.rows[y].rmd)}K, ±$1K)`,
      byYear[y] && L.rows[y].rmd > 0 && Math.abs((byYear[y].magi - L.K(L.rows[y].magiNoRmd)) - L.rows[y].rmd / 1000) <= 1,
      byYear[y] ? `+$${byYear[y].magi - L.K(L.rows[y].magiNoRmd)}K vs $${(L.rows[y].rmd / 1000).toFixed(1)}K` : "");
  }
  T("A-2 (v6.30 units): 2040 exceeds 2039 (the second RMD year is larger, smaller divisor)",
    byYear[2040] && byYear[2039] && byYear[2040].magi > byYear[2039].magi);
} else if (POST_FIX) {
  T("A-2 (V541): 2039 MAGI includes the RMD — $167K (=$166,711 ±$500)",
    byYear[2039] && byYear[2039].magi === 167, byYear[2039] ? `$${byYear[2039].magi}K` : "row missing");
  T("A-2 (V541): 2040 MAGI includes the RMD — $169K (=$168,622 ±$500)",
    byYear[2040] && byYear[2040].magi === 169, byYear[2040] ? `$${byYear[2040].magi}K` : "row missing");
  // Direction and size, not just the value: the tail must EXCEED the pre-RMD plateau by
  // roughly the RMD. A term added with the wrong sign still lands on some number.
  T("A-2 (V541): the tail rises above the plateau by $40K–$50K (the RMD's size)",
    byYear[2039] && byYear[2039].magi - byYear[2032].magi >= 40 && byYear[2039].magi - byYear[2032].magi <= 50,
    byYear[2039] ? `+$${byYear[2039].magi - byYear[2032].magi}K` : "");
  T("A-2 (V541): 2040 exceeds 2039 (the second RMD year is larger, smaller divisor)",
    byYear[2040] && byYear[2039] && byYear[2040].magi > byYear[2039].magi);
} else {
  T("A-2 (PRIOR LEG): 2039 MAGI still omits the RMD — $122K",
    byYear[2039] && byYear[2039].magi === 122, byYear[2039] ? `$${byYear[2039].magi}K` : "row missing");
  T("A-2 (PRIOR LEG): 2040 MAGI still omits the RMD — $122K",
    byYear[2040] && byYear[2040].magi === 122, byYear[2040] ? `$${byYear[2040].magi}K` : "row missing");
  T("A-2 (PRIOR LEG): the tail is FLAT against the plateau — the defect, pinned",
    byYear[2039] && byYear[2032] && byYear[2039].magi === byYear[2032].magi);
}

// A-3 · TAX MOVES WITH IT. An RMD is ordinary income, so it enters grossTaxable, hence
// taxableIncome / tax / marginalRate / headroom24. Pinning this is what stops a future
// edit adding the term to `magi` alone and re-opening the compounding omission.
if (POST_FIX) {
  T("A-3 (V541): 2039 taxable income rises with the RMD (>$110K, was $76K)",
    byYear[2039] && byYear[2039].taxable > 110, byYear[2039] ? `$${byYear[2039].taxable}K` : "");
  T("A-3 (V541): 2039 tax rises above the plateau year's",
    byYear[2039] && byYear[2032] && byYear[2039].tax > byYear[2032].tax);
} else {
  T("A-3 (PRIOR LEG): 2039 taxable income still excludes the RMD (<$85K)",
    byYear[2039] && byYear[2039].taxable < 85, byYear[2039] ? `$${byYear[2039].taxable}K` : "");
}

// ─── the RMD cards — FULL DOLLARS, so these are dollar-exact ─────────────────────────
// Format: "Name: $44,991 at 75 (2039)". Capture the amount and its year together so a
// card cannot pass by matching the right number against the wrong spouse or year.
const cardRe = /\$([\d,]+)\s*at\s*(\d+)\s*\((20\d\d)\)/g;
const cards = []; let c;
while ((c = cardRe.exec(txt)) !== null)
  cards.push({ amt: +c[1].replace(/,/g, ""), age: +c[2], yr: +c[3] });
T("CARDS: RMD cards render (no-conversion and with-conversion, per spouse)",
  cards.length >= 4, `got ${cards.length}`);
// The with-conversion pair is the second half; take the LAST card whose year is 2039.
const a2039 = cards.filter(x => x.yr === 2039);
const b2041 = cards.filter(x => x.yr === 2041);
T("CARDS: spouse A's RMD year is 2039 at age 75 (dobA 1964 → SECURE 2.0 age 75)",
  a2039.length > 0 && a2039.every(x => x.age === 75));
T("CARDS: spouse B's RMD year is 2041 at age 75 (dobB 1966)",
  b2041.length > 0 && b2041.every(x => x.age === 75));

if (L.on) {
  const withA = a2039.length ? a2039[a2039.length - 1].amt : null;
  const want = Math.round(L.rows[2039].rA), grown = Math.round(L.rows[2039].aPrior * 1.045 / 24.6);
  T(`B-1 (v6.30 units): spouse A's with-conversion RMD is EXACTLY the model's $${want.toLocaleString()} (31 Dec 2038 balance $${Math.round(L.rows[2039].aPrior).toLocaleString()} ÷ 24.6)`,
    withA === want, `got ${withA}`);
  T(`B-2 (v6.30 units): the card is NOT the grown-balance figure ($${grown.toLocaleString()})`, withA !== grown, `got ${withA}`);
  // B-3: the card agrees with the ladder's own 2039 MAGI step over the same year's RMD-free figure (K precision on that side, ±$500 + rounding).
  const step = byYear[2039] ? byYear[2039].magi * 1000 - L.rows[2039].magiNoRmd : null;
  T("B-3 (v6.30 units): the card's RMD agrees with the ladder's own MAGI step (±$500, §M ceiling)",
    step !== null && Math.abs(step - withA) <= 500, `card ${withA} vs step ${step}`);
} else if (POST_FIX) {
  const withA = a2039.length ? a2039[a2039.length - 1].amt : null;
  // B-1 · DOLLAR-EXACT. $1,106,774 (spouse A's 31 Dec 2038 balance) / 24.6 = $44,991.
  // This single number pins THREE things at once:
  //   · the Pub. 590-B BASIS — dividing the GROWN balance instead gives $47,016, a 4.5%
  //     inflation that is otherwise silent (nothing throws, the figures stay plausible);
  //   · the D-1 recursion — convert-then-grow gives a materially smaller balance;
  //   · the D-2 unification — this card is now derived from the ladder loop's own
  //     per-person balance, not from a separate replay of it.
  T(`B-1 (V541): spouse A's with-conversion RMD is EXACTLY $${A_CARD.toLocaleString()} (prior 31 Dec basis ÷ 24.6)${POST_D33 ? " — D-33 moved it from $44,991" : ""}`,
    withA === A_CARD, `got ${withA}`);
  // B-2 · the basis error, excluded by name. The grown-balance mistake lands here.
  T("B-2 (V541): the card is NOT the grown-balance figure ($47,016)", withA !== 47016, `got ${withA}`);
  // B-3 · RECURSION UNIFICATION. The card's figure must equal the RMD the ladder loop
  // itself charged in 2039 — i.e. the tab now carries ONE Traditional balance, not two.
  // The loop's 2039 RMD shows up as the MAGI step over the plateau, so cross-check the
  // card against the rendered step (K precision on that side).
  const step = byYear[2039] && byYear[2032] ? (byYear[2039].magi - byYear[2032].magi) * 1000 : null;
  T("B-3 (V541): the card's RMD agrees with the ladder's own MAGI step (±$500, §M ceiling)",
    step !== null && Math.abs(step - withA) <= 500, `card ${withA} vs step ${step}`);
} else {
  const withA = a2039.length ? a2039[a2039.length - 1].amt : null;
  // The pre-fix card came from the retired convert-then-grow replay AND read the balance
  // at the END of 2040 for a 2039 distribution. Pinned as the before-state, not endorsed.
  T("B-1 (PRIOR LEG): spouse A's with-conversion RMD is the pre-unification figure (≠ $44,991)",
    withA !== null && withA !== 44991, `got ${withA}`);
}

console.log(`\nt23 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
