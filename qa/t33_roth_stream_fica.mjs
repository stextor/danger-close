// t33 — ROTH COMPARATOR: FICA IS CHARGED ON EARNED INCOME ONLY (new at v5.63)
// Run: node t33_roth_stream_fica.mjs v562 | node t33_roth_stream_fica.mjs v563
//
// ══ WHY THIS SUITE EXISTS ══
// Through v5.62 `runRothStrategies` folded EVERY ordinary income stream into `work`, and both of
// its FICA sites charged 7.65% on that total — so rental, annuity and royalty income was charged
// payroll tax it has never been subject to. The Taxes engine has always split work from non-work
// (`kind: "work"` / `excludeKind: "work"`) for exactly this reason; this engine never did. The
// defect changed which strategy scored best on `estate`, the field the Roth tab ranks on.
//
// ══ WHY NO EXISTING SUITE CAUGHT IT ══
// Measured by AST at the v5.63 build: 15 sites across the suite set `incomeStreams`, and every one
// of them was `monthly: 0` or `[]`. Eleven are the identical line `P.incomeStreams = [{ monthly: 0,
// ... }]` — the deliberate convention that neutralises the demo part-time taper so cross-engine
// comparisons stay clean (see t17, t32). The convention is right; its side effect was that the
// changed code path was UNREACHABLE from every fixture the suite had. 2,934 checks were green
// against a live defect for as long as the feature existed.
//
// **These are the first stream-bearing fixtures in this suite.** Do not "tidy" them to monthly: 0.
//
// ══ GATING ══
// The v5.62 leg is frozen and legitimately still carries the defect, so it asserts the DEFECTIVE
// behaviour and the v5.63 leg asserts the fixed behaviour. Both legs are green and honest
// (OPERATIONS §B2: inverting an assertion without gating it applies the new expectation to frozen
// builds and stops the prior leg replaying). The PROOF that the fixed assertion discriminates is a
// negative control, run ungated and once, in controls_v563.sh — not this file.

let seed = 1;
Math.random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648; // pre-import: d3 captures Math.random at load

const VER = process.argv[2] || "v563";

// ─── VERSION-TAG REGISTRY GUARD (t3 convention) ───
// An unregistered tag would fall off the end of the gate below and silently run the WRONG
// expectation. EXTEND this every release, then RUN — never extend and assume.
//
// ⚠ v561 is registered even though this suite is new at v5.63. The runner calls t33 on BOTH legs
// of whatever pair it is given, and until v5.63 ships the repo's shipped pair is v5.61 → v5.62 —
// so a clean-clone verification run would otherwise halt this suite on its first leg. v5.61 is
// pre-fix like v5.62; only the two ABSOLUTE pins differ, because v5.62 raised state tax in the
// Roth outputs (SCOPE_ENGINE_STATE_PARITY). Everything else here is a DELTA between two streams
// on one build and is therefore version-independent by construction.
const KNOWN_VERSIONS = ["v561", "v562", "v563", "v564", "v565", "v566", "v567", "v568", "v569", "v570", "v571", "v572", "v573", "v574", "v575", "v576", "v577", "v578", "v579", "v580", "v581", "v582", "v583", "v584", "v585", "v586", "v587", "v588", "v589", "v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log("\n  \u2717 FATAL: version tag \"" + VER + "\" is not registered in this suite.");
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  console.log("    Add it to KNOWN_VERSIONS, to PINS, and to POST_FIX below BEFORE running.");
  process.exit(1);
}
// The fix landed at v5.63. Every later tag is post-fix and must be added here as well.
const POST_FIX = VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))));

// The only two build-specific ABSOLUTE figures in this suite. Kept in one table so a tag added to
// KNOWN_VERSIONS without its pins fails CLOSED rather than reading someone else's numbers — the
// fail-open registry defect t3's own header records.
//   noStream : lifetime tax with no income streams at all (group G)
//   acaConv  : the cliff solver's lifetime conversions, pre-fix (group E)
// v5.62 and v5.63 share both values, and that is the point of group G: this release moves nothing
// for a household without streams. v5.61 differs because v5.62 changed the state-tax arguments.
const PINS = {
  v561: { noStream: 169596, acaConv: 1202522 },
  v562: { noStream: 174883, acaConv: 1203137 },
  v563: { noStream: 174883, acaConv: 1203137 },
  // v5.64 builds the income-conditioning measure and evaluator and populates NO state
  // (SCOPE_INCOME_CONDITIONING B-1 (a)), so it must move NEITHER figure. Carrying v5.63's values
  // forward here is not a copy — it is the assertion that the release changed no output, and if
  // either number has moved this suite says so rather than tracking it.
  v564: { noStream: 174883, acaConv: 1203137 },
  // v5.65 populates CONNECTICUT's income-conditioned exemption. This suite's household is in
  // GEORGIA (`stateCode: "GA"`, L96), so neither figure may move — carrying v5.64's values forward
  // is the assertion that a populate release touches only the state it populates. If either number
  // has moved, the CT change has leaked into a state it has no business reaching.
  v565: { noStream: 174883, acaConv: 1203137 },
  // v5.66 populates NEW MEXICO's income-conditioned exemption (NMSA 1978 § 7-2-5.2). This suite's
  // household is in GEORGIA (`stateCode: "GA"`, L96), so neither figure may move — carrying v5.65's
  // values forward is the assertion that a populate release touches only the state it populates.
  // If either number has moved, the NM change has leaked into a state it has no business reaching.
  // ⚠ THIS ENTRY WAS MISSING when v566 was added to KNOWN_VERSIONS at the v5.66 build. The AST
  // sweep that verified version registration looked at KNOWN_VERSIONS arrays; PINS is a SECOND
  // registry in this one file and was not in the sweep's shape. The suite failed CLOSED and said
  // so, which is the whole reason the guard above exists — but the sweep should have found it.
  v566: { noStream: 174883, acaConv: 1203137 },
  // v5.67 populates NEW JERSEY's income-conditioned exclusion (N.J.S.A. § 54A:6-10) and models its
  // 62 age floor. This suite's household is in GEORGIA (`stateCode: "GA"`, L96), so neither figure
  // may move — carrying v5.66's values forward is the assertion that a populate release touches
  // only the state it populates. ⚠ v5.67 is the FIRST populate release to also change an AGE GATE,
  // which is a wider blast radius than a rule table: `exclAge` is read by the shared `_qual` for
  // every state. If either number has moved, the NJ floor has leaked into Georgia, which has no
  // exclAge at all and must still use the engine's 65 default.
  v567: { noStream: 174883, acaConv: 1203137 },
  // v5.68 populates VIRGINIA's age deduction. This household is in GEORGIA (`stateCode: "GA"`), so
  // neither figure may move — carrying v5.67's values forward is the assertion that the Virginia
  // change reached no other state. (The comments above cite L96 for that line; it is L118 at v5.68.)
  v568: { noStream: 174883, acaConv: 1203137 },
  v569: { noStream: 174883, acaConv: 1203137 },
  // v5.70 changes Ask AI's routing (SCOPE_B3_KEYLESS_AI_ROUTE) and touches no engine, tax or state rule, so neither figure
  // may move — carrying v5.69's values forward is the assertion that it did not. ⚠ THIS ENTRY WAS MISSED AGAIN at the v5.70
  // build, for the reason the v5.66 note above gives: the registration pass followed `vercensus.cjs`, which counts
  // STRING-literal tags and cannot see this identifier-keyed registry. The suite failed closed, as designed.
  v570: { noStream: 174883, acaConv: 1203137 },
  // v5.71 fixes the My Data draft autosave (A-3), guards an imported masterPrompt (A-6) and
  // rewords the first-open gate (F-3). It touches storage, the import path and copy — no engine,
  // no tax rule, no state rule — so neither figure may move. Carrying v5.70's values forward is
  // the assertion that it did not. ⚠ This entry is written BY HAND: vercensus.cjs sweeps
  // KNOWN_VERSIONS arrays and cannot see this identifier-keyed registry. It was missed at v5.66
  // and again at v5.70; the suite failed closed both times, which is the only reason it was cheap.
  v571: { noStream: 174883, acaConv: 1203137 },
  // v5.72 hardens import (H-1…H-6), adds a Field Manual note and marks six STATE_RULES rows
  // `incomeLimitedInLaw` — a field nothing in the app reads. No engine, tax or state figure moves, so
  // v5.71's values carry. ⚠ MISSED A THIRD TIME: the v5.72 AST bump transform, like vercensus, sees only
  // string-literal tags, and this registry's keys are identifiers. The suite failed closed (DIED) on the
  // first v5.72 run, which is the only reason it was cheap. Added by hand.
  v572: { noStream: 174883, acaConv: 1203137 },
  // v5.73 changes Maine's and Montana's state rules only. This household is in GEORGIA, so neither figure
  // moves. Counted this time by vercensus's keyed-registry line (SCOPE_TOOLING_GAPS_V572) — not missed.
  v573: { noStream: 174883, acaConv: 1203137 },
  // v5.74 shares the drawdown: Engine D publishes its spending-draw terms and ENGINES B AND C
  // consume them (C-8). Engine A — the Roth comparator this suite drives — is explicitly OUT OF
  // SCOPE (SCOPE_TAXES_DRAWDOWN D-7), so neither figure may move, and carrying v5.73's values
  // forward is the assertion that the release stayed inside its own scope rather than a copy.
  // If either number has moved, the draw bridge has leaked into Engine A and D-7 is no longer a
  // clean exclusion — read that as a finding, not as a pin to update.
  // ⚠ FOURTH consecutive release at which this registry had to be written BY HAND: its keys are
  // IDENTIFIERS, so neither vercensus nor the AST version-bump transform can see them. The suite
  // failed closed (DIED) again on the first v5.74 run, which is the only reason it was cheap.
  v574: { noStream: 174883, acaConv: 1203137 },
  // v5.75 fixes the survivor's age deductions (C-3) and lets an unused deduction reach preferential
  // income (C-6). THIS HOUSEHOLD MUST NOT MOVE, and the two figures are carried forward as that
  // assertion, not as a copy: its ordinary income covers the deduction in every year (so nothing is
  // left to absorb gains), and its first death leaves a survivor already past 65 (so the filer-only
  // rule changes no deduction). Both conditions are exactly what the new `survivor_u65` and
  // `unused_ded_*` rows in the boundary census (t29) report for this shape of household. If either
  // figure has moved, one of those two premises is false here and the release has reached further
  // than its scope claims.
  v575: { noStream: 174883, acaConv: 1203137 },
  // v5.76 fixes C-7: a SINGLE household is no longer paid spouse B's Social Security. This household is
  // MARRIED, so neither figure may move; carried forward as that assertion. If either moves, the fix
  // has reached a married household and the release is wrong, not this pin.
  v576: { noStream: 174883, acaConv: 1203137 },
  // v5.77 routes every engine's §86 through one helper and fixes Engine A's upper tier (C-4) and Engine C's
  // single-household thresholds (§1f). This household is MARRIED with benefits far above the line-14 region,
  // so neither figure may move; carried forward as that assertion.
  v577: { noStream: 174883, acaConv: 1203137 },
  // v5.78 changes only IRMAA tier selection at exactly the top threshold (C-1). This household is MARRIED and far below
  // $750,000 of MAGI, so neither figure may move; carried forward as that assertion.
  v578: { noStream: 174883, acaConv: 1203137 },
  // v5.79 is a presentation release (the phone layout, F-11): no engine changes, so neither figure may move.
  v579: { noStream: 174883, acaConv: 1203137 },
  // v5.80 changes the UI's DEFAULT scenario preset and remembers the choice; engines take the preset as an argument, so this
  // engine-level household cannot move. Carried forward as that assertion.
  v580: { noStream: 174883, acaConv: 1203137 },
  // v5.81 is a presentation release (a phone's first screen, F-12): no engine changes, so neither figure may move.
  v581: { noStream: 174883, acaConv: 1203137 },
  // v5.82 is a presentation release (legible text and usable targets, F-3/F-4): no engine changes, so neither figure may move.
  v582: { noStream: 174883, acaConv: 1203137 },
  // v5.83 is a presentation release (light-skin surfaces): no engine changes, so neither figure may move.
  v583: { noStream: 174883, acaConv: 1203137 },
  // v5.84 changes Engine A only for callers that pass ordDrawByYr; this suite builds its own P without one, so neither figure may move.
  v584: { noStream: 174883, acaConv: 1203137 },
  // v5.85 changes state tax for seven states only; this suite's household is not in one of them, so neither figure may move.
  v585: { noStream: 174883, acaConv: 1203137 },
  // v5.86 refreshes Maine's and Louisiana's figures and dates every state figure; this household is in Georgia, whose $65,000 is unchanged, so neither figure may move.
  v586: { noStream: 174883, acaConv: 1203137 },
  // v5.87 rewrites six state NOTES (D-23) — Georgia's among them — and moves no figure, rate, rule or age, so neither figure may move.
  v587: { noStream: 174883, acaConv: 1203137 },
  // v5.88 changes one display line on My Data (D-25) and moves no figure, so neither figure may move.
  v588: { noStream: 174883, acaConv: 1203137 },
  // v5.89 changes West Virginia's senior modification only (D-21); this household is in Georgia, so neither figure may move.
  v589: { noStream: 174883, acaConv: 1203137 },
  // v5.90 changes IA/PA/MS/MI's exempt rows only (D-24); this household is in Georgia, so neither figure may move.
  v590: { noStream: 174883, acaConv: 1203137 },
  // v5.91 (D-12 Phase 1) collects two fields and reads neither, so no figure may move: these pins EQUAL v590's by design (scope §5).
  // Registered by hand — register_tag2 cannot see this identifier-keyed table, the third time it has been missed (v5.66, v5.72, v5.91).
  v591: { noStream: 174883, acaConv: 1203137 },
  // v5.93 (D-12 Phase 2) carries per-person income to the state calculator, which ignores it, so no figure may move: these pins
  // EQUAL v591's by design (scope §5). There is no v5.92 (P2-9). Registered by hand — register_tag2 cannot see this table; caught
  // by tagkeys.cjs this time, before any run (the fourth time this table has needed it: v5.66, v5.72, v5.91, v5.93).
  v593: { noStream: 174883, acaConv: 1203137 },
  // v5.94 (D-26) routes the spending draw to the state calculator. This suite's hand-built P passes no ordDrawByYr (see the v5.84 note),
  // so no figure may move: noStream MEASURED 174,883 at the build with a sentinel pin, equal to v593's; acaConv is read only by the
  // PRE-FIX branch and is inert on this leg. Registered by hand (tagkeys.cjs found it before any run — the fifth time this table needed it).
  v594: { noStream: 174883, acaConv: 1203137 },
  // v5.95 (D-12 Phase 3): MEASURED with a sentinel at the build — 174,883, equal to v5.94's (Engine A, no per-person household here).
  v595: { noStream: 174883, acaConv: 1203137 },
  // v5.96 (D-27): MEASURED with a sentinel at the build — 174,883, equal to v5.95's: this Georgia household never reaches a
  // single-filing survivor year that D-27 re-taxes, so no figure may move. acaConv is read only by the pre-fix branch.
  v596: { noStream: 174883, acaConv: 1203137 },
  // v5.97 (D-22): MEASURED with a sentinel at the build — 173,836 (v5.96: 174,883, −$1,047). This household IS in Georgia, whose rate
  // falls from 5.19 % to 4.99 % (HB 463, TY2026), so this pin moves by design. acaConv is read only by the pre-fix branch.
  v597: { noStream: 173836, acaConv: 1203137 },
  // v5.98 is a presentation release (three Field Manual disclosures, the glossary order): no engine changes. MEASURED with a sentinel at
  // the build — 173,836, equal to v5.97's. Registered by hand (this keyed table is invisible to register_tag2).
  v598: { noStream: 173836, acaConv: 1203137 },
  // v5.99 (D-22 batch 1) moves ID, IN and OH only; this household is in Georgia. MEASURED with a sentinel at the build: 173,836, equal to v5.98's.
  v599: { noStream: 173836, acaConv: 1203137 },
  // v6.00 (D-22 option 3) puts ten states on their own brackets; this household is in Georgia, which is not among them. MEASURED with a
  // sentinel at the build: 173,836, equal to v5.99's. Registered by hand (this keyed table is invisible to register_tag2).
  v600: { noStream: 173836, acaConv: 1203137 },
  // v6.01 (D-22 batch 2) puts the other seventeen progressive states on their own brackets; Georgia is still not among them, so the
  // pins carry over unchanged. Registered by hand, as v6.00's was.
  v601: { noStream: 173836, acaConv: 1203137 },
  v602: { noStream: 173836, acaConv: 1203137 },   // v6.02: D-30 batch 1 moves no Georgia figure (DD-1) — equal to v6.01
  // v6.03 (D-30 batch 2): MEASURED with a sentinel at the build — 155,661 (v6.02: 173,836, −$18,175). This household IS in Georgia, which takes its
  // standard deduction from v6.03 ($30,000 joint, HB 463), so this pin moves by design. acaConv is read only by the pre-fix branch.
  v603: { noStream: 155661, acaConv: 1203137 },
  // v6.04 (D-31, D-29) moves Alabama, Missouri, Oregon and the six senior-deduction states only; this household is in Georgia, so the pins carry
  // over unchanged — the assertion that the release reaches no other state. Registered by hand (this keyed table is invisible to register_tag2).
  v604: { noStream: 155661, acaConv: 1203137 },
  // v6.05 (E-29 (e)) changes Field Manual and METHODOLOGY text only — no figure moves, so the pins carry over unchanged. Registered by hand.
  v605: { noStream: 155661, acaConv: 1203137 },
  // v6.06 (D-28) moves only the thirteen states whose relief no longer reaches a commercial annuity (and Maryland's IRAs); this household is in
  // Georgia, whose exclusion covers annuities, so the pins carry over unchanged. Registered by hand.
  v606: { noStream: 155661, acaConv: 1203137 },
  // v6.07 (D-33) moves only households holding a non-qualified annuity; this suite's P is hand-built with no `annShare*` (share 0), and
  // every changed expression reduces operand for operand to v6.06's at share 0, so the pins carry over unchanged. Registered by hand.
  v607: { noStream: 155661, acaConv: 1203137 },
  // v6.08 (D-34) changes Engine D only — the Withdrawal tab's handling of a Traditional IRA entered under Other accounts — and this suite's
  // P is hand-built with no draw series from Engine D, so the pins carry over unchanged. Registered by hand.
  v608: { noStream: 155661, acaConv: 1203137 },
  // v6.09 (D-35) changes Engine D only, for a Roth IRA entered under Other accounts; this suite's P is hand-built with no draw series from
  // Engine D, so the pins carry over unchanged. Registered by hand.
  v609: { noStream: 155661, acaConv: 1203137 },
  // v6.10 (the 2025 SCF refresh) changes the Ranking tab's peer table, its copy and the Field Manual only — no engine reads them — so the
  // pins carry over unchanged. Registered by hand.
  v610: { noStream: 155661, acaConv: 1203137 },
  // v6.11 (F-19r) changes the Ranking tab's headline, rows and copy and the Field Manual only — no engine reads them — so the
  // pins carry over unchanged. Registered by hand.
  v611: { noStream: 155661, acaConv: 1203137 },
  v612: { noStream: 155661, acaConv: 1203137 },   // v6.12 (C-5) changes Engine D's display column only — Engine A cannot move (measured: a v6.12 prototype left t33 green)
  v613: { noStream: 155661, acaConv: 1203137 },   // v6.13 (C-11) changes text only — t76 §D asserts no code moved, so Engine A cannot
  v614: { noStream: 155661, acaConv: 1203137 },   // v6.14 (D-17, C-14): payroll tax moves only above the wage base or $200K/$250K; neither household here reaches either
  v615: { noStream: 155661, acaConv: 1203137 },   // v6.15 (the Events tab — presentation only): no engine moved
  v616: { noStream: 155661, acaConv: 1203137 },
  v617: { noStream: 155661, acaConv: 1203137 },   // v6.17 (D-38 home-move cash): read only by the Monte Carlo engines, so no Roth figure moves   // v6.16 (D-36 self-employment tax): neither pinned household has a self-employed row, so no figure moves (scope §3 C)
  v618: { noStream: 155661, acaConv: 1203137 },
  v619: { noStream: 155661, acaConv: 1203137 },   // v6.19 (D-46, the Monte Carlo's quarter calendar): no Roth engine reads a quarter — unchanged   // v6.18 (D-41 Engine D spending): these Roth fixtures are hand-built Ps with no spending draw, so the year-by-year read cannot reach them
  v620: { noStream: 155661, acaConv: 1203137 },   // v6.20 (D-40/44/45, the Monte Carlo pays the Taxes tab's tax): no Roth engine reads the Monte Carlo — unchanged
  v621: { noStream: 155661, acaConv: 1203137 },   // v6.21 (D-42/43/47/50): unchanged, confirmed by running — these hand-built Ps go straight to runRothStrategies, which does not spend the expense table (the scope's parity check), so the car rows cannot reach them
  v622: { noStream: 155661, acaConv: 1203137 },   // v6.22 (D-53): unchanged, confirmed by running — these hand-built Ps carry their own facts and go straight to runRothStrategies
  v623: { noStream: 155661, acaConv: 1203137 },   // v6.23 (D-49): unchanged — the hand-built Ps run with the example loaded, which keeps its built-in work (DC-1 (a))
  v624: { noStream: 155661, acaConv: 1203137 },   // v6.24 (D-52, D-59): unchanged — no engine changes; confirmed by running
  v625: { noStream: 155661, acaConv: 1203137 },   // v6.25 (F-21): unchanged — a presentation release; confirmed by running
  v626: { noStream: 155661, acaConv: 1203137 },   // v6.26 (D-55): unchanged — Ask AI's prompt only; confirmed by running
  v627: { noStream: 155661, acaConv: 1203137 },   // v6.27 (F-22): unchanged — Grade tab copy only; confirmed by running
  v628: { noStream: 155661, acaConv: 1203137 },   // v6.28 (F-23, F-24): unchanged — copy only; confirmed by running (t33 32/32 on both legs)
  v629: { noStream: 155661, acaConv: 1203137 },   // v6.29 (F-25): unchanged — copy and display computations only, no engine moved; confirmed by running
  // v6.30 (D-60): the engines state each year in its own dollars, so the stream-free household's lifetime tax moves ($155,661 → $206,189).
  // MEASURED at the v6.30 build, not independently derived: this household (Georgia tax, a 2052 death, income streams) is outside every
  // reference ledger's scope. Disclosed as a measured re-pin in the CHANGELOG; its claim — the FICA fix leaves a stream-free household
  // alone — is the cross-leg identity, which a units release necessarily breaks once. acaConv is read only on the pre-fix leg.
  v630: { noStream: 206189, acaConv: 1203137 },
  v631: { noStream: 206189, acaConv: 1203137 },
  v632: { noStream: 206189, acaConv: 1203137 },   // v6.32: F-26/D-61 move no Engine A figure at QCD $0 and the target year
  v633: { noStream: 206189, acaConv: 1203137 },
  v634: { noStream: 206189, acaConv: 1203137 },   // v6.34 (D-58): My Data's save keeps A's stored pre-tax figure; no engine moved — confirmed by running   // v6.33 (D-67): the tables index from their own year — nothing moves for a plan dated 2026; confirmed by running
  v635: { noStream: 206189, acaConv: 1203137 },   // v6.35 (D-62, D-65, D-44): no figure this suite reads moves — the hand-built Ps carry no workMagi, run no irmaaCap strategy, and the example has no one-time row before retirement; confirmed by running
  v636: { noStream: 206189, acaConv: 1203137 },
  v637: { noStream: 206189, acaConv: 1203137 },   // v6.36 (D-66): What Breaks reads the Monte Carlo's schedule; Engine A is untouched
  v638: { noStream: 206189, acaConv: 1203137 },   // v6.38 (F-20): the Income tab's layout and wording only; no engine moved
  v639: { noStream: 206189, acaConv: 1203137 },   // v6.39 (D-69): what Ask AI is sent only; no engine moved
  v640: { noStream: 206189, acaConv: 1203137 },   // v6.40 (F-30): layout only; no engine moved
  v641: { noStream: 206189, acaConv: 1203137 },   // v6.41 (F-30 second part, F-31): layout only; no engine moved
  v642: { noStream: 206189, acaConv: 1203137 },
  v643: { noStream: 206189, acaConv: 1203137 },   // v6.42 (F-32, F-33): layout only; no engine moved
  v644: { noStream: 206189, acaConv: 1203137 },   // v6.44 (D-71–D-73): this suite's households have no later-retiring spouse B and are married
  v645: { noStream: 206189, acaConv: 1203137 },   // v6.45 (D-76): the Roth ladder only; Engine A unchanged
  v646: { noStream: 206189, acaConv: 1203137 },   // v6.46 (D-56): the Social Security tab only; Engine A unchanged
  v647: { noStream: 206189, acaConv: 1203137 },
  v648: { noStream: 206189, acaConv: 1203137 },   // v6.47 (D-77): the spousal top-up; none on the example, so Engine A unchanged here
  // v6.49 (the 2027 tax figures): every year from 2027 reads 2027's table, so the stream-free household's lifetime tax moves ($206,189 →
  // $205,172). MEASURED at the v6.49 build, as at v6.30 (this household — Georgia tax, a 2052 death, income streams — is outside every
  // reference ledger's scope); disclosed in the CHANGELOG as a measured re-pin. E-3's and E-4's deltas below move with it (753 → 751, 60,062 → 60,061).
  v649: { noStream: 205172, acaConv: 1203137 },
  v650: { noStream: 205172, acaConv: 1203137 },
  v651: { noStream: 205172, acaConv: 1203137 },
  v652: { noStream: 205172, acaConv: 1203137 },
  v653: { noStream: 205172, acaConv: 1203137 },
  v654: { noStream: 205172, acaConv: 1203137 },
  v655: { noStream: 205172, acaConv: 1203137 },
  v656: { noStream: 205172, acaConv: 1203137 },
  // v6.57 (the 2027 state refresh): this household is in GEORGIA, whose exclusion rises from $65,000 to $70,000 a person — a MEASURED re-pin, not a
  // hand figure; with Georgia's row put back to $65,000 all three pins return to v6.56's values (checked at the build). E-4 and F-3 move with it.
  v657: { noStream: 204974, acaConv: 1203137 },
  v658: { noStream: 204974, acaConv: 1203137 },
  v659: { noStream: 204974, acaConv: 1203137 },
  v660: { noStream: 204974, acaConv: 1203137 },
  v661: { noStream: 204974, acaConv: 1203137 },
  v662: { noStream: 204974, acaConv: 1203137 },   // v6.62 moves no engine figure
  v663: { noStream: 204974, acaConv: 1203137 },   // nor does v6.63
  v664: { noStream: 204974, acaConv: 1203137 },   // nor v6.64
  v665: { noStream: 204974, acaConv: 1203137 },   // nor v6.65
  v666: { noStream: 204974, acaConv: 1203137 },   // nor v6.66
  v667: { noStream: 204974, acaConv: 1203137 },   // nor v6.67
  v668: { noStream: 204974, acaConv: 1203137 },   // nor v6.68
  v669: { noStream: 204974, acaConv: 1203137 },   // nor v6.69
  v670: { noStream: 204974, acaConv: 1203137 },   // nor v6.70
  v671: { noStream: 204974, acaConv: 1203137 },   // nor v6.71
  v672: { noStream: 204974, acaConv: 1203137 },   // nor v6.72
  v673: { noStream: 204974, acaConv: 1203137 },   // nor v6.73
  v674: { noStream: 204974, acaConv: 1203137 },   // nor v6.74
  v675: { noStream: 204974, acaConv: 1203137 },   // nor v6.75
  v676: { noStream: 204974, acaConv: 1203137 },   // nor v6.76
};
if (!PINS[VER]) {
  console.log("\n  \u2717 FATAL: version tag \"" + VER + "\" is registered but has no PINS entry.");
  process.exit(1);
}
const PIN = PINS[VER];

const m = await import(`./app_${VER}.mjs`);
const g = m.__g;

let pass = 0, fail = 0;
const T = (name, cond, detail = "") => {
  if (cond) { pass++; }
  else { fail++; console.log(`  \u2717 ${name}${detail ? " — " + detail : ""}`); }
};

console.log(`t33 — ROTH COMPARATOR FICA / EARNED-ONLY (${VER})`);
// v6.30 (D-60; docs/SCOPE_D60_DOLLAR_UNITS_V630.md): Engine A states each year in its own dollars. Groups B–D are unit-free (the streams
// are fixed amounts and the wage base, now at CPI-U, never binds on $24,000) and are untouched. The second-order pins in E and F are
// MEASURED figures on a household no reference ledger reaches; their v6.30 values are re-measured and disclosed as such, and F's tier
// crossing — the claim that IRMAA is not inert — is re-made on a fixture that crosses in v6.30's units, decomposed into one tier step.
const U630 = ["v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so register_tag2 widens it each release

// ══ HOUSEHOLD ══
// An explicit hand-built P, the t3 convention: version-neutral by construction, and it never
// touches the demo portfolio. Streams are NOT part of P — `streamsAnnualAt` reads the GLOBAL
// PORTFOLIO — so the two are set separately and the setup group below proves the stream is live.
const baseP = (o = {}) => ({
  single: false, asOfYr: 2026, retireYr: 2027, horizonYr: 2058,
  ladderEnd: 2037, ladderEndA: 2037, ladderEndB: 2039,
  dobAYr: 1964, dobBYr: 1966, deathYr1: 2052, survivor: "B",
  ssA: 2800, ssB: 1400, ssAYr: 2031, ssAMo: 3, ssBYr: 2033, ssBMo: 6,
  pen: 800, stateRate: 0.04, stateCode: "GA",
  convTaxFunding: "taxable", taxableGainFrac: 0.5,
  acaPremium: 0, acaSize: 0, taxYieldPct: 1.5, currentConv: 70000,
  tradInit: 1000000, rothInit: 200000,
  tradInitA: 600000, tradInitB: 400000, rothInitA: 150000, rothInitB: 50000,
  taxableInit: 300000, ...o,
});

// owner "joint" on purpose: an A- or B-owned stream stops at that person's projected death, which
// would make the year count depend on the mortality path rather than on the FICA rule under test.
const stream = (kind, monthly = 2000, startYear = 2000, endYear = 9999) => {
  const s = { label: "t33", owner: "joint", monthly, startYear, endYear, cola: false, tax: "ordinary" };
  if (kind !== undefined) s.kind = kind;   // undefined = no kind at all (defaults to "other")
  return [s];
};
const setStreams = (arr) => { g.PORTFOLIO().incomeStreams = arr; };
const totTax = (streams, po = {}) => {
  setStreams(streams);
  return g.runRothStrategies(baseP(po)).find(r => r.key === "current").totTax;
};
const rowOf = (streams, po = {}) => {
  setStreams(streams);
  return g.runRothStrategies(baseP(po)).find(r => r.key === "current");
};

// Closing the second-order channel. A smaller tax bill leaves a bigger taxable pool, which pays
// more dividends, which are taxed — so on a household WITH a taxable sleeve the lifetime delta is
// NOT the raw FICA. Zeroing the sleeve and its yield isolates the FICA term so the invariant below
// can be hand-verified to the dollar. Group E then measures the second-order case deliberately
// rather than letting it contaminate the exact one.
const NO_SECOND_ORDER = { taxableInit: 0, taxYieldPct: 0 };

// ══ HAND-VERIFIED CONSTANTS ══
// $2,000/mo joint stream = $24,000/yr, far below the 2026 OASDI wage base, so the full rate applies:
//   OASDI   24,000 × 0.0620 = 1,488.00
//   Medicare 24,000 × 0.0145 =   348.00
//   total                    = 1,836.00   per year, per the two FICA sites' own expression
// Engine span is retireYr..horizonYr inclusive = 2027..2058 = 32 years (asserted in group C).
const STREAM_ANNUAL = 24000;
const FICA_YEAR = 1836;
const FICA_YEARS = 32;
const FICA_TOTAL = 58752;          // 32 × 1,836 — asserted, not pasted

// ═══ A · SETUP — the fixture really does carry a live stream ═══
// Without this group a future "tidy-up" could zero these streams and every check below would go
// green vacuously, which is precisely how the defect survived 2,934 checks.
console.log("\n  A — setup: the first stream-bearing fixtures");
{
  T("A-1: FICA arithmetic is the two sites' own expression, hand-computed",
    Math.round(STREAM_ANNUAL * 0.062) + Math.round(STREAM_ANNUAL * 0.0145) === FICA_YEAR,
    `${STREAM_ANNUAL} -> ${STREAM_ANNUAL * 0.062} + ${STREAM_ANNUAL * 0.0145}`);
  T("A-2: the stream sits far below the 2026 OASDI wage base, so the cap never binds",
    STREAM_ANNUAL < g.TAX_CONSTS().SS_WAGE_BASE, `${STREAM_ANNUAL} vs ${g.TAX_CONSTS().SS_WAGE_BASE}`);
  T("A-3: FICA_TOTAL is the product, not a pasted figure", FICA_YEARS * FICA_YEAR === FICA_TOTAL);

  setStreams(stream("rental"));
  T("A-4: the fixture is LIVE — a non-zero stream reaches the engine's own accessor",
    g.streamsAnnualAt(2030, { tax: "ordinary" }) === STREAM_ANNUAL,
    String(g.streamsAnnualAt(2030, { tax: "ordinary" })));
  T("A-5: getIncomeStreams sees exactly one stream", g.getIncomeStreams().length === 1);
}

// ═══ B · THE COMPLEMENT IDENTITY, EXECUTED WITH NON-ZERO READINGS ON BOTH SIDES ═══
// This replaces the mislabelled t10 §2E pin, which asserted that adding $12,000 to a taxed base
// changes the tax — something no release will ever falsify. A `0 === 0` version of this check is
// worse than none: it is how the false "otherOrd gap" claim survived into a shipped disclosure.
// So both sides are asserted non-zero BEFORE the identity is asserted.
console.log("\n  B — work / non-work complement, both sides non-zero");
{
  setStreams([
    { label: "job", kind: "work", owner: "joint", monthly: 1500, startYear: 2000, endYear: 9999, cola: false, tax: "ordinary" },
    { label: "rent", kind: "rental", owner: "joint", monthly: 2000, startYear: 2000, endYear: 9999, cola: false, tax: "ordinary" },
  ]);
  const all = g.streamsAnnualAt(2030, { tax: "ordinary" });
  const wrk = g.streamsAnnualAt(2030, { kind: "work", tax: "ordinary" });
  const oth = g.streamsAnnualAt(2030, { excludeKind: "work", tax: "ordinary" });
  T("B-1: the work side is NON-ZERO (the identity is not 0 === 0)", wrk > 0, String(wrk));
  T("B-2: the non-work side is NON-ZERO", oth > 0, String(oth));
  T("B-3: work side reads the job stream exactly", wrk === 18000, String(wrk));
  T("B-4: non-work side reads the rental stream exactly", oth === 24000, String(oth));
  T("B-5: the two halves partition the total", wrk + oth === all, `${wrk} + ${oth} vs ${all}`);
  T("B-6: total is both streams", all === 42000, String(all));
}

// ═══ C · EXTINCTION INVARIANT — a rental and a wage of equal size must differ by exactly FICA ═══
// The defect class this pins: any future change that lets non-work income back into `work`.
console.log("\n  C — extinction: equal rental and wage streams, second-order closed");
{
  const w1 = totTax(stream("work", 2000, 2030, 2030), NO_SECOND_ORDER);
  const r1 = totTax(stream("rental", 2000, 2030, 2030), NO_SECOND_ORDER);
  if (POST_FIX) {
    T("C-1: one stream-year — rental is cheaper than wage by EXACTLY one year of FICA",
      w1 - r1 === FICA_YEAR, `delta ${w1 - r1}, expected ${FICA_YEAR}`);
  } else {
    T("C-1 [PRE-FIX]: one stream-year — rental and wage are IDENTICAL (rental charged FICA)",
      w1 - r1 === 0, `delta ${w1 - r1}`);
  }

  const wF = totTax(stream("work"), NO_SECOND_ORDER);
  const rF = totTax(stream("rental"), NO_SECOND_ORDER);
  if (POST_FIX) {
    T("C-2: full span — delta is EXACTLY 32 years of FICA",
      wF - rF === FICA_TOTAL, `delta ${wF - rF}, expected ${FICA_TOTAL}`);
    T("C-3: the delta divides into whole stream-years at the hand-computed rate",
      (wF - rF) % FICA_YEAR === 0 && (wF - rF) / FICA_YEAR === FICA_YEARS);
  } else {
    T("C-2 [PRE-FIX]: full span — rental and wage are IDENTICAL",
      wF - rF === 0, `delta ${wF - rF}`);
    T("C-3 [PRE-FIX]: the defect is total, not partial — not one dollar of difference",
      wF === rF, `${wF} vs ${rF}`);
  }

  // Span bounds — these fix FICA_YEARS as a measured fact rather than an assumption.
  const dAt = (y) => totTax(stream("work", 2000, y, y), NO_SECOND_ORDER)
                   - totTax(stream("rental", 2000, y, y), NO_SECOND_ORDER);
  const inSpan = POST_FIX ? FICA_YEAR : 0;
  T("C-4: 2026 is BEFORE the engine's span — no FICA either way", dAt(2026) === 0, String(dAt(2026)));
  T("C-5: 2027 is the first modelled year", dAt(2027) === inSpan, String(dAt(2027)));
  T("C-6: 2058 is the last modelled year", dAt(2058) === inSpan, String(dAt(2058)));
  T("C-7: 2059 is past the horizon — no FICA either way", dAt(2059) === 0, String(dAt(2059)));
}

// ═══ D · EVERY NON-WORK KIND, INCLUDING THE UNTYPED DEFAULT ═══
// `streamsMonthlyAt` defaults a stream with no `kind` to "other", so an untyped stream is non-work
// and must NOT be charged FICA. A fix that special-cased only "rental" would pass C and fail here.
console.log("\n  D — annuity, royalty and untyped streams are non-work too");
{
  const wF = totTax(stream("work"), NO_SECOND_ORDER);
  const rF = totTax(stream("rental"), NO_SECOND_ORDER);
  const aF = totTax(stream("annuity"), NO_SECOND_ORDER);
  const oF = totTax(stream("other"), NO_SECOND_ORDER);
  const uF = totTax(stream(undefined), NO_SECOND_ORDER);   // no `kind` property at all
  T("D-1: annuity behaves as non-work", aF === rF, `${aF} vs ${rF}`);
  T("D-2: an explicit \"other\" kind behaves as non-work", oF === rF, `${oF} vs ${rF}`);
  T("D-3: an UNTYPED stream defaults to non-work", uF === rF, `${uF} vs ${rF}`);
  if (POST_FIX) {
    T("D-4: and all three are cheaper than the wage stream", aF < wF && oF < wF && uF < wF);
  } else {
    T("D-4 [PRE-FIX]: all three are charged FICA exactly as the wage stream is",
      aF === wF && oF === wF && uF === wF);
  }
}

// ═══ E · THE SECOND FICA SITE — the ACA sale sub-engine at _estSaleGain ═══
// The engine has TWO FICA sites, not one: `_estSaleGain` carries its own copy. A fix applied to
// only the main site leaves the ACA-bridge path defective — and that is exactly where income
// streams matter most, because the subsidy cliff is priced off MAGI.
//
// ⚠ READ THIS BEFORE EDITING. `_estSaleGain` is reached ONLY from the STAY UNDER ACA CLIFF
// strategy solver (`key: "acaCliff"`) — setting acaPremium/acaSize is NOT enough. The first
// version of this group set the ACA fields and then read the SLIDER row (`key: "current"`), which
// never enters that branch: it showed a large, real, entirely main-path delta and looked like
// coverage. Controls C2a and C4 — which corrupt the sale sub-engine alone — did not fire against
// it. That non-firing was the finding (§B2), and this is the repair. **Assert on `acaCliff`.**
//
// The discriminating field is `totConv`, not `totTax`: the cliff solver sizes each year's
// conversion against an estimated sale gain, and that estimate includes `ficaC`. Charging FICA on
// rental income inside the estimate therefore moves the CONVERSION the strategy chooses — a thing
// no other path in this suite can move.
console.log("\n  E — the ACA-bridge path (second FICA site, via the cliff solver)");
// v6.49 (the 2027 tax figures): a leg holding the 2027 tables (tables_v649.mjs) — E-3's and E-4's deltas are measured re-pins there.
const { holds2027: _h27_33, IRMAA_T: _IRT33 } = await import("./tables_v649.mjs");
const H27_33 = _h27_33(VER);
{
  const ACA = { taxableInit: 400000, taxYieldPct: 0, acaPremium: 1800, acaSize: 2, currentConv: 250000 };
  const row = (kind) => { setStreams(stream(kind)); return g.runRothStrategies(baseP(ACA)).find(r => r.key === "acaCliff"); };
  const w = row("work"), r = row("rental");
  T("E-1: the cliff strategy exists on this household (the branch is actually entered)",
    !!w && !!r && Number.isFinite(w.totConv));
  if (POST_FIX) {
    T("E-2: the cliff solver CONVERTS A DIFFERENT AMOUNT — only the sale sub-engine can do this",
      w.totConv !== r.totConv, `${w.totConv} vs ${r.totConv}`);
    T("E-3: conversions rise for the wage household, whose estimated bill is larger",
      w.totConv - r.totConv === (U630 ? (H27_33 ? 751 : 753) : ["v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? 738 : ["v597", "v598", "v599", "v600", "v601", "v602"].includes(VER) ? 739 : 738), `delta ${w.totConv - r.totConv}`);   // v5.97 (D-22): 739 MEASURED — Georgia's rate moves the cliff solver's estimate; v6.03 (D-30 batch 2): 738 MEASURED — Georgia's standard deduction moves it again
    T("E-4: lifetime tax on the cliff strategy falls for the non-work stream",
      w.totTax - r.totTax === (U630 ? (+VER.slice(1) >= 657 ? 60060 : H27_33 ? 60061 : 60062) : ["v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? 60035 : ["v597", "v598", "v599", "v600", "v601", "v602"].includes(VER) ? 60036 : 60041), `delta ${w.totTax - r.totTax}`);   // v5.97 (D-22): 60,036 MEASURED, as E-3; v6.03: 60,035 MEASURED
  } else {
    T("E-2 [PRE-FIX]: the cliff solver converts the SAME amount either way",
      w.totConv === r.totConv, `${w.totConv} vs ${r.totConv}`);
    T("E-3 [PRE-FIX]: the sale sub-engine charges rental income FICA exactly as it does wages",
      w.totConv === PIN.acaConv && r.totConv === PIN.acaConv, `${w.totConv} / ${r.totConv} vs pin ${PIN.acaConv}`);
    T("E-4 [PRE-FIX]: lifetime tax on the cliff strategy is identical",
      w.totTax === r.totTax, `${w.totTax} vs ${r.totTax}`);
  }
}

// ═══ F · SECOND-ORDER PIN — IRMAA AND NIIT DO MOVE, AND THE RELEASE MUST NOT CLAIM OTHERWISE ═══
// A smaller tax bill changes the funding draw, which changes the taxable pool, which changes later
// dividends, which changes MAGI — familiar from v5.38. On the household below the fix pushes MAGI
// ACROSS an IRMAA tier, so the surcharge RISES even though lifetime tax falls. Pinned so the
// movement is asserted rather than rediscovered, and so no release claims these fields are inert.
console.log("\n  F — second-order: IRMAA and NIIT move on a tier-crossing household");
{
  const IRM = { currentConv: 250000, taxableInit: 400000, taxYieldPct: 2.0 };
  // v6.30: at $10,000/mo this household no longer crosses a tier (the CPI-U-indexed tiers rise faster than its MAGI); at $14,000/mo it
  // crosses one — tier 3 → 4 for both spouses in one premium year. Found by a sweep of $8,000–$14,000 at the build, recorded here.
  const FM = U630 ? 14000 : 10000;
  const w = rowOf(stream("work", FM), IRM);
  const r = rowOf(stream("rental", FM), IRM);
  if (POST_FIX) {
    T("F-1: lifetime tax falls when the stream is non-work", r.totTax < w.totTax, `${r.totTax} vs ${w.totTax}`);
    T("F-2: IRMAA RISES — the surcharge is not inert, and not in the same direction as tax",
      U630 ? r.totIrmaa - w.totIrmaa > 0 : r.totIrmaa - w.totIrmaa === (["v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? 560 : 2300), `delta ${r.totIrmaa - w.totIrmaa}`);   // v6.03 (D-30 batch 2): 560 MEASURED — this household is in Georgia; its standard deduction lowers the state bill and so the funding draw and the pool (still a rise; the size of the move was measured, not derived)
    T("F-3: NIIT rises too", r.totNiit - w.totNiit === (U630 ? (+VER.slice(1) >= 657 ? 69 : 68) : ["v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? 50 : 48), `delta ${r.totNiit - w.totNiit}`);   // v6.03: 50 MEASURED, as F-2
    if (U630) {
      // v6.30: a surcharge is billed in its premium year's dollars, so a tier step is (per-person step × persons) × (1+i)^(py − 2026) —
      // no longer a multiple of $10. The move must be exactly one such step in one premium year (±$1 of rounding).
      const { planInflation } = await import("./units_v630.mjs");
      // v6.49: a premium year from 2027 bills from CMS's 2027 table, grown from 2027, on a leg that holds it (tables_v649.mjs).
      const i = planInflation(g.SCENARIOS()), d = r.totIrmaa - w.totIrmaa;
      const hit = []; for (let py = 2027; py <= 2060; py++) {
        const ty = H27_33 ? 2027 : 2026, SUR = _IRT33[ty].SUR;
        const steps = []; for (let t = 1; t < SUR.length; t++) for (let u = t; u < SUR.length; u++) steps.push(SUR[u] - SUR[t - 1]);
        for (const st of steps) for (const n of [1, 2])
          if (Math.abs(d - st * n * Math.pow(1 + i, py - ty)) <= 1) hit.push(`${n} x $${st} in ${py}`); }
      T("F-4 (v6.30 units): the mechanism is the taxable pool, so IRMAA moves in tiers — one whole tier step, billed in its premium year's dollars",
        hit.length > 0, `delta ${d}${hit.length ? " = " + hit.join(" or ") : ""}`);
    } else
    T("F-4: the mechanism is the taxable pool, so IRMAA moves in tiers, not smoothly",
      (r.totIrmaa - w.totIrmaa) % 10 === 0, String(r.totIrmaa - w.totIrmaa));
  } else {
    T("F-1 [PRE-FIX]: lifetime tax is identical", r.totTax === w.totTax, `${r.totTax} vs ${w.totTax}`);
    T("F-2 [PRE-FIX]: IRMAA is identical", r.totIrmaa === w.totIrmaa, `${r.totIrmaa} vs ${w.totIrmaa}`);
    T("F-3 [PRE-FIX]: NIIT is identical", r.totNiit === w.totNiit, `${r.totNiit} vs ${w.totNiit}`);
    T("F-4 [PRE-FIX]: the whole result set is indistinguishable by stream kind",
      r.estate === w.estate, `${r.estate} vs ${w.estate}`);
  }
}

// ═══ G · INERTNESS CONTROL — the fix must move NOTHING for a household without streams ═══
// Ungated on purpose: this figure is identical on both legs, and that is the claim. If a future
// change makes the two legs disagree here, the fix has stopped being surgical.
console.log("\n  G — a stream-free household is untouched by this release");
{
  const noStream = totTax([]);
  T("G-1: no streams — lifetime tax matches this build's pin",
    noStream === PIN.noStream, `${noStream} vs pin ${PIN.noStream}`);
  T("G-2: and it differs from every stream-bearing reading above (the fixtures are doing work)",
    noStream !== totTax(stream("work"), NO_SECOND_ORDER));
}

console.log(`\nt33 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
