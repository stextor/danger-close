# SCOPE — the 2027 state tax refresh (D-18, with Colorado's Amendment 87)

> ☑ **RETIRED — FULFILLED AT v6.57 (2026-12-23).** Built as decided (DR-1 (b), DR-2 to DR-5 (a)); §7 is the build record. Kept in the repo as the record of the decisions.

| Field | Value |
|---|---|
| Finding | MissingFeatures **D-18** (recurring); Colorado's Amendment 87 is new with this scope; ARCHITECTUREIssues **E-31 (b)** (Nebraska's draft and Vermont's preliminary schedules) |
| Built against | v6.56 — source `052ae72f3b3ae562efc26536a7c34fa2`, repo `ce9a76e` |
| Kind | data release on `STATE_RULES`; no new evaluator code expected |
| Status | **RETIRED — FULFILLED AT v6.57** (2026-12-23). DR-1 (b), DR-2 (a), DR-3 (a), DR-4 (a), DR-5 (a) (Steve, 2026-12-23, each as recommended). |
| Target | v6.57 |

## §1 · Premise (read on v6.56, 2026-12-23)

- `STATE_RULES` (L1680–1845) holds 51 rows, **one per state and none per year**: one row prices every year of a plan. The engines pass
  nominal dollars and no state threshold is indexed, so a held figure overstates tax over time.
- One calculator, `stateTaxAnnual`, reads the rows. Its callers are `runRothStrategies` (two sites) and `computeTaxPlan` (one).
- `years` dates each figure. A figure whose current year is unpublished keeps its latest published year (D18-A).
- Colorado's row is a flat 4.4%. "Amendment 87" appears nowhere in the source, docs/, METHODOLOGY or CHANGELOG.

## §2 · What the states have published

*Primary* = the state's own document, read through a page-reading tool. Every figure is re-read, and typed into the suite from the
document, at the build. *Secondary* = not yet read at the state; it does not ship until it is.

| State | From | To (2027) | Source status |
|---|---|---|---|
| Colorado | flat 4.4% | 3.7% to $25K, 4.2% to $100K, 4.4% to $500K, 7.4% to $750K, 7.9% to $1M, 8.4% above; not indexed | Primary (Legislative Council, Blue Book). One schedule for single and joint per EY's summary. Suit filed 2026-11-19, Denver District Court |
| Rhode Island | brackets 82,050 / 186,450; deduction 11,200 / 22,400; exemption 5,250; phase-out 261,000 by 7,450; limits 107,000 / 133,750 (TY2025) | 84,700 / 192,550; 11,550 / 23,150; 5,400; 269,550 by 7,700; limits 110,500 / 138,100 (TY2026, the latest published) | Primary (ADV 2026-24) |
| Rhode Island, Social Security | full retirement age required (`ssRule.ageMin` 67) | age test **ends** for tax years from 2027; the income limit stays | Primary (ADV 2026-24 fn. 3). The footnote is on Social Security only: `exclAge` 67 for the $50,000 pension exclusion stays, to be confirmed in H 7127 |
| Montana | 4.7% to 47,500 / 95,000, 5.65% above | 4.7% to 65,000 / 130,000, 5.4% above; age-65 subtraction $5,660 now TY2026 | Primary (Publication 1, 2026) |
| Nebraska | 4,130 / 24,760; 8,250 / 49,530; 4.55% top; 8,850 / 17,700; 65+ 2,050 / 1,700; credit 176 | 4,270 / 25,570; 8,520 / 51,150; 3.99% top; 9,100 / 18,200; 65+ 2,150 / 1,750; credit 181 | Primary (Form 1040N-ES, 9-2026). *Corrected 2026-12-23:* this table first gave 7,960 / 40,910 as joint; those are the head-of-household steps (the form's headers were jumbled by the page reader; joint is twice single, less rounding, as in 2025 and 2026) |
| Georgia | 65+ exclusion $65,000 | $70,000 | Primary (Governor, 2026-05-11). The cut to 4.865% and the larger deduction depend on a 1 December determination not found: 4.99% and $15,000 stay |
| North Carolina, Indiana, Mississippi | 3.99%, 2.95%, 4% | 3.49%, 2.90%, 3.75% | Law cited in each row's note; re-read at the build |
| New York | five lowest rates 3.9%–5.9% | 3.8%, 4.3%, 5.05%, 5.3%, 5.8% | Secondary (Tax Law §601) |
| Maine | 27,400 / 64,850; 54,850 / 129,750; deduction 15,700 / 31,400; exemption 5,300; phase-out from 102,250 / 204,550 | 28,250 / 66,850; 56,500 / 133,750; 16,600 / 33,200; 5,450; from 105,400 / 210,850; surcharge above 1,030,400 / 1,545,600 | Primary (2027 rate schedule, read 2026-12-23; the phase-out start is not on it and stays 2026's) |
| Colorado, Iowa, Missouri, Montana, New Mexico, North Dakota | the 2026 federal standard deduction | 2027's: 16,600 / 33,200; 65+ 2,100 / 1,700 | Primary (Rev. Proc. 2026-35, in the app since v6.49) |
| Kentucky, Virginia, Idaho, D.C., Hawaii, Vermont (TY2026 final) | — | changes reported | Secondary; amounts not yet read |
| Louisiana, Minnesota, others | — | not found | keep the dated year |

## §2b · The 42-state check (DR-3 a), 2026-12-23

**Changes, read at the state's own document:**

| State | Change | Document |
|---|---|---|
| California | 2026 schedules: single 11,456 / 27,157 / 42,861 / 59,498 / 75,197 / 384,109 / 460,927 / 768,213; joint 22,912 / 54,314 / 85,722 / 118,996 / 150,394 / 768,218 / 921,854 / 1,536,426; deduction 5,900 / 11,800; credits 158. The credits' phase-out start is unpublished: 2025's stays | FTB 2026 Tax Rate Schedules; Tax News, Oct 2026 |
| Minnesota | 34,390 / 112,980 / 209,740; 50,280 / 199,750 / 348,890; deduction 15,800 / 31,600; 65+ 2,100 / 1,650; reductions from 252,350 and 348,750; Social Security 89,210 / 114,370 | DOR, Inflation-Adjusted Amounts 2027 |
| Missouri | bands of 1,392 to 9,744; federal deduction 16,600 / 33,200 | Form 4282 (2027) |
| Hawaii | single 14,400 / 19,200 / 24,000 / 36,000 / 48,000 / 125,000 / 175,000 / 225,000 / 275,000 / 325,000 / 500,000, joint twice each; 1.4, 2.5, 5, 6.4, 6.8, 7.2, 7.6, 8.25, 9, 10, 11, 13% | Act 24 of 2026 (GM 1124) |
| Kentucky | deduction 3,470 | DOR, 11 Sep 2026 |
| Illinois | exemption 3,025 | IL-700-T (2027) |
| Michigan | exemption 6,100 (2027); retirement cap 67,610 / 135,220 (2026) | Treasury withholding page; the cap re-read at the build in the state's own withholding certificate instructions (MI W-4P, Office of Retirement Services) |
| Louisiana | deduction 12,838 / 25,676 (2026) | RIB 26-019 |
| Vermont | deduction 7,850 / 15,700; 65+ 1,300; exemption 5,400 (2026) | Department of Taxes, Fall Symposium 2026 |
| Oregon | deduction 2,910 / 5,820; credit 263; federal-tax subtraction cap 8,750, steps 7,000 / 5,250 / 3,500 / 1,750 (2026) | Form 150-206-436 (2026) |
| New York | 3.8, 4.3, 5.05, 5.3, 5.8% on the first five; recapture 5.8% / 5.3% | Tax Law §601, read |
| North Carolina, Indiana, Mississippi | 3.49%, 2.90%, 3.75% | NCDOR 2027 tables; Indiana DOR rates page; HB 1 (2025) |
| Virginia | deduction 9,200 / 18,400 for 2027, more in 2028–29, **3,000 / 6,000 from 2030** | §58.1-322.03 (seen in part); 2026 Legislative Summary |
| D.C. | 15,000 / 30,000 confirmed for 2026 | OTR notice, Oct 2026 |

**Not confirmed at the source — they keep their dated year unless read:**
- **Maine 2027** — now read at the source: Maine Revenue Services' 2027 rate schedule (dated 5 Nov 2026; the PDF was supplied during the build). It confirms every figure in §2 but does not print where the deduction and exemption phase-outs start: 2026's 102,250 / 204,550 and 341,000 / 409,150 are held (conservative).
- **Utah 2026** phase-out start 18,696 / 37,392 (draft TC-40, quoted). **Arizona 2026** 16,100 / 32,200: the statute (§43-1041(H)) indexes it as the federal one; the department's page was not read. **Idaho 2026** federal deduction; its tax-free band is unpublished.

**Reported elsewhere and FALSE — do not build:**
- **Connecticut** does *not* stop taxing Social Security in 2027. It was in SB 1 as reported in April. The Office of Legislative Research's list of enacted 2026 tax acts (2026-R-0076) has no such item, and its July report (2026-R-0106) gives the income limits unchanged.
- **Alabama's** 65+ exemption did not rise to $12,000: HB 388 (2025) died. $6,000 stays.

**No change found for 2027:** Alabama, Arkansas, Connecticut, Delaware, Iowa (rate), Kansas (Notice 26-11: no cut), Maryland, Massachusetts, New Jersey, New Mexico (rates), Ohio, Oklahoma (trigger missed, 18 Dec 2026), Pennsylvania, West Virginia, Wisconsin (2027 unpublished). South Carolina sets its rate by 15 February. Georgia: no 1 December determination found.

**DR-5 · Virginia's deduction from 2030 — DECIDED (a), follow the law (Steve, 2026-12-23).** One row prices every year, so 9,200 / 18,400 would run past 2029, when the law drops it to 3,000 / 6,000. That understates tax by up to $356.50 single / $713 joint a year (at 5.75%). v6.02 to v6.56 had the same gap (the old amounts were to end after 2026), undisclosed. (a) follow the law with the calculator's existing `years` field, as the federal senior deduction does — recommended; (b) hold it and say so in the note.

**Traps.**
- New York's `recapture.flat` (5.9% single / 5.4% joint) must move with the brackets. Changing only the brackets left a $200,000 household unmoved.
- Hawaii's 13% and Rhode Island's 8.99% top rates are already held in every year. Do not add them again.
- Colorado's gain on a home above the §121 exclusion stays at 4.4%; the model has no such income.

## §3 · Measured (`stateTaxAnnual`, v6.56 rows against §2's, one year, joint, IRA money)

| State | 67/67, $80K + SS | 67/67, $200K + SS | 63/63, $60K + SS claimed at 62 | 63/63, $750K conversion |
|---|---|---|---|---|
| Colorado, as enacted (DR-1 a) | −$246 | −$373 | −$223 | **+$6,695** |
| Colorado, cautious (DR-1 b) | −$48 | −$48 | −$44 | **+$7,020** |
| Nebraska | −$97 | −$769 | −$30 | −$3,864 |
| North Carolina | −$272 | −$872 | −$172 | −$3,622 |
| Montana | −$52 | −$556 | −$47 | −$1,856 |
| Georgia | $0 | −$499 | $0 | $0 |
| Rhode Island | −$39 | −$165 | **−$789** | −$102 |
| New York | −$24 | −$144 | −$44 | $0 |
| Maine | $0 | −$164 | −$122 | −$32 |
| Indiana | −$38 | −$98 | −$29 | −$374 |
| Mississippi | $0 | $0 | $0 | $0 |

Colorado's $750K case by hand: taxable $734,000; 925 + 3,150 + 17,600 + 17,316 = $38,991 against $32,296. Under the enacted schedule a
Colorado return pays more than at 4.4% only above $510,833 of taxable income.

*(Measured at the scope with $20,000-odd of taxable Social Security in the Rhode Island case; METHODOLOGY's table, −$996, uses $25,500 and is the one that ships.)*

**Direction:** Colorado above that line is the one optimistic error found; every other row is conservative today.

## §4 · Decisions

- **DR-1 · Colorado while the suit is open.** (a) the schedule as enacted. **(b) 4.4% up to $500,000, the higher brackets above —
  recommended:** it is never below either outcome, and costs at most $325 a year against the enacted law. Replaced once the case is decided. (c) leave 4.4%, note only.
- **DR-2 · Which years read the 2027 figures.** **(a) every year — recommended:** the table keeps one row a state; a 2026 row of a plan
  already retired in 2026 reads slightly low, disclosed. (b) a year-keyed table, as the federal one: exact for 2026, but it touches the calculator and all its readers.
- **DR-3 · How wide.** **(a) check all 42 taxing jurisdictions at their own source — recommended:** Colorado and Rhode Island's age test were on no
  list. (b) only the states in §2.
- **DR-4 · When.** **(a) build now, ship in the first days of January with what is published — recommended;** unpublished figures keep their dated year. (b) wait for
  Louisiana, Georgia and the stragglers, about the end of January.

## §5 · Tests

New suite, both legs, with every §2 figure typed from its document; hand cases to the cent per changed state, on each side of each
threshold; Rhode Island at 63 below and above the limit; New York inside and above the recapture band; states not touched bit-identical;
Engines C and D identical. Re-gate the suites that pin state rows (`t34`, `t35`, `t39`, `t50`, `t51`, `t61`, `t63`–`t68`, `d30_ref`) by leg. Controls, one per changed state.

## §6 · Out of scope

Indexing state thresholds; county, city and local taxes; Ohio and Utah credits (D-32); Maryland's public-safety pension subtraction; Georgia's $35,000 at 62–64.

## §7 · Build record

**7.1 Built, as decided.** Twenty-five rows of `STATE_RULES` moved and D.C.'s was re-dated; no evaluator code changed. Virginia's deduction is two
components, the larger one with `years: [2019, 2029]`. Rhode Island's `ssRule.ageMin` is gone. New York's `recapture.flat` moved with its brackets.

**7.2 Beyond §2, decided at the build.**
- **A saved plan's rate.** My Data stores the state's rate beside its code. The engines never read it for a coded plan, but the Taxes tab's footnote, My
  Data's rate box and the Ask AI context did, so a saved Colorado plan would have read "4.40%". They now read the row (found by the review).
- **The older state suites are not re-pinned.** About 250 hand cases are worked from 2025 and 2026 law. They now run on v6.56's rows, frozen in
  `qa/state_rows_2026.mjs`, and keep proving the calculator's rules; `t120` alone holds the shipped figures.
- **`t33`** (a Georgia household) and **`t100`** (a New York plan) are measured re-pins; with Georgia's row put back, `t33`'s three return to v6.56's values.

**7.3 Not re-read at the source.** Arizona's 2026 deduction is the figure the statute's indexing gives. Hawaii's 2029 schedule was read once, at v6.01's
build and again for §2b; `t120` D-10 holds it.

**7.4 Review.** An agent that had not seen the build read the diff, the suite and the documents (read-only). It found no mistyped figure. Taken: the
saved-plan rate; `t120` A-13 (every figure on a changed row that was not meant to move is v6.56's — the reviewer had mistyped such figures one at a time
and found them unguarded) and §H (My Data's rendered line on the shipped rows, saved plans); the 2026 Colorado sentence; Maine's 2025 income lines
disclosed; Virginia's "2027's amount"; Arizona's note; stale comments; three checks that could not fail.

**7.5 The full run.** 12,806 checks with tooling. One suite, `t119`, was red on its own fallback figures and was corrected and re-run alone (the CHANGELOG's
*Counts*).
