# SCOPE — the pay of a spouse who retires later (D-75)

| | |
|---|---|
| Status | **FULFILLED. SHIPPED AT v6.74 (2026-12-31).** FI-1 to FI-4 all (a) (Steve, 2026-12-31). §8 is the build record |
| Item | MissingFeatures **D-75**, filed at v6.44. This scope corrects what that entry says (§1) |
| Written against | v6.73, commit `8998979`, source `4d8f028e862c26210a8b88a6f712fd7f`, built `8a9c1be3e00ec3fcc6ac31ee9cc83b9b` |
| Date | 2026-12-31 |
| Ships as | v6.74. It changes the model, for some saved plans |

## §1 · What is wrong

The projections start the year the first person in the plan (A) retires. If the second person (B) works on, My Data already holds B's salary, B's contributions and the year B stops. The app uses the contributions and the year. **It never uses the salary.**

*A couple in 2027. A has just retired. B earns $60,000 until 2033 and puts $500 a month into a pre-tax 401(k). They have a $4,800 pension and spend $80,400. No Roth conversions:*

| 2027 | v6.73, salary on My Data | v6.73, pay typed as a job row | Right |
|---|---|---|---|
| B's pay counted toward spending | $0 | $60,000 | $54,000 |
| Drawn from savings | $75,600 | $15,600 | $21,600 |
| B's contributions added to savings | $6,000 | $6,000 | $6,000 |
| B's pay in taxable income | $0 | $60,000 | $54,000 |
| Payroll tax | $0 | $4,590 | $4,590 |

By hand, the right column: $80,400 − $4,800 − ($60,000 − $6,000) = $21,600. Payroll tax is 7.65% of the full $60,000, because contributions do not reduce it.

**So there are two faults, and they point in opposite directions.**

1. **With only the salary entered, the pay is missing.** The plan looks worse than it is. The tax side looks better than it is: the Roth, Taxes, IRMAA and marketplace figures all think the household earns less than it does.
2. **With the pay entered as a job row, the $6,000 is used twice.** It pays for spending and it also goes into savings. The plan looks better than it is.

**The register is wrong about the second one.** D-75 says "conservative where a job row is entered". That looked at the income tax alone, which does run a little high. The money counted twice is larger. METHODOLOGY says the same and needs the same correction. This was my error at v6.44.

The example plan has no salaries and both people retire together, so it shows neither fault.

## §2 · What the code does (v6.73, read by parser)

- **A salary is read for three things, and none is a projection:** the working-years income warning (My Data and IRMAA), Ask AI's fact list, and My Data's own form.
- **A job row reaches everything** through one list of income rows. That list is the natural place to add B's pay, so that every tab gets it at once.
- **Taking the contributions out of the pay touches 12 places:** four where the pay counts as taxable income (Roth, Taxes, IRMAA, Withdrawal), two where it is spent (Roth, Withdrawal), four in the two Monte Carlos, one in Backtest and one in What Breaks.
- **B's contributions already stop** in B's retirement year and at B's projected death. On a Monte Carlo path where B dies early they carry on. METHODOLOGY states that as an edge. With the pay stopping at the death, the contributions should stop with it.
- **The Income tab's phases** change at A's retirement, each Social Security claim and the end of Medicare. B's retirement is not one of them.
- **No test checks a figure for this.** I found one test plan with a salary and a B who retires later, and it only checks Ask AI's text. I found none with a B job row beside B's contributions.

**The law.** IRS, retirement plan contribution FAQ and Topic 424: a pre-tax contribution is left out of income tax and stays in for Social Security and Medicare tax. A Roth contribution is in both. Pennsylvania is an exception for state tax: its Department of Revenue lists employee contributions among the items it always taxes.

## §3 · Measured on a scratch copy

The couple above, spending $6,700 a month, $500 a month contributed, B claiming at 67. "Corrected" uses the recommended choices in §4. Success is the 30-year Monte Carlo in the base scenario, 3,000 paths. Money is left at the end, converting nothing, in today's dollars.

| B's pay | v6.73, salary only | v6.73, job row | Corrected |
|---|---|---|---|
| $40,000 | 86.1%, $1,518K | 91.3%, $1,782K | 90.9%, $1,738K |
| $60,000 | 86.1%, $1,518K | 93.0%, $1,882K | 92.6%, $1,858K |
| $90,000 | 86.1%, $1,518K | 94.0%, $1,959K | 93.7%, $1,945K |
| $140,000 | 86.1%, $1,518K | 94.5%, $1,960K | 94.5%, $1,960K |

**Fault 2 grows with the contribution.** At $1,500 a month the job row overstates the plan by $131K for a $40,000 earner (92.5% against 91.1%), $100K at $60,000 and $41K at $90,000. At $140,000 it is nothing when nothing is converted, because pay is left over either way and the app does not save leftover pay.

**The Roth answer can be wrong.** With the pay missing, the Roth tab picks *Fill 12%* for all four couples.

| B's pay | Best with the pay counted | What today's pick would cost |
|---|---|---|
| $40,000 | Fill 12% | nothing |
| $60,000 | Fill 12% | nothing |
| $90,000 | $120K a year | $94K |
| $140,000 | $200K a year (the top of my test range) | $284K |

**The marketplace credit can be wrong.** A retires at 62 on a marketplace plan, the couple spends $5,200 a month, and B earns $90,000 until 2031. v6.73 reads $48,714 of income for 2027 and gives a $9,437 credit. With B's pay the income is $89,220, over the $86,560 line, and the credit is zero.

**What does not move.** Couples who retire together, couples where B retires first, and couples with no salary entered for B gave identical results.

## §4 · Decisions

**FI-1 · Where does B's pay come from?**

- **(a) From the salary on My Data, automatically. Recommended.** It counts from A's retirement until the year before B's. My Data shows a line such as "Counted as income 2027–2032". Nothing new to type. Saved plans with a salary for a later-retiring B will move, most of them up. Plans that already have the pay in a job row beside B's contributions move down a little. My Data, Monte Carlo and Roth tell both groups once, until the next Save & Apply. That is how v6.23 told people about its change.
- (b) A button on My Data that turns the salary into a job row. Nothing moves until it is pressed. Anyone who does not press it keeps the wrong Roth and credit answers.
- (c) Fix only the double count. The salary stays unused.

**FI-2 · What comes out of B's pay?**

- **(a) Both of B's contributions. Recommended.** The pre-tax one also comes off income tax, and neither comes off payroll tax. My Data has one pre-tax box for B, and some people will have put an employer match in it. A match does not come out of pay, so for them the plan reads slightly low. The text under the box would say so.
- (b) Also add an employer box for B, as A has. More exact, and one more box to fill in.

**FI-3 · Does the pay rise with inflation?**

- **(a) No, it stays flat. Recommended.** B's contributions already work that way, and it is the cautious choice. It costs the $60,000 couple $5K at the end and 0.4 of a point of success. Someone who wants raises can enter a job row, which keeps up with inflation when its box is ticked.
- (b) Yes.

**FI-4 · What if B's pay is already in a job row?**

- **(a) The salary only tops it up. Recommended.** Each year the app counts B's job rows, and adds salary only for the part the rows do not reach. Someone who followed the app's own advice and typed the pay as a row is not paid twice. The catch: a true second job on top of the salary is not counted unless both are entered as rows. My Data would say that.
- (b) Add both. Right for a second job, and double for everyone who followed the advice.

## §5 · What it ships with

- One place that works out B's pay for a year, and one that works out what comes out of it. All 12 sites use them. The deduction is never more than the pay.
- The pay stops at B's retirement year and at B's death, projected or on a Monte Carlo path. The contributions stop with it.
- Pennsylvania keeps the contribution in its tax base.
- B's retirement becomes a phase on the Income tab.
- Three lines on My Data: the years the pay is counted; a note when B has contributions but no pay to take them from (those are added as they are today); and a warning when B claims Social Security before full retirement age while the pay is over the earnings limit, $25,560 for 2027 (SSA).
- The one-time notice. It also tells people who typed the pay in as "Other" income, or lowered their spending to allow for it, to undo that.
- Ask AI's fact list, the Field Manual, METHODOLOGY, and the D-75 row corrected and closed.
- A new suite, t137: the table in §1 by hand to the dollar in each engine; Roth contributions; a contribution larger than the pay; a job row that covers some years; a part first year; B's death before retiring; Pennsylvania; the ±1 year buttons; the notice; and a check that couples with no gap, one-person plans and the example are identical to v6.73. Planted-fault controls for each.

## §6 · Not in this release

- **The Social Security earnings limit itself.** The app says when it applies and does not withhold the benefit. That part stays optimistic.
- More Social Security earned by working longer.
- Saving pay that is left over. The app does not save leftover income of any kind.
- A working on after B retires. The projections start when A retires, so there is no gap to fill.
- Whether B's job offers cover that bars A from a marketplace credit.
- A self-employed B. A job row of that type handles it.

## §7 · Size and risk

Medium. The engine change is small and sits in few places. The care goes into the notice, My Data's wording and not paying anyone twice.

I ran the 22 existing suites closest to this on a scratch copy: 1,180 checks, all passing, with no expected value to change. The screens and the full comparison with v6.73 run at build.

I would raise D-75 from Low to Medium: it changes the Roth answer for a common kind of couple.

## §8 · Build record — v6.74 (2026-12-31)

**8.1 Built as decided.** FI-1 to FI-4, all (a).

**8.2 The shape of it.** The pay is added in one place, `streamsMonthlyAt`, the function every engine and page reads the income rows through. It answers as an employee's job row of B's, paid in fixed dollars. What comes out of it is one function, `laterBOutAt`. The Monte Carlo has its own small one for a month, because a path can end B's life early.

**8.3 The scope's figures were measured again on the build** and came out the same.

**8.4 The build was compared with the scratch copy the scope was measured on.** They were written separately. On five couples dated in January they agree in every engine. Dated in July, the three with both pay and contributions differed, and the scratch copy was wrong: it took only half of the first half-year's contributions out of the pay.

**8.5 A first year already under way** counts the months left of the pay and of the contributions. The tax return is the whole year's. By hand in `t137` D-7.

**8.6 The Income tab needed more than a phase.** Its gap before Social Security was priced at the income of the retirement month for the whole gap. With a salary in that month, a gap that outlasts B's job would have read far too small. It is now priced in two parts. The steady state waits until B has stopped work.

**8.7 The example's built-in part-time wages** give way when someone enters a salary for its spouse B and has that spouse retire later, so the two are never both paid.

**8.8 Found on the way, not fixed:** D-109 (a wrong start date in words on the Income tab, older than this) and D-110 (Social Security's limit on earnings, now filed as its own item).

**8.9 Existing suites.** Seven needed changes, none to a figure. `t86`, `t109`, `t116` and `t119` read the source of functions this release changed. `t103` lists every field a plan saves, and there is a new one. `t120` holds each state's row bit for bit, and Pennsylvania's has a new mark. `t108` compares plans that differ by one year of B's contributions: three of its 65 pairs have a job row that now pays for them, so they moved to `t137`, and it no longer expects the Field Manual to say that the pay is not modeled.

**8.10 What the planted faults found.** Of 43, three missed at first, and in none was the app wrong. Two checks were too loose: one did not look at the year before the plan starts, and one did not look at whether the steady state still counted the pay. Both were tightened. The third fault was listed against a check that cannot see it, because My Data works from what is typed.
