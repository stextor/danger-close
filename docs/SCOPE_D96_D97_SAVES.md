# SCOPE — unsaved changes, and saves the browser refuses (D-96, D-97, D-98)

> ☑ **RETIRED — FULFILLED AT v6.64 (2026-12-26).** Built as decided (FA-1 (a)); §7 is the build record. Kept in the repo as the record of the decision.

| | |
|---|---|
| Status | **RETIRED — FULFILLED AT v6.64** (2026-12-26). Approved by Steve, 2026-12-26, as its own small release ahead of `docs/SCOPE_ROTH_BY_YEAR.md`'s Release 2. FA-1 (a) the same day. The build record is §7 |
| Items | MissingFeatures **D-96**, **D-97**, and **D-98** (new, found here) |
| Written against | v6.63, source `d0fb3352aeb066746504821bd634058d`, built `e3c9a04922063503dc20687e5f6c41af`, repo `04360ad` |
| Date | 2026-12-26 |
| Kind | Saving and notices. No engine, no figure, no change to what a good save stores |

## §1 · What is wrong (each reproduced on v6.63 in Chromium)

**D-97 · A change made on My Data with a button alone is not counted as unsaved.** The *"● Unsaved changes"* bar comes up for an edit in a box. A click on a button sends no edit event. So deleting a row, choosing Single, or adding a job row brings up no bar. Leaving the tab does not ask, no draft is kept, and
the change is gone.

**D-96 · A save the browser refuses is reported as saved.** With storage refusing every write, Save & Apply still flashes *"✓ SAVED & APPLIED — ALL TABS REBUILT FROM YOUR EDITS"*. `saveToStorage` waits for its writes and ignores the ones that failed. Restoring a backup, loading the sample, Start Fresh and
the guided setup use the same function, and none of them says that nothing was stored.

**D-98 · A refused save can leave half a plan (new).** A plan is stored in parts: the plan, the expense table, the notes and a date. A browser short of room can take one and refuse the next. On v6.63, with only the plan refused, the browser held the old plan with the new expense table; with only the
expenses refused, the new plan with the old table. The next visit opens that mix without a word.

## §2 · Every place (by parser)

- **`MyDataEditor` has 24 click handlers.** Eleven of them change the form: four delete buttons, four add buttons, the two *works after retirement* buttons, and Couple / Single. The other thirteen save, export, restore, open or close something.
- **`saveToStorage` has seven callers:** My Data's save (the guided setup opened there uses it too), a backup restored on My Data (a restored draft uses it too) and Load Sample Data, in the app's root; "use example data" (which stores no plan), Start Fresh, a restored backup and the guided setup, on
  the first screen.
- **The confirmations:** `flashNotice`, called four times with a *"✓"* message, never with the outcome of the save. My Data also had its own *"✓ Saved — every tab updated & cached for next session"*, set before the save had run.

## §3 · Decision (Steve, 2026-12-26)

- **FA-1 · What a refused save leaves in the browser. (a) Keep the last saved plan whole** — all or nothing, and the notice says the changes were not saved. (b) Only fix the message, and file the half-saved case. **Decided: (a), as recommended.**

## §4 · The fix

- **D-97.** Two small helpers in `MyDataEditor`: `mark()` marks the form as changed, and `edits(fn)` marks it and then runs `fn`. The eleven buttons go through `edits`. Choosing Couple on a couple's plan changes nothing and marks nothing.
- **D-98.** `saveToStorage` reads what is stored, writes the parts one at a time, and stops at the first refusal. It then puts back the parts it had written, those that shrink first, so that each fits in the room the old plan had. It reads them back to make sure.
- **D-96.** `saveToStorage` keeps the outcome: stored; refused with the earlier plan still whole; refused with no earlier plan; or refused and not put back whole. One function, `sayStored`, speaks for every path. A refusal is a notice that stays until it is closed or a later save works. It says the plan is in
  use for this visit only, says what the browser still holds, and points to Export Backup. My Data's own early *"✓ Saved"* is removed.
- The Field Manual's §13 gains a note, and the four version sites read v6.64.

## §5 · Tests

- **`t127` (new, both legs).** By parser: every button on My Data is marked or is named as changing nothing (extinction); every save is followed by `sayStored`, and nothing else flashes a *"✓"*. The save itself, against a storage that refuses each part in turn and one with a fixed amount of room and random
  plans: a refused save leaves the storage byte for byte as it was. Rendered: each button, and each path that stores a plan. In Chromium: storage really filled, storage blocked, and a phone's width.
- `t126` B-5, which pinned D-97, flips.
- Controls `qa/tools/controls_v664_saves.py`.

## §6 · Out of scope

- **The checklist, the theme and the other small settings** are stored one by one and still say nothing when refused. A browser that refuses them will normally refuse the plan too, and the notice then speaks.
- **A warning on closing the browser tab** while a plan is not stored. The notice has said so by then.
- **Another tab of the same app** filling the storage in the instant between a refusal and putting the old plan back. The notice then says the copy may be incomplete.

## §7 · Build record (v6.64, 2026-12-26)

**7.1 Built as decided.** Of the program's declarations, four differ from v6.63's: the save, My Data, the app's root and the Field Manual (`t127` A-7).

**7.2 Measured on the built page, with the browser's own storage really full.** A plan whose name had changed and whose expense table had grown by 4,000 letters was saved. v6.63 said *"✓ SAVED & APPLIED"* and kept the new name with the old expense table, and the next visit opened that. v6.64 says *"Not saved"*, the
storage is byte for byte what it was, and the next visit opens the earlier plan. With room made, the same save works.

**7.3 Found on the way.**
- The notice's red was too faint on one skin (Paper Sepia, 4.41 to 1 against the 4.5 the app holds to), so it stands on the page's own background, where every skin reads at 4.8 or better.
- "Use example data" stores no plan. A refusal from an earlier plan could have been said about it; the notice now asks first whether a plan was stored at all (`t127` E-14, E-15).

**7.4 A good save stores what it did.** The same parts, with the same text, as v6.63's (`t127` C-9).

**7.5 Not tested.** Safari, Firefox and a real phone.

**7.6 No second reader.** The checks are in `t127`; the change had no independent build review.
