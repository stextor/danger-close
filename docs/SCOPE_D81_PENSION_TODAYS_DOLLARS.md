# SCOPE — a fixed pension in today's dollars on the display lines (D-81)

> ☑ **RETIRED — FULFILLED AT v6.52 (2026-12-19).** Built as decided (DP-1 to DP-4 (a)); §8 is the build record. Kept in the repo as the record of the decisions.

| Field | Value |
|---|---|
| Status | **RETIRED — FULFILLED AT v6.52** (2026-12-19). DP-1 to DP-4 all (a) (Steve, 2026-12-19: *"as recommended"*). §8 the build record. |
| Items | MissingFeatures **D-81** (filed with this scope); it carries the v6.51 build review's open item, Backtest's coverage line |
| Written against | **v6.51** · source `src/DangerClose.jsx` md5 `4faed3d6de6834a3161b1ad472f97527` · repo `5df7aab` |
| Build against | the next release; re-run the census and re-measure on that build |
| Date | 2026-12-18 |
| Kind | modelling of displayed figures on eight tabs (one of them a grade input) — METHODOLOGY changes; no engine changes |

**How this was written.** Read from the v6.51 source by parser: every read of the pension by `qa/tools/census.cjs` (`getPension` 22 AST
hits, `_pen` 27, `pension` as an identifier and as a property — every app read of the amount goes through `getPension()` except the Exit
Plan's sentence at L8806 and the Ask AI summary at L3150); each hit attributed to its tab by its enclosing `activeTab` block. The dollar unit of
what each line sets the pension beside was read at its definition (`getMonthlyExpense`, the Social Security figures). The suite strings that
read these lines were found by an acorn walk over `qa/` collecting string literals, regex sources and template text for the lines' labels and
variable names (§4) — a **finding** census; the build must re-run it executing every regex literal against the new texts (OPERATIONS §B1a).
Nothing was rendered or run; the figures in §2 are arithmetic on the example's dates and the BULL-LEANING inflation, `expectedInflation()`
= 2.535% (read through the shim on v6.51 at the v6.51 build).

---

## §1 · Premise

**The pension is a fixed nominal amount.** `getPension()` returns the monthly amount as paid; `PENSION_HAS_COLA` is false, so it does not grow.

**These lines are in today's dollars.** Each sets the pension, added to Social Security, against spending from the expense table —
`getMonthlyExpense`, which sums the table's amounts at a date with no inflation, i.e. today's dollars (`POST_MONTHLY_EARLY`,
`POST_MONTHLY_FULL` are snapshots of it) — and Social Security as entered, in today's dollars. A pension that stays flat in nominal dollars is
worth less in today's dollars by the plan's inflation from the as-of year to the date the line describes. So each line counts the pension
high, and the plan's coverage and draw look better than they are — optimistic, against the project's default.

**The projections already do this.** What Breaks divides the pension by `planDollarFactor(_retireYr, asOfYear)` (v6.30, D-60) and Backtest
does from v6.51 (D-79); both then erode it year by year with the run's own inflation (`penCola`). So, in any later year, the projections hold
the pension at about face ÷ `planDollarFactor(that year, asOfYear)`. The engines (B, C, D, IRMAA, the Roth ladder) tax it in each year's
nominal dollars, which is right, and are **not** in scope.

**Statements of the amount itself are right at face** and are not in scope: the Income tab's *"Pension begins $X/mo"* event (L9411) and its
income list's pension row (L9461), the Exit Plan's sentence (L8844), the Survivor card's *"continues in full at $X"* (L13630), and Ask AI's
summary (L3150) — each says what is paid.

## §2 · The sites (v6.51)

| Tab | Where | What it does with the pension | The date the line describes |
|---|---|---|---|
| Income | L9299 `pension`; L9301 `totalIncome`; L9330, L9346, L9358 the three phases; L9374–9375 the gap draw; L9383 `_steadyInc` → `steadyStateDraw`, *Income Coverage (full SS)*, *Monthly Shortfall (steady state)*; L9387 after payments; L9401 `_preAInc`; L9476–9478 the total | adds it at face to each phase's income, the gap, the coverage and the steady-state draw | each phase's start (`retireYM`, `ph2Start`, `ph3Start`); the steady state is `ph3Start` |
| Social Security | L9738 `pension`; L9865 `_drawAt(m)` (the draw comparison, month by month); L9874 `shortfallMo`; L9932 the monthly total | subtracts it at face from each month's spending | each month `m`; the shortfall card at `_ppM`; the total at the later claim |
| Grade | L10392–10393 `totalIncome` → the Income Floor grade (L10463–10467: B+ above 70% of spending, B above 60%, else B−) | at face, in a **grade** | the steady state (all Social Security flowing) |
| Ranking | L10724–10727 `totalGuaranteed` → *Income replacement* (L10800, L10877) | at face, against survey figures | the steady state (the ratio describes retirement income) |
| Dashboard | L12683 `floorMo` → the spending floor and draw (L12724), `floorCut` (L12729) | at face | *"Once every income check has started"* |
| Backtest | L13264 `fullGuar` → the coverage line (shown at ≥ 90% survival) | at face — the tab's projection deflates it from v6.51 (`_rbBT`) | *"once both SS checks flow"* |
| Survivor | L13575–13576 `incomeBefore`, `incomeAfter` → the income drop (L13577) | at face | the year before, and the year of, the first death |
| Stress | L13892–13894 `_tot` → *"{survivor}'s income after {deceased}'s death, in today's dollars"* | at face, in a sentence that says *"in today's dollars"* | `E.from` |

**Size on the example** ($400 a month; dated April 2026; BULL-LEANING, 2.535%): $371 in 2029 (retirement), **$353 in 2031** (every check
started — the Income steady state, the Dashboard, Backtest's line, the Grade and Ranking under DP-1 (a)), $255 in 2044 (spouse A's plan-to
year, the Survivor tab's default death). Each line's income falls by $29–$145 a month; coverage falls by under a point on the example's
steady state. **The Grade tab's Income Floor moves only where its ratio crosses 60% or 70%** — to be measured on the example and the fixtures at
the build; a grade that moves is reported, not avoided.

**Found while writing this, and corrected in the same package:** METHODOLOGY's simplification (v6.30, widened at v6.51) named a *"Monte
Carlo tab"* steady-state line — the Monte Carlo tab's block has no `getPension` hit — and omitted the Social Security, Grade and Ranking tabs.
MissingFeatures D-79's v6.51 closing note repeated the Monte Carlo naming. Both now name §2's eight tabs.

## §3 · The fix

One helper beside `planDollarFactor`: `pensionTodayAt(yr, tl = PLAN_TIMELINE) = getPension() / planDollarFactor(yr, tl.asOfYear)` (monthly,
today's dollars). Each §2 site reads it at the date in its last column (DP-1), and the line's text says *today's dollars* where it now says
nothing (DP-3). Backtest's coverage line uses the same helper, so the tab's two pension figures agree in their year.

## §4 · Tests

A new suite, both legs (the prior leg pins each site as a dated `[KNOWN DEFECT …]`):
- **§A source, by AST:** every `getPension()` read inside the eight tabs' blocks goes through the helper — **EXTINCTION**: no `getPension()`,
  `pension` or `_pen` added to or subtracted from a Social Security or spending figure in those blocks; the §1 statements still print the amount
  as paid.
- **§B the helper:** against a hand computation (face ÷ (1 + inflation)^(year − as-of year)) for the example at 2029, 2031 and 2044, a plan
  dated in its retirement year, and a plan already past it (factor below 1).
- **§C rendered, each tab:** the example; a plan with no pension (every tab's text identical to the prior build's); a twin pair — the same
  plan dated two years apart reads the same today's-dollar pension at the same calendar date.
- **§D nothing else moved:** every module-level declaration identical (t114's D-0); the engines' figures and the tabs outside §2 identical.
- **§E copy:** METHODOLOGY's simplification rewritten as done; the Field Manual's Income, Dashboard and Survivor entries if they quote the rule.
- **Suite readers found by this scope's census** (strings naming the lines; the build re-runs it with regex execution): `t102` (Income tab:
  L116–L265), `t111` (L431–L433, the steady lines with the top-ups), `t90` L253 (the Grade evidence), `t74` L49–L50, L210 (Ranking), `t91`
  (L160–L448, the Grade and Survivor sentences), `t92` L368, `t95` L364–L368 (the Stress survivor income), `t84` L326, `t86` L356–L357, `t66` L244,
  `qa-baseline/t4_dom.mjs` L97, `qa-baseline/t6_single.mjs` L135–L140. Each that pins a figure moves with the example's pension.

## §5 · Out of scope

- **The engines** — they tax the pension in nominal dollars, as they should.
- **Fixed nominal expense rows** (a mortgage or car payment entered in the expense table) are also counted at face in today's-dollar lines; a
  different item, not registered here — to be filed if Steve wants it looked at.
- **The ACA bridge fields** (UsabilityFlaws F-38) — labels, a separate presentation fix.
- **A pension with a COLA** — the app has no such option (`PENSION_HAS_COLA` is false).

## §6 · Decisions for Steve

| # | Question | Options | Recommendation |
|---|---|---|---|
| **DP-1** | Which date | **(a)** the date each line describes (§2's last column) · (b) the retirement date, at every line, as Backtest and What Breaks enter it · (c) disclose only | **(a)** — it is what the projections themselves hold in that year, so every figure on the app agrees; (b) still counts it high in any later year |
| **DP-2** | The Grade and Ranking tabs | **(a)** include them (the Income Floor grade can move) · (b) leave them at face and disclose | **(a)** — a grade on an overstated figure is the larger error; any move is reported |
| **DP-3** | Wording | **(a)** where a line's figure now includes the deflated pension, say *"in today's dollars"* once on the line · (b) no wording change | **(a)** — the Stress sentence already says it, and would then be true |
| **DP-4** | When | **(a)** the next release · (b) after other queued work | **(a)** — nothing else is queued |

## §7 · Record

- 2026-12-19: built as v6.52; §8.
- 2026-12-19: decided — DP-1 to DP-4 all (a) (Steve: *"as recommended"*). At the start of the build, income streams without a COLA were found
  to be counted at face on the same lines (`streamsMonthlyAt(year, 1)` keeps them flat nominal); Steve chose to keep this release to the
  pension and file the streams separately (*"File it separately"*) — MissingFeatures **D-82**.
- 2026-12-18: written (Steve, on the v6.51 build's open item and the recommendation to scope all the lines together: *"OK, go ahead with
  your recommendations"*). Census: `census.cjs` on `getPension`, `_pen`, `pension` (ident and prop); `spousalTopUpsSteady`'s seven callers;
  an acorn walk over `qa/` for the suite strings. No engine run, nothing rendered.

---

## §8 · Build record (v6.52, 2026-12-19)

**Built against** v6.51 (source `4faed3d6de6834a3161b1ad472f97527`, repo `5df7aab`; the ops package of 2026-12-18 on top, `63f36c1`). §1–§2 re-read
on that source by parser before any edit; the premise held.

**8.1 Built, as decided.** `pensionTodayAt(yr, tl)` and `allChecksYear(tl, retireYr)` beside `planDollarFactor`; the eight tabs read the
helper at the years in §2's table (DP-1, DP-2 (a)); the changed lines say *"in today's dollars"* (DP-3 (a)); the Field Manual's §13 note, the
METHODOLOGY section and simplification, the four version sites.

**8.2 Departures from §2–§3, decided at the build.**
- **The Income tab's pension row** (§1 had kept it at the amount paid) shows the today's-dollar figure with the amount as paid beside it, so
  the list still adds to its TOTAL.
- **The Survivor tab** reads the death year for both the before and the after figure (§2 said the year before and the year of), so the drop is
  the death's alone.
- **The helper rounds to the dollar and reads a year at or before the as-of year as today** (the amount paid), so no line prints cents and a
  past year does not raise the pension.
- **The Income tab's steady state** reads the later of the last Medicare month and the year every check has started (§2 said `ph3Start`);
  found by the build review on a plan whose claim follows the last Medicare month, where `ph3Start` read the pension $26 high against the
  TOTAL beside it. The example cannot show it (2031 both). `t115` C-3b pins it (spouse A at 70).
- **The Ranking tab's card, row and sentence** say *"in today's dollars"* too (the review found only one of its four figures labelled).

**8.3 Found at the build.**
- **Income streams without a COLA** — the same defect on the Income tab and in the Stress sentence. Steve, at the start of the build: keep
  this release to the pension (*"File it separately"*). MissingFeatures **D-82**.
- **Suites, against §4's string census:** re-gated, each to a figure computed from the plan — `t6` (the SS shortfall's source invariant), `t90`
  (the single fixture's Income Floor B → B-, reported), `t92`, `t95`, `t101` and `t110` (the SS tab's oracles — not in §4's census, which
  matched strings, not oracles), `t102`, `t111`, and `t114` (its "first note" check). `t74`, `t84`, `t86`, `t91`, `t66` and `t4`, listed in §4,
  needed no change.
- **The first full run's `t45` failures (8) were the build's own doing:** other DOM suites were run beside it, against the rule. Run alone on
  the same page it passed 446 of 446.

**8.4 Review.** An agent that had not seen the build read the diff, the suite, the controls and the documents (read-only, no suite). No
fault in the source on the example. Taken: this §8 (the CHANGELOG pointed to it before it was written); the steady state's year (8.2); the
Ranking wording; `t115`'s extinction check widened (a conditional, `+=`, `Number(…)`/`Math.round(…)`, aliases, local wrappers and
`.pension.amount` — the first draft caught only direct sums); the Survivor and Stress years pinned by hand rather than read from the page;
six more controls (an engine reading the helper, `allChecksYear`'s single gate, the Ranking, Survivor, Income-total and SS-shortfall sites); the
"as paid" comparisons on the number (a backup's `"400"`); a slip in a `t92` comment ($794.11, not $793.65); the Field Manual note's wording; three
disclosures in METHODOLOGY (the preset, a past retirement year, Ask AI's sum).

