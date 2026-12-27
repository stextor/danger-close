# SCOPE — a Roth amount for each year, and an income limit for the marketplace years

| | |
|---|---|
| Status | **RETIRED — FULFILLED AT v6.62 AND v6.65** (2026-12-26). EB-1 to EB-6 (a) (Steve, 2026-12-25: *"build release 1 with all six as recommended"*). Release 1 shipped at v6.62 (2026-12-25; the build record is §9), Release 2 at v6.65 (2026-12-26; §10) |
| Items | **D-92** (one conversion amount for every year, never saved; closed at v6.62), **D-93** (a lost premium credit is charged in one place only; Medium, optimistic; closed at v6.65), **D-94** (the income limit; closed at v6.65) |
| Written against | v6.61, source `e0256cd8e652173e956b9778dbd16deb`, built `057ff60e1269944ff5d63a9140e954ea`, repo `9240534` |
| Date | 2026-12-25 |
| Releases | Two. **Release 1:** Roth amounts by year. **Release 2:** the credit charged everywhere, and the income limit |
| Kind | Release 1 changes **no figure** until someone types an amount. Release 2 **lowers** the Monte Carlo figures of plans that lose a premium credit |

## §1 · What is wrong

**D-92 · one amount for every year, and the app forgets it.** The slider converts the same dollars in every year from retirement until the year before the later spouse's required withdrawals begin.
Checked on the live v6.61 page:

- A plan cannot convert nothing for two years and then start, or raise the amount as the years go by.
- The slider moves in steps of $5,000. Asking it for $36,000 gives $35,000.
- It is never saved. After **Save & Apply**, and after a reload, it is back at $70,000. A backup does not hold it.

**D-93 · losing the marketplace credit costs nothing outside the Roth comparison.** A household that retires before 65 can lose its whole premium credit when its income goes over the line (four times the
poverty guideline, under current law). My Data asks for the expense rows *"as what you actually pay"*, which is the price after the credit. Two things follow:

- The Monte Carlo, the Stress tab and What Breaks keep that lower price even in years when the plan's own income has lost the credit. That is **optimistic**. My Data does say the premium field feeds
  only the Roth tab. It does not say the other tabs then read too well.
- The Roth comparison charges only what **converting** loses. If the plan's ordinary withdrawals are already over the line, it charges nothing to any strategy.

**D-94 · converting nothing may not be enough.** The app draws Traditional and Roth money in proportion. That alone puts many households over the line. In 74 test cases (the suite's households, each given a premium), **46 are over the
line in at least one of those years with $0 converted**. Nothing in the app lets the user say "draw from Roth in those years instead".

## §2 · Release 1 — an amount for each year

- The slider is replaced by **one box per conversion year**, in that year's dollars, as the slider's amount is now. Above them is one box, **"Set every year to"**.
- The amounts belong to the **plan**. They are saved as they are typed, reopened with the plan, carried in backups and removed by Clear All Data. If the example has not been saved, they last for the session.
- A plan saved before this release opens at $70,000 every year, so **no figure moves**.
- A year with no box, such as the one the −1 YEAR button adds, uses the "every year" amount.
- The comparison's *YOUR SLIDER* row becomes *YOUR AMOUNTS*. The 25-cell grid still tests level amounts and bracket fills, and shows where yours would rank.
- Each year's box is capped, as now, at the Traditional money there is. If a year converts less than was typed, the table says so.

**Why this is safe to do first.** The amount enters a year's sums in six places. A trial copy that reads a table of years in the engines' five gave results identical to v6.61 in **132 of 132** runs (22
households, two scenarios, three amounts; Engines A to D and the Monte Carlo's tax) when every year held the same amount. The sixth, the Roth tab's own ladder, is in the page and was not in the trial.

## §3 · Release 2 — the credit, and the limit

**One rule for the credit.** The comparison point is the credit the plan would get with no conversions. If the plan is over the line even then, it is the credit at the limit. Each marketplace year is charged the
difference. The Roth comparison and the Monte Carlo read the same rule. Each applies it to its own projection of income, so they can still differ a little, as their tax figures do now.

**Where it is charged.** It joins the yearly tax the Monte Carlo already pays, beside IRMAA, so the Stress tab and What Breaks get it too. The Withdrawal tab and Backtest charge no tax and no IRMAA today.
They will not charge this either, and will say so.

**The income limit.** A switch beside the premium field in My Data: *"Keep income under the marketplace line"*, with a cushion.

1. The year's withdrawals are worked out as now. **If they stay under the limit, nothing changes.**
2. If not, only the pre-tax dollars above the limit are replaced: first with after-tax money still there, then with Roth.
3. The year's planned conversion counts toward the limit, as do pension, wages, **all** Social Security, dividends and gains.
4. If the limit cannot be met, the year is drawn as usual and the page names it. Coming close earns nothing under current law, so giving up Roth money for it would be waste.
5. It acts only in years when someone is retired, under 65 and a premium is entered. It has no line to hold when the "enhanced credits" setting is on, and says so.

**On the page:** a short table of the marketplace years: counted income, the line, the room left, the credit, and *held / over / cannot be held*.

**Also corrected.** A spouse under 65 who retires later is counted on the marketplace from the plan's retirement year, while still at work. On v6.61, a spouse born in 1968 who works to 2031 is counted in 2029 and 2030 too. Release 2 counts each spouse from their own retirement year.

## §4 · Measured (trial copy, BULL-LEANING)

**What the uncharged credit is worth.** 10,000 paths, the same random draws in every column. Each cell is the share of paths that have not run out 30 years from today, and the median balance in that year's dollars. Credit lost is in today's dollars.

| Household | Conversions | Now | Credit charged | Charged, with the limit | Credit lost |
|---|---|---|---|---|---|
| The example as shipped | $70,000 a year | 99.1% · $2.09M | 99.0% · $2.07M | same | $5,700 |
| The example, $3,200 premium, no home-move cash | $70,000 a year | 98.5% · $1.73M | 98.4% · $1.66M | same | $24,100 |
| Same | $0 in 2029–30, then $70,000 | 98.5% · $1.75M | 98.5% · $1.71M | 98.5% · $1.75M | $12,000 → $0 |
| **Both retire at 61 and 59**, $3,200, no home-move cash | $70,000 a year | **92.0%** · $0.96M | **77.4%** · $0.46M | 87.2% · $0.76M | $162,500 → $65,800 |
| Same | $0 for six years, then $70,000 | 91.9% · $0.99M | 89.8% · $0.89M | **92.0%** · $0.99M | $32,300 → $0 |

The long marketplace gap is where this matters. Today the app shows that couple 92% whether or not they lose $162,500 of credits.

**Does the limit work?** All 46 of the 46 cases that were over the line with $0 converted come under it in every marketplace year.

**What it costs.** Roth money. For the 61-and-59 couple with $0 converted, the Withdrawal tab's Roth money at the end of the marketplace years falls from $357,000 to $334,000. The Roth comparison's estate for that row is the same with and without it ($796,000).

**Found while measuring.** Selling more after-tax money in place of pre-tax adds its own gain to counted income, by about $1,600 in one test case. The build must solve the two together, not one after the other.

**Boundary check (§K1).** The example cannot show D-94 as shipped: its $130,000 of home-move cash pays for the first years, so it is already under the line with $0 converted. The tests need the households above.

## §5 · Sites (by parser)

| Site | Release | Change |
|---|---|---|
| The six places the amount enters a year: Engine C, Engine B, Engine D (two), the Roth tab's ladder, Engine A's fixed policy | 1 | read one helper, `convFor(amounts, year)`; a plain number still works |
| `rothAmount`: 66 mentions, 22 in the engines and the tax schedule, 44 in the page | 1 | the page's hold the table; calls into the engines are unchanged |
| Readers under other names: `taxRoth` (3) and `currentConv` (7) | 1 | carry the table; Ask AI and the Income card describe it |
| Wording: 34 text pieces about the conversion slider, the Field Manual's (24 mentions of a slider, some of them other sliders), METHODOLOGY's | 1 | "your amounts"; one helper describes a level or a varying plan |
| The conversion reminder on the Events tab | 1 | names each year's own amount; no reminder in a $0 year |
| Loader, `buildPortfolio`, save, backup, Clear All Data | 1 | the new plan field, checked as other typed numbers are |
| `mcIncomeTaxSchedule` | 2 | adds the lost credit beside IRMAA |
| Engine D's spending step and Engine A's | 2 | the limit; Engines B and C follow Engine D's draws, as now |
| `runRothStrategies`' starting credit, `acaHeads`; `buildPortfolio`'s `acaBridge`, which would drop a new field | 2 | the shared rule; each spouse from their own retirement; keep the switch and cushion |

**Registers swept (§K2).** D-56: the $70,000 opening amount is one more example figure; it stays, so that no plan moves. D-75 (a later-retiring spouse's wages) and D-91 (income above spending) are untouched. F-38's field text changes under EB-6.

## §6 · Tests

**Release 1 — `t125`.** A flat table is bit-identical to v6.61's number in every engine. **EXTINCTION:** an amount typed for one year changes nothing in any earlier year; every engine converts the same amount in the same
year; no engine reads the amount except through the helper. Hand-worked years. Saving, reloading, backup, wipe, an old plan, damaged entries. The rendered tabs and their wording, and the boxes at phone widths. Six suites move the
slider on the page (`t24`, `t76`, `t83`, `t109`, `t112`, `t124`) and will use the "every year" box. The 68 test files that pass a plain number to the engines stay as they are.

**Release 2 — `t126`.** Hand-worked years to the dollar. **EXTINCTION:** a year an engine marks *held* is never over the line in that engine, and Engines B and C agree with D; the limit never touches a year that was already under, or one off the marketplace; given the same income,
the comparison and the Monte Carlo charge the same credit. No premium entered: bit-identical to Release 1.

## §7 · Decisions (Steve, 2026-12-25: EB-1 to EB-6 (a), each as recommended)

**EB-1 · How are the amounts entered?**
(a) **Recommended.** A box for each year, plus "Set every year to". The slider goes. Exact dollars, and still one entry for anyone who wants a single number.
(b) A slider for each year. Twelve sliders on the example, in steps, and hard to use on a phone.
(c) Keep the slider and let single years be overridden. Smallest change, but two controls for one thing.

**EB-2 · A button to copy a strategy's amounts into your years?**
(a) **Recommended.** Each row of the comparison gets *"Copy to my years"*, so *Fill 12%* can be the starting point instead of a dozen hand-typed guesses. It copies figures and recommends nothing.
(b) Leave it out for now.

**EB-3 · Which release goes first?**
(a) **Recommended.** Roth by year, then the credit and the limit. Charging the credit first would lower people's results before they had any way to stop converting in those years.
(b) The credit first, because it is the optimistic error.

**EB-4 · Charge the lost credit outside the Roth comparison?**
(a) **Recommended.** Yes: in the Monte Carlo, the Stress tab and What Breaks. It lowers those figures for plans that lose the credit, which is the correct direction.
(b) Show the loss on the page, but do not charge it.

**EB-5 · Is the income limit on or off to begin with?**
(a) **Recommended.** Off. When a plan is over the line, the page says so and points to the switch. No plan's withdrawals change without the user asking.
(b) On for every plan with a premium entered.

**EB-6 · What should the marketplace premium in the expense table mean?**
(a) **Recommended.** What it means now, the price after the credit. Release 2 also shows the model's own credit per month beside the field, so the user can check the row. A plan that holds the full price would be charged twice,
so the field will say that plainly.
(b) Let the user choose "after the credit" or "full price", and have the app work out the net. More flexible, with one more setting that can be wrong.

**Settled unless you say otherwise:** the amounts are saved with the plan; plans from before Release 1 open at $70,000; the cushion is a box that starts at $2,500 in today's dollars; a year that cannot be held is drawn as usual.

## §8 · Out of scope

- A yearly income-line view for all years. It would come next, and would reuse Release 2's counted income.
- A TIPS ladder tab and a tax-lot planner.
- Converting after the last ladder year, and month-by-month tracking of actual income.
- Medicaid, cost-sharing help, state exchanges' own rules, and the premium table after 2027.
- Conversions ending at each spouse's own year in the comparison and at the later spouse's year elsewhere (EA-3, decided 2026-12-25). The yearly boxes make it easier to see, so the table will note which years are one spouse's only.

## §9 · Build record — Release 1, v6.62 (2026-12-25)

**9.1 Built as decided (EB-1 to EB-3), with three differences from §2 and §5.**
- *When an amount is saved.* §2 said as it is typed. It applies, and is saved, when Enter is pressed or the box is left. Applying each keystroke of "36000" would have run the Monte Carlo at $3, $36, $360 and $3,600, and stored each.
- *An Undo was added.* "Set every year to" and "Copy to my years" replace a dozen typed amounts, in the saved plan too, with one click. The amounts from before can be put back until My Data is saved or the page is reloaded.
- *The Events reminder still appears in a $0 year.* §2 and §5 said it would not. It raises no alarm; it is listed as "tracking" and names the next year with an amount, so the list does not look as if it had lost an item.

**9.2 Found while building: a copied strategy does not keep its promise on the other tabs.** The comparison solves its years in its own projection of income, and each other tab has its own. On 20 households, copying STAY UNDER IRMAA leaves 101 of 234 conversion
years over the first line on the IRMAA tab. Beside the boxes, after a copy, the tab now says so (`t125` C-5, F-19). Release 2's limit is worked out on the plan's own withdrawals, so it does not share this for the marketplace line.

**9.3 No figure moved.** One amount in every year equals v6.61's figure to the bit in every engine, on every test household. On the example, every number on every tab but Docs, My Data and Skins is v6.61's (`t125` B-1, F-33).

**9.4 Found by the build review and fixed here.** It used the page with a real mouse and keyboard, which no suite did.
- A second try in the same box typed into the middle of the old amount: `36000` over $500 was read as $50,036,000 and stored as the most a box took, $10,000,000. A click now selects the amount, and an entry that is not an amount, or is over the most, changes nothing and is said.
- Two copies in a row could be undone only to the first copy, so the typed amounts were gone. Now they come back.
- A My Data draft restored after the sample had been loaded took the sample's Roth amounts.
- The page did not say what a year without a box converts. A copy made while such a year was hidden also set it to $0; it now fills only the years shown.
- Two windows could put one plan's amounts into another, or write over an amount the other had set, and a refused save still read "saved". Nothing is now written over a stored plan that has changed since the page last read it, and the tab says so.
- A plan with no conversion years was told by the Events tab that its years are set to $0. Passed years were not marked on a plan already retired.

**9.5 Filed, not built, both older than this release.** **D-95 (High):** the first key typed on My Data after opening the tab is lost. **D-96:** Save & Apply says "saved" when the browser refused to store the plan.

## §10 · Build record — Release 2, v6.65 (2026-12-26)

**10.1 Built as decided (EB-4 (a), EB-5 (a), EB-6 (a)).** §3's rule, limit, page and correction are as written there. Settled while building:
- *The limit is never nearer the line than $5*, which is more than the engines' rounding, and never under the poverty guideline, below which there is no credit to keep.
- *A strategy that sizes its own conversion.* STAY UNDER IRMAA and the bracket fills size a year's conversion after the draw is settled. Where one goes over the line anyway, that year is run again, drawn as usual: §3's step 4, applied to the comparison.
- *The gain on the sale.* After-tax money sold in place of pre-tax money brings its own gain, so the two are solved together. Where that gain leaves the year over, Roth takes the sale's place.
- *A year is never credited with a gain* in the Monte Carlo. The expense table holds the price after the credit, so a plan whose income falls keeps that price.
- *The suite is `t128`.* §6 called it `t126`; two small releases took that name and the next.

**10.2 The measurements of §4 are the release's.** Success 30 years from today, BULL-LEANING, 10,000 paths on the same draws: the example 99.1% to 99.0%; the example with a $3,200 premium and no home-move cash 98.5% to 98.4%; retiring at 61 and 59, 92.0% to 77.4%, and 87.2% with the limit.
Of 74 cases, 46 are over the line with nothing converted, and all 46 come under it with the limit on.

**10.3 What did not move.** With no premium entered, Engines A, B, C and D and the Monte Carlo's schedule are v6.64's to the bit. With one, and the limit off, every draw, tax and surcharge is too, and the schedule differs only by the credit (`t128` B-1, B-2). The three engines never mark a year *held* that is over
the line in any of them (D-2).

**10.4 The example's own answers move a little.** What Breaks' yearly tax goes from $7,981 to $8,134 under BASE without the home-move cash, which moves its shock answer one step, $0.70M to $0.65M (`t100` C-8). In the Roth grid at spending half as high again, 23 of 25 cells run out where 18 did (`t124` D-4): that plan is over the
line with nothing converted, so each is charged about $2,000 more.

**10.5 Not built, as §8 said:** the yearly income-line view. It can read this release's counted income.
