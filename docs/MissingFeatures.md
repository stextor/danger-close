# MISSING TAXATION FEATURES — Section D of the standing code audit

> **CURRENT PIN: v5.73 (2026-09-15) — the standing audit's full run, all four phases, is COMPLETE.** Read the **Census at v6.04** table directly below first (added 2026-10-11 — every item's status); the **RE-PINNED TO v5.73** block follows the original audit table.
> The table below records the ORIGINAL v5.29 audit and is kept as history. *(Added 2026-09-26: this header read as "build
> under audit: v5.29", and it misled the v5.77 handover — and a recommendation made from it — into proposing a Phase 3 that
> had already run. Items fixed since v5.73 are annotated at their entries.)*

## Census at v6.04 (2026-10-11) — read this first

**Method.** Every D item's status, read from its own entry's annotations and, where marked *(parser)*, re-checked against the v6.04
source (`8226b20b62334074606993d411bb0fb1`, repo `c200261`) by evaluating `STATE_RULES` or walking the source's literals with acorn.
Written when this file became the pooled home for the open threads of documents leaving the pool (ops package of 2026-10-11, third).
The blocks below this table — the v5.73, v5.48, v5.39 and v5.29 pins — are history; each entry keeps its full record. Headings of closed
items now carry their status; IDs are unchanged.

| ID | Status at v6.04 | Evidence / what remains |
|---|---|---|
| D-1 | **CLOSED** (confirmed v5.73) | at v5.73 Engine A still omitted the senior deduction, as disclosed — not re-checked here |
| D-2 | **CLOSED v5.36** | confirmed v5.73 |
| D-3 | **CLOSED v6.01** | every progressive state on its own schedule (v6.00–v6.01, D-22); its over-taxing remainder was D-30, closed v6.03. The v5.73 row's "filed lead" (Montana's two brackets) is modelled — `MT.brackets` 4.7 % / 5.65 % *(parser)* |
| D-3c | **CLOSED** | NJ v5.67, VA v5.68, Maine v5.73 |
| D-4 | **OPEN** (Low–Med, conservative) | itemized deductions not modelled — METHODOLOGY says so |
| D-5 | **DECLINED** | — |
| D-6 | **CLOSED v5.49** | the entry's HALF-CLOSED box (v5.48) is superseded |
| D-7 | **DISCLOSED v5.50**; modelling declined | state estate and inheritance tax — optimistic, stated in-app |
| D-8 | D-8a **ADDRESSED v5.32**; D-8b **PARTIALLY ADDRESSED v5.32** | the declined toggle is not built |
| D-9 | **DISCLOSED v5.51** | `HEIR_RATE` stays 0.22 by decision |
| D-10 | **CLOSED v6.66** | disclosure v5.52; dividends landed v5.53; the rest at v6.66 (2026-12-27, D-99), when the Roth tab stopped working out a MAGI of its own. The v5.53 decision to leave realized gains out was about that projection, and went with it — its row in the summary table |
| D-11 | ◐ **NARROWED** | WI exact (v5.60); RI's cliff (v5.69), per-person and IRA rule (v5.95, D-12) and SS modification (v5.85); NM's bands (v5.66), SS cliff (v5.85) and own brackets (D-22). **Still open:** New Mexico's age floor was never established against its statute (the model uses 65); Rhode Island's removal of the age test from its SS modification for TY2027 (H 7127) is recorded in METHODOLOGY and not modelled; RI's AGI measure omits dividends and interest (disclosed in its note) |
| D-12 | **CLOSED v5.95** | all three phases |
| D-13 | **OPEN, unanswered** | a research question — how often any state threshold binds |
| D-14 | **FIXED v5.74** | — |
| D-15 | **OPEN** (Low, pessimistic) | Maine's note still reads "Applied from 65, although Maine law has no age-65 test" *(parser)* |
| D-16 | **OPEN** (Low–Med) | no head-of-household or qualifying-surviving-spouse status — no such string in the source *(parser)* |
| D-17 | **CLOSED v6.14** *(row updated 2026-10-15)* | modelled: the 0.9% on household wages above $200,000 / $250,000, unindexed, in the one payroll helper (`payrollTax`) Engines A and B call — with C-14, the per-earner wage cap, found by the same scope (`docs/SCOPE_D17_PAYROLL_TAX_V614.md`; `t77`) |
| D-18 | **FIXED v5.86**, **REFRESHED FOR 2027 at v6.57**; the refresh **recurs** | next known: Georgia's rate and deduction for 2027 (the 1 December 2026 determination, not found); Colorado, when the suit over Amendment 87 is decided; Louisiana's TY2027 amount (January); South Carolina's rate (by 15 February); Arizona, California, Oregon, Vermont, Idaho, Utah, Maine's income lines — the entry's list. *Looked again 2027-01-01, nothing to change: Louisiana has published early withholding figures of $13,313 and $26,626, and its final one waits on the January CPI; no 1 December determination was found for Georgia; Colorado's suit is undecided; South Carolina's November forecast is 2.7% growth against a 5% trigger, with its decision due by 15 February. Next look: on or after 16 February* |
| D-19 | **FIXED v5.85** | — |
| D-20 | **CLOSED v6.04** | v6.02 takes the federal standard deduction (and its 65+ additions) Montana starts from; v6.04 the senior deduction — `MT.deduct` *(parser)* |
| D-21 | **FIXED v5.89** | — |
| D-22 | **CLOSED v6.01** | — |
| D-23 | **FIXED v5.87** | decision D18-3 answered (as D23-A/B/C) |
| D-24 | **FIXED v5.90** | — |
| D-25 | **FIXED v5.88** | — |
| D-26 | **FIXED v5.94** | — |
| D-27 | **FIXED v5.96** | — |
| D-28 | **CLOSED v6.06** (widened) | a commercial annuity gets no retirement relief in the thirteen states whose law gives it none — PA was one of them; Maryland's IRAs with it |
| D-29 | **CLOSED v6.04** | — |
| D-30 | **CLOSED v6.03** | — |
| D-31 | **CLOSED v6.04** | not taken, disclosed: DC's senior deduction, the refunds Alabama and Oregon recapture, Oregon's 2026 cap |
| D-32 | **OPEN** (Low, conservative) | Ohio's retirement income and joint filing credits and Utah's retirement credit — each state's note says not taken *(parser)* |
| D-33 | **CLOSED v6.07** | a conversion, a QCD and an RMD never take non-qualified annuity money; the engines carry the annuity dollars |
| D-34 | **CLOSED v6.08** | Engine D converts an Other-accounts Traditional IRA after the bucket money, figures the cap after the draws, grows that IRA's RMD tracker and takes its RMD whole |
| D-35 | **CLOSED v6.09** | a Roth IRA entered under Other accounts is counted once in Engine D, as Roth money: out of the pool's gains part and out of the buckets' Roth share |
| D-36 | **CLOSED v6.16** | modelled: a job row of type "Job — self-employed (1099)" pays both halves on 92.35% of the profit, nothing under $400 net, Social Security on the base the same person's wages leave, the 0.9% on wages + net earnings — in `payrollTax`, Engines A and B; rows saved before v6.16 stay employees |
| D-37 | **OPEN** (Low–Med, conservative) | two self-employment deductions not taken: half the self-employment tax (§164(f), above the line — it would lower AGI and every MAGI) and the QBI deduction (§199A). Disclosed in the Taxes tab's method note, the Field Manual and METHODOLOGY |
| D-38 | **CLOSED v6.17** *(filed and fixed 2026-10-16)* | the cash from a home move at retirement is the My Data field `homeMoveCash` (signed; 0 = no move), read by the two Monte Carlo engines through one accessor — through v6.16 a fixed $130,000 constant was added to every plan, undisclosed. A plan saved before v6.17 reads $0 with a notice; the example keeps $130,000 |
| D-39 | **CLOSED v6.60** (was Low–Med; either direction) | the cash from a home move reached only the Monte Carlo, whose own tax was worked out without it. Every projection that starts at retirement now has it: after-tax money at full basis on the Withdrawal tab and in the Roth comparison, the start of Backtest and What Breaks, and the tax tabs' dividends (`docs/SCOPE_D39_D57.md`, DY-1 (a), DY-2 (a), Steve 2026-12-24). `t123` §A, §B |
| D-40 | **CLOSED v6.20** | the Monte Carlo's only income tax was a flat $16,000 a year during the Roth ladder (`ROTH_TAX_DRAG_Q`), whatever the plan converted or owed, and none after it. From v6.20 both engines pay the Taxes tab's tax year by year (`mcIncomeTaxSchedule`), at the live conversion slider, QCD and yield, grown with each path's inflation |
| D-41 | **CLOSED v6.18** *(filed and fixed 2026-10-18)* | the Withdrawal tab (and Backtest and What-Breaks) spent the expense table as it stood in June 2029 and June 2031 — the example's dates — for every plan; from v6.18 each year's own months and one-time rows (`tableYearExpense`), and the display figures follow the plan's dates |
| D-42 | **CLOSED v6.21** | a car is a one-time expense row: `AUTO_REPLACE_COST` and the `autoReplace` switch are gone; the example's table carries four $40,000 rows (2037, 2045, 2053, 2061); a plan saved before v6.21 has the old schedule added as visible rows when it loads, written to storage at its next Save & Apply (`docs/SCOPE_D42_CAR_V621.md`; `t84`). Found at the scope: the old car was left out of the planned path its guardrails steer by |
| D-43 | **CLOSED v6.21** | the figure after the payments end is read from the table (the month after the last monthly row running at the Medicare month that ends before the horizon); the register said four sites on one tab — it was six on two (Income, Social Security) |
| D-44 | **CLOSED v6.35** (was Low, optimistic; narrowed v6.20) | the Withdrawal tab never saw a one-time row dated before the retirement year — and, found at the v6.35 scope, neither did Backtest or What Breaks, which start from the same holdings (the example shows it at the +1 YEAR button: $28,000 never charged). From v6.35 all three start from today's holdings less those rows (`preRetireOneTime`; after-tax money first, then the buckets pro rata, untaxed). The register's fix site (`retireStartBalances`) was wrong: it holds no taxable money. `t98` §C; `docs/SCOPE_D62_D65_D44_V635.md`. *The Monte Carlo half — one-time rows charged in today's dollars — closed at v6.20* |
| D-45 | **CLOSED v6.20** | the Monte Carlo charged a one-time row only when it was dated in a quarter's last month, so the example's April 2029 rows ($28,000) never reached it. From v6.20 one quarter read (`mcQuarterSeries`) charges a row in the quarter that contains its month, and monthly rows count their own months |
| D-46 | **CLOSED v6.19** *(filed and fixed 2026-10-18)* | the Monte Carlo's quarter calendar: both engines dated quarter 0 "June of the as-of year" for every plan; the 6-year engine placed events by `round(months ÷ 3)` from the as-of month, the 30-year engine by quarters from January of the as-of year (ignoring the as-of month, and for an April–June as-of date retiring and claiming a quarter late); the year 2026 was typed into run A, the chart axis, the Stress table and the longevity ages; the run headers said runs B and C start at retirement. From v6.19 one calendar (`mcQuarterOf` / `mcQuarterDate`), a part first quarter, claims from their month, forced stress years on calendar years |
| D-47 | **CLOSED v6.21** (was Low, display) | the Stress tab's "30-year guardrail boundaries" table compared the Monte Carlo median with a "planned" figure of `household × 1.04^years`, a benchmark that ignored withdrawals; it now reads `runExtendedMC`'s own planned path, with the guardrails' own bands (`t84` A-4, A-7, F) |
| D-48 | **CLOSED v6.68** (Low; wider than filed) *(filed at v6.19, closed at v6.68, 2026-12-28)* | *(A plan is dated with the user's own day, by one helper, at its three doors. Wider than filed: December 31 crosses a year, so every tab moved and not only the 30-year figures, and the guided setup dated every plan 1 January. `docs/SCOPE_D48_D88_D89.md`, `t131`.)* My Data's as-of date is the UTC date of saving (`toISOString`), so an evening save in the Americas on a quarter's last day falls in the next quarter — after v6.19 that moves the 30-year figures by about a quarter's accumulation. Disclosed in METHODOLOGY |
| D-49 | **OPEN — narrowed v6.23** (Low, conservative; the example alone) | the built-in part-time work for spouse B (`spouseBWorkTaper`, $20,000, $18,000 and $15,000 of spouse-B wages in retirement years 0–2). *Through v6.22 every plan with no income streams, single ones included, was paid it; from v6.23 only the example household (its holdings, married, no streams) is, and a plan saved before v6.23 that loses it is told so until its next Save & Apply (`t86`; `docs/SCOPE_D49_WORK_TAPER_V623.md`).* What remains is the example's: Engine D spends the wages and Engines A, B and C and the Roth ladder tax them (this row said "credited and taxed by Engines A, B, C and D" until v6.23 — only Engine D credits them), while the Monte Carlo pays their tax (through the schedule) without crediting them, and the Income tab, Backtest and What-Breaks do not credit them — conservative by $14,479 on the example. Disclosed in the Field Manual and METHODOLOGY. *v6.38: of the two preconditions for moving the wages into visible rows, the Income tab's phone layout is met (UsabilityFlaws F-20); its phase rule for streams is not* |
| D-50 | **CLOSED v6.21** | the mortgage what-if states the model's rule (no itemized deductions, so no offset); a sibling found at the scope — the Roth tab's rules box said "Florida — no state income tax" to every plan — names the plan's state as the Taxes tab does. **Narrowed by D-53 at v6.21; the narrowing lifted at v6.22** (D-53 closed: a new plan holds no example prompt, and a plan with no state is named as having none) |
| D-51 | **CLOSED v6.31** | the Monte Carlo pays the IRMAA tab's surcharges, each in its premium year, beside the Taxes tab's tax; What Breaks adds Engine A's IRMAA. Was: IRMAA in neither — $0 on the example, $24,180 lifetime (today's dollars, v6.30 units) at a $250,000 slider |
| D-52 | **CLOSED v6.24** *(wider than registered)* | My Data's editor kept years only, and every Save & Apply, draft and Export Backup re-dated the table: one unedited save of the example moved 31 of its 35 rows and made 2029 pay for both homes ($126,280 → $157,720), and a guided-setup table paid both living-expense rows in its retirement year. From v6.24 each row shows and keeps its months and every field it does not edit (the normalisations that remain are listed in METHODOLOGY); the *Before retirement* default ends in December of the year before the 1 January retirement (it overlapped the retirement year by twelve months). A plan saved earlier cannot be put back; the editor's footnote says to check its months. `t87`; `docs/SCOPE_D52_EXPENSE_MONTHS_V624.md` |
| D-53 | **CLOSED v6.22** | wider than registered: every plan that arrived without a master prompt (Start Fresh, both guided-setup routes, a backup without one, a stored plan without a prompt key) kept the one held — the example's at the landing screen, else the previous plan's — and the timeline, My Data, the Ranking tab and Ask AI read the example's dates of birth, plan-to ages, Florida and home from it; one Save & Apply stored them. From v6.22 the facts are fields on `DEFAULT_PORTFOLIO` (the example's figures unchanged: `t2`'s ten fingerprints byte-identical), a load without a prompt holds none and storage keeps what memory keeps, and the example's own text beside holdings that are not the example's is not taken (DC-8); My Data shows a placeholder blank, says so, and names example facts an older plan carries; a plan with no state says so. Siblings closed with it: the example's income as a fallback (3,300 / 1,300 / 400) and an expense table carried over by a backup without one. `t85`; `docs/SCOPE_D53_PROMPT_V622.md` |
| D-54 | **CLOSED v6.24 for new wizard plans** | the guided setup runs its post-retirement row to the plan's horizon (the later spouse's plan-to year) and splits its two rows at the 1 January retirement date (through v6.23: June/July of the retirement year). Plans the wizard built before v6.24 keep their 2079 end — disclosed with D-52's footnote line and in the Field Manual |
| D-55 | **CLOSED v6.26** *(wider than registered)* | Ask AI's ground rules reached only the unsaved example: every plan a user entered, and the example after one Save & Apply, sent none (measured in Chromium at v6.25). From v6.26 a fixed header (`AI_GROUND_RULES`) goes first in the system text on every route — educational only, no financial directives (*"the model's best cell"*), not an adviser, use the figures given — and is stored nowhere; the demo briefing is byte-identical and overridden by it. The live context stopped naming a *Section 2* most plans lack and stopped stating an LTC policy, the pension's survivor option as fact, and a spouse for a single household. Whether a model obeys it no test can show. `t89`; `docs/SCOPE_D55_AI_GROUND_RULES_V626.md`. Sibling filed, not fixed: the Grade tab's own *RECOMMENDED ACTIONS* (UsabilityFlaws **F-22**) |
| D-56 | **OPEN** (Low, either direction) | example-valued defaults that remain after D-53: the as-of date `2026-04-18` when a plan has none (`_asOfToYM`), Spouse B's claim age 63 when none is set, the 2029 retirement placeholder, and the Roth tab's *"Roth 401K 5-year rule: satisfied / Roth IRA 5-year clock: started (example)"* shown to every plan *(closed at v6.51: one line now says the five-year rules are not modelled and every Roth withdrawal is treated as qualified — `docs/SCOPE_F37_D56_D79.md`, DN-3 (a), `t114`)*. Found at the v6.22 scope's review. *(v6.24: and My Data's expense editor fills a blank year with today's year, not the plan's as-of year — found at the D-52 scope. Its build review added two of the same kind: the guided setup with its retirement-year field cleared stores its post row from `"0-01"`, charged from now as v6.23's `"-07"` was; and My Data's *When* defaults read the saved plan's horizon, so a date of birth or plan-to age changed in the same session counts from the next save)* *(v6.27: and the Grade tab's three literal grades — LTC / Tail Risk C+, Tax Efficiency B+, Diversification B+ — and Guardrail Readiness, graded from rows labelled exactly "golf" and "Amazon": labelled in-app as fixed, not computed; computing them is open. F-22's scope DG-2 (a))* *(v6.45: and the Social Security tab's typed $1,944 for a spouse with no benefit of her own — **fixed at v6.46**, `docs/SCOPE_D56_SS_FRA_ESTIMATE_V646.md`; the other members stand)* *(v6.47: spouse B's claim-age-63 placeholder, inserted by the loader for a backup with no spouse-B block, pays no spousal top-up — `docs/SCOPE_D77_SPOUSAL_BENEFIT_V647.md`, DL-7 (a); it still stands as a placeholder)* |
| D-57 | **CLOSED v6.60** (was filed Low; *understated*) | Backtest and What Breaks counted no income stream, while What Breaks charged the tax on it: a plan the Withdrawal tab ends with $1.35M was told it runs out. Both count each stream in the years it is paid (`docs/SCOPE_D39_D57.md`, DY-3 (a)); What Breaks' crash question also adds a later-retiring spouse's contributions (DY-4 (a)). `t123` §C, §D. The gap-draw figure this row also carried was fixed at v6.29 (F-25) |
| D-58 | **CLOSED v6.34** *(added at v6.24; narrower than registered)* | My Data derived spouse A's pre-tax contribution from the paycheck rollup alone, so a plan with a stored monthly figure and no paycheck breakdown — the example's $2,500 a month, or a backup written outside My Data — showed $0 for A while every engine accrued the stored figure, and one unedited Save & Apply, draft or Export Backup stored the $0 (the example: A's Traditional at retirement −$90,000). My Data has written the breakdown since the first commit, so a plan saved through it was never affected. From v6.34 one rule, `effectivePreTaxA`, gives the form's figure: the stored one until the paycheck row (the three amounts or the pay frequency) is edited; while it is in use the 402(g) check counts no paycheck deferral and says so. No notice for plans saved earlier (DC-3 (c)). `t97`; `docs/SCOPE_D58_CONTRIB_SAVE_V634.md` |
| D-59 | **CLOSED v6.24** *(filed and closed at v6.24)* | the unsaved-edits dialog's **SAVE & APPLY, THEN LEAVE** saved nothing, from v5.9.2 to v6.23: it switched tabs and called the editor's save 40 ms later, after the editor had unmounted and unregistered it. Found at the v6.24 build when `t87` A-9 drove the button; confirmed in Chromium on the live v6.23 page. Fixed by saving in the handler, with the remembered tab set to the target first (`docs/SCOPE_D52_EXPENSE_MONTHS_V624.md` §8) |
| D-60 | **CLOSED v6.30** *(wider than registered; v6.29's figures corrected)* | the tax engines mixed dollar units (Social Security, the pension, streams and B's deflated draws in today's dollars against nominal RMDs and gains and brackets grown 2%/yr), and two inflation clocks ran side by side (Engine D, the bridge and What Breaks from the retirement year; the Monte Carlo and the thresholds from the as-of year). v6.29's measurement grew only Social Security; with every unit fixed the shipped rows read as each year's dollars ran low by $97,925 / $72,837 ($0 / $70,000), not $70,823 / $40,664, and the Monte Carlo's charge was not measurably pessimistic at $70,000. From v6.30 every engine computes each year in its own dollars on the as-of clock, today's holdings reach retirement at inflation with basis nominal and the contribution accrual at face value, and the rates follow the statutes (bracket family at C-CPI-U, IRMAA tiers and the FPL at CPI-U); tables show each year's dollars, totals also today's (`docs/SCOPE_D60_DOLLAR_UNITS_V630.md`; METHODOLOGY *One dollar unit and one inflation clock for the tax engines*). Direction by household: lifetime tax in today's dollars fell on the example ($213,670 → $201,181 at $70,000, BULL-LEANING) and rose for an Ohio couple with a pension and a COLA rental; the 30-year Monte Carlo moved by up to two points |
| D-61 | **CLOSED v6.32** *(added at v6.29)* | QCD eligibility after a death: Engine C counts both spouses toward the QCD cap for the whole horizon of a married plan (`_qcdPersonsI`), and Engine B tests `Math.max(ageA, ageB) >= 71` in widowed years, so the deceased's age can qualify a younger survivor. Disclosed on the Taxes tab (v6.29). **Fixed at v6.32** (DF-7 (a)): from the first death the survivor alone, on the survivor's own age, one cap, in both engines; `t95` §A; `docs/SCOPE_F26_D61_V632.md` |
| D-62 | **CLOSED v6.35** (was Low; *mis-solved, not optimistic — its cost was always charged*) *(added at v6.29)* | STAY UNDER IRMAA filled to the first cliff on income before the year's tax-paying sale, whose gain was then added to MAGI, and rounded its answer to the nearest dollar — two causes; every fixture crossed in some conversion year (the example at the defaults in 6 of 10, 4 by cents). From v6.35 the largest whole-dollar conversion at least $500 under the cliff, the sale's gain included, by bisection on the ACA strategy's shared estimate, made to match the engine to the cent (the register's candidate fix, a fixed point, cycles on single-filer ACA bridge years). `t98` §A |
| D-63 | **OPEN** (Low, display) *(added at v6.29)* | the Dashboard's crash card sets the Stress tab's 15-year, mortality-off sequence run beside its 30-year, mortality-on base run, so the gap is not the crash alone. Reworded at v6.29 (the card and the Field Manual) to say so; aligning the runs is a model change |
| D-64 | **CLOSED v6.43** (was Low–Med; *wider than registered*) *(added at v6.30)* | Engine D (the Withdrawal tab) opened its buckets from today's holdings while taking its Traditional and Roth shares from `retireStartBalances`, which includes the planned contributions, so the shares summed past 1 (1.068 on the example, 1.342 on a plan retiring twelve years out, 1.684 on one whose holdings are small beside its contributions) and the balance was short by every contribution; What Breaks **and Backtest** started from today's household; the Withdrawal tab's *Holdings, by sleeve* card printed today's holdings plus the contributions, uncarried. From v6.43 the contributions join Engine D's buckets at face value after the carry, placed by the contribution mix (DD-1 (a)), the shares re-taken over the new total; What Breaks and Backtest start from today's household plus them in today's dollars (`retireStartToday`, DD-2 (a)); a later-retiring spouse's count only to the first retirement (DD-7 (a); Engines A–C: D-71); a pre-retirement one-time row larger than today's money is charged against them too (DD-6 (a); its remainder: D-74). On the example the schedule opens $102,600 higher in 2029's dollars and ends about $230,000 higher. `t107`; `docs/SCOPE_D64_D70_V643.md` |
| D-65 | **CLOSED v6.35** (was Low–Med, optimistic where working income was above a tier) *(added at v6.31)* | the first two premium years after retirement carried no surcharge in any engine. From v6.35 an optional My Data figure, the last working years' MAGI (`workMagi`, today's dollars), seeds Engine A's lookback and gives Engine C two working rows; the Monte Carlo bills them; charged in full, with the SSA-44 sentence kept. Blank is still optimistic, and when the salaries My Data holds are above the first tier the IRMAA tab and My Data say so. `t98` §B |
| D-66 | **CLOSED v6.36** (was Low; direction varies; *wider than registered*) *(added at v6.31)* | What Breaks (Engine A) and the Monte Carlo (Engines B and C) charged different tax and IRMAA. Registered as IRMAA alone (the single example $10,930 against $12,080; New York ×3 $50,270 against $32,340; the example at $0 under BULL $8,050 against $0); the income-tax half, from the same cause, was larger — $2,480 a year on the example at the defaults (BASE), $6,915 on New York ×3. From v6.36 What Breaks averages the Monte Carlo's own schedule at its four inputs (`whatBreaksAnnualTax`); Engine A's own differences are D-68. `t100` |
| D-67 | **CLOSED v6.33** *(filed and closed at v6.33)* | every tax engine indexed the published tables (the federal §1(f)(3) family, the IRMAA tiers and surcharges, the wage base) from the plan's as-of year, as if they had been published that year: 18 helper calls and 3 surcharge sites. Invisible on a plan dated 2026, the only kind the suite held; a plan dated 2027 priced every threshold a year short. From v6.33 each table carries its year and a year reads its own table, the newest indexed forward after it, or the oldest deflated before it (`docs/SCOPE_TY2027_REFRESH_V633_V634.md`; `t96`). Nothing moves for a plan dated 2026 |
| D-68 | **CLOSED v6.61** (was filed Low–Med, mostly conservative; *wrong about the estate, which ran optimistic*) *(added at v6.36)* | Engine A (the Roth tab's strategy engine) taxed the money spent from Traditional but took no spending out of any account, so every strategy grew money that was gone: its tax ran high and its estate, the figure the tab ranks by, about twice too high ($2.60M against $1.39M on the example). Each strategy now pays for the household's spending from its own balances, and one that runs out of money says so (`docs/SCOPE_D68_ROTH_SPENDING.md`, EA-1 to EA-3 (a), Steve 2026-12-25). Its third difference, each spouse's conversions ending at that spouse's own year, stays by decision (EA-3) and is disclosed. `t124` |
| D-69 | **CLOSED v6.39** *(filed and closed at v6.39)* | Ask AI was not told what accounts the plan holds or what it contributes. Its request carried the accounts as two totals (*"in retirement accounts"*, *"other"*) and one contribution figure (*"401(k) contribs"*: spouse A's pre-tax and Roth), so an HSA, a Roth balance, a rollover IRA or an annuity was invisible to it, and the HSA contribution, spouse B's contributions, the bonus, the salaries, the pension's owner, the ACA bridge and the gain share were not sent at all. The ground rules' *"if something you need is missing, say so"* turned the gap into a false statement: asked about an HSA, the model told a plan holding one that it had none (reported by the maintainer from his own plan). The example sent its HSA only until its first Save & Apply. From v6.39 one helper, `aiPlanFacts`, adds every account type totalled by owner (never by name) and every contribution to the live context on every question, and the rule says to say a fact was not sent, and ask. `t103` §B holds every field My Data saves, each account row's included, to the text sent or to a named exclusion. `docs/SCOPE_D69_AI_CONTEXT_V639.md` |
| D-70 | **CLOSED v6.43** (was Low; optimistic; single plans only) *(filed at v6.39)* | A single plan with holdings or Other accounts still stored under spouse B had that money counted as B's by `retireStartBalances`, and no engine takes B's RMD on a single plan. Measured at the scope on the example made single: lifetime RMDs $262,395 against $305,824 with every owner A. From v6.43 `retireStartBalances` counts every row of a single plan as spouse A's whatever owner it stores (DD-3 (a)); the stored owner is untouched, so a plan switched back to married keeps its split; the two plans now agree on every figure probed. `t107` §D; the census row `single_b_owned` (`t29` B-35, C-d70-1) |
| D-71 | **CLOSED v6.44** (was Low; *direction mixed once measured*) *(filed at v6.43)* | Engines A, B and C (the Roth, Taxes and IRMAA tabs, and the Monte Carlo's tax through them) put a later-retiring spouse B's planned contributions into the retirement-start balances at A's year, all of them to B's own year, so each earned returns before it was made; Engine D, What Breaks and Backtest left them out (v6.43's DD-7); only the Monte Carlo added them as made. From v6.44 every deterministic projection adds them at the end of each year they are made, at face value (`laterBContribAt`; DE-1 (a), DE-2 (a)), and `retireStartBalances` counts B only to A's year. Measured on 20 plans: the Withdrawal tab ends about $8,800–$178,000 higher in today's dollars, lifetime tax moves −$6,004 to +$2,213, Monte Carlo success −0.3 to +0.1 points; invisible on the example (its spouses retire together). `t108`; `docs/SCOPE_D71_D72_D73_V644.md` |
| D-72 | **CLOSED v6.44** (was Low; single plans restored from a backup) *(filed at v6.43)* | On a single plan an income stream stored under spouse B was dropped by `streamsMonthlyAt` (the example made single with a $1,500/mo rental under B: Monte Carlo 94.35% → 91.65%, its tax and income gone from every engine). From v6.44 such a stream is the one person's in `streamsMonthlyAt` and in the three places that name a stream's owner; the stored owner is untouched (DE-4 (a), as D-70). `t108` §E |
| D-73 | **CLOSED v6.44** (was Low; optimistic; single plans restored from a backup) *(filed at v6.43)* | The Monte Carlo added spouse B's monthly contribution (`spouseBMonthly`) on a single plan, every quarter to retirement (the example made single with $500 a month: success 91.65% → 92.25%). From v6.44 both Monte Carlo engines read it as 0 on a single plan, as `getSSB()` reads her benefit; the stored field is untouched (DE-5 (a)). `t108` §E |
| D-74 | **CLOSED v6.58** (was Low; optimistic in the Withdrawal tab) *(filed at v6.43)* | A one-time row before retirement larger than the after-tax money and the holdings was charged by What Breaks and Backtest but not, past those two pots, by Engine D. The rest now comes pro rata, untaxed, off the Other-accounts pool (`docs/SCOPE_D74_D80_D85.md`, DW-3 (a), Steve 2026-12-23). On a $1,050,000 household with a $300,000 row, the tab opened at $900,000 and opens at $750,000. `t121` §C |
| D-75 | **CLOSED v6.74** (Medium; was filed Low; either way) *(filed at v6.44; closed at v6.74, 2026-12-31)* | **The pay of a spouse who retires later was not modeled.** Every projection starts when spouse A retires. My Data held spouse B's salary and the year B stops, and no projection used the salary: the plan read worse than it was, and the Roth, Taxes, IRMAA and marketplace figures were worked out on too little income. From v6.74 the salary counts as B's pay until the year before B retires, and B's own contributions come out of it (`docs/SCOPE_D75_LATER_SPOUSE_PAY.md`, FI-1 to FI-4 all (a), Steve, 2026-12-31). `t137` holds it. **The filing had the job-row case backwards.** It said "conservative where a job row is entered", looking only at income tax. B's contributions were spent and saved with the same dollars, which is optimistic, by up to $131K on the plans measured. That is fixed too |
| D-76 | **CLOSED v6.45** (was Medium; optimistic, display — the Roth tab's ladder only) *(filed at v6.44, found by its build review; **widened at v6.45** to the Traditional twin its scope found)* | The Roth ladder seeded its balances from two constants left from the example whenever the plan had none of its own at the selected year — both in the repo's first commit (v5.6). **Roth:** the ROTH BAL column started from **$356,813** × the carry ($384,642 on the example's dates), so on the example with its Roth removed it ran $401,951 high in 2029 and $652,308 by 2040; $1 of Roth started it at $73,151. **Traditional:** the ladder converted from **$1,340,645** × the carry — on a plan with no Traditional money, $70,000 a year of conversions, $108,237 of tax, the IRMAA calendar and *"Combined RMDs reduced by $-56,268/yr"*. Both display-only: nothing outside the ladder's render block reads them. **Fixed at v6.45** (`docs/SCOPE_D76_LADDER_SEED_V645.md`, DJ-1 (b), DJ-2 (a)): the seeds are the plan's own, always; a ladder in which nothing converts (slider above $0) says so in a line above the table, keyed to the ladder's result. `t109` (both legs), controls `qa/tools/controls_v645_ladder_seed.py`; census rows `ladder_start_roth` and `ladder_convertible` (`t29` B-38, B-39, C-d76). |
| D-77 | **CLOSED v6.47** (was Medium; conservative — income understated) *(filed at v6.46)* | SSA's spousal benefit was not modeled: a spouse with no benefit of their own, or a small one, is paid up to half the other spouse's benefit at 67 once the other has claimed (reduced if claimed before full retirement age). No engine pays it — every projection holds each spouse to their own record — so a couple where one spouse has little or no record of their own reads short by up to that much a month while both are alive. Disclosed: METHODOLOGY, the Social Security tab's *"SPOUSAL BENEFIT NOT MODELED"* warning (spouse B only — UsabilityFlaws F-36) and the Field Manual. Found registered nowhere by `docs/SCOPE_D56_SS_FRA_ESTIMATE_V646.md` §0.4. **Next:** its own scope — a modeling change to every engine; it passes the product-boundary test (a mainstream couple; an existing output made more correct). *Closed at v6.47* (`docs/SCOPE_D77_SPOUSAL_BENEFIT_V647.md`, DL-1 to DL-7 (a)): one rule from SSA's (POMS RS 00615.250 / .201 / .694, GN 00204.035; 20 CFR 404.102, 404.313) — the excess over the spouse's own PIA, reduced for months before 67 from the later of the two filings, less the spouse's own delayed credits — paid by every projection, for either spouse, by each one's own month rule; the Social Security tab shows it on each card. On the example with spouse B's benefit removed: $1,386 a month from January 2031. `t111` (both legs), controls `qa/tools/controls_v647_spousal.py`, census row `spousal_topup` (`t29` B-41, C-d56, C-d77). Not modeled, disclosed: the earnings test, full retirement ages below 67, the family maximum, divorced-spouse and child-in-care benefits. |
| D-78 | **CLOSED v6.50** (was Low; optimistic by one month) *(filed at v6.47)* | A claim at 62 is paid from the birth month at 62. SSA pays from the first month the claimant is 62 throughout the month — the birth month only for someone born on the 1st or 2nd (POMS RS 00201.001), the month after for everyone else. So for most birthdays every engine pays a claim at exactly 62 one month early (the own benefit, and from v6.47 a spousal top-up that starts with it). Found by the v6.47 build review, checking `t111`'s 32.5%-at-62 pin. **Next:** a scope — claim dates are built in `buildPlanTimeline` and read by every engine. *Scoped 2026-11-16:* `docs/SCOPE_D78_CLAIM_AT_62.md` (repo-only; decisions DM-1 to DM-3 then open). The rule at its primary sources: POMS RS 00201.001 §C and RS 00202.010 §B.3 (a spouse at 62 the same), 20 CFR 404.311(a), SSR 83-42a. It binds a claim at 62 only, and the example cannot show it (both dates of birth are the 1st; no claim at 62). *Closed at v6.50* (DM-1 to DM-3 (a); `ssClaimDate`): every claim date comes from one helper — a claim at 62 on a birthday after the 2nd, or on a date of birth stored without a day, starts the month after the birth month (December: January of the next year); the timeline carries the claim ages, so no screen reads 63 for a December birthday claiming at 62. A spousal top-up starting with the claim moves with it, reduced for 59 months by the v6.47 rule; the own benefit the plan holds is unchanged (DM-1 (a)). `t113` (both legs), controls `qa/tools/controls_v650_claim62.py`, census row `ss_claim_62_day` (`t29` B-42, C-d78). |
| D-79 | **CLOSED v6.51** (was Low; optimistic — Backtest only) *(filed 2026-11-16; reported at v6.44)* | Backtest counts a fixed pension at its face amount (`annualPen = () => _pen * 12`, v6.48 L13009) in a projection that starts in today's dollars at the retirement date (`retireStartToday`, spending from the table in today's dollars, then grown by the historical inflation), so the pension enters at more than its real worth then. What Breaks, in the same frame, divides it by the inflation from the as-of year to retirement (`_pen * 12 / _rbWB`, L13251; v6.30, D-60). On the example ($400 a month, retiring 2029) the pension is counted 7.8% high under BULL-LEANING (the carry 1.077994 the v6.48 cards pin: $1,499,680 less $102,600, ÷ $1,296,000) — $347 a year of today's dollars — and 8.4% under BASE ($374); more for a plan retiring further out. Reported in `docs/SCOPE_D71_D72_D73_V644.md` §7.4 and the v6.44 CHANGELOG; unregistered until now. **Next:** the same division as What Breaks, with a twin-plan test (a plan retiring now and the same plan retiring later read the same real pension) — a small modelling change to one tab. **Closed at v6.51** (`docs/SCOPE_F37_D56_D79.md`, DN-4 (a)): Backtest's pension is `_pen * 12 / _rbBT`, `_rbBT = planDollarFactor(_retireYr, _tlB.asOfYear)` — What Breaks' expression. On the example the worst start (1966) now ends $1.39M real ($1.40M at v6.43–v6.50). `t114` §A and §C: a plan with no pension, and one dated in its retirement year (factor 1), read exactly as v6.50; on the example and a plan retiring in 2035 no balance is higher and some are lower, more for the later plan. Backtest's coverage line (*"Social Security and the pension (≈ $XK/yr) cover about N%"*, shown at ≥ 90% survival) still quotes the pension at face, as seven other tabs' lines do (**D-81**) — a display line, disclosed in METHODOLOGY. *(Corrected 2026-12-18: this read "as the Income and Monte Carlo tabs' steady-state lines do"; the Monte Carlo tab reads no pension, and five tabs were missing.)* |
| D-80 | **CLOSED v6.58** (was Low; *wider than filed*) *(filed at v6.50)* | A Social Security claim age stored as text was never paid; a fraction was paid from the next January. **The filing was wrong on one point:** the guided setup's box is free-typed, so a user could save 65.4 or 72, priced as the full-retirement-age amount. The loader and the guided setup now store the nearest whole age, 62 to 70, and My Data says so (`docs/SCOPE_D74_D80_D85.md`, DW-1 (a)). `t121` §A, §F |
| D-81 | **CLOSED v6.52** (was Low; optimistic — display lines) *(filed 2026-12-18)* | A fixed pension is added at its face amount to Social Security and set against spending, both in today's dollars, on eight tabs: the Income tab (phases, gap, coverage, steady-state draw), the Social Security tab (draw comparison, shortfall card, monthly total), the Grade tab's Income Floor, the Ranking tab's income replacement, the Dashboard's spending floor, Backtest's coverage line, the Survivor tab's income before and after, and the Stress tab's survivor sentence — which says *"in today's dollars"*. A pension with no COLA is worth less in today's dollars by the plan's inflation from the as-of year to the date the line describes: on the example ($400 a month, BULL-LEANING) $371 in 2029, $353 in 2031 when every check has started, $255 in 2044. The two projections already deflate it (What Breaks from v6.30; Backtest from v6.51, D-79); the engines tax it in nominal dollars, which is right. Found at the v6.51 build review (Backtest's coverage line, left for Steve) and widened by a parser census of `getPension` on 2026-12-18. **Scoped:** `docs/SCOPE_D81_PENSION_TODAYS_DOLLARS.md` (repo-only). **Closed at v6.52** (DP-1 to DP-4 (a), Steve 2026-12-19): one helper, `pensionTodayAt(year)` — the pension ÷ the plan's inflation from the as-of year, to the dollar, a past year read as today — read by each of the eight tabs at the year its line describes; the lines say *"in today's dollars"*; a line showing the pension's own figure also gives the amount as paid. On the example the fixed-income total, Grade, Ranking and Dashboard figures fall $5,000 → $4,953 a month, Backtest's line ≈ $60K → ≈ $59K a year, the Stress survivor's income $3,700 → $3,627. One grade moves on the suite's plans (the Grade tab's single fixture, Income Floor B → B-, 59.6%); the example's stays B. `t115` (both legs; each figure moved by exactly the pension's loss in its year, a plan with no pension unchanged but for the wording, the engines identical), controls `qa/tools/controls_v652_pension.py`. Income streams without a COLA: **D-82**. |
| D-82 | **CLOSED v6.53** (was Low; optimistic — display lines, plans with a stream entered without a COLA) *(filed 2026-12-19)* | An income stream entered without a COLA (an annuity, a rental) is a fixed nominal amount, as the pension is, but the today's-dollar display lines add it at the amount paid: `streamsMonthlyAt(year, 1)` keeps a no-COLA stream flat nominal (its comment: *"pass 1 for today's-dollar views"*), and two display sites pass 1 — the Income tab's `_stAt` (its phases, gap, coverage, steady-state draw and after-payments figures) and the Stress tab's survivor sentence (`_str`). A COLA'd stream is right there (its amount is in today's dollars). The engines pass each year's COLA factor and pay a no-COLA stream at face in that year's dollars, which is right (census by parser, `streamsMonthlyAt` 11 hits and `streamsAnnualAt` 10, on v6.52). Found at the start of the D-81 build; Steve chose to keep that release to the pension and file this (*"File it separately"*, 2026-12-19). The example has no streams. **Next:** a scope — a today's-dollar option for `streamsMonthlyAt` (no-COLA streams ÷ the plan's inflation from the as-of year), read by the two sites at the dates D-81 uses. **Scoped 2026-12-19:** `docs/SCOPE_D82_STREAMS_TODAYS_DOLLARS.md` (repo-only; decisions DQ-1 to DQ-4 Steve's). Sized on the streams fixture: the Income tab's steady state reads $16,800 of streams at face, $14,965 in today's dollars (−$1,835 a month). **Closed at v6.53** (DQ-1 to DQ-4 (a), Steve 2026-12-19): one helper, `streamsTodayAt(year, opts)` — `streamsMonthlyAt(year, F, opts) ÷ F`, F the plan's inflation from the as-of year, a past year read as today — read by the two sites at the years they already used; the Income tab's steady state reads the streams at the pension's date (DQ-3); the stream list keeps each amount as entered and its note gains one sentence (DQ-2); the stream module's comment no longer prescribes a factor of 1. On the fixture the Income tab's steady income falls $21,753 → $19,918 a month and the Stress survivor's other income $14,300 → $11,922 (2034); the example and a plan whose streams all carry a COLA read as before. `t116` (both legs; each figure moved by exactly the no-COLA streams' loss in its year; every other tab and the engines identical), controls `qa/tools/controls_v653_streams.py`. |
| D-83 | **CLOSED v6.55** (was Low; filed as optimistic, measured as mixed — the Roth tab's ACA figures, a couple whose first death falls in a bridge year) *(filed 2026-12-20)* | In the Roth tab's strategy comparator (`runRothStrategies`) the family size for the poverty line is set once — `acaSize = Math.max(1, Math.round(P.acaSize || (P.single ? 1 : 2)))` (v6.54 L5705) — and used in every year, including the years after the first death (`widowed = !P.single && yr >= P.deathYr1`, L5794), when the survivor files alone and the family on the return is 1 (26 U.S.C. §36B(d)(1)). A two-person poverty line puts the same income at a lower share of it, so the subsidy is larger and the 400% cliff further away than the survivor's — optimistic. The premium side is handled (`acaHeads` counts the survivor, the younger spouse, and prices half the two-person benchmark). Reaches only a plan whose first death falls before the younger survivor turns 65 with the ACA bridge set; the example's death year is after both are 65. Found by the v6.54 build review (F-38); read by parser, not measured. **Next:** a scope — the survivor's family size in widowed years (the entered size less one, at least 1), with a test on a plan whose death falls in the bridge. **Scoped and closed at v6.55** (`docs/SCOPE_D83_ACA_SURVIVOR_FAMILY.md`, DH-1 to DH-3 (a), Steve 2026-12-21): one helper, `acaFamilyAt(yr)` — the entered size through the year of death (a joint return, as the engine files it), one fewer, at least 1, from the next year — read by all six ACA calls in the projection; METHODOLOGY's new section and the Field Manual say so. **Corrected:** the direction filed here (*optimistic*) came from reading the code and was not measured. Measured at the scope, it is mixed: on `t33`'s couple with a death in 2027 the survivor's baseline subsidy is smaller ($21,671 → $19,977 over 2028–2029) and the cliff lower, so Fill 12% loses $9,246 more subsidy, Fill 22% $1,694 less, and the ACA-cliff strategy converts $20,270 more for $3,607 more tax. `t118` (both legs; the engine's survivor years at one fewer, the death year at the entered size; every other plan and declaration identical to v6.54's), controls `qa/tools/controls_v655_aca_survivor.py`. |
| D-84 | **CLOSED v6.56** (was Low–medium; optimistic on the phase cards, slightly pessimistic on the gap — the Income tab, a plan where a claim comes after the last Medicare month) *(filed 2026-12-21)* | The Income tab built three fixed phase cards; *"ALL INCOME ACTIVE"* started at the last Medicare month and counted every Social Security check and spousal top-up from then (`_incAt`), even one claimed later, overlapping the *"NO {A} SS"* card. On the example with spouse A claiming at 70 it counted A's check from January 2031, three years early ($5,753 income, a $2,267 draw, where 2031–2033 is $1,653 and $6,367); with spouse B at 70, B's from 2031, five years early. The gap's cost priced every gap month at the pre-Medicare spending ($5,400 too high on the first case), and the steady-state sentence was dated at spouse A's claim. The engines pay each check from its claim month and are right. First recorded, unfiled, by the v6.52 build review. **Filed, scoped and closed at v6.56** (`docs/SCOPE_D84_INCOME_PHASES.md`, DP-1 to DP-3 (a), Steve 2026-12-21): cards from every event (retirement, each claim, the last Medicare month), contiguous, each counting only what has started, spending by the Medicare state; the three labels kept where they fit; the gap priced by month; the sentence dated at the last card. The example is unchanged. `t119` (both legs; eight plans against a model computed in the suite; every other tab and the engines identical), controls `qa/tools/controls_v656_phases.py`. |
| D-85 | **CLOSED v6.58** (Medium; optimistic) *(found by the v6.58 scope and closed at v6.58)* | My Data and the guided setup accepted a retirement year such as 2029.5, and the engines ran on half years that match no one-time expense or first partial year: the example ended $335,000 above 2029's plan and above 2030's too. Both years are rounded down at load, with a notice (DW-2 (a)); My Data's previews, new rows and Ask AI context read the whole year before a save. `t121` §A, §F |
| D-86 | **CLOSED v6.59** (was Medium; optimistic, silent; *wider than filed*) *(filed at v6.58)* | An expense date the engines cannot match as `YYYY-MM` was skipped: a one-time row at 2032.5-06, 2032-6 or 2032 was never charged, and a monthly row started late. The loader now makes every readable date year-month, as My Data shows it, and lists the change; a start with no four-digit year is kept, not charged, and named (`docs/SCOPE_D86_D87.md`, DX-1 (a), Steve 2026-12-24). `t122` §A, §B, §G |
| D-87 | **CLOSED v6.59** (was Medium–high; pessimistic) *(filed at v6.58)* | A plan with no holdings opened the Withdrawal tab at $0. **The filing was wrong on one point:** What Breaks opened at the right figure but earned nothing on it, as did both Monte Carlo runs and Backtest, because the mix comes from the holdings. The retirement total is now the household less the Other accounts, and the mix is the user's own from My Data or an assumed 60/40, said on screen (`docs/SCOPE_D86_D87.md`, DX-2 (a), DX-3 (b)). Closes ARCHITECTUREIssues E-30 (d). `t122` §C, §D, §G |
| D-88 | **CLOSED v6.68** (filed Low; Medium as measured, and optimistic) *(filed at v6.58, from the build review; closed at v6.68, 2026-12-28)* | *(Every age and year is made whole, or removed and named with what the model uses instead. Wider than filed: a plan-to age left blank in the guided setup was read as 50, and a $980,000 plan read 55.1% or 71.4% above $500,000 where it is 40.8%. The setup now stops and asks. `docs/SCOPE_D48_D88_D89.md`, `t131`.)* Other typed years and ages that are not whole or not there: a guided-setup birth year of 1970.5 is removed and the fallback used, with a notice that does not name the fallback; an income stream starting 2030.5 starts in 2031 (pessimistic); a retirement year of 0 or blank text in a backup loads as 1950; a claim age parsed from a plan's text is set after the 62–70 check. Not measured here except as the review reported |
| D-89 | **CLOSED v6.68** (Low) *(filed at v6.59, 2026-12-24, from the build review; closed at v6.68, 2026-12-28)* | *(All three fixed. Wider than filed: in (a) the Withdrawal tab also left the whole balance out. `docs/SCOPE_D48_D88_D89.md`, `t131`.)* Three narrower plans with a missing or misdescribed mix. (a) A backup whose only holding has a balance but no asset class (`bucket` missing or 0) has all shares 0, so the Monte Carlo earns nothing on it, while My Data shows the row as equity. My Data always writes the class, so only a hand-edited backup can do this. (b) A plan with $0 saved and contributions planned earns nothing on them in the Monte Carlo before retirement. (c) An old plan with no holdings list, an Other accounts list and shares of its own keeps those in the engines, but My Data shows the assumed 60/40 and a save replaces them (read from the code, not run). **Next:** the loader reads a missing class as My Data does, with a notice; (b) and (c) with it |
| D-90 | **CLOSED v6.61** (Medium; display) *(found by the D-68 scope and closed at v6.61)* | The Roth tab's ranked grid was computed before the page applied the chosen scenario, the ACA law and the Social Security cut, and the last two did not trigger a recalculation. On first view the example's slider card read *"rank #1 of 25"* and *"−$105K vs #1"* at once; its true rank was #11. All three are in force before the grid is computed, and each triggers it (EA-4 (a)). `t124` E-2, F-1 to F-7 |
| D-91 | **CLOSED v6.72** (Medium; pessimistic. Filed as *Low*) *(filed at v6.61, from the build review; closed at v6.72, 2026-12-30)* | **Income above spending did not pay the year's tax.** When Social Security, a pension and other income came to more than the household spends, the app dropped the difference and then took the tax on that income out of savings. **It was wider than filed:** both Monte Carlo engines did it as well as the Roth comparison, so past a point a larger pension lowered the success rate. For one couple spending $6,700 a month, a pension of $8,000 read below one of $2,000. From v6.72 the unspent income pays the year's tax, Medicare surcharge and any lost marketplace credit first, and in the Monte Carlo a one-time cost in the same quarter. A guardrail's spending cut is not counted as income (`docs/SCOPE_D91_UNSPENT_INCOME.md`, FG-1 to FG-4 (a), Steve, 2026-12-30). `t135` holds it. *What is left, by choice:* what remains after those bills is still not saved, and the Roth and Monte Carlo tabs say so. *Split off:* D-107 |
| D-92 | **CLOSED v6.62** (was Medium; a missing control, and a setting the app forgot) *(filed and closed at v6.62)* | The Roth tab converted one amount in every year, set by a slider in steps of $5,000, and never saved it: Save & Apply or a reload put it back to $70,000, and no backup held it. A plan could not convert nothing for two years and then start. Each conversion year now has its own box, with one that sets them all, and the amounts are saved with the plan (`docs/SCOPE_ROTH_BY_YEAR.md`, EB-1 to EB-3 (a), Steve 2026-12-25). `t125` |
| D-93 | **CLOSED v6.65** (was Medium; optimistic) *(filed at v6.62)* | A household retiring before 65 can lose its marketplace premium credit when income goes over four times the poverty guideline. Through v6.64 only the Roth comparison charged that, and only the part that *converting* loses. The Monte Carlo, the Stress tab and What Breaks now charge a lost credit with the yearly tax, and a plan over the line with nothing converted is compared with the credit at the limit. A spouse who retires later counts from their own retirement. Measured: a couple retiring at 61 and 59 with a $3,200 premium, 92.0% to 77.4%; the example, 99.1% to 99.0% (`docs/SCOPE_ROTH_BY_YEAR.md`, EB-4 (a), EB-6 (a); §10 the build record). `t128` |
| D-94 | **CLOSED v6.65** (was Medium) *(filed at v6.62)* | Nothing in the app held a year's income under the marketplace line. My Data has a switch, off to begin with, that replaces the pre-tax dollars above the limit with after-tax money and then Roth, with a cushion ($2,500 in today's dollars). A year it cannot hold is drawn as usual, and the Roth tab names it (EB-5 (a)). `t128` |
| D-95 | **CLOSED v6.63** (was **High**; data entry) *(filed at v6.62, 2026-12-25; wider than filed)* | The first change made on My Data after opening the tab, or after a save, was lost: the first key in a box, and also the first choice in a dropdown, which the filing missed. Measured on v6.62 in Chromium: 422 of the example's 457 boxes; checkboxes were safe. In the code since v5.9.1. The tab marked itself changed before the box had read the edit, and the redraw put the old value back. **The fix recorded here was not enough:** it cured text boxes and left every dropdown broken. The tab now marks itself changed from `onChange` alone (`docs/SCOPE_D95_FIRST_EDIT.md`). `t126` edits every box in a real browser |
| D-96 | **CLOSED v6.64** (was Low–medium; a false confirmation) *(filed at v6.62, 2026-12-25)* | When the browser refused to store the plan (its space full, or storage blocked), Save & Apply still flashed *"✓ SAVED & APPLIED"*, and restoring a backup, loading the sample, Start Fresh and the guided setup said nothing about it. Every path that stores a plan now says *"Not saved"* when it was refused, in a notice that stays until it is closed or a later save works. It says what the browser still holds and points to Export Backup (`docs/SCOPE_D96_D97_SAVES.md`). `t127` |
| D-97 | **CLOSED v6.64** (was Medium; data entry) *(filed at v6.63, 2026-12-26)* | A change made on My Data with a button alone (a row deleted or added, Couple or Single, a job row) was not counted as unsaved: leaving the tab did not ask, no draft was kept, and the change was gone. Since v5.9.1. All eleven kinds of button that change the form now mark it, and `t127` fails on a button that is neither marked nor named as changing nothing (`docs/SCOPE_D96_D97_SAVES.md`) |
| D-98 | **CLOSED v6.64** (Medium; saved data; rare) *(found by the v6.64 scope and closed at v6.64)* | A plan is stored in parts, and a browser short of room can take one and refuse the next. Through v6.63 it then held half the new plan with half the old, and the next visit opened that without a word. Reproduced on v6.63 in Chromium with its storage really full. A save is now all or nothing: a refused one leaves what was stored before byte for byte as it was (`docs/SCOPE_D96_D97_SAVES.md`, FA-1 (a), Steve 2026-12-26). `t127` §C |
| D-99 | **CLOSED v6.66** (Medium; mostly optimistic) *(found by `docs/SCOPE_INCOME_VIEW.md` and closed at v6.66, 2026-12-27)* | The Roth tab's year table worked out its own income and left out the Traditional money the plan spends, which Engines B and C have counted since v5.74. Income read low by more than $1,000 in 609 of 750 household-years and high in 119; the bracket was wrong in 438; all 18 years with a Medicare surcharge showed a tick. The first-year RMD cards beside it read high ($79,859 against $66,575 on the example). The Field Manual had named the missing term since v6.29; the note on the page said the gap was small. The table and cards now show the Taxes, IRMAA and Withdrawal tabs' own figures. `t129` |
| D-100 | **CLOSED v6.67** (Low; display) *(filed at v6.66, closed at v6.67, 2026-12-27)* | *(The bar now shows what is left after the year's conversion and says so, and the cards print whole names. `t130`.)* Two small readings on the Roth tab, for Release 2 of the same scope. The bracket bar's *HEADROOM … to 24% cap* adds the year's own conversion back, so it is the room before converting anything, not what is left, and does not say so. And the RMD cards print a name's first word, so the example's two cards both read *Spouse*. |
| D-101 | **OPEN** (Low; conservative; rare) *(filed at v6.66)* | The Withdrawal schedule turns after-tax money inside a *holding* into Traditional and Roth after its first year: it re-takes the two shares without the rest. Only a hand-edited backup can hold such a row, because My Data offers a holding Traditional, Roth or a split, and after-tax accounts go under Other accounts. Measured on the example with a $300,000 after-tax holding and nothing spent: the Traditional balance goes from $1,499,680 to $1,843,068 in one year, where without that holding it goes to $1,571,178. |
| D-102 | **CLOSED v6.68** (Medium; the page stops) *(filed and closed at v6.68, 2026-12-28)* | A plan whose last plan-to year comes before its retirement year took the whole page down from the Taxes tab, and Backtest and Stress printed NaN. Four ways in: a blank plan-to age in the guided setup, for one person or for both of a couple; an 8 typed for 88 on My Data; and +1 YEAR on a plan ending in its retirement year. No saved data was lost, and a reload recovered. Every tab that projects now says when the plan ends instead. A plan that is already over is treated the same. `t131` |
| D-103 | **CLOSED v6.69** (Medium; optimistic) *(filed at v6.68, closed at v6.69, 2026-12-28)* | **Contributions were counted in whole years from the plan's year** on every tab but the Monte Carlo, which counts the months from the plan's own. A plan saved in December counted that whole year's contributions again. The example dated December 2026 added $102,600 before its 2029 retirement where the Monte Carlo added $71,250. *(This row said up to one year's, $34,200 on the example. It is eleven months, $31,350: December itself is still to come.)* The first year of a spouse who goes on working after the other has retired had the same fault. Every tab now counts by the month, with one helper and one formula that My Data's line shares (`docs/SCOPE_D103_CONTRIB_MONTHS.md`, FD-1 (a), Steve, 2026-12-28). `t132` holds every tab to the Monte Carlo's own contributions, to the cent |
| D-104 | **CLOSED v6.68** (Low; display) *(found, filed and closed at v6.68, 2026-12-28)* | The cards at the top give the median balance at each retirement date. For a date before the plan's own there is none, and the card printed *median@retire: $NaNM*: for anyone already retired, and on the −1 YEAR card of a plan retiring next January once the plan was dated July or later. The Ask AI context carried it too. Both now say the date has passed. Fixed here because dating the guided setup's plans the day they are built would have shown it more often. `t131` |
| D-105 | **CLOSED v6.70** (Medium; pessimistic on most tabs, optimistic in the Monte Carlo and in three stress tests) *(found by the D-103 scope, filed at v6.69, closed at v6.70, 2026-12-29)* | **A plan whose retirement year had passed started over from that year.** Every projection but the Monte Carlo began at the retirement year even when it was behind us: it took today's money back to it and spent and converted through years already lived. On one couple dated January 2027, typing 2022 in place of 2027 ended the Withdrawal tab at $2,008K instead of $2,161K, while the Monte Carlo, whose tax comes from those tabs, read higher. AI Bubble Burst, Stagflation and Sequence of Returns lost their crash. From v6.70 every one of them starts in the plan's own year, the three tests put their bad years at the first year still to come, and the tabs say when the household retired and where the projection starts (`docs/SCOPE_D105_PAST_RETIREMENT.md`, FE-1 to FE-4 (a), Steve, 2026-12-29). `t133` holds every projection to it, on every household dated in each of the ten years after it retires. *What is left:* D-106 |
| D-106 | **CLOSED v6.71** (Low–Medium; either way) *(split from D-105 by FE-2 (a), filed at v6.70, 2026-12-29; closed at v6.71, 2026-12-29)* | **The first year was counted whole.** When a plan's own year was the first year projected, the yearly tabs charged and grew all of it, whatever month the plan was dated. A plan dated December 20 and the same money dated two weeks later read up to $82K apart at the end of the plan. A one-time cost already paid was charged again, and the Income tab counted its gap from January. From v6.71 money moves for the months left, the plan's own among them, and the tax return stays the whole year's (`docs/SCOPE_D106_FIRST_YEAR.md`, FF-1 to FF-4 (a), Steve, 2026-12-29). The two weeks are now worth at most $9K on those couples, and at most $7K on 21 test households, where they were as much as $57K. *What is left:* METHODOLOGY, *The first year, by the month (v6.71)*, says what the rest is made of |
| D-107 | **CLOSED v6.73** (Low; pessimistic) *(found by the D-91 scope, filed at v6.72, 2026-12-30; closed at v6.73, 2026-12-31)* | **An unspent required withdrawal did not pay the year's tax.** In the Roth comparison, the part of a required withdrawal that spending did not use went to after-tax savings at the end of the year. The year's tax was paid before that, from a sale or out of Roth, while the cash sat there. From v6.73 that cash pays the year's tax, Medicare surcharge and any lost marketplace credit, after unspent income and before anything is withheld from a conversion or sold; the rest is saved (`docs/SCOPE_D107_RMD_PAYS_TAX.md`, FH-1 (a), Steve, 2026-12-31). `t136` holds it. **It was larger than filed.** The $7K in the filing came from 6 of the 25 strategies. Over all 25 it is $10.7K on the same 27 plans, and about $23K for a couple of 74 and 61, where one spouse has withdrawals and the other is still converting |
| D-108 | **CLOSED v6.73** (Low; pessimistic, rare) *(found by the v6.72 build, filed at v6.72, 2026-12-30; older than it; closed at v6.73, 2026-12-31)* | **A marketplace credit could be lost on money the household did not have.** In the Roth comparison, a year in which a conversion costs the household part of its credit can sell investments to make it up. The income the credit was figured on counted the gain on the whole sale, even when the after-tax account held less, so a year could read as over the credit's line when it was not. The estimate is now held to what is in the account, as the sale always was. Rare, but not small where it struck: $102K over the plan for one couple, and the wrong best strategy (`docs/SCOPE_D107_RMD_PAYS_TAX.md`). `t136` holds it |
| D-109 | **CLOSED v6.75** (was Low; display) *(found by the v6.74 build, 2026-12-31; closed at v6.75, 2027-01-01)* | On the Income tab, *Fixed income sources* said spouse B's Social Security starts "At retirement" whatever date B claims. It now gives the month and the planned age, as spouse A's row does, and both rows read one function of the claim date. Words only; no figure was wrong. `t138` K-1 and K-2 |
| D-110 | **CLOSED v6.75** (was Low–Medium; either way) *(filed at v6.74, 2026-12-31, as optimistic, which was half right; closed at v6.75, 2027-01-01; `docs/SCOPE_D110_EARNINGS_LIMIT.md`, FJ-1 to FJ-4 all (a))* | **Social Security's limit on earnings was not applied.** Someone who claims before 67 and still works has $1 of benefit held back for every $2 earned over a yearly limit ($25,560 for 2027), and a higher check from 67 to make up for it. The app did neither: the early years read too high and every year from 67 too low, which over a whole plan nearly cancel. The tax and the marketplace credit worked out on those years were wrong too: a couple could be told they had lost an $18,747 credit they would have kept. From v6.75 every projection does both halves, and the Social Security tab counts it at each claim age. **Not modeled:** SSA's monthly rule for the first year of retirement; checks held back before the plan's own year; a benefit refigured for extra years of work. METHODOLOGY, *Social Security's limit on earnings (v6.75)*. `t138` |
| D-111 | **CLOSED v6.76** (Medium; the yearly tabs optimistic, the Monte Carlo slightly pessimistic; only with the Social Security cut switched on) *(filed and closed at v6.76, 2027-01-01; `docs/SCOPE_D111_SS_CUT_EVERYWHERE.md`)* | **The Social Security cut reached half the app.** The switch on the Social Security tab cut the checks in the Monte Carlo, the stress tests, the Roth comparison and the claiming grid. The Withdrawal, Taxes, IRMAA, Backtest, What Breaks and Survivor tabs kept full benefits and said so; the Income, Grade and Ranking tabs kept them and did not. On the example with 78% from 2033, the Income tab's shortfall read $3,067 a month where $4,096 was right, and the Monte Carlo was charged tax on checks it had not paid. Every projection now makes the cut. METHODOLOGY, *The Social Security cut, in every projection (v6.76)*. `t139` |
| D-112 | **OPEN** (Low; optimistic, display) *(found by the v6.76 build, filed 2027-01-01; older than it)* | The Income tab's figure *after the payments end* (*"Monthly Shortfall (after Car Payment ends)"*, *"Draw after…"*) counts every Social Security check, even one that starts later. With both spouses claiming at 70 and the payments ending two years before the second claim, the shortfall reads too small by that check until it starts. The Social Security tab's figure for the same date counts each check once it has started (v6.37), so the two disagree there. Nothing is wrong when every claim comes first, as on the example. **Next:** date the figure at the later of the two, as v6.76 does when the cut starts later |

**Open, in this file: D-4, D-11 (narrowed), D-13, D-15, D-16, D-18 (recurring), D-32, D-37, D-49 (narrowed), D-56 (narrowed), D-63, D-101, D-112; D-5 declined.** *(D-111 filed and closed, and D-112 filed, at v6.76, 2027-01-01; D-109 and D-110 closed at v6.75, 2027-01-01; D-75 closed, and D-109 and D-110 filed, at v6.74, 2026-12-31; D-107 and D-108 closed at v6.73, 2026-12-31; D-91 closed, and D-107 and D-108 filed, at v6.72, 2026-12-30; D-106 closed at v6.71, 2026-12-29; D-105 closed and D-106 filed at v6.70, 2026-12-29; D-103 closed and D-105 filed at v6.69, 2026-12-28; D-48, D-88 and D-89 closed, D-102 and D-104 filed and closed, and D-103 filed, at v6.68, 2026-12-28; D-100 closed at v6.67, 2026-12-27; D-10 closed, D-99 filed and closed, and D-100 and D-101 filed, at v6.66, 2026-12-27; D-93 and D-94 closed at v6.65, 2026-12-26; D-96 and D-97 closed, and D-98 filed and closed, at v6.64, 2026-12-26; D-95 closed and D-97 filed at v6.63, 2026-12-26; D-92 filed and closed, and D-93 to D-96 filed, at v6.62, 2026-12-25; D-68 closed, D-90 filed and closed, and D-91 filed, at v6.61, 2026-12-25; D-39 and D-57 closed at v6.60, 2026-12-24; D-86 and D-87 closed, and D-89 filed, at v6.59, 2026-12-24; D-74, D-80 and D-85 closed, and D-86 to D-88 filed, at v6.58, 2026-12-23; D-18 refreshed for 2027 at v6.57, 2026-12-23; D-84 filed, scoped and closed at v6.56, 2026-12-21; D-83 scoped and closed at v6.55, 2026-12-21; D-83 filed at v6.54, 2026-12-20; D-82 closed at v6.53, 2026-12-19; D-82 scoped, 2026-12-19; D-81 closed at v6.52 and D-82 filed, 2026-12-19; D-81 filed and scoped, 2026-12-18; D-79 closed and D-56's 5-year lines closed at v6.51; D-78 closed and D-80 filed at v6.50; D-79 filed and D-78 scoped, 2026-11-16; D-77 closed and D-78 filed at v6.47; D-56 narrowed — its $1,944 fixed — and D-77 filed, at v6.46; D-76 widened and closed, and D-56 widened, at v6.45; D-71, D-72 and D-73 closed, and D-75 and D-76 filed, at v6.44; D-64 and D-70 closed, and D-71 to D-74 filed, at v6.43; D-69 filed and closed, and D-70 filed, at v6.39; D-66 closed and D-68 added at v6.36; D-44, D-62 and D-65 closed at v6.35; D-58 closed at v6.34; D-67 filed and closed at v6.33; D-61 closed at v6.32; D-51 closed and D-65 and D-66 added at v6.31; D-60 closed and D-64 added at v6.30; D-60 to D-63 added, D-57 widened and its gap-draw note closed, at v6.29; D-55 closed at v6.26; D-52 closed, D-54 closed for new wizard plans, D-58 added, and D-59 filed and closed, at v6.24; D-49 narrowed to the example, its wording and D-10's residual (2) corrected, and D-57 added, at v6.23; D-53 closed (D-50's narrowing lifted), and D-55 and D-56 added, at v6.22; D-42, D-43, D-47 and D-50 closed (D-50 narrowed by D-53), and D-52 to D-54 added, at v6.21; D-40 and D-45 closed, D-44 narrowed, and D-49 to D-51 added, at v6.20; D-46 filed and closed, and D-47 and D-48 added, at v6.19; D-40 to D-43 filed from the v6.17 findings note, D-41 closed, and D-44 and D-45 added, at v6.18; D-38 filed and closed, and D-39 added, at v6.17; D-36 closed and D-37 added at v6.16; D-17 closed and D-36 added at v6.14; D-35 closed at v6.09; D-34 closed and D-35 added at v6.08; D-33 closed and D-34 added at v6.07; D-28 closed and D-33 added at v6.06.)* Non-tax open threads
re-homed the same day are in `ARCHITECTUREIssues.md` **E-29**.

*The write-ups of the items closed or fixed by v6.20 — D-1, D-2, D-3, D-6, D-12, D-14, D-17, D-19, D-20, D-21, D-22, D-23, D-24, D-25, D-26, D-27, D-28, D-29, D-30, D-31, D-33, D-34, D-35, D-36, D-38, D-41, D-45, D-46 — moved verbatim on 2026-10-19 to `docs/MissingFeatures_ARCHIVE_closed_to_v6_20.md` (repo only) to recover project-knowledge space (OPERATIONS §G). Each keeps its row in the index above; their residual-open lines were traced first (that file's §0); two threads with no other pooled record went to `ARCHITECTUREIssues.md` **E-30** (a), (b). Open, disclosed and recurring items (D-18) keep their write-ups here.*


| Field | Value |
|---|---|
| Build under audit | **v5.29** |
| Source md5 | **`4ef69e9a820fac18b99aa2aa46a8b2a1`** |
| Built `index.html` md5 | `fe6bf7d4230abdacbf7ce1171798feb3` |
| Phase | 3 (Sections D + E) · governing doc `SCOPE_STANDING_AUDIT.md` §D |
| Date | 2026-08-12 |
| Status | **Re-pinned to v5.48 (2026-08-25) — read that block FIRST; it supersedes the v5.39 one.** ⚠ **D-6 has since CLOSED at v5.49 (2026-08-25)** — see its entry; the v5.48 block's HALF-CLOSED verdict is superseded for that item only, and every other item in that block still stands. Original v5.29 status: partial — D-1 verified to source, D-2 onward assessed. |

> ## RE-PINNED TO v5.73 — 2026-09-15 · STANDING AUDIT PHASE 3 (SECTION D) · READ THIS BLOCK FIRST
>
> Source `3bf1e15f1b28659aae9a78e3186d2ae8`, built `index.html` `345ccbceb58bf74f9fbdde5db0646d1d`, repo `a06f41c`.
> Twenty-five releases since the v5.48 re-pin. Written straight after Phase 2 (`FlawsToFix-v5_73-Phase2.md`), whose findings
> feed the new items below. **Findings only; no fix was made.**
>
> **Method and its limits.** Items D-1 to D-13 were re-checked **by content** where this session's work touched them; the
> rest are marked *not re-verified*. `L####` citations in the older blocks predate v5.73 and must not be used as addresses.
>
> ### Status of the existing items at v5.73
>
> | # | Status at v5.48 (or when opened) | **Status at v5.73** |
> |---|---|---|
> | D-1 | CLOSED | **CLOSED — confirmed.** Engine B applies the senior bonus per person exactly as Schedule 1-A Part V does (Phase 2, 12 border points); Engine A still omits it, as disclosed |
> | D-2 | CLOSED | **CLOSED — confirmed.** Engine B's `capGains_y` comes from Engine D's gain series. ⚠ Its bridge is the *only* bridge between the two engines — see **D-14** |
> | D-3 | holds (flat rates) | **HOLDS.** New evidence: Montana's DOR confirms two ordinary-income brackets; the model's one flat rate stands (a filed lead, `FlawsToFix-v5_69-Phase1.md` header). **D-3c (NJ, VA) is CLOSED** — both are income-conditioned since v5.67 / v5.68, and Maine, found to belong to the same class, since v5.73 |
> | D-4 | holds (itemized deductions) | **HOLDS** — METHODOLOGY L120 still states "itemized deductions are not modeled" |
> | D-5 | holds, decline | **HOLDS** — the QCD comment in `TAX_CONSTS` still says the one-time CRT/CGA election is not modeled |
> | D-6 | CLOSED at v5.49 | *not re-verified* |
> | D-7 | disclosure half closed at v5.50 | *not re-verified*; Phase 2 read the estate ranking's `HEIR_RATE` path (C-11) and found it as described |
> | D-8b | accurate | **ACCURATE** — the ACA floor and cliff comparators were read in Phase 2 and match Rev. Proc. 2025-25 at 100% and 400% |
> | D-11 | open (NM, RI, WI) | **NM and RI halves CLOSED** (populated at v5.66 / v5.69; Phase 2 executed NM's bands at the 42,000 edge). **WI half not re-verified** |
> | D-12 | open (account type) | **HOLDS** — `OTHER_TAX_TYPES` is still `taxable, trad, roth, hsa, annuity`; no plan-type field |
> | D-13 | open, unanswered | **HOLDS, unanswered** — no population fixture exists |
>
> ### New items at v5.73 (D-14 onward, below the existing entries)
>
> **D-14** Traditional spending withdrawals never reach the Taxes tab · **D-15** Maine's pension deduction has no
> age-65 test · **D-16** filing statuses beyond single and joint · **D-17** the Additional Medicare Tax ·
> **D-18** tax-year refresh of indexed state figures · **D-19** the seven half-rate Social Security states ·
> **D-20** Montana's base should reflect federal deductions (the senior bonus).
>
> ### Priority order at v5.73 — for a mainstream couple within sight of retirement
>
> 1. **D-14** — wrong tax in ordinary drawdown years on the shipped example household (the fix belongs with Phase 2's C-8). ✅ *Fixed at v5.74.*
> 2. **D-19** — the half-rate Social Security approximation was stale for Montana for two years; seven states remain.
> 3. **D-12** — account type (Rhode Island's $2,000–$4,000/yr), then **D-11**'s WI half.
> 4. **D-16** — head of household and the qualifying-surviving-spouse years (a widow(er) with a dependent).
> 5. **D-18**, **D-20**, **D-15** — small, bounded, each already disclosed or filed.
> 6. **D-3** (progressive state schedules), **D-4** (itemized), **D-17** (Additional Medicare) — disclosed or rarely
>    reached by retirees; **D-5** stays declined.
> 7. **D-13** is a research question, not a feature.

> ## RE-PINNED TO v5.48 — 2026-08-25 · THIS BLOCK SUPERSEDES THE v5.39 ONE BELOW
>
> Source `30ab12fba362b8ce538f66adea9a104b`, built `index.html` `8895b249af1313920c0c762a7a22776c`,
> committed tree `ba6d598`. Nine releases since the v5.39 re-pin. **No fix was made in this session
> — verification and inventory only.**
>
> **Method, stated so its limits are legible.** Every item was verified **by content**: all `L####`
> citations in this document are pinned to v5.29/v5.39 and most have moved, so none was trusted as
> an address. The Field Manual was read from the **raw `DOCS_HTML` string** (L3593, 146,679 chars)
> rather than a decoded copy — see the errata below. Two shipped functions were **executed**, not
> read: `stateTaxAnnual` and `acaApplicablePct`. The regression suite was **not re-run**; no source,
> test or harness file changed in this session.
>
> ### ⚠ ERRATA — 2026-08-25 (v5.49 session): a FOURTH instance, and a miscount of it
>
> **3. The v5.49 scope's Field Manual anchor did not exist in the source.** `SCOPE_D6_SSA44_USER_SIDE.md`
> §3 gave the quote-free anchor `IRMAA Cliff strategy`. That string is not in `DangerClose.jsx`. The
> heading is `<h3>IRMAA Cliff <span class="tag" style="…">strategy</span></h3>` — the two words are
> separated by ~80 characters of badge markup. The entry *renders* as "IRMAA Cliff strategy", so the
> anchor was read off the rendered manual. **The class again: a derived artifact mistaken for the
> primary source.** Caught before any edit, by resolving the anchor rather than trusting it. The
> working anchor is the entry's closing text, `push you over a cliff and cost ~$1,000+/yr per
> person.</p>`, unique at idx 69794.
>
> ⚠ **The near-miss was the dangerous part.** `cliff strategy` (lowercase) *does* match — inside the
> **ACA Premium Subsidy** entry. An anchor that silently lands in the wrong entry is how a disclosure
> gets appended to unrelated copy.
>
> **4. I then miscounted it, in two files that have shipped.** `docs/SCOPE_D6_SSA44_USER_SIDE.md`
> §7.1 and the header of `qa/t31_disclosure_parity.mjs` both call it *"the third instance"*, and the
> scope adds that this errata *"already records twice."* Both are wrong: entry 2 below already
> describes itself as the third, so the anchor error is the **fourth**. The miscount came from
> counting the errata entries visible in one screenful instead of reading what they say — which is,
> once more, **a derived artifact mistaken for the primary source**, this time applied to the tally
> of that very class. ⚠ **Both files need correcting; neither is urgent and neither changes a
> finding.** Recorded here first because this document is the register.
>
> ### ⚠ ERRATA — two errors of mine, recorded here rather than only in chat
>
> **1. The first state-note census used the wrong discriminator.** It did not treat a note reading
> *"flat"* as declaring the shape of the schedule, and so returned **33** silent states against
> `AUDIT_D3_STATE_TAX_DIRECTION.md`'s **30**. The audit's discriminator is the correct one. Re-run
> with it, the audit's census reproduces at v5.48 **exactly** — 51 / 9 / 9 / 33 / 3 / 30 / 4 / 26,
> every figure, MD still misfiled. The discrepancy was mine, not the document's.
>
> **2. The first Field Manual decode was lossy and produced false zeros.** Stripping tags with
> `<[^>]+>` let an unmatched `<` consume spans of text: `OBBBA`, `senior` and `standard deduction`
> all returned **0** hits from the decoded copy while the raw string held 2, 1 and 4. Caught on a
> sanity check against known manual text. **Every Field Manual result in this block was re-derived
> from the raw string.** This is the same shape as the error the 2026-08-19 errata below records —
> a derived artifact mistaken for the primary source — which is now the third instance in this
> document alone.
>
> ### The eight items at v5.48
>
> | # | Status at v5.39 | **Status at v5.48** |
> |---|---|---|
> | **D-1** | ✅ CLOSED | ✅ **CLOSED — confirmed by content** |
> | **D-2** | ✅ CLOSED at v5.36 | ✅ **CLOSED — confirmed. Its one live descendant S-1 is now closed too** |
> | **D-3** | SPLIT, both halves Low | **HOLDS as written — and a NEW sub-item, D-3c, runs the OTHER WAY** |
> | **D-4** | open, Low-Med | **HOLDS — but reclassify: not a measurable modelling gap** |
> | **D-5** | open, Decline | **HOLDS unchanged. Decline confirmed** |
> | **D-6** | partially disclosed | ✅ **CLOSED at v5.49 — both halves. `t31` enforces the class** |
> | **D-7** | unassessed — still owed | ✅ **ASSESSED 2026-08-25; DISCLOSURE HALF CLOSED at v5.50 (2026-08-26). Modelling half declined — see the box at D-7** |
> | **D-8b** | PARTIALLY ADDRESSED | **ACCURATE — confirmed by executing the function** |
>
> ### D-1 — CLOSED, confirmed
>
> `OBBBA_CONSTS` at **L931**; `seniorBonus` at **L5162–5166**, still inside `computeTaxPlan` only;
> the Verify-tab assertions at **L1273–1280** carry their citation to P.L. 119-21 §70103. Field
> Manual: *"The temporary OBBBA "senior bonus" deduction … is modeled on the Taxes tab, but not in
> the Roth conversion ladder"* — accurate, and it names the divergence. `METHODOLOGY.md` L120 states
> it is modelled, with the phase-out and the MAGI proxy. Nothing here has regressed.
>
> ### D-2 — CLOSED, and its descendant is closed too
>
> Engine D `_saleFromGain` at **L4779**; Engine B `capGains_y` at **L5140**, computed from
> `_gainByYr`, not `0`. **The live descendant recorded in the v5.39 box — the IRMAA tab's MAGI
> sentence not naming `capGain_y` — is now CLOSED.** At **L9973** it reads *"…plus every other
> taxable component the plan generates, including dividends and realized capital gains."* Tracked
> as **S-1** in `AUDIT_SECTION_D_DELTA_v5_31_to_v5_39.md`; **that finding should be marked closed
> there, and in `AUDIT_TOP_FIVE_SUMMARY.md`, which still ranks S-1 as part of its #1.**
>
> ### D-3 — holds, and a new sub-item that runs the other way
>
> **The 2026-08-20 correction survives contact.** The census reproduces exactly (above). The
> per-state disclosure has **moved L11889 → L12062** and is otherwise unchanged, rendering for every
> jurisdiction. `stateTaxAnnual` is still at **L1091** — one of the few citations in this document
> that did not move — and still models **no state standard deduction**. The setup wizard's state
> picker (now **L3392**) still shows no note at all. Both halves stay **Low**.
>
> **⚠ NEW — D-3c · income-limited exclusions are applied unconditionally, and this under-taxes.**
> ⚠ **Membership closed 2026-09-02 (ROUND4 §6 D-A): the optimistic income-limited class is NJ + VA, and
> nothing else.** New Mexico, Rhode Island and Wisconsin are **not** D-3c members — their error changes
> SIGN across a statutory gate rather than running one way. They are **D-11**, below. Maine is out
> (ROUND3 §2d). The New Jersey measurements in this box are unaffected.
>
> `stateTaxAnnual` computes `const excl = (r.excl65 || 0) * Math.max(0, persons65)` (**L1100**) —
> a flat multiplication with **no income test anywhere in the engine**. Executed against shipped
> v5.48, a New Jersey couple both 65+ pays **$0** modelled state tax at $80,000, $120,000 **and
> $150,000** of retirement income.
>
> New Jersey's actual rule (NJ Division of Taxation, *Retirement Income Exclusions*, njit7.shtml;
> P.L. 2021 c.129): the maximum exclusion is **$100,000 MFJ** — the app uses `excl65: 75000` per
> person, which is the **single-filer** figure applied twice — available only when total income is
> $100,000 or less, phasing to 50% at $100,001–125,000, 25% at $125,001–150,000, and to **zero above
> $150,000, as a hard cliff**. The model is therefore too generous twice over, and both errors run
> the same way: **it under-taxes**. That is the **optimistic** direction — the one this project's
> design defaults name as the wrong way to be wrong, and the opposite of D-3's headline verdict.
>
> D-3's "conservative" finding was measured on **New York**, which has no such exclusion, so this is
> not a contradiction of it — it is a different mechanism the New York measurement could not see.
> Six other states carry the same shape by their own notes: **VA, RI, NM, WI, ME** (income-limited or
> "approximated as unconditional") and **MD** (whose exclusion in law does not cover traditional IRA
> withdrawals at all, but does in the model).
>
> **Not measured:** the dollar delta. That needs the sourced NJ rate schedule — the same "New York
> treatment" this entry already says every state needs before a recalibration ships. The exclusion
> *structure* above is verified against the primary source; the resulting tax is not.
>
> ### D-4 — holds, but it is not a measurable modelling gap
>
> `METHODOLOGY.md` L120 still discloses it, in the same sentence as the OBBBA text. **The Field
> Manual does not: `itemiz` returns ZERO hits in the raw `DOCS_HTML`.** The glossary defines
> *"Standard Deduction"* but never says itemizing is unmodelled. So the disclosure is creator-side
> only — the D-6 shape.
>
> **But the app has no mortgage-interest, SALT or charitable-deduction inputs**, so no household a
> user can build in this app can express itemizing either way. Per the pattern recorded in the
> manifest on 2026-08-23, that makes the claim **unfalsifiable within the app's own frame**: it is a
> scope boundary, not a gap that could be measured and closed. Direction remains conservative (the
> model can only ever overstate tax here). **Rank it as a boundary note, not as an open modelling
> item.**
>
> ### D-5 — unchanged, decline confirmed
>
> Disclosure intact at **L850**, inside `TAX_CONSTS`: *"One-time CRT/CGA election not modeled."*
> The recurring QCD is still modelled. Nothing has changed and nothing should.
>
> ### D-6 — ✅ **CLOSED AT v5.49 (2026-08-25), BOTH HALVES.** The box below is the v5.48 finding, kept for the record
>
> **What shipped.** The Field Manual's IRMAA Cliff entry and the IRMAA tab both now name **SSA-44**
> and **work stoppage**, state that the eight life-changing events are a **closed** list, and say
> plainly that a Roth conversion is not among them. Both state the model **charges every surcharge
> in full** — it never prices in a successful appeal, so those early years err high, which is the
> conservative direction and the reason the omission was tolerable while it lasted.
>
> **`METHODOLOGY.md` was corrected too, and the box below is wrong about it.** It says the
> creator-side half was *"fixed, and fixed well."* It was not. It named five of the eight events and
> said the list *"includes"* them — never that it is **closed**. On a tab driven by the Roth slider
> that reads as an invitation to infer a conversion-driven spike might qualify. It cannot
> (`ssa.gov/forms/ssa-44.pdf`; 20 CFR 418.1205). **Neither half was actually complete**, and the
> incomplete half was the one this document called exemplary — because it was checked for the two
> keys it had been asked about rather than against the form.
>
> **`t31` now enforces the class.** If `METHODOLOGY.md` names a limitation, the render tree or the
> raw Field Manual must name it too. **No suite had ever read `METHODOLOGY.md`** — every mention of
> that filename across t1–t30 is a code comment — which is exactly why D-6 could be recorded CLOSED
> once already on the strength of the creator-side half alone. Before it was allowed to pass, the
> version bump was built **without** the clause and `t31` run against it: **8 passed, 6 failed**.
>
> ⚠ **What `t31` does NOT do.** It asserts a named string appears on both surfaces. It says nothing
> about whether the two agree, whether the wording is accurate, or whether it is comprehensible. A
> key can pass against a misleading sentence. Parity of vocabulary is a floor, not a ceiling.
>
> ---
>
> #### The v5.48 finding, as recorded (superseded)
>
> **`METHODOLOGY.md` is fixed, and fixed well.** L840–845 now names the form and the trigger:
> *"Social Security's life-changing-event redetermination (form SSA-44) … is not modeled. The
> enumerated events include **work stoppage or reduction, the trigger that applies to most newly
> retired households**, as well as death of a spouse, marriage, divorce and loss of a pension. A
> household that files one may pay less than the model projects, so the omission is conservative."*
> That is broader than this entry asked for, and it states the direction.
>
> **Nothing reached the user.** At v5.48, `SSA-44`, `SSA 44`, `life-changing`, `life changing`,
> `work stoppage`, `appeal`, `redetermination` and `reassess` return **zero hits in the render tree
> and zero in the raw `DOCS_HTML`** — the same result the v5.39 check recorded, re-run against raw
> after the decode error above. The disclosure is still in **exactly one place**, and that place is
> the one users do not read.
>
> This entry sets its own exposure as **user-side** and its severity as *"low as modelling; medium
> as disclosure."* On that test **nothing has moved**, and the closure should not be recorded as one.
> **Reclassify as: creator-side CLOSED, user-side OPEN.** The remedy is unchanged and still a
> clause, not a feature — the Field Manual's IRMAA section and the IRMAA tab's own note, naming work
> stoppage and pointing at SSA-44.
>
> ### D-7 — assessed, 13 days after it was owed
>
> **What exists.** The comparator's estate figure, **L4251**:
> `estate: Math.round(taxBal + rothA + rothB + (tradA + tradB) * (1 - HEIR_RATE))`, with
> `HEIR_RATE = 0.22` (**L3689**) — a flat assumed heir **income** tax on inherited Traditional. There
> is **no estate tax of any kind in it**, federal or state. This is not a peripheral number: it is
> the Roth strategy comparator's **default ranking objective** (**L5386**, `useState("estate")`;
> **L9518**, *"MAX AFTER-TAX ESTATE (leave the most behind)"*), so it drives which strategy the tab
> presents as the model's best cell.
>
> **What is disclosed.** Exactly one sentence, at **L10788**: *"If estate tax is a concern, note this
> tool does not model federal or state estate tax — consult an estate attorney."* It sits inside
> `if (_tlS.single)` on the Survivor tab — the single-household reframe. **A couple never sees it.**
> `estate tax`, `estate-tax` and `inheritance` return **zero hits in the raw `DOCS_HTML`**, and
> `METHODOLOGY.md` mentions neither. So: disclosed for single households in one tab, **undisclosed
> for the mainstream case**.
>
> **Direction: optimistic.** Omitting the tax overstates what passes to heirs, and it overstates it
> inside the figure the tab ranks by.
>
> **Boundary test: it passes, and this is what the v5.29 row could not settle.** Oregon's threshold
> is **$1,000,000**, not indexed and **not portable between spouses**, so a couple faces one
> exemption at second death — which is exactly when this app's estate figure is struck.
> Massachusetts is **$2,000,000**, Rhode Island roughly **$1.84M**; twelve states plus DC levy an
> estate tax and five more (KY, MD, NE, NJ, PA) levy an inheritance tax. The app's audience is
> households with seven-figure portfolios, and the modelled estate is **portfolio only** — no home —
> so a real estate crossing these thresholds is larger than the figure the app reports. It makes an
> existing output more correct rather than adding a new one.
>
> **⚠ Sourcing caveat.** The thresholds above come from secondary compilations, which **disagree
> with each other on the federal exemption** ($13.61M / $13.99M / $15M all appear). The federal
> figure is out of frame here — this entry's own table already declines federal estate tax as not
> mainstream — but the disagreement is a warning about the sources. **OR, MA and RI need primary
> confirmation from their revenue departments before any scope commits to a number.**
>
> **Severity: medium**, on direction and on the fact that it sits under a ranked recommendation.
> **Exposure: user-side.** Cheapest honest fix is to lift the L10788 sentence out of the `single`
> branch so every household sees it, and say it where the estate ranking is presented.
>
> ### D-8b — accurate, confirmed by execution
>
> `acaApplicablePct` (**L1215–1233**) tests `fplRatio < ACA_CONSTS.floorMult` **before** the regime
> branch, so D-8a's fix holds. Executed: at 0.900, 0.980 and 0.999 the function returns `null` in
> **both** regimes; at 1.000 it returns **0.021** under `current` and **0** under `enhanced`. The
> disclosure machinery is present as described — *"Sub-floor years — the ACA column is blank here,
> not zero"*, *"and means "not modelled""*, `acaFloorYrs` at **L3777**.
>
> The discontinuity is therefore **starker than this entry states**: under the enhanced scenario the
> applicable percentage goes `null` → **0**, i.e. from no subsidy modelled to the **entire** benchmark
> premium, on one dollar of MAGI. **Nothing here changes the product decision** — closing it still
> means paying a subsidy where the model pays none, and the toggle remains considered and declined.
>
> **Carried forward, not re-measured:** the *6 of 24 modelled bridge years below the floor* figure.
> It came from six reconstructed households in the v5.32 work and was not reproduced this session.
>
> ### A coverage finding that outranks several items above
>
> `stateTaxAnnual` **is** unit-tested — `t10` drives six archetypes hand-verified to the dollar
> (FL no-tax, AZ flat, MS `retExempt`, AL `excl65`, MT partial-SS, and the fallback path), plus a
> non-vacuous control. But every archetype is a **structural branch**, and AL's $6,000 exclusion is
> not income-limited, so **D-3c above has no assertion anywhere in the suite.**
>
> At household level it is starker. Across every fixture in the suite, `stateCode` is **`null`** —
> the legacy flat-rate fallback, which never touches `STATE_RULES` — with a single exception,
> `t3_roth.mjs`, which uses **`GA`**. **No full projection in this suite exercises the state module
> for 50 of its 51 jurisdictions**, and the one that does uses a flat-rate state with a large
> unconditional exclusion: the least discriminating choice available for detecting either the
> progressive-schedule approximation or D-3c.
>
> This is the manifest's 2026-08-23 pattern — *a fixture that cannot reach a behaviour makes every
> assertion about it vacuous* — at module scale rather than fixture scale. It is not itself a
> Section D finding; it is the reason several Section D findings cannot be measured without new
> fixtures, and any D-3 or D-7 scope should budget for that before it budgets for a fix.


> ## RE-PINNED TO v5.39 — 2026-08-18
>
> **This document is the Section D *findings inventory*. It is NOT the Section D sweep.** The
> systematic undisclosed-gap sweep was run separately against v5.31 (`AUDIT_PHASE3_SECTION_D_SWEEP.md`)
> and re-run over the v5.31 → v5.39 delta (`AUDIT_SECTION_D_DELTA_v5_31_to_v5_39.md`). This document's
> "Partial" status above has been read as "Section D was never swept" by several sessions; that
> reading is wrong and cost most of a session on 2026-08-18.
>
> **See §0.1 for the re-pin record** — what changed, what held, and what is newly wrong.

## §0.1 · Re-pin record — v5.29 → v5.39, 2026-08-18

> ### ⚠ ERRATA — line citations corrected 2026-08-19
>
> **Every `L####` citation into `src/DangerClose.jsx` in this document was originally one line low.**
> The working copy used for the analysis had the single-line `DOCS_HTML` literal (L3593) deleted so
> that greps would not dump the Field Manual — a documented technique — but the resulting line
> numbers were then quoted as though they came from the unmodified file. Everything at or below
> L3593 was unaffected; everything above it was short by exactly one.
>
> **All citations here are now corrected and each was re-resolved against the shipped source**
> (`7070018f2699503dfac4ca8e0e1b2feb`) by confirming the cited line contains the code it claims.
> **No finding, figure, or conclusion changes** — the anchors were always the right code, described
> correctly; only the addresses were wrong.
>
> The error is recorded here rather than only in chat, per the project's rule on owning errors in
> the deliverables. It is the same shape as the failures this audit already documents: a derived
> artifact mistaken for the primary source. It was caught by re-deriving the anchors from the
> original file rather than by re-reading the analysis.


Every item below was re-checked against **v5.39** (source `7070018f2699503dfac4ca8e0e1b2feb`,
committed tree `755a4c7`) by locating the engine expression that implements it. Six modelling releases
shipped in the window: v5.32, v5.34, v5.35, v5.36, v5.37, v5.38.

| Item | Status at re-pin |
|---|---|
| **D-1** | ✅ **CLOSED.** Both false disclosures corrected. See the box at D-1 (archived 2026-10-19: `docs/MissingFeatures_ARCHIVE_closed_to_v6_20.md`) |
| **D-2** | ✅ **CLOSED at v5.36.** See the box at D-2 (archived 2026-10-19: `docs/MissingFeatures_ARCHIVE_closed_to_v6_20.md`) |
| **D-3** | ⚠ **DIRECTION CORRECTED and finding SPLIT (2026-08-19); disclosure half CORRECTED DOWN to Low (2026-08-20)** — see the box at D-3 (archived 2026-10-19: `docs/MissingFeatures_ARCHIVE_closed_to_v6_20.md`) |
| **D-4** | unchanged — `METHODOLOGY.md` L120 still discloses it |
| **D-5** | unchanged — disclosure still at `TAX_CONSTS.QCD_LIMIT` (now L850) |
| **D-6** | ⚠ **CORRECTED — the v5.31 sweep's resolution was too broad.** See the box at D-6 (archived 2026-10-19: `docs/MissingFeatures_ARCHIVE_closed_to_v6_20.md`) |
| **D-7** | ✅ **DISCLOSURE HALF CLOSED at v5.50.** Both user surfaces and `METHODOLOGY.md` now state that no estate or inheritance tax is applied and that the direction is optimistic; the objective is relabelled `MAX ESTATE AFTER HEIR INCOME TAX`. `t1` and `t4` pin it, `t31` carries the key. **The tax itself is still not modelled and that is deliberate** — see the box at D-7 |
| **D-8** | accurate as built, but its closing *"Consequence for D-2"* paragraph is **stale** — flagged in place |

**Two of eight items closed; one newly qualified; one paragraph stale.** The pattern is worth naming:
**both closures happened silently.** D-1 was fixed by some release that corrected the disclosures, and
D-2 by v5.36, and in neither case was this document touched — which is why it sat for four releases
presenting a closed item as the top-ranked open gap.

**What this re-pin did NOT do.** Claims were compared to **engine expressions at named lines**, not
measured by driving the engines. That is stronger than reading code and judging it plausible, and
weaker than the arithmetic standard Section C holds to. No figure below was recomputed. The **priority
rankings were not re-derived** — with D-1 and D-2 both closed, the ranking below is a v5.29 ordering
with its top two struck out, not a fresh one.

Each item is priced against the product boundary test in the project instructions: **does the
situation occur for a mainstream couple within sight of retirement, and does the feature make an
existing output *more correct* rather than adding a new output outside the drawdown frame?**

Per standing methodology requirement 5, each item says whether it is a **disclosed limitation** or an
**undisclosed gap**. Only the undisclosed ones are defects; the disclosed ones are candidate features.

---

## 0. Coverage statement — read this before using the priority order

**Verified to source this session:** D-1 only. Its every claim was checked against v5.29 by AST
census and by reading the engine.

**Assessed but not independently verified:** D-2 through D-7. These were derived from
`METHODOLOGY.md` §5/§12, Field Manual §13, and the Phase 2 roll-up, then reasoned against the
boundary test. Their *existence* as disclosed limitations is documented; their *direction of error*
and *size* are argued, not measured.

**Not reached:** a systematic sweep for undisclosed gaps. D-6 is the only candidate undisclosed item
I surfaced, and it carries an explicit caveat because manifest item 7 records this project stating
"undisclosed" wrongly after checking two places — *"'Undisclosed' requires looking everywhere."* I did
not look everywhere.

**Consequence for the ranking.** D-1 is confidently first. The order below it is a considered
argument, not a measured one, and a later session should expect to reorder it.

---

## D-4 · Itemized deductions are not modelled

> ⚠ **v5.48: reclassified.** Disclosed in `METHODOLOGY.md` only — **zero** mentions in the Field
> Manual — but the app has no inputs that could express itemizing, so the claim is unfalsifiable
> within its own frame. A boundary note, not an open modelling item. See the v5.48 block.

**Priority: 4.** *Disclosed limitation* — `METHODOLOGY.md` L120: *"itemized deductions are not
modeled (standard deduction assumed)."*

**Assessment.** Post-TCJA and post-OBBBA the standard deduction dominates for most retirees, so the
assumption is right for the majority. It is wrong for two identifiable groups within the app's
audience: large charitable givers (though the QCD modeller partly covers this) and households in
high-property-tax states, where OBBBA's raised SALT cap changes the arithmetic materially versus the
2018–2024 regime.

Direction is **conservative** (assuming the standard deduction when itemizing would be larger
overstates tax), which is the correct direction for this tool.

**Boundary test.** Occurs — for a meaningful minority, not the mainstream case. More correct — yes,
but only for that minority, and it requires new inputs (mortgage interest, SALT, charitable).

**Severity:** low-medium. **Exposure:** user-side.

---

## D-5 · The QCD one-time CRT/CGA election is not modelled

**Priority: 5.** *Disclosed limitation* — stated at `TAX_CONSTS.QCD_LIMIT` (L795–797), in Field
Manual §13, and in the glossary.

**Assessment: decline, or defer indefinitely.** The SECURE 2.0 one-time election to fund a charitable
remainder trust or charitable gift annuity from an IRA is a once-per-lifetime, low-cap provision used
by a small number of high-net-worth, philanthropically-structured households. Modelling it means
modelling CRT/CGA payout streams, which is a **new output outside the drawdown frame** — the boundary
test's decline condition.

The recurring QCD *is* modelled (per-person indexed cap, excluded from income and MAGI, satisfies
RMD), which is the part that matters for mainstream charitable givers.

**Severity:** very low. **Exposure:** user-side, negligible.

---

## D-7 · Assessed and deliberately excluded

> ### ✅ DISCLOSURE HALF CLOSED AT v5.50 — 2026-08-26
>
> **What shipped.** The comparator's estate figure deducts only `HEIR_RATE` (0.22), an assumed heir
> **income** tax on inherited Traditional balances — no estate or inheritance tax, federal or state,
> ever entered it. It was labelled `MAX AFTER-TAX ESTATE` and it is the **default ranking objective**.
> v5.50 narrowed the label to `MAX ESTATE AFTER HEIR INCOME TAX`, narrowed every site that carried the
> old phrase, and added the limitation to the comparator note, the Field Manual (beside the objective
> list and in its §13 register) and `METHODOLOGY.md` §12. `t1` and `t4` pin it — `t4` on a **couple**,
> because the only pre-existing estate text was gated to single households — and `t31` carries a third
> key. No state, threshold or dollar figure is quoted, deliberately.
>
> **What did NOT change, and must not be read as closed:** the tax is still **not modelled**, so the
> estate figure remains wrong for an affected household — it is now *disclosed* as wrong.
> `HEIR_RATE` (0.22) is unchanged, and the default objective is still `estate`. Both are separate
> questions. ☑ **Updated 2026-08-26:** `HEIR_RATE` has since been assessed and disclosed — see the
> **D-9** row and `ASSESSMENT_HEIR_RATE.md`. Its value is still 0.22, by decision. The default
> objective remains genuinely unassessed.
>
> ⚠ **The rows below were written before this shipped.** The "State estate / inheritance tax" row
> quotes `after-tax estate` — a label v5.50 deleted. It is annotated in place rather than rewritten,
> so the original reasoning stays legible.


> ✅ **The one row left unassessed here — state estate / inheritance tax — WAS ASSESSED on
> 2026-08-25. See the v5.48 re-pin block at the top.** Verdict: a real gap, direction **optimistic**,
> undisclosed for couples, sitting inside the Roth comparator's **default ranking objective**.
> The other rows in the table below are unchanged.

| Candidate | Why excluded |
|---|---|
| **Joint-mortality correlation** in the Monte Carlo | Named in the Phase 3 brief as a §13 disclosure and it is one — but it is a **mortality** modelling gap, not a taxation one, so it is out of Section D's scope. It belongs in a mortality scope. Disclosed in §13 and §06. |
| **Inherited-IRA 10-year rule / beneficiary treatment** | New output outside the drawdown frame — it models the heirs' tax position, not the household's drawdown. Boundary test: decline. |
| **Federal estate tax** | OBBBA exemption is far above this app's audience. Not mainstream. |
| **State estate / inheritance tax** | ⚠ **This row is superseded — assessed 2026-08-25, disclosed at v5.50.** Thresholds in some states are low enough to reach the app's audience, and the solve-for grid ranks by that estate figure by default — so it was never out of frame. **The label it quoted no longer exists**: v5.50 renamed it `MAX ESTATE AFTER HEIR INCOME TAX` precisely because "after-tax estate" asserted a deduction the model never made. Modelling the tax remains declined (18 jurisdictions, own thresholds, portability and rate ladders); the disclosure is the fix. **Left unassessed; a later session should price it properly.** |
| **HSA post-65 non-medical withdrawals** | Related to the disclosed "HSA modelled as tax-free throughout" simplification, already recorded as one of the five v5.26 `otherAccounts` simplifications in §13 and METHODOLOGY. Not a new finding. |
| **AMT beyond the simplified screen** | Disclosed (§13: "the AMT check is simplified — standard-deduction add-back only"). `t18` records AMT as not yet compared between Engines A and B. Genuinely a gap, but the population it binds on is very small post-OBBBA. |

---

## Summary — priority order

| # | Item | Disclosed? | Direction of error | Boundary test | Severity |
|---|---|---|---|---|---|
> **⚠ This table is the v5.29 ordering. It is superseded by the v5.39 column below** and is kept
> only so the original ranking is legible. Do not cite it on its own.

| **D-1** | OBBBA bonus: modelled in Engine B, absent from Engine A, declared absent by Field Manual §13 and METHODOLOGY §5 (§7 is correct) | **Disclosure is FALSE** | Claims conservative; is not | **Build** | **High** |
| **D-2** | No realized gains from ordinary drawdown | Disclosed | **Optimistic** | **Build** | Med-High |
| **D-3** | Progressive state schedules → effective flat rate | Disclosed | **Not uniform** | Build, staged | Medium |
| **D-4** | Itemized deductions not modelled | Disclosed | Conservative | Minority case | Low-Med |
| **D-5** | QCD one-time CRT/CGA election | Disclosed | Conservative | **Decline** | Very low |
| **D-6** | IRMAA SSA-44 life-changing-event relief | **Verify first** | Conservative | Build (disclosure) | Low-Med |
| **D-8** | ACA subsidy below 100% FPL: \$0 that reads as computed, and no floor at all in the enhanced regime | Was disclosed in two places only | **Both** — see entry | **Built (v5.32)** | **ADDRESSED / PARTIALLY** |

### Summary at v5.39 — re-pinned 2026-08-18

| # | Item | Status | Direction | Boundary test | Severity |
|---|---|---|---|---|---|
| ~~D-1~~ | OBBBA bonus disclosure | ✅ **CLOSED** — both disclosures fixed, constants Verify-checked | — | — | — |
| ~~D-2~~ | Realized gains from ordinary drawdown | ✅ **CLOSED at v5.36** — engine + both tax engines + render | — | — | — |
| **D-3** | State schedules → flat rate | **SPLIT 2026-08-19; disclosure half CORRECTED DOWN 2026-08-20** — approximation is disclosed, only per-state note detail is uneven | **CONSERVATIVE** (direction corrected) | Note tidy: ride along, no release of its own. Precision: declined/held | Both halves **Low** — **no live high-priority half** |
| **D-4** | Itemized deductions not modelled | open, unchanged | Conservative | Minority case | Low-Med |
| **D-6** | IRMAA SSA-44 relief | ✅ **CLOSED at v5.49** — both surfaces name SSA-44 and work stoppage; the closed eight-event list is stated; `METHODOLOGY.md` corrected in the same release | Conservative | **Done** | — |
| **D-5** | QCD one-time CRT/CGA election | open, unchanged | Conservative | **Decline** | Very low |
| **D-7** | State estate / inheritance tax | ✅ **DISCLOSED at v5.50** — both user surfaces + `METHODOLOGY.md`; objective relabelled; modelling declined | **OPTIMISTIC** (now stated in-app) | Disclosure built, modelling declined | was Med-High |
| **D-10** | Two MAGI figures render under one IRMAA label with no cue they are computed differently | **CLOSED at v6.66 (2026-12-27, D-99): the Roth tab shows the IRMAA tab's own answer and works out no MAGI. The history:** ◑ **DISCLOSURE HALF SHIPPED at v5.52 (2026-08-27). MODELLING HALF SHIPPED IN PART at v5.53 (2026-08-28) — DIVIDENDS LANDED; REALIZED CAPITAL GAINS DID NOT, BY RESOLVED DECISION.** ⚠ **CORRECTED 2026-09-07 (Item A of `SCOPE_HOUSEKEEPING_THREE.md`). This row was stale for twelve releases and wrong in FOUR ways** — it said the modelling half was untouched, said *"dividends and realized capital gains remain absent"* when `_divLadder` had shipped, described the ladder as **five** terms when it is six, and pointed at `SCOPE_FIX_roth_tab_div_capgain.md` as the live route when that document is **SUPERSEDED and was never built**. **Where it stands, re-resolved BY AST against v5.65 `7604fac5dab891bb31905544d11072f8`, not by line number — the lines below have all moved at least once:** Engine C builds MAGI from **seven** terms (`ssTaxable + pen_y + work_y + rmdTax_y + conv_y + div_y + capGain_y`); the Roth ladder builds it from **six** (`pension + spouseBWork + taxableSS + conv_y + rmd_y + _divLadder`). **What is genuinely still open, and no more than this:** (1) **`capGain_y` is absent — and its absence is a RESOLVED DECISION, not an oversight.** `SCOPE_D10_MODELLING_v5_53.md` **D-2 (c)**: gains measured at **$342 across the entire ladder** on the example household and **$0** on both constructed ones, against real plumbing to hoist a series out of a closure. ⚠ **Do not re-open it; a register that re-litigates a settled call is the failure this row's own warning is about.** (2) ~~**the earned-income term is narrower** — `spouseBWork` against Engine C's `work_y`, out of scope by the same release.~~ ⚠ **CORRECTED at v6.23: (2) was false when checked at v6.22.** The ladder's `spouseBWork` is the built-in taper plus every ordinary stream — the same sum as Engine C's `work_y`; they differ only in the year the taper is keyed to (the plan's own retirement year on the ladder, the selected one in Engine C), and at the plan's own retirement year they are identical (`docs/SCOPE_D49_WORK_TAPER_V623.md` §0.3). (1) can only ADD to MAGI, so the residual error runs one way. **The live route is `SCOPE_D10_MODELLING_v5_53.md` (RETIRED, shipped); `SCOPE_FIX_roth_tab_div_capgain.md` is SUPERSEDED — do not build from it.** ⚠ Its status line overstates: it reads *"BUILT AND SHIPPED"* while its title names both terms, and it is annotated in place to say so. **The product call is MADE and must not be re-litigated** — `SCOPE_D10_MAGI_DIVERGENCE_DISCLOSURE.md` (RETIRED) resolved it: disclose now, qualitative in-app, both surfaces. The ladder footnote and Field Manual §13 name the omitted terms and the direction; `METHODOLOGY.md` carries both expressions term by term; `t1` pins BOTH, which nothing did before; and the `IRMAA?` column carries a permanent *† an indication, not a verdict* qualifier. **What remains user-visible: the verdict can still be WRONG for a taxable-heavy household** — disclosed, not fixed. ⚠ `MEASUREMENT_roth_tab_magi_v5_40.md` recorded IRMAA **verdict inversions** in constructed households, so this is not cosmetic. Re-homed 2026-08-26 from the deleted `SCOPE_STRUCTURAL_MAGI_EXTINCTION.md`, where it was that scope's **D4** — *not* this register's D-4 | **Optimistic** — omitting income terms understates MAGI, understates the IRMAA trigger, and flatters the plan | Disclosure is a `src/` change and a version bump; needs its own scope | **Low** — the product call is made and the remaining term is a resolved decision; no open question ranks here |
| **D-9** | Heir income-tax rate on inherited Traditional is an unjustified constant | ✅ **DISCLOSED at v5.51** — both user surfaces + `METHODOLOGY.md`; promoted to a module-level assumption beside `BASE_GROWTH` (deliberately NOT `TAX_CONSTS`); value **unchanged at 0.22 by decision**; pinned by `t1` and by a to-the-dollar arithmetic invariant in `t2` | **OPTIMISTIC** on the estate level (compounds with D-7 in the same figure), conservative on the ranking | Disclosure built; user-settable rate is the real fix, scoped separately | Medium |
| **D-8** | ACA sub-floor \$0 | **PARTIALLY ADDRESSED (v5.32)** — declined toggle not built | **Both** | Built | see entry |
| **D-11** | Three states' 65+ figures are right on one side of a statutory gate the data model cannot hold and wrong on the other (NM, RI, WI) | ◐ **RI's AGI cliff MODELLED at v5.69** (exclusive, TY2025 pair; its IRA exclusion moves to **D-12**) · **RI and WI amounts CORRECTED at v5.59** (20,000 → 50,000; 5,000 → 24,000) and their **67 age floors MODELLED at v5.60** (`exclAge: 67`, per person) — **WI is now exact on this provision**; **NM's income-conditioned exemption was MODELLED at v5.66** (NMSA 1978 § 7-2-5.2, nine bands, per person, conservative direction), leaving RI's AGI cliff and IRA exclusion as the only unmodelled gate | **MIXED for RI only** — NM and WI no longer flip; RI's sign still flips at its remaining gates (stated in its note) | Disclose now; RI's remaining gates need a data-model field | Medium |
| **D-12** | Account type — IRA versus employer plan — and per-person retirement income (Rhode Island's modification excludes every IRA and caps each person at their own income) | **Open — disclosed at v5.69** in RI's note, METHODOLOGY and the Field Manual | **Optimistic** for RI households with IRA money or one spouse holding the pension | **Build** — makes an existing output more correct for a mainstream couple (401(k)-to-IRA rollovers are common) | Med |

**D-3 was ranked top here on 2026-08-18 and that ranking is superseded** (direction corrected 2026-08-19 — see the box at D-3, archived in `docs/MissingFeatures_ARCHIVE_closed_to_v6_20.md`). Its *disclosure* half stays a live Medium; its *precision* half is held and de-prioritised. What follows is the 2026-08-18 reasoning, kept for the record: **with D-1 and D-2 closed, D-3 is the top-ranked open item** — and it is the one simplification here
that is **not reliably conservative**, so it can flatter a plan. That makes it the natural successor
to D-2 for a tool whose identity is deliberate pessimism.

**No fixes were made in the session that produced this document, nor in the 2026-08-18 re-pin.**

---

## D-8 · The ACA floor — the \$0 below 100% FPL, and the enhanced regime that had no floor

**Raised** by the realized-capital-gains scope §7, promoted ahead of it by decision 2026-08-13,
and **built at v5.32**. Two defects sat behind one symptom, and the release closes them unequally.

### D-8a · Enhanced regime applied no floor — **ADDRESSED at v5.32**

`acaApplicablePct` tested the 100%-of-FPL eligibility floor inside its current-law branch only.
The `enhanced` branch returned before reaching it and its table begins `[0, 1.5, 0, 0]`, so any
ratio below 150% FPL yielded an applicable percentage of 0 — the **entire** benchmark premium
paid as subsidy. Measured across the range it held at every ratio down to 0.000. ARPA and the IRA
suspended the 400% cliff; neither touched the §36B(c)(1)(A) floor, so this was wrong on the law
and made the law-scenario toggle do something it does not claim to do (a \$19,200 swing on the
measured case). Fixed: the floor is tested before the regime branch and binds in both. Current-law
behaviour is bit-identical. Pinned by `t22` groups A, B and D, with a negative control.

### D-8b · The sub-floor \$0 reads as a computed result — **PARTIALLY ADDRESSED at v5.32**

Below the floor the app prints \$0 because Medicaid is what governs there and this app does not
model Medicaid. Above the 400% cliff it prints \$0 because that is the statute. The two are
indistinguishable on screen, and the second one inverts comparisons: anything that lifts MAGI back
over the floor appears to buy a whole benchmark premium.

**What v5.32 did:** the engine records which bridge years fall below the floor and at what depth;
the strategy table names them with their FPL percentage, states the subsidy column excludes them,
and warns about the inverted comparison; the ACA panel, the My Data field, the Field Manual and
`METHODOLOGY.md` all say the same thing, moved together.

**What v5.32 did NOT do:** sub-floor years still show \$0, and one dollar of MAGI across the line
still moves the modelled subsidy by nearly a full benchmark premium. The artifact is visible and
excludable; it is not gone. Measured across six reconstructed bridge households, **6 of 24
modelled bridge years fall below the floor**, two of them below 51% of FPL — so this is a routine
sight, not an exception, which is why the flag carries depth rather than only existence.

**Why it stopped there.** Closing the discontinuity means paying out a subsidy where the model
currently pays none — making plans look *better*, deliberately, against this app's conservative
default. In a non-expansion state the true answer below the floor really may be \$0. The option
considered and **declined** was a user-owned toggle ("below 100% FPL assume: no subsidy modelled
(default) / Medicaid-equivalent coverage"), which would keep the default conservative while making
the alternative available. It remains available as its own release if wanted; it needs persisted
state and a migration, which v5.32 deliberately has none of.

### Consequence for D-2, stated so it is not rediscovered

Sequencing the ACA work first was originally justified by the idea that it would unblock the
realized-capital-gains default. **It does not.** Re-running that direction evidence with the floor
artifact held constant both ways needed the declined toggle. So the capital-gains default stays at
0 and **D-2 remains PARTIALLY ADDRESSED** — the capability ships, the default stays conservative.

> ⚠ **STALE as of v5.36 — flagged at the 2026-08-18 re-pin.** The sentence above is the v5.32-era
> position. **v5.36 changed it**: ordinary drawdown now realizes gains by default (Engine D
> L4742–4742), Engine B's `capGains_y` is no longer 0 (L5096), and both tax engines consume the
> schedule. The reasoning in this section — that the ACA work did not unblock the capital-gains
> default, and that closing D-8b's discontinuity needs the declined toggle — **remains correct and
> is still the live position on D-8b.** Only the D-2 consequence is out of date.
That is a coherent outcome, and it is now a decision on the record rather than a discovery at the
next release. What D-8b does give that release is a principled way to identify which households'
apparent improvement is this artifact.

## D-11 · Three states' modelled 65+ figures are correct on one side of a statutory gate and wrong on the other — New Mexico, Rhode Island, Wisconsin — ◐ NARROWED (see the census)

**Opened 2026-09-02 from `docs/AUDIT_STATE_EXCL65_ROUND4.md` §4 and §6 D-A.** ROUND3 §4 established
that `excl65` (a scalar) and `persons65` / per-person ages (a count and a floor) cannot express a
taper, bands, a cliff, a household cap, an income measure excluding Social Security, or an
account-type distinction. ROUND4 supplies the consequence: **wherever the statute puts a gate the
model cannot hold, the model does not merely lose precision — it changes sign across the gate.** That
is a different property from D-3c's (NJ, VA), where applying the exclusion unconditionally flatters
the plan at every income the app models, and it is not served by the same fix, disclosure or release.

| State | The gate the model cannot hold | Model vs statute (ROUND4 §4, both spouses 68, MFJ) |
|---|---|---|
| **NM** | SS exempt only under $150,000 MFJ AGI (hard cliff); the $8K 65+ exemption is zero above $51,000 MFJ, unindexed since 1987 | +$216 conservative below the SS cliff; **−$1,784 optimistic** above it — the two errors mask each other until exactly $150,000 of AGI |
| **RI** | ~~FRA (67) floor~~ **modelled v5.60**; AGI cliff **modelled v5.69, exclusive** (TY2025: $133,750 MFJ / $107,000 single, per ADV 2025-22 — corrected v5.61; RI's own PUB 2026-01 prints $133,500, which the statute's indexing formula does not admit); IRA distributions do not qualify; SS modification carries the same gates | conservative under the cliff with employer-plan money; **optimistic** if the money is an IRA; **optimistic** at or over the cliff. The **65–66 window is closed** — a couple at 66 on $80,000 now pays $5,020 rather than $1,020 |
| **WI** | ~~67 floor~~ **modelled v5.60**, no income test | **None remaining.** The 65–66 window is closed (a couple at 66 on $60,000 now pays $3,180 rather than $636) and the model matched the statute from 67 already — **WI is exact on this provision** |

**What v5.59 did.** Corrected the two *amounts* that were a legislative cycle stale — RI `excl65`
20,000 → **50,000** (P.L. 2024 ch. 117, TY2025+), WI 5,000 → **24,000** (2025 Wis. Act 15) — and
rewrote both notes to name every gate the model does not apply. Direction of the figure move:
conservative toward statute for qualifying households. **What it deliberately did not do** (ROUND4
§6 D-D): set `exclAge` to 67 for either state, model RI's cliff or IRA exclusion, touch New Mexico,
or touch the eight-state `ss: 0.5` blend. A gate change alongside a figure change cannot be
attributed if a downstream figure moves.

**What v5.60 did.** Set `exclAge: 67` on RI and WI — the cheapest gate, already supported by the data
model — and rewrote both notes. No figure moved; direction conservative in every measured cell. It
also widened `t10`'s note-vs-code extinction invariant, which had been blind to both states: its age
range stopped at 64, and RI's wording was invisible to it regardless of range. **This closes (a).**

**What remains.** (a) ~~`exclAge: 67` for RI and WI~~ — **CLOSED at v5.60.** New Mexico still keeps
the implicit 65 default; whether its exemption carries a different floor was not established and
belongs to its own pass. (b)
New Mexico, disclosure-first (D-C): its note is accurate and misleading, its `ss: 0.5` blends across a
0%/100% cliff the note states and the model ignores. (c) RI's cliff and IRA exclusion, and NM's SS
cliff, need a data-model field the engines do not carry — an income-gated exclusion and an
account-type flag — which is the same structural gap as D-3c's taper and should be scoped once, not
per state. Rhode Island's TY2027 removal of the age threshold from its SS modification (HB 7127 Sub
A, Art. 6 § 5) is recorded in ROUND4 §2b and belongs to whichever release models (c).

**Direction, stated for the product's identity:** mixed and sign-changing, which is worse for a
deliberately pessimistic tool than a one-way optimistic error, because it cannot be bounded by a
single caveat. Each of the three notes now states which side of its gate the model is on.

**Coverage.** `t10` §2E pins the RI/WI amounts as boolean identities with hand cases, both notes'
disclosure conditions, and both F-6 memberships; `t31` carries `$50,000 pension/401k exclusion` and
`$24,000 retirement-income exclusion`. v5.60 adds both `exclAge` identities, the 66/66 denial and
mixed-age 68/66 hand cases in each state (the cells that prove the floor is per person), 68/68 cells
unchanged, pre-fix pins on the frozen leg, and two assertions that each note stays **visible** to the
note-vs-code matcher that guards it. Before v5.59 no assertion in the suite named any of the three.
**NM was uncovered until v5.66**, which is what kept its half of D-11 open. It now carries the
largest cell block of the three: `t10` §2E prices EVERY band of both statutory tables to the dollar
(18 cells at the band tops, 14 one dollar past each top), plus the age floor, the per-person unit,
the AGI measure, the wage-spill clamp, an extinction invariant and the scalar-consistency check;
`t34` §A carries the structural table assertions and `t35` D-7a the guarded-set invariant. **NM's
half of D-11 is CLOSED as of v5.66.** Two limitations remain disclosed rather than modelled — the
table is unindexed since 1987, and blind claimants at any age cannot be expressed.

⚠ **D-11 is therefore now about TWO states, not three, and the heading above still says three.**
Left as-is deliberately: renaming a defect ID mid-life breaks every citation of it. The row and this
section state the current position.



## D-13 · How often does any state income threshold actually bind? — re-homed 2026-09-14, UNANSWERED

**This is not a new question. It is an old one rescued from a document that left the pool**, and it is
recorded here because that is the only thing keeping it visible to a session working from the pool.

`SCOPE_INCOME_CONDITIONING.md` retired FULFILLED at v5.69 — all five states (CT, NM, NJ, VA, RI) are
income-conditioned, and all seven of its decisions were resolved. **One item did not close with it.**
Its §2.4 list carried *"Still open — how often any threshold binds"*, and its §6 states the question
in full:

> **How often does each threshold actually bind for the households this app models?**

⚠ **It cannot be measured from the existing fixtures.** `qa/tools/fixture/households.mjs` holds
boundary-clearing variants of **one** shipped example household, so counting them says nothing about
a population — and the engines compute no AGI-like state income at all. The measurement needs a
purpose-built set of households.

### ⚠ Why this entry exists at all — the near-miss, recorded

On 2026-09-14 sixteen retired scopes were removed from the pool to recover space (~348K). The repo
copies remain, so nothing was destroyed. But this question existed **only** inside
`SCOPE_INCOME_CONDITIONING.md`, and a check after the fact found it was **no longer reachable from
the pool at all** — every session works from the pool, so the question had become invisible without
being resolved.

That is the milder form of what happened on 2026-08-26, when `SCOPE_STRUCTURAL_MAGI_EXTINCTION.md`
was deleted after confirming what it BUILT survived — and took an open maintainer decision with it,
recovered from git history and re-homed as **D-10**. §G's rule was written from that incident:
**check for unresolved DECISIONS, not just built outcomes.** The rule held here only because the
check was run afterwards; it was not run before.

**The lesson worth keeping is about sequencing, not about the rule.** The un-pooling and the
re-homing were identified together, but the file list was the actionable half and was acted on first.
Anything that removes a document from the pool should carry its re-homing in the **same** package.

*(Virginia's married-couple taper endpoint, the other open question in that set, survives
independently in `AUDIT_STATE_EXCL65_ROUND3.md` and needed no re-homing.)*

---

# New at v5.73 — standing audit Phase 3 (2026-09-15)

## D-15 · Maine's pension deduction has no age-65 test in law

36 M.R.S. §5122(2)(M-2) limits the deduction by the §72(t) rule (and a 55-or-series rule for employer plans), not by age
65; the model applies Maine's deduction from 65 (the default age floor). Pessimistic for a Maine retiree drawing
retirement income before 65. Disclosed in Maine's note and METHODOLOGY at v5.73. Doing it right needs the 59½ rule per
account, which touches D-12. **Low.**

## D-16 · Filing statuses beyond single and joint

The model files joint, or single after a death. It has no head-of-household status (which several state thresholds and
the federal tables distinguish) and no qualifying-surviving-spouse years (joint brackets for two years after a death, for
a survivor with a dependent child — METHODOLOGY L1077 notes the rule). Married-filing-separately is out of scope by the
product boundary. **Low–medium**: a widow(er) with a dependent is uncommon but not rare in the app's population.

## D-18 · Indexed state figures need a tax-year refresh — ✅ FIXED v5.86 (recurs)

> **FIXED at v5.86** (`docs/SCOPE_D18_STATE_FIGURES.md`): every dollar-bearing state figure carries the tax year it was verified for
> (`years`, 31 figures on 23 rows) and My Data shows it in place of the blanket "Model (2026 approx)". Maine's cap is $49,824
> (TY2026); Louisiana's exemption $12,324 (TY2026); South Carolina's note corrected. Maine's thresholds, Montana and Rhode Island
> stay TY2025 (unpublished for 2026) and say so. **The refresh itself recurs** — next known: Montana's TY2026 subtraction (set by
> 1 November 2026), Rhode Island's TY2026 thresholds (expected November 2026), Maine's TY2026 thresholds, Louisiana's TY2027
> amount (posted each January), Georgia's $70,000 at 65+ from TY2027. Louisiana's larger amount enlarges the household-netting
> approximation recorded under D-12 (its write-up archived in `docs/MissingFeatures_ARCHIVE_closed_to_v6_20.md`). Rates are D-22.

Maine's $48,216 and both phaseout thresholds, and Montana's $5,660, are TY2025 figures, disclosed as such (v5.73 D-2);
both states index them. Several other rows carry dated figures of their own. A small, recurring populate release, akin to
the federal `TAX_CONSTANTS_YEAR` cycle but with no staleness banner of its own. **Low**, recurring.

> **2026-12-07, at the v6.49 build (the 2027 federal figures):** the TY2027 scope's DT-5 (a) would have carried five TY2026 state corrections
> with the federal release — Montana's subtraction, Rhode Island's and Maine's thresholds, and the final Nebraska and Vermont schedules
> (ARCHITECTUREIssues E-31 (b)). **Deferred** (Steve, 2026-12-07: *"Defer them (Recommended)"*): they move to the 2027 state refresh, this
> entry's next release, with the TY2027 figures (Louisiana's amount, Georgia's $70,000). v6.49 is federal only; every state row stays on its
> dated tax year, as before.
>
> **2026-12-23, REFRESHED FOR 2027 at v6.57** (`docs/SCOPE_D18_STATE_REFRESH_2027.md`, DR-1 (b), DR-2 to DR-5 (a); METHODOLOGY, *State income tax for 2027
> (v6.57)*). All 42 jurisdictions with an income tax checked; twenty-five rows moved, five of them to 2026's figures. The five corrections deferred
> above are in it, except Maine's income lines, still TY2025. **What the next refresh starts from:**
> - **Colorado** charges 4.4% to $500,000 and Amendment 87's higher rates above it until the suit (filed 19 November 2026) is decided; then the row
>   takes the outcome. Check for the ruling at every release.
> - **Georgia:** the 2027 rate cut and larger deduction hang on a revenue determination due 1 December 2026, not found on 2026-12-23.
> - **Held at 2026:** Arizona's deduction (inferred from the statute's indexing), California's schedule, Louisiana's deduction, Oregon, Vermont, North
>   Dakota's thresholds, Hawaii's, New York's and Mississippi's deductions, Michigan's cap. **Held at 2025:** Idaho, Utah, Arkansas, Maryland, Ohio,
>   Maine's pension-deduction income lines, California's credit phase-out start, D.C.'s addition at 65.
> - **Virginia** steps down in 2030 as the law stands; a new budget may move the date, as each one has.
> - **Not law, reported as if it were:** Connecticut's Social Security (not in OLR 2026-R-0076) and Alabama's $12,000 (HB 388 died).
> - **How:** edit `qa/t120_state_2027.mjs`'s typed table and calculator, not the older suites, which run on the frozen 2026 rows.

## D-32 · State credits that need a measure the calculator lacks are not taken — opened at v6.03

Found reading D-30 batch 2's sources (`docs/SCOPE_D30_DEDUCTIONS_V603.md` §0.2, DD-8): **Ohio's retirement income credit** (R.C. 5747.055(B): $25 to $200 per
return by the retirement income received "on account of retirement", while modified AGI less exemptions is under $100,000) — the evaluator is given no
retirement-income measure, and whether a Roth conversion counts was not read; **Ohio's joint filing credit** (§5747.05(E): 5 % to 20 % of tax, at most $650,
each spouse needing $500 of qualifying income other than interest, dividends, distributions, rents and gains) — per-person income by type; and **Utah's
retirement credit** (up to $450 each, only for a filer born on or before 31 December 1952) — the calculator has ages, not birth years. Conservative today (more
state tax than the law), disclosed in each note. **Low — small amounts; an argument or two each.**

## D-37 · Two self-employment deductions are not taken — opened at v6.16, DISCLOSED

Filed at the D-36 build (`docs/SCOPE_D36_SELF_EMPLOYMENT_V616.md` §0.4, decisions DC-2 (a) and DC-5 (a)). From v6.16 a self-employed job row pays
self-employment tax, but two deductions that come with it are not taken:
- **Half the self-employment tax (26 U.S.C. §164(f)).** It is taken above the line (§62(a)(1)), so it lowers AGI and every MAGI built on AGI —
  IRMAA, the ACA subsidy, the Social Security worksheet and state AGI. On $60,000 of profit the deduction is $4,238.87, worth about $509–$933
  of federal income tax a year at 12–22%. Taking it in Engines A and B alone would make the Taxes tab's MAGI disagree with the IRMAA and
  Withdrawal tabs' (`t40` asserts they agree), so doing it properly reaches Engines C and D and the Roth tab's ladder too — a wider release.
- **The qualified business income deduction (§199A).** Up to 20% of a sole proprietor's net profit, limited for service businesses above the
  income thresholds; those limits need inputs the app does not have.

Both are **conservative**: income tax runs high for a self-employed household. **Disclosed at v6.16** in the Taxes tab's method note, the Field
Manual's streams entry and METHODOLOGY (*Payroll tax on job income*). **Low–medium.**

## D-39 · The Withdrawal, Taxes, IRMAA and Roth tabs do not see the home-move cash — opened at v6.17 — ✅ CLOSED v6.60

> **CLOSED at v6.60** (`docs/SCOPE_D39_D57.md`; `t123`). The entry as filed:

Filed at the D-38 build (scope DC-4 (a)). Only the Monte Carlo engines read `homeMoveCash`. Engine D's Priority-1 pool (the Withdrawal tab)
starts without it, so a household with a large positive figure draws its retirement accounts sooner there than the Monte Carlo assumes, and a
negative figure (a next home that costs more) is not taken from the pool at all. The tax engines inherit Engine D's draws through the bridge,
so the Taxes and IRMAA tabs follow it; the Roth comparison has no spending model. The direction depends on the sign. Putting the cash into
Engine D's pool moves the schedule, the tax engines' MAGI and IRMAA — its own scope. **Disclosed at v6.17** in My Data's note, the Monte
Carlo tab, the Field Manual and METHODOLOGY (*Cash from a home move*). **Low–medium.**

## D-40 to D-43 · Four fixed figures every plan inherited from the example — filed at v6.18 from the findings note

Measured on 2026-10-17 against v6.17 and written up in `docs/FINDINGS-v6_17-fixed-plan-figures.md` (repo-only; its F-1 to F-4), after
Steve approved measuring `ROTH_TAX_DRAG_Q` and `AUTO_REPLACE_COST`. The §K2 sweep then found none of them registered. Order agreed: D-41
first (v6.18, below), then D-40, then D-42 and D-43 together. Each will have its own scope, with its measurements re-run on the build it
starts from.

- **D-40 · The Monte Carlo's only income tax was a flat $16,000 a year during the Roth ladder — ✅ CLOSED v6.20** (`docs/SCOPE_D40_MC_TAX_V620.md`,
  fulfilled; `qa/t83_mc_tax.mjs`). From v6.20 both engines pay the Taxes tab's tax year by year, at the live conversion slider, QCD and yield,
  grown with each path's inflation; the 30-year figures read lower on every household measured (METHODOLOGY, *The Monte Carlo pays the
  Taxes tab's tax (v6.20)*). As filed: `ROTH_TAX_DRAG_Q = 4000` is subtracted
  every quarter up to the ladder's end in `runMonteCarlo` and `runExtendedMC`, on every plan, whatever it converts; the spending draw carries
  no tax term, and after the ladder nothing is charged (RMDs included). On the example it is close to the Taxes tab's own $215K ($192K);
  for the example's holdings ×1.6 in Georgia the Taxes tab says $368K and 30-year success reads 96.9% against 95.2% with that tax charged.
  **Either direction; medium.** Candidate fix: the Monte Carlo pays the tax the Taxes tab computes, at the plan's conversion setting —
  which is built on Engine D's draws, so it waited for D-41.
- **D-42 · A $40,000 car every 8 years, on every plan — ✅ CLOSED v6.21** (`docs/SCOPE_D42_CAR_V621.md`; `qa/t84_car_rows.mjs`): a car is an expense row; see METHODOLOGY, *Cars are expense rows (v6.21)*. As filed: `AUTO_REPLACE_COST = 40000`, spent in March of retirement years 8, 16 and 24 by
  `runExtendedMC` when auto-replacement is on (the Stress and Dashboard figures, the mortgage what-if). Disclosed in the Field Manual as a
  fixed example schedule. On the example, 30-year success 81.0% with it and 84.8% without. **Conservative; low–medium.** A household that
  enters car purchases in the expense table pays twice. Candidate fix: a My Data field (cost and interval, 0 = none), as v6.17 did for the
  home-move cash.
- **D-43 · The Income tab subtracts the example's $400 car payment — ✅ CLOSED v6.21** (six sites on two tabs, not four; the figure is read from the table). As filed: "Post-car draw" and "Monthly shortfall (car paid off)" are
  `POST_MONTHLY_FULL − 400` (four sites). Display only. **Low.** To be fixed with D-42.

## D-44 · One-time expenses: the Monte Carlo charges them in today's dollars; the Withdrawal tab misses one dated before retirement — opened at v6.18, DISCLOSED — ✅ CLOSED v6.35

> **CLOSED at v6.35 (2026-10-28;** `docs/SCOPE_D62_D65_D44_V635.md`, DE-1 to DE-4 (a); `t98` §C**).** Wider than registered: Backtest and What
> Breaks start from the same holdings and missed the same rows, and the example shows it at the +1 YEAR button. The fix site below was
> wrong — `retireStartBalances` holds no taxable money; the three engines' starting balances are where it belongs. From v6.35 they start
> from today's holdings less the one-time rows dated from the as-of month to the December before retirement (after-tax money first, then
> the buckets pro rata, untaxed — disclosed). The original entry follows.

> **NARROWED v6.20 (2026-10-18).** The Monte Carlo half is closed: both engines grow a one-time row with the run's inflation
> (`docs/SCOPE_D40_MC_TAX_V620.md`; `qa/t83_mc_tax.mjs` C). **Still open:** the Withdrawal tab never sees a one-time row dated before the
> retirement year — fixing it means taking the row out of `retireStartBalances`, which Engines A, B, C and D share (DC-5 (a)).

Filed at the D-41 build. Both Monte Carlo engines subtract `getOneTimeExpenses(dateStr)` uninflated (`runMonteCarlo`, `runExtendedMC`) — when
they charge it at all, see D-45 — while they inflate the monthly rows — optimistic by the inflation to the row's date (a $20,000 row ten years out at 2.7% is charged about $6,100
too little). Engine D starts at retirement from today's balances, so a one-time row dated before the retirement year never reaches the
Withdrawal tab — optimistic for that tab, by the row's amount. **Low.** Not
changed at v6.18: inflating the Monte Carlo's one-time rows moves every Monte Carlo figure and belongs with D-40. **Disclosed at v6.18**: the
Monte Carlo half in the Field Manual's Withdrawal Strategy entry, the Withdrawal-tab half in that tab's note; both in METHODOLOGY (*The
Withdrawal tab spends the expense table year by year*).

## D-47 · The Stress tab's "planned" benchmark ignores withdrawals — opened at v6.19 — ✅ CLOSED v6.21

> **CLOSED v6.21:** the Planned column is `runExtendedMC`'s own planned path at each snapshot, with the guardrails' own bands (`t84` A-7, F). Under BULL-LEANING the old column marked the example's median low in 16 of 31 yearly snapshots, the engine's path in none.


The Stress tab's 30-year guardrail table shows "Lower (80%)", "Planned" and "Upper (120%)" columns computed as `household × 1.04^years` —
the same benchmark `runExtendedMC`'s own comment says was replaced as its guardrail reference because it ignores withdrawals. Display only;
the engines do not read it. **Low.** *Corrected at v6.20:* this said "to be fixed with v6.20", but D-47 was filed after v6.20's scope was
decided and is not in it, so it was not folded in. From v6.20 `runExtendedMC` returns its planned path, so the fix is ready to scope.

## D-48 · My Data's as-of date is the UTC date — opened at v6.19, closed at v6.68

**Closed at v6.68** (`docs/SCOPE_D48_D88_D89.md`, Steve 2026-12-28: *"with all four as recommended"*). The entry as filed:

My Data stamps the plan's as-of date with `new Date().toISOString().slice(0, 10)` — the date in UTC, so a save in the evening in the Americas
on a quarter's last day is dated the next day, in the next quarter. From v6.19 the Monte Carlo counts accumulation from the as-of quarter,
so that save reads about one quarter less accumulation in the 30-year figures. **Low.** Disclosed in METHODOLOGY (*The Monte Carlo's
calendar*).

## D-49 · The built-in part-time work for spouse B — opened at v6.20

Found while scoping D-40 (`docs/SCOPE_D40_MC_TAX_V620.md` §0.1 item 2). `spouseBWorkTaper` gives every plan with no income streams
$20,000, $18,000 and $15,000 of spouse-B wages in retirement years 0–2. Engines A, B, C and D credit and tax it (and the Roth tab's ladder
table); neither Monte Carlo engine credits it. A single plan with no streams is taxed on a spouse B's wages ($20,000 / $18,000 / $15,000 of
`work_y`, $1,530 / $1,377 / $1,148 of payroll tax, measured at the scope); it has no single-household test. METHODOLOGY described it as a
feature. From v6.20 the Monte Carlo pays the Taxes tab's tax, so it pays the tax on these wages without crediting them — conservative by
$14,479 on the example (BASE, $70K): $7,037 directly in 2029–2031 and $7,442 through Engine D's draws later (measured at the v6.20 build).
**Either direction by engine; low–medium.** Kept as it is at v6.20 (DC-7 (a)); the taper is for its own release. Disclosed in the Field
Manual's Monte Carlo entry and METHODOLOGY (*The Monte Carlo pays the Taxes tab's tax (v6.20)*).

> **NARROWED at v6.23** (`docs/SCOPE_D49_WORK_TAPER_V623.md`; Steve: all four decisions as recommended; `t86`). Only the example household —
> a plan that holds the example's holdings, is married and has no income streams — is paid the wages (DC-1 (a)); a single plan gets none,
> the example made single included (DC-3 (a)). A plan saved before v6.23 that loses them is told so on My Data and the Monte Carlo tab until
> Save & Apply writes `workRowsV623` (DC-2 (a)). The wording that named spouse B for every plan is corrected (DC-4 (a)): the Taxes tab's
> line, the Withdrawal tab's Step 1, My Data's note, four Field Manual sentences and METHODOLOGY. **Correction to this entry:** it said the
> wages are "credited and taxed" by Engines A, B, C and D. Only Engine D credits them as cash; Engines A, B and C and the Roth ladder tax them
> (with payroll tax in A and B) and carry them in MAGI, and see Engine D's lower draws through the draw bridge (measured at the scope, §0.5).
> **What remains open is the example's alone:** its wages are built in, not visible rows; the Monte Carlo pays their tax without crediting
> them, and the Income tab, Backtest and What-Breaks do not credit them — conservative, $14,479 on the example (BASE, $70K, measured at
> v6.20). The way to close it is to move the example's wages into visible job rows and delete the taper (the scope's DC-1 (b)), which needs
> a new phase rule for the Income tab (it holds a stream's first-month amount for a whole phase) and a fix for its phone layout
> (UsabilityFlaws **F-20**) — its own release. *(v6.38: the phone layout is fixed — F-20; the phase rule remains.)*

## D-50 · The mortgage what-if speaks to Florida — opened at v6.20 — ✅ CLOSED v6.21

> **CLOSED v6.21:** the sentence states the model's rule; the Roth tab's rules box, which said "Florida — no state income tax" to every plan (found at the D-42 scope, never registered), names the plan's state (`t84` G-3, G-7, H-4).
> **v6.22:** for a new plan that chose no state, "the plan's state" was the example's Florida, read from the example's master prompt it had kept (D-53). D-53 closed at v6.22: such a plan holds no example prompt and the rules box says no state is chosen (`t85` D-3c).


The Monte Carlo tab's mortgage what-if tells every plan "Mortgage interest isn't deductible for you (standard deduction + no FL income
tax)" — the example's state, typed in (`docs/SCOPE_D40_MC_TAX_V620.md` §0.1 item 4). Display only. **Low.** Not fixed at v6.20.

## D-51 · IRMAA is not in the Monte Carlo's tax — opened at v6.20 — ✅ CLOSED v6.31

From v6.20 the Monte Carlo pays the Taxes tab's tax (DC-2 (a)); IRMAA — a Medicare premium surcharge, on the IRMAA tab (Engine C) — is not
in it. $0 on the example and on the example's holdings ×1.6 in Georgia; $21,880 lifetime on the example at a $250,000 slider (BASE,
measured at the v6.20 build). **Optimistic for high-income plans; low–medium.** Candidate fix: add Engine C's surcharge to the schedule
(the scope's DC-2 (c)). Disclosed in the Field Manual's Monte Carlo entry and METHODOLOGY.

**Closed at v6.31** (`docs/SCOPE_D51_AI6_V631.md`; DS-1 to DS-5, all (a)): `mcIncomeTaxSchedule` adds Engine C's `surchargeToday` to the
Taxes tab's row in its premium year (`irmaaYr`); premium years before retirement or after the horizon are not charged; the tail repeats the
last year's total. What Breaks adds Engine A's `totIrmaaToday` (What Breaks had the same gap, found at the scope). Measured at the build: the
example at $250,000, $24,180 in six premium years; 30-year success above $500K under BASE 75.13% → 74.03%, median $1,038K → $983K; the
example as it opens unchanged. Found while closing it, and filed: **D-65** (the first two premium years) and **D-66** (Engines A and C
disagree). `t94` holds it.

## D-52 · My Data keeps a row's years only — opened at v6.21 — ✅ CLOSED v6.24

> **CLOSED at v6.24** (`docs/SCOPE_D52_EXPENSE_MONTHS_V624.md`; Steve: all five decisions as recommended; `t87`). Wider than this entry: the draft autosave and **Export Backup** re-dated too; one unedited save of the example moved 31 of its 35 rows — the current home's costs to December 2029, the next home's from January, so 2029 paid for both homes ($126,280 → $157,720 of table spending) — and Medicare to January 2028; a guided-setup table paid both its living-expense rows through the retirement year. A sibling: the editor's *Before retirement* default ran through December of the retirement year, though the model retires on 1 January. From v6.24 each row shows and keeps its months (an unedited well-formed row is stored as loaded, its dates verbatim; METHODOLOGY lists the normalisations that remain — a one-time row's phase follows its date, the old category name *Future Home Life* is saved as *Retirement Life*, a text amount becomes a number), and the defaults split at the retirement date, from the editor's live retirement year. A plan saved before v6.24 keeps its January–December dates; the editor's footnote says to check them. The original entry follows.


My Data's expense editor shows each row by year (`startYr` / `endYr`, or `oneYr` for a one-time row) and `buildExpenses` writes it back
as `${startYr}-01` to `${endYr}-12` for a monthly row and `${year}-06` for a one-time row. Any row dated by month — the example's, a
spreadsheet import's, a hand-edited backup's, and the *"Replacement car (added by v6.21 …)"* rows v6.21 adds to an older plan — is re-dated
at the next Save & Apply. On the example: the Car Payment (April 2029 to April 2034) becomes January 2029 to December 2034, so eleven more
months of it are spent (three before, eight after) and the "after the payments end" figure moves to January 2035; the golf cart and closing costs (April 2029) and the
added cars (March) move to June. Found at the v6.21 build by `t84` G-11 (the added rows were stored as 2037-06 … 2061-06), where the
one-time half is pinned as a dated `[KNOWN DEFECT]` so a fix flips it. Engine D, Backtest and What Breaks read one-time rows by year, so
those do not move them; the Monte Carlo charges a one-time row in the quarter that contains its month (v6.20), so a January–March row is
charged one quarter later (optimistic) and a July–December row one or two quarters earlier (conservative). A monthly row widened to whole
years is spent for more months (conservative for a cost, optimistic where a row's end is what the plan is waiting for). **Low–medium,
either direction.** Candidate fix: keep each row's stored months when its years are unchanged in the editor, and show the months.
Disclosed in METHODOLOGY's v6.21 section.

## D-53 · A new plan keeps the example's master prompt — opened at v6.21 — ✅ CLOSED v6.22

> **CLOSED at v6.22** (`docs/SCOPE_D53_PROMPT_V622.md`, Steve: all seven decisions as recommended; `t85`). The scope found it wider than this entry: ten facts, not the state alone, and four routes in (Start Fresh, both guided-setup routes, a backup without a prompt, a stored plan without a prompt key), plus a previous plan's own prompt surviving a fresh build. The example's facts are now fields on `DEFAULT_PORTFOLIO`, equal to what the parsers read from the demo prompt; a load without a prompt holds none; storage keeps what memory keeps; My Data shows a placeholder blank and names it, and names any of the example's facts an older plan carries; no state is said plainly. Two siblings closed with it: income a plan never entered was paid the example's $3,300 / $1,300 / $400 a month (now $0, named by the banner), and a backup without an expense table kept the table already held (now refused). The original entry follows.


Start Fresh passes an empty master prompt, which the loader ignores, so the example's prompt stays loaded; the guided wizard does the same
when its state step is skipped. The plan timeline takes the state from My Data's fields when they are set, else from the master prompt's
state line — so a new plan that chooses no state is the example's Florida, at 0% state tax: the engines tax it so, the Taxes tab's footnote
and the Roth tab's rules box say Florida, and Ask AI's context is the example's. Measured at the v6.21 build (Start Fresh's blank plan:
state name "Florida", rate 0, no state code; the wizard with the state skipped: the same). The scope read it and did not run it (its §0);
the build ran it. **Optimistic for a new plan in a state with an income tax that has not chosen it; low–medium** (My Data's state field
fixes it for that plan). Candidate fix: Start Fresh and the wizard clear the master prompt, or the timeline ignores the demo prompt for a
plan that is not the example. It narrows D-50's closure: the Roth tab's line now says what the Taxes tab says, which for such a plan is
Florida.

## D-54 · The guided wizard ends its living-expense row in 2079 — opened at v6.21 — ✅ CLOSED v6.24 for new wizard plans

> **CLOSED at v6.24 for plans the wizard builds from then on** (with D-52; DC-3 (a)): the post row runs to the plan's horizon — the later spouse's plan-to year — and the two rows split at the 1 January retirement date, not June/July. Plans it built earlier keep the 2079 end (disclosed in the Field Manual and the editor's footnote).


The wizard writes the household's retirement living expenses as one monthly row ending `2079-12`. A plan whose horizon (the later spouse's
plan-to year) is after 2079 spends nothing from 2080 — measured at the v6.21 review on a couple born 1975 and 1977 planning to 100 and 105:
$78,000 in 2079, $0 in 2080. **Optimistic, for few plans; low.** From v6.21 the D-43 figure ("after the payments end") treats a table that
spends nothing afterwards as having no such figure, so it is not shown as $0. Candidate fix: end the row at the plan's horizon.

## D-55 · Ask AI's ground rules reach only the example — opened at v6.22 — ✅ CLOSED v6.26

> **CLOSED at v6.26** (`docs/SCOPE_D55_AI_GROUND_RULES_V626.md`; Steve: all six decisions as recommended; `t89`). Wider than this entry: every plan but the unsaved example sent no ground rules, the example included once saved. A fixed header now goes first with every question on every route and is stored nowhere; the demo briefing is unchanged and overridden by it. The original entry follows.


The demo prompt's *Section 1 — System Role & Ground Rules* (among them *"Educational Only: Describe and analyze — do NOT recommend target
asset allocations or specific securities to buy, sell, or trim"*) heads the example's Ask AI system prompt. A plan saved from My Data sends
`genAIContext()` — a plan summary with no rules — and the live context, whose one guard is the asset-mix line's *"descriptive — do not
recommend allocation changes"*. Through v6.21 a plan begun with Start Fresh or the guided setup carried Section 1 by accident (D-53); from
v6.22 it ends where My Data plans already were. **Not a figure; the app's "never advice" posture on its Ask AI surface.** Candidate fix:
send a short fixed ground-rules header for every plan, ahead of its summary — a wording decision, so it needs its own scope. Found at the
v6.22 scope (DC-4).

## D-56 · Example-valued defaults that remain — opened at v6.22

After D-53, four defaults still carry the example household's values for a plan that has none of its own: the as-of date `2026-04-18`
(`_asOfToYM`, when a plan has no `asOf`); Spouse B's Social Security claim age 63 (the timeline's `ssB_age … || 63`, and the loader's inserted Spouse B block); the 2029 retirement
placeholder (shared with the timeline's other placeholders, disclosed by My Data from v6.22); and the Roth tab's *"Roth 401K 5-year rule:
satisfied / Roth IRA 5-year clock: started (example)"*, shown to every plan. **Low; either direction** (an earlier claim age lowers the
benefit and lengthens the years it is paid). Found by the v6.22 scope's independent review.

*Widened at v6.45* (`docs/SCOPE_D76_LADDER_SEED_V645.md` §0.4, DJ-6 (b)). The same class on the Social Security tab, **measured reachable**: `spouseBFRAest` falls back to a typed **$1,944** a month when a married plan's spouse-B table has no age-67 figure — which happens whenever spouse B has no benefit of her own (the loader gives a missing spouse B `tableByAge: {}`; the guided setup with B's benefit at $0 builds an all-zero table, and `0 || 1944` fires). Rendered on the example with no spouse-B benefit: *"EST. FRA: $1,944/mo"*, which drives B's claiming-age table, and the *"SPOUSAL BENEFIT NOT MODELED"* warning does not show (A's half-FRA, $1,650, is below $1,944) — on exactly the household that warning is for. Display only (the engines pay the plan's own figure). Recorded first in UsabilityFlaws' F-29 entry as unmeasured. **Next:** its own scope. `t109` A-3 lists the fallback by name with this reason.

*Narrowed at v6.46* (`docs/SCOPE_D56_SS_FRA_ESTIMATE_V646.md`, DK-1 (a), DK-2 (a)). **The $1,944 is fixed.** The tab read a spouse's benefit at 67 at seven sites with four fallbacks; the scope's review found the invented figure reached further than the measurement above — her card ($1,458 at 63), the combined income ($5,158 where the engines pay $3,700), the shortfall card ($2,462 a month where the plan's figures give $3,920), the draw table and the survivor figures. From v6.46 one helper, `ssFraOf`: the table's age-67 figure, else the planned amount carried back to 67 from the tab's own claim age, else $0; a spouse with none shows $0, a sentence saying so, and the warning; three divisions guarded (spouse A with no benefit printed NaN). `t110` (both legs), controls `qa/tools/controls_v646_ss_fra.py`; census rows `ss_fra_source` and `spousal_warning` (`t29` B-40, B-41, C-d56). D-56's other members — the as-of date placeholder, spouse B's claim-age 63 placeholder, the 2029 retirement placeholder, the Roth tab's 5-year-clock line and the Grade tab's literals — stand.

*Narrowed at v6.51* (`docs/SCOPE_F37_D56_D79.md`, DN-3 (a); Steve 2026-11-16, *"As recommended"*). **The 5-year lines are fixed.** The Roth tab's rules box told every plan *"Roth 401K 5-year rule: satisfied"* and *"Roth IRA 5-year clock: started (example)"*; the model keeps no five-year clock. One line replaces them: *"Roth 5-year rules: not modelled — every Roth withdrawal is treated as qualified (no tax, no penalty)"*, as METHODOLOGY has said. `t114` A-3, B-2 (both legs); control K3. The as-of date, spouse B's claim-age-63 and 2029 placeholders, and the Grade tab's fixed grades remain.

*Widened at v6.27* (`docs/SCOPE_F22_GRADE_FINDINGS_V627.md` §0.3 C and §4, DG-2 (a)). The Grade tab's **LTC / Tail Risk (C+), Tax Efficiency
(B+) and Diversification (B+)** are literals — the same for every plan, 20 of its 78 weight points — and **Guardrail Readiness** counts only
rows labelled exactly "golf" and "Amazon" (`/^golf$/i`, `/^amazon$/i`), so a plan without them grades B- (the cut it is measured
against is always above $0; the example's own golf row, "Golf (monthly)", does not match, and its $400 Amazon row leaves it at B- too). Together they cap every plan's overall grade at **B+** (277.5 / 78). From v6.27
the tab labels all four and states the ceiling; computing them — or dropping the literals from the weighting, which would raise many plans'
grades — is open. `t90` A-6 makes a literal grade without `fixed: true` fail.

## D-57 · Backtest and What-Breaks credit no income stream — opened at v6.23 — ✅ CLOSED v6.60

> **CLOSED at v6.60** (`docs/SCOPE_D39_D57.md`; `t123`). The entry as filed:

Found while measuring D-49 (`docs/SCOPE_D49_WORK_TAPER_V623.md` §0.4). Backtest's guaranteed income is Social Security plus the pension;
What-Breaks reads the same two (`annualSSGuar`, `annualPenGuar`) and no stream. A plan's rental, job or annuity income therefore never
lowers either tab's draws, while What-Breaks' tax — Engine A's current strategy's lifetime tax, averaged per year (from v6.36 the Monte
Carlo's schedule, averaged, D-66) — does include those streams' tax. METHODOLOGY's streams paragraph listed What-Breaks among the engines streams flow through until v6.23 (corrected then). **Low;
conservative** (the draws are higher than the plan's own income would leave them). Candidate fix: credit `streamsAnnualAt` in both tabs'
yearly income, as Engine D does — a modelling change to two tabs, so it needs its own scope. Disclosed in the Field Manual (§13) and
METHODOLOGY from v6.23.

**A related figure, noted at v6.28** (`docs/SCOPE_F23_F24_DIRECTIVES_V628.md` §0.3, found by its review; filed as UsabilityFlaws F-25).
The Income tab's gap card, and the Grade tab's Income Floor drag until v6.27, figure the portfolio draw before spouse A's Social Security
as months × (expenses − spouse B's Social Security − the pension). Both subtract spouse B's benefit for the whole gap, even when B claims
after A (the `couple` fixture: B in 2034-06, A's gap 2031-01 to 2032-06), and only the Income tab's subtracts streams. v6.28 removed the
Grade tab's dollar figure (DF-2 (a)); the Income tab's stands. Fixing it changes a displayed figure, so it belongs with this item's scope.
**Fixed at v6.29** (`docs/SCOPE_F25_MODEL_CLAIMS_V629.md`, DF-2 (a)): the Income tab subtracts spouse B's benefit from B's claim month on, as
Engine D and the Monte Carlo pay it (streams are still taken at the retirement month). `t92` C-1 holds it to a month loop on a couple whose B
claims after A's gap; `boundaries.mjs` gained `ss_claim_after_gap`, ON for the example (its B claims at the gap's start).

**Widened at v6.29** (the F-25 scope, §0.4 item 5): Backtest and What-Breaks credit no home-move cash either — the cash a home move adds
or takes at retirement reaches every Monte Carlo figure and no deterministic tab. Both tabs now say they count Social Security and the
pension only (the Field Manual's What Breaks and Backtest entries, the Exit Plan's first phase).

## D-58 · An unedited Save & Apply rewrites spouse A's pre-tax contribution — opened at v6.24 — ✅ CLOSED v6.34

> **CLOSED at v6.34** (`docs/SCOPE_D58_CONTRIB_SAVE_V634.md`; Steve: all four decisions as recommended; `t97`). **Narrower than this entry.** My Data has written the paycheck breakdown since the first commit, so a plan saved or exported through it was never affected; the plans that were are the example and a backup written outside My Data. Wider in one way: the draft and **Export Backup** wrote the $0 too, with no save. And the form had always shown $0 for spouse A on such a plan while every engine accrued the stored figure. From v6.34 My Data shows and keeps the stored figure until the paycheck row is edited (a typed 0 clears it; the pay frequency counts as an edit); where a breakdown disagrees with the stored figure the form gives both. While the stored figure is in use the 402(g) check counts A's Roth and the bonus deferral but no paycheck deferral, and says so; a saved all-zero paycheck row beside a stored figure opens blank. No notice for plans saved earlier (DC-3 (c)): the form showed $0 before any save. The original entry follows.


Found at the D-52 scope (`docs/SCOPE_D52_EXPENSE_MONTHS_V624.md` §0.2, by comparing the example's stored portfolio after one unedited save
with the one it loaded). `buildPortfolio` takes spouse A's pre-tax contribution (`contribPreTaxA`) from the per-paycheck rollup; a plan that
holds only a monthly total, as the example does ($2,500 a month), has no per-paycheck figures and stores **$0** at the first save, so every
figure built on accumulation falls (the conservative direction). METHODOLOGY's contribution-accrual section has disclosed this since v5.10
(*"a plan holding only a monthly total and no per-paycheck detail shows $0 in that rollup"*). The same save moves the as-of date to today,
which is intended (D-48 records its UTC date). **Low–medium; conservative.** Candidate fix: keep a stored monthly figure when the per-paycheck
fields are blank — it touches the accrual readout and the bonus machinery, so it needs its own scope.

## D-59 · The leave dialog's "Save & Apply, then leave" saved nothing — filed and closed at v6.24

Found at the v6.24 build, when `t87` A-9 drove the unsaved-edits dialog's **SAVE & APPLY, THEN LEAVE** for the first time — nothing in the
suite had pressed it (`t4`'s GUARD checks press **DISCARD & LEAVE**). The button ran `setActiveTab(t)` and then, 40 ms later,
`MYDATA_SAVE()`. Switching tabs unmounts the editor, and the editor's cleanup sets `MYDATA_SAVE` to null, so the call found nothing and the
button saved nothing. It had done so since the dialog was added at v5.9.2. Confirmed in Chromium on the live v6.23 page: the tab's own
Save & Apply stored an edited label, and the dialog's button stored nothing. The dashboard went on showing the old plan, and the edit was
gone on return. The edit could be recovered only from the recovery banner, and only if the draft autosave had landed (2 s after the last
keystroke). **Medium; the button's label promises a save that did not happen** (no confirmation appeared — the save's notice never ran). Fixed at v6.24: the handler saves at once, not in a timer,
and first sets the remembered tab to the target. A save remounts the app on that tab, and the first fix, without that step, saved and then
landed back on My Data; a Chromium check of the built page caught it before release. Pinned by `t87` A-9 (the save), A-9b (the landing, as jsdom sees it) and A-9d (the handler's order, by AST — jsdom cannot see the
wrong-tab landing, which a browser shows) on both legs, and by controls C15 and C17 of `qa/tools/controls_v624_months.py`. *Residual, recorded at the build review:* the leave path drops the draft
before the save commits, so if the save were rejected (a storage error) the edits would be gone with the editor already closed; the tab's
own Save keeps the form open. The editor's own output is not rejected by the loader, so this is not reachable in practice.

## D-60 · The tax engines mix dollar units — opened at v6.29, CLOSED v6.30

Found at the F-25 scope (`docs/SCOPE_F25_MODEL_CLAIMS_V629.md` §0.4 item 1), measured by its review and reproduced. Engine B indexes brackets,
the standard deduction and the LTCG and AMT figures 2%/yr from the as-of year, takes RMDs off a balance growing at a nominal 4.5%, and holds
Social Security, the pension and income streams flat in today's dollars; it also deflates the draws it takes from Engine D. Engines A and C
share the shape. The result depends on the reading: as each year's own dollars (which *"indexed 2%/yr"* invites) the Taxes tab runs low —
$212,552 against a units-consistent $283,375 at a $0 slider, $213,670 against $254,334 at $70,000; as today's dollars it runs high. The Monte
Carlo and What Breaks treat it as today's dollars and grow it again, charging $62,400 and $38,358 more than the nominal benchmark; a
units-consistent schedule raises 30-year success from 94.83% to 95.67% ($0) and 95.15% to 95.73% ($70,000). Two inflation clocks also differ
(Engine D from the retirement year; Engine B and the Monte Carlo from the as-of year). **Medium; direction depends on the reading; the success
rates are very slightly pessimistic.** Candidate fix: one dollar frame in Engines A, B and C **and** the Monte Carlo's and What Breaks'
re-inflation, in one scope stating which inflation clock it uses — fixing the engines alone would double the Social Security tax in the
Monte Carlo. It moves the Taxes tab's total up and the success rates slightly up. Disclosed from v6.29.

**Corrected at the v6.30 scope (§0.6).** The benchmark above grew only Engine B's Social Security. With every unit fixed, at the same 2%
index and clock: the units-consistent schedule is $310,477 ($0) and $286,507 ($70,000), so the shipped rows read as each year's dollars ran
low by $97,925 and $72,837, and as today's dollars high by $16,878 and $891; at $70,000 the Monte Carlo's charge was not measurably
pessimistic (95.43% → 95.40%). The prediction that the fix moves the Taxes tab's total up held only for each year's dollars; in today's
dollars it moved down on the example.

**Closed at v6.30** (`docs/SCOPE_D60_DOLLAR_UNITS_V630.md`, all nine decisions as recommended). One clock from the as-of year in every engine;
each year in its own dollars; today's holdings carried to retirement at inflation with cost basis nominal and the contribution accrual at face value; the bracket family indexed at the
plan's inflation less 0.25 point (C-CPI-U, §1(f)(3)), IRMAA tiers and the poverty line at the plan's inflation (CPI-U), the wage base at the
plan's inflation (the law uses wages — slightly optimistic, disclosed), unindexed and state figures fixed, surcharges grown to the premium year;
year rows in each year's dollars and every total also in today's; the Monte Carlo and What Breaks handed each year's tax in today's dollars.
Measured at the build: the example at $70,000 under BULL-LEANING, $213,670 → $201,181 in today's dollars ($272,791 in each year's), 30-year
success 95.43% → 95.60%; the Ohio couple $161,018 → $175,551 and 79.33% → 78.23%. (The scope's prototype carried the contribution accrual to
retirement too, against DU-7 (a); the build review found it in the first build, and it was fixed before release — scope §7.) Pinned by `t93` (both legs) and `qa/tools/controls_v630_dollar_units.py`.

## D-61 · QCD eligibility after a death — opened at v6.29

Found at the F-25 scope (§0.4 item 2), read by two readers and the review; not measured. Engine C sets the QCD cap's persons from
`_singleI`, which is false in a married plan's widowed years, so both spouses count for the whole horizon (`_qcdPersonsI`); Engine B, in
widowed years, gates the QCD on `Math.max(ageA, ageB) >= 71`, so the deceased's age can qualify a younger survivor (the C-3 shape).
**Low; optimistic, and only for a plan with a QCD set.** Disclosed on the Taxes tab's QCD line from v6.29 (*"survivor years are
approximated"*). Candidate fix: the survivor's own age and one person in widowed years, in both engines — a model change, its own release.

**Closed at v6.32** (`docs/SCOPE_F26_D61_V632.md`, DF-7 (a)). From the year of the first projected death both engines count one person, the
survivor, on the survivor's own age, with one cap (the death year too — conservative: a QCD the deceased made before dying is not counted).
Measured at the scope and re-measured at the build: no change on the example (QCD $0 as it opens; survivor 78 at the first death); on four test
households with a survivor under 71, lifetime tax in today's dollars rose by $8,054 to $26,252 — every change upward. The Taxes tab's
*"survivor years are approximated"* is replaced by the rule; METHODOLOGY *QCDs after a death (v6.32)*. Tests: `t95` §A (nine households, both
engines against a head-count made in the suite, the two engines equal every year, pre-death years and single plans v6.31's to the cent); the
boundary census row `qcd_survivor` (`t29` B-26, C-d61-1).

## D-62 · STAY UNDER IRMAA can cross the cliff it targets — opened at v6.29 — ✅ CLOSED v6.35

> **CLOSED at v6.35 (2026-10-28;** `docs/SCOPE_D62_D65_D44_V635.md`, DI-1 (a), DI-2 (a); `t98` §A**).** Two causes, not one: the sale's gain,
> and rounding a solve that landed exactly on the threshold (every crossing with the tax withheld was under $1). Not optimistic: the
> surcharge it caused was always charged. The candidate fix below ("as the ACA strategy does") cycles on single-filer ACA bridge years, so
> the solve is a bisection on the ACA strategy's shared estimate, $500 under the cliff, with the estimate's ACA-premium contraction given
> the engine's own four subsidy evaluations (found at the build: three missed by up to $14 near the ACA cliff, enough to flip the subsidy).
> The original entry follows.

Found at the F-25 scope (§0.4 item 3), confirmed by two readers. `irmaaCap` solves the conversion against the threshold less the year's
other MAGI before the funding sale; the sale's realized gain is then added to the lookback MAGI. A plan that pays conversion tax from a
taxable account with embedded gains can therefore land over the first cliff. The ACA strategy allows for its own sale. **Low.** Disclosed on
the Roth tab from v6.29. Candidate fix: solve with the sale's gain included (as the ACA strategy does).

## D-63 · The Dashboard's crash card compares unlike runs — opened at v6.29

The card sets `stress.sequence.success` (15 years from today, mortality off, poor returns forced into the first three retirement years) beside
`stress.base30.success` (30 years, mortality on). The difference is partly horizon and mortality, not the crash. Reworded at v6.29 (the card and the Field
Manual) to say so. **Low; display.** Candidate fix: run the sequence stress on the base run's horizon and settings — a change to the stress set.

## D-64 · Engine D's balances miss the contribution accrual its Traditional share counts — opened at v6.30 — ✅ CLOSED v6.43

Found at the D-60 scope (`docs/SCOPE_D60_DOLLAR_UNITS_V630.md` §0.7), measured there (`m15`, `m17`) and kept out of D-60's build. Engine D's
buckets start at `bucketActuals[k] × total401k` — today's holdings. The planned-contribution accrual (METHODOLOGY *Contribution accrual
(v5.10)*, which lists the Withdrawal schedule among the engines it seeds) reaches only `retireStartBalances`, from which Engine D takes
`tradFrac = posTrad / _t401kInit` and the RMD. On the example, contributions as set against zeroed: Traditional at retirement $1,398,600
against $1,296,000 (the $102,600 accrual); Engine D's first and last rows the same in both; lifetime RMDs $499,644 against $471,672. The
two shares then exceed 100% — Traditional 0.858 + Roth 0.210 = 1.068 on the example; 1.064 + 0.210 = 1.274 on a plan retiring twelve years
out, whose Traditional share alone passes 1. What Breaks starts from `PORTFOLIO.household`, which also omits the accrual. *(Figures are the
scope's, on v6.29; v6.30 carries today's balances to retirement at inflation, which this item does not change.)* **Low–medium.** The
balance half is conservative (less money than the plan will hold); what a share above 100% does to each draw's tax split is not established.
Candidate fix: seed Engine D's buckets (and What Breaks) from `retireStartBalances`, as the RMD already is — a model change, its own scope.

**Closed at v6.43** (`docs/SCOPE_D64_D70_V643.md`; DD-1 to DD-9 all (a), Steve 2026-11-03: *"all recommended"*). Wider than registered: Backtest started from today's household too; the shares passed 1.6 on a plan with small holdings beside its contributions; and the *Holdings, by sleeve* card printed today's holdings plus the contributions, uncarried, which matched nothing else on the tab. The contributions now join Engine D's buckets at face value after the carry (the v5.10 rule), placed by the contribution mix, and the shares are re-taken over the new total; What Breaks and Backtest start from today's household plus them in today's dollars, through one helper. On the example (BASE) the buckets open at $1,500,000 × 1.0844728 + $102,600 = $1,729,309, the shares 0.802459 / 0.197541; What Breaks and Backtest start from $1,741,608 where they started from $1,647,000. Because Engine D's draws feed every tax engine, the Taxes, IRMAA and Roth tabs and the Monte Carlo move a little (MC parity `mc`, `extMC`, `stress` differ by design). **Owned at the build:** the first v6.43 build ran the step only when Engine D opened with a contribution, so a plan already retired whose spouse still contributed kept v6.42's shares (1.16 with spouse B at $2,000 a month to 2036); found by the build review and fixed before shipping. Left open: D-71 (the tax engines' later-B contributions), D-74 (the remainder of a very large pre-retirement row). `t107`.

## D-65 · The first two premium years after retirement carry no surcharge — opened at v6.31 — ✅ CLOSED v6.35

> **CLOSED at v6.35 (2026-10-28;** `docs/SCOPE_D62_D65_D44_V635.md`, DW-1 to DW-5; `t98` §B**).** The candidate fix below, as written: an
> optional My Data figure (`workMagi`, today's dollars, one figure for both years; a past year taken as entered), charged in full in the two
> premium years in Engines A and C, the Monte Carlo and What Breaks, with the SSA-44 path stated. Blank charges nothing, as before, and a
> one-line flag shows when the salaries My Data holds are above the first tier. The original entry follows.

Found at the D-51 scope (`docs/SCOPE_D51_AI6_V631.md` §0.4). Medicare sets a year's premium from the MAGI of two years before, so the first
two premium years after retirement are priced off the last two working years. No engine projects working-year income: Engine C's loop and
Engine A's lookback (`magiHist`) both start at the retirement year, so those two years carry no surcharge on the IRMAA tab, in the Monte
Carlo or in What Breaks. Through v6.30 the IRMAA tab said these years *"err high"* because the model charges every surcharge in full — false
for the years it does not project; corrected at v6.31, and the IRMAA and Monte Carlo tabs, the Field Manual and METHODOLOGY say so.
**Low–medium; optimistic for a household whose working income was above a tier.** Form SSA-44 lets a new retiree ask SSA to reassess them
(work stoppage is one of eight qualifying events; a Roth conversion is not). Candidate fix: an optional *last two years' MAGI* input on My
Data, charged in the two premium years (with the SSA-44 path stated) — a new input, its own scope.

## D-66 · Engines A and C disagree on IRMAA — opened at v6.31 — ✅ CLOSED v6.36

Found at the D-51 build (`t94` §D). What Breaks reads Engine A's lifetime IRMAA (DS-3 (a)); the Monte Carlo reads Engine C's surcharges. The
two engines project income their own ways, so on some households they charge different surcharges. Measured at the build (lifetime, today's
dollars): equal on the example at $70,000 ($0) and at $250,000 ($24,180); the example made single, under BASE, Engine A $10,930 against
Engine C's $12,080; New York with every balance ×3, under BASE, Engine A $50,270 against Engine C's $32,340 inside the horizon ($41,580 with
two premium years after it); the example at a $0 slider under BULL-LEANING, Engine A $8,050 against Engine C's $0. It reaches What Breaks by
its yearly average — about $720 a year at most on these households. **Low; the direction varies.** Not investigated to the year at this
build (Engine A publishes no per-year IRMAA). Candidate fix: one IRMAA projection both read, or Engine A's surcharges published by year so
the gap can be located — an architecture change, its own scope.

**Closed at v6.36** (`docs/SCOPE_D66_WHATBREAKS_TAX.md`; DB-1 to DB-5 as recommended, Steve 2026-10-28). Wider than registered: the same
cause made What Breaks' *income tax* high too, by more than its IRMAA — on the example at the defaults (BASE) $2,480 a year of tax with no IRMAA
difference; on New York ×3 $6,915 a year in all. Across 102 fixture cases What Breaks' figure was above the Monte Carlo's in 100 and below
in 2. One household the entry did not list also disagreed: the example at $0 under BASE, Engine A $5,750 of IRMAA against Engine C's $0.
The cause, located at the scope with a scratch copy of Engine A: it taxes the spending draw without draining it, its dividend base is a pool
that is never spent, and it ends each spouse's conversions at that spouse's own year — with the first two replaced, its IRMAA equals Engine
C's on every registered household and on 99 of the 102 fixture cases, the other three being the ladder end. From v6.36 What Breaks calls
`whatBreaksAnnualTax`, which averages the Monte Carlo's own schedule at the Monte Carlo's four inputs; the two stress views charge one
projection. Engines A–D are untouched. Mostly optimistic: on the example under BASE the estimate falls $10,528 → $8,048 a year and the
spending headroom rises 1.20× → 1.25×. METHODOLOGY *What Breaks pays the Monte Carlo's tax (v6.36)*. Tests: `t100` (the source by AST; the
extinction invariant on 138 cases, against Engines B and C summed independently; Engine A and the schedule bit-identical to v6.35; the
rendered estimate, copy and four answers; the Field Manual). Engine A's own differences are filed as **D-68**.

## D-67 · The engines indexed the published tables from the plan's as-of year — filed and closed at v6.33

Found at the 2027 tax-figure refresh's scope (`docs/SCOPE_TY2027_REFRESH_V633_V634.md` §0.3), measured there and reviewed. The published
figures belong to a year — Rev. Proc. 2025-32's are *for taxable years beginning in 2026*, CMS's IRMAA tiers and surcharges are for the 2026
premium year, SSA's wage base for 2026 — but every engine indexed them from the **plan's as-of year**: `inflateTaxConst(base, yr, asOfYr)`,
`seniorExtraFor`, `irmaaThresholdFor`, `irmaaTierFor` and `inflateWageBase` at 18 calls, and the surcharge grown with the dollar clock at
three sites. For a plan dated 2026 the two bases are one number, so no fixture could see it (every one is dated 2026); a plan dated 2027 —
every plan, from 1 January — priced each year with one year of indexing missing. **Low–Med; on the example dated 2027, lifetime tax about
$4,100 high (today's dollars, $70,000 conversions) and, at $250,000, IRMAA $600 low.**

**Closed at v6.33** (DT-1 to DT-8 as recommended, DT-2 revised at the build). Each table is keyed by its year (`FED_TABLES`, `IRMAA_TABLES`,
`WAGE_BASE_TABLES`, the ACA table by coverage year); the five helpers lost their base-year parameter and index from the table held for the
year they are given; one helper grows a surcharge from its table's year. A year before every held table deflates from the oldest — the
scope's DT-2 (a) had said *"as it stands, no deflation"*, on premises the build review found false (an already-retired plan dated 2026 has
rows before 2026, and v6.32 deflated them); Steve, 2026-10-27: *"Deflate before 2026"*. Nothing moves for a plan dated 2026, retired or not.
METHODOLOGY *The tables index from their own year (v6.33)*. Tests: `t96` (the source by AST; the extinction invariant — one household dated
2025 to 2028, every published figure the same in Engines A, B and C and `projectBracketsAt`; the Roth tab's rendered threshold; bit-identity
for plans dated 2026; the statute oracle); the boundary census row `asof_table_year` (`t29` B-28, C-table-1).

## D-68 · Engine A projects income its own way — filed at v6.36 — ✅ CLOSED v6.61

> **CLOSED at v6.61** (`docs/SCOPE_D68_ROTH_SPENDING.md`; `t124`). ⚠ *"Mostly conservative"* below is true of the tax and false of the estate. The entry as filed:

Found at the D-66 scope (`docs/SCOPE_D66_WHATBREAKS_TAX.md` §0.2) and measured there with a scratch copy of Engine A whose three switches
each replace one of its treatments with Engine C's. Engine A — the Roth tab's strategy engine — differs from Engines B and C in three ways:
1. **It taxes the spending draw from Traditional but never drains it.** Disclosed since v5.84 (METHODOLOGY, *The Taxes tab and the
   drawdown*, item 4; the Field Manual's Roth entry, *"which a later release addresses"*); it was follow-up D-7b in
   `FlawsToFix-v5_73-Phase2.md` and is carried here. On the example at $70,000 its Traditional balance at the start of 2039 is $1,443,115
   against Engine C's $991,330, and the 2039 RMD $49,327 against $33,853.
2. **Its dividend base is its own taxable pool,** which pays the conversion tax, then receives every gross RMD and is never spent: $0 of
   dividend from 2031, once the pool has been emptied paying the conversion tax, and $19,110 by 2053 on the example, against Engine C's $455–$871. Not disclosed before v6.36.
3. **It ends each spouse's conversions at that spouse's own ladder year** (`ladderEndA`, `ladderEndB`); Engine C uses the household's
   `_ladderEnd`. On the fixture `rmd73` at $250,000, Engine A converts in 2029–31 and 2038–40, Engine C in 2029–34. Which is right is part
   of the question. Not disclosed before v6.36.

With 1 and 2 replaced, Engine A's IRMAA equals Engine C's on 99 of 102 fixture cases (the other three are 3). Its income tax lands within
$389 of Engine B on the example at $70,000, but −$18,541 to +$6,638 lifetime across the fixtures — not fully decomposed. **Low–Med, mostly
conservative:** Engine A's lifetime tax and IRMAA are above the Taxes and IRMAA tabs' on 100 of 102 fixture cases. From v6.36 only the Roth
tab reads Engine A (What Breaks reads the Monte Carlo's schedule, D-66). A fix changes every strategy's figures; v5.84 found that draining one
shared draw series from every strategy moved the solver's winner, so the scope must measure the ranking, not only the levels. Disclosed on
the Roth tab from v6.36: the comparator's description said it used *"same tax engine as the Taxes tab"*, which this item contradicts; it now
says the rules are the Taxes tab's, the income projection its own, and that its lifetime tax and IRMAA run above those tabs' on most plans.

## D-69 · Ask AI was not told what accounts the plan holds — filed and closed at v6.39

Reported by the maintainer from his own plan (2026-10-30): asked whether to keep contributing to his HSA, Ask AI answered *"Your plan as entered
doesn't mention an HSA at all"*. The model was right about what it had been sent. Measured on v6.38 (`docs/SCOPE_D69_AI_CONTEXT_V639.md` §0): a
plan with a $40,000 HSA and $650 a month sent the word "HSA" zero times — the balance folded into *"$140,000 other"*, the contribution not sent —
and no Traditional or Roth balance by person; the example sent its HSA (in its sample briefing) until its first Save & Apply, and none after.
A parser census found that the plan description (`genAIContext`) and the live context (`aiSystemPrompt`) read three account totals and one
contribution field between them; of the fields My Data saves, the Other accounts' types and owners, the holdings' Traditional/Roth split and plan
type, seven contribution fields, the salaries, the pension's owner, the ACA bridge and the taxable gain share never reached the request.

**Closed at v6.39** (DA-1 to DA-6 as recommended, Steve 2026-10-30; the build review's six fixes, Steve: *"Fix 1–6, file the RMD one"*). The
live context, rebuilt from the saved plan on every question, carries an Accounts block — each spouse's Traditional (by plan type) and Roth, each
Other-account type by owner, never by name, a holding with no Traditional/Roth split as the taxable money the engines take it to be — and a
Contributions line (each person's pre-tax and Roth, the HSA until spouse A retires, the bonus), with the salaries, the pension's owner, the ACA
bridge (a household size left at 0 named as the model's automatic 1 or 2) and the gain share where set. *"401(k) contribs"* and *"401k subtotal"*
are gone. The ground rules now say: when something needed was not sent, say so and ask — do not conclude the plan lacks it. The five lists that
say what is sent (the landing, My Data, the Field Manual §09 and §10, METHODOLOGY §11) name the new facts. No computed figure moved. `t103`
(both legs); the census row `ai_account_types` (`t29` B-34, C-d69-1). **What is still not sent** (scope §5): the expense table's rows, the plan
events, the app's own comparisons, and anything the app does not collect (HDHP coverage among them) — the reworded rule is what keeps the model
from reading those absences as facts about the plan.

## D-70 · A single plan's money stored under spouse B gets no RMD — filed at v6.39

Found by the v6.39 build review, reading the source. On a single plan `retireStartBalances` still splits holdings and Other accounts by stored
owner ("B or else A"), so a row stored as spouse B's lands in `tradInitB`/`rothInitB`; every engine computes spouse B's RMD only when the plan is
not single (Engines A, B and C), so that money is never required out. Reachable from My Data: a married plan with spouse-B rows switched to
Single keeps `owner: "B"` at Save & Apply (the holdings dropdown hides the option; `buildPortfolio` keeps the field). **Low; optimistic**
(smaller RMDs and tax than the law requires on that money); not measured on a household. Ask AI's v6.39 text reports the money as the one
person's. Candidate fix: treat every row of a single plan as spouse A's where the engines read owners, or reassign at Save & Apply — a modelling
change, its own scope.

**Closed at v6.43** (DD-3 (a)). Measured at the scope on the example made single with its rows left under B: spouse B's Traditional $206,000 ($199,000 RMD-bearing) and Roth $115,000 counted as B's; lifetime RMDs on the Withdrawal tab $262,395 against $305,824 with every owner A. From v6.43 `retireStartBalances` — the only engine-side reader of a row's owner — counts every row of a single plan as spouse A's; nothing stored changes. The two plans now agree on every figure probed. `t107` §D; boundary-census row `single_b_owned`.

## D-71 to D-74 · filed at v6.43

Three found at the D-64/D-70 scope and filed under DD-9 (a), and one found by the build review. Each is a row in the census table above, which carries the whole entry.

## D-77 · closed at v6.47

`docs/SCOPE_D77_SPOUSAL_BENEFIT_V647.md` (DL-1 to DL-7 (a), Steve 2026-11-05; DL-5 revised by Steve the same day — the IRS had published its 2027 figures but CMS and the §402(g) limit had not, so this went first as v6.47). Every projection pays the top-up: both Monte Carlo engines (planned path and runs, from its month), Engines A, B and D and the Roth ladder (from its month), Engine C and Backtest (whole years from its year), What Breaks' guaranteed income; the Social Security tab and every figure that sums Social Security count it. The twin-plan invariant (`t111` §C) holds every projection bit-identical between a spouse with no benefit and a top-up of $X and the same plan with an own benefit of $X from the same month. A benefit entered as $0 is taken as no record of one's own (DL-7 (a)), and My Data and the tab say so; the loader's placeholder pays nothing. The row above carries the record.

## D-77 · filed at v6.46

`docs/SCOPE_D56_SS_FRA_ESTIMATE_V646.md` §4, DK-3 (a) (Steve 2026-11-05). The scope that fixed D-56's $1,944 found that the spousal benefit itself — the reason the tab's *"SPOUSAL BENEFIT NOT MODELED"* warning exists — is in no register: METHODOLOGY discloses it, the tab warns of it for spouse B, and no engine pays it. The row above carries the record. Not modeled at v6.46 by decision (DK-3 (a)); the warning's one-sidedness is UsabilityFlaws F-36.

## D-76 · widened and closed at v6.45

`docs/SCOPE_D76_LADDER_SEED_V645.md` (DJ-1 to DJ-6 as recommended, Steve 2026-11-04). **D-76 was half of the defect.** Filed at v6.44 as the Roth column's phantom $356,813, its scope found the same fallback two lines above it for Traditional money — $1,340,645, worse, because every figure in the ladder follows the Traditional balance. Its scope's review then found that the note the fix adds could not be keyed to the start balance (spouse B's later contributions convert from a $0 start; an annuity-only plan converts nothing from a non-zero one), and the build review that an older spouse past their own conversion window converts nothing either; the note reads the ladder's result and names all three. The row above carries the record.

## D-71 to D-73 · closed at v6.44; D-75 · filed at v6.44

`docs/SCOPE_D71_D72_D73_V644.md` (DE-1 to DE-6 all (a), Steve 2026-11-03). **D-71 was not what it was registered as:** filed with its direction
unmeasured, it is mixed once Engine D's half is counted. The tax engines alone overstated tax on every plan measured ($74–$5,271 lifetime),
because they let a later spouse's contributions grow before they were made; but Engine D, What Breaks and Backtest left those contributions
out altogether, and that larger gap (the Withdrawal tab up to $178,000 low in today's dollars at its end) was the conservative one. The fix
adds them in the year made everywhere, so Engine D's added money is drawn and taxed and lifetime tax rises on 2 of the 20 plans. The scope's
first draft measured only the tax engines' half; the independent review found it (scope §6). **D-72** was registered without a direction:
the income side ran conservative, the tax side optimistic. **D-75** is the wages the scope's §4 records (closed at v6.74). Each item's row above carries its
entry.

