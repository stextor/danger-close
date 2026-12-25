# SCOPE — the Roth tab spends no money (D-68), and its ranked grid can be out of date (D-90)

> ☑ **RETIRED — FULFILLED AT v6.61 (2026-12-25).** Built as decided (EA-1 to EA-4 (a)); §8 is the build record, and corrects three figures. Kept in the repo as the record of the decisions.

| | |
|---|---|
| Status | **RETIRED — FULFILLED AT v6.61** (2026-12-25). EA-1 to EA-4 (a) (Steve, 2026-12-25, each as recommended). The build record is §8 |
| Items | MissingFeatures **D-68**; **D-90** (new, found while scoping) |
| Written against | v6.60, source `cf28dccbe385009a3ee8ebb0ebbab5d0`, built `26e9f5ac0ac8618d1940f79f3870fd27`, repo `6175966` |
| Date | 2026-12-25 |
| Release | v6.61, once decided |
| Kind | **Changes figures** on the Roth tab only, the example's included |

## §1 · What is wrong

**D-68 · the strategy comparison never takes the household's spending out of its accounts.** `runRothStrategies` taxes the Traditional money the plan spends, but leaves that money
invested. It ignores what is spent from after-tax and Roth money altogether. So every strategy keeps growing money that is gone.

**The filing understated this.** D-68 is filed "Low–Med; mostly conservative". That is true of the tab's tax figures, which run high. It is not true of the **estate** figure, which is the
one the tab ranks by. That runs far too high, which is optimistic, and nothing in the app says so: the tab's note and the Field Manual mention only the tax and the Traditional balance.

- On the example at $70,000 a year the tab shows an estate of **$2.60M**. With spending taken out it is **$1.40M**.
- Across 42 test cases today's estate is **1.9 times** too high at the median (1.2 to 9.7 times).
- With the example's monthly spending raised by half, 14 of the 25 grid cells run out of money. The tab shows a best cell of $2.48M and no warning.

**D-90 · the ranked grid can be worked out with the wrong settings.** Confirmed on the built v6.60 page:

- **On first view.** The grid is computed before the page applies the chosen scenario, so it uses another scenario's inflation. The example opens with the slider's card reading
  *"rank #1 of 25"* and *"−$105K vs #1"* together. Its true rank is #11. Moving the slider corrects it.
- **The subsidy-law switch.** Switching to the extended ACA subsidies updates the slider's card and leaves the 25 ranked cells on the old law until the slider moves.
- **The Social Security cut switch** has the same cause in the source (it is not among the things that trigger a recalculation). Read, not driven on the page.

**A sentence on the tab is false.** It says the 25 ranked cells do not depend on the slider. They have since v5.84, because the slider sets the spending draws every cell is taxed on.
The grid's winner changes with the slider in 16 of 42 cases.

## §2 · The fix, and why the earlier attempt failed

At v5.84 taking the spending out was built and withdrawn. One spending path, the slider's, was forced on all strategies, and that choice decided the winner.

It is avoidable. What the household **needs** from its accounts each year (spending less Social Security, pension and other income) is the same for every strategy. Only the accounts it comes
from differ, and the engine knows each strategy's own balances. So each strategy can pay for its own spending, year by year:

1. the year's required distribution first; only what is left over goes to the after-tax account (today all of it does);
2. then after-tax money, with the gain on what is sold;
3. then Traditional and Roth in proportion to what is left, as the Withdrawal tab does.

This also removes D-68's second cause, dividends on an account that is never spent, and it makes the ranked cells independent of the slider, so the false sentence becomes true.

## §3 · Measured

A scratch copy of v6.60 with switches, session-only, never committed. Checks on it:

- switches off, it matches v6.60 on 264 of 264 runs;
- its yearly need equals the Withdrawal tab's on 1,060 of 1,060 years;
- its books balance on 26,494 of 26,500 strategy-years. The other six are ACA premium savings, which the engine already credits;
- STAY UNDER IRMAA stays under its target in all 1,168 conversion years.

The cases are 22 households under BASE and BULL-LEANING. One household runs out of money in every strategy and is left out of the ranking counts, which leaves 42.

### The example, BULL-LEANING, $70,000 slider, today's dollars

| Strategy | Estate | Lifetime tax + IRMAA |
|---|---|---|
| No conversions | $2,538K → $1,343K | $252K → $194K |
| **Fill 12%** (best, before and after) | $2,608K → **$1,412K** | $246K → $195K |
| Fill 22% | $2,554K → $1,320K | $328K → $285K |
| Fill 24% | $2,468K → $1,226K | $374K → $342K |
| Stay under IRMAA | $2,586K → $1,350K | $310K → $267K |
| Your slider, $70K | $2,601K → $1,398K | $246K → $198K |
| Stay under ACA cliff | $2,460K → $1,224K | $392K → $350K |

### Does the ranking change?

| | Result |
|---|---|
| Seven-strategy table, best estate | same winner in **32 of 42**. Where it differs, today's pick costs about $6K or less, except one household ($57–60K) |
| 25-cell grid, best estate | same winner in only **4 of 42**, but today's pick costs a median of $6K and at most $17K |
| The example's grid | best cell $130K a year → **Fill 12%**. $130K falls to #7, $11K behind on $1.4M. The $70K slider goes from #11 to #8 |
| Gain from the best cell over not converting (example) | $83K → $69K |
| Break-even year | unchanged in 82 of 88 cases |

**The grid's order was always close.** With spending in, a median of 7 of the 25 cells sit within 1% of the best. Expect the winner to change for most users, by little money.

### Do the tab's taxes now agree with the Taxes and IRMAA tabs?

| Slider strategy, lifetime tax + IRMAA against those tabs (126 cases) | Median | Range | Above them |
|---|---|---|---|
| Today | +21.3% | −2.1% to +99.6% | 124 |
| With spending | **−1.6%** | −10.8% to +12.2% | 45 |

They will not match exactly. This engine pays its tax out of the accounts and grows everything at 4.5%; the Withdrawal tab, which feeds the others, does neither. I have not split the rest further.

### How much does the withdrawal order matter?

| Instead of the order in §2 | Same grid winner | Most the §2 pick would cost |
|---|---|---|
| Spend all Traditional before any Roth | 29 of 42 | $31K |
| Spend all Roth before any Traditional | 32 of 42 | $9K |
| Pay a tax bill the after-tax account can't cover from Traditional, not Roth | 28 of 42 | $14K |
| End both spouses' conversions in the household's last year (EA-3) | 35 of 42 | $3K |

## §4 · Sites

| Site | Change |
|---|---|
| `runRothStrategies` | takes a yearly spending series; draws it from each strategy's own balances; only the unspent part of a required distribution reaches the after-tax account; records the year money runs out. **Without the series it is v6.60's to the bit**, so suites that build their own plan keep their figures |
| Its three callers (the grid, the table, the grid's slider row) | pass the spending series in place of `ordDrawByYr` |
| The grid's `useMemo` (D-90) | computed after the scenario, subsidy law and Social Security cut are in force, and again when any of them changes |
| The table and grid | a strategy that runs out says so (EA-2) |
| Copy that becomes false | the comparison's note, the two "fixed amounts" lines (true again; reworded), the Field Manual's Roth section and its *"do not yet take those draws out"* line, METHODOLOGY's v5.84 item 4 and D-68 passages |

No other tab reads this engine. The Withdrawal, Taxes and IRMAA tabs, the Monte Carlo, Backtest and What Breaks do not move.

## §5 · Tests the release ships with

- A new suite, `t124`, both legs, the v6.60 leg pinning the defects.
- **By hand, to the dollar:** two years of one strategy (after-tax money running out part-way; a required distribution covering part of the need).
- **EXTINCTION:** more spending never raises any strategy's estate; no strategy's figures depend on the slider except the slider's own; each year's books balance.
- The yearly need equals the Withdrawal tab's, on every household.
- Bit-identity to v6.60 without the spending series; every other tab's figures bit-identical.
- D-90 on the built page: first view, a scenario change, the subsidy switch and the Social Security cut each give the same grid as a fresh calculation.
- `t49` (all callers pass the draw) and the suites that read the rendered table are re-pinned per leg, never loosened. Negative controls and an independent review before the final run.

## §6 · Decisions (Steve, 2026-12-25: EA-1 to EA-4 (a), each as recommended)

**EA-1 · Take each strategy's own spending out of its accounts.**
- **(a) Recommended.** Yes, in the order of §2. The estate figure falls by about half for most plans. It is the figure the tab ranks by, and it is wrong today in the flattering direction.
- (b) Leave the figures and say on the tab that the estate ignores spending. Quick, but the tab would still show $2.48M for a plan that runs out of money.

**EA-2 · A strategy that runs out of money.** Its estate is $0, so without a rule several strategies tie and the first in the list "wins".
- **(a) Recommended.** Show *"runs out in 2051"* in place of the estate, and rank those strategies below every one that lasts, the one with the least unpaid spending first.
- (b) Show $0 and leave the ties.

**EA-3 · When each spouse's conversions end.** The Roth tab ends them the year before each spouse's own required distributions. The Taxes, IRMAA and Withdrawal tabs use one year for the couple,
the later one. The law allows either.
- **(a) Recommended.** Leave it, and say so in the Field Manual. The tab's own ladder table already works per spouse, and the choice moves the winner by $3K at most.
- (b) Change the comparison to the couple's year. It would then disagree with the ladder table above it.

**EA-4 · The out-of-date grid (D-90).**
- **(a) Recommended.** Fix it here. It is the same code, and a user on the default scenario can see a wrong rank on opening the app, as the example does.
- (b) File it for its own release.

## §7 · Out of scope

- Which account pays a tax bill the after-tax account cannot cover (Roth first, disclosed today). §3 gives its effect.
- A growth rate that follows the scenario; this engine stays at 4.5%.
- Income above spending is not saved, as on the Withdrawal tab.
- **D-88**, **D-89**, and the January state-tax re-check.

## §8 · Build record

**8.1 Built as decided.**

**8.2 Corrected: three figures above came from a scratch copy with two faults.**
- *A lost ACA subsidy vanished* once spending had emptied the after-tax account, which flattered converting. Fixed, the example's strategies that convert end $9,000 to $24,000 lower: Fill 12% **$1,400K**, not
  $1,412K; the $70,000 slider **$1,385K**, not $1,398K. Converting's gain over not converting is **$56K**, not $69K.
- The seven-strategy table keeps its winner in **31 of 42** cases, not 32.
- *Money already spent could pay tax too.* With monthly spending half as high again, **18** of the 25 cells run out, not 14.

The other findings of §3 hold: the grid's winner is the same in 4 of 42, and today's pick costs $6,500 at the median and $17,400 at most.

**8.3 Found by the build review and fixed here.** A plan whose income covers its spending and its tax was told it runs out once its accounts were empty. A required distribution already spent could pay the tax as well, and a
conversion that had to pay its own tax was credited to the Roth in full. The first draft said the spending order was the Withdrawal tab's; that tab's is finer. A Field Manual passage said the best amount is always in the
middle, which is not so for the lowest-tax goal.

**8.4 Filed, not built.** **D-91:** income above spending is not saved, and its tax still comes from the accounts while they last (conservative).
