# SCOPE — the ACA bridge fields say what to enter (F-38)

> ☑ **RETIRED — FULFILLED AT v6.54 (2026-12-20).** Built as decided (DF-1 to DF-3 (a)); §8 is the build record. Kept in the repo as the record of the decisions.

| Field | Value |
|---|---|
| Finding | UsabilityFlaws **F-38** (filed 2026-12-18, ops package of that date) |
| Built against | v6.53 — source `f6af99fa72e996679e35463c8da22ce5`, repo `af3fb46` |
| Kind | presentation (labels, help text, one notice, the Field Manual); no engine, no stored-plan change |
| Status | **RETIRED — FULFILLED AT v6.54** (2026-12-20). DF-1 to DF-3 all (a) (Steve, 2026-12-20, each as recommended). §8 the build record. |
| Target | v6.54 |

## §1 · Premise (re-read on v6.53 by parser, 2026-12-20)

F-38's premise holds on v6.53; the line numbers below are v6.53's.

**The fields.** My Data's *ACA BRIDGE (only if retiring before 65)* block (`MyDataEditor`) has two inputs and one paragraph:
- L15592 *"Benchmark silver premium $/month"* (placeholder *"0 = feature off"*), state `acaPremium`;
- L15593 *"Household size for FPL (0 = auto)"*, state `acaSize`;
- the paragraph after them: the benchmark is *"the second-lowest-cost silver plan for your household from healthcare.gov"*, *"Enter your
  GROSS premium here; keep your expense rows as what you actually pay"*, the field *"feeds the Roth tab's subsidy math only, so nothing
  double-counts"*, and *"in years where one spouse has reached Medicare, half the household premium is assumed — enter a blended figure if
  that misstates yours"*.

**What the model does with them** (`runRothStrategies`, the only engine that reads them):
- L5704 `acaPrem` is the household's monthly benchmark in today's dollars; L5707 grows it at the plan's inflation plus 2 points.
- L5710–5716 `acaHeads(yr, widowed)` counts the people retired and under 65 (0, 1 or 2; a widowed year counts the younger spouse).
- L6262 `benchY = acaBenchAt(yr) * (P.single ? 1 : acaH / 2)`: a couple's year with one person on the bridge prices **half** the entered
  figure. The same proration feeds the IRMAA strategy's estimate (L5990) and the cliff test (L6084).
- L5705 `acaSize = Math.max(1, Math.round(P.acaSize || (P.single ? 1 : 2)))`: the family size for the poverty line. 1 on a married plan is
  used as entered.

**So the figure the model wants from a couple is the two-person benchmark**, even when one of them will be on Medicare for the whole bridge,
and the household size is the people on the tax return: 26 U.S.C. §36B(d)(1), family size *"equal to the number of individuals for whom the
taxpayer is allowed a deduction under section 151"* — 2 on a joint return, plus dependents (read 2026-12-20, LII). Neither label says so.

**No double count.** No spending engine reads either field; the help text is right on that (a user's question that started F-38).

**Size and direction, by reading the code; not measured.** A couple entering the younger spouse's own premium has it halved again: the
benchmark, the subsidy and the subsidy a conversion forfeits are all understated, so bridge-year conversions look cheaper than they are
(optimistic). A married plan with size 1 moves the same income to a higher share of the poverty line; the direction depends on income and the
subsidy law scenario. The example enters $1,600 and 2 and is not affected.

## §2 · Census (by parser — `qa/tools/census.cjs` for `acaBridge`, `acaPremium`, `acaSize`, `acaHeads`; the Field Manual read as a string)

| Site | Reads | Changes under (a) |
|---|---|---|
| `MyDataEditor` L15592–15593, the paragraph after | the two labels and the help text | **yes** — the labels and the paragraph |
| `MyDataEditor` L14530–14531, `buildPortfolio` L14741 | the state and the save (`acaBridge: { premium, size }`) | no — the stored plan is unchanged |
| `runRothStrategies` L5704–5716, 5990, 6084, 6262 | the engine | no |
| `DangerCloseMain` L7892, L12069, L12219 | pass the fields to the engine | no |
| `DangerCloseMain` L12080 (`_acaPremSet`) | the Roth tab's notice when the field is 0 | no |
| Ask AI's context L3180–3182 | *"ACA bridge: benchmark premium $X/mo for a household of N"* | no (it states what was entered) |
| Field Manual, the Roth section: *"How to use it"* and *"What the model assumes"* | *"enter your household's benchmark silver premium"*; *"half the household premium is assumed"* | **yes** — the same words as the labels |
| Suites | `t106` W6e anchors the premium field by `/Benchmark silver premium/` | the new label keeps those words |

## §3 · The fix (DF-1 (a) as recommended)

- **The premium's label, by plan:** a couple's reads *"Benchmark silver premium for the two of you, $/month"*; a single's *"Benchmark silver
  premium $/month"*, as now.
- **The size's label:** *"People on your tax return (0 = auto)"*.
- **The paragraph, for a couple:** replace *"half the household premium is assumed — enter a blended figure if that misstates yours"* with:
  *"Enter the two-person figure even if one of you will be on Medicare during the bridge: in those years the model prices half of it. The
  household size is the people on your tax return — 2 for a joint return, more with dependents — whether or not one of you is on Medicare."*
  A single's paragraph drops the couple sentence.
- **A notice under the size field (DF-3 (a))** when a married plan enters 1: *"A married couple filing jointly is 2 people on the return (more
  with dependents). 1 prices the poverty line for one person."* The value is kept.
- **The Field Manual's two paragraphs** say the same: the two-person benchmark for a couple; the household size is the people on the return.
- **The four version sites** read v6.54. No METHODOLOGY section (a presentation release); METHODOLOGY's sentence at L710 is checked and, if it
  states the half rule as the user's instruction, its wording matches.

## §4 · Tests

- **New `t117` (both legs; the v6.53 leg pins the old labels as a dated known defect):**
  - §A by AST: the two labels in `MyDataEditor` (plan-aware premium label; the size label), the paragraph's sentences, the notice's
    condition (`!single` and a size of 1), and **extinction** — no *"blended figure"* and no *"Household size for FPL"* anywhere in the
    source, the Field Manual included.
  - §B rendered: My Data on the example (couple) shows the couple's labels and paragraph, no notice; with size 1, the notice; on a single plan,
    the single label, no couple sentence and no notice at size 1.
  - §C nothing else moved: every module-level declaration but the component, `MyDataEditor`, the Field Manual and the version strings
    identical to v6.53's; the Roth tab's text on the example identical to v6.53's (the engine untouched); a saved plan's `acaBridge` the same.
- **Re-gated as the run finds:** `t106` (the label is longer — the layout must still fit at 320 px), `t45`/`t47`/`t48` (phone layout,
  legibility) if My Data moves.
- **Controls** `qa/tools/controls_v654_aca.py`: each label back, the notice's condition inverted or dropped, the Field Manual's old sentence
  back.

## §5 · Out of scope

- **A per-person premium field (DF-1 (b))** — changes the stored plan and backups; a modelling release of its own.
- **The model's half rule** — a one-person benchmark is not exactly half a two-person one (premiums are rated by age); the rule is disclosed
  and stays.
- **Ask AI's context line** — it states what was entered.
- **Dependents' coverage, cost-sharing reductions, Alaska/Hawaii** — as now, not modelled (Field Manual).

## §6 · Decisions for Steve

- **DF-1 · The approach.** (a) Labels, help text and a notice, as §3 — no stored-plan change. (b) A per-person premium field — the model
  builds the household's benchmark from it; changes the stored plan and every backup. **Recommended: (a).**
- **DF-2 · The premium label on a single plan.** (a) Plan-aware: *"for the two of you"* on a couple's plan only. (b) One label for both
  (*"for everyone on the plan"*). **Recommended: (a).**
- **DF-3 · A married plan with household size 1.** (a) A notice under the field; the value is kept. (b) Read 1 as 2 on a married plan,
  silently. (c) Refuse to save. **Recommended: (a).** A married couple generally qualifies only on a joint return (26 U.S.C. §36B(c)(1)(C),
  *"Married couples must file joint return"*), so 1 is almost always a slip; but the app does not overrule an input silently, and a notice
  says why it is wrong without guessing what was meant.

## §7 · Record

- 2026-12-20: built as v6.54; retired (§8).
- 2026-12-20: decided — DF-1 to DF-3 all (a).
- 2026-12-20: scoped on v6.53 (this document).

## §8 · Build record (v6.54, 2026-12-20)

**Built against** v6.53 (source `f6af99fa72e996679e35463c8da22ce5`, repo `af3fb46`). §1's premise re-read on that source before any edit; it
held.

**8.1 Built, as decided.** The premium's label by plan (DF-2); the size's label; the help text's couple sentence on a couple's plan only; the
notice on a married plan with size 1, the value kept (DF-3); the Field Manual's two ACA paragraphs; the four version sites.

**8.2 Departures from §3.**
- **The notice's wording** is not §3's draft: *"A married couple can generally claim the premium tax credit only on a joint return, which
  counts 2 people (more with dependents). 1 prices the poverty line for one person."* — it gives the reason (§36B(c)(1)(C)), and
  *"generally"* because that rule has exceptions (§7703(b); Treas. Reg. 1.36B-2(b)(2)) this app does not model.
- **The notice shows only with the feature on** (a premium above 0) — the review: a married plan that never set the bridge has nothing to warn
  about.
- **The couple sentence names both halving cases** — *"in a year when only one of you is under 65 (or a survivor is)"* — and calls the field by
  its new label (*"People on your tax return is 2 for a joint return"*), as does the Field Manual (the review).
- **The Field Manual's "What the model assumes" sentence** names the change in place (*"from v6.54 My Data's labels ask a couple for the
  two-person figure; through v6.53 they said only “household”, and the help text suggested a blended figure"*) rather than in a §13 note — a
  presentation release, and the paragraph is where a reader of the half rule looks.
- **METHODOLOGY's ACA assumptions paragraph** is reworded, not rewritten (the review): *"half the two-person premium"*, the field by its new
  label, and a pointer to D-83. No modelling section — the model is unchanged.
- **§4's tests:** the rendered comparison of the Roth tab was not built; `t117` C-1 (every module-level declaration but `MyDataEditor` and the
  Field Manual identical to v6.53's, the engine included) and C-3 (`MyDataEditor` identical outside its ACA block, the save included) cover it
  at the source. The controls grew to thirteen (K1–K13), one per check family.

**8.3 Found at the build.** `t106` W6e still anchors the premium field by `/Benchmark silver premium/` (the new label keeps the words). Other
suites are as the full run reports (the CHANGELOG).

**8.4 Review.** An agent that had not seen the build read the diff, `t117`, the controls and the documents (read-only, no suite). Nothing
must-fix; the JSX, the copy against the engine and the legal claims were right. Taken: `t117` C-3 (C-1 could not see a change to the save,
which sits inside `MyDataEditor`); B-3 made to check that each value lands, with 1.4 and 1.5 pinning the notice's rounding to the save's;
METHODOLOGY's wording; the notice only with the feature on; the couple sentence naming both halving cases and the field's new label; the
extinction patterns case-insensitive and broader; four more controls (K10–K13); two quotes of the engine's line made exact. **Filed:**
MissingFeatures **D-83** — the comparator keeps the two-person family size in the years after a first death (optimistic; rare: the death must
fall in the bridge). Not changed here.

