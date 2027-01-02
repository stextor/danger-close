# SCOPE — The Social Security cut, on every tab (D-111)

| | |
|---|---|
| Status | **FULFILLED. SHIPPED AT v6.76 (2027-01-01).** §7 is the build record. Steve, 2027-01-01: *"fix it by applying the cut on every tab (your recommendation)"* |
| Items | MissingFeatures **D-111**, filed here. **D-112** is filed and left open (§6) |
| Written against | v6.75, commit `078854a`, source `eaf8a9e41c76def845c72e3bdf1f98ed`, built `7fc432ef27bdecc5d181a96910deb9bb` |
| Date | 2027-01-01 |
| Ships as | v6.76. It changes the model, for a plan with the Social Security cut switched on |

## §1 · What is wrong

The Social Security tab has a switch: what if the trust fund runs short and every check is cut from a year you choose? Turning it on changes about half the app.

| Makes the cut (v6.75) | Keeps full benefits, and says so | Keeps full benefits and says nothing |
|---|---|---|
| Monte Carlo, Stress, the Roth comparison, the claiming grid, a line on the Dashboard | Withdrawal, Taxes, IRMAA, Backtest, Survivor (on the page); What Breaks (Field Manual only) | **Income**, and the income parts of **Grade** and **Ranking** |

*The example with "2033 → 78%". Measured on the live v6.75 page: no word on the Income tab changes.*

| From 2033, a month | Income tab, v6.75 | Right |
|---|---|---|
| Social Security, both checks | $4,600 | $3,588 |
| Shortfall from savings | $3,067 | $4,096, $17 of it the fixed pension, worth less by 2033 |

The Income tab also says it shows the *"same dates and amounts the Monte Carlo, Taxes, and Survivor tabs use"*, which is false of the Monte Carlo with the switch on.

**A second fault follows from the first.** The Monte Carlo takes its tax from the Taxes and IRMAA tabs. With the switch on it paid the smaller checks and was charged tax on the full ones.

## §2 · The code (v6.75, read by parser)

- The cut is one multiplier by calendar year, `ssDepletionFactor`. It was applied in `runMonteCarlo`, `runExtendedMC`, `runRothStrategies` and the claiming grid.
- Every other reader of a benefit paid it whole: Engines B, C and D, Backtest, What Breaks, Survivor, Income, Grade, Ranking, Stress' survivor sentence, the Social Security tab, My Data, and Ask AI's text.
- v6.75's earnings limit already has a version that works from cut checks, `ssLimitCut`. Every projection now reads that one.
- The marketplace table was not recalculated when the switch changed. Nothing showed it, because the income it reads did not move.
- **No rule of law is involved.** The percentages and years on the switch are the 2026 Trustees Report's and do not change here.

## §3 · Measured on a scratch copy

*The cut is 78% from 2033. Money left is at the end of the Withdrawal tab, in today's dollars. Success is the 30-year Monte Carlo, 4,000 paths.*

| Household | Money left: no cut | Cut, v6.75 | Cut, v6.76 | Lifetime tax, v6.75 → v6.76 | Success, v6.75 → v6.76 |
|---|---|---|---|---|---|
| The example, $70K converted | $1,982K | $1,982K | **$1,706K** | $200K → $184K | 93.1% → 93.8% |
| The example, nothing converted | $1,995K | $1,995K | **$1,706K** | $188K → $166K | 93.5% → 94.0% |
| A couple on $5,200 of benefits, spending $6,700 | $2,097K | $2,097K | **$1,798K** | $157K → $132K | 93.3% → 94.2% |
| The same, spending $9,000 | $1,165K | $1,165K | **$856K** | $159K → $150K | 38.1% → 38.8% |
| The same, spending $10,500 | $530K | $530K | **$213K** | $194K → $190K | 2.5% → 2.5% |
| One person, spending $4,500 | $2,036K | $2,036K | **$1,940K** | $75K → $68K | 99.3% → 99.4% |

**Two directions.** The yearly tabs read lower, by $96K to $317K here. The Monte Carlo reads a little higher, by up to 0.9 of a point, because it stops paying tax on money it never had. Both are the same correction.

With the switch off nothing moves, to the last digit.

## §4 · Decisions

Steve chose the direction: every tab. What follows from it, decided here and named in the release notes so it can be reversed:

- **FK-1 · What still shows scheduled amounts.** The Social Security tab's benefit tables, claim cards and breakevens, and My Data. They hold what SSA's statement says, and the tab has always kept them so the law can be seen beside the scenario. That tab's draw table, permanent gain and shortfall do count the cut: they are about savings, not about the law.
- **FK-2 · "Once everything has started."** On Income, Grade, Ranking and Backtest that now means once the cut has started too, when that is later. It is the lower figure and the one that lasts. A grade can move: on the example, Income Floor goes from B to B-.
- **FK-3 · The Income tab** gets a card that starts with the cut, a line in its timeline, and a row in its list that takes the cut off in plain sight.
- **FK-4 · Say it everywhere.** The switch is remembered between visits, so someone can forget it is on. The line at the top of every page now carries it, and each tab that pays the checks says so.
- **FK-5 · A year after the plan ends** (3033 typed for 2033) changes nothing. The Social Security tab now says that instead of showing a cut that never comes.

## §5 · What it ships with

- `t139`, on both builds. The main test is a twin: a 75% cut from a plan's first year must come to exactly what the same plan reads with benefits three quarters the size, in every projection and on every tab.
- A parser check that every function reading a benefit is on a list, with how often it applies the cut. A new reader fails it.
- v6.75's figures to the bit with the switch off.
- Negative controls: each place that applies the cut is broken in turn.

## §6 · Out of scope

- **A cut that deepens.** The Trustees have the payable share falling slowly after the first year (78% to 62% by 2100). The switch applies one flat percentage and says so.
- **D-112, filed.** The Income tab's figure *after the payments end* counts every check, even one that starts later. With both spouses claiming at 70, it counts a check two years before it arrives. Older than this release and not caused by the cut.
- Changing the Trustees' figures, which are refreshed each June.

## §7 · Build record — v6.76 (2027-01-01)

**7.1 The shape of it.** One multiplier, `ssDepletionFactor`, in five more projections, always on the benefit and before anything is worked out from it. Two helpers hold what the screens need: `steadyYear`, the first year everything has started, the cut with it, and `ssSteady`, the household's checks then.

**7.2 The twin.** A cut to 75% from a plan's first year has to read as the same plan with benefits three quarters the size. §C compares 259 results of ten kinds on seven plans; §W compares 19 tabs as they are drawn, word for word but for the sentences that name the cut. It passed the first time it was run. On v6.75 only the Roth comparison passes it.

**7.3 What the odd plans found, before the tests did.** Seven plans were put through the page by hand.
- A cut that starts before anyone has claimed split one Income card into two identical ones. It now starts a card only if a check is being paid.
- A cut that starts in the month spouse B goes on Medicare changed the gap's rate for two reasons, and the line named one. It names both.
- The cut card on the Social Security tab left out the raise at 67 that v6.75 brought in, so it and the Income tab were $70 a month apart for a couple with B at work.
- D-112 (§6).

**7.4 The marketplace table.** §2 says it was not recalculated when the switch changed. That was true of the code and could not be seen: the switch is on another tab, and opening the Roth tab works the table out again. The cut is on the table's list of inputs now, and `t139` R-1 holds the result.

**7.5 Existing suites.** A run of every existing suite on the new build turned up eight that needed a change, and none showed a figure wrong. `t6`, `t102`, `t111`, `t119` and `t138` F-2 and K-2 read the source of functions this release changed, or count who reads a benefit. `t98` and `t100` expected the sentences that said What Breaks keeps full Social Security under the cut; `t100` C-10 pressed the button and expected its figures to hold, and they now fall. `t138` B-12 expected the Withdrawal tab to pay in full. `t33` had no entry for the new build in a table of pinned figures; the figures did not move. On the v6.75 leg all eight ask what they asked before.

**7.6 What the planted faults found.** Of 38, one missed at first, and the app was not wrong. It took one input off the marketplace table's list, which nobody can see: the switch is on another tab, and opening the Roth tab works the table out again. The fault now keeps the table from before the switch, and R-1 catches it.
