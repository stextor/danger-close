# Changelog

## v6.76 — the Social Security cut, on every tab (D-111)

**A modelling change, for plans with the Social Security cut switched on.** `docs/SCOPE_D111_SS_CUT_EVERYWHERE.md`; Steve, 2027-01-01: *"fix it by applying the cut on every tab"*. Built on v6.75 (source `eaf8a9e4…`).

**What was wrong.** The Social Security tab has a switch that cuts every check from a year you choose, in case the trust fund runs short. It reached about half the app.
- **Made the cut:** Monte Carlo, Stress, the Roth comparison, the claiming grid.
- **Kept full benefits and said so:** Withdrawal, Taxes, IRMAA, Backtest, What Breaks, Survivor.
- **Kept full benefits and said nothing:** Income, and the income parts of Grade and Ranking.

So one plan gave two answers. And the Monte Carlo takes its tax from the Taxes and IRMAA tabs, so it was charged tax on checks it had not paid.

*The example, with the "2033 → 78%" choice, a month from 2033:*

| Income tab | v6.75 | v6.76 |
|---|---|---|
| Social Security, both checks | $4,600 | $3,588 |
| Shortfall from savings | $3,067 | $4,096 |

*(The cut is $1,012. The other $17 is the pension, which the steady state now reads in 2033, when the last change comes, and not in 2031.)*

**What changed.**
- **Every projection pays the smaller checks** from the year of the cut, and works out tax, IRMAA, the marketplace credit and the draw from savings on them.
- **Income** has a card that starts with the cut, a line in the timeline, and a row in the list that takes the cut off in plain sight. Coverage, shortfall, the gap and the draw after the last payment ends all count it.
- **Grade, Ranking and Backtest** count it in the figures for when everything has started. A grade can move: the example's Income Floor goes from B to B-.
- **Dashboard** gives the floor and the draw the cut leaves. **Survivor** works each case on the checks paid in that year and says what a later cut leaves. **Stress** does the same in its survivor sentence.
- **The Social Security tab's** draw table, permanent gain and shortfall count it. Its benefit tables, claim cards and breakevens keep the scheduled amounts, as before, so the law can be seen beside the scenario.
- **The top line of every page says when the cut is on,** and so does each tab that pays the checks. The switch is remembered between visits. Ask AI is told too.
- **A year after the plan ends** (3033 typed for 2033) changes nothing, and the tab now says so.

**What it does.** A cut to 78% from 2033, in the app's default scenario. Money left is at the end of the Withdrawal tab; tax is over the plan; both in today's dollars. Success is the 30-year run, 4,000 paths.

| Household | Money left: no cut | With the cut, v6.75 → v6.76 | Lifetime tax, v6.75 → v6.76 | Success, v6.75 → v6.76 |
|---|---|---|---|---|
| The example, $70K converted a year | $1,982K | $1,982K → $1,706K | $200K → $184K | 93.1% → 93.8% |
| The example, nothing converted | $1,995K | $1,995K → $1,706K | $188K → $166K | 93.5% → 94.0% |
| A couple on $5,200 a month of benefits, spending $6,700 | $2,097K | $2,097K → $1,798K | $157K → $132K | 93.3% → 94.2% |
| The same, spending $9,000 | $1,165K | $1,165K → $856K | $159K → $150K | 38.1% → 38.8% |
| The same, spending $10,500 | $530K | $530K → $213K | $194K → $190K | 2.5% → 2.5% |
| One person, spending $4,500 | $2,036K | $2,036K → $1,940K | $75K → $68K | 99.3% → 99.4% |

- **The yearly tabs read lower,** because they now pay the cut.
- **The Monte Carlo reads the same or up to a point higher,** because it stops paying tax on money it never had.

**Who does not move.** Every plan with the switch off. Every engine is v6.75's to the bit on 27 plans, and so is a cut dated after the plan ends.

METHODOLOGY gains *The Social Security cut, in every projection (v6.76)*, and four older statements are corrected. **D-112** is filed: on the Income tab, the figure after the payments end counts a check that has not started yet. It is older than this release. The four version sites read v6.76.

**MC parity:** ten of ten identical.

**Tests.**
- **`t139_ss_cut.mjs` (new, both legs;** the v6.75 leg pins the fault). **§A:** by hand, on the Withdrawal, Taxes and IRMAA tabs: the cut, one in force already, one that never comes, one beside the limit on earnings, a survivor, a marketplace year. **§C:** EXTINCTION — a cut to 75% from the first year is the same plan with benefits three quarters the size, in 259 results of ten kinds on seven plans. **§F:** EXTINCTION — every function that reads a benefit is on a list with how often it makes the cut, and no text says a tab keeps full benefits. **§G:** nothing moves with the switch off. **§H, §K, §U:** the rendered pages. **§W:** the twin on every tab, word for word. **§R:** what is worked out again. **§I:** the Field Manual and METHODOLOGY. **§P:** the built page in Chromium at four widths.
- **Re-gated:** eight suites, none for a figure that was wrong. `t6`, `t102`, `t111`, `t119` and `t138` F-2 and K-2 read the source of functions that changed. `t98` B-8 and `t100` C-1, C-2, C-6 and C-10 expected What Breaks to keep full Social Security under the cut, and `t138` B-12 expected it of the Withdrawal tab. `t33` has a row for the new build in its pinned table, with the same figures. The v6.75 leg of each asks what it did before.
- **Registered.** `v676` by an AST registration, and by hand in the suites that pin a build pair. `runsuite.sh` lists `t139`; `qa-baseline/dom_entry_v676.jsx` is new; the test shim exposes the new helpers.

**Counts**, from the full suite run from the packaged copies:
- **15,102 app checks across 138 app suites, 0 failed, 0 DIED**: 8,147 current-leg, 6,470 prior-leg (v6.75), 236 and 239 in the two attribution runs, MC parity 10/10 identical.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **15,222**, 0 failed.
- Against v6.75, the current leg (+37): `t139` +40 (new) and `t138` −3 (its comparisons with v6.74 run only beside that build). The prior leg (+58): `t139` +14 (new) and `t138` +44 (v6.75 is now the prior build, and answers all of it but the comparisons and the built page; v6.74 had 10 checks).

**Controls.** `qa/tools/controls_v676_ss_cut.py`, run on a copy of the run folder: **38 of 38 as expected**, files restored. One missed at first: it changed something nobody can see (§7.6 of the scope). It was replaced by one that shows, and that one and the unmutated build were run again.

**Disclosed.**
- **One flat share.** The Trustees have the payable share falling slowly after the first year, to 62% by 2100 on the retirement fund alone. The switch keeps the first year's.
- **The cut starts in January** of the year chosen.
- **A Monte Carlo path** pays the plan's own tax, worked out once, as it always has.

**Not tested:** Safari, Firefox and a real phone.

**Provenance.** Source `b142b87d491702a5fd50dc57437ef392` · built `index.html` `5cb153179439ee56a3c992bc6936e2f6` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.75 — Social Security's limit on earnings (D-110), and a wrong start date in words (D-109)

**A modelling change, for plans where someone claims Social Security before 67 and still works.** `docs/SCOPE_D110_EARNINGS_LIMIT.md`: FJ-1 to FJ-4, all (a), as Steve decided on 2027-01-01. Built on v6.74 (source `76c7ccbc…`).

**What was wrong.** Before full retirement age, Social Security holds back $1 of benefit for every $2 a person earns over a yearly limit, $25,560 for 2027. At 67 it raises the check, for good, to make up for the months it held back. The app did neither.

**One couple.** A has retired. B earns $60,000 until 2033, claims at 63 in March 2029, and is due $1,500 a month. B's checks are held back in 41 of the 48 months before 67, so from 67 the check is what a claim 7 months early would have brought: $1,922 a month.

| B's Social Security, today's dollars | v6.74 | v6.75 |
|---|---|---|
| 2029 (from March) | $15,000 | $0 |
| 2030 | $18,000 | $2,951 |
| 2031 | $18,000 | $3,639 |
| 2032 | $18,000 | $4,310 |
| 2033 (67 in March) | $18,000 | $22,220 |
| Every year after | $18,000 | $23,064 |

**What changed.**
- **Every projection holds back and raises:** Withdrawal, Taxes, IRMAA, the Roth comparison, both Monte Carlo runs, Backtest, What Breaks. Nothing new to type.
- **Each person's own pay counts:** job rows, a salary on My Data, a self-employed person's profit. A joint job row is half each. Pensions, rent and investment income do not count.
- **The year someone turns 67** has the higher limit, $67,920, and $1 for every $3, on what is earned before that month.
- **A spouse paid on the worker's record** loses a share when the worker earns too much. A spouse's own job takes only from that spouse.
- **A survivor** under 67 who works has it taken from the check the survivor keeps.
- **A claim made before A retires** counts toward the raise, from the salaries on My Data.
- **A benefit held back is not income** for tax or for the marketplace credit.
- **The Social Security tab** counts it at each claim age: the sliders, the tables, both breakeven cards and the claiming grid.
- **Grade, Ranking, Dashboard, Backtest, Survivor and Stress** count the raised check in the figures that say "once every check has started".
- **The tabs say so.** My Data, Income, Social Security, Withdrawal, Roth, Taxes and Monte Carlo each have a line when it applies, and Ask AI is told.
- **D-109:** the Income tab's list said spouse B's Social Security starts "At retirement" whatever date B claims. It now gives the month and the planned age.

**What it does.** Spending $6,700 a month unless it says otherwise ($4,500 for the one person). Money left is at the end with nothing converted, in today's dollars; it and the amounts held back are in the app's default scenario. Success is the 30-year run in the base scenario, 4,000 paths.

| Household | Held back | The raise at 67, a month | Money left, v6.74 → v6.75 | Success, v6.74 → v6.75 |
|---|---|---|---|---|
| B earns $40,000, claims at 63 | $22K | $156 | $1,727K → $1,738K | 89.3% → 89.0% |
| B earns $60,000, claims at 63 | $58K | $422 | $1,788K → $1,833K | 90.3% → 90.3% |
| The same, spending $9,000 a month | $58K | $422 | $1,019K → $998K | 78.5% → 77.6% |
| B earns $90,000, claims at 62 | $81K | $578 | $1,844K → $1,917K | 91.5% → 91.6% |
| A earns $120,000 until 2029, claimed at 62 in 2027 | $54K | $320 | $1,318K → $1,414K | 86.2% → 87.0% |
| A earns $60,000, claims at 62; B is paid on A's record | $86K | $640 | $1,486K → $1,604K | 89.8% → 90.0% |
| One person, part-time $36,000 for 5 years, claims at 62 | $26K | $200 | $1,655K → $1,689K | 98.2% → 98.3% |

- **The two halves nearly cancel.** A plan that is short of money early reads a little worse, and most others the same or better.
- **The marketplace credit was plainly wrong:**

| 2027, a couple on a marketplace plan; A claims at 62 and earns $60,000 | v6.74 | v6.75 |
|---|---|---|
| Income counted for the credit | $92,100 | $74,880 |
| The line | $86,560 | $86,560 |
| Credit for the year | $0 | $18,747 |

- **The claiming grid names another age.** For a B who earns $60,000 until 67 and lives to 90, it named 62 as B's best age. It now names 65.
- **The best Roth amount can change.** For the $60,000 couple it was $130K a year and is $90K; the difference at the end is $3K.

**Who does not move.** Anyone who earns under the limit, claims at 67 or later, or has stopped work before claiming, and the example. Every engine is v6.74's to the bit on 27 such plans, in two scenarios. For a couple whose B earns $25,000, and for the example, every tab reads word for word the same, D-109's words apart. One exception: where a stress test or a Monte Carlo path has one spouse die early, the other may be under 67, at work and living on the dead spouse's check, and then the limit applies to it whatever age they planned to claim.

**The register was wrong.** D-110 said "optimistic". That looked at the early years alone. The raise at 67 is the other half.

METHODOLOGY gains *Social Security's limit on earnings (v6.75)*, and two older statements are corrected. The four version sites read v6.75.

**MC parity:** ten of ten identical.

**Tests.**
- **`t138_earnings_limit.mjs` (new, both legs;** the v6.74 leg pins both faults). **§A:** the couple above by hand, in every engine. **§B:** the rules one at a time, each against a separate month-by-month count in that year's own dollars. **§C:** the marketplace couple. **§D:** the limits held. **§F:** EXTINCTION — with every check before 67 held back, a claim at 63 comes to what a claim at 67 does, in every engine; every reader of a benefit is on a list. **§G:** nothing else moves. **§H:** the rendered app. **§W:** every tab of two plans, word for word against v6.74. **§I:** the Field Manual and METHODOLOGY. **§P:** the built page in Chromium at four widths.
- **Re-gated:** eleven suites, none for a figure that was wrong. `t6`, `t86`, `t102`, `t109`, `t111`, `t113`, `t115` and `t119` read the source of functions that changed. `t137` A-7, H-2, H-13, H-14 and P-2 use a couple who work and claim early, so part of the benefit is now held back, and F-3 lists one more reader of the income rows. **Two began to fail because the year turned,** on v6.74 as well: `t92` had a hand figure that was right only for a plan saved in 2026, now worked out from the year it is saved in, and `t128` G-13 asked for more than two held years where a plan saved in 2027 has two.
- **Registered.** `v675` by an AST registration, and by hand in the suites that pin a build pair. `runsuite.sh` lists `t138`; `qa-baseline/dom_entry_v675.jsx` is new; the test shim exposes the new helpers.

**Counts**, from the full suite run from the packaged copies:
- **15,007 app checks across 137 app suites, 0 failed, 0 DIED**: 8,110 current-leg, 6,412 prior-leg (v6.74), 236 and 239 in the two attribution runs, MC parity 10/10 identical.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **15,127**, 0 failed.
- Against v6.74, the current leg (+56): `t138` +59 (new) and `t137` −3 (its comparisons with v6.73 run only beside that build). The prior leg (+53): `t138` +10 (new) and `t137` +43 (v6.74 is now the prior build, and answers all of it but the comparisons and the built page; v6.73 had 13 checks).
- **Three checks failed in the full run, all on the v6.74 leg,** and none was a fault in the app. `t128` G-13 asked for more than two held years, and from January 1 there are two on both builds. `t137` P-1 and P-2 opened the built page in the run folder, which is v6.75's. Both suites were corrected, and `t138` the same way for the next release. The three were run again on both builds from freshly packaged copies, 0 failed; the counts above include that run. No other file changed.

**Controls.** `qa/tools/controls_v675_earnings_limit.py`, run on a copy of the run folder: **45 of 45 as expected**, files restored. Three missed at first: two stopped the suite instead of failing a check, and one was listed against a card it cannot reach. The suite and the list were corrected, and those three, one new fault and the unmutated build were run again.

**Disclosed.**
- **Later years' limits** grow with the plan's inflation. The real ones follow wages, which usually rise faster, so the app holds back a little more than SSA would.
- **SSA's monthly rule for the first year of retirement** is not modeled. Jobs in the app run for whole calendar years.
- **Checks held back before the plan's own year** are not known to the app, so a plan reads slightly low for someone who claimed early years ago and still works.
- **SSA can hold a whole check** for a partly held month and pay the difference the next January. The app keeps it in the year it belongs to.
- **A bigger benefit from working longer** is not modeled. The benefit stays as entered.
- **A Monte Carlo path** holds back the amount worked out at the plan's own inflation, as it pays the tax worked out at the plan's own.

**Not tested:** Safari, Firefox and a real phone.

**Provenance.** Source `eaf8a9e41c76def845c72e3bdf1f98ed` · built `index.html` `7fc432ef27bdecc5d181a96910deb9bb` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.74 — the pay of a spouse who retires later counts (D-75)

**A modelling change, for couples where the second spouse works on after the first retires.** `docs/SCOPE_D75_LATER_SPOUSE_PAY.md`: FI-1 to FI-4, all (a), as Steve decided on 2026-12-31. Built on v6.73 (source `4d8f028e…`).

**What was wrong.** Every projection starts when the first person in the plan (A) retires. If the second (B) works on, My Data already held B's salary and the year B stops. No projection used the salary.
- **With only the salary entered,** the plan read worse than it was. The Roth, Taxes, IRMAA and marketplace pages worked from too little income, which could change the best Roth amount.
- **With the pay typed in as a job row,** B's contributions were counted twice: the same dollars paid for spending and went into savings. The plan read better than it was.

**One year of it.** B earns $60,000 and puts $500 a month into a pre-tax 401(k). The couple has a $4,800 pension and spends $80,400.

| 2027 | v6.73, salary on My Data | v6.73, pay in a job row | v6.74, either way |
|---|---|---|---|
| Pay counted toward spending | $0 | $60,000 | $54,000 |
| Drawn from savings | $75,600 | $15,600 | $21,600 |
| B's contributions added to savings | $6,000 | $6,000 | $6,000 |
| Pay in taxable income | $0 | $60,000 | $54,000 |
| Payroll tax | $0 | $4,590 | $4,590 |

**What changed.**
- **B's salary counts as income** in every projection until the year before B retires, at the same amount every year. Nothing new to type.
- **B's contributions come out of it.** Both kinds come out of the cash. The pre-tax kind comes out of taxable income too. Neither comes out of payroll tax. Never more than the pay.
- **Job rows are counted once.** The salary only makes up what B's job rows do not reach. A second job on top of the salary needs both entered as rows.
- **The pay stops** when B retires or dies, on a Monte Carlo path too, and the contributions stop with it. Before, a path on which B died early kept adding them.
- **Pennsylvania** taxes the contribution, so it stays in that state's tax.
- **My Data** says which years the salary counts. It warns when B puts money in with no pay entered to take it from, and when B claims Social Security before 67 while earning over the yearly limit ($25,560 for 2027).
- **The Income tab** has a phase for B still working, prices a gap that outlasts B's job in two parts, and leaves the pay out of the steady state.
- **A plan saved before v6.74** that moves says so once, on My Data, Roth and Monte Carlo, until Save & Apply.

**What it does.** A couple who retire in 2027 and 2033 and spend $6,700 a month, with $500 a month contributed. 30-year success in the base scenario, and what is left with nothing converted, in today's dollars:

| B's pay | v6.73, salary only | v6.73, pay in a job row | v6.74 |
|---|---|---|---|
| $40,000 | 86.1%, $1,518K | 91.3%, $1,782K | 90.9%, $1,738K |
| $60,000 | 86.1%, $1,518K | 93.0%, $1,882K | 92.6%, $1,858K |
| $90,000 | 86.1%, $1,518K | 94.0%, $1,959K | 93.7%, $1,945K |
| $140,000 | 86.1%, $1,518K | 94.5%, $1,960K | 94.5%, $1,960K |

- **The best Roth amount can change.** v6.73 picks *Fill 12%* for all four couples. With the pay counted, that is still best at $40,000 and $60,000. At $90,000 it is $120K a year, and the old pick would cost $94K. At $140,000 the old pick would cost $284K.
- **The double count grows with the contribution.** At $1,500 a month it was worth $131K to the couple with $40,000 of pay.
- **A marketplace credit can go.** A retires at 62 on a marketplace plan and B earns $90,000. v6.73 gave a $9,437 credit for 2027 on $48,714 of income. The income is $89,220, over the $86,560 line, and there is no credit.

**Who does not move.** Couples who stop together, couples where B stops first, one person, a plan with no pay entered for B, and the example. Every engine is v6.73's to the bit on 28 such plans, in two scenarios, and for a couple who stop together every tab reads word for word the same.

**The register was wrong.** D-75 said "conservative where a job row is entered". That looked at income tax alone. The contributions counted twice are larger, and optimistic.

METHODOLOGY gains *The pay of a spouse who retires later (v6.74)*, and two older statements are corrected. The four version sites read v6.74.

**MC parity:** ten of ten identical.

**Tests.**
- **`t137_later_spouse_pay.mjs` (new, both legs;** the v6.73 leg pins both faults). **§A:** 2027 by hand, to the dollar, in every engine. **§B:** what comes out of the pay. **§C:** beside job rows. **§D:** which years, with deaths, the ±1 year buttons and a plan dated in July. **§E:** state tax. **§F:** EXTINCTION — a salary is a fixed job row, bit for bit, in every engine; the same dollars are never spent and saved; every reader of the income rows is on a list. **§G:** nothing else moves. **§H:** the rendered app. **§I:** the Field Manual and METHODOLOGY. **§P:** the built page in Chromium at four widths.
- **Re-gated:** seven suites, none for a figure. `t86`, `t109`, `t116` and `t119` read the source of functions that changed. `t103`: a new saved field. `t120`: Pennsylvania's row has a new mark. `t108`: three of its 65 pairs have a job row that now pays for the contribution and are `t137`'s, and the Field Manual's v6.44 note changed.
- **Registered.** `v674` by an AST registration, and by hand in the suites that pin a build pair. `runsuite.sh` lists `t137`; `qa-baseline/dom_entry_v674.jsx` is new; the test shim exposes the new helpers.

**Counts**, from the full suite run from the packaged copies:
- **14,898 app checks across 136 app suites, 0 failed, 0 DIED**: 8,054 current-leg, 6,359 prior-leg (v6.73), 236 and 239 in the two attribution runs, MC parity 10/10 identical.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **15,018**, 0 failed.
- Against v6.73, the current leg (+57): `t137` +61 (new) and `t136` −4 (its comparisons with v6.72 run only beside that build). The prior leg (+22): `t137` +13 (new) and `t136` +9 (v6.73 is now the prior build, and answers all of it but the comparisons; v6.72 had 18 checks).
- **One check failed in the full run,** on the v6.73 leg of `t103`: its list of saved fields named the new one on both builds, and v6.73 does not have it. The list was corrected and `t103` was run again on both builds from freshly packaged copies, 38 of 38 each; the counts above include that rerun. No other file changed.

**Controls.** `qa/tools/controls_v674_later_spouse_pay.py`, run on a copy of the run folder: **43 of 43 as expected**, files restored. Three of them missed at first: two checks were tightened and one expectation was corrected, and those three were run again.

**Disclosed.**
- **Social Security's limit on earnings** is not applied. My Data warns when it would be. Now filed as D-110; the app pays that benefit in full, which is optimistic.
- **An employer match** in B's contribution box does not come out of pay in real life. The app takes it out, so such a plan reads slightly low. The text under the box says so.
- **New Jersey** taxes contributions to an IRA, 403(b) or 457 plan, but not to a 401(k). The app treats B's as a 401(k)'s.
- **Not modeled:** raises (a job row can have them), more Social Security from the extra years, saving pay that is left over, and whether B's job offers cover that would bar A from a marketplace credit.
- **A plan whose salary was already allowed for another way,** such as a lower spending figure, now counts it twice until that is undone. The notice says so.

**Not tested:** Safari, Firefox and a real phone.

**Provenance.** Source `76c7ccbcaec885dfe0ab9980de94df51` · built `index.html` `e19f8d7e48d226db11a20363e9fe37f1` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.73 — an unspent required withdrawal pays the year's tax (D-107); a marketplace credit is no longer lost by mistake (D-108)

**A modelling fix in the Roth tab's comparison and grid. No other tab moves.** `docs/SCOPE_D107_RMD_PAYS_TAX.md`: FH-1 (a), as Steve decided on 2026-12-31. Built on v6.72 (source `747ae611…`).

**What was wrong (D-107).** From 73 or 75 the law makes a household take money out of its Traditional accounts each year. What it did not spend went into after-tax savings at the end of the year. The year's tax was paid before that, by selling investments or out of Roth, while the cash sat there.

**One year of it.** The example in 2039, converting nothing, must take $66,954 and spends $45,379 of it. That leaves $21,575, and the year's tax is $9,628. v6.72 took the $9,628 from Roth and saved the $21,575. Now the cash pays it, and Roth ends the year $10,061 higher. The total is the same that year; more of it is in Roth, where it is never taxed again.

**What was wrong (D-108).** In a year on a marketplace plan, a conversion can cost a household part of its premium credit, and the app works out what it must sell to make that up. The income the credit is figured on counted the gain on that whole sale, even when the after-tax account held less. One couple with $86,020 of real income, under the $86,560 line for two, read as $104,719 and lost a $29,609 credit. It happened to them again two years later.

**What changed.**
- **The withdrawal cash** pays the year's tax, the Medicare surcharge and a lost marketplace credit. Unspent income still goes first (v6.72). Nothing is sold, taken from Roth or withheld from a conversion until both are gone. What is left is saved, as before.
- **The credit's income** counts a sale no larger than the after-tax account.
- **The Roth tab and the Field Manual** say what pays first.

**What it does,** in today's dollars:

| Plan, retired in 2027 | Converting nothing | Best strategy | Most any strategy gains |
|---|---|---|---|
| The example | $1,333K → $1,335K | Fill 12%, $1,389K, no change | $2.5K |
| Pension $4,000, spends $6,700 | $2,223K → $2,227K | $100K, $2,347K → $2,348K | $4.7K |
| Pension $2,500, spends $6,700 | $2,033K → $2,039K | Fill 12%, $2,087K → $2,092K | $10.7K |
| Ages 74 and 73, pension $2,000, spends $6,700 | $1,792K → $1,800K | converts nothing | $7.3K |
| Ages 74 and 61, pension $2,000, spends $6,700 | $2,042K → $2,057K | Under IRMAA → Fill 12% | $15.7K |
| Ages 74 and 61, pension $4,000, spends $6,700 | $2,400K → $2,411K | Under IRMAA, $2,558K → $2,562K | $12.2K |

- **27 plans, 25 strategies each:** 299 of 675 results move, and the best strategy changes on one plan. The most any falls is $121.
- **54 cases of a couple of 74 and 61:** 899 of 1,350 results move, by about $23K at most, and the best strategy changes in five.
- **Some results fall,** by $3,286 at most. Money the cash paid out is not there to spend later, so a little more comes from Traditional; in the larger falls that crosses a Medicare line in one later year.
- **D-108,** on 144 marketplace cases with tax paid from savings: 9 of 3,600 results move, by up to $51K, and none falls. A couple spending $50 a month more than the worst of them lost $102K to it.

**A plan with no withdrawal left unspent and no marketplace year does not move.** Every other engine is v6.72's to the bit on 29 plans, in two scenarios. On one of them every tab was read, and the Roth tab alone differs.

**D-107 was filed too small.** The register said $7K at most on 27 plans. That run covered 6 of the 25 strategies. Over all 25 it is $10.7K on the same plans.

METHODOLOGY gains *An unspent required withdrawal (v6.73)*, and five older lines are corrected. The four version sites read v6.73.

**MC parity:** ten of ten identical.

**Tests.**
- **`t136_rmd_pays_tax.mjs` (new, both legs;** the v6.72 leg pins both faults). **§A:** 2027 by hand, to the dollar: all of the tax, part of it, a sale that no longer happens, a conversion with tax withheld, a Medicare surcharge, a lost credit, a plan dated in July. **§B:** D-108's couple by hand. **§C:** EXTINCTION, from the balances — in a year that ends with withdrawal cash, no account paid a bill; and every year's books. **§D:** EXTINCTION, by parser — every gain counted as income comes from a sale held to its account. **§E:** *Stay under IRMAA* stays under, and the credit's income is the year's income. **§F:** four plans' estates. **§G:** nothing else moves. **§H:** the rendered app, every tab against v6.72's. **§I:** the Field Manual and METHODOLOGY.
- **Re-gated:** three suites. `t124`: the example's no-conversion estate is $1,335K. `t76`: one break-even year goes from 2061 to 2063. `t135`: marketplace years with nothing left after tax are back in its check of the credit's income.
- **Registered.** `v673` by an AST registration, and by hand in the suites that pin a build pair. `runsuite.sh` lists `t136`; `qa-baseline/dom_entry_v673.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **14,819 app checks across 135 app suites, 0 failed, 0 DIED**: 7,997 current-leg, 6,337 prior-leg (v6.72), 236 and 239 in the two attribution runs, MC parity 10/10 identical.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **14,939**, 0 failed.
- Against v6.72, the current leg (+27): `t136` +31 (new) and `t135` −4 (its comparisons with v6.71 run only beside that build). The prior leg (+34): `t136` +18 (new) and `t135` +16 (v6.72 is now the prior build, and answers all of it but the comparisons and the built page; v6.71 had 17 checks).

**Controls.** `qa/tools/controls_v673_rmd_pays_tax.py`, run on a copy of the run folder: **22 of 22 as expected**, files restored. In the first pass two were silent. One showed a weak check in `t136`: the comparison for a run handed no spending skipped every plan that names a marketplace premium, which is all of them. It now runs on all 29 plans, and the fault turns red. The other changed a word its plan does not show, and was corrected.

**Disclosed.**
- **The order is the model's.** A household could pay the tax some other way and keep the cash. Cash first is the simplest reading and usually the best one.
- **The Withdrawal tab** still puts what is unspent into savings and charges no tax, so its balances do not match the comparison's.
- **A break-even year can move** where the two paths run side by side for years. On 27 plans 645 of 648 are the same, and three that had none now have one. In one test case, one spouse living to 100, 2061 becomes 2063.

**Not tested:** Safari, Firefox and a real phone.

**Provenance.** Source `4d8f028e862c26210a8b88a6f712fd7f` · built `index.html` `8a9c1be3e00ec3fcc6ac31ee9cc83b9b` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.72 — income above spending pays the year's tax (D-91)

**A modelling fix. It raises results on plans with income above their spending in some year, and moves no other plan.** `docs/SCOPE_D91_UNSPENT_INCOME.md`: FG-1 to FG-4 (a), as Steve decided on 2026-12-30. Built on v6.71 (source `93ed4071…`).

**What was wrong.** When Social Security, a pension and other income came to more than the household spends, the app dropped the difference. That is a choice, and it stays. But the Roth comparison and the Monte Carlo then took the tax on that income out of savings, as if the unspent income were not there to pay it. So past a point, more income made a plan look worse. One couple, spending $6,700 a month, in today's dollars:

| Pension a month | Best estate in the Roth comparison, v6.71 | v6.72 | Monte Carlo, 30 years, BASE: chance of ending above $500K, v6.71 | v6.72 |
|---|---|---|---|---|
| $0 | $1,593K | $1,593K | 91.5% | 91.5% |
| $1,000 | $1,790K | $1,790K | 92.2% | 92.2% |
| $2,000 | $1,987K | $1,987K | 92.3% | 92.3% |
| $3,000 | $2,042K | $2,188K | 91.6% | 93.9% |
| $4,000 | $1,990K | $2,347K | 90.3% | 96.4% |
| $6,000 | $1,876K | $2,432K | 87.5% | 97.1% |
| $8,000 | $1,763K | $2,450K | 83.5% | 97.1% |

**One year of it.** The $4,000 couple in 2027 has $103,200 coming in and spends $80,400, so $22,800 is left over. The tax is $4,842. v6.71 took it from their $1,647,000; now the $22,800 pays it.

**What changed.**
- **In the Roth comparison and its grid,** unspent income pays the year's tax, Medicare surcharge and any lost marketplace credit first. The accounts pay what is left, in the order they did.
- **In the Monte Carlo** (6-year, 30-year and the stress tests), each quarter's unspent income pays that quarter's tax, then a one-time cost in the same quarter.
- **A guardrail's spending cut is not counted as income.** In a bad run the cuts repeat year after year. Counting them would have lifted the example's 30-year success under BASE from 85.3% to 89.7% for nothing it did.
- **Long-term-care costs and the mortgage what-if** still come from savings.
- **What is left after those bills is still not saved,** and the app now says so. The Roth and Monte Carlo tabs show a line on a plan with such years: how many, what the extra pays, and that the rest is not counted.

**What it does to six plans:**

| Couple, retired in 2027 | Unspent income, whole plan | Estate at $70,000 a year | Best strategy | Success, BULL-LEANING | Success, BASE |
|---|---|---|---|---|---|
| Pension $4,000, spends $6,700 | $310K | $1,989K → $2,335K | $60K → $100K | 96.6% → 99.1% | 90.3% → 96.4% |
| Pension $2,500, spends $6,700 | $24K | $2,051K → $2,084K | Fill 12% → the same | 97.4% → 97.6% | 92.1% → 92.5% |
| Pension $6,000, spends $8,000 | $418K | $1,874K → $2,335K | Under IRMAA → $110K | 95.2% → 99.1% | 87.5% → 96.3% |
| Rental $3,000 with a COLA, spends $6,700 | $166K | $1,873K → $2,073K | $60K → $70K | 97.6% → 98.8% | 92.6% → 95.5% |
| Social Security $4,600, spends $4,000 | $195K | $2,164K → $2,363K | $180K → Fill 12% | 98.3% → 99.2% | 94.2% → 97.1% |
| One person, pension $3,000, spends $4,500 | $205K | $1,674K → $1,905K | Under IRMAA → $70K | 99.5% → 99.9% | 98.6% → 99.5% |

Over every strategy an estate rises by $17K to $484K on these six. The strategy that reads best changes on five of them, and v6.71's pick costs up to $69K. The 6-year success rate at the top of the app moves by about half a point at most.

**A plan whose income never tops its spending does not move.** Every engine is v6.71's to the bit on 21 such plans, in two scenarios, with the tax paid from savings and withheld. On two of them every tab was read, and each is word for word as it was.

**D-91 was filed as Low and for the Roth comparison alone.** It was wider, and Medium. **D-107 is filed** (Low): an unspent required withdrawal goes to savings at year end and does not pay that year's tax first. **D-108 is filed** (Low, rare, older than this release): in a marketplace year, the income the credit is figured on can count a sale larger than the after-tax account holds.

METHODOLOGY gains *Income above spending (v6.72)*, and three older lines are corrected. The Field Manual says it in §7 and §13. The four version sites read v6.72.

**MC parity:** ten of ten identical.

**Tests.**
- **`t135_unspent_income.mjs` (new, both legs;** the v6.71 leg pins the fault). **§A:** one couple's 2027 by hand, to the dollar, in the Roth comparison (all of the tax, part of it, a conversion with tax withheld, a plan dated in July) and on both Monte Carlos' planned path. **§B:** the books of every year of eleven plans, with what paid the bills as its own line. **§C:** EXTINCTION — more income never lowers a plan. **§D:** EXTINCTION — a tax or a cost the income covers takes nothing from savings on any path, and a guardrail's cut is not income. **§E:** *Stay under IRMAA* stays under, and its estimate is the year's income. **§F:** by parser, all eight charges are handed the same figure, from one function. **§G:** nothing else moves. **§H:** the rendered app, every tab against v6.71's. **§P:** the built page in Chromium (`qa/tools/unspent_income_page.py`). **§I:** the Field Manual and METHODOLOGY.
- **Re-gated:** three suites. `t83` reads the source's new form of the charges. `t124`'s yearly books take off what unspent income paid. `t128` counts one more call of the Withdrawal plan.
- **Registered.** `v672` by an AST registration, and by hand in the suites that pin a build pair. `runsuite.sh` lists `t135`; `qa-baseline/dom_entry_v672.jsx` is new, and `qa-baseline/shim.txt` exposes the new functions.

**Counts**, from the full suite run from the packaged copies:
- **14,758 app checks across 134 app suites, 0 failed, 0 DIED**: 7,970 current-leg, 6,303 prior-leg (v6.71), 236 and 239 in the two attribution runs, MC parity 10/10 identical.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **14,878**, 0 failed.
- Against v6.71, the current leg (+32): `t135` +39 (new) and `t134` −7 (its comparisons with v6.70 run only beside that build). The prior leg (+42): `t134` +25 (v6.71 is now the prior build, and answers all of it but the comparisons and the built page; v6.70 had 19 checks) and `t135` +17 (new).

**Controls.** `qa/tools/controls_v672_unspent_income.py`, run on a copy of the run folder: **37 of 37 as expected**, files restored. In the first pass two were silent, because `t135` was too weak: nothing checked the income a marketplace year's credit is figured on, and the mortgage check could not tell a payment out of savings from one out of income. One check was added (E-2) and one corrected (D-3b). Both faults then turned red. A third named a check its fault could not reach; its list was corrected.

**Disclosed.**
- **What is left is not saved.** On the six plans that is $0 to $59K over the whole retirement, in today's dollars.
- **The tabs count years; the Monte Carlo works in quarters.** A year with a large one-time cost can be under water as a whole and still have quarters with income to spare. The Monte Carlo then uses them, and the line does not count that year. The same goes for a path where one spouse dies early, with *Stochastic longevity* on, and leaves the survivor with more income than spending.
- **More income can still lower a result by a little** where it crosses a Medicare line: one step in 288, by $187 in the test. An approach that sizes its own conversion moves by up to $3,411 a step (76 steps in 288).
- **The Monte Carlo's tax is the plan's, on every path.** A path whose spending has been raised has less unspent income to pay it with, and a path that has cut spending is not credited.

**Not tested:** Safari, Firefox and a real phone.

**Provenance.** Source `747ae611f47baf79cada9d51b19f732f` · built `index.html` `f403be2f1324b3f8115880da26474ad9` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.71 — the first projected year is counted by the month (D-106), and two display fixes (F-40, F-41)

**A modelling fix. It moves figures only on plans in or past their retirement year and dated February to December.** `docs/SCOPE_D106_FIRST_YEAR.md`: FF-1 to FF-4 (a), as Steve decided on 2026-12-29. Built on v6.70 (source `228a7ba0…`).

**What was wrong.** When a plan's own year was the first year projected, the yearly tabs counted all twelve months of it. A plan saved in December spent, converted and grew a whole year that was nearly over. My Data stamps the date at each save, so most saves were affected.
- **It went both ways.** A household that draws a lot paid for months already lived. One that draws little was given growth that had already happened.
- **A one-time cost already paid was charged again.** A $40,000 roof in March took $69K off the end of a plan dated in July.
- **The Income tab counted its gap from January.** One couple dated December 2027 was told *65 months* and *$410,800* until Social Security. It is 54 months and $332,700.

**The test for it** is New Year. A plan dated December 20 and the same money dated January 4 should read nearly the same. Withdrawal tab, end of plan, BULL-LEANING, retired in 2027, in today's dollars:

| Couple | v6.70, any month of 2027 | April | July | October | December | January 4, 2028 |
|---|---|---|---|---|---|---|
| Draws $85K a year before Social Security | $1,589K | $1,609K | $1,629K | $1,649K | $1,662K | $1,671K |
| Draws $20K, converts $70K | $2,161K | $2,155K | $2,150K | $2,144K | $2,141K | $2,141K |
| Draws $20K, no conversions | $2,181K | $2,174K | $2,168K | $2,161K | $2,157K | $2,158K |

On 21 test households the jump at New Year was as much as $57K. It is now at most $7K.

**What changed.**
- **Money moves for the months left:** spending, Social Security, pensions, other income, required withdrawals, Roth conversions and growth. The plan's own month counts whole, as the Monte Carlo has it.
- **The tax return stays the whole year's,** because brackets, deductions and Medicare's tiers work on a year's income. The first rows on the Taxes and IRMAA tabs do not move. Where a tab pays that tax out of the balance (the Roth comparison and What Breaks), it pays the share for the months left.
- **The first year's conversion:** the months gone are taken to have gone to plan. A July plan with $70,000 typed for 2027 has $35,000 still to move.
- **January's price step.** The app raises every price by a whole year's inflation each January. The balance is now raised then too, by the inflation of the months already gone. Nothing is earned by it.
- **A one-time cost dated before the plan's month** is not charged. One still ahead is charged in full.
- **Backtest and What Breaks,** for a plan dated April or later: the months left earn average returns, and the market history or the crash starts the next January. Cut to the months left, a crash that began in the first year mostly disappeared.
- **Months to Social Security** on the Income, Social Security, Grade and Exit Plan tabs count from the plan's month.
- **The tabs say so.** The first Withdrawal row reads *2027* with *Jul–Dec* under it, the average withdrawal rate leaves the part year out, and the line on seven tabs says what that tab counts by the month and what it does not.
- **F-40:** the Verify tab no longer scrolls sideways on phones from 360 to 371 px. The cause filed with it was wrong; it was four formulas typed without spaces.
- **F-41:** two sentences have their missing space, on Taxes and Backtest.

**The Monte Carlo was not edited,** and it always counted the months left. The tax it pays comes from the yearly tabs, so it moves a little. Chance of ending above $500K, dated December, four runs of 20,000 paths each:

| Couple | Preset | v6.70 | v6.71 | January 4, 2028 |
|---|---|---|---|---|
| Draws $20K, converts $70K | BULL-LEANING | 97.6% | 97.5% | 97.6% |
| | BASE | 92.9% | 92.6% | 92.9% |
| Draws $85K | BULL-LEANING | 89.7% | 89.0% | 89.3% |
| | BASE | 74.5% | 73.1% | 73.8% |

**A plan still to retire, or dated in January, does not move.** Every engine, both Monte Carlos, Backtest and What Breaks are v6.70's to the bit on 105 plans. Every tab reads word for word as it did, but for F-40's formulas and F-41's spaces.

METHODOLOGY gains *The first year, by the month (v6.71)*. The Field Manual's §13 note is brought up to date. The four version sites read v6.71.

**MC parity:** ten of ten identical.

**Tests.**
- **`t134_first_year.mjs` (new, both legs;** the v6.70 leg pins each fault). **§A:** one July plan's first year by hand, to the dollar: spending, income, conversion, growth, tax and the price step. **§B:** the New Year test, on 21 households and the three couples above. **§C:** EXTINCTION — no one-time cost already paid is charged on any tab, and none still ahead is missed. **§D:** the first tax and Medicare rows are the whole year's in every month. **§E:** Backtest's and What Breaks' first bad year is a whole one. **§F:** a year held under the marketplace limit. **§G:** nothing else moves, and by parser every use of the Taxes and IRMAA engines is handed the whole of the Withdrawal tab's figures. **§H:** the rendered app, every tab against v6.70's. **§P:** the built page in Chromium, the Verify tab at every pixel from 320 to 460 (`qa/tools/first_year_page.py`). **§I:** the Field Manual and METHODOLOGY.
- **Re-gated:** ten suites. `t133` holds the first year counted whole on v6.70's leg and by the month on v6.71's. `t100`, `t108` and `t123` take the part year and January's step into their hand figures. `t93` dates the household it compares with the prior build in January. `t14`, `t91`, `t111`, `t125` and `t129` read the source's new form.
- **Registered.** `v671` by an AST registration, and by hand in the suites that pin a build pair. `runsuite.sh` lists `t134`; `qa-baseline/dom_entry_v671.jsx` is new, and `qa-baseline/shim.txt` exposes the new functions.

**Counts**, from the full suite run from the packaged copies:
- **14,684 app checks across 133 app suites, 0 failed, 0 DIED**: 7,938 current-leg, 6,261 prior-leg (v6.70), 236 and 239 in the two attribution runs, MC parity 10/10 identical.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **14,804**, 0 failed.
- Against v6.70, the current leg (+51): `t134` +56 (new) and `t133` −5 (its comparisons with v6.69 run only beside that build). The prior leg (+46): `t133` +27 (v6.70 is now the prior build, and answers all of it but the comparisons; v6.69 had 12 checks) and `t134` +19 (new).
- In the full run `t91` and `t93` failed one check each on the v6.71 leg. One reads how the source writes the year's conversion, and the other compared a plan dated after January with v6.70's. Both checks were brought up to date and the two suites were run again alone, all passing.

**Controls.** `qa/tools/controls_v671_first_year.py`, run on a copy of the run folder: **61 of 61 as expected**, files restored. In the first pass 55 were. Three of the other six showed that `t134` was too weak: its one-time costs were typed as monthly rows, nothing checked that only the months' draw leaves the balance, and the Social Security row's amount was not read. Those checks were corrected and one was added (A-8b). The other three were faults planted wrongly. All six then turned red.

**Disclosed.**
- **The app cannot know how much of this year's conversion is done.** It assumes the months gone went to plan. Someone who converts every December, or converted it all in the spring, is off by up to the year's amount, moved between two accounts. Measured in the Roth comparison, no strategy differed by more than $10K.
- **The lifetime tax total on the Taxes tab** includes the whole first-year return, and says so. It reads higher than the tax still to be paid: $138K dated December against $130K dated the next January, on a couple already taking required withdrawals.
- **What is left at New Year** is December itself, and January's new tax tables measured against amounts typed in December's dollars. In the Roth comparison it is worth at most $12K on most strategies and at most $38K on the 24% fill, and the December plan is mostly the lower one. On a couple who draws little, v6.70 was slightly high there and v6.71 is slightly low.
- **The retirement year itself** is still taken as retired from January while it is ahead.

**Not tested:** Safari, Firefox and a real phone.

**Provenance.** Source `93ed40714988da803d7fa458687affb6` · built `index.html` `2503a3abcd0c0beff48a9523c5772d67` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.70 — a plan that has already retired starts from its own year (D-105), and the mortgage what-if opens at $0 (F-39)

**A modelling fix. It moves figures only on plans whose retirement year has begun or passed.** `docs/SCOPE_D105_PAST_RETIREMENT.md`: FE-1 to FE-4 (a), as Steve decided on 2026-12-29. Built on v6.69 (source `0d7cf348…`).

**What was wrong.** Every projection but the Monte Carlo started at the retirement year. While that year is ahead, this is right. Once it had passed:
- **The Withdrawal, Taxes, IRMAA and Roth tabs, What Breaks and Backtest took today's money back to it** and spent and converted in years already lived. They read low.
- **The Monte Carlo read high,** because the tax it pays comes from those tabs, and they believed years of conversions were already done.
- **Three stress tests lost their crash.** AI Bubble Burst, Stagflation and Sequence of Returns put their bad years at the retirement year. Two or three years later no bad year was left in the run, and nothing said so.

One couple dated January 4, 2027, with $1,647,000 and $70,000 a year converted. Only the retirement year typed differs:

| Retirement year typed | Withdrawal tab, end of plan | Monte Carlo above $500K (BULL-LEANING) | AI Bubble Burst, 10th percentile |
|---|---|---|---|
| 2027 | $2,161K, unchanged | 97.4%, unchanged | $985K, unchanged |
| 2024 | $2,128K, now $2,161K | 97.8%, now 97.4% | $1,532K, now $985K |
| 2022 | $2,008K, now $2,161K | 98.2%, now 97.4% | $1,551K, now $985K |

**What changed.**
- **Every projection starts in the plan's own year** once the retirement year has passed. When you retired is kept apart from where the projection starts: cash from a home move, which is already in the balances by then, is not counted again.
- **A line on seven tabs says so:** *"You retired in 2022. This projection starts in 2027, the year this plan is dated."*
- **The first year is still counted whole,** whatever month the plan is dated, and the same line now says that. The Monte Carlo counts the months left (D-106, filed).
- **The three stress tests** put their bad years at the first year still to come. For a plan dated April or later in its own retirement year, that is the next January. The recovery note is back.
- **The Medicare surcharge in the first two years** is set by income two years earlier, which no tab projects. For a year already lived in retirement, the first projected year's income stands in, in that year's dollars. The IRMAA tab marks those rows *already lived*. My Data's box for the last working years still sets a working year.
- **The retirement-year buttons:** one once retirement has passed, two in the retirement year itself.
- **The Roth tab** has no boxes for years already gone. Amounts saved for them stay with the plan and are not used.
- **The Monte Carlo tab** no longer shows an accumulation run from the retirement year on.
- **F-39: the mortgage what-if opens at $0,** all cash. It opened at $125,000 for everyone. No other figure reads it.

**A plan still to retire does not move.** Every engine, both Monte Carlos, the stress tests and the buttons are v6.69's to the bit on 42 plans, and every tab reads word for word as it did.

METHODOLOGY gains *Where a projection starts (v6.70)*. The Field Manual's §13 has a note. The four version sites read v6.70.

**MC parity:** ten of ten identical.

**Tests.**
- **`t133_past_retirement.mjs` (new, both legs;** the v6.69 leg pins each fault). **§A:** the first year by hand, the stress tests' year, the line and the buttons. **§B:** EXTINCTION — no projection has a year already gone, on 210 plans: every household dated in each of the ten years after it retires. **§C:** the same plan with the current year typed gives the same figures, to the bit. **§D:** a home move is never counted twice, and by parser no call that takes the retirement year is handed the start year. **§E:** the Medicare years. **§F:** EXTINCTION — the three stress tests have their crash. **§G:** nothing else moves, and by parser no text of the page loses a space. **§H:** the rendered app, every tab against v6.69's. **§P:** the built page in Chromium, on a computer and three phones (`qa/tools/retired_page.py`).
- **Re-gated:** `t10`, `t48`, `t82`, `t90`, `t92`, `t93`, `t95`, `t100`, `t112`, `t123`, `t124`, `t125` and `t128`: eight read source lines that changed, two hold an already retired plan, and `t92` moves the mortgage slider before it reads the loan sentence. Each keeps its v6.69 expectation on that leg.
- **Registered.** `v670` by an AST registration, and by hand in `t1`, `t4`, `t33`, `t45`, `t47`, `t48`, `t93` and `t124` to `t132`. `runsuite.sh` lists `t133`; `qa-baseline/dom_entry_v670.jsx` is new, and `qa-baseline/shim.txt` exposes the new functions.

**Counts**, from the full suite run from the packaged copies:
- **14,587 app checks across 132 app suites, 0 failed, 0 DIED**: 7,887 current-leg, 6,215 prior-leg (v6.69), 236 and 239 in the two attribution runs, MC parity 10/10 identical.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **14,707**, 0 failed.
- Against v6.69, the current leg (+45): `t133` +49 (new) and `t132` −4 (its comparisons with v6.68 run only beside that build). The prior leg (+27): `t132` +15 (v6.69 is now the prior build, and answers all of it but the comparisons; v6.68 had 15 checks) and `t133` +12 (new).
- An earlier full run was stopped at `t45`, which found that this build had lost a space on the Stress tab (scope §8.7). These counts are from the run on the corrected build. In that run `t48` failed one check, which reads how the source lists the retirement buttons' colors; the check was taught the new form, and `t48` was run again alone.

**Controls.** `qa/tools/controls_v670_retired.py`, run on a copy of the run folder: **52 of 52 as expected**, files restored. On the first run three faults were caught, but by the suite stopping or by fewer checks than named: the suite now reports a broken engine as a failed check, and one expectation was too wide. A fourth changed nothing the app shows, and a lost space took its place (scope §8.7). Every engine fault, and every fault whose checks changed, was then run again.

**Disclosed.**
- **D-106, filed and open:** the first year is counted whole. In December that can read up to $82K low or $23K high at the end of the plan, on the two couples measured.
- The first two Medicare years are an estimate for a retired plan: the app does not know what the household's income was.
- **F-40, filed and open:** the Verify tab is 12 px too wide on a 360 px phone. It was in v6.69 too.
- **F-41, filed and open:** two sentences lack a space, one on the Taxes tab (*income).MFJ brackets*) and one on Backtest (*asset mix(cash*). They were in v6.69 too.

**Not tested:** Safari, Firefox and a real phone.

**Provenance.** Source `228a7ba01a4e3d9a6e6f31e4cc966617` · built `index.html` `7cab0e2b05d4e9464ae4975219d68c08` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.69 — contributions counted by the month, on every tab (D-103)

**A modelling fix. It moves figures on most plans that have contributions.** `docs/SCOPE_D103_CONTRIB_MONTHS.md`: FD-1 (a) and FD-2 (a), as Steve decided on 2026-12-28. Built on v6.68 (source `046e3b2a…`).

**What was wrong.** What you plan to save before you retire is added to the money the projections start from. The Monte Carlo counted the months left, from the month the plan is dated. Every other tab counted whole years, the retirement year less the plan's year. So a plan saved in December counted that whole year's contributions again: up to eleven months too many. It made plans look better than they are.

| The example ($2,850 a month, retiring January 2029), dated | Added through v6.68 | Added now |
|---|---|---|
| January 2026 | $102,600 | $102,600 |
| April 2026 (as it opens) | $102,600 | $94,050 |
| December 2026 | $102,600 | $71,250 |
| January 2027 | $68,400 | $68,400 |

**What changed.**
- **Every tab counts by the month,** from the plan's own month (included) to January of the retirement year, as the Monte Carlo does.
- **A yearly bonus** counts in the first quarter of each year, as the Monte Carlo pays it. In the plan's own year, a plan dated February counts two thirds of it, March one third, and April or later none.
- **A spouse who goes on working after the first has retired** has the plan's own year counted by the months left in it, not as twelve.
- **My Data's line, *Projected added by retirement*,** gives months and says where they start: *33 months*, *counted from Apr 2026*. It uses the engines' own formula, so it can no longer drift from them. Save & Apply dates the plan again, and the line follows.

**What it does to the figures,** in today's dollars, under BULL-LEANING with $70,000 a year converted, all dated December 31, 2026:

| Plan | What Breaks and Backtest start from | Withdrawal tab, end of plan | Lifetime tax |
|---|---|---|---|
| The example | $1,863K, now $1,834K | $1,996K, now $1,943K | $201K, now $195K |
| Retiring 2033, larger savings and a bonus | $2,091K, now $2,043K | $2,520K, now $2,439K | $232K, now $226K |
| A third of the example's money, retiring 2031, $5,000 a month | $813K, now $765K | $305K, now $218K | $106K, now $101K |

- The Monte Carlo reads the same or slightly better: 0.4 of a point or less above $500K on the plans measured. Its own count was right, but its tax comes from the Withdrawal tab, which was drawing on too much money.
- The example as it opens: the Withdrawal tab ends at $1,982K (it said $1,996K), and lifetime tax is $199,744 (it said $201,370).
- **A plan dated in January, or with no contributions, does not move.** Every engine is v6.68's to the bit on all 21 test households.

METHODOLOGY gains *Contributions counted by the month (v6.69)*, and *Contribution accrual* is corrected. The Field Manual's §13 has a note. The four version sites read v6.69.

**MC parity:** ten of ten as expected. Two move by design (`extMC` and `stress`, through the tax they pay) and eight are identical.

**Tests.**
- **`t132_contrib_months.mjs` (new, both legs;** the v6.68 leg pins the fault). **§A:** twelve plan dates by hand, with and without a bonus. **§B:** EXTINCTION — every tab's contributions equal the ones the Monte Carlo itself adds, read back from its planned path, to the cent, on 528 plans. **§C:** EXTINCTION, by parser — one count, one formula, no difference of years. **§D:** a later spouse. **§E:** December 31 against January 1. **§F:** nothing else moves, to the bit. **§G:** My Data's line before and after a save, and every tab of a January plan, word for word, against v6.68's.
- **Re-gated, each for this change:** `t8`, `t9`, `t19`, `t23`, `t24`, `t26`, `t28`, `t29`, `t40`, `t42`, `t57`, `t58`, `t71`, `t72`, `t81`, `t93`, `t94`, `t95`, `t97`, `t100`, `t107`, `t108`, `t109`, `t112`, `t121`, `t123`, `t124`, `t125`, `t128`, `t129` and `t130`. Each keeps its v6.68 figure on that leg. A helper, `qa/months_v669.mjs`, holds the count for the suites' own models.
- **Registered.** `v669` by an AST registration, and by hand in `t1`, `t4`, `t33`, `t45`, `t47`, `t48`, `t93` and `t124` to `t131`. `runsuite.sh` lists `t132`; `qa-baseline/dom_entry_v669.jsx` is new, `qa-baseline/shim.txt` exposes the new functions, and `domdiff` and `t2` have an arm for the figures that move by design.

**Counts**, from the full suite run from the packaged copies:
- **14,515 app checks across 131 app suites, 0 failed, 0 DIED**: 7,842 current-leg, 6,188 prior-leg (v6.68), 236 and 239 in the two attribution runs, MC parity 10/10 as expected.
- Tooling: `t21` 64, `domdiff` 39, `sets` 12 + 12. GRAND **14,642**, 0 failed.
- Against v6.68, the current leg (+30): `t132` +34 (new) and `t131` −4 (its comparison with v6.67 runs only beside that build). The prior leg (+104): `t132` +15 (new) and `t131` +89 (v6.68 is now the prior build, and answers all of it but the comparisons and the built page; v6.67 had 15 checks).
- `t45` (the app on a phone) first failed 8 of its checks: the machine running the suite restarted while it ran, and one page of its many came up empty. Run again alone from the same folder, all 446 passed. That is the count used here.

**Controls.** `qa/tools/controls_v669_months.py`, run on a copy of the run folder: **25 of 25 as expected**, files restored. On the first run the fault in a later spouse's first year was missed by the Monte Carlo comparison, because no household had one person already retired; one was added. Two checks had no fault behind them, and gained one each.

**Disclosed.**
- Contributions still go in at face value, with no growth and no raises. HSA money still counts only in the Monte Carlo.
- **D-105, filed and open:** a plan whose retirement year has passed starts over from that year on every tab but the Monte Carlo, and three of the stress tests lose their crash. It gets its own scope next.
- TESTING gave `t42` as 33 in the two attribution runs at v6.68. The run says 34, and the totals there were right.

**Not tested:** Safari, Firefox and a real phone.

**Provenance.** Source `0d7cf348072b2b93ad010823be7a5a06` · built `index.html` `012413209590f6886af85ddedd142958` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.68 — blank ages, a plan's own date, and plans that end before they retire (D-48, D-88, D-89, D-102, D-104)

**Fixes to how a plan is read and dated. No engine changes.** `docs/SCOPE_D48_D88_D89.md`: FC-1 to FC-4 (a), as Steve decided on 2026-12-28. Built on v6.67 (source `1600d660…`).

**What was wrong.**
- **A plan-to age left blank in the guided setup was read as 50 (D-88).** That person had then already died, and the plan looked much better than it was. On the setup's $980,000 plan retiring in 2029, 40.8% of runs end above $500,000. It read 55.1% with the first person's age blank and 71.4% with the spouse's.
- **A plan that ended before it retired broke the app (D-102).** The Taxes tab took the whole page down, and Backtest and Stress printed NaN. A blank plan-to age, an 8 typed for 88, or +1 YEAR could each do it. Reloading recovered, and no saved data was lost.
- **A plan could be saved under the wrong date (D-48).** My Data and Start Fresh used the UTC date, tomorrow's from 7 pm Eastern (8 pm in summer). On December 31 that is another year, and every tab moved: the example's money at retirement reads $2,008,056 dated December 31, 2026 and $1,929,960 dated January 1, 2027. The guided setup dated every plan January 1, so one built late in the year counted months already over.
- **Money with no asset class (D-89).** In a backup edited by hand, a holding with no class earned nothing in the Monte Carlo and was missing from the Withdrawal tab. With nothing saved yet, contributions earned nothing. My Data replaced an old plan's own shares with 60/40 on a save.

**What changed.**
- **The guided setup stops at NEXT** when a birth year or plan-to age is blank or cannot be right, and says what is needed. It never guesses an age. Its Review line shows both.
- **A plan-to age under 50, or none, is removed** and the model uses 90. A fraction goes up to the next whole age. A retirement year of 0 or blank is a missing one, not 1950. A stream's half years are made whole, which moves no figure. A claim age read from a plan's text gets the 62 to 70 check. My Data names every change, and what the model uses in place of a value it removed.
- **Every tab that projects says when the plan ends** if that is before it retires, or if the plan is already over. The nine that project nothing stay open.
- **A plan is dated with your own day,** by My Data, Start Fresh and the guided setup alike.
- **A missing asset class** is read from the holding's type, or as stocks, and named. Shares that are missing or all zero are worked out from the holdings. Contributions with nothing saved earn the mix entered on My Data, or 60% stocks and 40% bonds. My Data's mix boxes open at an old plan's own shares.
- **My Data points out a saved plan-to age that has already passed.** A plan built with a blank age before this release still carries the 50.
- **D-104.** The card for a retirement date already past read *median@retire: $NaNM*. It now says the date has passed.

A plan saved from My Data with whole ages of 50 or more and some money in it changes only by the date of its next save.

METHODOLOGY gains *The plan's own date, blank ages and money with no asset class (v6.68)*. The Field Manual's backup paragraph, its Guided Setup row and §13 are updated. The four version sites read v6.68.

**MC parity:** ten of ten identical.

**Tests.**
- **`t131_plan_facts.mjs` (new, both legs;** the v6.67 leg pins each fault). **§A:** the date at 405 moments in five time zones. **§B:** EXTINCTION, by parser — no plan is dated any other way. **§C:** each age and year against a plainly written twin, to the bit. **§D:** EXTINCTION — 500 damaged plans. **§E:** asset classes, and money still to come. **§F:** the rendered app. **§G:** the plan as read and every engine, to the bit, against v6.67 on
  the example, every fixture household and 24 random plans. **§H:** every tab, word for word, against v6.67's. **§P:** the built page in Chromium: 24 plans saved by clock and time zone, the setup's boxes by keyboard, every tab of four plans that end early, and three phone widths.
- **Re-gated, each for this change:** `t122` C-7 only. It held that a plan with no money has no asset mix; that is now true only when none is to come. `runsuite.sh` gives `t131` a longer time limit.
- **Registered.** `v668` by an AST registration, and by hand in `t1`, `t4`, `t33`, `t45`, `t47`, `t48`, `t93` and `t124` to `t130`. `runsuite.sh` lists `t131`; `qa-baseline/dom_entry_v668.jsx` is new, and `qa-baseline/shim.txt` exposes the new functions.

**Counts**, from the full suite run from the packaged copies:
- **14,381 app checks across 130 app suites, 0 failed, 0 DIED**: 7,812 current-leg, 6,084 prior-leg (v6.67), 236 and 239 in the two attribution runs, MC parity 10/10.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **14,501**, 0 failed.
- Against v6.67, the current leg (+114): `t131` (+116, new) and `t130` (−2: its two comparisons with v6.66 need that build in the folder). The prior leg (+65): `t131`'s v6.67 leg (+15), `t130` (+49: v6.67 has the income line and v6.66 did not) and `t30` (+1).

**Controls.** `qa/tools/controls_v668_facts.py`, run on a copy of the run folder: **44 of 44 as expected**, files restored. Four of them first crashed the suite instead of failing a check; `t131` was made to survive a broken page, and those four were run again.

**Disclosed.**
- A plan the guided setup built before this release keeps its January 1 date until its next Save & Apply. Nothing in it says when it was built.
- A plan-to age that is possible but a slip, such as 62 for 92, is not caught unless it is already past.
- **D-103, filed and open:** every tab but the Monte Carlo counts contributions in whole years from the plan's year, so a plan dated in December counts that year's again ($34,200 on the example; optimistic). It gets its own scope next.

**Not tested:** Safari, Firefox and a real phone. The browser here is Chromium, with touch, the clock and the time zone simulated.

**Provenance.** Source `046e3b2a6720b91eb30f27827de86082` · built `index.html` `13a40f0b3b003631a55cb61d3dfcce9a` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.67 — a line for each year, the room under it, and a button that sets your years to it (D-99, D-100)

**A new view on the Roth tab. No engine changes, and no figure moves until an amount does.** Release 2 of `docs/SCOPE_INCOME_VIEW.md`: FB-4 to FB-6 (a), as Steve decided on 2026-12-27. Built on v6.66 (source `72708d33…`).

**What it answers.** How much can be converted each year before income reaches a line. The marketplace years before Medicare have one line and the years after them another, so the answer differs from year to year.

**What changed on the Roth tab.**
- **A line to pick,** beside the amounts: the top of the 12%, 22% or 24% bracket, or the first Medicare surcharge line. It opens on the 12% bracket, and the choice is saved with the plan. In a marketplace year the marketplace line counts too, and the one reached first is used.
- **Three columns on the year table:** LINE, ROOM LEFT and STATUS. ROOM LEFT is how many more dollars could be converted. STATUS says *under*, *inside the cushion*, *held at the limit* or *over the line*, in words.
- **A button, *Set my years to the line*.** It replaces every year's amount with the most that stays under that year's line, working forward from the first year. One Undo brings yours back. On the example with the 12% line: $3,898 in 2029 and $17,007 in 2030, its marketplace years, then $67,062 in 2031.
- **The room is solved, not subtracted.** Converting can make more of Social Security taxable, so the line minus the income is often too much: by over $1,000 in 4,294 of 7,140 test years, and by up to $49,145.
- **D-100, two small readings.** The bracket bar's headroom to the 24% cap is now what is left after the year's conversion, and says so ($324K on the example, where it said $394K). The first-year RMD cards give each person's whole name.
- Step 3's marketplace table calls the income under the line *Under it by*. It was *Room left*, which now means dollars to convert.
- On a narrow screen the table scrolls in its own box and the YEAR column stays in sight.

**On My Data,** the cushion ($2,500 in today's dollars unless changed) now serves both lines, so it has a box of its own and is always shown. It used to appear only with the marketplace switch.

METHODOLOGY gains *The income line, the room and the fill (v6.67)*. The Field Manual's Roth entry, its income-limit entry and §13 are updated. The four version sites read v6.67.

**MC parity:** ten of ten identical.

**Tests.**
- **`t130_income_line.mjs` (new, both legs;** the v6.66 leg pins D-100). **§A:** the example's three lines and rooms by hand. **§B:** EXTINCTION — on every household, converting the room stays under every line and one dollar more does not, by lines worked out from the published IRS, CMS and HHS figures. **§C:** the fill puts no year over a line it was not over already, never asks for more than there is, and matches a
  forward search of the suite's own. **§D:** the words. **§E:** the saved choice, old and damaged ones included. **§F,** by parser: every engine is the same program as v6.66's. **§G:** the rendered page. **§H:** every other tab, word for word, against v6.66's. **§P:** the built page in Chromium, by keyboard and mouse, after a reload, at three phone widths and in every skin.
- **Re-gated, each for this change:** `t30` (the year table left the fixed-pixel grids; its columns' floors are checked instead), `t95` (the cards' whole names), `t109`, `t112`, `t125` and `t129` (the table's wider rows), `t125` again (the two new places the amounts are read) and `t128` (one more use of the Withdrawal plan, and the cushion box that is always shown). `aca_page.py` runs only when called, so `line_page.py` can borrow its overlap detector.
- **Registered.** `v667` by an AST registration, and by hand in `t1`, `t4`, `t33`, `t45`, `t47`, `t48`, `t93` and `t124` to `t129`. `runsuite.sh` lists `t130`; `qa-baseline/dom_entry_v667.jsx` is new, and `qa-baseline/shim.txt` exposes the new functions. `package_check`'s open-scope list loses this scope, which is fulfilled.

**Counts**, from the full suite run from the packaged copies:
- **14,202 app checks across 129 app suites, 0 failed, 0 DIED**: 7,698 current-leg, 6,019 prior-leg (v6.66), 236 and 239 in the two attribution runs, MC parity 10/10.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **14,322**, 0 failed.
- Against v6.66, the current leg (+62): `t130` new (+65), `t30` +1 (the year table's column floors), and `t129` −4 (35 to 31: its comparisons with v6.65 need that build in the folder); every other suite is unchanged. The prior leg (+26): `t129` 7 to 31 (v6.66 is now its own build), `t130` new (+6), and `t1` −3 and `t4` −1, which are v6.66's own counts.

**Controls.** `qa/tools/controls_v667_line.py`, run on a copy of the run folder: **37 of 37 (C0 and 36 planted faults) as expected**, files restored. The first run had two that were not clean. One fault stopped the program instead of giving a wrong figure, and was planted again properly. The other showed a gap: after a line was picked, `t130` read the sentence and not the LINE column. It reads both now.

**Disclosed.**
- Amounts the button sets are typed amounts from then on. If the plan, the scenario or the retirement date changes, the lines move and the amounts do not, until they are set again.
- State income tax is not part of the line or the room, and neither are the years after the conversion window.
- The Medicare line is applied in every year, even one whose premium year finds nobody on Medicare yet.
- It says how much fits under a line, not whether converting is worth it.

**Not tested:** Safari, Firefox and a real phone. The browser here is Chromium, with touch simulated.

**Provenance.** Source `1600d660df54bb831f65401dd3b1626f` · built `index.html` `e2ebfebcb028788d716fac10809aebb3` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.66 — the Roth tab's year table shows the other tabs' figures (D-99)

**A correction to what the Roth tab shows. No engine's figures change, and no other tab's move.** Release 1 of `docs/SCOPE_INCOME_VIEW.md`: FB-1 to FB-3 (a), as Steve decided on 2026-12-27. Built on v6.65 (source `bd152d9f…`).

**What was wrong (D-99, mostly optimistic).** The Roth tab worked out each conversion year's income by itself. It left out the Traditional money the plan spends, which is taxable, and which the Taxes and IRMAA tabs have counted since v5.74. It never took that spending out of its balances either. So:
- **Income, tax and rate read too low in most years.** On the example at $70,000 a year, 2029 showed $112K of income at 12%. The Taxes tab has $151,889 at 22%.
- **A Medicare surcharge could be missed.** In the 18 measured years when the IRMAA tab charges one, the table showed a ✓ in all 18.
- **Later years, and the first-year RMD cards, read too high.** With no conversions the example's card said $79,859 for 2039. The Taxes tab has $66,575.
- **The note under the table said the gap was small.** The Field Manual has named the missing money since v6.29; the note on the page was never brought up to date.

| 750 household-years, v6.65's table against the other tabs | Too low | Too high |
|---|---|---|
| Income, by more than $1,000 | 609 | 119 |
| Tax bracket | 402 | 36 |

**What changed.**
- **The table and the RMD cards show the other tabs' own figures:** the conversion, taxable income, rate, tax and MAGI are the Taxes tab's, the surcharge answer is the IRMAA tab's, and the balances are the Withdrawal tab's. The bracket bar and the look-back calendar follow. The Roth tab works out no year's income of its own now.
- **The tax card says what it is.** *Total tax cost* was the federal tax on all your income in those years, though it read as the cost of converting. It is now labelled that way, and adds how much of it comes from converting: on the example, $162,901, of which $113,163.
- **The note under the table names the tab behind each figure**, and the places where those tabs differ from each other: a required withdrawal does not divide exactly into the balance beside it, and a year when Social Security starts part-way counts in full on the IRMAA tab.
- **Where the Taxes and Withdrawal tabs convert different amounts**, because one runs out of Traditional money first, the tab names the years and gives both.
- **For a couple, the table converts from both spouses' money through the later spouse's last year**, as the other tabs do. The strategy comparison keeps each spouse's own last year, and the note beside the boxes says so.
- **Two engines hand over figures they already worked out**, by a line each: the Taxes tab's engine each spouse's part of the year's required withdrawal, and the Withdrawal tab's engine the household's year-end Traditional and Roth balances. The scope said no engine would be edited; `t129` §F holds that nothing they gave before has moved.
- A spouse whose projected life ends before their first required withdrawal has no card figure, and the card says why.
- The Taxes tab's footnote and the Field Manual say the temporary senior deduction is left out of the strategy comparison only. The four version sites read v6.66; the Field Manual's Roth entry and §13 are updated.

METHODOLOGY gains *The Roth tab's year table shows the other tabs' figures (v6.66)*.

**MC parity:** ten of ten identical.

**Tests.**
- **`t129_roth_table.mjs` (new, both legs;** the v6.65 leg pins the defect). **§A:** the example's 2029 worked by hand from its accounts to its federal tax. **§B:** EXTINCTION — every figure in the table is its own tab's, on every household, at three sets of amounts and a QCD, in three scenarios. **§C:** the RMD cards against the Taxes tab, and against a balance
  rolled forward in the suite to the dollar. **§D:** the balances, by hand to the dollar over the conversion years, and adding up to the household's own total in every year. **§E,** by parser: EXTINCTION — nothing on the Roth tab reaches for a tax rule, a withdrawal table or a yearly income. **§F:** Engines B, C and D are v6.65's to the bit, and the comparison's engine has not one character changed. **§G:** the rendered table
  against the Taxes and IRMAA tabs as printed. **§H:** every other tab, word for word, against v6.65's.
- **`ladder_v666.mjs` (new, a helper).** `t23`, `t24`, `t26`, `t28` and `t70` check the table against models of their own, for the Social Security worksheet, the claim dates, the prior-year-end balance and annuity money. They keep those models, run on a plan that spends nothing, with the Taxes tab's order of a year. `t95` rolls the balance forward with the plan's spending in it.
- **Re-gated, each for this change:** `t1` (30 pins on the old projection's text now check that it is gone; its three *still missing* checks retire), `t4`, `t8`, `t16`, `t31`, `t32`, `t43`, `t86`, `t92`, `t93`, `t95`, `t108`, `t109`, `t111`, `t112`, `t124`, `t125` and `t128`.
- **Registered.** `v666` by an AST registration, and by hand in `t1`, `t4`, `t33`, `t45`, `t47`, `t48`, `t93` and `t124` to `t128`. `runsuite.sh` lists `t129`; `qa-baseline/dom_entry_v666.jsx` is new, and `qa-baseline/shim.txt` exposes the new function. `package_check`'s open-scope list gains this scope, for its Release 2.

**Counts**, from the full suite run from the packaged copies:
- **14,114 app checks across 128 app suites, 0 failed, 0 DIED**: 7,636 current-leg, 5,993 prior-leg (v6.65), 236 and 239 in the two attribution runs, MC parity 10/10.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **14,234**, 0 failed.
- Against v6.65, the current leg (+28): `t129` new (+35), `t1` −3 (its three *still missing* checks retire), `t4` −1 (the note about the missing income has one check fewer), `t31` +1 (the new disclosure), and `t128` −4 (59 to 55: its comparisons with v6.64 need that build in the folder); every other suite is unchanged. The prior leg (+53): `t128` 7 to 50 (v6.65 is now its own build, and its browser section is skipped there), `t129` new (+7), and `t31`, `t42` and `t93` +1 each.
- ⚠ **One check in one suite first ran red, and it was the suite, not the app.** `t128` opens the built page in a browser. A run folder holds one page, the newest build's, and this was the first release to run `t128` for the build before it, so it asked v6.66's page to call itself v6.65. `t125`, `t126` and `t127` skip that section on the earlier build; `t128` now does too. The file was corrected, the run folder rebuilt from the package, and `t128` run again on both builds. Nothing else had changed, so the other suites were not run a second time.

**Controls.** `qa/tools/controls_v666_table.py`, run on a copy of the run folder: **34 of 34 (C0 and 33 planted faults) as expected**, files restored. The first run had three that were not clean. Two named a check their fault cannot reach, and one changed only a space, which the build removes; that one was replaced with a real change.

**Found while testing, filed and not changed.** After-tax money inside a *holding*, which only a hand-edited backup can hold, turns into Traditional and Roth after the Withdrawal schedule's first year (D-101).

**Disclosed.** The table now moves with the scenario chosen on the Monte Carlo tab, because the plan's withdrawals do. The strategy comparison and the 25-cell grid still work out their own income, as Step 3 says.

**Not tested:** Safari, Firefox and a real phone. The browser here is Chromium, with touch simulated.

**Provenance.** Source `72708d33a709c9f6d22ea38cc648e1ff` · built `index.html` `fcaa46e9fe97d4ad84877355daa4ac15` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.65 — the marketplace credit counts on every tab that pays tax, and an income limit (D-93, D-94)

**A modelling change for plans that enter a marketplace premium. Their Monte Carlo, Stress and What Breaks figures can fall.** Release 2 of `docs/SCOPE_ROTH_BY_YEAR.md`: EB-4 (a), EB-5 (a) and EB-6 (a), as Steve decided on 2026-12-25. Built on v6.64 (source `fad9ca81…`). **With no premium entered, nothing moves.**

**What was wrong.**
- **D-93 (optimistic).** Someone who retires before 65 and buys marketplace insurance loses the whole premium credit in a year their income goes over four times the poverty guideline. Only the Roth comparison charged that. The Monte Carlo, the Stress tab and What Breaks went on paying the after-credit price in years the credit was gone.
  And the comparison charged only what *converting* loses, so a plan already over the line was charged nothing.
- **D-94.** Nothing could hold a year under the line. Traditional and Roth money are spent in proportion, which alone puts many households over it.
- A spouse still at work was counted on the marketplace from the other's retirement.

**What changed.**
- **A lost credit is charged with the yearly tax** in the Monte Carlo, the Stress tab and What Breaks. The year is compared with the credit the plan would have with no conversions or, if it is over the line even then, with the credit at the limit. The comparison uses the same rule.
- **My Data has a new switch, *"Keep income under the marketplace line"*, off to begin with**, and a cushion ($2,500 in today's dollars). On, a year over the limit replaces only the pre-tax dollars above it, first with after-tax money, then with Roth. The year spends the same. A year that cannot be held is drawn as usual.
- **The Roth tab lists your marketplace years:** counted income, the line, the room left, the credit, what is lost, and whether the year is under, held, over, or cannot be held.
- **My Data shows the model's own credit a month**, to check the expense table's premium row against. That row is read as the price after the credit, and a full price there counts a lost credit twice.
- **Each spouse counts from their own retirement year.**
- The Income tab names the credit lost beside the tax. The Withdrawal tab names the years held, and it and Backtest say they charge no tax, IRMAA or lost credit. Ask AI is told the limit. The four version sites read v6.65; the Field Manual's Roth entry and §13 are updated.

**Measured** (BULL-LEANING, 10,000 paths on the same draws, success 30 years from today):

| Household | v6.64 | v6.65 | v6.65, limit on |
|---|---|---|---|
| The example | 99.1% | 99.0% | the same |
| The example, $3,200 premium, no home-move cash | 98.5% | 98.4% | the same: neither year can be held at $70,000 a year |
| The same couple retiring at 61 and 59, $70,000 a year | 92.0% | 77.4% | 87.2% |
| Same, nothing converted for six years | 91.9% | 89.8% | 92.0% |

METHODOLOGY gains *The marketplace credit on every tab that pays tax, and the income limit (v6.65)*.

**MC parity:** seven of ten identical. `mc`, `extMC` and `stress` move, by the credit alone.

**Tests.**
- **`t128_aca_years.mjs` (new, both legs;** the v6.64 leg pins the defects), with its own calculator in `qa/tools/aca_oracle.mjs`. **§B:** EXTINCTION — no premium, every engine is v6.64's to the bit; with one and the limit off, only the schedule moves, upward, by the credit. **§C:** EXTINCTION — every marketplace year on every household: counted income
  from its own parts, the line, the credit and the loss to the cent, and the comparison and the Monte Carlo earn the same credit on the same income. **§D:** EXTINCTION — no year marked *held* is over the line on any tab, none off the marketplace or already under is touched, and none gives up more than it must; first years by closed form to the cent.
  **§E** who is counted, **§F** the enhanced-credits scenario, **§G** the pages rendered, **§P** Chromium on the built page (`qa/tools/aca_page.py`), on three phone widths.
- **Census (OPERATIONS §K1):** `aca_base_over`, *marketplace years over the line with $0 converted*. The example has none, which is why D-93's second half was invisible on it (`t29` B-43, C-d93).
- **Re-gated for the change, each figure attributed:** `t2` (the three fingerprints), `t8`, `t42` D-4 (and D-4b), `t70`, `t83`, `t91`, `t93`, `t94`, `t100` (What Breaks' $7,981 a year is $8,134; its shock answer $0.70M is $0.65M), `t103`, `t104`, `t117`, `t118`, `t124` B-5 and D-4, `t125` E-2 and E-5, and `domdiff` (Step 6's clause).
- **Registered.** `v665` by an AST registration, and by hand in `t1`, `t4`, `t33`, `t45`, `t47`, `t48`, `t93` and `t124` to `t127`. `runsuite.sh` lists `t128`; `qa-baseline/dom_entry_v665.jsx` is new, and `qa-baseline/shim.txt` exposes the new functions. `package_check`'s open-scope list loses this scope.

**Counts**, from the full suite run from the packaged copies:
- **14,033 app checks across 127 app suites, 0 failed, 0 DIED**: 7,608 current-leg, 5,940 prior-leg (v6.64), 236 and 239 in the two attribution runs, MC parity 10/10. It ran in two parts, 210 runs and then the last 39, because the test machine restarted; the files were the same (checked by hash).
- Tooling: `t21` 64, `domdiff` 33, `sets` 12 + 12. GRAND **14,154**, 0 failed.
- Against v6.64, the current leg (+63): `t128` new (+59), `t29` +4 (the census row and its household), `t42` +1, `t93` +1 and `t127` −2 (46 to 44: its two comparisons with v6.63 need that build in the folder); every other suite is unchanged. The prior leg (+39): `t127` 9 to 37 (v6.64 is now its prior leg, where the faults are fixed), `t128`'s 7 and `t29` +4; every other suite is unchanged.

**Controls.** `qa/tools/controls_v665_aca.py`, run on a copy of the run folder: **41 of 41 (C0 and 40 planted faults) as expected**, files restored. Two of them edit the built page. The first runs were not clean, and that was their use. The phone check measured the page against a width that grows with the page, so it could not fail; it now uses the phone's own, here and in v6.64's `refused_save.py`. Nothing watched what a held year leaves in an IRA under Other accounts; `t128` D-8 does. One planted fault could not happen, because the app's own style rule already sets the switch's height, and was replaced. Two crashed the suite instead of turning a check red.

**Disclosed.** The limit costs Roth money, spent sooner. One yearly schedule is paid on every path, as the tax is. A year counts from its January. The comparison works out its own income, so its years can differ a little from the table's. Below the poverty guideline the credit is $0 and means *not modelled*.

**Not tested:** Safari, Firefox and a real phone. The browser here is Chromium, with touch simulated.

**Provenance.** Source `bd152d9f9a6cb777c26a0a4c7d41f13c` · built `index.html` `f9ac2e8642023a291a0dcddac3e463f9` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.64 — unsaved changes, and saves the browser refuses (D-96, D-97, D-98)

**About keeping your changes. No figure or engine changes, and a save that works stores what it did.** Scoped in `docs/SCOPE_D96_D97_SAVES.md`; approved by Steve, 2026-12-26, with FA-1 (a) as recommended. Built on v6.63 (source `d0fb3352…`).

**What was wrong.**
- **D-97.** A change made on My Data with a button alone was not counted as unsaved. Delete a row, or choose Single, and no *"● Unsaved changes"* came up. Leaving the tab did not ask, no draft was kept, and the change was gone.
- **D-96.** When the browser refused to store the plan, because its storage was full or blocked, Save & Apply still said *"✓ SAVED & APPLIED"*. The other ways of putting in a plan said nothing about it.
- **D-98 (new).** A refused save could leave half a plan. The browser stores a plan in parts, and one short of room can take one and refuse the next. The next visit then opened new figures mixed with old ones. Reproduced with a browser's storage really full.

**What changed.**
- **Every button on My Data that changes the form marks it as changed**, eleven kinds in all. Leaving asks first, and a draft is kept. A click that changes nothing, such as Couple on a couple's plan, marks nothing.
- **A refused save says so:** *"Not saved: this browser refused to store your plan"*. The notice says the plan is in use for this visit only and what the browser still holds, and points to Export Backup. It stays until you close it or a later save works. It comes up on every path that stores a plan: Save & Apply, a restored
  backup or draft, the sample, Start Fresh and the guided setup.
- **A save is all or nothing.** The first refusal stops it, and what was already written is put back. What was stored before stays byte for byte as it was. If the old plan cannot be put back either, the notice says the copy may be incomplete.
- My Data's own *"✓ Saved"* line, which was set before the save had run, is gone. The four version sites read v6.64, and the Field Manual's §13 has a note.

**MC parity:** ten of ten identical.

**Tests.**
- **`t127_unsaved_refused.mjs` (new, both legs;** the v6.63 leg pins the three defects). **§A,** by parser: EXTINCTION — every button on My Data marks the form or is named as changing nothing; every place that stores a plan ends in the one function that speaks for it; no engine and no other tab differs from v6.63's. **§C:** EXTINCTION — the save
  against a storage that refuses each part in turn, and one with a fixed amount of room and 6,000 random saves: a refused save leaves the storage byte for byte as it was. **§D, §E:** each button, and the notice on each path, in the rendered app. **§P:** in Chromium on the built page (`qa/tools/refused_save.py`): storage really full, storage
  blocked, a row deleted with the mouse, two phone widths, and the notice's contrast on all thirteen skins.
- **`t126`:** B-5, which pinned D-97, now checks that a deleted row is marked. Its two comparisons with v6.62 run only where that build is in the folder.
- **Registered.** `v664` by an AST registration (453 array entries, 364 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33` PINS, `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t127`; `qa-baseline/dom_entry_v664.jsx` is new, and `qa-baseline/shim.txt` exposes the save to the suites.

**Counts**, from the full suite run from the packaged copies:
- **13,929 app checks across 126 app suites, 0 failed, 0 DIED**: 7,545 current-leg, 5,901 prior-leg (v6.63), 235 and 238 in the two attribution runs, MC parity 10/10.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **14,049**, 0 failed.
- Against v6.63, the current leg (+44): `t127` new (+46) and `t126` −2 (20 to 18: its two comparisons with v6.62 need that build in the folder); every other suite is unchanged. The prior leg (+13): `t126` 7 to 11 (v6.63 is now its prior leg, where the first edit is kept) and `t127`'s 9; every other suite is unchanged.

**Controls.** `qa/tools/controls_v664_saves.py`, run on a copy of the run folder: **28 of 28 (C0 and 27 planted faults) as expected**, files restored. Four of them edit the built page. The first runs were not clean, and that was their use: one check could not fail (C-5, whether the save stops at the first refusal) and was sharpened, and seven faults broke the suite or the browser script instead of turning a check red, so both now go on past a missing notice.

**Disclosed, not changed.** The checklist, the theme and the other small settings are stored one by one and say nothing when refused. A browser that refuses them will normally refuse the plan too, and the notice then speaks.

**Not tested:** Safari, Firefox and a real phone. The browser here is Chromium, with touch simulated.

**Provenance.** Source `fad9ca81e2a868cf51b563c8070ab89f` · built `index.html` `23017ee3da2c07a40ee490c1b2289d57` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.63 — the first change you make on My Data is kept (D-95)

**A data-entry fix. No figure, engine or saved field changes.** Scoped in `docs/SCOPE_D95_FIRST_EDIT.md`; approved by Steve, 2026-12-26, as its own small release. Built on v6.62 (source `14ad2e16…`).

**What was wrong.** The first change made on My Data after opening the tab, or after a save, was thrown away. The box went back to what it held, and the rest of the typing landed on the old value: selecting 2029 and typing `2031` gave `2029031`. A dropdown went back to its old choice.
In a real browser, the first edit was lost in **422 of the 457 boxes** on the example's My Data tab: all 211 text boxes, both dates and all 209 dropdowns. The 35 checkboxes were safe. The guided setup opened from My Data lost its first key too. It had been so since v5.9.1.

**⚠ If you have changed your plan since v5.9.1, look over My Data once** for a figure you did not mean. The wrong value was on screen, but Save & Apply took it. The app cannot tell such a figure from one that was meant.

**Why.** The tab marks itself changed, to show *"● Unsaved changes"*, as soon as anything in it is edited. It did so before the edited box had read the edit. The page redrew on the mark and put the old value back.

**What changed.** The tab now marks itself changed after the box has read the edit, in the same step. One line. The four version sites read v6.63, and the Field Manual's §13 has a note.

**⚠ Corrected.** D-95 was filed as the first *key*, with a one-line fix that a trial build had confirmed on two text boxes. Measured across the tab, dropdowns lost their first choice too, and that fix would have left all of them broken. The fix shipped is a different line.

**MC parity:** ten of ten identical.

**Tests.**
- **`t126_mydata_first_edit.mjs` (new, both legs;** the v6.62 leg pins the cause). **§A,** by parser: EXTINCTION — nothing in the app handles an event before the box that was edited; one mark, from `onChange`; no declaration but My Data and the Field Manual differs from v6.62's, and My Data by that one line. **§B:** the rendered tab edited by
  script. **§P:** the first edit in every box on the tab, from the keyboard, in Chromium on the built page (`qa/tools/mydata_first_edit.py`), with a year typed and saved, the first key after a save, the guided setup, a mouse and a phone by touch. It takes about five minutes.
- **`t125`:** P-6, which pinned D-95, now checks that the key is kept. Its two comparisons with v6.61 run only where that build is in the folder, and its browser section only where the folder's page is its own build's.
- **Registered.** `v663` by an AST registration (450 array entries, 364 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33` PINS, `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t126`; `qa-baseline/dom_entry_v663.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **13,872 app checks across 125 app suites, 0 failed, 0 DIED**: 7,501 current-leg, 5,888 prior-leg (v6.62), 235 and 238 in the two attribution runs, MC parity 10/10.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **13,992**, 0 failed.
- Against v6.62, the current leg (+19): `t126` new (+20) and `t125` −1 (89 to 88: its comparison of every tab with v6.61 needs that build in the folder); every other suite is unchanged. The prior leg (+77): `t125` 8 to 78 (v6.62 is now its prior leg, where the Roth amounts are checked) and `t126`'s 7; every other suite is unchanged.

**Controls.** `qa/tools/controls_v663_first_edit.py`, run on a copy of the run folder: **16 of 16 (C0 and 15 planted faults) as expected**, files restored. Three of them edit the built page: the old handler back, the fix first recorded, and no mark at all. One stayed silent at first and was re-aimed: a save rebuilds the tab, so the line it removed changes nothing.

**Filed, not fixed here: D-97** (Medium, older than this release). A change made on My Data with a button alone, such as deleting a row or choosing Single, is not counted as unsaved. Leaving the tab does not ask, and the change is gone. Pressing Save & Apply does keep it. **D-96** (the false "saved" when the browser refuses to store the plan) is still open.

**Not tested:** Safari, Firefox and a real phone. The browser here is Chromium, with touch simulated.

**Provenance.** Source `d0fb3352aeb066746504821bd634058d` · built `index.html` `e3c9a04922063503dc20687e5f6c41af` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.62 — a Roth amount for each year, kept with the plan (D-92)

**A new control on the Roth tab. No figure moves until an amount is changed.** Scoped in `docs/SCOPE_ROTH_BY_YEAR.md` (Release 1 of two; §9 is the build record). Steve, 2026-12-25: EB-1 to EB-6 (a), each as recommended; EB-4 to EB-6 belong to
Release 2. Built on v6.61 (source `e0256cd8…`).

**What was wrong.** The Roth tab had one slider. The same dollars were converted in every year, so a plan could not convert nothing for two years and then start. It moved in steps of $5,000: asking for $36,000 gave $35,000. It was never
saved. Save & Apply or a reload put it back to $70,000, and no backup held it.

**What changed.**
- **A box for each conversion year**, in that year's dollars, and one box that sets every year at once. Press Enter or leave the box to apply an amount; `36000`, `$36,000` and `36k` are the same. An entry that is not an amount
  changes nothing, and the tab says so.
- **The amounts are saved with the plan**, go into its backups and are removed by Clear All Data. A plan saved before v6.62 opens at $70,000 in every year. On a plan that is not saved, such as the example, they last for the visit. The tab says which, and says so
  if the browser refuses to store them or another window has changed the stored plan.
- **"Copy to my years"** on each other row of the strategy comparison puts that approach's own yearly conversions into the boxes, as a starting point to edit. An **Undo** puts back what a copy or "set every year" replaced, after several copies too.
- **A year that converts less than you set** is listed under the ladder table, with both figures. The years only one spouse still converts are marked.
- **The Events reminder** names the year's own amount and raises no alarm for a year set to $0. **Ask AI** is told every run of years and its amount.
- **Wording:** every tab, the Field Manual and METHODOLOGY now speak of your Roth amounts, not a slider. The comparison's row is YOUR AMOUNTS. The four version sites read v6.62.

**Under the hood.** The engines take a table of years or a plain number and read either through one helper, `convFor`. One amount in every year equals v6.61 to the bit in Engines A to D, the Monte Carlo's tax and What Breaks.

**MC parity:** ten of ten identical.

**Tests.**
- **`t125_roth_by_year.mjs` (new, both legs;** the v6.61 leg pins the defect). **§A:** the helpers by hand. **§B:** a level table is v6.61's number to the bit, on every household. **§C:** EXTINCTION — an amount typed for one year changes nothing in an earlier year;
  every engine converts the same amount in the same year. **§D:** years worked by hand. **§E:** by parser, no engine and no line of the page uses an amount except through its readers; no text calls it a slider. **§F:** the rendered app: typing, saving, reload, backup, an
  older draft, a draft from another plan, a damaged plan, a second window, wipe, the unsaved example, copy, undo, each tab that names the amounts, and every number on every tab but Docs, My Data and Skins against v6.61's. **§G:** the reminder by date. **§P:** typing, clicking and
  tabbing in Chromium on the built page (`qa/tools/roth_typing.py`), which also pins D-95.
- **New helper `qa/roth_input.mjs`:** the slider or the every-year box, whichever the build has. Read by `t24`, `t76`, `t83`, `t109`, `t112` and `t124`, which moved the slider.
- **Re-gated for the new wording or structure:** `t40`, `t70`, `t71`, `t83`, `t89`, `t90`, `t91`, `t104` (one more grid on the Roth tab), `t109`, `t124`, and `domdiff` (five phrases on the Withdrawal tab, set aside for this pair only).
- **Registered.** `v662` by an AST registration (439 array entries, 364 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33` PINS, `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t125`; `qa-baseline/dom_entry_v662.jsx` is new.
- `package_check`'s open-scope list gains the scope: Release 2 is not built.

**Counts**, from the full suite run from the packaged copies:
- **13,776 app checks across 124 app suites, 0 failed, 0 DIED**: 7,482 current-leg, 5,811 prior-leg (v6.61), 235 and 238 in the two attribution runs, MC parity 10/10.
- Tooling: `t21` 64, `domdiff` 37, `sets` 12 + 12. GRAND **13,901**, 0 failed.
- Against v6.61, the current leg (+86): `t125` new (+89) and `t124` −3 (43 to 40: its three comparisons with v6.60 need that build in the folder); every other suite is unchanged. The prior leg (+40): `t124` 8 to 40 (v6.61 is now its prior leg, where the fixed behaviour is checked) and `t125`'s 8 pins; every other suite is unchanged.

**Controls.** `qa/tools/controls_v662_roth_years.py`, run on a copy of the run folder: **59 of 59 (C0 and 58 planted faults) as expected**, files restored. The first runs were not clean, and that was their use: three showed a check that
  could not fail (F-18, F-25c, F-32), which were sharpened; six controls crashed or aimed at the wrong check and were rewritten; one was dropped, because the cap it removed is applied twice.

**The review.** An agent that had not seen the build read the diff, probed the engines and used the page with a real mouse and keyboard (read-only, no suite). It found no engine fault and no figure that moves. Taken, before the final run: a second try in the same box typed
into the middle of the old amount, and could store $10,000,000; two copies in a row lost the typed amounts; a draft restored after the sample was loaded took the sample's amounts; the page did not say what a year without a box converts; two windows could mix two plans; a refused
save read "saved", and a second look found that blamed on another window when Save & Apply itself had been refused; the Events text of a plan with no conversion years; passed years not marked; and gaps in `t125`, among them that no suite typed as a person does. It also found **D-95** and led to **D-96**.

**⚠ Filed, not fixed here: D-95 (High), in the app since v5.9.1.** The first key typed on My Data after opening the tab is lost: selecting 2029 and typing `2027` gives `2029027`. It is outside what was decided for this release; the cause is known and the fix is one line. **D-96** (low–medium, older too) is filed with it: Save & Apply says "saved" when the browser refused to store the plan.

**Corrected.** ⚠ The scope said an amount is saved as it is typed, and that a $0 year has no reminder. Neither is quite what was built (scope §9.1).

**Disclosed, not changed.**
- ⚠ **A copied approach can go over its own line on the other tabs.** The comparison solves its years in its own projection. On 20 households, copying STAY UNDER IRMAA leaves 101 of 234 years over the first line on the IRMAA tab. The Roth tab says so beside the boxes after
  a copy.
- A year with no box, such as the one the −1 YEAR button adds, converts the every-year amount unless it has been set. The tab says so, with the amount.
- An amount does not grow with inflation, as the slider's did not.
- The 25-cell grid still tests one amount for every year and the bracket and IRMAA fills. It does not search year-by-year patterns.
- Each spouse's conversions end at that spouse's own year in the ladder and the comparison, and at the later year on the Withdrawal, Taxes and IRMAA tabs (EA-3). The boxes now mark those years.
- Losing a marketplace premium credit is still charged only in the comparison (**D-93**, filed; optimistic), and nothing holds a year's income under the marketplace line (**D-94**, filed). Both are Release 2.

**Provenance.** Source `14ad2e16943896900a238852df49a292` · built `index.html` `0cee0f89b40276736e2e7a79fda19880` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.61 — the Roth comparison pays for the household's spending (D-68), and its grid is never out of date (D-90)

**A modelling change to the Roth tab's strategy comparator and solve-for grid.** Scoped in `docs/SCOPE_D68_ROTH_SPENDING.md` (retired by this release, §8 the build record). Steve, 2026-12-25: EA-1 to EA-4 (a), each as
recommended. Built on v6.60 (source `cf28dccb…`). ⚠ **Estates on the Roth tab fall by about half on most plans.** They were wrong, in the flattering direction. No other tab changes.

**What was wrong.** The comparison taxed the money a plan spends from Traditional and never took any spending out of the accounts. Every strategy went on growing money that was gone, so the estate the tab ranks by ran about twice
too high, and a plan that could not pay for its spending was shown a large estate and no warning. It was filed as mostly conservative, which is true of its tax only.

**What changed.**
- **Each strategy pays for the year's spending from its own accounts:** the required distribution first, then after-tax money, then Traditional and Roth in proportion. The need is the Withdrawal tab's, to the cent.
- **A strategy that runs out of money** shows the year it does in place of an estate, and ranks below every strategy that lasts, for all three goals. The break-even card says when the money runs out first.
- **The ranked grid** is computed on the scenario, ACA law and Social Security cut in force, and updates with each. On first view the example's card had read *"rank #1 of 25"* beside *"−$105K vs #1"*; its true rank was #11.
- **No grid cell depends on the slider**, as the tab has always said; from v5.84 to v6.60 that was untrue.
- **Copy:** the comparator's note, the grid's introduction and the break-even card's method line (4.5% growth, which the page printed as 5%), the Field Manual's Roth entry and a §13 note, METHODOLOGY's new section, one README
  line. The four version sites read v6.61.

**Measured** (the example, BULL-LEANING, $70,000 slider, today's dollars). The slider's estate $2.60M → $1.39M; Fill 12%, still the best of the named strategies, $2.61M → $1.40M; lifetime tax and IRMAA $246,000 → $198,000. The
grid's best cell goes from $130,000 a year to Fill 12%. Across 42 cases the best named strategy is the same in 31 and the grid's best cell in 4; v6.60's grid pick costs $6,500 at the median and $17,400 at most, because the top cells are close.
The slider's lifetime tax and IRMAA stood 21% above the Taxes and IRMAA tabs' at the median and now stand 1.6% below.

**MC parity:** ten of ten identical.

**Tests.**
- **`t124_roth_spending.mjs` (new, both legs;** the v6.60 leg pins the defects). **§A:** years worked by hand, and seven years against a loop written in the suite. **§B:** every household's need against the Withdrawal tab's, and each year's
  books, through the years out of money. **§C:** EXTINCTION — more spending never raises an estate or makes money last longer; no cell depends on the slider. **§D:** running out and the ranking. **§E:** the source, and bit-identity to
  v6.60 without the spending series. **§F:** the rendered tab: first view, each setting changed, plans that run out, all three goals; every other tab reads as v6.60's.
- **Re-gated:** `t1` (one declaration), `t49` (what the callers pass; the grid's dependencies), `t76` (a plan whose conversions still break even: spouse A to 76, B to 100, 2061), `t86` (one more reader of the built-in wages), `t100` (wording), `t123` (the example's order of strategies), `t91` (one allowance also matches in lower case).
  `qa/tools/boundaries.mjs` builds the plan as the tab now does.
- **Registered.** `v661` by an AST registration (432 array entries, 366 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33` PINS, `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t124`; `qa-baseline/dom_entry_v661.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **13,650 app checks across 123 app suites, 0 failed, 0 DIED**: 7,396 current-leg, 5,771 prior-leg (v6.60), 235 and 238 in the two attribution runs, MC parity 10/10.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **13,770**, 0 failed.
- ⚠ **One check first ran red, and it was the suite, not the app:** `t91` A-3 allows the Field Manual's *"convert too little…"* trade-off by name, and this release's rewording opens it in lower case. The allowance was widened, `t91` re-run alone on both legs,
  and the totals count that run. The rest was not re-run: no app file changed.
- Against v6.60, the current leg (+40): `t124` new (43; 8 on the v6.60 leg) and `t123` 103 → 100 (its comparison with v6.59's source, which this folder does not hold, is skipped). The prior leg (+100): `t123`'s v6.60 leg (100, against 8 on v6.59's) and `t124`'s 8.

**Controls.** `qa/tools/controls_v661_roth.py`, run on a copy of the run folder: **41 of 41 (C0 and K1 to K40) as expected**, files restored. On a first run one was silent (the annuity's share after a draw) and a sharper case was added; K39 first listed one check too many, was corrected, and was re-run alone.

**The review.** An agent that had not seen the build read the diff, probed the engine and rendered the tab (read-only, no suite). Taken, before the final run: a plan whose income covers everything was told it runs out; money already spent
could pay tax too, so four grid cells and one table row that fall short read as lasting; a conversion that paid its own tax was credited in full; two sentences that claimed too much; and gaps in `t124` and one control.

**Corrected.** ⚠ D-68 was filed as mostly conservative; the estate ran optimistic. ⚠ Three of the scope's figures came from a scratch copy that dropped a lost ACA subsidy or spent a dollar twice (scope §8.2).

**Disclosed, not changed.**
- A tax bill the after-tax account cannot cover comes from Roth first, as before. That now happens in most years on most plans.
- The comparison grows every account at 4.5% in every scenario and pays tax out of the accounts, so its ending balance is not the Withdrawal tab's.
- Each spouse's conversions end at that spouse's own year, as in the tab's ladder; the Taxes, IRMAA and Withdrawal tabs use the couple's later year.
- Income above spending is not saved, and its tax comes from the accounts while they last (**D-91**, filed; conservative).

**Provenance.** Source `e0256cd8e652173e956b9778dbd16deb` · built `index.html` `057ff60e1269944ff5d63a9140e954ea` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.60 — home-move cash and other income count on every tab (D-39, D-57)

**A modelling change to the Withdrawal, Taxes, IRMAA, Roth, Backtest and What Breaks tabs.** Scoped in `docs/SCOPE_D39_D57.md` (retired by this release, §7 the build record). Steve, 2026-12-24:
DY-1 to DY-4 (a), each as recommended. Built on v6.59 (source `6f42f9a1…`). ⚠ **The example's figures move**, because it has $130,000 of home-move cash.

**What changed.**
- **The cash from a home move (D-39)** was only in the Monte Carlo, which paid a tax worked out without it. It now joins the after-tax money on the Withdrawal tab and in the Roth comparison, at
  full basis; the start of Backtest and What Breaks; and the balance whose dividends the tax tabs charge. A negative figure comes out of the after-tax money, then the retirement accounts.
- **Rental, job, annuity and other income (D-57)** now counts in Backtest and What Breaks, each stream in the years it is paid. What Breaks had charged the tax on it and left the income out.
- **What Breaks' crash question** adds a later-retiring spouse's contributions, as its main projection does. Its last-year draw reads 0%, not a negative figure, when income covers spending.
- **Copy:** every sentence that said these were left out, a §13 note in the Field Manual, METHODOLOGY's new section, two lines of the README. A saved plan's description for Ask AI has its one
  outdated phrase replaced when the plan loads. A draw rate with nothing to divide by prints a dash. The four version sites read v6.60.

**Measured** (BASE, $70,000 conversions). The example's Withdrawal plan ends with $2,412,000 ($2,068,000 before); What Breaks and Backtest start from $1.86M ($1.74M); its spending limit is 1.35×
(1.30×) and the shock it absorbs $800,000 ($700,000). Its 30-year Monte Carlo reads 86.3% (86.6%, 3,000 paths). With $1,500 a month of rent and no move, the spending limit goes from 1.25× to 1.45×; the same
plan with every account at 60% was told it runs out of money, and now has room for a $400,000 shock. On the Roth tab the order of the strategies holds but for the last two, a near-tie, which trade places.

**MC parity:** seven of ten fingerprints identical; `mc`, `extMC` and `stress` changed, as intended, through the tax.

**Tests.**
- **`t123_home_cash_income.mjs` (new, both legs;** the v6.59 leg pins the defects). **§A:** the starts by hand, a positive figure against the same money in a taxable account, a negative one.
  **§B:** the tax tabs' dividends, the Roth pool, the strategy order. **§C:** Backtest and What Breaks against loops written in the suite, for seven kinds of income. **§D:** the crash question.
  **§E:** EXTINCTION — more cash never lowers a projection and more income never makes either tab worse. **§F:** bit-identity without either, and the declarations that differ. **§G:** the copy and pages.
- **Run without the example's cash.** Twenty-three older suites whose subject is not the cash (`t16` `t19` `t23` `t24` `t25` `t28` `t32` `t40` `t42` `t49` `t58` `t71` `t72` `t76` `t81` `t83` `t94` `t95` `t98` `t100` `t107` `t108` `t121`), and `domdiff` for this
  pair, set it to $0 on the v6.60 leg, where every v6.59 pin holds as it stood. `t42`'s planned path is v6.59's less $130,000 grown 13 quarters.
- **Re-gated:** `t8` (the census of the after-tax helper), `t29` (eight surcharge years, not nine), `t80` and `t82` (the Monte Carlo's cash pin, with no tax), `t83`, `t86`, `t92`, `t98`, `t107` (wording), `t108` (one more reader), `t2` (the parity list).
- **Registered.** `v660` by an AST registration (377 array entries, 366 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33` PINS, `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t123`;
  `qa-baseline/dom_entry_v660.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **13,510 app checks across 122 app suites, 0 failed, 0 DIED**: 7,356 current-leg, 5,671 prior-leg (v6.59), 235 and 238 in the two attribution runs, MC parity 10/10 (seven identical, three changed as intended).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **13,630**, 0 failed.
- ⚠ **Forty-one checks in six suites first ran red; every one was the suite, not the app.** five of them (`t8`, `t16`, `t19`, `t28`, `t49`) met the example's home-move cash, which now reaches the engines they hold to hand figures, and `t86` read METHODOLOGY's new sentence on its v6.59 leg; the pre-run sweep had missed them by their file names. The first five now run without the cash, or name the new helper. Every v6.59 figure in them holds as it stood. The six were re-run alone, on both legs where there are two, and the totals count those runs.
  The rest of the suite was not re-run: no app file changed.
- Against v6.59, the current leg (+101): `t123` new (103; 8 on the v6.59 leg) and `t122` 147 → 145 (its comparison with v6.58's source, which this folder does not hold, is skipped). The prior leg (+145): `t122`'s v6.59 leg (145, against 8 on v6.58's) and `t123`'s 8.

**Controls.** `qa/tools/controls_v660_cash.py`, run on a copy of the run folder: **35 of 35 as expected**, files restored. On a first run three were silent: a basis left behind by a negative figure, the crash
question on a plan whose cash hid it, and a control aimed at a function this release changes. The first two checks were tightened and the control re-aimed.

**The review.** An agent that had not seen the build read the diff, probed the engines and drove the pages (read-only, no suite). Taken, before the final run: the Roth comparison's treatment of a large negative
figure; seven sentences that were untrue or missing; NaN and Infinity on a plan with nothing left; the gaps in `t123` above.

**Corrected.** ⚠ D-57 was filed Low. A plan could be told it runs out of money when it does not. ⚠ The manifest gave v6.59's ship date as 2026-12-23; it shipped 2026-12-24.

**Disclosed, not changed.**
- Backtest charges no income tax, so there the income counts in full.
- The example's built-in part-time wages for spouse B stay out of Backtest and What Breaks, as they stay out of the Monte Carlo. Both tabs say so.
- The Taxes and IRMAA tabs do not lower future required distributions when a negative figure is paid from the retirement accounts, which overstates their tax a little.
- A home move in a year other than retirement is not modelled.

**Provenance.** Source `cf28dccbe385009a3ee8ebb0ebbab5d0` · built `index.html` `26e9f5ac0ac8618d1940f79f3870fd27` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.59 — plans with no holdings, and expense dates the app could not read (D-86, D-87)

**What a plan may hold, and one new optional entry in My Data.** Scoped in `docs/SCOPE_D86_D87.md` (retired by this release, §7 the build record). Steve, 2026-12-24: DX-1 (a),
DX-2 (a), and DX-3 (b), which adds the entry to this release. Built on v6.58 (source `a35022cf…`).

**What changed.**
- **A plan whose money is all under Other accounts (D-87).** The Withdrawal tab opened at $0, and the Monte Carlo, What Breaks and Backtest earned nothing on the money, because the asset
  mix comes from the holdings and there were none. The tab now opens with the money, and all four grow it at one mix.
- **The mix of such a plan** is 60% stocks and 40% bonds, or the user's own: three new boxes in My Data, under Other accounts, shown only while no holding has a balance. An entered mix
  moves the Withdrawal tab too. A line under the asset strip says whose mix it is, and Grade, Backtest, the Monte Carlo and Stress tabs, the plan notes and Ask AI agree with it.
- **An expense date the engines could not match (D-86)** was skipped without a word: 2032.5 typed as a year, or `2032-6` or `2032` in a backup edited by hand. Each is now read as My Data
  shows it, and My Data lists the change. A start with no four-digit year is kept, not charged, and named.
- **The Trajectory tab** no longer says there is no portfolio when the money is under Other accounts, and the Withdrawal tab no longer prints "NaN%".
- **Copy:** a §13 note in the Field Manual, METHODOLOGY's new section. The four version sites read v6.59.

**Corrected.** ⚠ D-87's filing said What Breaks read such a plan correctly. It opened at the right figure and then earned nothing.

**Measured** (the example's spending and income). $1,500,000 in one taxable account, no holdings, no contributions: the Withdrawal plan ran out in 2029 and now ends with $1,419,016;
in the 30-year Monte Carlo (8,000 paths) the share ending above $500,000 goes from 32.6% to 81.7%. $100,000 dated 2032.5-06 cost nothing and now costs $268,845 by the end. Plans with
holdings and plain dates do not move, bit for bit; the example is one.

**MC parity:** ten of ten fingerprints identical, no intended difference.

**Tests.**
- **`t122_no_holdings.mjs` (new, both legs;** the v6.58 leg pins the defects). **§A:** odd dates against their plain twins in every engine, and what is said. **§B:** EXTINCTION — 500 damaged
  plans: every expense date is a year and month or is named and never charged, and the shares sum to 1. **§C:** no-holdings plans against twins with one $0 holding, by account type.
  **§D:** the entry: hand-worked growth, a typed 60/40 equal to the blank plan, damaged entries. **§E:** bit-identity, and the ten declarations that differ. **§F:** the copy. **§G:** the pages, with no
  NaN on any tab, and the entry through a save, a reload, a backup and a clearing.
- **Re-gated:** `t87` A-7g (odd dates were kept as typed; v6.24's rule, replaced by DX-1), `t103` B-2 (the new saved field), `t105` A-6 to A-8 and `t106` A-8 (the three new boxes), `t121` F-2 (the notice's wording).
- **Registered.** `v659` by an AST registration (371 array entries, 366 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33` PINS, `t93`'s prior map,
  `t45`/`t47`/`t48`. `runsuite.sh` lists `t122`; `qa-baseline/dom_entry_v659.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **13,264 app checks across 121 app suites, 0 failed, 0 DIED**: 7,255 current-leg, 5,526 prior-leg (v6.58), 235 and 238 in the two attribution runs, MC parity 10/10.
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **13,384**, 0 failed.
- ⚠ **Three checks in two suites first ran red, on this release's own new boxes.** `t105` and `t106` count the app's layout grids and met the three new boxes in My Data, which were then measured at 27 combinations of width and UI SIZE (no overlap, no clipping) and entered in both counts for v6.59. Both suites were re-run alone on both legs, and the totals count those runs.
  The rest of the suite was not re-run: no app file changed.
- Against v6.58, the current leg (+145): `t122` new (147; 8 on the v6.58 leg) and `t121` 109 → 107 (its comparison with v6.57's source, which this folder does not hold, is skipped). The prior leg (+106): `t121`'s v6.58 leg (107, against 9 on v6.57's) and `t122`'s 8.

**Controls.** `qa/tools/controls_v659_mix.py`, run on a copy of the run folder: **36 of 36 as expected**, files restored. On a first run one was silent (a check for the
Trajectory tab passed on an empty panel) and one crashed the suite instead of failing it; both checks were tightened. Two more turned one of their two named checks red, not both; the list was wrong, and names one now.

**The review.** An agent that had not seen the build read the diff, drove the pages and probed the engines (read-only, no suite). Taken, before the final run: a notice that said
"NOT being charged" of rows that were; what a save does to such a row; three sentences in Grade and the Monte Carlo that still spoke of holdings; the boxes' grey figures;
a fractional horizon year; gaps in `t122`. Filed: **D-89.**

**Disclosed, not changed.**
- ⚠ A monthly expense whose start year was typed as, say, 202 was charged from the first month, by accident. It is now not charged until its year is entered, and My Data says so.
- Grade reads an assumed 40% in bonds as a buffer, and says that it is assumed.
- A plan with some holdings still applies their mix to the whole household.

**Provenance.** Source `6f42f9a199a932eaac7d144dfb93b18d` · built `index.html` `d123a50da148f1df122f55457eceeddd` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.58 — whole years and ages, and a large expense before retirement (D-74, D-80, D-85)

**What a plan may hold, and one engine step.** Scoped in `docs/SCOPE_D74_D80_D85.md` (DW-1 to DW-3 (a); retired by this release, §7 the build record). Steve,
2026-12-23: each decision as recommended. Built on v6.57 (source `0f3719b1…`).

**What changed.**
- **A retirement year is a whole year (D-85, found by the scope).** My Data and the guided setup accepted 2029.5, and the engines ran on 2029.5, 2030.5 and so on,
  which match no one-time expense and no first partial year of a benefit. It is now rounded down when a plan loads or is saved, and My Data says so.
- **A claim age is a whole age (D-80).** Text and fractions become the nearest whole age, 62 to 70. The guided setup rounds before it prices the benefit, and its
  Review line shows what it will build. A box left empty there is the value it opened with.
- **A large one-time expense before retirement (D-74).** What the after-tax money, holdings and planned contributions cannot cover now comes off the IRA, annuity,
  HSA and Roth money under Other accounts, in proportion and untaxed, as What Breaks and Backtest always charged it.
- **My Data's previews, new rows and Ask AI context** read the whole year before a save.
- **The Income tab** names the claim age the plan uses when none is stored (it said 67 for the spouse where the plan uses 63).
- **Copy:** three sentences on the Withdrawal tab and in the Field Manual, the adjustment notice, a §13 note, METHODOLOGY's new section. The four version sites
  read v6.58.

**Corrected.** ⚠ Two of the three were **optimistic**. D-80's filing said the guided setup saves whole ages; it did not.

**Measured** (the example, base scenario): a retirement year of 2029.5 ended at $2,403,038 and now gives 2029's $2,067,608; a claim age stored as `"65"` ended at
$304,477 and now gives 65's $2,284,792 (no conversion). A $1,050,000 household with a $900,000 IRA under Other accounts and a $300,000 expense in 2028: the Withdrawal
tab opened at $900,000 in today's dollars and opens at $750,000, and runs out in 2047 instead of 2053. Plans with whole years and ages whose early expenses fit in the
first pots do not move, bit for bit; the example is one.

**MC parity:** ten of ten fingerprints identical, no intended difference.

**Tests.**
- **`t121_whole_numbers.mjs` (new, both legs;** the v6.57 leg pins the defects). **§A:** 36 stored values against their whole-number twins, plan, timeline and Withdrawal
  plan equal. **§B:** EXTINCTION — 600 damaged plans, every claim age, retirement year, claim date and schedule year whole. **§C:** hand cases to the cent by
  account type; the Withdrawal tab's opening against What Breaks' on a grid of expenses to $2M. **§D:** bit-identical schedules where nothing should move, and the
  eight declarations that differ. **§E:** the copy. **§F:** My Data and the guided setup typed in the rendered app.
- **Re-gated:** `t98` C-6, `t101` A-2b, `t107` F-1, F-6 and the METHODOLOGY pin, and `domdiff` for this pair.
- **Registered.** `v658` by an AST registration (369 array entries, 366 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33` PINS, `t93`'s prior map,
  `t45`/`t47`/`t48`. `runsuite.sh` lists `t121`; `qa-baseline/dom_entry_v658.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **13,013 app checks across 120 app suites, 0 failed, 0 DIED**: 7,110 current-leg, 5,420 prior-leg (v6.57), 235 and 238 in the two attribution runs, MC parity 10/10.
- Tooling: `t21` 64, `domdiff` 33, `sets` 12 + 12. GRAND **13,134**, 0 failed.
- ⚠ **Two checks first ran red, both on this release's own intended changes.** `t101` A-2b looked for the claim-age rounding inside `ssTabClaimAge`; it is now in a
  helper that function calls. `domdiff` met the clause added to the Withdrawal tab's spending sentence; it is set aside for this pair only, with a check of its own
  (32 → 33), and every figure on the tab matches. Both were corrected and re-run alone, and the totals count those runs. The rest of the suite was not re-run: no app
  file changed.
- Against v6.57, the current leg (+106): `t121` new (109; 9 on the v6.57 leg); `t120` 229 → 226, its comparison with v6.56's source skipped in this folder. Every other
  current-leg count is unchanged. The prior leg's +221 is `t121`'s 9 and `t120`'s v6.57 leg (226, against 14).

**Controls.** `qa/tools/controls_v658_whole.py`, run on a copy of the run folder: **26 of 26 as expected** (25 planted defects and one unmutated run), files restored.
One control was silent on its first run (a check read "@65" inside "@65.4"); the check was tightened.

**The review.** An agent that had not seen the build read the diff, drove the pages and probed the engines (read-only, no suite). Taken, before the final run: the raw
year in the Ask AI context and My Data's previews; two stale sentences; a wrong METHODOLOGY claim about fractional life expectancies; a pool of $0 leaving RMD-bearing
money behind; the empty retirement year; three gaps in `t121`. Filed: **D-86, D-87, D-88.**

**Disclosed, not changed.**
- **D-86:** a one-time expense whose year is typed with a fraction is never charged (optimistic, silent). **D-87:** a plan with no holdings, all its money under Other
  accounts, opens the Withdrawal tab at $0 (pessimistic). Both pre-date this release.
- No tax is charged on money taken for an expense before retirement, from any account.

**Provenance.** Source `a35022cf51855a6caa609bf8e5dc5f9f` · built `index.html` `324769c09641323e6393b5f1b0762327` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.57 — state income tax for 2027 (D-18)

**A figures release.** Scoped in `docs/SCOPE_D18_STATE_REFRESH_2027.md` (DR-1 (b), DR-2 to DR-5 (a); retired by this release, §7 the build record).
Steve, 2026-12-23: each decision as recommended. Built on v6.56 (source `052ae72f…`). No engine's arithmetic changed.

**What changed.** Every state with an income tax was checked for 2027 (42 jurisdictions). Twenty-five rows have newer figures: twenty for 2027, five
(Arizona, California, Louisiana, Oregon, Vermont) for 2026, the latest published.
- **Lower rates:** Nebraska (top 3.99%), North Carolina (3.49%), Mississippi (3.75%), Montana (top 5.4%), Indiana (2.90%), New York (its five lowest).
- **New schedules or thresholds:** California, Hawaii, Maine, Minnesota, Missouri, Montana, Nebraska, Rhode Island.
- **Georgia** excludes $70,000 a person at 65 (was $65,000). **Michigan's** cap is $67,610 / $135,220.
- **Rhode Island** no longer requires full retirement age to leave Social Security untaxed; its income limit stays.
- **Colorado's** voters replaced the flat 4.4% from 2027 (Amendment 87), and a suit to void it is open. The model charges 4.4% to $500,000 and the new,
  higher rates above: never less than either outcome, at most $325 a year more than the amendment.
- **Virginia's** deduction follows the law: $9,200 / $18,400 through 2029, then $3,000 / $6,000.
- **Deductions, exemptions and credits** rose in most of the rest; the states that start from the federal deduction take 2027's.
- **A saved plan names its state's current rate.** The Taxes tab, My Data's rate box and the Ask AI context showed the rate saved with the plan. The tax
  itself always came from the state's row.
- **Copy:** each row's note and dates, a Field Manual §13 note and three sentences, METHODOLOGY's new section. The four version sites read v6.57.

**Corrected.** ⚠ v6.02 to v6.56 ran Virginia's larger deduction in every year, which **understated** Virginia tax after its end date, by about $661 a
year for a couple; it was not disclosed.

**Measured** (one year, joint, against v6.56; METHODOLOGY has the table): a couple of 67 with $200,000 of IRA income and Social Security pays $872 less
in North Carolina, $769 less in Nebraska, $499 less in Georgia, $1,121 less in Hawaii; a couple of 63 with $60,000 and Social Security, $996 less in Rhode
Island; a $750,000 conversion, **$7,020 more** in Colorado. States not named above do not move, bit for bit.

**MC parity:** nine of ten fingerprints identical. `stateTax`, a Georgia call, moves as intended: $4,990 → $4,491, = ($260,000 − 2 × $70,000 − $30,000) × 4.99%.

**Tests.**
- **`t120_state_2027.mjs` (new, both legs).** It holds the shipped state figures; the v6.56 leg pins the defects.
  - **§A:** every changed figure typed from the state's document; every other figure on those rows, and the 25 untouched rows, identical to v6.56's.
  - **§B:** an independent calculator for the 25 states against the app on a grid of incomes, statuses, ages and years. **§C:** hand cases to the cent on
    each side of the new lines.
  - **§D:** Colorado against both outcomes at every income to $5M; Virginia in 2029 and 2030; Rhode Island at 63; what the notes claim about later law.
  - **§E to §G:** the notes and dates; every other declaration the same program as v6.56's; the copy. **§H:** the rendered app, with saved plans.
- **The older state suites run on frozen rows.** `t10`'s state cases, `t34`, `t35`, `t39`, `t50` to `t52`, `t54`, `t55`, `t58` to `t61` and `t63` to `t68` are
  worked from 2025 and 2026 law. From v6.57 they put v6.56's rows (`qa/state_rows_2026.mjs`, generated) into the build first, so they check the
  calculator's rules and no longer say anything about the shipped figures.
- **Measured re-pins:** `t33` (a Georgia household: $205,172 → $204,974 and two deltas by $1; all three return with Georgia's row put back) and `t100` (a
  New York plan: $31,445 → $31,392 a year). `t79` exempts the state table from its payroll-rate search (Indiana's rate is 2.9%).
- **Registered.** `v657` by an AST registration (367 array entries, 366 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t2`'s intended move, `t33`
  PINS, `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t120`; `qa-baseline/dom_entry_v657.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **12,686 app checks across 119 app suites, 0 failed, 0 DIED**: 7,004 current-leg, 5,199 prior-leg (v6.56), 235 and 238 in the two attribution runs, MC parity 10/10 (`stateTax` the one intended difference).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **12,806**, 0 failed.
- ⚠ **`t119` first ran red, 52 of 54 on each leg.** In a folder without v6.55's page it fell back on the example couple's spending levels, which are wrong
  for its single plan (v6.55's own page reads $8,170 on both cards). The suite's fallback was corrected and `t119` re-run on both legs, 54 of 54; the totals
  count that run. The rest of the suite was not re-run: no app file changed.
- Against v6.56, the current leg (+218): `t120` new (229; 14 on the v6.56 leg); `t119` 65 → 54, its v6.55 comparisons skipped in this folder. Every other
  current-leg count is unchanged. The prior leg's +63 is `t120`'s 14 and `t119`'s v6.56 leg (54, against 5).

**Controls.** `qa/tools/controls_v657_states.py`, run on a copy of the run folder: **39 of 39 as expected**, files restored. One per changed state (last year's
figure put back), and: Rhode Island's age test back; New York's recapture left behind; Virginia's increase without an end; Colorado at the amendment's
lower rates; an untouched row moved; three unchanged figures on changed rows moved; a stale note; the saved rate shown again (two); an engine changed;
§13's note removed.

**The review.** An agent that had not seen the build read the diff, the suite and the documents (read-only, no suite). It found no mistyped figure. Taken,
before the final run: the saved plan's rate; `t120`'s A-13 and §H; Colorado's 2026 in the Field Manual and METHODOLOGY; Maine's 2025 income lines
disclosed; stale comments; checks that could not fail.

**Disclosed, not changed.**
- **One set of figures per state, used in every year.** State tax for 2026 itself reads a little low where a state's tax fell, and high in Colorado above
  $500,000.
- **Georgia's** further cut for 2027 depends on a determination not found; 4.99% stays. **Arizona's** 2026 deduction is inferred from its statute's indexing.
- **Idaho, Utah, Arkansas, Maryland and Ohio** keep some 2025 figures, and Maine the income lines of its pension deduction.

**Provenance.** Source `0f3719b12dfd4d9e7f52a4398a0b1709` · built `index.html` `28bba3034c9e84bc7c8f9d8b1301ceb9` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.56 — the Income tab's phases when a claim comes late (D-84)

**A display-modelling change to the Income tab; no engine changes.** Scoped in `docs/SCOPE_D84_INCOME_PHASES.md` (DP-1 to DP-3 (a); retired by
this release, §8 the build record). Steve, 2026-12-21: *"yes"* to filing and scoping it, then each decision as recommended. Built on v6.55
(source `283fe6bb…`).

**What was wrong (v6.55).** The Income tab built three fixed phase cards: no spouse A Social Security, A's check before the last Medicare
month, and *"ALL INCOME ACTIVE"* from the last Medicare month. That last card counted both spouses' checks and every spousal top-up from its
first month (`_incAt`), whether or not they had started.
- **When a claim came after the last Medicare month, the cards were wrong.** On the example with spouse A claiming at 70, *"ALL INCOME
  ACTIVE"* ran from January 2031 with A's check counted three years early — income $5,753 and a draw of $2,267 a month, where 2031–2033 is
  $1,653 and $6,367 — and it overlapped *"NO SPOUSE A SS"*, which ran to December 2033. With spouse B at 70, B's check was counted five
  years early.
- **The gap's cost** priced every gap month at the pre-Medicare spending: $5,400 too high on the first case (pessimistic).
- **The steady-state sentence** was dated at spouse A's claim (*"Jan 2031+"* when spouse B claims in 2036); its figures were already right.
- **The engines pay each check from its claim month** (v6.29) and are unchanged. First recorded, unfiled, by the v6.52 build review; filed as
  MissingFeatures **D-84** with this release.

**What changed.**
- **The cards run from one event to the next (DP-1 (a)):** retirement, each spouse's claim and the last Medicare month. None overlaps; each
  counts only the checks that have started by its first month; its spending is the pre-Medicare level before the last Medicare month and the
  full level from it.
- **Labels (DP-2 (a)):** the three labels stay where they describe the card; a new card says what is not yet flowing and the Medicare state —
  *"NO SPOUSE A SS — SPOUSE B ON MEDICARE"*, *"NO SPOUSE B SS YET — SPOUSE B ON MEDICARE"*.
- **The gap (DP-3 (a)):** each month at its own spending — the full level from the last Medicare month — and its description names the switch.
- **The steady-state sentence** is dated when the last card starts.
- **The cards also split where spouse B claims after retirement** and before the last Medicare month; v6.55 kept one card across her claim and
  left her check out of all of it.
- **"… NO {B} SS OR MEDICARE YET"** replaces *"… NO {B} MEDICARE"* whenever spouse B's check has not started; **the coverage before spouse A's
  Social Security** divides by the spending at retirement; **the note that a counted stream ends** looks at every card's start (all three
  from the review).
- **Copy:** a Field Manual §13 note; METHODOLOGY's new section. The four version sites read v6.56.

**Measured** (the example, retiring January 2029; spouse B's Medicare January 2031; METHODOLOGY has the table):
- **the example, as shipped, is unchanged** (`t119` B-2), as is every plan whose claims come at or before retirement or the last Medicare
  month;
- **spouse A at 70:** three cards — *"NO SPOUSE A SS"* Jan 2029 – Dec 2030, *"NO SPOUSE A SS — SPOUSE B ON MEDICARE"* Jan 2031 – Dec 2033
  ($1,653 income, $6,367 draw), *"ALL INCOME ACTIVE"* from Jan 2034; the gap $389,940 → $384,540;
- **spouse B at 70:** *"NO SPOUSE B SS YET — SPOUSE B ON MEDICARE"* Jan 2031 – Dec 2035 ($3,653, a $4,367 draw); the sentence *"Jan 2031+"* →
  *"Jan 2036+"*;
- **the steady-state draw is unchanged** on every plan.

**MC parity:** no intended difference (no engine changed; `t119` C-2).

**Found during the build.**
- ⚠ **The first full packaged run went red on `t92` C-1b** (144 passed, 1 failed). Its late couple's gap passes the last Medicare month, but
  its two spending levels are equal, so the gap has one rate; the new run-by-run wording replaced v6.55's *"… × 29 months, before Bo's Social
  Security starts"* with *"… × 29 months"*. The wording now changes only when the Medicare month changes the rate, and keeps *"before {B}'s
  Social Security starts"* when it does. That run was stopped, the page rebuilt, and the suite re-run in full from a re-cut package.

**Tests.**
- **`t119_income_phases.mjs` (new, both legs).** The v6.55 leg pins the defect.
  - **§A, the source by AST:** the cards from the event list; **extinction** — `_incAt` read only by the steady state and the after-payments
    figure; a card's income from what has started; the gap by month; the sentence's date.
  - **§B, the Income tab rendered** on the example (identical to v6.55's) and seven plans — spouse A at 70, spouse B at 70, a single at 70,
    spouse B born mid-year and claiming at 64 with A at 70, a spousal top-up that starts with A's claim, B claiming in her Medicare month,
    and a rental: one card per event, contiguous, the periods written by hand; each card's income and spending against a model computed in the
    suite; the labels; the gap by hand and its wording; the sentence's date; the steady state unchanged; the scope's measured case.
  - **§C:** every other tab on spouse A at 70 identical to v6.55's; every declaration but the component and the Field Manual identical.
  - **§D:** the copy.
- **Registered.** `v656` by an AST registration (365 array entries, 366 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33`
  PINS (values unchanged), `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t119`; `qa-baseline/dom_entry_v656.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **12,405 app checks across 118 app suites, 0 failed, 0 DIED**: 6,786 current-leg, 5,136 prior-leg (v6.55), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **12,525**, 0 failed.
- Against v6.55, the current leg (+59):
  - `t119` new (65; 5 on the v6.55 leg).
  - `t118` 20 → 14: its §C compares with v6.54's module and source and runs only where `app_v654.mjs` and `v654.jsx` are in the folder; a v6.55 → v6.56 folder has neither (it prints its skip).
  - Every other current-leg count is unchanged.
- The prior leg's +11 is `t119`'s 5 and `t118`'s v6.55 leg (14, against 8 on v6.54's). Per-suite figures are on `TESTING.md`'s v6.56 line.

**Controls.** `qa/tools/controls_v656_phases.py`, run on a copy of the run folder: **13 of 13 as expected** (C0 silent; K1–K12 each fired
its named checks), files restored. They plant: spouse B's claim left out of the events; a card's income through `_incAt` again; the top-ups
counted in full from the first card; every card at the pre-Medicare spending; the gap at the pre-Medicare spending (v6.55); the sentence at
spouse A's claim; *"ALL INCOME ACTIVE"* from the last Medicare month; the overlap back; the old label for spouse B's missing check; the gap's
wording; §13's note removed; an engine changed. After the last source change (the gap's wording, above) C0, K5 and K12 — the controls that
read the gap — were re-run on the final source and fired as before; the other ten target code that change did not touch.

**The review.** An agent that had not seen the build read the diff, `t119`, the controls and the documents (read-only, no suite). It found
nothing must-fix: it traced every ordering of the four events (contiguous cards, no repeated adjacent label, never *"NO {A} SS"* once A has
claimed) and showed the new card income equals v6.55's on the three old cards, algebraically. Taken, before the final run:
- **two label and figure fixes** — *"… NO {B} SS OR MEDICARE YET"* whenever B's check has not started (the old *"NO {B} MEDICARE"* covered both
  states), and the pre-claim coverage at the spending at retirement;
- **the reach corrected** in METHODOLOGY and §13 — the cards also split at spouse B's claim after retirement, which v6.55 left out of a whole
  card; the scope had said only late claims moved;
- **`t119` widened** — a mid-year claim with four cards and both new labels, a spousal top-up starting with A's claim, B claiming in her
  Medicare month, a rental, the gap's wording, and the periods written by hand rather than derived like the code; two more controls;
- **the scope's four stale lines**, the stream note at every card, the gap's wording for a claim in the Medicare month, a stale comment.
- **Recorded, not changed:** the last Medicare month is always spouse B's (older than this release; METHODOLOGY discloses it).

**Disclosed, not changed.**
- **A card is not split where a stream or the pension starts or stops;** each is read at the card's first month, as before.
- **The gap reads the pension and the streams at retirement** (a span holds one year), so its months after the last Medicare month can differ
  by a few dollars from the card covering them ($6,349 against $6,367 on the first case).

**Provenance.** Source `052ae72f3b3ae562efc26536a7c34fa2` · built `index.html` `b0f9ec0f1491bdb0e17ad68d6521a63b` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.55 — the survivor's ACA family size (D-83)

**A modelling change to one engine, the Roth tab's strategy comparator.** Scoped in `docs/SCOPE_D83_ACA_SURVIVOR_FAMILY.md` (DH-1 to DH-3 (a);
retired by this release, §9 the build record). Steve, 2026-12-21: *"ok"* to scoping, then each decision as recommended. Built on v6.54
(source `93e1e63c…`).

**What was wrong (v6.54).** The comparator (`runRothStrategies`, the only engine that models the ACA bridge) set the family size for the
poverty line once — My Data's *People on your tax return*, or 2 for a couple — and used it in every year, including the years after a first
death, when the survivor files alone and the family on the return is one fewer (26 U.S.C. §36B(d)(1)). The premium side already followed the
death (only the survivor is counted on the bridge), and the engine's own comment said the size did too.

**What changed.**
- **One helper,** `acaFamilyAt(year)`: the entered size through the year of the first death (a joint return, as the engine already files it,
  IRS Pub. 501), and one fewer — the survivor and any dependents, at least 1 — from the next year (DH-1 (a), DH-2 (a)).
- **All six ACA calls in the projection read it:** each year's subsidy (twice), the subsidy in a sale's year, the cliff, and the floor
  (twice). The engine's comment now says what the code does.
- **Disclosure (DH-3 (a)):** METHODOLOGY's new section *The survivor's ACA family size (v6.55)* and its ACA paragraph; the Field Manual's Roth
  section and a §13 note. My Data's copy is unchanged.
- **The four version sites** read v6.55.

**Who it reaches.** A couple with the ACA bridge set whose first death comes before the year the younger spouse turns 64, so that at least one
retired year after the death is on the bridge. Single plans and plans whose first death comes later are unchanged in every field of every
strategy (`t118` C-1); the example's first death is 2044, after the bridge.

**Measured** (`t33`'s hand-built couple — spouse A born 1964, spouse B 1966, retiring 2027 — with a $1,800 benchmark, size 2 and spouse A's
death in 2027; spouse B is alone and under 65 in 2028–2030. METHODOLOGY has the full table):
- the no-conversion row's own subsidy, 2028–2029: $21,671 → $19,977;
- Fill 12%: subsidy lost $20,319 → $29,565, lifetime tax $359,588 → $358,096;
- Fill 22%: subsidy lost $31,259 → $29,565;
- the ACA-cliff strategy: lifetime conversions $1,292,035 → $1,312,305, tax $359,195 → $362,802, subsidy lost $19,354 → $10,305;
- **the model's best cell changes:** by the estate in today's dollars, Fill 12% ($2,226,416) at v6.54, your slider ($2,214,003) at v6.55.

⚠ **Corrected: the direction.** D-83 was filed at v6.54 as *optimistic*, from the build review's reading of the code, and I filed it without
measuring. Measured at the scope, it is **mixed**: a one-person poverty line lowers the survivor's subsidy and the cliff, so a strategy that
kept part of its subsidy loses it, while one that had already lost it all loses less. MissingFeatures D-83 records the correction.

**MC parity:** no intended difference (the ACA subsidy is computed only by the Roth comparator — `acaSubsidyAnnual` has no other caller outside the Verify tab's fixed checks).

**Tests.**
- **`t118_aca_survivor_family.mjs` (new, both legs).** The v6.54 leg pins the defect.
  - **§A, the source by AST:** the helper; **extinction** — no ACA call in `runRothStrategies` passes the entered size, by name or alias;
    all six read the helper; the entered size is named only at its declaration and in the helper, and the ACA functions are only called;
    the comment.
  - **§B, the engine:** on the bridge-death couple the no-conversion row's subsidy shows the size used — the death year at the entered size, the
    survivor's years one fewer, the floor's share moving by exactly the ratio of the two poverty lines.
  - **§C, against v6.54's module:** five plans identical in every field (a death in the year the younger spouse turns 64 among them); a
    death in 2029 moving only 2030; the bridge-death plan as the scope measured, its best cell included; every other declaration identical.
  - **§D:** the copy.
- **Registered.** `v655` by an AST registration (363 array entries, 366 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33`
  PINS (values unchanged — its ACA plans' death is 2052), `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t118`;
  `qa-baseline/dom_entry_v655.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **12,335 app checks across 117 app suites, 0 failed, 0 DIED**: 6,727 current-leg, 5,125 prior-leg (v6.54), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **12,455**, 0 failed.
- Against v6.54, the current leg (+17):
  - `t118` new (20; 8 on the v6.54 leg).
  - `t117` 16 → 13: its §C compares with v6.53's source and runs only where `v653.jsx` is in the folder; a v6.54 → v6.55 folder has none (it prints its skip).
  - Every other current-leg count is unchanged.
- The prior leg's +15 is `t118`'s 8 and `t117`'s v6.54 leg (13, against 6 on v6.53's). Per-suite figures are on `TESTING.md`'s v6.55 line.

**Controls.** `qa/tools/controls_v655_aca_survivor.py`, run on a copy of the run folder: **12 of 12 as expected** (C0 silent; K1–K11 each
fired its named checks), files restored. They plant: the smaller size from the year of death; always 1; down to 0 (seen only in the source,
since the poverty line floors a size at 1 — K6's expectation was corrected after its first run); the cliff, the floor or the conversion
solver's estimate at the entered size; an alias of the size; the cliff through a passed-in function; the old comment; §13's note removed; an
unrelated engine changed.

**The review.** An agent that had not seen the build read the diff, `t118`, the controls and the documents, and re-computed the scope's
figures with both builds' modules (read-only, no suite). It found nothing must-fix: the helper, all six sites, the single-plan guard, the law
(§36B(d)(1); a joint return for the year of death) and the no-conversion row's independence from the size were right, and every measured
figure matched to the dollar. It also checked the survivor's subsidy absolutely — inverting v6.54's two-person figure to the year's MAGI and
re-evaluating at one person — and matched the engine. Taken, before the final run:
- **the reach was one year too wide** — *"before the younger spouse turns 65"* in the Field Manual, METHODOLOGY and the scope; a death in the
  year she turns 64 leaves no survivor year on the bridge. Corrected, with `t118` C-1 holding that death unchanged and C-5 a death in 2029
  moving only 2030;
- **METHODOLOGY's measured section** now says the best cell changes, and that part of the movement is 2030, a year below the floor where the
  baseline's subsidy is a $0 placeholder (all of the slider's move, half of Fill 12%'s);
- **two citations corrected:** the example is not run in `t118` (its first death is 2044), and the scope's absolute check became relational
  (the scope's §9.2);
- **A-5** (no alias or inline arithmetic A-2 could not see) and two more controls; *"a smaller poverty line"*; the conversion solver's
  estimate named; the qualifying surviving spouse disclosed; `t118`'s labels.
- **Recorded, not changed:** the comparator assumes the younger spouse survives for the bridge though the plan's survivor is passed in
  (pre-existing, disclosed).

**Disclosed, not changed.**
- **The year of death:** the family is the entered size (a joint return) while only the survivor is counted on the bridge for the premium.
- **The survivor is the younger spouse** for the bridge, as before.

**Provenance.** Source `283fe6bb6caf8a6e9b2de209d96c33b2` · built `index.html` `9beb745d083ae82fc0feb475ef1beb39` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.54 — the ACA bridge fields say what to enter (F-38)

**A presentation release: labels, help text, one notice and the Field Manual; no engine or stored-plan change.** Scoped in
`docs/SCOPE_F38_ACA_FIELDS.md` (DF-1 to DF-3 (a); retired by this release, §8 the build record). Steve, 2026-12-20: *"OK, let's do F-38"*,
then each decision as recommended. Built on v6.53 (source `f6af99fa…`).

**What was wrong (v6.53).** My Data's ACA BRIDGE block asked for a *"Benchmark silver premium $/month"* and a *"Household size for FPL (0 =
auto)"*. The Roth tab's strategy comparator, the only engine that reads them, takes the premium as the couple's two-person benchmark and
prices half of it in any year one spouse is on Medicare, and takes the size as the family on the tax return (26 U.S.C. §36B(d)(1)).
- **The labels said neither.** The help text said *"half the household premium is assumed — enter a blended figure if that misstates
  yours"*, so a couple with one spouse already on Medicare would naturally enter the other's own premium, which the model then halved again.
- **A married plan with size 1 was taken silently.**
- **Direction, by reading the code:** the first understates the subsidy a conversion forfeits in bridge years (optimistic); the second depends
  on income. The example (a two-person $1,600 and size 2) is not affected.

**What changed.**
- **The premium's label, by plan (DF-2):** *"Benchmark silver premium for the two of you, $/month"* on a couple's plan; *"Benchmark silver
  premium $/month"* on a single's, as before.
- **The size's label:** *"People on your tax return (0 = auto)"*.
- **The help text, on a couple's plan:** enter the two-person figure even if one of you will be on Medicare during the bridge — in a year
  when only one of you (or a survivor) is under 65 the model prices half of it; *People on your tax return* is 2 for a joint return, more
  with dependents.
- **A notice (DF-3)** under the size field on a married plan with 1 and a premium entered: *"A married couple can generally claim the premium tax credit only on a
  joint return, which counts 2 people (more with dependents). 1 prices the poverty line for one person."* (§36B(c)(1)(C)). The 1 is kept.
- **The Field Manual's** Roth section says the same in its *How to use it* and *What the model assumes* paragraphs.
- **METHODOLOGY's ACA assumptions paragraph** is reworded to match (the two-person premium; the field's new label; D-83). The model is
  unchanged, so there is no new section.
- **The four version sites** read v6.54.

**Measured.** Nothing moves on any figure: every module-level declaration but `MyDataEditor` and the Field Manual is identical to v6.53's
(`t117` C-1); `MyDataEditor` is identical outside its ACA block, the save included (C-3); and the Field Manual is identical but for its two
ACA sentences (C-2). **MC parity:** no intended difference.

**Tests.**
- **`t117_aca_fields.mjs` (new, both legs).** The v6.53 leg pins the old copy.
  - **§A, the source by AST:** the two labels, the couple sentence by plan, the notice's condition (and that it sets nothing);
    **extinction** — no *"enter a blended figure"*, *"household size for FPL"* or *"half the household premium"* (case-insensitive) in any
    string of the source, the Field Manual included; the Field Manual's new sentences.
  - **§B, My Data rendered:** the couple's copy on the example; the notice at size 1 (kept) and 1.4, not at 0, 1.5 or 2 (the save's
    rounding), and not with the premium at 0; a single plan's label, no couple sentence and no notice at 1.
  - **§C:** nothing else moved — the engines, `MyDataEditor` outside its ACA block (the save included) and the Field Manual.
- **Registered.** `v654` by an AST registration (361 array entries, 366 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33`
  PINS (values unchanged), `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t117`; `qa-baseline/dom_entry_v654.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **12,303 app checks across 116 app suites, 0 failed, 0 DIED**: 6,710 current-leg, 5,110 prior-leg (v6.53), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **12,423**, 0 failed.
- Against v6.53, the current leg (−1):
  - `t117` new (16; 6 on the v6.53 leg).
  - `t116` 35 → 18: its §C and §D compare with v6.52's dump and module and run only where `dom_v652.cjs` and `v652.jsx` are in the folder; a v6.53 → v6.54 folder has neither (it prints its skips).
  - Every other current-leg count is unchanged.
- The prior leg's +20 is `t117`'s 6 and `t116`'s v6.53 leg (18, against 4 on v6.52's). Per-suite figures are on `TESTING.md`'s v6.54 line.

**Controls.** `qa/tools/controls_v654_aca.py`, run on a copy of the run folder: **14 of 14 as expected** (C0 silent; K1–K13 each fired its
named checks), files restored. They plant: each label back or the same on both plans; the couple sentence on a single plan; the notice's
married test dropped, the notice dropped, overruling the input, firing at 2, firing with the feature off, rounding differently from the save;
the blended-figure sentence back; the Field Manual's old sentence back; an engine change; a change to the save. A first run had K8 PARTIAL —
its expected list named `C-2`, which holds only that nothing else moved and rightly stays green when an intended change is reverted; the
expectation was corrected.

**The review.** An agent that had not seen the build read the diff, `t117`, the controls and the documents (read-only, no suite). It found
nothing must-fix: the JSX, the copy against the engine (when the model halves the figure, the default size) and the legal claims
(§36B(c)(1)(C), §36B(d)(1)) were right, and the notice's rounding matches the save's for every input it tried. Taken, before the final run:
- `t117` C-3 — C-1 could not see a change to the save, which sits inside `MyDataEditor`;
- B-3 checks that each value lands, with 1.4 and 1.5 pinning the notice's rounding;
- METHODOLOGY's ACA paragraph reworded (it still said *"half the household premium"* and named the old field);
- the notice only with the feature on; the couple sentence names both halving cases and the field's new label;
- the extinction patterns case-insensitive and broader; four more controls; two quotes of the engine's line made exact.

**Filed, not changed:** MissingFeatures **D-83** — the comparator keeps the two-person family size for the poverty line in the years after a
first death, when the survivor files alone (optimistic; reaches only a plan whose first death falls in the bridge).

**Disclosed, not changed.**
- **The half rule is the model's simplification:** a one-person benchmark is not exactly half a two-person one (premiums are rated by age).
- **A per-person premium field** (DF-1 (b)) would change the stored plan; not built.
- **Ask AI's context** states the premium and size as entered.

**Provenance.** Source `93e1e63cfceadeb92fc69760128ce74d` · built `index.html` `009ce516d918864ba165ccb852b7ed76` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.53 — income streams without a COLA in today's dollars (D-82)

**A modelling change to displayed figures on two tabs; no engine changes.** Scoped in `docs/SCOPE_D82_STREAMS_TODAYS_DOLLARS.md`
(DQ-1 to DQ-4 (a); retired by this release, §8 the build record). Steve, 2026-12-19: *"as recommended"*. Built on v6.52 (source
`13ca293d…`) with the ops package of 2026-12-19 on top.

**What was wrong (v6.52).** An income stream entered without a COLA (an annuity, a rental) is a fixed amount in nominal dollars, as the
pension is. Two lines that add income in today's dollars read the streams with a COLA factor of 1, which leaves such a stream at the amount
paid in a later year:
- **Income tab:** every income figure — the phases, the gap draw, the coverage figures, the steady state and its sentence, the
  after-payments figures.
- **Stress tab:** the survivor sentence, which says *"in today's dollars"*.

From v6.52 those same lines count the pension in today's dollars, so a plan with such a stream mixed two units on one line. A COLA'd stream
was right. The stream module's own comment told a today's-dollar view to pass a factor of 1.

**What changed.**
- **One helper,** `streamsTodayAt(year, opts)`: `streamsMonthlyAt(year, F, opts) ÷ F`, F the plan's inflation from the as-of year; a year at
  or before the as-of year is today. A COLA'd stream is unchanged; a no-COLA stream is divided by F.
- **The two sites read it at the years they already used (DQ-1 (a)):** each Income figure at its own month, the Stress sentence in the year
  the survivor is alone from.
- **The Income tab's steady state reads the streams at the pension's date (DQ-3 (a))** — the later of the last Medicare month and the year
  every check has started — so its two parts share one year. The example and the fixture have one year for both (2031).
- **The stream list keeps each amount as entered (DQ-2 (a)).** Its note gains: *"This tab's income figures count a stream without COLA in
  today's dollars in the year each figure describes, as they count the pension (v6.53)."*
- **The stream module's comment** now names the helper instead of a factor of 1.
- **The Income tab's ending-stream warning** (*"The figures above count X, which ends in Y"*) also looks at the streams running at the
  steady state's date, which DQ-3 made a date of its own (found by the review).
- **Copy:** §13 of the Field Manual has a v6.53 note; METHODOLOGY a new section, and its pension simplification says the streams are done.
  The four version sites read v6.53. §13's v6.52 note, which said the streams were *"filed for a later release"*, now says they are done
  at v6.53.

**Measured** (the streams fixture, `qa/tools/fixture/f20_streams_plan.json`: a $1,200 COLA'd rental; no COLA on $2,500 consulting
2029–2032, a $12,500 board seat 2031–2040 and a $600 rental from 2030; BULL-LEANING 2.535% from 2026. METHODOLOGY has the table):

| Line | Streams at face → today's dollars | v6.52 → v6.53 |
|---|---|---|
| Income: first phase, gap, coverage before spouse A's SS (2029) | $3,700 → $3,519 | income $5,371 → $5,190 a month; draw $2,799 → $2,980 |
| Income: last phase, steady state, its sentence (2031) | $16,800 → $14,965 | income $21,753 → $19,918 a month; surplus $13,733 → $11,898 |
| Income: after the car payment ends (2034) | $14,300 → $11,922 | surplus $11,607 → $9,229 a month |
| Stress: spouse B's other income after spouse A's death (2034) | $14,300 → $11,922 | the sentence's total $2,378 lower |

- **The example has no streams and reads exactly as before.** A plan whose streams all carry a COLA reads as before but for the list's new
  sentence.
- **No engine moved:** every module-level declaration but the component, the Field Manual and the new helper is identical to v6.52's, and
  every tab other than the Income tab and the Stress survivor line reads exactly as v6.52's on the fixture, the all-COLA plan and the example
  (`t116` §D).
- **MC parity:** no intended difference.

**Found during the build.**
- **Five departures from the scope,** recorded in its §8.2: the stream module's comment corrected; the helper left unrounded (the sites round,
  as before); DQ-2's sentence shows on any plan with a stream, and stands after the note's sentence about the engines, not before it; the
  ending-stream warning reads the steady state's date; §13's v6.52 note corrected.
- **Suites re-gated, each to a figure computed by hand from the plan:** `t102` only (C-a to C-d and D-2 use a no-COLA rental; its model reads
  the streams in today's dollars at the steady state's date). `t95` B-9 and `t45`'s stream plan, named by the scope, needed no change.
- ⚠ **The version registration was run twice** over the same tree in the first attempt, doubling `"v653"` in 366 gates. It was reverted and
  run once; nothing doubled ships.
- **`qa-baseline/shim.txt`** exposes the helper in `__test`.

**Tests.**
- **`t116_streams_todays_dollars.mjs` (new, both legs).** The v6.52 leg pins the defect.
  - **§A, the source by AST:** the helper; **extinction** — no call in the component reads the streams at a COLA factor of 1 (a literal 1,
    none given, `undefined` or `void 0`, or `streamsAnnualAt` without its own factor or with a falsy one), and every mention of a stream
    reader in the component is a direct call (no alias); the two sites read the helper; no engine does; the steady state's date (DQ-3); the
    ending-stream warning's dates.
  - **§B:** the helper by arithmetic, and the scope's figures by hand.
  - **§C:** the Income and Stress tabs on the streams fixture against v6.52's rendered text — each figure moved by exactly the no-COLA
    streams' loss in its year, computed in the suite from the fixture's entries; the example and an all-COLA plan unchanged; a variant
    (spouse A claiming at 70, A's consulting to 2036) renders DQ-3's later date and the survivor's streams without the dead spouse's.
  - **§D:** engine identity; every other tab identical on three plans.
  - **§E:** the copy.
- **Re-gated:** `t102`.
- **Registered.** `v653` by an AST registration (358 array entries, 366 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33`
  PINS (values unchanged), `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t116`; `qa-baseline/dom_entry_v653.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **12,284 app checks across 115 app suites, 0 failed, 0 DIED**: 6,711 current-leg, 5,090 prior-leg (v6.52), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **12,404**, 0 failed.
- Against v6.52, the current leg (+19):
  - `t116` new (35; 4 on the v6.52 leg).
  - `t115` 34 → 18: its §C and §D compare with v6.51's dump and module and run only where `dom_v651.cjs` and `v651.jsx` are in the folder; a v6.52 → v6.53 folder has neither (it prints its skips).
  - Every other current-leg count is unchanged; the `t102` re-gate changed no count.
- The prior leg's +11 is `t116`'s 4 and `t115`'s v6.52 leg (18, against 11 on v6.51's). Per-suite figures are on `TESTING.md`'s v6.53 line.

**Controls.** `qa/tools/controls_v653_streams.py`, run on a copy of the packaged run folder: **15 of 15 as expected**, files restored. C0 was
silent. K1–K14 each fired its named checks:
- **The helper:** at face; unclamped (a past year raises a stream); dividing a COLA'd stream too.
- **Each site at a factor of 1:** the Income tab's `_stAt`; the Stress sentence with `undefined` passed (the default).
- **DQ-3:** the steady state at the last Medicare month again.
- **A display read** through `streamsAnnualAt` with no factor; **an alias** of a stream reader.
- **An engine** (`computeTaxPlan`) reading the helper.
- **The Stress sentence's alive flags** swapped, or dropped (the dead spouse's own stream kept).
- **The ending-stream warning** at the last Medicare month only.
- **§13's v6.53 note** and **DQ-2's sentence** removed.

The first run, before the review, had K5 PARTIAL (the extinction check did not read an explicit `undefined` as the default) and K11
SILENT (its mutation could not show on the fixture, where spouse A's stream has ended by 2034); both were fixed in the suite and the controls,
and K12–K14 were added.

**The review.** An agent that had not seen the build read the source diff, the suite, the controls and the documents. It was read-only and
ran no suite. It found the source change correct (the helper, both sites' years and alive flags, the steady state's date, the rounding, no
other display reading the streams, the engines untouched) and checked the fixture and `t102` figures by its own arithmetic. Its must-fixes
were the failed first control run and a suite run on the final files (both done above).

What it found, and what became of each:
- **Taken:**
  - DQ-2's sentence moved after the note's sentence that the Monte Carlo and tax tabs *"read them this way"*, which it had made point at the
    wrong sentence;
  - §13's v6.52 note corrected (*"filed for a later release"*);
  - the ending-stream warning reads the steady state's date (one source line);
  - a rendered variant for DQ-3 and the survivor rule (`t116` C-11 to C-13), which the fixture alone could not show;
  - the extinction check widened (`undefined`, `void 0`, a falsy factor) and an alias check added (A-6);
  - TESTING's and METHODOLOGY's wording (the Roth ladder's evidence; a past year's lines).
- **Recorded, not changed:**
  - `t116` B-7 is arithmetic on constants (its title says so);
  - the helper's `tl` argument sets the factor only; the alive flags read the plan's timeline (no caller passes another);
  - the steady sentence is dated at spouse A's claim while its figures are at the steady state's date, and the last phase card reads its
    start (both older than this release);
  - `t95` B-9's model reads streams at face, safe only because its plans have none.

**Disclosed, not changed.**
- **These figures follow the scenario preset's expected inflation,** as the pension's do.
- **A line covering a span holds the streams at one year,** as it does the pension; the projections erode a no-COLA stream year by year.
- **A line whose year is at or before the as-of year** reads the streams at the amount paid (a past year is today).
- **The Income tab's timeline events state each stream's amount as entered,** as the "Pension begins" event states the pension's.

**Provenance.** Source `f6af99fa72e996679e35463c8da22ce5` · built `index.html` `458b660038915d2d9b40649a14623579` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## ops 2026-12-19 — D-82 scoped (income streams without a COLA)

**KIND: ops.** This package changes documents and one tooling comment only. **v6.52 stays current** (source
`13ca293d145ebde122924d3bb55b461b`, built `3554dff99d59de7c453824919aadfa83`). No app source, suite logic or figure changes. Steve, after
the v6.52 ship: *"ok"* to scoping D-82.

**What changed.**
- **D-82 scoped:** `docs/SCOPE_D82_STREAMS_TODAYS_DOLLARS.md` (repo-only, OPEN — decisions DQ-1 to DQ-4 are Steve's).
  - **The defect.** An income stream entered without a COLA is a fixed nominal amount, like the pension. Two today's-dollar display lines
    count it at the amount paid: the Income tab's figures (`_stAt`) and the Stress tab's survivor sentence (`_str`). Both pass
    `streamsMonthlyAt(year, 1)`.
  - **The engines are right.** They pass each year's inflation factor.
  - **Size, on the streams fixture:** the Income tab's steady state reads $16,800 of streams at face and $14,965 in today's dollars, $1,835
    a month lower. The example has no streams.
  - **Recommended fix:** one helper beside v6.52's `pensionTodayAt`, read at the years the lines already use, so the pension and the
    streams on each line share one unit and one year.
- **MissingFeatures D-82** is marked scoped.
- **`qa/tools/package_check.mjs`:** the OPEN allowlist gains `SCOPE_D82_STREAMS_TODAYS_DOLLARS.md` (OPEN because undecided, with its
  expiry).

**Verification.** `package_check` on the zip: **pre-ship** against a fresh clone of `3056f29` and the workspace, **40 passed, 0 failed** (the one skip is the post-upload pool half); **post-upload, simulated** — a clone with this package committed over it, and a pool of the three `knowledge/` files plus the thirteen current pool files the package leaves alone — **51 passed, 0 failed, 0 skipped**. No suite was run, because no app source, suite assertion or harness file changed;
`node --check` passes on `package_check.mjs`. The scope's census was read from the v6.52 source by parser (`census.cjs` on
`streamsMonthlyAt`, `streamsAnnualAt` and `getIncomeStreams`).

**Limitations, stated.** The sizes are arithmetic on the fixture's entries at 2.535% and were not rendered. The suite readers named in the
scope's §4 come from reading the suites, not from a regex-executing census; the build re-runs that census.

## v6.52 — the pension in today's dollars on the display lines (D-81)

**A modelling change to displayed figures on eight tabs; no engine changes.** Scoped in `docs/SCOPE_D81_PENSION_TODAYS_DOLLARS.md`
(DP-1 to DP-4 (a); retired by this release). Steve, 2026-12-19: *"as recommended"*. Built on v6.51 (source `4faed3d6…`).

**What was wrong (v6.51).** A pension is a fixed amount: it does not rise with inflation (`PENSION_HAS_COLA` is false). Eight tabs added it,
at the amount paid, to Social Security and set the total against the expense table — both in today's dollars — so it was counted high by
the plan's inflation from the as-of year to the year each line describes:
- **Income tab:** the phases, the gap draw, the coverage figures, the steady-state and after-payments shortfalls, the fixed-income total.
- **Social Security tab:** the draw comparison, the shortfall card, the combined-income card.
- **Grade tab:** the Income Floor (a grade input).
- **Ranking tab:** income replacement.
- **Dashboard:** the spending floor.
- **Backtest:** the coverage line (the v6.51 build's open item).
- **Survivor tab:** the income before and after a death.
- **Stress tab:** the survivor sentence, which said *"in today's dollars"*.

What Breaks (v6.30) and Backtest's projection (v6.51) already held the pension in today's dollars.

**What changed.**
- **One helper,** `pensionTodayAt(year)`: the pension ÷ `planDollarFactor(year, as-of year)`, to the dollar; a year at or before the as-of
  year is today, the amount paid. A second, `allChecksYear`, gives the first year every Social Security check and the pension are paid.
- **Each line reads it at the year it describes (DP-1 (a)):** the Income tab's phases at their starts, its gap at retirement, its steady
  state at the last Medicare month; the SS tab month by month; Grade, Ranking, Dashboard and Backtest once every check has started; the
  Survivor tab in the year of the death; the Stress tab in the year the survivor is alone from. The Grade and Ranking tabs are included
  (DP-2 (a)).
- **Wording (DP-3 (a)):** the changed lines say *"in today's dollars"*. Where a line shows the pension's own figure it also gives the amount
  as paid (the Income tab's pension row, the SS tab's pension line, the Survivor tab's pension sentence), so the rows still add up.
- **Copy:** §13 of the Field Manual has a v6.52 note; METHODOLOGY a new section, and its pension simplification rewritten as done. The four
  version sites read v6.52.

**Measured** (the example, BULL-LEANING 2.535% from 2026; METHODOLOGY has the full table):

| Line | Pension in today's dollars | Before → after |
|---|---|---|
| Income total, Grade, Ranking, Dashboard floor (2031) | $353 | $5,000 → $4,953 a month |
| Income: steady-state shortfall (2031) | $353 | $3,020 → $3,067 a month |
| Social Security: combined income (2031) | $353 | $5,050 → $5,003 a month |
| Backtest: the coverage line (2031) | $353 | ≈ $60K → ≈ $59K a year |
| Survivor: spouse A dies at the plan-to age (2044) | $255 | before and after each $145 lower |
| Stress: the survivor's income (2034) | $327 | $3,700 → $3,627 a month |

- **The example's grades are unchanged:** its Income Floor reads 61.8% (printed 62%), still B.
- **One grade moves on the suite's plans:** the Grade tab's single-plan fixture falls from 61.7% to 59.6% and from Income Floor B to B-; its GPA goes from 2.96 to 2.92 (`t90` B-8 reports it).
- **A plan with no pension is unchanged** but for the words *"in today's dollars"*.
- **No engine moved:** every module-level declaration but the component, the Field Manual and the two new helpers is identical to v6.51's. The Withdrawal, Taxes, IRMAA, What Breaks, Monte Carlo, Roth and Expenses tabs read exactly as v6.51's (`t115` §D).
- **MC parity:** no intended difference.

**Found during the build.**
- ⚠ **Income streams entered without a COLA have the same problem** on the Income tab and in the Stress sentence (`streamsMonthlyAt(year, 1)` keeps them flat nominal). Steve chose to keep this release to the pension (*"File it separately"*): MissingFeatures **D-82**, filed.
- **Five departures from the scope**, recorded in its §8.2:
  - **The Income tab's pension row** shows the today's-dollar figure and the amount as paid, so the list still adds to its total. The scope had kept that row at the amount paid.
  - **The Survivor tab reads the death year for both the before and the after figures,** so the drop is the death's alone. The scope had named the year before for the "before" figure.
  - **The helper rounds to the dollar and reads a past year as today.**
  - **The Income tab's steady state reads the later of the last Medicare month and the year every check has started** (found by the review). On a plan whose claim comes after the last Medicare month, the Medicare month read the pension high against the total beside it. The example is unchanged (2031 both).
  - **The Ranking tab's card, row and sentence also say "in today's dollars"** (found by the review).
- ⚠ **The first full run's eight `t45` failures were caused by this build.** Other DOM suites were run beside it, against the project's rule. Run alone on the same page, `t45` passed 446 of 446.
- **Suites re-gated, each to a figure computed from the plan:** `t6`, `t90`, `t92`, `t95`, `t101`, `t102`, `t110`, `t111` and `t114`.
  - `t101` and `t110` are the Social Security tab's oracles, which the scope's string census did not name. `t114` needed only its "first note" check.
  - `t74`, `t84`, `t86`, `t91`, `t66` and `t4`, which the scope did list, needed no change.
- **`qa-baseline/shim.txt`** exposes the two helpers in `__test`.

**Tests.**
- **`t115_pension_todays_dollars.mjs` (new, both legs).** The v6.51 leg pins the defect.
  - **§A, the source by AST:** the helper; **extinction** — no pension read at face is added to or subtracted from a figure in the eight tabs' blocks; each block reads the helper and no engine does.
  - **§B:** the helper, by arithmetic and by hand.
  - **§C:** the eight tabs against v6.51's rendered text — each figure moved by exactly the pension's loss in its year; a single plan; a plan with no pension.
  - **§D:** engine identity; seven other tabs identical.
  - **§E:** the copy.
- **Re-gated:** the nine suites above.
- **Registered.** `v652` by an AST registration (349 array entries, 184 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33` PINS (values unchanged), `t93`'s prior map, `t45`/`t47`/`t48`. `runsuite.sh` lists `t115`; `qa-baseline/dom_entry_v652.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **12,254 app checks across 114 app suites, 0 failed, 0 DIED**: 6,692 current-leg, 5,079 prior-leg (v6.51), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **12,374**, 0 failed.
- Against v6.51, the current leg (+28):
  - `t115` new (34; 11 on the v6.51 leg).
  - `t114` 21 → 15: its §C and §D compare with v6.50's dump and module and run only where `dom_v650.cjs` and `v650.jsx` are in the folder; a v6.51 → v6.52 folder has neither (it prints its skips).
  - Every other current-leg count is unchanged; the nine re-gates changed no count.
- The prior leg's +19 is `t115`'s 11 and `t114`'s v6.51 leg (15, against 7 on v6.50's). Per-suite figures are on `TESTING.md`'s v6.52 line.

**Controls.** `qa/tools/controls_v652_pension.py`, run on a copy of the run folder: **18 of 18 as expected**. C0 was silent. K1–K17 each fired its
named checks:
- **The helper:** at face, unclamped, unrounded.
- **Each site at face:** Income (a local wrapper), Social Security (a local wrapper), Dashboard, Stress, Backtest, Grade, Ranking, Survivor (an alias), the Income total, the SS shortfall card.
- **The Survivor cases a year late.**
- **An engine (`computeTaxPlan`) reading the helper.**
- **`allChecksYear` without its single-plan gate.**
- **§13's note removed.**

The six added after the review (K13–K17, and K11 moved into the engine) ran with the rest.

**The review.** An agent that had not seen the build read the source diff, the suite, the controls and the documents. It was read-only and
ran no suite. It found the source right on the example: every year matches the line's own text, the month conventions agree, no face sum is
left on the eight tabs, and no engine reads the helper. Its one must-fix was this CHANGELOG pointing to a scope §8 not yet written.

What it found, and what became of each:
- **Taken:**
  - the steady state's year;
  - the Ranking wording;
  - `t115`'s extinction check widened (a conditional, `+=`, `Number(…)`/`Math.round(…)`, aliases, local wrappers, `.pension.amount`);
  - the Survivor and Stress years pinned by hand;
  - six more controls;
  - the "as paid" comparisons made on the number (a backup's `"400"`);
  - a slip in a `t92` comment ($900 ÷ 1.02535⁵ = $794.11, not $793.65);
  - the Field Manual note's wording;
  - three METHODOLOGY disclosures (the preset, a past retirement year, Ask AI's sum).
- **Recorded, not changed:**
  - an older overlap in the Income tab's phases when a claim follows the last Medicare month;
  - the Dashboard's `floorCut` reads the pension at the all-checks year, not the cut's year (a few dollars).

**Disclosed, not changed.**
- **Income streams without a COLA** — D-82.
- **A line covering a span holds the pension at one year:** the Income tab's two-year gap at the retirement year's figure, a steady state at its first year. The projections erode it year by year.
- **Ask AI's context and the Exit Plan state the amount paid,** and Ask AI's sum of guaranteed income uses it ($5,000 on the example, where the Income tab's total reads $4,953).
- **These figures follow the scenario preset's expected inflation,** so the preset can move them, and the Income Floor grade near its line.
- **A plan whose retirement year is past** reads the pension at the amount paid here, while Backtest's and What Breaks' projections raise it.

**Provenance.** Source `13ca293d145ebde122924d3bb55b461b` · built `index.html` `3554dff99d59de7c453824919aadfa83` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## ops 2026-12-18 — F-38 filed (the ACA bridge fields), D-81 filed and scoped, two corrections

**KIND: ops** — documents and one tooling comment; **v6.51 stays current** (source `4faed3d6de6834a3161b1ad472f97527`, built
`39aab5ff538c1ab8912b6f452d7eeae2`). No app source, suite logic or figure changes. Steve, on the three questions left after v6.51: *"OK, go
ahead with your recommendations"* — file the ACA field finding, keep the date-of-birth reading, and scope every line that counts the pension
at face, together.

**What changed.**
- **UsabilityFlaws F-38 filed** (from a user's question about the field). My Data's ACA bridge fields don't say what a couple with one spouse on
  Medicare should enter: the Roth tab's comparator halves the household benchmark in any year one spouse is 65 or older
  (`benchY = acaBenchAt(yr) * (acaH / 2)`), so a one-person premium entered there is halved again; *"Household size for FPL"* doesn't say it
  means the people on the tax return (2 for a joint return, 26 U.S.C. §36B(d)(1)), and 1 on a married plan is taken silently. No double count
  with an expense row — the field reaches only the Roth tab's comparator. Direction by reading the code: the first is optimistic; the second
  depends on income. Not measured. Candidate fix a presentation release.
- **MissingFeatures D-81 filed and scoped:** `docs/SCOPE_D81_PENSION_TODAYS_DOLLARS.md` (repo-only, OPEN — DP-1 to DP-4 Steve's). A fixed
  pension is added at face to today's-dollar figures on eight tabs — Income, Social Security, Grade (the Income Floor grade), Ranking,
  Dashboard, Backtest's coverage line (the v6.51 build's open item), Survivor and Stress (whose sentence says *"in today's dollars"*). On the
  example it is $371 in today's dollars at retirement, $353 once every check has started, $255 in 2044. Recommended: each line deflates it to
  the date it describes, as the projections already hold it. Census by parser (`getPension` 22 hits); nothing rendered.
- **Corrected — METHODOLOGY and MissingFeatures D-79.** The pension-at-face simplification named a *"Monte Carlo tab"* steady-state line,
  and v6.51's widening named three more tabs but missed three: the Monte Carlo tab reads no pension, and the Social Security, Grade and
  Ranking tabs' lines were not listed. D-79's v6.51 closing note repeated the Monte Carlo naming, and so does the v6.51 CHANGELOG entry
  (*Found during the build*), which is left as written. Both documents now name the eight tabs and point to D-81.
- **The D-78 scope's record** notes that the reading of a date of birth with no day (as after the 2nd) stands — Steve's decision.
- **`qa/tools/package_check.mjs`:** the OPEN allowlist gains `SCOPE_D81_PENSION_TODAYS_DOLLARS.md` (OPEN-because-undecided, with its expiry).

**Verification.** `package_check` on the zip: **pre-ship** against a fresh clone of `5df7aab` and the workspace, **40 passed, 0 failed** (the one skip is the post-upload pool half); **post-upload, simulated** — a clone with this package committed over it, and a pool of the five `knowledge/` files plus the eleven current pool files the package leaves alone — **51 passed, 0 failed, 0 skipped**. No suite run: no app source, suite assertion or harness file changes; `node --check`
passes on `package_check.mjs`. The findings and the scope's census were read from the v6.51 source by parser (`census.cjs` on `getPension`,
`_pen` and `pension`; `spousalTopUpsSteady`'s callers; an acorn walk over `qa/` for the suite strings).

**Limitations, stated.** F-38's directions are by reading the code, not measured. D-81's sizes are arithmetic on the example's dates and the
BULL-LEANING inflation, not rendered; whether the example's Income Floor grade moves is left to the build. The scope's suite census matched
strings, not regex execution — the build re-runs it.

## v6.51 — the Roth ladder's rules text (F-37, D-56's 5-year lines) and Backtest's pension (D-79)

**Two presentation fixes on the Roth tab, and one modelling change on Backtest.** Scoped in `docs/SCOPE_F37_D56_D79.md` (DN-1 to DN-5 (a);
retired by this release). Steve, 2026-11-16: *"As recommended"*; the build, 2026-12-18: *"Let's do F-37 + D-56's 5-year lines + D-79"*.
Built on v6.50 (source `3ac609e8…`).

**What was wrong (v6.50).**
- **The ladder said it charged state tax.** Its header read *"State tax per My Data"* and its rules box said the plan's state tax was charged
  *"as on the Taxes tab"*. The ladder's tax is federal only: state tax is charged on the Taxes tab and by the strategy comparator lower on the
  tab.
- **The header's RMD year was the later spouse's.** It printed spouse A's RMD age beside the year after the household's ladder end: *"RMDs at
  75 (2041)"* on the example, where spouse A's RMDs start in 2039.
- **Two lines claimed Roth five-year clocks for every plan:** *"Roth 401K 5-year rule: satisfied"* and *"Roth IRA 5-year clock: started
  (example)"*. The model keeps no such clock.
- **Backtest counted a fixed pension at its face amount** in a projection that starts in today's dollars at the retirement date, so the
  pension was counted high by the inflation from the as-of year to retirement. What Breaks, in the same frame, has divided by that since v6.30.

**What changed.**
- **The header** reads *"Federal tax only (state tax: Taxes tab, and the comparator below)"* and names each spouse's first RMD:
  *"RMDs: Spouse A at 75 (2039), Spouse B at 75 (2041)"* on the example; one for a single plan (DN-1, DN-2 (a)).
- **The rules box's state line** ends *"charged on the Taxes tab and by the comparator below; this ladder's tax is federal"*. A state with no
  income tax, and a plan with no state, read as before. Its RMD line names both spouses' first years and ages.
- **One line replaces the two five-year lines:** *"Roth 5-year rules: not modelled — every Roth withdrawal is treated as qualified (no tax, no
  penalty)"* (DN-3 (a)). The simplification METHODOLOGY has always stated is now on the tab.
- **Backtest's pension** is divided by the plan's inflation from the as-of year to retirement — `planDollarFactor(_retireYr, asOfYear)`, the
  expression What Breaks uses (DN-4 (a)). On the example ($400 a month, retiring 2029, default BULL-LEANING) it enters at $4,452.71 a year, not
  $4,800: $347 less.
- **Copy:** §13 of the Field Manual has a v6.51 note. Its state-tax section said state tax reached *"v5.84 (Roth ladder)"*; v5.84 changed the
  strategy comparator, and it now says so. METHODOLOGY has a new section; §2's backtest paragraph and the pension-at-face simplification are
  updated. The four version sites read v6.51.

**Measured** (Backtest's rendered figures, v6.50 → v6.51; METHODOLOGY has the table):

| Plan | Before → after |
|---|---|
| The example | median end $3.84M → $3.82M; worst start (1966) $1.40M → $1.39M; every infamous-year end $0.01M–$0.02M lower |
| The example retiring in 2035 | median $3.70M → $3.67M; worst $1.25M → $1.24M; ends $0.01M–$0.05M lower |
| The example, single | median $2.28M → $2.27M; worst $0.61M → $0.60M |
| No pension; or dated in its retirement year | unchanged — the tab's text is identical |

No start's survival changed. Nothing else moved: every module-level declaration (where the engines live) is identical to v6.50's, and the
Withdrawal, Taxes, IRMAA, What Breaks, Income, Social Security and Monte Carlo tabs read exactly as v6.50's on the example and a single plan
(`t114` §D). MC parity: no intended difference.

**Found during the build.**
- ⚠ **Three suites the scope's census did not name needed re-gating**, each for a reason the change makes true:
  - `t81` E-5 pins Backtest's worst start: $1.40M → $1.39M on the example. On the fixture without the car rows, the worst start moves from 1957
    ($1.62M) to 1966 ($1.61M).
  - `t109` A-3's allowlist held the rules box's dead `|| 1963` fallback, which the new RMD line removed.
  - `t113` F-2 required v6.50's note to be §13's first.
- **Backtest's coverage line is not changed** — left for Steve. Shown when survival is 90% or more, it reads *"Social Security and the pension
  (≈ $XK/yr) cover about N%"* and still adds the pension at face. The scope put the Income and Monte Carlo tabs' lines of this kind out of
  scope but did not name this one. On the example it moves at most a last digit. Disclosed in METHODOLOGY, with the Dashboard's spending floor,
  the Survivor tab and the Stress tab's survivor sentence, which also add the pension at face.

**Tests.**
- **`t114_roth_rules_backtest_pen.mjs` (new, both legs).** The v6.50 leg pins each defect as `[KNOWN DEFECT 2026-12-18, … — flips at v6.51]`.
  - **§A:** the source, by AST (extinction checks for the old texts and the ladder-end year; Backtest's divisor is What Breaks' expression).
  - **§B:** the Roth tab rendered on six plans — the example; single; Georgia; a flat-rate state with none chosen; no state; spouse B's RMDs first.
  - **§C:** Backtest against v6.50's rendered tab: identical with no pension or a factor of 1; on the example and a plan retiring in 2035, no
    figure higher, some lower, more for the later plan.
  - **§D:** every module-level declaration identical to v6.50's; seven tabs' text identical.
  - **§E:** the copy.
- **Re-gated:** `t81` E-5, `t84` G-7/G-7b, `t109` A-3, `t113` F-2 (above).
- **Registered.** `v651` by an AST registration (345 array entries, 184 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33`
  PINS (values unchanged), `t93`'s prior map, and `t45`/`t47`/`t48`. `runsuite.sh` lists `t114`; `qa-baseline/dom_entry_v651.jsx` is new.

**Counts**, from the full suite run from the packaged copies:
- **12,207 app checks across 113 app suites, 0 failed, 0 DIED**: 6,664 current-leg, 5,060 prior-leg (v6.50), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **12,327**, 0 failed.
- Against v6.50, the current leg (+17):
  - `t114` new (21; 7 on the v6.50 leg);
  - `t113` 34 → 30: its §D compares with v6.49's module and runs only where `app_v649.mjs` and `dom_v649.cjs` are in the folder; a v6.50 → v6.51 folder has none (it prints its skip).
  - Every other current-leg count is unchanged; the four re-gates changed no count. The prior leg's +31 is `t114`'s 7 and `t113`'s v6.50 leg (30, against 6 on v6.49's). Per-suite figures are on `TESTING.md`'s v6.51 line.

**Controls.** `qa/tools/controls_v651_rothrules.py`, run on a copy of the run folder: **11 of 11 as expected**. C0 was silent; K1–K10 each
fired its named checks: the header's state text back; the box's state line back; the five-year lines back; spouse B's RMD year from A's birth
year; Backtest's pension at face; multiplied, not divided; the box naming spouse A only; a single plan given a spouse-B RMD; §13's note
removed; a module-level constant moved (D-0).

**The review.** An agent that had not seen the build read the source diff, the suite, the controls and the documents. It was read-only and
ran no suite. It found the source right: the RMD year matches every engine's first RMD year (birth year + RMD age), every input is always
defined, and `annualPen` has one caller, through which every Backtest figure flows. No must-fix.

What it found, and what became of each:
- **Taken:**
  - the Field Manual's *"v5.84 (Roth ladder)"* (above);
  - METHODOLOGY: $4,452.72 corrected to $4,452.71 (the scope's §3 has the same slip, noted in its §8); the single plan's 2000 start, which did
    not move; a cross-reference that pointed at no heading; a table row that was two plans;
  - the scope's departures in `t114`, recorded in its §8.4 (the later plan retires in 2035, not twelve years out; §D's engine identity by
    declaration, not by running every fixture);
  - the other steady-state lines that add the pension at face, named in METHODOLOGY's simplification.
- **Left for Steve:** Backtest's coverage line (above).
- **Not done:** `t114` A-5 matches the old `_ladderEnd + 1` only as written; §B pins the rendered years, which is what catches a wrong one.

**Disclosed, not changed.**
- **The ladder still computes federal tax only** (DN-1 (b), adding state tax, is a modelling release of its own).
- **The Roth five-year rules are not modelled**; every Roth withdrawal is treated as qualified — optimistic for a plan converting shortly
  before it withdraws.
- **Backtest's coverage line** and the other steady-state lines quote the pension at face (above).

**Provenance.** Source `4faed3d6de6834a3161b1ad472f97527` · built `index.html` `39aab5ff538c1ab8912b6f452d7eeae2` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.50 — a claim at 62 starts the month after the birth month, for most birthdays (D-78)

**A modelling release, for one narrow set of plans.** Scoped in `docs/SCOPE_D78_CLAIM_AT_62.md` (DM-1 to DM-3 (a); retired by this release).
Steve, 2026-11-16: *"D-78 as recommended"*; the build, 2026-12-18: *"start D-78"*. Built on v6.49 (source `f9d223cb…`).

**What was wrong (v6.49).** Every claim date was built as the birth month of the claim year, whatever the day of birth. SSA pays a claim at 62
only for months the claimant is 62 *throughout*: the birth month for someone born on the 1st or 2nd, and the month after it for anyone else
(POMS RS 00201.001 §C; for a spouse, RS 00202.010 §B.3; 20 CFR 404.311(a); SSR 83-42a — re-read at the build). For most birthdays, then,
every projection paid a claim at 62 one month early, together with a spousal top-up starting with it. A December birthday's first month is
January of the next year, which the whole-year readers (Engine C, Backtest) also missed. The example could not show it: both its dates of
birth are the 1st, and neither spouse claims at 62.

**What changed.**
- **One helper, `ssClaimDate`, builds every claim date:** the timeline's two, which every engine reads, and the Social Security tab's own, at
  its sliders' ages (its claiming tables, its draw comparison, the spousal top-up it shows, and the months its breakeven and cumulative
  figures count). A claim at 62 on a birthday after the 2nd
  starts the month after the birth month. Every other claim starts in the birth month, as before (DM-2 (a): a birthday on the 1st at 63–70
  stays in the birth month).
- **A date of birth stored without a day** (the guided setup saves the month only; a date read from the plan's text; the placeholder) is read
  the later way. This is the conservative reading,
  and the same one v6.47's spousal rule makes for full retirement age.
- **The benefit the plan holds does not change** (DM-1 (a)). The Social Security tab's own figure at 62 counts 60 months before 67, so for a
  claim that starts the month after, it runs up to 0.42% of the benefit at 67 below SSA's (conservative).
- ⚠ **One consequence the scope did not predict.** A spousal top-up that starts with a claim that moves is reduced for 59 months, not 60,
  because v6.47's rule counts the reduction from the top-up's own start month. So it is exact, a little higher than the scope expected
  (§1 said it would stay 0.21% low). No code in the spousal rule changed.
- **No claim age is read as a year difference.** The timeline now carries each spouse's claim age (`ssA_age`, `ssB_age`). Five sites read
  them instead of a claim date's year less the birth year (the Exit Plan's two, the claiming grid's two and spouse B's breakeven block), which
  would have read 63 for a December birthday claiming at 62.
- **Copy:** the Field Manual's Social Security entry states the rule, and §13 has a v6.50 note. METHODOLOGY has a new section. The four
  version sites read v6.50.

**Measured** (v6.49 → v6.50, BASE scenario, $70,000 a year of conversions; 30-year Monte Carlo, 4,000 seeded runs; METHODOLOGY has the table):

| Plan | Before → after |
|---|---|
| The example with spouse A claiming $2,200 at 62, born 15 May 1967 | claim May → June 2029; his 2029 Social Security $19,087 → $16,701; lifetime tax $185,253 → $184,974 (today's dollars); success 78.65% → 78.45% |
| The same, born 15 December 1967 | claim December 2029 → January 2030; 2029's $2,386 → $0; success 77.43% → 77.23% |
| Spouse B with no benefit of her own at 62, born 15 May 1967 | her top-up $1,073 from May → $1,079 from June 2029; success unchanged (75.13%) |

**Fixed during the build** (found by the build review):
- **The Field Manual said too much.** It said every projection and the tab's claim dates, sliders *and grid* pay a claim at 62 from the new
  month. The claiming grid, like the IRMAA tab and Backtest, counts whole years, so it moves only when the claim crosses into January. The
  Field Manual's paragraph and its §13 note now name the month-counting readers and the whole-year readers separately.
- **Three month counts on the Social Security tab still counted from the birth month at 62.** These were spouse A's breakeven (*"$X/mo ×
  60 months"*), spouse B's breakeven, and the cumulative-benefit table. For a claim at 62 that starts the month after, each counted one month
  too many. Its comment said the claim month and birth year *"cancel out"*. Each now counts from the claim's own month: 59 months to 67, and
  155 to 75 ($2,310 × 155 = $358,050, where v6.49 showed $360K). These were display figures, which no engine reads. The scope's census
  (date fields and year differences) could not see them.
- **The tests reached further.** `t113` gained spouse B's claiming table and breakeven, the tab's spousal top-up month (E-8, E-9), and the
  tab's breakeven and cumulative counts (E-1b). Two controls were added (K11, K12), and K6 now covers both spouses.

**What did not move.** The example and every fixture household: none claims at 62. Their claim dates, Engines A–D, the Monte Carlo's tax
schedule, What Breaks' tax and both Monte Carlo engines are bit-identical to v6.49 at $0 and $70,000, and so is the text of the Social
Security, Income and Exit Plan tabs (`t113` §D). MC parity: no intended difference.

**Tests.**
- **`t113_claim_at_62.mjs` (new, both legs).** The v6.49 leg pins each defect as `[KNOWN DEFECT 2026-12-18, D-78 — flips at v6.50]`.
  - **§A:** the source, by AST.
  - **§B:** the timeline's claim dates against a calendar oracle written in the suite (an age is attained the day before the birthday; 62
    throughout the month), on every day of every month of two birth years, a date with no day, ages 62–70, both spouses.
  - **§C:** twin plans — the 2nd and the 3rd; a December pair; a spousal pair against `tools/spousal_oracle.mjs`.
  - **§D:** bit-identity to v6.49 (above).
  - **§E:** rendered — the Social Security tab, the Income tab, the Exit Plan (age 62 for December) and Ask AI's claim start.
  - **§F:** the copy.
- **Census row `ss_claim_62_day`** in `tools/boundaries.mjs`: the example ON (degenerate), `t29` B-42; C-d78-1 to C-d78-3.
- **Registered.** `v650` by an AST registration (343 array entries, 184 gate extensions). By hand: `t1`'s and `t4`'s version maps, `t33`
  PINS (values unchanged), `t93`'s prior map, and `t45`/`t47`/`t48`. `runsuite.sh` lists `t113`; `qa-baseline/dom_entry_v650.jsx` is new.
  No suite needed re-gating. The example and every fixture claim at 63 or later, or were born on the 1st, so the change cannot reach
  them; `t29` gains its census rows.

**Counts**, from the full suite run from the packaged copies:
- **12,159 app checks across 112 app suites, 0 failed, 0 DIED**: 6,647 current-leg, 5,029 prior-leg (v6.49), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **12,279**, 0 failed.
- Against v6.49, the current leg (+38):
  - `t113` new (34; 6 on the v6.49 leg);
  - `t29` 168 → 173 (A-3's row, B-42, C-d78-1 to C-d78-3);
  - `t22` 86 → 89: the v6.49 → v6.50 pair crosses no table year, so group F is back on its nine byte-identity checks (v6.49's pair took the six of its declared boundary);
  - `t99` 84 → 80: its §H compares with v6.48's module and runs only where `app_v648.mjs` is in the folder; a v6.49 → v6.50 folder has none (it prints its skip).
  - Every other current-leg count is unchanged. The prior leg's +46 is `t99`'s v6.49 leg (80, against 46 on v6.48's), `t113`'s 6, `t29`'s +5 and `t78`'s B-1g (+1). Per-suite figures are on `TESTING.md`'s v6.50 line.

**Controls.** `qa/tools/controls_v650_claim62.py`, run on a copy of the run folder: **13 of 13 as expected**. C0 was silent; K1–K12 each fired its named checks: the day ignored; the day rule at the 1st only; December not rolled; a date without a day read as the 1st; the rule at every age; the tab's claim dates, its spouse-B top-up, and its breakeven and cumulative counts from the birth month; the Exit Plan's year difference; the tab's top-up; §13's note removed; and spouse B's timeline date. Every file was restored and hash-checked. In the first pass, before the review, K5 fired only partly: B-2's one case above 62 was a birthday on the 1st. B-2 gained the 3rd at 63 and at 70.

**The review.** An agent that had not seen the build read the source diff, the suite, the controls and the documents. It was read-only and
ran no suite. It found the rule right for every day of every month, 29 February and December included, and the census complete: every
remaining claim-date reader handles the later month and the January roll. It confirmed the top-up's 59 months as SSA's answer, and recomputed
every figure in the copy.

What it found, and what became of each:
- **Taken:**
  - the Field Manual's sentence (above);
  - the tab's three month counts (above);
  - the missing behaviour checks for spouse B's dates and the tab's top-up month (above);
  - two wording points, in this entry and in D-80;
  - a stale copy of `t113` in its review packet. The shipped file is the workspace's.
- **Disclosed:**
  - the claiming grid's December cell;
  - the date of birth read from the plan's text.
- **Filed with D-80:** the Income tab's spouse-B fallback age.
- **Not done:**
  - a Backtest check for the December year shift. Backtest reads only the timeline's claim year, which §B pins, but no test renders it;
  - §B cases for a single plan's mirror and for the placeholder date of birth.

**Disclosed, not changed.**
- **The own benefit at 62** (DM-1 (a), above).
- **A birthday on the 1st at 63–70** stays in the birth month (DM-2 (a)): SSA's earliest month is the one before.
- **The claiming grid's December cell.** In the grid, a December birthday claiming at 62 still has its own benefit counted from the birth year
  + 62, a whole-year reading. A spousal top-up starting with it is counted from the next year. This is conservative, and disclosed in
  METHODOLOGY.
- **A date of birth read from the plan's own text** counts as stored without a day until My Data is first saved, which writes it with its
  day. A birthday on the 1st or 2nd read that way claiming at 62 is therefore paid a month later than SSA would until then. This is the same
  reading v6.47's spousal rule makes.
- **Found, filed, not fixed: D-80.** A claim age stored as text (`"65"`, which only a backup written outside My Data can carry) is never paid
  by any engine. One with a fraction (65.4) starts in the next whole year. Both pre-date this release, and the engines behave as before. The
  five screens that now read the plan's claim age show 65 and 65.4, where v6.49 printed 194501 and 65.40000000000009.

**Provenance.** Source `3ac609e877ecb17c8965677a2dd4bd1a` · built `index.html` `28569c1534eeb1b6d249cc77db440745` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.49 — the 2027 tax figures

**A data release on v6.33's year-keyed tables.** Scoped in `docs/SCOPE_TY2027_REFRESH_V633_V634.md` (DT-1 to DT-8 (a), DT-2 revised;
retired by this release). Steve, 2026-12-07: *"yes"* to the build. Built on v6.48 (source `9d4df854…`). **DT-5's state ride-alongs are
deferred** (Steve, 2026-12-07: *"Defer them (Recommended)"*): the Montana, Rhode Island, Maine, Nebraska and Vermont TY2026 corrections move
to the 2027 state refresh (MissingFeatures D-18). v6.49 is federal only.

**What was wrong (v6.48).** The app held each published table for 2026 only, so every year from 2027 priced the 2026 figures indexed one
year or more at the plan's own rates — not the figures the IRS, CMS and SSA have now published for 2027. From 1 January 2027 a copy on 2026
figures shows the ⌛ STALE DATA strip.

**What changed.** Each table gains a 2027 entry, every figure typed from its primary source and re-read on 2026-12-07:
- **Federal** (IRS Rev. Proc. 2026-35): standard deduction $16,600 / $33,200; the §63(f) extra $2,100 unmarried / $1,700 married; both bracket
  tables; the LTCG 0% / 15% tops ($51,050 / $563,200 single, $102,100 / $633,600 joint); AMT exemptions $93,000 / $144,700, phase-out starts
  $515,950 / $1,031,900, the 28% break $252,500.
- **Limits** (IRS Notice 2026-66): §402(g) $25,500; QCD $114,000.
- **Wage base** (SSA): $192,300.
- **IRMAA** (CMS, *2027 Medicare Parts A & B Premiums and Deductibles*, 17 Nov 2026 — the same figures as SSA's POMS HI 01101.020 §B):
  tiers from $112,000 single / $224,000 joint; the top tier stays $500,000 / $750,000 (frozen through 2027); surcharges $1,190 / $2,990 /
  $4,790 / $6,590 / $7,190 a person a year — (Part B add-on + Part D) × 12, to the nearest $10, the rule that gives 2026's row exactly.
- **ACA** (IRS Rev. Proc. 2026-26 §3.01): coverage year 2027's applicable percentages, 2.15% to 10.22%.

A 2026 row does not move. A 2027 row reads 2027's table; every later row indexes from 2027 instead of from 2026. `TAX_CONSTANTS_YEAR` (the
year the staleness strip keys on) is 2027, read from the table.

**Copy from the tables (DT-4).** The Roth tab's rules box (*"$33,200 (2027) + $1,700 per spouse"*), the Taxes tab's method note (each year's
Rev. Proc., the AMT phase-out start of the newest table), the QCD panel and its slider (*"2027 cap: $114K"*), the IRMAA tab's tier table and
footnote (*"2027 IRMAA TIERS"*), and My Data's §402(g) note (the limit of the plan's own year, with its notice) read the tables, so the 2028
refresh edits only the tables. **The Verify tab** checks 2027's tables under their own *(2027)* labels — 38 rows; 116 in all, every one passing
(DT-6). **Field Manual:** the Verify sentence, the blind / 65+ extra, *Data vintages* (with a new ACA row), the glossary's QCD cap, §13's v6.49
note; the four version sites read v6.49.

**Fixed during the build.**
- **The Verify tab scrolled sideways on a phone.** On a 390 px phone the page was 423 px wide. The cause was the two new 2027 rows *"Tier thresholds 2–4"*: written as `141000/177000/212000`, each value was one unbreakable run. `t45` found it (L-phone, S-3, S-11). The values are now spaced, `141000 / 177000 / 212000`, so they wrap.
- **The build review found copy that described the 2026 table alone.** Corrected:
  - *Verify tab intro:* it said the 15% capital-gains tops are never checked (2027's now are), named only Rev. Proc. 2025-32, and ended *"tax year 2027"*. It now names each held year's Rev. Proc. and notice and *"tax years 2026–2027"*.
  - *Footer and the Field Manual's byline:* both read *"· 2026"*.
  - *Field Manual:* the *Verify trust* paragraph, and the ACA entry, which named only Rev. Proc. 2025-25.
  - No suite asserted the old wording. This was checked by an acorn walk over every suite's string and regex literals, each regex run against the old sentences.

**What did not move.**
- Rows before 2027: Engines B and C are bit-identical to v6.48's (`t99` §H), and so are 2026's Verify rows. The one exception is the premium-year indexing row: its expected value is re-derived from the newest table (112,000 × (1 + *i*)^19).
- The state module.
- MC parity: `ssTable`, `stateTax` and `inflation` are identical. The other seven keys differ, by design (`t2` INTENDED_DIFFS, `v648→v649`).

**Measured on the example** (v6.48 → v6.49, as the Taxes and IRMAA tabs open, lifetime totals in today's dollars):

| Conversions | Lifetime tax | Lifetime IRMAA |
|---|---|---|
| $70,000 | $196,347 → $195,235 (−$1,112) | $0 → $0 |
| $250,000 | $282,272 → $281,346 (−$926) | $24,180 → $24,411 (+$231) |

The published 2027 figures came in above the model's projection of them from 2026, at the example's inflation. Deductions, brackets and thresholds are higher, so tax falls. The surcharges are higher too, so IRMAA rises. METHODOLOGY's new section has the one-at-a-time figures.

**Tests.**
- **`t99_ty2027.mjs` (new, both legs).** The v6.48 leg asserts that no 2027 table is held. What each section checks:
  - **§A:** every 2027 figure, typed in the suite from its document, against the tables. The surcharge rule is first checked to reproduce 2026's row from CMS's 2026 monthlies.
  - **§B:** the year helpers.
  - **§C:** IRMAA placement at every 2027 threshold ±$1.
  - **§D:** the ACA 2027 bands.
  - **§E:** Engine B's 2027 and 2028 rows to the cent against an independent bracket walk.
  - **§F:** the Field Manual.
  - **§G:** the IRMAA, Taxes, Roth and Verify tabs, the footer, and My Data's 402(g) line, rendered on plans dated 2026 and 2027.
  - **§H:** rows before 2027 bit-identical to v6.48's.
- **`qa/tables_v649.mjs` (new).** The 2026 and 2027 tables, typed from their documents, plus the rule that picks one for a year. Every re-gated suite reads the 2027 figures from it.
- **Oracles.** `tools/fed_oracle_v630.mjs` gains Rev. Proc. 2026-35's table (a `newest` argument the caller passes per leg). `tools/sim_ledger.mjs` gains a `v649` mode; its `v538` and `v630` modes reproduce their pins exactly. `validation/check_constants.mjs` gains 28 checks of the 2027 tables, all passing.
- **Re-gated.** Each suite keeps its v6.48 assertion on the v6.48 leg, and on v6.49 checks against the typed 2027 tables, the oracles or the ledger. 32 suites and `domdiff`:
  - `t1` (the Verify count, 78 → 116)
  - `t2` (the intended parity difference)
  - `t4`, `t10`, `t13`, `t15`, `t16`, `t17`, `t18`
  - `t22` (group F's declared boundary; group I's pins re-derived by the ledger)
  - `t25`
  - `t29` (B-28: the example's first row reads 2027's table, so it reads clear; C-table-1)
  - `t33`, `t40`, `t41`, `t42`, `t43`, `t44`, `t75`, `t77`, `t78`, `t79`, `t83`, `t92`, `t93`, `t94`, `t95`, `t96`, `t98`, `t100`, `t108`, `t112`
  - `domdiff` (the Taxes year table bounded across the pair; the footer's years label set aside on the Withdrawal tab, below)
- **Measured re-pins.** These are the engine's own output, on households outside every independent model's scope (as at v6.30 and v6.43):

  | Suite | Pin | v6.48 | v6.49 |
  |---|---|---|---|
  | `t33` G-1 | stream-free lifetime tax | $206,189 | $205,172 |
  | `t33` E-3 | conversion delta | 753 | 751 |
  | `t33` E-4 | lifetime-tax delta | 60,062 | 60,061 |
  | `t40` C1 | checksum | 7,255,030.8304 | 7,266,808.8304 |
  | `t42` D-4 | Monte Carlo planned path | $2,084,602 | $2,085,077 |
  | `t83` B-3 | the 2029 row | $20,464.80 | $20,345.36 |
  | `t94` D-2 | Engine A's IRMAA: the single example; New York ×3; the example at $0 under BULL | $12,080; $50,270; $8,050 | $12,176; $50,691; $6,963 |
  | `t95` A-8 | four survivor households' lifetime tax | $182,314; $166,734; $231,658; $206,024 | $181,380; $166,009; $230,503; $205,014 |
  | `t100` | What Breaks' estimates | $8,026 | $7,981 |
  | `t100` | shock answer | $0.65M | $0.70M |
  | `t108` D-5 | IRMAA at $250K | $24,180 | $24,411 |

  The oracle-derived pins moved with the oracle; the engine equals the oracle to the cent at each:

  | Pin | v6.48 | v6.49 |
  |---|---|---|
  | `t40` A5 / `t42` D-3b | $288,603 | $287,117 |
  | `t40` E1 | $289,058 | $287,570 |
  | `t40` E2 | $274,521 | $273,025 |
  | `t40` E3 | $28,132 | $27,926 |
  | `t22` group I | $376,579 | $374,382 |

  The hand pins are checked in exact decimal arithmetic: `t94` B-4 and B-5, $1,686.77 and $3,404.07.
- **Registered.** `v649` by the AST registration. By hand: `t1` STATIC, `t33` PINS, `t93`'s prior map, and `t45`/`t47`/`t48`. `runsuite.sh` lists `t99`. No census row: the example now reads 2027's table from its first row, which `t29` B-28 records.

**Counts**, from the full suite run from the packaged copies:
- **12,075 app checks across 111 app suites, 0 failed, 0 DIED**: 6,609 current-leg, 4,983 prior-leg (v6.48), 235 and 238 in the two attribution runs, MC parity 10/10 (the intended differences are `t2`'s, above).
- Tooling: `t21` 64, `domdiff` 35, `sets` 12 + 12. GRAND **12,198**, 0 failed.
- Against v6.48, the current leg (+80):
  - `t99` new (84; 46 on the v6.48 leg);
  - `t22` 88 → 86: group F takes its declared-boundary branch, the ledger's six checks in place of the nine byte-identity checks; group I gains the check that the ledger's `v630` mode still gives the v6.30–v6.48 pins;
  - `t78` 36 → 37: B-1g, a 2026 date reads a copy on 2027 figures as current;
  - `t112` 68 → 65: its §D compares with v6.47 and runs only where `dom_v647.cjs` is in the folder, and a v6.48 → v6.49 folder has none (it prints its skip).
  - Every other current-leg count is unchanged. The prior leg's +75 is `t99`'s 46 and `t112`'s v6.48 leg (65, against 36 on v6.47's). Per-suite figures are on `TESTING.md`'s v6.49 line.
- ⚠ **`domdiff` failed one check in the packaged run, and was fixed after it.** The run read GRAND 12,196 passed, 1 failed: the app footer sits inside `domdiff`'s Withdrawal capture, and its years label changed from *"· 2026 ·"* to *"· 2026–2027 ·"* (a change made after the build review, later than the last full development run). `domdiff` now sets that one label aside for the v6.48 → v6.49 pair only, and a new check requires it exactly once a side, the old on v6.48 only and the new on v6.49 only; the rest of the tab must still be byte-identical, and is. `domdiff` was re-run on the same packaged run folder: 35 passed, 0 failed (34 → 35, the new check). No app file and no other suite changed; the totals above carry the re-run.

**Controls.** `qa/tools/controls_v649_ty2027.py`, run on a copy of the run folder: **13 of 13 as expected** — C0 unmutated (`t99` 84 passed, 0 failed); K1–K12 each fire their named `t99` checks (a 2027 table not held, each kind of figure mistyped or left at 2026's, the copy reading the 2026 table, the §13 note removed, the Verify intro and the 402(g) line put back); every file restored and hash-checked. ⚠ The first pass found **K1 and K3 killing the suite instead of failing it by name** — `t99` read a missing 2027 table directly and threw. `t99` now reads a missing table as empty, so each check on it fails by name; the second pass, recorded here, is on that `t99`.

**The review.** An agent that had not seen the build read the source diff, the suites and the documents. It was read-only and ran no suite. It found no transcription error and no engine site still reading the 2026 table. It recomputed every surcharge and every METHODOLOGY figure, and found these, all taken:
- three sentences of copy (above);
- two of CMS's 2026 monthlies mistyped in `t99`'s rule check, where rounding to $10 hid the error;
- `t112` C-3 and `t16`, which could not tell the 2026 and 2027 tables apart within their tolerances;
- no test for the new 402(g) branch;
- no 2027 checks in the Node constants validator;
- `t13`'s bundle-path argument.

**Disclosed, not changed.**
- **The 402(g) line uses the plan's as-of year.** My Data's line names the limit of the table held for that year, so a plan dated 2026 is warned at $24,500 even for contributions made in 2027. The line names its year.
- **Three Verify rows test the newest table under the "(2026)" heading.** They are the IRMAA indexing rows. One of them types its base ($112,000), so the 2028 refresh re-types it.
- **The QCD slider's top is twice 2027's cap.** A 2026 row is still capped at 2026's $111,000 by the engines.
- **Found, not fixed: `validation/check_constants.mjs` fails four of its state-module checks.** They are the partial-Social-Security states, Illinois, Georgia and West Virginia, written against an older shape of the state table. The same four fail on v6.48 (44 passed, 4 failed); nothing in this release touched them. Its 28 new 2027 checks pass. Offered as a small fix of its own.
- **DT-5's five state corrections are deferred** (above).

**Provenance.** Source `f9d223cbd36b67272c417bba4fb8170e` · built `index.html` `55c4513bf0eb58827b01af5bbcabdb9f` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## ops 2026-11-16 — two findings filed (F-37, D-79) and D-78 scoped

**KIND: ops** — documents and one tooling comment; **v6.48 stays current** (source `9d4df8545dc2ea58a04559b71fa91ee2`, built
`936186ee3cdee636a4f1c101fa35f8ba`). No app source, suite logic or figure changes. Steve, on what to do while v6.49 waits on its figures:
*"tier 1 please"* — file the findings that lived only in release notes, and scope D-78, without a version.

**What changed.**
- **UsabilityFlaws F-37 filed** (found by the v6.48 build review, recorded in `docs/SCOPE_F34_F35_V648.md` §5, not filed then). The Roth ladder's
  header says *"State tax per My Data"* and the *Tax rules applied* box beside it names the plan's state income tax *"as on the Taxes tab"*; the
  ladder's own tax is federal only (`stateTaxAnnual` has no call in the ladder's block — four AST hits, none there), as Field Manual §13 says.
  Wider than recorded: the same header pairs spouse A's RMD age with the year after the household's ladder end — *"RMDs at 75 (2041)"* on the
  example, where the box beside it says spouse A's RMDs start in 2039. Display only; candidate fix a presentation release.
- **MissingFeatures D-79 filed** (reported at v6.44 in `docs/SCOPE_D71_D72_D73_V644.md` §7.4, unregistered since). Backtest counts a fixed
  pension at its face amount in a projection that starts in today's dollars at retirement; What Breaks divides it by the inflation to
  retirement (v6.30, D-60). On the example 7.8% high under BULL-LEANING ($347 a year of today's dollars), 8.4% under BASE ($374). Optimistic,
  Backtest only.
- **D-78 scoped:** `docs/SCOPE_D78_CLAIM_AT_62.md` (repo-only, OPEN — decisions DM-1 to DM-3 Steve's). The rule read at its primary sources (POMS
  RS 00201.001 §C, RS 00202.010 §B.3, 20 CFR 404.311(a), SSR 83-42a): a claim at 62 is paid from the birth month only for a birthday on the 1st
  or 2nd, else from the month after. The model builds every claim date at one place from the birth month; 46 + 38 reader sites (`census.cjs`),
  five that derive a claim age as a year difference and would read 63 after a December roll, three Social Security tab sites that build their
  own claim months. Found while scoping: the spousal module's full-retirement-age month already applies SSA's day rule (`_ssFraYm`), the claim
  month does not. No engine run; sizes by rule, to be measured at the build.
- **The TY2027 scope** gains a dated status box: the IRS's 2027 retirement-plan notice (Notice 2026-66, 12 November 2026; the §402(g) and QCD
  limits) is published, not yet read at the notice; CMS's 2027 IRMAA figures were not found. **v6.49 waits on CMS alone.**
- **`qa/tools/package_check.mjs`:** the OPEN allowlist gains `SCOPE_D78_CLAIM_AT_62.md` (OPEN-because-undecided, with its expiry), and the TY2027
  entry's reason is rolled to the same fact — a reason left stale is invisible to I-3.

**Verification.** `package_check` on the zip: **pre-ship** against a fresh clone of `4e025b4` and the workspace, **40 passed, 0 failed** (the one skip is the post-upload pool half); **post-upload, simulated** — a clone with this package committed over it, and a pool of the four `knowledge/` files plus the repo copies of the twelve unchanged pool files — **51 passed, 0 failed, 0 skipped** (I-2 sees the new scope on the allowlist; K-8 the rolled rows). No suite run: no app source, suite assertion or harness file changes; `node --check` passes on `package_check.mjs`. The two findings and the scope's census were read from the v6.48 source by parser (`census.cjs`, two acorn walks) and the laws at their primary sources on 2026-11-16.

**Limitations, stated.** F-37's RMD half was computed from the source's definitions and the example's dates, not rendered. D-79's percentages
use the carry factor the v6.48 cards pin (BULL-LEANING) and the one the v6.43 scope records (BASE); not run through Backtest. The D-78 scope's
59-month reduction figures are derived from the model's own rates and the POMS rules, not read from an SSA calculator.

## v6.48 — the Roth ladder's starting-balance cards (F-34) and its RATE column (F-35)

**A presentation release: no engine changes.** Scoped in `docs/SCOPE_F34_F35_V648.md` (repo-only). Steve: *"Go ahead with v6.48 and move the
tax figures to v6.49"* (DR-3 (a)), and on F-34's fix, after the census found it wider than registered: *"Ladder's start (Recommended)"* (DR-1
(a)); F-35 as recommended (DR-2 (a)). **The 2027 tax figures become v6.49** (`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered a fifteenth
time; its suite stays `t99_ty2027.mjs`; the 15 December deadline stands). That scope gains **§8**: every 2027 figure published by
2026-11-06 read at its primary source (IRS Rev. Proc. 2026-35 and 2026-26, SSA), checked independently, staged on v6.47 and run against
the suite — so v6.49 waits only on CMS's 2027 IRMAA figures and the IRS's retirement-plan notice. ⚠ **Correction to that scope:** it said the
2027 QCD limit comes from the TY2027 Rev. Proc.; it does not — it comes with the §402(g) limit in the retirement-plan notice. Built on v6.47
(source `f75e7cf1…`).

**What was wrong (v6.47).**
- **F-34 — wider than registered.** The Roth tab's two parameter cards read *"Traditional bal (now)"* and *"Roth bal (now)"* and printed
  today's holdings plus the planned contributions at face, **not carried** to the retirement year. That is neither today's balance nor the
  balance the ladder starts from. On the example as it opens (BULL-LEANING): the card $1,398,600; today's Traditional $1,296,000; the ladder's
  start $1,499,680 in 2029's dollars (Roth: $315,000 shown, $339,568 the start). UsabilityFlaws had registered it as a label only.
- **F-35.** The ladder's marginal rate started at 0.10 and was set only by a bracket the year's taxable income reached, so a year with $0 of
  taxable income read *10%* in the RATE column. Invisible on the example at the opening $70,000 slider (every ladder year has taxable income).

**What changed.**
- The cards read **"Traditional at retirement (2029)"** and **"Roth at retirement (2029)"** — the selected year — and print the balance the
  ladder starts from: today's holdings carried to that year at the plan's inflation, plus the planned contributions at face (v6.30's rule). A
  line under each says so (*"today's holdings carried to 2029 at the plan's inflation, plus the planned contributions — in 2029's dollars — the
  ladder's start"*); a plan already retired (a retirement year before its as-of date) reads its holdings deflated to that year, and the line
  says that instead. The figures change (the example: $1,398,600 → $1,499,680; $315,000 → $339,568); nothing else on the
  tab moves.
- The RATE column reads **0%** in a year with no taxable income — the next dollar owes no federal income tax while the standard deduction is
  unused (the ladder's tax is federal). A year with taxable income is unchanged. Each row's RATE cell carries its exact taxable income
  (`data-dc-taxable`) for the suite.
- **The Field Manual's** Roth entry said the tab showed *"current Traditional/Roth balances (derived from your positions)"*; it now says what
  the cards show. §13 gains the v6.48 note. The four version sites read v6.48.
- **The manifest's `MissingFeatures.md` hash row is rolled** — the v6.47 package left it at v6.46's md5 (`package_check` K-8, post-upload,
  2026-11-06: the row roll named three of the four rowed files that package changed). Owned here; no file content was wrong.

**What did not move.** Every engine: MC parity 10/10 with no intended difference. On the example and the seventeen fixture households,
the Roth tab's text is v6.47's but for the two cards and the RATE cells of $0-taxable years (`t112` §D). Every other tab.

**Tests.**
- **`t112_roth_cards_rate.mjs`** (new, both legs; the v6.47 leg pins each defect as a dated `[KNOWN DEFECT 2026-11-06, F-34 — flips at v6.48]`
  / `[…, F-35 …]`): §A by AST (the cards read the ladder's carried seeds, captured before the loop; no "(now)" label; the rate starts at 0);
  §B the cards rendered on ten plans — the example at PLANNED / −1 / +1 YEAR, no contributions, a later retirement, a plan already retired
  (2024, dated 2026: the carry below 1), an annuity, a single plan, no Roth, no Traditional — each against the carried start computed in the suite, and each card's line (units_v630's carry, the inflation from the app's live scenario table), B-1 tying the
  example's holdings to its own fields; §C a plan with no income at a $0 slider: 2029–2038 (exactly $0 of taxable income) read 0%, the RMD years their bracket; every taxed row's
  rate the bracket of its exact taxable income, from the 2026 tables typed in the suite and indexed at C-CPI-U (three plans, joint and single); §D the
  Roth tab against v6.47 on 23 plans (v6.47 dumped in a child process); §E the Field Manual.
- **Re-gated:** `t109` reads the cards by either label; its v6.48 leg checks the annuity-only plan's card above its uncarried $250,000.
- **Registered:** `v648` by the AST registration (517 sites in 93 files: 182 gates, 333 arrays, 2 maps); by hand `t33` PINS (unchanged figures), `t93`'s prior map, `t45`/`t47`/`t48`.
  `runsuite.sh` lists `t112`. No census row (§K1): F-34 was visible on the example; F-35 hid behind the slider — a view, not a household.

**Counts**, from the full suite run from the packaged copies:
- **11,920 app checks across 110 app suites, 0 failed, 0 DIED**: 6,529 current-leg, 4,908 prior-leg (v6.47), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **12,040**, 0 failed.
- Against v6.47, the current leg: `t112` new (68; 36 on the v6.47 leg); `t111` 60 → 56 (its §D compares with v6.46 and runs only where `app_v646.mjs` and `dom_v646.cjs` are in the folder — a v6.47 → v6.48 folder has neither). Every other current-leg count is unchanged. Per-suite figures are on `TESTING.md`'s v6.48 line.

**Controls.** `qa/tools/controls_v648_roth_cards.py`, on a copy of the run folder: **10 of 10 as expected** — C0 silent; K1–K9 each fire their named `t112` checks; every file restored and hash-checked. Run on a copy of the run folder, with §D's rendered comparison against v6.47 skipped (`T112_CONTROLS_SKIP_D`). The "(now)" label back (K1); each card printing the uncarried figure (K2, K3); the start taken from `retireStartBalances` (K4); the label and the card's line naming the year after (K5, K9); the rate starting at 0.10 (K6); the Field Manual's old sentence (K7); §13's note removed (K8).

**The review.** An agent that had not seen the build read the source diff, `t112` and the documents (read-only, no suite runs): no must-fix; three should-fix and eight notes, each checked (scope §5). **Taken:** a plan already retired (a retirement year before its as-of date) carries by a factor below 1, so its card printed today's holdings deflated under "at retirement (2024)" — each card's line now says what the figure is, for that plan too; `t112` had judged "$0 of taxable income" from the rounded cell, which reads $0K up to $499 — each RATE cell now carries the exact figure; the scope's per-row bracket check, unbuilt, is C-3; the card line's year checked; an annuity and a single plan added; the §13 note says "federal". **Left, recorded in the scope:** `_rothFromPortfolio` is now read by nothing (as its sibling seed, §3); `t109`'s v6.48 annuity check is a floor (`t112` holds the figures); the ladder header's *"State tax per My Data"* is not modelled in the ladder's own tax — an older matter, not this release's.

**Provenance.** Source `9d4df8545dc2ea58a04559b71fa91ee2` · built `index.html` `936186ee3cdee636a4f1c101fa35f8ba` (vite 5.4.21, `npm ci`) · `smoke_built` 22 of 22 on the packaged page.

## v6.47 — SSA's spousal benefit, paid by every projection (D-77)

**A modeling release.** Scoped in `docs/SCOPE_D77_SPOUSAL_BENEFIT_V647.md` (repo-only; review §6, build record §7). Steve, on the seven
decisions: *"Let's continue with your recommendations"* — DL-1 to DL-7 (a) — and, on DL-5, *"D-77 now as v6.47"*: the IRS published its
TY2027 revenue procedure (Rev. Proc. 2026-35) on 5 November, but CMS's 2027 IRMAA figures and the 2027 §402(g) limit had not been published,
so **the 2027 tax figures become v6.48** (`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered a fourteenth time; its suite stays
`t99_ty2027.mjs`; the 15 December deadline stands). Built on v6.46 (source `c3c74790…`). METHODOLOGY's new section *SSA's spousal benefit
(v6.47)* is the full account.

**What was wrong (v6.46).** When one spouse's own Social Security at full retirement age is less than half the other's, SSA pays the
difference on the other's record once both have filed — reduced if the spouse is under 67 when it starts (POMS RS 00615.250, .201). No
projection paid it: every engine held each spouse to their own benefit, so a couple where one spouse has little or no record of their own read
short by up to half the other's benefit a month, every year both are alive. The Social Security tab warned that it was not modeled — for
spouse B only (F-36). The direction was conservative: every success rate, income floor and ending balance for such a couple was too low.

**What changed.**
- **One rule** (DL-1 (a)), written from SSA's: the excess `½ × PIA_W − PIA_S`, reduced 25/36 of 1% a month for the first 36 months before 67
  and 5/12 of 1% beyond, from the later of the two filings (deemed filing; the worker must have filed), with 67 reached the day before the
  67th birthday (20 CFR 404.102 — born on the 1st, the month before, granted only where the plan holds the day); no delayed credits on it, and the spouse's own delayed credits come out
  of it (20 CFR 404.313; POMS RS 00615.694).
- **Every projection pays it, for either spouse**, as Social Security and by its own rule for a claim: both Monte Carlo engines (planned path
  and every run), Engines A, B and D and the Roth ladder from its month; Engine C and Backtest from its year; What Breaks' guaranteed income.
  So it is taxed by the §86 worksheet and each state's own rule, counts toward IRMAA's MAGI, gets the COLA and the depletion scenario's cut.
  It stops at the first death (the survivor keeps the larger own check, as before).
- **The spouse's filing** is the claim age My Data holds for them (DL-2 (a)). **A benefit entered as $0** is taken as no record of one's own
  and pays the top-up (DL-7 (a)); My Data and the Social Security tab say it is paid *because {name}'s own benefit is entered as $0*, so a
  blank left by mistake is visible where it is fixed. The placeholder the loader inserts for a backup with no spouse-B block pays nothing.
- **The Social Security tab** (DL-3 (a)): each spouse's card shows the top-up as its own line at the sliders' ages — *"+ $1,386/mo spousal
  benefit on Spouse A's record from Jan 2031 (when Spouse A files) │ total $1,386/mo"* — and the combined income, the shortfall card, the draw
  table and the claiming grid include it. The warning is replaced by a sentence for whichever spouse it reaches, saying what is paid, from
  when and why. Three lines of copy shown on every plan change (the claiming grid's limits, spouse B's breakeven note, and the line under
  spouse B's table). F-36's neighbours: the survivor sentence is not shown when neither spouse has a benefit, and when grid cells tie the grid
  names the latest claim ages among them and says they tie.
- **Every other figure that sums Social Security** (DL-4 (a)): the Income tab (its total, phases, a spousal-benefit row and an event), the
  Dashboard's floor, the Grade and Ranking tabs, the Survivor tab, Backtest's high-survival line, the trust-fund scenario's readout, the Exit
  Plan, My Data and Ask AI's live context. The Taxes tab's Social Security lines say *"with spousal"* in the years they include it.
- **What moves, against v6.46:** only plans where a spouse's benefit at 67 is below half the other's. On the example with spouse B's benefit
  removed (her claim age 63): **$1,386 a month from January 2031**; at BASE with $70,000 a year of conversions the Withdrawal tab's ending
  balance $1,480,888 → $2,012,969, lifetime tax $178,140 → $197,907, and the 30-year Monte Carlo's success 77% → 85% (4,000 seeded runs).
  With spouse A's removed instead: $900 a month; the ending balance $304,477 → $633,345, success 36% → 56%. **The example, and every fixture
  household, is unchanged** in every engine and on fifteen tabs but for the three lines of copy (`t111` §D).
- **Copy and documents.** Field Manual §13: a v6.47 note; the Social Security entry: the rule and what is not modeled; the claiming grid's
  entry corrected. METHODOLOGY: the new section, and the v5.6 summary's *"spousal top-ups not modeled"* corrected. MissingFeatures **D-77
  closed**; D-56 notes its claim-age-63 placeholder pays no top-up. UsabilityFlaws **F-36 closed**. The four version sites read v6.47.

**Owned.**
- **The scope's census missed a display.** Backtest's high-survival line (*"Social Security and the pension (≈ $51K/yr once both SS checks
  flow)"*) sums the tab's own variables, so a census of `getSSA()` / `getSSB()` reads did not count it. `t111`'s rendered twins found it
  ($51K beside $71K for the same income); fixed before the suite run, with control K27. The seventh twin found one more difference, in a label: the Withdrawal tab's phase colour
  turned *"income-active"* at spouse A's $0 filing a year before the top-up paid anything; it now turns when A's Social Security first pays.
- **A test pinned on a false premise.** `t111` B-4's first draft (born on the 1st, claiming in January at 62: $654) was what SSA pays; the
  build "fixed" it to December on the wrong belief that someone born on the 1st is 62 a month earlier. The build review found it (POMS RS
  00201.001: born on the 1st or 2nd, entitled from the birth month). B-4 now uses a birthday on the 2nd (60 months, $650); the rule never moved.
- **Three things the build review found in the copy and one in the rule**, all fixed before the package: the tab said *"none is owed"* beside
  the loader's placeholder (a $0 spouse B against A's $3,300); *"it stops at the first death"* was stated as true of every projection, when
  Backtest and the Roth ladder model no death and pay it to the plan's end, as they pay both own checks; the draw card still said spouse B's
  check *"follows her slider in both columns"*; and a date of birth saved without its day (the guided setup's `YYYY-06`) was read as the 1st,
  granting a month of reduction nobody entered (optimistic, about 0.7%). Each is in the scope's §7.

**Found by this release and not fixed.**
- **D-78: a claim at 62 is paid from the birth month.** SSA pays from the first month the claimant is 62 throughout the month — the birth
  month only for someone born on the 1st or 2nd (POMS RS 00201.001). For most birthdays every engine pays a claim at exactly 62 one month
  early (optimistic by a month of benefit; from v6.47 a spousal top-up starting with it too). Filed in MissingFeatures; its own scope.

**Limitations, stated.**
- **Not modeled:** the retirement earnings test (benefits withheld while someone under 67 still works — for anyone's own benefit too); full
  retirement ages below 67 (fixed at 67: for a spouse born 1955–1959 the reduction runs a few months long, conservative; for a worker born
  then, half of the age-67 figure runs up to about 6.7% high, optimistic); the family maximum (not reached by a worker and one spouse);
  divorced-spouse, child-in-care and disability benefits; restricted applications (born before 2 January 1954); SSA's rounding to the dime.
- **The breakeven cards and the per-spouse benefit tables stay on each spouse's own record** (scope §7) — the claiming grid is where the
  top-up enters the claiming comparison; the cards say so where a top-up is owed.
- **A $0 left blank by mistake pays a top-up** (DL-7 (a)): optimistic for that user, visible on My Data and the tab.
- **D-56's other members**, **D-74**, **D-75**, F-34, F-35 and Backtest's fixed pension at face (reported at v6.44, still unregistered) stand.
- The statute's own page (42 U.S.C. §402(w)) could not be fetched at the build; 20 CFR 404.313 states the same rule and was read.

**Tests.** New suite **`t111_spousal.mjs`**, run on both legs; the v6.46 leg pins each absence as `[KNOWN DEFECT 2026-11-05, D-77 — flips
at v6.47]`. Its oracle is new: **`qa/tools/spousal_oracle.mjs`**, SSA's rule written from the primary sources, exact in integers.
- **§A, the source by AST — the extinction census:** every read of a spouse's own benefit (`getSSA()` / `getSSB()`), by site, against a
  table (a new reader is a new site to decide); the spousal additions counted per money path and display (one removed turns it red); Engine
  A's three builders spread the plan's fields and its sums read them; half a benefit is taken only in the rule and the tab's note; the
  warning's text gone, the Field Manual's included.
- **§B, the rule against the oracle:** 419,628 cases (PIA pairs $0–$4,000 by $250 × 11 claim months each side × 4 dates of birth × 3 own
  benefits), every month 62–70 on odd PIAs (the half-dollar), POMS RS 00615.250's example ($600), 32.5% at 62, the 20 CFR 404.102 month, no
  delayed credits, the delayed-credit offset, deemed filing.
- **§C, the twin-plan invariant:** a spouse with no benefit and a top-up of $X, against the same plan with an own benefit of $X from the same
  month — seven twins (unreduced from the worker's month, three dates and the mirror; reduced, the spouse filing first, two dates and the mirror); Engines A, B,
  C and D, the Monte Carlo's tax schedule, What Breaks' tax and both Monte Carlo engines (planned path and 300 seeded runs) bit-identical at
  $0 and $70,000, and the Roth, Backtest and What Breaks tabs' rendered text identical.
- **§D, nothing moves where nothing is owed:** the example and the seventeen fixture households — no top-up on any — bit-identical to v6.46
  in those engines, and fifteen tabs' rendered text identical but for the three copy changes, each mask bound to one hit a side.
- **§E, hand pins:** $1,386, $1,650, $546, $410, $900 and their months; Engine B's 2031 figure; Engine D's equal to it; the placeholder and a
  single plan pay none. **§F**, the tab (each card's line, the totals, the sentence, the mirror, the tie, F-36's neighbours, a grid cell by the
  grid's own arithmetic); **§G**, the Income tab, Grade, Dashboard, Ask AI, the Exit Plan and My Data; **§H**, the copy.
- **Boundary census (§K1):** v6.46's row `spousal_warning` re-pointed as `spousal_topup` — ON when neither spouse's benefit is below half the
  other's, as on the example and every fixture (the boundary that hid D-77); `t29` B-41, C-d56-1 to -3 re-pointed, C-d77-1 new.
- **A harness race fixed in `t45`** (found by the packaged run; reproduced on v6.46's page too): its stream-plan load sometimes opened the app on DATA LOAD, and eight checks then measured an empty page. It now confirms the plan loaded and retries. Scope §7.
- **Re-gated:** `t1` (S-7: the Roth ladder's Social Security lines carry the top-up), `t6` (the shortfall's one rule now carries spouse B's top-up, gated by the single flag), `t25` §F and §G (their spouse B has no benefit of her own, so from v6.47 she is paid the top-up — the statute's oracle adds it; the fixture is unchanged), `t43` C-4 (Engine A's figure is the worksheet on what its hand-built P pays, which carries no spousal fields), `t101` (its plans reach a top-up — the reported plan's spouse A at $3,833 against spouse B's $1,800 — so its oracle adds it and §C's hand pins are restated: e.g. 24 × ($3,322 + $82) = $81,696), `t110` (the cards, totals, the replaced warning and sentence, A-3's count) and `t29` (B-41, C-d56-1 to -3 re-pointed to `spousal_topup`; C-d77-1 new)
- **Registered:** `v647` by the AST registration (511 sites in 92 files: 182 gates, 327 arrays, 2 maps); by hand `t33` PINS, `t93`'s Engine D reference, `t45`/`t47`/`t48`. The shim
  exports the spousal helpers. `runsuite.sh` lists `t111`.

**Counts**, from the full suite run from the packaged copies:
- **11,773 app checks across 109 app suites, 0 failed, 0 DIED**: 6,465 current-leg, 4,825 prior-leg (v6.46), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference — none of its three fixtures reaches a top-up).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **11,893**, 0 failed.
- Against v6.46, the current leg: `t111` new (60; 9 on the v6.46 leg); `t29` 167 → 168; `t110` 34 → 33 (its §D compares with v6.45's tab and runs only where `dom_v645.cjs` is in the folder); `t45` 446 (its first packaged run failed 8 on a harness race, fixed and rerun alone — scope §7). Every other current-leg count is unchanged. Per-suite figures are on `TESTING.md`'s v6.47 line.

**Controls.** `qa/tools/controls_v647_spousal.py`, on a copy of the run folder: **31 of 31 as expected** — C0 silent; K1–K30 each fire their named `t111` checks (most turn related checks red too); every file restored and hash-checked. Run on a copy of the run folder built from the packaged copies (its source, `t111`, the oracle, the DOM entry and the script byte-identical to them), each control with `t111`'s sections for its checks (`T111_SECTIONS`) and §D's rendered comparison skipped. Each money path's addition removed in turn — the 6- and 30-year Monte Carlo (planned path and runs), Engines A–D, the Roth ladder, Backtest, What Breaks — fires the census (A-3) and the twins (§C or their rendered form), as do Engine A's builders without the plan's fields (K12) and Backtest's line (K27); the rule's reduction branches, start month, delayed-credit offset, attained-age month, placeholder guard and unknown-day rule (K13–K17, K28); the top-up taxed as a pension (K18); spouse A's top-up paid from A's own filing (K30); the tab's card line, the warning, the Income total, the tie rule, the grid, Ask AI, My Data and the "none is owed" line (K19–K22, K24–K26, K29); the §13 note (K23). In the first pass K1, K2 and K10 named checks that cannot see them — the 6-year Monte Carlo's six years end before the twins whose top-ups start in 2033, and Backtest's sums read the top-ups' fields, which A-3's call count does not see; each still turned the other twins red. Their lists were corrected and the three rerun.

**The reviews.** The scope was reviewed once before Steve decided (scope §6: 1 must-fix, 5 further findings, notes). The build was reviewed by an agent that had not seen it, read-only, with no suite runs: **2 must-fix, 5 should-fix, 4 notes**, each checked and acted on (scope §7): the *"none is owed"* line beside the placeholder; *"it stops at the first death"* stated without its conditions (Backtest and the Roth ladder model no death); `t111` B-4's false premise (and from it D-78); a date of birth without its day read as the 1st; the draw cards' copy; the Taxes label in widowed years; a twin for spouse A's reduced top-up (2c, control K30) and a tighter Dashboard check; the note's reason for *"none"*; *"every tab"* in METHODOLOGY. Two it raised are recorded, not fixed: no rendered value check on the Ranking, Survivor and trust-fund figures (held by `t111` A-3), and a future path that reads the planned amount without `getSSA()`/`getSSB()` would pass A-2. It reproduced the five top-ups by hand, the lifetime tax and the ending balances from both builds' modules; it did not run the Monte Carlo.

**Provenance.** Source `f75e7cf11612932186d9338c6422634e` · built `index.html` `046031afb7c33fe6c90987be9459f6d1` (vite 5.4.21, `npm ci`; built twice, byte-identical) · `smoke_built`
22 passed, 0 failed on the packaged page.

## v6.46 — the Social Security tab reads each spouse's benefit at 67 one way (D-56's $1,944)

**A display release, on one tab.** Scoped in `docs/SCOPE_D56_SS_FRA_ESTIMATE_V646.md` (repo-only; review §6, build record §7). Steve, on the
four decisions: *"all as recommended"* — DK-1 to DK-4 (a). Built on v6.45 (source `b67f0d9a…`). METHODOLOGY's new section *The Social
Security tab's reading of each spouse's benefit at 67 (v6.46)* is the full account. Under DK-4 (a) **the 2027 tax figures become v6.47**
(`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered a thirteenth time; its suite stays `t99_ty2027.mjs`): searches of irs.gov on 5 November
found the IRS's TY2027 revenue procedure still unpublished. The 15 December deadline stands.

**What was wrong (v6.45, measured at the scope).** The Social Security tab works from each spouse's benefit at full retirement age (67). It
read that figure seven times, in three blocks, with four fallbacks for a plan whose benefit table has no age-67 figure — and spouse B's main
one was a typed **$1,944** a month.
- **A married plan whose spouse B has no benefit of her own reached it** — the guided setup or My Data with her amount at $0, Start Fresh, a
  backup with no spouse-B block. The tab then showed *"EST. FRA: $1,944/mo"*, built her card from it ($1,458 a month at 63), and carried it
  into the combined income ($5,158 where the engines' figures give $3,700), the shortfall card ($2,462 a month, 1.8%, where they give $3,920,
  2.9%), the draw-impact table and the survivor figures — while every projection paid her nothing.
- **It hid the warning meant for exactly that plan.** $1,944 is above half of spouse A's $3,300, so *"SPOUSAL BENEFIT NOT MODELED"* did not
  show on the household it exists for.
- **The other fallbacks.** A statement table without an age-67 row read spouse B at $1,944 too (her own $1,300 at 63 shown as $1,458); a
  spouse A whose plan holds a benefit but no table had the planned amount read as the age-67 figure; spouse A with no benefit printed *NaN*.
- **Display only.** No engine, the Monte Carlo, What Breaks, Backtest or Ask AI reads the benefit table: they read the planned amount.

**What changed.**
- **One reading, `ssFraOf`, at all seven sites** (DK-1 (a)): the table's age-67 figure when above 0; else the planned amount carried back to
  67 from the tab's own claim age, by the factors My Data builds tables with (SSA's rates for a 67 FRA); else 0. The three places that divide
  by these figures are guarded (0%, not NaN).
- **Spouse B with no benefit of her own** (DK-2 (a)) shows $0 — her claiming table at $0 a cell, her card, the combined income and the
  shortfall card as the engines see them — one sentence in place of the derivation note: *"This plan holds no Social Security benefit for
  {name}, so every projection pays {name} no Social Security."*, and the spousal warning: *"… roughly $1,650/mo ($19,800/yr) more than every
  projection here assumes"* on the example with her benefit removed.
- **What moves, against v6.45:** only the Social Security tab, and only on a plan where a spouse's table has no positive age-67 figure (or
  holds it as text). The example — and every plan whose tables hold a numeric age-67 figure for both spouses — renders the tab identically
  (`t110` §D: 20 plans, every fixture household among them). **The example is unchanged.**
- **Copy and documents.** Field Manual §13: a v6.46 note. METHODOLOGY: the new section. MissingFeatures **D-56 narrowed** (the $1,944
  fixed; its other members stand) and **D-77 filed** (DK-3 (a)). UsabilityFlaws F-29's $1,944 paragraph closed and **F-36 filed**. The four
  version sites read v6.46.

**Found by this release and not fixed (DK-3 (a)).**
- **D-77: SSA's spousal benefit is not modeled.** A spouse with little or no record of their own is paid up to half the other's benefit at 67
  once the other has claimed; no engine pays it, so such a couple reads short by up to that much a month while both are alive (conservative).
  Disclosed before (METHODOLOGY, the tab's warning, the Field Manual) but in no register until now. Its own scope — a change to every engine.
- **F-36: the spousal warning only looks at spouse B.** With spouse A at $0 and spouse B at $1,800, A's top-up (½ × $1,800 = $900 a month)
  gets no warning. Recorded with it: on a no-benefit spouse B the claiming grid's best cell names B at 62 (every B column ties); with both
  spouses at $0 the survivor sentence still says spouse A has the larger benefit.

**Owned.**
- **The scope understated how far the $1,944 reached** in its first draft (the card and the table only); its review found the combined
  income, the shortfall card, the draw table and the survivor figures, and that its *Combined income* oracle was false. Both corrected
  before Steve decided (scope §6).
- **Three of the scope's figures were measured at the wrong slider age.** Its prototype loaded plans without the app's remount, so the tab's
  claim-age sliders kept the example's ages: for spouse A planned at 65 with no table it reported the shortfall moving $2,870 → $2,409; at
  her own age it moves $3,270 → $2,870. The build review caught it; the scope's §7 records it, and no shipped copy carried the wrong figures.
- **`t110`'s first draft made the same mistake** — every shape read at the example's ages, and a hand-pin title (*"her card at 65"*) that
  could not be reached. Caught by the build review before the suite run; `t110` now loads each plan into a fresh mount.
- **The first Field Manual note and METHODOLOGY said "a spouse"** where only spouse B gets the sentence and the warning, and the note used
  a typed pronoun (v6.28's rule for in-app copy). Corrected.

**Limitations, stated.**
- The tab fixes full retirement age at 67, so carrying a planned amount back to 67 is SSA's rule for people born in 1960 or later — as
  everywhere on the tab already.
- Two of the seven sites — the breakeven block and the claiming grid — have no rendered check; `t110`'s source checks and four controls hold
  them, and its §D holds every plan whose tables hold 67 to v6.45's text.
- **D-56's other members** (the as-of date, spouse B's claim age 63 and the 2029 retirement placeholders; the Roth tab's 5-year-clock line;
  the Grade tab's literals), **D-74**, **D-75**, **D-77** and **F-36** stand. Backtest's fixed pension at face (reported at v6.44) is still
  unregistered.

**Tests.** New suite **`t110_ss_fra.mjs`**, run on both legs; the v6.45 leg pins each defect as `[KNOWN DEFECT 2026-11-05, D-56 — flips at
v6.46]`.
- **§A, the source by AST:** `ssFraOf` is module-level and uses `ssTabClaimAge`; every computed `[67]` read in the source is in it (or the
  statement parser, reading the table it has just parsed); the tab calls it seven times; no numeric literal of 1,000 or more stands as the
  fallback on a benefit-table read; every division by a spouse's figure sits inside the branch of a test that it is above 0.
- **§B, the helper, by checks that do not share its formula:** it equals `genSSTable`'s age-67 cell — the table My Data writes — for every
  whole planned amount $1–$6,000 at all nine claim ages (54,000 cases); the SSA round trip returns the planned amount within $1; the table's
  figure wins; string values, claim-age shapes and a single plan's B.
- **§C, rendered:** eleven plan shapes, each loaded from storage into a fresh mount — no spouse-B benefit three ways, a statement without 67,
  a large B, no A benefit, a small A with no B, A with no table (planned at 67 and at 65), a single plan and the example — against oracles from
  the plan's fields at the sliders' ages; the new sentence on exactly the four no-benefit shapes; no NaN.
- **§D, page identity:** the tab equals v6.45's text on 20 plans (the example, a large B, a single plan, every fixture household).
- **§E, hand pins:** $3,700, $3,920 (7,620 − 0 − 400 − 3,300) and $1,650 / $19,800; $1,733 (1,300 ÷ 0.75) and her $1,300; $3,461 (3,000 ÷
  0.8667) and A's own $3,000 at 65; the example's $1,800 / $1,350 / $5,050.
- **§F, the copy:** the §13 note (ahead of v6.45's) and METHODOLOGY's section.
- **Boundary census (§K1):** rows `ss_fra_source` and `spousal_warning` — `t29` B-40, B-41, C-d56-1 to C-d56-3; the example is ON for both
  (both figures from a table; half of A's below B's), which is why nothing caught this.
- **Re-gated:** `t101`'s oracle copied both old fallbacks (`|| DG.getSSA()`, `|| 1944`) — on the v6.46 leg it takes the new rule (no `t101`
  plan reaches either branch); `t109` A-3's allowlist expects the `|| 1944` on the v6.45 leg only.
- **Registered:** `v646` by the AST registration (508 sites in 91 files: 182 gates, 324 arrays, 2 maps); by hand `t33` PINS, `t93`'s Engine D reference, `t45`/`t47`/`t48`. The shim
  exports `ssFraOf` and `ssTabClaimAge`. `runsuite.sh` lists `t110`.

**Counts**, from the full suite run from the packaged copies:
- **11,681 app checks across 108 app suites, 0 failed, 0 DIED**: 6,405 current-leg, 4,793 prior-leg (v6.45), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference — no engine changed).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **11,801**, 0 failed.
- Against v6.45, the current leg: `t110` new (34; 11 on the v6.45 leg); `t29` 160 → 167 (the two census rows and three shapes); `t109` 28 → 26 (its §C compares with v6.44's module, which this folder does not hold, and prints a skip — as `t108`'s did at v6.45). Every other current-leg count is unchanged. Per-suite figures are on `TESTING.md`'s v6.46 line.

**Controls.** `qa/tools/controls_v646_ss_fra.py`, on a copy of the run folder: **16 of 16 as expected** — C0 silent; K1–K15 each fire their named `t110` checks (most also turn related checks red); every file restored and hash-checked. Run on a copy of the build workspace's run folder whose source, `t110`, DOM entry and script are byte-identical to the packaged copies. The seven reads each reverted to their v6.45 fallback (K1–K5, K13, K14): the $1,944 turns eleven checks red; the breakeven's and the claiming grid's four turn the source checks only (A-2, A-3), as recorded. The helper's carry and claim age (K6, K7), the three guards (K8, K9, K15), the sentence (K10, K11 — K11 also turns §D's page identity red) and the §13 note (K12).

**The reviews.** The scope was reviewed once before Steve decided (scope §6: 2 must-fix, 6 further findings, 9 notes). The build was reviewed by
an agent that had not seen it, read-only, with no suite runs: **1 must-fix, 6 should-fix, 11 notes**, each checked and acted on (scope §7):
the documents not yet written (written here); the sliders (`t110` now remounts, the scope's figures corrected); controls short of the scope —
two of spouse A's reads and the note's division had no mutant (added); the v6.45 leg not rerun after an edit; the copy's "a spouse" and its
pronoun; `t110` A-4's narrowing undisclosed, A-5 accepting a guard on the wrong branch, A-2's narrow matcher (each fixed or recorded); two
dead locals. It confirmed the source against the scope by AST on both builds and recomputed every figure in the copy by hand. One of its
notes was itself wrong (that the statement parser has no `[67]` read: it reads a bare local `tableByAge[67]`); `t110` allows that read by
name.

**Provenance.** Source `c3c747904705d506c1e4d1ef61dbc8dd` · built `index.html` `d5c3db2c39e9b0718a9499de849a6a7e` (vite 5.4.21, `npm ci`; built twice, byte-identical) · `smoke_built`
22 passed, 0 failed on the packaged page.

## v6.45 — the Roth ladder starts from the plan's own balances (D-76)

**A modeling release, on one tab.** Scoped in `docs/SCOPE_D76_LADDER_SEED_V645.md` (repo-only; review §6, build record §7). Steve, on the six
decisions: *"all as recommended"* — DJ-1 (b), DJ-2 to DJ-5 (a), DJ-6 (b). Built on v6.44 (source `e024f8ba…`). METHODOLOGY's new section
*The Roth ladder starts from the plan's own balances (v6.45)* is the full account. Under DJ-5 (a) **the 2027 tax figures become v6.46**
(`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered a twelfth time; its suite stays `t99_ty2027.mjs`): two third-party trackers (updated
24 and 31 October) and a search on 4 November found the IRS's TY2027 revenue procedure still unpublished. The 15 December deadline stands.

**What was wrong (v6.44, measured at the scope).** The Roth tab's conversion ladder seeds its balances from the plan's balances at the
selected retirement year — with two exceptions that had been in the source since the repo's first commit (v5.6):
- **No Roth money at that year:** the ladder's ROTH BAL column started from a fixed **$356,813** — the example household's old Roth — grown
  to the retirement year ($384,642 on the example's dates). On the example with its Roth removed the column read $0.48M in 2029 and $1.78M
  in 2040 where the plan's own figures are $0.07M and $1.13M: $401,951 and $652,308 high. $1 of Roth started it at $73,151 — a cliff.
- **No Traditional money:** the ladder converted from a fixed **$1,340,645** — the example's old Traditional. On such a plan it showed
  $70,000 a year of conversions, $108,237 of tax, the IRMAA calendar's MAGI, the headroom, and *"Combined RMDs reduced by $-56,268/yr"* —
  all from money the plan does not hold. This half was not in D-76 as filed; the scope found it two lines above.
- **Display only.** Nothing outside the ladder's render block reads either figure (an AST read census; the build review's matched it): the
  strategy comparison, the solve-for grid, every other tab, the engines, the Monte Carlo and Ask AI were never affected.

**What changed.**
- **The seeds are the plan's own, always** (DJ-1 (b)): Roth = the carried start Roth, $0 when there is none; Traditional = each spouse's
  carried start Traditional, $0 when there is none. Two literals and their conditions removed; nothing else in the ladder's arithmetic moved.
- **A ladder in which nothing converts says so** (DJ-2 (a)), in one line above the table, when the slider is above $0 and no year converts:
  *"Nothing converts in this ladder, so the slider has no effect here: the plan holds no Traditional (pre-tax) money the ladder converts in
  these years. It converts neither annuity money nor the money of a spouse already past their own conversion window (which closes the year
  before their RMDs begin)."* It reads the ladder's result, not the start balance, because a plan with $0 at the start can still convert a
  later-retiring spouse B's contributions (v6.44), an annuity-only plan converts nothing from a non-zero start, and neither does an older
  spouse past their window.
- **What moves, against v6.44:** only the Roth tab's ladder, and only on a plan with no Roth or no Traditional money at the selected year.
  The example — and every plan holding both kinds of money — renders the Roth tab identically (`t109` §C: 23 pages, the selector either side,
  three slider positions and every fixture household). **The example is unchanged.**
- **Copy and documents.** Field Manual §13: a v6.45 note (both fallbacks, what moved, the note, what did not). METHODOLOGY: the new section.
  MissingFeatures **D-76 widened to the Traditional twin and closed; D-56 widened** with the $1,944 measurement (DJ-6 (b), below).
  UsabilityFlaws **F-34 and F-35 filed** (DJ-4 (a)). The four version sites read v6.45.

**Found by this release and not fixed (DJ-4 (a), DJ-6 (b)).**
- **Spouse B's $1,944 Social Security estimate** (D-56, widened). The same class, on the Social Security tab: `spouseBFRAest` falls back to
  a typed $1,944 a month when a married plan's spouse-B table has no age-67 figure — which happens whenever spouse B has no benefit of her own.
  It drives B's claiming-age table and hides the *"SPOUSAL BENEFIT NOT MODELED"* warning (A's half-FRA, $1,650, is below $1,944) on the
  household that warning is for. Display only. Its own scope is next.
- **F-34:** the Roth tab's *Traditional bal (now)* and *Roth bal (now)* cards show the balance at the retirement year (today's holdings
  plus the planned contributions to it), not today's.
- **F-35:** the ladder's RATE column reads 10% in a year with no taxable income — from v6.45 on every row of a plan with nothing to convert.

**Owned.**
- **The scope's note was keyed wrong twice.** Its first draft keyed the note to the start Traditional; the scope's review found two shapes
  where that is false (spouse B's later contributions convert from $0; an annuity-only plan converts nothing). The build's first wording then
  said *"the plan holds no Traditional money that can be converted"*; the build review found a third shape (an older spouse past their window
  holding all of it) where that sentence sits beside *Traditional bal (now) $1,365,000*. Both corrected before the suite run; `t109` asserts
  the words (B-10) and the shape (B-11).
- **The scope overstated what was measured in one place:** its §0.3 said a no-Roth plan is "common", with no source. Removed at its review.
- **The first draft of the Field Manual note** said the column started "from a fixed $356,813" without saying it was grown to the retirement
  year; the build review caught it.
- **Three of `t109`'s first runs failed on the harness, not the app** — a stale solve-for grid (the harness loads plans without the app's
  remount), a jsdom crash cloning a page whose styles React had updated, and a truncated dump through a pipe. Each is fixed in the suite and
  recorded (scope §7, TESTING).

**Limitations, stated.**
- The ladder is computed inside the component (OPERATIONS §M): `t109` reads its balance columns at the display's $0.01M (the effects are
  $400,000 and more) and its RMD cards to the dollar. Its §C compares the Roth tab from its opening panel to the page's end — the retirement
  selector above it carries Monte Carlo medians that depend on the random stream's position.
- `t109` A-3 holds every numeric literal of 1,000 or more in a fallback position to a named allowlist; smaller placeholders (D-56's) and
  object-valued fallbacks are outside it (scope §7).
- **D-56** (now including the $1,944), **D-74**, **D-75** stand.

**Tests.** New suite **`t109_ladder_seed.mjs`**, run on both legs; the v6.44 leg pins each defect as `[KNOWN DEFECT 2026-11-04, D-76 —
flips at v6.45]`.
- **§A, the source by AST:** the seeds' initialisers, followed through `rothBal0` and `tradBal0`, carry no numeric literal but 0 and read only
  the start balances; every numeric literal of 1,000 or more in a fallback position anywhere in the source is on a named allowlist, each with
  its reason (17 on v6.45; v6.44 has the two seeds besides); the note's condition reads the ladder's rows and the slider, not the start balance.
- **§B, rendered, eleven shapes:** no Roth, $1 of Roth, Roth moved into Traditional, no Traditional, no IRA at all, annuity only, no
  Traditional but spouse B contributing later, an older spouse past their window holding everything, both windows closed (an empty ladder),
  the example, and no Traditional at a $0 slider. The cliff is gone; a no-Traditional ladder is all zeros with both RMD cards $0; B's later
  contributions convert in the years they arrive; the note shows on exactly the four shapes where nothing converts at $70K, with its words.
- **§C, page identity:** the Roth tab equals v6.44's text on 23 pages (the example at PLANNED, −1 and +1 YEAR, $0 / $70K / $250K; $1 of Roth;
  every fixture household), v6.44 dumped in a child process.
- **§D, hand pins (the RMD cards, dollar-exact):** the example's first-year cards from its fields ($79,859 / $15,657 with no conversion;
  $50,215 / $4,026 at $70K); v6.44's phantom card from 1,340,645 × 1.02535³ grown and converted to 2038 ÷ 24.6 = $56,268, and $0 from v6.45;
  spouse B's later contributions grown to 2040 ÷ 24.6 = $5,936.
- **§E, the copy:** the §13 note (ahead of v6.44's) and METHODOLOGY's section.
- **Boundary census (§K1):** rows `ladder_start_roth` and `ladder_convertible` (each spouse's Traditional less annuity while their window is
  open, plus spouse B's later pre-tax) — `t29` B-38, B-39, C-d76-1 to C-d76-5; the example is ON for both, which is why nothing caught this.
- **Registered:** `v645` by the AST registration (506 sites in 90 files: 182 gates, 322 arrays, 2 maps); by hand `t33` PINS, `t93`'s Engine D reference, `t45`/`t47`/`t48`; `t107`'s `D71`
  comment corrected (it said "a constant"; it is an array the registration widens). `runsuite.sh` lists `t109`. No re-gate was needed.

**Counts**, from the full suite run from the packaged copies:
- **11,612 app checks across 107 app suites, 0 failed, 0 DIED**: 6,366 current-leg, 4,763 prior-leg (v6.44), 235 and 238 in the two attribution runs, MC parity 10/10 (no intended difference — no engine changed).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **11,732**, 0 failed.
- Against v6.44, the current leg: `t109` new (28; 14 on the v6.44 leg); `t29` 151 → 160 (the two census rows); `t108` 49 → 46 (its §C compares with v6.43's module, which this folder does not hold, and prints a skip). Every other current-leg count is unchanged; no re-gate. Per-suite figures are on `TESTING.md`'s v6.45 line.
- Before it, from the build workspace: a first full run was stopped at `t44` (78 suite runs, all green) when the build review changed the note's wording and the Field Manual; `t109`'s own first runs failed on three harness traps (above) before it went green on both legs.

**Controls.** `qa/tools/controls_v645_ladder_seed.py`, on a copy of the build workspace's run folder (its source, `t109`, DOM entry and the script byte-identical to the packaged copies): **14 of 14 as expected** — C0 silent; K1–K9 (with K4a–K4e) each fire their named `t109` checks (most also turn related checks red); every file restored and hash-checked. The Roth fallback restored (K1), the Traditional fallback restored (K2), a new literal fallback planted (K3), a listed one changed (K6); the note shown always, never, keyed to the start Traditional, without its empty-ladder clause or its slider clause (K4a–K4e); the Roth seed uncarried (K5); spouse B's Traditional and annuity seeds (K8, K9); the §13 note removed (K7).

**The reviews.** The scope was reviewed once before Steve decided (scope §6: 1 must-fix — the note's key — 4 should-fix, 5 notes; the
$1,944 found there). The build was reviewed by an agent that had not seen it, read-only, with no page runs while the suite ran: **2 must-fix,
5 should-fix, 6 notes**, each checked and acted on (scope §7): the documents not yet written (written here); the note's wording on an older
spouse past their window; the empty-ladder clause untested (shape and control added); A-3 and the census narrower than scoped (recorded);
controls missing for the slider clause and the other seeds (added); D-2 counted on the wrong leg and D-1 without its working (fixed); the
version mask, `t33`'s comments and the Field Manual's wording. It recomputed the copy's figures ($384,642.33, $401,951.23, $652,307.78) and
the example's RMD cards by hand, and matched `t109` A-3's allowlist key for key with its own walk.

**Provenance.** Source `b67f0d9adcfc7a8eb8bd9a60b72e1c72` · built `index.html` `80088bc12313dbad04622a74655ab8c1` (vite 5.4.21, `npm ci`; built twice, byte-identical; v6.44 rebuilt byte-identically to `82c47833…` on the same toolchain) · `smoke_built`
22 of 22 on the packaged page.

## v6.44 — a spouse who retires later (D-71); a single plan's spouse-B income and contributions (D-72, D-73)

**A modeling release.** Scoped in `docs/SCOPE_D71_D72_D73_V644.md` (repo-only; review §6, build record §7). Steve, on the six decisions:
*"take all six as recommended"* — DE-1 to DE-6 all (a). Built on v6.43 (source `0709eb9a…`). METHODOLOGY's new section *A spouse who
retires later, and spouse-B data on a single plan (v6.44)* is the full account. Under DE-6 (a) **the 2027 tax figures become v6.45**
(`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered an eleventh time; its suite stays `t99_ty2027.mjs`). As far as this session could find
on 3 November, the IRS had not published its TY2027 figures; the 15 December deadline stands.

**What was wrong (v6.43, measured at the scope).**
- **D-71.** When spouse B retires after spouse A, B keeps contributing in the years between, and the app counted that money three ways. The
  Taxes, IRMAA and Roth tabs (and the Roth ladder and its RMD cards) put all of it into the balance at A's retirement, where it earned one to
  several years of returns before it was made. The Withdrawal tab, What Breaks and Backtest left it out (v6.43's DD-7). Only the Monte Carlo
  added it as it was made. The example cannot show it — its spouses retire together.
- **D-72.** A single plan whose income stream was still stored under spouse B (a backup, or a married plan switched to Single) had that
  stream dropped from every figure. On the example made single with a $1,500/mo rental under B: Monte Carlo 94.35% → 91.65%, lifetime tax
  $270,097 → $231,656, the Withdrawal tab's end $1,992,597 → $1,491,304. A job row's payroll tax went with it.
- **D-73.** On such a plan the Monte Carlo still added spouse B's stored contribution (`spouseBMonthly`) every quarter to the retirement
  year: on the example made single with $500 a month for B, 91.65% → 92.25%. Optimistic.

**What changed.**
- **One helper, `laterBContribAt(yr, retireYr)`** (DE-1 (a)): spouse B's pre-tax and Roth contributions in a year, at face value (today's
  monthly amounts × 12, the v5.10 rule), from the engine's own retirement year — the one the ±1 selector moves — to the year before B's,
  from the as-of year, while B is alive, never below 0; nothing on a single plan.
- **Every deterministic projection adds them at the end of the year they are made** (DE-2 (a)): Engines B and C to B's Traditional (the
  annuity and employer shares re-taken with their dollars unchanged — B's contributions are IRA money); Engine A to B's Traditional and Roth,
  read from its P (`P.laterB`, passed by its three builders; Engine A still reads no module state); Engine D to the buckets by the
  contribution mix, its shares and B's part of the Traditional re-taken; the Roth ladder in its year loop; its RMD cards' closed forms; What
  Breaks and Backtest in their own units (÷ the plan's dollar factor × the loop's inflation, as v6.43 does for the start). `retireStartBalances`
  now stops B's accrual at A's year, as v6.43's `openingAccrual` already did, so the two readings of the start are one. `contribAccrual`'s
  default (B to B's own year) stays for My Data's readout, which states what B will have put in by then.
- **What moves, against v6.43** (BASE, the $70,000 slider; the scope's 20 plans, re-measured on the build and equal to the prototype's
  figures on all 22 plans probed): the Withdrawal tab's end balance +$8,824 to +$177,570 in today's dollars; lifetime tax −$6,004 to +$2,213
  (lower on 18, higher on 2 — the extra money is drawn and taxed later); the Monte Carlo's success −0.3 to +0.1 points; IRMAA at $250,000 on
  the $2,000 + $500 case $26,480 → $24,180; the Roth tab's estate-maximising cell unchanged on all 20, its lowest-tax cell on two. What Breaks
  and Backtest (not measured at the scope; measured on the build, the example with B working to 2035 at $2,000 + $500 a month): What Breaks'
  spending headroom 1.45× → 1.50× (~$140K → ~$144K a year), the shock it absorbs $1.10M → $1.30M; Backtest's worst start ends $1.55M →
  $1.83M real (the worst start moves from 1966 to 1957). With B at $350 a month two or five years later, Backtest's worst start ends $1.40M →
  $1.42M / $1.44M and What Breaks does not move at its rounding. **The example is unchanged.**
- **The retirement selector.** Moving it a year earlier makes the second spouse retire a year after the first on the example, so that
  spouse's contribution for that year now joins in it (disclosed in the §13 note).
- **D-72** (DE-4 (a)): `streamsMonthlyAt` reads a single plan's B-owned stream as the one person's, for the alive test and the owner filter;
  the stored owner is not changed (a plan switched back to married keeps its split). The Income tab's two owner labels and Ask AI's context
  name the one person. The two plans above now agree on every figure probed, payroll tax included.
- **D-73** (DE-5 (a)): `runMonteCarlo` and `runExtendedMC` read spouse B's contribution as 0 on a single plan; the stored field is untouched.
- **Copy and documents.** The Withdrawal tab's units note, the Monte Carlo tab's method note, What Breaks' and Backtest's start
  (`retireStartNote`) and My Data's accrual readout say a later spouse is counted to the first retirement at the start and adds the rest in
  the years they are made. Field Manual: the Withdrawal Strategy sentence, v6.43's §13 note, and a new §13 v6.44 note (the three readings,
  the measured moves, the selector, the wages not modeled, D-72 and D-73). METHODOLOGY: *Contribution accrual*'s stop-years and one-choke-point
  paragraphs, v6.43's later-spouse bullet marked superseded, and the new section. `laterBLeftOut` and its readers are gone. MissingFeatures
  **D-71, D-72 and D-73 closed; D-75 filed** (DE-3 (a)): the wages of a spouse who works on after the first retirement are not modeled unless
  entered as a job row, and a job row is taxed whole (the pre-tax contribution is not taken off it, so that tax runs a little high). The
  four version sites read v6.44.

**Owned.**
- **The scope's formula for What Breaks and Backtest was wrong, and the first build followed it.** §1.2 had them add a contribution as
  its today's-dollar worth re-grown by the loop's own inflation. That indexes a face-value amount: in Backtest a 1970s start credited it
  23–29% above face (the build review's probe). Those loops carry a fixed amount — What Breaks' fixed pension, v6.43's opening
  contributions — as amount ÷ the dollar factor to retirement, and they now add B's contributions the same way. This is the face value
  Steve chose (DE-2 (a)); the scope's §7 records the correction. The displayed figures above did not move at their rounding.
- **Two notes were false on a plan whose spouse B dies before retiring** ("through" B's retirement year less one, where every projection
  stops at the death), and What Breaks' and Backtest's start note named nothing on a plan already retired. Both fixed after the build
  review (`t108` F-6b, D-7).
- **Control K10 could not run** — its target occurs twice in the source. Re-anchored before any control run.
- **A run of the full suite in the workspace had eight red checks in `t45`** because I ran DOM probes beside it. Alone it is green at 446,
  v6.43's count; the release's run was made with nothing else running.
- **The build review found a pre-existing defect this release newly reaches:** the Roth ladder seeds a phantom $356,813 Roth when the
  plan's start Roth is 0 (filed, D-76). And Backtest enters a fixed pension at its face amount, without the step What Breaks has applied
  since v6.30 — pre-existing, reported, not changed.

**Limitations, stated.**
- **D-75** (filed): B's wages between the two retirements are not modeled; entered as a job row they are taxed without the pre-tax
  contribution taken off. Disclosed in §13 and METHODOLOGY.
- The deterministic projections add face value (each year's own dollars, the v5.10 rule); the Monte Carlo adds today's dollars grown with
  its runs. They agree on **which years** carry B's contributions (`t108` B-7), not on the amounts — the same difference v6.30 (DU-7) already
  accepts for the accrual before retirement.
- The Roth ladder, its RMD cards, What Breaks and Backtest are computed inside components; `t108` pins the no-conversion RMD card to the
  dollar and checks that the ladder's with-conversion card, What Breaks and Backtest rise as B works later, but has no per-year oracle for
  their loops (stated in the suite's header). The controls remove the step from each.
- **D-74** (v6.43) stands.

**Tests.** New suite **`t108_later_b_contrib.mjs`**, run on both legs; the v6.43 leg pins each defect as `[KNOWN DEFECT 2026-11-03, D-71 —
flips at v6.44]` (D-72, D-73 alike).
- **§A, the source by AST:** the helper's eight calls and where they sit; Engine A reads P only, and its three builders pass the series;
  `retireStartBalances` stops B at A's year; no engine reads B's contribution fields itself; the helper's guards; the step after each year's
  growth; What Breaks' and Backtest's unit conversion; D-72's rule and three labels; both Monte Carlo gates; `laterBLeftOut` gone.
- **§B, the extinction invariant:** the helper against an oracle written in the suite from the plan's fields (41 plans × the engine's year
  and either side); then **twin pairs** — the same plan with B retiring in year y + 1 and in year y, so only year y's contribution differs —
  on 22 later-B plans (the example 2 and 6 years later, a plan already retired, one whose retirement year is before its as-of year, one where
  B dies before retiring, one where B is at RMD age and still working, and 16 fixture households) × $0/$70K/$250K BASE and $70K BULL: every
  engine identical before year y; in year y Engine D's Traditional, Roth and buckets and Engine A's wealth rise by exactly the contribution;
  Engines B and C do not move until the next year, when B's RMD rises by exactly the Traditional part ÷ the IRS divisor at B's age (zero
  before B's RMD age); B and C agree in every year; the Monte Carlo's planned path first moves in a quarter of the same year; nothing is added
  after B's death; Engine D's shares sum to at most 1.
- **§C, bit-identity:** 19 plans where B does not retire later (the example, B retiring first, the single fixture, 16 fixtures) equal
  v6.43's module across Engines A–D, the bridge, the start balances, the Monte Carlo's schedule, both seeded Monte Carlo engines and the
  What Breaks / Backtest start; the Roth tab (ladder and RMD cards), What Breaks, Backtest and the Withdrawal tab render v6.43's text on two
  such plans (the v6.43 leg dumped in a child process).
- **§D, hand pins:** B working to 2035 at $2,000 + $500 — the series, the start ($72,000 / $18,000), the selector either side, Engine D's
  2029 buckets by the mix (+$9,000 bonds, +$21,000 equities), the scope's IRMAA ($24,180) and Withdrawal-end (+$177,570) figures.
- **§E, D-72 and D-73:** the single plan's B rental and B job equal their A versions everywhere probed; the owner queries; a married plan
  untouched; B's $500 a month moves neither Monte Carlo engine on a single plan and both on a married one.
- **§F, rendered:** the Field Manual and METHODOLOGY; no copy left saying "only to the first retirement" without v6.44's rule; the units
  note, the Monte Carlo note and the start note; the RMD card to the dollar ($24,000 × (1.045¹¹ + 1.045¹⁰ + 1.045⁹) ÷ 24.6); the ladder,
  What Breaks and Backtest rising; the Income tab of a single plan with the rental under B equal to it under A.
- **Re-gated:** `t1` S-8 (the no-conversion RMD card's closed form adds `_lbGrown` outside the annuity scaling; `noConvTrad` adds it too);
  `t7` and `t8` (the constructor carries B only to A's year: $48,000 of B's, $144,000 in all, where v6.43 carried $72,000 / $168,000; the
  `contribAccrual` default is unchanged at $72,000); `t57` B1/B3 (its hand-computed B accrual, likewise); `t107` A-2, A-3, B-1, C-5, F-2,
  F-10, F-13 (DD-7's pins read the in-year rule on the v6.44 leg). `t2` parity, `domdiff`, `t33`'s pins and `t93`'s reference needed nothing.
- **Registered:** `v644` by the AST registration; by hand `t1`/`t4`'s maps, `t33` PINS, `t93`'s Engine D reference, `t45`/`t47`/`t48`.
  `runsuite.sh` lists `t108`. The shim exports the three new helpers on `__g` (guarded). The boundary census gains
  `b_contrib_after_first_retire` and `single_b_income` (`t29` B-36, B-37, C-d71-1, C-d72-1).

**Counts**, from the full suite run from the packaged copies:
- **11,522 app checks across 106 app suites, 0 failed, 0 DIED**: 6,332 current-leg, 4,707 prior-leg (v6.43), 235 and 238 in the two
  attribution runs, MC parity 10/10 (no intended difference — the example cannot show D-71).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **11,642**, 0 failed. (A first run from the packaged copies was cut off at
  `t96` when the session's machine restarted — green to that point; the full run was then repeated from the start.)
- Against v6.43, the current leg: `t108` new (49; 13 on the v6.43 leg); `t29` 145 → 151 (the two census rows); `t107` 39 → 37 (its §E
  compares with v6.42's module, which this folder does not hold, and prints a skip). Every other current-leg count is unchanged; the
  re-gated suites kept their counts. `domdiff` 39 → 32 (v6.43's bounded arms belong to the v6.42 → v6.43 pair). Per-suite figures are on
  `TESTING.md`'s v6.44 line.
- Before it, from the build workspace: a first full run of the first build, GRAND 11,610 / 23 failed — the re-gates listed above, `t108`
  F-4 (copy reworded at the build) and eight `t45` checks that failed only because I ran DOM probes beside it (green alone, 446).

**Controls.** `qa/tools/controls_v644_later_b.py`, on a copy of the packaged run folder: **25 of 25 as expected** — C0 silent; K1–K24 each fire their named
`t108` checks (several also turn related checks red); every file restored and hash-checked. The step is removed from each projection in turn
(K1–K8), moved a year early (K9), run from the timeline's year (K10), kept after B's death (K11), front-loaded again (K12), read from the module
by Engine A (K13); D-72's rule and its labels (K14, K17, K24), D-73's gates (K15, K16), the two re-indexings (K20, K21), the notes (K19, K22,
K23) and the §13 note (K18). A first control run on the same folder was 24 of 25: K14 named `F-11`, which does not depend on the stream rule
(the Income tab's text is the same either way) — `F-11` checks the owner labels, so K24 now removes those, and K14's list was corrected.
The control script changed after the suite run for that reason only; the suite does not run it.

**The reviews.** The scope was reviewed once before Steve decided (scope §6). The build was reviewed by an agent that had not seen it, given the
workspace diff, the built modules and the scope: **1 must-fix, 2 should-fix, 5 notes**, each checked and taken or filed (scope §7.3): control
K10's doubled target; What Breaks' and Backtest's re-indexing (the scope's own formula, corrected to face value); the notes on a plan whose B
dies before retiring; the empty start note on a plan already retired; the phantom Roth (D-76, filed); a dead term in `balAt`'s fallback
(harmless, left); My Data's readout; two test gaps (B-6's anti-vacuity count added). It reproduced the headline figures by hand: Engine D's
2029 buckets, the RMD card's $4,548.21, lifetime tax −$6,004, IRMAA $26,480 → $24,180 and the Field Manual's $178,000.

**Provenance.** Source `e024f8ba39fe29c5b131c0aff38d6a6c` · built `index.html` `82c47833604141b5bbe23da378a6e681` (vite 5.4.21, `npm ci`; built twice,
byte-identical; v6.43 rebuilt byte-identically to `a8b1a139…` on the same toolchain) · `smoke_built` 22 of 22 on the packaged page. The
first build the review read (source `f8060134…`) was never shipped.

## v6.43 — the money the Withdrawal tab, What Breaks and Backtest start from (D-64); a single plan's accounts are the one person's (D-70)

**A modeling release.** Scoped in `docs/SCOPE_D64_D70_V643.md` (repo-only; review §6, build record §7). Steve, on the nine decisions:
*"all recommended"* — DD-1 to DD-9 all (a). Built on v6.42 (source `940e1f02…`). METHODOLOGY's new section *The money the Withdrawal tab,
What Breaks and Backtest start from (v6.43)* is the full account. Under DD-4 (a) **the 2027 tax figures become v6.44**
(`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered a tenth time; its suite stays `t99_ty2027.mjs`). As far as this session could find on
3 November, the IRS had not published its TY2027 figures; the 15 December deadline stands, and the tax release goes next the moment they are out.

**What was wrong (v6.42, measured at the scope).**
- **D-64, wider than registered.** Three projections start at the retirement year and spend down from there: the Withdrawal tab's schedule
  (Engine D), What Breaks and Backtest. None put the contributions planned before retirement into the money it starts from. Engine D filled
  its buckets from today's holdings but took its Traditional and Roth shares from balances that included the contributions, so the two
  shares added up to more than the whole — 1.068 on the example, 1.342 on a plan retiring twelve years out, 1.684 on a plan whose holdings
  are small beside its contributions — and the balance was short by every contribution. What Breaks and (not registered) Backtest started
  from today's household. The Withdrawal tab's *Holdings, by sleeve* card printed today's holdings plus the contributions, not grown, which
  matched nothing else on the tab.
- **D-70.** A single plan whose holdings or Other accounts were still stored under spouse B (a married plan switched to Single) had that
  money counted as spouse B's, and no engine takes spouse B's RMD on a single plan. On the example made single: lifetime RMDs on the
  Withdrawal tab $262,395 against $305,824 with every owner A. Optimistic.

**What changed.**
- **Engine D** adds the contributions to its buckets at face value (the v5.10 rule), after the one-time rows before retirement and the carry,
  placed by the contribution mix (DD-1 (a)); the shares are re-taken over the new total. On the example under BASE the buckets open at
  $1,500,000 × 1.0844728 + $102,600 = **$1,729,309**, Traditional share 0.802459, Roth 0.197541 (they sum to 1); the schedule opens
  $102,600 higher in 2029's dollars and ends $2,066,038 where it ended $1,833,424.
- **What Breaks and Backtest** start from today's household plus the contributions in today's dollars, less the one-time rows before
  retirement — one helper, `retireStartToday` (DD-2 (a)). On the example under BASE: $1,647,000 + $94,608 = $1,741,608. They move more than
  the tax tabs: under BASE What Breaks' spending headroom 1.25× → 1.30×, the shock it absorbs $0.55M → $0.65M, its return break-point
  −2.2% → −2.7%; Backtest's worst start on the example, at the page's default prior, ends $1.21M → $1.40M real.
- **A spouse who retires later** (DD-7 (a)): the three count that spouse's contributions only to the first retirement, and say so where it
  applies (What Breaks, Backtest, the Withdrawal tab's units note). Engines A–C keep their own treatment (filed, D-71).
- **A one-time row before retirement larger than today's money** (DD-6 (a)) is charged against the contributions too.
- **A single plan's accounts are the one person's** (DD-3 (a)): `retireStartBalances` — the only engine-side reader of a row's owner —
  counts every row of a single plan as spouse A's; nothing stored changes. The two plans above now agree on every figure probed.
- **What else moves.** Engine D's draws feed every tax engine (`withdrawalPlanSeries`), so the Taxes, IRMAA and Roth tabs and the Monte
  Carlo move a little: lifetime tax in today's dollars on the example (BASE) $180,578 → $180,515 at $0, $201,203 → $200,652 at $70,000.
  MC parity: `mc`, `extMC` and `stress` differ by design (`t2`'s intended differences for the pair). The Roth tab's best cell moved on 3 of
  21 plans measured on the default objective and 6 of 21 on the lowest-tax one (the example's: $10K → $0 a year, two cells $459 apart).
- **Copy and documents.** The *Holdings, by sleeve* card shows the schedule's own opening at the retirement year, in that year's dollars
  (DD-8 (a); $1,388K / $342K on the example under BASE). The Withdrawal tab's units note and D-44 sentence, Backtest's and What Breaks'
  start, My Data's accrual readout and split note, and the Monte Carlo tab's sentence (corrected for a spouse who keeps contributing after
  the first retirement — it said "no contributions") name the contributions. Field Manual: the Withdrawal Strategy entry, the units
  sentence and a §13 v6.43 note (DD-5 (a): no notice). METHODOLOGY: *Contribution accrual* corrected (eight call sites, the consumer list
  re-derived), *A single plan's accounts are the one person's (v6.43)*, and the new section. MissingFeatures **D-64 and D-70 closed**;
  **D-71 to D-74 filed** (DD-9 (a)'s three: the tax engines front-load a later spouse's contributions; a single plan drops streams stored under
  B; the Monte Carlo adds spouse B's contribution on a single plan restored from a backup — and the build review's DD-6 remainder). The four
  version sites read v6.43.

**Owned.**
- **The first build left a case of D-64 open, and the build review found it.** The step ran only when Engine D opened with a contribution;
  a plan already retired whose spouse still contributes opens with none (DD-7), so it kept v6.42's shares — which counted those later
  contributions (1.16 with spouse B at $2,000 a month to 2036). The step now also runs when `retireStartBalances` counted a contribution;
  `t107` §B has the case and control K14 puts the defect back.
- **A control could not run.** K3's target carried a trailing `}` the source does not have, so it would have reported itself invalid; the
  script had not yet been run when the review read it. Fixed; the scope's "What Breaks only" control was also missing (K13 added).
- **The release notes understated what moves most.** The first §13 note and METHODOLOGY called the moves small and left out What Breaks and
  Backtest, whose answers move most; both now say so.
- **The scope's suite census missed checks in eight suites, six of which it did not name at all.** The prototype it ran had no copy changes and no guard, so it could not see `t8` (a regex
  window), `t81` E-5/E-8, `t91` C-13, `t92` B-8d, `t98` C-6–C-6f, `t100` C-8, `t105` C-1b and `t106` D-1/D-4 (the §13 note order and the
  version sites). Each is re-gated below.
- **The scope gave spouse B's Traditional on the single example as $218,600** ($211,600 RMD-bearing), the married figure; on a single plan
  no contribution accrues to spouse B, and it is $206,000 ($199,000). Corrected in the scope; `t107` D-1 pins it. The Roth best-cell count
  was 20 plans in the draft; 21 at the final build, the same moves.

**Limitations, stated.**
- **D-74:** Engine D charges a one-time row before retirement against the after-tax money and the retirement holdings only, so a part larger
  than both together, contributions included, is never charged (an IRA, annuity or HSA under Other accounts is not drawn for it); What
  Breaks and Backtest charge the whole household. The build review's case: holdings cut to $150,000, a $300,000 row in 2028, about $37,000
  uncharged in Engine D. Disclosed in §13 and METHODOLOGY.
- **D-71:** the tax engines put a later-retiring spouse's contributions in from the first retirement; the three projections above leave them
  out after it. Neither is exact; the Monte Carlo, which adds them quarter by quarter, is.
- What Breaks' and Backtest's asset weights stay today's mix; the three rates that divide spending by today's household (the Income tab's,
  the Social Security tab's, the Dashboard's) stay on today's basis.
- A stored bucket mix that does not sum to 1 (a hand-edited or old backup) still leaves Engine D's shares off 1 — out of scope; `t107` §B
  states its invariant over the stored mix's own sum.

**Tests.** New suite **`t107_opening_balances.mjs`**, run on both legs; the v6.42 leg pins each defect as `[KNOWN DEFECT 2026-11-03, D-64 —
flips at v6.43]` or `[…, D-70 …]`.
- **§A, the source by AST:** `openingAccrual` and its one `contribAccrual` call (B capped); the three calls of `contribAccrual`; Engine D's
  guarded step (both kinds of contribution) and its two helpers; both `startBal` declarations on the helper; the single-plan rule in
  `retireStartBalances`; no engine reads an owner itself.
- **§B, the extinction invariant:** on 26 plans (the example, every fixture household, plans retiring 2035 and 2041, an unsplit holding,
  spouse B retiring later, no contribution mix, a stored mix off 1, Roth contributions with a bonus, and a plan already retired whose spouse
  still contributes) × $0/$70K/$250K × BASE/BULL: Engine D's buckets, Traditional and Roth are the holdings carried plus the contributions
  (computed in the suite from the plan's fields), they reconcile with Engine C's carried balances to the cent, and the shares sum to at most
  1; an anti-vacuity check.
- **§C, hand pins:** $1,729,309 and the two shares; spouse B's RMD split; placement by the mix; DD-7 on the later-B plan; DD-6 on a plan with
  $150,000 of holdings and a $200,000 row; the helper's $1,741,608 and its note; a negative contribution clamped.
- **§D, D-70:** the example made single with every row under B equals it with owners A; v6.42 pinned at $206,000 / $262,395 vs $305,824.
- **§E:** plans with no contributions and a plan retired in its as-of year bit-identical to v6.42's module (Engine D, Engines B and C, the
  Monte Carlo's schedule, the helper); the Monte Carlo's contribution weights unchanged.
- **§F, rendered:** the Field Manual and METHODOLOGY; the sleeve card against `_opening`; the units note and D-44 sentence; Backtest's and
  What Breaks' start; the Monte Carlo tab with and without a later spouse; DD-7's disclosure on three tabs; a plan with no contributions;
  My Data's readout.
- **Re-gated:** `t2` (`v642→v643`: `mc`, `extMC`, `stress`); `t8` (a constructor regex window); `t19`, `t40`, `t42`, `t58` (pins re-measured,
  every one still equal to its oracle or partner); `t71` and `t72` (their independent Engine D oracles now carry the contributions, computed
  from the plan's fields; t71 D-4's cap no longer binds in 2035, so D-4b holds it where it does; t72 A-3/B-2 and E-2's card); `t81` E-5/E-8;
  `t91` C-13; `t92` B-8d; `t94` D-2/D-3 (on the single example Engine A now equals Engine C, $12,080); `t98` C-1b/C-1c (restated on the
  holdings' part) and C-6–C-6f; `t100` B-4, C-5, C-8; `t105` C-1b and `t106` D-1 (restated so a later release's §13 note ahead of theirs
  does not redden them); `t106` D-4 (reads the leg's own version); `domdiff` bounds the pair (the same rows, every Expenses cell unchanged,
  the sleeve sentence one side each; Taxes and IRMAA differ with the same rows).
- **Registered:** `v643` by the AST registration; by hand `t1`/`t4`'s maps, `t33` PINS (unchanged), `t93`'s Engine D reference (v642),
  `t103`'s prior-leg map (no arm), `t45`/`t47`/`t48`. `runsuite.sh` lists `t107`. The shim exports the five new helpers on `__g` (guarded).
  The boundary census gains `single_b_owned` (`t29` B-35, C-d70-1).

**Counts**, from the full suite run from the packaged copies:
- **11,426 app checks across 105 app suites, 0 failed, 0 DIED**: 6,279 current-leg, 4,664 prior-leg (v6.42), 235 and 238 in the two
  attribution runs, MC parity 10/10 (with `mc`, `extMC` and `stress` differing from v6.42 as intended).
- Tooling: `t21` 64, `domdiff` 39, `sets` 12 + 12. GRAND **11,553**, 0 failed — green on its first run from the packaged copies.
- Against v6.42, the current leg: `t107` new (39; 13 on the v6.42 leg); `t29` 142 → 145 (the census row); `t71` 26 → 27 (D-4b; in the
  attribution runs too); `t103` 39 → 38 and `t106` 36 → 33 (each has a check that runs only in the v6.41 → v6.42 folder and prints a skip
  here). Every other current-leg count is unchanged; the re-gated suites kept their counts. `domdiff` 32 → 39 (the pair's arms). Per-suite
  figures are on `TESTING.md`'s v6.43 line.
- Before it, from the build workspace: a first full run (browser suites skipped) of the build the review read, GRAND 10,868 / 86 failed —
  every red a re-gate listed above.

**Controls.** `qa/tools/controls_v643_opening.py`, on a copy of the packaged run folder: **16 of 16 as expected** — C0 silent; K1–K15 each fire their named `t107` checks (several also turn related checks red); every file
restored and hash-checked. K3's first version could not run (its target did not occur; found by the build review), and K13–K15 came with
the review's fixes; the full set was run first on the build workspace and then on the packaged folder, both 16 of 16.

**The reviews.** The scope was reviewed once before Steve decided (2 must-fix, 10 should-fix, 7 nits; scope §6). The build was reviewed by
an agent that had not seen it, given the workspace diff and the built modules: **2 must-fix, 3 should-fix, 3 notes**, every one checked and
taken (scope §7): the retired-plan case above; K3; DD-6's remainder (disclosed and filed, D-74 — not changed, because drawing an IRA or
annuity for the row raises how that draw is taxed); the release notes; the missing control; DD-7's disclosure on What Breaks and Backtest;
two copy sites printed when they did not apply (the units note on a plan with no contributions, the spouse-B clauses when spouse B
contributes nothing after); the Monte Carlo sentence's year (*"until the start of 2034"*). It reproduced the headline figures by hand.

**Provenance.** Source `0709eb9acdae8d58a72f9de1bd1fcbc1` · built `index.html` `a8b1a139dc02ff9a922b9c0394d7617f` (vite 5.4.21, `npm ci`; built twice, byte-identical; v6.42 rebuilt
byte-identically to `7c817209…` on the same toolchain) · `smoke_built` 22 of 22 on the packaged page. The candidate the build review read
(`ea62a8d0…` / `96cb548f…`) was never shipped.

## v6.42 — the phone layout follows UI SIZE (F-32), and phones narrower than 360 px (F-33)

**A presentation release.** Scoped in `docs/SCOPE_F32_UI_SIZE_V642.md` (repo-only; review §8, build record §9). Steve chose all four decisions
as recommended (2026-11-02): DH-1 (a) the layout handles down to 240 px of room; DH-2 (a) a table too wide keeps its columns and scrolls in its
own box; DH-3 (a) the 44 px tap targets stay on the window's width; DH-4 (a) F-32 first. Built on v6.41 (source `0f20b07d…`). No engine,
table, stored field or computed figure changes (parity 10/10), and no word on any tab changes: `t106` §E holds every tab's text but the Field
Manual's identical to v6.41's. No METHODOLOGY change. Under DH-4 **the 2027 tax figures become v6.43** (`docs/SCOPE_TY2027_REFRESH_V633_V634.md`
renumbered a ninth time; its suite stays `t99_ty2027.mjs`). As far as this session could find, the IRS had not published its 2027 inflation
figures by late October; the 15 December deadline stands, and the tax release goes next the moment they are out.

**What was wrong (v6.41, measured in Chromium on the built page with `t45` §S's overlap detector, Monte Carlo seeded alike).**
- **UI SIZE is a CSS zoom on the app's root; the phone layout read the window's width** (`@media (max-width: 599px)`, and `(max-width: 699px)`
  for the Roth calendar). A zoom does not change the window, so a zoomed window got the layout for its own width in less room.
- **Zoomed windows 600 px and wider:** at 150% a 600 px window printed 52 pairs of text over each other on six tabs (Income 27, SS 10, My Data
  8, Expenses 4, Taxes 2, Roth 1); 12 pairs at 700 px; 2 at 800. At 130%, 13 pairs at 600. At 115%, 2.
- **Phones at UI SIZE above 100%:** at 390 px, 2 pairs at 115%, 129 at 130% and 163 at 150% (Monte Carlo 133); the page scrolled sideways on
  one tab at 115%, four at 130% and eight at 150% (Verify 537 px wide in a 390 px window).
- **F-33, phones narrower than 360 px at 100%:** Monte Carlo 3 pairs at 320 px; the Grade and Verify pages 348 and 358 px wide.

**What changed.**
- **The layout follows the room UI SIZE leaves** — the window's width divided by UI SIZE. A small function sets classes on the app's zoomed
  root: `dc-narrow` under 600 px of room, `dc-sub700w` under 700, `dc-xs` under 360. It runs before paint (`useLayoutEffect`), again on every
  resize or rotation, and when UI SIZE changes. Every rule of the old 599 px block now reads `.dc-narrow …`, the Roth calendar's 699 px rule
  `.dc-sub700w …`; nothing else in the stylesheet moved. At UI SIZE 100% the classes switch exactly where the media queries did (every
  integer width 200–1500 checked), and on a desktop the root carries no class attribute at all.
- **So a zoomed window narrower than its UI SIZE needs gets the phone layout** — at 150%, any window under 900 px; at 130%, under 780.
- **Under 360 px of room (`dc-xs`; a phone narrower than 360 px, or any phone at 115–150%), ten new rules (nine classes) on 42 sites** across 16 tabs,
  each pinned in `t106`:
  - Panels of three to six figures sit two or three to a row or one above another (Monte Carlo, Survivor, Guardrails, Withdrawal, Roth,
    IRMAA, Ranking, Stress, Grade, Social Security, My Data).
  - Rows wrap (the Trajectory legend, the Social Security claim-age sliders and trust-fund buttons, the Roth tab's ACA law toggle, two My
    Data rows); fixed widths and minimums give way (the Dashboard's answer cards, the Ranking net-worth card, My Data's 220 px fields, the
    Checklist's inputs, the Ask AI key box).
  - **DH-2:** the Monte Carlo percentile table and the IRMAA tier table keep their columns and scroll inside their own box; the percentile
    table's cells give up 4 px a side, so it fits without scrolling down to about 354 px of room (a 412 px phone at 115%). The Verify tab's check
    tables keep their columns too; a long citation may break mid-word, so they fit at every room down to 240 px.
- **At UI SIZE 100% on a phone 360 px wide or more, and on every wider screen, nothing moves:** every text box on all 26 tabs identical to
  v6.41's at 360, 375, 390, 430, 599, 600, 699, 700, 1024 and 1440 px.
- **Field Manual §13.** A v6.42 note. The *"Designed for a desktop browser"* item now says no tab prints figures over their neighbours, and
  no page scrolls sideways, on a phone 360 px wide or more at any UI SIZE, or 320 px wide or more at up to 130%; that the layout follows the
  room UI SIZE leaves; and that less than 240 px of room (a phone narrower than 360 px at 150%) is not designed for. The four version sites
  read v6.42.
- **Registers.** UsabilityFlaws **F-32 fixed** and **F-33 fixed**.

**Measured after the change (the final build, seeded).** All 26 tabs, 0 pairs (but the Grade false positive) and no sideways scroll: phones
of 360, 390 at 150%; 412, 393 at 115%; 320 at 130%; 340 at 100%; windows of 600 and 700 px at 150%; and at 360 px / 150% on the x5, single and
stream plans. The build's earlier sweeps add 360/390/430 at 115–150%, 320 at 100–130% and the four plans (494 tab-cases).

**Owned.**
- **The first build's table floors were too wide** (300 px each). At 357–359 px of room — a 412 px phone, the most common Android width, at
  115% — the box was about 285 px wide, so all three tables scrolled where v6.41 had shown them in full, and the percentile table hid most of
  its 90th-percentile column. The overlap detector clips text to its box, so it could not see this — the same blind spot as v6.41's one-time
  list. Found by the independent build review. Now: the percentile table 280 px with tighter cells (it fits in 285); the IRMAA tiers 240 px;
  the Verify tables no floor (their citations may break). `t45` S-11 checks that none of the three scrolls at 412 px / 115%.
- **One Monte Carlo panel renders after the tab opens** (the mortgage what-if's results, *"Recalculating both scenarios…"*), so the build's
  first sweeps measured it before it appeared. The review's timing caught it overprinting at 240 px of room; it now stacks there (and §E and
  `t45` wait for it).
- **My Data's asset-class cards** overprinted at 240 px of room on a plan with five times the balances — found by the build's own sweep, now
  stacked.
- **`t106`'s first draft counted classes instead of pinning sites,** so a class moved to the wrong grid stayed green (the review moved one);
  every site is now found by an anchor inside it. Its §E read the Monte Carlo tab mid-recalculation once under load; it now waits for the tab
  to settle. Two controls named checks that could not fire (K10, K14); corrected and re-run.
- **The scope's census of suites missed one.** `t62` A-3 backs §13's sentence that the Trajectory chart does not redraw when the window is
  resized with a fact: no `"resize"` literal anywhere in the source. v6.42's layout-class listener is one, so the first full packaged run turned
  it red (11,462 passed, 1 failed). The census had searched the suites for the media queries and the phone classes, not for `resize`. The
  listener redraws no chart, so the sentence stays true; A-3 now leaves out the literals inside `useLayoutWidthClass` and also checks that the
  chart's effect does not depend on the layout class. The suite was re-run in full from a re-cut package.
- **`t45` outgrew the runner's ceiling.** With S-11 it runs about 25 minutes alone; `runsuite.sh` gives every suite 900 s, so the first packaged
  run reported it DIED (rc=124). That run was stopped, `t45` alone was given 3,600 s (`TALLY_TIMEOUT`), it was run alone (446 passed, 0 failed,
  24 min 44 s), and the whole suite was re-run from a fresh run folder of the re-cut package.
- **The first t45 S-11 draft expected the narrow class on a 430 px phone at 115%** (374 px of room, above the 360 threshold); corrected before
  any run.

**Limitations, stated.**
- Below 240 px of room (a phone narrower than 360 px at 150%) a page may scroll sideways; §13 says so.
- The class reads `window.innerWidth`. On a phone whose page already scrolls sideways (only below the supported range) that can exceed the
  media query's width, and the class can flip on the next resize; inside the supported range nothing scrolls sideways, so it does not.
- Under the browser's own zoom (Ctrl +) the window's width is fractional; the class compares that fraction where the media query compared
  whole pixels, so at 600 px the switch can land up to a pixel apart.
- At 355–359 px of room the percentile table's last cell gives up its right padding; no text is hidden.
- Measured in Chromium's mobile emulation, not on a real phone; Safari and Firefox not measured.
- The box comparison at UI SIZE 100% was done at the build, not by a suite.

**Tests.** New suite **`t106_ui_size_layout.mjs`**, run on both legs. The v6.41 leg pins each defect as
`[KNOWN DEFECT 2026-11-02, F-32 — flips at v6.42]`.
- **§A, the source (AST).** EXTINCTION: no `@media … max-width` left in the app's stylesheet; every rule of v6.41's phone block once under
  `.dc-narrow` (declarations unchanged) and none unscoped; the calendar's rule under `.dc-sub700w`; the ten narrow rules once each under
  `.dc-xs`, after the phone rules; no `.dc-tap44` rule in the app (DH-3). The function and hook; the root's class (absent, not empty, on a
  desktop) and its unchanged zoom. Each of the 42 sites by an anchor; the three tables' boxes and floors.
- **§B, the function**, run on the source's own text: 30 boundary cases at UI SIZE 100/115/130/150%, and at 100% the old media queries' switch
  at every integer width 200–1500.
- **§C, the rendered root (jsdom):** no class at 1024 px; the classes after a resize to 390, 650, 340 and back; UI SIZE 150% set by its own
  button on the Skins tab, at 1024 and 390 px; back to 100%.
- **§D, the Field Manual:** the v6.42 note first; the desktop item; the four version sites.
- **§E, the text:** every tab but the Field Manual's identical to v6.41's on the example (both legs dumped in child processes, seeded alike).
- **`t45` §S-11 (Chromium, seeded):** all 26 tabs at 360 / 150%, 390 / 130%, 320 / 130%, 412 / 115%, 430 / 115%, 320 / 100% and 600 / 150%, and
  six tabs at 360 / 150% on the stream plan — no overprint, no sideways scroll, the phone menu, and the root's class; no class at 1024 px; the
  class following a resize at 150%; the three tables' boxes at 360 / 150%, 412 / 115% and 390 / 100%.
- **Re-gated:** `t102`, `t104` and `t105` read the phone rules from `.dc-narrow` from v6.42 (earlier legs keep the media block); their §13
  checks read v6.42's sentence; `t102` A-2 counts a class among several.
- **Registered:** `v642` by the AST registration. By hand: `t33` PINS (unchanged figures), `t93`'s Engine D reference (v641), `t103`'s
  prior-leg map, and `t45`/`t47`/`t48`. `runsuite.sh` lists `t106`. **No shim change.**

**Counts**, from the full suite run from the packaged copies:
- **11,343 app checks across 104 app suites, 0 failed, 0 DIED**: 6,240 current-leg, 4,622 prior-leg (v6.41), 234 and 237 in the two attribution runs, MC parity 10/10 (no engine changed).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **11,463**, 0 failed.
- Against v6.41, the current leg: `t106` new (36; 8 on the v6.41 leg); `t45` 225 → 446 (S-11); `t105` 55 → 36 (its §B, nineteen checks against v6.40's text, prints a skip in any run after v6.41's, as designed). Every other count is unchanged (`t62`, `t102`, `t104` and `t105` re-gated at the same counts). The prior leg grows by 15: `t106`'s 8, and `t105` on the v6.41 leg (36, was 29 pinning v6.40). Per-suite figures are on `TESTING.md`'s v6.42 line.
- The counted run is the third (§9.4 of the scope): the first was stopped at `t45`'s timeout, the second ended 11,462 / 1 on `t62`.

**Controls.** `qa/tools/controls_v642_ui_size.py`, on a copy of the run folder: **25 of 25 as expected**.
- C0 is silent.
- K1–K20 each mutate the source and turn their named `t106` checks red (§A's rules, function, root and sites, §B's boundaries, §C's rendered
  root, §D's copy, §E's text). K1 also turns A-2b red; K6, K7, K8 and K9 also turn §B/§C checks red that read the same mechanism.
- P1–P4 each mutate a copy of the built page and turn `t45` S-11 red (P1 and P2 also S-10, whose 390 px / 130% case has 300 px of room).
- Every file was restored and hash-checked.
- The first P1 removed the root's class altogether. That takes the phone layout off every phone, and `t45` died in an earlier section (a click
  timing out on a tab bar a phone no longer shows) before S-11 ran: red, but not by the named check, so it counted as missed (24 of 25). It
  was replaced by a narrower defect only S-11 can see — the built page's layout width ignoring UI SIZE — and that control, run alone on the same copy, fired
  (50 checks red). The control script changed after the suite run; the suite does not run it.

**Provenance.** Source `940e1f02e59e9acb631957464ce643b3` · built `index.html` `7c817209095ce6db7f065c815761b38e` (vite 5.4.21, the `npm ci` toolchain;
built twice, byte-identical; v6.41 rebuilt byte-identically to `a8862af2…` on the same toolchain) · `smoke_built` 22 of 22 on the packaged page.
The candidate the build review read (`f3058745…` / `f364c0cd…`) was never shipped.

## v6.41 — My Data, Social Security, Expenses and Taxes on a phone (F-30, second part), F-31, and the Roth calendar's labels

**A presentation release.** Scoped in `docs/SCOPE_F30B_PHONE_V641.md` (repo-only; review §8, build record §9). Steve asked for F-30's second
part with *"for any decisions, use your recommendations"*, so DG-1 to DG-9 were taken as the scope recommended; none was put to him one by one.
Built on v6.40 (source `99f7f8f1…`). No engine, table, stored field or computed figure changes (parity 10/10), and no word on any tab changes:
`t105` §B holds seven tabs' text identical to v6.40's. No METHODOLOGY change. Under DG-8 **the 2027 tax figures become v6.42**
(`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered an eighth time; its suite stays `t99_ty2027.mjs`). The 15 December deadline still
outranks any model release.

**What was wrong (v6.40, measured in Chromium on the built page with `t45` §S's overlap detector).**
- **On a phone four tabs printed text over itself.** At 390 px on the example: My Data 8 pairs, Social Security 10, Expenses 4, Taxes 2. At
  360: 12 (and the My Data page 8 px too wide), 19, 18 and 4.
  - The Social Security claiming grid put nine age cards in a row: *"$1,260"* over its *"$"*. It sat in a scrolling box, but a box whose
    content has no minimum width never scrolls.
  - My Data's household totals, asset-class cards and paycheck row; the Expenses tab's *"drops off"* panel and one-time list; the Taxes
    tab's lifetime tiles.
- **Two grids F-30 did not list**, found at 360 px: a Withdrawal panel widened the page to 363 px, and a Monte Carlo LTC panel printed
  *"Insurance covers"* over *"Remaining out-of-pocket"*.
- **On every screen** the Expenses tab's monthly lists ran *"Transportation"* under its item: the category column was 85 px (since the first
  commit), against the one-time list's 110.
- **The Roth calendar's *"CONVERT"* labels** ran past their cards below about 690 px (with the web fonts; disclosed at v6.40).
- **F-31:** on a plan with a long income-stream label the Income tab was 626 px wide in a 600 px window.
- **UI SIZE made all of it worse.** At 130% on a 390 px phone: My Data 28 pairs (page 473 px wide), Social Security 34, Expenses 31, Taxes 26.
- **The cause is v6.40's:** v5.79 let each grid column shrink below its text (`1fr` became `minmax(0, 1fr)`).

**What changed.**
- **On a phone (below 600 px):**
  - My Data's fields sit two to a row or one above another; its two flex rows wrap, and the export row may shrink.
  - The claiming grid shows as many age cards a row as fit at 84 px or more (v6.40's rule for the Roth calendar, reused). Its survivor
    cards and the next row stack.
  - The Expenses *"drops off"* panel stacks. The one-time list scrolls inside its own box below a 390 px phone.
  - The Taxes tiles go two a row and its three columns stack.
  - The Withdrawal panel stacks and the Monte Carlo LTC panel goes two a row.
  - Three new rules, all inside the phone block. Every other site reuses v6.40's classes.
- **At every width:**
  - The Expenses monthly lists' category column is 110 px, and the date line under each item moves with it (its indent is the column plus 10).
  - An income stream's row wraps when it does not fit (F-31). A row that fits is unchanged.
  - Below 700 px the Roth calendar uses the phone's card layout, so *"CONVERT"* stays inside its card; from 700 px a 600 px minimum (was
    500), so a zoomed window scrolls the calendar.
- **At UI SIZE 100% the desktop layout does not move** elsewhere, measured box by box with the Monte Carlo seeded alike:
  - My Data, Social Security, Taxes, Income, Withdrawal and Monte Carlo identical at every width measured from 600 to 1440 px.
  - Roth identical from 700 px. The stream plan's Income tab identical from 680 px (at 600–670 its rows now wrap).
  - The Expenses tab changes at every width, as decided: an item name that filled its line wraps once more, and a category that wrapped no
    longer does. At 1440 the tab is 28 px shorter; at 600, and on a phone, it is longer.
- **Field Manual §13.**
  - A v6.41 note.
  - The *"Designed for a desktop browser"* item now says no tab prints figures over their neighbours at UI SIZE 100% on a screen 360 px wide
    or more, and what remains below 360 px (F-33). It drops the clauses v6.41 fixed (the four tabs, the Expenses label, the calendar's labels,
    F-31).
  - Its UI SIZE sentence is corrected: v6.40 said a phone page scrolls sideways at 150%; on v6.40 it did from 115% (Grade, Verify).
  - The v6.40 note's last sentence (*"Four other tabs still overprint…"*) now says v6.41 fixed them.
- **Registers.** UsabilityFlaws **F-30 fixed** at 360 px and wider; **F-31 fixed**; **F-32 widened** by a 26-tab sweep at UI SIZE 115–150%;
  **F-33 filed** (below). F-8's row notes the claiming grid's fix. The four version sites read v6.41.

**Still open, and why.**
- **F-32, widened: UI SIZE and the phone layout.** On a phone at 130–150% the Monte Carlo tab overlaps heavily (125 and 146 pairs at 390 px
  on v6.40; 121 and 146 now), Withdrawal, Guardrails, Survivor and Ranking overlap, and Grade and Verify scroll sideways from 115%. In windows
  of 600 px and wider at 130%, My Data, Expenses and Income overlap. A real fix makes every phone rule follow the zoomed width: its own
  release, and the recommended next phone release.
- **F-33, filed: phones narrower than 360 px.** At 320 px the Monte Carlo tab has 3 pairs (1 at 340, none at 355), and the Grade and Verify
  pages are 348 and 358 px wide. All as on v6.40. Low, disclosed in §13.

**Owned.**
- **The first build's one-time-list floor was 20 px too wide.** It was set to 316 px, the row's measured width, but the floor sets the row's
  content width and the row adds 10 px of padding each side. So the list scrolled up to about 410 px, and on 390 and 393 px phones it hid part
  of the year. The overlap detector clips text to its box, so nothing saw it. The independent build review found it. Now 296 px; `t45` S-10
  checks that the box does not scroll at 390 and 393 px.
- **The first build moved the date line under each monthly item 15 px into the category column**, on every screen: its indent was 95 px,
  the old column plus 10. Found by the review from a screenshot. Now 120 px.
- **The first build's §13 sentence said no tab overprints "on a phone or on a wider screen".** Below 360 px that is false (F-33). Found by
  the review at 320 and 344 px. Now bounded at 360 px, with what remains below it.
- **`t45`'s tally was overwritten.** S-10 set a module-level `ok = <bool>`, which replaced the suite's pass counter, so the first run printed
  *"8 passed"* for about 220 checks. A failure still counted, so only the tally lied; but a count quoted from it would have been false, and a
  drop from 150 to 8 looks like a silent skip. Found by the review. The counters now have names no check would reuse.
- **v6.40's §13 understated UI SIZE.** It said a phone page scrolls sideways at 150%; v6.40 had measured UI SIZE on all 26 tabs only at 100%.
- **A first draft of `t105` missed one Social Security render.** It found the tab renders by `activeTab === "ss" && …` with
  the test as the chain's direct left operand; two renders nest it two deep, so one grid escaped the extinction check. Found when the walk's
  count disagreed with the census; the test reads the chain's left-most operand.
- **Depends on the scrollbar.** Where the browser's scrollbar takes room (Windows), the Roth calendar's 600 px minimum engages in windows up to
  about 716 px, and its box scrolls by the scrollbar's width. No text overprints.

**Limitations, stated.**
- UI SIZE above 100% still overlaps in places (F-32), and phones below 360 px (F-33). Both disclosed in §13.
- Four two-column Social Security grids are clean but cramped at 360 px (noted, not filed).
- Nothing is pinned in the one-time list's scroll box, and no hint says it scrolls (as v5.79's boxes).
- Measured in Chromium's mobile emulation, not on a real phone.
- The box comparison at 600–1440 px was done at the build, not by a suite.

**Tests.** New suite **`t105_f30b_phone.mjs`**, run on both legs. The v6.40 leg pins each defect as
`[KNOWN DEFECT 2026-10-31, F-30 — flips at v6.41]`.
- **§A, the source (AST).**
  - The three new phone rules sit only in the phone block; `.dc-cards-sub700` only in its 699 px block; the stream row's wrap outside both.
  - Each site carries its class; the one-time list's rows are DOM children of a `dc-scrollx` box with a 296 px floor; the two category columns
    are 110 px; the Roth calendar carries both classes and a 600 px minimum.
  - **Extinction:** on My Data, Social Security, Expenses, Taxes and Income, no grid with two or more columns that can shrink to zero stands
    unprotected. Three named exempt sets (eight two-column grids measured clean), each with its reason.
- **§B, the text.** Seven tabs' text identical to v6.40's on the example, and the five F-30 tabs' on a single and a no-ACA plan. Both legs
  seeded alike; the v6.40 leg is dumped in a child process, to a file (seventeen texts overflow a pipe).
- **§C, the Field Manual:** the v6.41 note (first, and the newest), the desktop item, the v6.40 note's corrected sentence.
- **`t45` §S-10 (Chromium, seeded):**
  - the four tabs and Income at zero pairs with no sideways scroll at 360, 390 and 430 px on the example and the stream plan, at 600 and
    640 px, and at UI SIZE 130% on a 390 px phone;
  - Withdrawal and Monte Carlo at 360; Expenses at 1024 and 1440;
  - the Roth calendar's card layout at 640 px and nine columns at 700;
  - the one-time list's box scrolling at 360 and not at 390 or 393;
  - the stream plan's Income tab at 600, 610 and 620 px with no sideways scroll.
- **Re-gated:** `t104` A-3a (the calendar's classes and minimum) and §C (the desktop item, the v6.40 note); `t102` A-1b (the stream row's wrap
  outside the phone block), A-2 (the two classes' counts, 9 and 13) and E-2.
- **Registered:** `v641` by the AST registration (182 gate extensions, 294 array entries, 2 map arms). By hand: `t33` PINS (unchanged
  figures), `t93`'s Engine D reference (v640), `t103`'s prior-leg map, and `t45`/`t47`/`t48`. `runsuite.sh` lists `t105`.
- **No shim change.**

**Counts**, from the full suite run from the packaged copies:
- **11,090 app checks across 103 app suites, 0 failed, 0 DIED**: 6,002 current-leg, 4,607 prior-leg (v6.40), 234 and 237 in the two attribution runs, MC parity 10/10 (no engine changed).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **11,210**, 0 failed.
- Against v6.40, the current leg: `t105` new (55; 29 on the v6.40 leg); `t45` 150 → 225 (S-10); `t104` 26 → 18 (its §B, eight checks against v6.39's text, prints a skip in any run after v6.40's, as designed). Every other count is unchanged (`t102` re-gated at the same count). The prior leg grows by 31: `t105`'s 29, and `t104` on the v6.40 leg (18, was 16 pinning v6.39). Per-suite figures are in `TESTING.md`.
- The run was made in one part.

**Controls.** `qa/tools/controls_v641_phone.py`, on a copy of the run folder: **36 of 36 as expected**.
- C0 is silent.
- K1–K29 each mutate the source and turn their named `t105` checks red (§A's rules, sites and extinction, §B's text identity, §C's copy). K25, a word on the Expenses tab, also turns B-0 red, whose sanity check reads that word.
- P1–P5 and P9 each mutate a copy of the built page and turn `t45` S-10 red (one `t45` run is about 15 minutes, so the My Data, Monte Carlo and Withdrawal classes are held in the source by K6, K16 and K17, not by page controls).
- Every file was restored and hash-checked.
- The first start of the run read *"C0 BAD"* (`t105` A-1 red on what should have been the unmutated source) and was stopped. On a fresh copy of the run folder C0 passed, alone and in the full run. The cause was not established; the counted run is the fresh one.

**Provenance.** Source `0f20b07de191cccbea077efb7cc1e11b` · built `index.html` `a8862af237917897bc14145e9f3a415f` (vite 5.4.21, the `npm ci` toolchain;
built twice, byte-identical; v6.40 rebuilt byte-identically to `53d30398…` on the same toolchain) · `smoke_built` 22 of 22 on the packaged page.
The first build (`69ad33e8…` / `9f5de995…`), which the build review read, was never shipped.

## v6.40 — the Roth and Stress tabs on a phone (F-30, first part)

**A presentation release, for two tabs.** Scoped in `docs/SCOPE_F30_ROTH_STRESS_PHONE_V640.md` (repo-only; build record §9), from F-30, which
v6.38 filed and disclosed. Steve's decisions: DF-1 to DF-7 as recommended (*"As proposed"*, *"Fix 115–130%, file the rest"*, *"Leave as is,
note it"*, *"Yes — v6.40; tax → v6.41"*). Built on v6.39 (source `5a948ff4…`). No engine, table, stored field or computed figure changes
(parity 10/10), and no word on either tab changes: `t104` §B holds both tabs' text identical to v6.39's on three plans. No METHODOLOGY change.
Under DF-7 (a) **the 2027 tax figures become v6.41** (`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered a seventh time; its suite stays
`t99_ty2027.mjs`). None of the three 2027 publications had appeared when this was built (searched 2026-10-31: only projections). The
15 December deadline still outranks any model release.

**What was wrong (v6.39, measured in Chromium on the built page with `t45` §S's overlap detector).**
- **On a phone the Roth tab printed 70 pairs of text over each other, and the Stress tab 30** (the example at 390 px; 77 and 43 at 360).
  - The Roth tab's IRMAA lookback calendar put nine year cards in a row, 29 px each: *"CONVERT"* over *"CONVERT"*, years over years.
    Unreadable.
  - The Roth strategy comparator's figure columns were 28 px wide: *"$1496K"* over *"$329K"*.
  - The Stress tab's scenario table did the same, and still overprinted at 600–640 px (*"STAGFLATION"* over *"SEQUENCE RISK"*).
  - The Roth rules box, the Stress risk tiles and the Stress guardrail table each overprinted below about 375 px.
- **Every plan measured did it**, not only the example (the stream, single, no-ACA and ×5-balance plans).
- **UI SIZE made it worse at every narrow width.** UI SIZE is a zoom on the whole app, while the phone layout follows the window's width. At
  130% the two tabs printed 177 and 139 pairs at 390 px, and 23 and 15 at 600. At 130% the Stress tab also made a 390 px page scroll
  sideways.
- **The cause is one change, the fix for something else.** v5.79 stopped every tab scrolling sideways on a phone by letting each grid column
  shrink below its text (`1fr` became `minmax(0, 1fr)`). Where v5.79 also put a table in a box that scrolls, it kept its columns. These six
  grids were not put in one. The Roth calendar sat in a scrolling box already, but a box whose content has no minimum width never scrolls.

**What changed.**
- **The Roth tab.**
  - On a phone the IRMAA calendar shows as many year cards a row as fit at 84 px or more (three on a phone at UI SIZE 100%). The one new
    rule lives only inside the phone block.
  - The calendar keeps a 500 px minimum at every width, inside the box it already sat in. In a window that UI SIZE has narrowed, the calendar
    scrolls in its box instead of printing over itself.
  - The strategy comparator sits in a box that scrolls, with a 490 px minimum.
  - The rules box stacks on a phone.
- **The Stress tab.**
  - The scenario table sits in a box that scrolls, with a 720 px minimum, so every heading fits whole. It scrolls on every phone and in
    windows up to about 790 px wide (DF-2).
  - The risk tiles show two a row on a phone.
  - The guardrail table sits in a box that scrolls, with a 290 px minimum: its own width at a 390 px window, so it scrolls only below that.
- **At UI SIZE 100% the desktop layout does not move**, measured box by box with the Monte Carlo seeded alike on both pages. Every Roth
  text box is identical at 600–1440 px. Every Stress box is identical from 800 px. At 600–768 the scenario table changes (it is now 720 px
  wide inside its box), and everything below it moves up by one constant amount.
- **Field Manual §13.**
  - A v6.40 note.
  - The *"Designed for a desktop browser"* item names the four tabs that still overprint, and says the screen width at which they show apart
    is 600 px at UI SIZE 100%.
  - It now discloses three things it did not say before: the phone layout follows the window and not UI SIZE (F-32); the Roth calendar's
    *"CONVERT"* labels run past their cards below about 690 px; and the Income tab can scroll sideways at 600–625 px (F-31).
- **Registers.**
  - UsabilityFlaws **F-30 partly fixed**: the Roth and Stress tabs, 100 of its 124 pairs. The cause on the other four tabs is traced.
  - **F-31 and F-32 filed** (below).
  - **F-8**'s row corrected: v5.79 turned its claiming grids from overflowing into overprinting.
  - The four version sites read v6.40.

**Still open, and why.**
- **F-30's other four tabs** (My Data 8, Social Security 10, Expenses 4, Taxes 2, at 390 px).
  - Every remaining pair is in a v5.79 grid of shrinking columns. The same two tools should fix them.
  - Each tab needs its own measurement, so it is the next phone release (DF-4).
- **F-31, filed: the Income tab can widen the page at 600–625 px.**
  - It needs a plan with a long income-stream label. On the stream plan the tab is 626 px wide at 600 and 620 px windows.
  - v6.38's stream-row wrapping stops at 599 px. Low, and disclosed in §13.
- **F-32, filed: UI SIZE and the phone layout.**
  - The phone layout switches on the window's width, so a large UI SIZE in a narrow window gets the tablet layout in less room than a phone.
  - On a phone at 150% the page scrolls sideways, as on v6.39.
  - At 150% the Roth tab's RMD cards still overlap on a phone, and its rules box at 600 px.
  - A real fix makes every phone rule in the app follow the zoomed width. That is its own release.

**Owned.**
- **The first build's guardrail-table minimum was 360 px, and the scope's reason for it was false.**
  - The scope said a low minimum *"scrolls only where it must"*. At 360 px the table scrolled on every phone below 460 px, though from 375 px
    it fits.
  - At 390 px that hid its fifth column (*"MC MEDIAN"*), which v6.39 showed.
  - The independent build review found it. The minimum is now 290 px, the narrowest width at which no heading touches the next, measured with
    and without the web fonts.
- **The scope filed a page-header overprint under F-32 that does not exist.**
  - The 30 px success-rate figure's line box touches its label by design. The detector counts that pair only under 150% zoom, or when the web
    fonts load.
  - `t45` has left that box out of its Income check since v6.38, and a screenshot is clean. The review found it, and the scope is corrected.
- **`t45`'s new check would have failed on a correct page anywhere the web fonts load.**
  - It read the whole page, header included. With the real fonts, that header pair appears at every width at UI SIZE 100%.
  - This sandbox cannot reach Google Fonts, so the check passed here. The review loaded the fonts locally and saw it.
  - §S-9 now leaves the header box out, and first checks that the box it leaves out holds only the header. Measured with the fonts: 0 pairs
    on both tabs in every S-9 case.
- **The §13 sentence as first built said the tabs show apart from 600 px, but the Roth calendar's labels do not.**
  - With the web fonts, *"CONVERT"* runs past its card below about 690 px, and into the next card's label just above 600.
  - This is unchanged from v6.39, and the box comparison cannot see it.
  - Found by the review from a screenshot. Disclosed, not fixed: fixing it changes the 600–690 px desktop layout. That is a choice for Steve,
    and it is recorded on F-30.
- **`t104`'s extinction check counted `minWidth: 0` as protection.** It now requires a minimum of at least 200 px, and a `--dc-floor` (if set)
  of at least 200 px.
- **`t104` §B would have failed every run after this one,** because a later run folder holds no v6.39 bundle. It is now required in the
  v6.39 → v6.40 run and prints a skip in any later one.
- **`t45`'s version gates were hand-widened lists that no tool widens.** A missed one would have turned §S into a silent skip. They now
  compare version numbers (OPERATIONS records why).
- **Two controls expected the wrong check, once each.** Removing the calendar's class leaves its 500 px minimum, which rightly still protects
  it (the first controls run read 18 of 19). Setting the minimum to 0 leaves the class, which rightly still protects it on a phone (the
  second read 22 of 23). Each control now removes both, and the test was not changed.
- **Depends on the scrollbar.** Where the browser's scrollbar takes room (Windows, not the overlay scrollbars of a phone or a Mac), the
  calendar and comparator minimums engage in windows up to about 620 px, and the scenario table's up to about 810. Those boxes then scroll
  by a few pixels. No text overprints. The §13 note says *"about 810 where the browser's scrollbar takes room"*.

**Limitations, stated.**
- Four tabs still overprint on a phone (F-30), and UI SIZE 150% still overlaps in places (F-32). Both are disclosed in §13.
- Nothing is pinned in a box that scrolls: a table's first column scrolls away with the rest, and no hint says the box scrolls. The column
  cut off at its edge is the cue, as in v5.79's 14 boxes (DF-6).
- Measured in Chromium's mobile emulation, not on a real phone.
- The box comparison at 600–1440 px was done at the build, not by a suite: no suite holds two built pages.

**Tests.** New suite **`t104_roth_stress_phone.mjs`**, run on both legs. The v6.39 leg pins each defect as
`[KNOWN DEFECT 2026-10-30, F-30 — flips at v6.40]`.
- **§A, the source (AST).**
  - The one new rule sits only inside the phone block, and says what it does.
  - Each of the six sites carries its class, or its own minimum, or is the direct child of a `dc-scrollx` box with the decided floor.
  - **Extinction:** on the two tabs, no grid with two or more columns that can shrink to zero stands unprotected (a minimum counts only from
    200 px; `repeat()` expanded, both branches of a conditional read). Three named exceptions stand, each with its reason.
- **§B, the text.** Both tabs' rendered text is identical to v6.39's on the example, a single plan and a no-ACA plan. The run seeds both
  legs alike, and the v6.39 leg is dumped in a child process.
- **§C, the Field Manual:** the note and the sentence.
- **`t45` §S-9 (Chromium):** both tabs at zero overlapping pairs, and no sideways page scroll, at:
  - 360, 390 and 430 px on the example and the stream plan;
  - 600 and 640 px;
  - UI SIZE 130% at 390, 600 and 800 px, each case first checking that the zoom took effect.
- **Re-gated:** `t102` A-2 (the Roth and Stress tabs reuse two of its classes) and E-2 (the §13 sentence).
- **Registered:** `v640` by the AST registration (182 gate extensions, 291 array entries, 2 map arms). By hand: `t33` PINS (unchanged
  figures), `t93`'s Engine D reference (v639), `t103`'s prior-leg map, and `t45`/`t47`/`t48`. `runsuite.sh` lists `t104`.
- **No shim change.**

**Counts**, from the full suite run from the packaged copies:
- **10,937 app checks across 102 app suites, 0 failed, 0 DIED**: 5,880 current-leg, 4,576 prior-leg (v6.39), 234 and 237 in the two attribution runs, MC parity 10/10 (no engine changed).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **11,057**, 0 failed.
- Against v6.39, the current leg: `t104` new (26; 16 on the v6.39 leg); `t45` 124 → 150 (S-9). Every other count is unchanged (`t102` re-gated at the same count). The prior leg grows by 35: `t104`'s 16, and `t103` on the v6.39 leg, now a current-leg suite (38, was 19 pinning v6.38). Per-suite figures are in `TESTING.md`.
- The run was made in one part.

**Controls.** `qa/tools/controls_v640_phone.py`, on a copy of the run folder: **23 of 23 as expected**.
- C0 is silent.
- K1–K18 each mutate the source and turn their named `t104` checks red (§A's structure and extinction, §B's text identity, §C's copy).
- P1–P4 each lower one minimum width in a copy of the built page and turn `t45` S-9 red.
- Every file was restored and hash-checked.
- On the development runs it was 18 of 19, then 22 of 23: K3, then K17, expected A-6 where the remaining protection rightly kept it green. Both controls were corrected, not the test (above).

**Provenance.** Source `99f7f8f150bcd8db89a282fe2e2dfe63` · built `index.html` `53d30398041e26cd9ba6d84a8073651d` (vite 5.4.21, the `npm ci` toolchain;
v6.39 rebuilt byte-identically to `f8df7ca2…` on the same toolchain) · `smoke_built` 22 of 22 on the packaged page. The first build
(`6b6cd883…` / `8d3ffcf1…`), which the build review read, was never shipped.

## v6.39 — Ask AI is told what accounts the plan holds and what it contributes (D-69)

**An Ask AI release.** Scoped in `docs/SCOPE_D69_AI_CONTEXT_V639.md` (repo-only; build record §8), from a report by the maintainer on his own
plan. Steve's decisions: DA-1 to DA-6 as recommended (*"Live context"*, *"All, by type"*, *"Reword"*, *"v6.39; tax → v6.40"*). On the six
problems the independent build review found: *"Fix 1–6, file the RMD one"*. Built on v6.38 (source `b82ede24…`). No engine, table, stored field or
computed figure changes (parity 10/10). METHODOLOGY §11 says what is now sent. Under DA-6 (a) **the 2027 tax figures become v6.40**
(`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered a sixth time; its suite stays `t99_ty2027.mjs`). None of the three 2027 publications had
appeared when this was built (searched 2026-10-30: only projections). The 15 December deadline still outranks any model release.

**What was wrong (v6.38, measured in the DOM harness on the text Ask AI sends).**
- **Asked whether to keep contributing to an HSA, Ask AI told a plan holding one: *"Your plan as entered doesn't mention an HSA at all."*** The
  model described what it was sent correctly:
  - On a plan with a $40,000 HSA and $650 a month going into it, the request carried the word "HSA" zero times.
  - The balance was folded into *"$140,000 other"*, and the contribution was not sent at all.
- **The request described the plan's accounts as three totals.** It said *"in retirement accounts"*, *"other"* and *"401(k) contribs"* (which was
  spouse A's pre-tax plus Roth, under a 401(k) label). By a parser census, these never reached it:
  - the Other accounts' types and owners;
  - the holdings' Traditional/Roth split and plan type;
  - the HSA contribution, spouse B's contributions and the bonus;
  - the salaries, the pension's owner, the ACA bridge and the taxable gain share.
- **The example sent its HSA only until its first Save & Apply.** Its sample briefing names the HSA. My Data's own summary, which replaces the
  briefing at the first save, did not.
- **The ground rules turned the gap into a false statement.** They said *"if something you need is missing, say so"*, and the model said the plan
  had no HSA.

**What changed.**
- **The live context** (rebuilt from the saved plan on every question, so every plan has it from the first question after this upload) carries two new lines from one helper, `aiPlanFacts`.
  - **An Accounts line:**
    - each spouse's Traditional (by plan type) and Roth;
    - each Other-account type — Taxable, Traditional IRA or employer plan, Roth, HSA, annuity — totalled by owner, **never by an account's or a fund's name**;
    - a holding with no Traditional/Roth split, described as the taxable money the engines take it to be.
  - **A Contributions line:** each person's pre-tax and Roth per month, the HSA contribution until spouse A retires (as the Monte Carlo adds it), and the bonus with its deferral and match.
  - **Where set:** the salaries, the pension's owner, the ACA bridge (a household size left at 0 is named as the model's automatic 1 or 2), and the share of taxable money taken to be gain.
  - Both sections always print, and an empty one says *"none"*.
  - *"401(k) contribs"* is gone, and so are *"401k subtotal"* and *"401k-relative"*.
- **The ground rules:** *"If something you need is not in what you were sent, say that it was not sent and ask for it; do not conclude that the
  plan lacks it."* *"Use the figures given"* stays.
- **The five lists that say what is sent name the new facts.** They are the landing screen, My Data's note, the Field Manual's §09 table and §10 row, and METHODOLOGY §11. My Data's *"Nothing else from your plan is transmitted"* stays true.
- **Field Manual §13.** A v6.39 note.
- **Request size.** An entered plan now sends about 1,265–1,590 tokens (was about 1,080–1,412), and the example about 7,109 (was 6,924). Both are within the cost note's stated ranges, so the note is unchanged.
- **Registers.**
  - MissingFeatures **D-69** filed and closed.
  - MissingFeatures **D-70 filed** (below).
  - UsabilityFlaws **F-30**'s list said *"My Data 21"* where its census row and its own note say 8; corrected (the v6.38 entry's error, found at the v6.38 upload check).
  - The four version sites read v6.39.

**D-70, filed, not fixed: a single plan's money stored under spouse B gets no RMD.**
- How it happens: a married plan switched to Single in My Data keeps any row stored as spouse B's.
- `retireStartBalances` counts that row as B's, and Engines A, B and C take spouse B's RMD only on a married plan, so no RMD is ever taken on it.
- Low and optimistic. Read in the source, not measured on a household.
- A modelling change, so it gets its own release. Ask AI's text reports the money as the one person's.

**Owned.**
- **The first build's block said three things that were not true of the model, and left facts out of the lists.** The independent review found:
  - an ACA household size of 0 sent as *"household of 0"*;
  - a holding with no split called *"no tax type recorded"* (the engines tax it as after-tax money);
  - the HSA contribution labelled the household's, though the model stops it at spouse A's retirement;
  - the *"401k subtotal"* label left beside the new block;
  - the lists missing the household size, the bonus and the plan type, and a fifth list (the Field Manual §09 table) missing from the census altogether;
  - `t103`'s completeness check blind to a field added inside an account row.

  All six were fixed before the packaged run (Steve: *"Fix 1–6"*).
- **The scope's census-row line had the row's meaning inverted.** In this census ON means degenerate. Corrected in scope §4.
- **Scope §0.4 said the salaries are read for payroll tax.** Only the D-65 flag reads them. Corrected in place.
- **§F of `t103` does not run the two seeded Monte Carlo engines the scope named.** Their identity rests on the source diff and on MC parity. Recorded in scope §8.2.

**Limitations, stated.**
- **Still not sent:** the expense table's rows (only the before and after monthly figures), the plan events (the HSA cutoff among them), the app's own comparisons (the Roth tab's best cell), and anything the app does not collect, such as HDHP coverage, on which HSA eligibility turns. The reworded rule is what keeps the model from reading those absences as facts about the plan.
- **The optional lines appear only when set.**
- **Names that collide** (a spouse named "joint", two spouses with one name) make owners hard to tell apart.
- **Whether a model follows the reworded rule no test can show.**

**Tests.** New suite **`t103_ai_context.mjs`**, run on both legs. The v6.38 leg pins each defect as `[KNOWN DEFECT 2026-10-30, D-69 — flips at v6.39]`.
- **§A, the source (AST):** the helper is module-level, reads its parameters only, and is called once, from `aiSystemPrompt`, on the saved plan. The old labels are gone, and the rule is as decided.
- **§B, the extinction check for the class:**
  - Every key My Data's `buildPortfolio` saves, each account row's fields included (enumerated by AST, so a field added later is seen), is either reached in the text sent or on a named exclusion list with its reason.
  - "Reached" is shown on a fixture whose every value is distinct and typed in the suite.
  - On the v6.38 leg exactly 23 saved fields never reach the text, the HSA's among them.
- **§C, rendered:**
  - plans: the reported plan, a single plan, the example as loaded and after a save, and a blank plan;
  - the helper on edge inputs: missing and joint owners, no plan type, a holding with no split, a name with "|", a single plan's spouse-B rows, and an ACA household left at 0.
- **§D, the request:** checked on the key route and the Local Model route.
- **§E, the copy:** the five lists and §13.
- **§F:** Engines B and C, Engine D's series, the Monte Carlo's tax schedule and the opening balances are bit-identical to v6.38's module (run in a child process).
- **Census:** row `ai_account_types` (`t29` B-34: the example is clear; C-d69-1: a plan whose accounts are all taxable or Traditional reads ON).
- **Re-gated:** `t92` E-2/E-3 (the lists must name the account types, owners, salaries and bonus; the live context's contributions item is the helper's call).
- **Registered:** `v639` by the AST registration (182 gate extensions, 287 array entries, 2 map arms). By hand: `t33` PINS (unchanged figures), `t93`'s Engine D reference (v638), and `t45`/`t47`/`t48`. `runsuite.sh` lists `t103`.
- **The shim** exports `aiPlanFacts`.

**Counts**, from the full suite run from the packaged copies:
- **10,850 app checks across 101 app suites, 0 failed, 0 DIED**: 5,828 current-leg, 4,541 prior-leg (v6.38), 234 and 237 in the two attribution runs, MC parity 10/10 (no engine changed).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **10,970**, 0 failed.
- Against v6.38, the current leg: `t103` new (39; 19 on the v6.38 leg); `t29` 139 → 142 (A-3 +1, B-34, C-d69-1); `t102` 44 → 43 (its §B needs v6.37's module, which a v6.38 → v6.39 run does not build, and prints its skip). Every other count is unchanged. Per-suite figures are in `TESTING.md`.
- **The run was made in two parts.** The container this session runs in restarted twice; the first restart killed the run part-way, so it was started again, and the second stopped it after `t96`. It was resumed from `t97` in the same run folder, from the same packaged copies, and every suite ran exactly once across the two parts (checked: no row appears twice, and the rows are the v6.38 run's 195 plus `t103`'s two). The runner's own GRAND line covers the second part only; the totals above are summed from both logs.

**Controls.** `qa/tools/controls_v639_ai_context.py`, on a copy of the run folder: **17 of 17 as expected** — C0 silent; K1–K16 each mutate the source and turn their named `t103` checks red. Every file restored and hash-checked. On the development run it was 16 of 17: K7's target text occurred twice in the source, so the harness refused it as an invalid control; its anchor was lengthened to be unique, and the test was not changed.

**Provenance.** Source `5a948ff4ca43908c8fdffe948780519b` · built `index.html` `f8df7ca2f6d70871bbf7ea6cb87f2a52` (vite 5.4.21, `npm ci`; v6.38 rebuilt byte-identically to `a405b665…` on the same toolchain) · `smoke_built` 22 of 22 on the packaged page.

## v6.38 — the Income tab on a phone, and what it says when income covers spending (F-20)

**A presentation release, for the Income tab.** Scoped in `docs/SCOPE_F20_INCOME_TAB_PHONE_V638.md` (repo-only; build record §8). Steve, on
the six decisions: *"Whole tab"*, *"Fix both"*, *"File F-30 + disclose"*, *"v6.38; tax → v6.39"*. On five more problems the independent build
review found: *"Fix in v6.38"*. Built on v6.37 (source `0b63ca62…`). No engine or table changes (parity 10/10). METHODOLOGY changes in one
sentence (below). Under DF-6 (a) **the 2027 tax figures become v6.39** (`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered a fifth
time; its suite stays `t99_ty2027.mjs`). None of the three 2027 publications had appeared when this was built (searched 2026-10-29). The 15
December deadline still outranks any model release.

**What was wrong (v6.37, measured in Chromium on the built page).**
- **With an income stream, the Income tab scrolled sideways on a phone (F-20).**
  - It was the only one of 26 tabs to do so, at 390 px.
  - The page measured 504 px with three streams, 449 with one, 627 with a long label and 604 with an unbroken one.
  - Each stream row was one line with a 170 px label and a 96 px date range that could not shrink.
  - `t45` never saw it, because it runs on the example, which has no stream.
- **On every plan, the example included, the tab's text printed over itself on a phone.**
  - The three income cards were 96 px wide, and each phase card's five figures sat in five columns.
  - That gave 29 overlapping pairs of text on the example: *"$1,300/mo"* over *"62%"*, and *"$36,240/yr from portfolio"* running into the gap
    card.
  - The page did not scroll sideways, so `t45`, which measured only that, passed.
- **A plan whose income covers its spending was shown a negative shortfall, in six places.**
  - It read *"-$-1,302"* and *"$-1,302/mo shortfall × 12"*.
  - It was told *"The $-1,302/mo shortfall comes from portfolio withdrawals"*, after being told its income covers 116% of expenses.
  - No other tab printed a negative figure (all 26 searched).
- **"Income Coverage (pre-Spouse A SS)" counted spouse B's check before B had claimed, and left out income streams.**
  - It also showed a percentage when there was no gap at all.
  - The gap card beside it has used the right rule since v6.29.
- **Found by the build review, and fixed here.**
  - **The after-payments figure counted streams that had already ended.** It reused the streams running once all Social Security flows. On the
    test plan, *"From May 2034 … income exceeds spending by $14,180/mo"* counted consulting that ended in 2032.
  - **Three sentences said the portfolio draws a gap that costs $0:** the gap card, the first phase's note (*"Maximum vulnerability — portfolio
    covers the shortfall"*) and the floor's gap sentence.
  - **"$0" ran into its explanation:** the row read *"$0income exceeds…"*.
  - **A plan carrying cents printed them in its draw figures:** *"-$3,019.6"*, *"$36,235.2/yr"*, *"$155,270.4"*.

**What changed.**
- **On a phone (below 600 px), the Income tab reflows.**
  - Each stream row wraps: the label on top, then the description and the amount at the right.
  - The three income cards stack.
  - A phase card's five figures sit two to a row.
  - The rules live only inside the v5.81 phone block, so nothing at 600 px and up can move. This was checked: every Income-tab box at 820 and
    1440 is identical with or without the rules. The independent review compared every element box on all 26 tabs with v6.37; outside the
    Income tab only the footer's version text differs.
- **When income covers spending, each of the six places says so.**
  - The shortfall reads **$0**, with *"income exceeds spending by $X/mo"* (or *"income equals spending"*).
  - The floor says *"so at that point there is no shortfall to draw from the portfolio."*
- **The after-payments figure counts the streams running on the date the payments end.**
  - The floor names the first counted stream that ends: *"The figures above count Consulting, which ends in 2032; after that this tab's
    income is lower."*
- **The gap sentences follow the figure.** When income covers the gap, the card says *"on this tab's figures income covers it, so nothing is
  drawn"*, and the first phase says income covers spending.
- **The coverage figure before spouse A's Social Security counts what the gap card counts.**
  - It counts the pension, the streams running at retirement, and spouse B's check only once it has started. It names the month when B claims
    inside the gap.
  - With no gap it shows **—** and says why.
  - It is red only when income falls short.
- **The tab's draw figures print to the dollar.** Income as entered still prints as entered.
- **Field Manual §13.** A v6.38 note. The *"Designed for a desktop browser"* item now says that on a phone some figures still print over
  their neighbours, names the tabs, and says a screen 680 px wide or more shows them apart except for one Expenses label. That was undisclosed
  until now.
- **Registers.**
  - UsabilityFlaws **F-20 fixed**, wider than registered; **F-30 filed** (below).
  - MissingFeatures D-49: one of its two preconditions (the phone layout) is met.
  - Census row `income_covers_spend`.
  - The four version sites read v6.38.
- **METHODOLOGY.** The D-49 paragraph said moving the example's wages into visible rows needed *"a fix for its phone layout"*; it now says
  that precondition was met at v6.38.

**F-30, filed and disclosed, not fixed: on a phone, text prints over other text on six other tabs.**
- Pairs of overlapping text at 390 px on the example (`t45` §S's detector): Roth 70 (the IRMAA calendar is unreadable), Stress 30, Social
  Security 10, My Data 8, Expenses 4, Taxes 2.
- The Stress table also overprints at 600–640 px.
- From 680 px wide, only one Expenses label overlaps: a long category runs under its item, at every width measured (600–1440).
- The causes were not traced tab by tab. It needs its own release.

**Owned.**
- **My first census of the other tabs gave My Data 21.** Its detector clipped text to the boxes around it but not to its own element, so a
  scrolling `<pre>`'s hidden lines counted. The figure is 8. The scope's §5 is annotated, and every figure above comes from the corrected
  detector `t45` now uses.
- **The first edit dropped a space** (*"expenses.The"*). It was found by comparing the tab's boxes with v6.37. Restoring it showed the next
  sentence had run on since v6.21 (*"mix.From May 2034"*), so that is spaced too. On the example the Income tab's text differs from v6.37 by
  that one space, and its floor paragraph reflows by a line at 820. `t102` B-4 holds the rest of the text identical.
- **The scope's DF-4 label was not adopted.** The build kept *"Income Coverage (pre-Spouse A SS)"* so the example reads as before; the
  change is in the value and the line under it. Recorded in scope §8.2.
- **The first build's new sentences overclaimed.** *"There is no shortfall to draw"* is true only while the counted streams run. The Field
  Manual's *"A tablet or desktop screen shows them apart"* was false at 600–640 px. The independent review found both, and both are
  corrected (Steve: *"Fix in v6.38"*).
- **The container restarted mid-build** and took two background runs with it: an earlier full suite and its controls, both on a superseded
  source. Nothing was lost from the release. Every count below comes from runs started after the restart, on the final source.

**Limitations, stated.**
- Six tabs still overprint on a phone (F-30, disclosed in §13).
- On the Income tab, each phase card's bar (22 px high) clips a label that wraps at 390 px (*"INCOME $1,700"* on the example). That is
  clipping, not overprinting, and the overlap check cannot see it. Filed with F-30.
- The Income tab still holds a stream's first-month amount for a whole phase (D-49).
- The SS tab's *"Shortfall after Car Payment ends"* card subtracts no income stream (read in the source; filed with F-30 as a lead).
- The overlap check cannot see a phone rule leaking to 600 px and up on the fixture plans, whose rows fit one line either way. `t102` A-1b
  holds that by source.

**Tests.** New suite **`t102_income_tab.mjs`**, run on both legs. The v6.37 leg pins each defect as a dated
`[KNOWN DEFECT 2026-10-29, F-20 — flips at v6.38]`.
- **§A, the source:** the six phone rules sit only inside the phone block, and no class is styled outside it. The classes are on the right
  elements. **Extinction:** spending less income is computed in exactly two places, each rounded and named. The after-payments income
  counts the streams on its own date, and the coverage rule matches the gap card's.
- **§B, the example:** its figures, typed in the suite. The positive-shortfall wording is kept. Its Income tab text equals v6.37's apart
  from the one space (the v6.37 leg dumped in a child process).
- **§C, plans at or above spending** (a $9,000 rental, a $9,000 pension, exactly at spending). Every surplus is typed in the suite. No
  negative figure appears, and each site reads in its covered form. A gap that costs $0 is never "drawn". A stream that ends is not counted
  after the car payment, and it is named. Cents print to the dollar.
- **§D, the coverage metric:** the example, a stream at retirement, spouse B claiming inside the gap, and no gap.
- **§E, the Field Manual.** **§F, rendered structure.**
- **`t45` §S (Chromium):**
  - A stream plan on every tab at 390.
  - **No overlapping text on the Income tab** at 390 (the example and the stream plan) and at 820/1440.
  - At 820/1440, each stream row on one line.
  - Builds before v6.38 skip §S. Run against the v6.37 page, §S goes red where it should: Income 627 px; 28 and 29 overlapping pairs.
- **Census:** `t29` B-33 (the example sits below spending) and C-f20-1 (a $9,000 rental, and exactly at spending, clear it).
- **Registered:** `v638` by the AST registration (182 gate extensions, 285 array entries, 2 map arms). By hand: `t33` PINS (unchanged
  figures), `t93`'s Engine D reference (v637), and `t45`/`t47`/`t48`. `runsuite.sh` lists `t102`.
- **No shim change.**

**Counts**, from the full suite run from the packaged copies:
- **10,770 app checks across 100 app suites, 0 failed, 0 DIED**: 5,787 current-leg, 4,502 prior-leg (v6.37), 234 and 237 in the two attribution runs, MC parity 10/10 (no engine changed).
- Tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12. GRAND **10,890**, 0 failed.
- Against v6.37, the current leg: `t102` new (44; 26 on the v6.37 leg); `t45` 88 → 124 (§S); `t29` 136 → 139 (A-3 +1, B-33, C-f20-1); `t101` 82 → 81 (its §D needs v6.36's module, which a v6.37 → v6.38 run does not build, and prints its skip). Every other count is unchanged. Per-suite figures are in `TESTING.md`.

**Controls.** `qa/tools/controls_v638_income.py`, on a copy of the run folder: **26 of 26 as expected** — C0 silent; K1–K22 mutate the source and each turns `t102` red; P1–P3 delete each phone rule from a copy of the built page and each turns `t45` §S red. Every file restored and hash-checked.

**Provenance.** Source `b82ede24ad13456587358fc2e272c323` · built `index.html` `a405b665d7b33d70a5f6afe31fdea805` (vite 5.4.21, `npm ci`;
v6.37 rebuilt byte-identically to `bbe3987f…` on the same toolchain) · `smoke_built` 22 of 22 on the packaged page.

## v6.37 — the SS tab's claim-age explorer starts at your plan (F-29)

**A presentation release, for the SS tab only.** Scoped in `docs/SCOPE_F29_SS_SLIDER_START.md` (repo-only; build record §7), from a report
by the maintainer on his own plan. Steve, on the five decisions: *"yes, do the five recommendations for me"*; on a sixth found at the build:
*"Fold into F-29"*. Built on v6.36 (source `9c470b5a…`). No engine, table or other tab changes, so METHODOLOGY does not change. Under DS-5 (a)
this release took v6.37 because CMS's 2027 Medicare premiums and IRMAA figures had not published (searched 2026-10-29: projections only);
**the 2027 tax figures become v6.38** (`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered a fourth time; its suite stays `t99_ty2027.mjs`).
The 15 December deadline still outranks any model release.

**What was wrong (v6.36, rendered at the scope).**
- **Spouse A's claim-age slider opened at 67 for every plan.** Spouse B's opened at her claim age from My Data. Spouse A's was a literal
  `useState(67)` from the first commit. On a plan claiming at 65, the tab opened on a choice the plan did not make.
- **The draw comparison under the sliders had three baselines.**
  - The *"Portfolio draw delta vs FRA"* card compared the slider with the plan.
  - The yearly table's *"DRAW (FRA)"* column paid the full-retirement-age amount from the plan's claim date. Nobody receives that check.
  - The *"Monthly income gain (permanent)"* card compared with FRA.
  - The card also counted months before retirement, which the table did not.
  - On a plan claiming at 65 ($3,322), the tab opened on *"+$80K"* of extra draws beside a table summing to +$92K, and *"$0"* of permanent
    gain. Moving 65 → 67 adds $511 a month for life.
  - At 62, the card read +$156K against the table's +$90K.
- **Spouse B's section read her age in the retirement year as her claim.**
  - The shortfall card subtracted her benefit at that age.
  - Her grid tagged that age *"Modeled"*. The engines pay her from her planned age.
  - When the two differed, a note said the Monte Carlo *"understates Spouse B's income … success rates slightly conservative"*. That was
    false (DS-6, found at the build).
- **A single household's draw table counted a second check.** This was the placeholder spouse B's $1,944 a month, from the year spouse A
  turned 67. Found at the build.
- **None of it showed on the example.** Its spouse A plans 67, and its spouse B claims in the retirement year.

**What changed.**
- **Both sliders open at the plan.** `ssTabClaimAge` is one rule: the plan's claim age, rounded and clamped to 62–70, falling back as the
  timeline does.
- **One monthly series, from the retirement month, compares spouse A's slider with the plan.**
  - Spouse A is at the planned age, at the tab's own benefit for that age. Spouse B is at her slider in both columns.
  - The table shows each year's sum and runs until both of spouse A's compared claims have started, at least retirement + 8.
  - The two delay cards show the total until spouse A's later claim and name its months.
  - The permanent card is the slider's benefit less the planned one.
- **The other cards.**
  - The shortfall card and its SWR line count each check once it has started.
  - Spouse B's grid tags her planned age, and the note is gone.
  - A single household counts one check.
- **The copy names spouse A**, e.g. *"Spouse A's slider = your plan (age 65)"*, *"DRAW (SPOUSE A AT PLAN, 65)"*.
- **Field Manual.** The slider entry says where each slider starts and what the comparison measures; §13 has a v6.37 note.
- **Registers.** UsabilityFlaws **F-29 filed and fixed**. Two census rows added: `ss_claim_a_planned_67` and `ss_claim_b_at_retire`. The four
  version sites read v6.37.

**Owned.**
- **The scope's DS-3 said the card shows "the table's total", but the table also shows years after both claims have started.** There the
  permanent difference continues. The build gives the card the total until spouse A's later claim instead. That is what the card has always
  been labelled, and what the scope's own worked figure ($79,728 = 24 × $3,322) assumes. The build names the window on screen. Recorded in
  scope §7.3.
- **The first build had a crash path the old code did not.** Spouse A's slider took the stored claim age as it was. A backup carrying 65.5
  (the import clamps the range, not the type) would have made the tab's age lookup return nothing and thrown into the app's error screen.
  The independent build review found it. `ssTabClaimAge` now rounds and clamps both sliders and both planned ages, and `t101` B-8 renders
  65.4 and "65".
- **The same review found four more problems, all fixed.**
  - *"Plan"* and *"both claims"* read wrong once spouse B's slider moved. The copy now names spouse A.
  - The §13 note overclaimed.
  - The SWR line computed its own copy of the shortfall.
  - Spouse B's fallback age was 67 where the engines use 63.
  - Four things the build did beyond the scope's words are recorded in scope §7.2: the single-household check, the "once started" rule
    applied to spouse A's check too, the December check in the table's SS columns, and the window counted from January.
- **A first `t101` run reported nothing past §C and printed no total.** It died with no output. It ran clean on the next run. A stray
  process from an earlier timed-out command was probably running beside it; that was not confirmed.

**Limitations, stated.**
- **The tab works out every age's benefit from the plan's age-67 figure at SSA's rates. The engines pay the plan's own figure.**
  - For a plan written by My Data the two agree.
  - On the example, whose benefit table carries statement figures, spouse B at 63 is $1,350 on the tab and $1,300 in the plan.
  - So the example's shortfall card now reads **$2,570**, where v6.36 read $2,620, and the Income tab still reads $2,620. v6.36's
    retirement-age lookup happened to hide this on the example.
  - Not changed here. Recorded in F-29 and scope §6.
- The typed $1,944 fallback for spouse B's age-67 benefit, when a plan's table has none, is recorded and not changed. Whether a married plan
  can reach it was not measured.
- The breakeven section still compares the slider with FRA, and says so.

**Tests.** New suite **`t101_ss_slider_start.mjs`**, run on both legs. The v6.36 leg pins each defect as a dated
`[KNOWN DEFECT 2026-10-29, F-29 — flips at v6.37]`.
- **§A, by AST:** both sliders start from `ssTabClaimAge`, which rounds, clamps and falls back as stated. The old baselines' identifiers
  are gone.
- **§B, the opening position on eight plans:** the example; spouse A at 62, 65 and 70; a couple with B at 67; a July birth month; a
  spouse born 1972; a single plan. On each:
  - the sliders sit at the plan's ages;
  - the cards show the planned benefits at BASELINE, and every delta is —;
  - the plan column matches a draw computed in the suite;
  - the survivor card is correct;
  - the shortfall card and its SWR line are correct;
  - the window line is right (B-7);
  - two crash cases render (B-8).
- **§C, moved.** Every figure is computed in the suite from the plan at SSA's rates, never read from the app.
  - The reported plan 65 → 67: +$79,728 and +$511/mo.
  - A July birth month: the rows split by month.
  - A claim before retirement: $62,400, not five years' worth.
  - An early claim, 70 → 67: −$133,560 and −$890/mo.
  - A window running to 2042.
  - **The extinction check: 72 plan × position cells, each row, card and the shortfall from one series.**
  - Spouse B's grid and the gone note; her slider moving the shortfall; the single household's one check.
- **§D:** Engine D's series, Engines B and C, the Monte Carlo's schedule and What Breaks' tax are bit-identical to v6.36's on 16 cases.
- **§E:** the Field Manual's entry and note.
- **Census.** `t29` gains B-31, B-32, C-f29-1 and C-f29-2: the example is ON for both new rows, and a plan at 65 or spouse B at 62 clears them.
- **Re-gated:** `t6`'s single-household shortfall invariant now reads the one gated rule.
- **Registered:** `v637` by the AST registration (182 gate extensions, 282 array entries, 2 map arms). By hand: `t33` PINS (unchanged
  figures), `t93`'s Engine D reference (v636), and `t45`/`t47`/`t48`. `runsuite.sh` lists `t101`.
- **No shim change:** the explorer is component-inline, so `t101` reads the rendered tab.

**Counts**, from the full suite run from the packaged copies:
- **10,595 app checks across 99 app suites, 0 failed, 0 DIED** — green on its first run;
- MC parity 10/10 — `t2` compare's fingerprints identical to v6.36's (no engine changed);
- tooling: `t21` 64, `domdiff` 32 (the Withdrawal tab byte-identical across the pair), `sets` 12 + 12;
- GRAND **10,715**.

Against v6.36, the current-leg changes are:
- `t101`, new: 82.
- `t29`: 130 → 136 (the two census rows).
- `t100`: 27 → 25 (its §D compares with v6.35's module, which a v636 → v637 folder does not build; it prints its skip).

Every other current-leg count is unchanged (`t6` re-gated at the same count). The v6.36 leg counts 4,409: `t101` there 17, `t100` 25 (a
current-leg suite there now, was the v6.35-pinning 11), `t93` 95 and `t96` 72 with their skips. The two attribution runs count 234 and
237. Together 5,705 + 4,409 + 234 + 237 + 10 (parity) = 10,595.

**Controls.** `qa/tools/controls_v637_ss_slider.py`, on a copy of the run folder: **15 of 15 as expected** (C0 silent; K1–K14 each firing), every file restored and
hash-checked. Each puts one removed defect back: spouse A's slider at 67; the FRA amount from the plan's date; the delay counted from the
earlier claim; the permanent card against FRA; the table stopping at retirement + 8; claim months taken as January; the shortfall card's
retirement-year spouse B; her retirement-year age tagged Modeled; the note's words; a single household's second check; the top card's old
label; the Field Manual's old entry and a missing note; an unrounded claim age. The first run was 14 of 15: K7 did not fire its named check,
because `t101` C-12 moved spouse B to 63, her age in the retirement year, the one age where the old rule and the new give the same check.
C-12 now moves her to 64; C0 and K7 re-run green..

**Provenance.** Source `0b63ca625d314237720d17252f9445d3` · built `index.html` `bbe3987fdb9af1a8eef43bc5b1bf1f8b` (vite 5.4.21, `npm ci`; v6.36 rebuilt byte-identically to `ee554293…`) · `smoke_built` 22/22.

## v6.36 — What Breaks pays the Monte Carlo's tax (D-66)

**A modeling release, for What Breaks only.** Scoped in `docs/SCOPE_D66_WHATBREAKS_TAX.md` (repo-only; build record §7). Steve, on the five
decisions: *"Let's use your recommendations on the decisions"*. Built on v6.35 (source `853e311a…`). METHODOLOGY's new section *What Breaks
pays the Monte Carlo's tax (v6.36)* is the full account. Under DB-5 (a) this release took v6.36 because none of the three 2027 sources had
published; **the 2027 tax figures become v6.37** (`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered a third time; its suite stays
`t99_ty2027.mjs`). The deadline still outranks any model release.

**What was wrong (v6.35, measured at the scope).**
- **What Breaks and the Monte Carlo charged different tax and IRMAA** (D-66, wider than registered). What Breaks averaged the Roth tab's
  strategy engine (Engine A); the Monte Carlo charged the Taxes tab's tax (Engine B) and the IRMAA tab's surcharges (Engine C). D-66 was
  registered as IRMAA alone, about $720 a year at most. The income tax differed more: on the example at the defaults (BASE) What Breaks charged
  $10,528 a year against the Monte Carlo's $8,048 (+$2,480, with no IRMAA difference); on New York ×3, +$6,915. Across 102 fixture cases it
  was above the Monte Carlo's in 100 and below in 2. One household the register did not list also differed: the example at $0 under BASE,
  Engine A $5,750 of lifetime IRMAA against Engine C's $0.
- **Why.** Engine A, built to compare strategies, makes three simplifications the other tabs do not: it taxes the spending draw without
  taking it out of Traditional (disclosed since v5.84), so its RMDs run high once they start; it figures dividends on a pool that collects
  every RMD and is never spent; and it ends each spouse's conversions at that spouse's own year. The last two were not disclosed. With the
  first two replaced by Engine C's treatment in a scratch copy, Engine A's IRMAA equalled Engine C's on every registered household and on 99
  of 102 fixture cases (the other three are the ladder end). Its income tax did not close as neatly (−$18,541 to +$6,638 lifetime across the
  fixtures), and that residual is not fully decomposed.

**What changed.**
- **What Breaks averages the Monte Carlo's own schedule** — `whatBreaksAnnualTax`, a new module-level helper over `mcIncomeTaxSchedule`, at
  the Monte Carlo's four inputs (the slider, the QCD, the dividend yield, the scenario). The two stress views charge one projection.
  Engines A, B, C and D are untouched; the Roth tab and the Monte Carlo do not move.
- **The effect is mostly in the plan's favour.** On the example under BASE the estimate falls $10,528 → $8,048 a year, spending headroom rises
  1.20× → 1.25×, and the shock absorbed $0.50M → $0.55M; the return break-point (−2.2%) and crash years (1) do not move. Under BULL-LEANING,
  the page's default, the shock rises $0.85M → $0.90M. On two fixture cases the estimate rises. Under a Social Security cut the estimate no
  longer falls with the cut (the schedule keeps scheduled benefits, as it always has for the Monte Carlo).
- **Copy and documents.** What Breaks' basis line and footer name the Monte Carlo's tax; the Field Manual's What Breaks entry, its Social
  Security cut paragraph and the trust-fund FAQ agree, and §13 has a v6.36 note. The Roth comparator no longer says it uses the *"same tax
  engine as the Taxes tab"*: its rules are that tab's, its income projection its own, and its lifetime tax and IRMAA run above those tabs' on
  most plans. METHODOLOGY's new section, and four passages closed or
  marked superseded. MissingFeatures **D-66 closed**, and **D-68 filed**: Engine A's three differences, which the Roth tab still shows
  (`FlawsToFix-v5_73-Phase2.md`'s D-7b points to it). The four version sites read v6.36.

**Owned.**
- **The scope's first draft measured the rendered effect under the wrong prior.** Its "BASE" rows were rendered with the page still on its
  default BULL-LEANING prior, because the probe set the weights without setting the page's preset and did not check the header's label.
  The independent review found it; every rendered figure in the scope, METHODOLOGY and this entry is from a probe that sets the preset by its
  button and checks the label, and `t100` C-4 checks the label too.
- **The draft also overclaimed its cause** ("drain plus dividend closes every gap") on the five registered households alone. The review ran
  the fixtures, found the third cause, and the draft was corrected before Steve decided.
- **The scope's suite census was wrong in five places**, all found by the first full run (19 failures in eight suites): `t8` (call-site
  counts of `retireStartBalances` and `taxableInitAll`, 9 → 8 and 8 → 7) and `t57` D4 (Engine A P builders, now three) were missing; `t93`
  W-0 and `t94` D-3, which the scope said would stay green, read the estimate with a regex ending in "K/yr average", which the new copy no
  longer has; `t81` E-8's v6.20-table run moved (1.40× → 1.45×), where the scope expected it to hold; `t98` B-6 and its v6.34 differentials,
  which a v635 → v636 folder cannot run, were not anticipated; `t94` G-11 read the old Field Manual phrase. Each is re-gated (below).
- **A test the scope promised was dropped, and the build review caught it.** §3 B named a trust-fund-cut case; there is no setter for the cut
  in the shim, and the build left it out without saying so. `t100` C-10 now tests it through the page (the SS tab's *2033 → 78%* preset):
  What Breaks' estimate stays $8K on v6.36, and falls $11K → $9K on v6.35. The same review found the dividend sentence in METHODOLOGY and
  D-68 wrong for 2029–30, the Field Manual's "$1,000 to $7,000" range too narrow (New York ×3 reaches $8,164), the Roth comparator's
  "same tax engine" sentence contradicted by D-68, and `t98` skipping one check (B-1b) that needed no prior module; all corrected (scope
  §7.2).

**Limitations, stated.**
- What Breaks still charges a yearly average; the conversion years' tax is spread across the plan. Charging each year's figure moved the
  break-points both ways when measured, and was not adopted (DB-3).
- A QCD lowers What Breaks' tax as it lowers the Monte Carlo's; the gift itself is charged in neither.
- The Roth tab still shows Engine A's figures, which run high on most plans (D-68).

**Tests.** New suite **`t100_whatbreaks_tax.mjs`**, run on both legs; the v6.35 leg pins the defect as a dated
`[KNOWN DEFECT 2026-10-28, D-66 — flips at v6.36]`.
- **§A, the source by AST:** the helper is module-level and calls only the schedule; What Breaks calls it once with `_retireYr`,
  `_horizonYr` and exactly the Monte Carlo's four inputs, the same key set as the Monte Carlo's three schedule calls; `runRothStrategies` has
  three callers, none in What Breaks; Engine A's totals are read only on the Roth tab.
- **§B, the extinction invariant:** on 138 cases (every fixture household, the D-66 households, a QCD, working-year MAGI and a retirement in
  the as-of year; BASE and BULL; $0, $70K, $250K), the helper's average equals Engine B's tax plus Engine C's in-horizon surcharges, summed
  in the suite from the engines' rows, to the cent; its IRMAA part is Engine C's; an anti-vacuity check that the cases reach the change.
- **§D:** Engine A's rows (every strategy, with its lookback seam) and the Monte Carlo's schedule bit-identical to v6.35's module on 92
  cases.
- **§C:** the estimate printed on three plans under BASE (the header label checked); the basis line and footer; the four answers on the
  example under BASE, as measured; the estimate with the Social Security cut on (C-10); the Field Manual's three passages and note;
  METHODOLOGY's section. §A also checks the Roth comparator's reworded sentence (A-8).
- **Re-gated:** `t8`'s two call-site counts; `t49` X-2 and `t57` D4 (three Engine A builders, all on the Roth tab); `t81` E-8 on the v6.20
  table (1.45×); `t83` I-7 and I-10, `t93` H-7, W-0 and W-1, `t94` D-3, D-4, D-5 and G-11 read the new source and copy; `t94` §D's header,
  D-1 and D-2 keep pinning Engine A against Engine C, relabelled as Roth-tab facts (D-68); `t98` B-6 (three builders), and its six v6.34
  differentials (A-2, A-2b, B-1, C-3b, C-4, C-5) print a skip line outside a v634 → v635 folder, which builds no v6.34 module.
- **Registered:** `v636` in 84 changed `qa/` files (counted from the diff) and the three new ones, most by the AST registration. By hand: `t33` PINS (unchanged),
  `t93`'s Engine D reference (v635), `t45`/`t47`/`t48`'s `KNOWN_VERSIONS`; `runsuite.sh` lists `t100`; the shim exports
  `whatBreaksAnnualTax` on `__g`. No boundary-census row: the defect showed on the example at the defaults (OPERATIONS §K1).

**Counts**, from the full suite run from the packaged copies (green on its first run):
- **10,472 app checks across 98 app suites, 0 failed, 0 DIED**;
- MC parity 10/10 — `t2` compare's fingerprints identical to v6.35, with no intended differences (no engine changed);
- tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12;
- GRAND **10,592**.

Against v6.35, the current-leg changes are:
- `t100`, new: 27.
- `t98`: 72 → 66 (its six v6.34 differentials print a skip line outside a v634 → v635 folder).

Every other current-leg count is unchanged; `t8`, `t49`, `t57`, `t81`, `t83`, `t93` and `t94` were re-gated at the same count. The v6.35
leg counts 4,372: `t100` there 11, `t98` 66, `t93` 95 and `t96` 72 with their skips. The two attribution runs count 234 and 237. Together
5,619 + 4,372 + 234 + 237 + 10 (parity) = 10,472.

**Controls.** `qa/tools/controls_v636_whatbreaks.py`, on a copy of the packaged run folder: **17 of 17 as expected** (C0 silent; K1–K16 each
firing), every file restored and hash-checked. Each puts one removed defect back: What Breaks on Engine A's estimate; the helper without
its surcharges, dividing by one year too many, or starting two years late; What Breaks handing the schedule QCD $0 or a fixed slider;
Engine A or the schedule perturbed (§D); the helper applying the Social Security cut; each piece of copy back to v6.35's, the Roth
comparator's sentence included; METHODOLOGY's section removed.
Its first run, on the build workspace before the review, was 15 of 15; K15 and K16 came with C-10 and A-8.

**The reviews.** The scope was reviewed once before Steve decided (3 must-fix, 8 should-fix, 7 notes; scope §6). The build was reviewed by
an agent that had not seen it, given the workspace diff and the run folder: **no blockers, 6 should-fix and 10 notes**, every one checked
and taken or recorded (scope §7.2) — the Social Security cut left untested; `t98` B-1b skipped with the differentials; the dividend wording;
the Roth comparator's "same tax engine" sentence; the Field Manual's range; this entry's own account of the census, which named one missed
suite where there were five; stale labels and markers. It confirmed by AST that only `DataLoader` (the version), `DOCS_HTML` and
`DangerCloseMain` differ from v6.35 besides the new helper.

**Provenance.** Source `9c470b5a6e7571dd44c80d2e83e35133` · built `index.html` `ee554293faaee8a2716459daf697e2c8` (vite 5.4.21, `npm ci`; v6.35 rebuilt byte-identically to `1f5a4cb5…`) ·
`smoke_built` 22/22.


## v6.35 — STAY UNDER IRMAA stays under (D-62); the last working years' income (D-65); one-time costs before retirement (D-44)

**A modeling release.** Three corrections, scoped together in `docs/SCOPE_D62_D65_D44_V635.md` (repo-only; build record §7). Steve, on the
twelve decisions: *"go with your recommendations"*; on the one premise the build found false: *"Test the real need"* (§7.5). Built on v6.34
(source `5ca11d61…`). METHODOLOGY's new section *STAY UNDER IRMAA, the last working years, and one-time rows before retirement (v6.35)* is
the full account. Under DV-1 (a) **the 2027 tax figures become v6.36** (`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered again; its suite
becomes `t99_ty2027.mjs`); if all three 2027 sources publish before this kind of release reaches its build review, the refresh goes first.

Two of the three made plans look better than they are (D-65, D-44). The third (D-62) did not — its cost was always charged — but a strategy
did not do what its name says. My summary before the scope listed D-62 as optimistic; that was wrong (scope §0.4).

**What was wrong (v6.34, measured at the scope).**
- **STAY UNDER IRMAA crossed the cliff it is named for** (D-62), for two reasons. It solved the conversion without the gain of the sale that
  pays the year's tax — a gain the lookback MAGI then included — and it rounded its answer to the nearest dollar, so a solve landing exactly on
  the threshold could cross it by cents, which costs a full tier. Every fixture household crossed in some conversion year; the example at the
  shipped defaults in 6 of 10 (4 by under a dollar), by up to $2,916; with the tax withheld from the conversion every crossing was under $1.
  The surcharge it caused was charged, so its row's figures were consistent.
- **The first two Medicare premium years after retirement were charged nothing anywhere** (D-65). Medicare prices them off the last two
  working years' returns, which no engine projects. A household whose working income was above a tier pays $2,300 (tier 1) to $12,720
  (tier 4) more over those two years than the model showed, in today's dollars, for one person billed; twice that for a couple.
- **A one-time expense dated between today and retirement never reached the Withdrawal tab, Backtest or What Breaks** (D-44), which start from
  today's holdings at the retirement date; the Monte Carlo always charged it. Wider than registered (the register named only the Withdrawal
  tab, and the wrong fix site). On the example it showed at the **+1 YEAR** button, where the April 2029 golf cart and closing costs ($28,000)
  fell before retirement and were charged by none of the three.

**What changed.**
- **STAY UNDER IRMAA** takes the largest whole-dollar conversion whose lookback MAGI — the sale's gain included, and on an ACA bridge year the
  ACA-premium sale's — is at least $500 under the first cliff (`IRMAA_SOLVER_MARGIN`, its own constant), found by bisection on the ACA
  strategy's estimate, now shared (STAY UNDER ACA CLIFF is bit-identical). On the example at the defaults the strategy's IRMAA falls $13,800 →
  $0 in today's dollars, it converts $822 more over the plan and its estate rises $19,817; on `t3`'s household $10,645 → $0. Every other
  strategy is unchanged. The Roth tab and the Field Manual say what it does.
- **My Data takes the last working years' MAGI** (optional; today's dollars; AGI plus tax-exempt interest, Form 1040 lines 11 and 2a — SSA POMS
  HI 01101.010). Charged in full in the two premium years by Engine A (the Roth tab, What Breaks) and Engine C (the IRMAA tab, which shows the
  two years first, marked *· your entry*), and so in the Monte Carlo. A year already filed is taken as entered. Blank charges nothing, as
  before; when the salaries My Data holds are above the first tier and someone is on Medicare in those years, the IRMAA tab and My Data say
  so. The Form SSA-44 sentence stays.
- **The Withdrawal tab, Backtest and What Breaks start from today's holdings less the one-time rows dated from the as-of month to the December
  before retirement** (`preRetireOneTime`). In the Withdrawal tab, after-tax money first, then the retirement buckets pro rata, with no tax
  charged on that part. Each tab says so; Backtest names the reduced start, What Breaks its draw share's base, the Withdrawal tab its first
  card.
- **Copy and documents.** Field Manual: the Roth section's STAY UNDER IRMAA sentence, the IRMAA, Monte Carlo and What Breaks entries (both
  cases), the Withdrawal Strategy entry, and a §13 entry; METHODOLOGY's new section and four rewritten passages; MissingFeatures D-44, D-62 and
  D-65 closed; UsabilityFlaws' F-25 census row corrected to FIXED v6.29 (it said OPEN, though its section has said fixed since that release).
  The four version sites read v6.35.

**Owned.**
- **The build adapted where the scope said to stop, once.** Single filers in an ACA household of three landed $20K–$49K over the IRMAA cliff.
  The build's first response was a second, unscoped margin, with a cause (the spouse split and rounding) that the build review showed was
  wrong: the estimate made three ACA subsidy evaluations where the engine makes four. The margin was withdrawn and the estimate corrected; it
  now equals the engine to the cent on every tested year (scope §7.2).
- **A scope premise was false, and this time the build stopped.** The scope said the estimate never falls as the conversion grows; it falls
  once in 624 tested year-grids, where a conversion lifts MAGI over the ACA 100%-of-FPL floor. The question went to Steve (scope §7.5).
- **The first run from the packaged copies was not green.** `domdiff` (tooling) failed one check: the Withdrawal tab is no longer
  byte-identical across v6.34 → v6.35, because its copy now says where a one-time row before retirement goes. The build had re-gated every app
  suite the copy touched and missed this one. It now bounds the pair with two masks that keep the year and the starting-balance figure, so a
  moved figure still fails, and checks the example's naming clause is absent; the package was re-cut and the whole suite run again from it.
  (A start before that first run was stopped after a few suites to correct one count in METHODOLOGY's new section: 992 → 996 conversion
  years, the optimizer's cell included.)
- **A crash caught before the suite ran:** the first version of the flag's Medicare check read a variable not in scope, and the IRMAA tab
  failed to render for a plan whose spouse A reaches Medicare after the retirement year. `t98` B-9e found it.

**Limitations, stated.**
- STAY UNDER IRMAA stays under the first cliff only; it does not weigh whether a higher tier would pay.
- One working-years figure for both years, at the plan's filing status. Blank is still optimistic for a household whose working income was
  above a tier; the flag reads gross salaries, not MAGI, and changes no figure.
- A mid-year retiree's retirement-year premium is charged by the Monte Carlo for the retirement quarters only, like that year's tax.
- No tax is charged on retirement money spent before retirement (the Monte Carlo makes the same simplification); Engines A, B and C keep
  their own after-tax pool and move only through Engine D's draws.

**Tests.** New suite **`t98_irmaa_onetime.mjs`**, run on both legs; the v6.34 leg pins each defect as a dated `[KNOWN DEFECT 2026-10-28, …]`.
- **§A, D-62:** in all 996 conversion years of 56 households, the strategy's and the optimizer's UNDER IRMAA cell's (the example, `t3`'s household
  both ways, every fixture, the ACA bridge, eight single-filer bridges) — the engine's MAGI at or below the cliff less $500, the largest such conversion, the estimate equal to the engine
  within 50¢, the acceptable conversions one range on every year-grid; every other strategy bit-identical to v6.34; one year by hand; the
  margin its own; the copy.
- **§B, D-65:** blank bit-identical to v6.34 on the example and every fixture; the two working years by hand in Engine A (joint and single,
  a filed year taken as entered) and Engine C; the tier edge; Engines A and C agreeing; the Monte Carlo's schedule; every
  `runRothStrategies` P builder carrying the field (AST); the round trip through the real controls, hostile values, Ask AI's line; the copy
  on four surfaces and the Field Manual; the flag, with and without Medicare in those years.
- **§C, D-44:** Engine D's opening state by hand; which rows count; the overflow into the buckets; the example at +1 YEAR on all three tabs;
  the Monte Carlo unchanged; the bridge; What Breaks' start through its draw share; the copy.
- **Re-gated:** `t22`'s estate identity excludes STAY UNDER IRMAA across this pair; `t2` compare's intended differences for v634→v635 are
  `roth`, `rothAca` and `rothOther` (measured: one estate each, STAY UNDER IRMAA's); `domdiff` bounds the Withdrawal tab's two copy changes for
  this pair (above); `t81`, `t83` and `t94` read the reworded copy; `t93`'s carry checks read the carry alone.
- **Boundary census (OPERATIONS §K1):** `boundaries.mjs` gains `pre_retire_once` and `work_magi` (the example ON for both); `t29` B-29, B-30,
  C-d44-1, C-d65-1.
- **Registered:** `v635` appears in 84 changed `qa/` files (counted from the diff), most by the AST registration. By hand: `t33` PINS (unchanged), `t93`'s Engine D reference (v634), `t45`/`t47`/`t48`'s
  `KNOWN_VERSIONS`; `runsuite.sh` lists `t98`; the shim exports the v6.35 helpers on `__g`. `t96`'s §C skip line no longer says the current tag
  "is the prior leg" (noted at v6.34).

**Counts**, from the full suite run from the packaged copies (the second such run; the first is under *Owned*):
- **10,388 app checks across 97 app suites, 0 failed, 0 DIED**;
- MC parity 10/10 — `t2` compare's fingerprints identical to v6.34 but for the three declared intended differences, `roth`, `rothAca` and
  `rothOther` (one estate each, STAY UNDER IRMAA's);
- tooling: `t21` 64, `domdiff` 35, `sets` 12 + 12;
- GRAND **10,511**.

Against v6.34, the current-leg changes are:
- `t98`, new: 72.
- `t29`: 124 → 130 (B-29, B-30, C-d44-1, C-d65-1).

Every other current-leg count is unchanged. `domdiff` goes 32 → 35 (the bounded Withdrawal-tab copy for this pair). The v6.34 leg counts
4,309: `t98` there 14, `t97` 63 (now a current-leg suite there, 38 when it pinned v6.33), `t29` 130, `t96` 72 and `t93` 95 with their skips,
as at v6.34. The two attribution runs count 234 and 237. Together 5,598 + 4,309 + 234 + 237 + 10 (parity) = 10,388. *(v6.34's entry above
wrote its total as 5,530 + 4,264 + 234 + 237: its 5,530 counted parity's 10 inside the current leg. The total was right; this entry counts
parity on its own.)*

**Controls.** `qa/tools/controls_v635_irmaa_onetime.py`, on a copy of the packaged run folder: **32 of 32 as expected** (C0 silent; K1–K31 each firing), every file restored and hash-checked. Each puts one removed defect back:
- D-62: v6.34's solve; the ACA strategy's fixed point in place of the search; one dollar over; the estimate without the ACA-premium sale's
  gain, or ignoring withholding; the margin removed or doubled; the ACA strategy handed the uncapped subsidy; three subsidy evaluations;
- D-65: a P builder without the field; Engine C without its working rows, or with them when blank; the figure not carried, carried twice,
  or a filed year deflated; Engine A's lookback not seeded; Export Backup dropping the field; the IRMAA, Monte Carlo and What Breaks
  sentences left as the blank case; the flag ignoring who is on Medicare;
- D-44: the helper counting rows before the as-of month or in the retirement year; the subtraction after the carry; the pool's Traditional
  part spent; the overflow from one bucket; Backtest or What Breaks left unreduced;
- METHODOLOGY's v6.35 section or the Field Manual's entry gone.

Its first run, on the build workspace, was 27 of 32: two stale targets and three expectations naming the wrong check or a check too weak
to see its defect (`t98` B-5 strengthened); all corrected before the packaged run.

**The build review.** An agent that had not seen the build was given the scope, the diffs, `t98` and its controls. It found **2 blockers,
7 should-fix and 12 notes**; every one was checked and taken or recorded (scope §7.2): the unscoped second margin and its wrong cause; a
What Breaks check that could not fail (control K24 missed); a maximality check that read the solver's own predicate; `t44` E-1 tripped by the
flag; the census unable to see the new fields; the flag ignoring Medicare timing; the My Data flag on the clock's year; two display figures
reading the unreduced start; and notes on copy, the TY2027 scope's header and test gaps. Its transform restoring v6.34's solve on the v6.35
leg found all 613 strategy rows bit-identical, `irmaa1` included.

**Provenance.** Source `853e311ab5704c5d722e439f6ccd590c` · built `index.html` `1f5a4cb514d71e0c2a7bf02c18561b0f` (vite 5.4.21, `npm ci`; v6.34 rebuilt byte-identically to `04e87d95…`) ·
`smoke_built` 22/22.

## v6.34 — My Data keeps spouse A's stored pre-tax contribution (D-58)

**A data-handling and display release; no engine changed.** My Data now shows and keeps the pre-tax contribution a plan holds for spouse A,
where through v6.33 it showed $0 and a save, a draft or Export Backup wrote the $0. The scope is `docs/SCOPE_D58_CONTRIB_SAVE_V634.md`
(repo-only; build record §7). Steve, on the four decisions: *"Let's go with your recommendations"* — DC-1 (a), DC-2 (a), DC-3 (c), DC-4 (a).
Under DC-4 this release is v6.34 and **the 2027 tax figures become v6.35** (`docs/SCOPE_TY2027_REFRESH_V633_V634.md` renumbered; the v6.33
entry below, which says v6.34, is left as written). Built on v6.33 (source `5fd4f025…`). METHODOLOGY's new section *My Data keeps spouse A's
stored pre-tax contribution (v6.34)* is the full account.

**What was wrong (v6.33, measured at the scope).**
- **My Data read spouse A's pre-tax contribution from the paycheck row alone** (MissingFeatures D-58, opened at v6.24, narrower than
  registered). The form has no field for that figure: it derives it from three per-paycheck amounts and a pay frequency. A plan holding a
  monthly figure with no breakdown — the example's $2,500 a month, or a backup written outside My Data — showed $0 for spouse A while every
  engine accrued the stored figure, and one unedited Save & Apply, draft autosave or Export Backup stored the $0.
- **What one save did to the example** (as-of date held): spouse A's Traditional balance at retirement fell $90,000 (12 × $2,500 × 3 years);
  lifetime tax in today's dollars $197,987 → $185,192; the 30-year Monte Carlo above $500K went 95.37% → 94.43% (BULL-LEANING) and
  85.13% → 82.63% (BASE).
- **Who was affected.** My Data has written the paycheck breakdown since the first commit, so a plan saved or exported through it in any
  version was never affected: its stored figure was that breakdown's rollup. The plans affected were the example and backups written outside
  My Data. Spouse B's fields, spouse A's Roth and the bonus lump are direct entries and were never affected.

**What changed.**
- **One rule for spouse A's figure,** `effectivePreTaxA(stored, rollup, edited)`. Until the paycheck row is edited in the session (any of the
  three amounts, a typed 0, or the pay frequency) it is the stored figure, cents kept — unless the breakdown's rounded rollup equals the
  stored figure within $0.50, when it is the rollup as before. After an edit it is the rollup, saved rounded as before.
- **Every reader uses it:** *Pre-tax monthly*, *Annual total*, the accrual readout, the *WHERE CONTRIBUTIONS LAND* total, and what Save & Apply,
  the draft and Export Backup write (`contribPreTaxA` and its mirror `monthly401k`). *Per-paycheck total* shows "—" when no breakdown is
  entered.
- **A sentence under the paycheck row** names the stored figure and how to replace it; where a breakdown is present and disagrees, it gives
  both figures.
- **A saved all-zero paycheck row beside a stored figure opens blank** (from the build review). My Data saves a blank row as 0, 0, 0, and a
  typed 0 in a field already reading 0 is not a change; blank, a typed 0 clears the figure as the sentence says.
- **The 402(g) check (DC-2 (a)).** While the stored figure is in use it counts spouse A's Roth and the bonus deferral but no paycheck
  deferral — the stored figure has no employee/employer split — and says so; both warnings work as before.
- **No notice for plans saved earlier (DC-3 (c)).** A $0 written by the old rule cannot be told from a real $0, and nobody using My Data saw a
  non-zero figure that a save then removed: the form showed $0 first.
- **Copy.** Field Manual §13 entry; METHODOLOGY's new section, two sentences that were false since the first published source (no
  employer-match field; a match folded into a pre-tax monthly amount) corrected, and the v6.24 bullet closed; OPERATIONS §C4's save trap
  keeps only the as-of move; MissingFeatures D-58 closed. The four version sites read v6.34.

**What it moved.** On the example, an unedited save is now bit-identical, with the as-of date held, across `retireStartBalances`, Engines B and
C and both seeded Monte Carlo engines (`t97` C-1). Nothing moves for a plan saved through My Data, and the example as it opens is unchanged —
every engine already read the stored figure. MC parity holds with no intended difference.

**Owned.**
- My chat summary before the scope said users "lose a number they entered". It was wrong for the example: nobody typed it.
- The scope's first draft asserted, rather than checked, that pre-v5.10 plans were affected; its review caught it, and history shows the
  breakdown has been written since `f8e21ce`.
- As first built, the 402(g) check still counted the employee share of a breakdown the plan was not using, and the example reopened after a
  save showed 0, 0, 0 beside "no paycheck breakdown is entered … enter 0 to clear it". The build review found both; both are fixed and tested.

**Limitations, stated.**
- A plan saved through My Data before v6.34 keeps what it saved, a $0 included.
- A stored figure within $0.50 of its breakdown's rollup is saved as that rollup, rounded: an unedited save can drop its cents.
- A negative stored figure (possible only in a hand-made backup; the loader does not clamp it) is now shown and kept as loaded, where v6.33
  zeroed it on the first save.
- While the stored figure is in use, the 402(g) check under-counts spouse A's deferral by whatever employee share it contains, and says so.
- The as-of date still moves to today on every save (D-48), and the save still normalises fields the engines read alike on the example.

**Tests.** New suite **`t97_contrib_save.mjs`**, run on both legs; the v6.33 leg pins each defect as a dated
`[KNOWN DEFECT 2026-10-27, D-58 — flips at v6.34]`.
- **§A, the round trip through the real controls:** Export Backup before any save, two unedited saves, the draft autosave and its restore on the
  example; a hand-made backup with $2,500.50 (cents and mirror kept); a single plan.
- **§B, plans with a breakdown:** consistent at three frequencies (unchanged on both legs); a disagreeing one (both figures shown, the stored
  one kept); an amount edit and a frequency-only change (the rollup).
- **§C, the extinction invariant:** the example and a hand-made backup, figures before and after an unedited save, bit-identical.
- **§D, edits and the display sites:** each site; a typed 0; a blank after an edit; the example saved and reopened (a blank row, a typed 0 that
  clears it); an edit of A's Roth leaving the figure alone.
- **§E, the 402(g) line:** the sentence; Roth and a bonus deferral above the limit still warn; a breakdown not in use is not counted until
  edited; a breakdown in use is.
- **§F, one rule:** by AST (the helper, the readers, every `setPaycheckEdited` call in one of the four controls); the helper's cases; four
  plans on which every display site and the saved figure agree.
- **§G, the copy:** Field Manual §13 and METHODOLOGY.
- **Re-gated:** `t9`'s readout check reads the stored figure (and the plan's as-of year, not the clock); `t8`'s mirror pin reads `_preTaxA.save`.
- **Registered:** `v634` by AST across 80 files; `vercensus.cjs v634` now prices the next bump at 266 ladder entries, 184 gated
  expressions and 2 keyed registries. By hand: `t33` PINS, `t93`'s Engine D reference (v633), `t45`/`t47`/`t48`'s
  `KNOWN_VERSIONS`; `runsuite.sh` lists `t97`; the shim exports `effectivePreTaxA`.
- `package_check`'s OPEN allowlist keeps the TY2027 scope until the v6.35 build.
- **Noted, not changed:** `t96`'s §C skip line says the current tag "is the prior leg" when it runs on the current leg. The skip is right
  and the wording is wrong; it is left for v6.35 rather than edited after the packaged run.
- **No census row (OPERATIONS §K1):** the defect was not hidden by the example's data — the example is the plan it struck.

**Counts**, from the full suite run from the packaged copies:
- **10,265 app checks across 96 app suites, 0 failed, 0 DIED**;
- MC parity 10/10 — every fingerprint byte-identical to v6.33 (no intended difference);
- tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12;
- GRAND **10,385**.

Against v6.33, the current-leg changes are:
- `t97`, new: 63.
- `t96`: 83 → 72. Its §C, eleven checks, compares with v6.32's own module, which a v6.33 → v6.34 run does not build, and prints its skip.

Every other current-leg count is unchanged. `domdiff` goes 33 → 32 (v6.33's bounded bracket-panel difference is not in this pair). The v6.33
leg counts 4,264: `t97` there 38, `t96` 72 (less its §C, as on the current leg), and `t93` 95 with its D-5/D-6 skip. The two attribution runs
count 234 and 237. Together 5,530 + 4,264 + 234 + 237 = 10,265.

**Controls.** `qa/tools/controls_v634_contrib.py`, on a copy of the packaged run folder: **22 of 22 as expected** (C0 silent; K1–K21 each firing), every file restored and hash-checked. Each puts one removed defect back:
- `buildPortfolio`, the draft alone or Export Backup alone writing the rollup; the mirror rounded;
- the edit ignored; the frequency, a typed 0 or A's Roth mis-marking the row;
- *Pre-tax monthly*, *Annual total*, *Per-paycheck total*, the readout or the totals line read from the rollup; the both-figures sentence
  missing; a saved zero row reopening as 0, 0, 0;
- the 402(g) sentence missing, the Roth/bonus warning suppressed, the bonus or an unused breakdown mis-counted;
- METHODOLOGY's false sentence back; the Field Manual entry gone.

**The build review.** An agent that had not seen the build was given the scope, the diff, `t97` and its controls. It found **no blocker,
3 should-fix and 8 notes**; every one was checked against the source and taken (scope §7.2): the 402(g) check counting a breakdown not in
use; the 0, 0, 0 row after a save; `t97` F-4 blind to a stray marker; and the notes — two overclaiming sentences, the negative-figure
simplification, a stale comment, the bonus case and three display controls.

**Provenance.** Source `5ca11d612ffda0a870b93580f91b60aa` · built `index.html` `04e87d95a660eb7111bbf6c39afaadaa` (vite 5.4.21, `npm ci`; v6.33 rebuilt byte-identically to `64296d15…`) ·
`smoke_built` 22/22.

## v6.33 — the published tax tables index from their own year (D-67); two bracket drawings read the right table (F-28)

**A modeling release that moves nothing for a plan dated 2026.** Each published table — the federal brackets and deductions, the IRMAA tiers
and surcharges, the Social Security wage base, the ACA applicable percentages — now carries its year, and every engine indexes it from that
year instead of from the date the plan carries. It is the structural half of the 2027 tax-figure refresh. The 2027 figures follow in v6.34,
once the IRS and CMS have published. The scope is `docs/SCOPE_TY2027_REFRESH_V633_V634.md` (repo-only; build record §7). Steve: *"Yes take the
'close by decision' route and fold it into the tax-refresh scope"*; on the decisions, DT-1 to DT-8 all as recommended. **DT-2 was revised at
the build** (below): *"Deflate before 2026"*. Built on v6.32 (source `fe8188a5…`). METHODOLOGY's new section *The tables index from their own
year (v6.33)* is the full account.

**What was wrong (v6.32, measured at the scope and corrected at the build).**
- **The tables were indexed from the plan's as-of year** (MissingFeatures D-67, filed and closed here). Engines A, B and C, `projectBracketsAt`
  (Engine D's bracket column and the Roth ladder) and the Roth tab's IRMAA calendar grew the 2026 figures from the plan's date, at 18 calls to
  five helpers, and grew the IRMAA surcharge with the dollar clock at 3 more sites. For a plan dated 2026 the two bases are the same number,
  so no test saw it — every fixture was dated 2026. From 1 January every plan saved is dated 2027. On the example dated 2027, as the tabs open,
  lifetime tax read **$4,109 high** at $70,000 conversions and $3,306 high at $250,000, and IRMAA read **$600 low** at $250,000 (today's
  dollars). Dated 2025, the reverse.
- **Two drawings of the brackets read the wrong table** (UsabilityFlaws F-28, filed and fixed here). The Taxes tab's bracket-by-bracket panel
  drew the selected year against the 2026 table at the filing status of the plan's last year. On a plan ending with a survivor, every joint
  year was drawn on Single bounds: the example's 2029, $144,646 of taxable income in the 22% bracket, showed about $31K in 24%. The Roth
  tab's BRACKET UTILIZATION bar drew the first ladder year against the 2026 table unindexed, ahead of the "headroom to 24%" beside it.

**What changed.**
- **Year-keyed tables.** Each table is keyed by its year:
  - `FED_TABLES`, the federal family; `TAX_CONSTS` is its 2026 entry.
  - `IRMAA_TABLES`, keyed by premium year.
  - `WAGE_BASE_TABLES`.
  - The ACA applicable-percentage table, keyed by coverage year (DT-3 (a)).

  One rule picks the table for any year. A year reads its own table if one is held. A later year indexes forward from the newest table. A year
  before every held table deflates from the oldest. Each table holds 2026 alone for now.
- **The five helpers lose their base-year parameter.** They are `inflateTaxConst`, `inflateWageBase`, `seniorExtraFor`, `irmaaThresholdFor`
  and `irmaaTierFor`, and each now indexes from the table held for the year it is given. Two new helpers:
  - `irmaaSurchargeFor` grows a surcharge from its table's year.
  - `taxFactsFor(filingSingle, yr)` gives a year's table and its year. Without a year it gives only the statutory figures, so a forgotten
    year turns into NaN rather than quietly reading 2026's figures.
- **The IRMAA top tier's freeze** stays a carve-out. It now indexes from the later of the freeze year and its table's year, so a table
  published for 2028 or later is not indexed again.
- **`TAX_CONSTANTS_YEAR`** is read from `FED_TABLES` (DT-8 (a)). The Events tab's tax notice names each family's year when they differ; the
  staleness strip keys on the federal year.
- **The two bracket drawings** each read their year's own table and filing status (F-28).
- **Copy.**
  - The Taxes tab says the indexed figures are the published ones and grow from their year, whatever date the plan carries.
  - The IRMAA tab's surcharge note now says *"2026's dollars"*.
  - The Field Manual's §6 indexing paragraph and a §13 entry.
  - METHODOLOGY: the new section, plus a note in *One dollar unit…* that the one clock is for dollars, not for published tables.
  - OPERATIONS §I: next year's refresh adds a table entry and bumps nothing by hand.
  - The four version sites read v6.33.

**What it moved, measured at the build.** The example with only its as-of date changed, as the tabs open, in today's dollars:

| Example dated | Tax, $70K | Tax, $250K | IRMAA, $70K | IRMAA, $250K |
|---|---|---|---|---|
| any date in 2026 | unchanged | unchanged | unchanged | unchanged |
| 2025-06-15 | +$4,416 | +$3,440 | $0 | −$645 |
| 2027-01-15 | −$4,109 | −$3,306 | $0 | +$600 |
| 2028-01-15 | −$7,773 | −$6,034 | $0 | +$1,215 |

Nothing moves for a plan dated 2026, already-retired ones included: `t96` §C finds seven such plans bit-identical. MC parity holds with no
intended difference.

**Revised at the build, with Steve.** DT-2 (a) said a year before every held table should use the oldest table *"as it stands, no deflation"*.
It rested on two premises, and the build review found both false. The first was that only a plan dated before 2026 reaches such a year: an
already-retired plan dated 2026, retiring in 2024, has rows in 2024 and 2025. The second was that v6.32 did not deflate there: it did. As first
built, that plan's 2024 standard deduction went from $30,654 to $32,200 and its lifetime tax fell $1,336 (optimistic). Steve, asked:
*"Deflate before 2026."* Every plan dated 2026 now prices to the bit what it did.

**Owned.**
- The scope's measured deltas (§0.3) called Engines B and C without the drawdown series both tabs pass in. As a result its IRMAA direction
  was backwards: dated 2027, v6.32 read IRMAA $600 *low* at $250,000, not $3,082 high. Both the first METHODOLOGY draft and the first Field
  Manual draft carried the wrong figures. The build review found it, every figure above is re-measured from the tabs' own call, and scope
  §0.3 carries a correction note.
- The first `t96` §A could not see a base year brought back with a default value (`baseYr = …`). Five of its own controls would have
  reported MISSED; the review found it before any control ran.
- The first packaged run had three red checks, and both causes were fixed before the run was repeated from scratch:
  - `t95` C-5, on both legs. It compares with v6.31's bundle, which this run folder does not build.
  - `domdiff` TAXES. The bracket panel's intended change was not yet declared for the pair.

**Not changed, by decision:** UsabilityFlaws **F-27** is closed by decision (Steve, 2026-10-26). The example's sample briefing keeps its stress
figures. They are the example household's own requests to an AI, not a description of the model, and changing them would mean also
recognising the old text (the loader's DC-8 check). `t89` A-7 keeps pinning it.

**Limitations, stated.**
- A year before 2026 deflates the 2026 figures, which are not that year's real ones: 2024's real joint standard deduction was $29,200, against
  the deflated $30,654. This is optimistic and small, exactly as v6.32 had it.
- A year after the newest table is a projection, not the published figure.
- The ACA table is held as published and never indexed (as before).
- The 2027 figures are not in this build. The IRS's TY2027 Rev. Proc., the §402(g) notice and CMS's 2027 IRMAA figures are unpublished as of
  this build. SSA's $192,300 wage base and Rev. Proc. 2026-26's ACA table are published and wait for v6.34 (DT-1).
- Two v6.34 obligations are recorded in scope §7:
  - The Verify tab's typed IRMAA expectations must be re-derived.
  - The IRMAA tab's "2026 IRMAA TIERS" heading must be read from the table.

**Tests.** New suite **`t96_table_year.mjs`**, run on both legs. The v6.32 leg pins each defect as a dated `[KNOWN DEFECT 2026-10-26, D-67]`
or `[KNOWN DEFECT 2026-10-27, F-28]`.
- **§A, the source by AST:**
  - No helper takes a base year, defaults included.
  - No call passes an as-of year: 18 on v6.32.
  - No surcharge is grown by the dollar clock: 3 on v6.32.
  - No engine reads an indexed figure from the 2026 table directly: 47 on v6.32.
  - The component reads the 2026 table only for labels.
  - `TAX_CONSTANTS_YEAR` is read from the table, and the ACA table is keyed by year.
- **§B, the extinction invariant.** One household is dated 2025, 2026, 2027 and 2028, with every other input fixed in nominal dollars. It
  gets the same standard deduction, §63(f) extra, ordinary tax, capital-gains tax and AMT, payroll tax, QCD, IRMAA tier, surcharge and
  threshold in Engines A, B and C and `projectBracketsAt` in all four runs. A MAGI placed in the gap between the two tier-1 thresholds is
  billed the same tier every time. On v6.32 each moves.
- **§B2:** the Roth tab's rendered IRMAA calendar is checked against $218,000 × (1+i)^(premium year − 2026).
- **§C, bit-identity:** Engines A–D, the bridge, the Monte Carlo's schedule, both seeded Monte Carlo engines, `projectBracketsAt` 2026–2060,
  the Verify checks and the rendered Roth ladder are byte-identical on seven plans dated 2026, one of them already retired.
- **§D:** Engine B against the statute oracle, with its base year typed as the table's; the deltas above are reproduced (measured).
- **§E:** copy and the Events notice, with a wage-base table one year ahead.
- **§F:** the two drawings.
- **`boundaries.mjs`** gains `asof_table_year`. The example is ON, `t29` B-28; dated 2027 it clears on v6.33, `t29` C-table-1.
- **Re-gated:**
  - `t22` passes the coverage year.
  - `t78` reads `TAX_CONSTANTS_YEAR` from the module.
  - `t95` C-5 prints a skip where the run folder has no v6.31 bundle.
  - `domdiff_withdrawal.mjs` bounds the v632 → v633 pair: the year table is identical and the bracket panel differs.
- **Registered:** `v633` — 443 sites by AST (261 ladder entries, 180 gates, 2 version maps). Done by hand: `t33` PINS (values unchanged),
  `t93`'s Engine D reference and the three `.py` suites.
- The shim exports the table accessors. The federal oracle's base-year parameter is documented as the table's year.
- `package_check`'s OPEN allowlist carries the scope, which is half built, until the v6.34 build marks it FULFILLED (I-2). This is tooling
  that no suite runs, and it was edited after the packaged run.

**Counts**, from the full suite run from the packaged copies:
- **10,133 app checks across 95 app suites, 0 failed, 0 DIED**;
- MC parity 10/10 — every fingerprint byte-identical to v6.32 (no intended difference: the fingerprints are dated 2026);
- tooling: `t21` 64, `domdiff` 33, `sets` 12 + 12;
- GRAND **10,264**.

Against v6.32, the current-leg changes are:
- `t96`, new: 83.
- `t29`: 122 → 124 (B-28, C-table-1).
- `t95`: 163 → 153. Ten of its checks compare with v6.31's own module, which a v6.32 → v6.33 run does not build. A-4, on nine households, is
  skipped silently by its `if (REF)`; C-5, the rendered ladder's identity, now prints its skip.

Every other current-leg count is unchanged. `domdiff` goes 32 → 33 (the panel's bounded difference). The v6.32 leg counts 4,194: `t96` there
40, and `t93` 95 with its D-5/D-6 skip. The two attribution runs count 234 and 237. Together 5,468 + 4,194 + 234 + 237 = 10,133.

**Controls.** `qa/tools/controls_v633_table_year.py`, on a copy of the packaged run folder: **22 of 22 as expected** (C0 silent; C1–C20 and C9b each firing), every file restored and hash-checked. Each puts one removed defect
back:
- a base year on each of the five helpers, with an as-of argument at one site in Engine A, B or C, `projectBracketsAt`, the Roth tab, an
  `irmaaTierFor` caller and the wage base;
- a surcharge grown by the dollar clock;
- the top tier's freeze removed (`t96` and `t44`), and the top tier indexed from 2027 whatever its table;
- the no-deflation clamp;
- `TAX_CONSTANTS_YEAR` typed;
- the Taxes sentence, METHODOLOGY's heading, the Events notice, the ACA table fixed at 2026;
- the two drawings;
- the census row, via `t29`.

**The build review.** An agent that had not seen the build was given the scope, the diff, the new suite and its controls. It found **2
blockers, 4 should-fix and notes**, and every one was checked and taken (scope §7.3):
- the DT-2 premise (above);
- `t96` A-1 blind to a defaulted base year;
- the measured figures taken without the tabs' series;
- the Roth tab's bracket bar (now part of F-28);
- the IRMAA tab's surcharge note;
- the coverage gaps: a `seniorExtraFor` control and the tolerance wording. Engine A's LTCG and AMT and Engine C's QCD are covered by §A and
  §C only, and the suite header says so.
- Its v6.34 notes are recorded in scope §7.4. One of them is taken now: the top tier's freeze is v6.34-ready.

**Provenance.** Source `5fd4f025c3aacda999989ce3395b73ee` · built `index.html` `64296d15860bd5756ab5e3376d5c57d2` (vite 5.4.21, `npm ci`; v6.32 rebuilt byte-identically to `2cdbfc54…`) ·
`smoke_built` 22/22.

## v6.32 — QCDs after a death (D-61); the Stress, Social Security, Roth, Events and Backtest tabs say what the model does (F-26)

**A modeling release, with a presentation pass.** From the year of the first death only the survivor may make a QCD, and five tabs now state
what the model computes for the plan. The scope is `docs/SCOPE_F26_D61_V632.md` (repo-only, fulfilled; build record §7). Steve: *"I agree,
write the scope for v6.32 (F-26 plus D-61)"*; on the decisions, *"all as recommended"* — DF-1 to DF-8, all (a). Built on v6.31 (source
`d729d028…`). METHODOLOGY's new section *QCDs after a death (v6.32)* is the full account of the modeling change.

**What was wrong (v6.31, measured at the scope).**
- **A survivor could give on the deceased's age** (MissingFeatures D-61). Engine B (the Taxes tab and the Monte Carlo's tax) tested the
  older of the two ages in widowed years and counted both spouses in the death year; Engine C (the IRMAA tab) counted both spouses for the
  whole horizon — two caps for one survivor. Optimistic, and invisible on the example (QCD $0, survivor 78 at the first death) and to every
  existing suite.
- **The Stress tab's cards described a different model** (UsabilityFlaws F-26): *"Combined shock: $300K–$600K over 4–10 years"* for two
  one-time charges; *"20+ years alone"* where the example gives 19; *"Survivor SS benefit = A's FRA + DRCs"* and an income line on spouse A's
  benefit, where the engine pays the larger of the two (with the benefits swapped the card showed $1,300 against the engine's $3,300); spouse
  B named on single plans; *"Tech −40%"* and *"6-8% infl"* in the headers (the regimes are −35% / −40% and 6.5%); F-15b's *"Success
  (>$1,500K)"*.
- **The Social Security tab's survivor grid** showed spouse A's benefit alone (found by the scope's review).
- **The Roth tab's ladder started at the target year** whatever year was selected, while the strategy table beside it started at the
  selected one; Ask AI was told the target year's window.
- **The Events tab printed Nov 1 – Jan 15 for every coverage year**; **the Backtest** called 1966 *"generally considered the worst real start
  year in US history"*, and its own "worst" card kept the earliest depleting start rather than the one that ran out soonest; **the README**
  carried eleven stale claims (*"no data leaves your machine"*, *"562 checks"*, *"every statutory constant"*, …).

**What changed.**
- **QCDs** (DF-7): from the year of the first projected death both engines count one person, the survivor, on the survivor's own age, with
  one cap. Married years before the death and single plans are unchanged. The Taxes and IRMAA tabs, the Field Manual and METHODOLOGY say so.
- **The Stress tab** (DF-1, DF-2): one helper, `stressPlanFacts`, computes what the cards state from the rules the Monte Carlo applies. The
  LTC card gives each one-time charge's year and age (or why there is none — dead by then, before retirement, after the run), the $150K–$300K
  range in today's dollars grown with inflation, and the gap between them; the marathon card says whose care years fall after the first death;
  the early-death half computes the years alone, names the survivor (spouse A when B's plan-to year comes first; spouse B alone from the start
  when A is already past 70), prints the survivor's Social Security as the larger benefit with the pension and income streams, notes the
  trust-fund cut, and says the run includes the care charges; a single plan's cards name one person and the early-death case ends the run at
  that death. Headers from `SCENARIOS` and the household; *"Success (>$1.5M)"*. The LTC ages and marathon years are named constants the engine
  and the cards share (same values).
- **The Social Security tab** (DF-8): each survivor cell is the larger of A's benefit at that claim age and B's own.
- **The Roth tab** (DF-3): the ladder, its heading, total, bracket card and RMD cards start at the selected year; at the year the app opens on
  they are byte-identical to v6.31's. A selected year past the conversion window says *"no conversion years"*. Ask AI's context names the
  selected year's window.
- **The Events tab** (DF-5): the ACA dates print only for 2027 coverage, the year checked (HealthCare.gov, read 2026-10-25); a later year
  points to HealthCare.gov or the state's marketplace.
- **The Backtest** (DF-4): "worst" is the start that runs out soonest, or if none does the lowest real end balance; the header names the
  plan's own worst; the labels drop *"worst US start"*, *"best case"* and *"(the stress case)"*.
- **The README** (DF-6): every stale claim rewritten against the source; no typed check count; `qa/` and `docs/` listed; `npm ci`.
- **Field Manual:** the Taxes, Stress, Backtest and Roth entries, the LTC distribution note, the honest-limits QCD line and §13. The four
  version sites read v6.32.

**What it moved — measured at the build** (Engine B, lifetime tax in today's dollars, $70,000 conversions; the example's holdings with the
dates changed):

| Household | QCD years that change | Lifetime tax (today's $) |
|---|---|---|
| The example, QCD $20,000 or $150,000 | none | unchanged |
| A 1958 dies at 76 (2034), B 1966; QCD $20,000 | 2034–2036 | $174,260 → $182,314 |
| A 1955 dies at 75 (2030), B 1962; QCD $30,000 | 2030–2032 | $151,628 → $166,734 |
| A 1955 dies at 72 (2027), B 1966; QCD $20,000 | 2029–2036 | $206,430 → $231,658 |
| B 1954 dies at 74 (2028), A 1964; QCD $25,000 | 2029–2034 | $179,772 → $206,024 |

Every change is upward (conservative). The example as it opens moves nowhere; MC parity's fingerprints are v6.31's.

**Found at the build, and fixed.** The Roth tab's RMD cards read an empty ladder (a selected year past the window) as a $0 balance — a 100%
"reduction"; and, found by the build review, they read the ladder's *last* row whenever a person's first RMD came before the ladder's first row
(a selected year after that person's own window — reachable at +1 YEAR; the same pattern existed at v6.31 for a target year past spouse A's
window, which this fix also corrects). Both now carry the seed forward.

**Owned.** Two registrations were missed until the first packaged run: `runsuite.sh` did not list `t95` (the suite ran, but outside the
runner's tally), and `t93`'s Engine D boundary reference had no v6.32 entry (it printed its skip on the current leg too); both were added,
the packaged run was restarted from scratch, and the counts below are from that run. The first draft edited the RMD card expressions, which `t1` STRUCT S-8 pins by exact text, and S-8 went red in the full run; the fix
moved into `balAt`/`annAt`, and S-8's pins hold unchanged. The build review caught five more: a charge one quarter past the run (from an April
as-of date — the example's) explained as *"before the plan starts"*; the survivor sentence printed when no one is alone; the Field Manual's LTC
distribution note keeping *"one Social Security check already gone"*; the README overclaiming what the Verify tab catches; and the scope's
status line. All fixed before the packaged run.

**Filed, not fixed:** UsabilityFlaws **F-27** — the example's sample briefing repeats the Stress tab's old figures; v6.26's decision DC-3 and
`t89` A-7 keep it byte-identical, so changing it is your call. **Closed:** MissingFeatures **D-61**; UsabilityFlaws **F-26** and **F-15b**.

**Limitations, stated.** The death year counts the survivor alone (a QCD the deceased made before dying is not counted — conservative); 70½
is still modelled as the year of 71. The Stress tab's figures beside the cards are unchanged (the model is unchanged — only the copy says what
it does); the LTC ages and costs and the marathon's 2 and 4 years stay fixed. The ACA dates need the yearly refresh to print the next year's.
IRS Pub. 590-B could not be fetched from the session; the QCD rule rests on the statute's age condition, CRS IF11377 and an IRS news release.

**Tests.** New suite **`t95_f26_d61.mjs`**, both legs; the v6.31 leg pins each defect as a dated `[KNOWN DEFECT 2026-10-25, D-61]` /
`[…, F-26]`. §A D-61 on nine households (the four above, the example, one where the QCD exceeds one cap after the death, a tie, two single
plans): every year's QCD in Engines B and C against a head-count made in the suite from the dates of birth and plan-to ages; **the extinction
invariant** — the two engines agree every year; years before the first death and single plans v6.31's to the cent; a hand pin; the four
lifetime figures; the source by AST. §S `stressPlanFacts` against the Monte Carlo's quarter calendar re-derived in the suite, on eight plans
(two with a May as-of date). §B the typed Stress claims extinct by AST, and the tab rendered on six plans (the example, single, benefits
swapped, A past 70, B first, a tie). §B2 the survivor grid against SSA's reduction and credit rates typed in the suite. §C the Roth ladder at
±1 (heading, year count, the RMD card at the selected year, Ask AI's context), a past-window plan, the review's per-person case, and
byte-identity at the target year in two child processes. §D the Backtest on three plans. §E ACA dates at seven fixed clocks. §F the README.
§G the copy. **What §3 of the scope promised and the suite does not do:** an independent ladder recursion at ±1 (the RMD card is re-derived
with the app's own seed helpers; no ladder row is checked at ±1), and §D's soonest-start check is against the tab's named-year table (the sweep
is component-inline).
- **`boundaries.mjs`** gains `qcd_survivor` and `survivor_benefit_b` (OPERATIONS §K1): both ON for the example — the reasons D-61 and the
  survivor-check sentence were invisible on it (`t29` B-26, B-27); fixtures clear each (`t29` C-d61-1 to C-d61-3).
- **Re-gated:** `t1` STRUCT S-5 (the ladder's span, seed and carry factor now read `retireYear`); `t8` STEP-1 (the two seeds share the
  selected year). `v632` registered (438 sites by AST; `t1` and `t4` value maps, `t33` PINS (values unchanged) and the three `.py` suites by
  hand). `mk_runfolder.sh` copies `README.md` into the run folder (`t95` §F reads it). The shim exports `stressPlanFacts`.

**Counts**, from the full suite run from the packaged copies:
- **9,912 app checks across 94 app suites, 0 failed, 0 DIED**;
- MC parity 10/10 — every fingerprint byte-identical to v6.31 (no intended difference: the fingerprints run with QCD $0 at the target year);
- tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12;
- GRAND **10,042**.

Against v6.31, the current-leg changes are `t95`, new (163), and `t29` 115 → 122 (A-3's two rows, B-26, B-27, C-d61-1 to C-d61-3). Every
other current-leg count is unchanged, the re-gated `t1` (182) and `t8` (42) included. The v6.31 leg counts 4,048 (`t95` there 49; `t93` there
prints its D-5/D-6 skip — 95 against 97 on v6.32); the two attribution runs count 234 and 237. Together 5,393 + 4,048 + 234 + 237 = 9,912.

Controls: `qa/tools/controls_v632_f26_d61.py` on a copy of the packaged run folder — **29 of 29 as expected** (C0 silent, C1–C28 each
firing), every file restored and hash-checked. In the full pass C7's target was stale (the review's whole-year edit had changed its line) and
it reported itself INVALID rather than passing; its target was corrected and C7 re-run alone, firing. Each control puts one removed defect
back: Engine B's or Engine C's v6.31 eligibility, the death year counted twice, the older age for the survivor's; *"Combined shock"*, *"20+
years alone"*, *"Tech −40%"*; the survivor check on A's benefit; the years alone without the B-first branch; single plans worded for a
couple; the survivor sentence with no one alone; "after the run" by calendar year; the SS grid on A's benefit; the ladder, the RMD cards or
Ask AI on the target year; the RMD cards reading the last row; the Backtest's strict-< tie-break and its typed sentence; ACA dates for every
year; three README claims; the Taxes tab's survivor clause; the Field Manual's single-plan sentence; METHODOLOGY's heading; and the census
row (through `t29`).

**The build review** (an agent that had not seen the build, given the scope, the diff, the new suite and its controls) found **no blocker, 7
should-fix and notes**; every one was checked and taken (scope §7): the four copy and arithmetic items under *Owned*, the per-person RMD case
under *Found at the build*, the tests' shortfall against §3 (now stated above), and the scope's status. Its notes: an early death after the
run's end now says the run never reaches it; METHODOLOGY names what was read for the law.

**Provenance.** Source `fe8188a567035ce5a00fda1f201cecd5` · built `index.html` `2cdbfc5479c0d7ff7f0d1a66a70827af` (vite 5.4.21, `npm ci`;
v6.31 rebuilt byte-identically to `7a52c128…`) · `smoke_built` 22/22.

## v6.31 — the Monte Carlo pays IRMAA (D-51); Ask AI asks Claude Opus 4.8 at medium effort (AI-6)

**A modeling release, with an Ask AI change.** The Monte Carlo and What Breaks now charge Medicare's income-related surcharges (IRMAA), and
Ask AI asks a different model. The scope is `docs/SCOPE_D51_AI6_V631.md` (repo-only, fulfilled; build record §7). Steve: *"D-51 and AI-6"*;
on the model, *"Opus 4.8 in medium effort"*; on the scope, *"all as recommended"* — DS-1 to DS-5, AI-1, AI-3 and AI-4, all (a). Built on
v6.30 (source `f2d3f578…`). METHODOLOGY's new section *The Monte Carlo pays IRMAA (v6.31)* is the full account.

**What was wrong (v6.30, measured at the scope).**
- **No simulation paid IRMAA.** The yearly schedule both Monte Carlo engines pay was the Taxes tab's income tax alone; the surcharges the
  IRMAA tab projects were charged nowhere (MissingFeatures D-51, disclosed since v6.20). On the example at a $250,000 slider that is
  $24,180 in today's dollars over six premium years. The example as it opens crosses no tier, which is why the gap could not be seen on it.
- **What Breaks had the same gap**, found at the scope: its tax estimate took Engine A's lifetime tax, which Engine A keeps apart from its
  own IRMAA figure.
- **The IRMAA tab said something false.** It told a new retiree that the first two premium years — set by working-year income — *"err high"*
  because the model charges every surcharge in full. No engine projects working-year income, so those years carry no surcharge at all
  (filed as **D-65**). The Field Manual's IRMAA entry already said they are not projected.
- **Ask AI asked Claude Sonnet 4.6** (ARCHITECTUREIssues E-30 (c), Steve's decision, open since v6.02).

**What changed.**
- **The schedule adds Engine C's surcharges in their premium years** (DS-1): a surcharge set by year *y*'s income is charged in *y* + 2, in
  today's dollars, beside that year's income tax, and grown with each path's inflation like the tax. Nothing before retirement; a premium
  year after the plan's last year is not charged; the tail a survivor pays past the horizon repeats the last year's tax and surcharge (DS-2).
  The schedule keeps its two parts (`taxByYr`, `irmaaByYr`) beside the total.
- **What Breaks adds Engine A's IRMAA** (DS-3) to its average annual tax.
- **The Income tab's card** keeps the first year's income tax and adds a line: the first surcharge year, its amount and how many years within
  the plan (DS-4). The Monte Carlo, Backtest and What Breaks tabs, the IRMAA tab and the Field Manual say what the simulation now pays, and
  that the first two premium years are not charged anywhere (DS-5).
- **Ask AI** (AI-1 to AI-4): every Anthropic route — claude.ai and a self-hosted key — asks `claude-opus-4-8` with `output_config.effort`
  `"medium"` (Opus 4.8's default is high) and no thinking field; text is read only from text blocks; a reply the model refuses shows
  *"The model declined to answer this question. Rephrasing it as a question about your plan's figures may help."*, and the declined question
  and any text are left out of the conversation memory (Anthropic: after a refusal the turn must be removed or rephrased, or the model keeps
  refusing); the timeout rises from 120 to 180 seconds on every route; the 4,096-token limit stays. One constant each (`AI_MODEL`,
  `AI_EFFORT`, `AI_TIMEOUT_MS`, `AI_REFUSAL_NOTICE`).
- **The Field Manual's cost note is restated** for Opus 4.8: $5 / $25 per million tokens; its tokenizer counts up to about a third more tokens
  for the same text, so the request sizes are 900–2,300 tokens for an entered plan and about 7,000 for the example (the old sizes had been
  derived at four characters a token — UsabilityFlaws F-26's item); a first question about 3 to 10 cents, a full-length answer about 11 to
  14; a long conversation adds at most about 12 cents a question; $5 of credit roughly fifty to one hundred seventy first questions. Computed
  from published prices, not measured against a bill. An answer of 4,096 tokens is now about 2,300 words, and the Field Manual says so.
- **Copy:** the sentences the scope's census listed are replaced; `t94` holds 17 of the old phrases extinct by AST over every string. The
  Field Manual's Monte Carlo, What Breaks, IRMAA and Ask AI entries, its cost note, troubleshooting row and glossary, and §13 say it. The
  Field Manual warns that an expense row for the IRMAA part of a Medicare premium would now be charged twice. The four version sites read v6.31.

**What it moved — measured at the build** (30-year Monte Carlo, 3,000 paths, seeded, with and without the surcharges on the same paths):

| Household | Surcharges paid, today's $ | BULL-LEANING above $800K | median | BASE above $500K | median |
|---|---|---|---|---|---|
| The example, $70,000 (as it opens) | $0 | 91.27% → 91.27% | $1,963K → $1,963K | 80.50% → 80.50% | $1,188K → $1,188K |
| The example, $250,000 | $24,180 (6 years) | 85.87% → 84.77% | $1,675K → $1,619K | 75.13% → 74.03% | $1,038K → $983K |
| The example made single, $70,000 | $12,080 (9 years) | 90.87% → 90.87% | $1,523K → $1,496K | 91.53% → 91.53% | $1,206K → $1,188K |

The example as it opens is unchanged everywhere (its figures are byte-identical to v6.30's; `t2`'s parity fingerprint holds). The 6-year
headline takes no seed and is not quoted.

**Found at the build, and disclosed.**
- **Engines A and C disagree on IRMAA** on three of five test households (filed **D-66**): the single example under BASE, Engine A $10,930
  against Engine C's $12,080; New York with every balance ×3, $50,270 against $32,340 inside the horizon; the example at a $0 slider under
  BULL-LEANING, $8,050 against $0. Equal on the example at $70,000 and $250,000. What Breaks reads Engine A and the Monte Carlo Engine C
  (DS-3 (a)), so they can carry different surcharges — at most about $720 a year in What Breaks' average on these households. What Breaks'
  line and the Field Manual say so.
- **The scope kept "about 3,000 words (4,096 tokens)" as true;** on Opus 4.8's tokenizer it is about 2,300 (corrected).
- **`t93` could not run** in a v6.30 → v6.31 run folder (it imported the v6.29 module); its Engine D boundary check now uses v6.30's module on
  the v6.31 leg and prints a skip on the prior leg.

**Owned.** The scope's conversation-growth figure (*"15–25 ¢"* from *"30,000–50,000"* extra input tokens) assumed questions as long as
answers; the memory is about six questions and six answers, so the honest bound is about 12 cents — found by the build review, corrected in
the copy and the scope. The credit sentence was first written *"fifty to one hundred fifty"* against arithmetic giving 51 to 169 — caught by
`t94`'s own check before the suite ran clean. A first expected list for control C2 named a check that cannot see a wrong year (corrected; the
test was right).

**Filed, not fixed:** MissingFeatures **D-65** (the first two premium years) and **D-66** (Engines A and C disagree). **Closed:**
MissingFeatures **D-51**; ARCHITECTUREIssues **E-30 (c)**; UsabilityFlaws **F-26**'s token-count item.

**Limitations, stated.** The surcharges do not follow the path (one schedule, like the tax); the first two premium years are uncharged
(D-65, optimistic where working income was above a tier); premiums dated after the horizon are not charged; the surcharge is the 2026
table grown with the plan's inflation; the two engines' IRMAA differ on some plans (D-66). Ask AI's cost, speed and answer quality on Opus
4.8 are computed or assumed, not measured: no live model is called by the suite. Medium effort was Steve's choice; Anthropic's guidance for
Opus 4.8 starts quality-sensitive work at high, and no quality comparison was run.

**Tests.** New suite **`t94_mc_irmaa_ai.mjs`**, both legs; the v6.30 leg pins each defect as a dated `[KNOWN DEFECT 2026-10-24, D-51]` /
`[…, AI-6]`. §A the schedule's parts against Engines B and C exactly on five households, the edges, the tail and D-65; §B both Monte Carlo
engines' planned paths move by the compounded surcharges and nothing else, with a hand pin of the example's first premium quarter at
$250,000 ($1,669.23 and $3,368.68, from $2,880 × 2 people, 2.74% and 4.5%, in exact decimal); §C **the extinction invariant** — with the
surcharge table at zero every schedule is v6.30's to the cent, restored it differs exactly in the surcharge years; §D What Breaks' rendered
estimate and its disclosure, Engine A beside Engine C; §E the request by AST; §F a recording fetch on all three routes — model, effort, no
thinking, the thinking block hidden, the cut-off and refusal notices, the declined exchange left out of the next request, the 180-second
timeout; §G the rendered tabs, the extinct phrases, the cost note from prices typed in the suite, the Field Manual and METHODOLOGY.
- **`boundaries.mjs`** gains `irmaa_in_mc` (OPERATIONS §K1): ON when the schedule carries no surcharge — the example is ON, the reason D-51
  was invisible on it (`t29` B-25); the example filed single clears on v6.31 (`t29` C-irmaa-1).
- **Re-gated:** `t66` E-1, E-7, E-15–E-18; `t83` A-1 (the tax part, the total and the tail), I-5–I-8, I-10; `t89` E-6, E-7; `t93` H-7 and
  its boundary reference. v631 registered (79 files by AST; `t33` PINS, values unchanged; the three `.py` suites by hand).

**Counts**, from the full suite run from the packaged copies:
- **9,640 app checks across 93 app suites, 0 failed, 0 DIED**;
- MC parity 10/10 — every fingerprint byte-identical to v6.30 (the example pays no IRMAA at its opening slider, and the Ask AI change
  touches no engine);
- tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12;
- GRAND **9,770**.

Against v6.30, the current-leg changes are `t94`, new (99); `t29` 112 → 115 (A-3, B-25, C-irmaa-1); `t22` 85 → 88 (it runs on the prior tag,
now v6.30, whose pins it gates). Every other current-leg count is unchanged, the re-gated suites included. The v6.30 leg counts 3,946 (`t93`
there prints its D-5/D-6 skip — 95 against 97); the two attribution runs count 234 and 237. Together 5,223 + 3,946 + 234 + 237 = 9,640.
`domdiff` 40 → 32: its v6.29 → v6.30 arm does not apply to this pair.

Controls: `qa/tools/controls_v631_mc_irmaa_ai.py` on a copy of that packaged run folder — **22 of 22 as expected** (C0 silent, C1–C21 each
firing), every file restored and hash-checked. Each puts one removed defect back: the surcharge dropped from the total, charged in the MAGI
year, not restated in today's dollars, kept past the horizon, left out of the tail; What Breaks without Engine A's IRMAA, or without its
disclosure; the old model string, effort removed, a thinking field sent, a refusal read as no response, a declined exchange or question
re-sent, a thinking block shown, the 120-second timeout; the Income card's IRMAA line, the IRMAA tab's false sentence, the Field Manual's
sentence, the old cost figures, METHODOLOGY's heading.

**The build review** (an agent that had not seen the build, given the sources, the diff, the scope, the new suite, its controls, the
re-gates and METHODOLOGY) found **no blocker, 4 should-fix and 5 notes**; each was taken or answered (scope §7). The should-fix items: the
refused question stayed in the memory (now left out, as Anthropic requires — *Steve: one step past AI-4's wording; say if you want the
refused text kept*); the conversation-growth arithmetic (above); D-66 disclosed only in METHODOLOGY (now on What Breaks' line and in the
Field Manual); `t83` A-1's re-gate checked the tax part only (it now checks the total and the tail). The notes: METHODOLOGY's SSA-44
paragraph corrected for D-65; the scope's "charged before retirement" control recorded as inexpressible; the IRMAA expense-row warning; the
Income card's *"within the plan"*; a source comment's arithmetic.

**After the upload:** ask Ask AI one question in claude.ai, to confirm the platform accepts `claude-opus-4-8` with effort set — the suite
cannot call a live model.

**Provenance.** Source `d729d028d26f4c5b73996099dae4fd2f` · built `index.html` `7a52c128fa0c77029a63114f4db320f8` (vite 5.4.21, `npm ci`;
v6.30 rebuilt byte-identically to `3d013b09…`) · `smoke_built` 22/22.

## v6.30 — one dollar unit and one inflation clock for the tax engines (D-60)

**A modeling release.** Every tax engine changes how it states and projects dollars, so the Taxes, IRMAA, Roth and Withdrawal tabs, the
Monte Carlo and What Breaks all move. The scope is `docs/SCOPE_D60_DOLLAR_UNITS_V630.md` (repo-only, fulfilled; build record §7). Steve,
*"D-60"*; on the scope, *"All as recommended"* — DU-1 to DU-9, all (a). Built on v6.29 (source `2b1c24f1…`). METHODOLOGY's new section
*One dollar unit and one inflation clock for the tax engines (v6.30)* is the full account.

**What was wrong (v6.29, measured at the scope).**
- **Mixed units.** Engines A (Roth), B (Taxes) and C (IRMAA) held Social Security, the pension, income streams and dividends flat in today's
  dollars and took Engine D's draw deflated to today's dollars, while their RMDs came off balances growing in nominal dollars, realized gains
  arrived undeflated, and brackets and IRMAA tiers grew 2% a year. A Taxes-tab row was in neither today's dollars nor its own year's.
  Holding Social Security flat while §86's thresholds — which the law never indexes — stood still in effect indexed those thresholds at full
  inflation: optimistic exactly where §86 binds.
- **Two clocks.** The Monte Carlo and the thresholds priced from the as-of date; Engine D (the Withdrawal tab), the bridge's deflator and
  What Breaks from the retirement year. On Engine D a fixed pension was worth more than it pays, its balances could not see the years
  before retirement, and a taxable account's pre-retirement inflation gain was never taxed.
- **One rate for two indexes.** A fixed 2% stood in for both C-CPI-U (the brackets' index in law) and CPI-U (IRMAA's and the poverty line's),
  declared twice (ARCHITECTUREIssues E-9).

**Owned — v6.29 measured its own finding partially.** v6.29's description of D-60 (its scope, METHODOLOGY, the Taxes tab, the Field Manual's
inflation map, MissingFeatures) quoted a units-consistent schedule that grew **only Social Security**. With every unit fixed (same 2% index,
same clock), the shipped rows read as each year's dollars ran low by **$97,925** ($0 slider) and **$72,837** ($70,000), not $70,823 and
$40,664; read as today's dollars high by $16,878 and $891, not $34,510 and $24,562; and at $70,000 the Monte Carlo's charge was **not**
measurably pessimistic (95.43% → 95.40%), where the app said 0.6–0.8 points. Every sentence quoting those figures is gone; METHODOLOGY keeps
a dated paragraph with the corrected ones.

**What changed (DU-1 to DU-9).**
- **One clock** (DU-1): every engine prices from the as-of year. Spending, Social Security and COLA'd streams grow from today; a pension, a
  stream without COLA, the conversion slider, the example's built-in part-time work (DU-9) and a QCD are the dollars paid that year.
- **One unit:** Engines A–D compute each year in that year's own dollars; the bridge (`withdrawalPlanSeries`) passes Engine D's draw and gain
  through unchanged.
- **Balances** (DU-7): today's holdings reach retirement at the plan's inflation in every engine — no real growth — with **cost basis left
  nominal**, so the inflation a taxable holding gains before retirement is a realized gain when sold, and **the planned-contribution accrual
  at face value** (the v5.10 rule), through one helper, `carryStartBalances`.
- **Rates by statute** (DU-3), from one place and no literal: the bracket family (brackets, standard deduction and its age-65 extra, LTCG
  breakpoints, AMT figures, the QCD limit) at the plan's inflation less 0.25 point (`chainedCpiRate`, C-CPI-U — §1(f)(3), cited by §63(c)(4),
  §1(j)(5)(C), §55(d)(4)(B), §408(d)(8)(G)); IRMAA tiers and the poverty line at the plan's inflation (`cpiuRate`, CPI-U — 42 U.S.C.
  §1395r(i)(5)(A), §9902(2)); the Social Security wage base at the plan's inflation (`inflateWageBase`; the law uses the wage index, §430(b) —
  slightly optimistic, disclosed). §86, NIIT, Additional Medicare and the OBBBA deduction stay fixed, as in law; state figures stay as each
  statute states them (DU-4 — Georgia's exclusion is a fixed $65,000). `TAX_INDEX_RATE`, `IRMAA_INDEX_RATE` and `ACA_CONSTS.fplInflProxy`
  are gone. Each U.S.C. citation was read on uscode.house.gov or Cornell LII at the build.
- **IRMAA surcharges** grow with the plan's inflation to their premium year (DU-5). Projected tiers stay unrounded (DU-6, C-13).
- **Displays** (DU-2): the Withdrawal, Taxes and IRMAA tabs' and the Roth ladder's rows are each year's own dollars and say so; every
  lifetime total also shows today's dollars (the Taxes tab's cards, the IRMAA total, the Withdrawal tab's *Total withdrawn* and *Roth
  converted*, the ladder's *Total conversion* and *Total tax cost*); the Roth tab's strategy table is in today's dollars and says so. My
  Data's pension field, the conversion slider and the QCD modeler say what kind of dollars they hold. The Verify tab's IRMAA checks compute their expected values from the scenario table and the statute rate written out.
- **The Monte Carlo** (`mcIncomeTaxSchedule`) is handed each year's tax in today's dollars (`totalTaxToday`) and grows it with each path's
  inflation as before; **What Breaks** reads Engine A's tax in today's dollars and values a fixed pension at its real worth at retirement
  (and, in its last-year draw-rate line, at its real worth in that year).
- **Copy:** the sentences the scope's copy census listed (§2.5) — the mixed units, the 2% proxy, v6.29's both-readings text — are replaced
  with what the code does; `t93` §J holds eleven of the old phrases extinct and five new ones present, by AST over every string. The Field
  Manual's inflation map and §13 say it. The four version sites read v6.30.

**What it moved — measured at the build** (v6.29 against v6.30, module-level; Monte Carlo 30 years, 3,000 paths, the same seeds within each
row). After the build review's accrual fix (below); before it the build reproduced the scope's prototype to within $2 on all six households.

| Example household | Taxes tab, lifetime | Monte Carlo 30 yr, > $500K | Engine D end, today's $ |
|---|---|---|---|
| BULL-LEANING (default), $70,000 slider | $213,670 → **$201,181** today's $ ($272,791 each year's) | 95.43% → 95.60% | −0.87% |
| BULL-LEANING, $0 | $212,552 → **$185,807** ($294,215) | 95.00% → 95.63% | −0.91% |
| BASE, $70,000 | $216,230 → **$201,203** ($280,629) | 85.73% → 86.47% | −1.53% |
| BASE, $0 | $213,779 → **$180,578** ($296,084) | 84.67% → 86.63% | −1.50% |

Lifetime tax in today's dollars **fell** on the example, the scaled Georgia and New York households, the single filer and (by $1,702) a late
retiree, and **rose** for a modest Ohio couple with a pension and a COLA rental ($161,018 → $175,551, whose 30-year success fell 79.33% →
78.23%). IRMAA rose where it applies (single filer $9,780 → $12,080 in today's dollars; New York ×3 $41,580 → $43,880). Engine D's end balance
fell on every household (−0.09% to −3.14%), most for the household furthest from retirement. The 6-year headline moved within its run-to-run
noise: that run takes no seed, and repeated runs of one build differ by about ±0.2 point. The direction depends on the
household; METHODOLOGY says why.

**Found by the build review, fixed — the planned-contribution accrual was carried with the holdings.** The first build multiplied each
engine's opening balances (`retireStartBalances`, which includes the accrual) by the carry factor, so a plan's future contributions were
also inflated to retirement — against DU-7 (a) (*"keeps the v5.10 rule for accrued contributions"*) and against the METHODOLOGY text drafted
for this release. The scope's prototype did the same, so its figures and every oracle built from them agreed, and the suite could not see it.
On a plan retiring twelve years out it overstated the opening Traditional balance by $143,808 in 2038's dollars, and it turned that plan's
lifetime tax from falling ($235,040) to rising ($251,374). Fixed to the decision as written — one helper, `carryStartBalances`, carries the
holdings and adds the accrual at face, re-taking the annuity and employer shares; the oracles corrected (`units_v630.mjs` `carryHold`, `t23`,
`t24`, `t25`, `t26`, `t28`, `t70`, `sim_ledger`); `t93` §O, H-10, control U11. *Steve: this follows DU-7 (a) as worded; if you meant the
accrual to be carried too, that is a one-line change and a re-decision.*

**Found at the build, fixed.**
- **The wage base was indexed at the chained (bracket) rate** — the first implementation sent it through `inflateTaxConst`, against DU-3 (a).
  The payroll-tax suites' law oracles (`t77`, `t79`) caught it; it now has its own helper, `inflateWageBase`, at CPI-U; `t93` A-4b and
  control U8 keep it there. The Field Manual says the modeled cap runs slightly low.
- **`t92`'s rental fixture was never taxed.** Its expense rows used field names the app does not read and its stream's tax type `"taxable"`
  matched neither value the engines test, so the rent counted as income but was never taxed. Fixed (`cat`/`start`/`end`/`freq`, tax
  `"ordinary"`); the comment owns it.
- **The build's own census of the scope's §3 found tests missing** — the Monte Carlo against Engine B within a computed compounding gap,
  statute oracles for the NIIT's unindexed threshold and the IRMAA tiers, What Breaks' rendered estimate. Added to `t93` (§M, §N, §W) with
  controls U9 and U10. The build review then showed by mutation that Engine C's streams and Engine A's Social Security could be held flat
  without `t93` noticing: added D-7 (Engine C's MAGI equals Engine B's every year), F-5/F-6 (Engine A through a new read-only per-year seam,
  `incomeByYr`), I-2 (Engine A's opening taxable balance carried, its basis not), H-11 (no unindexed figure reaches an inflator; control U12),
  and a tighter M-2.
- **Smaller, from the review:** Engine A's dividend base subtracted today's HSA from a carried balance (now carried too); the Field Manual's
  Withdrawal section still said spending was *"inflated from the retirement year"* and its FAQ that every stream is in today's dollars
  (corrected); the Roth rules box and the comparator stated units differently (made consistent); What Breaks' last-year draw-rate line
  priced the fixed pension at its retirement-year worth (optimistic; now that year's); a stale Verify label and comment.

**Filed, not fixed:** MissingFeatures **D-64** — Engine D's balances do not carry the contribution accrual its Traditional share counts (on
a plan retiring twelve years out the shares sum to 1.274); What Breaks starts from the same balance. **Closed:** MissingFeatures **D-60**;
ARCHITECTUREIssues **E-9**. **Narrowed:** E-22 (the four indexation lambdas delegate to one helper). **Noted:** E-23 (`fplInflProxy` gone).
FlawsToFix **C-13**'s reason re-worded (the proxy it cited is gone; still open).

**Limitations, stated.** The wage base at prices, not wages (optimistic); state figures fixed (overstates tax where a state indexes —
conservative); projected tiers and brackets unrounded (C-13); Part B premium growth not modeled beyond inflation; the 2026 ACA
applicable-percentage table held; the Monte Carlo scales the whole schedule, unindexed thresholds included, by each path's inflation; the MC
compounds by quarter from the as-of month and the engines by year, so they agree to the year, not the quarter; the 0.25-point gap is fixed
under every preset. The scope measured the Roth tab's best cell on its prototype (a near-tie that changed on three of six households); the
build did not re-measure that ranking beyond the suites' pins.

**Tests.** New suite **`t93_dollar_units.mjs`**, both legs; the v6.29 leg pins each defect as a dated `[KNOWN DEFECT 2026-10-22, D-60]`.
- **§A** the rates, written out independently (C-CPI-U = i − 0.25, CPI-U = i, the wage base at CPI-U, the top IRMAA tier frozen through 2027,
  the poverty line, the Roth projection's brackets); **§B** Engine B's units input by input; **§C the extinction invariant** — with every
  indexed rate forced to the plan's inflation through a test seam, a household of real income pays the same tax in today's dollars every
  year, to $2; **§D** one clock in Engines B and D by hand and in Engine C through its MAGI, and at the two-clock boundary (retiring in the as-of year)
  Engine D is v6.29's to the cent; **§E** the Monte Carlo's schedule to the cent; **§F** Engine A's today's-dollar fields and its own income
  units through the per-year seam; **§G** surcharges to the premium year; **§H** the
  source by AST (no `1.02`; the carry moves the gain pool and never the basis; the carry in one helper; the bridge holds no inflation
  arithmetic; no unindexed figure reaches an inflator; What Breaks); **§I** basis (Engine A's opening balance carried, its basis not); **§J** copy; **§K** an ACA household under the 400% cliff; **§L** the rendered tabs, including the Withdrawal tab's
  today's-dollar totals (exact), the ladder's (bounded) and the input labels; **§M** the Monte Carlo's quarterly
  charges against Engine B within each year's computed compounding gap; **§N** statute oracles — the NIIT's unindexed $250,000/$200,000 on the
  New York ×3 household and the IRMAA tiers at CPI-U on the single filer, to the dollar; **§O** Engine B's and C's opening Traditional
  balances against raw holdings and contributions — the accrual at face (Engine A's and the ladder's go through the same helper, held there
  by H-10 and pinned by the recursions in `t23`–`t28` and `t70`); **§W** What Breaks' rendered estimate. F-1 to F-4 and M-1 are restatement-consistency
  checks, true by construction; the scope §7 lists what §3 promised and remains untested.

`t93` runs **97** current and **53** on the v6.29 leg.

**Re-gated, each moved figure re-derived — never pasted.** Every suite that pins a figure from Engines A–D, the Monte Carlo, What Breaks or
the Verify tab's IRMAA rows re-derives it on the v6.30 leg from an independent model, keeping its v6.29 assertion on the v6.29 leg:
- **Oracles built or extended for this:** `qa/tools/fed_oracle_v630.mjs` (new — federal tax, LTCG, MAGI and §86 per Engine B row, to the
  cent; `t40`, `t42`, `t43`); `qa/tools/sim_ledger.mjs`'s v6.30 mode (the drawdown ledger in carried units; `t22`), checked by
  `qa/tools/validate_v630.mjs` (new; 169/0 on six households, and its v5.38 mode still reproduces every old pin); `qa/units_v630.mjs` (new —
  the unit facts the suites' models share, read from the scenario table, never the app's helpers); an Engine C replica (`t25`); ladder
  recursions in carried units, the accrual at face (`t23`, `t24`, `t26`, `t28`, `t70`); `t19`'s ledger seeded in carried units with MAGI by the §86 statute
  function; independent pool walks (`t20`, `t71`, `t72`).
- **Re-gated suites:** `t1` (S-5, S-8 and S-9 read the one carry helper and the carried HSA), `t2` (the v629→v630 parity diff: the three Monte Carlo keys and Engine A's four, by design), `t8` (STEP-1 and the
  per-person seed checks read the seed through the carry helper), `t10`, `t13`–`t20`, `t22`–`t26`, `t28`, `t29` (B-21 to B-24 for the four new census rows;
  `boundaries.mjs`' payroll row at the plan's rate), `t32`, `t33`, `t35`, `t40`–`t44`, `t56`, `t58`,
  `t60`, `t70`–`t72`, `t75`–`t77`, `t79`, `t81`, `t83`, `t92` (the DF-7 sentences now absent; METHODOLOGY's v6.30 text; the fixture fix).
  `v630` registered across the suites; `t33` PINS v630 measured (below).
- **Re-pinned by measurement, where no independent model reaches** (each listed so it can be re-derived later): `t33` E-3 738 → 753, E-4
  60,035 → 60,062, F-3 50 → 68 (fixture $10,000 → $14,000 a month: at $10,000 no tier is crossed in v6.30 units), G-1 noStream 155,661 →
  206,189 (a Georgia, 2052-death, streams household outside the ledger's scope; F-2/F-4 re-made as derived — the IRMAA delta is one tier step
  × persons × (1+i)^(premium year − 2026)); `t40` A1 Engine D lifetime draw 393,327 → 433,413, A3 lifetime RMD B 1,281,806 → 1,332,039 and D
  981,936 → 1,057,891, B3 Engine C RMD = A3 B, C0 no-portfolio gains residue 2,153.87 → 14,631.36, C1 checksum 5,185,167.5373 →
  7,255,030.8304 (main leg; on the v6.18 and v6.21 attribution legs those five are skipped with a printed line — the legs reproduced old
  tables, which the units end — and every derived check runs); `t42` D-2 married lifetime draws 1,567,766 → 1,703,565, D-4 the planned path
  2,083,910 → 2,084,618 (main leg); `t58` B-NC lifetime draw 350,148 → 433,413 (= `t40` A1); `t76` E-2a the crossover 2061 → 2059 — age 95/93
  at a $10,000 slider ($5,000 no longer recovers on the v6.17 table).
- **`t58`'s NY 2031 row on the v6.17 table** is +$2.76 against the per-person relief: $102.72 of B's annuity money sits outside New York's
  relief, so (15,000 + 537 + 481 + 102.72 − 16,050) × 3.9% = $2.76 — derived from the engine's per-person record and accepted as a
  relief-reach row on v6.30.
- **`domdiff_withdrawal`** gains a v629 → v630 arm: the same year rows render, every Expenses cell is v6.29's × (1+i)^(retirement − as-of) to
  the $K rounding, the units sentence on v6.30 only; the Taxes and IRMAA tables differ with the same rows.
- **`boundaries.mjs`** gains the four rows the scope named (OPERATIONS §K1): the two-clock coincidence, an NIIT year, an IRMAA year and an
  ACA subsidy year under the cliff; on the example the clock row is clear (it retires three years after its as-of year) and the other three are ON (31 of 36 rows ON).

**Counts**, from the full suite run from the packaged copies:
- **9,423 app checks across 92 app suites, 0 failed, 0 DIED**;
- MC parity 10/10 — the v6.29 → v6.30 pair moves seven fingerprints by design (the three Monte Carlo keys and Engine A's four), declared in
  `t2`'s intended differences, and every other key is byte-identical;
- tooling: `t21` 64, `domdiff` 40, `sets` 12 + 12;
- GRAND **9,561**.

Against v6.29, the current-leg changes are `t93`, new (97); `t29` 104 → 112 (B-21 to B-24); `t10` 358 → 361, `t43` 38 → 41, `t13` 53 → 55 and
`t42` 34 → 36 (cases derived on the v6.30 leg); `t1`, `t16`, `t23`, `t25`, `t40`, `t75` and `t92` one more each. Every other current-leg count is
unchanged, the re-gated suites included. The v6.29 leg counts 3,834. The two attribution runs — v6.18's spending table (eight suites) and v6.21's (seven) — count 234 and 237; in
them `t40` and `t42` count 29 and 33 (they skip the measured v6.30 exacts, each printed) and `t43` 41, `t75` 47 (one more than v6.29's each).
Together 5,118 + 3,834 + 234 + 237 = 9,423.

Controls: `qa/tools/controls_v630_dollar_units.py` on a copy of that packaged run folder — 13 of 13 as expected (U0 silent, U1–U12 each firing), every file restored and hash-checked. Each control puts one removed defect back:
a flat Social Security in Engine B, a deflating bridge, Engine D on the retirement clock, an inflated basis, `1.02` in the helper, a flat
surcharge in Engine C, a fixed-rate poverty line, the wage base at the chained rate, the Monte Carlo handed each year's own figure, What
Breaks on the each-year total, the contribution accrual carried, an indexed NIIT threshold.

**The build review** (an agent that had not seen the build, given the source, the tests, the documents and the scope) found **1 blocker,
3 should-fix and 10 notes**; every one was taken or answered (scope §7). The blocker — the contribution accrual carried with the holdings —
is above. The should-fix items: Field Manual sentences untrue of v6.30 (corrected, and today's-dollar companions added to the four lifetime
totals that had none); tests the scope promised and the build had not shipped, shown by mutation (D-7, F-5/F-6, I-2, H-11, a tighter M-2);
dollar inputs that did not name their kind (the conversion slider and the QCD modeler). A second pass by the same reviewer, on the fixes,
found no blocker and one should-fix — the new today's-dollar totals and labels had no test (added, `t93` L-7 to L-9) — and notes, taken:
the Field Manual's Withdrawal section said Backtest and What Breaks read the table "the same way" (each has its own price path), the
ladder's total read *"9-YR"* for a ladder of any length (now its own count of years), and two wordings here (the headline's noise; what §O
covers). Noted and disclosed, not changed: a retirement year
already past deflates today's holdings; What Breaks and the steady-state draw line read a fixed pension two ways (neither a tax figure).

**Owned, in the build.** The first controls run's U3 named a variable outside Engine D's scope, so it crashed the suite instead of testing it
(fixed and re-run); a first explanation of `t58`'s New York row was wrong (the suite's comment first said a per-person cap; corrected to the
annuity money outside New York's relief); and a draft of the per-suite note mis-counted the attribution legs' skips (corrected from the log). Both packaged
runs — before and after the reviewer's second pass — were green on their first pass.

**Provenance.** Source `f2d3f578492279eac501eef6bdda058f` · built `index.html` `3d013b092b612442b35e2ec02163010d` (vite 5.4.21, `npm ci`; the immediately-prior v6.29 rebuilt byte-identically
to `ce3605af…`) · `smoke_built` 22/22.

## v6.29 — what the app says about its own model, checked (F-25)

**A presentation release with display computations and a METHODOLOGY correction.** No engine, no figure the engines compute, no grade and
no stored field changes (every engine, `stateTaxAnnual`'s arithmetic, `SCENARIOS`, `TAX_CONSTS` and `GUARDRAILS` are token-identical to
v6.28 with comments removed; MC parity 10/10). Displayed figures that change by decision: the Income tab's gap draw, the mortgage what-if's
return and sentence, Field Manual Example 2, and the Stress tab's recovery sentence (DF-2); six new Verify checks (72 → 78, DF-5 (b)); a
spouse-B RMD event (DF-6); the Exit Plan's dates in months (DF-10). The scope is `docs/SCOPE_F25_MODEL_CLAIMS_V629.md` (repo-only,
fulfilled; its ledger `docs/F25_LEDGER_V628.tsv`). Steve, *"Let's continue with F-25"*; on the scope, *"All as recommended"* — DF-1 to DF-11
(a), DF-5 (b). Built on v6.28 (source `6ff3561e…`).

**What was wrong (v6.28).** F-25 filed the v6.27 census's editorial and unchecked model claims. Re-resolved on v6.28 and read by two
independent readers per entry against the code, 326 rows: **93 FALSE or PARTLY** (4 figures, 48 misleading, 47 imprecise), 16 editorial,
40 claims about the world. Among them:
- **Verdicts typed once and printed for every plan:** the Stress tab's *"Median portfolio recovers to pre-crash levels by Year 4–5"* (on
  the example the median does not regain its pre-crash level within the run under BULL or BASE; about ten years under HISTORICAL); the
  Backtest's *"almost no historical sequence breaks the plan"*; What Breaks' *"demands far worse than the worst of history"* and *"expect
  these edges to be far away"*, printed for a plan failing at its baseline — with history figures the app's own 1928–2025 table contradicts
  (worst decade 1999–2008 at −3.8%/yr real, not 2000–09 at −3.4%; weakest 20 years +0.6%, not "~+2%"; 98 years, not "150+").
- **The presets:** the Field Manual and Dashboard named BASE as the conservative default (it has been BULL-LEANING since v5.80), and told
  history-seekers to switch to the preset they were on (HISTORICAL is the history preset).
- **What success means:** *"your savings lasted"* (the headline is the 6-year run ending above $800,000); the Backtest called the 30-year
  run "the MC headline"; the header called it "the planned path".
- **What Ask AI sends:** the privacy lists omitted the plan description (birth dates, plan-to ages, state, home, mortgage, home-move cash,
  streams) and the last 12 messages; *"nothing leaves this browser"* (the page loads its fonts; Ask AI sends a summary).
- **Where an input reaches:** the scenario (*"every tab re-runs"*), streams (*"in every simulation"*), the home-move cash, the SS trust-fund
  cut and the Roth slider each named the wrong tabs.
- **The Verify tab** promised *"every statutory constant"* while the six AMT figures were unchecked (E-23).
- **Four figures:** the gap draw (B's Social Security subtracted for the whole gap), the mortgage what-if (Bull's ~4.5% for every preset;
  a negative number before "pts lower"), Example 2 ($10,900 on a different method from Example 1's), the Stress recovery.
- **The model, described wrongly in the Field Manual:** the regime draw "captures streaks" (each year is independent); variance "comes
  mostly from regime-switching" (for a balanced mix the noise supplies more); an unclassified account "defaults to Traditional" (Taxable —
  the optimistic direction); the ladder's MAGI misses "one term" (two); a missing income figure "uses an example value" ($0); and more.
- **The dollar units:** the app called its 2% bracket indexing "the conservative direction". Measured, the tax engines mix units, and the
  direction depends on the reading — below.
- **Law and published figures:** *"Roth conversions have no withholding"*; QCDs *"never appear on your tax return"*; a ≈1.5% index yield;
  the ACA *"Nov 1 – Jan 15 each year"* and *"often $10,000–$25,000"*; the SS *"legal default"* and *"$810-per-$1,000"*; LTC statistics from a
  2005 study; a $5 rate-limit rule and *"¾ of a word"*; Fannie and Freddie as Treasury-level credit; Bengen's result understated.

**What changed.**
- **Every confirmed row reworded** to what the code does (DF-1 (a)); the editorial superlatives removed with their facts kept (DF-3 (a));
  the world claims checked against primary sources or published research and corrected, comparisons with other tools removed (DF-4 (a)).
- **Computed, not typed:** the Stress recovery (`stressRecovery`: the last snapshot before the crash year, the trough in the forced years and
  the one after, the first snapshot back); the Backtest's survival note, shown only at ≥ 90% and naming what it leaves out; What Breaks'
  history comparison from `HISTORICAL_RETURNS` (`historicalWorstRealWindow`, `historicalCumReturn`), shown only when the break-point is below
  the weakest 20-year window, and its four items when the plan fails at its own return; the presets' expected returns
  (`presetExpectedRealEquity`, `presetExpectedPortfolioReturn`) in every in-app sentence that names a preset.
- **The figures:** the gap draw pays B from B's claim month (and the phase table agrees); the mortgage what-if quotes the active preset and
  keys its sentence to the sign; Example 2 states Example 1's method ($10,400); the Stress recovery above.
- **Verify:** six AMT checks against Rev. Proc. 2025-32 and §55(d)(4); the promise names what is checked and what is not (DF-5 (b), E-23
  noted). **Events:** spouse B's RMD event (`"rmdB"`, couples), estimated-tax dates in every retirement year, the withholding sentence
  corrected (W-4R, W-4V). **Exit Plan:** each spouse's coverage gap from their own retirement, in months; the SS gap in months; the
  conversion window from the selected year; the first phase renamed *"CHECK THE NUMBERS THIS PLAN RESTS ON"* (DF-11); the RMD line per
  person. **Grade:** *NOTE:* on the lines the grade does not read (the three fixed grades, Income Floor's months).
- **The dollar units (DF-7 (a)):** the Taxes tab, the Roth tab's rules box, the Field Manual and METHODOLOGY say both directions: read as
  each year's own dollars the Taxes tab's rows run **low** ($40,664 at the $70,000 slider on the example, $70,823 at $0); the Monte Carlo,
  which grows the schedule again, charges slightly **more** than a units-consistent tax (30-year success 0.6–0.8 points low). The units fix
  is filed (MissingFeatures **D-60**).
- **Found at the build, fixed:** the CT, NJ, NY, RI and VA notes and METHODOLOGY said the state base carries no dividends or interest — it
  carries the taxable yield at every call; `t35` had locked the false disclosure (D-2/D-3, D-10/D-11, D-18/D-19, re-gated). The Stress
  scenario cards, What Breaks' 1929–32 figure, the Survivor tab's draw sentence, the Dashboard's crash card.
- §13 records the change; the four version sites read v6.29.

**The build review** (an agent that had not seen the build) found **2 blockers, 12 should-fix and 15 notes**; all blockers and should-fix
items were taken, and ten of the notes (scope §7). The blockers: the new gap description named a "Spouse B" on single plans, and the suite
had not yet run on the final source.

**Filed, not fixed:** MissingFeatures **D-60** (the units fix), **D-61** (QCD eligibility after a death, Engines B and C), **D-62** (STAY
UNDER IRMAA's own sale can cross the cliff), **D-63** (the Dashboard's crash card compares unlike runs); D-57 widened to the home-move cash
(its gap-draw note closed); UsabilityFlaws **F-26** (claims the census did not reach: the Stress tab's other cards, the token estimates, the
Roth ladder table's start year, the ACA status line, the Backtest's "1966", and the repo README's "every statutory constant" and stale
counts).

**Tests.** New suite **`t92`**, both legs; the v6.28 leg pins each defect as a dated `[KNOWN DEFECT 2026-10-22, F-25]`.
- **§A:** extinction of 53 replaced phrases across every string (AI-addressed texts and §13's release entries excepted); no typed preset
  name in an in-app sentence; DF-9's pin (`DEFAULT_SCENARIO_PRESET === "bull"` with the Field Manual's typed mentions); the Verify count, and
  **each AMT key proved checked by mutation** (doubling it turns a check red).
- **§B:** the history helpers against windows computed in the suite from the table, and the Field Manual's typed figures against them; the
  preset returns; the Stress recovery against an independent reading of four runs (two presets, retiring 10 and 16 years later) and its dates
  (pre-crash before the crash year, trough in the forced years); rendered — the Stress sentence, the Backtest note above and below 90%, What
  Breaks on the example and on a plan failing at its own return, the MC and Dashboard preset lines, the Verify tab.
- **§C:** the gap draw against month loops on three couples (B after, inside and at the gap) and a single plan; the phase table; the
  mortgage sentence's return and sign; Example 2 by hand. **§D:** the events (17 for a couple, 13 single; `rmdB`; estimated tax); the Exit
  Plan's months on a couple whose B retires later and whose A turns 65 after retiring. **§E:** privacy parity — the request's parts by AST
  against the landing, My Data and Field Manual lists. **§F:** the Field Manual's corrected descriptions, the inflation and noise figures
  against the code, and METHODOLOGY's measurement.

`t92` runs **144** current and **86** on the v6.28 leg.

**Existing suites:** `boundaries.mjs` gains `ss_claim_after_gap` (OPERATIONS §K1: the example's B claims at the gap's start, so the gap fix
cannot be seen on it); `t29` gains B-20 and the `claim` fixture's flip (101 → 104). Re-gated for the copy this release corrects, each with
its reason at the site: `t1` (Verify count 72 → 78), `t4` (the Exit Plan's title, the Taxable/HSA sentence, the accrual readout), `t35`
(the dividend locks), `t78` F-1b (16 → 17 events), `t83` I-1 and I-6, `t86` G-5, `t90` B-5c, `t91` B-4, B-6, C-8, C-13b and the lint's
inflation allowance. `v629` registered by the AST registrar (393 extensions) with `t1`'s and `t4`'s version ternaries by hand, `t33` PINS
(unchanged, confirmed by running) and `t45`, `t47`, `t48` by hand; `shim.txt` exposes the five helpers and `DEFAULT_SCENARIO_PRESET`.
`domdiff_withdrawal` gains a v628 → v629 arm: the header chip, the RMD clause, the Tax line and Step 6, each masked by an old/new pattern
pair bound to one hit on its own side and none on the other; the schedule and everything else byte-identical (32 → 36 on this pair).

**Counts**, from the full suite run from the packaged copies:
- **9,187 app checks across 91 app suites, 0 failed, 0 DIED**;
- MC parity 10/10, with no intended difference;
- tooling: `t21` 64, `domdiff` 36, `sets` 12 + 12;
- GRAND **9,321**.

Against v6.28, the current-leg changes are `t92`, new (144), and `t29` 101 → 104; every other current-leg count is unchanged, the re-gated
suites included. On the prior leg `t91` reads 71 where it read 28, because the prior leg is now v6.28, which carries the rules it pins;
`t92`'s v6.28 leg adds 86 and `t29`'s prior leg 3. Together, 8,908 + 279 = 9,187.

Controls: `qa/tools/controls_v629_model_claims.py` on a copy of that packaged run folder — 20 of 20 as expected, every file restored.

**Owned.** The first counted run from the packaged copies had one red, in tooling: `domdiff`'s Withdrawal tab was not byte-identical
v6.28 → v6.29, because this release changes four of its phrases and the tool had no arm for the pair. The arm was added and the whole suite
re-run from a fresh run folder built from the packaged copies; the counts above are that run's. In the build, the Field Manual's §13
entry was first written with a raw newline inside the one-line string, which broke the parse (caught by the build, fixed); the first
census missed the VA and RI dividend notes (caught by the build's own re-census, fixed with the other three); and the first
`stressRecovery` took the pre-crash peak inside the crash year (redefined before any figure shipped).

**Provenance.** Source `2b1c24f145c10e5d5e2b8abfdf3a9db8` · built `index.html` `ce3605afdbafaa292bed443988f6ea33` (vite 5.4.21, `npm ci`; the immediately-prior v6.28 rebuilt byte-identically to
`b51ca85f…`) · `smoke_built` 22/22.

## v6.28 — the app describes the model, it does not direct (F-23, F-24)

**A presentation release with a METHODOLOGY correction.** No engine, no figure the engines compute, no grade and no stored field changes.
Three displayed figures change by decision: the Grade tab's *"Lost ~X GPA points"* (DF-1), the Withdrawal tab's Priority-1 year (DF-7), and
its holdings card's *Starting Traditional* (the build review). One is removed: the Grade tab's rough RMD estimate (DF-8). METHODOLOGY §9 is
corrected. The scope is `docs/SCOPE_F23_F24_DIRECTIVES_V628.md` (repo-only, fulfilled). Steve, *"go"* (F-23 with F-24); on the census,
*"Directives + F-24 (Recommended)"*; then all eight decisions as recommended: DF-1 (a) *"Real cost, weights as points"*, DF-3 and DF-4 (a),
DF-5 (a) *"Keep the examples"*, DF-2, DF-6, DF-7 and DF-8 (a). Built on v6.27 (source `32b34771…`).

**What was wrong (v6.27).** F-23 named four places where the app told the household what to do. **It was about ten times wider.**
A parser census of every user-facing string and the Field Manual (13,177 pieces; 1,889 prose pieces read by six independent readers)
flagged 283 entries: 39 directives, 52 borderline, 102 editorial claims and 151 specific claims about the model. Every directive and
borderline entry was adjudicated against the source. Among them:
- the Guardrails tab's three *"ACTION:"* lines, one of them *"Increase spending 5% or boost Roth conversions"*;
- the Withdrawal tab's eight steps (*"Execute planned Roth conversion … to fill 22% bracket. Pay conversion taxes from Taxable account"*),
  its *"Fill 12%/22% brackets opportunistically"* and *"Tap only when…"*, and a three-strategy comparison closed by a *"Recommendation:"*;
- the Exit Plan's *"Elect the pension's joint-&-survivor option"*, *"Build 1–2 years of spending into…"*, *"Don't give notice until it isn't"*
  and *"Often the highest-value move in the whole transition"*;
- the Events tab's *"Convert the planned amount … Pay the tax from the taxable account"* and *"usually better to take it in…"*;
- the SS tab's *"SURVIVOR BENEFIT — THE #1 OPTIMIZATION LEVER"* and *"HOUSEHOLD LIFETIME OPTIMIZER"*;
- the Roth tab's *"22% (ideal) or 24% (ceiling)"*, *"The classic guideline says"* and *"the standard advice"*;
- the Field Manual's Survivor entry, *"Argues for front-loading Roth conversions"*;
- the Stress tab's *"Reserve defense"*, the checklist's *"Consider whether an irrevocable trust fits"*;
- the Field Manual's *"PAY CONVERSION TAX FROM OUTSIDE FUNDS — NOT FROM RETIREMENT ASSETS"* and *"The safe move"*.

**Twelve sentences were false about the model** (scope §0.3, V-1 to V-12, each checked in the source):
- No engine changes a Roth conversion at a guardrail band (V-2).
- The Withdrawal tab's schedule (Engine D) harvests nothing (V-3), converts the slider's amount rather than filling a bracket and pays no
  conversion tax (V-4), applies no guardrail (V-5; the Monte Carlo engines do, on the whole monthly expense), and draws Traditional and Roth
  **in proportion within each sleeve**, not Traditional then Roth (V-9). Its Priority-1 *"Years active"* was a fixed three years (V-6).
- No engine moves money between sleeves; the Monte Carlo draws from one balance at the holdings' mix (V-7, V-8, V-10).
- The Dashboard sent guardrail readers to a schedule that applies none (V-11).
- The SS tab said Social Security is *"excluded from MAGI"*; taxable benefits are in IRMAA's MAGI, in law and in Engine C (V-1).
- The SS tab's survivor card told every couple that spouse A is the higher earner, with typed pronouns (V-12).
METHODOLOGY §9 said the schedule applied the guardrails and presented the strategy comparison.

F-24 (the Grade tab, filed by the v6.27 build review): *"Lost ~X GPA points"* divided by 100 where the weights sum to 78, so every figure
read 22% low (the example's Estate Readiness read 0.24; its real cost is 3 × 8 / 78 = 0.31); the *"Weight: 20%"* chips summed to 78%;
Income Floor's drag was editorial and quoted a gap figure computed differently from the Income tab's; the Estate drag stated legal effects
as fact; and the LTC test, `/ltc|long.?term/i`, also matched a *"Long-term disability"* row.

**What changed.**
- **Directives** are recast as what the model computes or assumes, the choice left to the household. The Guardrails tab gives the Monte
  Carlo's rule from `GUARDRAILS` itself and *"MODEL: cuts / unchanged / raises"*; its status chips read the band. The Withdrawal tab's
  subtitle is *"The order it draws from │ What the schedule models"*; its cards describe Priority 1 (*"Drawn first: reaches $0 in {year}"*,
  the schedule's own year, with the $0 and refill edges — DF-7), the holdings (by sleeve, Traditional and Roth in proportion), and
  conversions and tax; its seven steps say what the schedule does, including *"this schedule pays no income tax"* and *"Guardrails: this
  schedule applies none"*; Section C, the comparison, is replaced by *"what this schedule models"* (DF-3). The Exit Plan is *"Exit plan —
  the dates and paperwork"*: its logistics stay, its choices say what the model assumes, and the pension item appears only for a couple with
  a pension (DF-4). The Events tab's alarm is *"Roth conversion deadline (if converting this year)"* (DF-6). The Field Manual's conversion-tax
  section is *"Paying conversion tax: outside funds or withholding — what each costs"*, its three worked examples kept and its rules of
  thumb removed (DF-5); Example 3's *"conversions still beat doing nothing"* is removed, not measured.
- **The false statements** are corrected where they stood, in the app and the Field Manual. The SS survivor card names the spouse with the
  larger benefit at full retirement age, by name, in either direction.
- **The Grade tab** (DF-1, DF-2, DF-8): lost points ÷ 78, so they add to 4 − GPA; weights as *"20 of 78"*; the cut-off in raw points, so the
  same drags show as at v6.27; *STATUS* only at GPA 4.0; Income Floor says it counts Social Security and the pension, not streams, and its
  drag gives months, with no dollar figure; the Estate drag makes no legal claim; the Monte Carlo sentence names its engine; Tax Efficiency
  gives each spouse's RMD start age, with no estimate. **One LTC test, `isLTCLabel`**, serves the Grade and Monte Carlo tabs and matches care
  labels only.
- **METHODOLOGY §9** says the schedule computes no income tax and applies no guardrails, and that the guardrails are the Monte Carlo's.
- §13 records the change; the four version sites read v6.28.

**The build review** (an agent that had not seen the build; scope §7) found **eight more blockers and eleven minor points**. Taken:
- the Withdrawal tab's new holdings card printed *Starting Traditional* from a total that also counts the Traditional and Annuity money
  entered under Other accounts, which Priority 1 already shows (the example: $111K in both cards); it now prints the holdings' own;
- the Exit Plan's income line left out income streams; its conversion years were said to end *"before RMDs"* (a couple's window runs to the
  second spouse's); its COBRA sentence said 18 months *"cannot span this gap"* whatever the gap's length;
- *"Claiming earlier gives … a smaller survivor benefit"* is true only of the larger benefit (the survivor keeps the larger check), in the
  Exit Plan and the checklist;
- survivor and couple wording on single plans (the SS filing event, the trust item, two Withdrawal lines);
- the in-app Events legend still read *"GREEN — window open: go"*; it now matches the Field Manual's;
- *"Social security timing & optimization"*; the Roth tab's Step 2 note on where the tax comes from with no outside money (the model pays
  from Roth, then Traditional); the IRMAA sentence's *"each year's MAGI"* (conversion years only); the conversion wording at a $0 slider;
  the Events item's window, now *"from the target retirement year"*; the survivor card's *"unless the claim ages reverse the order"*; the
  grade list's bare weight number (now *"20/78"*); METHODOLOGY §9's second paragraph;
- one more found while fixing those: the Field Manual figure's *"convert at low brackets"*.
The review's remaining points are filed in **F-25**.

**Filed, not fixed — UsabilityFlaws F-25:** the census's editorial claims and its unchecked model claims (`docs/F25_CENSUS_V627.tsv`,
repo-only), the gap-draw figure (with MissingFeatures D-57), and the review's remaining points: the Backtest tab's *"the MC headline success
is 'ended above $500K' … charges LTC shocks"* (false); *"Medicare-eligible at retirement"* for a birthday later in the retirement year;
*"Roth conversions have no withholding"*; the Events and Exit Plan windows from the target year where the schedule uses the selected one;
the *DRAG* label on sentences the grade does not read; the *"CONFIRM THE MONEY WORKS"* title.

**What it moved.** No figure the engines compute and no grade. `t90` B-8 renders five plans on both builds under one seed and finds every
grade equal; `domdiff_withdrawal` finds the schedule table byte-identical across the pair with only Section B, the steps and Section C
masked; MC parity 10/10 with no intended difference; `t33` PINS unchanged.

**Tests.** New suite **`t91`**, run on both legs; the v6.27 leg pins each defect as a dated `[KNOWN DEFECT 2026-10-21, F-23]` or `[…, F-24]`.
- **§D, by AST — the model the new copy states:** `GUARDRAILS`' figures read live; both Monte Carlo engines read `GUARDRAILS` and `spendingAdj`, Engine D
  neither; Engine D converts `Math.min(rothAmount, …)` and draws Traditional by `tradFrac`; Engine C's `magi` includes `ssTaxable`; `isLTCLabel`
  matches care labels and not *"Long-term disability"*, and the v6.27 pattern is gone.
- **§A:** extinction of the 37 removed phrases across every string in the source (the AI-addressed texts and §13's release entries
  excepted) and of the first draft's three false sentences; a **directive lint on rendered text** — 24 tabs on three plans and the Field
  Manual by section — against a named allow-list, each entry with its reason, every entry used (A-4) and none a catch-all (A-4b).
- **§B, the Grade tab on six plans:** *"N of 78"*; every rendered *"Lost ~X"* = (4 − rendered GPA) × w / 78; the drags shown (v6.27's set);
  STATUS only at 4.0; the Monte Carlo, Income Floor and Estate copy; the disability row on the Grade and Monte Carlo tabs.
- **§C, rendered:** Guardrails, Withdrawal (Priority 1's year against the rendered schedule; the holdings card; the steps), Exit Plan (and a
  single plan), SS (V-1; V-12 on a couple whose spouse B has the larger benefit), Survivor, IRMAA, Stress, Income, Dashboard, Roth,
  Checklist, the build review's fixes (C-13 to C-13f), and the Events items from the app module in a child process on fixed dates.
- **§F:** the Field Manual's entries, §13's v6.28 entry first, and METHODOLOGY §9.

`t91` runs **71** current and **28** on the v6.27 leg.

**Existing suites:**
- `boundaries.mjs` gains `ltc_disability` (OPERATIONS §K1: the example has no long-term row that is not care, so the false match could not
  be seen on it), and `ltc_row` reads the leg's own `isLTCLabel` where it exists; `t29` gains B-19 and two controls (97 → 101).
- `t90` B-8's prior leg is the tag before the current one, with a printed skip by design where that leg is absent (owned below).
- `domdiff_withdrawal` gains a v627 → v628 arm: the subtitle and the Section B–C span masked, each bound to one hit a side and shown to have
  changed; the schedule table and everything else byte-identical (32 → 34).
- Re-gated for the copy this release corrects, each with its reason at the site: `t4` (the Field Manual's Withdrawal order, V-9), `t72`
  E-0/E-2 (the Roth figure now on the holdings card), `t86` G-7, E-3 and E-7c (*"optimizer"*; the rewritten Step 1); `t19`'s engine
  contract gains `_posTradW` and a check that a named IRA does not move it (71 → 72).
- `v628` registered by the AST registrar (175 gate extensions, 211 ladder entries, two map arms); `t33` PINS (unchanged, confirmed by
  running), `t45`, `t47` and `t48` by hand; `shim.txt` exposes `isLTCLabel`.

**Counts**, from the full suite run from the packaged copies:
- **8,908 app checks across 90 app suites, 0 failed, 0 DIED**;
- MC parity 10/10, with no intended difference;
- tooling: `t21` 64, `domdiff` 34, `sets` 12 + 12;
- GRAND **9,040**.

Against v6.27, the current-leg changes are `t91`, new (71), `t29` 97 → 101 and `t19` 71 → 72. On the prior leg `t90` reads 40, because B-8
takes its designed skip there.

**Controls.** `qa/tools/controls_v628_directives.py` (repo-only): **30 of 30 as expected**, each planting one defect back — an *ACTION:*
band; *"boost Roth"*; a guardrail figure typed as a literal; weights as percents; ÷ 100; a fourth drag; STATUS below 4.0; the v6.27 LTC
pattern; Income Floor's dollar figure; Estate's legal claim; the survivor card naming A on every couple; V-1; Priority 1's year off by two;
Roth drawn last; Step 7 cutting spending; a single plan told of joint-and-survivor; the pension directive; the Events item's tax line;
§13's entry; METHODOLOGY §9; the Field Manual's guardrail figures; Engine D reading `GUARDRAILS`; a new directive on the IRMAA tab; the
Roth tab's *"ideal"*; the holdings card's double count; the unconditional COBRA sentence; the Events legend's *"go"*; a single plan's
survivor wording; a catch-all allow-list entry hiding a planted directive (`t91` itself mutated); and the unmutated run. Every file was
restored and hash-checked. The counted run is on a copy of the packaged run folder, uninterrupted. (An earlier run on the workspace's
folder was cut by a container restart during C19, which left C19's mutant in that copy; a resumed run started on it before its md5 gave it
away, was stopped, and re-ran from a restored, hash-checked copy — also all as expected.)

⚠ **Owned.**
1. The scope's first draft would have restated the Withdrawal tab's Traditional-then-Roth order as *"the model's order"*; it is not the
   engine's (V-9). Found by the scope's review.
2. The scope's recommended Income Floor text quoted a gap figure without checking how it is computed. Found by the scope's review.
3. The scope's short-piece pass missed *"#1 OPTIMIZATION LEVER"*, and its suite census missed `domdiff_withdrawal`. Found by the scope's review.
4. **`t90` B-8, written at v6.27, pinned its prior leg to `"v626"`** — the prior-pinned shape v6.27 repaired in `t89` A-7 the same week.
   Found at this scope; B-8 now takes the tag before the current one, with a designed skip where that leg is absent.
5. **The first build carried eight new false or misleading sentences** that the build review found: among them a holdings figure counting
   Other-account money twice, an income floor without streams, conversion years said to end before RMDs, and couple wording on single plans.
   Each was copy this release wrote or rewrote. They are fixed and pinned (`t91` C-13 to C-13f, A-1c).
6. **Suites that pinned the copy this release corrects were found by running them, not by census.** The first full run (on the
   pre-review build) found `t4`'s Field Manual check red: it pinned the Withdrawal entry's *"Taxable → Traditional → Roth"* order (V-9). A
   parser census of every string and regex in `qa/` against both **sources** then found `t86` G-7 (*"Roth optimizer"*). It could not see
   rendered-text checks (a pattern like `Starting balance: \$([\d,]+)K` matches no source), and a second census against the example's
   **rendered** tabs found `t86` E-3 and could not see E-7c, a check made on another plan (found by running `t86`). The second full run found
   `t72` E-0/E-2 reading the old Roth card and `t19`'s engine contract missing the new `_posTradW` key. All re-gated or extended, each with
   its reason, before the counted run.

**Provenance.** Source `6ff3561e3dd23d50b5fce16ad8c76704` · built `index.html` `b51ca85f4caf683326c77c2e70143a4c` (vite 5.4.21, `npm ci`; the immediately-prior v6.27 rebuilt byte-identically to
`deac8c16…`) · `smoke_built` 22/22.

## v6.27 — the Grade tab reports the model's grading, not actions (F-22)

**A presentation release.** No figure, engine, grade or stored field changes, and METHODOLOGY is unchanged. The scope is
`docs/SCOPE_F22_GRADE_FINDINGS_V627.md` (repo-only, fulfilled). Steve, *"go F-22"*; then all five decisions as recommended: DG-1 (a) *"Remove
it"*, DG-2 (a) *"Label them, keep"*, DG-3 (a) *"Fix all now"*, DG-4 (a) and DG-5 (a) *"Both as recommended"*. Built on v6.26 (source `6173cbba…`).

**What was wrong (v6.26, rendered in jsdom from the packaged bundle).** The Grade tab's *"PATH TO {grade} — RECOMMENDED ACTIONS"* printed
directives, and none of its numbers was something the model computes:
- *"Secure hybrid LTC insurance policy for both spouses"* (+0.20) on any plan without an LTC expense row, single plans included. The LTC grade
  is a literal C+, so no policy could move it, and an LTC premium row can in fact *lower* the grade: more spending, less sequence protection
  (the couple fixture, 2.99 → 2.94).
- *"Execute Roth conversion ladder … (fill 22% bracket each year)"* (+0.05) on every plan, against a Tax Efficiency grade that is a literal B+.
- *"Complete N survivor-critical estate items … toward an A"* (+0.10). Rendered with the example's seven items done, the real lift is
  **+0.21** (3.17 → 3.38), and Estate Readiness reaches **B**, not A. By hand: 2.0 × 8 / 78 = 0.205.
- *"Projected MC success"* was the current rate plus 3–5 points, never simulated. On the example it read *"~95–97%, From 100%"*, an
  "improvement" below the current figure.
- *"Remaining risk to A"* described a grade no ladder on the tab can award.

The category text stated things false for most plans:
- *"Hybrid LTC insurance active"* on every plan, for which the app has no field. v6.11 removed the same claim from Ranking, and v6.26 from Ask AI.
- The LTC and Monte Carlo drags blamed *"Monte Carlo failures"* on an LTC shock. The tab's success rate is the 6-year `runMonteCarlo`, which
  carries no LTC event; only the 30-year engine and the Stress tests read the LTC constants (parser census).
- *"Roth conversion plan: 2029–2040"* whatever the slider.
- *"Conversion plan is well-designed"*.
- The example household's *"International intentionally reduced … will revert when conditions warrant"*.
- An invented *"dining frequency"* range.
- An unsourced *"better than most advisor-managed portfolios"*.
- *"for both spouses"* to single plans.

Three grades are literals: LTC C+, Tax Efficiency B+ and Diversification B+, 20 of 78 weight points. Guardrail Readiness counts only rows
labelled exactly *"golf"* and *"Amazon"*. Together they cap **every plan at B+** (277.5 / 78 = 3.56), and the tab said none of it. The Field
Manual's Grade entry described *"a radar chart"* (none exists), listed "portfolio size" (not a category) and omitted three real categories.
**Wider than registered.** F-22 named two directives; the scope's census, rendering and independent review found the rest.

**What changed.**
- **The panel is gone** (DG-1): the actions, Current → Projected, the GPA lift, *Projected MC success* and *Remaining risk to A*, and the
  code behind them (`improvements`, `gpaLift`, `projectedGPA`, `projGrade`, `projColor`). *Top grade drags* stays, computed as before. The equity
  share stays as a fact, saying what is graded: *"The equity share is not graded on its own; Sequence Protection reads the cash-and-bond share."*
- **Labels** (DG-2). The three literal grades carry *"Fixed in this build — not computed from your plan"*, and Guardrail Readiness *"Graded from
  two fixed expense labels"*. The grade list and *Top grade drags* mark them † and ‡, with a footnote. Under the overall grade: *"Highest any plan can score here: B+"*.
  Weights and grades are unchanged.
- **Copy** (DG-3, no grade changes):
  - the LTC evidence says whether an LTC / long-term-care row is in the plan's expenses (the Stress tab's own test, `/ltc|long.?term/i`) and
    that the app has no policy field;
  - both drags say this rate's 6-year Monte Carlo carries no long-term-care event and the 30-year Monte Carlo and Stress tab model one,
    *"for each spouse"* only for a couple;
  - Tax Efficiency names the plan's own Roth slider from the selected retirement year (or *"no conversions modeled"* at $0) and drops the
    judgment;
  - Diversification drops the example's sentence;
  - Guardrail states its rule (a plan without the two labels grades B-) and drops the invented range and the stale *AMX* sentence (no such
    row exists);
  - Cost Structure drops the unsourced comparison and the share-class nudge;
  - Sequence Protection names hedge holdings only when there are some: through v6.26 every plan without them read *"Hedge holdings add $0K
    convexity"*, which now sat beside *"No hedge positions held"*.
- **The Field Manual's Grade entry** is rewritten to the tab as built (DG-4). §13 records the change, and the four version sites read v6.27.

**Found while building.** The example's own golf row is *"Golf (monthly)"*, which the anchored `/^golf$/i` does not match, so even on the
example only its *Amazon* row counts. The scope's *"the example's labels"* was half right; the shipped copy names the labels exactly.

**Filed, not fixed** (DG-5):
- UsabilityFlaws **F-23**: directive copy on other tabs, found by the scope's register sweep and its review. It covers the Withdrawal tab's
  Step 7 (which also contradicts that tab's own note on the Conv column), the Guardrails tab's *ACTION:* lines, three Exit Plan items, and the
  plan-events list's Roth instructions. Its scope starts with a full census.
- UsabilityFlaws **F-24**: the Grade tab's remaining copy, found by the build review. *Top grade drags*' *"Lost ~X GPA points"* divides by
  100 where the weights sum to 78, so every figure is understated by 22%; fixing it changes a displayed figure, so it is Steve's call. Also
  Income Floor's editorial wording and its omission of income streams, the Estate drag's unsourced legal claims, *"Strong base-case
  performance"*, and the LTC test matching a long-term-disability row.
- MissingFeatures **D-56** is widened: computing the literal grades, or dropping them from the weighting, is open.

**What it moved.** No figure and no grade. `t90` B-8 renders five plans on both builds under the same seed and finds every overall grade, GPA
and category grade equal. MC parity 10/10 with no intended difference; `t33` PINS for v6.27 equal v6.26's.

**Tests.** New suite **`t90`**, run on both legs. The v6.26 leg pins each defect as a dated `[KNOWN DEFECT 2026-10-21, F-22]`.
`Math.random` is seeded before the bundle loads and re-seeded per plan (t11's trap).
- **§A, by AST, against the Grade render:**
  - none of the panel's identifiers or strings remains, and none of the false or example-only sentences;
  - the nine categories and their top GPAs are read from the source;
  - **extinction:** a category whose grade or GPA is a literal, or that can take only one GPA however it is written (a property, a spread or a
    declaration), must carry `fixed: true`, and only Guardrail Readiness carries `labelKeyed`;
  - the Roth line's $0 branch, and its years from `retireYear`;
  - the ceiling: each category's top GPA is read from the source, then put through the overall ladder, which `t90` restates.
- **§B, rendered on five plans** (the example; a couple, a single plan and the couple with an LTC row, each saved; and a plan below 90%
  success, gated so the Monte Carlo drag's branch actually renders):
  - no panel; the LTC evidence follows the row; no spouse for the single plan; no LTC blame;
  - the labels, footnote and ceiling, which must equal the source-derived one;
  - the equity sentence, the Roth slider line from the tab's own retirement year, the marks in *Top grade drags*, and no hedge sentence for a
    plan without hedges;
  - each overall GPA equals its nine rendered category GPAs weight-averaged;
  - the three literals render at their v6.26 values;
  - **B-8:** the v6.27 leg spawns the v6.26 leg with `--dump` and compares every plan's grades.
- **§C, the Field Manual:** no radar, every category named, the fixed grades, the label rule and the ceiling, and §13's entry first.

`t90` runs **46** current and **22** on the v6.26 leg.

**Existing suites:**
- `boundaries.mjs` gains two census rows (OPERATIONS §K1), both ON for the example:
  - `ltc_row`: the example carries an LTC row, so the no-row directive never showed on it;
  - `cut_rows`: it carries an *Amazon* row, so the $0 cut pool a plan without one shows cannot be seen on it (the grade is B- either way
    there).
- `t29` gains B-17, B-18 and two controls, each row clearing when its labels leave the table.
- `v627` is registered by an AST registrar: 175 gate extensions, 209 ladder entries, and an arm prepended to each of `t1`'s and `t4`'s version
  maps. None sat under `&&`, so none needed wrapping. `t33` PINS (unchanged) and `t45`, `t47` and `t48` are registered by hand. `vercensus`
  for v627 equals v626's (71 files, 177 gated, 1 keyed; 209 ladder, `t89`'s command-line default left at v626).
- **`t89` A-7 repaired** (a v6.26 suite). It compared the demo briefing with `../v625.jsx`, which only a v625 → v626 run folder holds, so it
  went red on **both** legs the moment the folder rolled to v626 → v627 (the first full run: 8,910 passed, 2 failed). It now pins v6.25's
  briefing md5, `0ace40a1…`, computed from commit `0859894`; v6.26's and v6.27's equal it. A parser search found no other suite that names a
  specific prior source file.
- No other assertion changes meaning: the census found no suite that reads the panel, its copy or the Grade entry. `t4`'s tab signature
  stands, and `t45` and `t48` render the new label and footnote at every width and in every skin.

**Counts**, from the full suite run from the packaged copies:
- **8,782 app checks across 89 app suites, 0 failed, 0 DIED**;
- MC parity 10/10, with no intended difference;
- tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12;
- GRAND **8,912**.

Against v6.26, the current-leg changes are `t90`, new (46), and `t29` 91 → 97. On the prior leg `t89` reads 43 where it read 34,
because the prior leg is now v6.26, which carries the rules it pins.

**Controls.** `qa/tools/controls_v627_grade.py` (repo-only): **21 of 21 as expected**, each planting one defect back:
- the panel's identifier and header;
- the LTC policy sentence;
- the Monte Carlo drag's LTC blame;
- `fixed: true` removed from one literal grade, and `labelKeyed` from Guardrail;
- a category the Field Manual stops naming;
- *"both spouses"* for a single plan;
- the ceiling line removed;
- the radar chart back;
- §13's entry removed;
- a hidden +0.05 on the overall GPA;
- the conversion-plan claim back;
- a literal grade changed;
- the equity sentence pointing at *"the actions above"*;
- the Roth line's $0 branch reworded, or its years from the target year again;
- a grade hardcoded through a spread (the build review's mutant);
- *Top grade drags* losing its marks;
- the *"$0K convexity"* sentence back;
- the Field Manual's guardrail sentence hedged again;
- the unmutated run.

Every file was restored and hash-checked.

**Independent reviews.**
- **The scope** was reviewed before Steve saw it: no blocker; nine should-fix findings and six notes, all taken. Among them:
  - the suite census missed `t45` and `t48`;
  - the below-90% Monte Carlo drag was never rendered by any planned fixture;
  - a cross-leg grade comparison was unmeasurable without seeding;
  - an LTC row lowers the grade rather than merely failing to raise it;
  - the B+ ceiling;
  - OPERATIONS §K1's maintenance rule had not been applied;
  - more directive siblings existed (now F-23).
- **The build** was reviewed by an agent that had not seen it: no blocker; six should-fix findings and eight notes.
  - **Taken:**
    - the first build's equity sentence, *"Allocation is not graded"*, was false (Sequence Protection reads the cash-and-bond share);
    - *Top grade drags* showed the fixed LTC grade as the plan's weakness with no mark;
    - the Roth line's years came from the target, not the selected, retirement year;
    - `t90` A-6 could be dodged by a grade hardcoded through a spread — now A-6b, and control C16 is the review's mutant;
    - the $0 Roth branch was untested — A-9;
    - the guardrail's *"whenever a cut is needed"* (it always is), in the app and the Field Manual;
    - the *"$0K convexity"* sentence contradicting the new *"No hedge positions held"* (a note, taken because it was a contradiction on the
      same card);
    - this entry's wording on the ceiling, the LTC row and *"computed"*.
  - **Filed as F-24:** the understated *"Lost ~X GPA points"* and the remaining copy.
  - **What the review confirmed:** no grade can move (the grade and GPA expressions and `weightedGPA` are untouched, and B-8's dumps are
    equal on all five plans); the ceiling; the LTC shock figures and *"for each spouse"*; the 6-year engine and its $800K test; the anchored
    labels; the Field Manual's weights and grades; and that none of the old sentences renders.

⚠ **Owned.**
1. The scope's first draft said t4 is the only suite that renders the Grade tab. `t45` and `t48` do too. Found by the scope's review.
2. The first build's equity sentence, *"Allocation is not graded — the model takes it as held"*, replaced a directive with a false statement.
   Found by the build review.
3. **`t89` A-7, written at v6.26, could only pass in a v625 → v626 run folder.** It passed at its own ship and broke at the next, the
   prior-pinned shape OPERATIONS warns about. Found by this release's first full run, and repaired above.
4. The scope and the first build's copy called *"golf"* and *"Amazon"* *"the example's labels"*. The example's golf row does not match.
   Found while building, by reading the example's expense table; the copy names the labels exactly.

**Provenance.** Source `32b34771da6e55edc80a71519bbe01aa` · built `index.html` `deac8c16f4238d8b8519f656e5c646ff` (vite 5.4.21, `npm ci`; the immediately-prior v6.26 rebuilt byte-identically to
`23407af9…`) · `smoke_built` 22/22.

## v6.26 — Ask AI's ground rules reach every plan (D-55)

**Not a modelling release.** No figure, engine or stored field changes. METHODOLOGY changes in one place only: §11's list of what Ask AI
sends, which said *"nothing else"* and is now complete. The scope is `docs/SCOPE_D55_AI_GROUND_RULES_V626.md` (repo-only, fulfilled).
Steve, *"go D-55"*; then all six decisions as recommended: DC-1 (a) *"Every plan"*, DC-2 (a) *"No directives"*, DC-3 (a) *"Leave it, header
wins"*, DC-4 to DC-6 (a). Built on v6.25 (source `d7df32a9…`).

**What was wrong (v6.25, measured in Chromium on the built page).** Ask AI's system text was the plan's briefing plus a live context. The
only ground rules any request carried were the demo briefing's Section 1 (*"Educational Only … do NOT recommend target asset allocations or
specific securities"*). So the unsaved example had them (16,166 characters sent), and every other plan had none:
- the example after one Save & Apply (2,087 characters);
- Start Fresh, before a save (1,258) and after (1,912);
- the guided setup, and a backup with or without its own text.

The one guard left was a clause on the asset-mix line. That is wider than the register's wording, which named only plans saved from My Data.

Siblings in the same text:
- the live context's header said it *"supersedes Section 2 balances"*, a section only the demo has;
- it told every plan it held *"Hybrid LTC insurance per master prompt"*, which the app has no field for;
- it stated the pension's joint-and-survivor option as the plan's election, when it is the model's assumption;
- it sent a single household a spouse;
- it gave each retirement year's *"success"* without saying it means ending above $800K;
- it gave the Roth conversion years with no amount, so a plan at $0 was told it converts.

**What changed.**
- **A fixed ground-rules header** (`AI_GROUND_RULES`) goes first in the system text with every question, on every route: Anthropic with a
  key, claude.ai without one, and a Local Model. It says it takes precedence over what follows and that answers are educational only, with
  no financial directives. Results are to be described as *"the model's best cell"* and the decision left to the user. It also says the
  assistant is not an adviser, must use the figures given and invent none, and must say which year a tax figure applies to.
- It is added at send time and **stored nowhere** — not in the plan, a draft, the conversation or a backup. No saved data changes, and a
  backup cannot remove it.
- **The demo briefing is byte-identical** (DC-3). Its older *"Senior Portfolio Manager … fiduciary"* voice and its *"Run Section 6"*
  plan requests are overridden by the header's precedence line. On the example, such a request now comes back as trade-offs.
- **The live context** says *"supersedes any balances stated above"*. The LTC sentence is gone. The pension is *"(the model continues it
  in full to a survivor)"*, and a single household has no survivor clause. A single household is named alone, with no spouse B income. Each
  success rate reads *"success (ends above $800K)"*. The Roth line names the slider amount the results ran at, or says there are no
  conversions at $0.
- **Copy.** The Ask AI tab's *EXACTLY WHAT'S SENT* sentence names the ground rules. The Field Manual's master-prompt section names them, as
  instructions a model can still ignore. §10's table gains a row for them. The cost passage is re-measured (below), and §13 records the
  change. METHODOLOGY §11 lists everything Ask AI sends. The four version sites read v6.26.

**What it moved.** No figure: MC parity 10/10 with no intended difference, and `t33` PINS for v6.26 equal v6.25's. What one question
sends grew by the header's 1,263 characters. Measured as `t66` counts it (request characters ÷ 4):
| Plan | v6.25 | v6.26 |
|---|---|---|
| The example | ≈ 4,137 | ≈ 4,480 |
| A plan entered and saved | ≈ 564 | ≈ 907 |
| The same plan, unsaved | ≈ 350 | ≈ 691 |

So the Field Manual's *"roughly 1,000 to 5,000 tokens"* was already wrong at its lower end for every real plan. It now reads *"roughly 600
to 1,500 tokens for a plan you entered yourself, and about 4,500 for the example's longer sample briefing"*. The 1,500 upper end is a margin
for longer plans, not a measurement, and characters ÷ 4 is an estimate, not a tokenizer. The pinned *"about one to five cents"* still holds.

**Found and filed, not fixed:** UsabilityFlaws **F-22**. The Grade tab's *"PATH TO {grade} — RECOMMENDED ACTIONS"* tells the user to *"Secure
hybrid LTC insurance policy for both spouses"* (on any plan whose expense table names no LTC row) and to *"Execute Roth conversion ladder …
(fill 22% bracket each year)"* (on every plan). Those are the app's own directives, which Ask AI is now told not to give. It needs its own scope.

**Tests.** New suite **`t89`**, run on both legs. The v6.25 leg pins the absence and each sibling as dated `[KNOWN DEFECT 2026-10-21, D-55]`.
- **§A, by AST:**
  - the header is a module-level string;
  - `aiSystemPrompt`'s own return starts with it, and is the only place it is read;
  - exactly two model `fetch` calls exist, both sending `aiSystemPrompt`;
  - the header's wording;
  - the demo briefing equals v6.25's byte for byte.
- **§B, rendered — every way into a plan:** the example as loaded, after LOAD SAMPLE DATA, and saved; Start Fresh before and after a save; a
  stored plan with no prompt; a backup with its own text; a backup without one. In each, the rules come first, once, then the plan's text.
  The stored summary and an exported backup carry none, and v6.22's demo-text rule still holds.
- **§C, the request,** through a recording `fetch`: Anthropic with a key, and a follow-up (the conversation does not repeat the rules); a
  Local Model; the claude.ai route, in a child process.
- **§D:** the live context's lines.
- **§E:** the copy, and the cost passage against measured request sizes for a saved, a single, a blank and an unsaved plan, and the example.

`t89` runs **43** current and **34** on the v6.25 leg. It cannot show that a model obeys the rules; no live model is called.

**Existing suites:**
- `t85` D-7 compared the start of a Start Fresh preview with the demo's. With the rules first, that half would always pass. It now compares
  what follows the rules, and also requires the live context to follow.
- `t66` E-7 is gated: on v6.26 it holds the example's request to the new *"about 4,500"* (4,000–5,000), and `t89` E-6 holds the entered-plan
  range.
- `v626` is registered by the registrar (383 sites) and by hand: `t1` and `t4` get their own value-map arms, `t33` PINS (unchanged), and
  `t45`, `t47`, `t48`.

**Counts**, from the full suite run from the packaged copies:
- **8,693 app checks across 88 app suites, 0 failed, 0 DIED**;
- MC parity 10/10, with no intended difference;
- tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12;
- GRAND **8,823**.

Against v6.25, no existing suite's current-leg count moved, `t66` and `t85` included. On the prior leg `t88` reads 19 where it read 15, because
the prior leg is now v6.25, which carries the column it pins.

**Controls.** `qa/tools/controls_v626_ai_rules.py` (repo-only): **19 of 19 as expected**, each planting one defect back:
- the rules dropped from the Anthropic request, or from a Local Model's;
- the rules sent twice, or written into the stored summary;
- the precedence line removed;
- the old *Section 2* header, the LTC sentence, the survivor option as fact, a spouse for a single household, a single household's pension
  given a survivor, the success threshold dropped, the Roth amount dropped;
- each disclosure removed (the Ask AI tab, the master-prompt section, §10's row, §13, the cost range, METHODOLOGY §11);
- the unmutated run.

Every file was restored and hash-checked.

**Independent reviews.**
- **The scope** was reviewed before Steve saw it: no blocker; ten findings, all taken. Among them were the Grade tab's directives (F-22), the
  example's directive sections, the cost passage's false lower end, two more `t66` pins and the weakened `t85` D-7, and the live context's
  stated facts (DC-6).
- **The build** was reviewed by an agent that had not seen it: no blocker; three should-fix and five notes, all taken or recorded:
  - the Field Manual stated what the model *does*, where it can only say what the model is *told* — reworded;
  - a single household's pension still had a survivor — removed, pinned (D-4) and controlled (C16);
  - the live context's *"success="* and Roth line stated figures without their meaning — fixed (D-6, D-7, C17, C18);
  - `t89` B-9 could pass with no preview, and A-7 with no v6.25 source — both tightened;
  - the controls lacked two disclosures — added (C14, C15);
  - METHODOLOGY §11's *"nothing else"* still omitted the conversation and the briefing's other forms — rewritten;
  - the ÷ 4 token figure is unverified against a tokenizer — recorded above.

  Two checks the review named still have no control of their own: `t89` D-5 (a couple named as two) and E-7 (the example's cost figure).
- **What the review confirmed:** the two senders and nothing else; that the header is stored nowhere; that the preview equals what is sent,
  byte for byte, on three plans; that the single flag cannot go stale after a save; the four version sites; and that every other `qa/`
  change is version registration.

⚠ **Owned.**
1. The scope's first draft said a no-directives rule is *"the rule the app already follows"*. The Grade tab does not follow it (F-22). Found
   by the scope's review.
2. The first build's Field Manual sentence said the assistant *is* educational and *is not* an adviser — claims about a model's behaviour
   that no test can make. Found by the build's review.

**Provenance.** Source `6173cbbacee22df0896fd41351ce1314` · built `index.html` `23407af94f3b82197e7ddf1f09840264` (vite 5.4.21, `npm ci`; the immediately-prior v6.25 rebuilt byte-identically to
`a5d234fe…`) · `smoke_built` 22/22.

## v6.25 — My Data's holdings table gives plan type its own column (F-21)

**A PRESENTATION release.** No figure, engine or stored field changes, so METHODOLOGY does not change. The scope is
`docs/SCOPE_F21_HOLDINGS_PLAN_TYPE_V625.md` (repo-only, fulfilled). Steve, with a screenshot of My Data: *"under the My data tab in the
retirement, the fields don't line up (or it confusing what ticker the tax type belongs to. They don't line up"*; then DC-1 (a) *"Own
column"*. Built on v6.24 (source `2ff32ac0…`).

**What was wrong (v6.24, measured in Chromium on the built page at 1440 px).** My Data's *Retirement holdings* table had eleven columns.
Its Tax type cell held two dropdowns stacked: the tax type and, for a row with Traditional dollars, the plan type (added at v5.91). The
second had no column header, and rows had no divider. The spacing between a row's two dropdowns was about the spacing between rows (32 and
34 CSS px, top to top), so the plan type read as the next ticker's.

A sibling in the same table, found measuring it: the footer's *Total annual fees →* spanned nine columns where eight stood before
*$/yr fee*. So the fee total ($652 on the example) sat under *Contrib split %*, the contribution total under the delete column, and a
fourth footer cell ran past the table's last column (to x = 1403 against a header ending at 1097). It had been so since the footer was
written.

**What changed.**
- **A *Plan type* column** after *Tax type*, headed, with the plan-type help as its tooltip. It holds the plan-type dropdown for a row with
  Traditional dollars and a dash for a Roth row. The dropdown's label, options, value and handler are unchanged; only its cell moved.
- **One control per cell**, and **a divider under each row**. Rows are one line high: 66–67 px → 35–36 px in Chromium.
- **The footer's span stays nine**, which with the new column is the nine columns before *$/yr fee*: each total sits under its own column.
- The table's minimum width grows by the new column (880 → 1000 px); on a narrow screen it already scrolls inside its own box.
- **Field Manual §13** records the change. **The four version sites** read v6.25.

**What it moved.** No figure. `t2` parity 10/10 with no intended difference; `t33` PINS for v6.25 equal v6.24's, confirmed by running.

**Tests.** New suite **`t88`**, run on both legs, by structure (jsdom does no layout):
- **§A, on the example:** a *Plan type* column after *Tax type*; every row as many cells as the header; no cell with more than one control;
  the plan-type dropdown in its column on every row; a divider under each row; the footer's label spanning exactly the columns before
  *$/yr fee*, each total under its own column, and the footer as wide as the header.
- **§B:** a row switched to Roth has no dropdown and shows a dash; switched back to Traditional, its dropdown returns in its column with the
  plan type it had. A plan type chosen in the new column is stored by Save & Apply and shown on return.
- **§E:** the Field Manual sentence, read by AST.

`t88` runs **19** current and **15** on the v6.24 leg, which pins the stacked cell, the missing header and the footer one column too wide
as dated `[KNOWN DEFECT 2026-10-21, F-21]` checks. Row heights are a layout fact: measured in Chromium at the build (scope §6).

**Counts**, from the full suite run from the packaged copies:
- **8,612 app checks across 87 app suites, 0 failed, 0 DIED**;
- MC parity 10/10, with no intended difference;
- tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12;
- GRAND **8,742**.

**Existing suites.** `v625` is registered by the registrar (381 sites) and by hand: `t1` and `t4` get their own value-map arms, `t33` PINS
(unchanged), and `t45`, `t47`, `t48`. No existing suite's current-leg count moved. On the prior leg `t87` reads 73 where it read 43, because the prior leg is now
v6.24, which carries the fix it pins. Every suite that touches a holdings dropdown finds it by its
options or its label, never by position (the scope's census).

**Controls.** `qa/tools/controls_v625_columns.py` (repo-only): **8 of 8 as expected**, each planting one defect back — the dropdown back
under the tax type, the header removed, the footer one column too wide, no divider, the Roth cell empty, the handler dropped, the Field
Manual sentence removed — and the unmutated run. Every file was restored and hash-checked.

**Independent review.** The build was reviewed by an agent that had not seen it: no blocker; three should-fix and three notes, all taken
(scope §7). Two were tests: nothing checked a Roth row made Traditional again (now `B-00`/`B-2b`; control C6 fires it), and the v6.24 leg
did not pin the footer's extra column (now `A-7`). The rest were the scope's wording. The review confirmed by parser and in Chromium the cell
counts on both builds and both branches, each total's column, the unchanged dropdown, that nothing else in the app or Field Manual says
where the dropdown sits, the four version sites, and that every other `qa/` change is version registration.

⚠ **Owned.** The scope's first draft said the v6.24 table had twelve columns; it had eleven. Found by the review.

**Provenance.** Source `d7df32a9a3091fc550eb1a56646c4270` · built `index.html` `a5d234feb1be2a58c584a72e14acd348` (vite 5.4.21, `npm ci`;
the immediately-prior v6.24 rebuilt byte-identically to `8663f198…`) · `smoke_built` 22/22.

## v6.24 — My Data keeps each expense row's months (D-52); the leave dialog's save saves (D-59)

**A MODELLING release.** METHODOLOGY gains *My Data keeps each expense row's months (v6.24)*; its v6.21 D-52 bullet is closed and corrected.
The scope is `docs/SCOPE_D52_EXPENSE_MONTHS_V624.md` (repo-only, fulfilled). Steve, *"Let's do D-52."*, then all five decisions as
recommended: DC-1 (a) *"Show them"*, DC-2 (a) *"Split at retirement"*, DC-3 (a) *"Split + end at horizon"*, DC-4 (c) and DC-5 (a). On
D-59, found at the build: *"Fix it in v6.24"*. Built on v6.23 (source `a683637e…`).

**What was wrong (v6.23, measured by driving the real Save & Apply).** Every engine reads the expense table to the month. My Data's editor
read each row's year only. `buildExpenses` wrote a monthly row back as January–December and a one-time row as June. It did this on every
Save & Apply, every draft and every Export Backup, edited or not.

One unedited save of the example re-dated 31 of its 35 rows:
- 2029 paid for both homes all year: table spending $126,280 → $157,720 (2028 $81,300 → $85,800, 2034 $93,040 → $96,240).
- With the portfolio held fixed, the Withdrawal tab's end balance fell $89,825.
- The post-retirement monthly figure rose from $8,170 to $10,810.

A guided-setup table saved in My Data doubled its retirement-year spending ($81,000 → $162,000). The loss cannot be undone: a second save
changes nothing more, and no exported backup keeps the months. The save also dropped each row's notes.

Two siblings:
- the editor's *Before retirement* default ran through December of the retirement year, but the model retires on 1 January;
- the guided setup split its rows at June/July and stopped spending in 2079 (D-54).

**What changed.**
- **The editor shows and keeps months (DC-1 (a)).** A month selector sits beside each year, one for a one-time row. A row opens with its
  stored months and is written back with them. Every other field passes through, notes and unknown fields included. An unedited save,
  draft or export stores each well-formed row as it loaded: an unedited date is written back verbatim (`"2029"` and `"2026-03-15"`
  included), and an unedited numeric amount keeps its cents. METHODOLOGY lists what is still normalised. One item applies to well-formed
  rows too: a one-time row's phase follows its date (no engine reads it). A text amount becomes a number.
- **The defaults split at the retirement date (DC-2 (a)).** *Before retirement* ends in December of the year before the retirement year;
  *After retirement* starts in January of it. Both read the editor's live retirement-year field.
- **The guided setup (DC-3 (a))** splits at the retirement date and runs its second row to the plan's horizon. A plan retiring this year
  gets one row. D-54 is closed for new wizard plans.
- **Plans already saved (DC-4 (c))** keep their re-dated rows. The editor's footnote now always carries a line telling a plan saved before
  v6.24 to check its months. Older guided-setup plans are told they still split at June and stop in 2079, there and in Field Manual §13.
- **A half-typed retirement year** (outside 1900–2200) no longer drives the *When* defaults; the saved plan's year does.
- **Amounts (DC-5 (a))** typed or converted in the editor are whole dollars a month, as before, and the footnote says so. The footnote
  also says where a one-time cost is charged: the Monte Carlo in its quarter, the year-by-year tabs in its year.
- **The Field Manual's** My Data table says what is kept, and §13 records the change.
- **The four version sites** read v6.24.

**D-59 — found at the build, fixed (Steve's decision).** The unsaved-edits dialog's **SAVE & APPLY, THEN LEAVE** saved nothing from v5.9.2
to v6.23. It switched tabs, then called the editor's save 40 ms later. By then the editor had unmounted and unregistered the save. Confirmed
in Chromium on the live v6.23 page: the tab's own Save & Apply stored an edit; the dialog's button stored nothing, and the dashboard kept the
old plan. The button now saves in its own handler, after setting the remembered tab to the target. The Field Manual §13 says so.

**What it moved.** **The example as it loads: no figure.** No engine changed: `t2` parity 10/10 with no intended difference, and the
Withdrawal tab is byte-identical in `domdiff`. An unedited save now stores the table exactly as loaded (`t87` A-1, A-8). §B restates that
at the engine level, with the portfolio held fixed. On the example and the wizard table it compares, bit for bit:
- `tableYearExpense` for 2026–2075;
- Engine D's schedule;
- the Monte Carlo's tax schedule;
- both seeded Monte Carlo engines;
- the headline monthly figures and the *after the payments end* figure.

A row added from v6.24 with *Before retirement* costs twelve months less in the retirement year — they were a double count, so this is
optimistic only against v6.23. A wizard plan built from v6.24 moves by six months of its pre/post difference in the retirement year, either
way, and it spends after 2079, which is conservative.

**Found and filed, not fixed:** MissingFeatures **D-58**. An unedited Save & Apply also stores spouse A's pre-tax contribution from the
per-paycheck fields; the example's $2,500 a month becomes $0. This is conservative, and disclosed since v5.10. **D-56** is extended: a blank
year falls back to today's year. OPERATIONS **§C4** gains two traps: an unedited save is not a no-op on the portfolio, and a DOM remount does
not reset the plan.

**Tests.** New suite **`t87`**, run on both legs. The v6.23 leg pins each defect as a dated `[KNOWN DEFECT]`; D-59 has its own tag.
- **§A, the round trip**, through the real controls:
  - on the example: Save & Apply and a second save, Export Backup, the draft autosave, and the draft's restore;
  - on every fixture household: Save & Apply;
  - the v6.21 car rows: their dates;
  - a backup with cents, notes and an unknown field: Save & Apply and the leave dialog's save, which also lands on the chosen tab;
  - the wizard's v6.23 table;
  - by name: the edge rows the editor normalises, and dates it cannot have written (`"2029"`, `"2029-4"`, a day, a text amount);
  - the stored Ask AI EXPENSES line.
- **§B, nothing moves.** The engines before and after an unedited save, as listed under *What it moved*.
- **§C, edits:** year and month edits, every *When* default, the live retirement year (and a half-typed one), a plan retiring this year,
  and the preview read by month.
- **§D, the guided setup** driven through its screens: the default, a horizon past 2079, single, and retiring this year.
- **§E, rendered and by AST:** the footnote (with its older-plan and older-wizard lines), the header, the selectors, the preview; no date
  template in `buildExpenses`; no year slice in the editor; the Field Manual and METHODOLOGY.

**Counts**, from the full suite run from the packaged copies:
- **8,548 app checks across 86 app suites, 0 failed, 0 DIED**;
- MC parity 10/10, with no intended difference;
- tooling: `t21` 64, `domdiff` 32, `sets` 12 + 12;
- GRAND **8,678**.

`t87` runs **73** current and **43** on the v6.23 leg. It ends with `A-9c`/`A-9d`, which pin the leave handler's order by AST.

**Existing suites.** `v624` is registered by the registrar (378 sites) and by hand: `t1` and `t4` get their own value-map arms, `t33` PINS
(unchanged, confirmed by running), and `t45`, `t47`, `t48`. `t84` G-11 flips from its June pin to March, as the scope said it would. Nothing
else moved:
- the ten suites that press Save & Apply are green with unchanged counts;
- the layout suites `t45` (390 px) and `t48` (24 px targets) are green on the new selectors;
- `t86` runs 44 on both legs, down from 58: its v6.22 → v6.23 pair sections take their designed, printed skip in a v6.23 → v6.24 run folder;
- `domdiff` runs 32, down from 35: its v622 → v623 mask arm no longer applies.

**Controls.** `qa/tools/controls_v624_months.py` (repo-only): **26 of 26 as expected**, each planting one defect back:
- the January–December write, the June write, a year-only load;
- the selectors hidden, the pass-through removed;
- each old default and each old wizard boundary;
- Export Backup, the draft and its restore through the old builder;
- an unedited amount rounded, a text amount kept, a stored date losing its year, verbatim dates removed, a half-typed retirement year;
- the preview by whole year;
- each new disclosure sentence removed;
- the leave dialog's old timer, and the remembered tab not set;
- the unmutated run.

Every file was restored and hash-checked. One control (C17) was MISSED on the first full run; that is owned item 3.

**Independent reviews.** The scope was reviewed before Steve saw it: 13 findings, all taken. Among them was the portfolio move
behind D-58, so §B holds the portfolio fixed.

The build was reviewed by an agent that had not seen it: 15 findings, no blocker, all taken or recorded (scope §7). Three were code:
- a stored date with no two-digit month (`"2029"`, `"2029-4"`) lost its year on save — now every unedited date is written back verbatim;
- a text amount was kept as text — now saved as the number;
- a half-typed retirement year drove the defaults.

The rest:
- one test (A-4b) could not see a re-dating, and control C1 reported it MISSED — it now compares with the table as loaded;
- older wizard plans were said to be disclosed and were not — now they are;
- the draft's restore and the month-aware preview were untested — now tested;
- four undocumented normalisations — two removed, two stated;
- the docs' coverage claims were reworded to what runs;
- copy and cosmetics.

Two items are recorded, not fixed: the wizard with a cleared retirement year (with D-56), and the leave path if a save were rejected
(D-59's residual, unreachable in practice).

The review confirmed by parser:
- the three `buildExpenses` callers;
- that no remaining path builds a date from the year alone;
- the sibling census (0 deferred reads of an unregistered channel on v6.24);
- the four version sites;
- the −$89,825, by its own re-dating against the v6.23 module.

⚠ **Owned.**
1. The scope's first draft said an unedited save "moves nothing". It also moves the portfolio (D-58); found by its review.
2. Three ships (v6.21, v6.22, v6.23) each added a `TESTING.md` per-suite line and moved none, so the page held six where it keeps three. The
   four oldest move to the archive now. The archive's manifest row had also stopped at v6.07's line; corrected.
3. The first D-59 fix saved and then landed back on My Data. `t87` passed it, because it checked only the stored table. A Chromium check of
   the built page found it. The harness cannot see it either (jsdom flushes the effect that records the tab), so A-9d pins the handler's
   order by AST, with control C17.

**Provenance.** Source `2ff32ac0792535e62510afe3d881b5fb` · built `index.html` `8663f198ed4ff2c8153fe3414be1a097` (vite 5.4.21, `npm ci`;
the immediately-prior v6.23 rebuilt byte-identically to `34455a91…`) · `smoke_built` 22/22.

## v6.23 — the built-in part-time work for spouse B is the example's alone (D-49)

**A MODELLING release** — METHODOLOGY gains *Built-in work is the example's alone (v6.23)*. `docs/SCOPE_D49_WORK_TAPER_V623.md` (repo-only,
fulfilled): Steve, *"yes"* (to scoping D-49), then DC-1 *"Example only"*, DC-2 *"Notice until saved"*, DC-3 *"Never"*, DC-4 *"Fix all now"* —
all (a). Built on v6.22 (source `88d476c3…`).

**What was wrong (v6.22, measured).** `spouseBWorkTaper` pays $20,000, $18,000 and $15,000 of spouse-B wages in the retirement year and the
two after, and its one test was *no income streams* — so every such plan was paid them: Start Fresh, the guided setup, a backup, and single
plans, which have no spouse B. Its comments said "EXAMPLE-DATA ONLY". The example's spouse B does work (its demo prompt says so); on any
other plan the wages were income nobody entered. The Withdrawal tab (Engine D) spent them as cash — optimistic: its end balance $89K–$164K
higher across four households and two presets. Engines A, B and C and the Roth tab's ladder taxed them (A and B with payroll tax), the
Monte Carlo (from v6.20) paid their tax without receiving them, and What-Breaks paid it through Engine A — conservative: about $7,000
(married) or $7,500 (single) of tax in the three wage years. On a single plan the Roth tab's best cell moved from *fill the 12% bracket*
to *no conversions*, a near-tie either way. **Siblings, same family:** the Withdrawal tab's Step 1 told every plan it takes "Spouse B work
income"; the Taxes tab named every job row, any owner, "spouse B's earned income"; MissingFeatures said Engines A–D "credit" the wages
(only D does); METHODOLOGY said streams reach What-Breaks (they reach neither it nor Backtest — D-57) and that the Roth ladder's
earned-income term is narrower than Engine C's (it is the same sum).

**What changed.**
- **The wages reach the example only (DC-1 (a)).** `builtinWorkApplies()` — no streams, married, the example's holdings (the rule v6.22 uses
  for the example's text) — is the taper's first statement; the six engine reads are unchanged. It is read on each call, not cached, because
  a load or `setPortfolio` replaces the plan (measured cost negligible).
- **A single plan gets none (DC-3 (a)),** the example made single included.
- **A plan saved before v6.23 that loses them is told so (DC-2 (a))** on My Data and the Monte Carlo tab, with how to enter work; the Monte
  Carlo's notice says what that tab lost — the tax on wages it never paid in. `workRowsV623: true`, written by the example, Start Fresh, the
  guided setup and Save & Apply, ends it; adding a job row in My Data's draft hides it at once. Nothing in the plan changes until it is saved.
- **The wording (DC-4 (a)):** the Taxes tab's line *Earned income (job rows)* (on the example *…and the example's built-in work*); the
  Withdrawal tab's Step 1 *other income (income streams)* (on the example *…and the example's built-in work*) and its Work-column note; My
  Data's streams note (which also no longer says streams reach every projection); the Field Manual's limitations entry, Monte Carlo entry,
  streams answer (Backtest and What Breaks named as the exceptions) and D-10 sentence; METHODOLOGY's streams paragraph, D-10 residual,
  payroll section and v6.20 bullet; the source comments; the four version sites.

**What it moved.** **The example: no figure** — all ten `t2` fingerprints byte-identical (parity 10/10, no intended difference
declared); every engine, the bridge, the tax schedule, the Roth strategies and both Monte Carlo engines bit-identical (`t86` §B); its
Withdrawal, Taxes and IRMAA tables figure-identical (`domdiff`, with the wording masked). Its wording changes on the Withdrawal tab, the
Taxes tab, My Data and in the Field Manual. **Every other plan with no streams** loses the wages, exactly as v6.22 with a $0 stream
(`t86` §C, every engine bit for bit): the Withdrawal tab's end balance falls, tax in the wage years falls, the Monte Carlo rises slightly.

**Found and filed, not fixed:** MissingFeatures **D-57** — Backtest and What-Breaks credit no income stream (conservative). **D-49**'s
residual, now the example's alone: its wages are built in, the Monte Carlo pays their tax without crediting them, and the Income tab holds a
stream's first-month amount for a whole phase. UsabilityFlaws **F-20** — the Income tab's stream list scrolls sideways at 390 px for a plan
with streams (`t45` runs on the example, which has none). OPERATIONS **§C4** — `t2` and `t6` write `/tmp` files keyed by tag alone, so two
full suites at once corrupt parity (seen at the scope: 10/10 reported where 3/10 was true).

**Tests.** New suite **`t86`** — **58** on v6.23, **25** on v6.22 (that leg pins each defect as a dated `[KNOWN DEFECT]`). §A who is paid,
by execution and AST (the rule's three tests; the taper's only gate; six call sites; the marker's four writers, each named; the loader's
flag). §B the example across the pair at two presets and three sliders, both Monte Carlo engines seeded. §C seven other plans on v6.23 equal
v6.22 with a $0 stream. §D single plans. §F the fixture households, married and single. §E rendered: the notices (Start Fresh, single,
ended by a draft job row and by Save & Apply, absent on the example, Start Fresh and a plan with a stream), the Roth ladder's MAGI (the
sixth read, which only a render reaches), every wording site. §G the Field Manual and METHODOLOGY.
**Existing suites, each change attributed.** ⚠ Five fixtures ran on the taper without saying so — an empty `incomeStreams: []` switched it
ON — and moved when it stopped reaching them. The married ones **declare the wages they ran on** as job rows (`qa/tools/example_work_rows.mjs`,
v6.22's DC-6 precedent), so every figure stays on both legs: `t20` (E2's exact $724,266), `t40` §C (its C0 residual now reads Engine D's
`workAll_y`, where rows land), `t71`'s IRA households (D-1 to D-3). The single ones are **re-pinned**: `t16` case 2 — the single filer's
tax is now compared with married figures on the same MAGI (2029: $6.6K shown against $4.4K; it was `> $9K`, a figure that carried the
wages); `t43` F-3 / F-4, controls that move once — 2030 $81,701.22 → $78,594.39 and 2039 $104,896.41 → $104,055.33 (and on each
attribution table), each equal to v6.22's with a $0 stream on all three tables, every Engine C row. `t83` I-8 and `t84` H-2 read the new
Field Manual sentences on v6.23. `t29` gains the `example_work` census row (OPERATIONS §K1: on the example the wages are its own, so a leak
could not be seen there; 88 → 91), and its payroll row reads the app's own taper — exported on both legs, so **the v6.22 leg's payroll row
now reads that leg's own rule too** (single plans included; the structural copy it replaces left them out; both legs green).
`domdiff` gains a v622 → v623 arm (Step 1, the Work-column note and the Taxes label masked, each exactly once; every figure identical).
`t33` PINS gains `v623` (unchanged, confirmed by running).
Controls `qa/tools/controls_v623_work.py` (repo-only): **27 of 27 as expected** — the rule without its holdings or single test, the taper on v6.22's
test, the loader's flag never set, ignoring the marker or read from the example, either notice never shown or shown on the example, the
notice kept after a draft job row, the old Monte Carlo wording, the marker missing from each of its four writers, each old wording back, and
the unmutated run; every file restored and hash-checked.

**Independent reviews.** The scope was reviewed before Steve saw it (18 findings, all taken — among them the recommendation's change from
visible rows to the example only, after the review showed the rows moving the example's Income tab and its phone layout). The build was
reviewed by an agent that had not seen it (12 findings, no blocker, all taken): the Monte Carlo notice said that tab lost work income when it
only ever paid the tax; METHODOLOGY stated a prototype's "26 tabs identical" as the release's and carried the scope's wrong range; the D-10
correction left "the last two terms" and a stale heading; four wording sites the scope missed (the streams answer, My Data's streams note, the
Work-column note, Step 1 omitting the example's own work); `t86` reached neither the ladder nor each marker writer by name; the My Data
notice outlived a draft job row; and smaller items. It confirmed by parser the six reads and the one gate, the four version sites, the Field
Manual's changed sentences, and every save, load and Export path.

⚠ **Owned.** (1) The scope's summary range for the Withdrawal tab, $94K–$163K, was wrong; its own table gives $89K–$164K (corrected in the
scope's §7 and METHODOLOGY). (2) The first build's Monte Carlo notice told a plan its Monte Carlo figures had lost work income; they had only
lost a tax, and rise. (3) The scope measured two prototypes' suites in parallel, and parity read the other's fingerprint (10/10 reported,
3/10 true); re-run alone, and now a rule (§C4).

**Registered:** `v623` by AST (370 sites), `t1`'s and `t4`'s version strings, `t33`'s PINS and the three Python suites by hand.
`runsuite.sh` runs `t86` on both legs.

**Suite, run from the packaged copies:** **8,427 app checks across 85 app suites** (the eight `-spend617` and seven `-table620` attribution runs included), 0 failed, 0 DIED; MC parity 10/10 (no intended difference); tooling `t21` 64, `domdiff` 35, `sets` 12 + 12; **GRAND 8,560**. Per-suite counts are `TESTING.md`'s v6.23 line; against v6.22's line the counts that moved are `t29` 88 → 91 (the `example_work` row), `t85` 53 → 50 (its §C, the v6.21 → v6.22 pair, takes its designed skip in a run folder without the v6.21 source, as `t84`'s did at v6.22) and `t86` is new (58; 25 on the v6.22 leg); every other current-leg count is unchanged — the five moved fixtures keep their counts. `domdiff` 32 → 35 (the v622 → v623 arm's three mask checks).

**Limitations, disclosed** (METHODOLOGY *Simplifications, stated*; Field Manual): the example is recognised by its holdings; the example's
wages are still built in and not credited by the Monte Carlo, the Income tab, Backtest or What-Breaks (D-49's residual); D-57.

**Provenance.** v6.23 · source `a683637e75ce6816cd9a077644534542` · built `index.html` `34455a918eb2c65bb2d34841fcedafbf` · `smoke_built` 22/22. Suite run from the packaged copies (`mk_runfolder.sh v622 v623` on a fresh clone of `c870873` with the package applied): 8,427 app checks across 85 app suites, 0 failed, 0 DIED; MC parity 10/10; tooling `t21` 64, `domdiff` 35, `sets` 12 + 12 — GRAND 8,560. Controls 27 of 27 on a copy of a run folder built from the workspace, whose files equal the package's byte for byte; every file restored and hash-checked.

## v6.22 — a new plan keeps no one else's facts: the example's master prompt, income and expense table (D-53)

**A MODELLING release** — METHODOLOGY gains *A plan's facts are its own (v6.22)*. `docs/SCOPE_D53_PROMPT_V622.md` (repo-only, fulfilled):
Steve, *"let's go with d-53"*, then DC-1 *"Facts + clear"*, DC-2 to DC-5 *"All as recommended"*, DC-6 *"Pay none, say so"*, DC-7 *"Refuse
the backup"* — all (a); DC-8, found by the build's review, *"Close it"* — (a). Built on v6.21 (source `f7802df1…`).

**What was wrong (v6.21, measured).** The register said a new plan with no state was taxed as the example's Florida. It was wider. The
example household's facts — both dates of birth, its plan-to ages (80, 87), its retirement year, Florida at 0%, its home ($450,000, a
$120,000 mortgage at 4.25%) — lived only in its master prompt, and every reader fell back to the master prompt: the plan timeline, My Data's
starting values, the Ranking tab's home and net worth, and Ask AI, whose system prompt begins with it. A load that brought no prompt kept the
one already held — the example's at the landing screen. So a Start Fresh plan was the example's household in every timeline fact and its
home; a guided-setup plan took its Florida (state step skipped) and its home; one Save & Apply stored them as the plan's own, and the state
name has no input to retype. The guided setup run from My Data, or a backup without a prompt, kept the previous plan's prompt the same way
(measured: an Oregon plan, then a blank load, read Oregon), and Start Fresh over an unreadable stored plan left its prompt key behind.
**Siblings, same mechanism:** a plan with no Social Security or pension figure was paid the example's $3,300, $1,300 and $400 a month, the
warning banner firing only while a prompt was held (so the fix above would have silenced it); a backup with no expense table kept the table
already held (the example's 35 rows at the landing screen).

**What changed.**
- **The example describes itself (DC-1 (a)).** `DEFAULT_PORTFOLIO` carries the ten facts as fields, each equal to what the app's own parsers
  read from the demo prompt (`t85` B-3 computes them live).
- **A load without a prompt holds none**, the example's own path holds the demo (set by the loader, not left to what was held), and
  storage keeps what memory keeps: the six plan-loading callers pass the loader's result, `""` deletes the key, an omitted argument leaves it.
  The name extraction and the Social Security parse read the loader's result too.
- **DC-8:** the example's own text arriving with holdings that are not the example's — a key v6.21 could leave in storage after *Load sample
  data* then the guided setup or an import, or an old backup — is not taken, and a stored key of that kind is dropped.
- **My Data names what is not entered (DC-2).** A placeholder date of birth or retirement year starts blank, and a notice says what the
  model uses meanwhile: born September 1963 / March 1966, retiring 2029, planning to 90 (the timeline's placeholders, not the example's).
- **No state, said plainly (DC-3)** on the Taxes tab (footnote and labels), the Roth tab's rules box and My Data's state control. No sentence
  points at a master prompt any more — the 0% footnote, the Roth header, the Survivor tab and Ask AI's preview were reworded.
- **The Field Manual (DC-4)** says what Ask AI is sent (§09), what the banner now means (§04), and what changed (§13). The finding that the
  demo prompt's ground rules reach only the example is filed as D-55.
- **A plan saved earlier with the example's facts is told so (DC-5)** in My Data — dates and plan-to ages, home, or Florida with no state
  chosen — when its holdings are not the example's. Nothing is changed.
- **Income a plan never entered is paid $0 (DC-6)**, named by the banner whether or not a prompt is held; a flagged block a past load stored
  is zeroed.
- **A backup with no expense table is refused (DC-7)** with a plain message; an empty table is accepted.

**What it moved.** **The example: nothing** — all ten `t2` fingerprints byte-identical (parity 10/10, no intended difference declared), the
Withdrawal tab byte-identical and the Taxes and IRMAA year-tables figure-identical (`domdiff`), its My Data, Ranking and Roth values
unchanged; the one change on its tabs is the 0% footnote's wording. A plan saved through My Data: nothing (it keeps what it stored; DC-5
names example facts). A Start Fresh or guided-setup plan from v6.21 or earlier never saved through My Data, on its next load: a Start Fresh
plan's dates of birth become the placeholders and its plan-to ages 90 / 90 (from 80 / 87 — a longer horizon, the conservative direction);
either loses Florida for no state (0% both ways); the Ranking tab's home becomes its flagged fallback. A plan missing an income figure (a
hand-made or old backup) is paid less.

**Found and filed, not fixed** (MissingFeatures): **D-55** — Ask AI's ground rules (*"Educational Only … do NOT recommend target asset
allocations or specific securities"*) reach only the example. **D-56** — example-valued defaults that remain: the as-of date when a plan has
none, Spouse B's claim age 63, the 2029 placeholder, the Roth tab's 5-year-rule lines. `ARCHITECTUREIssues.md` **E-32** — two dead load
paths (`handleReload` with `STATE_CARRYOVER`; the landing screen's file statuses).

**Tests.** New suite **`t85`** — **53** on v6.22, **48** on v6.21 (that leg pins each defect as a dated `[KNOWN DEFECT]`).
§A the loader: Start Fresh, both guided-setup routes, a backup without a prompt, a prompt cut at the cap, both example paths, a non-string
prompt, DC-8. §B by AST: the loader writes the prompt on every path, `saveToStorage` deletes for `""` and every plan-loading caller passes
`MASTER_PROMPT`, the ten fields equal the parsers' reading of the demo prompt (each parser asserted to match), no getter or insert reads the
example's income. §C the pair: the example's timeline, income and prompt the same at both. §D rendered: a first visit and Start Fresh (My
Data blank, the notice, Save & Apply storing none of the example's facts, a reload), the no-state wording on three tabs and a manual rate,
Ask AI's preview before any save, a stored Start Fresh plan reloading with placeholders, a pre-v6.22 example still whole (no migration), an
unreadable stored plan under Start Fresh and *Use example data*, the DC-5 notice, DC-8 from storage, the income banner, backups (a non-string
and an over-long prompt, no expense table, an empty one). §E income: blocks without amounts, absent, absent from the form, flagged and
stored, and the example.
**Existing suites.** `t37` A6-4 / A6-6: a non-string prompt is still rejected, and the plan then holds none (it was the previous plan's).
⚠ **`t20`** had declared `incomeSources: {}` since v5.37 and so ran on the example's inserted income without saying so; DC-6 made that $0,
and the fixture now states the same amounts — every `t20` figure unchanged on both legs. `t29` gains the `demo_prompt` census row (OPERATIONS
§K1: on the example the held prompt is its own, so a leak cannot be seen there; ON on both legs) and C-prompt-1; `t33` PINS gains `v622`
(unchanged, confirmed by running); `t84` G-3's name. `t84`'s §B/§C (the v6.20 → v6.21 pair) take their designed skip in a run folder without
the v6.20 source, as `t83`'s did at v6.21: 51 on both legs (63 → 51).
Controls `qa/tools/controls_v622_prompt.py` (repo-only): **24 of 24 as expected** — the loader's old rule, the example's path not setting the demo,
the key never deleted, Import storing the raw argument, a field drifting from the demo prompt, a parser defaulting again, My Data pre-filling
a placeholder, either notice never shown or shown on the example, each no-state sentence back, each income getter and insert back on the
example, flagged blocks not zeroed, the banner keyed on a prompt, a backup without expenses accepted, the guided setup's save omitting the
prompt, DC-8 off, and the unmutated run; every file restored and hash-checked.

**Independent reviews.** The scope was reviewed before Steve saw it (22 findings, recorded as 16 in its §6, all taken: the income banner DC-1 would have silenced,
the expense carry-over, the wording sites, the storage design, tests that could not have passed as written). The build was reviewed by an
agent that had not seen it (18 findings): it confirmed the loader, storage, fields, parsers, notices, income, the refusal, the Field Manual,
the four version sites and the registrar's tags, and found **DC-8** (asked and decided), the inserted Spouse B block's claim age moved
63 → 67 against the scope's own out-of-scope list (reverted), three more master-prompt sentences, and stale comments and names — all fixed.

⚠ **Owned.** (1) The scope's §0.9 said only an old backup could carry the demo text beside another plan; a stored key could, reachable in
the app at v6.21 — the build's review found it, and DC-8 closes it. (2) The first build changed the inserted Spouse B block's claim age, which
the scope had put out of scope; reverted. (3) `t85`'s first draft read the example after other plans in the same module, which the app never
does (the landing's *Use example data* is only reached on a fresh page), and its D-7 pin on the v6.21 leg was `true`; both fixed before the
run counted.

**Registered:** `v622` by AST (366 sites), `t1`'s and `t4`'s version strings, `t33`'s PINS and the three Python suites by hand.
`runsuite.sh` runs `t85` on both legs.

**Suite, run from the packaged copies:** **8,339 app checks across 84 app suites** (the eight `-spend617` and seven `-table620` attribution runs included), 0 failed, 0 DIED; MC parity 10/10 (no intended difference); tooling `t21` 64, `domdiff` 32, `sets` 12 + 12; **GRAND 8,469**. Per-suite counts are `TESTING.md`'s v6.22 line; against v6.21's line the counts that moved are `t29` 85 → 88 (the `demo_prompt` row), `t84` 63 → 51 (the designed skip above) and `t85` is new (53; 48 on the v6.21 leg); every other current-leg count is unchanged. `domdiff` 41 → 32: its v6.20 → v6.21 arm does not apply to this pair, and on v6.21 → v6.22 every compared table is identical.

**Limitations, disclosed** (METHODOLOGY *Simplifications, stated*; Field Manual): the placeholders remain the engines' values until a fact is
entered; the example is recognised by its holdings; D-55 and D-56 above.

**Provenance.** v6.22 · source `88d476c346ecb76bfe522487eb1b582e` · built `index.html` `5aaca5ba443a94faa4a8582ebd6d96b0` · `smoke_built` 22/22. Suite run from the packaged copies
(`mk_runfolder.sh v621 v622` on a clone with the package applied): 8,339 app checks across 84 app suites, 0 failed, 0 DIED; MC parity 10/10; tooling `t21` 64, `domdiff` 32, `sets` 12 + 12 — GRAND 8,469.
Controls 24 of 24 on a copy of that run folder, every file restored and hash-checked. `package_check` on the package, a fresh clone, the workspace and the live pool: every pre-upload check
green (J-1, J-2, K-4 and K-6 wait for the upload); against a simulated post-upload pool and a clone carrying the commit and the mode fix, green
except H-1 to H-3, which fetch the live repo. `package_check_controls` (pre-ship clone, simulated post-upload pool, the prior clone set, an ops
package for P15): 66 behaved as designed, 0 did not, 1 skipped (P58–P61 need a handover package).

## v6.21 — a car is an expense row; the plan's own "after the payments end" figure, Stress benchmark and state line (D-42, D-43, D-47, D-50)

**A MODELLING release** — METHODOLOGY gains *Cars are expense rows (v6.21)*. `docs/SCOPE_D42_CAR_V621.md` (repo-only, fulfilled): Steve,
*"D-42+D-43, add D-47/D-50 (Recommended)"*, then DC-1 *"Expense rows"*, DC-2 *"Add visible rows"*, DC-3 *"No car rows"*, DC-4 to DC-7 *"All
as recommended"* — all (a). Built on v6.20 (source `8db22499…`).

**What was wrong (v6.20, measured).** The 30-year Monte Carlo bought **every** plan a $40,000 car (today's dollars, grown with the path's
inflation) in the March quarter of retirement years 8, 16, 24 and 32 — `AUTO_REPLACE_COST`, switched on in run C (with and without LTC
shocks), run D, four of the seven stress runs and the mortgage what-if — whatever the plan's expense table said (D-42). It was not in the
planned path the guardrails steer by, so each car year pushed every path down against a line that did not move; the 6-year runs, three stress
runs and Engines A–D never saw it; a household that entered its cars as expenses paid twice where it did. The Field Manual called it "a fixed
example schedule". Six displays on the Income and Social Security tabs subtracted the example's $400 car payment from every plan's spending
("Post-car shortfall", "car paid off") (D-43). The Stress tab's 30-year table measured the median against `household × 1.04^years`, a
benchmark that ignores withdrawals, and marked the example's median LOW in most later years under the preset a first visit opens on (D-47).
The mortgage what-if told every plan its interest "isn't deductible for you (standard deduction + no FL income tax)", and the Roth tab's rules
box said "Florida — no state income tax" to every plan (D-50).

**What changed.**
- **A car is a one-time row in the expense table (DC-1 (a)).** The constant and the `autoReplace` option (sixteen sites) are deleted; every
  engine charges a car only if the table holds one — the Monte Carlo in its quarter, inflated, on the planned path too; Engine D, Backtest and
  What Breaks in its year; the Taxes, IRMAA and Roth tabs through Engine D's draws. The example's table gains four rows, *"Replacement car"*,
  $40,000, March 2037, 2045, 2053 and 2061 (its retirement years 8, 16, 24, 32). Start Fresh and the wizard add none (DC-3).
- **A plan saved before v6.21 keeps the old schedule as visible rows (DC-2 (a)).** Loaded with its table and without the new `carRowsV621`
  field, it gains *"Replacement car (added by v6.21 — the model's old fixed schedule)"* rows from its own retirement year, from its as-of
  month through the as-of year + 35, in a new array; nothing is written until Save & Apply, which stores the table and the field. My Data and
  the Monte Carlo tab say which rows were added, that they now count on every tab, and that deleting them is the user's call.
- **The "after the payments end" figure is read from the table (D-43, DC-4 (a)).** The monthly total the month after the last monthly row
  running at the "after spouse B's Medicare" month that ends before the plan's last year; labelled with the row's name ("after Car Payment
  ends") or "after N payments end"; left out when there is no such row or nothing is spent after them. On the example: $7,620 from May 2034 —
  v6.20's figure.
- **The Stress tab's *Planned* column is the engine's own planned path (D-47, DC-5 (a))**, with the guardrails' own bands in the headers.
- **No Florida sentence for every plan (D-50, DC-6 (a)).** The mortgage what-if states the model's rule (no itemized deductions, so no
  offset); the Roth tab's line names the plan's state as the Taxes tab does — a state chosen in My Data, or else the plan's named flat rate.
- **The Field Manual** (honest limits, the Monte Carlo entry) says cars are rows and what changed; its spouse-B taper sentence is corrected
  (DC-7: any income stream turns the taper off — D-49).
- **What it moved** (3,000 paths, the same seeds; success above $500K | above $800K | median end, run C's shape): the example under
  BULL-LEANING 95.3% → 95.1% · 91.0% → 90.6% · $2,112K → $2,048K; under BASE 85.0% → 84.5% · 74.4% → 73.9%. A plan with no car in its table
  reads higher than v6.20 read it (BASE 85.0% → 88.6% above $500K). The example's other tabs see a car for the first time: the Withdrawal tab
  spends $49,657 more in 2037 (40,000 × 1.0274^8), its 2053 balance is $268,904 lower, lifetime tax $1,993 higher; no IRMAA surcharge
  appears. The 6-year runs do not move (no car falls in them). Full table in METHODOLOGY.

**Found at the build and filed, not fixed** (each outside the scope; MissingFeatures):
- **D-52** — My Data's editor keeps a row's years only: Save & Apply stores a monthly row January–December and a one-time row in June, so the
  first save re-dates the added cars (March → June) and widens the example's Car Payment to January 2029 – December 2034. Pinned in `t84`
  G-11 as a dated `[KNOWN DEFECT]`.
- **D-53** — Start Fresh, and the wizard with the state skipped, keep the example's master prompt, so a new plan that chooses no state is
  taxed as Florida (0%) and its Taxes and Roth tabs say Florida. It narrows D-50's closure. The scope's §0 had read this and not run it; the
  build ran it.
- **D-54** — the wizard ends its living-expense row in December 2079; a plan whose horizon runs past 2079 spends nothing in its last years.

**Tests.** New suite **`t84`** — **63** on v6.21, **21** on v6.20 (that leg pins the old car, the $400, the 1.04 column and
the Florida sentences as dated `[KNOWN DEFECT]` checks). §A by AST: the constant and option are gone, the rows are data, nothing subtracts
$400, no `1.04` power, the Stress table reads `plannedPath` and `GUARDRAILS`, the marker written at exactly four sites. §B: v6.21 on the
example equals v6.20 run on the same table with its own car switched off — both Monte Carlo engines and Engine D, bit for bit — and the
planned path pays the car. §C, the attribution: on v6.20's table (the four rows removed) v6.21 reproduces v6.20's Engines A–D, the bridge
and the Monte Carlo tax schedule bit for bit on four households, and Engine D's 2037 spending moves by exactly 40,000 × 1.0274^8 — computed
by hand. §D, the migration: rows and dates (from the plan's own retirement year), the already-retired and February/late-as-of edges, a plan with
the field and a load without a table gaining nothing, duplicates, the table passed in untouched.
§E: the D-43 rule against an independent oracle on the example, a single plan, a later horizon and six edge tables. §F: the Stress
benchmark (under BULL-LEANING the old column marks the median low in ≥ 10 years, the engine's path in none). §G rendered: the Income, Social
Security, Roth, Monte Carlo and Stress tabs; Georgia and a named flat-rate state; an old plan's notices, Save & Apply, the notices gone.
§H: the Field Manual and METHODOLOGY.
**Re-pins, each attributed** — the suite's `<suite>-v621-table620` runs (`DC_V620_TABLE=1`: the example's table without its four car
rows) reproduce every v6.20 figure: `t40` (A1, the Engines B–D lifetime RMD, A5, the W row), `t42` D-2/D-3, `t43` F-4, `t58` B-NC, `t71`
D-2/D-3, `t72` A-3/B-2, `t81` E-5 (Backtest's 1966 start $1.43M → $1.21M) and E-8 (What Breaks 1.40× → 1.35×). `t11`, `t12`, `t19` and
`t20`, whose subject is not spending, run on v6.20's table; `qa/tools/v617_spending.mjs` marks the portfolios it loads so the migration
cannot add cars to v6.17's table (it did, at first, and `t20` caught it). `t81` C2-1 and `t83` E-5/E-6 read the example's 2029 rows and the
new engine options. **Parity:** `t2` `INTENDED_DIFFS` gains `"v620→v621": ["extMC", "stress"]`; the six-year `mc` and the seven non-Monte
Carlo keys identical. `domdiff` gains a v620 → v621 arm: on the Withdrawal tab every schedule row before 2037 is byte-identical and every
row from 2037 is masked on both sides (the masked rows must differ, 2037's among them), with the two summary figures and the footer's count of
expense lines (31 → 35) set aside exactly; on the Taxes and IRMAA tabs every row before 2037 is byte-identical and 2037's differs. `t29`
gains the `car_rows` census row. `t48` G-1 found the one-time list's category column clipping "Transportation" on the new rows: widened to
the monthly rows' 110 px.
Controls `qa/tools/controls_v621_car.py` (repo-only): **17 of 17 as expected** — a car of the model's own restored, the rows out of the planned path,
a row charged uninflated, the migration a year short / from the as-of year / appending to the table passed in / ignoring the field, either
notice never shown, the D-43 figure back on `− 400` or ignoring the horizon, the Stress column back on 1.04 or its bands typed, the Florida
sentence restored, Save & Apply not writing the field, the Roth line ignoring the plan's named state, and the unmutated run; every file
restored and hash-checked. Their first run found two checks blind to their defect — `t84` B-4 (the planned path's car could be missing
while the car's tax still moved the path) and A-7 (the *Planned* cell back on `1.04` while `_pp` stayed declared); both were strengthened
and the controls re-run.

**Independent review** before shipping, by an agent that had not seen the work. Confirmed the extinctions, the migration's edges and that no
new plan migrates, the engine identity, METHODOLOGY's figures, D-43, D-47 and the four version sites. **Fixed from its findings:** the Roth
line's Florida for new plans (filed as D-53, D-50 narrowed); the My Data notice claimed the added rows "keep this plan's figures where they
were" — they now move every tab, and it says so; a $0 "after the payments end" figure (D-54); "2 payments ends"; the new figure not
restored when a load is rejected; over-claiming check names; METHODOLOGY's IRMAA sentence ("does not move" → no surcharge appears), its list
of runs and its D-43 sentence; D-52 widened to monthly rows; two controls added.

⚠ **Owned.** (1) The scope's hand figure for the 2037 car, **$49,656**, was a truncation of $49,656.54 — **$49,657** to the dollar; the
scope's own review confirmed it without catching the rounding, and `t84` C-3's first draft pinned it. Found when C-3 failed on its first
run; the pin is now computed by hand from the rate and the years, and the scope and METHODOLOGY are corrected. (2) The scope's DC-6 wording
for a plan with no state chosen rested on an incomplete premise — the example chooses none either; its Florida comes from its master prompt
— and as written would have stopped the example's Roth line naming the state the model taxes it in. The build followed DC-6's intent (the
line says what the Taxes tab says) and records the change in the scope's §7. (3) `t84` §G's first draft read the stored plan after "Use
example data", which stores none; it now writes the plan from the live one.

**Registered:** `v621` by AST (352 sites), `t1`'s and `t4`'s version strings, `t33`'s PINS (unchanged, confirmed by running) and the three
Python suites by hand; `t2` `INTENDED_DIFFS`. The shim exports `POST_PAYMENTS`, `postPaymentsWhat`, `postPaymentsEnd`, `CAR_SCHEDULE_V620`,
`GUARDRAILS` and, for the prior leg, `AUTO_REPLACE_COST` (guarded). `runsuite.sh` runs `t84` on both legs and the seven `-table620`
attribution runs.

**Suite, run from the packaged copies:** **8,214 app checks across 83 app suites** (the eight `-spend617` and seven `-table620` attribution
runs included), 0 failed, 0 DIED; MC parity 10/10 (`extMC` and `stress` intended); tooling `t21` 64, `domdiff` 41, `sets` 12 + 12;
**GRAND 8,353**. Per-suite counts are `TESTING.md`'s v6.21 line; against v6.20's line the counts that moved are `t29` 82 → 85 (the
`car_rows` census row), `t83` 95 → 62 (§H and §R, the v6.19 → v6.20 pair, take their designed skip in a run folder without the v6.19
source — as `t82` did at v6.20) and `t84` is new (63; 21 on the v6.20 leg); every other current-leg count is unchanged. The run was
repeated after the controls strengthened `t84` B-4 and A-7, with the same counts.

**Limitations, disclosed** (METHODOLOGY *Simplifications, stated*; Field Manual): rows sit on calendar dates and do not follow the
retirement-year buttons; Engine D inflates a row from the retirement year, the Monte Carlo from the as-of date, so the same row reads
differently in each; no car financing is modelled; D-52, D-53 and D-54 above.

**Provenance.** v6.21 · source `f7802df1f14f52b0c2ca59ca898b0e9a` · built `index.html` `bbd56368ab21aee1b95b55c4aec94af1` · `smoke_built` 22/22. Suite run from the packaged copies
(`mk_runfolder.sh v620 v621` on a clone with the package applied): 8,214 app checks across 83 app suites, 0 failed, 0 DIED; MC parity 10/10; tooling `t21` 64, `domdiff` 41, `sets` 12 + 12 — GRAND 8,353.
`package_check` on the zip, a fresh clone, the workspace and the live pool: every pre-upload check green (J-1, J-2, K-4 and K-6 wait for
the upload); against a simulated post-upload pool and a clone carrying the commit, green except H-1 to H-3, which fetch the live repo.
`package_check_controls` (pre-ship clone, simulated post-upload pool, the prior clone set): 66 behaved as designed, 0 did not, 1 skipped
(P58–P61 need a handover package). Run against the clone carrying the commit, P17 does not fire — that clone already holds the file the
control removes, so the omission it plants cannot be seen there; it is a pre-upload control, and fires pre-upload.

## ops 2026-10-19 (second) — every qa/ file leaves project knowledge

**KIND: ops** — documents and tooling; **v6.20 stays current** (source `8db224990e86ddcbe2180f96b6a52889`, built `2a0b45ea9c1425752ff8918862e15202`).
No app source, suite logic or figure changes. The morning's trim left the meter at **1,816,951 of 2,000,000** (142 files); about half of it
was test and harness code that no session could run from the pool. `docs/SCOPE_UNPOOL_QA_CODE.md` (repo-only, now FULFILLED): Steve took
DC-1 to DC-4 as recommended, all (a) — every `qa/` file leaves, the hash table is archived, chat-only sessions accept losing the test files,
and it ships now, before v6.21.

**What changed.**
- **126 files leave the pool** — every pooled file under `qa/`: the 83 suites, `runsuite.sh`, `mk_runfolder.sh`, the harness and shim, the
  DOM entry, the fixtures, the oracles, the tools, `package_check` and its controls. 2,737,596 characters. **Pool 142 → 16**: the source,
  eleven documents and the four build-scaffold files. Each leaving file is declared `RETIRE:` in the package's manifest.
- **The manifest's test and harness hash table** moved verbatim to `docs/MANIFEST_ARCHIVE_test_hash_table_to_v6_20.md` (repo-only); a new
  *Pooled file hashes* section keeps the ten pooled files' rows and the D-5 count block. Forty-five rows elsewhere that name a departing
  file are marked repo-only (K-12's vocabulary).
- **Every departing file's description** (118 hash-row descriptions: 83 suites, 35 harness and tool files) moved verbatim to `TESTING.md`,
  *Every suite and harness file* — see the correction below.
- **OPERATIONS:** §A2 (the suite comes from a full clone; the fallback table covers pooled files only), §G (*qa/ is repo-only*), §C4 (the
  traps and rules that lived only in suite comments), §L (`knowledge/` carries no `qa/` file), and the rotation notes (no dom entry is pooled).
- **`package_check`:** **B-4** fails a package that ships a `qa/` file to `knowledge/`; **J-6** fails a post-upload pool that still holds one
  (pre-ship, every one still there must be declared `RETIRE:`). A name is a qa file when every repo path with its basename lies under `qa/`,
  plus the dom-entry family and the two renamed pool names. J-4 (exactly one dom entry) is retired. K-12 reads *Pooled file hashes*. The OPEN
  allowlist entry for the scope is removed, as its own expiry note required.
- **`package_check_controls.sh`:** P76 and P77 (B-4 fires on a suite and on a dom entry in `knowledge/`), P78 (B-4 stays silent on
  `README.md`, `package.json` and `index.html`, which also exist outside `qa/`); P71 re-pointed from J-4 to J-6; P32 and P33 retargeted to
  the files that remain, and P43 to P32's derived row; P44/P45 and P72 retired, each printing its reason (no `.py` file and no renamed file
  can be pooled now).
  `controls_manifest_rows.py`: C2's target (it named `sel_census.cjs`) is derived from the pool.

**The trace (OPERATIONS §G, for code).** The author read the open-thread keyword hits in all 126 files; **six independent readers then read
every file in full** and checked each candidate against the sixteen documents that stay. Their findings: the traps and standing rules that
no pooled document carried (Social Security through `.planned`, not `.amount`; `setPortfolio` does not rebuild the timeline; jsdom has no
`location`; `t10`'s cent tolerance makes a rate a boolean; `runsuite.sh` never runs an unlisted suite; `t31`'s literal METHODOLOGY keys; and
more) are **OPERATIONS §C4**; ten open threads and a list of stale statements are **`ARCHITECTUREIssues.md` E-31** (among them two TY2026
state bracket schedules read from a draft and from preliminary rates, and an oracle frozen at v5.69's Rhode Island model); `TESTING.md`'s run note
saying `t11`–`t16` and `t22` take no argument — the code says otherwise — is corrected. The hash table's own prose was traced line by line.

⚠ **Owned — a false premise in the scope, caught before the build.** The scope's DC-3 (a) said `TESTING.md` "describes every suite". It
does not: its per-suite table stops at `t30`, and `t31`–`t83` were described only in the hash table DC-2 archives. An independent reader
found it; the build stopped and asked; Steve chose to move the descriptions to `TESTING.md` verbatim. The question quoted about 39,000
characters for the suites; with the 35 harness and tool rows (several carried rules nothing else held) it is about 53,000. The scope's §0
also called the hash table a "test-hash table" while it held ten pooled files' rows (and decision D-3, a rule still in force, now restated
beside them), and missed seven controls that drew targets from pooled qa files — six in `package_check_controls.sh` (P43 among them, found running the
controls) and C2 of `controls_manifest_rows.py`, which the package's independent review found failing; all were corrected before the package
was cut, and its §6 records them.

**Estimated effect:** about 2.75 million characters out of the pool, net — roughly 91% → 41–46% of the cap (the unit per character varies
with content; the figure after upload is read from the listing).

**Verified by:** results in the package's `MANIFEST.txt`.

## ops 2026-10-19 — project knowledge trimmed (the fourth time); a scope for un-pooling the test code

**KIND: ops** — documents and one tool line; **v6.20 stays current** (source `8db224990e86ddcbe2180f96b6a52889`, built `2a0b45ea9c1425752ff8918862e15202`).
No app source, suite or figure changes. The project-knowledge meter read **1,920,823 of 2,000,000** after v6.20 (142 files). Steve: *"Let's fix
the size of the project knowledge pool"*, then *"Archive now, scope the big move"*.

**The moves** — each verbatim into a **new** repo-only archive with a §0 trace, each reassembling the committed file byte for byte (OPERATIONS §G):
- **CHANGELOG:** v6.00–v6.15, with the four ops entries between them, to `docs/CHANGELOG_ARCHIVE_v6_00_to_v6_15.md`; the pooled file holds
  v6.16 onward. 155,350 bytes.
- **TESTING.md:** the per-release write-ups to v5.40 (51 paragraphs from its opening section) to `docs/TESTING_ARCHIVE_release_notes_to_v5_40.md`.
  42,574 bytes.
- **The manifest:** the superseded ship notes and delete-first lists from v6.19 back to v6.04 to `docs/MANIFEST_ARCHIVE_notes_and_lists_v6_04_to_v6_19.md`.
  74,225 bytes.
- **MissingFeatures.md:** the write-ups of the 28 items closed or fixed by v6.20 to `docs/MissingFeatures_ARCHIVE_closed_to_v6_20.md`; each keeps
  its index row. 64,456 bytes. Selected by the index's status column — a first pass by heading would have taken D-37, D-39 and D-44, whose
  headings say "DISCLOSED" — and never an ID the register's "Open, in this file" line names: D-18 is FIXED but recurs every tax year, so its
  write-up stays. Both caught before anything was cut.

**The trace.** Every line in the text leaving that reads as open was read in context. **Eight threads had no other pooled record.** The
author's trace found one — `t38`'s storage check (I-6) that failed once under load at the v6.15 build, its suspected cause never confirmed —
re-homed in `TESTING.md`, *Known gate defects*. ⚠ **An independent second read found the other seven before the package was cut**, and they
are `ARCHITECTUREIssues.md` **E-30**: D-12's re-homed residuals; the checklist's 401(k)-to-IRA rollover tip against Rhode Island's modification;
**AI-6, which model Ask AI uses — Steve's decision, open since v6.02**; the household with no holdings, never examined; the Ranking tab's
"the crowd you actually belong to"; v5.38's sales' gain outside NIIT and the state module (not re-verified at v6.20); and `t14`'s presence
checks. The same read found the CHANGELOG archive without a real §0 trace (added), a premise in the scope below overstated (corrected), and
dangling "see the box at D-n" pointers (now naming the archive). Each archive's §0 records what went where.

**Estimated effect:** about 319,000 characters out of the pool, net (the moves take about 337,000 bytes; the pointers, E-30 and this entry add some back) — roughly 96% → 90.5% of the cap (the listing's unit is about 0.345 per
character on this pool; the figure after upload is read from the listing). That buys a few releases, no more: half the pool is test and
harness code.

**The big move, scoped:** `docs/SCOPE_UNPOOL_QA_CODE.md` (repo-only; **decisions open**, DC-1 to DC-4) — every `qa/` file repo-only, the pool
keeping the source, the documents and the build scaffold (~43% of the cap). No build can run from the pool already: `mk_runfolder.sh` needs the
repo's tree (`src/`, `qa/qa-baseline/`, `qa/tools/fixture/`), which the flat pool does not have. `package_check`'s OPEN allowlist gains the scope, with its expiry stated.

**Verified by:** results in the package's `MANIFEST.txt`.

## v6.20 — the Monte Carlo pays the Taxes tab's tax, and charges one-time expenses in the quarter they fall (D-40, D-44, D-45)

**A MODELLING release** — METHODOLOGY gains *The Monte Carlo pays the Taxes tab's tax (v6.20)*. `docs/SCOPE_D40_MC_TAX_V620.md` (repo-only,
fulfilled): Steve, *"let's do D-40, making the Monte Carlo pay the Taxes tab's tax. And fold in D-44 and D-45"*, then *"Let's continue with
your recommendations"* on its ten decisions — all (a), the first being to fix the quarter calendar first (v6.19). Built on v6.19's calendar.

**What was wrong (v6.19, measured).** The only income tax either Monte Carlo engine charged was a flat **$4,000 a quarter**
(`ROTH_TAX_DRAG_Q`), never inflated, through the Roth ladder's last year — whatever the plan converted or owed — and **nothing after it**, RMD
years included (D-40). On the example that is $192,000 nominal over 2029–2040 against the Taxes tab's $214,590 in today's dollars over
2029–2053; for a larger household it is far wider (the example's holdings ×1.6 in Georgia: $369K), and the conversion slider never reached
the Monte Carlo at all. The
Income tab showed it as "Roth conversion tax drag · ~$16K/yr · $4K/quarter modeled in MC sim". Both engines read the expense table at each
quarter's last month, so **a one-time row dated in any other month was never charged** (D-45 — the example's April 2029 golf cart and closing
costs, $28,000), one that was charged was charged in today's dollars beside inflated monthly rows (D-44, the Monte Carlo half), and a monthly
row starting or ending inside a quarter was counted for the whole quarter. **Optimistic for most plans.**

**What changed (DC-1 to DC-9, all (a)).**
- **One tax schedule** (`mcIncomeTaxSchedule`): the Taxes tab's `totalTax` — federal, capital gains, NIIT, AMT, payroll tax on job income and
  state — year by year, computed exactly as the Taxes tab computes it, at the **live conversion slider, QCD and dividend yield** (DC-1) and the
  selected preset. Both engines pay a quarter of each retirement year's tax, **grown with each path's inflation** (DC-3 — conservative: the
  parts from nominal RMDs and gains are grown twice), and the last row's tax past the schedule's end (DC-4). Nothing before retirement. The
  flat drag is deleted. IRMAA is not added (DC-2).
- **One quarter read** (`mcQuarterSeries`), built once per run: one-time rows summed over the quarter's months — charged once, in the quarter
  that contains their month, grown with inflation (D-45, D-44) — and monthly rows averaged over them, so a row counts only its own months
  (DC-6). A year's four quarters add up to `tableYearExpense`, the year Engine D, Backtest and What-Breaks spend.
- **Moving the slider, QCD or yield re-runs the 6-year runs** about 300 ms after the control settles, on any tab (the header shows "…"
  meanwhile); the 30-year runs, the stress set and the mortgage what-if re-run when their tabs are next opened. The engines take
  `opts.taxInputs` or a precomputed `opts.taxSchedule`; `runExtendedMC` returns its planned path.
- **What the user reads.** The Income tab's card is "Income tax the Monte Carlo pays" — the schedule's first year at the slider's value. The
  Monte Carlo tab and the Field Manual (Monte Carlo entry, dated v6.20) say what the tax is, that it is the same on every path, what it leaves
  out, and how one-time expenses are charged; the Withdrawal entry and Backtest's comparison say what the Monte Carlo does from v6.20.
  What-Breaks names the engine its tax estimate comes from (the Roth tab's strategy engine — it said "the Taxes engine"), no longer says it
  "does not model taxes", and no longer credits the Monte Carlo with IRMAA (DC-8). No in-app notice (DC-9).
- **It moved the Monte Carlo's figures, downward on every household measured** (v6.19 → v6.20, 3,000 paths, the same seeds; a 6-year
  success rate already near 100% can read the same): 30-year success
  above $500K under BULL-LEANING, the preset a first visit opens on, 0.7 to 4.0 points lower — the example 96.8% → 95.3%, median $2,299K →
  $2,118K; above $800K under BASE 1.9 to 8.9 points lower — the example 80.3% → 74.4%. The 6-year figures move least. The slider now matters:
  the example reads 94.9% at $0 and 94.3% at $150K. Engines A–D (the Withdrawal, Taxes, IRMAA and Roth tabs) do not move.
- **Faster:** each run reads the expense table once instead of once a quarter on every path — the three 6-year runs take 0.32× v6.19's time.

**Tests.** New suite **`t83`** — **95** on v6.20, **15** on v6.19 (that leg pins the old behaviour as dated `[KNOWN DEFECT]`
checks: the flat drag, an April row never charged, a June row charged uninflated, the Income card's $4K, the Field Manual's and What-Breaks'
sentences). §A: the schedule equals the Taxes tab's row **exactly**, every year, on every fixture household, BASE and BULL, sliders $0 / $70K /
$150K, QCD and yield set. §B: both planned paths move by the compounded tax series to 1e-6, with a **hand pin** of the example's first two
retirement quarters computed independently in exact decimal arithmetic and matched to the cent (from the engine's 2029 row, so it checks the
inflate-and-grow arithmetic). *Owned:* the first draft of these pins, and of the new `t42` D-4 figure, was written before measuring and
was wrong ($12,935.95 for the 2029 row; $2,076,914); the suite caught both on its first run, and the pins were then computed by hand and
checked against the engine — not copied from it. §C: a $10,000 one-time row in every month of a
pre-retirement and a retired year is charged once, in its own quarter, × that quarter's inflator — exact on both planned paths; a row dated
before the as-of month is never charged. §D: four quarters add to `tableYearExpense`. §E by AST: the drag is gone, neither engine reads the
table except through `mcQuarterSeries`, and every subtraction from the portfolio in either engine is one of seven named outflows. §F: the tail,
the timing, stochastic longevity. §G: the slider, the state and the QCD move it; tax type and plan type do not with the schedule held fixed —
and do, with a control, when it is computed from the plan. §H: Engines B, C and D bit-identical, and **an ORACLE MODULE built from the v6.19
source with the drag at $0 is bit-identical to v6.20 with a zero schedule** on a quarter-aligned table — both engines, the stress set, every
household for the engines and the example and single household for the stress set: the release changes the tax, the one-time rows and the
quarter read, and nothing else; by AST, every engine call in the app carries the live schedule and the effects re-run on it. §R: the re-pin's
attribution, every step exact (the quarter read derived, not only measured). §I rendered (the slider moves the card). §J: METHODOLOGY.
**Parity:** `t2`'s `INTENDED_DIFFS` gains `"v619→v620": ["mc", "extMC", "stress"]`; the seven non-Monte-Carlo keys identical.
**Re-pin, with its attribution:** `t42` D-4, the married example's 6-year planned path, $2,128,443 → **$2,083,910** — five steps, each exact
on the planned path, in the same run (`t83` R): the drag +$56,285; v6.19's charge of the April rows $0; the monthly quarter read −$375; the
one-time rows −$34,995; the tax −$65,449.
**Restated on their new footing** (premise false by design — the Monte Carlo now reads Engine B, which reads tax type, state, plan type and
the claim month): `t20`'s guards that the Monte Carlo and stress set do not move when tax types are permuted, `t56` F-1 / F-3's Monte Carlo
median and `t82` G-1 / G-2 — each now with the tax schedule held fixed, `t20` with the converse (computed from the plan, they move) asserted.
`t81` C2-2 flips to fixed (D-45) and its C2-3 control is retired for `t83` C; `t81` E-6 and F-1 read the new Backtest and Field Manual copy.
`domdiff` gains a v619 → v620 arm masking the header's and retirement cards' Monte Carlo figures, each mask bound to a count, and asserting the
header's success rate differs.
Controls `qa/tools/controls_v620_mctax.py` (repo-only): **13 of 13 as expected** — the flat drag back at one site, the tax or the one-time rows
not inflated, the one-time or monthly read back at the quarter's last month, the engines or the app ignoring the slider, the tail charged as
zero, federal tax only in the schedule, the tax put in pre-retirement quarters, a 30-year run called without the schedule, the slider out
of the effect's dependencies, and the unmutated run; every file restored and hash-checked. **Independent review** before shipping, by an
agent that had not seen the work: its findings are fixed in this release — a control that could not fire (the engines also gate the tax on
retirement, so a schedule leaking into pre-retirement quarters changed no output; `t83` F-6 now checks the quarter read itself), no check on
the app's 30-year wiring (`t83` E-6, E-7, controls C11, C12), the Income card naming the live slider beside the last run's figure, two
overstated ranges in METHODOLOGY, and the hand-pin slip above.
**Tooling:** `package_check`'s OPEN allowlist entry for `SCOPE_D40_MC_TAX_V620.md` is removed in this package, which marks the scope FULFILLED —
the two halves its expiry note required. **`package_check` B-2 strengthened:** it caught a built page in `knowledge/` only by byte comparison
with this package's own built page, so a different built page (the prior release's) passed; `package_check_controls` P48 plants exactly that,
ran on an app release for the first time here (until now it was skipped without a pool) and went NOT CAUGHT. B-2 now also applies its
size-free content marker (an inlined script bundle) whenever a `knowledge/index.html` ships. Changed after the suite run; `t21` re-run on the
changed file: 64 passed, 0 failed; `package_check_controls` against this package with a simulated post-upload pool: 65 behaved as designed, 0
did not, 2 skipped (P15 and P58–P61 need an ops or handover package — not this kind).
**Registered:** `v620` by AST (345 sites), `t1`'s and `t4`'s version strings, `t33`'s PINS and the three Python suites by hand. The shim
exports the schedule and quarter-read functions, `ROTH_TAX_DRAG_Q` (for the prior leg), `BASE_GROWTH`, `getMonthlyExpense` and
`getOneTimeExpenses` (guarded).

**Suite, run from the packaged copies:** **7,871 app checks across 82 app suites** (the eight `-spend617` attribution runs included), 0 failed, 0 DIED; MC parity 10/10; tooling `t21` 64, `domdiff` 37, `sets` 12 + 12; **GRAND 8,006**. Against v6.19's line the counts that moved are `t20` 100 → 102 (the restated guard's converse, two checks), `t81` 78 → 77 (C2-3 retired for `t83` C) and `t82` 105 → 59 (§C, §D, §H and J-3, the v6.18 → v6.19 pair, take their designed skip in a run folder without the v6.18 source — as `t81` did at v6.19), and `t83` is new. Every skip line read: each is a designed pair-pinned skip (`t65`, `t70`–`t72`, `t75`–`t83`), and `t83` takes none on the v6.20 leg (its four on the v6.19 leg are by design: no schedule there, no pair, no METHODOLOGY of its own). Run from the PACKAGED copies in one pass: a run folder built by `mk_runfolder.sh v619 v620` from a fresh clone of `21dd782` carrying the package as cut (79 files); the documentation was finished after the run (`CHANGELOG.md`, `TESTING.md`, its archive, `PROJECT_KNOWLEDGE_INDEX.md` and the scope's status line and build record — a run folder holds the source, `METHODOLOGY.md` and the built page, and `METHODOLOGY.md` was final). Source `8db224990e86ddcbe2180f96b6a52889` · built `2a0b45ea9c1425752ff8918862e15202` (`smoke_built` 22 passed, 0 failed); v6.19 rebuilt first from its own source to its published `d9e0df42…`.

**Limitations, disclosed:**
- The tax does not follow the path: one schedule, from the plan's own draws and life expectancies, is paid on every path — a path that cuts
  spending at a guardrail, draws more after a crash, or loses a spouse early pays the same tax.
- The Social Security cut toggle is not in the tax (it is computed on the full scheduled benefit); IRMAA is not in it (D-51); the home-move
  cash is not in Engines A–D (D-39).
- For a plan with no income streams, the Taxes tab taxes built-in part-time wages for spouse B, which the Monte Carlo does not credit —
  conservative, $14,479 on the example (D-49, filed for its own release).
- An expense row for income tax would be charged twice; the Field Manual says so.
- The Withdrawal tab still never sees a one-time row dated before the retirement year (D-44, narrowed).
- What-Breaks' tax is still the Roth tab's strategy engine's lifetime tax averaged per year.

**Registered:** D-40 and D-45 closed; D-44 narrowed to its Withdrawal half; D-49 (the spouse-B work taper), D-50 (the mortgage what-if's
Florida sentence) and D-51 (IRMAA not in the Monte Carlo) opened; D-47's entry corrected (it was not in this release's scope; the planned
path its fix needs is now returned).

## v6.19 — the Monte Carlo's quarter calendar (D-46)

**A MODELLING release** — METHODOLOGY gains *The Monte Carlo's calendar*. `docs/SCOPE_D46_MC_CALENDAR_V619.md` (repo-only, fulfilled). Found while
scoping D-40 (`docs/SCOPE_D40_MC_TAX_V620.md`, repo-only): Steve chose to fix the calendar first, in its own release (that scope's DC-0), and
then *"Let's continue with your recommendations"* on this scope's eight decisions — all (a). D-40, D-44 and D-45 follow as v6.20 on this
calendar.

**What was wrong (v6.18, measured).** Both Monte Carlo engines turned a quarter number into a date with one formula — quarter 0 was "June of
the as-of year" for every plan — and read the expense table, the one-time rows, the ladder's end, the trust-fund year and the income streams
at that date. But they decided when things happened by two other rules. The 6-year engine placed retirement and the claims at
`round(months from the as-of month ÷ 3)`: right for every event only with an as-of date in May (in April — the example's month — while no
event fell in a quarter's last month); for a plan saved in October it read its first retired quarters at September and December 2028, and the
setup wizard's plans (as of 1 January, June claims) had both claims a quarter late. The 30-year engine (runs A–D, the stress set, the
Dashboard, the mortgage what-if) counted quarters from **January** of the as-of year and never read the as-of month: its figures were
identical for every as-of date in a year, and for an April–June as-of date it retired, and paid each claim, a quarter late. The year 2026 was
typed into run A's length and label, the chart axis, the Stress tab's table and the longevity draws' current ages; the run headers said runs B
and C start at retirement (they start at the as-of date). **Optimistic for most plans' 30-year figures.** Never registered; filed as D-46 and
closed.

**What changed (DC-1 to DC-8, all (a)).**
- **One calendar** (`mcQuarterOf`, `mcQuarterDate`): quarter 0 is the calendar quarter containing the as-of date, each quarter is dated by its
  own year and last month, and an event falls in the quarter containing its date — retirement, spouse B's retirement and both claims, in both
  engines; `buildRetireOptions` and `buildPlanTimeline` use it. The two old quarter rules and five timeline fields nothing read are gone.
- **The first quarter counts only the months from the as-of month** (DC-2): contributions and the bonus, spending, income, the inflation step
  and the return scale by 3/3, 2/3 or 1/3. **A claim pays from its own month** (DC-3). The bonus falls in the January–March quarter.
- **The stress set's forced years are calendar years** (DC-4): "a crisis in the first year of retirement" covers the retirement year's four
  quarters; the random regime is still drawn every fourth quarter, forced or not, and ordinary runs are untouched.
- **A plan saved after it retired gets no home-move cash** (DC-8) — its balance already holds it; the two engines used to disagree.
- **The year comes from the plan.** Run A runs to the retirement quarter (`runExtendedMC` takes `totalQuarters`, records a final snapshot and
  annualizes over the real length); the chart axis, the Stress table and the longevity ages use the as-of year.
- **What the user reads.** The run headers and the tab's summary give the spans the runs model ("2026–2036 (10 years from your as-of date)");
  run A reads "2 yr 9 mo" on the example; run C's trajectory table, the Stress tab's table and the Guardrails tab's yearly table label each
  row with its quarter's true date ("Mar 2029 ◀ RETIRE"); the retirement cards count the Social Security gap in months; the Monte Carlo tab
  and the Field Manual (Monte Carlo entry, dated v6.19) say how the calendar works. No notice (DC-6). The Stress tab's `1.04^years`
  benchmark is filed for v6.20 (DC-5, D-47); runs B and C keep their spans from the as-of date (DC-7).
- **On the example** (as of 2026-04-18, January events) the 6-year run is **bit-identical**; the 30-year engine moves only by its four event
  quarters — 30-year success above $800K 81.0% → 80.3%, median $1,609K → $1,565K (BASE, at the scope). A plan saved in November moves to
  78.0% / $1,487K.

**Tests.** New suite **`t82`** — **105** on v6.19, **16** on v6.18 (that leg pins what is observable from outside as dated
`[KNOWN DEFECT]` checks: the as-of month ignored, the retirement balance stepping by quarters, the claim month rounded, the cash for a plan
already retired, the old label formula and the five 2026 sites). §A: the calendar against an **independent oracle written from dates** for an
as-of date in every month of two years and every event month, and `RETIRE_OPTIONS` and the timeline through the app. §B by AST: the old label
formula, the old quarter rules, the unread fields and the literal 2026 are gone from the machinery; both engines date, scale and pay through
the calendar. §C across v6.18 → v6.19: the 6-year engine bit-identical on every April household with first-month events, and a March claim as
the control that it discriminates. §D: the 30-year engine **bit-identical to an ORACLE MODULE built from the v6.18 source with its four event
quarters one earlier** (the `t80` §A builder) — runs B and C, stochastic longevity, sustained LTC and the mortgage what-if. §E: forced years
traced quarter by quarter (`runExtendedMC`'s test-only `regimeTrace`). §F, §G: the first quarter and a mid-quarter claim exact on the planned
path. §H: Engines B, C and D bit-identical. §I (the extinction): the planned balance at retirement falls every month by no more than a month's
contributions and return, for as-of dates across 2026–2027. §J: run A's length and average return, and 2027's longevity ages against the oracle
with 2027 in the age line. §L: no home-move cash for a plan already retired. §K rendered.
**Parity:** `t2`'s `INTENDED_DIFFS` gains `"v618→v619": ["extMC", "stress"]` — **`mc` identical**, and the seven non-Monte-Carlo keys identical.
**Re-pins:** none — no Monte Carlo pin moved (`t42` D-4, the 6-year planned path, held). `t33`'s PINS gain a `v619` entry equal to v6.18's (its Roth fixtures read no quarter).
Controls `qa/tools/controls_v619_calendar.py` (repo-only): **11 of 11 as expected** — the old label formula at one site, the 30-year retirement quarter from
January, a claim a quarter late, `round` back in the retirement options, the first-quarter and claim shares removed, 2026 back in the age line,
forced years by year-from-start, the cash for a plan already retired, the bonus on `q % 4 === 3`, and the unmutated run; every file restored
and hash-checked.
**Tooling:** `package_check`'s OPEN allowlist gains `SCOPE_D40_MC_TAX_V620.md` — decided and unbuilt, shipped here so Steve's ten decisions are on record; it expires at the v6.20 build, which must mark the scope FULFILLED and remove the entry together. I-2 named the scope on the first check of this package, as designed. Changed after the suite run; `t21` re-run on the changed file: 64 passed, 0 failed.
**Registered:** `v619` by AST (342 sites), `t1`'s and `t4`'s version strings, `t33`'s PINS and the three Python suites by hand. The shim exports
the calendar functions, `RETIRE_OPTIONS`, `applyScenarioProbs` and `PROB_PRESETS` (guarded).

**Suite, run from the packaged copies:** **7,763 app checks across 81 app suites** (the eight `-spend617` attribution runs, 236 checks, included), 0 failed, 0 DIED; MC parity 10/10; tooling `t21` 64, `domdiff` 36, `sets` 12 + 12; **GRAND 7,897**. Against v6.18's line the counts that moved are `t81` 130 → 78 (§D, the v6.17 → v6.18 differential, takes its designed skip in a run folder without the v6.17 source) and, in tooling, `domdiff` 44 → 36 (v6.18's pair carried the v617 → v618 arm's masks; this pair's arm has four), and `t82` is new. Every skip line read: each is a designed pair-pinned skip, and `t82` takes none on the v6.19 leg. Run from the PACKAGED copies in one pass: a run folder built by `mk_runfolder.sh v618 v619` from a fresh clone of `386bb87` carrying the package as cut (78 files); the documentation and the allowlist entry above were finished after the run (`CHANGELOG.md`, `TESTING.md`, its archive, `PROJECT_KNOWLEDGE_INDEX.md` and the two scopes' status lines — a run folder holds the source, `METHODOLOGY.md` and the built page, and `METHODOLOGY.md` was final). Source `35d3dcb436b7ad801b6c9588d5429cb0` · built `d9e0df4297fce9946417db5b9b322ee3` (`smoke_built` 22 passed, 0 failed); v6.18 rebuilt first from its own source to its published `d228f1d3…`.

**Limitations, disclosed:**
- Quarters stay the unit: an as-of date on the 28th counts its whole month, and the first quarter's return is scaled linearly.
- My Data dates a plan in UTC, so an evening save in the Americas on a quarter's last day falls in the next quarter (D-48).
- The Monte Carlo still reads one month per quarter for the expense table and charges a one-time row only in a quarter's (now true) last month
  (D-45, with D-40 and D-44 at v6.20). Its income tax is still the flat $4,000 a quarter during the ladder (D-40).
- The Stress tab's 30-year table compares the median with `household × 1.04^years`, which ignores withdrawals (D-47).

**Registered:** D-46 filed and closed; D-47 and D-48 opened; D-45's entry notes the true quarter-end months.

## ops 2026-10-18 — the v6.18 entry's provenance line

**KIND: ops** — documentation only; **v6.18 stays current** (source `208bf89d1bd83fc55d430f2eec60d202`, built `d228f1d3391231406848d2647cb97fec`). No app source, suite or figure changes.

The v6.18 entry shipped without its provenance line — the source and built-page md5s that end each release's suite line (OPERATIONS §G, from
v5.12) and that `package_check` H-1 and H-2 compare with the files the live site serves. So the post-ship check could not run them: it reported
50 passed, 0 failed and **H-1 skipped** ("the newest CHANGELOG entry carries 0 md5s"). Owned: the suite record was rewritten after the review's
corrections and the line was not carried into it; the simulated post-upload check before shipping skipped H-1 the same way, and its skip line
went unread because only the failure count was checked. A skipped check is not a passed one (`package_check` says so on every run). This entry adds the line to v6.18's suite record,
marked as added; `PROJECT_KNOWLEDGE_INDEX.md` rolls its CHANGELOG hash row. Verified by `package_check` on this package, and after the upload
with all four arguments (H-1 and H-2 must then pass, not skip).

## v6.18 — the Withdrawal tab spends the expense table at the plan's own dates, year by year (D-41)

**A MODELLING release** — METHODOLOGY gains *The Withdrawal tab spends the expense table year by year*. `docs/SCOPE_D41_ENGINE_D_SPENDING_V618.md`
(repo-only, fulfilled). Steve, on the findings note `docs/FINDINGS-v6_17-fixed-plan-figures.md` (F-2): *"go"* to scope it first; then *"go"* on the
scope's six decisions as recommended.

**What was wrong (v6.17, measured).** The Withdrawal tab (Engine D), Backtest and What-Breaks spent the expense table as it stood in **June
2029** before spouse B's Medicare year and **June 2031** after it — the example household's dates, typed into the code — for every plan. So a plan on
any other calendar spent the wrong rows: the example with every date moved three years later spent $6,700 a month (a month that still held its
current home's costs and none of its retirement rows) where its own table says $8,170, then $8,020 — **$401K less lifetime spending and a $734K
higher ending portfolio** than its own table, read year by year, gives. A row ending after June 2031 was charged for life (the example's car
payment), one starting later never, and one-time rows never arrived. The Taxes, IRMAA and Roth tabs took Engine D's draws through the bridge,
so they inherited it. The Monte Carlo was not affected — it reads the table itself, once a quarter. Never registered; filed as D-41 and closed.

**What changed (DC-1 to DC-6, all (a)).**
- **One read of the table.** `tableYearExpense(yr, survivorFromYr)` sums a calendar year's own months for every monthly row (times the survivor
  factor from the first death) plus that year's one-time rows (no survivor factor). Engine D inflates it from the retirement year as before;
  Backtest and What-Breaks read it too, so the three agree (DC-1, DC-2, DC-4).
- **The example moves too, and the reasons are visible.** 2029 spends **$126,280** — the current home's costs through March, the retirement rows
  from April, and the $28,000 of one-time rows (the golf cart and the closing costs); from May 2034 the $400 car payment is gone. Its ending
  portfolio rises $109K; its lifetime federal tax as the Taxes tab first opens falls $598 ($210,898 → $210,300, `t40` E2) and on the as-is reading
  $2,576 (E1); the Roth tab's best strategy is unchanged.
- **The display figures follow the plan's dates (DC-3).** The "pre-retirement", "post-retirement" and "after spouse B's Medicare" spending quoted
  in eleven places take their month from the plan's timeline by one rule — the later of the event's month, June of that year, and the as-of
  month. On the example that is 2026-06, 2029-06 and 2031-06, so **no example display figure moves**; a plan on another calendar now sees its own.
- **The retirement-year buttons (DC-5)** keep the table on its calendar dates: retiring a year early spends the pre-retirement rows until the table
  ends them, as the Monte Carlo already did.
- **What the user reads.** The Withdrawal tab's schedule note says where its spending comes from, and that a one-time row dated before retirement
  is not in the schedule; the Field Manual's Withdrawal Strategy entry says the same, dated v6.18, and says when the Monte Carlo charges a
  one-time row (D-45, below); Backtest's comparison sentence no longer says the backtest omits one-time expenses (it now spends them — found
  rendering the tab at the build) and says when the Monte Carlo charges one. No in-app notice (DC-6): no saved data changes.

⚠ **Owned — a premise error in the scope, found before ship.** The scope's §0.1 (and the v6.17 findings note) said the Monte Carlo subtracts
one-time rows "when they fall". An independent review of this release found it does not: both engines read the table once a quarter, at the
quarter's last month, and the one-time match is exact — so a row dated in any other month is never charged. The example's April 2029 golf cart
and closing costs ($28,000) have never reached the Monte Carlo (measured: byte-identical output with and without them). The first draft of this
release's copy repeated the false premise ("the Monte Carlo takes it from the portfolio when it falls") on the Withdrawal tab, in the Field
Manual and in Backtest's sentence; all three were corrected before the package was cut, `t81` E-1, E-6 and F-1 now assert the corrected text,
and §C2 pins the Monte Carlo's behaviour as a dated `[KNOWN DEFECT]`. The Monte Carlo itself is unchanged (the scope kept it bit-identical);
filed as **D-45**. The v6.17 home-move note's "closing costs … are already counted" is untrue for the example's April row in the Monte Carlo
for the same reason (recorded under D-45, not changed).

**Tests.** New suite **`t81`** — **130** on v6.18, **40** on v6.17 (that leg pins the snapshots as dated `[KNOWN DEFECT]` checks). §A:
Engine D's spending against an **independent oracle** (its own month loop over the EXPENSES rows, its own survivor year and inflator) to the
cent on the example, every fixture household, the same plan moved 3 and 6 years later, a single plan, spouse B on Medicare before retirement, a
survivor case, a stress table and both retirement-year buttons; hand pins ($126,280; 2034's four car months; the survivor year); the function
unit-tested 2026–2060. §B by AST: no typed `"YYYY-MM"` reaches either table reader; Engine D, Backtest and What-Breaks share the one read; no
engine A–C, the bridge or the Monte Carlo reads a snapshot; Backtest and What-Breaks read the year they are called for (B-6b). §C: the example's three display figures identical on both legs; the shifted plan
reads its own; the rule's edge cases; a recompute without a timeline rebuild still uses the plan's dates. §D across v6.17 → v6.18: both Monte
Carlo engines bit-identical on every household; a flat table (rows changing only in January of the retirement or Medicare year, no one-time rows)
moves nothing — bit for bit single, to 1e-6 for a couple (the survivor factor is applied in a different order); the example's spending moves in
exactly the years the oracle says. §C2: D-45 pinned on both legs (the April rows never reach either Monte Carlo engine; dated June they do). §E rendered: the Withdrawal tab's 2029 cell ($126K) and sentence, Backtest, What Breaks, the Expenses headers.
§F: the copy and METHODOLOGY.
**Attribution of every moved figure.** The change moved 38 pinned checks in ten suites at the probe. Each was re-pinned **with its attribution in the
same run**: `qa/tools/v617_spending.mjs` writes v6.17's two snapshots as an expense table, and v6.18 fed that table reproduces v6.17's Engine D on
every household, every field, to 1e-6 (`t81` D-4). `t40`, `t42`, `t43`, `t58`, `t71`, `t72` and `t75` now run a second time on the v6.18 leg with
that table (`runsuite.sh`'s **"-spend617"** lines) and **every v6.17 figure comes out exactly**; the normal v6.18 run carries the new figures (two hand
re-derivations: `t42`'s 2035 spending and federal tax, `t75`'s 2032 worksheet). `t19`'s mixed pool does the same inline. Two fixtures whose subject is
not spending — `t19`'s RMD-sourcing household (it needs a spending need in every RMD year, which the example's table read year by year no longer
gives it after the car is paid off) and `t20`'s tax-type block (its exacts hold only while the pool exhausts in the horizon) — now run on v6.17's
spending as a table, which keeps every figure they derived. `t14`'s death-guard check follows the survivor guard into `tableYearExpense`.
`domdiff_withdrawal` gains a v617 → v618 arm: the spending sentence set aside, the schedule and its two summary figures masked, everything
else byte-identical, the masked text different and 2029's cell $98K → $126K; the Taxes and IRMAA tables differ with the same rows and shape.
`t2`'s parity needs no entry and stayed 10 of 10 identical — its witness that the Monte Carlo did not move.
Controls `qa/tools/controls_v618_spend.py` (repo-only): **11 of 11** — Engine D back on the snapshots (also turns the DOM diff's mask check red),
one-time rows dropped, the survivor factor on one-time rows, one-time rows uninflated, a snapshot date typed back, Backtest and What-Breaks back on
the snapshots, inflation from the as-of year, the snapshots from a stale timeline, the survivor guard weakened, and the unmutated run; every file
restored and hash-checked.
**Registered:** `v618` by AST (329 sites), `t1`'s and `t4`'s version strings, `t33`'s PINS and the three Python suites by hand; `suitetext.cjs` found
no typed "v6.17" in a SETUP check. The shim exports `tableYearExpense`, `recomputeDerivedExpenses` and the snapshots (guarded).
**`t80` §A now skips by design** in a run folder without the v6.16 source (any pair after v6.16 → v6.17); it ran at the v6.17 ship. `t80` reads
28 on each leg here.

**Suite, run from the packaged copies:** **7,656 app checks across 80 app suites** (the eight `-spend617` attribution runs, 236 checks, included), 0 failed, 0 DIED; MC parity 10/10; tooling `t21` 64, `domdiff` 44, `sets` 12 + 12; **GRAND 7,798**. Against v6.17's line the counts that moved are `t14` 47 → 48, `t19` 68 → 71 and `t80` 42 → 28, and `t81` is new. Run from the PACKAGED copies in one pass: a run folder built by `mk_runfolder.sh v617 v618` from a fresh clone of `52fe385` carrying the package as cut (81 files); the documentation was finished after the run (no suite reads it but `METHODOLOGY.md`, which was final). An earlier pass on a first cut was stopped and discarded when the review's copy corrections changed the source. Source `208bf89d1bd83fc55d430f2eec60d202` · built `d228f1d3391231406848d2647cb97fec` (`smoke_built` 22 passed, 0 failed); v6.17 rebuilt first from its own source to its published `067c8740…`. *(This provenance line was missing from the entry as shipped and was added on 2026-10-18 by the ops entry above.)*

**Limitations, disclosed:**
- The inflation base is unchanged: Engine D inflates from the retirement year and starts from today's balances without growth (the v5.10 house rule).
- A one-time row dated before the retirement year is not in the Withdrawal tab's schedule (D-44).
- The Monte Carlo charges a one-time row only when it is dated in March, June, September or December — the example's April rows never reach
  it (D-45, found at this build, not changed).
- The Monte Carlo subtracts one-time rows in today's dollars while it inflates the monthly rows — optimistic, small, not changed here (D-44).
- The Monte Carlo samples one month per quarter; the Withdrawal tab, Backtest and What-Breaks sum all twelve.
- Every plan not on the example's calendar sees its Withdrawal, Taxes, IRMAA and Roth figures move — usually toward less money left.

**Registered:** D-40 to D-43 filed from the findings note (D-41 closed here); D-44 and D-45 opened.

## v6.17 — the cash from a home move is a My Data field, not a fixed $130,000 added to every plan (D-38)

**A MODELLING release** — METHODOLOGY gains *Cash from a home move*. `docs/SCOPE_D38_HOME_SALE_CASH_V617.md` (repo-only, fulfilled). Steve,
after a question about another chat's advice: *"Let's make the home-sale cash a field in My Data rather than a number in the code"*; then
*"go"* on the scope's five decisions as recommended.

**What was wrong (v6.16, measured).** `HOME_SALE_PROCEEDS = 130000` was added to the portfolio in the retirement quarter by both Monte Carlo
engines for **every** plan — the example, a plan built with Start Fresh or the guided wizard, an imported backup — whether or not anyone
was moving. No input set it, and only one Events card mentioned it ("the plan books $130K"). The figure is the net of a home move (sell,
pay off, buy the next home in cash), so for many households it is 0 or negative. On the example household the $130,000 is worth 6.3
points of 30-year success (81.1% against 74.8% at $0) and about $250,000 of median 30-year balance; on a smaller household (holdings at
40%) the 6-year headline was 64.8% at +$130,000 and 39.2% at $0. It had never been registered; it is filed as D-38 and closed here.

**What changed (DC-1 to DC-5, all (a)).**
- **The field.** My Data's home row gains **"Cash from your home move at retirement $"** (`PORTFOLIO.homeMoveCash`), a signed figure: what
  is left after selling the current home (its mortgage and selling costs paid) and paying cash for the next one; **negative** if the next
  one costs more; **0** if not moving. Its note says so, says closing costs already in the expenses are counted there, says the sale is
  treated as tax-free, and shows today's equity from Home value and Mortgage balance as a starting point (DC-1).
- **One accessor.** `homeMoveCash()` replaces the constant at all five model sites — each Monte Carlo engine's planned path and simulated
  paths, and the Events card — clamping to ±$10,000,000 and reading anything unparseable as 0. The mortgage what-if adds its principal on
  top, as before.
- **Plans without the field** (DC-2, DC-3). A plan or backup saved before v6.17 reads **$0** — the conservative reading — and My Data and the
  Monte Carlo tab show a notice ("Earlier versions added $130,000 to every plan at retirement; this plan now assumes $0…") until Save & Apply
  writes the field. Start Fresh and the wizard start at $0 with no notice. **The example keeps $130,000**, so none of its figures move.
- **What the user reads.** The Monte Carlo tab names the figure ("added to / taken from the portfolio in 2029", or "no home move"); the
  mortgage what-if says both columns start from it; the Events card names it, or drops the clause at $0; the Ask AI context gains a HOME
  MOVE line; the Field Manual's Monte Carlo entry and My Data table describe it, with its history.
- **Not changed, disclosed** (DC-4, DC-5): only the Monte Carlo, Stress and Dashboard figures include the cash — the Withdrawal, Taxes, IRMAA
  and Roth tabs do not (**D-39**, opened); it arrives in the retirement quarter; the sale is treated as tax-free (26 U.S.C. §121 excludes up
  to $250,000, $500,000 joint, when the ownership and use tests are met; a larger gain is not taxed here).

**Tests.** New suite **`t80`** — **42** on v6.17, **22** on v6.16 (that leg pins the constant as dated `[KNOWN DEFECT]` checks).
§A builds **oracle modules at test time** — the v6.16 source in the run folder with the constant set to X, compiled the way `mk_testable.sh`
compiles a leg — and for X = +$130,000, $0, −$105,000 and +$250,000 the field reproduces both Monte Carlo engines and the mortgage what-if
**bit for bit**, with a control that the oracle itself moves with X. By AST: `HOME_SALE_PROCEEDS` exists nowhere; no 130000 literal outside
the example and the state tax tables; the accessor is read at exactly the five model sites and by no engine A–D; Start Fresh and the wizard
build their plan at 0; the accessor clamps and defaults (B). Across v6.16 → v6.17: on the example, Engines A–D, the bridge and every Monte
Carlo figure are bit-identical; at $0, −$105,000 and +$250,000, and with the field missing, Engines A–D and the bridge are bit-identical (C).
A hand pin: the planned path at $0 sits 130,000 × 1.01125 = $131,462.50 below the example's in the first retirement quarter and ×1.01125
each quarter after; the Events card at +$130,000, −$105,000 and $0 (D). Rendered: the field and its note on the example; −105,000 typed with
a comma is saved; the Monte Carlo line; Export Backup and its Ask AI line; the clamp and a non-number on save; Import; an old plan at 0 with
the notice on both tabs, gone after Save & Apply; an old backup imported through My Data (E). The copy, METHODOLOGY, and the extinction of
"the plan books" (F).
**Census:** `tools/boundaries.mjs` gains a `home_move` row (§K1: the example's figure equals the old constant, so the field and the constant
cannot be told apart there), with a fixture that clears it (−$105,000) and one at $0 that must clear as well; `t29` asserts both.
Controls `qa/tools/controls_v617_home.py` (repo-only): **9 of 9** — the constant restored at one site, the sign flipped, the field lost on save,
a missing field read as 130,000, the clamp removed, the notice never shown, the example's figure changed, the Events clause kept at $0, and the
unmutated run; every file restored and hash-checked.
⚠ **Owned — one control's prediction was wrong.** I expected the sign-flip control to turn `t80` A-1 and D-1 red; it turned B-6 and the
rendered E-4, E-5 and E-9 red instead, and left A-1 and D-1 green. The loader clamps a stored value in place *through the accessor*, so a
flip applied at load and again at read cancels in the engines on a freshly loaded plan — the defect shows in the stored and displayed
value. The control catches it; its expected list now names B-6 and E-4, with the reason in the file.
⚠ **Owned — the first package check failed.** `t80` built its oracle modules as files in the run folder's `qa/` and left them there;
`package_check` G-2 (every new hand-written file under `qa/` is in the package) found the eight files. `t80` now deletes each oracle's files
once it has loaded the module. The packaged suite run and the controls were then repeated in full on the corrected package (below).
**Registered:** `v617` by AST (322 sites), with `t1`'s and `t4`'s version-string arms, `t33`'s PINS (no Roth figure moves, so v6.16's values)
and the three Python suites by hand, before the first full run; `suitetext.cjs` found no typed "v6.16" in any SETUP check (the `t78` D-2a
lesson). The test shim exports `homeMoveCash` (guarded).

**Where the build departed from the scope, recorded in its §7:** Start Fresh and the guided wizard needed `homeMoveCash: 0` written into their
new plans (the scope said neither needed an edit) — without it a brand-new plan would have shown the "earlier versions" notice. The field is
not written into a plan that lacks it at load, so a backup restored from the landing page keeps its notice until the user saves.

**Suite, run from the packaged copies:** **7,254 app checks across 79 app suites**, 0 failed, 0 DIED; MC parity 10/10; tooling `t21` 64, `domdiff` 32, `sets` 12 + 12; **GRAND 7,384**. Against v6.16's line, the counts that moved are `t29` 78 → 82 (the `home_move` row) and `t79` 116 → 69 (its v6.15 → v6.16 differential takes its designed skip on this pair), and `t80` is new; every other current-leg count is unchanged. Run from the PACKAGED copies, twice, each in one pass: a run folder built by `mk_runfolder.sh v616 v617` from a fresh clone of `8e54a6a` carrying the package as first cut (78 files), then — after the G-2 fix to `t80` above — one carrying the corrected package (80 files, each overlay compared byte for byte with the build workspace); the two runs gave identical per-suite counts. The documentation was finished after the second run, and every file outside `CHANGELOG.md`, the manifest and the scope is byte-identical to what ran. v6.16 resolved from history (commit `13b281a`). The controls were repeated on a copy of the second run folder: 9 of 9. Source `dc8a4d5f5796b11d88007024b1ecaca7` · built `067c87404e92339a1de9ece815d6151e` (`smoke_built` 22 passed, 0 failed); v6.16 rebuilt first from its own source to its published `765cd89f…`. The first full run (the build workspace) was green as well: GRAND 7,384, 0 failed.

**Limitations, disclosed:**
- Only the Monte Carlo figures include the home-move cash (D-39); the Withdrawal tab's pool starts without it.
- The cash arrives in the retirement quarter; a move at another time is not modelled.
- The sale is treated as tax-free; a gain above the §121 exclusion, or a sale that fails its tests, is not taxed here.
- A plan saved before v6.17 reads $0 until its owner enters a figure — its Monte Carlo figures fall, and the notice says why.

## v6.16 — self-employment tax: a self-employed job row pays both halves, on 92.35% of the profit (D-36)

**A MODELLING release** — METHODOLOGY changes (*Payroll tax on job income* gains a self-employment subsection; its simplifications are
rewritten). `docs/SCOPE_D36_SELF_EMPLOYMENT_V616.md` (repo-only, fulfilled). Steve: *"yes"* to scoping D-36 — the only open item whose error
made plans look better than they are — then *"go"* on the scope's six decisions as recommended.

**What was wrong (v6.15, measured).** Every job row was taxed as a paycheck — the employee's 7.65% — so a self-employed person's payroll tax
was understated by about half. Disclosed since v6.14 (Taxes tab, My Data, Field Manual, METHODOLOGY), not modelled. On the example household
plus $60,000 a year of consulting for five years, v6.15 charged $4,590.00 a year where the law charges $8,477.73: **$19,438.65 too little
tax over the five years**, and a larger estate than the plan can expect.

**What changed (DC-1 to DC-6, all (a)).**
- **The input.** My Data's Type dropdown offers **"Job — employee (W-2)"** and **"Job — self-employed (1099)"** in place of "Job
  (part/full-time)". Both store `kind: "work"`, so every site keyed on a job row keeps working; the second adds `selfEmployed: true`, which the
  editor, Save & Apply, Export Backup and Import carry. **A row saved before v6.16 has no field and stays an employee** — its figures do not
  move, and the job-row note asks the user to pick the type (DC-3, DC-4). The Income tab and the Ask AI context call such a row self-employed.
- **The rule** (26 U.S.C. §1401, §1402), in the one helper, `payrollTax`, which keeps its three call sites (Engine A twice, Engine B once):
  net earnings are 92.35% of the profit; nothing is owed if a person's net earnings are under **$400** (`SE_MIN_NET`, statutory, unindexed,
  with a new Verify-tab check — the count goes 71 → 72); Social Security 12.4% on net earnings up to the base **the same person's wages
  leave**; Medicare 2.9% on all of it; the 0.9% on the household's wages **plus** net earnings above $200,000 / $250,000. A joint row is split
  equally while both spouses live (DC-6). `workEarners` now returns each person's wages and profit apart (`{ w, se }`), through one new
  `streamsMonthlyAt` filter no other caller passes. No self-employment rate is typed: all derive from the employee-side constants.
- **Not taken, disclosed** (DC-2, DC-5; filed as **D-37**): the deduction for half the self-employment tax (§164(f)) and the QBI deduction
  (§199A). Both make income tax run a little high — conservative. Taking §164(f) properly lowers AGI and every MAGI, which reaches the IRMAA,
  Withdrawal and Roth-ladder engines too; that is its own release.
- **The copy.** The Taxes tab's method note, My Data's streams and job-row notes, and the Field Manual's streams entry state the rule and the two
  simplifications; the three "not modelled … understated" sentences are gone.

**Measured** (example household plus job rows in the first five plan years, Engine B; year-2029 payroll tax, v6.15 → v6.16, and the five-year change,
which is the whole change in lifetime total tax):

| Household | 2029 | 5 years |
|---|---|---|
| A self-employed $60,000 | $4,590.00 → $8,477.73 | +$19,438.65 |
| A self-employed $30,000 + B employee $40,000 | $5,355.00 → $7,298.87 | +$9,719.32 |
| A employee $150,000 + A self-employed $60,000 | $15,184.16 → $18,760.21 | +$19,374.64 |
| A self-employed $250,000 | $15,764.16 → $30,973.69 | +$78,524.54 |
| Single, A self-employed $120,000 | $9,180.00 → $16,955.46 | +$38,877.30 |
| A self-employed $430 a year (net $397.11, under the floor) | $32.90 → $0.00 | −$164.48 |
| Example household; any household with employee rows only | bit-identical | $0 |

Engine A (the strategy comparison) on the $60,000 household: every strategy pays $19,329–$19,439 more and leaves an estate $53,299–$53,602
smaller. The IRMAA and Withdrawal engines, the bridge series and both Monte Carlo engines are bit-identical on every household tested.

**Tests.** New suite **`t79`** — **116** on v6.16, **60** on v6.15 (that leg pins v6.15's rule as dated `[KNOWN DEFECT]` checks).
An oracle typed from §1401/§1402 reproduces Engine B's payroll tax to the cent in every job year on thirteen households — including a joint-owned
self-employed row and a survivor who crosses from joint to Single mid-business, where the 0.9% on net earnings appears exactly at the crossing —
and matches only its own leg's rule (A). By AST: still three `payrollTax` call sites; no 0.124, 0.029, 0.153 or 0.9235 literal outside the
historical-returns table; the floor read from `SE_MIN_NET`, no 400 typed in the helper (B). Across v6.15 → v6.16: Engines C and D, the bridge
series and both Monte Carlo engines bit-identical on all thirteen; Engines A and B bit-identical on the three without a self-employed row;
Engine B's total tax moves by its payroll change and nothing else; Engine A's no-conversion strategy moves by exactly Engine B's change on four
households and, on the rest, the same way and by no more (C — see the correction below). Five hand pins to the cent, worked in the file:
$8,477.73, $18,760.21, $16,694.74 (no Social Security room left after a $200,000 paycheck; the 0.9% on wages plus net earnings), $31,251.57 (a
single filer's 0.9% on net earnings) and $0 under the floor (D). The input rendered: both job types offered; an old row reads as an employee;
choosing self-employed and pressing Save & Apply stores the field and moves the applied plan's tax; reopening shows it; the Income tab labels
it; Export Backup carries it (and the Ask AI context names it); switching back clears it; Import restores it (E). The copy, the extinction of
the three old sentences, and METHODOLOGY (F).
**Census:** `tools/boundaries.mjs` gains a `self_employed` row (§K1: the example household has no self-employed row, so D-36 was invisible
there), with a fixture that clears it and one under the $400 floor that must not; `t29` asserts both and gates the row's flip to v6.16.
Controls `qa/tools/controls_v616_se.py` (repo-only): **9 of 9** — the 92.35% factor dropped, the $400 floor dropped, the base not reduced by
wages, the 0.9% ignoring net earnings, a joint row given wholly to A, the field lost on save, a stray `0.124`, the old disclosure restored, and
the unmutated run; every file restored and hash-checked.
**Re-gated:** `t77` B-3 (the Verify tab's payroll category has six checks on v6.16, the new one citing §1402(b)(2)) and E-4 (on v6.16 it asserts
the old "owes both halves" disclosure is gone); `t78` D-2a derives the built page's version from the newest source in the run folder (below).
`t78` and `t77` keep their v6.14 → v6.15 / v6.13 → v6.14 differentials as designed skips on this pair (`t78` 42 → 36 on the current leg). `v616` registered by AST (314 sites); `t1`'s and `t4`'s version-string and Verify-count arms,
`t33`'s PINS (no pinned household has a self-employed row, so v6.15's values) and the three Python suites by hand, **before** the first full run,
as v6.15's CHANGELOG requires.
⚠ **Owned — one version string my pre-run review missed.** `t78` D-2a, a SETUP check, asserted the run folder's built page "names v6.15" —
a typed version string, not a tag, so the registrar could not see it. The first full run went red on it on both legs (`t78` 35 + 1 failed
per leg; nothing else red). It now derives the version from the newest source beside it, and fails against v6.15's page in a v6.16 run
folder (checked). Nothing shipped wrong.

⚠ **Owned — a test claim in the scope was too strong.** The scope's §3 C said Engine A's no-conversion strategy moves by *exactly* Engine B's
payroll change. Measured, that holds on four households (to the dollar) but not on five others: Engine A carries balances forward, so the extra
tax leaves less invested, and later IRMAA, survivor-year tax and NIIT fall a little (on the joint-owned $300,000 household, $74,573 against
$96,160.50). In the first plan year every strategy's tax moves by exactly Engine B's figure on every household (instrumented session-only, not a
suite check). `t79` C-4 asserts the exact form on the four and the measured bound on the rest; the scope's §7 records it. The scope's §0.3 had
already measured the wider Engine A range at $250,000, so the "exactly" was a drafting error, not a changed premise. Separately, the scope's §3 D
named "the 0.9% on $250,000 of self-employment" as a pin; on a joint return $250,000 of profit is $230,875 of net earnings, under the
threshold, so that pin is taken on a single filer instead ($31,251.57).

**Suite, run from the packaged copies:** **7,220 app checks across 78 app suites**, 0 failed, 0 DIED; MC parity 10/10; tooling `t21` 64, `domdiff` 32, `sets` 12 + 12; **GRAND 7,350**. Against v6.15's line, the counts that moved are `t29` 73 → 78 (the `self_employed` row) and `t78` 42 → 36 (its v6.14 → v6.15 differential takes its designed skip on this pair), and `t79` is new; every other current-leg count is unchanged. Run from the PACKAGED copies in one pass: a run folder built by `mk_runfolder.sh v615 v616` from a fresh clone of `7ee5470` carrying the package as first cut (76 files, each overlay compared byte for byte with the build workspace; the documentation was finished after the run, and every file outside `CHANGELOG.md`, `TESTING.md`, the TESTING archive, the manifest and the scope is byte-identical to what ran), v6.15 resolved from history (commit `cbe2eb2`). While it ran, the repo gained `b47769a` (the scope's draft, byte-identical to the copy the run held); the package is based on `b47769a`. Source `dfc07ee74ad9dd52c0925f54bee0a682` · built `765cd89f6c5d97a937f2fa2e7405ee64` (`smoke_built` 22 passed, 0 failed); v6.15 rebuilt first from its own source to its published `38f51c21…`. The first full run (the build workspace) was green except `t78` D-2a on both legs — owned above.

**Limitations, disclosed:**
- The §164(f) and §199A deductions are not taken (D-37): a self-employed household's income tax runs high, and its AGI and MAGI do not drop
  by half the self-employment tax.
- A job row's amount is read as the year's net profit; losses, the optional methods on Schedule SE, and Social Security credits earned by
  self-employment are not modelled.
- A plan saved before v6.16 keeps every job row as an employee until the user changes its type.

---

**Older entries are in the repo, not the knowledge pool, each moved verbatim to recover project-knowledge space:**
**v6.00 to v6.15 in `docs/CHANGELOG_ARCHIVE_v6_00_to_v6_15.md` (2026-10-19); v5.75 to v5.99 in `docs/CHANGELOG_ARCHIVE_v5_75_to_v5_99.md` (2026-10-11); v5.60 to v5.74 in `docs/CHANGELOG_ARCHIVE_v5_60_to_v5_74.md`
(2026-09-28); v5.59 and earlier in `docs/CHANGELOG_ARCHIVE_pre_v5_60.md` (2026-09-15).**
