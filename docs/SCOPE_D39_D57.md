# SCOPE — home-move cash and other income on the tabs that leave them out (D-39, D-57)

> ☑ **RETIRED — FULFILLED AT v6.60 (2026-12-24).** Built as decided (DY-1 to DY-4 (a)); §7 is the build record. Kept in the repo as the record of the decisions.

| | |
|---|---|
| Status | **RETIRED — FULFILLED AT v6.60** (2026-12-24). DY-1 to DY-4 (a) (Steve, 2026-12-24, each as recommended). The build record is §7 |
| Items | MissingFeatures **D-39**, **D-57** |
| Written against | v6.59, source `6f42f9a199a932eaac7d144dfb93b18d`, built `d123a50da148f1df122f55457eceeddd`, repo `7efd333` |
| Date | 2026-12-24 |
| Release | v6.60, once decided |
| Kind | **Changes figures**, the example's included |

## §1 · What is wrong, checked in the source

**D-39 · the cash from a home move.** My Data's *Cash from your home move at retirement* reaches only the two Monte Carlo engines. A parser census finds
`homeMoveCash()` read by `runMonteCarlo` and `runExtendedMC` (twice each) and by no other engine. So:

- the **Withdrawal** schedule opens without it, and draws the retirement accounts sooner (or, for a negative figure, later) than it would;
- the **Taxes, IRMAA and Roth** tabs take those draws from the Withdrawal engine, so their tax is figured without it;
- the **Monte Carlo** holds the cash but pays a tax worked out as if it were not there. *The filing did not say this;*
- **Backtest and What Breaks** start without it (recorded under D-57 at v6.29).

**D-57 · rental, job, annuity and other income.** Backtest and What Breaks count Social Security and the pension only. What Breaks still pays the **tax** on the other income,
because its tax is the Monte Carlo's. Such a plan is therefore worse off on that tab for having the income.

**The filing understated D-57.** It is filed "Low". On a plan with 60% of the example's money and $1,500 a month of rent, What Breaks says the plan **runs out of money**, while
the Withdrawal tab ends the same plan with $1,348,000.

**Found while scoping · the crash question in What Breaks.** A later-retiring spouse's contributions after the first retirement are added in the tab's main projection (v6.44, D-71)
but not in the separate loop that answers "How many crash years?". With spouse B working to 2036 and saving $2,000 a month, the answer is 1 year; counted, it is 2.

## §2 · Measured

Prototype against v6.59. Example household, BASE, $70,000 conversions, 2% yield. "0.6×" is every account at 60%. The Monte Carlo column is the share of 3,000 seeded 30-year
paths ending above $500,000. The dividend question (DY-2) is **not** in these figures.

### Home-move cash

| Plan | Withdrawal: ends with | Lifetime tax | What Breaks: spending limit | shock absorbed | Backtest: median end | Monte Carlo |
|---|---|---|---|---|---|---|
| **Example, +$130,000** | $2,068K → **$2,412K** | $200K → $195K | 1.30× → 1.35× | $700K → $800K | $3,819K → $4,252K | 86.6% → 86.6% |
| +$400,000 | $2,068K → $3,104K | $200K → $198K | 1.30× → 1.45× | $700K → $1,100K | $3,819K → $5,148K | 92.9% → 92.7% |
| −$105,000 | $2,068K → $1,817K | $200K → $201K | 1.30× → 1.25× | $700K → $550K | $3,819K → $3,472K | 73.6% → 73.4% |
| 0.6×, +$130,000 | $299K → $609K | $124K → $115K | 1.00× → 1.05× | $0 → $150K | $1,438K → $1,938K | 19.4% → 21.0% |
| 0.6×, −$105,000 | $299K → $64K | $124K → $126K | survives → **runs out** | $0 → none | $1,438K → $1,088K; survival 100% → 96% | 1.1% → 1.1% |
| No move ($0) | unchanged | unchanged | unchanged | unchanged | unchanged | unchanged |

The first retirement year's tax on the example falls from $20,345 to $13,727, because spending comes from the cash and not from pre-tax accounts.

### Other income (no home move; the Withdrawal, tax and Monte Carlo figures already count it and do not move)

| Plan | What Breaks: spending limit | shock absorbed | lowest real return survived | crash years | Backtest: median end |
|---|---|---|---|---|---|
| Rent, $1,500/mo with COLA, for life | 1.25× → **1.45×** | $600K → $1,050K | −2.2% → −5.7% | 1 → 3 | $3,819K → $4,800K |
| Job, $2,500/mo, 2029–2033 | 1.25× → 1.35× | $650K → $800K | −2.7% → −3.2% | 1 → 2 | $3,819K → $4,293K |
| Annuity, $1,000/mo, no COLA | 1.25× → 1.35× | $650K → $850K | −2.7% → −4.2% | 1 → 2 | $3,819K → $4,322K |
| 0.6× with the rent | **runs out** → 1.15× | none → $400K | none → −3.2% | none → 2 | $1,438K → $2,419K |

**Direction.** Counting income moves both tabs the **better** way. Counting home-move cash moves with its sign. Both follow the user's own entries.

## §3 · Sites

| Site | Change |
|---|---|
| `computeWithdrawalPlan` | the cash joins the opening balances, after the carry and the contributions (DY-1) |
| `retireStartTodayParts`, `retireStartNote` | the cash, in today's dollars (÷ the inflation to the retirement year), and a clause that names it. Backtest and What Breaks both read these |
| Backtest `runSequence` | the income each year; its "Why the survival rate is high" coverage figures |
| What Breaks `project`, `projectWithCrash`, `baseDrawWR` | the income each year; the crash loop's later contributions (DY-4) |
| One new helper for the cash | $0 when the retirement quarter is before the as-of date, which is the Monte Carlo's rule: a plan already retired gets none |
| `taxableInitAll`'s readers (`computeTaxPlan`, `computeIrmaaPlan`, the Roth tab's inputs) | only if DY-2 (a) |
| Copy that would become false | Backtest's note, What Breaks' introduction, the income card ("the Backtest and What Breaks count … only"), My Data's streams note and home-move note, the Withdrawal tab's opening line, the Field Manual (the home-move entry, the streams answer, the tax entry's "not in it"), METHODOLOGY |

No other engine changes. The Monte Carlo moves only through its tax. The Roth tab's comparison takes its draws from the same schedule, so its figures can move. **The build must check
whether the order of the strategies changes on the example; if it does, it stops and reports first.**

**Dollars.** Home-move cash enters at the amount typed, in the retirement year's dollars, as the Monte Carlo adds it. A stream with a COLA grows with inflation; one without is a fixed
amount and loses value, as the pension does on both tabs. A stream stops at its owner's planned death.

## §4 · Tests the release ships with

- A new suite, both legs, the v6.59 leg pinning the defects.
- **By hand, to the dollar:** the opening balance with +$130,000 and −$105,000; one Backtest year and one What Breaks year with each kind of income.
- **EXTINCTION:** a change in home-move cash moves every tab that projects a balance, in the same direction; no tab gets worse when income is added.
- Twins: $130,000 of home-move cash against the same money in a taxable account at full basis; a COLA'd stream against the same amount of extra pension treated as COLA'd.
- Bit-identity for a plan with no move, no streams and no later contributions, on every engine.
- A plan already retired; a single plan; a stream owned by the spouse who dies first; the retirement-year ±1 selector.
- Negative controls, and the usual independent review before the final run.

The example has $130,000 of cash, so its pinned figures move on several tabs. Those pins are re-derived per leg, never loosened.

## §5 · Decisions (Steve, 2026-12-24: DY-1 to DY-4 (a), each as recommended)

**DY-1 · Where the home-move cash goes on the Withdrawal tab.**
- **(a) Recommended.** Into the after-tax money, which is spent first, with no gain owed on it (the sale is already treated as tax-free). A negative figure comes out in the order the tab
  already uses for a one-time expense before retirement: after-tax money, then the retirement accounts, then the rest.
- (b) Leave the Withdrawal and tax tabs as they are, and add the cash to Backtest and What Breaks only. Smaller, but the Monte Carlo keeps paying a tax worked out without the cash.

**DY-2 · Whether that cash earns taxable dividends and interest.** The tax tabs charge a yield (2% unless changed) on after-tax money.
- **(a) Recommended.** Yes, like any other after-tax money. On the example it lifts lifetime tax from $195K to $202K and lowers the Monte Carlo from 86.6% to 86.3%. It is a little too
  high, because the tax tabs never lower that balance as it is spent. That is already true of the user's other after-tax money, and it leans the cautious way.
- (b) No. The plan looks slightly better, and the money would be the only after-tax money that earns nothing taxable.

**DY-3 · Which tabs count the other income.**
- **(a) Recommended.** Backtest and What Breaks both. ⚠ Backtest charges no income tax at all, which it says, so there the income counts in full.
- (b) What Breaks only, where the tax on it is already charged.

The example's built-in part-time wages for spouse B stay out of both, as they are out of the Monte Carlo's income. That is cautious, and disclosed.

**DY-4 · The crash question's missing contributions.**
- **(a) Recommended.** Fix it here. It is the same loop, and one line.
- (b) File it.

## §6 · Out of scope

- A home move in a year other than retirement; tax on a home-sale gain above the exclusion.
- Income tax in Backtest; Backtest's treatment of a first death (both checks and full spending continue).
- The Roth tab's own income projection (**D-68**).
- **D-89** (three narrow plans with a missing mix).
- One correction that rides along: the index gives v6.59's ship date as 2026-12-23; it shipped 2026-12-24.

## §7 · Build record

**7.1 Built as decided.** The figures of §2 hold on the build; with the dividends of DY-2 (a) the example's lifetime tax is $202,000 and its Monte Carlo figure 86.3%.

**7.2 The check §3 said to stop on.** On the example the order of the seven Roth strategies changed: the last two, Fill 24% and ACA cliff, $3,000 apart on about $2,350,000, trade places
when the tax is paid from cash. The top five and the best amount ($130,000 a year) did not. Steve was asked and said to continue.

**7.3 Found by the build review and fixed here.** The Roth comparison dropped the part of a negative figure its after-tax pool could not cover, so a large bill made it look better; that part
now comes off the retirement accounts. Two Field Manual entries, My Data's streams note and the Withdrawal tab's pool line said things that were no longer true. A plan already retired was
told its cash is added. Saved plan descriptions sent to Ask AI kept the old wording; the loader now updates that one phrase.

**7.4 Corrected.** §4 said a more negative figure never raises a projection; the first build broke that on the Roth tab beyond about −$105,000, and the suite's first fixture did not reach it.

**7.5 Disclosed, not built.** The Taxes and IRMAA tabs do not lower future required distributions when a negative figure is paid from the retirement accounts (conservative).
