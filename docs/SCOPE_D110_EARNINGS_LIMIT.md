# SCOPE — Social Security's limit on earnings (D-110), and a wrong start date in words (D-109)

| | |
|---|---|
| Status | **FULFILLED. SHIPPED AT v6.75 (2027-01-01).** FJ-1 to FJ-4 all (a) (Steve, 2027-01-01). §8 is the build record |
| Items | MissingFeatures **D-110** and **D-109**, both filed at v6.74. This scope corrects what D-110 says (§1) |
| Written against | v6.74, commit `fd7a4c0`, source `76c7ccbcaec885dfe0ab9980de94df51`, built `e19f8d7e48d226db11a20363e9fe37f1` |
| Date | 2027-01-01 |
| Ships as | v6.75. It changes the model, for plans where someone claims Social Security before 67 and still works |

## §1 · What is wrong

Before full retirement age, Social Security holds back $1 of benefit for every $2 a person earns over a yearly limit: $25,560 for 2027. **At 67 it raises the check, for good, to make up for the months it held back.** The app does neither. It pays the early check in full and never raises it.

*A couple. A has retired. B earns $60,000 until 2033, claims at 63 in March 2029, and is due $1,500 a month. B's Social Security, in today's dollars:*

| Year | v6.74 | Right |
|---|---|---|
| 2029 (from March) | $15,000 | $0 |
| 2030 | $18,000 | $2,951 |
| 2031 | $18,000 | $3,639 |
| 2032 | $18,000 | $4,310 |
| 2033 (67 in March) | $18,000 | $22,222 |
| Every year after | $18,000 | $23,067 |

By hand, 2030: the limit grows with the plan's inflation (2.535%) to $27,554 by then. ($60,000 − $27,554) ÷ 2 = $16,223, which is $15,049 in today's dollars. $18,000 − $15,049 = $2,951. B claimed 48 months early and has money held back in 41 of them. So at 67 the check is worked out as if B had claimed 7 months early: $1,922 a month in place of $1,500.

**I filed this as optimistic. That is only half right, and it was my error.** The early years do read too high, by $58,101 here. But the raise is worth $5,067 a year, and B is ahead from 2044, at 78. Over a whole plan the two roughly cancel, and the plan is as likely to read too low as too high (§3). What stays wrong is the years: too much income before 67, too little after, and the tax and marketplace figures that follow from them.

**D-109.** On the Income tab, *Fixed income sources* says spouse B's Social Security starts "At retirement", whatever date B claims. It is a fixed phrase in the source. Spouse A's row gives the month and the planned age. Words only; the figures are right.

## §2 · The law, and what the code does

**The law**

- The limit for 2027 is $25,560. In the year someone turns 67 it is $67,920, $1 is held back for every $3, and only earnings before the birthday month count. From that month there is no limit. *(SSA, Exempt Amounts Under the Earnings Test.)*
- SSA holds back whole checks from the start of the year until the amount is covered. *(20 CFR 404.434.)*
- A worker's earnings also hold back a husband's or wife's benefit paid on that worker's record. Someone living on a spouse's record with a job of their own loses only their own benefit. *(20 CFR 404.415.)*
- A month that is held back in full **or in part** counts toward the raise at full retirement age, for the spouse's benefit too. *(SSA manual, POMS RS 00615.482; 20 CFR 404.412.)*
- Wages and self-employment profit count. So do contributions to a 401(k), because they are part of gross wages. Pensions, annuities, interest and investment gains do not. *(SSA publication 05-10069.)*
- **Tax.** The tax code counts benefits "received" (26 U.S.C. §86(d)(1)). IRS Publication 915 says an amount held back for work can be shown both as paid and as repaid on Form SSA-1099, and the taxable figure is the difference. So a benefit held back is not income. I found no one sentence from the IRS that says so outright, and the scope rests on those two together.

**The code (v6.74, read by parser)**

- Social Security is paid in ten places: the Roth, Taxes, IRMAA and Withdrawal projections, Backtest, What Breaks, and four in the two Monte Carlos.
- Each already adds a spouse's benefit from one shared rule (v6.47). This can go in the same way: one rule, ten places that read it.
- Who earned what in a year already has one answer, `workEarners`, which the payroll tax uses. It covers job rows, B's salary and self-employment.
- The $25,560 is in the source already. Only My Data's warning reads it. The $67,920 is not there.
- **No test household meets the limit**, which is why nothing caught this.

## §3 · Measured on a scratch copy

Success is the 30-year Monte Carlo in the base scenario, 3,000 to 4,000 paths. Money left is at the end, converting nothing, in today's dollars.

| Household | Held back | Money left, v6.74 → right | Success, v6.74 → right |
|---|---|---|---|
| B earns $40,000, claims 63 | $22K | $1,727K → $1,738K | 90.2% → 90.1% |
| B earns $60,000, claims 63 | $58K | $1,788K → $1,833K | 91.0% → 91.1% |
| B earns $90,000, claims 63 | $69K | $1,856K → $1,918K | 92.3% → 92.4% |
| The $60,000 couple, spending $9,000 a month | $58K | $1,019K → $998K | 78.5% → 77.6% |
| The same, spending $10,000 | $58K | $631K → $612K | 56.8% → 55.6% |
| One person, part-time $36,000 for 5 years, claims 62 | $26K | $1,655K → $1,689K | 98.3% → 98.2% |
| A earns $60,000 and claims 62; B has no record and is paid on A's | $86K | $1,486K → $1,604K | 90.9% → 91.0% |

A plan that is short of money early reads a little worse. Most others read the same or better.

**The marketplace credit is where it is plainly wrong.** A couple retires from their main jobs in 2027, at 62 and 61. A claims at 62 and has a $60,000 job until 2031. They buy marketplace coverage at $2,200 a month.

| 2027 | v6.74 | Right |
|---|---|---|
| Income counted for the credit | $92,100 | $74,880 |
| The line | $86,560 | $86,560 |
| Credit for the year | **$0** | **$18,747** |

**The claim-age grid on the Social Security tab gives a different answer.** For a B who earns $60,000 until 67 and lives to 90, it names 62 as B's best age. Counting what would be held back, it is 65. At $90,000 it is 66. The gap in lifetime money is small, but the tab is where someone goes to choose.

**The Roth comparison moves a little.** In the twelve households I measured, today's pick would cost between nothing and $18K.

**What does not move.** The example and the 20 other households I ran are identical in the Roth, Taxes, IRMAA, Withdrawal and Monte Carlo projections. So is anyone earning under the limit, and anyone who claims at 67 or later. Backtest and What Breaks are drawn inside their tabs, so the scratch copy left them alone; they are measured at build.

## §4 · Decisions

**FJ-1 · How much of the rule?**

- **(a) Hold back before 67, and raise the check at 67. Recommended.** It is the whole rule, and the two halves pull against each other.
- (b) Hold back only, as the cautious choice. I measured it and advise against it. The $10,000-a-month couple would read 48.9% against a right answer of 55.6%. That is further off than today's 56.8%.
- (c) Words only: correct the warning and leave the figures.

**FJ-2 · Does the Social Security tab follow?**

- **(a) Yes: the claim-age slider and the grid count it at each age. Recommended.** Otherwise the tab that helps choose a claim age is the one place that still pays checks that would not arrive.
- (b) Put a sentence on the tab and leave its figures. Less work, and the grid would go on naming 62 for someone who works to 67.

**FJ-3 · The figures that say "once every check has started"** (Grade, Ranking, Dashboard, Backtest, Survivor and Stress)

- **(a) They count the raised check, dated at 67. Recommended.** They would then agree with the projections.
- (b) They stay at the benefit entered on My Data, a little low. The pages would say so.

**FJ-4 · Someone who claims before A retires, while still working.** The projections start when A retires, so they never pay those early checks. The months still count toward the raise.

- **(a) Count them, from the salaries on My Data. Recommended.** If A claims at 62 in 2027 on a $120,000 salary and retires in 2029, all 24 checks are held back and A's check rises $320 a month at 67. Money left goes from $1,318K to $1,414K.
- (b) Leave them out. Simpler, and the plan reads low.

## §5 · What it ships with

- One rule, worked out month by month, that all ten places read. Nothing changes for a plan with nothing held back, to the last digit.
- Both limits for 2026 and 2027, dated, refreshed each fall with the wage base. Later years grow with the plan's inflation. The real limits follow wages, which usually rise faster, so this is the cautious side.
- The limit tests each person's own earnings: job rows, B's salary, and a self-employed person's whole profit. A joint job row is split in half, as the payroll tax does.
- If one spouse dies and the other is under 67 and still working, the limit applies to the check the survivor keeps.
- The Income tab shows the years a check is held back and the raise at 67.
- A standing line on the Monte Carlo, Withdrawal, Taxes, Roth and Social Security tabs whenever it applies. For example: "Spouse B works and claims before 67, so Social Security holds back $58,101 in 2029–2032, and pays $422 more a month from March 2033." A standing line replaces a one-time notice.
- My Data's warning covers both people and says what the plan now does. Today it says the projections do not hold anything back.
- **D-109:** spouse B's row gives the month and the planned age, in the same words as spouse A's. A test fails if either row says "At retirement".
- Ask AI's fact list, the Field Manual, METHODOLOGY, and the D-110 row corrected and closed, with D-109.
- A new suite, `t138`: the table in §1 by hand to the dollar in every projection; the year of turning 67; a claim part-way through a year; a spouse's benefit held back by the worker's job; two people working at once; self-employment; the survivor; a plan that starts mid-year; the marketplace couple; the grid. Also a check that a plan with earnings under the limit is identical to v6.74. Planted-fault controls for each.

## §6 · Not in this release

- **A bigger benefit from working longer.** SSA also refigures the benefit when a late year of pay beats an early one. The benefit stays as entered.
- **SSA's special monthly rule for the first year of retirement.** Jobs in the app run for whole calendar years, so it cannot come up.
- **Checks already held back before the plan's own year.** The app does not know about them. The plan reads slightly low for someone who claimed early years ago and is still working.
- **Full retirement ages below 67.** The app uses 67 for everyone. From 2027, anyone still under full retirement age was born in 1960 or later, so 67 is right for them.
- **When SSA makes up a partly held-back month.** It can hold the whole check and pay the difference the next January. The app keeps it in the year it belongs to.

## §7 · Size and risk

Medium, and larger than v6.74 if FJ-2 and FJ-3 are both (a). The rule itself is small. The care goes into the order SSA charges the months in, the spouse's benefit, and keeping the display tabs in step with the projections.

I ran the 39 existing suites closest to this with the limit switched on: 2,006 checks, 4 of which move (`t33` F-3, `t128` G-13, `t137` A-7 and G-1). All four use plans where someone works and claims before 67, so they would be re-pinned with the reason written beside them. The screens and the full comparison with v6.74 run at build.

D-110 stays Low–Medium. Its direction changes from "optimistic" to "either way".

## §8 · Build record — v6.75 (2027-01-01)

**8.1 Built as decided.** FJ-1 to FJ-4, all (a).

**8.2 The shape of it.** One function, `ssLimitFor`, works out month by month what is held back from each person's checks and what the check gains at 67. The ten places that pay Social Security each add one term from it. With nothing held back that term is zero, so nothing else can move.

**8.3 The hand case.** §1's table gives $22,222 for 2033 and $23,067 after. The build gives $22,220 and $23,064: it rounds the raised check to the dollar, $1,922 a month, as the app rounds every other benefit.

**8.4 The build was compared with the scratch copy this scope was measured on.** They were written separately. On twelve households at two spending levels the Withdrawal, Taxes, Roth and Monte Carlo results agree to the rounding. Two differ on purpose. The IRMAA tab pays a claim's whole first year, so the build holds back the same share of it. And the scratch copy stopped holding anything back once one spouse had died; the build goes on, from the check the survivor keeps, as §5 says.

**8.5 One thing the scope missed: the Social Security cut scenario.** With it on, the same dollars come out of smaller checks, so more checks are held back. Only the Roth comparison, the Monte Carlo and the claiming grid make that cut. My first version also changed the tabs that keep scheduled benefits. Each now works from the checks it pays. By hand in `t138` B-12.

**8.6 The Social Security tab needed more than the slider and the grid.** Its benefit cards, cumulative table, both breakeven cards, survivor figures and draw table all read the same answer now. When every check before 67 would be held back there is no breakeven, and the card says so.

**8.7 My Data's line** compares what is typed with the limit for the year it falls in, not 2027's. A fixed $26,000 salary is over 2027's limit and under 2029's.

**8.8 The check I trust most.** When a job holds back every check before 67, claiming at 63 has to come to what claiming at 67 does. `t138` F-1 asks that of every engine on five couples, and U-3 of Backtest and What Breaks. F-1's 108 results agree.

**8.9 Existing suites.** A run of every existing suite on the new build turned up eleven that needed a change, and none of them showed a figure wrong. `t6`, `t86`, `t102`, `t109`, `t111`, `t113`, `t115` and `t119` read the source of functions this release changed, or count who reads a benefit. `t111` also expected the Field Manual to say the earnings test is missing. `t137` compares pay with rent on a couple who claim at 63, and pay now holds back Social Security where rent does not, so it claims at 67 there; its Income-tab cards have one more, and My Data's old warning is gone. Two are not about this release. Today is the first day of 2027, and `t92` had a hand figure that was right only in 2026, while `t128` G-13 asked for more than two held years where a plan saved in 2027 has two, on v6.74 as well. §3 named four suites that would move. Only `t137` did: `t33` builds its own plan by hand, without the limit, and I had put `t128`'s change down to the limit when it was the new year.

**8.10 What the planted faults found.** Of 45, three missed at first, and in none was the app wrong. Two stopped the suite instead of failing a check, because the suite read a figure that a build without the limit does not have; it now goes on. The third was listed against spouse B's breakeven card, which works from the plan's claim age and not the slider's; that card has a planted fault of its own now.
