# SCOPE — income streams without a COLA in today's dollars on the display lines (D-82)

| Field | Value |
|---|---|
| Status | **OPEN — written, not decided.** DQ-1 to DQ-4 are Steve's (§6). |
| Items | MissingFeatures **D-82** (filed at the v6.52 build) |
| Written against | **v6.52** · source `src/DangerClose.jsx` md5 `13ca293d145ebde122924d3bb55b461b` · repo `3056f29` |
| Build against | the next release; re-run the census and re-measure on that build |
| Date | 2026-12-19 |
| Kind | modelling of displayed figures on two tabs — METHODOLOGY changes; no engine changes |

**How this was written.** Read from the v6.52 source by parser. `qa/tools/census.cjs` found 11 AST hits for `streamsMonthlyAt`, 10 for
`streamsAnnualAt` and 5 for `getIncomeStreams`, and each hit was attributed to its enclosing function or `activeTab` block. The stream
module's own definition was read at L752–799. Nothing was rendered or run. The sizes in §2 are arithmetic on the streams fixture's
entries (`qa/tools/fixture/f20_streams_plan.json`, dated April 2026) at the BULL-LEANING inflation, 2.535%, the rate v6.52's `t115` used.

---

## §1 · Premise

**A stream entered without a COLA is a fixed nominal amount, like the pension.** The module's header (L756) defines a stream's
`monthly` as today's dollars. `streamsMonthlyAt(year, colaFactor)` multiplies a COLA'd stream by `colaFactor` and keeps a no-COLA stream flat (L760–763): *"non-COLA streams stay flat nominal (an annuity without COLA loses real value — exactly the conservative behavior we want)"*.

**The engines are right.** Every engine passes each year's inflation factor and pays a no-COLA stream at face in that year's nominal
dollars:
- the two Monte Carlo engines (L3366, L3427, L3548, L3657);
- the Withdrawal plan (L6913–6918);
- Engines A, B and the IRMAA plan (through `streamsAnnualAt`: L5686–5688, L6518, L7494–7495);
- the Roth ladder (L11580);
- the payroll-tax split, `workEarners` (L2676–2677).

None of them is in scope.

**Two display lines are not right.** Both pass `colaFactor = 1`, which the module's comment prescribes for today's-dollar views:
- **The Income tab's `_stAt` (L9330).** Every income figure on the tab reads it: the three phases, the gap draw and the coverage before
  spouse A's Social Security, the steady state, the after-payments figures, and the steady-state sentence (L9655).
- **The Stress tab's `_str` (L13931).** The survivor sentence, which says *"in today's dollars"*.

With a factor of 1, a COLA'd stream is correctly in today's dollars. A no-COLA stream, though, is counted at the amount paid in a year
when it is worth less in today's dollars. This is exactly v6.52's D-81 for the pension: those lines count the pension in today's dollars
from v6.52, so on a plan with a no-COLA stream the same line now mixes the two units.

**The Income tab's stream list states each stream's amount** (L9569), as entered. Its note (L9571) says *"a stream without COLA is the amount
paid, flat every year (losing real value)"*. A statement of the amount is right and is not in scope; see DQ-2 for the note.

## §2 · The sites and their size

| Tab | Where | The year it is read at (as v6.52 reads the pension, D-81) |
|---|---|---|
| Income | `_stAt(ym)` at L9330, read at L9353 (phase 1, retirement), L9369 (phase 2), L9381 (phase 3), L9397–9398 (the gap at retirement), L9408 (the steady state, at `ph3Start`), L9412 (after the payments end), L9426 (the coverage before spouse A's Social Security), L9655 (the sentence) | each figure's own month (the argument it already passes) |
| Stress | `_str` at L13931 | `E.from` |

**Size, on the streams fixture** (a $1,200 COLA'd rental from 2029; no-COLA streams of $2,500 consulting 2029–2032, $12,500 board seat
2031–2040 and $600 rental from 2030; dated 2026):
- **At retirement (2029):** the streams read $3,700 at face. In today's dollars they are $1,200 + $2,500 ÷ 1.02535³ = $3,519, so $181 a
  month lower.
- **At the steady state (2031):** the streams read $16,800 at face. In today's dollars they are $1,200 + $2,206 + $11,029 + $529 =
  $14,965, so **$1,835 a month lower** — the board seat alone is $1,471.
- **The example has no streams,** so nothing on it moves.

## §3 · The fix

One today's-dollar reading of the streams, beside D-81's `pensionTodayAt`. It is
`streamsTodayAt(year, opts) = streamsMonthlyAt(year, F, opts) ÷ F`, where `F = planDollarFactor(max(year, as-of year), as-of year)`. That
expression leaves a COLA'd stream unchanged and divides a no-COLA stream by `F`; it reads a year at or before the as-of year as today, and
it is rounded to the dollar where the sites round now. `_stAt` and `_str` read it in place of `streamsMonthlyAt(…, 1)`. The engines are
not touched.

## §4 · Tests

A new suite, both legs (the prior leg pins the defect as a dated `[KNOWN DEFECT …]`):
- **§A source, by AST:** **EXTINCTION** — no call of `streamsMonthlyAt` or `streamsAnnualAt` with a COLA factor of 1 (literal or default)
  inside a display block; the two sites read the helper; no engine does.
- **§B the helper against arithmetic:** a COLA'd stream unchanged; a no-COLA stream ÷ the factor; a past year as today; no streams is 0.
- **§C rendered against the prior build** (the streams fixture and the example):
  - on the fixture, each Income figure falls by exactly the no-COLA streams' loss in its year, and the Stress survivor line by its own;
  - the example and a plan whose streams all have a COLA read identically.
- **§D nothing else moved:** every module-level declaration but the component, the Field Manual and the helper is identical, and the tabs
  outside §2 read identically.
- **§E copy:** the Field Manual note, METHODOLOGY, and the list's note (DQ-2).
- **Suite readers to re-check at the build** (the census for the build re-runs with regex execution):
  - `t102`, which pins the Income tab on stream plans (C-a to C-d);
  - `t95` B-9 (the Stress survivor sentence, with a stream);
  - `t45`'s stream plan, for layout only.

## §5 · Out of scope

- **The engines**, which are right; see §1.
- **The stream list's amounts:** each is the amount entered, a statement.
- **The Income tab's phase overlap** when a claim follows the last Medicare month, seen at the v6.52 build review. It is a separate
  display defect and is not filed yet; it can be filed on its own if Steve wants.

## §6 · Decisions for Steve

| # | Question | Options | Recommendation |
|---|---|---|---|
| **DQ-1** | Which date | **(a)** the year each line already reads the streams at, as D-81 does for the pension · (b) the retirement date for every line · (c) disclose only | **(a)** — the pension and the streams on one line then share one unit and one year |
| **DQ-2** | The stream list's note | **(a)** keep the amounts as entered, and add one sentence saying the tab's income figures count a no-COLA stream in today's dollars · (b) also show each no-COLA row's today's-dollar figure for a stated year | **(a)** — the list has no total to reconcile, unlike the pension row in v6.52 |
| **DQ-3** | The steady state's year | **(a)** read the streams at the same year as the pension (the later of the last Medicare month and the year every check has started); this can change which streams count when one ends in between · (b) keep the streams at the last Medicare month | **(a)** — one line, one date |
| **DQ-4** | When | **(a)** the next release, v6.53 · (b) later | **(a)** |

## §7 · Record

- 2026-12-19: written (Steve, after the v6.52 ship: *"ok"* to scoping D-82). Census: `census.cjs` on `streamsMonthlyAt`,
  `streamsAnnualAt` and `getIncomeStreams`. No engine run; nothing rendered.
