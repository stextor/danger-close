// t24 — ROTH TAB §86: the upper tier is a PHASE-IN, not a cliff (v5.42 extinction invariants)
// Run: node t24_ss86_phasein.mjs v542   |   node t24_ss86_phasein.mjs v541
//
// THE DEFECT THIS EXISTS FOR. Through v5.41 the ladder's upper tier read, as one expression:
//     if (provisional > _ssT2) taxableSS = Math.round(totalSS * 0.85);
// 26 U.S.C. §86(a)(2) does not do that — it phases in above the adjusted base amount:
//     includible = min( 0.85 × SS, 0.85 × (prov − adjbase) + min( para1, ½(adjbase − base) ) )
//     para1      = min( ½ × SS, ½ × (prov − base) )                              [§86(a)(1)]
// The app jumped straight to the full 85% of benefits the moment provisional crossed the
// adjusted base, overstating taxable Social Security by up to 5.3×. The two converge only at
// provisional ≈ $92,141 on the example household.
//
// WHY THE SLIDER MUST BE DRIVEN. At the $70,000 conversion DEFAULT every ladder year is
// already past convergence, so the defect is worth exactly $0 there — which is how it
// survived every release that only ever looked at the default. **Assertions at the default
// prove nothing about this defect.** This suite drives the conversion slider to five
// positions, four of which move and one ($70,000) which must NOT.
//
// THE ORACLE. Expectations are NOT hardcoded: each is computed here from `statute86` in
// `hand_86.mjs`, transcribed from the statutory text at law.cornell.edu/uscode/text/26/86 and
// NOT from any app expression. The same oracle produced the release's expected figures
// (`tools/derive_v542.mjs`). That is deliberate — at v5.41 the expectations came from a
// second, independently written script which had silently drifted from the release's own
// scope, and the brief's table shipped wrong twice over. One oracle used for both the
// expectation and the assertion cannot drift from itself.
//
// WHAT VALIDATES THE LADDER TRANSCRIPTION. The recursion below (balances, growth, RMDs,
// conversion caps, income streams) is transcribed from v5.41 src and is UNCHANGED by v5.42 —
// only `taxableSS` moves. The PRIOR leg asserts the rendered figures against that recursion
// driven by the OLD cliff expression. If the transcription were wrong, the v541 leg would go
// red. So its greenness is the proof that the v542 leg's expectations rest on a faithful
// model, not on a coincidence.
//
// PRECISION (OPERATIONS §M). The Roth ladder is component-inline: no module-level binding
// exists, so its only output path is the rendered DOM, and MAGI renders as
// `Math.round(x / 1000)` + "K" — a ±$500 ceiling. Stated, not wished away. The effect being
// measured is $4,200–$38,030, which clears that ceiling by 8×–76×, so it does not threaten
// the finding. A dollar-exact MAGI assertion is NOT available without hoisting the block to
// module level, and §M requires that hoist to be its own release.
//
// GATED PER LEG (OPERATIONS §B2). v5.41 and earlier legitimately contain the cliff; each leg
// asserts what was true for its own build. The prior leg is a dated [KNOWN DEFECT] pin
// (OPERATIONS §D) asserting the wrong behaviour on purpose, and it is the before/after
// witness for this release.
import { exampleMonths } from "./months_v669.mjs";   // v6.69 (D-103): the planned contributions counted by the month
import { createRequire } from "module";
import { isTabs, noSpending, tabsYear } from "./ladder_v666.mjs";
import { existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath, pathToFileURL } from "url";
import "./env_dom.mjs";
// TRAP (OPERATIONS §C): seed Math.random BEFORE importing the bundle.
let _s = 42; Math.random = () => { _s = (_s * 1103515245 + 12345) & 0x7fffffff; return _s / 0x7fffffff; };
if (!globalThis.URL.createObjectURL) globalThis.URL.createObjectURL = () => "blob:stub";
if (!window.URL.createObjectURL) window.URL.createObjectURL = () => "blob:stub";
globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true;

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v542";
const KNOWN_VERSIONS = ["v540", "v541", "v542", "v543", "v544", "v545", "v546", "v547", "v548", "v549", "v550", "v551", "v552", "v553", "v554", "v555", "v556", "v557", "v558", "v559", "v560", "v561", "v562", "v563", "v564", "v565", "v566", "v567", "v568", "v569", "v570", "v571", "v572", "v573", "v574", "v575", "v576", "v577", "v578", "v579", "v580", "v581", "v582", "v583", "v584", "v585", "v586", "v587", "v588", "v589", "v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  \u2717 FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST_FIX = VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))));

// The repo keeps the oracle at qa/tools/hand_86.mjs; PROJECT KNOWLEDGE IS FLAT and holds it
// beside the suites. Resolve rather than assume, and say which copy was used, so a stale
// duplicate is visible instead of silent (the t21 pattern).
const ORACLE_CANDIDATES = [join(HERE, "hand_86.mjs"), join(HERE, "tools", "hand_86.mjs")];
const ORACLE = ORACLE_CANDIDATES.find(p => existsSync(p));
if (!ORACLE) {
  console.log("t24 SUITE: 0 passed, 1 failed\n  \u2717 §86 oracle not found. Looked in:\n" +
    ORACLE_CANDIDATES.map(c => "      " + c).join("\n"));
  process.exit(1);
}
const { statute86 } = await import(pathToFileURL(ORACLE).href);

let pass = 0, fail = 0;
const T = (name, ok, detail = "") => {
  if (ok) { pass++; } else { fail++; console.log(`  \u2717 ${name}${detail ? " \u2014 " + detail : ""}`); }
};

// ── the SHIPPED (pre-fix) upper tier, transcribed verbatim from v5.41 L8880-8883 ──────────
// Kept so the prior leg can be asserted positively and so §C can name the exact wrong number
// the fix must no longer produce. NOT used to compute any v542 expectation.
// The dividend term the ladder carries from v5.53. Bound to the app's own accessors via the
// testable bundle, not hardcoded, so it tracks the example household rather than freezing one
// figure into the model. ⚠ `G` is already a growth constant in this file — namespaced as `_app`.
const _appMod = await import(`./app_${VER}.mjs`);
const _app = _appMod.__g;
if (["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) _app.PORTFOLIO().homeMoveCash = 0;   // v6.60 (D-39): the example's $130,000 of home-move cash now reaches these tabs; this suite's subject is not that cash, so it runs without it and every v6.59 pin must hold as it stood. t123 holds the cash. An array, so the next registration widens it
const _tlD = typeof _app.PLAN_TIMELINE === "function" ? _app.PLAN_TIMELINE() : _app.PLAN_TIMELINE;
const DIV = (VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))))
  ? Math.round(Math.max(0, _app.taxableInitAll()
      - (_app.retireStartBalances(_tlD.rothLadderStart).othHsa || 0)) * (2.0 / 100))
  : 0;

function cliff86(ss, nonSS, T1, T2) {
  const prov = nonSS + ss * 0.5;
  if (prov > T2) return Math.round(ss * 0.85);
  if (prov > T1) return Math.round(Math.min((prov - T1) * 0.5, ss * 0.85));
  return 0;
}

// ── the ladder recursion, transcribed from v5.41 src; UNCHANGED by v5.42 ─────────────────
// Example-household constants: retireStartBalances(2029).tradInitA/B, getPension()*12,
// getSSA()*12, getSSB()*12, and the spouse-B part-time work taper.
const G = 0.045, ULT = { 75: 24.6, 76: 23.7 };
const A0 = 1180000 - 2500 * (36 - exampleMonths(VER)), B0 = 218600 - 350 * (36 - exampleMonths(VER));   // v6.69 (D-103): 33 months of contributions inside them, 36 through v6.68
// v6.07 (D-33 — docs/SCOPE_D33_ANNUITY_CONVERSION_V607.md): B0 includes the $7,000 "Spouse B - Annuity" row (tradInitB 218,600 less
// rmdInitB 211,600). From v6.07 the ladder carries it: it takes no RMD, is never converted, and only grows. Zero on earlier legs, which
// keeps their recursion exactly the v5.41 transcription. An array, so register_tag2 widens it each release.
const POST_D33 = ["v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
const NB0 = POST_D33 ? 7000 : 0;
const PEN = 4800, SSA = 39600, SSB = 15600;
const SSA_YR = 2031, T1 = 32000, T2 = 44000;              // joint thresholds; example is MFJ
// v5.46: spouse B's benefit is gated by B's OWN claim date, mirroring A. On the example
// household B claims JANUARY 2029 — the ladder's first year — so the partial-month credit is a
// full twelve months and every figure below is unchanged by that release. The gate is carried
// here anyway: without it this transcription is wrong for any household where B claims later,
// and a future fixture would inherit the defect this suite is supposed to model faithfully.
// (Spouse A's term keeps its whole-year form: A's claim month is January too, so the two agree
// on this household. t28 carries the partial-month case on a purpose-built fixture.)
const SSB_YR = 2029, SSB_MO = 1;
const bTerm = y => y > SSB_YR ? SSB : y === SSB_YR ? SSB / 12 * Math.max(0, 12 - SSB_MO + 1) : 0;
const dobA = 1964, dobB = 1966, START = 2029, END = 2040, endA = 2038, endB = 2040;
const taper = y => (y === 2029 ? 20000 : y === 2030 ? 18000 : y === 2031 ? 15000 : 0);

// v6.30 (D-60): from v6.30 the ladder table is in each year's own dollars — the seed balances carried from the as-of year to the ladder start
// at the plan's inflation (U.RB), Social Security and the dividend × (1+i)^(y − as-of); the pension, the taper and the slider are fixed amounts.
// `i` is the DOM app's live plan inflation (its BULL-LEANING default), read after the Roth tab renders (U.set below); 1 on earlier legs.
const U = { on: false, i: 0, asOf: 2026, RB: 1, k: () => 1, set(i, asOf) { this.on = true; this.i = i; this.asOf = asOf; this.RB = Math.pow(1 + i, START - asOf); this.k = y => Math.pow(1 + i, y - asOf); } };
function ladder(rothAmount, ssFn) {
  // v6.30 (D-60, DU-7 (a)): the holdings carried, the accrual inside A0/B0 at face value — the example's $2,500/mo (A) and $350/mo (B)
  // pre-tax contributions over 2026–2028 (the build review's finding; t93 §O). With U off (RB = 1) this is A0/B0 as before.
  const ACC_A = 2500 * exampleMonths(VER), ACC_B = 350 * exampleMonths(VER);
  let a = (A0 - ACC_A) * U.RB + ACC_A, b = (B0 - ACC_B) * U.RB + ACC_B, nb = NB0 * U.RB; const out = [];
  for (let y = START; y <= END; y++) {
    const ageA = y - dobA, ageB = y - dobB;
    const rA = ageA >= 75 ? a / (ULT[ageA] || 6.4) : 0;    // prior 31 Dec basis (Pub. 590-B)
    const rB = ageB >= 75 ? Math.max(0, b - nb) / (ULT[ageB] || 6.4) : 0;
    const rmd = Math.round(rA + rB);
    const gA = a * (1 + G), gB = b * (1 + G);
    const capA = Math.max(0, (y <= endA ? gA : 0) - rA);
    const capB = Math.max(0, (y <= endB ? gB - nb * (1 + G) : 0) - rB);
    let conv = Math.min(rothAmount, capA + capB);
    const cA = (capA + capB) > 0 ? conv * (capA / (capA + capB)) : 0;
    if (isTabs(VER)) { const t = tabsYear({ a, b, nB: nb, rA, rB, amount: rothAmount }); conv = t.conv; a = t.a; b = t.b; nb = t.nB; }   // v6.66 (D-99)
    else { a = Math.max(0, gA - cA - rA); b = Math.max(0, gB - (conv - cA) - rB); nb = Math.min(nb * (1 + G), b); }

    const ss = ((y >= SSA_YR ? SSA : 0) + bTerm(y)) * U.k(y);
    // v5.53 (D-10 modelling half): the taxable sleeve's DIVIDENDS enter both the §86 provisional
    // base and magi. Engine C's `_prov86` has always carried `div_y`; the ladder now does too, so
    // this statute model has to as well or it is asserting the PRE-FIX expression. Constant for
    // the plan (decision D-4) and the HSA is held out (v5.47), exactly as the app computes it.
    // ⚠ Gated: v5.52 and earlier legitimately carry no such term and must keep replaying green.
    const DIVy = U.on ? Math.round(DIV * U.k(y)) : DIV;
    const nonSS = PEN + taper(y) + conv + rmd + DIVy;
    const taxableSS = ssFn(ss, nonSS);
    out.push({
      y, prov: nonSS + ss * 0.5, ss, taxableSS,
      magi: PEN + taper(y) + taxableSS + conv + rmd + DIVy,
    });
  }
  return out;
}
const statuteLeg = p => ladder(p, (ss, nonSS) => Math.round(statute86(ss, nonSS, true)));
const cliffLeg   = p => ladder(p, (ss, nonSS) => cliff86(ss, nonSS, T1, T2));
const K = n => Math.round(n / 1000);

// ── mount ────────────────────────────────────────────────────────────────────────────────
const require = createRequire(import.meta.url);
require(`./dom_${VER}.cjs`);
if (isTabs(VER)) noSpending(window.__g);   // v6.66 (D-99): the table counts the plan's spending, which is not this suite's subject
if (["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) window.__g.PORTFOLIO().homeMoveCash = 0;
const { root, act, DangerClose } = window.__mount(window.document.getElementById("root"));
const React = require("react");
const flush = async () => { await act(async () => { await new Promise(r => setTimeout(r, 30)); }); };
const body = () => window.document.body;
const click = async el => {
  await act(async () => { el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); });
  await flush();
};

console.log(`t24 \u2014 \u00a786 UPPER-TIER PHASE-IN (${VER})`);
console.log(`     oracle: ${ORACLE}\n`);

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
{ const { isV630, planInflation } = await import("./units_v630.mjs");
  if (isV630(VER)) U.set(planInflation(window.__g.SCENARIOS()), window.__g.PLAN_TIMELINE().asOfYear); }

// ── §A · the slider, and the fact that it can be driven ──────────────────────────────────
// TRAP: this is a REACT CONTROLLED input. Assigning `.value` does nothing — React's own
// value tracker swallows the change and no onChange fires. The assignment must go through
// the native prototype setter, then an `input` event is dispatched.
// v6.62 (D-92): from v6.62 the control is the "Set every year to" box; `rothControl` drives whichever the build has.
const { rothControl } = await import("./roth_input.mjs");
const ctl = rothControl(window, act);
T("A-1: the Roth tab has its one-amount control (the slider, 0\u2013400,000 step 5,000, through v6.61; the every-year box from v6.62)", !!ctl.el() && ctl.isBox() === (Number(VER.slice(1)) >= 662 && VER.length === 4),
  ctl.el() ? "" : "not found");
T("A-1: it starts at the $70,000 default \u2014 the position where this defect is worth $0",
  ctl.get() === 70000, String(ctl.get()));
const drive = async v => { await ctl.set(v); await flush(); await flush(); };

const rowRe = /(20\d\d)\$(-?\d+)K\$(-?\d+)K(\d+)%\$(-?[\d.]+)K\$(-?\d+)K/g;
const readRows = () => {
  const txt = body().textContent || ""; const out = []; let m; rowRe.lastIndex = 0;
  while ((m = rowRe.exec(txt)) !== null)
    out.push({ year: +m[1], conv: +m[2], taxable: +m[3], rate: +m[4], tax: +m[5], magi: +m[6] });
  return out;
};

await drive(15000);
T("A-2: driving the slider actually re-renders the ladder (the native-setter route works)",
  readRows().length === 12 && readRows()[3].magi !== 122, JSON.stringify(readRows().map(r => r.magi)));

// ── §B · MAGI at five slider positions, every year, against the oracle ───────────────────
// $70,000 is included precisely because it is the $0 case that made this defect look
// harmless: it must be IDENTICAL on both legs.
const POSITIONS = [15000, 20000, 30000, 50000, 70000];
const EXPECTED_MOVERS = { 15000: 10, 20000: 9, 30000: 8, 50000: 7, 70000: 0 };
// v6.30 (D-60): in each year's dollars Social Security grows, so at $20K one more ladder year sits below §86's convergence (10, from the
// statute and cliff models above, computed in this file). The other positions keep their counts. Swapped in once the leg is known (U.on).
const EXPECTED_MOVERS_V630 = { 15000: 10, 20000: 10, 30000: 8, 50000: 7, 70000: 0 };
for (const pos of POSITIONS) {
  await drive(pos);
  const rows = readRows();
  const byYear = Object.fromEntries(rows.map(r => [r.year, r]));
  T(`B[$${pos / 1000}K]: 12 ladder rows render (2029\u20132040)`, rows.length === 12, `got ${rows.length}`);
  const model = POST_FIX ? statuteLeg(pos) : cliffLeg(pos);
  let bad = [];
  for (const row of model) {
    const got = byYear[row.y];
    if (!got || got.magi !== K(row.magi)) bad.push(`${row.y}: want $${K(row.magi)}K got ${got ? "$" + got.magi + "K" : "no row"}`);
  }
  T(`B[$${pos / 1000}K]: every ladder year's MAGI matches the ${POST_FIX ? "\u00a786 statute" : "shipped cliff"} model (\u00b1$500, \u00a7M)`,
    bad.length === 0, bad.join(" | "));

  // How many years the fix moves at this position — an independent shape check on the same
  // data. A fix that reached too far or not far enough lands on a different count.
  const moved = statuteLeg(pos).filter((r, i) => K(r.magi) !== K(cliffLeg(pos)[i].magi)).length;
  const _em = (U.on ? EXPECTED_MOVERS_V630 : EXPECTED_MOVERS)[pos];
  T(`B[$${pos / 1000}K]: the \u00a786 correction moves ${_em} of 12 years`,
    moved === _em, `model says ${moved}`);
}

// ── §C · EXTINCTION — the cliff's numbers must no longer appear where they differed ──────
// A value assertion alone can pass by luck. This names the specific wrong figures the old
// expression produced and requires their absence, so the cliff cannot come back quietly.
if (POST_FIX) {
  await drive(15000);
  const by = Object.fromEntries(readRows().map(r => [r.year, r.magi]));
  // 2032–2038 plateau: the peak of the defect. Cliff $66,720 → $67K; statute $28,690 → $29K.
  // v6.30 (D-60): in each year's own dollars the "plateau" rises with Social Security, so the frozen $29K/$67K become the two models' own
  // figures for each year (computed above from the statute oracle and the cliff, not read from the app): every year reads the statute's
  // and none the cliff's. The earlier legs keep their frozen figures.
  const st15 = Object.fromEntries(statuteLeg(15000).map(r => [r.y, K(r.magi)])), cl15 = Object.fromEntries(cliffLeg(15000).map(r => [r.y, K(r.magi)]));
  let allPlateau = [2032, 2033, 2034, 2035, 2036, 2037, 2038].every(y => U.on ? (by[y] === st15[y] && st15[y] !== cl15[y]) : by[y] === 29);
  T(U.on ? "C-1 (V542, v6.30 units): at $15K every 2032\u20132038 year reads the statute model's MAGI, never the cliff's"
         : "C-1 (V542): at $15K the 2032\u20132038 plateau reads $29K, not the cliff's $67K (\u2212$38,030)",
    allPlateau, JSON.stringify(by));
  // ⚠ These three are FROZEN K-FIGURES on rows the B-series statute model already validates to
  // ±$500. v5.53 adds the dividend term ($420 on this household), which pushes each of them over
  // a K boundary — a rendered figure moving by exactly the term that was added, not a regression.
  // The oracle, not this list, is the independent derivation; these are spot pins on its rows.
  // Gated per leg: v5.52 and earlier legitimately read the lower figure (OPERATIONS §B2).
  const _k = (v553, older) => (VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))) ? v553 : older);
  // ⚠ v5.74: this chain is a TERNARY, and that is why it was missed. The version-roll sweep for
  // this release matched chains ending in ";", ")" or "||" and silently left `? :` alone, so
  // `_k` returned the PRE-v5.53 figure while the DOM correctly rendered the current one — the
  // test failed against correct code, and the failure text read as though the app had moved.
  // Cost: one Roth-tab DOM diff on both bundles to prove the ladder had NOT changed. There are
  // exactly three of these ternaries in the suite (t1 `verStr`, t4 `_badge`, this one); a future
  // roll that greps for "|| VER === " will miss all three again.
  const _kk = (y, frozen) => U.on ? st15[y] : frozen;   // v6.30: the statute model's figure for the year
  T(`C-2 (V542): 2031 reads $${_kk(2031, _k(57, 56))}K, not the cliff's $${U.on ? cl15[2031] : 82}K`, by[2031] === _kk(2031, _k(57, 56)) && (!U.on || st15[2031] !== cl15[2031]), `$${by[2031]}K`);
  T(`C-3 (V542): 2029 reads $${_kk(2029, _k(50, 49))}K, not the cliff's $${U.on ? cl15[2029] : 53}K`, by[2029] === _kk(2029, _k(50, 49)) && (!U.on || st15[2029] !== cl15[2029]), `$${by[2029]}K`);
  T(`C-4 (V542): 2030 reads $${_kk(2030, _k(46, 45))}K, not the cliff's $${U.on ? cl15[2030] : 51}K`, by[2030] === _kk(2030, _k(46, 45)) && (!U.on || st15[2030] !== cl15[2030]), `$${by[2030]}K`);
  // The tail is PAST convergence even at this slider position, so it must NOT move. This is
  // the guard against a fix that simply scaled everything down. (v6.30: past convergence the two models agree — asserted, not assumed.)
  T(`C-5 (V542): 2039 is unchanged at $${_kk(2039, 135)}K \u2014 past convergence, the fix must not touch it`,
    by[2039] === _kk(2039, 135) && (!U.on || st15[2039] === cl15[2039]), `$${by[2039]}K`);
  T(`C-6 (V542): 2040 is unchanged at $${_kk(2040, 138)}K \u2014 past convergence`, by[2040] === _kk(2040, 138) && (!U.on || st15[2040] === cl15[2040]), `$${by[2040]}K`);
  // DIRECTION. Every affected figure must FALL. A sign error still lands on some number.
  await drive(20000);
  const by20 = Object.fromEntries(readRows().map(r => [r.year, r.magi]));
  T("C-7 (V542): the correction moves MAGI DOWN, never up (all 12 years, $20K slider)",
    cliffLeg(20000).every((r, i) => by20[r.y] <= K(r.magi)), JSON.stringify(by20));
} else {
  await drive(15000);
  const by = Object.fromEntries(readRows().map(r => [r.year, r.magi]));
  // [KNOWN DEFECT — pre-v5.42] pinned as the before-state, not endorsed.
  T("C-1 (PRIOR LEG) [KNOWN DEFECT]: at $15K the 2032\u20132038 plateau still reads the cliff's $67K",
    [2032, 2033, 2034, 2035, 2036, 2037, 2038].every(y => by[y] === 67), JSON.stringify(by));
  T("C-2 (PRIOR LEG) [KNOWN DEFECT]: 2031 still reads $82K", by[2031] === 82, `$${by[2031]}K`);
  T("C-3 (PRIOR LEG) [KNOWN DEFECT]: the plateau is FLAT across 2032\u20132038 \u2014 the cliff's signature",
    new Set([2032, 2033, 2034, 2035, 2036, 2037, 2038].map(y => by[y])).size === 1);
}

// ── D · the MIDDLE tier — [FIXED v5.45 · pin REWRITTEN v5.77 (SCOPE_SS86_ONE_RULE §1e)] ─────────────
// HISTORY. Found 2026-08-21 and pinned here as a KNOWN DEFECT: the Roth tab's middle tier capped the
// §86(a)(1) amount at 85% of benefits where the statute caps it at ½ (joint overstatement bounded at
// $2,468, single $1,850, needing benefits under $12,000 / $9,000). v5.45 fixed the APP. This section
// did not follow: it asserted the defect against `midApp`, a formula transcribed from v5.41/v5.42
// source, so from v5.45 to v5.76 it passed on every build while testing nothing the app ran, and its
// own "FLIP THIS PIN WHEN FIXED" could never trigger. (The source comment above the fixed code kept
// saying KNOWN DEFECT for the same reason.) Found at the v5.77 scope's build step 1.
//
// NOW. v5.77 routes the tab through the module-level `taxableSS86`, which the harness can call, so §D
// tests the function the app runs and its pins are flipped to the statute. On the v576 leg there is no
// helper and the tab's middle tier is reachable only through the DOM — its v5.45 text is pinned by t1
// STRUCT S-6 — so §D asserts only that. A transcription of app code is not a test of app code.
{
  // Gated on the VERSION, not on whether the helper is present: feature detection would let a v5.77+ build
  // without the helper take the "no helper" branch and pass — the silent-vacuity class §D itself once was.
  const H = _app.taxableSS86;
  const V577 = VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))));   // a LADDER — widen it each release
  if (V577) {
    T("D-0 (V577): the shared §86 helper is exported by this build", typeof H === "function", typeof H);
    let diverged = 0, worstJ = 0, worstS = 0, cells = 0, halfBinds = 0;
    for (const joint of [true, false]) {
      const t1 = joint ? 32000 : 25000, t2 = joint ? 44000 : 34000;
      for (let ss = 0; ss <= 30000; ss += 25) {
        for (let other = 0; other <= 60000; other += 25) {
          const prov = other + ss * 0.5;
          if (prov <= t1 || prov > t2) continue;          // the middle tier only
          cells++; if (ss * 0.5 < (prov - t1) * 0.5) halfBinds++;
          const app = Math.round(H(ss, other, !joint)), law = Math.round(statute86(ss, other, joint));
          if (app !== law) diverged++;
          if (joint) worstJ = Math.max(worstJ, app - law); else worstS = Math.max(worstS, app - law);
        }
      }
    }
    T("D-1 [FIXED v5.45 · flipped v5.77]: the app's middle tier matches §86(a)(1) on every cell of the band",
      cells > 0 && diverged === 0, `${diverged} of ${cells} cells`);
    T("D-1a: the band exercises the ½-of-benefits cap, so D-1 is not vacuous", halfBinds > 1000, `${halfBinds} cells`);
    T("D-2 [flipped]: no joint overstatement (pre-v5.45 bound $2,468)", worstJ === 0, `$${worstJ}`);
    T("D-3 [flipped]: no single overstatement (pre-v5.45 bound $1,850)", worstS === 0, `$${worstS}`);
    // Hand check: joint, benefits 6,000, other 38,000 → provisional 41,000 (in the band);
    // ½ × (41,000 − 32,000) = 4,500 vs ½ × 6,000 = 3,000 → 3,000. The retired 85% cap gave 4,500.
    T("D-4: under $12,000 of joint benefits the ½ cap binds — $3,000, not the retired cap's $4,500",
      Math.round(H(6000, 38000, false)) === 3000, String(H(6000, 38000, false)));
    T("D-5: the example household's middle-tier figure is unchanged (benefits $15,600, other $30,000 → $2,900)",
      Math.round(H(15600, 30000, false)) === 2900 && Math.round(statute86(15600, 30000, true)) === 2900);
  } else {
    T("D-0 [pre-v5.77]: no shared §86 helper on this build — the middle tier is reachable only through the DOM (t1 STRUCT S-6 pins its text)",
      typeof H === "undefined");
  }
  // D-6 and D-7 are facts about the statute oracle itself, unchanged from v5.42; they hold on every leg.

  {
    let leaked = 0;
    for (let ss = 0; ss <= 30000; ss += 25) {
      for (let other = 0; other <= 120000; other += 25) {
        const prov = other + ss * 0.5;
        if (prov <= T2) continue;                       // upper tier only
        if (Math.round(statute86(ss, other, true)) !== cliff86(ss, other, T1, T2)) continue;
        leaked++;                                       // counts only agreeing upper-tier cells
      }
    }
    T("D-6: the middle-tier defect does not leak into the upper tier (its band ends at the adjusted base)",
      (() => {
        for (let ss = 0; ss <= 30000; ss += 25)
          for (let other = 0; other <= 120000; other += 25) {
            const prov = other + ss * 0.5;
            if (prov <= T2) continue;
            const withHalf = Math.round(statute86(ss, other, true));
            const withEightyFive = (() => {              // the middle tier's wrong cap, applied above
              const p1 = Math.min(ss * 0.85, (prov - T1) * 0.5);
              return Math.round(Math.min((prov - T2) * 0.85 + Math.min(p1, (T2 - T1) * 0.5), ss * 0.85));
            })();
            if (withHalf !== withEightyFive) return true; // the caps ARE distinguishable up here…
          }
        return false;
      })() && leaked > 0);
  }

  // D-7 · WHAT THIS SUITE CANNOT WITNESS, stated rather than left as folklore (§B2).
  // Negative control C21 perturbs para1's cap from ½ of benefits to 85% and does NOT fire
  // this suite — only t1's STRUCT S-3. That is a behavioural NO-OP, not a blind spot: para1
  // enters the phase-in as `min(para1, ½(adjbase − base))` = min(para1, $6,000), and the
  // ½-benefits cap can only change that when ½ × benefits < $6,000 — the SAME "benefits
  // under $12,000" condition as the D-1 middle-tier defect. The example household's benefits
  // are $15,600 then $55,200, so the perturbation cannot move any figure it renders.
  // From v5.77 that term is tested directly: t43 B-2 sweeps taxableSS86's line 14 against the worksheet. Asserted so the reasoning is
  // checked rather than remembered.
  T("D-7: para1's ½-benefits cap is unobservable on the example household (swallowed by the $6,000 term)",
    Math.min(15600 * 0.5, 6000) === Math.min(15600 * 0.85, 6000) &&
    Math.min(55200 * 0.5, 6000) === Math.min(55200 * 0.85, 6000));
  T("D-7: it IS observable below $12,000 of benefits — where t43 B-2 (v5.77+) and t1 STRUCT S-3/S-6 carry the coverage",
    Math.min(11000 * 0.5, 6000) !== Math.min(11000 * 0.85, 6000));
}

// ── §E · convergence — the property that made the defect invisible at the default ────────
// Above provisional \u2248 $92,141 on this household the 85%-of-benefits cap binds and the two
// formulas agree exactly. Pinning it stops a future "fix" from breaking the high end, and it
// documents WHY the default slider showed nothing.
{
  const ss = SSA + SSB;                                  // $55,200 once spouse A claims
  let cross = null;
  for (let nonSS = 0; nonSS <= 200000; nonSS += 1) {
    const law = Math.round(statute86(ss, nonSS, true)), old = cliff86(ss, nonSS, T1, T2);
    if (nonSS + ss * 0.5 > T2 && law === old) { cross = nonSS + ss * 0.5; break; }
  }
  T("E-1: the two formulas converge at provisional \u2248 $92,141 (\u00b1$2)",
    cross !== null && Math.abs(cross - 92141) <= 2, String(cross));
  T("E-2: above convergence the statute returns exactly 85% of benefits",
    Math.round(statute86(ss, 120000, true)) === Math.round(ss * 0.85));
  T("E-3: below the base amount the statute returns zero (\u00a786(b)(1) not met)",
    statute86(ss, 0, true) === 0 || statute86(10000, 20000, true) === 0);
}

console.log(`\nt24 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
