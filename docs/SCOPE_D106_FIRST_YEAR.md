# SCOPE — the first projected year, counted by the month (D-106)

| | |
|---|---|
| Status | **FULFILLED. SHIPPED AT v6.71 (2026-12-29).** FF-1 to FF-4, all (a), with F-40 and F-41 (Steve, 2026-12-29). §8 is the build record |
| Items | MissingFeatures **D-106**, and two small display items, **F-40** and **F-41** (§3a) |
| Written against | v6.70, source `228a7ba01a4e3d9a6e6f31e4cc966617`, built `7cab0e2b05d4e9464ae4975219d68c08` |
| Date | 2026-12-29 |
| Would ship as | v6.71. D-106 changes the model, and only for plans in or past their retirement year. F-40 and F-41 change no calculation |

## §1 · What is wrong

When a plan's own year is the first year projected, the yearly tabs count all twelve months of it, whatever month the plan is dated. A plan saved in December spends, converts and grows a whole year that is nearly over. The Monte Carlo counts only the months left. v6.70 put a line on the tabs saying so (its decision FE-2 (a)).

**The test for it.** A plan dated December 20, 2027 and the same money dated January 4, 2028 are two weeks apart, so they should read nearly the same. They do not. Withdrawal tab, end of plan, BULL-LEANING, retired in 2027, in today's dollars:

| Couple | v6.70, any month of 2027 | Same money dated January 4, 2028 | Jump at New Year |
|---|---|---|---|
| Draws $85K a year before Social Security | $1,589K | $1,671K | +$82K |
| Draws $20K a year, converts $70K | $2,161K | $2,141K | −$20K |
| Draws $20K a year, no conversions | $2,181K | $2,158K | −$23K |

It goes both ways. A household that draws a lot pays for months already lived. One that draws little is given growth that already happened.

**Two more faults with the same cause:**
- **A one-time cost already paid is charged again.** A $40,000 roof in March 2027, on a plan dated July 20, 2027, lowers the end of the plan by $69K. The balance typed in July is already without that money.
- **The Income tab counts its gap from January.** The first couple above, dated December 2027, is told *65 months* and *$410,800* until Social Security. From December it is 54 months and $332,700.

**Who it reaches.** Every retired household whose plan is dated February to December. My Data stamps the date at each save, so that is most saves.

**How far it moves plans.** The 18 test plans, dated in December two years into their own retirement and compared with the next January, are off by −$57K to +$57K today.

## §2 · Every place

- **The four yearly engines:** the Withdrawal schedule, Taxes, IRMAA and the Roth comparison. Each spends, converts, takes required withdrawals, pays tax and grows in its first year.
- **What Breaks:** its two loops, and the average tax they charge.
- **Backtest:** its loop.
- **Counts of months that start in January of the first year:** the Income tab's gap card and phase cards, the Social Security tab's running total and yearly draw table, and the Grade tab's note.
- **The average withdrawal rate** on the Withdrawal tab, which would read a part year as a low year.
- **The wording:** the v6.70 line on seven tabs, the Field Manual, and METHODOLOGY.

**Already right and not touched:** both Monte Carlo engines, the stress tests, and a later-retiring spouse's contributions (counted by the month since v6.69).

## §3 · The fix

1. **Money moves for the months left.** Spending, Social Security, pensions, other income, required withdrawals, conversions and growth. The plan's own month counts as a whole month, as the Monte Carlo has it: a plan dated in July counts six.
2. **The tax return stays the whole year's.** Brackets, deductions and Medicare tiers work on a year's income. So the first row on the Taxes and IRMAA tabs stays exactly as it is now. Where a tab pays that tax out of the balance (the Roth comparison and What Breaks), it pays only the share for the months left, as the Monte Carlo does. The Withdrawal schedule pays no income tax, and that does not change.
3. **Prices need one matching step.** In January the app raises every price by a whole year's inflation, whatever month the plan is dated. So the balance has to be raised then too, by the inflation of the months already gone. Without that step the fix makes a new error: the second couple above, dated December, would read $2,080K instead of $2,141K.
4. **One-time costs** dated before the plan's month are not charged. Those still ahead are charged in full.
5. **The tabs say it plainly.** The first Withdrawal row reads *2027 (Dec)* or *2027 (Jul–Dec)*, and the line on the tabs says what is counted by the month and what is not.

**Checked on a scratch copy.** Same couples, plan dated in:

| Couple | April | July | October | December | January 4, 2028 |
|---|---|---|---|---|---|
| Draws $85K a year | $1,609K | $1,629K | $1,649K | $1,662K | $1,671K |
| Draws $20K, converts $70K | $2,155K | $2,150K | $2,144K | $2,141K | $2,141K |
| Draws $20K, no conversions | $2,174K | $2,168K | $2,161K | $2,157K | $2,158K |

- **The jump at New Year** falls from as much as $82K to at most $9K. On the 18 test plans it falls from as much as $57K to at most $7K. One reason some is left is that December itself is in one plan and not in the other.
- **Nothing else moves.** All 18 plans still to retire, and plans dated in January, match v6.70 to the bit.
- **The first tax and Medicare rows** match v6.70's on all 18 plans, dated July and December, to the digit.
- **The roof:** in March it now costs a July plan nothing. In November it costs $67K.
- **The Roth comparison** keeps the same order of strategies for the couple who draws $20K. For the couple who draws $85K, two strategies $2K apart change places. Each strategy lands within $20K of its January figure.
- **The Monte Carlo** is not edited, but its tax comes from these tabs, so it moves down a little, by 0.1 to 1.4 points on these two couples. Chance of ending above $500K, dated December, four runs of 20,000 paths each:

| Couple | Preset | v6.70 | By the month | January 4, 2028 |
|---|---|---|---|---|
| Draws $20K, converts $70K | BULL-LEANING | 97.6% | 97.5% | 97.6% |
| | BASE | 92.9% | 92.6% | 92.9% |
| Draws $85K | BULL-LEANING | 89.7% | 89.0% | 89.3% |
| | BASE | 74.5% | 73.1% | 73.8% |

Against the January plan, v6.70 reads up to 0.7 points high and the fix up to 0.7 points low. The December plan does have one more month to pay for.

What Breaks and Backtest were measured on a copy of their loops. The page itself and the existing suites have not been run with the fix yet.

## §3a · F-40 and F-41

**F-40, the Verify tab is too wide on some phones.** Measured on the example plan at every pixel from 320 to 460: the page scrolls sideways from 360 to 371 px and nowhere else. None of the other 25 tabs does, checked every 5 px over the same range. **The cause filed with it was wrong.** It is not the text *CMS, 2027 Parts A & B*. It is four formulas typed without spaces, such as *(502.40+96.40)×12*, which a phone cannot break over two lines. The fix is to type them with spaces. With that the page fits at every width.

**F-41, two missing spaces.** Taxes reads *income).MFJ brackets* and Backtest reads *asset mix(cash 10%*. Each gets its space.

`t133` holds both as known faults (P-1, G-4, H-10), so those checks change to require the fix.

## §4 · Decisions for Steve

**FF-1 · What is counted by the month.**
- **(a) The money, but not the tax return, as in §3. Recommended.**
- (b) Everything, the tax return too. A December plan would then be taxed on one month of income and fall in the lowest bracket, which makes a plan look better than it is.
- (c) Leave it as it is, with the line on the tabs.

**FF-2 · The first year's Roth conversion.** The app cannot know how much of it you have already done.
- **(a) Assume the months gone went to plan. Recommended.** A July plan with $70,000 typed for 2027 moves $35,000 more, and pays half the year's tax. Nothing new to type, and it matches what the Monte Carlo charges.
- (b) Assume all of it is still to come, and charge its whole tax, in the Monte Carlo too. This suits someone who converts every December, and is wrong for someone who converted in the spring.
- (c) Add a box for what has already been converted this year. The most accurate, and one more thing to keep up to date.

The choice between (a) and (b) is worth little. In the Roth comparison, dated December, no strategy differs by more than $10K and the best one is not clearly changed: the 12% fill and the first Medicare tier stay within $1K of each other on the couple who draws $20K, and the 12% fill stays first on the other.

**FF-3 · Where a bad year starts in Backtest and What Breaks.** If a year of market history is cut to the months left, a crash that began in that year mostly disappears. Dated December, the couple who draws $85K:

| | Backtest from 1973 | Backtest from 2008 | What Breaks, crash years survived |
|---|---|---|---|
| Cut to the months left | $5,048K | $4,993K | 3 |
| Started the next January | $3,400K | $3,671K | 2 |
| Same money dated January 4, 2028 | $3,405K | $3,675K | 2 |

- **(a) From April on, start the history and the crash the next January. Recommended.** Until then the months left earn an average return. It is the rule v6.70 gave the three stress tests.
- (b) Cut the year to the months left. Simpler, and it hides the crashes these two tabs exist to show.

**FF-4 · The lifetime tax total on the Taxes tab.**
- **(a) Keep the whole first-year return in it, and say so. Recommended.** The total then goes on matching the rows above it. It does read higher than the tax still to be paid: $138K dated December against $130K dated the next January, on a couple already taking required withdrawals.
- (b) Count only the months left. The total would no longer match the rows.

## §5 · Tests it ships with

A new suite, `t134`, on both builds. The v6.70 leg records the faults as dated known defects.
1. **The New Year test:** the 18 plans and the three couples, December against January, within a set limit on the Withdrawal tab, the Roth comparison, What Breaks and Backtest.
2. **By hand, to the dollar:** one July plan's first year: spending, income, tax paid, conversion, growth and the price step.
3. **EXTINCTION:** no one-time cost dated before the plan's month is charged on any tab, and none after it is missed.
4. **The first tax and Medicare rows** equal v6.70's in all twelve months.
5. **Nothing else moves:** plans still to retire, and plans dated in January, match v6.70 to the bit in every engine and on every tab.
6. **EXTINCTION:** each Backtest start plays its first bad year whole for plans dated April or later, and What Breaks' crash years are whole.
7. **Months to Social Security** on the Income, Social Security and Grade tabs count from the plan's month, and agree with each other.
8. **The page:** the first row's label, the line on the tabs, the average withdrawal rate, on a computer and a phone.
9. **F-40 and F-41:** the Verify tab at every pixel from 320 to 460, and no sentence missing its space.
10. Planted faults for each of these.

## §6 · Out of scope

- **The month someone retires.** The app takes the whole of the retirement year as retired. That stays.
- **Raising prices by the month everywhere.** It would move every plan, including those still to retire. Step 3 of §3 gets the same answer for the plans this reaches.
- **What was really spent this year before the plan's date.** The balances typed already hold it.

## §7 · Size

Bigger than v6.70 in the engines, and smaller in the wording. The four yearly engines each gain a first-year rule, and the Withdrawal schedule and the Roth comparison work their first year twice: once for the tax return and once for the money. Few existing checks should move, because few test plans are dated after January in their first projected year. The full suite takes about two and a half hours.

## §8 · Build record — v6.71 (2026-12-29)

**8.1 Built as decided.** FF-1 to FF-4, all (a), F-40 and F-41. Neither Monte Carlo engine nor any stress test was edited (`t134` G-3).

**8.2 The shape of it.** `firstYearPart` gives the share of the first year still ahead, its first month and January's price step. It returns 1, 1 and 1 for a plan still to retire or dated in January, and every engine then runs v6.70's arithmetic. The Withdrawal schedule works a first year already under way twice from the same balances: the whole year for the tax return, then the months left for the money. The Roth comparison pays the months' spending beside the whole year's, then takes the months' share of the year's required withdrawal, conversion and tax.

**8.3 The figures in §1 and §3 were measured again on the build.** The Withdrawal, Monte Carlo and Backtest tables came out the same. On 21 households, the 18 of §3 among them, the jump at New Year is at most $7K, as it was on the scratch copy.

**8.4 The Roth comparison.** §3 measured two couples. On 21 households every strategy but the 24% fill lands at most $12K from the next January's figure, and the 24% fill at most $38K. The best strategy is the same on every one. A January-dated plan is measured by January's new tax tables; a December one by the tables of the year that is ending. That, and December itself, are what is left.

**8.5 A line on each tab says what that tab does,** where §3 had one line for all. The Taxes, IRMAA and Roth rows are the whole year's return, and the line says so. On the Withdrawal tab the first row reads *2027* with *Jul–Dec* under it, and the average withdrawal rate leaves the part year out.

**8.6 What §2 did not list.** Two more counts from January: the Exit Plan's sentence on the gap, and the Grade tab's own months to Social Security. And the room under the Roth tab's income line, which must read the whole year's conversion, not the months' part.

**8.7 Existing suites.** **Ten were re-gated.** `t133` holds the first year counted whole on v6.70's leg and by the month on v6.71's. `t100`, `t108` and `t123` take the part year and January's step into their hand figures. `t93` dates the household it compares with the prior build in January. `t14`, `t91`, `t111`, `t125` and `t129` read the source's new form. No other suite moved.

**8.8 What the planted faults found.** Three of them did not turn `t134` red at first, because the suite was too weak: its one-time costs were typed as monthly rows, nothing checked that only the months' draw leaves the Traditional balance, and the Social Security tab's first row was matched without reading its amount. The checks were corrected and one was added (A-8b). The app had each of these right.
