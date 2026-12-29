# SCOPE — contributions counted by the month, on every tab (D-103)

| | |
|---|---|
| Status | **FULFILLED. SHIPPED AT v6.69 (2026-12-28).** FD-1 (a) and FD-2 (a) (Steve, 2026-12-28: *"build with recommendations"*). §8 is the build record |
| Items | MissingFeatures **D-103**. **D-105** (new, found here) is described in §6 and not fixed |
| Written against | v6.68, source `046e3b2a6720b91eb30f27827de86082`, built `13a40f0b3b003631a55cb61d3dfcce9a`, repo `f731b15` |
| Date | 2026-12-28 |
| Would ship as | v6.69. It changes the model, and moves figures on most plans that have contributions |

## §1 · What is wrong

Two parts of the app count the same contributions differently:
- **The Monte Carlo** counts the months left, starting with the month the plan was saved.
- **Every other projection** counts whole years: the retirement year less the plan's year. A plan saved in December gets all twelve months of that year again.

The example retires in January 2029 and adds $2,850 a month outside its HSA:

| Plan dated | Other tabs add | Monte Carlo adds | Too much |
|---|---|---|---|
| January 2026 | $102,600 | $102,600 | $0 |
| April 2026 (the example as it opens) | $102,600 | $94,050 | $8,550 |
| September 2026 | $102,600 | $79,800 | $22,800 |
| December 2026 | $102,600 | $71,250 | $31,350 |
| January 2027 | $68,400 | $68,400 | $0 |

The excess grows by one month's contributions each month, then drops to zero on January 1.

**A correction to the register.** D-103 says up to a full year, $34,200 on the example. It is eleven months, $31,350, because December itself is still to come. The $34,200 is how far the total falls overnight on January 1.

**A spouse still working after the first has retired has the same fault.** That spouse's contributions are added year by year, and the plan's own year is counted whole. In December that is $24,000 instead of $2,000 on $2,000 a month.

### What it does to the figures

A scratch copy with the fix in §3, against v6.68. All plans are dated December 31, 2026, under BULL-LEANING with $70,000 a year converted. Money is in today's dollars.

| Plan | Money at retirement (What Breaks, Backtest) | Withdrawal tab, end of plan | Lifetime tax |
|---|---|---|---|
| The example | $1,863K to $1,834K | $1,996K to $1,943K | $201K to $195K |
| Retiring 2033, larger savings and a bonus | $2,091K to $2,043K | $2,520K to $2,439K | $232K to $226K |
| About a third of the example's money, retiring 2031, $5,000 a month | $813K to $765K | $305K to $218K | $106K to $101K |
| First spouse retired in 2026, second saving $2,000 a month to 2031 | no change | $1,668K to $1,626K | $188K to $184K |

- **The fault is optimistic.** It matters most to a household with little saved and a lot still going in.
- **The Monte Carlo reads slightly better after the fix,** by 0.4 of a point or less above $500K on the plans measured. It counts contributions correctly already, but its tax comes from the Withdrawal tab, which was drawing on too much money.
- **The example moves as it opens,** by $8,550 of contributions. Its Withdrawal tab ends at $1,982K instead of $1,996K, and its lifetime tax is $199,744 instead of $201,370.
- **A plan dated in January does not move.**

## §2 · Every place (by parser)

- **The formula** is in one function, `contribAccrual`. Two functions read it: `openingAccrual` (Withdrawal, What Breaks, Backtest) and `retireStartBalances` (Taxes, IRMAA, the Roth tab).
- **The later spouse's contributions** come from `laterBContribAt`. It is called in the Withdrawal, Taxes, IRMAA, Backtest and What Breaks projections, and in the yearly list built from it for the Roth comparison.
- **My Data's line, *Projected added by retirement*,** has a copy of the formula, because it previews what is typed before it is saved.
- **The two Monte Carlo engines** count correctly and are not touched.

## §3 · The fix

1. **One helper counts the months** from the plan's month to January of the retirement year, with the plan's month included. That is the Monte Carlo's rule, and the one the app uses for one-time expenses before retirement.
2. **The yearly bonus** is counted as the Monte Carlo pays it, in the first quarter of each year. A plan dated January, February or March counts all, two thirds or one third of that year's. From April on, it counts none.
3. **A later spouse's first year** counts the months left in it.
4. **My Data's line** shows months and where they start: *"25 months, from December 2026"* instead of *"3 yrs"*. It uses the same helper, so the copy of the formula goes. It also says that Save & Apply counts again from the day you save.
5. **The wording** in the Field Manual and METHODOLOGY that says contributions run from the plan's year is corrected.

Contributions still go in at face value with no growth or raises, and HSA money still stays out of these balances.

## §4 · Decisions for Steve

**FD-1 · How to count.**
- **(a) By the month, as the Monte Carlo does. Recommended.** Every tab then agrees, and nothing jumps on January 1. Overnight, the example's money at retirement would change by about $2,000. Today it changes by about $27,000.
- (b) Whole years only, starting next January. Simpler and always on the cautious side, but it leaves out money that will be saved. A plan dated January 2026 would lose a full year it counts correctly now, and the tabs would still disagree with the Monte Carlo.

**FD-2 · D-105, a plan whose retirement year has passed (§6).**
- **(a) Build this release first, and give D-105 its own scope right after it. Recommended.** D-105 reaches further: it changes where every projection but the Monte Carlo starts. Mixing the two would make neither set of moved figures traceable.
- (b) Do D-105 first. From January 1 it affects anyone with a 2026 retirement year, while this fault is at its smallest in January.

## §5 · Tests it ships with

A new suite, `t132`, on both builds. The v6.68 leg records the fault as a dated known defect.
1. **By hand:** all twelve months on the example and on a plan with a bonus.
2. **EXTINCTION:** on every fixture household and every month, each tab's contributions equal the Monte Carlo's own, quarter by quarter, to the cent, HSA aside.
3. **EXTINCTION, by parser:** nothing counts contributions from a difference of years, and My Data has no formula of its own.
4. **A later spouse,** including one whose partner has already retired: the first year counts the months left.
5. **January 1:** the same plan dated December 31 and January 1 differs by one month's contributions.
6. **Nothing else moves:** a plan dated in January, and a plan with no contributions, match v6.68 to the bit in every engine and on every tab.
7. **My Data's line** in the rendered app, before and after a save.
8. Planted faults for each of these.

**Existing suites.** 127 of the current ones were run on the scratch copy, and 92 checks in 28 suites turned red: `t19`, `t23`, `t24`, `t26`, `t28`, `t29`, `t40`, `t42`, `t57`, `t58`, `t71`, `t72`, `t81`, `t93`, `t94`, `t95`, `t100`, `t107`, `t108`, `t109`, `t112`, `t121`, `t123`, `t124`, `t125`, `t128`, `t129`, `t130`. Those 28 are green on v6.68 in the same folder. The example is dated April, so its measured figures move. Each is worked out again and changed only where this rule is the reason. `t22` and the three layout suites (`t45`, `t47`, `t48`) were not part of that run.

## §6 · Found here and not fixed: D-105

**A plan whose retirement year has passed starts over from that year.** Every projection but the Monte Carlo begins at the retirement year, even when it is behind us. The Withdrawal, Taxes, IRMAA and Roth tabs take today's money back to that year, then spend and convert through years the household has already lived. What Breaks and Backtest start today's money in that year too, before Social Security had begun for some households. In the retirement year itself, the whole year is charged however late in it the plan is dated.

Measured on one couple, dated January 4, 2027, with the same $1,647,000, the same spending and $70,000 a year converted. Only the retirement year typed differs:

| Retirement year typed | Years already gone | Spent in them | Converted in them | Withdrawal tab, end of plan | Monte Carlo above $500K: BULL-LEANING, BASE |
|---|---|---|---|---|---|
| 2027 | 0 | $0 | $0 | $2,161K | 97.4%, 92.1% |
| 2024 | 3 | $124K | $221K | $2,128K | 97.9%, 93.4% |
| 2022 | 5 | $279K | $378K | $2,008K | 98.1%, 94.2% |
| 2018 | 9 | $644K | $715K | $1,673K | 98.5%, 95.5% |

- **The Withdrawal tab reads low,** because it pays for those years twice.
- **The Monte Carlo reads high.** Its tax comes from those tabs, which believe years of conversions are already done.
- **Everyone reaches this** the January after they retire, if they go on using the app. The Roth tab marks the years that have passed, but no tab says the figures are off.
- **Until it is fixed,** typing the current year as the retirement year avoids most of it.

## §7 · Out of scope

- **Inflation in whole years.** A plan dated December 31, 2026 carries three years of inflation to 2029. Balances and spending both do, so in today's dollars they mostly cancel.
- **Raises, and growth on contributions,** which stay out by the rule set at v5.10.
- **HSA contributions,** which only the Monte Carlo counts, by design.

## §8 · Build record — v6.69 (2026-12-28)

**8.1 Built as decided.** FD-1 (a) as §3 gives it. FD-2 (a): D-105 is filed in the register, stays open, and gets its own scope next. Neither Monte Carlo engine was edited (`t132` F-3).

**8.2 The shape of it.** `contribMonthsTo` counts the months and `contribBonusesTo` the bonuses. `contribFace` is the one formula. `contribAccrual` calls it for the engines, and My Data's line calls it on what is typed. `laterBContribAt` takes the difference of two counts, so any later year is still twelve months.

**8.3 The figures in §1 were measured again on the build** and are the scratch copy's, to the dollar.

**8.4 How `t132` reads the Monte Carlo.** It takes the engine's own planned path with the plan's contributions and without them, removes each quarter's growth, and so gets back what the engine put in each quarter. The other tabs are held to that, on 528 plans.

**8.5 Existing suites.** The 28 in §5 were re-gated, and `t8`, `t9` and `t97` with them, because they read My Data's old line or its formula. Each has a v6.68 figure and a v6.69 one. Where a suite has a model of its own, the model now counts the months and the figure follows from it. Where the figure was a measurement, it was measured again. A small helper, `qa/months_v669.mjs`, holds the count for the suites' models.
- `t124` needed a different household. At spending half as high again every strategy now runs out, so it uses 1.49 times, where some run out and some last.
- The strategy order in `t123` changed in one place: without the home-move cash, *none* and *under IRMAA* trade third and fourth place.

**8.6 A smaller bug on the same line.** The old line counted a retirement year typed as 2029.5 as three and a half years. It now reads the whole year, as a save does.
