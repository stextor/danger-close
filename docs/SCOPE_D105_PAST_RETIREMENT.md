# SCOPE — a plan whose retirement year has passed (D-105)

| | |
|---|---|
| Status | **FULFILLED. SHIPPED AT v6.70 (2026-12-29).** FE-1 to FE-4, all (a), with F-39 (Steve, 2026-12-29). §8 is the build record |
| Items | MissingFeatures **D-105**, and one small display item, **F-39** (§3a), asked for on 2026-12-29 |
| Written against | v6.69, source `0d7cf348072b2b93ad010823be7a5a06`, built `012413209590f6886af85ddedd142958` |
| Date | 2026-12-28; F-39 and the recovery note added 2026-12-29 |
| Would ship as | v6.70. D-105 changes the model, and only for plans that have already retired. F-39 changes no calculation |

## §1 · What is wrong

Every projection but the Monte Carlo starts at the retirement year. While that year is ahead, this is right. Once it has passed, two things go wrong.

**1. The projections live through years that are over.** The Withdrawal, Taxes, IRMAA and Roth tabs take today's money back to the retirement year, then spend and convert in years the household has already lived. What Breaks and Backtest start today's money there too.

One couple, dated January 4, 2027, with $1,647,000 and $70,000 a year converted. Only the retirement year typed differs:

| Retirement year typed | Years already gone | Spent in them | Converted in them | Withdrawal tab, end of plan | Monte Carlo above $500K: BULL-LEANING, BASE |
|---|---|---|---|---|---|
| 2027 | 0 | $0 | $0 | $2,161K | 97.4%, 92.0% |
| 2024 | 3 | $124K | $221K | $2,128K | 97.8%, 93.3% |
| 2022 | 5 | $279K | $378K | $2,008K | 98.2%, 94.1% |
| 2018 | 9 | $644K | $715K | $1,673K | 98.5%, 95.3% |

The Monte Carlo figures are from 20,000 paths. The Withdrawal tab reads low, because it pays for those years twice. The Monte Carlo reads high, because its tax comes from tabs that believe years of conversions are already done.

**2. Three stress tests lose their crash.** This was found while writing this scope. AI Bubble Burst, Stagflation and Sequence of Returns put their bad years at the retirement year. Once those years are behind us, the tests run with no crash in them, and nothing says so. The 10th percentile after 15 years, same couple:

| Retirement year typed | AI Bubble Burst | Stagflation | Sequence of Returns |
|---|---|---|---|
| 2027 | $985K | $1,256K | $1,394K |
| 2026 | $1,387K | $1,351K | $1,397K |
| 2025 | $1,521K | $1,429K | $1,523K |
| 2024 | $1,532K | $1,523K | $1,544K |

It starts inside the retirement year. Typed 2027 but dated December 20, 2027, the AI Bubble test reads $1,352K, because its crash year has a few weeks left.

**Who it reaches.** Everyone, from the January after they retire, if they go on using the app. No tab says the figures are off. None of the 18 plans the suites share has already retired, which is why nothing caught it.

**How far it moves plans.** The suite's test plans were dated two years into their own retirement and run on a scratch copy with the fix in §3. Withdrawal tab, end of plan: the example goes from $1,544K to $1,661K, a single person from $1,181K to $1,382K, and a plan with a large outside IRA from $877K to $1,109K. One plan falls, by $6K.

## §2 · Every place

- **The four yearly engines:** where each starts its years, carries today's money to its first year, and counts contributions. That is the Withdrawal schedule, Taxes, IRMAA and the Roth comparison.
- **The Roth tab:** the list of conversion years, the room under the chosen line, the first required withdrawal, and the two opening-balance cards.
- **What Breaks and Backtest:** the first year of each, and the average tax What Breaks charges.
- **The Income tab's** yearly draw comparison.
- **The three stress tests** in §1, in the function that sets them up, **and the note on the Stress tab saying when the portfolio recovers**, which is not shown at all once the retirement year has passed.
- **The three retirement-year buttons,** and the Monte Carlo tab's "Run A: Accumulation".
- **The wording** that says a tab starts at the retirement year.

The two Monte Carlo engines already start at the plan's own date and are not touched.

## §3 · The fix

1. **One helper gives the year a projection starts:** the retirement year, or the plan's own year if that is later.
2. **When you retired stays separate from where the projection starts.** This matters for money that arrives at retirement. A home-move amount is left out today once retirement has passed, which is right, because it is already in the balances. Moving the retirement year itself forward would count it again. On the couple above with $130,000 of it, What Breaks would start from $1,777K instead of $1,647K. Typing the current year as the retirement year does this now.
3. **The three stress tests** put their bad years at the first year still to come. For a plan dated April or later in its own retirement year, that is the next January. The recovery note counts from the same year, so it comes back.
4. **Amounts saved for past conversion years** stay in the plan and are not used. Their boxes go from the Roth tab.
5. **One line on each projecting tab** says so: *"You retired in 2022. This projection starts in 2027, the year this plan is dated."*

**Checked on the scratch copy.** With 2018, 2022, 2024 or 2026 typed, the Withdrawal, Taxes, IRMAA and Monte Carlo tax schedules, the Roth tab's year table and its room under the line all match the same couple with 2027 typed, to the bit. All 18 test plans read as in v6.69, to the bit. The three crash tests read the 2027 row of the table above in every case. The Roth comparison and the page itself have not been checked yet, and neither have the existing suites.

## §3a · F-39: the mortgage what-if starts at zero

The *Future Home Mortgage What-If* on the Monte Carlo tab opens with its slider at $125,000 for every user, so it shows a loan nobody entered. It will open at **$0, all cash**.

- **It is a starting value only.** The slider is not saved with a plan, and no other figure in the app reads it. The rate (6.5%) and term (30 years) stay as they are.
- **The panel already handles $0.** Checked on the live v6.69 page by moving the slider there: the two columns read the same, the difference is +0.0 points and +$0K, and the line underneath says to slide the principal up.
- **Tests.** `t92`'s three checks of the loan sentence read the panel as it opens, so they will move the slider to $125,000 first, and keep their v6.69 figures. New checks: it opens at $0, the two columns are then equal, and $125,000 gives v6.69's figures to the digit.
- **It ships in v6.70 with D-105.** It shares no code with D-105 and has its own tests and its own changelog line. Every release needs the full suite, so a release of its own would only repeat that run.

## §4 · Decisions for Steve

**FE-1 · Where a retired plan's projections start.**
- **(a) In the plan's own year, on every tab and in the three stress tests. Recommended.**
- (b) Leave the figures and add a warning that asks the user to type the current year. Much smaller, but it leaves wrong figures on the page, and following it counts home-move cash twice.

**FE-2 · The first year.** The yearly tabs charge and grow the whole of the plan's own year, whatever month it is dated. The Monte Carlo counts the months left. The gap is nothing in January and largest in December. There it goes both ways: a couple drawing $85,000 a year reads $82K low at the end of the plan ($1,589K for $1,671K), and one drawing $20,000 reads $23K high ($2,181K for $2,158K).
- **(a) Keep the whole year for now, say so on the tabs, and file the month count as its own item. Recommended.** Income tax is a yearly sum, so a part year needs its own rules in all four engines. Mixing that in would make this fix hard to check.
- (b) Count the months in this release. Closer to the truth, and about twice the work.

**FE-3 · The Medicare surcharge in the first two years.** It is set by income two years earlier, and the model no longer projects those years.
- **(a) Use the first projected year's own income for both. Recommended.** It asks nothing new and errs on the cautious side. It is nothing for most couples. For one person converting $150,000 a year it is about $4,800 in each of the two years.
- (b) Count nothing and say so. This is what a blank "last working years" box does today for a new retiree.
- (c) Add a box for the income of those two years. The most accurate, and one more thing to type.

My Data's box for the last working years goes on applying only to years before retirement.

**FE-4 · The three retirement-year buttons** (one year earlier, planned, one year later).
- **(a) Once retirement has passed, show one button, with the date you retired. In the retirement year itself, drop "one year earlier". Recommended.** The others would all show the same figures.
- (b) Keep all three.

## §5 · Tests it ships with

A new suite, `t133`, on both builds. The v6.69 leg records the faults as dated known defects.
1. **EXTINCTION:** no projection has a row before the plan's own year, on every test household dated in each of the ten years after it retires.
2. **The same plan with the current year typed** gives the same schedules, to the bit, when there is no home-move cash.
3. **By hand:** the first year's opening money is today's money, not today's money carried back.
4. **Home-move cash** is never counted once retirement has passed.
5. **EXTINCTION:** each of the three stress tests has its full set of bad years inside its run, whatever the plan's date.
6. **Nothing else moves:** every plan still to retire matches v6.69 to the bit in every engine and on every tab.
7. **The page:** the Roth tab's boxes, the buttons and the new line, on a computer and a phone.
8. **Retired households join the shared test set,** so later work is tested on them too.
9. **The recovery note** shows for a retired plan, and counts from the year the crash is now placed in.
10. **F-39**, as in §3a.
11. Planted faults for each of these.

## §6 · Out of scope

- **Counting the first year by the month,** unless FE-2 (b).
- **What was really spent and converted before the plan's date.** The balances typed already hold it.
- **A spouse still working after the first has retired.** v6.69 already counts that from the plan's own month.

## §7 · Size

Most of the work is in the tabs' wording and in testing. The engines change in about fifteen places, each by one name. The existing suites have not been run on the scratch copy. No test plan has already retired, so few checks should move there. The stress test change reaches plans dated April or later in their retirement year.

## §8 · Build record — v6.70 (2026-12-29)

**8.1 Built as decided.** FE-1 to FE-4, all (a), and F-39. Neither Monte Carlo engine was edited (`t133` G-3).

**8.2 The shape of it.** `projStart` gives the year a projection starts. The engines are still handed the retirement year and work the start out themselves, so nothing that asks what arrived at retirement can be given the wrong year. `t133` D-3 holds every such call to that, by parser. `stressStartYear` gives the three stress tests their first bad year, and `projStartNote` the line on the tabs.

**8.3 The Medicare years (FE-3).** The first projected year's income is taken back to each lived year's own dollars before it is read against that premium year's table. On one person converting $150,000 a year that is $4,790 in each of the two years, the figure §4 gave. Used as it stands it would have crossed a tier in the first year and cost $6,590. The Roth comparison charges every strategy the same two amounts, because what was earned then does not depend on what is converted now. For a household that retired last year, the year before that was a working year, and My Data's box still sets it.

**8.4 More places than §2 lists,** each found by reading every use of the retirement year on the page:
- the Survivor tab's early death, which could be dated in a year already gone;
- the Dashboard's spending floor, which read the year after retirement;
- the Exit Plan's sentence that the model draws the whole gap before Social Security;
- the Grade tab's months to Social Security, and the Social Security tab's running total;
- what Ask AI is told;
- the My Data and IRMAA reminders to enter working income, which now appear only while a premium still to come looks back at a working year;
- the retirement line on the Trajectory chart, which was drawn off its left edge.

**8.5 The figures in §1 were measured again on the build.** The dollar figures are the scratch copy's. With 2018, 2022, 2024 or 2026 typed, everything reads as with 2027 typed.

**8.6 Existing suites.** Thirteen were re-gated, and none because a figure moved on a plan still to retire. `t82`, `t90`, `t93`, `t95`, `t100`, `t124` and `t128` read source lines that changed. `t123` lifts Backtest and What Breaks out of the page and is handed their new variables. `t92` moves the mortgage slider to $125,000 before it reads the loan sentence. `t112` and `t125` hold an already retired plan, whose Roth tab now starts in the plan's own year. `t10` had one Medicare case built by hand as a plan dated after its first year; it is now dated in it. `t48` reads the three buttons' colors, which are now a map and not a list.

**8.7 A space this build lost, and the check that could not see it.** The first full suite run was stopped at `t45`: on a narrow phone, text on the Stress tab printed over its neighbor. Splitting a sentence there had dropped the space before it (*sequence.Losses*), on every plan. `t133` H-10 compares every tab with v6.69's, but it took the spaces out first. It now compares them too, and G-4 finds any such place by parser. The same search found two older ones, filed as F-41.
