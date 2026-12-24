# SCOPE — whole-number ages and years at load, and a large expense before retirement (D-80, D-85, D-74)

> ☑ **RETIRED — FULFILLED AT v6.58 (2026-12-23).** Built as decided (DW-1 to DW-3 (a)); §7 is the build record. Kept in the repo as the record of the decisions.

| Field | Value |
|---|---|
| Findings | MissingFeatures **D-80** (filed at v6.50), **D-74** (filed at v6.43), and **D-85** (new, found by this scope, 2026-12-23; its row is added in the release's package) |
| Measured against | v6.57 — source `0f3719b12dfd4d9e7f52a4398a0b1709`, repo `ff9a491` |
| Kind | D-80 and D-85: the loader and the guided setup. D-74: one engine (`computeWithdrawalPlan`), four lines. METHODOLOGY section |
| Status | **RETIRED — FULFILLED AT v6.58** (2026-12-23). DW-1 to DW-3 all (a) (Steve, 2026-12-23, each as recommended). §7 the build record |
| Target | v6.58 |

## §1 · Premises, checked on v6.57 (parser, the engines, and the rendered app)

### D-80 · a Social Security claim age stored as text or with a fraction — holds, and is wider than filed

- `buildPlanTimeline` takes `plannedAge` as stored (L955–956) and `ssClaimDate` adds it to the birth year (L914). `"65"` gives the year `"196465"`; 65.4
  gives 2029.4. The loader's check (`_clampField`, L4823) limits the range but leaves text and fractions alone.
- **The filing said the guided setup saves a whole number. It does not.** Its claim age is a typed number box and `build()` stores `Number(ssAgeA)`
  (L5269–5271), so 65.4 typed there is stored. My Data is safe: its claim age is a list of whole ages (L15568, L15577).
  *(Read in the source; the attempt to drive the guided setup in the test page did not get through its steps. The build must drive it.)*
- **The guided setup's benefit table is wrong for such an age too:** `genSSTable` has no factor for 65.4 or 72 and uses 1, so the amount is taken as the
  full-retirement-age benefit. An emptied claim-age box stores 0, which the timeline reads as 67 for the first person and **63** for the spouse, with the
  whole amount entered.
- **Direction:** text is very pessimistic (the benefit is never paid; the spouse's check only steps up at the first death). A fraction is mildly
  pessimistic (up to a year's benefit lost).

### D-85 (new) · a retirement year with a fraction is accepted, and flatters the plan

- **My Data's two retirement-year boxes are free-typed** (L15196–15197) and `buildPortfolio` stores `Number(retireYr)` (L14699–14700). The guided setup does
  the same (L5257). The loader limits the range only, so "2029.5" for a mid-year retirement passes.
- **Confirmed in the rendered app:** 2029.5 typed in My Data and saved is stored as 2029.5 with no notice, and the Withdrawal tab prints 2029.5, 2030.5, 2031.5…
- The engines then run on years that never equal a whole year. The first year's spending on the example falls from $136,947 to $107,768, because a
  one-time expense or a benefit's first partial year is matched by whole year.
- **Direction: optimistic.** The example ends $335,000 higher than at 2029.
- `retireYearB` at 2031.5 gives the figures of 2032: also the optimistic side. A life expectancy of 90.5 gives 90's figures: left alone. *(Corrected at
  the build review: that is the second spouse to die. 80.5 for the first gives 81's Withdrawal plan, slightly pessimistic; still left alone, disclosed.)*

### D-74 · a one-time expense before retirement larger than after-tax money and holdings — holds as filed

- `computeWithdrawalPlan` charges such a row to the gain-bearing after-tax money, then the buckets (L6846–6853), then the buckets again with the planned
  contributions in (L6889–6892). Whatever is left is dropped. The IRA, annuity, HSA and Roth money under Other accounts is never touched.
- `retireStartTodayParts` (What Breaks, Backtest) charges the whole household. The three agree to the dollar until the row exceeds the first two pots.
- **Direction: optimistic, in the Withdrawal tab and whatever reads its draws** (the Taxes, IRMAA and Roth tabs and the Monte Carlo's tax).

## §2 · Measured (v6.57)

**D-80 and D-85**, the example household, base scenario; the end balance is the Withdrawal plan's last year. The two blocks use different conversion
settings ($0 and $70,000), so compare within a block only.

| Stored | What the timeline does | End balance |
|---|---|---|
| First person's claim age 65 | paid from January 2029 | $2,284,792 |
| `"65"` (text) | claim year "196465": never paid | **$304,477** |
| 65.4 or 65.6 | paid from January 2030, a year late | lifetime Social Security −$42,945 |
| | | |
| Retirement year 2029 | | $2,067,608 |
| 2029.5 | years 2029.5 to 2052.5 | **$2,403,038** |
| 2030 | | $2,325,393 |

2029.5 reads better than either whole year beside it.

**D-74**, a household of $1,050,000: $100,000 of holdings, a $900,000 IRA and $50,000 of brokerage under Other accounts, no contributions, one expense in March
2028. Opening money in today's dollars:

| Expense | Withdrawal tab now | What Breaks and Backtest | Withdrawal tab, prototype | Runs out: now → prototype |
|---|---|---|---|---|
| $140,000 | $910,000 | $910,000 | $910,000 | 2053 → 2053 |
| $160,000 | **$900,000** | $890,000 | $890,000 | 2053 → 2053 |
| $300,000 | **$900,000** | $750,000 | $750,000 | 2053 → 2047 |
| $1,000,000 | **$900,000** | $50,000 | $50,000 | 2053 → 2029 |

The prototype (a scratch copy, not in the repo) is DW-3 (a). It agreed with What Breaks to the dollar with and without contributions, and left the schedule
bit-identical in every case where the first two pots cover the expense.

## §3 · What would change

| Site | Change |
|---|---|
| `_clampField` (L4823) | an option to store a whole number, used for the two claim ages and the two retirement years; `retireYearB`, not checked today, joins with the same range. Text that is a number becomes one. A changed value is listed in the existing notice |
| The notice (L15247) | its lead says "outside the range"; it must also cover "not a whole number" |
| `GuidedWizard.build` (L5257, L5269–5271) | claim age and retirement year made whole and in range **before** the benefit table is built; an empty claim-age box saves 67, the value the box opens with |
| `computeWithdrawalPlan` (L6889–6892) | what the buckets cannot cover comes off the Other-accounts pool |
| Income tab event list (L9471–9472) | its fallback claim age for the spouse says 67 where the timeline uses 63 (display only; D-80's neighbour): reads the timeline's age |
| Copy | the Withdrawal tab's sentence (`data-dc-spend-source`), the Field Manual's v6.43 sentence *"is still not charged"*, METHODOLOGY's *"Still not charged, stated"* and its v6.50 D-80 paragraph, a new §13 note and METHODOLOGY section |

**Not moved:** every plan with whole ages and years whose early expenses fit in the first two pots, bit for bit. The example is one.

## §4 · Tests

New suite `t121`, both legs; the v6.57 leg pins the three defects.
- **Loader:** `"65"`, `" 65"`, 65.4, 65.5, 65.6, 61.5 and 70.4 for each person, and fractional years, against whole-number twins: every engine equal. Whole
  values untouched and unannounced.
- **The real pages:** the guided setup driven with 65.4, 72 and an empty box; My Data with 2029.5; the notice's text.
- **EXTINCTION:** after any load, the timeline's claim years, claim ages and retirement years are whole numbers — on every fixture household and on a set of
  damaged ones.
- **D-74:** hand cases to the cent for each account type; the opening equals What Breaks' on a grid of expenses from $0 past the household; the ordinary and
  RMD parts shrink with the pool; the schedule bit-identical where the first two pots cover it.
- **Re-gated:** `t98` C-6 and `t107` (Field Manual and METHODOLOGY pins), `t38` (the notice), `t113` (D-80's text).
- Controls for each, `qa/tools/controls_v658_*.py`; the full suite from the packaged copies.

## §5 · Decisions for Steve

**DW-1 · A claim age with a fraction becomes…**
- **(a) the nearest whole age (recommended).** The Social Security tab already reads it this way, so the tabs would agree. The benefit amount stays as entered.
- (b) the next whole age up. Always later, so slightly more cautious, but it disagrees with the Social Security tab.

**DW-2 · A retirement year with a fraction (D-85)…**
- **(a) fix it here, rounding down, with a notice (recommended).** 2029.5 becomes 2029. The app retires people on 1 January, so the earlier year is the cautious
  one. It is the same check as D-80's.
- (b) fix it here, rounding to the nearest year (2029.5 becomes 2030): the optimistic reading.
- (c) file it for a later release. The optimistic error stays live.

**DW-3 · The part of a large expense the first two pots cannot cover (D-74) comes from…**
- **(a) all the remaining Other-accounts money, in proportion, with no tax on it (recommended).** The app already treats the holdings this way for these
  expenses, and it matches What Breaks and Backtest to the dollar. The missing tax is optimistic; it is stated today for the holdings and would be stated here.
- (b) the same, with an estimated tax added. More realistic on this slice, but it would tax an IRA under Other accounts and not one in the holdings, and the
  three tabs would disagree again.
- (c) leave it, disclosed as now.

## §6 · Out of scope

- Tax on any money taken before retirement (the model does not project working years).
- The Roth, Taxes and IRMAA engines' own balances, which do not subtract early expenses (they read the Withdrawal plan's draws).
- Part-year retirement: the model retires on 1 January.
- Fractional life expectancies, and other numbers stored as text: benefit, pension, household and retirement-year text gave the same Withdrawal-plan and tax
  figures as numbers. The Monte Carlo was not checked for these.

## §7 · Build record

**7.1 Built as decided.** The loader check takes a rounding rule; the guided setup rounds before it prices the benefit; the Withdrawal engine charges the rest of a
large row to the Other-accounts pool. The guided setup, driven in the test page, did store 65.4 on v6.57, as §1 read it.

**7.2 Beyond §3, found by the build review and fixed here.** My Data worked out new rows, the contribution line and the Ask AI context from the typed year, so
2031.5 reached the saved Ask AI context though the plan held 2031. They now read the whole year. An emptied retirement year in the guided setup is the year the
box opens with (it loaded as 1950). Two more sentences on the Withdrawal tab and in the Field Manual named only the first two pots.

**7.3 Corrected.** §1 called a fractional life expectancy harmless; for the first spouse to die, 80.5 gives 81's Withdrawal plan. Left alone, disclosed.

**7.4 Filed, not built:** D-86 (a one-time expense dated with a fractional year is never charged), D-87 (a plan with no holdings opens the Withdrawal tab at $0),
D-88 (other typed years).
