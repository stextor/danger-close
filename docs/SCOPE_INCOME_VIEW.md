# SCOPE — a yearly income view on the Roth tab

| | |
|---|---|
| Status | **FULFILLED. RELEASE 1 SHIPPED AT v6.66, RELEASE 2 AT v6.67 (both 2026-12-27).** FB-1 to FB-6 (a) (Steve, 2026-12-27: *"with all six decisions as recommended"*). §9 and §10 are the build records |
| Items | **D-99** (the Roth tab's year table leaves out the money you spend from Traditional accounts; closed at v6.66), and the yearly income view (a line to stay under, the room left, and a button that fills it; Release 2, with **D-100**; both closed at v6.67) |
| Written against | v6.65, source `bd152d9f9a6cb777c26a0a4c7d41f13c`, built `f9ac2e8642023a291a0dcddac3e463f9`, repo `03c3ce0` |
| Date | 2026-12-27 |
| Releases | Two recommended. **Release 1:** correct the table (D-99). **Release 2:** the line, the room and the fill button |
| Kind | Release 1 **moves figures shown on the Roth tab**. It changes no engine, so no other tab moves. Release 2 changes no figure until the fill button is pressed |

## §1 · What is wrong

**The request was a yearly view of income against a line.** Most of one exists. The IRMAA tab has a yearly table with income, tier and room to the next surcharge. The Taxes tab has one with the
bracket. The Roth tab has a year table beside the boxes where conversions are typed, and since v6.65 a second one for the marketplace years. A new tab would be a fourth copy of the same years.

**The Roth tab's own table is the natural place, and its figures are wrong (D-99).** It works out income by itself, in the page, from pension, work, Social Security, the conversion, required
withdrawals and dividends. It leaves out the money the plan spends from Traditional accounts, which is taxable income.

The example plan at $70,000 a year, 2029:

| | Roth tab's table | Taxes and IRMAA tabs |
|---|---|---|
| Income (MAGI) | $112K | $151,889 |
| Tax bracket | 12% | 22% |

The missing spending withdrawals are $39,204 of that gap.

**The note under the table says the opposite.** It says one term is still missing, realized capital gains, and that "on this plan the gap is small". That was accurate when written at v5.53. The Taxes and
IRMAA tabs began counting spending withdrawals at v5.74. The Roth table did not, and the note was not revisited. `SCOPE_TAXES_DRAWDOWN.md` §7 set the table aside as out of scope, and no register row was opened for it.

**It also runs high late in the plan.** The table never takes spending out of its balances. Its Traditional money is therefore too large by the time required withdrawals begin, and so are those withdrawals.
The **first-year RMD cards** on the same tab read the same balances:

| Plan, no conversions | Card | Taxes tab |
|---|---|---|
| The example, 2039 | $79,859 | $66,575 |
| Both retire at 61 and 59, no home-move cash, 2043 | $95,233 | $55,439 |

### Measured

21 of the suite's households, at $0, $30,000 and $70,000 a year, BULL-LEANING, 2% dividends, no charitable distributions. That is 750 household-years, read from the rendered page and compared with the engines behind the other tabs.

| The Roth table's | Too low | Too high |
|---|---|---|
| Income, by more than $1,000 | **609 of 750** | 119 of 750 |
| Tax bracket | **402 of 750** | 36 of 750 |

- The middle gap is $54,760 at $0 converted, $46,314 at $30,000 and $22,792 at $70,000. The largest is $141,826.
- The IRMAA tab charges a surcharge in 18 of those years. The table shows a ✓ in **all 18**. It warns in 2 years when there is no surcharge.
- The Taxes and IRMAA tabs agree with each other on income, except in years when Social Security starts mid-year (6 rows, all in one test household, by up to $19,074). That is older, known behaviour and is not part of this scope.

**Boundary check (§K1).** The example shows the fault as shipped, so it can carry the headline test. It does not show a surcharge or a year when the Traditional money runs out. The tests need other households for those.

## §2 · Release 1 — correct the table (D-99)

The table stops working out its own income. Each column reads the tab that already has the figure:

| Column | Read from |
|---|---|
| Convert, Taxable, Rate, Federal tax, MAGI | the Taxes tab's rows |
| IRMAA? | the IRMAA tab's result for that year |
| Traditional and Roth balances | the Withdrawal tab's rows |

What follows from the table moves with it: the two totals, the bracket and headroom bars, the "converts less than you set" note, the Medicare look-back calendar and the first-year RMD cards. The footnote is
rewritten, because the missing term is no longer missing.

**What the reader will see on the example at $70,000 a year.** The card *Total tax cost* goes from $133,028 to $162,901. That card has always been the federal tax on **all** income in those years, though it reads as the cost of converting. The tax caused by converting is
**$113,163**. The card should show both, each labelled for what it is.

**One difference stays, by an earlier decision.** The Taxes tab grows balances at its own fixed rate to work out required withdrawals, and the Withdrawal tab uses the chosen scenario's rate (D-9, decided at v5.74). So a year's
required withdrawal will not divide exactly into the balance shown beside it. The footnote will say so.

## §3 · Release 2 — the line, the room and the fill button

**The line to stay under.** Each year has one:

- In a marketplace year, the marketplace income line less the cushion set in My Data.
- In every other year, a target the user picks: the top of the 12%, 22% or 24% bracket, or the first Medicare surcharge line.
- If both apply in a year, the lower one wins.

In the marketplace years the marketplace line is reached first by a wide margin. On the example at $70,000, 2029 allows about $6,593 of conversion before the marketplace line itself, against $67,075 before the top of the 12% bracket.

**The room left.** This is how many more dollars can be converted before the line. It is not the line minus income, because converting more can make more Social Security taxable. The plain subtraction was wrong in 223 of
477 years that had room, by up to $21,296 too much. So the app solves for it. A trial took 37 ms per plan on average and 140 ms at worst.

**The status.** Under the line, inside the cushion, or over it, in words and not by color alone.

**The fill button.** It puts in each year's box the amount that reaches that year's line, working forward one year at a time so each year sees what the earlier ones did. It uses the boxes and Undo that v6.62 added. It is
worded as the model's arithmetic, not as advice.

For the example, marketplace years first and then the top of the 12% bracket:

| | 2029 | 2030 | 2031 | 2032 | 2033 | … | 12 years |
|---|---|---|---|---|---|---|---|
| Amount filled | $3,898 | $17,007 | $69,896 | $80,353 | $82,069 | … | $791,327 |

**Does filling work?** In 42 plans and 500 years, no filled year went over the 12% line. 14 years were already over with $0 converted, and those stay at $0. In 118 years the Traditional money ran short, so the button
stops at the money there is. With a premium added to each household, none of the 80 marketplace years went over because of a filled amount. The slowest plan took 0.54 seconds.

**Why the present button is not enough.** *Copy to my years* on the FILL 12% BRACKET row copies amounts from the comparison, which pays for spending in its own way. Read back on the Taxes tab, in 213 converting years with Traditional
money left, only 10 land within $1,000 of the top of the bracket. 36 are over it and 167 are under it. The button stays, with a line saying the amounts come from the comparison.

## §4 · Where the code is touched

By parser on the v6.65 source, not by text search. The table's rows have 17 references, all in the Roth tab's render: the table, the RMD cards, the totals, the two notes, the bracket and headroom bars and the look-back calendar. The amounts, their saving and Undo (v6.62) are
reused unchanged. **Engines A, B, C and D are not edited.** The strategy comparison and the 25-cell grid are not touched.

**Suites that read these parts** and will need review: `t16` `t31` `t70` `t86` `t109` `t112` `t125` (the table); `t93` `t95` (totals); `t96` `t104` (bars and calendar); `t26` `t49` `t76` `t91` `t98` `t106` `t108` `t128` (RMD cards); `t32` `t75` `t123` (source checks);
and the layout suites `t45` `t47` `t48`. Some match only on a shared word and may need nothing.

## §5 · Tests it ships with

**Release 1**

1. Every figure in the table equals the tab it is read from, to the displayed rounding, in every year of every household at three amounts. This is the extinction test: a fifth private projection cannot return unnoticed.
2. The same for both RMD cards, against the Taxes tab with $0 converted.
3. The example's 2029 income and tax worked out by hand to the dollar.
4. Every other tab is identical to v6.65 on every household.
5. A parser check that the Roth tab's render no longer computes income of its own.
6. Planted faults (controls): leave out the spending withdrawals; read the wrong year; read the wrong spouse's balance.

**Release 2**

1. Converting exactly the room reaches the line, and $1,000 more goes over it, in every year that has room.
2. After a fill, no year is over its line unless it was already over at $0.
3. A fill never asks for more than the Traditional money there is, and one Undo restores every box.
4. The marketplace line wins in marketplace years, and the chosen target applies in the rest.
5. The new columns fit a phone screen or scroll inside their own box.

## §6 · Decisions for Steve

**FB-1 · Where does the view live?**
- **(a) Recommended.** In the Roth tab's existing year table, beside the boxes where the amounts are typed.
- (b) A new tab. It would be a fourth table of the same years, and the wrong one would still need fixing.

**FB-2 · One release or two?**
- **(a) Recommended.** Two, with the correction first. The wrong figures are on the live site now, and the correction can be checked cleanly when nothing else changes.
- (b) One release. Fewer uploads, but a longer wait and a harder check.

**FB-3 · Years when only one spouse still converts.** The present table converts that spouse's money only. The Taxes, IRMAA and Withdrawal tabs convert from both spouses until the later one's year (EA-3, decided at v6.61).
- **(a) Recommended.** The table follows the other tabs, and the note on those years is reworded. The table then agrees with every tab except the strategy comparison, which keeps its own rule and says so.
- (b) Keep the table's own rule. It would then disagree with the Taxes tab in those years, which is the kind of fault this release removes.
- (c) Change the other three tabs to each spouse's own year. That moves engine figures and needs a scope of its own.

**FB-4 · The line after the marketplace years.**
- **(a) Recommended.** The user picks. It opens on the top of the 12% bracket, and the choice is saved with the plan.
- (b) Always the top of the 12% bracket.
- (c) Always the first Medicare surcharge line, which allows much larger conversions.

**FB-5 · A cushion on that line.** The marketplace line already has one, $2,500 unless changed.
- **(a) Recommended.** The same cushion on both, so there is one number to understand. Going slightly over a bracket costs only the higher rate on the extra dollars, but Medicare's line is a cliff.
- (b) No cushion outside the marketplace years. The example amounts in §3 are worked this way after 2030.

**FB-6 · The fill button.**
- **(a) Recommended.** Include it in Release 2. It replaces every year's amount, and one Undo brings them back.
- (b) Show the line and the room only, and leave the typing to the user.

## §7 · Out of scope

- Month-by-month tracking of actual income during a year.
- A tax-lot planner and a bond-ladder tab.
- The strategy comparison's own arithmetic, and the 25-cell grid.
- The fixed growth rate behind the Taxes tab's required withdrawals (D-9).
- The mid-year Social Security difference between the Taxes and IRMAA tabs.
- Years after the conversion window. The Taxes and IRMAA tabs already show them.

## §8 · Limits of this scope's figures

- They were measured in one scenario (BULL-LEANING) with 2% dividends. The build repeats them in the others.
- The room and fill figures come from a trial outside the app. The app's own code for them is not written.
- State tax is not part of the line or the room.

## §9 · Build record — Release 1, v6.66 (2026-12-27)

**9.1 Built as decided (FB-1 to FB-3 (a)).** The table, its totals, its notes, the bracket bar, the look-back calendar and the first-year RMD cards read one module-level function, `rothYearTable`, which runs the three engines the other tabs run and works out nothing itself.

**9.2 Two corrections to this scope.**
- *§1 said nobody had written the gap down.* The Field Manual has: from v6.29 its §13 says the spending draw *"has not been carried into the ladder"* and that the error is optimistic. Only the note on the page was stale. The defect and its size are as §1 gives them.
- *§4 said no engine is edited.* Two are, by a line each, to hand over figures they already work out: Engine B each spouse's part of the year's required withdrawal, for the cards, and Engine D the household's year-end Traditional and Roth balances. §2 had the second read from the Withdrawal tab's rows, which hold the holdings' share only and miss
  an IRA or Roth account under Other accounts. No engine figure moved, checked to the bit (`t129` F-1).

**9.3 Settled while building.**
- *Money that runs out.* The Taxes and Withdrawal tabs grow Traditional money at different rates (D-9), so one can run out first and convert less that year: 9 of 750 household-years. One row would then show a conversion beside a balance of $0, so the tab names those years and gives both amounts.
- *HSA money* is in the Roth balance, because Engine D keeps the two in one tax-free pool. The note says so when the plan has one.
- *A spouse whose projected life ends before their first required withdrawal* has no card figure, and the card says why. A plan that starts after one was due shows the plan's first year.
- *The two balance cards above the table* are unchanged. On a plan with one-time costs before retirement, or cash put into a home, they now say they come before those costs.
- *Holdings of no tax type* are in neither balance. The first build counted them as Roth; `t109` caught it.
- *A plan that ends before the conversion years do* stops the table there.
- *The tag on the later years' boxes* ("B only") is gone. It was true of Step 3 alone, and the note under the boxes says so.

**9.4 Measured again after the build,** the same 750 household-years read from the rendered page: 0 differences from the other tabs in the conversion, taxable income, rate, MAGI or surcharge.

**9.5 For Release 2.** The bracket bar's *HEADROOM* adds the year's own conversion back and does not say so, and the RMD cards print a name's first word only (D-100, filed). D-101, also filed, is the Withdrawal schedule's and rare.

## §10 · Build record — Release 2, v6.67 (2026-12-27)

**10.1 Built as decided (FB-4 to FB-6 (a)).** One module-level function, `rothRoomYears`, works out the line, the room and the fill on Engines B, C and D. The table asks it once and the button once. No engine was edited (`t130` F-1). The choice of line is saved in `rothPlan` as `line`, and only when it is not the opening one.

**10.2 The figures against §3.**
- The room on the example is $3,898 in 2029 and $17,007 in 2030, as the trial had.
- From 2031 the filled amounts are lower than §3's: $67,062 where §3 has $69,896. §3 was worked with no cushion after the marketplace years, as FB-5 (b) says. FB-5 (a) puts one there.
- The solve takes about 126 ms for the slowest plan's fill, against 0.54 seconds in the trial.

**10.3 Settled while building.**
- *A year My Data's marketplace switch is holding.* The switch keeps income at the limit by swapping Traditional withdrawals for after-tax and Roth money. Larger conversions then leave income where it is, so income alone says almost any amount fits. The room ends where the switch would have to start, and a year already held has none.
- *The button's name.* It is *Set my years to the line*. The first name, *Fill every year to its line*, read as an instruction about money, and `t91` caught it.
- *The cushion box on My Data* was shown only with the marketplace switch. It now serves two lines, so it has its own box and is always shown.
- *The Medicare line is applied in every year,* even one whose premium year finds nobody on Medicare yet. The page says so.
- *Undo brings back amounts, not the line.* Picking a line changes no figure, so there is nothing to undo.
- *Three more columns* fit a 1280-pixel screen. On a phone the table scrolls in its own box, with the YEAR column staying in sight.
- *Step 3's marketplace table* had a column called *Room left* that is income under the line, not dollars to convert. It is now *Under it by*.

**10.4 §5's tests, all in `t130`.** Test 1 is stronger than written: one dollar past the room goes over, not $1,000.

**10.5 Left out, as §7 and §8 say:** state tax, and the years after the conversion window. Nothing in this scope is still to build.
