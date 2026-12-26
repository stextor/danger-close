# SCOPE — the first change made on My Data is lost (D-95)

> ☑ **RETIRED — FULFILLED AT v6.63 (2026-12-26).** Built as written; §7 is the build record. Kept in the repo as the record of the cause and the fix.

| | |
|---|---|
| Status | **RETIRED — FULFILLED AT v6.63** (2026-12-26). Approved by Steve, 2026-12-26, as its own small release ahead of `docs/SCOPE_ROTH_BY_YEAR.md`'s Release 2. The build record is §7 |
| Items | MissingFeatures **D-95** (High; closed), **D-97** (new, found here; filed, open) |
| Written against | v6.62, source `14ad2e16943896900a238852df49a292`, built `0cee0f89b40276736e2e7a79fda19880`, repo `e42bf55` |
| Date | 2026-12-26 |
| Kind | A data-entry fault on one tab. No engine, no figure, no saved field |

## §1 · What is wrong

**The first change made on My Data after opening the tab, or after a save, is thrown away.** The box goes back to what it held, and everything typed after the first key lands on the old value.
- `XYZ` typed after "Spouse A" reads "Spouse AYZ".
- A year typed over another keeps the old one: selecting 2029 and typing `2031` reads `2029031`. Saved, the plan held 2086, because the loader brings an impossible year into range.

**Wider than filed.** D-95 was filed as the first *key*. Measured on v6.62 in Chromium, one first edit from the keyboard in every box of the example's My Data tab:

| Kind of box | Boxes | First edit lost |
|---|---|---|
| Text and number boxes | 211 | 211 |
| Dates | 2 | 2 |
| Dropdowns | 209 | 209 |
| Checkboxes | 35 | 0 |
| **All** | **457** | **422** |

The guided setup opened from My Data loses its first key too. The setup on the first screen is not inside the tab and is not affected. A phone, by touch, loses it the same way. The fault has been there since v5.9.1 (`3ed819c`), which added the *"● Unsaved changes"* notice.

## §2 · The cause

My Data marks itself changed from its outermost element: `onInputCapture` and `onChangeCapture`, each calling `setDirty(true)`. A *capture* handler runs before the handler of the box that was edited.

React listens for the two phases separately. When a person presses a key, the browser may run waiting work between the two listeners. The mark is waiting work: it redraws the tab, and the redraw puts each box back to the value the app holds, which is still the old one. The box's own
handler then reads the old value. Once the tab is marked, nothing redraws in between, so only the first edit is lost.

A checkbox is safe because React reads it from the click, which comes before the `input` event.

**No suite could see it.** An event made by a script runs both phases without a break, so the redraw waits until the box has been read. `t4`, `t37` and `t87` all edit My Data this way and all pass.

## §3 · Every place this could happen (by parser)

- Handlers in the capture phase: **two in the whole app**, both on that one element (`MyDataEditor`).
- `addEventListener` calls: two (`resize`, `beforeunload`), neither in the capture phase.
- `setDirty(true)`: those two sites and no other.
- `stopPropagation`: two calls, both on clicks in a dialog, so nothing stops an edit on its way up.

## §4 · The fix

One handler on the same element: **`onChange`**. It runs after the box's own handler, in the same step.

⚠ **Not the fix first recorded.** D-95's entry said to mark the change "in the bubbling handler", and the trial build used `onInput` and `onChange` together. That cures the text boxes and leaves every dropdown broken. A dropdown sends `input` and `change` as two events; its own handler waits for
`change`, and a redraw after `input` has already put the old choice back. Both were built and tried in Chromium: with `onInput` and `onChange` the first choice in the state dropdown was still lost; with `onChange` alone it was kept. React's `onChange` covers every kind of box.

## §5 · Tests

- **`t126` (new, both legs).** By parser: no capture-phase handler anywhere in the app (extinction); one mark, from `onChange`; no `onInput` on the tab; nothing stops an edit on its way up; no other declaration differs from v6.62's but the Field Manual. Rendered: each kind of edit still marks the
  form, asks before leaving and keeps a draft, and a save clears it. **In Chromium:** the first edit in every box on the tab.
- **`qa/tools/mydata_first_edit.py` (new):** the browser half. It edits one box from the keyboard, leaves the tab discarding the edit, comes back, and edits the next.
- `t125` P-6, which pinned the fault, flips.
- Controls `qa/tools/controls_v663_first_edit.py`.

## §6 · Out of scope

- **D-97, found here and filed.** A change made only with a button is never marked as unsaved. Deleting a row, Couple or Single, and the *works after retirement* buttons send no edit event. So leaving My Data does not ask, no draft is kept, and the change is gone. Older than v6.62; measured on it. It
  is a separate fault with its own fix at about ten buttons.
- **D-96**, the false *"✓ SAVED & APPLIED"* when the browser refuses to store the plan.
- **Plans already saved with a figure the fault left behind.** The app cannot tell such a figure from one that was meant. The Field Manual asks the reader to look over My Data once.

## §7 · Build record (v6.63, 2026-12-26)

**7.1 Built as written.** One line in `MyDataEditor`, the four version sites and a note in the Field Manual's §13. Of the program's declarations, only My Data and the Field Manual differ from v6.62's, and My Data only by that line (`t126` A-5, A-6).

**7.2 Measured on the built page.** The first edit lands in all 457 boxes, where v6.62 lost it in 422, and each one marks the form. A year typed over another is that year on screen and in the saved plan. The first key after a save, the guided setup, a mouse and simulated touch are right too.

**7.3 Found on the way.** That dropdowns were affected, which D-95 had missed, and that the fix it recorded would not have cured them (§4). And **D-97** (§6), which `t126` B-5 pins.

**7.4 Not tested.** Safari, Firefox and a real phone. The cause is in how browsers in general run waiting work between two listeners, so the others are expected to behave the same, but only Chromium was run.

**7.5 No second reader.** Earlier releases of this month had an independent build review. This one is a single line, checked in every box it reaches, and had none.
