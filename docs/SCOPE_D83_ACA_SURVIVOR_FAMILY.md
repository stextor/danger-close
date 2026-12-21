# SCOPE — the survivor's family size for the ACA poverty line (D-83)

> ☑ **RETIRED — FULFILLED AT v6.55 (2026-12-21).** Built as decided (DH-1 to DH-3 (a)); §9 is the build record. Kept in the repo as the record of the decisions.

| Field | Value |
|---|---|
| Finding | MissingFeatures **D-83** (filed at v6.54, 2026-12-20, from that build's review) |
| Built against | v6.54 — source `93e1e63cfceadeb92fc69760128ce74d`, repo `65d3f79` |
| Kind | modelling — one engine (`runRothStrategies`, the Roth tab's strategy comparator); METHODOLOGY section |
| Status | **RETIRED — FULFILLED AT v6.55** (2026-12-21). DH-1 to DH-3 all (a) (Steve, 2026-12-21, each as recommended). §9 the build record. |
| Target | v6.55 |

## §1 · Premise (re-read on v6.54 by parser, 2026-12-21)

D-83's premise holds; its **direction does not** (§3).

- `runRothStrategies` sets the family size for the poverty line once (L5705): `acaSize = Math.max(1, Math.round(P.acaSize || (P.single ? 1 :
  2)))`, and every ACA call in the projection reads it unchanged — the subsidy (L6024, L6278, L6286), the cliff (L6085) and the floor
  (L6291, twice).
- The death is modelled: `widowed = !P.single && yr >= P.deathYr1` (L5794) drops a Social Security check and moves the IRA, and
  `acaHeads(yr, widowed)` (L5710–5716) counts only the survivor (assumed the younger spouse) on the bridge, so the premium side already
  follows the death.
- **The engine's own comment says the size should follow it too** (L5795–5800): *"`widowed` still governs the DEATH EVENT — the survivor
  dropping to one Social Security check, the spousal rollover, and ACA household size."* The code does not do the last part.
- **Filing status:** the engine files jointly for the whole year of death and single from the next (`filingSingleA = yr > P.deathYr1`,
  L5801), citing IRS Pub. 501 — the survivor is treated as married for the year of death.
- **The law.** The family size is *"the number of individuals for whom the taxpayer is allowed a deduction under section 151"* (26 U.S.C.
  §36B(d)(1)): on the joint return for the year of death, both spouses; on the survivor's own return from the next year, the survivor and any
  dependents — one fewer than before.
- **Who it reaches:** a couple with the ACA bridge set whose first death comes before the year the younger spouse turns 64, so that at
  least one retired year after the death is on the bridge (*corrected at the build review: first written "before the younger spouse turns
  65", one year too wide*). Single plans and plans whose
  first death comes after the bridge are unaffected. `acaSubsidyAnnual` is called nowhere else (census: 7 hits, three in the Verify tab's
  fixed checks).

## §2 · Census (by parser — `qa/tools/census.cjs` for `acaSize`, `acaSubsidyAnnual`, `acaHeads`, `deathYr1`)

| Site | Reads | Changes |
|---|---|---|
| `runRothStrategies` L5705 | `acaSize`, the entered size | a by-year helper beside it |
| `_estSaleGain` L6024 | the subsidy in a sale's year | reads the helper |
| `run` L6085 | the cliff (`cliffMult × acaFplFor(yr, size)`) | reads the helper |
| `run` L6278, L6286 | the year's subsidy | read the helper |
| `run` L6291 (×2) | the floor and its share of the poverty line | read the helper |
| `DangerCloseMain` L7892, L12069, L12219 | pass `acaSize` and `deathYr1` to the engine | no |
| `buildVerificationChecks` L2625–2632 | fixed checks on `acaSubsidyAnnual` | no |
| My Data L15593–15595 (v6.54) | the size's label and the married-size-1 notice | no |

## §3 · Measured (a scratch copy of the v6.54 module, patched as §4 proposes; nothing shipped)

The plan: `t33`'s hand-built couple (spouse A born 1964, spouse B 1966, retiring 2027), an ACA benchmark of $1,800 a month, size 2, the
current subsidy law, and spouse A's death in 2027 — so spouse B is alone and under 65 in 2028–2030. Unchanged: every strategy with the
death in 2052.

| Strategy | Lifetime tax (v6.54 → patched) | Subsidy lost to conversions | Lifetime conversions |
|---|---|---|---|
| No conversions (the baseline) | — | — (its own subsidy 2028–2029: $10,316 + $11,355 → $9,424 + $10,553) | — |
| Fill 12% | $359,588 → $358,096 | $20,319 → $29,565 | unchanged |
| Fill 22% | $310,517 → $310,426 | $31,259 → $29,565 | unchanged |
| Fill 24% | $306,933 → $306,963 | $31,259 → $29,565 | unchanged |
| Stay under IRMAA | $302,131 → $302,097 | $31,259 → $29,565 | $1,194,560 → $1,195,112 |
| Your slider ($70K) | $323,774 → $323,336 | $27,545 → $29,565 | unchanged |
| Stay under the ACA cliff | $359,195 → $362,802 | $19,354 → $10,305 | $1,292,035 → $1,312,305 |

**The direction is mixed, not optimistic as D-83 said.** A one-person poverty line is lower, so the survivor's baseline subsidy is smaller
(the no-conversion row keeps $1,694 less over 2028–2029), and the cliff — 400% of that line — is lower. A strategy that kept part of its
subsidy at size 2 loses it at size 1 (Fill 12%: $9,246 more lost); a strategy that had already lost it all now loses less, because there was
less to lose (Fill 22%: $1,694 less); the ACA-cliff strategy converts less in the survivor's bridge years and more later ($3,607 more tax,
$9,049 less subsidy lost). Whether the comparator's ranking looks better or worse depends on the plan. D-83's *"optimistic"* came from the
review's reading of the code, which I filed without measuring; this measurement corrects it.

## §4 · The fix (DH-1 to DH-3 (a) as recommended)

- **One helper beside `acaSize`:** the family size in a year — the entered size through the year of death, and one fewer (at least 1) from
  the year after (DH-1 (a), DH-2 (a)). Single plans and years before the death are unchanged.
- **Every ACA call in the projection reads it** (§2's six sites).
- **The engine's comment** at L5795–5800 becomes true; it names the helper.
- **Disclosure (DH-3 (a)):** METHODOLOGY's ACA paragraph and a new section; the Field Manual's Roth *What the model assumes* paragraph and a
  §13 note. My Data's copy is unchanged — the field still asks for the people on the return today.
- **The four version sites** read v6.55.

## §5 · Tests

- **New `t118` (both legs; the v6.54 leg pins the defect as a dated known defect):**
  - §A by AST: the helper's text; **extinction** — no call of `acaSubsidyAnnual`, `acaFplFor` or `acaBelowFloor` inside `runRothStrategies`
    passes the bare `acaSize` (aliases and wrappers included); the comment.
  - §B the engine on §3's plan: the survivor's years (2028–2030) read size 1 — each year's baseline subsidy equals `acaSubsidyAnnual` at size
    1 for that year's MAGI and benchmark, and the death year (2027) reads size 2; with the size entered as 3, size 2 after the death; the
    same plan with the death in 2052, a single plan and the example identical to v6.54 in every field of every strategy.
  - §C nothing else moved: every module-level declaration but `runRothStrategies`, the component's version strings and the Field Manual
    identical to v6.54's.
- **Re-gated as the run finds:** `t33` (its ACA fixtures' death is 2052, so none expected).
- **Controls** `qa/tools/controls_v655_aca_survivor.py`.

## §6 · Out of scope

- **The premium in the year of death.** `acaHeads` counts only the survivor from the death year (`widowed`, `yr >= deathYr1`), while the
  family size stays 2 that year (the joint return). Both follow the law as modelled: coverage ends at death, the return is joint.
- **A qualifying surviving spouse with a dependent child** — the size rule (one fewer) covers the family; the filing status is the engine's,
  unchanged.
- **Which spouse dies first** — the engine's assumption (the survivor is the younger, for the bridge) is unchanged.

## §7 · Decisions for Steve

- **DH-1 · The survivor's family size.** (a) The entered size less one, at least 1 — the survivor plus any dependents. (b) Always 1. (c)
  No change; disclose it. **Recommended: (a).**
- **DH-2 · From which year.** (a) The year after the death — the engine already files jointly for the year of death, as the law allows.
  (b) The year of death. **Recommended: (a).**
- **DH-3 · Where to say it.** (a) METHODOLOGY and the Field Manual's Roth section and §13; My Data unchanged. (b) Also a line in My Data's
  ACA help text. **Recommended: (a)** — the field asks what to enter today; the rule is the model's.

## §8 · Record

- 2026-12-21: built as v6.55; retired (§9 below).
- 2026-12-21: decided — DH-1 to DH-3 all (a).
- 2026-12-21: scoped on v6.54 (this document). The measurement in §3 corrects D-83's filed direction.

## §9 · Build record (v6.55, 2026-12-21)

*(Numbered §9 because §8 above is the record list.)*

**Built against** v6.54 (source `93e1e63cfceadeb92fc69760128ce74d`, repo `65d3f79`). §1's premise re-read on that source before any edit; it
held.

**9.1 Built, as decided.** `acaFamilyAt(yr)` beside `acaSize`; all six ACA calls in the projection read it; the engine's comment; METHODOLOGY's
new section and its ACA paragraph; the Field Manual's Roth sentence and a §13 note; the four version sites. §3's measured figures reproduce on
the built source to the dollar (`t118` C-2).

**9.2 Departures from §4–§5.**
- **§5's absolute check** (each survivor-year subsidy equal to `acaSubsidyAnnual` at size 1 for that year's MAGI) is relational in `t118`: the
  no-conversion row cannot depend on the size except through the subsidy it shows, so an entered 2 must read as an entered 1 in the survivor's
  years (B-2), and the 2030 floor share must move by the ratio of the two lines (B-3). The review did the absolute check by hand — inverting
  v6.54's size-2 subsidy to the MAGI ($34,172 in 2028, $31,004 in 2029) and re-evaluating at size 1 — and matched the engine ($9,424, $10,553).
- **The example** is not run in `t118`: its first death is 2044, after the bridge; C-1 holds a death after the bridge and a death in the
  year the younger spouse turns 64 identical to v6.54's.

**9.3 Review.** An agent that had not seen the build read the diff, `t118`, the controls and the documents, and re-computed §3 with both
modules (read-only, no suite). Nothing must-fix; the helper, the six sites, the single-plan guard, the law and B-0's premise (general, not just
this plan) were right. Taken: the reach corrected (§1; the Field Manual, METHODOLOGY), with C-1's death in the year the younger spouse turns
64 and C-5 (a death in 2029 moves only 2030); the best cell's change and the sub-floor year's share of the movement in METHODOLOGY (C-6
pins the best cell); A-5 (the entered size named only at its declaration and in the helper; the ACA functions only called); two more
controls (K10, K11); *"a smaller poverty line"* in §13; the conversion solver's estimate named; the qualifying surviving spouse disclosed;
`t118`'s labels. Recorded: `acaHeads` assumes the younger spouse survives though `P.survivor` is passed (pre-existing, disclosed); B-5 is
weak and says so.

