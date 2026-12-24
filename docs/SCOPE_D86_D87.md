# SCOPE — expense dates the app cannot match, and a plan with no holdings (D-86, D-87)

> ☑ **RETIRED — FULFILLED AT v6.59 (2026-12-24).** Built as decided (DX-1 (a), DX-2 (a), DX-3 (b)); §7 is the build record. Kept in the repo as the record of the decisions.

| Field | Value |
|---|---|
| Findings | MissingFeatures **D-86** and **D-87**, both filed at v6.58 |
| Measured against | v6.58 — source `a35022cf51855a6caa609bf8e5dc5f9f`, repo `399a451` |
| Kind | The loader (both), My Data's previews (D-86), copy on the tabs that show an asset mix (D-87). No engine's arithmetic changes. METHODOLOGY section |
| Status | **RETIRED — FULFILLED AT v6.59** (2026-12-24). DX-1 (a), DX-2 (a), DX-3 **(b)** (Steve, 2026-12-24). The entry's design is §5a, the build record §7 |
| Target | v6.59 |

## §1 · Premises, checked on v6.58 (parser, the engines, the rendered app)

### D-86 · a one-time expense whose date is not exactly year-month is never charged — holds, and is wider than filed

- `getOneTimeExpenses` (L89) matches the text `YYYY-MM`. My Data's year box is free-typed (L15557) and `buildExpenses` stores what `Number()` makes of it (L14836), so
  2032.5 becomes `"2032.5-06"`.
- **Confirmed in the rendered app:** 2032.5 typed on the example's first one-time row and saved is stored as `"2032.5-04"`; the row reopens showing **2032**, and nothing is said.
- **Wider:** the same happens to `"2032-6"`, `"2032"` and `"32-06"`. My Data shows the first two as 2032 with a month (v6.24 made it read them), so the screen and the
  engines disagree. A year typed as 32 is stored as `"32-06"`.
- **Monthly rows** compare dates as text. A start of 2032.5 or `"2032-4"` begins in January 2033; `"32-04"` never begins; an end of `"2040"` drops 2040 altogether.
- **Direction: optimistic, silent.** Every one of these leaves spending out. The one exception found is an end month with one digit (`"2040-9"`), which pays to December.

### D-87 · a plan with no holdings — holds, and is larger than filed

Such a plan has two separate faults:

1. **Its money is put in the wrong place.** The loader repairs a missing retirement total by setting it to the whole household (L5063–5069). That was meant for old plans that
   stored no list of accounts. The Withdrawal tab then takes the Other-accounts money as household less that total: $0. (This is ARCHITECTUREIssues **E-30 (d)**, recorded
   at v6.08 as not examined.)
2. **It has no asset mix (new).** The mix comes from the holdings, so all four shares are 0, and every projection that multiplies by it earns **nothing**: both Monte Carlo
   runs, What Breaks and Backtest. The filing said What Breaks reads such a plan correctly. Its starting money is right; its returns are zero.

- **Confirmed in the rendered app** with $1,500,000 in one IRA, saved from My Data: the Withdrawal tab says "Starting balance: $0K" and prints **"NaN%"** for the average
  withdrawal rate; the Trajectory tab says "There's no portfolio to project yet".
- A plan with one $0 holdings row has the second fault only.
- **Direction: pessimistic**, badly. Who meets it: someone whose savings are all in accounts they entered under Other accounts.

## §2 · Measured (v6.58; the example household)

**D-86**, change in the Withdrawal plan's ending balance (base, $70,000 conversion; $2,067,608 without the row):

| Row | Stored date | Change |
|---|---|---|
| $100,000 once | 2032-06 | −$268,845 |
| | 2032.5-06 · 2032-6 · 2032 · 32-06 | **$0** |
| $2,000 a month | 2032-04 to 2040-12 | −$525,617 |
| | 2032.5-04 to 2040-12 | −$479,050 |
| | 2032 to 2040 | −$485,316 |
| | 32-04 to 2040-12 | **$0** |

**D-87**, the example's spending and income with $1,500,000 under Other accounts, no holdings, no contributions:

| | v6.58 | Prototype (DX-2 (a)) |
|---|---|---|
| Withdrawal tab opens at (2029's dollars) | $0 | $1,626,709 |
| Withdrawal plan | runs out in 2029 | lasts, $1,419,016 at the end |
| 30-year Monte Carlo, share ending above $500,000 (8,000 paths, taxable account) | 32.6% | 81.7% |
| — runs out | 20.3% | 4.4% |
| — median ending balance | $307,017 | $1,181,106 |

The Withdrawal figures match a twin plan with one $0 holdings row to the dollar, for Traditional, taxable and Roth money, with and without contributions.

**What mix to assume matters** (same plan, same paths): 60% stocks / 40% bonds 81.7%; 60 / 30 / 10 cash 84.7%; all stocks 73.1%; all cash 97.5%.

## §3 · What would change

| Site | Change |
|---|---|
| `applyLoadedDataUnchecked` (expenses) | every row's start and end made `YYYY-MM` when the plan loads; each changed date that moves a figure is listed in My Data's notice |
| `applyLoadedDataUnchecked` (L5063–5069) | with no holdings list, the retirement total is the household **less the Other accounts**; an old plan with neither list keeps the whole household, as now |
| `applyLoadedDataUnchecked` (L5072) | when all four shares are 0 and the plan holds money, the assumed mix, marked as assumed |
| My Data (`buildExpenses`, its monthly previews) | previews read the whole year before a save, as v6.58 did for the retirement year |
| Trajectory (L9131) | "no portfolio" only when the plan holds no money |
| The tabs that show or use the mix (Monte Carlo, Backtest, What Breaks, the allocation strip, Grade, the checks list, Ask AI) | say the mix is assumed. The strip's dollars (L8592) fall back to the household when the retirement total is 0, so that line needs the same care |
| Copy | a Field Manual §13 note, METHODOLOGY's section; D-87's row corrected (its claim about What Breaks) |

**Not moved:** every plan with holdings and ordinary dates, bit for bit. The example is one.

## §4 · Tests

New suite `t122`, both legs; the v6.58 leg pins the defects.
- **D-86:** each odd date against its plain twin, once and monthly, every engine equal; **EXTINCTION** — after any load, every expense date is a real year and month; My Data typed
  with 2032.5 and 32; an ordinary date is never rewritten or announced.
- **D-87:** no-holdings plans against $0-row twins for each account type; the Withdrawal tab's opening equals What Breaks'; the mix's shares always sum to 1 when a plan holds
  money; no tab prints NaN; an old plan with no account lists unchanged; the plan with holdings bit-identical.
- Controls, `qa/tools/controls_v659_*.py`; the full suite from the packaged copies.

## §5 · Decisions (Steve, 2026-12-24: DX-1 (a), DX-2 (a), DX-3 (b))

**DX-1 · An expense date the engines cannot match (D-86)…**
- **(a) becomes what My Data already shows for it, and the notice says so (recommended).** 2032.5 is 2032; `2032-6` is June 2032; a one-time row with a year and no month is June; a
  monthly row with no month runs January to December. A year that is not four digits (32) cannot be read: the row is kept, and the notice says it is **not being charged**.
- (b) only fix fractional years. Smaller, but the other forms stay silently uncharged. They come mostly from backups edited by hand.

**DX-2 · The mix for a plan with no holdings (D-87)…**
- **(a) 60% stocks, 40% bonds, labelled as assumed (recommended).** It is what the Withdrawal tab already assumes for Other-accounts money, so the tabs would agree. Under this app's
  cautious outlook it scores lower than a mix with cash, so it is not the flattering choice.
- (b) all cash. Sounds cautious, but in this app it gives the best score of all (97.5%).
- (c) keep the zero return and only warn. The Monte Carlo and What Breaks stay badly wrong for these plans.

**DX-3 · Should My Data let people set that mix themselves?**
- **(a) Not now (recommended).** An IRA can be entered as a holding instead, which carries its own mix; the notice can say so. A brokerage account cannot. A new field touches storage and backups and deserves its own scope if anyone asks.
- (b) yes, add a stock/bond/cash entry in this release. Larger, and it delays the fix.

## §5a · DX-3 (b): the entry's design (written before the build)

- **Where.** My Data, inside the Other accounts card, and only while no holding has a balance and Other accounts have some. Three boxes: Stocks %, Bonds %, Cash %.
- **Blank means the assumed 60/40**, which the boxes show as placeholders. What is typed is read in proportion (3 and 2 is 60% and 40%); a line says the mix that will be used.
- **Stored** as one optional field, `noHoldingsMix`, written only when something is typed. An older plan lacks it and an older version ignores it. A figure in a backup
  that is not a number of zero or more is read as 0 and My Data says so. If a holding later gets a balance, the entry is kept but not read.
- **Read** by the loader, which sets the plan's shares and a flag, `_mixFrom` ("assumed", "entered" or absent), worked out again at every load.
- **DX-4 · the Withdrawal tab follows a typed mix too.** It has always grown Other-accounts money at 60/40 whatever the plan says. If it kept doing so, a typed mix would move
  three tabs and not the fourth. A typed 60/40 gives the blank result to the bit. *(Taken as part of DX-3 (b); reported to Steve with the release.)*
- **Unchanged:** a plan with any holding balance never reads the entry. An old plan with no holdings list but shares of its own keeps them.
- **Said on screen:** under the asset strip, on Backtest, What Breaks, the plan notes, My Data's totals line and to Ask AI: whose mix it is.

## §6 · Out of scope

- A plan with **some** holdings still applies their mix to the whole household in the Monte Carlo, What Breaks and Backtest, as today.
- D-88's other typed years. An income stream starting 2030.5 still starts in 2031 (the cautious side).
- A one-time row with a blank year is saved at the retirement year, as now.

## §7 · Build record

**7.1 Built as decided**, with DX-4 of §5a (an entered mix moves the Withdrawal tab too). New contributions with no holding to land in follow the mix there as well.

**7.2 Corrected.** §1 called a one-digit end month the one exception that paid too long; a fractional end year ("2036.5-06") did too. §3 and §5a name What Breaks among the
tabs whose own copy mentions the mix; it has none. The sentence is on the Stress tab, and the line under the asset strip shows on every tab.

**7.3 Found by the build review and fixed here.** Whether an unreadable start was charged depended on how its text sorted: "32-04" never, "202-04" from the first month, with
the new notice saying "NOT being charged" for both. Such a start is now stored behind "? ", which sorts after every date, so the notice is true. A monthly row with
**no** start begins this year, as My Data would save it. The notice says what a save does. Grade and the Monte Carlo tab still spoke of holdings. The other boxes
kept showing 40 and 0 when one was filled.

**7.4 Found by the new suite and fixed here.** Clearing the three boxes did not remove a saved mix.

**7.5 Filed, not built:** D-89 (three narrower plans with a missing or misdescribed mix).
