# SCOPE — an unspent required withdrawal pays the year's tax (D-107), and the credit's sale is held to the account (D-108)

| | |
|---|---|
| Status | **FULFILLED. SHIPPED AT v6.73 (2026-12-31).** FH-1 (a) (Steve, 2026-12-31). §8 is the build record |
| Items | MissingFeatures **D-107** and **D-108**, both filed at v6.72. This scope corrects D-107's size (§3) |
| Written against | v6.72, commit `2a33ba5`, source `747ae611f47baf79cada9d51b19f732f`, built `f403be2f1324b3f8115880da26474ad9` |
| Date | 2026-12-31 |
| Would ship as | v6.73. It changes the model, in the Roth comparison only |

## §1 · What is wrong

Both faults are in the Roth comparison, and both make a plan look slightly worse than it is.

**D-107. The tax is paid from the wrong pocket.** From 73 or 75 the law makes a household take money out of its Traditional accounts each year. Spending uses some of it. The app puts the rest into after-tax savings, but only at the end of the year. The year's tax is paid before that, by selling investments or out of Roth, while the cash sits there.

*By hand, the example plan in 2039, converting nothing:*

| | |
|---|---|
| Required withdrawal | $66,954 |
| Spending it covers | $45,379 |
| Left in hand | $21,575 |
| The year's tax | $9,628 |
| After-tax savings at the start | $0 |

- **v6.72:** Roth pays the $9,628. After 4.5% growth the plan ends the year with $418,541 in Roth and $22,546 after tax.
- **With the fix:** the cash pays it. The plan ends with $428,603 in Roth and $12,484 after tax. The total is the same that year. More of it is in Roth, where it is never taxed again.

**D-108. A lost credit where none was lost.** In a year on a marketplace plan, a conversion can cost the household part of its premium credit. The app then works out what it must sell to make that up, and counts the gain on that sale as income. It never checks that the after-tax account holds that much.

*By hand, a couple in 2027 with a $2,000 pension, spending $4,350 a month and converting $40,000. 60% of their after-tax money is gain:*
- They have $36,000 after tax and spend $28,200 of it. $7,800 is left to sell.
- Their real income for the year is $86,020. The credit's line for two is $86,560, so they are under it and keep $29,609 of credit.
- v6.72 counts gain on money they do not have, reads $104,719, and takes the whole credit away. It does the same again in 2029. Over the plan that costs the strategy $102K, and the best strategy reads as $30,000 when it is $40,000.

## §2 · What the code does (v6.72, read by parser)

- **Only the Roth comparison is involved** (`runRothStrategies`). It is the one place in the app that keeps separate accounts and also pays a tax bill from them. The Withdrawal tab charges no tax. The Monte Carlo and What Breaks use one pot. The Taxes and IRMAA tabs work out the bill, not who pays it.
- **D-107:** the unspent part (`_rmdKept`) reaches the after-tax account at year end and nowhere sooner. The bill is paid at two places, the year's tax with the Medicare surcharge, and a lost credit. Two estimates that keep *Stay under IRMAA* under its line work out the same bill ahead of time, so all four move together.
- **All of it is real cash.** The comparison has no charity gifts in it, and annuity money is outside the required withdrawal.
- **D-108:** the app works out a gain on a sale at 12 places. I read the ten in the Roth comparison. This is the only one that counts a gain as income without holding the sale to the account. The sale it then makes is held to the account, so the year's tax and Medicare income are right.

**Not disclosed in the app.** METHODOLOGY says it. No tab does.

## §3 · Measured on a scratch copy

**D-107 is bigger than I filed.** I wrote "$7K at most on 27 plans". That run covered 6 of the 25 strategies. On all 25 it is $10.7K on the same plans, and about $23K for a couple where one spouse already takes required withdrawals and the other is still converting. It is still small beside a $1M to $2.5M estate, so I would leave it rated Low.

With option (a) of FH-1, today's dollars:

| Plan, retired in 2027 | Converting nothing | Best strategy | Most any strategy gains |
|---|---|---|---|
| The example | $1,333K → $1,335K | Fill 12%, $1,389K, no change | $2.5K |
| Pension $4,000, spends $6,700 | $2,223K → $2,227K | $100K, $2,347K → $2,348K | $4.7K |
| Pension $2,500, spends $6,700 | $2,033K → $2,039K | Fill 12%, $2,087K → $2,092K | $10.7K |
| Ages 74 and 73, pension $2,000, spends $6,700 | $1,792K → $1,800K | converts nothing | $7.3K |
| Ages 74 and 61, pension $2,000, spends $6,700 | $2,042K → $2,057K | Under IRMAA → Fill 12% | $15.7K |
| Ages 74 and 61, pension $4,000, spends $6,700 | $2,400K → $2,411K | Under IRMAA, $2,558K → $2,562K | $12.2K |

- **27 plans, 25 strategies each:** 299 of 675 results move, and the best strategy changes on one plan. The most any falls is $121.
- **54 cases of a couple aged 74 and 61:** 899 of 1,350 results move, and the best strategy changes in five.
- **Some results fall,** by $3,286 at most. Money the cash paid out is not there to spend later, so a little more comes from Traditional. In those 54 cases, each of the five falls over $1,250 crosses one Medicare line in one later year. That is the plan's own arithmetic, not a fault.
- **No strategy** runs out of money sooner or later than it did.
- **Stay under IRMAA** kept under its line in all 1,188 years tested, and its estimate matched the year.

**D-108**, on 144 marketplace cases:
- With tax paid from savings, 9 of 3,600 results move. The largest, $51K, is a couple much like the one in §1, and it changes their best strategy. With tax withheld from the conversion, 20 of 3,600 move, by $101 at most.
- None falls. It is rare, but where it does strike it is not small: the credit is lost whole at the line, so $50 a month of spending took that couple from $51K to $102K.
- The income the credit is figured on was wrong in 741 of 4,050 years, by up to $24,577. With the fix it matches the year's real income in all of them, to $8.

**Who does not move:** a plan with no required withdrawals left unspent and no marketplace years.

## §4 · Decision for Steve

**FH-1 · When does the unspent withdrawal pay?**
- **(a) First, right after unspent income. Recommended.** It is the same rule v6.72 set for income: cash in hand pays the bill before anything is sold. It pays the tax, the Medicare surcharge and a lost credit. A plan that withholds tax from its conversions withholds only what this cash did not cover, as it already does for unspent income.
- (b) Only when the after-tax account is empty, just before Roth. This is the fault as I filed it, and the smallest change: the example's no-conversion result moves $0.4K instead of $2.5K. But the app would still sell investments, and tax the gain, in a year with cash to spare. In 2040 the example sells about $10,200 of savings with $23,021 of that year's withdrawal in hand.
- (c) Leave it as it is, and fix only D-108.

**D-108 needs no decision.** Holding the estimate to what the account has is the only right answer.

## §5 · What it ships with

**A new suite, `t136`, on both builds.** The v6.72 leg pins both faults.
- **By hand, to the dollar:** the two cases in §1, a year where the cash covers only part of the bill, a couple with both spouses' withdrawals, and a first year already under way.
- **EXTINCTION:** no Roth, Traditional or investment pays a bill in a year that ends with unspent withdrawal cash, on every test household.
- **EXTINCTION:** by parser, every gain the Roth comparison counts as income comes from a sale held to its account.
- **The credit's income is the year's income,** in every marketplace year, now including those where the account is emptied. `t135` had to leave those out.
- **The Roth comparison's books balance each year,** with this cash as its own line.
- **Stay under IRMAA** stays under, and its estimate matches the engine.
- **Nothing else moves:** the Monte Carlo, Withdrawal, Taxes, IRMAA, What Breaks and Backtest are v6.72's to the bit, and so is a plan with neither case.

**Existing suites.** I ran 47 related suites on the scratch copy. One check needs a new figure: `t124` pins the example's no-conversion estate at $1,333K, now $1,335K. Two in `t135` also failed, as they should there: one compares with v6.71, and the other compares the new engine with the old page. `t135` also gets its left-out years back. The full suite will find any others.

**Words.** The Field Manual's sentence on how each strategy pays its bills gains this step. METHODOLOGY's v6.72 section and the register are corrected, the $7K figure included. Planted faults for every change, as usual.

## §6 · Not in this release

- **D-101** and **D-75.** D-75, the later-retiring spouse's wages, is next and needs its own scope.
- **The Withdrawal tab.** It already puts the unspent part into savings, and charges no tax.
- **Safari, Firefox and a real phone** are not tested, as before.

## §7 · Size

Small: one engine, no new inputs, nothing new saved with a plan. The full suite takes about two and a half hours.

## §8 · Build record — v6.73 (2026-12-31)

**8.1 Built as decided.** FH-1 (a), and D-108 as written.

**8.2 The shape of it.** What spending leaves of the year's required withdrawal (`_rmdCash`) pays through one function, `_fromCash`, which takes unspent income first: the tax and surcharge, then a lost credit. What it pays counts as spent, so the saving at year end and the last-resort draw on Traditional both leave it alone. The two estimates that keep *Stay under IRMAA* under its line, and the credit's own estimate of a sale, take the same amount off. The credit's estimate is held to the after-tax account.

**8.3 The figures in §3 were measured again on the build** and came out the same.

**8.4 A first year already under way** uses the withdrawal of the months left, as v6.72 does for income. A $40,000 cost paid in March does not take away what those months have. By hand in `t136` A-7 and A-8.

**8.5 A run handed no spending** (only the test suite does that) reads as it did, to the bit.

**8.6 The Roth tab says it too.** The scope named the Field Manual. The sentence on the tab that says how each strategy pays gained the same step.

**8.7 The suite's account-by-account check** reads the balances, not the engine's own record: in 1,523 years that end with withdrawal cash in hand, no account paid a bill.

**8.8 Existing suites.** Three needed changes. `t124` pins the example's no-conversion estate, now $1,335K. `t76` pins a break-even year for a couple where one spouse dies at 76 and the other lives to 100, converting $10,000: 2061 becomes 2063. The two paths there run within $8,000 of each other out of $3.3 million for years, so a small gain moves where they cross. On 27 plans, 645 of 648 break-even years are the same, and three that had none now have one. `t135` had to leave out marketplace years with nothing left after tax, because of D-108; they are back in.

**8.9 What the planted faults found.** Two were silent at first. One was the suite's fault: the check that a run handed no spending reads as it did skipped every plan that names a marketplace premium, and every test plan does. It now runs on all 29. The other fault changed a word that its plan does not show, and was corrected. The app had both right.
