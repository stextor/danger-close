# SCOPE — dates, ages and asset classes a plan gets wrong without saying so (D-48, D-88, D-89, D-102)

| | |
|---|---|
| Status | **FULFILLED. SHIPPED AT v6.68 (2026-12-28).** FC-1 to FC-4 (a) (Steve, 2026-12-28: *"with all four as recommended"*). §8 is the build record |
| Items | MissingFeatures **D-48**, **D-88**, **D-89**, and **D-102** (new, found here). **D-103** (new) is filed here and not fixed (§6). **D-104** was found while building, and fixed (§8) |
| Written against | v6.67, source `1600d660df54bb831f65401dd3b1626f`, built `e2ebfebcb028788d716fac10809aebb3`, repo `946c8f2` |
| Date | 2026-12-28 |
| Would ship as | v6.68. It changes how a plan is read and dated. No engine changes |

## §1 · What is wrong

Each fault was reproduced on v6.67. All three register entries were rated Low, and all three are wider than they say. Monte Carlo figures are 10,000 paths over 30 years under BULL-LEANING, and *above $500K* is the share that ends there.

### D-88 · Boxes left blank or not whole

**A blank plan-to age is read as 50 (new).** The guided setup saves an empty box as 0, and the loader raises 0 to 50. That person has then already died. It makes a plan look much better than it is:

| Guided-setup plan: $980,000, retiring 2029 | Monte Carlo above $500K | Runs out |
|---|---|---|
| Both ages filled (88 and 90) | 40.8% | 19.5% |
| First person's age cleared | 55.1% | 8.9% |
| Spouse's age cleared | 71.4% | 1.4% |

My Data's own boxes are safe when cleared: they fall back to 90. A typed slip is not. An 8 meant as 88 also becomes 50, with a notice.

The rest of the entry, checked:
- **Birth year** in the guided setup. A blank box, `64` or `1970.5` is removed and September 1963 (or March 1966 for the spouse) is used instead. The notice does not say so. With the first person's unreadable, the plan above moves from 40.8% to 49.3%.
- **Plan-to age with a fraction (new).** At 87.5 the Withdrawal tab stops where 87 does, and the Monte Carlo runs on as at 88.
- **Income stream years.** A start of 2030.5 pays from 2031, and an end of 2040.5 pays through 2040. The figures are cautious, but the plan never says so.
- **Retirement year of 0 or blank text,** in an edited backup only, becomes 1950. The example then opens with $246K in 1950.
- **Claim age read from a plan's text** skips the 62 to 70 check. An age of 60 is paid from 60, and an age of 72 from 72.

### D-102 (new) · A plan that ends before it retires breaks the app

If the last plan-to year falls before the retirement year, the **Taxes tab crashes the whole page** (*"Something went wrong displaying Danger Close"*). Backtest, and Stress in most cases, print NaN. Reloading recovers, and no saved data is lost. In Chromium it happened four ways:
- one person clears the plan-to age in the guided setup;
- a couple clears both;
- one person types 8 on My Data;
- a plan ending in its retirement year is moved with **+1 YEAR**.

### D-48 · The date a plan is saved under

**My Data and Start Fresh stamp the date in UTC, not in local time.** From 7 pm Eastern (8 pm in summer) a save carries tomorrow's date. On most evenings nothing changes. On the last evening of a quarter the Monte Carlo loses a quarter. The register stops there, but **December 31 crosses a year**, and the other tabs count from the year:

| The example, saved | Money at retirement (2029) | Lifetime tax, today's dollars | Monte Carlo above $500K |
|---|---|---|---|
| December 31, 2026 | $2,008,056 | $201,370 | 95.15% |
| January 1, 2027 | $1,929,960 | $191,447 | 94.86% |

**The guided setup dates every plan January 1 (new).** One built on December 28 counts nearly a year of growth that is already over, until its first save on My Data. That is optimistic:

| Built December 28, 2026 | Dated January 1 (today) | Dated the day it is built |
|---|---|---|
| Retiring 2027 | 11.2% | 8.8% |
| Retiring 2029 | 40.8% | 39.2% |
| Retiring 2032 | 82.3% | 81.6% |

### D-89 · Money with no asset class

- **(a) A holding with no class, in an edited backup.** The register says the Monte Carlo earns nothing on it. The Withdrawal tab also **leaves the whole balance out**: a plan with one $900,000 holding opens at $340K instead of $1,311K, and the Monte Carlo reads 1.8% instead of 39.2%. The same happens when the class is there and the stored shares are all zero. And My Data shows a bond fund with no class as bonds but counts it as stocks, and a save stores it that way.
- **(b) Nothing saved yet, with contributions planned.** The contributions never earn anything. On a plan 15 years out saving $4,000 a month, the Monte Carlo reads 3.5%. With $1 saved it reads 76.5%.
- **(c) An old plan with no holdings list and shares of its own.** The projections use those shares, but My Data shows 60/40 and a save replaces them. On a plan of 10% cash, 70% bonds and 20% stocks, 9.9% becomes 12.0%.

(a) and (b) are pessimistic, and (c) can go either way.

## §2 · Every place (by parser)

- **The UTC date:** `toISOString` has four uses. Two date a plan: `buildPortfolio` (My Data) and `startFresh`. The other two record a moment, not a day, and are right. Downloaded files already use local time.
- **The January 1 date:** one place, `GuidedWizard`'s `build`.
- **Years and ages:** one block in the loader, `_clampField` and the birth-date loop. Plan-to ages and stream years are the ones it does not make whole. The text reader runs after that block.
- **A plan that ends early:** the crash is one line on the Taxes tab, which reads the first row of an empty table.
- **Asset class:** the loader's repair of the shares runs only when they add up to more than 0 and less than 0.95. `planMixWithoutHoldings` gives up when the plan holds no money.

## §3 · The fix

1. **Dates.** One helper gives today's date where the user is. My Data, Start Fresh and the guided setup use it (FC-3).
2. **Plan-to ages.** Blank, 0 or under 50 is no longer raised to 50. It is removed, the model uses 90, and My Data says so. A fraction goes up to the next whole age, as the Monte Carlo already reads it.
3. **Other years.** A stream's start goes up and its end goes down to a whole year, which is what is paid today, so no figure moves. A retirement year of 0 or blank is treated as missing. A claim age read from text gets the 62 to 70 check. When a value is replaced by the model's own, the notice names what is used.
4. **The guided setup's boxes** (FC-1), and its Review line gains the birth years and plan-to ages.
5. **A plan that ends before it retires** (FC-2).
6. **Asset class.** A missing class is read from the holding's type (a bond fund is bonds), or as stocks if it has neither, as My Data reads it. Shares that are missing or all zero are worked out again from the holdings. Both are named in the notice.
7. **Nothing saved yet.** Contributions earn the mix entered on My Data, or the assumed 60/40, as money under Other accounts has since v6.59.
8. **Shares of its own.** My Data's three mix boxes open with the plan's own shares. A share in hedges has no box and goes to cash, and the notice says so.

A plan saved from My Data with whole years, ages of 50 or more and some money in it reads exactly as before, apart from its date.

## §4 · Decisions for Steve

**FC-1 · A blank or impossible birth year or plan-to age in the guided setup.**
- **(a) Stop at NEXT and say what is needed, such as "a year like 1964". Recommended.** The app never guesses someone's age.
- (b) Fill in the value the box opened with and show it on the Review line, as v6.58 did for claim ages. Quicker, but easy to miss.

**FC-2 · A plan that ends before it retires.**
- **(a) Every projecting tab shows one message instead of figures. Recommended.** For example: *"This plan ends in 2029, before it retires in 2030. Check the plan-to ages on My Data."* My Data, the Field Manual and the other tabs that project nothing stay open. It covers every way in, +1 YEAR included.
- (b) Raise the plan-to age when the plan loads. That changes what the user typed, and it does not cover +1 YEAR.

**FC-3 · The guided setup's date.**
- **(a) Date the plan the day it is built. Recommended.** Late in the year, new plans read slightly lower, which is right. Plans already built keep January 1 until their next save on My Data.
- (b) Leave it at January 1.

**FC-4 · Contributions counted in whole years (D-103, §6).**
- **(a) Give it its own scope, right after this release. Recommended.** It moves figures on most plans with contributions, so it should not be mixed with fixes that move none.
- (b) Add it to this release.

## §5 · Tests it ships with

A new suite, `t131`, on both builds. The v6.67 leg records each fault as a dated known defect.
1. **Dates**, with the clock set to both sides of midnight on December 31, at the end of each quarter, and in New York, London, Tokyo and Honolulu: every save carries the user's own date.
2. **EXTINCTION, by parser:** no plan is dated from `toISOString`, or from a typed month and day.
3. **EXTINCTION:** 500 damaged plans. Every year and age is whole, no plan-to age was raised to 50, and every change is named in the notice.
4. **The guided setup in Chromium:** each box blank, short, or with a fraction.
5. **A plan that ends early,** on every tab, for one person and a couple, and with +1 YEAR: no crash and no NaN.
6. **Asset class:** each case in §1 matches its properly classed twin in every engine, to the bit.
7. **Nothing else moves:** the example and every fixture household match v6.67 to the bit, and so do their rendered tabs.
8. Planted faults for each of these.

`t38`, `t87`, `t121` and `t122` cover the same loader and setup. Each is re-checked at the build and changed only where its old expectation is one of these faults.

**Documents:** METHODOLOGY's line on the UTC date is corrected and a short v6.68 section added. The Field Manual gets a §13 note. The register is updated.

## §6 · Found here and not fixed: D-103

**Contributions are counted in whole years from the plan's year.** This applies to every tab but the Monte Carlo, which counts from the plan's own month. A plan dated in December counts the whole year's contributions again. The example dated December 31, 2026 adds $102,600 before 2029, and dated January 1, 2027 it adds $68,400. So late in the year up to one year's contributions are counted too many ($34,200 on the example), which is optimistic.

The rest of the $78,096 gap in §1's first date table, $43,896, is inflation on today's balances. Spending grows for the same extra year, so it is not an error of that size.

## §7 · Out of scope

- A plan-to age that is possible but probably a slip, such as 62 for 92. The app cannot know.
- The other stand-in values under D-56: the date used when a plan has none, a spouse's claim age of 63, and 2029.
- A stream with a blank start year, which My Data starts this year. It is disclosed.
- Re-dating plans the guided setup has already built. Nothing in the saved plan says when that was.

## §8 · Build record — v6.68 (2026-12-28)

**8.1 Built as decided.** FC-1 to FC-3 (a) as written. FC-4 (a): D-103 stays open and gets its own scope next. No engine was edited (`t131` G-2).

**8.2 Settled while building.**
- *Which tabs project (FC-2).* Nine do not, and stay open: My Data, Expenses, Checklist, Exit Plan, Positions, Skins, Docs, Verify and Events. The list names those nine, so a tab added later is covered unless someone says it projects nothing.
- *A plan that is already over.* A plan dated 2026 that ends in 2026 or earlier has no year ahead either, and its Stress tab printed NaN. It gets the same message, worded for it.
- *The rest of the page.* The success rate in the heading, the retirement card and the Ask AI context would still have shown figures for a year the plan does not reach. They no longer do.
- *A plan-to age already past* counts as impossible in the guided setup. It also stops at NEXT.
- *Cash from a home move* counts as money to come, beside contributions, in a plan with nothing saved.

**8.3 Added to what §3 lists.**
- **D-104.** For a retirement date already past, the card at the top read *median@retire: $NaNM*. FC-3 (a) would have made it common: a guided-setup plan for someone who retired this year used to be dated January 1. It now says the date has passed. Display only.
- **A line on My Data for plans that already carry the fault.** A plan built with a blank age before v6.68 has 50 saved in it. My Data now points out any plan-to age that was reached before the plan's own year. It changes nothing in the plan.
- **A plan v6.67 restored without the holding that had no class** has a total and shares that leave it out. Both are worked out again, and named.
- The guided setup's Review line lacked the dollar sign on the spouse's benefit.

**8.4 §5's tests are all in `t131`.** Test 7's rendered comparison runs in the suite on the example and a guided-setup plan. Every fixture household was compared once at the build, with the same result (432 tabs on 18 plans, none different).
