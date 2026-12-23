# SCOPE — the Income tab's phases when a claim comes after the last Medicare month (D-84)

> ☑ **RETIRED — FULFILLED AT v6.56 (2026-12-21).** Built as decided (DP-1 to DP-3 (a)); §8 is the build record. Kept in the repo as the record of the decisions.

| Field | Value |
|---|---|
| Finding | MissingFeatures **D-84** (filed with this scope, 2026-12-21; first recorded, unfiled, by the v6.52 build review) |
| Built against | v6.55 — source `283fe6bb6caf8a6e9b2de209d96c33b2`, repo `e4eaefd` |
| Kind | display modelling — the Income tab only; no engine |
| Status | **RETIRED — FULFILLED AT v6.56** (2026-12-21). DP-1 to DP-3 all (a) (Steve, 2026-12-21, each as recommended). §8 the build record. |
| Target | v6.56 |

## §1 · Premise (re-read on v6.55, rendered on the example, 2026-12-21)

The Income tab builds three phase cards from three dates (`DangerCloseMain`, L9361–9404): retirement, spouse A's claim and the last
Medicare month (spouse B's on a couple's plan):
- **Phase 1, "NO {A} SS":** retirement to spouse A's claim. Counts spouse B's check only if B has claimed by retirement.
- **Phase 2, "{A} SS ACTIVE, NO {B} MEDICARE":** spouse A's claim to the last Medicare month, shown only when A claims first. Counts B's check only
  if B has claimed by the phase's start.
- **Phase 3, "ALL INCOME ACTIVE":** from the later of retirement and the last Medicare month, "onward". Its income is `_incAt`, which adds both
  spouses' full checks and every spousal top-up **whether or not they have started**.

**When a claim comes after the last Medicare month, the cards are wrong.** Rendered on the example (spouse A born 1964, spouse B 1966,
retiring January 2029, spouse B's Medicare January 2031):
- **Spouse A claims at 70 (January 2034).** Phase 1 runs *Jan 2029 – Dec 2033 (60 mo)*, and phase 3, *"ALL INCOME ACTIVE — Jan 2031 onward"*,
  overlaps it for 36 months. Phase 3 counts spouse A's check and B's top-up from January 2031, three years before they start: it shows income
  $5,753 and a draw of $2,267 a month, where the real draw for 2031–2033 is about $6,370 a month.
- **Spouse B claims at 70 (January 2036).** Phase 3 counts spouse B's check from January 2031, five years early: income $5,903, draw $2,117 a
  month.
- **The steady-state sentence's date is spouse A's claim** — *"Once all Social Security and pension income is flowing (Jan 2031+)"* when spouse
  B claims in 2036 — while its figures are already at the right date (v6.52 moved them to the year every check has started).
- **The gap's cost uses the pre-Medicare spending for every gap month.** On the first case the gap (60 months) runs 36 months past the last
  Medicare month, priced at $8,170 a month where the tab's own full-Medicare spending is $8,020: $5,400 too high (pessimistic).

**Direction:** the phase-3 card is optimistic (income counted before it starts); the gap cost is slightly pessimistic. **Who it reaches:** any
plan where a spouse's claim comes after the last Medicare month — a couple where the older spouse delays to 70, or either spouse claims later
than the younger turns 65; also a single claiming after 65. The example, as shipped (A at 67, B at 63; the last claim 2031 = the last
Medicare month), is unaffected.

**The engines are right.** The Withdrawal tab and the Monte Carlo pay each check from its claim month (v6.29, F-25); only the Income tab's
cards and sentence are affected.

## §2 · Census (by parser; the Income tab block of `DangerCloseMain`)

| Site | v6.55 | Changes |
|---|---|---|
| L9361–9404 `phases` | three fixed phases | **built from every event** (§3) |
| L9339 `_incAt(ym)` | both checks and every top-up, always | **a phase reads only what has started** (a new `_incStartedAt(ym)`; `_incAt` stays for the steady state, where everything has started) |
| L9418–9420 `_gapCost` | the pre-Medicare spending every month | **the full spending from the last Medicare month** (DP-3) |
| L9677 the steady sentence | dated at spouse A's claim | **dated at the last card's start** (*corrected at the build: first written `_steadyYM`, which is January of the same year*) |
| L9603 the phase cards' render | maps `phases` | no change |
| Gap card's description (`_gapDesc`) | three fixed wordings | **a run-by-run wording when the gap passes the last Medicare month** (*added at the build*) |
| Coverage figures, steady state, after-payments | read their own dates | no change (the pre-claim coverage's spending: see §8.2) |

## §3 · The fix (DP-1 to DP-3 (a) as recommended)

- **Phases from every event (DP-1 (a)).** The events are retirement, each spouse's claim (and so each top-up), and the last Medicare month.
  Each card runs from one event to the next, so no two cards overlap; the last card runs *"onward"* from the latest event. A card's income
  counts only the checks that have started by its first month; its spending is the pre-Medicare level before the last Medicare month and the
  full level from it.
- **Labels (DP-2 (a)).** The three labels stay wherever they describe the card exactly (the example's cards are unchanged). A card that fits
  none says what is not yet flowing and the Medicare state, in the same form: *"NO {A} SS — {B} ON MEDICARE"*, *"{A} SS ACTIVE, NO {B} SS OR
  MEDICARE YET"* (*as built; first written "… NO {B} SS YET"*), and so on. *"ALL INCOME ACTIVE"* only when every check has started and the last Medicare month has passed.
- **The gap's cost (DP-3 (a)):** each gap month at the spending of its own month — the full level from the last Medicare month.
- **The steady-state sentence** is dated at the steady state's month.
- **Copy:** a Field Manual §13 note; METHODOLOGY a short section. The four version sites read v6.56.

## §4 · Tests

- **New `t119` (both legs; the v6.55 leg pins the defect):**
  - §A by AST: the phases are built from the event list; no phase's income reads `_incAt` (which adds unstarted checks); the gap's cost reads
    the spending by month; the sentence's date.
  - §B rendered: the example, unchanged against v6.55; spouse A at 70 — three cards (*corrected at the build: first written "four"; spouse B
    has claimed by retirement*), contiguous, no overlap, each card's income and spending
    computed by hand from the plan's checks, pension (today's dollars at the card's start) and streams; spouse B at 70 likewise; a single
    claiming at 70; the gap's cost by hand; the sentence's date.
  - §C nothing else moved: every tab but the Income tab identical to v6.55's on those plans; every module-level declaration but the
    component and the Field Manual identical.
- **Re-gated as the run finds:** `t102` (the Income tab) and the phone-layout suites if a fourth card changes a page's height.
- **Controls** `qa/tools/controls_v656_phases.py`.

## §5 · Out of scope

- **Other tabs' phase-like summaries** (Dashboard, Social Security tab) — they were not found to overlap; not changed.
- **A claim before retirement** — counted from retirement, as now.
- **A phase card for a pension or stream that starts later** — streams and the pension are read at each card's start, as now; a card is not
  split at a stream's start.

## §6 · Decisions for Steve

- **DP-1 · How to build the phases.** (a) From every event — retirement, each claim, the last Medicare month — so cards never overlap and each
  counts only what has started. (b) Minimal: start *"ALL INCOME ACTIVE"* at the later of the last Medicare month and the last claim, and end the
  earlier cards there; a stretch in between gets one generic card. **Recommended: (a).**
- **DP-2 · Labels for the new cards.** (a) Keep the three labels where they fit and use the same form for new ones (what is not yet flowing;
  the Medicare state). (b) Number the phases (*"PHASE 1 … 4"*) with a line underneath saying what flows. **Recommended: (a)** — the example's
  cards and their tests stay as they are.
- **DP-3 · The gap's cost after the last Medicare month.** (a) Each month at its own spending (the full level from the last Medicare month —
  on the first case $5,400 lower). (b) Keep the pre-Medicare level for the whole gap and disclose it (pessimistic). **Recommended: (a)** — the
  tab's own phase cards switch spending at that month, and the gap should agree with them.

## §7 · Record

- 2026-12-21: built as v6.56; retired (§8 below).
- 2026-12-21: decided — DP-1 to DP-3 all (a).
- 2026-12-21: filed and scoped on v6.55 (this document).

## §8 · Build record (v6.56, 2026-12-21)

**Built against** v6.55 (source `283fe6bb6caf8a6e9b2de209d96c33b2`, repo `e4eaefd`). §1's premise rendered on that build before any edit; it
held.

**8.1 Built, as decided.** The cards from every event (`_phEvents`), each card's income from what has started (`_incStartedAt`), spending by the
Medicare state; the three labels where they fit and new ones otherwise; the gap priced by month (`_gapMo`) with a run-by-run description; the
steady sentence dated at the last card's start; a §13 note; METHODOLOGY's section; the four version sites. The example renders exactly as
v6.55's.

**8.2 Departures from §3, decided at the build or from the review.**
- **The cards also split at spouse B's claim** when she claims after retirement and before the last Medicare month — the event rule, applied as
  written; v6.55 left her check out of that whole card. §1's *"who it reaches"* understated this; METHODOLOGY and §13 say it.
- **"… NO {B} SS OR MEDICARE YET"** replaces *"… NO {B} MEDICARE"* whenever spouse B's check has not started (the review: the old label was used
  for both states).
- **The coverage before spouse A's Social Security** divides by the spending at retirement, the full level when retirement is at or after the
  last Medicare month (the review; DP-3's rule applied to the one figure that still read the pre-Medicare level).
- **The note that a counted stream ends** reads every card's start (the review; more cards now count streams at their own months).
- **The gap's description** says *"from {B}'s claim and Medicare"* when they are one month, and *"1 month"* in the singular. It uses the
  run-by-run wording only when the last Medicare month changes the gap's rate, and keeps *"before {B}'s Social Security starts"* when spouse B
  claims after the gap: the first full run found `t92` C-1b red on a plan whose two spending levels are equal (§8.4).

**8.3 Review.** An agent that had not seen the build read the diff, `t119`, the controls and the documents (read-only, no suite). Nothing
must-fix; it traced every ordering of the four events (contiguous cards, no repeated adjacent label, never *"NO {A} SS"* once A has claimed) and
showed the new card income equals v6.55's on the three old cards algebraically. Taken: the label and coverage changes above; METHODOLOGY and §13
corrected on who it reaches; `t119` widened — a mid-year claim with four cards and both new labels, a spousal top-up that starts with spouse A's
claim, spouse B claiming in her Medicare month, a stream, the gap's wording, and the periods written by hand; two more controls (K11, K12); this
scope's four stale lines. Recorded: the last Medicare month is always spouse B's (older than this release; disclosed in METHODOLOGY); the gap's
*"before {B}'s Social Security starts"* wording is not used when the gap also passes the last Medicare month.

**8.4 The first full run.** The first packaged run went red on `t92` C-1b (144 of 145): its late couple's gap passes the last Medicare month
with equal spending levels, and the new wording dropped v6.55's *"before Bo's Social Security starts"*. Fixed as in 8.2, the run stopped, the
page rebuilt and the suite re-run in full from a re-cut package.

