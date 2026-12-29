// t8 — v5.10 consumer invariant (§3.4, extinction-test pattern) + Verify constants + engine behavior.
import { readFileSync } from "fs";
import { __test as T } from "./app_testable.mjs";

const SRC = readFileSync(new URL("../DangerClose.jsx", import.meta.url), "utf8");
let pass = 0, fail = 0;
const ck = (name, ok, detail = "") => {
  if (ok) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}${detail ? " — " + detail : ""}`); }
};

console.log("t8 — SOURCE INVARIANT (no consumer derives retirement-start Trad/Roth without the helper)");

// 1) Extinction: the raw reduce patterns that used to derive retirement-start Trad/Roth from
//    positions must exist ONLY inside retireStartBalances (the sanctioned choke point).
const bodyStart = SRC.indexOf("function retireStartBalances");
const bodyEnd = SRC.indexOf("\n}", bodyStart) + 2;
const outside = SRC.slice(0, bodyStart) + SRC.slice(bodyEnd);
const tradReduce = /reduce\(\((?:s, p|t, q)\) => (?:s|t) \+ \((?:p|q)\.trad/g;
const rothReduce = /reduce\(\((?:s, p|t, q)\) => (?:s|t) \+ \((?:p|q)\.roth/g;
ck("no Traditional-from-positions reduce outside retireStartBalances", (outside.match(tradReduce) || []).length === 0, `found ${(outside.match(tradReduce) || []).length}`);
ck("no Roth-from-positions reduce outside retireStartBalances", (outside.match(rothReduce) || []).length === 0, `found ${(outside.match(rothReduce) || []).length}`);
ck("no direct trad-sum via forEach t0 pattern (old STEP-1 form) anywhere", !SRC.includes('t0[q.owner === "B" ? "B" : "A"] += (q.trad || 0)'));

// 2) All nine census consumers call the helper (definition + 9 call sites).
// ⚠ COUNT CODE, NOT COMMENTS. This was a bare text match over the whole source, so any COMMENT
// naming `retireStartBalances(` inflated the count and turned the check red with no code change.
// It did exactly that at v5.41, and again at v5.44 when a comment explaining where `t0` comes
// from added an eleventh "call site". A census check that a comment can break is a census check
// nobody trusts, and the standing advice had become "if t8 goes red, look for a comment first" —
// which is a workaround, not a fix. Strip line and block comments before counting.
// Deliberately NOT a full parser: this is a census, and a regex that removes // and /* */ is
// sufficient and auditable. String literals containing "//" would be over-stripped, so the
// comparison is on the CALL COUNT only, never on offsets into the stripped text.
const SRC_NOCOMMENT = SRC
  .replace(/\/\*[\s\S]*?\*\//g, "")          // block comments
  .replace(/^[ \t]*\/\/.*$/gm, "")            // whole-line comments
  .replace(/([^:])\/\/[^\n"'`]*$/gm, "$1");   // trailing comments (not URLs, which carry ://)
const calls = (SRC_NOCOMMENT.match(/retireStartBalances\(/g) || []).length;
const callsRaw = (SRC.match(/retireStartBalances\(/g) || []).length;
// v6.36 (D-66): What Breaks no longer builds an Engine A P object (it reads the Monte Carlo's schedule), so one consumer of each of
// retireStartBalances and taxableInitAll left with it: 9 → 8 and 8 → 7 (measured at the v6.36 build).
// v6.66 (D-99): the Roth tab's RMD cards read the Taxes tab's figures and seed nothing, so their call left: 8 → 7.
ck("retireStartBalances: 1 definition + 7 consumer call sites (comments excluded)", calls === 8,
   `found ${calls} in code (${callsRaw} including comments)`);
// v6.43 (D-70): the single-plan owner rule and its comment now open the constructor, so its accrual call sits ~1,000 characters in;
// the window is widened to 1,400 (still well inside the function, which runs past 5,000).
// v6.44 (D-71): …with `bStopsAtA: true` — a later-retiring spouse B's accrual stops at A's year, as `openingAccrual`'s does (t108 A-3).
ck("constructor itself applies contribAccrual (B to A's year)", /function retireStartBalances[\s\S]{0,1600}contribAccrual\(retireYr, \{ bStopsAtA: true \}\)/.test(SRC));

// 3) The three census-found sites (missing from the scope's enumerated list) are wired.
// v6.32 (F-26, DF-3): the ladder starts at the SELECTED retirement year (`retireYear`), as the strategy engine beside it does — through
// v6.31 at the target year (`_tlRoth.rothLadderStart`). t8 reads the current source only, so it pins the current form.
ck("Roth ladder seeds use the constructor (census find #3), at the selected year (v6.32)", SRC.includes("const _rsbL = retireStartBalances(retireYear);"));
// v5.11: Engines B and C still seed from the constructor, but now take the PER-PERSON
// fields (tradInitA/tradInitB) instead of the pooled .tradInit, so RMDs can run on each
// spouse's own age with a spousal rollover at first death (finding C-2C-3). The invariant
// is unchanged in intent — seed from the constructor, never a local positions reduce —
// and is strengthened: the per-person split is now asserted explicitly.
ck("Taxes-tab schedule uses the constructor (census find #7)", /Portfolio for RMD calc[\s\S]{0,600}retireStartBalances\(_retireYr\)/.test(SRC));
ck("IRMAA planner uses the constructor (census find #8)", /MAGI per year[\s\S]{0,600}retireStartBalances\(_retireYr\)/.test(SRC));
ck("Taxes-tab schedule seeds PER-PERSON trad balances (v5.11, C-2C-3)",
  // v6.30 (D-60): the constructor's result is carried by `carryStartBalances` before the per-person seed is read; either form is per-person
  /const _rsbB0? = retireStartBalances\(_retireYr\)[;,][\s\S]{0,200}_rsbB\.tradInitA[\s\S]{0,80}_rsbB\.tradInitB/.test(SRC));
ck("IRMAA planner seeds PER-PERSON trad balances (v5.11, C-2C-3)",
  /const _rsbC0? = retireStartBalances\(_retireYr\)[;,][\s\S]{0,200}_rsbC\.tradInitA[\s\S]{0,80}_rsbC\.tradInitB/.test(SRC));

// 4) Cross-tab agreement (Roth tab): STEP-1 cards and the ladder table share the SAME
//    anchor (rothLadderStart) and the SAME helper, so they cannot quietly disagree.
// v6.30 (D-60): the seed is the constructor's balance carried to the ladder start at inflation (`_rbC0`, the same factor as the ladder's own
// seed) — still the constructor, never a local positions reduce. The pre-v6.30 form is accepted too, so a run on an older source still reads it.
// v6.30 (D-60, DU-7 (a)): …through the one carry helper (holdings carried, the accrual at face) — still the constructor, never a local reduce
// v6.66 (D-99): the cards and the table are one call's result now, on the other tabs' figures, so neither holds a seed that could part from the other's.
ck("the RMD cards and the year table are one call's result (v6.66; was: the cards read t0 from the constructor)", (SRC.match(/rothYearTable\(/g) || []).length === 2
  && SRC.includes("const { rows, firstRmd: _firstRmd } = rothYearTable({ retireYear, rothAmount, qcdAnnual, taxYield, scenarioPreset });") && !/const t0 = \{ A:/.test(SRC));
ck("the start cards are anchored at the selected retirement year (v6.32; was rothLadderStart), and no second seed stands beside them", !SRC.includes("const _rsbC = retireStartBalances(retireYear);") && SRC.includes("const _rsbL = retireStartBalances(retireYear);")
  && !SRC.includes("retireStartBalances(tl.rothLadderStart)") && !SRC.includes("retireStartBalances(_tlRoth.rothLadderStart)"));

// 5) Explicitly-unchanged consumers still read the SUM mirrors (MC parity by construction).
ck("MC accumulation still reads contributions.monthly401k (unchanged)", SRC.includes("const primaryContrib = PORTFOLIO.contributions.monthly401k + PORTFOLIO.contributions.hsaMonthly;"));
ck("extended MC still reads the mirrors (unchanged)", SRC.includes("const _primaryContrib = (PORTFOLIO.contributions.monthly401k + PORTFOLIO.contributions.hsaMonthly) * contribRate;"));
ck("mirrors maintained in applyLoadedData", SRC.includes("c.monthly401k = c.contribPreTaxA + c.contribRothA;"));
ck("mirrors maintained on Save & Apply (v6.34, D-58: the saved A figure + A's Roth)", SRC.includes("contribPreTaxA: _preTaxA.save,") && SRC.includes("monthly401k: _preTaxA.save + num(rothAMo),"));

// 6) The form readout previews UNSAVED form state (PORTFOLIO isn't updated until Save & Apply), so through v6.68 it held a copy of the
//    accrual's formula, the one whitelisted copy, pinned here. From v6.69 (D-103, docs/SCOPE_D103_CONTRIB_MONTHS.md) it calls the engines' own
//    formula on what is typed, so there is nothing left to drift: assert the call, and that no copy came back (t132 §C holds it by parser).
ck("readout preview calls the engines' formula on the form's figures, with no copy of its own",
  SRC.includes("const _fc = contribFace({ preA: monthly401k, rothA: num(rothAMo), preB: num(spouseContribMo), rothB: num(spouseRothMo),") &&
  SRC.includes("}, _rA, _rB, single, _tlA);") && !/12 \* monthly401k|12 \* num\(rothAMo\) \* _|_yrsA/.test(SRC));
ck("readout B-years use the same B-stop source as the helper (targetRetireYearB)", SRC.includes("Number(retireYrB) || _tlA.targetRetireYearB || _rA"));

// 7) UI contract items from the scope.
ck("hybrid labels ship (Pre-tax (Traditional 401k/IRA) / Roth (401k/IRA))", SRC.includes("Pre-tax (Traditional 401k/IRA)") && SRC.includes("Roth (401k/IRA) $/month"));
ck("framing line ships verbatim concept", SRC.includes("the model still taxes nothing before retirement"));
ck("migration notice ships with the scope's wording", SRC.includes("carried over as 100% pre-tax — split them if you also make Roth contributions"));
ck("readout ships (Projected added by retirement)", SRC.includes("Projected added by retirement:"));
ck("HSA exclusion stated in UI hint", SRC.includes("HSA dollars are neither Traditional nor Roth"));
ck("402(g) soft warning ships (soft, not enforcement)", SRC.includes("402(g) elective-deferral limit") && SRC.includes("the model doesn't enforce the limit"));

console.log("\nt8 — VERIFY-TAB CONSTANTS (incl. the new 402(g) line)");
const checks = T.buildVerificationChecks();
const failing = checks.filter(c => !c.pass);
ck(`all ${checks.length} Verify-tab checks pass`, failing.length === 0, failing.map(f => f.name).join("; "));
const g = checks.find(c => c.name.includes("402(g)"));
ck("402(g) constant asserted at 24500 with IRS Notice 2025-67 citation", !!g && g.pass && /2025-67/.test(g.source));

console.log("\nt8 — ENGINE BEHAVIORAL (accrual actually flows through runRothStrategies)");
const NOW = new Date().getFullYear();
const mkP = (withContrib) => {
  const tl = T.PLAN_TIMELINE;
  return {
    single: false, asOfYr: tl.asOfYear, retireYr: NOW + 4,
    horizonYr: NOW + 30, ladderEnd: NOW + 12, ladderEndA: NOW + 12, ladderEndB: NOW + 14,
    dobAYr: 1966, dobBYr: 1968, deathYr1: NOW + 24,
    ssA: 3300, ssB: 1300, ssAYr: NOW + 8, ssAMo: 1, ssBYr: NOW + 6, ssBMo: 1,
    pen: 400, stateRate: 0, stateCode: null, survivor: "A",
    ...(withContrib ? T.retireStartBalances(NOW + 4)
      : { tradInit: 1000000, rothInit: 200000, tradInitA: 800000, tradInitB: 200000, rothInitA: 150000, rothInitB: 50000 }),
    taxableInit: 100000, taxYieldPct: 1.5, currentConv: 50000,
  };
};
// Configure a household with the scope's contribution case, then check the engine's
// starting balances (explicit-P path) reflect the accrued figures.
const port = JSON.parse(JSON.stringify(T.PORTFOLIO));
port.asOf = `${NOW}-01-15`; port.single = false;
port.retireYear = NOW + 4; port.retireYearB = NOW + 6;
port._incomeFromForm = true;
port.contributions = { hsaMonthly: 0, allocations: {}, contribPreTaxA: 2000, contribRothA: 500, contribPreTaxB: 1000, contribRothB: 0 };
T.applyLoadedData({ portfolio: port, expenses: [], incomeFromForm: true });
{
  const rsb = T.retireStartBalances(NOW + 4);
  const basePos = (T.PORTFOLIO.positions || []).reduce((x, p) => x + (p.trad || 0), 0);
  // v5.26: plus the ordinary-income Other accounts. Asserted as a decomposition so the invariant
  // still means "nothing appeared from nowhere" rather than being re-pinned to a new constant.
  const othOrd = rsb.othOrdA + rsb.othOrdB;
  // v6.44 (D-71): B (retiring two years after A) is carried only to A's year: $96,000 + 4 × $12,000 = $144,000 (through v6.43 $168,000);
  // B's other $24,000 is added by each projection in the years it is made (t108).
  ck("constructor pooled tradInit = positions + $144,000 total accrual (B to A's year) + ordinary Other accounts",
     Math.abs(rsb.tradInit - (basePos + 96000 + 48000 + othOrd)) < 1e-6, `got ${rsb.tradInit}, othOrd ${othOrd}`);
  ck("CONSERVATION: the two bases differ by exactly the annuity money",
     Math.abs((rsb.tradInit - rsb.rmdInit) - (othOrd - (rsb.othRmdA + rsb.othRmdB))) < 1e-6,
     `tax ${rsb.tradInit} rmd ${rsb.rmdInit}`);
  const res = T.runRothStrategies(mkP(true));
  ck("engine runs on accrued P and returns strategies", Array.isArray(res) && res.length > 0);
  const cur = res.find(r => r.key === "current");
  ck("engine 'current' strategy computed on accrued balances", !!cur && Number.isFinite(cur.estate));
}

// ═══ v5.22 — TAXABLE-RESIDUAL CONSOLIDATION (finding D-2D-2) ═══
// Same extinction shape as the retireStartBalances invariant above. Before v5.22 the positions
// taxable residual was copied verbatim at SEVEN sites (Engines B and C internally, four Engine-A
// P-constructions, and the Roth tab's tax-funding gate), all verified structurally identical by
// AST fingerprint. These assert it now exists once and is reached everywhere.
{
  const hdr = "function taxableInitFromPositions";
  const defStart = SRC.indexOf(hdr);
  ck("helper taxableInitFromPositions exists", defStart >= 0);
  const defEnd = SRC.indexOf("\n}", defStart) + 2;
  const outsideHelper = SRC.slice(0, defStart) + SRC.slice(defEnd);

  // 1) EXTINCTION — the raw residual reduce must exist ONLY inside the helper.
  const residual = /reduce\(\((?:s, p|t, q)\) => (?:s|t) \+ Math\.max\(0, \((?:p|q)\.balance/g;
  const strays = (outsideHelper.match(residual) || []).length;
  ck("no taxable-residual reduce outside taxableInitFromPositions", strays === 0, `found ${strays}`);

  // 2) COUNT — v5.26 moved the consumers UP one level. `taxableInitFromPositions` is now reached
  //    through exactly ONE door, `taxableInitAll`, which adds the after-tax Other accounts; the
  //    seven consumers call that instead. This is a STRONGER invariant than the v5.22 one it
  //    replaces: it says the positions residual can no longer be consumed on its own by accident,
  //    which is what would silently drop the $36,000 of taxable/HSA Other-account money.
  const uses = (SRC.match(/taxableInitFromPositions\(/g) || []).length;
  ck("taxableInitFromPositions: 1 definition + exactly 1 caller (taxableInitAll)", uses === 2, `found ${uses}`);
  const usesAll = (SRC.match(/taxableInitAll\(/g) || []).length;
  // v6.60 (D-39): three of the seven (Engines B and C and the ladder's dividend base) and the funding gate read `taxableBaseAt`, which adds the home-move cash; it calls
  // this helper twice, the Taxes tab's line twice, and Engine A's three plans once each (they carry the cash as `homeMove`, t123 F-3).
  const usesBase = (SRC.match(/taxableBaseAt\(/g) || []).length;
  ck("taxableInitAll: 1 definition, 7 calls and one mention in a comment, and taxableBaseAt: 1 definition + 4 (v6.60; one is Engine D's dividend base for the marketplace limit, v6.65; the Roth table's own left at v6.66)", usesAll === 9 && usesBase === 5, `found ${usesAll} / ${usesBase}`);
  // v5.53 (D-10 modelling half) added the eighth call: the Roth ladder's `_divLadder` reads the
  // same taxable base Engine C does, which is the point of the release. This census pin CAUGHT
  // that addition and went red — working as intended. ⚠ t8 takes no version tag; it reads the
  // root DangerClose.jsx alias, so it always describes the CURRENT build and is not gated.

  // 3) K2 — the Roth tax-funding gate. Through v5.25 it summed EVERY Other account's balance,
  //    counting a named IRA as money available to pay conversion tax. It never was: spending that
  //    money is itself a taxable event, so the gate was telling users they had outside funds when
  //    they had none. v5.26 routes it through taxableInitAll, which counts only genuinely
  //    after-tax money. EXTINCTION: the raw balance sum must never come back.
  ck("Roth funding gate no longer counts EVERY Other account as spendable",
     !SRC.includes('(PORTFOLIO.otherAccounts || []).reduce((t, a) => t + (a.balance || 0), 0)'));
  ck("Roth funding gate measures after-tax money only (v6.60: with the home-move cash)", SRC.includes('rothTaxFunding === "taxable" && taxableBaseAt(retireYear) < 1000'));

  // 4) K1 — the helper must NOT be inside retireStartBalances: that constructor applies contribAccrual
  //    and no accrual flows to taxable. Asserted positionally, and the stale comment is gone.
  const rsbStart = SRC.indexOf("function retireStartBalances");
  const rsbEnd = SRC.indexOf("\n}", rsbStart) + 2;
  ck("helper is OUTSIDE retireStartBalances (no accrual leaks into taxable)",
     defStart > rsbEnd || defStart < rsbStart, `helper@${defStart} rsb@${rsbStart}-${rsbEnd}`);
  ck("stale 'reduces stay inline' comment retired", !SRC.includes("those reduces stay inline at their sites"));
}

// ── v5.56 · THE STATE SS OFFSET REACHES THE ENGINES, not just the helper ────────────────────
// WHY THIS EXISTS, and it is a §B2 finding, not a precaution. t10's v5.56 set calls
// `stateTaxAnnual` DIRECTLY as a unit. A negative control that rewrote all three engine call
// sites to pass `ssGrossA: 0, ssGrossB: 0` — destroying the offset in every engine — failed
// ZERO checks. The unit was covered and the wiring was not, so a call site regressing to
// `ssTaxableFed` (at most 85% of the benefit, usually far less) would under-apply the offset,
// leave the model OPTIMISTIC, and ship green. This is the extinction invariant for that class.
//
// It asserts the ARGUMENT BINDING, not merely the property name: `ssGrossA: 0` names the
// property too. The bound identifiers are the post-widowhood-collapse SS values — resolved by
// `census.cjs` scope chains, not by eye, because L4117 sits between two collapses.
{
  // ⚠ the DEFINITION is `function stateTaxAnnual({ ... })` and matches this pattern too — it was
  //   counted as a fourth site on the first run of this check. Excluded positionally.
  const SITES = [...SRC_NOCOMMENT.matchAll(/stateTaxAnnual\(\{/g)].map(m => m.index)
    .filter(i => !/function\s+$/.test(SRC_NOCOMMENT.slice(Math.max(0, i - 12), i)));
  ck("stateTaxAnnual has exactly 3 call sites (definition excluded)", SITES.length === 3,
     `found ${SITES.length}`);
  let wired = 0;
  const ARGS = [];
  for (const i of SITES) {
    // balanced-brace scan of the single object argument — the call is always `({ ... })`
    let d = 0, j = i + "stateTaxAnnual(".length, end = j;
    for (; j < SRC_NOCOMMENT.length; j++) {
      const c = SRC_NOCOMMENT[j];
      if (c === "{") d++;
      else if (c === "}") { d--; if (d === 0) { end = j; break; } }
    }
    const args = SRC_NOCOMMENT.slice(i, end);
    ARGS.push(args);
    // v5.95 (D-12 Phase 3, P3-S): Engine B routes the survivor's GROSS benefit to the survivor's slot in single-filing survivor years
    // (`ssGrossA: _svS ? (_survivorIsA ? ssTotal : 0) : ssA_y`). The class this guards is TAXABLE SS passed as gross, so the check is
    // semantic: each argument is built only from gross-benefit identifiers, includes its own spouse's benefit, and names nothing taxable.
    // v5.96 (D-27): Engine A routes the survivor's gross benefit the same way, keyed on its own filing flags — `effSingle`, `P.single`
    // and `survivorIsA` are FILING flags, not amounts; the class this guards (taxable SS passed as gross) is still excluded by name.
    const GROSS_IDS = new Set(["ssA_y", "ssB_y", "ssTotal", "_svS", "_survivorIsA", "effSingle", "P", "single", "survivorIsA"]);
    const grossOnly = (expr, own) => !!expr && !/taxable/i.test(expr) && new RegExp(`\\b${own}\\b`).test(expr) &&
      (expr.match(/[A-Za-z_$][\w$]*/g) || []).every(id => GROSS_IDS.has(id));
    const gA = (args.match(/ssGrossA:\s*([^,]+)/) || [])[1], gB = (args.match(/ssGrossB:\s*([^,]+)/) || [])[1];
    if (grossOnly(gA, "ssA_y") && grossOnly(gB, "ssB_y")) wired++;
  }
  ck("[EXTINCTION v5.56] every stateTaxAnnual call site passes GROSS SS (built only from ssA_y / ssB_y / the gross total; nothing taxable)",
     wired === 3, `${wired} of ${SITES.length} sites wired`);

  // ── v5.62 · the SECOND instance of the class this block exists for ──────────────────────
  // The v5.56 control above found the unit covered and the WIRING not. It happened again, and
  // in the same function: until v5.62 the two Roth call sites passed
  //     retIncome: Math.max(0, taxableOrd - ssT)
  // which is wrong twice over. (1) `taxableOrd` is net of the FEDERAL standard deduction, and
  // METHODOLOGY's state layer is an effective-rate approximation that explicitly does NOT model
  // standard deductions — so a federal deduction was being netted off a state base. (2) it is
  // undecomposed, so `work` was folded into `retIncome` and collected the state RETIREMENT
  // exclusion; in the five retExempt states that exempted the household's WAGES outright.
  //
  // The three engines share one calculator, and METHODOLOGY said in so many words that they
  // therefore "can never disagree". They shared the calculator but not the ARGUMENTS, and
  // disagreed in ALL 42 taxing states by up to $2,656/yr, always UNDER-taxing the Roth engines.
  // Every suite touching Roth or state tax passed against a scratch fix with ZERO checks moving.
  //
  // ⚠ These read ARGS, which comes from SRC_NOCOMMENT and a balanced-brace scan. A raw text
  // window would match a COMMENT describing the old shape — the v5.41/v5.44 defect this file
  // already records, which a first draft of these very checks reproduced.
  const netted = ARGS.filter(a => /retIncome:\s*Math\.max\(\s*0\s*,\s*taxableOrd/.test(a));
  ck("[EXTINCTION v5.62] no stateTaxAnnual call site passes a post-federal-deduction taxableOrd as retIncome",
     netted.length === 0, `${netted.length} of ${SITES.length} sites still netted`);
  const decomposed = ARGS.filter(a => /\bpen:\s*[A-Za-z_]/.test(a) && /\bwork:\s*[A-Za-z_]/.test(a));
  ck("[EXTINCTION v5.62] every stateTaxAnnual call site passes `pen` and `work` as bound identifiers, " +
     "not folded into retIncome (the exclusion is for retirement income, not wages)",
     decomposed.length === 3, `${decomposed.length} of ${SITES.length} sites decomposed`);
}

console.log(`\nt8 SUITE: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
