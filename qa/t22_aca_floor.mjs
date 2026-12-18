// t22 — THE ACA 100% OF FPL ELIGIBILITY FLOOR (v5.32).
//
// WHAT THIS IS. The floor has existed since the ACA feature shipped at v5.7 and nothing in the
// suite exercised any ratio below 1.0, in either regime, through all 1010 checks at v5.31. This
// file closes that gap and pins the v5.32 behaviour.
//
// THREE THINGS ARE ASSERTED AND THEY ARE DIFFERENT CLAIMS — read before adding cases.
//
//   1. THE FLOOR IS REAL AND BINDS IN BOTH REGIMES (D-B, the defect fix). Through v5.31
//      acaApplicablePct's `enhanced` branch returned BEFORE reaching the floor test, so any ratio
//      under 150% FPL yielded an applicable percentage of 0 — the ENTIRE benchmark premium paid
//      as subsidy, measured all the way down to a ratio of 0.000. ARPA/IRA removed the 400%
//      cliff; neither touched the §36B(c)(1)(A) 100%-of-FPL eligibility floor. The reference
//      expectations here come from the statute, not from the app.
//
//   2. NO FIGURE MOVED UNDER CURRENT LAW (A2, the display decision). v5.32 flags sub-floor years
//      and excludes them from improvement claims; it does NOT change what they pay, which stays
//      $0. Group F compares Engine A's ENTIRE per-year subsidy map against the prior build and
//      requires byte identity.
//
//      ⚠ WHY THAT GROUP EXISTS AT ALL, AND WHY PARITY IS NOT A SUBSTITUTE. `t2 compare` runs its
//      Roth fingerprint household with `acaPremium: 0, acaSize: 0`. acaHeads returns 0 whenever
//      the premium is <= 0, so bridgeInWindow is false, baselineSubByYr is null, and acaSubByYr
//      is never populated. NO ACA CODE EXECUTES INSIDE THE PARITY GUARDRAIL, in either regime.
//      Parity 8/8 strict on this release proves the non-ACA engines are untouched and proves
//      nothing whatsoever about this feature area. Recorded in ARCHITECTUREIssues as the
//      premium-zero blind spot. Do not delete this group in favour of "parity covers it."
//
//   3. THE $0 BELOW THE FLOOR IS A PLACEHOLDER, NOT AN ANSWER (A2, the reason the flag exists).
//      Above the 400% cliff $0 is what the statute gives you. Below the 100% floor $0 is what
//      this model says when Medicaid is what actually governs and the model does not price it.
//      Both render identically today, so acaBelowFloor is what tells them apart.
//
// HOUSEHOLD NOTE. The example household is not usable for most of this: it crosses the floor in
// exactly one year and the deep crossings are the interesting case. The bridge household built
// below crosses TWICE and at two very different depths — 2029 at ~87% of FPL and 2030 at ~18% —
// which is the shape the pre-build measurement found across six reconstructed households (6 of
// 24 modelled bridge years sub-floor, two of them below 51% of FPL). A flag that only reads
// "near the edge" would be false for half the crossings this app actually produces.
//
// Run: node t22_aca_floor.mjs [prior-tag]
//   Groups A-E and G run against app_testable.mjs, the current leg.
//   Group F needs the PRIOR build's bundle and defaults to app_v532.mjs. Roll the default
//   forward every release, the same way t2's parity pair rolls.
//
//   ⚠ ROLLING THE DEFAULT IS NOT ENOUGH ON ITS OWN (learned at v5.33). Group F mixes two kinds
//   of claim: byte-identity checks, which are TRUE FOR EVERY PAIR and should roll; and the
//   "acaFloorYrs is NEW" check, which is a claim about ONE transition (v5.31 → v5.32) and is
//   FALSE once the prior build is v5.32 or later. Rolling the tag without gating that check
//   turns a green suite red for a reason that has nothing to do with the app. The check is
//   therefore gated on the prior tag below (OPERATIONS §B2: each leg asserts what is true for
//   its own build). The rotation forces this: v5.31 leaves the knowledge pool at v5.33, so a
//   session working from knowledge alone cannot build app_v531.mjs at all.
const PRIOR = process.argv[2] || "v532";
const MOD = await import("./app_testable.mjs");
const g = MOD.__g;

let PRIOR_G = null, PRIOR_ERR = null, PRIOR_UNITS = false;
try { const _pm = await import(`./app_${PRIOR}.mjs`); PRIOR_G = _pm.__g; PRIOR_UNITS = typeof (_pm.__test || {}).planDollarFactor === "function"; }
catch (e) { PRIOR_ERR = String(e).split("\n")[0]; }

let pass = 0, fail = 0; const fails = [];
import fs from "fs";
const SRC = fs.readFileSync(new URL("../DangerClose.jsx", import.meta.url), "utf8"); // group H structural checks
const CK = (name, ok, detail = "") => {
  if (ok) { pass++; console.log(`  \u2713 ${name}`); }
  else { fail++; const m = `  \u2717 ${name}${detail ? " \u2014 " + detail : ""}`; console.log(m); fails.push(m); }
};
const EQ = (name, got, exp, tol = 0) =>
  CK(name, Math.abs(got - exp) <= tol, `got ${got} exp ${exp}`);

console.log("t22 \u2014 ACA 100% FPL ELIGIBILITY FLOOR (v5.32)");

// ══ INDEPENDENT REFERENCE ══════════════════════════════════════════════════════════════════
// 26 U.S.C. §36B(c)(1)(A): the premium tax credit is available to a taxpayer whose household
// income is between 100% and 400% of the federal poverty line. ARPA §9661 / IRA §12001 suspended
// the UPPER bound for 2021-2025 and capped the applicable percentage at 8.5%; neither touched
// the lower bound. So: below 100% of FPL there is no credit under either regime.
// Applicable percentages under current law from IRS Rev. Proc. 2025-25 §3.01 (2.10% below 133%).
// HHS/ASPE 2025 poverty guidelines, used for 2026 coverage: $15,650 + $5,500 per extra person.
const FPL_2026_COUPLE = 15650 + 5500;          // = 21150, typed from HHS, not read from the app
// v6.30 (D-60; docs/SCOPE_D60_DOLLAR_UNITS_V630.md): past the last published guideline (2026: $15,960 + $5,680) the FPL grows at CPI-U
// (42 U.S.C. §9902(2)), modelled as the plan's inflation — Σ prob × inflation over this module's SCENARIOS table, read here, never from
// the app's helper. Through v6.29 a 2%/yr proxy. The v6.30 build is recognised by its units helper (a capability probe, as group F's
// tracker probe is); every figure this file derives from the FPL path takes the rate from FPL_RATE.
const U630 = typeof (MOD.__test || {}).planDollarFactor === "function";
const PLAN_INF = Object.values(g.SCENARIOS()).reduce((t, sc) => t + sc.prob * sc.inflation, 0);
const FPL_RATE = U630 ? PLAN_INF : 0.02;
const FPL_2027_COUPLE = 15960 + 5680;          // the 2026 guideline (coverage year 2027), typed from HHS
const fplRef = (coverageYr) => coverageYr <= 2026 ? FPL_2026_COUPLE : FPL_2027_COUPLE * Math.pow(1 + FPL_RATE, coverageYr - 1 - 2026);
const PCT_BELOW_133 = 0.021;

// ── GROUP A · the floor binds in BOTH regimes  [EXTINCTION] ────────────────────────────────
console.log("\n\u2500\u2500 A \u00b7 the floor binds in both regimes [EXTINCTION: D-B]");
{
  // v6.33 (D-67, DT-3 (a)): the applicable-percentage table is keyed by coverage year, and the function takes it as a third argument —
  // 2026 here, the table these figures are typed from. A two-argument function (every leg through v6.32) ignores it.
  const P = (r, reg) => g.acaApplicablePct(r, reg, 2026);
  for (const r of [1.001, 1.0]) {
    EQ(`A: ratio ${r} \u2014 current law is eligible at ${(PCT_BELOW_133 * 100).toFixed(2)}%`, P(r, "current"), PCT_BELOW_133);
    CK(`A: ratio ${r} \u2014 enhanced is eligible (0% applicable pct below 150% FPL)`, P(r, "enhanced") === 0, String(P(r, "enhanced")));
  }
  for (const r of [0.999, 0.900, 0.505, 0.233, 0.0]) {
    CK(`A: ratio ${r} \u2014 current law: INELIGIBLE`, P(r, "current") === null, String(P(r, "current")));
    CK(`A: ratio ${r} \u2014 enhanced: INELIGIBLE (was 0% \u2192 full premium through v5.31)`, P(r, "enhanced") === null, String(P(r, "enhanced")));
  }
  // The 400% cliff is CURRENT-LAW ONLY and must survive the fix untouched. Getting the floor
  // right by accidentally applying the cliff in both regimes would be a different defect.
  CK("A: the 400% cliff still bites under current law", P(4.0001, "current") === null, String(P(4.0001, "current")));
  EQ("A: the 400% cliff still does NOT bite under enhanced (8.5% cap)", P(4.0001, "enhanced"), 0.085);
  EQ("A: current law is still eligible AT exactly 400% FPL", P(4.0, "current"), 0.0996);
}

// ── GROUP B · regime symmetry below the floor ──────────────────────────────────────────────
console.log("\n\u2500\u2500 B \u00b7 regime symmetry below the floor");
{
  const BENCH = 19200;
  const magi = 0.95 * FPL_2026_COUPLE;   // 95% of FPL — squarely sub-floor, plausibly a real plan
  const cur = g.acaSubsidyAnnual(magi, 2026, 2, BENCH, "current");
  const enh = g.acaSubsidyAnnual(magi, 2026, 2, BENCH, "enhanced");
  EQ("B: current law pays $0 below the floor", cur, 0);
  EQ("B: enhanced pays $0 below the floor too", enh, 0);
  CK("B: the two regimes no longer differ by a whole benchmark premium", Math.abs(cur - enh) < 1, `\u0394 ${enh - cur}`);
  // Above the floor they SHOULD differ — the toggle is supposed to do something.
  const a = g.acaSubsidyAnnual(2.0 * FPL_2026_COUPLE, 2026, 2, BENCH, "current");
  const b = g.acaSubsidyAnnual(2.0 * FPL_2026_COUPLE, 2026, 2, BENCH, "enhanced");
  CK("B: above the floor the regimes still differ (the toggle is not neutered)", b - a > 1000, `\u0394 ${Math.round(b - a)}`);
}

// ── GROUP C · the boundary, hand-computed to the dollar ────────────────────────────────────
console.log("\n\u2500\u2500 C \u00b7 boundary at exactly 100% FPL, hand-computed");
{
  const BENCH = 19200;
  EQ("C: the app's FPL for a 2026-coverage couple matches HHS", g.acaFplFor(2026, 2), FPL_2026_COUPLE);
  // At exactly 100% FPL: subsidy = benchmark - 2.10% x MAGI = 19200 - 0.021 x 21150 = 18755.85
  const expAt100 = BENCH - PCT_BELOW_133 * FPL_2026_COUPLE;
  EQ("C: at exactly 100% FPL, subsidy = benchmark \u2212 2.10% \u00d7 MAGI", g.acaSubsidyAnnual(FPL_2026_COUPLE, 2026, 2, BENCH, "current"), expAt100, 0.01);
  EQ("C: one dollar ABOVE 100% FPL is still eligible", g.acaSubsidyAnnual(FPL_2026_COUPLE + 1, 2026, 2, BENCH, "current"), expAt100 - PCT_BELOW_133, 0.01);
  EQ("C: one dollar BELOW 100% FPL pays nothing", g.acaSubsidyAnnual(FPL_2026_COUPLE - 1, 2026, 2, BENCH, "current"), 0);
  // The discontinuity is the thing this release makes visible rather than removes. Pin its SIZE,
  // so that if a later release ever does smooth it, this assertion is what forces the decision
  // to be deliberate instead of incidental.
  const jump = g.acaSubsidyAnnual(FPL_2026_COUPLE, 2026, 2, BENCH, "current") - g.acaSubsidyAnnual(FPL_2026_COUPLE - 1, 2026, 2, BENCH, "current");
  CK("C: [DISCLOSED] one dollar of MAGI still moves the subsidy by ~a whole premium", jump > 18000, `\u0394 ${jump.toFixed(2)} on $1 of MAGI`);
  CK("C: acaBelowFloor is exported and reachable", typeof g.acaBelowFloor === "function", String(typeof g.acaBelowFloor));
  CK("C: acaBelowFloor is false AT the floor", g.acaBelowFloor(FPL_2026_COUPLE, 2026, 2) === false);
  CK("C: acaBelowFloor is true one dollar under", g.acaBelowFloor(FPL_2026_COUPLE - 1, 2026, 2) === true);
  CK("C: acaBelowFloor is false above the 400% cliff (statutory $0 is NOT a blank)", g.acaBelowFloor(5 * FPL_2026_COUPLE, 2026, 2) === false);
}

// ── GROUP D · the drift case — a household falls through the floor without changing ────────
console.log(`\n\u2500\u2500 D \u00b7 drift: FPL grows ${(FPL_RATE * 100).toFixed(2)}%/yr, a flat MAGI does not`);
{
  const BENCH = 19200, MAGI = 24472;   // the trace from the scope, reproduced
  // The crossing year is DERIVED from the HHS figure and the index rate (2034 at the 2% proxy through v6.29; earlier at the plan's
  // CPI-U from v6.30), not frozen: the first coverage year whose FPL exceeds this MAGI.
  let X = 2028; while (X < 2080 && !(MAGI < fplRef(X))) X++;
  CK(`D: PRECONDITION — the reference puts the crossing at ${X}, inside the plan`, X > 2028 && X < 2080, String(X));
  const sub = y => g.acaSubsidyAnnual(MAGI, y, 2, BENCH, "current");
  CK(`D: the same MAGI is eligible in ${X - 1}`, sub(X - 1) > 0, String(Math.round(sub(X - 1))));
  CK(`D: and ineligible by ${X}, with nothing about the household changed`, sub(X) === 0, String(sub(X)));
  CK("D: the year it crosses is flagged", g.acaBelowFloor(MAGI, X, 2) === true);
  CK("D: the year before is not", g.acaBelowFloor(MAGI, X - 1, 2) === false);
  // Same drift under the enhanced regime — before v5.32 this household sailed on collecting the
  // full premium forever, because that branch had no floor to drift through.
  CK("D: the drift now happens under the enhanced regime too", g.acaSubsidyAnnual(MAGI, X, 2, BENCH, "enhanced") === 0);
}

// ── the bridge household used by E and F ───────────────────────────────────────────────────
// Crosses the floor TWICE and at two depths: shallow in 2029, deep in 2030.
// asOfYr is mandatory — omitting it silently NaNs every tax figure (OPERATIONS §C).
const BRIDGE = {
  single: false, asOfYr: 2026, retireYr: 2027, horizonYr: 2060, ladderEnd: 2035,
  dobAYr: 1965, dobBYr: 1966, deathYr1: Infinity, survivor: "A",
  ssA: 3000, ssB: 1800, ssAYr: 2032, ssAMo: 6, ssBYr: 2033, ssBMo: 6,
  pen: 0, stateRate: 0, stateCode: null, convTaxFunding: "taxable", taxableGainFrac: 0.5,
  acaPremium: 1600, acaSize: 2, taxYieldPct: 1.5, currentConv: 0,
  tradInit: 900000, rothInit: 100000, tradInitA: 600000, tradInitB: 300000,
  rothInitA: 60000, rothInitB: 40000, taxableInit: 250000,
};

// ── GROUP E · Engine A end-to-end: exactly the crossing years flagged ──────────────────────
console.log("\n\u2500\u2500 E \u00b7 Engine A: the A2 flag names exactly the crossing years");
{
  const res = g.runRothStrategies(BRIDGE);
  const none = res.find(r => r.key === "none");
  CK("E: the bridge is live (a subsidy is computed in some year)", Object.keys(none.acaSubByYr).length > 0);
  CK("E: acaFloorYrs is returned by the engine", none.acaFloorYrs && typeof none.acaFloorYrs === "object", String(none.acaFloorYrs));
  const flagged = Object.keys(none.acaFloorYrs).map(Number).sort();
  CK("E: the no-conversion row crosses in exactly 2029 and 2030", JSON.stringify(flagged) === "[2029,2030]", JSON.stringify(flagged));
  CK("E: every flagged year pays $0", flagged.every(y => none.acaSubByYr[y] === 0), JSON.stringify(flagged.map(y => none.acaSubByYr[y])));
  CK("E: no UNflagged bridge year pays $0 (the flag is not just 'the zeros')",
    Object.keys(none.acaSubByYr).map(Number).filter(y => !flagged.includes(y)).every(y => none.acaSubByYr[y] > 0));
  // Depth is carried, not just the fact — 2030 is nowhere near the edge and copy must not say so.
  CK("E: the shallow crossing is recorded near the line", none.acaFloorYrs[2029] > 0.8 && none.acaFloorYrs[2029] < 1.0, String(none.acaFloorYrs[2029]));
  CK("E: the deep crossing is recorded as deep, not as 'near the edge'", none.acaFloorYrs[2030] < 0.5, String(none.acaFloorYrs[2030]));
  CK("E: every ratio recorded is genuinely below the floor", flagged.every(y => none.acaFloorYrs[y] < 1.0));
  // Every strategy row carries the field, so the table can union them.
  CK("E: all strategy rows return the field", res.every(r => r.acaFloorYrs && typeof r.acaFloorYrs === "object"));
  // S-5 GUARD (scope §6): the cliff solver bounds the UPPER cliff only and must not have acquired
  // a lower bound. Under A2 nothing rewards crossing the floor upward, so this stays $0-free.
  const cliff = res.find(r => r.key === "acaCliff");
  CK("E: the STAY UNDER ACA CLIFF strategy still exists on a floor-crossing household", !!cliff);
  CK("E: [S-5 GUARD] the solver still converts on the bridge (it did not start chasing the floor)", cliff.totConv >= 0);
}

// ── GROUP F · nothing moved: byte identity against the prior build ─────────────────────────
console.log(`\n\u2500\u2500 F \u00b7 A2 moved no figure \u2014 byte identity vs ${PRIOR} (parity CANNOT see this)`);
{
  if (!PRIOR_G) {
    CK(`F: prior build app_${PRIOR}.mjs is loadable`, false, PRIOR_ERR || "missing");
  } else {
    const now = g.runRothStrategies(BRIDGE);
    const was = PRIOR_G.runRothStrategies(BRIDGE);
    CK("F: same strategy set", JSON.stringify(now.map(r => r.key)) === JSON.stringify(was.map(r => r.key)));
    // ── GATED PER LEG at v5.34 (OPERATIONS §B2) ──────────────────────────────────────────────
    // Group F was written for releases that move NO figure, and byte identity was the whole
    // claim. v5.34 is the first release since it was written that moves these figures ON
    // PURPOSE: Engine A gained a capital-gains basis tracker, so its sales realize gain, the
    // gain enters ACA MAGI, and the per-year subsidy map legitimately differs. Asserting
    // identity here would be asserting that v5.34 did not happen.
    //
    // This is an INVERSION, not a deletion, and it is gated so each leg asserts what is true
    // for its own build — the §B2 rule, and the distinction from a defect PIN. The gate is a
    // capability probe rather than a version string: `realizeGain` is the v5.34 helper and is
    // exported GUARDED, so it is undefined on every earlier build. Where the current build
    // predates the tracker the original identity claim still runs unchanged.
    const _curHasTracker = typeof g.realizeGain === "function";
    const _priorHasTracker = typeof PRIOR_G.realizeGain === "function";
    const _crossesTracker = _curHasTracker && !_priorHasTracker;
    // ── v5.38 boundary probe (same idiom as the tracker probe: capability, not version
    // string — but BEHAVIORAL, since v5.38 exports nothing new). A withhold-funded 2-year
    // bridge household with a pension: no funding sale, no dividends, so the ONLY totTax
    // difference between a gainy pool and an all-basis pool is the ACA-premium sale's LTCG —
    // $0 through v5.37 (the disclosed asymmetry), > $0 from v5.38 (scope v5.38, decisions
    // resolved 2026-08-17). Deterministic; two tiny runs per build.
    const _acaGainTaxed = (G) => {
      if (typeof G.realizeGain !== "function") return false; // pre-tracker: certainly untaxed
      const PP = { single: false, asOfYr: 2026, retireYr: 2027, horizonYr: 2028, ladderEnd: 2028,
        dobAYr: 1965, dobBYr: 1966, deathYr1: Infinity, survivor: "A",
        ssA: 0, ssB: 0, ssAYr: 2099, ssAMo: 6, ssBYr: 2099, ssBMo: 6,
        pen: 3000, stateRate: 0, stateCode: null, convTaxFunding: "withhold", taxableGainFrac: 0.9,
        acaPremium: 1600, acaSize: 2, taxYieldPct: 0, currentConv: 0,
        tradInitA: 900000, tradInitB: 100000, rothInitA: 10000, rothInitB: 10000, taxableInit: 300000 };
      const _m = [{ key: "n", policy: { kind: "fixed", amount: 0 } }, { key: "c", policy: { kind: "fixed", amount: 150000 } }];
      return G.runRothStrategies(PP, _m)[1].totTax > G.runRothStrategies({ ...PP, taxableGainFrac: 0 }, _m)[1].totTax + 1;
    };
    const _crossesGainTax = _acaGainTaxed(g) && !_acaGainTaxed(PRIOR_G);
    // v6.30 (D-60): a DECLARED boundary like v5.34's and v5.38's. The FPL index, Social Security's units and the carried balances all move
    // ACA MAGI and the FPL by design, so byte identity with a pre-v6.30 build is not the claim. The claim is made against the VALIDATED
    // reference ledger instead (qa/tools/sim_ledger.mjs, v630 mode; validate_v630.mjs proves it to the dollar on six households): the
    // no-conversion row's whole subsidy map, its floor years and its totals are the ledger's, and the structure is unchanged.
    const _crossesUnits = U630 && !PRIOR_UNITS;
    // v6.49 (the 2027 tax figures): a DECLARED boundary, by capability — the current build holds a 2027 federal table and the prior does not.
    // Every year from 2027 reads 2027's brackets, deductions, IRMAA tiers and ACA percentages, so the bridge years' subsidies, tax and
    // estate move by design. The claim is the ledger's again, in its v649 mode (the 2027 tables typed from their documents).
    const _has27 = G => typeof G.FED_TABLES === "function" && Object.keys(G.FED_TABLES() || {}).includes("2027");
    const _crosses27 = _has27(g) && !_has27(PRIOR_G);
    if (_crossesUnits || _crosses27) {
      const _LM = _crosses27 ? "v649" : "v630", _LT = _crosses27 ? "v6.49" : "v6.30";
      const { existsSync } = await import("fs");
      const _sim = [new URL("./tools/sim_ledger.mjs", import.meta.url), new URL("./sim_ledger.mjs", import.meta.url)].find(u => existsSync(u));
      const { ledger } = await import(_sim.href);
      const L = ledger(BRIDGE, 0, null, _LM), n0 = now.find(r => r.key === "none");
      CK(`F[${_LT}]: strategy set unchanged across the units boundary`, JSON.stringify(now.map(r => r.key)) === JSON.stringify(was.map(r => r.key)));
      CK(`F[${_LT}]: every row computes the SAME bridge years (subsidy-map keys) as the prior build`,
        now.every((r, i) => JSON.stringify(Object.keys(r.acaSubByYr || {})) === JSON.stringify(Object.keys(was[i].acaSubByYr || {}))));
      CK(`F[${_LT}]: the no-conversion row's subsidy map is the reference ledger's, to the cent, every year`,
        Object.keys(L.acaSubByYr).length > 0 && Object.keys(n0.acaSubByYr).every(y => Math.abs(n0.acaSubByYr[y] - L.acaSubByYr[y]) < 0.01),
        `${JSON.stringify(n0.acaSubByYr)} vs ${JSON.stringify(L.acaSubByYr)}`);
      CK(`F[${_LT}]: ...and its floor years (keys and ratios) are the ledger's`,
        JSON.stringify(Object.keys(n0.acaFloorYrs)) === JSON.stringify(Object.keys(L.acaFloorYrs))
        && Object.keys(L.acaFloorYrs).every(y => Math.abs(n0.acaFloorYrs[y] - L.acaFloorYrs[y]) < 1e-9),
        `${JSON.stringify(n0.acaFloorYrs)} vs ${JSON.stringify(L.acaFloorYrs)}`);
      CK(`F[${_LT}]: ...and its tax, IRMAA and estate are the ledger's (±$1)`,
        Math.abs(n0.totTax - L.totTax) <= 1 && Math.abs(n0.totIrmaa - L.totIrmaa) <= 1 && Math.abs(n0.estate - L.estate) <= 1,
        `tax ${n0.totTax}/${L.totTax} irmaa ${n0.totIrmaa}/${L.totIrmaa} estate ${n0.estate}/${L.estate}`);
      CK(`F[${_LT}]: every subsidy figure is finite and non-negative; totAcaLoss and estate stay finite on every row`,
        now.every(r => Object.values(r.acaSubByYr || {}).every(v => Number.isFinite(v) && v >= 0) && Number.isFinite(r.totAcaLoss) && Number.isFinite(r.estate) && r.estate > 0));
    } else if (_crossesGainTax) {
      // ── The v5.38 statement (mirrors the v5.34 inversion below). Byte identity expires BY
      // DESIGN at this boundary: the premium sale's gain is now taxed and grossed up, so rows
      // whose sales realize 15%-band gains legitimately move (on this household: fill24's
      // contraction shifts one subsidy by ~$5 — the intended mechanism's second-order). What
      // stays assertable, and is: conv-0 rows are untouched end to end; movement on the other
      // rows is CONSERVATIVE for fixed/bracket policies; nobody loses a paid bridge year; the
      // solver does not end up worse (S-6, carried over); floor-year KEYS are stable.
      CK("F[v5.38]: strategy set unchanged across the gain-tax boundary",
        JSON.stringify(now.map(r => r.key)) === JSON.stringify(was.map(r => r.key)));
      for (const k of ["none", "current"])
        CK(`F[v5.38]: ${k} row is byte-identical (conv 0 — no ACA code runs)`,
          JSON.stringify(now.find(r => r.key === k)) === JSON.stringify(was.find(r => r.key === k)));
      CK("F[v5.38]: fixed/bracket rows move conservatively (totTax never DOWN)",
        now.every((r, i) => ["acaCliff", "irmaa1"].includes(r.key) || r.totTax >= was[i].totTax),
        now.map((r, i) => `${r.key}:${r.totTax}/${was[i].totTax}`).join(" "));
      CK("F[v5.38]: no row LOSES a bridge year the prior build paid in full",
        now.every((r, i) => Object.keys(was[i].acaSubByYr || {}).every(y =>
          !(was[i].acaSubByYr[y] > 0 && (r.acaSubByYr[y] || 0) === 0))));
      CK("F[v5.38]: acaCliff does not end up WORSE than the prior build (S-6 holds one layer up)",
        (() => { const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
          const iN = now.findIndex(r => r.key === "acaCliff"), iW = was.findIndex(r => r.key === "acaCliff");
          return iN < 0 || iW < 0 || sum(now[iN].acaSubByYr) >= sum(was[iW].acaSubByYr) - 60; })());
      CK("F[v5.38]: acaFloorYrs KEYS are stable on every row (values may move with MAGI)",
        now.every((r, i) => JSON.stringify(Object.keys(r.acaFloorYrs || {})) === JSON.stringify(Object.keys(was[i].acaFloorYrs || {}))));
    } else if (!_crossesTracker) {
      for (let i = 0; i < was.length; i++) {
        CK(`F: ${was[i].key} \u2014 acaSubByYr is byte-identical`,
          JSON.stringify(now[i].acaSubByYr) === JSON.stringify(was[i].acaSubByYr),
          `${JSON.stringify(now[i].acaSubByYr)} vs ${JSON.stringify(was[i].acaSubByYr)}`);
      }
      CK("F: totAcaLoss is unchanged on every row (A2 is a DISPLAY exclusion, not an engine one)",
        now.every((r, i) => r.totAcaLoss === was[i].totAcaLoss),
        now.map((r, i) => `${r.key}:${r.totAcaLoss}/${was[i].totAcaLoss}`).join(" "));
      // v6.35 (D-62): a DECLARED boundary, by capability (the v6.35 margin constant, exported guarded): STAY UNDER IRMAA solves with the
      // funding sale's gain and rounds down, so its estate legitimately moves across this pair; every other row's must not, and STAY UNDER
      // IRMAA's subsidy map and totAcaLoss (asserted above, on every row) do not.
      const _crossesD62 = g.IRMAA_SOLVER_MARGIN !== undefined && PRIOR_G.IRMAA_SOLVER_MARGIN === undefined;
      CK(_crossesD62 ? "F: estate is unchanged on every row but STAY UNDER IRMAA's (v6.35, D-62: it moves by design — t98 §A)"
                     : "F: estate is unchanged on every row (it feeds the parity fingerprint)",
        now.every((r, i) => (_crossesD62 && r.key === "irmaa1") || r.estate === was[i].estate),
        now.filter((r, i) => r.estate !== was[i].estate).map(r => r.key).join(", "));
    } else {
      // The v5.34 statement. Deliberately NOT "some number changed" — that would go green on
      // any drift at all. It names WHICH rows may move and WHICH must not, and it asserts the
      // DIRECTION, so a sign error or a runaway estimate fails here rather than passing as
      // "expected to differ". A premium-zero row has no ACA code in it and must be untouched.
      CK("F[v5.34]: the strategy set is unchanged across the tracker boundary",
        now.length === was.length);
      CK("F[v5.34]: the ACA-bridge rows MOVE (the tracker reaches ACA MAGI)",
        now.some((r, i) => JSON.stringify(r.acaSubByYr) !== JSON.stringify(was[i].acaSubByYr)),
        "no subsidy map moved at all — the tracker is not reaching the ACA path");
      CK("F[v5.34]: no row LOSES a bridge year that the prior build paid in full",
        now.every((r, i) => Object.keys(was[i].acaSubByYr || {}).every(y =>
          !(was[i].acaSubByYr[y] > 0 && (r.acaSubByYr[y] || 0) === 0))),
        now.map((r, i) => `${r.key}:${JSON.stringify(r.acaSubByYr)}/${JSON.stringify(was[i].acaSubByYr)}`).join(" "));
      CK("F[v5.34]: acaCliff does not end up WORSE than the prior build",
        (() => {
          const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
          const iN = now.findIndex(r => r.key === "acaCliff"), iW = was.findIndex(r => r.key === "acaCliff");
          return iN < 0 || iW < 0 || sum(now[iN].acaSubByYr) >= sum(was[iW].acaSubByYr) - 60;
        })(),
        "the cliff strategy lost subsidy against the prior build — S-6 has not held");
      CK("F[v5.34]: every subsidy figure is finite and non-negative on both builds",
        now.every(r => Object.values(r.acaSubByYr || {}).every(v => Number.isFinite(v) && v >= 0)));
      CK("F[v5.34]: totAcaLoss stays finite on every row",
        now.every(r => Number.isFinite(r.totAcaLoss)),
        now.map(r => `${r.key}:${r.totAcaLoss}`).join(" "));
      CK("F[v5.34]: estate stays finite and positive on every row",
        now.every(r => Number.isFinite(r.estate) && r.estate > 0));
    }
    // Gated per prior tag. Against a PRE-v5.32 prior this is the original transition claim:
    // the flag did not exist and now does. Against v5.32 or later the flag exists on BOTH
    // sides, and the honest assertion is that it is still present and still populated —
    // which is what "v5.33 moved no figure" needs Group F to witness.
    const _priorPredatesFloor = ["v531", "v530", "v529"].includes(PRIOR);
    if (_priorPredatesFloor) {
      CK("F: acaFloorYrs is NEW \u2014 the prior build does not have it",
        was.every(r => r.acaFloorYrs === undefined) && now.every(r => r.acaFloorYrs !== undefined));
    } else {
      // Same gate, same reason: the flag is keyed to ACA MAGI, so a release that moves ACA MAGI
      // moves it too. Present-and-populated survives the boundary; byte identity does not.
      CK(`F: acaFloorYrs is present on BOTH builds${_crossesTracker || _crossesGainTax || _crossesUnits || _crosses27 ? " (value identity waived across a declared boundary; asserted above)" : " and byte-identical"} (prior=${PRIOR})`,
        was.every(r => r.acaFloorYrs !== undefined) && now.every(r => r.acaFloorYrs !== undefined)
        && (_crossesTracker || _crossesGainTax || _crossesUnits || _crosses27 || now.every((r, i) => JSON.stringify(r.acaFloorYrs) === JSON.stringify(was[i].acaFloorYrs))),
        now.map((r, i) => `${r.key}:${JSON.stringify(r.acaFloorYrs)}/${JSON.stringify(was[i].acaFloorYrs)}`).join(" "));
    }
  }
}

// ── GROUP G · negative controls — corrupt the floor and watch the suite fail ───────────────
console.log("\n\u2500\u2500 G \u00b7 negative controls (if one does NOT fire, that is the finding)");
{
  const C = g.ACA_CONSTS();
  const saved = C.floorMult;
  const neg = (name, probe) => {
    C.floorMult = 0;                       // remove the floor entirely — the pre-v5.32 world
    let stillTrue;
    try { stillTrue = probe(); } finally { C.floorMult = saved; }
    CK(`G: control fires \u2014 ${name}`, stillTrue === false, "assertion survived a corrupted floorMult");
  };
  neg("current-law ineligibility below 100% FPL", () => g.acaApplicablePct(0.999, "current", 2026) === null);
  neg("enhanced-regime ineligibility below 100% FPL (this is D-B's control)", () => g.acaApplicablePct(0.999, "enhanced", 2026) === null);
  neg("the sub-floor $0 payout", () => g.acaSubsidyAnnual(0.95 * FPL_2026_COUPLE, 2026, 2, 19200, "current") === 0);
  neg("acaBelowFloor's predicate", () => g.acaBelowFloor(FPL_2026_COUPLE - 1, 2026, 2) === true);
  neg("the A2 flag set on the bridge household",
    () => Object.keys(g.runRothStrategies(BRIDGE).find(r => r.key === "none").acaFloorYrs).length > 0);
  CK("G: floorMult was restored after the controls", g.ACA_CONSTS().floorMult === saved, String(g.ACA_CONSTS().floorMult));
  CK("G: and the floor works again", g.acaApplicablePct(0.999, "enhanced", 2026) === null);
}

// ── GROUP H · v5.34 (S-6 + d-iv) · the ACA cliff SOLVER under a tracked basis ───────────────
// WHY THIS GROUP EXISTS. The `acaCliff` strategy converts up to the 400%-FPL cliff and no
// further. Since v5.10.1 it has left headroom for the gain its OWN funding sale realizes,
// because that gain lands in ACA MAGI after the solve. v5.34 replaced the flat declared gain
// fraction with a real basis tracker, and under a tracker the pool accrues gain from GROWTH
// whatever the opening basis was — so the v5.10.1 guard, which read the DECLARED fraction,
// skipped the whole contraction on the shipped default of 0 while the sale went on realizing
// gain. Measured before the fix: $39,454 of subsidy became $23,828 with two forfeited years,
// on the setting every user starts from. The strategy built to avoid the cliff crossed it.
//
// Each case below is paired with the ONE half of the fix it discriminates. That pairing was
// measured, not assumed (OPERATIONS §B2): each control was built as a separate source and every
// case run against every control, so a case that would pass while half the edit was missing is
// visible here rather than inferred.
//
//   case A  · taxable, declared 0     · fires ONLY on a guard that reads the declared fraction
//   case A' · taxable, declared 0.5   · fires ONLY on a solver whose fixed point does not converge
//   case B  · withhold, declared 0    · fires ONLY on a solver blind to the ACA-PREMIUM sale
//
// ⚠ Case A' is the convergence pin and it is not cosmetic. Folding the ACA-premium gain into
// the solver's estimate makes that estimate DISCONTINUOUS in conv — the subsidy is a cliff, so
// `lost` jumps the instant a candidate crosses it (measured jump $6,481 in 2027). The existing
// 8-pass loop then oscillates with period 2 and returns whichever phase the pass count lands
// in. It did: conv alternated 49,417 / 55,898 and the even count returned the high one, which
// forfeited 2027 and 2028. The estimator now prices the subsidy at the solver's TARGET
// (cliff - solverMargin) rather than at the candidate, which is inactive at the answer and
// removes the discontinuity from the search path.
console.log("\n\u2500\u2500 H \u00b7 v5.34 the ACA cliff solver under a tracked basis (S-6 + d-iv)");
{
  const solve = (o = {}) => {
    const row = g.runRothStrategies({ ...BRIDGE, taxableGainFrac: 0, ...o })
      .find(r => r.key === "acaCliff");
    const sub = Object.values(row.acaSubByYr).reduce((a, b) => a + b, 0);
    return { sub, forfeit: Object.keys(row.acaSubByYr).filter(y => row.acaSubByYr[y] === 0), row };
  };
  // The anchor. v5.33 pays this on the same household and v5.34 must not lose it.
  // v6.30 (D-60): DERIVED rather than frozen. It is exactly what a solver that lands on its target pays: in each bridge year the
  // benchmark (the premium grown at plan inflation + 2 points, per covered head) less 9.96% (Rev. Proc. 2025-25's top band) of the
  // target MAGI, 4 × FPL − the $500 solver margin. At the 2% FPL proxy that is $39,454 to the dollar — the v5.33 figure, reproduced;
  // at the plan's CPI-U (v6.30) the FPL grows faster and the anchor is lower. A solver that crossed the cliff or stopped short fails.
  // v6.49: the top band is Rev. Proc. 2026-26's 10.22% for coverage from 2027 on a build holding the 2027 table (this suite runs the current
  // build: tables_v649.mjs's convention, no tag = current), Rev. Proc. 2025-25's 9.96% otherwise.
  const { holds2027: _h27 } = await import("./tables_v649.mjs");
  const topPct22 = y => _h27(null) && y >= 2027 ? 0.1022 : 0.0996;
  const ANCHOR = Math.round([2027, 2028, 2029, 2030].reduce((t, y) => {
    const heads = (y - BRIDGE.dobAYr < 65 ? 1 : 0) + (y - BRIDGE.dobBYr < 65 ? 1 : 0);
    const bench = BRIDGE.acaPremium * 12 * Math.pow(1 + PLAN_INF + 0.02, y - BRIDGE.asOfYr) * heads / 2;
    return t + bench - topPct22(y) * (4 * fplRef(y) - 500); }, 0)), TOL = 60;
  CK(`H: PRECONDITION — the derived anchor ($${ANCHOR}) is the v5.33 figure ($39,454) at the 2% proxy${U630 ? "; the plan's CPI-U moves it" : ""}`,
    U630 ? ANCHOR !== 39454 : ANCHOR === 39454, String(ANCHOR));
  const near = (x, target = ANCHOR) => Math.abs(x - target) <= TOL;

  // ── case A · the contraction RUNS · declared share 0, the SHIPPED default ──
  const A = solve({ convTaxFunding: "taxable" });
  CK("H-A: declared 0 forfeits NO bridge year (the v5.34 regression is gone)",
    A.forfeit.length === 0, `forfeited [${A.forfeit.join(",")}]`);
  CK(`H-A: declared 0 keeps the subsidy (~$${ANCHOR})`, near(A.sub), `$${Math.round(A.sub)}`);
  // REGRESSION PIN. This is the measured before-state, named so it cannot come back quietly.
  CK("H-A [PIN]: the $23,828 / two-forfeit-year breach on the DEFAULT share does not recur",
    !(Math.abs(A.sub - 23828) < 100 && A.forfeit.length === 2), `$${Math.round(A.sub)} [${A.forfeit.join(",")}]`);

  // ── case A' · the solver's fixed point CONVERGES · declared 0.5 ──
  const A2 = solve({ convTaxFunding: "taxable", taxableGainFrac: 0.5 });
  CK("H-A': a declared 0.5 forfeits no bridge year either (the solver converges)",
    A2.forfeit.length === 0, `forfeited [${A2.forfeit.join(",")}]`);
  CK("H-A' [PIN]: the oscillation state ($15,596, 2027+2028 forfeited) does not recur",
    !(Math.abs(A2.sub - 15596) < 100 && A2.forfeit.length === 2), `$${Math.round(A2.sub)} [${A2.forfeit.join(",")}]`);
  // The strategy must not do WORSE at the default than at a declared 0.5 — that inversion is
  // what made the original defect legible, so it is asserted directly rather than implied.
  CK("H-A': the default share is not WORSE than a declared 0.5", A.sub >= A2.sub - TOL,
    `default $${Math.round(A.sub)} vs 0.5 $${Math.round(A2.sub)}`);

  // ── case B · the FUNDING sale is absent but the ACA-PREMIUM sale is not ──
  // Under `withhold` the conversion pays its own tax bill, so there is no funding sale to leave
  // headroom for. The premium sale is still real, still comes out of the taxable pool, and after
  // d-iv its gain is still in ACA MAGI. A pension is required: on the pension-free household the
  // premium sale realizes exactly $0 every year (the no-conversion baseline goes sub-floor, so
  // `lost` is negative and there is no sale), and this case would assert nothing. That was
  // measured before the case was written, not discovered afterwards.
  for (const pen of [1500, 3000]) {
    const B = solve({ convTaxFunding: "withhold", pen });
    CK(`H-B: withhold + $${pen}/mo pension forfeits no bridge year (the premium sale is anticipated)`,
      B.forfeit.length === 0, `forfeited [${B.forfeit.join(",")}]`);
    CK(`H-B: withhold + $${pen}/mo pension keeps the subsidy (~$${ANCHOR})`, near(B.sub), `$${Math.round(B.sub)}`);
  }
  // S6-2 (maintainer, 2026-08-15): the guard no longer excludes `withhold`. If that exclusion
  // came back, the two cases above would go red — this asserts the REASON, so a reader does not
  // have to infer it from a subsidy figure.
  CK("H-B: withhold is not excluded from the solver's contraction",
    !/convTaxFunding\s*!==\s*"withhold"\s*&&\s*_cgfEff/.test(SRC),
    "the withhold exclusion is back in the cliff-solver guard");

  // ── the shared rule (D-34-4): one realizeGain, not two implementations ──
  CK("H: the solver's estimate uses the shared realizeGain helper",
    typeof g.realizeGain === "function" && /realizeGain\(saleC, _poolC, _basisC\)/.test(SRC));
  CK("H: realizeGain is proportional — selling alone never moves the gain share",
    (() => { const r = g.realizeGain(100, 1000, 400); return r.gain === 60 && r.basis === 360; })(),
    JSON.stringify(g.realizeGain(100, 1000, 400)));
}

// ── GROUP I · v5.38 · the ACA-premium sale's gain is TAXED (the standing candidate, shipped) ──
// Pins from DERIVATION_v5_38_step1.md: independently derived by the validated reference ledger
// (sim_ledger.mjs, 72/72 vs shipped v5.37 before projection) and the memo's hand-shown 2028
// chain (LTCG flat 15% on stack₂ = taxableOrd + qdcg + saleGain; gross-up fixed point).
// Gated on the same behavioral capability probe as group F: on a pre-v5.38 bundle these
// claims are FALSE and the group prints a SKIP line instead of silently greening (§B2).
// Extinction wiring: control C14 (revert the tax charge) fires I-totTax and I-estate;
// control C15 (drop the magiHist term) has the IRMAA pin at $0 as its unique signature —
// measured 2026-08-17: the removed surcharge also shrinks `due`, hence the funding sale,
// hence totTax by ~$52, so the tax pins fire as coupled knock-ons rather than staying green.
console.log(`\n\u2500\u2500 I \u00b7 v5.38 \u00b7 taxed premium-sale gain \u2014 derivation pins`);
{
  // GATE (revised during the v5.38 build, after control C14 exposed a circularity): gating on
  // the tested BEHAVIOR means a build with the tax charge reverted reads as "old bundle" and
  // the pins skip themselves — the control goes dark. Gate instead on an ADJACENT source
  // marker (the tracker-probe precedent): the `_acaGainTax` identifier exists from v5.38 and
  // survives both C14 (which removes only the charge) and C15 (which removes only the
  // lookback term), so the pins still RUN under each control and the right one fires. A
  // wholesale removal of the block would flip group F's behavioral probe into its identity
  // branch instead — defense in depth, not blindness.
  const _acaGainTaxedI = typeof g.realizeGain === "function" && /_acaGainTax/.test(SRC);
  if (!_acaGainTaxedI) {
    console.log("  \u25cb SKIPPED \u2014 this bundle predates the v5.38 gain tax; group I's claims are false here by design");
  } else {
    const CASE1 = { single: false, asOfYr: 2026, retireYr: 2027, horizonYr: 2060, ladderEnd: 2035,
      dobAYr: 1965, dobBYr: 1966, deathYr1: Infinity, survivor: "A",
      ssA: 3000, ssB: 1800, ssAYr: 2032, ssAMo: 6, ssBYr: 2033, ssBMo: 6,
      pen: 0, stateRate: 0, stateCode: null, convTaxFunding: "taxable", taxableGainFrac: 0.6,
      acaPremium: 1600, acaSize: 2, taxYieldPct: 1.5, currentConv: 0,
      tradInitA: 1200000, tradInitB: 600000, rothInitA: 60000, rothInitB: 40000, taxableInit: 400000 };
    const BR60 = { ...CASE1, taxableGainFrac: 0.5, taxableInit: 250000, tradInitA: 600000, tradInitB: 300000 };
    const _menu = (a) => [{ key: "n", policy: { kind: "fixed", amount: 0 } }, { key: "c", policy: { kind: "fixed", amount: a } }];
    const c1 = g.runRothStrategies(CASE1, _menu(186000))[1];
    if (U630) {
      // v6.30 (D-60): the same pins RE-DERIVED by the same instrument. The reference ledger's v630 mode (validated to the dollar against this
      // build on six households, these included — tools/validate_v630.mjs) gives each figure; its v538 mode still gives the v5.38–v6.29 pins
      // exactly (314,708 / 1,150 / 8,908,031 / 108,353 / 5,110,052 / 313,665), which is the check that the ledger itself did not drift.
      const { existsSync } = await import("fs");
      const _sim = [new URL("./tools/sim_ledger.mjs", import.meta.url), new URL("./sim_ledger.mjs", import.meta.url)].find(u => existsSync(u));
      const { runHousehold } = await import(_sim.href);
      const S1 = runHousehold(CASE1, 186000, "v630").strat, S0 = runHousehold(BR60, 60000, "v630").strat, SN = runHousehold({ ...CASE1, acaPremium: 0, acaSize: 0 }, 186000, "v630").strat;
      const O1 = runHousehold(CASE1, 186000, "v538").strat;
      CK("I: the ledger's v538 mode still reproduces the v5.38 pins (the instrument has not drifted)",
        O1.totTax === 314708 && O1.totIrmaa === 1150 && O1.estate === 8908031, `${O1.totTax} / ${O1.totIrmaa} / ${O1.estate}`);
      const b60 = g.runRothStrategies(BR60, _menu(60000))[1];
      const noAca = g.runRothStrategies({ ...CASE1, acaPremium: 0, acaSize: 0 }, _menu(186000))[1];
      // v6.49 (the 2027 tax figures): this suite runs the current build, which from v6.49 holds the 2027 tables (tables_v649.mjs: no tag =
      // the current leg). Every year from 2027 reads them, so the pins move; the ledger's v649 mode (the 2027 tables typed from their
      // documents) gives each, and its v630 mode still gives the v6.30–v6.48 pins exactly — the instrument has not drifted.
      const { holds2027: _h27I } = await import("./tables_v649.mjs");
      if (_h27I(null)) {
        CK("I: the ledger's v630 mode still reproduces the v6.30–v6.48 pins (376,579 / 1,281 / 9,076,103 / 166,084 / 5,170,923 / 377,028)",
          S1.totTax === 376579 && S1.totIrmaa === 1281 && S1.estate === 9076103 && S0.totTax === 166084 && S0.estate === 5170923 && SN.totTax === 377028,
          `${S1.totTax} / ${S1.totIrmaa} / ${S1.estate} / ${S0.totTax} / ${S0.estate} / ${SN.totTax}`);
        const T1 = runHousehold(CASE1, 186000, "v649").strat, T0 = runHousehold(BR60, 60000, "v649").strat, TN = runHousehold({ ...CASE1, acaPremium: 0, acaSize: 0 }, 186000, "v649").strat;
        CK("I: CASE1 totTax $374,382 (the 2027 tables; $376,579 v6.30–v6.48) — the ledger's, the taxed-gain pin (C14's discriminator)",
          c1.totTax === T1.totTax && T1.totTax === 374382, `engine $${c1.totTax} ledger $${T1.totTax}`);
        CK("I: CASE1 totIrmaa $1,291 — the 2028 gain crosses tier 1 in the 2030 lookback, billed in 2030's dollars from CMS's 2027 table ($1,190 × (1+i)^3; C15's discriminator)",
          c1.totIrmaa === T1.totIrmaa && T1.totIrmaa === 1291 && Math.round(1190 * Math.pow(1 + PLAN_INF, 3)) === 1291, `engine $${c1.totIrmaa} ledger $${T1.totIrmaa}`);
        CK("I: CASE1 estate $9,082,538 (the 2027 tables; $9,076,103 v6.30–v6.48) — the ledger's", c1.estate === T1.estate && T1.estate === 9082538, `engine $${c1.estate} ledger $${T1.estate}`);
        const gainB = T0.trace.reduce((t, r) => t + r.acaGain, 0), gTaxB = T0.trace.reduce((t, r) => t + r.acaGainTax, 0);
        CK("I: 0%-band household — the premium sale realizes gain and the LTCG on it is $0 (the 0% band), so its totTax $164,803 is the ledger's",
          gainB > 0 && gTaxB === 0 && b60.totTax === T0.totTax && T0.totTax === 164803, `gain $${gainB}, its tax $${gTaxB}; engine $${b60.totTax} ledger $${T0.totTax}`);
        CK("I: 0%-band household — estate $5,172,156, the ledger's", b60.estate === T0.estate && T0.estate === 5172156, `engine $${b60.estate} ledger $${T0.estate}`);
        CK("I: acaPremium-0 household — totTax $374,826, totIrmaa $0, the ledger's",
          noAca.totTax === TN.totTax && TN.totTax === 374826 && noAca.totIrmaa === 0 && TN.totIrmaa === 0, `$${noAca.totTax} / $${noAca.totIrmaa}`);
      } else {
      CK("I: CASE1 totTax $376,579 (v6.30 units; $314,708 through v6.29) — the ledger's, the taxed-gain pin (C14's discriminator)",
        c1.totTax === S1.totTax && S1.totTax === 376579, `engine $${c1.totTax} ledger $${S1.totTax}`);
      CK("I: CASE1 totIrmaa $1,281 — the 2028 gain crosses tier 1 in the 2030 lookback, billed in 2030's dollars ($1,150 × (1+i)^4; C15's discriminator)",
        c1.totIrmaa === S1.totIrmaa && S1.totIrmaa === 1281 && Math.round(1150 * Math.pow(1 + PLAN_INF, 4)) === 1281, `engine $${c1.totIrmaa} ledger $${S1.totIrmaa}`);
      CK("I: CASE1 estate $9,076,103 (v6.30 units; $8,908,031 through v6.29) — the ledger's", c1.estate === S1.estate && S1.estate === 9076103, `engine $${c1.estate} ledger $${S1.estate}`);
      const gainB = S0.trace.reduce((t, r) => t + r.acaGain, 0), gTaxB = S0.trace.reduce((t, r) => t + r.acaGainTax, 0);
      CK("I: 0%-band household — the premium sale realizes gain and the LTCG on it is $0 (the 0% band), so its totTax $166,084 is the ledger's",
        gainB > 0 && gTaxB === 0 && b60.totTax === S0.totTax && S0.totTax === 166084, `gain $${gainB}, its tax $${gTaxB}; engine $${b60.totTax} ledger $${S0.totTax}`);
      CK("I: 0%-band household — estate $5,170,923, the ledger's", b60.estate === S0.estate && S0.estate === 5170923, `engine $${b60.estate} ledger $${S0.estate}`);
      CK("I: acaPremium-0 household — totTax $377,028, totIrmaa $0, the ledger's",
        noAca.totTax === SN.totTax && SN.totTax === 377028 && noAca.totIrmaa === 0 && SN.totIrmaa === 0, `$${noAca.totTax} / $${noAca.totIrmaa}`);
      }
    } else {
    // Cases 1 + 1a — hand-derived: 2027 gain $12,887 \u2192 LTCG $1,933; 2028 gain $13,969 \u2192 $2,095
    // (flat 15%: stack\u2082 $195,439 already past the indexed 0% top $102,896). The aggregate \u0394 is
    // +$3,802, NOT \u03a3 gain taxes ($4,028): pool depletion trims later dividends \u2212$226 \u2014 measured,
    // so the pins are the aggregates, not the sum.
    CK("I: CASE1 totTax $314,708 (the taxed-gain pin \u2014 C14's discriminator)", c1.totTax === 314708, `$${c1.totTax}`);
    CK("I: CASE1 totIrmaa $1,150 \u2014 the 2028 gain crosses tier 1 in the 2030 lookback (decision 1; C15's discriminator)",
      c1.totIrmaa === 1150, `$${c1.totIrmaa}`);
    CK("I: CASE1 estate $8,908,031", c1.estate === 8908031, `$${c1.estate}`);
    // Case 3 \u2014 the 0%-bracket household: gains realized ($9,798 / $10,738), LTCG $0, and the
    // v5.37 figures hold exactly \u2014 an unmoved number is not a missed fix.
    const b60 = g.runRothStrategies(BR60, _menu(60000))[1];
    CK("I: 0%-band household \u2014 totTax $108,353 unchanged though gain is realized", b60.totTax === 108353, `$${b60.totTax}`);
    CK("I: 0%-band household \u2014 estate $5,110,052 unchanged", b60.estate === 5110052, `$${b60.estate}`);
    // Invariance pins (verified byte-identical to v5.37 at the boundary; held as literals here)
    const noAca = g.runRothStrategies({ ...CASE1, acaPremium: 0, acaSize: 0 }, _menu(186000))[1];
    CK("I: acaPremium-0 household untouched \u2014 totTax $313,665, totIrmaa $0",
      noAca.totTax === 313665 && noAca.totIrmaa === 0, `$${noAca.totTax} / $${noAca.totIrmaa}`);
    }
    // The solver, one layer up: the mirror anticipates the grossed-up sale (D-34-4)
    const _all = g.runRothStrategies(CASE1);
    const _none = _all.find(r => r.key === "none"), _cliff = _all.find(r => r.key === "acaCliff");
    CK("I: acaCliff forfeits no bridge year under the taxed gross-up (mirror matches engine)",
      Object.keys(_none.acaSubByYr).filter(y => _none.acaSubByYr[y] > 0).every(y => _cliff.acaSubByYr[y] > 0));
    CK("I: full menu still runs (7 strategies)", _all.length === 7, String(_all.length));
  }
}

console.log(`\nt22 SUITE: ${pass} passed, ${fail} failed`);
if (fail) { fails.forEach(f => console.log(f)); process.exit(1); }
