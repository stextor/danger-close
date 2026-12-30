# SCOPE — income above spending pays the year's tax (D-91)

| | |
|---|---|
| Status | **FULFILLED. SHIPPED AT v6.72 (2026-12-30).** FG-1 to FG-4, all (a) (Steve, 2026-12-30). §8 is the build record |
| Items | MissingFeatures **D-91**. This scope finds it wider and larger than filed (§1, §2) |
| Written against | v6.71, commit `f706e47`, source `93ed40714988da803d7fa458687affb6`, built `2503a3abcd0c0beff48a9523c5772d67` |
| Date | 2026-12-30 |
| Would ship as | v6.72. It changes the model, only for plans with income above their spending in some year |

## §1 · What is wrong

When a household's Social Security, pension and other income come to more than it spends, the app drops the difference. That part is a choice: it does not assume the money is saved. But two parts of the app then take the tax on that income out of the savings, as if the unspent income were not there to pay it.

**So more income makes a plan look worse.** The same couple with a larger and larger pension, spending $6,700 a month, retired in 2027, today's dollars:

| Pension a month | Best estate in the Roth comparison, v6.71 | With the fix | Monte Carlo, 30 years, BASE: chance of ending above $500K, v6.71 | With the fix |
|---|---|---|---|---|
| $0 | $1,593K | $1,593K | 91.5% | 91.5% |
| $1,000 | $1,790K | $1,790K | 92.2% | 92.2% |
| $2,000 | $1,987K | $1,987K | 92.3% | 92.3% |
| $3,000 | $2,042K | $2,188K | 91.6% | 93.9% |
| $4,000 | $1,990K | $2,347K | 90.3% | 96.4% |
| $6,000 | $1,876K | $2,432K | 87.5% | 97.1% |
| $8,000 | $1,763K | $2,450K | 83.5% | 97.1% |

v6.71 peaks near $3,000 and then falls. A pension of $8,000 a month reads worse than one of $2,000.

**One year of it, by hand.** The $4,000 couple in 2027 converts nothing. Social Security pays $55,200 and the pension $48,000, $103,200 in all. Spending is $80,400, so $22,800 is left over. The year's tax is $4,842. The savings are $1,647,000 and grow 4.5%.
- **v6.71:** ($1,647,000 − $4,842) × 1.045 = $1,716,055. The $22,800 is gone and the savings paid the tax.
- **With the fix:** $1,647,000 × 1.045 = $1,721,115.

**Who it reaches.** Any plan with a year of income above spending: a good pension, a rental, a couple whose Social Security covers their living costs, or work in early retirement. That is a mainstream household. Of the test households, the example among them, only one has such a year, a self-employed plan. That is why the suite never showed it.

**Which way it errs.** It is always pessimistic, by $17K to $484K of estate, over every strategy on the six plans in §3. It was filed as *Low*. I'd call it **Medium**: it changes which Roth strategy reads as the model's best cell on five of the six, and the old pick costs up to $69K.

## §2 · What the code does (v6.71, read by parser)

Ten places net income against spending and stop at zero. What each tab does with the tax:

| Tab | Income above spending | The year's tax |
|---|---|---|
| **Roth comparison** (`runRothStrategies`) | dropped; used only for a bill the accounts cannot pay, so the plan is not told it runs out | **taken from the accounts** |
| **Monte Carlo**, 6 and 30 years, and the Stress tab's runs (`runMonteCarlo`, `runExtendedMC`) | dropped | **taken from the savings on top** (four calls of `mcTaxCharge`) |
| What Breaks | pays the tax: the draw is spending plus tax, less income | already right |
| Withdrawal | dropped | charges none |
| Backtest | dropped | charges none |
| Taxes, IRMAA | not involved | the return itself, not who pays it |

**The filing was wrong on one point.** It named the Roth comparison alone. The Monte Carlo has the same fault, and it feeds the headline success rates. What Breaks and the Monte Carlo are charged the same tax and disagree about who pays it.

**It is not disclosed in the app.** METHODOLOGY says it for the Roth comparison. Nothing says it for the Monte Carlo, and neither the tabs nor the Field Manual mention it at all.

## §3 · The fix

**In the Roth comparison.** The year's tax and Medicare surcharge, and a lost marketplace credit, are paid from the year's unspent income first. What is left of the bill comes from the accounts in the order it does now. Three places move together: the tax itself, the lost credit, and the estimate that keeps *Stay under IRMAA* under its line, which must see the smaller sale.

**In the Monte Carlo.** Each quarter's unspent income pays that quarter's tax first. Both engines change, in the simulated paths and in the planned path the guardrails steer by.

**A trap, found by measuring.** In a bad run the guardrails cut spending 10% a year, over and over. If those cuts count as unspent income, plans with no unspent income at all improve: the example's 30-year success under BASE goes from 85.3% to 89.7% for nothing it did. Counted against the plan's own spending, before any cut, the example does not move. That is decision FG-2.

**Measured on a scratch copy** (recommended options; $70,000 a year converted for the estate column; four runs of 5,000 paths for the 30-year column):

| Couple, retired in 2027 | Unspent income, whole plan | Estate at $70,000 a year | Best strategy | Success, BULL-LEANING | Success, BASE |
|---|---|---|---|---|---|
| Pension $4,000, spends $6,700 | $310K | $1,989K → $2,335K | $60K → $100K | 96.6% → 99.1% | 90.3% → 96.4% |
| Pension $2,500, spends $6,700 | $24K | $2,051K → $2,084K | Fill 12% → the same | 97.4% → 97.6% | 92.1% → 92.5% |
| Pension $6,000, spends $8,000 | $418K | $1,874K → $2,335K | Under IRMAA → $110K | 95.2% → 99.1% | 87.5% → 96.3% |
| Rental $3,000 with a COLA, spends $6,700 | $166K | $1,873K → $2,073K | $60K → $70K | 97.6% → 98.8% | 92.6% → 95.5% |
| Social Security $4,600, spends $4,000 | $195K | $2,164K → $2,363K | $180K → Fill 12% | 98.3% → 99.2% | 94.2% → 97.1% |
| One person, pension $3,000, spends $4,500 | $205K | $1,674K → $1,905K | Under IRMAA → $70K | 99.5% → 99.9% | 98.6% → 99.5% |

- **The 6-year success rate** at the top of the app moves by about half a point at most on these plans.
- **Plans with no unspent income do not move.** 80 of 80 Roth cases are identical, with tax paid from savings or withheld, and with gains or without.
- **Nothing got worse** in any of the 25 strategies on any plan.
- **More pension no longer lowers a result.** Raising it $250 at a time from $0 to $8,000 lowered an estate in 542 of 800 steps on v6.71, by up to $29K. With the fix it is 24 of 800, by $2K at most, on strategies that size their own conversion.
- **Stay under IRMAA** kept under its line in every case.

## §4 · Decisions for Steve

**FG-1 · Where does the fix go?**
- **(a) The Roth comparison and the Monte Carlo. Recommended.** It is one fault, and the success rate is the number people read first.
- (b) The Roth comparison only, as filed. The two would then disagree about the same couple.

**FG-2 · In a bad run, do guardrail spending cuts count as unspent income?**
- **(a) No. Recommended.** Unspent income is counted against the plan's own spending. It is the cautious answer, and it leaves every other plan where it is.
- (b) Yes. If spending really is cut, the money is there. But the cuts pile up year after year in a bad run, and this adds up to 5 points to plans that have no unspent income.

**FG-3 · What may unspent income pay?**
- **(a) The year's tax, the Medicare surcharge and a lost marketplace credit, and in the Monte Carlo a one-time cost in the same quarter. Recommended.** Every yearly tab already sets one-time costs against the year's income. What is left after that is still not saved, and the app will now say so.
- (b) The tax items only. A plan with a $6,000 bill each November reads 94.6% in place of 95.2%.
- (c) Save whatever is left as well. On these plans that is $0 to $61K over the whole retirement. It assumes the household never spends its spare income, which is the less cautious guess.

In (a) and (b), long-term-care costs and a what-if mortgage are still paid from savings.

**FG-4 · An unspent required withdrawal: should it pay tax too?** Found beside this. In the Roth comparison, the part of a required withdrawal that is not spent goes to savings at year end. If the after-tax account is empty, the year's tax comes out of Roth while that cash sits there.
- **(a) Leave it, and file it as its own item. Recommended.** It is worth $7K at most on 27 plans. But it moves nearly every plan with required withdrawals, the example included, and would blur what this release changed.
- (b) Fix it here.

## §5 · What it ships with

**A new suite, `t135`, on both builds.** The v6.71 leg pins the fault.
- **By hand, to the dollar:** the year in §1, a year where the income covers only part of the tax, and one quarter of the Monte Carlo's planned path.
- **EXTINCTION:** more pension or rental income never lowers a strategy's estate or the Monte Carlo's median, on several couples, beyond the small steps in §3.
- **EXTINCTION:** no guardrail cut is counted as income. A plan with no unspent income is v6.71's to the bit, in every engine, on every test household.
- **The Roth comparison's books balance each year,** with the unspent income as its own line.
- **Stay under IRMAA** stays under, and its estimate matches the engine.
- **By parser:** the four tax calls in the Monte Carlo go through one function, so they cannot drift apart.
- **The rendered pages:** every tab of a plan with no unspent income reads word for word as v6.71.

**Existing suites.** I ran 24 related suites on the scratch copy. Two need changes, five checks in all: `t83` (three that read how the code is written) and `t124` (two that say this income is not used). `t134` also fails its two comparisons with v6.70, as it should; they do not run in a v6.72 test folder. The full suite will find any others.

**Words.** The Roth and Monte Carlo tabs, and the Field Manual, will say what happens to income above spending. METHODOLOGY gains a section. Planted faults for every change, as usual.

## §6 · Not in this release

- **Saving what is left** (FG-3 (c)), unless you choose it.
- **The Withdrawal tab and Backtest.** They charge no tax, so there is nothing for the income to pay.
- **The unspent required withdrawal** (FG-4), filed on its own if you agree.
- **Safari, Firefox and a real phone** are not tested, as before.

## §7 · Size

One release. Two engines change, with no new inputs and nothing new saved with a plan. The full suite takes about two and a half hours.

## §8 · Build record — v6.72 (2026-12-30)

**8.1 Built as decided.** FG-1 to FG-4, all (a).

**8.2 The shape of it.** In the Roth comparison the year's unspent income (`_spare`) pays through one function, `_fromSpare`: the tax and surcharge first, then a lost credit. The two estimates that keep *Stay under IRMAA* under its line take the same amount off. In the Monte Carlo, `mcUnspentIncome` works out the quarter's figure at all four places, and the two charge functions, `mcTaxCharge` and `mcOneTimeCharge`, take it off themselves. A year or quarter with none runs v6.71's arithmetic.

**8.3 The figures in §1 and §3 were measured again on the build** and came out the same.

**8.4 A first year already under way** was not in the scope. Money moves there for the months left (v6.71), so their unspent income pays those months' share of the bill: $11,400 for $2,421 on the §1 couple dated July 10. By hand in `t135` A-4.

**8.5 The line on the two tabs** counts the years, by the Withdrawal schedule's own yearly figures: *Income is above spending in 11 of this plan's 21 projected years (the first is 2027).* A plan with no such year has no line.

**8.6 What §5's extinction tests allow.** Raising a pension $250 at a time still lowers an estate now and then: one step in 288, by $187. That is a Medicare line crossed, where a dollar more of income costs a household $2,380. An approach that sizes its own conversion to a line moves by up to $3,411 a step (76 steps in 288).

**8.7 Found beside it: D-108.** The marketplace credit's own estimate of a sale is not held to what the after-tax account has in it. It is older than this release, rare, and errs low. Filed, not fixed.

**8.8 Existing suites.** Three needed changes. `t83` reads how the source writes the four tax and one-time charges. `t124` said income above spending is not used, and now takes from the year's books what that income paid. `t128` counts the calls of the Withdrawal plan, and there is one more.

**8.9 What the planted faults found.** Two of them did not turn `t135` red at first, because the suite was too weak: nothing checked the income a marketplace year's credit is figured on, and the mortgage check could not tell a payment out of savings from one out of income. E-2 was added and D-3b corrected. The app had both right.
