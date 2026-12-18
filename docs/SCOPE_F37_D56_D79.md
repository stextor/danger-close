# SCOPE — the Roth tab's rules text (F-37, D-56's 5-year lines) and Backtest's pension (D-79)

| Field | Value |
|---|---|
| Status | **OPEN — decided, not built.** DN-1 to DN-5 all (a) (Steve, 2026-11-16: *"As recommended"*). Builds after v6.49 and D-78. |
| Items | UsabilityFlaws **F-37**; MissingFeatures **D-56** (its *"Roth 401K 5-year rule: satisfied / Roth IRA 5-year clock: started (example)"* member); MissingFeatures **D-79** |
| Written against | **v6.48** · source `src/DangerClose.jsx` md5 `9d4df8545dc2ea58a04559b71fa91ee2` · repo `784e3e5` |
| Build against | a release after v6.49 (the 2027 tax figures); its place in the queue beside D-78 is DN-5. Re-measure on that build. |
| Date | 2026-11-16 |
| Kind | presentation (F-37, D-56) plus one small modeling change on one tab (D-79) — so METHODOLOGY changes |

**How this was written.** Read from the v6.48 source and checked by parser: the site of every text below by an acorn walk over string
literals and JSX text; `stateTaxAnnual`'s callers by `qa/tools/census.cjs`; the suite assertions that read these texts by an acorn walk over
`qa/` that collects string literals and **runs every regex literal against the current texts** (OPERATIONS §B1a). No engine was run; the one
figure (§3) is arithmetic on numbers the v6.48 suite pins.

---

## §1 · F-37 — the ladder's header and rules box describe tax the ladder does not compute

**Premise, verified on v6.48.**
- The ladder's header (L11666): *"Tax brackets (current law) │ State tax per My Data │ IRMAA 2-year lookback │ RMDs at {rmdAgeA} ({_ladderEnd + 1})"*.
- The *Constraints & rules* box, *Tax rules applied* (L11797–11804), names the plan's state with *"— its own state income tax, as on the Taxes
  tab"*, *"— a flat N% state tax on taxable income, as on the Taxes tab"*, *"— no state income tax"*, or `NO_STATE_CHOSEN_MSG`.
- The ladder's tax is the federal bracket walk alone. `stateTaxAnnual` has four AST hits — its definition (L1909), the strategy comparator
  `runRothStrategies` (L5812, L6017) and Engine B (L7514) — and none in the ladder's block. Field Manual §13 (v6.48) says *"the ladder's tax is
  federal"*. The comparator lower on the tab does charge state tax.
- **The RMD year.** `_ladderEnd` is the household's ladder end — the later spouse's window (`buildPlanTimeline` L952); the age is spouse A's. On
  the example (A born 1964, B 1966, both RMD age 75): *"RMDs at 75 (2041)"* — 2041 is B's first RMD year; A's is 2039. The rules box's own line
  (L11818) names spouse A only: *"RMDs start 2039 ({nA} age 75)"*. The timeline already carries `rmdAgeA`, `rmdAgeB`, `rothLadderEndA`,
  `rothLadderEndB`.

**The fix (DN-1 (a), DN-2 (a)).**
- Header: replace *"State tax per My Data"* with what the ladder computes — e.g. *"Federal tax only (state tax: Taxes tab, and the comparator
  below)"* — and the RMD part with each spouse's start: *"RMDs: {A} at {age} ({year}), {B} at {age} ({year})"*; a single plan one.
- Rules box: keep the state sentence's naming (which state, and whether it taxes income) and replace *"as on the Taxes tab"* with a clause that
  says where it is charged — *"charged on the Taxes tab and by the comparator below; this ladder's tax is federal"*. The *"RMDs start"* line names
  each spouse, from the timeline's fields.

**Suite assertions that read these texts** (regexes executed against the v6.48 texts; generic matchers such as `/\s+/` discarded by hand):
`t84` G-7 (*"Georgia — its own state income tax, as on the Taxes tab"*) and G-7b (*"Ohio — a flat 3.50% state tax on taxable income, as on the Taxes
tab"*); `t85` D-3c (`NO_STATE_CHOSEN_MSG` on the Roth tab) and D-3e (`/A flat 5\.00% state tax/`). G-3's *"Florida — no state income tax"* survives
the wording above unchanged. Each is gated to its own legs at the build (§B2: a presence assertion becomes a lock once its text is false). **No
assertion reads the header or the RMD line.**

---

## §2 · D-56's 5-year lines — a fact shown to every plan that only the example could claim

**Premise, verified on v6.48.** The *Tax rules applied* box ends with two fixed lines (L11805–11806): *"Roth 401K 5-year rule: satisfied"* and
*"Roth IRA 5-year clock: started (example)"* — the same for every plan, whatever its Roth money or dates. The model tracks no Roth five-year
clock: METHODOLOGY says *"Every Roth dollar is treated as a qualified distribution: the five-year rule and withdrawals before 59½ are not
modelled"*, and lists these lines among D-56's example-valued defaults. The Field Manual says nothing about them. No suite assertion reads them
(the walk above: only generic or account-classifying regexes match their text).

**The fix (DN-3 (a)).** One line in their place saying what the model does: *"Roth 5-year rules: not modelled — every Roth withdrawal is treated
as qualified (no tax, no penalty)"*. METHODOLOGY's D-56 list drops them; MissingFeatures D-56 records the member closed.

---

## §3 · D-79 — Backtest values a fixed pension at face

**Premise, verified on v6.48.** Backtest's guaranteed income is `annualPen = () => _pen * 12` (L13009), used as `annualPen() * penCola(cumInflation)`
with `PENSION_HAS_COLA = false` (L1474), so the pension stays flat in nominal dollars from retirement — right — but enters at its face amount in a
projection that starts in today's dollars at the retirement date (`retireStartToday`; spending from the table in today's dollars, grown by each
sequence's inflation). What Breaks, in the same frame, divides it by the inflation from the as-of year to retirement:
`annualPenGuar = () => _pen * 12 / _rbWB`, `_rbWB = planDollarFactor(_retireYr, _tlW.asOfYear)` (L13250–13251; v6.30, D-60), and METHODOLOGY's
v6.30 section says so of What Breaks only.

**Size.** On the example ($400 a month, retiring 2029) the factor under BULL-LEANING is 1.077994 — the carry the v6.48 cards pin
($1,499,680 − $102,600 = $1,397,080; ÷ $1,296,000) — so Backtest counts the pension 7.8% high: $4,800 against $4,452.72, **$347 a year in today's
dollars**; under BASE (1.0844728, the v6.43 scope's figure) 8.4%, $374. Larger for a plan retiring further out; for a plan already past its
retirement year the factor is below 1 and the fix raises it, as What Breaks does.

**The fix (DN-4 (a)).** Backtest's `annualPen` divides by `planDollarFactor(_retireYr, <its timeline's asOfYear>)`, exactly as What Breaks.
Direction: conservative (less guaranteed income, larger draws).

---

## §4 · Tests

A new suite, both legs (the prior leg pins each item as a dated `[KNOWN DEFECT …]`):
- **§A source, by AST:** the header and rules box contain no *"State tax per"*, no *"as on the Taxes tab"*, no *"5-year rule: satisfied"* or
  *"(example)"* line; the RMD texts read `rmdAgeA`/`rmdAgeB` and both dates of birth (a single plan one); Backtest's pension term divides by
  `planDollarFactor` — the same expression as What Breaks'.
- **§B rendered, the Roth tab:** the example (RMDs 2039 and 2041, named), a single plan (one RMD), a Georgia plan, an Ohio flat-rate plan, a plan
  with no state, a plan in Florida — the header and box say federal, name the state as before, and carry the new 5-year line.
- **§C Backtest:** a plan retiring in its as-of year (factor 1) and a plan with no pension — the tab's text identical to the prior build's; the
  example and a plan retiring twelve years out — every historical start's real end balance no higher than the prior build's, and lower where a
  pension is paid. (Backtest is computed inside the component, so per-start figures are read from the rendered tab at its precision; OPERATIONS §M.)
- **§D bit-identity:** Engines A–D, both Monte Carlo engines, What Breaks and every tab but Roth and Backtest identical to the prior build on the
  example and every fixture; the Roth tab identical but for the masked header, state clause, RMD line and 5-year line.
- **§E copy:** METHODOLOGY (§2, Historical backtest: the pension's real worth at retirement; the D-56 list), the Field Manual's §13 note.
- **Re-gates:** `t84` G-7, G-7b; `t85` D-3c, D-3e. **Census:** no new row — the example reaches all three items.

---

## §5 · Out of scope

- **Adding state tax to the ladder** (DN-1 (b)) — a modelling change to the tab's own engine.
- **The Income and Monte Carlo tabs' steady-state draw line**, which still quotes the pension at face — disclosed since v6.30 (METHODOLOGY), a
  display line, not a projection.
- **Modelling the Roth five-year rules** — the app has no record of when Roth accounts were opened or converted.
- D-56's other members (the as-of date, spouse B's claim age 63 and the 2029 retirement placeholders; the Grade tab's fixed grades).

---

## §6 · Decisions for Steve

| # | Question | Options | Recommendation |
|---|---|---|---|
| **DN-1** | F-37, state tax | **(a)** say the ladder's tax is federal and where state tax is charged · (b) add state tax to the ladder | **(a)** — makes the text true; (b) is a modelling release of its own |
| **DN-2** | F-37, the RMD year | **(a)** each spouse's RMD start, age and year, in the header and the box · (b) drop RMDs from the header (the box keeps them, for both spouses) | **(a)** |
| **DN-3** | D-56's 5-year lines | **(a)** one line saying the rules are not modelled and Roth withdrawals are treated as qualified · (b) remove them | **(a)** — the simplification stays disclosed in-app |
| **DN-4** | D-79 | **(a)** Backtest deflates the pension to retirement, as What Breaks · (b) disclose only | **(a)** — one expression, conservative, matches the tab beside it |
| **DN-5** | Order | **(a)** after D-78 (v6.49 tax, then D-78, then this) · (b) before D-78 | **(a)** — the queue as already decided; this release is small either way |

---

## §7 · Record

- 2026-11-16: decided — DN-1 to DN-5 all (a) (Steve: *"As recommended"*).

- 2026-11-16: written (Steve: *"yes"* to scoping it). Census: acorn walks over the source's strings and over `qa/` (string literals, and every
  regex literal run against the current texts); `census.cjs` for `stateTaxAnnual`. No engine run.
