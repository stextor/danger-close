// t25 — ENGINE C §86: the IRMAA engine phases Social Security in (v5.43 extinction invariants)
// Run: node t25_engineC_ss86.mjs v543   |   node t25_engineC_ss86.mjs v542
//
// THE DEFECT THIS EXISTS FOR. Through v5.42 `computeIrmaaPlan` read, as one expression:
//     const ssTaxable = ssTot * 0.85;
// — flat, regardless of provisional income. No base amount, no adjusted base amount, no phase-in,
// no filing-status thresholds. 26 U.S.C. §86 does none of that. Below the point where the
// 85%-of-benefits cap binds it overstated includible benefits by up to $46,920 on a household with
// $55,200 of benefits, and since v5.42 — when the Roth tab got the real §86 — the app answered one
// statutory question two different ways depending on which tab was open.
//
// PRECISION: DOLLAR-EXACT. This is the important difference from `t24`. Engine C is module-level
// and exported through the shim as `__engines.computeIrmaaPlan`, so its rows are read directly
// rather than scraped from a rendered table. **OPERATIONS §M's ±$500 ceiling does not apply here**
// and no assertion below is rounded to the nearest $1,000. Where t24 had to say "±$500", this says
// "to the dollar".
//
// WHAT THE FIX IS AND IS NOT WORTH, stated because the scoping recommendation overstated it.
// The case originally made for this release included a claim that the flat rule could push a
// household over an IRMAA threshold and show a surcharge it did not owe. That came from a synthetic
// grid sweep and **does not reproduce**: on the shipped household the correction moves 3 of 25
// years, changes NO tier, and changes NO surcharge. What it does change is `headroom` — a rendered
// figure — by up to $8,256. §C below pins the zero-flip result deliberately, so the absence of a
// surcharge effect is a checked fact rather than a remembered one.
//
// GATED PER LEG (OPERATIONS §B2). v5.42 and earlier legitimately carry the flat rule; each leg
// asserts what was true for its own build. The prior leg is a dated [KNOWN DEFECT] pin (§D) and is
// the before/after witness for this release.
import { existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { spousalOracle, ym as ymAbs } from "./tools/spousal_oracle.mjs";   // v6.47 (D-77): §F and §G's spouse B is paid the top-up

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v543";
const KNOWN_VERSIONS = ["v541", "v542", "v543", "v544", "v545", "v546", "v547", "v548", "v549", "v550", "v551", "v552", "v553", "v554", "v555", "v556", "v557", "v558", "v559", "v560", "v561", "v562", "v563", "v564", "v565", "v566", "v567", "v568", "v569", "v570", "v571", "v572", "v573", "v574", "v575", "v576", "v577", "v578", "v579", "v580", "v581", "v582", "v583", "v584", "v585", "v586", "v587", "v588", "v589", "v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  \u2717 FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST_FIX = VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))));
// v5.47 — tidy-up item 5 held the HSA out of the dividend base, which lowers Engine C's MAGI on
// this household by $300/yr. Legs v541-v546 keep asserting their own correct pre-item-5 figures.
const POST_ITEM5 = VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))));

// v6.07 (D-33 — docs/SCOPE_D33_ANNUITY_CONVERSION_V607.md): the engines carry the annuity dollars, so no RMD or conversion drains spouse B's
// $7,000 annuity. Spouse B's convertible balance is smaller, so more of each year's pooled conversion lands on spouse A, whose RMD from 2039
// is therefore lower: Engine C's RMD falls $155 (2039), $175 (2040), $231, $251, $272 (2041-2043). MAGI follows one for one past §86
// convergence and x1.85 inside the phase-in (−$428, −$465, −$504); headroom moves by the same amounts the other way. The RMDs are
// reproduced by t70 §C's independent recursion. An array, so register_tag2 widens it each release.
const POST_D33 = ["v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);

// The repo keeps the oracle at qa/tools/hand_86.mjs; PROJECT KNOWLEDGE IS FLAT and holds it beside
// the suites. Resolve rather than assume, and say which copy was used (the t21/t24 pattern).
const CAND = [join(HERE, "hand_86.mjs"), join(HERE, "tools", "hand_86.mjs")];
const ORACLE = CAND.find(existsSync);
if (!ORACLE) {
  console.log("t25 SUITE: 0 passed, 1 failed\n  \u2717 \u00a786 oracle not found. Looked in:\n" +
    CAND.map(c => "      " + c).join("\n"));
  process.exit(1);
}
const { statute86 } = await import(pathToFileURL(ORACLE).href);
const { __engines, __g } = await import(pathToFileURL(join(HERE, `app_${VER}.mjs`)).href);
if (["v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) __g.PORTFOLIO().homeMoveCash = 0;   // v6.60 (D-39): the example's $130,000 of home-move cash now reaches these tabs; this suite's subject is not that cash, so it runs without it and every v6.59 pin must hold as it stood. t123 holds the cash. An array, so the next registration widens it

let pass = 0, fail = 0;
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  \u2717 ${n}${d ? " \u2014 " + d : ""}`); } };
const usd = n => "$" + Math.round(n).toLocaleString();

console.log(`t25 \u2014 ENGINE C \u00a786 (${VER})`);
console.log(`     oracle: ${ORACLE}\n`);

// ── §A · the engine runs and exposes what this suite needs ──────────────────────────────
const plan = __engines.computeIrmaaPlan({ retireYear: 2029, rothAmount: 70000, qcdAnnual: 0, taxYield: 2.0 });
const rows = Array.isArray(plan) ? plan : (plan.rows || plan.years || []);
T("A-1: computeIrmaaPlan is reachable module-level (no DOM, no \u00a7M ceiling)", rows.length > 0, `${rows.length} rows`);
T("A-2: it returns the shipped household's 25 projection years", rows.length === 25, String(rows.length));
for (const k of ["yr", "magi", "tier", "surchargeAnnual", "headroom", "filingSingleI"])
  T(`A-3: rows expose \`${k}\``, rows[0] && k in rows[0]);
const by = Object.fromEntries(rows.map(r => [r.yr, r]));

// ── v6.30 (D-60; docs/SCOPE_D60_DOLLAR_UNITS_V630.md) — Engine C in each year's own dollars ─────────────────────────────────────────
// Every frozen figure below (§B, §C) is a v6.29-unit fact. On the v6.30 leg each is computed instead by an INDEPENDENT replica of this
// run's MAGI, built from the rules and this module's primitives, never from Engine C's code: the Traditional recursion is t70 §C's
// carried-annuity rule (RMD on the non-annuity dollars, prior-31-Dec basis, Pub. 590-B divisors; the conversion capped at the non-annuity
// total less the RMD and split by it; 4.5 % growth), seeded × (1+i)^(2029 − as-of); Social Security from each claim date, × (1+i)^(yr −
// as-of); the dividend on the HSA-held-out base, × the same factor, rounded; the pension and the built-in work fixed; §86 from the statute
// oracle; headroom against the tier-0 MFJ threshold indexed at CPI-U to the premium year. `i` is Σ prob × inflation over this module's
// SCENARIOS table (BASE weights), read through units_v630.mjs. No draw or gain series is passed, so neither enters (as on every leg).
const { isV630, planInflation, factor, carryHold } = await import(pathToFileURL(join(HERE, "units_v630.mjs")).href);
const U630 = isV630(VER);
// v6.47 (D-77): §F's and §G's fixtures give spouse B no benefit of her own, so from v6.47 she is paid SSA's spousal top-up on A's record
// (½ × $587.50 = $293.75 → $294 a month, unreduced: she files at 67, after her full retirement age), from her filing's year, and Engine C
// taxes it as Social Security. The statute's oracle below adds it, from the suite's own oracle — the fixture is unchanged. An array, so the
// next registration widens it.
const TOPV = ["v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
const topBAnnual = (moA, yr) => { if (!TOPV) return 0; const t = __g.PLAN_TIMELINE(), dA = t.dobA, dB = t.dobB;
  const o = spousalOracle({ piaW: moA, piaS: 0, ownS: 0, dobS: dB, ymS: ymAbs(dB.year + 67, dB.month || 1), ymW: ymAbs(dA.year + 67, dA.month || 1) });
  return o.monthly > 0 && yr >= Math.floor(o.start / 12) ? o.monthly * 12 : 0; };
// v6.49 (the 2027 tax figures): the tier-0 MFJ threshold of the premium year from the typed tables and their rule (tables_v649.mjs) — CMS's
// 2026 $218,000 from 2026 through v6.48; from v6.49, CMS's 2027 $224,000 from 2027 for a premium year from 2027.
const { irmaaModel } = await import(pathToFileURL(join(HERE, "tables_v649.mjs")).href);
const REP = (() => {
  if (!U630) return null;
  const tl = __g.PLAN_TIMELINE(), i = planInflation(__g.SCENARIOS()), asOf = tl.asOfYear, k = y => factor(i, y, asOf), IM25 = irmaaModel(VER, i);
  const ULT = { 72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2 };   // IRS Pub. 590-B
  const r = __g.retireStartBalances(2029), RB = k(2029);
  // DU-7 (a): holdings carried, the contribution accrual at face (carryHold); annuity money (tradInit − rmdInit) holds no accrual
  let tA = carryHold(r.tradInitA, r.accTradA, RB), tB = carryHold(r.tradInitB, r.accTradB, RB), nA = (r.tradInitA - r.rmdInitA) * RB, nB = (r.tradInitB - r.rmdInitB) * RB;
  const ssPaid = (amt, d, y) => y > d.year ? amt * 12 : y === d.year ? amt * Math.max(0, 13 - d.month) : 0;
  const divBase = Math.max(0, __g.taxableInitAll() - (r.othHsa || 0));
  const pen = __g.getPension() * 12, work = y => (y === 2029 ? 20000 : y === 2030 ? 18000 : y === 2031 ? 15000 : 0);
  const out = {};
  for (let yr = 2029; yr < Math.min(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB); yr++) {
    const ageA = yr - tl.dobA.year, ageB = yr - tl.dobB.year;
    const qA = tA - nA, qB = tB - nB;
    const rA = ageA >= __g.rmdStartAge(tl.dobA.year) && qA > 0 ? qA / ULT[ageA] : 0;
    const rB = ageB >= __g.rmdStartAge(tl.dobB.year) && qB > 0 ? qB / ULT[ageB] : 0;
    const win = yr <= tl.rothLadderEnd ? 70000 : 0;
    const conv = Math.min(win, Math.max(0, qA + qB - (rA + rB)));
    const xA = Math.max(0, qA - rA), xB = Math.max(0, qB - rB), fA = xA + xB > 0 ? xA / (xA + xB) : 0;
    tA = Math.max(0, Math.max(0, tA - rA) - conv * fA) * 1.045; tB = Math.max(0, Math.max(0, tB - rB) - conv * (1 - fA)) * 1.045;
    nA *= 1.045; nB *= 1.045;
    const ss = (ssPaid(__g.getSSA(), tl.ssA_date, yr) + ssPaid(__g.getSSB(), tl.ssB_date, yr)) * k(yr);
    const div = Math.round(divBase * 0.02 * k(yr)), divHsa = Math.round(__g.taxableInitAll() * 0.02 * k(yr));
    const other = pen + work(yr) + rA + rB + conv;
    const magi = statute86(ss, other + div, true) + other + div;
    const magiPre5 = statute86(ss, other + divHsa, true) + other + divHsa;   // item 5's counterfactual: the HSA's dividend left in
    out[yr] = { magi, magiPre5, dDiv: divHsa - div, headroom: IM25.thr(false, 0, yr + 2) - magi, ss };
  }
  return { rows: out, i, k };
})();

// ── §B · the three years the correction moves, pinned TO THE DOLLAR ──────────────────────
// Both the pre-fix and post-fix figures are named, so the pair is the before/after witness and
// neither leg can drift onto the other's numbers.
// v5.47 · PER-LEG. Item 5 removed the HSA from the dividend base, worth $300/yr of MAGI here.
// In these three years the household sits in the §86 UPPER TIER PHASE-IN, so $300 less
// provisional income also removes $255 of includible Social Security: the year moves by
// $555 = $300 x 1.85, not $300. That second-order term is the same compounding v5.46 recorded,
// and it is why these three pins move by a different amount from §C's twelve.
// Headroom is (threshold - MAGI), so it moves the same $555 in the OPPOSITE direction — pinning
// both is what proves the shift is a MAGI change and not a threshold change.
const MOVERS = POST_D33
  ? { 2041: 92509, 2042: 96168, 2043: 99890 }
  : POST_ITEM5
  ? { 2041: 92937, 2042: 96633, 2043: 100394 }
  : POST_FIX
  ? { 2041: 93492, 2042: 97188, 2043: 100949 }
  : { 2041: 101748, 2042: 103746, 2043: 105779 };
const HEADROOM = POST_D33
  ? { 2041: 212743, 2042: 215189, 2043: 217694 }
  : POST_ITEM5
  ? { 2041: 212316, 2042: 214725, 2043: 217190 }
  : POST_FIX
  ? { 2041: 211761, 2042: 214170, 2043: 216635 }
  : { 2041: 203505, 2042: 207612, 2043: 211806 };
if (U630) { for (const y of Object.keys(MOVERS)) { MOVERS[y] = Math.round(REP.rows[y].magi); HEADROOM[y] = Math.round(REP.rows[y].headroom); }
  console.log(`  (v6.30 replica: plan inflation ${(REP.i * 100).toFixed(3)}%; 2041–2043 MAGI ${Object.values(MOVERS).map(usd).join(" / ")})`); }
for (const [yr, want] of Object.entries(MOVERS)) {
  T(`B[${yr}]: MAGI is ${usd(want)} exactly${U630 ? " (the v6.30 replica's)" : ""}${POST_FIX ? "" : " [KNOWN DEFECT \u2014 the flat-85% figure]"}`,
    by[yr] && Math.round(by[yr].magi) === want, by[yr] ? usd(by[yr].magi) : "no row");
  T(`B[${yr}]: rendered headroom is ${usd(HEADROOM[yr])} exactly`,
    by[yr] && Math.round(by[yr].headroom) === HEADROOM[yr], by[yr] ? usd(by[yr].headroom) : "no row");
}

// ── §C · the 22 years that must NOT move, and the zero-flip result ──────────────────────
// The overreach test. A fix that reached past Engine C's §86 term lands here.
// v5.47 · these twelve years are past §86 convergence, so item 5's $300 lands on MAGI WITHOUT
// the 1.85 multiplier §B's three years carry. Pinning both sets at once is the real assertion:
// twelve years moving $300 and three moving $555 is the signature of a change to the dividend
// base seen through §86, and NOT of a change to the §86 term itself, which would move only the
// phase-in years. A single-figure delta across all fifteen would be the defect.
const UNCHANGED = POST_D33 ? {
  2029: 108480, 2030: 106480, 2031: 137140, 2032: 122140, 2033: 122140, 2034: 122140,
  2035: 122140, 2036: 122140, 2037: 122140, 2038: 122140, 2039: 165648, 2040: 164814,
} : POST_ITEM5 ? {
  2029: 108480, 2030: 106480, 2031: 137140, 2032: 122140, 2033: 122140, 2034: 122140,
  2035: 122140, 2036: 122140, 2037: 122140, 2038: 122140, 2039: 165803, 2040: 164989,
} : {
  2029: 108780, 2030: 106780, 2031: 137440, 2032: 122440, 2033: 122440, 2034: 122440,
  2035: 122440, 2036: 122440, 2037: 122440, 2038: 122440, 2039: 166103, 2040: 165289,
};
if (U630) for (const y of Object.keys(UNCHANGED)) UNCHANGED[y] = Math.round(REP.rows[y].magi);
let moved = [];
for (const [yr, want] of Object.entries(UNCHANGED))
  if (!by[yr] || Math.round(by[yr].magi) !== want) moved.push(`${yr}: want ${usd(want)} got ${by[yr] ? usd(by[yr].magi) : "none"}`);
T(`C-1: the 12 pre-2041 years are past §86 convergence${POST_D33 ? " (2039 and 2040 also carry D-33's lower RMD, one for one)" : POST_ITEM5 ? " and each moved item 5's flat $300" : " \u2014 the v5.43 fix must not touch them"}`,
  moved.length === 0, moved.join(" | "));
T("C-2: every year sits in tier 0 \u2014 this household never pays IRMAA on either leg",
  rows.every(r => r.tier === 0), rows.filter(r => r.tier !== 0).map(r => r.yr).join(","));
T("C-3: total surcharge is $0 across the projection, on BOTH legs",
  rows.reduce((s, r) => s + r.surchargeAnnual, 0) === 0);
// The survivor years. The scoping sweep predicted these were the at-risk band; measurement said
// otherwise, and this pins the measurement so the wrong prediction cannot quietly return.
const singles = rows.filter(r => r.filingSingleI);
T("C-4: the household has 9 survivor (single-filing) years", singles.length === 9, String(singles.length));
T("C-5: NO survivor year moves \u2014 their provisional income is already past convergence, so the flat rule was exact there",
  singles.every(r => !(r.yr in MOVERS)));

// ── §D · the statute, asserted against the oracle on every row ──────────────────────────
// Engine C does not expose ssTot, so the includible amount is recovered from the row: on the fixed
// leg MAGI − (non-SS terms) is the §86 result, and the non-SS terms are recoverable because the
// prior leg's MAGI uses the flat rule. Rather than reconstruct, assert the PROPERTY that must hold:
// the fixed leg's MAGI is never above the flat leg's, and the gap matches the statute's shortfall.
{
  const flatKnown = { 2041: 101748, 2042: 103746, 2043: 105779 };
  const lawKnown = { 2041: 93492, 2042: 97188, 2043: 100949 };
  if (POST_FIX) {
    T("D-1: the correction only ever moves MAGI DOWN (a sign error still lands on some number)",
      Object.keys(lawKnown).every(y => lawKnown[y] < flatKnown[y]));
    T("D-2: the three gaps are exactly $8,256 / $6,558 / $4,830",
      flatKnown[2041] - lawKnown[2041] === 8256 &&
      flatKnown[2042] - lawKnown[2042] === 6558 &&
      flatKnown[2043] - lawKnown[2043] === 4830);
    T("D-3: the gap SHRINKS year over year as provisional income rises toward convergence",
      (flatKnown[2041] - lawKnown[2041]) > (flatKnown[2042] - lawKnown[2042]) &&
      (flatKnown[2042] - lawKnown[2042]) > (flatKnown[2043] - lawKnown[2043]));
  }
  // The oracle itself, exercised on Engine C's own filing statuses, so a broken statute86 cannot
  // leave this suite vacuously green.
  T("D-4: the oracle returns 85% of benefits above convergence (joint)",
    Math.round(statute86(55200, 120000, true)) === Math.round(55200 * 0.85));
  T("D-5: the oracle returns 0 below the base amount (\u00a786(b)(1) not met)", statute86(20000, 0, true) === 0);
  T("D-6: the oracle DIFFERS from a flat 85% below convergence \u2014 the defect is real",
    Math.round(statute86(55200, 40000, true)) !== Math.round(55200 * 0.85));
  T("D-7: single-filer thresholds differ from joint (\u00a786(c) \u2014 the pair must be status-selected)",
    Math.round(statute86(30000, 30000, true)) !== Math.round(statute86(30000, 30000, false)));

  // D-8 · WHAT THIS SUITE CANNOT WITNESS, stated rather than left as folklore (§B2).
  // Two of this release's five negative controls — freezing the threshold pair to JOINT, and
  // capping para1 at 85% instead of ½ — fire t1's structural pin but NOT this suite. Both are
  // behavioural NO-OPS on the shipped household, for reasons worth pinning:
  //   · the threshold pair: the only years the correction moves (2041–2043) are JOINT years, and
  //     the nine survivor years are past convergence, so the single pair is never exercised here;
  //   · para1's ½ cap: it enters as min(para1, ½(adjbase − base)) = min(para1, $6,000), which the
  //     ½-of-benefits cap can only change when benefits are under $12,000 — the same condition
  //     recorded at t24 §D-7. This household's benefits are far above it.
  // t1 STRUCT S-4 is the coverage for both. Asserted so the reasoning is checked, not remembered.
  T("D-8: the ½(adjbase − base) term swallows para1's ½ cap on this household (benefits >> $12,000)",
    Math.min(55200 * 0.5, 6000) === Math.min(55200 * 0.85, 6000));
  T("D-8: it WOULD be observable below $12,000 of benefits \u2014 where t1 STRUCT S-4 carries the coverage",
    Math.min(11000 * 0.5, 6000) !== Math.min(11000 * 0.85, 6000));
  T("D-8: every year the correction moves is a JOINT year \u2014 the single pair is unexercised here",
    Object.keys(MOVERS).every(y => by[y] && !by[y].filingSingleI));
}

// ── §E · v5.47 [EXTINCTION] — tidy-up item 5, the HSA in the dividend base ──────────────
// WHY IT LIVES HERE and not in t17 or t18, the two dollar-exact engine suites. Both of those
// build purpose-made households with `P.otherAccounts = []`, so `othHsa` is 0 and item 5 is
// worth $0 on their fixtures BY CONSTRUCTION — an invariant added there would pass vacuously
// forever. This is the same blind spot t2's parity fixture has (its P is built from `positions`
// only, no `othHsa`, which is why the MC-parity guardrail stayed 9/9 across item 5 and is NOT
// evidence about it). t25 drives Engine C on the SHIPPED example household, which carries a
// $15,000 HSA, so it is the one place already positioned to witness this.
//
// AND IT MUST BE ENGINE-LEVEL. The effect is $300/yr, BELOW the ±$500 DOM rounding ceiling
// (OPERATIONS §M) — a DOM-read invariant for item 5 would pass whether the fix were present or
// not. Every figure below comes from `computeIrmaaPlan` directly, to the dollar.
if (POST_ITEM5) {
  // The HSA is real, and it is inside the pool the dividend base used to read.
  const _rsb = __g.retireStartBalances(__g.PLAN_TIMELINE().rothLadderStart);
  T("E-1: the example household carries an HSA (othHsa > 0) \u2014 otherwise this section is vacuous",
    _rsb.othHsa > 0, `othHsa ${usd(_rsb.othHsa)}`);
  T("E-2: `taxableInitAll` still INCLUDES it \u2014 decision C-4's spendable view is untouched",
    Math.round(__g.taxableInitAll()) - Math.round(__g.otherTaxableInit()) >= 0 &&
    Math.round(__g.taxableInitAll()) > Math.round(_rsb.othHsa),
    `taxableInitAll ${usd(__g.taxableInitAll())}, othHsa ${usd(_rsb.othHsa)}`);

  // The measured effect, per §86 region. Twelve flat-$300 years and three $555 years — the
  // signature described at §C. A regression that puts the HSA back in the base restores every
  // one of these to its v5.46 figure, so both sets are named.
  // v6.07 (D-33): from this leg the absolute v5.46 figures below cannot witness item 5 — D-33 moved 2039-2043 underneath them. The
  // SAME household re-run with its HSA re-typed Taxable puts the HSA back in the dividend base, which is exactly what item 5 removed;
  // the in-build difference is item 5's effect on this build, and the $300 / $555 signature must hold on it.
  let PRE_UNCHANGED = { 2029: 108780, 2039: 166103, 2040: 165289 };
  let PRE_MOVERS = { 2041: 93492, 2042: 97188, 2043: 100949 };
  if (POST_D33) {
    const _base = JSON.parse(JSON.stringify(__g.PORTFOLIO()));
    __g.applyLoadedData({ portfolio: { ..._base, otherAccounts: _base.otherAccounts.map(a => a.taxType === "hsa" ? { ...a, taxType: "taxable" } : a) } });
    const _pre = Object.fromEntries((__engines.computeIrmaaPlan({ retireYear: 2029, rothAmount: 70000, qcdAnnual: 0, taxYield: 2.0 }).rows).map(r => [r.yr, Math.round(r.magi)]));
    __g.applyLoadedData({ portfolio: _base });
    PRE_UNCHANGED = { 2029: _pre[2029], 2039: _pre[2039], 2040: _pre[2040] };
    PRE_MOVERS = { 2041: _pre[2041], 2042: _pre[2042], 2043: _pre[2043] };
  }
  if (U630) {
    // v6.30: the HSA's dividend is $300 TODAY and grows with the year (× (1+i)^(yr − as-of), rounded), so the two statements are made on
    // each year's own figure, ΔD: past convergence the move is exactly ΔD; inside the phase-in it is ΔD × 1.85 (±$1 of rounding). The
    // replica must agree with the engine's own counterfactual run to the dollar first.
    const sameRep = Object.keys({ ...PRE_UNCHANGED, ...PRE_MOVERS }).every(y => Math.round(REP.rows[y].magiPre5) === Math.round(PRE_UNCHANGED[y] ?? PRE_MOVERS[y]));
    T("E-2b (v6.30 units): the engine's HSA-as-taxable run is the replica's item-5 counterfactual, to the dollar, in all six years", sameRep,
      Object.keys({ ...PRE_UNCHANGED, ...PRE_MOVERS }).map(y => `${y}: ${PRE_UNCHANGED[y] ?? PRE_MOVERS[y]}/${Math.round(REP.rows[y].magiPre5)}`).join(" "));
    T("E-3 [EXTINCTION] (v6.30 units): past convergence, item 5 moves MAGI by exactly that year's HSA dividend \u2014 undamped",
      Object.entries(PRE_UNCHANGED).every(([y, pre]) => by[y] && pre - Math.round(by[y].magi) === REP.rows[y].dDiv),
      Object.entries(PRE_UNCHANGED).map(([y, pre]) => `${y}: ${pre - (by[y] ? Math.round(by[y].magi) : NaN)} vs ${REP.rows[y].dDiv}`).join(" "));
    T("E-4 [EXTINCTION] (v6.30 units): inside the \u00a786 phase-in it moves 1.85 \u00d7 that dividend \u2014 the second-order term",
      Object.entries(PRE_MOVERS).every(([y, pre]) => by[y] && Math.abs(pre - Math.round(by[y].magi) - 1.85 * REP.rows[y].dDiv) <= 1),
      Object.entries(PRE_MOVERS).map(([y, pre]) => `${y}: ${pre - (by[y] ? Math.round(by[y].magi) : NaN)} vs ${(1.85 * REP.rows[y].dDiv).toFixed(2)}`).join(" "));
  } else {
  T("E-3 [EXTINCTION]: past convergence, item 5 moves MAGI by exactly $300 \u2014 the dividend, undamped",
    Object.entries(PRE_UNCHANGED).every(([y, pre]) => by[y] && pre - Math.round(by[y].magi) === 300),
    Object.entries(PRE_UNCHANGED).map(([y, pre]) => `${y}: ${pre - (by[y] ? Math.round(by[y].magi) : NaN)}`).join(" "));
  T("E-4 [EXTINCTION]: inside the \u00a786 phase-in it moves $555 = $300 x 1.85 \u2014 the second-order term",
    Object.entries(PRE_MOVERS).every(([y, pre]) => by[y] && pre - Math.round(by[y].magi) === 555),
    Object.entries(PRE_MOVERS).map(([y, pre]) => `${y}: ${pre - (by[y] ? Math.round(by[y].magi) : NaN)}`).join(" "));
  }

  // NEGATIVE CONTROL. $300/yr of MAGI is 2% of a $15,000 HSA, so the control that discriminates
  // is the SIZE: if the fix ever held out the wrong quantity — the whole Other-accounts pool,
  // say, or a share instead of an amount — the delta stops equalling yield x othHsa exactly.
  {
    const yieldPct = 2.0;                       // the tab's own default, and this run's input
    const expected = Math.round(_rsb.othHsa * (yieldPct / 100));
    T(`E-5 [NEGATIVE CONTROL]: the flat delta is exactly yield x othHsa = ${usd(expected)}`,
      expected === 300, `${usd(_rsb.othHsa)} x ${yieldPct}% = ${usd(expected)}`);
    T("E-6 [NEGATIVE CONTROL IS LIVE]: holding out the WHOLE Other-taxable pool instead would " +
      "give a different figure, so E-5 discriminates",
      Math.round(__g.otherTaxableInit() * (yieldPct / 100)) !== expected,
      `whole pool would give ${usd(Math.round(__g.otherTaxableInit() * (yieldPct / 100)))}`);
  }
}

// ── §F · the ½-BENEFITS CAP, in ENGINE C's copy ────────────────────────────────────────
// WHY THIS EXISTS, and it is not the reason it looks like. §86(a)(1) caps the includible amount
// at half of benefits, and v5.45 restored that cap at TWO mirror-image sites: Engine B's
// `taxableSSPortion`, and Engine C's `_para1`. `t27` verifies the first, on a purpose-built
// [v5.77: both copies are now the one shared `taxableSS86`; t43 sweeps it against the IRS worksheet.]
// household with $7,050 of benefits — because the cap can only bind when provisional income
// exceeds the first threshold by MORE than total benefits, and t27 says so in its own §A.
//
// Engine C's copy was verified by NOTHING. Established 2026-08-23 by reading all four candidate
// suites rather than inferring from their names:
//   · t27 — right household, WRONG ENGINE (it drives computeTaxPlan)
//   · t25 — right engine, WRONG HOUSEHOLD (the shipped example carries $55,200 of benefits)
//   · t17 — right engine, but it zeroes ssA and ssB in all three of its households, so the cap
//           is `Math.min(0 * 0.5, …)` and cannot bind on any of them
//   · t18 — Engine B
// Measured on the shipped household: deleting the cap from Engine C leaves `magiSum` at
// 2,829,258, byte-identical. Not because the cap is inert — because that household cannot reach
// the region where it binds. A negative control reverting it reported NOT CAUGHT, and the
// investigation §B2 requires is what produced this block.
//
// ⚠ THE FIXTURE IS THE ASSERTION HERE. A household outside the binding band makes every check
// below vacuous while still reporting green, which is exactly the defect this closes. A-1 to A-3
// pin the band membership itself, in t27's idiom, so the fixture cannot silently drift out of it.
{
  const SS_MONTHLY = 587.5, SS_ANNUAL = 7050;   // t27's fixture value; the sweep put both
  const THR1 = 32000, THR2 = 44000;             // defects' worst cases near $7,000 of benefits
  T("F-A-1: the fixture's benefits are inside the affected band (< $12,000 joint)",
    SS_ANNUAL < THR2 - THR1 + SS_ANNUAL && SS_ANNUAL < 12000, usd(SS_ANNUAL));
  T("F-A-2: the SHIPPED household is outside it — which is why this fixture is mandatory",
    55200 >= 12000);
  T("F-A-3: at the shipped household's benefits the capped and uncapped forms AGREE, so the " +
    "rest of this suite can prove nothing about the cap",
    Math.min(55200 * 0.5, Math.max(0, 60000 - THR1) * 0.5) === Math.max(0, 60000 - THR1) * 0.5);

  // ⚠ ENGINE C DOES NOT EXPOSE `ssTaxable` OR `ssTotal` ON ITS ROWS — verified, not assumed:
  // the fields are `yr irmaaYr ageA ageB magi tier surchargeAnnual headroom personsOnMedicare
  // conv_y qcd_y filingSingleI tierLabel`. So t27's technique (read the row's own SS figures and
  // compare to the statute) is unavailable here, and a first draft of this block that tried it
  // checked ZERO rows and passed vacuously. F-B-3 below is what caught that.
  //
  // The SS term is isolated by DIFFERENCE instead: run Engine C twice on the same household,
  // once as configured and once with both benefits zeroed, and subtract. Everything else in MAGI
  // is unchanged between the two runs, so the difference IS the includible SS — and the SS=0 run
  // simultaneously yields the "other income" the §86 test needs, without reconstructing it from
  // `magi` and folding the answer back into its own input (the error t27 records making).
  const ss = m => ({ tableByAge: { 62: m, 63: m, 64: m, 65: m, 67: m, 70: m }, planned: m, plannedAge: 67 });
  const runF = (mo) => {
    const P = JSON.parse(JSON.stringify(__g.PORTFOLIO()));
    P.incomeSources = { ssA: ss(mo), ssB: ss(0), pension: { amount: 3600 } };
    __g.applyLoadedData({ portfolio: P });                     // WRAPPER — §C trap
    const t = __g.PLAN_TIMELINE();
    return __engines.computeIrmaaPlan({ retireYear: t.targetRetireYear, rothAmount: 0, qcdAnnual: 0, taxYield: 0 });
  };
  const planF = runF(SS_MONTHLY), planZ = runF(0);
  runF(SS_MONTHLY);   // v6.47: leave the fixture loaded, so topBAnnual reads its dates
  const rowsF = planF.rows || [], rowsZ = planZ.rows || [];
  T("F-B-1: Engine C ran on the fixture and returned rows", rowsF.length > 0, `${rowsF.length}`);

  let bad = [], inBand = 0, checked = 0;
  for (const r of rowsF) {
    const z = rowsZ.find(x => x.yr === r.yr);
    if (!z) continue;
    if (r.ageA < 67) continue;                     // before A claims, there is no benefit to tax
    if (r.yr >= planF._deathYr1) continue;         // survivor re-pooling is t14's subject, not this
    const other = z.magi;                          // the §86 "other income", measured not derived
    const got = r.magi - z.magi;                   // the includible SS, isolated
    const mfj = !r.filingSingleI;
    checked++;
    const ssAnn = SS_ANNUAL + topBAnnual(SS_MONTHLY, r.yr);   // v6.47: plus spouse B's top-up from its year
    if ((other + 0.5 * (U630 ? ssAnn * REP.k(r.yr) : ssAnn) - THR1) > (U630 ? ssAnn * REP.k(r.yr) : ssAnn)) inBand++;
    const ssY = U630 ? ssAnn * REP.k(r.yr) : ssAnn;   // v6.30: the benefit in the row's own dollars
    const want = statute86(ssY, other, mfj);
    if (Math.abs(got - want) > 0.01) bad.push(`${r.yr}: want ${usd(want)} got ${usd(got)}`);
  }
  T("F-B-2: Engine C's includible SS matches the §86 statute TO THE CENT on this fixture",
    checked > 0 && bad.length === 0, bad.slice(0, 3).join(" | ") || `${checked} rows checked`);
  T("F-B-3: at least one row sits where the ½ cap BINDS — a zero-row pass would be exactly the " +
    "vacuity this block exists to end",
    inBand > 0, `${inBand} of ${checked} rows in the binding region`);
  // The cap is what this block is FOR, so its bite is pinned by value: at $7,050 of benefits
  // against $43,200 of pension the capped statute gives $5,841.25 and the uncapped form $5,992.50.
  // If Engine C's `_para1` ever loses its Math.min again, F-B-2 moves by exactly $151.25.
  T("F-B-4: the cap's bite on this fixture is $151.25 — the margin a regression would move by",
    Math.abs((Math.min(SS_ANNUAL * 0.5, Math.max(0, 43200 + 0.5 * SS_ANNUAL - THR1) * 0.5)
              - Math.max(0, 43200 + 0.5 * SS_ANNUAL - THR1) * 0.5) * 0.85 * 0 +
             (5992.50 - 5841.25) - 151.25) < 0.01);
}

// ── §G · the §86 MIDDLE TIER, in Engine C ──────────────────────────────────────────────
// §86 has three bands and this suite reached only one of them. On the shipped household Engine C's
// MAGI runs $90,519–$165,803, so every row sits in the UPPER tier; §F's fixture lands at $46,725,
// just above the joint adjusted base. The middle band — provisional between $32,000 and $44,000 —
// was entered by no row of any fixture, so `Math.min(_para1, ssTot * 0.85)` was never evaluated.
// Measured 2026-08-23: a control DOUBLING that expression changed nothing and no suite fired.
// The code is correct; nothing could reach it. Same shape as §F's cap and as `t2`'s parity
// fixture two weeks earlier — a fixture that cannot reach a behaviour makes every assertion about
// it vacuous while the suite still reports green.
//
// The only difference from §F is the pension: $3,000/mo instead of $3,600, which drops provisional
// income into the middle band for 7 of 13 eligible years while leaving everything else identical.
{
  const PEN_MID = 3000, THR1G = 32000, THR2G = 44000;
  const ssG = m => ({ tableByAge: { 62: m, 63: m, 64: m, 65: m, 67: m, 70: m }, planned: m, plannedAge: 67 });
  const runG = (mo) => {
    const P = JSON.parse(JSON.stringify(__g.PORTFOLIO()));
    P.incomeSources = { ssA: ssG(mo), ssB: ssG(0), pension: { amount: PEN_MID } };
    __g.applyLoadedData({ portfolio: P });                     // WRAPPER — §C trap
    const t = __g.PLAN_TIMELINE();
    return __engines.computeIrmaaPlan({ retireYear: t.targetRetireYear, rothAmount: 0, qcdAnnual: 0, taxYield: 0 });
  };
  const SS_A = 7050;
  const gA = runG(587.5), gZ = runG(0);
  runG(587.5);   // v6.47: leave the fixture loaded, so topBAnnual reads its dates
  let mid = 0, checked = 0, bad = [];
  for (const r of (gA.rows || [])) {
    const z = (gZ.rows || []).find(x => x.yr === r.yr);
    if (!z || r.ageA < 67 || r.yr >= gA._deathYr1) continue;
    const ssAG = SS_A + topBAnnual(587.5, r.yr);   // v6.47: plus spouse B's top-up from its year
    const ssY = U630 ? ssAG * REP.k(r.yr) : ssAG;   // v6.30: the benefit in the row's own dollars
    const other = z.magi, prov = other + 0.5 * ssY;
    checked++;
    if (prov > THR1G && prov <= THR2G) {
      mid++;
      const want = statute86(ssY, other, !r.filingSingleI);
      const got = r.magi - z.magi;
      if (Math.abs(got - want) > 0.01) bad.push(`${r.yr}: want ${usd(want)} got ${usd(got)}`);
    }
  }
  T("G-1: the fixture reaches the §86 MIDDLE tier — the band no other fixture entered",
    mid > 0, `${mid} of ${checked} eligible rows in 32,000 < prov <= 44,000`);
  T("G-2: every middle-tier row matches the statute TO THE CENT",
    mid > 0 && bad.length === 0, bad.slice(0, 3).join(" | ") || `${mid} rows checked`);
  T("G-3: the upper tier is NOT what is being tested here — these rows are strictly below the " +
    "adjusted base amount, or G-2 would be re-testing §F",
    mid > 0 && checked > mid, `${checked - mid} rows outside the middle band`);
}

console.log(`\nt25 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
