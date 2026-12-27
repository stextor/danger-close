# Danger Close — Operations

**What this file is.** The operational appendix to the project instructions: concrete mechanics
discovered or confirmed while shipping releases, so a future session doesn't relearn them the hard
way. The ground rules, conventions, cautions, and voice live in the **project instructions**, which
are injected into every conversation; this file is the executable half and lives in project
knowledge.

**Read this before any build, fix, scope, or release — starting with §A.** Where a section repeats
a ground rule from the instructions, it is making that rule executable, not restating it.

## A. Anchoring to builds — by role, not by frozen hash

> ### ⚠ A0 · State nothing a command has not printed *this session* (added 2026-08-26)
>
> **No count, hash, file list, status line or test result goes into a deliverable, a chat message or
> a scope unless a command in the current session produced it.** Not "the suite was 2,641" — run it.
> Not "that scope is buildable" — open it. Not "the pool matches" — diff it. Recall is not evidence,
> and neither is a number that was true one release ago.
>
> This is a rule rather than advice because the week of 2026-08-26 produced **five** instances in one
> project, every one caught by a command and none by memory:
>
> | Asserted | Actually |
> |---|---|
> | a site census listed every place a label appeared | it was case-sensitive; the most prominent site was capitalised and missed |
> | a release had corrected its documents | `METHODOLOGY.md` still used the label the release deleted, three times |
> | a pool-vs-tree check was reporting drift | the script's `REPO` still pointed at a two-release-old clone |
> | `TAX_CONSTS` was the right home for a constant | that block is statutory-only and says so in its own header |
> | *"the previous doc-fix passed package_check 25/25"* | it was **never run on that package at all** |
>
> The last one shipped. The tell is always the same: a claim that feels settled enough not to check,
> which is exactly the claim that has gone stale. **Cheapest possible test — if a sentence contains a
> number or a state, name the command that printed it.**

The suite always compares two builds **by ROLE**, and the roles roll forward every release — so never
hardcode a specific version or hash as "the baseline." The live values live in the manifest and the
CHANGELOG, not in this file.

- **Current build** — the release being worked on / just shipped. The canonical working source. All edits,
  verification, and scope premises are against this.
- **Prior build** — the immediately-prior shipped release. The regression comparison baseline.

Every shipped release is frozen the moment it ships — you never edit a released build in place, you
supersede it with the next version. A frozen build's test legs are expected to show current defects as
their pre-fix state; that's correct, not a regression.

### A pre-build FRESHNESS CHECK is the first step of any build

Project knowledge is a flat pool with no version awareness: a stale `DangerClose.jsx` looks byte-for-byte
like a current one until you hash it. Before any work:

1. Read `PROJECT_KNOWLEDGE_INDEX.md` — it names the current version + its md5.
2. Hash the current `.jsx` in knowledge (`md5sum DangerClose-<current>.jsx`).
3. Compare to the manifest's md5, and cross-check the manifest version against what `CHANGELOG.md` says is
   newest.
4. **The suite comes from a clone, never the pool** — no `qa/` file is pooled from 2026-10-19 (§A2's box, §G). Diff the pooled
   documents and scaffold against a fresh clone; that is the step that is not optional.
5. **Match → proceed. Mismatch → knowledge is stale; refresh it before doing anything else.**

State the confirmed version + hash at the start of substantive work.

### A2. The freshness check covers the SUITE as well as the source (added v5.30)

> ⚠ **From 2026-10-19 the pool holds no `qa/` file** (the second ops package that day; `docs/SCOPE_UNPOOL_QA_CODE.md`, Steve's DC-1 to
> DC-4, all (a)). The suite, its harness and its tools are read from a clone — which every build already used, because `mk_runfolder.sh`
> needs the repo's tree — so a stale pooled test can no longer exist. **The check is now:** hash the pooled source against the Current
> table (steps 1–3), and diff the other pooled files (the documents and the four scaffold files) against a FULL clone — not `--depth 1`:
> `mk_runfolder.sh` and `package_check` K-5b read history. The offline fallback table holds only the pooled files' rows (the manifest's
> *Pooled file hashes*); the test and harness table is `docs/MANIFEST_ARCHIVE_test_hash_table_to_v6_20.md`, repo-only. **The narrative
> below is the history of why the suite once had to be hashed in the pool**: the clone-and-diff block is the live check, and where a
> passage below says the pool holds test or harness files (or `tools_fixture.jsx`), read it as true before 2026-10-19 only.

**Why this exists.** Until v5.30 steps 1–3 above hashed the `.jsx` sources and nothing else. No test
file had a recorded hash anywhere — not in the manifest, not in `TESTING.md`, not here. So a stale
test in the pool was invisible by construction, and one was: at the v5.30 build the pool's
`t8_invariant.mjs` was an older 35-check copy with 3 failing assertions, while the committed file had
38 and was green. The build halted at the baseline run and cost a session's budget to diagnose. The
app was never defective and the repo was always correct — **only the pool had drifted**, and the
freshness check as written could not see it.

A stale *source* is loud: the hash check catches it immediately. A stale *test* is quiet in the worst
way — it either fails against correct code and looks like a regression, or passes vacuously and hides
one. Treat the suite as part of the build's identity, not as scaffolding around it.

**Primary check — clone and diff. Zero maintenance, and it is what actually found the drift.**

```bash
git clone https://github.com/stextor/danger-close.git /tmp/ship    # FULL: K-5b and mk_runfolder.sh read history (was --depth 1 until 2026-10-19)
# for each file in the pool, compare to its committed counterpart
```

Any file that differs is either legitimately being changed by this release or is stale. **Say which,
before doing anything else.** This costs one command and needs no recorded numbers, so it cannot
itself go stale — which matters in a project where three separate blocks have drifted.

**Two mapping caveats, both real:**

- **The pool flattens repo paths.** `tools_fixture.jsx` in knowledge is `qa/tools/fixture/fixture.jsx`
  in the repo; the baseline suites live under `qa/qa-baseline/`. Match by content, not by path. The
  manifest's repo-path column is the map.
- **A file on one side only is not automatically drift — but ask why.** Both directions occur, and this
  bullet has been wrong in both. It read *"`probe_classify.mjs` exists only in knowledge"* until
  2026-08-20; the truth is the reverse and has been since v5.30 — that file was retired from the pool and
  now lives only in the repo at `qa/tools/probe_classify.mjs` (the manifest recorded this correctly while
  this line did not). **Run the comparison in both directions.** Pool-only files are usually
  packaging leftovers; repo-only files are usually history the pool deliberately doesn't keep
  (superseded `dom_entry_*`, retired probes, `validation/`, the built `index.html`) — but a *build input*
  showing up as repo-only is a defect, which is how `src/index.html` was found absent from the pool on
  2026-08-20 after §G had required it for eleven releases.

**Fallback when there is no network:** the manifest carries a per-file md5 table for the test and
harness files the pool holds. It is authoritative only as of the release that wrote it; prefer the
clone. Hashes live in the **manifest**, which is rewritten every release — not in this file, which is
only touched when mechanics change.

## B. The regression suite — layout and how to run it

The suite lives **in the repo**, not only in a sandbox. (It was lost once precisely because an earlier
version lived only in a session sandbox and was never committed.)

**Repo layout:** `qa/qa-baseline/` holds t1–t6 plus the harness (`env_dom.mjs`, `shim.txt`,
`mk_testable.sh`, `dom_entry_*.jsx`, `run_all.sh`, `cap_tabs.mjs`, `README.md`); `qa/` holds the feature
suites; `qa/tools/` holds the parser toolkit (§B1 — **not** suites, they assert nothing); `validation/` is
the older, separate public-constants suite (kept; different purpose). **It is NOT part of the release gate and §I does not ask for it** — that is deliberate, and stated here so nobody re-derives it as a missed step, the way `VERIFY.sh` read as one. ⚠ **Its runner is `run.cjs`.** It was `run.js` and could not run at all once `package.json` gained `"type": "module"` — node treats `.js` as ESM and rejects the CommonJS runner. Renaming was the whole fix; the file is byte-identical. Found 2026-08-25 during the Section E remainder sweep. At v5.49 the constants layer passes **48/48**, and **five of six** behavioral tests run (`smoke_entry` 26/26 tabs) — ⚠ **`deep_test` CRASHES** against a moved Roth solve-for button, leaving that directory's only modelling assertions unchecked; repairing it was deliberately out of scope. ⚠ `run.cjs` is a **tenth** jsdom environment — E-6 counts nine, correct for `qa/`; project-wide it is ten, and this copy has never been audited against §C's traps.

**Setup** (from a folder holding the two version `.jsx` files next to `qa/`):

1. `npm ci` with **`qa/harness/package.json` + `package-lock.json`** at the folder root, then the scaffold's own `package.json` and
   `package-lock.json` copied back over them *(from the ops package of 2026-10-12, E-29 (i): the harness is LOCKED — the 184 packages
   v6.07's suite ran green on, jsdom 29.1.1, esbuild 0.28.2 and acorn 8.19.0 among them. Through v6.07 this step was
   `npm i esbuild react react-dom d3 xlsx mammoth jsdom acorn acorn-jsx acorn-walk` with no versions, so each run folder resolved its
   tools fresh and two sessions could test on different jsdom versions. The three acorn packages joined that line at v5.31 —
   `qa/tools/*.cjs` require them. To move a harness version, change the pair, run the full suite, ship them together.)*
2. `./qa/mk_testable.sh <prior> && ./qa/mk_testable.sh <current>`
3. `npx esbuild qa/dom_entry_<ver>.jsx --bundle --format=cjs --platform=browser --loader:.jsx=jsx --jsx=automatic --outfile=qa/dom_<ver>.cjs`
4. `./qa/run_all.sh <prior>` · `./qa/run_all.sh <current>` · `./qa/run_all.sh parity`

**Run layout gotcha:** the repo stores the baseline at `qa/qa-baseline/`, but the harness runs from a
**flat working folder** — sources at the root, every test + harness file together in a single `qa/`.
Copying the repo layout verbatim and running it fails. The qa-baseline README carries the exact shape.

⚠ **DO NOT ASSEMBLE THAT FOLDER BY HAND. Run `./qa/mk_runfolder.sh <prior-tag> <cur-tag> [--git | <prior-source.jsx>]
[outdir]` from a FULL clone** (added v5.68; from 2026-09-28 the prior source is resolved from the clone's git history by the
md5 the manifest records for that version, and a file given instead is accepted only if its md5 matches; from v5.81 a third
argument that does not end in `.jsx` is the OUTPUT folder, so `mk_runfolder.sh v580 v581 /tmp/run` does what it reads as).
**Registration:** `vercensus.cjs` does not scan `.py` files — the Python suites (`t45`, `t47`) are registered by hand, by adding the
new tag to their `KNOWN_VERSIONS` (found at v5.80, when `t45` alone would have reported "not registered"). Steps 1–4 above are what the script does,
and they are kept here because they document the mechanism — but the script is the thing to run, and
where the two disagree the script is what was last measured. It also carries the three inputs this
prose has never named: the **prior leg's `.jsx` is not in the repo** (the tree holds one source, the
current build, and this repo has no tags), the dependency line needs **`d3 xlsx mammoth`** because the
app imports them, and `t29` resolves its fixtures from `tools/fixture/` **in preference to** a flat
copy, so a flat copy looks applied and is not.

**Why a script and not another paragraph.** The shape above was already written down in two places
and was still diagnosed from scratch twice: at v5.66 ten feature suites reported `0 passed, 0 failed`
— an empty set that reads as green (§B2) — and at v5.67 six suites reported `DIED`. Each cost a large
share of a session. **A rule with no way to execute it is how §I's hash-row obligation rotted for
eleven releases**; prose alone would have repeated that. The script fails loudly on every missing
input rather than producing a folder that runs most of the suite, and it self-checks sixteen required
inputs before it reports ready. Its negative controls are `qa/tools/controls_v568_runfolder.sh`
(22 checks, every one shown to fire), which asserts nothing in the app and is counted in no release's
total.

⚠ **One install, not several.** A later `npm install <one-package> --no-save` PRUNED `jsdom`
mid-session at v5.67 and killed six suites a second time in the same day. From 2026-10-12 the one install is `npm ci` from the
harness lock; `controls_runfolder_prior.sh` G asserts the run folder's tree is the lock entry for entry, and H that a harness
`package.json` out of step with its lock is refused.

⚠ **Run the suite in ONE turn, detached, one run at a time, and trust only a fresh sentinel (added 2026-09-21, at the
v5.74 build).** Measured in the sandbox: a job started with plain `nohup … &` is killed when the tool call that started it
returns (control: a `setsid` twin of the same probe kept running). A `setsid nohup … < /dev/null &` job survives the call,
but **what happens across a turn boundary is not reliable**: after an hour-long gap between turns the job was gone; after a
gap of about a minute an earlier run was still alive and resumed — and because the new run was being built in the same
folder, the old run's negative controls ran against the half-built new folder, reported 3 of 9, left mutant files in it,
and wrote the sentinel the new run was waiting for. So: start a full run (~14 minutes) and wait for it inside one turn;
before starting one, check `ps` that no earlier run is alive and stop it; give each run its own folder, logs and sentinel;
and never read a sentinel or log older than the run you started. `pgrep` is no substitute — its pattern can match the
checking command itself. The first v5.74 session recorded a lost run as a `pgrep` self-match; these facts explain it better.

⚠ **Build `index.html` into the clone BEFORE `mk_runfolder.sh` (added v5.94).** The run folder copies the clone's built page, and `t45`, `t47`
and `t48` test that page, not the source. A folder built before the release's `index.html` carries the PRIOR build's page. At v5.94 the
suite was started that way; `t45` and `t47` failed `0-2` (the footer must name the current version) — loud, because that guard exists, but
it cost a re-run. Order: stage source → build and smoke-test `index.html` → place it at the clone root → build the run folders → run.

### B1. Census and site-count questions go through `qa/tools/`, never greps

**A grep is not an answer to "how many sites?" or "where is this used?"** Grep line-number and identifier
claims in this project have been wrong repeatedly — a grep cannot see scope, cannot tell a definition from
a reference, cannot tell live code from a string literal, and silently mis-reads the one-line `DOCS_HTML`
blob. AST resolution has not been wrong. Run the tool and cite its output.

| Tool | What it answers |
|---|---|
| `funcmap.cjs` | where functions begin and end — line numbers move every release, this is how you re-find things |
| `census.cjs` | identifier / property / string hits **with the enclosing scope chain** |
| `diverge.cjs` | normalized-fingerprint comparison — aimed at this project's recurring duplicated-expression failure |
| `residual.cjs` | narrow: hardcoded to `balance − roth − trad`. Ages out once that consolidation lands |

They live in `qa/tools/` deliberately, **not** top-level `qa/`: they assert nothing and must never be
countable as checks. A release's check count includes zero of them.

**These tools are now tested.** `qa/t21_tools.mjs` runs all four against
`qa/tools/fixture/fixture.jsx`, a file built to contain every case where a line-grep and an AST walk
disagree: identifiers in comments, substrings inside strings, template literals, computed vs dotted
member access, object shorthand, shadowed scopes, nested function depths, JSX attributes and children,
a one-line blob standing in for `DOCS_HTML`, and two decoys the residual matcher must REJECT. Every
expectation was hand-counted from the fixture first and adjudicated by reading it where tool and hand
disagreed — never by editing the expectation until it matched. **56 checks, negative-controlled eleven
ways** — the original six (breaking kind classification, scope attribution, depth tracking, fingerprint
normalisation and the residual matcher each fire; so does reflowing the fixture by one line), plus five
in `qa/tools/controls_t21_censusp1.sh` for Section F. ⚠ *This figure read **49** until 2026-09-14 while
`TESTING.md` read 50 — a third uncorrected copy of a drift `TESTING.md`'s own parenthetical already
records. Rolled from suite output.*

So an unexpected result from these tools IS now a finding on its own — provided `t21` is green. The
fixture's line numbers are load-bearing; add cases at the END only.

⚠ **THE WARRANT REACHES FOUR TOOLS OF SIXTEEN.** Measured by AST 2026-09-14: `qa/tools/` holds
**sixteen** tools that parse with `acorn`, `t21` covers **four**, and **none of the other twelve is
reachable by `fixture.jsx`** — eight need a directory fixture, three need a `STATE_RULES` table, and
`census_p1.cjs` runs but answers zero to all fifteen of its questions, so a sabotaged copy produces
byte-identical output. **An unexpected result from one of the twelve is still a reason to hand-check,
not a finding on its own.** `TESTING.md` carries the named list with a reason per tool; it is not
repeated here, because two copies of this answer is the drift this project keeps recording. `t21`
Section F pins `census_p1`'s header and carries a **disclosure guard** that goes red if the fixture
ever reaches it.

⚠ **One defect is pinned, not fixed** (`t21` §A4, OPERATIONS §D). `census.cjs` reports a position
TWICE where two AST nodes share one source range — object shorthand `{ x }` and export specifiers
`export { x }`. Its output is literally accurate (it says "AST hits", and there are two nodes) but
§B1 sells it as a SITE count and scope documents quote it as one. On v5.25: `otherAccounts` 17 AST
hits → **15 distinct source sites**; `positions` 49 → 46; `taxType` 56 → 55; `total401k` 44 → 43.
"17 hits" is quoted in `SCOPE_OTHERACCOUNTS_TAXTYPE_v5_25.md` §3 and the v5.26 scope §4. **The error
direction is safe** — it over-reports, sending a reader to more sites than exist, never fewer.

### B1a. §B1 covers the SUITE too — and the question a grep cannot even ask (added 2026-08-29)

**Two gaps in the section above, both found the same day, both by a grep that returned a confident
wrong answer.**

**First: this rule is not scoped to the app source.** The four tools point at `DangerClose.jsx`, so
§B1 read as a rule about the app and the suite read as exempt. It is not. A claim about what the
*suite* asserts — which builds a gate covers, whether any assertion names a string a release
removes — is a census claim and takes the same treatment. `acorn` + `acorn-jsx` + `acorn-walk` are
already dependencies (§B setup step 1) and parse the `.mjs` suites directly. **A walk that collects
every `Literal`, `TemplateElement` and regex node across `qa/` is roughly twenty lines and is the
correct instrument.** Note it must run from a directory where `acorn` resolves.

**Second, and the one with no workaround: a grep cannot execute a regex.** The suite matches
rendered copy with regex literals. When a release rewrites that copy, the only question worth
asking is *"does the new text still match this matcher?"* — and grep cannot ask it. It can at best
find the matcher; it can never evaluate it. **Extract every regex literal in the suite by AST and
run each one against the old and the new text.** The output is a candidate list, not a verdict:
expect false positives from matchers that never see the text in question (a number-formatting
`/,/g`, an account-name classifier), so every candidate is read before it is called a finding.

**The instance.** A v5.54 search for `INCOME-LIMITED` across the suite returned zero hits and was
reported as evidence that the release created no §B2 stale-copy lock. The live matcher is
`t29_boundaries.mjs` L175 `/income[- ]limited|income limit/i` — **case-insensitive**, which is the
§A0 failure repeating as a property of greps rather than of one census. Re-run by AST with the
regexes executed, it showed `t29`'s F-6 guarded set dropping from **five** members to **four**
(NJ's rewritten note leaves the set; NM, RI, VA, WI remain). F-6 asserts `length > 0`, so it still
passes — **a near-miss, not a failure, and no gate decision changed.** But F-6 is the empty-set
guard whose own comment calls it *"the one that would have failed quietly,"* the four survivors are
exactly the states D-3 reword next, and `t29` is ungated so it bites every leg.

**What the same pass confirmed clean**, and could not have been trusted from a grep: 19 entries
with `excl65 > 0` and **0** without a dollar figure on both builds (so §2E L467 holds and the
stop-report's decision to *date* the MD/ME figures rather than drop them was right); 8 partial-SS
states with **0** notes missing an SS mention on both builds; and the §13 copy's claim of
**"nineteen states"** carrying a 65+ exclusion, verified by counting the AST rather than the prose.

**The tell, as always:** a search that returns *nothing* feels like an answer and is the cheapest
possible thing to get wrong, because there is no output to sanity-check. A zero from a grep is not
a finding. A zero from a parser is.

**⚠ Since 2026-09-15 the matcher exists ONCE** — `NOTE_MATCHER` in `qa/tools/state_sets.cjs`
(SCOPE_STATE_SET_SELECTOR stage 1). The two selectors (`t29` F-6, `t35` D-7) now take membership from
that module's `IN_LAW` list, not from prose; the six phrase PINS (`t35` D-7a–D-7d, `t10`'s two
`[BY DECISION v5.59]`) still execute the shared matcher, because for them executing it is the assertion.
**Two consequences for the census above.** `sel_census.cjs` counts regex *literals*, so it now reports
**2** sites and no longer sees the six pins; `qa/state_sets_check.mjs` S-8 is what witnesses them (by
AST: exactly one literal copy, and the pins' `NOTE_MATCHER.test(R.XX…)` calls). And **`t29` is in the APP
total** — its header said otherwise until the same package, which is why that package's new checks went
to a tooling suite rather than into `t29`.

### B2. A green suite is not evidence of coverage — measure it, don't infer it

**A suite passing tells you nothing about what it would have caught.** Coverage is a property that has
to be *demonstrated per claim*, and the only demonstration is a negative control: break the thing on
purpose and watch the suite fail. If nothing fails, the coverage was imaginary.

The case that established this, 2026-08-11: preparing the Engine D hoist, a **+10% inflation
perturbation inside Engine D moved `totalDrawn` by $50,320 — and the entire 757-check suite stayed
green.** `t4` (90 checks, walks the DOM including the Withdrawal tab) passed. `t12` (23 checks, *named*
`t12_engineD_survivor`) passed. Engine D's figures had never had discriminating coverage, and nothing
in the suite's output said so.

Three rules follow:

- **A suite's name is not a coverage claim.** `t12_engineD_survivor` discriminates on *survivor*
  behaviour — its header records failing 8 assertions against pre-fix v5.11 — but not on Engine D's
  figures generally. Read what a suite asserts, never what it is called.
- **A scope must not assert that an existing suite witnesses a change without testing that it does.**
  The v5.23 scope claimed `t4` and `t12` would witness the hoist. Both claims were false, and were
  caught only because the negative control was actually run rather than assumed.
- **When a negative control does not fire, that is the finding** — stop and investigate. Do not adjust
  the control until it fires; work out what the suite is actually blind to, and say so in the release
  notes rather than shipping on a green number that means less than it looks like.
- **A disclosure assertion becomes a LOCK the moment its disclosure becomes false.** Added v5.27,
  from a defect it caused. Assertions that check copy is PRESENT — "states no RMD is generated",
  "names the direction of the error" — are correct while the disclosure is true and actively harmful
  afterwards: they hold the stale text in place and go green *because* it survived. v5.26 falsified
  three such statements, inverted the ones guarding the Withdrawal tab and My Data, and missed the
  Field Manual set — and that miss is what let a self-contradicting manual ship. **When a release
  falsifies a disclosure, find EVERY assertion that asserts its presence and invert them in the same
  release.** Grep the suite for the sentence, not just the source.
  **And gate the inversion to the builds it is true for.** (Added v5.28, from the defect the v5.27
  fix itself caused.) Inverting an assertion without gating it applies the NEW expectation to EVERY
  frozen leg, including builds that legitimately still contain the old copy — the prior leg then
  stops replaying green and the release notes state a total the suite will not produce. A defect PIN
  asserts old behaviour on an old build deliberately; this is the opposite, and the two are easy to
  confuse. Each leg asserts the copy that was true for its own build.

This is the same failure class as §M's instrumentation ceiling, one level up: **§M is about what
*cannot* be measured, B2 is about assuming something *is* being measured when it is not.**

### B2a. Traps that lived only in documents leaving the pool (carried 2026-10-11)

Moved here verbatim when the manifest's superseded ship notes went to `docs/MANIFEST_ARCHIVE_notes_and_lists_to_v6_03.md` and
`FlawsToFix-v5_69-Phase1.md` left the pool (both repo only): each states a standing rule or trap rather than history, and no pooled
document carried it. Dates and figures are as first written and were **not re-measured** in the move; re-measure before relying on a
number. The first four are from the ship notes, the fifth from the Phase 1 audit; one more (the truncated-hash lesson) is in §I.

> ⚠ **A FIXTURE THAT CANNOT REACH A BEHAVIOUR MAKES EVERY ASSERTION ABOUT IT VACUOUS — and the
> suite reports green either way.** Four instances found in two weeks, which is why this is here
> rather than in a CHANGELOG entry: `t2`'s parity fixture supplied no Other-accounts fields, so
> v5.47's HSA fix was worth $0 on it; and three §86 controls (the half-cap in Engine C, the half-cap
> in the Roth tab, the middle tier in Engine C) each reverted correct code that NO household in the
> suite could reach. In every case the code was right, the assertion was right, and the fixture
> could not exercise the line. **A green suite is not evidence of coverage; a green suite on a
> fixture that reaches the code is.** When adding an assertion, prove the fixture enters the region
> — `t25` §F/§G and `t27` §A show the idiom, and `t25`'s first §F draft checked ZERO rows and passed
> until its own anti-vacuity assertion caught it.

> ⚠ **Three fixtures cannot see item 5, by construction — this is a live trap, not history.**
> `t2`'s parity fixture builds its portfolio from `positions` only, and `t17`/`t18` both do
> `P.otherAccounts = []`. `othHsa` is 0 in all three, so item 5 is worth **$0** on them and the
> MC-parity guardrail's 9/9 is NOT evidence about it. Any future scope premise that reaches for
> those fixtures to measure an Other-accounts behaviour must build its own household first.

*(Item 5 is v5.47's HSA change. Written at v5.47; the parity count has since grown to 10.)*

> ⚠ **`t13` LOOKS like `t14` and is NOT — do not apply `t14`'s drift correction to it.** Measured
> 2026-08-23, after a recommendation to do exactly that was made and withdrawn. `t14`'s households
> drift ~$4K/yr, so subtracting one year of drift is right there. `t13`'s are purpose-built and do
> not drift: case 1 moves +$2K, and case 2's `d-2` year is a **one-off −$63K step**. Applying the
> correction takes case 1 from margin 2.26 to 0.26 and case 2 from 1.74 to **−61.26**. It would have
> broken the suite.
>
> `t13` does carry a *related* defect, from a different cause. Counterfactual, both deaths pushed
> past the horizon: the isolated death effect is **$17,100.81** on case 1 against an expectation of
> $13,260.00. Decomposed — holding both spouses alive and removing spouse B's check gives **exactly
> $13,260.00**, so the **$3,840.81 residual** is not the SS term. The death also rolls the deceased's
> Traditional balance to the survivor and recomputes RMDs on the survivor's age; case 1's survivor is
> younger (larger divisor, smaller RMD, MAGI falls further), case 2's is older, which is why case 2
> lands at −$0.61K instead. So the check is NAMED for the SS loss while MEASURING SS plus the
> rollover, and its ±$4K band absorbs the difference. Margins are 2.26 and 1.74 — healthy next to the
> 0.74 and 0.08 that made `t14` urgent — so this is recorded, not fixed. The fix is a counterfactual
> anchor, and `t13` is DOM-driven, so that is a scope rather than a ride-along. *(✓ **Done in the ops package of 2026-10-12** (E-29 (b),
> `docs/SCOPE_E29_BCGI_OPS.md`). `t13` §E runs both cases through Engine C directly: the death effect (counterfactual, same year) equals the
> SS term plus the rollover's RMD change to the cent, the SS term equals 85 % of the smaller check to the cent, and each engine run is tied
> to its DOM row. At v6.07: case 1 $17,082.82 = $13,260.00 + $3,822.82, case 2 $12,653.31 = $13,260.00 − $606.69. The DOM check keeps its
> ±$4K band, renamed to what it reads.)*
>
> ⚠ **`t14`'s Engine C magnitude checks were re-anchored at v5.47** after measurement showed they
> had been differencing raw year-over-year MAGI while the household's MAGI also rises $3,959/yr
> from RMD growth. Both passed for eleven releases with a structural offset inside their ±$4,000
> bands ($740 and $80 of margin left at v5.47). They now subtract one year of drift. A tolerance
> that has never been examined is not the same as headroom.

> ⚠ **`t10`'s printed section labels OVERLAP — do not total that suite by adding them up.** `pass`
> is one running counter across its blocks, and until v5.47 the "2B" line evaluated `pass-pass2A`
> at print time, so it reported 2B+2C+2D+2E while the 2D and 2E lines reported those blocks again.
> Adding the four labels gives **211**; the true total, printed on `t10`'s own total line, is
> **163**. The v5.47 session made exactly this error and nearly published a false finding that
> v5.46 had under-reported its suite by 96. The label is fixed, but the general rule stands: read
> a suite's own total line, and if it disagrees with the sum of its parts, that disagreement is
> the finding.

*From `FlawsToFix-v5_69-Phase1.md` (v5.69), the third of its harness notes:*

> 3. **The DOM bundle is CommonJS (sloppy mode); the shipped build is an ES module (strict).** A write to a property
> of a primitive is silently ignored in the harness and throws in the browser, so the *first* throw inside
> `applyLoadedData` can come earlier in the real app than in the probe. The outcome class reported in A-4 —
> a throw before `saveToStorage` — is the same either way.

## C. Environment traps encoded in the harness — do not "simplify" them away


**C0. `DOCS_HTML` is one line, and an anchored edit is only half the job.** (Added v5.27.) The Field
Manual blob is a single line of **142,990 characters — 144,111 UTF-8 bytes — at v5.30** (it was
142,885 chars / 144,008 bytes at v5.29). **Re-measure it rather than quoting these**; they move with
every edit inside the blob.

⚠ **Characters and bytes are not the same number here, and the gap has caused confusion.** The manual
is full of en-dashes and em-dashes, which are three bytes each in UTF-8, so the byte count runs about
1,100 higher than the character count. The v5.30 scope recorded "144,008 characters" — that was the
**byte** count, correctly measured and wrongly labelled. When you record a figure, say which one:
`node -e 'const L=...; console.log(L.length, Buffer.byteLength(L,"utf8"))'`. Convention already requires quote-free anchors when
editing inside it. That is necessary and NOT sufficient: an anchored replacement is correct about the
span it replaces and **silent about the text that follows it**, which on a line that long is invisible
in every normal view. v5.26 replaced the first half of a sentence and left the second half — the
v5.24 disclosure, now false — standing one clause after its own correction.

**After any edit inside `DOCS_HTML`, print the full surrounding sentence back and read it.** And for a BOUNDED edit — one that replaces a SPAN between two markers rather than a single string —
**assert both markers are unique, assert the end follows the start, and print the span length and the
net file delta before writing.** (Added v5.28.) A bounded edit whose end marker resolves somewhere
unexpected deletes everything between, silently: the first attempt at v5.28's third edit removed
25,000 characters, a quarter of the manual. The parse check caught it only because the deleted span
left the string literal unterminated — a balanced deletion would have parsed and shipped. Not the
replaced span — the passage. One `node -e` slice of ±400 characters around the edit point is enough,
and it is the only thing that would have caught this.

- **Seed `Math.random` BEFORE importing the app bundle.** d3-random captures `Math.random` at module-load
  time; a post-import override leaves the Monte Carlo's noise draws on the real RNG and silently destroys
  determinism, making "parity" tests meaningless.
- **Stub `globalThis.URL.createObjectURL`, not just `window.URL`.** The CJS DOM bundle runs in Node scope,
  so the backup-export handler resolves bare `URL` to Node's global; stub both or the export-capture never
  fires.
- **Same trap, second instance: stub `globalThis.FileReader`, not `window.FileReader`** (hit at v5.71).
  The app does a bare `new FileReader()`, which the bundle resolves on **`globalThis`**; jsdom installs
  `FileReader` on **`window`** only. Stubbing `window.FileReader` leaves the import path unreachable and
  the whole group **vacuous** — and vacuous in the worst direction, because it "passes" on the prior leg
  for the wrong reason and so reads as a clean parity result. ⚠ **A stub on the wrong global is
  indistinguishable from a working one by the test's own output**, which is why `t37`'s IM group carries
  a **setup check** asserting the stub is reachable before the group runs: it cannot go vacuous silently.
  Any future stub of a DOM constructor gets the same treatment — `globalThis` first, and a setup check.
- **`applyLoadedData` takes a WRAPPER object — `applyLoadedData({ portfolio: P })`.** Passing the portfolio
  bare is a **silent no-op**: nothing throws, and the test runs against the previous household while
  appearing to configure a new one. (Cost a full probe cycle at v5.11.)
- **`applyLoadedData` does NOT re-run the Monte Carlo** (added v6.11). The three retire-year simulations (`simData`) are rebuilt
  only on mount and when the scenario preset or the Social Security haircut changes. A test that loads a household and then reads anything
  driven by the success rate — the Ranking tab's readiness row, a success figure, anything built on `current` — reads the PREVIOUS
  household's run, and nothing says so. This is how F-19 was mis-measured at filing (TOP 15% recorded; TOP 18% with the sims re-run).
  `t74`'s `rerunMC()` flips the preset away and back on the Monte Carlo tab and waits for the buttons to re-enable; its **B-1 is a setup
  check** that two households which must differ do differ before any readiness check counts. Any new suite reading MC-driven output after
  `applyLoadedData` does the same.
- **The DOM bundle is a SECOND copy of the app module** (added v6.12). `dom_<ver>.cjs` bundles its own `app_<ver>.jsx`, so a suite that
  imports `app_<ver>.mjs` AND mounts the DOM holds two independent sets of module globals: `applyLoadedData` on one changes nothing in the
  other, and the rendered tab reads only the bundle's. Read the household the tab rendered through **`window.__g`** (the entry shim sets
  it), never through the ESM module's `__g`. `t75`'s first draft did the latter and compared the example's 25-row Withdrawal table with
  the ESM module's last fixture, a 16-row single household. Its **E-1 setup check** caught it: the rendered Year and EOY Portfolio
  columns must equal the engine's for the arguments chosen before any rendered value is compared. Any new suite that reads a rendered
  figure against an engine call does the same.
- **`applyLoadedData` mutates module-level globals, so React does not re-render.** If the target tab is
  already active, clicking it again changes no state and the panel keeps rendering the PREVIOUS
  household's figures — a test that passes while comparing a configuration against itself. Park on a
  different tab after reconfiguring, so navigating back forces the re-render.
- **Read windows must clear the panel's prose.** DOM assertions that slice N characters after a header
  break silently when disclosure text is added between the header and the numbers: the figure falls
  outside the window and parses as null. Size windows with headroom.
- **Anything added to `shim.txt` MUST use the guarded `_g("name")` form.** `mk_testable.sh` splices the
  shim into **every** version, including prior-release legs that predate whatever you just exported. A
  bare shorthand (`myNewThing,`) throws `ReferenceError` on any build where that identifier does not
  exist, and the leg will not load at all. Use `myNewThing: _g("myNewThing")`, as `contribAccrual` and
  `retireStartBalances` already do. *Observed 2026-08-11 exporting a newly-hoisted engine: the current
  leg was fine, the prior leg's CJS DOM bundle died on import.* **Note what did NOT catch it — parity
  passed 8/8 first**, because `t2` uses the ESM bundle and only the CJS bundle threw. A green parity is
  not evidence that the harness is intact.

**C2. `dobA` / `dobB` must be `"YYYY-MM-DD"` STRINGS — an object is silently ignored.** (Added
v5.35.) `buildPlanTimeline` parses them with a helper that returns `null` unless the value is a
string, then falls through to the master-prompt parse and finally to a hardcoded default. A fixture
supplying `{ year: 1962, month: 6, day: 1 }` therefore plans a DIFFERENT household than it declares,
with no error and no warning — measured at v5.35: `t20`'s `ownedA` block resolves to dobA 1964 /
dobB 1966 against the 1962 / 1964 it writes. **The app is correct** — it reads the shape its own My
Data form produces — so this is a fixture trap, not a defect, and it belongs with the `asOfYr` and
wrapper-object traps above rather than in the findings list. Two suites carried it (`t20`, `t7`);
both were converted at v5.37 to the strings their runs resolve to (`"1964-01-01"`/`"1966-01-01"`,
measured value-identical — E-17 closure records the method and figures). The trap itself is
unchanged in the app, so the rule stands: **sweep any fixture for object-shaped dates before
trusting an age-keyed expectation**, and use the string form in anything new. If `t20`'s dobs are
ever changed again, its E2 exact invariants are regime-bound (full pool exhaustion) and MUST be
re-derived, not carried.

### C1. The jsdom environment is duplicated EIGHT times — audit outstanding

> ⚠ **Re-counted at the census of 2026-10-08 (v5.97): NINE in `qa/`, TEN in the repo** — inline `new JSDOM` in `domdiff_withdrawal.mjs`, `smoke_built.mjs`,
> `t9`, `t11`, `t12`, `t13`, `t14`, `t16`, plus `env_dom.mjs` itself, plus `validation/run.cjs`; **29 files now import `env_dom`**, not four. The count below
> and its list are the 2026-08-11 record. `ARCHITECTUREIssues.md` E-6 said nine while this section said eight — the two-documents-disagree
> pattern; the census is the reconciliation. The trap-by-trap audit of the copies is still outstanding (E-6).

`env_dom.mjs` exists but is imported by only four files: `cap_tabs.mjs`, `t4`, `t5`, `t6`. The other
seven stand up their own inline jsdom: `smoke_built.mjs`, `t9`, `t11`, `t12`, `t13`, `t14`, `t16` —
eight copies of the environment setup in total, counting `env_dom.mjs` itself.

**This matters because every trap above would need fixing in eight places to hold everywhere, and
which copies carry which fix has never been audited.** A suite running without the `Math.random`
seeding fix, or without the `globalThis.URL` stub, fails in ways that look like defects in the app.

Counted by AST 2026-08-11. *(An earlier note said seven and listed only three importers — it missed
`smoke_built.mjs` and `cap_tabs.mjs`. Recount before relying on the figure; the point is the
duplication, not the exact number.)* The audit is cheap now that `qa/tools/diverge.cjs` exists and is
a candidate for its own small scope.

### C3. The run folder IS a clone, so its artifacts get committed (added 2026-08-27)

**The flat working folder of §B and the repo checkout are the same directory**, so `git add .` in a
run folder sweeps the aliases and build products in with the real changes. This is not hypothetical:
at the **v5.52 ship the root `DangerClose.jsx` alias was committed**, and it was caught only because
the §F verification diffed two clones file-by-file — 24 files had changed where the package held 23.
Nothing in the release path would have reported it.

**Why that one mattered more than it looks.** `t8`, `t14`, `t16`, `t19` and `t22` read
`../DangerClose.jsx`. With a copy committed, those five suites run from a clean clone against
*whatever that copy holds* — identical to `src/DangerClose.jsx` on the day it lands, and **stale from
the next release onward**, reporting green against an old build. Same shape as the v5.30
`t8_invariant` drift (§A2) and the same reason: a test input that can go stale silently. The
missing-file error IS the signal — TESTING.md says so — and a committed copy deletes it.

`.gitignore` now carries root-anchored rules for the four artifact classes, verified three ways:
zero of 232 tracked files become ignored, every artifact is caught, and a seeded run folder that
staged **8 files** before the rules stages **none** after. ⚠ **The leading slashes are load-bearing**
— `/DangerClose.jsx` must not become `DangerClose.jsx`, which would also ignore `src/`.

⚠ **SECOND INSTANCE, by a different path — the v5.68 upload (recorded 2026-09-10).** Six
`qa/qa-baseline/` files — `t1_units.mjs`, `t3_roth.mjs`, `t4_dom.mjs`, `t5_storage.mjs`,
`t6_single.mjs` and `dom_entry_v568.jsx` — were committed **at the repo root as well as at their real
paths**, byte-identical to them. Not a run folder this time: the web upload, which does not carry a
folder unless it is given one. Caught the same way as v5.52 and only that way: the §F clone diff found
**39 changed paths where the package held 33**. Removed in six commits ending `e684106`.
**Its cost was different, and quieter.** No suite read the copies (`mk_runfolder.sh` assembles from
`qa/` and `qa/qa-baseline/` only), so nothing went stale-green. But `package_check` **E-1b** matches
knowledge files to the repo by BASENAME and skips any name with more than one candidate
(`if (cands.length !== 1) continue;`), so **for as long as the copies stood, E-1b was silently blind
to all six** — a gate switched off by a duplicate, with nothing printed. `.gitignore` cannot help: the
upload path is not the run folder, and the rule below forbids ignoring these names anyway.
⚠ **`package_check` has no check for committed paths OUTSIDE the package** — it verifies the package's
own files, and the clone diff is the only thing in the release path that sees an extra one.
**✓ SCOPED AND BUILT, 2026-09-14 — as `D-3`.** This paragraph previously read *"still unscoped,
now deliberately so"*, deferred because *"the first census of that ran to 68 candidates of which 64
were false positives"*.

⚠ **THAT DEFERRAL REASON WAS AN ARTIFACT OF THE QUESTION, NOT A PROPERTY OF THE REPO, and it cost
the gate a release.** The 68/64 census matched **BASENAMES**, and `index.html` and `README.md` are
multi-path by design. Asking instead which tracked paths hold **BYTE-IDENTICAL CONTENT** — which is
what the v5.68 defect actually was, *"byte-identical to them"* — measures **0 groups** on the clean
tree and **5** when five `qa-baseline` files are re-committed at the root to simulate it. Zero false
positives, five true ones.

This is the fourth time in this project a **reason** has rotted while its **entry** stayed correct
(see §H's egress comment, corrected the same day). The entry said "unscoped" and was right; the
reason said "expensive" and was wrong, and nobody re-measured it because the entry read as settled.
**When deferring something, the re-measurement that would overturn it is the thing to write down.**
Two basenames are multi-path by design and long-standing, so E-1b cannot see them either:
`index.html` (root artifact + `src/` template, §N) and `README.md` (root, `qa/qa-baseline/`,
`validation/`). *(✓ **Closed in the ops package of 2026-10-12** (E-29 (c)): E-1b now resolves a name with zero or several basename
candidates through the manifest's hash-row path cell — `index.html` → `src/index.html`, `README.md` → `README.md`,
`tools_fixture.jsx` → `qa/tools/fixture/fixture.jsx`, `qa-baseline-README.md` → `qa/qa-baseline/README.md` (rowed that day) — and
names anything still unresolved. Controls P72 (retired 2026-10-19: no renamed pool file remains) and P73.)*

⚠ **THIRD INSTANCE — the v5.71 upload (recorded 2026-09-14), and the worst of the three.** Seventeen
files — `qa/runsuite.sh`, `qa/smoke_built.mjs` and `qa/t23`–`qa/t37` — were committed at the repo root
**instead of** their real paths, not *as well as* them. `qa/qa-baseline/*` and `qa/tools/*`, one level
deeper, landed correctly. So the committed `qa/` still held the **v5.70** suite: it could not test its
own release. `package_check` scored **44 passed, 2 failed with both failures documented as expected**
and named none of it; the defect was found by diffing the package against the repo by hand.
**This is the instance that is `instead of` rather than `as well as`**, which is why it was catchable
where v5.68 was not: the number that would have named all 17 was already computed and already printed
as an informational line. `D-1` gained its post-ship completeness complement in response (§I).
⚠ **That fix closes THIS shape and not the v5.68 one above.** `changed.length === 0` asks *did every
packaged file land at its path*; in the v5.68 case every packaged file did, so `changed` is 0 and the
new assertion passes clean. The three instances are one shape seen three ways and only two of the
three are gated.

⚠ **FOURTH INSTANCE — the v5.96 upload (recorded 2026-10-08, at v5.97): files simply NOT committed.** 32 of the 41 loose files in the package's
`github/qa/` never reached the repo — `t60`, `runsuite.sh`, `t8`, `t57`, `t59`, `t33` and the version registrations among them — while the app, the built
page, `qa/qa-baseline/`, `qa/tools/` and `docs/` all landed. Nothing was committed at a wrong path (`D-3` green), so this is neither the v5.68 shape nor
the v5.71 one: the upload batch holding `qa/`'s loose files committed nine of them. The app and the pool were right; **the committed suite could not
test its own release.** `package_check` did not name it: without the pool folder (§I, no-mount note) the phase is `UNKNOWN`, so `D-1` asserts its
pre-ship form and lists unchanged files, which a correct upload also produces. **What found it was comparing every `github/` file byte-for-byte
against a fresh clone** (`cmp` per path, plus the count of paths changed since the previous release's commit). Make that comparison part of every
post-upload verification while the pool is not mounted; re-uploading the `qa` folder whole fixed it (`54dcc09`), and identical files are no-ops.

⚠ **The baseline files are NOT in this set and must never be added to it.** `qa/t1_units.mjs`,
`qa/env_dom.mjs`, `qa/shim.txt`, `qa/dom_entry_*.jsx` and the rest look like run-folder artifacts
because the run folder is flat — but they are real repo files at `qa/qa-baseline/`. A rule matching
them would make the suite uncommittable. The first census of this ran to 68 candidates; **64 were
that false positive.**

### C4. Traps and rules that lived only in the suite's comments (re-homed 2026-10-19)

When every `qa/` file left the pool (§G, *qa/ is repo-only*), each departing file's comments were read for traps and standing rules that no
pooled document carried — by the author and, independently, by six readers covering all 126 files. The suite still holds each one at the
cited line; this list is what a session reading only the pool now needs. **Open threads** from the same trace are in `ARCHITECTUREIssues.md`
**E-31**. Short form here; the cited comment is the full record.

**Fixtures that silently configure a different household**
- **Social Security goes in through `incomeSources.ssA.planned` / `ssB.planned` (MONTHLY), not `.amount`.** Setting `.amount` is a silent
  no-op that leaves the demo benefit in place (~$47K of phantom SS in every MAGI). `t17` L43, `t18` L41, `t27` L36, `tools/fixture/households.mjs` L14.
- **`setPortfolio` does not rebuild `PLAN_TIMELINE`; only `applyLoadedData` does**, and Engines B, C and D read both — so a fixture set with
  `setPortfolio` alone silently runs a stale timeline. Use `applyLoadedData({ portfolio: P })` (the wrapper, §C). `t17` L40, `t18` L39,
  `t19` L219 (which cites §C for it; §C had only the wrapper half until this list).
- **`t2` pins `taxableGainShare()` to 0 around every fingerprint run**, because the function reads module-level `PORTFOLIO`: a change to the
  shipped default would otherwise move a "fully explicit" fingerprint and read as an engine regression. `t2` L144–156.
- **The `state` fixture (`stateCode: "TS"`, not a `STATE_RULES` key) is the only legacy flat-rate-path fixture. Leave it alone.**
  `tools/fixture/households.mjs` L45–49.

**The jsdom environment**
- **jsdom exposes no `location`, so `IS_CLAUDE_ARTIFACT` fails closed to true and every DOM suite runs the claude.ai branch** (no key panel).
  A suite that needs the browser branch calls `dom.reconfigure({ url })` and sets `globalThis.location = window.location` — `t36` L10–13,
  `t66` L38–40 do. jsdom's `location` is unforgeable, so no suite can observe the Reload navigation itself (`t38` L57; E-31 (h)).
- **Never add synchronous `getItem`/`setItem`/`removeItem` aliases to a storage shim** (`t37`'s, `t5`/`t6`'s, or `src/main.jsx`): the suite
  would agree with the A-3 defect and mask it. `t37` L27–30.
- **`T38_SKIP_DOM=1` is for `qa/tools/controls_v572_import.py` only**; a run with it set says so on its summary line. `t38` L300.
- **A DOM suite's remount does not reset the plan.** The DOM bundle's module-level globals (the loaded plan among them) survive
  `window.__mount` again, so a suite that relies on the *Use example data* landing after an earlier section saved a plan sees that plan
  instead and never reaches the landing. Seed storage with the plan the section needs and revisit the tab, and assert the seed landed
  (`t87` §C/§E: `seed(PS, X0)`, C-00/E-0). Found at the v6.24 build, where §C first read the guided-setup table §A had just built.

**Writing an assertion**
- **`t10`'s `T` compares with EPS = $0.01, sized for dollars: assert a RATE as a boolean**, or it passes for anything within a cent (found by
  control C1, which a reverted 4% build passed). `t10` L984–987.
- **An unedited Save & Apply on My Data is not a no-op on the portfolio** (v6.24 scope finding; MissingFeatures **D-58**): it re-stamps
  `asOf` to today (intended). Through v6.33 it also stored spouse A's `contribPreTaxA` as 0 for a plan holding only a monthly pre-tax
  contribution with no per-paycheck figures (the example's $2,500 a month → $0); v6.34 closed that (D-58), so from v6.34, on the example, the
  as-of date is the one thing an unedited save moves that an engine reads (`t97` C-1) — and a run on the v6.33 leg still moves both. The
  save still normalises other fields (a blank paycheck row written as 0, contribution percentages rounded to 0.1%, the SS table re-keyed);
  none moves an engine figure on the example, but a hand-made plan is not the example, so compare figures, not the stored JSON. A test that compares
  figures before and after a save must hold the portfolio fixed and change only the table — or it measures the as-of move (and, on the
  v6.33 leg, D-58) and calls it the change under test. `t87` §B holds `P0` fixed for exactly this reason. The v6.24 scope's first draft said "an unedited save moves nothing" and
  was wrong on this point.
- **Anchor a regex structural pin at line start (`^\s*const …`)**: the app's own comments quote retired expressions, and *"a comment must
  never be able to satisfy a structural pin."* `t1` L624–627, L698–701, L733, L808. `t19`'s `totalToWithdraw` extinction is a text scan with
  comment lines filtered — a TRAILING comment naming the identifier would fail it (loudly). `t19` L289–296.
- **`t4`'s over-escaping check must stay generic** — any attribute, not just `plain` — because the defect (UsabilityFlaws F-11) is a property
  of how the literal is written. `t4` L334.
- **`t31` pins METHODOLOGY and the Field Manual by literal key phrases (12 keys).** Change a key in the same edit as its copy; never "fix" a
  failure by decoding `DOCS_HTML` — fix the copy. Its controls have fixed homes: "Uniform Lifetime Table divisors" in the app only, "Roth
  break-even" in the raw manual only (`t76` L108 depends on it), "Seeded common-random-numbers" on neither surface. A release that models
  Colorado's shared cap must INVERT that key, not expire it. `t31` L28, L141, L216–243.
- **`t35`'s `_qual` falls back to `persons65`; with a household unit and 0 it yields nothing — the conservative degradation, and it must stay
  so** (L229–232). RI-9 derives the Field Manual's count from the table: the next state given `incomeLimitedInLaw` fails RI-9 until the
  manual says so (L584).
- **A state that gains retirement relief must decide its annuity treatment in `t69`** — C-1 fails until it is classified (`t69` L13, L80).
- **`d30_ref.mjs`'s DD-14 convention for derived pins**: a pin keeps its hand base and, on a D-30 leg, expects it after the state's
  deductions via `d30Want` (NaN if the calculator built a different base). Utah's Social Security credit is not in it — a Utah pin with
  taxable SS must add it; Maryland's 2% capital-gains tax needs the pin's own `capGains`. `d30_ref.mjs` L4–5, L110–137.
- **The income-limited state set is DATA from v5.72:** each such `STATE_RULES` row carries `incomeLimitedInLaw: true`, set by hand in the
  app; `state_sets.cjs`'s `IN_LAW_PRE_V572` is frozen and never extended; `state_sets_check` S-1b asserts the field from v572. A populate
  release sets the field — it does not edit a list. (`tools/state_sets.cjs` L10–44; TESTING's "five-state in-law list" is stage 1.)
- **Precision:** Engine A returns totals only, so its taxable Social Security resolves to about $10, not the cent (`t43` L21–26) — a caveat
  §M's "dollar-exact" omits. `t44` cannot place Engine A's tier loop inside the taxable-sale funding solver on a threshold; that loop is
  covered by the helper sweep and a parser check, not bit-for-bit (`t44` L21–22).

**Running and extending the suite**
- **Never run two full suites (`runsuite.sh`), or two copies of `t2` or `t6`, at once — in two run folders or one.** `t2` writes its fingerprints to `/tmp/t2_<tag>_fingerprint.json` and `t6`
  writes `/tmp/t6_demo_<tag>.json`, keyed by the version tag alone, and parity (`t2_engines.mjs compare`, `runsuite.sh`'s "parity" line) reads `t2`'s back. Two folders built for the same tag (a
  prototype beside the build, a packaged copy beside the workspace) overwrite each other's files mid-run, and parity then compares one
  folder's engines with the other's fingerprints. Found at the v6.23 scope: two prototypes run in parallel reported parity **10/10** where
  the truth, re-run alone, was **3/10** — a false green. Run them one after another; a parity result from a parallel run is not evidence. A suite
  that writes nothing to `/tmp` (most feature suites; `t86`) can run beside one, at the cost of time — the v6.23 build review did. (The
  per-folder fix, keying the files by folder, is not made at v6.23: it is a harness change to two baseline suites, and the rule costs
  nothing.)
- **A suite file not listed in `runsuite.sh` never runs, and nothing says so** — v5.75 reported 4,320 green with 39 checks unexecuted.
  `tally` sums EVERY "N passed"/"N failed" a suite prints (only `t10` is special-cased), so a suite prints its count line once.
  `runsuite.sh` L16, L116–120.
- **Argument conventions** (`qa/qa-baseline/README.md` L110–121): `t11`–`t14` and `t16` take a module path, not a tag (`t15` takes a
  version tag); `t22` the prior build's tag;
  `t19` runs from `qa/`; `t21` needs `tools/`. TESTING.md's run notes said otherwise until this package.
- **The DOM-leg entry shims are kept in the repo deliberately** (decision H-1, `qa/qa-baseline/README.md` L84–88): do not delete them as
  clutter. They no longer enter the pool (§G); that is not permission to remove the repo copies.
- **`domdiff_withdrawal.mjs`:** re-point its default pair every release, header and code together (L3–8; stale since v5.66 — harmless,
  `runsuite.sh` passes the pair); each release's arm asserts what that release claims, every mask applies to one pair and must bite exactly
  its stated count, both legs are pinned to BASE through `danger_close:scenario_v1`, only rendered text is captured (no `<style>`, no
  `.dc-phone-only`), and a table that moves by design is bounded by rows, not by a count of figures (L17–21, L102–143).
- **The browser suites** (`t45`, `t47`, `t48`): SVG text is measured by `fill`, not `color`; skins are chosen through the Skins tab and every
  switch is asserted to have landed (a localStorage write silently did nothing); animations are frozen at their first keyframe; the pointer
  is parked, because on a touch screen hover sticks where the last tap landed; the 120 s click timeout is deliberate ("Use example data" runs
  the Monte Carlo on the main thread). `t48` L12–16, L194–206; `t45` L60–62.
- **`smoke_built`'s survivor-disclosure check asserts only that the text is in the shipped bytes**; reachability under a widowed render is
  `t31`'s. `smoke_built.mjs` L143–148.
- **`package_check_controls.sh`'s fired-ID character class must cover every section `package_check` emits** — widen it the day a section is
  added, or every new control prints NOT CAUGHT (L72–75).
- **`package_check` itself:** pass it a FULL clone (K-5b skips on a shallow one and says so); a package that deletes a repo file declares it
  with a line of its own in README-FIRST, `DELETE FROM REPO: <full repo path>`, or E-1b goes red on it (L468–477); if two tracked paths ever
  legitimately hold identical bytes, D-3 gets an explicit exemption naming the pair, never a return to basenames; K-8's extension set stays an
  explicit allowlist; K-7 is never the manifest's only guard; an OPEN-allowlist entry needs the content check a retirement does.
- **The OBBBA senior-deduction sunset is NOT wired to `TAX_CONSTANTS_YEAR`** (decision D-3, `t1` L120–121): adding a year's federal table
  (which moves `TAX_CONSTANTS_YEAR`, read from `FED_TABLES` from v6.33) must never move a statutory expiry date. Read with *Annual data
  refreshes* (§I).

## D. Defect-pin discipline

When a bug is found but not yet fixed, it gets a dated `[KNOWN DEFECT]` test that asserts **today's wrong
behavior** — so the defect stays visible and the suite stays honest (green describes reality, it doesn't
hide the bug). Each pin names, in a comment: what's wrong, whether it's pre-existing or a regression, the
date found, and the instruction to flip the expectation when fixed. Fixing a defect then means: change the
code, flip its pin to a positive assertion, and the fix is self-verifying.

### D1. NAMED CLASS — the existence-only assertion (added v5.68)

**The class:** *a check that asserts a table, list or set EXISTS is not asserting that it is RIGHT.*
Its tell is uniform and mechanical: **mutate an interior member and the suite stays green.** An
endpoint-only table test is the common shape — assert the first row and the last row, and every row
between them is unpinned — but the class is wider than tables, and the two families found so far
share only the tell.

**Why this is a pin and not a habit.** It is at **seven recorded instances across four sessions**, and
**every single one was found by a negative control, never by review.** No other class here has that
record, and that asymmetry is the whole argument: review does not catch it, because the check reads
correctly. Only a mutant does.

| family | instances | how it failed |
|---|---|---|
| endpoint-only table test | `t34` A-9's first draft; `t10`'s New Mexico draft, twice; twice more during the v5.67 build | the interior rows of a band table were never priced |
| assertion written with a truthiness helper as though it were an equality helper | `t29` F-6a and F-6b (found 2026-09-09, **fixed v5.68** — §D2) | `T(n, ok, d)` compares `ok` only; the "expected" value is the display string and is never compared |

**The remedy is the same for both: price every row, and make the check fail on an interior change.**
Where the assertion would be inert against current data — as `K-8`'s `.py` widening was — **inject**
the data the assertion needs rather than reusing what happens to be there. And where a suite offers
both a truthiness helper and an equality helper, **an assertion with an expected value must use the
equality helper**; `T(label, actual, expected)` against a `T(n, ok, d)` signature is silently vacuous.

### D2. `[FIXED v5.68 — was KNOWN DEFECT 2026-09-09]` — `t29` F-6a / F-6b were vacuous, and their measurement was wrong

**FIXED at v5.68.** What shipped: `t29` gained **`EQ(name, got, want)`** — it had no equality helper
at all, so the scope's instruction to "flip to the suite's equality helper" named nothing, and that
absence is how the defect was written. F-6a/F-6b use `EQ`, are **gated per leg** (`{RI}` at v5.68,
`{RI, VA}` at v5.67), and a new **F-6c** asserts `boundaries.mjs`'s row reports the same set. The
selector gained `!r.exclTest` in **both** copies. `qa/tools/controls_v568_va.py` T1–T5 are the
evidence: an interior member joining the set turns F-6a and F-6b red while F-6 stays green (T1), and
the same mutation against the restored v5.67 form stays silent (T5). The record below is kept as
written — it is what was believed on 2026-09-09.

`t29`'s helper is `const T = (n, ok, d = "") => { if (ok) pass++; … }`. F-6a is written
`T("…exactly the one member…", limited.length, 1)` and F-6b `T("…that member is Virginia",
limited.join(","), "VA")`. The `1` and the `"VA"` are the **display string**, never compared. Both
pass on any non-empty set of any size and any membership — they are duplicates of F-6 and carry no
information beyond it.

**What that concealed.** The set they describe is selected on `(r.excl65 || 0) > 0` **and** a regex
against the note's prose. Measured live against v5.67 it is **`{NM, RI, VA}`** — three members, not
the one both checks and their comments assert:

- **Rhode Island** *does* carry the selector phrase (*"…are income-limited in law by a hard AGI
  cliff…"*) and its scalar is `50000`. The comments at `t29` F-6a and at
  `qa/tools/fixture/households.mjs:72` both state it is outside the set. Both are wrong.
- **New Mexico** was **populated at v5.66**, correctly kept `excl65: 8000` (its table's per-person
  amount at zero income), and its note still says `income-limited`. So it has sat for two releases
  inside a set whose stated meaning is *"income-limited in law, **unconditional in the model**"*
  while being conditioned in the model.

**Controlled, not argued.** From a pristine copy, dropping the selector phrase from Virginia's note
alone (set → `{NM, RI}`) gives `t29 61 passed, 2 failed`: `C-stateExclCliff` and `F-7` fire; **F-6a
and F-6b do not.** The census/fixture guard works; the two checks written to make the Virginia
session meet the decision deliberately cannot.

⚠ **The consequence for Virginia is the OPPOSITE of what F-6a's own comment predicts, and worse.**
Populating VA does **not** empty the set or turn F-6/F-7 red — `{NM, RI}` keeps it non-empty and the
fixture keeps reading ON, while the row's stated meaning quietly stops being true. That is green from
a set that no longer means what it says, which is the failure mode this project keeps recording.

**When fixed:** flip F-6a/F-6b to the equality helper, and re-found the selector on **data, not
prose**. `qa/tools/boundaries.mjs:128–132` already records that lesson for the `ssOffset` row — *"A
flag is data; prose is not"*, learned when NJ's note was reworded at v5.54 — and the
`state_excl_limited` row above it was never brought along. `!r.exclTest` is the missing term: the row
means *unconditional in the model*, and `exclTest` is exactly what makes a state conditional.

## E. The MC-parity guardrail (the hard line for "engines unchanged")

`t2_engines.mjs compare` asserts that under common seeded random numbers with identical inputs, the Monte
Carlo, extended MC, stress, and Roth engines produce **byte-identical** output across the active version
pair. Any release claiming "engines unchanged" must keep this **10/10**. If a fix that shouldn't touch the
engines breaks parity, **the fix has overreached — stop and narrow it.**

⚠ **The figure is 10/10, not 9/9 — corrected 2026-08-28, and this is the SECOND time this line has
gone stale.** The fingerprint carries **ten** keys, printed from `/tmp/t2_v553_fingerprint.json`:
`mc, extMC, stress, roth, rothCurrentEstate, rothAca, rothOther, ssTable, stateTax, inflation`.
Verified this session: `node t2_engines.mjs compare v552 v553` returns **10 passed, 0 failed**. The
manifest, `CHANGELOG.md` and `TESTING.md` have all said 10/10 for several releases while this section
said 9/9 — the same shape as the 8/8 → 9/9 correction below, with the same documents on the same
sides.

> **The sharp part: the paragraph immediately following predicted this exact failure and did not
> prevent it.** *"The number has moved once and will move again if the fingerprint gains a key."* It
> gained one. A warning that a figure will go stale does nothing to stop the figure going stale — it
> only makes the staleness legible after someone checks. **The durable fix is the standing
> instruction below, not the number above:** read the count off the run, and treat any figure written
> here as evidence of what was true on the day it was typed.

⚠ *(Retained for the record.)* **The figure was 9/9, not 8/8 — corrected 2026-08-21.** `qa/qa-baseline/README.md`
had said 9/9 for several releases while this section said 8/8. Build briefs inherited the wrong number
from here and had to correct it inline, release after release, without anyone changing the source they
were correcting. Verified at the v5.42 ship: `node t2_engines.mjs compare v541 v542` returned **9 passed,
0 failed**.

**Do not hardcode this count in a build brief.** Read it off the run. The number has moved once and
will move again if the fingerprint gains a key — and a brief that carries a stale expectation invites
someone to "fix" a passing guardrail to match it.

## F. Ship-verification ritual

After Steve pushes, verify against the **committed tree**, not the working copy: clone fresh; `md5sum
src/DangerClose.jsx` must equal the canonical hash the suite ran against; confirm `index.html` was built
from that source; re-run the full suite from the clone. The prior-build comparison source is a local-only
file the maintainer supplies — prior-leg failures right after a clone usually mean that file is missing,
not a real regression.

## G. Storage strategy — repo vs project knowledge vs neither

- **Repo (mandatory, durable):** `src/DangerClose.jsx`, `CHANGELOG.md`, `METHODOLOGY.md`, `TESTING.md`,
  `README.md`, `SITE_CENSUS_*.md`, all of `qa/`, `validation/`, built `index.html` via the publish flow,
  scope docs while active. **Release history lives in the repo's commit history.** This project does
  NOT use git tags (decided 2026-08-09): there are none, for any version, and none are planned.
  Recovering an old source means finding the commit that shipped it — archaeology rather than a
  bookmark. That is an accepted trade for a solo maintainer, not an oversight.

  **Provenance line (from v5.12 forward).** Because there are no tags, and because TESTING.md only
  ever holds the CURRENT build's md5, every CHANGELOG entry ends with the source and built md5s for
  that release. That line is the only durable record of what a given version actually was. It is
  written during packaging, so it costs nothing to maintain. Entries before v5.12 do not have it —
  for those, identify a retired source by reading it out of the commit that shipped it.
- **Project knowledge:** the CURRENT versioned source (one — the prior build is read from the repo's history by its recorded md5,
  from 2026-09-28) plus CHANGELOG, METHODOLOGY, TESTING, README, the registers and active audit documents, this file, and the
  manifest. **No `qa/` file — suite, harness, tool, oracle, fixture or control — from 2026-10-19** (*qa/ is repo-only*, below); until
  then the test files and harness were pooled too.
- **Build scaffold (project knowledge, all four):** `src/index.html` (the Vite HTML entry template),
  `src/main.jsx` (the browser bootstrap), `vite.config.js`, and `package.json`. Without all four, a session
  working from knowledge **cannot produce the published `index.html`** — which is exactly what happened at
  v5.11. The *built* `index.html` stays repo-only: it is output, not input. (The older "index.html is
  repo-only" line was correct about the output and was wrongly read as covering the inputs too.)
- **Neither (rebuildable):** `node_modules/`, generated `app_*.mjs` / `dom_*.cjs`, scratch files.
  Built `index.html` is repo-only. Rebuilding generated bundles each session is deliberate — a stored
  bundle can go stale against its source, which is the failure the freshness check exists to prevent.

### One manifest, one copy, at the repo root (added 2026-08-26)

**`PROJECT_KNOWLEDGE_INDEX.md` exists exactly once, at the repo root.** No second copy, in any
subfolder, for any reason.

This is a rule because a second copy existed. `validation/PROJECT_KNOWLEDGE_INDEX.md` arrived in an
"Add files via upload" commit, was referenced by nothing, and sat frozen at **v5.49** — naming
`2ccc62b6…` as the current source two releases after it stopped being. It had drifted 47 lines from
the real manifest by the time it was found.

**The manifest is the worst possible document to have a stale twin of**, because §A's freshness
check — the first step of all substantive work — reads it to learn which build is current. A session
that opened the copy would anchor to a two-release-old source and be wrong in a way that looks
entirely right, with every downstream check passing against the wrong baseline. If a subfolder needs
build context, it gets a pointer to the root manifest, never a copy. *(`validation/README.md` is not
a violation: it is that suite's own README, and its "last verified against v5.49" is a true statement
about when the validation suite last ran, not a claim about the current build.)*

### Deleting a document is a THREE-place operation (added 2026-08-26)

A document deleted from the repo is not deleted. It also lives in the flat knowledge pool, and it is
probably named in the manifest. **Delete from the repo, delete from the pool, and clear or annotate
its manifest row** — otherwise §A2's both-direction check reports it as a pool-only file, which is
drift, and the manifest keeps advertising a file nobody can open.

⚠ **Before deleting, check for UNRESOLVED DECISIONS — not just built outcomes.** A `CHANGELOG`
records what shipped, which is precisely what an open question is not. Grep the document for `OPEN`,
`awaiting`, `yours`, `no recommendation`, and its decision table, and confirm every decision in it is
either resolved or re-homed somewhere that survives. **An open decision is the one thing deletion
destroys that nothing else carries.**

This is a rule because it was got wrong the day the rule above was written. On 2026-08-26
`SCOPE_STRUCTURAL_MAGI_EXTINCTION.md` was deleted after confirming — correctly — that what it *built*
survived in the CHANGELOG and four suites. It also carried **D4, an open product-voice decision for
the maintainer**, explicitly marked *"no recommendation offered."* Nothing else held it. It was
recovered from git history and re-homed as `MissingFeatures.md` **D-10**; had the deletion gone
unexamined for longer, the only record would have been a commit nobody had a reason to look for.

**Prefer retiring to deleting.** A retired scope keeps the record of what was decided and why, which
is the thing future sessions actually need; deletion keeps only the outcome. Deletion is defensible
when the outcome is preserved elsewhere — before deleting, confirm it, by command. When
`SCOPE_STRUCTURAL_MAGI_EXTINCTION.md` was deleted on 2026-08-26 the check passed: `CHANGELOG.md`
carries the full entry for what it built and four suites still assert the invariant, so only the
decision record was lost. That check is the precondition, not a formality — this project has already
deleted a manifest section rather than repairing it once.

### The pooled CHANGELOG is the recent part (added 2026-09-15)

**`CHANGELOG.md` in the pool holds v5.60 onward; everything older is `docs/CHANGELOG_ARCHIVE_pre_v5_60.md`, repo
only.** The split recovered space when the pool reached 98% of capacity. The rules that make it safe: the archive is
**verbatim** (provenance lines included) and never edited; new entries still go at the top of `CHANGELOG.md`; nothing
may be written that needs the archive to be pooled — the suites mention the CHANGELOG only in comments, and
`package_check` reads only the newest release entries (H-1, H-2, K-1–K-3). If space runs short again, move the next
block of oldest entries into a **new** archive file (never append to an old one), and say so in the pooled file's
closing pointer and in this paragraph. **Done again 2026-09-28:** v5.60–v5.74 (with the ops entries between them) moved
verbatim to **`docs/CHANGELOG_ARCHIVE_v5_60_to_v5_74.md`**, repo only; the pooled `CHANGELOG.md` holds **v5.75 onward**
(315 KB → 33 KB). **Done a third time 2026-10-11:** v5.75–v5.99 moved verbatim to **`docs/CHANGELOG_ARCHIVE_v5_75_to_v5_99.md`**; the pooled file holds **v6.00
onward**. The same day `TESTING.md`'s per-suite lines from v6.01 back to v5.53 moved verbatim to `docs/TESTING_ARCHIVE_per_suite_v5_53_to_v6_01.md`;
`TESTING.md` keeps the newest three, and a release adding its line may move the oldest of those to the same kind of archive. **Done a fourth time
2026-10-19** (the meter read 1,920,823 of 2,000,000): v6.00–v6.15, with the ops entries between them, moved verbatim to
**`docs/CHANGELOG_ARCHIVE_v6_00_to_v6_15.md`** (the pooled file holds **v6.16 onward**); `TESTING.md`'s per-release write-ups to v5.40 to
`docs/TESTING_ARCHIVE_release_notes_to_v5_40.md`; the manifest's ship notes and delete-first lists v6.04–v6.19 to
`docs/MANIFEST_ARCHIVE_notes_and_lists_v6_04_to_v6_19.md`; and **`MissingFeatures.md`'s write-ups of closed and fixed items** to
`docs/MissingFeatures_ARCHIVE_closed_to_v6_20.md` — selected by the index's status column, not by heading (a heading match on "CLOSED" also
catches "DISCLOSED"), and never an item the register's own "Open, in this file" line names (D-18 recurs). Each item keeps its index row. All
four repo only, each with a §0 trace. Eight threads had no other pooled record: `t38`'s unconfirmed storage-write timing went to `TESTING.md`;
⚠ **the other seven were missed by the first trace and found by an independent second read** — they are `ARCHITECTUREIssues.md` **E-30**,
AI-6 (Steve's open Ask AI model decision) among them. Run the second read every time; it has now caught misses on both trims that had one.
⚠ **This only buys a few releases.** Half the pool is test and harness code; whether that leaves the pool is
`docs/SCOPE_UNPOOL_QA_CODE.md` (decisions open). *(It left the same day — Steve took DC-1 to DC-4 as recommended; see* qa/ is repo-only
*below.)*

### qa/ is repo-only (from 2026-10-19)

**No file under `qa/` is pooled** — the suites, `runsuite.sh`, `mk_runfolder.sh`, the harness and its shim, the DOM entry, the fixtures, the
oracles, the tools, `package_check` and its controls. 126 files left the pool in the second ops package of 2026-10-19
(`docs/SCOPE_UNPOOL_QA_CODE.md`, FULFILLED): the meter read 1,816,951 of 2,000,000 after the morning's trim, and the qa code was about half of
it. The pool keeps 16 files: the current source, the documents (CHANGELOG, METHODOLOGY, TESTING, README, this file, the manifest, the
registers, the open audit documents) and the four build-scaffold files.

**Why it is safe.** No build could run from the pool anyway: `mk_runfolder.sh` reads the repo's tree (`src/`, `qa/qa-baseline/`,
`qa/tools/fixture/`) and its history, so every session that ran the suite already read it from a clone. The pooled copies were read for
§A2's comparison (which existed because they drifted), the hash table, and reading a test in a chat-only session — DC-3 (a) accepted losing
the last, with every file's description kept in `TESTING.md`'s per-file index.

**What enforces it.** `package_check` **B-4** fails a package that ships a `qa/` file to `knowledge/`; **J-6** fails a post-upload pool that
still holds one (pre-ship, any still there must be declared `RETIRE:` by the package). A name is a qa file when every repo path with that
basename lies under `qa/`, plus the DOM-entry family and the two renamed pool names (`tools_fixture.jsx`, `qa-baseline-README.md`).
`README.md`, `index.html` and `package.json` are multi-path and stay pooled. J-4 (one dom entry) is retired. Controls P71, P76–P78.

**What it changed.** A release's `knowledge/` half is the source and the documents it changes; every `qa/` file ships to `github/` only, and a
release's delete-first list no longer rotates a dom entry. The manifest's hash table keeps only pooled files (*Pooled file hashes*); the old
one is `docs/MANIFEST_ARCHIVE_test_hash_table_to_v6_20.md`. The traps and rules that lived only in suite comments are §C4; the open threads,
`ARCHITECTUREIssues.md` E-31.

### Release-pinned control scripts are repo-only (added 2026-09-28)

**A `controls_v5NN_*` script belongs in the repo (`qa/tools/`), never the pool.** Each plants mutations into ITS release's
source and runs that release's suites in that release's run folder; no later session can run it against a later build, so a
pooled copy is space spent on a file nobody can use from the pool. All 24 were un-pooled on 2026-09-28 (their rows now read
*un-pooled, repo-only*), recovering ~150 KB; three of them had been pooled with **no manifest row at all**, and gained one.
**From v5.81, a release's new `controls_v5NN_*.py|sh` ships in `github/` only** — its manifest row is written un-pooled, and it
is not in `knowledge/`. The control scripts WITHOUT a release in their name stay pooled for now
(`package_check_controls.sh`, `controls_manifest_rows.py`, `controls_state.sh`, `controls_state_sets.py`, `controls_source.sh`,
`controls_t21_censusp1.sh`). Not all of them are version-free: `controls_source.sh` targets the v5.47 source; the others were not
checked at this split. Whether they too belong repo-only is left for a later pass rather than asserted here. **`controls_source.sh` was
un-pooled 2026-10-11** for that reason (it reverts fixes in the v5.47 source and cannot run against a later build); the other five were
not re-examined. *(Settled 2026-10-19: every control script is repo-only, with the rest of `qa/` — §G, qa/ is repo-only.)*

**Un-pooling a retired document** follows the three-place rule above with one difference: the repo copy **stays**.
The manifest row is marked *un-pooled, repo-only*, and §G's decision check is run line by line first — anything still
open is re-homed into a pooled register **in the same package** (the 2026-09-14 near-miss, `MissingFeatures.md` D-13).

**The manifest's own history goes the same way (2026-10-11).** Its superseded ship notes and its older delete-first lists moved verbatim to
`docs/MANIFEST_ARCHIVE_notes_and_lists_to_v6_03.md`, repo only; the manifest keeps the newest ship note and the lists from the current
release on, with a pointer at each cut. The same pre-move check applies, line by line — and it found **standing guidance** as well as open
threads: rules and traps written into a ship note because that was where the session was writing. Those go to the document that owns
the rule (here §B2a and §I), not to a register. When the lists or notes grow long again, move the oldest to a **new** archive file.
Six documents were un-pooled in the same package (`FlawsToFix-v5_69-Phase1.md`, `AUDIT_STATE_EXCL65_ROUND3.md`, `AUDIT_STATE_EXCL65_ROUND4.md`,
`AUDIT_STATE_INCOME_BASES_ROUND5.md`, `BUILD_BRIEF_v5_49.md`, `controls_source.sh`); their open threads went to `MissingFeatures.md`'s
census and `ARCHITECTUREIssues.md` E-29. The archive's §0 is the trace.

### Project knowledge is flat, add-only — so delete-first

Uploading a file whose name already exists creates a **second copy** rather than replacing the first. Two
hazards, one property: a stale copy is byte-indistinguishable from a current one (the read hazard §A
guards), and a re-uploaded copy sits beside the old one (the write hazard). **The refresh deletes before
it uploads.** After a refresh the pool must hold exactly two `.jsx` sources and one of every other file —
any name appearing twice means a delete didn't take. *Renaming a file is also a delete-plus-upload: if the
old name isn't removed, the pool holds the same document twice under two names (observed 2026-08).*

### The versioned-source rotation

Knowledge holds **exactly ONE** app source, `DangerClose-<current>.jsx` (from 2026-09-28; until then two, current and prior,
which was about half the pool). The prior build's source is **not** pooled: `mk_runfolder.sh` resolves it from the clone's
history by the md5 the manifest records for its version, and a session that needs to read it runs
`git show <commit>:src/DangerClose.jsx` (the Prior table names the commit). **A release rotation deletes ONE source** — the
outgoing current becomes history. `package_check` J-3 asserts exactly one source; K-5b asserts the Prior md5 is held by a commit.
*(Until 2026-10-19 a rotation also deleted one `dom_entry_*` and J-4 asserted exactly one; from then no dom entry is pooled — J-6.)* From
v5.12 forward their identity is pinned by the provenance line at the end of that release's CHANGELOG
entry (§G); for earlier releases there is no recorded md5, so identification means reading the file
out of the commit that shipped it. Only
`DangerClose.jsx` gets a version suffix; everything else is single-and-current, except `SITE_CENSUS_*`,
`SCOPE_*`, and `FlawsToFix-*`, which carry a version by nature.

### ⚠ What does NOT rotate (added 2026-09-03)

The rotation rule above is scoped to **app sources**, and nothing else rotates on a release. In particular **no
`controls_v*` script is ever deleted as rotation**: each is the negative-control record for the release that wrote it, and a
control script is evidence, not scaffolding. **Where that evidence lives changed on 2026-09-28:** the release-pinned ones left
the POOL for space (§G, "Release-pinned control scripts are repo-only") and are kept in the REPO, which is what makes them
evidence. ⚠ That ops package un-pooled them without noticing this section, which then still said the pool "keeps every
`controls_v*.sh`" — two rules in one document, contradicting each other, found the next day and reconciled here.

**`dom_entry_*.jsx` DID rotate** with its source leg until 2026-10-19 — `package_check` J-4 asserted exactly ONE (two until 2026-09-28) —
and its row in the §A2 fallback hash table was pruned in the same pass. **From 2026-10-19 it is repo-only like the rest of `qa/`**: it never
enters the pool, so there is nothing to rotate there; the repo keeps every one (decision H-1, §C4).

Recorded because a v5.61 delivery note told the maintainer to delete `controls_v559.sh` as
rotation. It was wrong, and the pool's own contents contradicted it in plain sight. The rule was
never written down, so it was re-derived, and re-derived wrongly.

### The manifest is mandatory

A model doesn't reliably infer "v5.11 > v5.10 so v5.11 is canonical" from filenames.
`PROJECT_KNOWLEDGE_INDEX.md` states it in plain text and is step 1 of the freshness check. **List every
file explicitly — never elide a range with "…", because a file inside the ellipsis becomes invisible.**

### Filenames read from the session mount are NOT authoritative

**The mount rewrites dots in filename stems to underscores.** Before recording any filename in any
document — a manifest row, a scope, a finding, a CHANGELOG line — verify it against the pool itself or a
repo clone. Never transcribe a filename from the mount path.

This is invisible to every check the project has: file *content* is not mangled, only names, so a hash
comparison passes while the name is wrong. Established 2026-08-10 — `/mnt/project/vite_config.js` and the
repo's `vite.config.js` are byte-identical (md5 `30da5708038a1d7c97a4b06777ea8e8a`), and not one of the 55
files then mounted had a stem dot, which is implausible for a pool containing `vite.config.js`.
Re-verified 2026-08-11: still zero stem dots across 63 mounted files.

**Today the blast radius is exactly one file: `vite.config.js`** (verified against the pool: the versioned
sources genuinely are `DangerClose-v5_21.jsx` with underscores, so §A step 2 and the existing manifest
entries are correct as written). The rule is stated generally because the next file with a dotted stem
will not announce itself.

A repo clone settles these questions cheaply and settles related ones at the same time — it is also the
fastest way to check whether project knowledge has drifted from what is actually committed.

### ⚠ `G-3a` IS RED UNTIL FOUR MODE FIXES LAND — and it is the only thing that can see them (added 2026-09-14)

`package_check` gained three gates for things that are not file contents: **`D-3`** (a file committed
at an EXTRA path), **`J-5`** (a file that should have LEFT the pool), and **`G-3`** (file modes).

**`G-3a` ships RED, naming four files**, and that is construction rather than defect:

```
qa/tools/controls_manifest_rows.py  qa/tools/controls_v566_nm.py
qa/tools/controls_v568_va.py        qa/tools/oracle_ri.py
```

⚠ **A MODE CANNOT BE SHIPPED AS A PACKAGED FILE.** The content does not change, so `D-1` fires on it
as `unchanged`; and §L records that replacing an existing tracked file **preserves** its mode, so the
upload path cannot carry it either. Mode fixes are `git update-index --chmod=+x` lines in
`COMMIT_MESSAGE.txt`. **Until `G-3` existed nothing verified they were ever run** — and the ops
package of 2026-09-14 scored **45 passed, 0 failed** against a tree where exactly that step had been
missed, over-reporting what shipped. `G-3` goes green when the four are applied, and that green is
the first confirmation this project has ever had that a mode landed.

**The rule is: a tracked file with a shebang carries the executable bit.** Measured across 340
tracked files — reverse direction **0 counterexamples**, forward direction **4**. It supersedes the
earlier decision to leave the seven `.py` files at `100644`, which rested on *"no document claims
they are directly executable"*; four of them make that claim in their own first line. The three
without a shebang are correctly left alone, and `P53` exists to keep them that way.

⚠ **`J-5` is phase-split like `D-1`.** Pre-ship it asserts the `RETIRE:` name is still IN the pool,
so a typo cannot pass as a success; post-ship it asserts the file is GONE. A `RETIRE:` line naming a
file that was never there is a no-op that reads exactly like a clean retirement.

✓ **`C-7` checks the declaration `J-5` depends on (added 2026-09-22, `SCOPE_PACKAGE_CHECK_DECLARATIONS`).** `J-5` can
confirm only a retirement that `MANIFEST.txt` declares with a `RETIRE:` line. At the v5.74 ship that line was never
written, `J-5` reported nothing to check, and the retired scope stayed in the pool until files were counted by hand.
`C-7` compares the package's own new retirement block(s) with the `RETIRE:` lines: every row that leaves **without a
replacement** (no `knowledge/` copy; rotation legs excluded — `J-3` owns the source; until 2026-10-19 `J-4` owned the dom entry) must be declared. Controls `P62`/`P63`.

### ⚠ Version registries come in FOUR shapes and a sweep sees only one (added 2026-09-14)

Registering a new version tag is a per-release obligation, and `qa/tools/vercensus.cjs` sweeps for
it. Four registry shapes exist. All of them fail closed, which is the only reason they have been cheap.
Measured by AST across the 31 suites at v5.71 — **15 carry at least one registry shape**:

| Shape | Where, at v5.71 | Does `vercensus` count it? |
|---|---|---|
| `KNOWN_VERSIONS` array | 15 suites | **yes** — "ladder" |
| **array ladder under another name** | `t31`'s **`ORDER`**, L275, 24 tags | **yes** — "ladder" (it counts every literal equal to the tag, whatever the array is called) |
| **object / value map** | `t33`'s **`PINS`**, L60, 11 tags | **yes, from 2026-09-15** — "keyed registry entries (a judgement)". Before then **no**: a map key is never a visited `Literal`, and `t33` DIED on it at v5.66, v5.70 and v5.72 |
| **OR-chain that IS a ternary's test** | `t24` L92 (`DIV`) and **L254 (`_k`)**, `t28` L61 — 19 tags each | **yes** — "gated" |

⚠ **Corrected 2026-09-15 (`SCOPE_TOOLING_GAPS_V572`, D-5).** This table used to say the sweep misses the
last three shapes. **Measured at v5.72, it missed only the map:** `t31` counted 2 ladder + 4 gated = its
six `"v572"` literals, `t24` 1 + 3 = 4, `t28` 1 + 2 = 3. The map shape is now counted as a **judgement**,
not a mechanical entry, because a new map entry needs its VALUES decided. `t21` asserts every shape
against a fixture with known answers. The cautions below about *how to extend* each shape are unchanged.

⚠ **`t31`'s `ORDER` is the dangerous one.** `ORDER.indexOf(VER)` returns **`-1`** for an unregistered
tag, which scores *every* disclosure key as pre-fix and silently runs the KNOWN-DEFECT branch instead
of PARITY. It does not throw; it grades the wrong rubric.

⚠ **The ternary shape has THREE sites, not one.** The scope that recorded this trap named only
`t24`'s `_k`; an AST census run while building it found `t24` L92 and `t28` L61 as well. **A first
draft of that census reported "none"** — it looked for a `ConditionalExpression` *inside* the
OR-chain, when the ternary is the chain's **parent**. That is the same wrong answer a naive sweep
gives, made by the tool written to expose it, and it is recorded here because "I checked with a
parser" is only worth something if the parser was asked the right question.

⚠ **Extend a LADDER by widening its condition; extend a MAP by giving the new tag its own arm.** A
blanket `VER === "vNNN"` → `|| VER === "vNNN+1"` edit across all four shapes corrupted `t1`'s
`verStr` and `t4`'s `_badge` at v5.67, making the badge assert v5.66 against a v5.67 build.
(`TESTING.md` carries the per-release counts; this table is the durable shape list, and the two
must not both try to be the record.)

⚠ **A FIFTH place, outside every shape above: the Python suites (added at the v5.93 build).** `t45`, `t47` and `t48` are `.py`
files with their own `KNOWN_VERSIONS` lists. `register_tag2.cjs`, `tagkeys.cjs` and `vercensus` parse JavaScript only, so a
registration they report as complete leaves all three unregistered. They fail closed (`0-0 version tag … is registered`, zero
checks run), which is how v5.93's half B caught it. After registering, check the `.py` suites by hand until a tool reads them.
From v6.40 `t45`'s two section gates are **version comparisons, not lists** (`_vnum(VER) >= 638` for §S, `>= 640` for its Roth and Stress
checks). The array rule below exists so the registrar can widen a gate; nothing widens a `.py` list, and a gate there that is not widened
does not fail closed like `KNOWN_VERSIONS` — it prints a skip and passes (found by the v6.40 build review). `KNOWN_VERSIONS` stays a list.

⚠ **Write a new gate as an ARRAY, never a single-tag ternary (added at the v5.98 build).** v5.97 gated its rate pins as
`VER === "v597" ? new : old`; `register_tag2.cjs` cannot extend that shape and reported seven MANUAL sites at v5.98 — six of them those gates, each hand-converted to
`["v597", "v598"].includes(VER) ? new : old`, which the tool extends like any ladder. A gate that must stay single-build (a comparison that needs one
specific prior module) is the exception, and says so in a comment.

⚠ **Choose a version whose TAG is free (added at the v5.93 build).** Tags drop the dots, so **v5.9.2 and v5.92 are both
`v592`** — and `v592` is the retired v5.9.2 leg's, gated in `t1`, `t4`, `t5`, `t6` (`IS510 = VER !== "v592"`) and named by its
`dom_entry_v592.jsx`, `cap_tabs.mjs` and `domdiff_withdrawal.mjs`. A build registered under it is tested as v5.9.2. **v5.92 was
skipped for this reason.** Before a release takes a number, ask `qa/tools/vercensus.cjs` for the tag (it counts every literal equal
to it, by AST — a presence question is a parser question, project rules), read the three `.py` suites' lists by hand (above), and run
`git log -- qa/qa-baseline/dom_entry_vNNN.jsx`; all must come back empty.

⚠ **The major version is not fixed at 5 (added at the v6.00 build).** v5.99 was the last two-digit minor of the v5 line, so the release after
it is **v6.00, tag `v600`** — not v5.100, whose tag `v5100` sorts and compares below `v599` as a string, and the suites compare tags as strings
(`VER >= "v590"`) and sort pool files lexically. Tags are `v` + one major digit + a two-digit minor. Thirteen places assumed a major of 5 and were
widened at v6.00 to any single-digit major: `mk_runfolder.sh`'s tag-to-version map; `smoke_built.mjs`'s four version-site patterns and its footer
read; `t9`'s version badge; `domdiff_withdrawal.mjs`'s version strip; `vergates.cjs` (`/^v\d\d\d$/`); `vercensus.cjs` and `vercensus_list.cjs`
(`/^v\d{3,}$/` — `t21`'s synthetic tag `v5999` is four digits, which a three-digit pattern refused on the first run); `package_check.mjs`'s
pool-file patterns (`DangerClose-v\d_\d+.jsx`, `dom_entry_v\d\d\d.jsx`, the derived-file prefix); and `package_check_controls.sh`'s manifest
arithmetic, which now counts major × 100 + minor (600 − 1 → v5.99) instead of subtracting from the minor. The pool's source file for v6.00 is
`DangerClose-v6_00.jsx`. Historical references (`v5.66` in a control's regex, `t35`'s "Rhode Island at v5.69") are about those releases and stay.
⚠ **The list above missed two sites, in the one script it names twice (found 2026-10-11, at the v6.04 ship, fixed by that day's ops package).**
`package_check_controls.sh` found the package's source with `ls knowledge/DangerClose-v5_*.jsx` and tidied a pool copy with
`glob("…/DangerClose-v5_*.jsx")` / `glob("…/dom_entry_v5*.jsx")`. A `v5_*` pattern cannot match a `v6_` name, so from v6.00 **P8 and P10 —
the rotation and source-identity controls — could not run on any release**; at the v6.04 ship the run printed *"SKIPPED … this package ships no
versioned .jsx"*, which reads as benign. (The v6.00–v6.03 runs were not re-read for this note.) The second made P68–P71's tidy-up a no-op, harmless only because a post-upload pool already holds one source. Both
now read any single-digit major (`v[0-9]_*`). Found by reading a SKIPPED line rather than counting past it — §B2's rule that a skipped control
is not a passing one, applied. **The census that should have caught it was a list, not a parser run**; the 2026-10-11 census was both (AST over
every JS literal in `qa/`, and a text search of the shell and Python tooling, which acorn cannot parse) and found these two sites plus `E-2`'s
printed label, nothing else live.
⚠ **A third site, found at the v6.05 ship (2026-10-12) and fixed in that package.** `package_check_controls.sh` decides whether P56/P57 can run
by asking whether the package's `CHANGELOG.md` has a line matching `^## v5`. That was still TRUE when the census above ran, so the pattern did not
look broken; the ops package of 2026-10-11 (second) — later the same day — archived v5.75–v5.99 to the repo, after which the CHANGELOG carries no v5
heading and every app release would SKIP P56/P57 with *"is not an app release (it ships no source)"*. It was seen at the first app release after,
by reading that SKIPPED line. Now `^## v[0-9]`. The lesson is the one above with a time axis: **a pattern that matches by luck today is a version
assumption all the same** — moving history out of a file can break a check that reads it.



The rule above is the one part of §G **no check enforces**. `package_check`'s section `J` (`J-1`,
`J-2`) verifies that everything in a package's `knowledge/` reached the pool and is current. It says
nothing about files that should have **left**, and nothing about manifest rows that should have gone
with them. A deletion is verified by hand or not at all — which is why the 23 scope deletions of
2026-09-01 were hand-checked.

**The gap is not theoretical.** On 2026-09-01 the manifest was found carrying **ten md5 rows naming
files that had already left the pool** — three rotated `dom_entry_*` and seven retired documents —
alongside **19 rows whose recorded hash no longer matched the file**. Nothing had flagged either,
because `J` only looks for arrivals. Worse, the ten rows were stale in their *prose* as well: six of
the seven scopes carry a **RETIRED** marker in their own first twelve lines while their rows still
described them as *"ACTIVE, awaiting decisions."* A row freezes when written and nothing re-reads it.

Both sets were repaired the same day and the table now reconciles against pool and clone in every
row. **The check that would have caught them does not exist yet.** Until it does, treat the
three-place rule as a manual discipline and re-derive it with a parser — not a grep — whenever a
document leaves.

## H. GitHub folder creation

No standalone "create folder." Type `folder/file.md` in the filename field when creating a file, drag a
folder in Upload files, or `mkdir` + `git add` locally. Git won't track an empty folder.

## I. Release mechanics checklist

Bump the version at all four in-app sites · CHANGELOG entry newest-first with per-suite counts and
disclosed limitations · METHODOLOGY if modeling changed · rebuild `index.html` from canonical and verify it
per §N (self-contained except the intentional Google Fonts link, **and smoke-tested**) · re-run the full
suite from a clean clone · refresh project knowledge once with the final state, delete-first · retire
fulfilled `SCOPE_*.md` · if this release fixed a defect that was invisible in the example data, add the
boundary that hid it to the census (**§K1** — the rule lives there, deliberately not repeated here) · publish on GitHub (a normal commit — no tag; see §G) · end the CHANGELOG
entry with the source and built md5s (the provenance line, §G — this replaces what a tag would
have given us) · **re-read every document this release CREATES or TOUCHES against what actually
shipped** (see below) · **roll a per-file md5 row for every pooled file this package changes, adds
or removes** (see *The hash rows are a per-release obligation* below) · **package per §L — one zip,
two destinations, with the suite re-run from the packaged copies before the zip is cut** ·
**after uploading, re-run `package_check` with ALL FOUR arguments** (see the same section).

### The hash rows are a per-release obligation (added 2026-09-08)

**If a package changes, adds or removes a pooled file, it rolls that file's row in the manifest's
§A2 fallback hash table — in the same edit, computed from the copy the package is shipping.** A file
gaining its first pool copy gets a row or an explicit reason it does not have one (the D-3 note in
the manifest states the classes that are deliberately unrowed); a file leaving the pool by rotation
has its row deleted in the same pass, which §G required for `dom_entry_*` while it was pooled and which is the
same rule generalised.

⚠ **This step is stated here because nothing connected the two halves that already existed.** §L
names `PROJECT_KNOWLEDGE_INDEX.md` as a mandatory deliverable and `package_check` **K-8** checks the
rows — but no line in the release path told a session to *roll* them, so the obligation lived only
inside the manifest's own D-3 note, which is read by people editing the manifest and not by people
shipping a release. **It shipped twice for exactly that reason.** At v5.61 the table carried 21
wrong hashes and 12 pool files had no row; on 2026-09-01 it carried 10 rows naming files that had
left the pool alongside 19 whose hash no longer matched; at v5.66 it was 25 stale rows, 1 ghost row
and 4 unrowed files — the third and worst occurrence, produced by a session that was editing that
very document. **A stale row is worse than no row**, because §A's fallback then returns a confident
MATCH on a file that has drifted.

⚠ **`K-8`'s row expression exists in THREE places and they must agree** (added 2026-09-08): the
gate at `qa/tools/package_check.mjs`, the manifest's D-5 count block, and
`controls_manifest_rows.py`'s target selector. The third is load-bearing — it picks the control's
target, so a gate widened without it ships new behaviour with a control that structurally cannot
exercise it. **`qa/tools/row_census.cjs` checks that the three agree; run it after touching any of
them.** It is a parser, not a grep, because a grep cannot tell a regex definition from a mention of
one and cannot execute a pattern. A fourth copy in `package_check_controls.sh` is narrower on
purpose and is excluded by name.

⚠ **Carried 2026-10-11 from the manifest's archived ship notes (§B2a) — the reason a row's hash is computed, never typed** ("this file" in it is the manifest):

> ⚠ **STANDING LESSON, from the v5.64 post-ship correction (kept because it earned its place).**
> Two rows added by the v5.64 packaging carried **fabricated hashes** — `dom_entry_v564.jsx` and
> `t34_income_conditioning.mjs`. The packaging session rolled existing rows with a script that
> computed real md5s, then hand-wrote the new rows by copying that script's **truncated
> ten-character display** and inventing the remaining twenty-two characters. Both matched their file
> for exactly ten characters and were wrong after that. `package_check` K-8 caught it against the
> pool; nothing before that could have. **A truncated hash is not a hash. A row's md5 gets computed
> into place or it does not get written.** Every hashed row in this file was re-computed against the
> pool at the v5.65 ship.

⚠ **A roll REPLACES the hash; it does not append a trail (from 2026-10-11).** Rows used to grow a `**rolled at vX.YY** (was `…`).` phrase
at every roll; by v6.04 those phrases were 61 KB of the pool, and every past value is already in the manifest's git history (`git log -p --
PROJECT_KNOWLEDGE_INDEX.md`). The ops package of 2026-10-11 (second) removed 1,408 of them; ⚠ **it said "all", and eleven rows written in
other shapes kept theirs** (`**rolled at …** — <what changed> (was `…`).`, the description before the hash) — the third ops package of
2026-10-11 removed those (9 KB). Free-text history inside a description ("**rolled 2026-09-09** at…", "hash rolled …") is left as
description. Write the new hash in the hash cell and leave the description as it is, unless what the file IS has changed.

⚠ **Roll `CHANGELOG.md`'s row last, after the entry is final**, and roll the row of any tool the
package itself edits — including `package_check.mjs`. Editing a file after computing its row pins
the pre-edit hash, which is a one-row version of this whole defect.

⚠ **`package_check` takes FOUR positionals, and the pool is the FOURTH.**

```bash
node qa/tools/package_check.mjs <zip-or-dir> <clone-dir> <workspace-dir> <pool-dir>
```

**Run it again after the upload, with all four.** Passing the pool third binds it to the workspace
slot and leaves `POOL` null, at which point **K-4**, **K-5**, **K-6**, **K-8**, **K-9** and **K-12** print
*"no pool given — this is the POST-SHIP half"* — which reads like a benign skip and is in fact the
entire post-ship half of section K not running. The v5.66 session read that line and came within one
step of recording a false green. The tool's *printed* usage named only two of the four positionals
until 2026-09-08 while its header comment named all four; both now agree, which is the fix for the
cause rather than the symptom.

✓ **`K-1`–`K-3` read the tree AS THE PACKAGE LEAVES IT (from 2026-09-15, `SCOPE_TOOLING_GAPS_V572`).**
For `CHANGELOG.md`, `src/DangerClose.jsx` and `index.html` they read the package's `github/` copy when it
ships one, else the clone, and each detail line says which. **So they are GREEN pre-ship on a correct
release manifest and RED on a stale one**, and post-ship they behave exactly as before. *Until then* they
read the committed tree only, and were red pre-ship on every correct app release by construction — the
split this paragraph used to call "real and unscoped". Nothing was softened: control **P57** (P29's
mutation, pre-upload) fires, and **P56** is its false-positive pair. The post-ship run is still a
checklist step — J and K-4…K-9 read the pool, and only a post-upload pool can answer them. *(An ops
package that changes no version and no source is the exception: its Current table already matches
the tree, so `K-1`–`K-3` are green in both runs.* ⚠ *This parenthetical used to end "and `D-1` goes
red post-ship instead — that is the expected complement, not a defect." **That is no longer true and
was rewritten in the same package that changed it**, 2026-09-14. `D-1` now asks a DIFFERENT question
in each phase and is GREEN in both on a correct release — see the D-1 block below.)*

⚠ **`K-1`–`K-3` WERE not the whole pre-ship red set when the pool is passed — measured at the v5.68 ship
(added 2026-09-10; from 2026-09-15 `K-1`–`K-3` leave that set, the four pool checks remain).** With all four arguments, an **app release** ran **39 passed, 7 failed** pre-ship:
`K-1`, `K-2`, `K-3`, **and `J-1`, `J-2`, `K-4`, `K-6`**. The last four read the POOL against the
package and its rolled manifest, and a pool that has not yet received the upload cannot agree with
either; all four went green post-ship with nothing changed but the upload. Post-ship the same package
ran **45 passed, 1 failed — `D-1`**, because every `github/` file now equalled the committed tree.
Read a pre-ship run as: *every red is in that named set, and nothing else is red.* A red outside it
is a finding; a red inside it is construction. ⚠ This is a measurement of one package, not a proof
over all of them — which is exactly why the split still wants a scope, and why nothing here softens a
check.

### ⚠ `D-1` IS PHASE-SPLIT AND IS NO LONGER RED POST-SHIP (changed 2026-09-14)

**The sentence that used to sit here — *"`D-1` red post-ship is the expected complement for an app
release too"* — was true of the old check and is false of the current one. Read this instead.**

`D-1` asks a different question in each phase, and **a correct release is GREEN in both**:

| Phase | Assertion | Correct release |
|---|---|---|
| pre-ship | `unchanged.length === 0` — nothing shipped that did not change | green |
| post-ship | `changed.length === 0` **and** `unchanged.length === ghFiles.length` — everything LANDED | green |

**So `D-1` red post-ship is now a FINDING, not construction.** It names the files that did not reach
their committed path. That is the whole point of the change: the old reading told a session to expect
red exactly where a broken upload also produced red, so 17 flattened files at the v5.71 ship read as
normal. **Nothing in the post-ship red set is expected any more** — a clean post-ship run is all-green
apart from whatever that specific package legitimately leaves open.

The phase is **inferred**, never flagged: the oracle is `J-1`/`J-2` both green — every `knowledge/`
file reached the pool and none landed stale. It is not `K-2`, which was the first proposal: an ops
package changes no source, so `K-2` is true in both phases for one and every ops package would be
judged post-ship, firing the complement pre-ship every time.

⚠ **Three states, not two. `PHASE: UNKNOWN` is printed, never silently defaulted** — no pool
argument, no `knowledge/` half, or an *empty* `knowledge/` (whose J checks would be green over an
empty set, §B2's forbidden shape). In all three the pre-ship form is asserted and the run prints
*"post-ship complement NOT EVALUATED"*. **A `PHASE: UNKNOWN` line on a run you believe is post-ship
means you passed the pool third** — the v5.66 near-miss, now visible instead of silent.

⚠ **What it does NOT catch.** The post-ship form sees a packaged file that did not land at its path.
It does **not** see an **extra** copy committed elsewhere — the v5.68 shape in §C — because there
every packaged file *did* land, `changed` is 0, and this passes clean. The §F clone diff remains the
only thing in the release path that sees an extra path.

⚠ **Run `package_check_controls.sh` TWICE — once with the PRIOR clone, once with the post-upload clone
(measured 2026-09-15).** Its controls are phase-bound: `P17` (E-1b) can only fire against the pre-upload
tree, and `P48` (B-2) only against the post-upload one, so any single invocation reports exactly one miss.
Read the two runs together: every control must fire in at least one, and nothing else may miss.
Set `PRIOR_CLONE` and `HANDOVER_PKG` for `P56`–`P61`, which otherwise SKIP. `P62`–`P65` need neither.

⚠ **HISTORY (resolved 2026-09-15 — P57 now fires pre-upload on an app release).** **This is also why `P29` looked broken, and the received diagnosis was wrong.** `P29` mutates the
manifest stale and asks `K-1` to notice — but on an app-release package `K-1` is *already* red
pre-ship, so the control could not distinguish its own mutation from the baseline. It was recorded
as not firing *"against an ops package"*; run against one on 2026-09-08 it **fired**. The real
boundary is **"packages whose `K-1` is already red"**, which is the same root cause one level over.
A control that cannot fire because the check it targets is already failing has stopped being a
control, and nothing in the harness can see that from the inside.

**Re-read the documents the release itself authored.** The checklist above already retires fulfilled
scopes; this is the wider case, and it is the one that has bitten twice. v5.50 fixed the app and left
`METHODOLOGY.md` describing the label it had just deleted, in three places, while its own new section
explained why that label was wrong. v5.51 then shipped `ASSESSMENT_HEIR_RATE.md` — **written for that
release, packaged in that release** — still describing the pre-fix code in the present tense, and
still recommending in its options table the option the scope had examined and **rejected**. Neither
was drift over time; both were wrong at the moment of shipping.

The practical form is a search, not a proofread: **grep the whole tree, case-insensitively, for any
term the release retired or any state it changed**, and read every hit that is not explicitly marked
as history. A document created by the release is the *most* likely to be stale and the *least* likely
to be checked, because the ink is wet and it feels current. A retired document keeps its body as the
record of what was believed — but anything in it that reads as a live instruction gets annotated in
place, so the wrong recommendation and its correction stay visible together.

**§L is the last step, and it is where the SESSION's work ends.** Everything after it — uploading to
the repo, deleting and re-uploading the pool, making the commit — is the maintainer's, done FROM the
zip. That boundary is why this step gets skipped: the list above ends in "publish on GitHub," which a
session cannot do, so there is no natural marker for "my part is finished." The marker is the zip. A
release is not done when the suite is green; it is done when the zip is cut and verified.

**Added 2026-08-21, after the step was missed at the v5.42 ship.** §L was reachable from nowhere —
no section cross-referenced it — while the project instructions, which are injected into every
conversation, described a *different* deliverable layout (`repo-update/`, no zip). The session
followed the always-present instruction and packaging was never read. Both halves are now fixed: the
instructions route here instead of competing, and this checklist names the step. Third recorded
instance of two documents disagreeing with nothing to compare them (cf. §A2 vs the manifest on
`probe_classify`, and the manifest's deleted rotation-state section). **`qa/tools/package_check.mjs`
is the executable half — run it on the zip before sending, per §L.**

**Two checks were added to `package_check.mjs` on 2026-08-28, and they are named HERE because a
gate nothing cross-references is the failure this section already records four times.**

- **§H · provenance over an independent path.** Fetches `src/DangerClose.jsx` and `index.html` from
  `raw.githubusercontent.com` — not the clone — and requires **both** md5s to appear in the newest
  CHANGELOG entry's provenance line. This catches the shape that went undetected at v5.53: commit
  `66db033` was titled "v5.53" while its `src/DangerClose.jsx` still hashed to **v5.52's** source,
  because the built artifact was pushed ahead of the source. Offline, it **skips loudly**; it never
  passes blind.
  ⚠ *Its window was too wide until v6.05 (2026-10-12):* it read from the newest `## v` heading to the NEXT `## v` heading, so an app
  release shipped after ops packages also read their `## ops` entries, which quote the build they leave current. In the v6.05 rehearsal
  (a simulated upload, so GitHub still served v6.04) H-1 and H-2 passed on v6.04's md5s quoted by the 2026-10-11 ops entries, and the
  provenance controls P20/P21 could not fire. The window now ends at the next heading of any kind.
- **§I · scope status-line sweep.** Lists every `docs/SCOPE_*.md` that carries neither a retirement
  marker nor a place on the OPEN allowlist held inside the check itself. It **reports; it does not
  decide** — see the warning below.

⚠ **§H proves what the REPO holds, not what Pages SERVES.** Pages can trail a commit by minutes,
and §H's fetch goes to `raw.githubusercontent.com`, never to Pages. **A session CAN reach
`stextor.github.io` since 2026-09-11** (corrected 2026-09-11): the maintainer added the host to the
sandbox's egress allowlist that day, and because a sandbox's list is issued at chat start, the first
chat opened after the change was the first to see it. Until then this paragraph read *"a session
cannot reach `stextor.github.io` (HTTP 403 — not in the egress allowlist)"*, and `package_check.mjs`'s
§H code comment still says so — leave that comment for the change that next touches the tool. The
served bytes were verified from a session for the first time at v5.70:
`docs/STATUS_2026_09_11_b3_live_verification.md` (200, md5 equal to the committed and rebuilt
artifact, `smoke_built` 20/20 on the download). It is still not a gate: nothing runs it
automatically, so run this after every publish — from the sandbox or by hand — and compare the two
lines it prints to the CHANGELOG's provenance line for that release:

```bash
curl -fsSL https://stextor.github.io/danger-close/ | md5sum          # what visitors actually get
curl -fsSL https://raw.githubusercontent.com/stextor/danger-close/main/index.html | md5sum
```

Its weakness is this project's oldest one — a gate nobody is forced to run — so §H exists to cover
the part that *can* be automated, and this paragraph exists so nobody mistakes one for the other.

⚠ **Do NOT "improve" §I into something that retires scopes automatically.** The obvious rule —
*the scope names a version, that version is in the CHANGELOG, therefore retire it* — is **unsound**,
and the first row proves it: `## v5.34` is in the CHANGELOG, but v5.34 narrowed mid-build and the
work re-landed at **v5.36**. That rule would have written a false history into the record
automatically, at every ship. A machine can find candidates; only a person can close one, by
reading what the release actually shipped. Both sections have negative controls in
`qa/tools/package_check_controls.sh` (P20–P28), including a false-positive control: a check that
cries wolf on a clean tree gets ignored, and an ignored gate has stopped being a gate.

☑ **`controls_state.sh` REVISED AT v5.69** (Rhode Island emptied the guarded set; `SCOPE_RI_POPULATE` D-RI-4). **S2 retired**
with the `stateExclCliff` fixture; **S4 inverts by tag** — from v569 it RE-FILLS the set and the inverted F-6 must fire; and
**S1 was re-anchored**, because its anchor `const LIMIT_NOTE =` retired with the census row — the scope's census named S2 and
S4 and missed S1. Against v569 it runs S0, S1, S3, S4, S5. The v5.69 release's own controls are
`qa/tools/controls_v569_ri.py`. *(The 2026-09-10 repair note follows.)*

☑ **`controls_state.sh` REPAIRED 2026-09-10** (ops package). Usage is now
`bash qa/tools/controls_state.sh <run-folder> <version-tag>` — the tag is required, with no default.
S2 reads the fixture's state from the file instead of naming one; every mutation is checked to have
actually changed its target, so a drifted anchor reports **MUTATION DID NOT APPLY** rather than a
check that failed to fire; and a null control **S0** requires a green baseline first. Against v5.68:
**6 of 6** (S0 silent, S1–S5 fired), run folder unchanged. The guard was itself controlled: with S3's
anchor drifted on purpose it reported the drift and exited 1. ⚠ **Do not retire it as redundant:**
`controls_v568_va.py` duplicates only S2 (as T6); **S1 (F-5), S3 (F-8), S4 (F-6's empty-set guard) and
S5 (§C's flip re-derivation) exist nowhere else.** *(The stale note that stood here at v5.68 follows,
retained.)*

⚠ ~~**`controls_state.sh` IS STALE AND CANNOT RUN AS WRITTEN**~~ (found at the v5.68 build, not fixed —
recorded so it is not mistaken for evidence). It is pinned to the `v553` leg, which no run folder
built by `mk_runfolder.sh` contains, and its S2 mutation anchors on New Jersey fixture text that has
not existed since v5.67 — so S2 could not fire even on a leg that ran. **F-6a, F-6b, F-6c and F-7 are
controlled by `qa/tools/controls_v568_va.py` T1–T6**, which build from the current run folder.
Repairing or retiring `controls_state.sh` is unscoped.

**The census controls are `qa/tools/controls_state.sh`** (added 2026-08-28), five controls pinning
`t29`'s `F-5`–`F-8` — the no-hardcoded-state-code property, the empty-set guard, D-3c reachability,
and legacy/module independence. Run it with the flat working folder AND the version tag as its arguments (since 2026-09-10). ⚠ **It was left
out of the release that added those assertions**, on the reasoning that `t29` §C already re-derives
the flip assertions — which covers **S5 only**. F-5 through F-8 are property pins and nothing
re-derives them, so for one release four of seven new assertions had no evidence they could fail.
The two control harnesses are separate on purpose and both are named here: a control file nothing
references is the `VERIFY.sh` shape, and the fix for that is a checklist entry, not another script.

**`VERIFY.sh` is RETIRED (2026-08-25, v5.49) and no longer runs.** It sat at the repo root calling
itself "release verification" while pinned to `v537`/`v538` — **eleven releases stale** — and while
**this file referenced it exactly zero times.** It was not a step anyone skipped; it was a gate that
had quietly stopped being one, and it read as though any release that did not run it was incomplete.
The three checks that replace it are already named in this checklist: the **full suite from a clean
clone**, **`smoke_built`** on the built artifact, and **`package_check`** on the zip. ⚠ **Do not
revive it by rolling its version pair forward** — that recreates a second release gate nothing
cross-references, which is the failure this section already records three times. Fourth recorded
instance of two artifacts disagreeing with nothing to compare them.

**Retire fulfilled `SCOPE_*.md` AT the ship, not after it.** The checklist item above is the one most
often reached last and skipped. `SCOPE_D6_SSA44_USER_SIDE.md` still read *"Awaiting decisions — do not
build yet"* for a full day after v5.49 shipped, was verified, and had its documentation follow-up
land. A fulfilled scope left in that state is indistinguishable from live work.

⚠ **Swept 2026-08-26, and the step was not merely slipping — it had stopped happening.** Of the nine
`SCOPE_*.md` carrying live-looking status lines, **seven were already built and shipped**:

| Scope | Status line said | Actually shipped |
|---|---|---|
| `FIX_realized_capital_gains_v5_32` | "Ready to build" | **v5.36** — 13 releases earlier |
| `FIX_docs_v5_39` | "DRAFT — **do not build**" | **v5.39** |
| `FIX_roth_tab_rmd_magi` | "BUILDABLE… **not yet built**" | **v5.41** |
| `ENGINE_C_SS86` | "Buildable" | **v5.43** |
| `ITEMS_3_6_perRmd` | "**NOT BUILDABLE** — two blocking" | items at **v5.44** and **v5.47** |
| `ENGINE_B_ROTH_HALF_CAP` | "two decisions open, **both blocking**" | **v5.45** |
| `ROTH_TAB_MAGI_MEASUREMENT` | "measured and validated" | fulfilled; never retired |

**Two of them said DO NOT PROCEED about work already shipped.** A session picking up work by scanning
status lines would have skipped exactly those, and skipped them for the strongest-sounding reason.

⚠ **The information already existed and nothing compared it.** The manifest's own rows described
`ENGINE_C_SS86` as *"fulfilled at the ship"* and `ITEMS_3_6_perRmd` as shipped — **while the scopes
themselves said Buildable and NOT BUILDABLE.** This is the two-documents-disagree failure again, with
the answer sitting in the file that indexes the other one.

**What to do about it.** A scope's status line is written by the session that *drafts* it and read by
sessions that come *later*; nothing in the release path makes the drafting session's claim expire.
Until something checks it, the honest reading is: **treat any scope status line as evidence of what
was true when it was written, not of what is true now** — and confirm against the CHANGELOG and the
source before believing either "buildable" or "blocked."

⚠ **Swept again 2026-08-28, and the rule above held while nothing enforced it.** Twenty-odd releases
after the first sweep, **twelve** scopes carried live-looking status lines again. Eight were retired;
four are genuinely open. The worst read **BUILD GATE OPEN** about `SCOPE_ENGINE_D_MAGI_v5_24.md`,
shipped at v5.24 — **twenty-nine releases earlier**, and the strongest "pick me up" signal in the
tree. The first sweep did not fail; it simply was not repeated, because nothing repeats it.

⚠ **A version heading in the CHANGELOG is NOT evidence that a scope's work shipped.** This is the
sharp lesson of the second sweep and it disqualifies the obvious automation. `## v5.34` is in the
CHANGELOG, so the test *"named version shipped → retire"* marks `SCOPE_CAPGAINS_ENGINE_v5_34.md`
built at v5.34. **It was not.** v5.34 narrowed mid-build — its own entry says the capital-gains
engine work *"is backed out and held for v5.35"* — and the work re-landed at **v5.36**. That test
would have written a false history into the record, automatically, at every ship. A second brief
error found the same day: four scopes were classified as unconfirmable because they *"predate the
CHANGELOG's oldest entry (`## v5.7`)"* — v5.10.1, v5.10.2, v5.21 and v5.24 all **postdate** v5.7 and
all have entries. Decimal sort is not version sort.

**The sound test is the expensive one: read what the release actually shipped and compare it to what
the scope proposed.** Automation can find candidates; it cannot resolve them. A parent scope needs
every child confirmed, not one release — `SCOPE_FIX_otherAccounts_tax_treatment_v5_21.md` defined
three, which landed at v5.22, v5.24 and v5.25, and one of its seven decisions (D-2, on HSA) did not
ship as decided. Retiring on the parent's name alone would have buried that. The standing options
for making any of this expire automatically are scoped, undecided, in
`docs/SCOPE_CLAIM_EXPIRY_VERIFICATION.md` — which also covers the served-page half of the same
failure class, deliberately, so this project does not acquire two more gates nothing runs.

**Teach the suite the new version tag — expect this every release.** Several suites gate behavior on an
enumerated list of version tags, and a new tag falls through to the wrong branch. At v5.11 six such
edits were needed. Two shapes to look for:

- **Enumerated tag lists** whose comment says "and later" but whose code says `VER === "v5101" || VER ===
  "v5102"` (t3, t5 ×2, t6). Add the new tag.
- **Substring version checks** that passed by prefix luck: `"v5.10"` is a prefix of `v5.10.1` and
  `v5.10.2` but not of `v5.11` (t4, t9). Prefer an exact per-tag map, or a shape-only check
  (`/v5\.\d+/`) where the suite isn't the one asserting the exact version.

These failures are the reminder working, not a regression — but budget for them.

### ⚠ When project knowledge is NOT mounted (added v5.96, 2026-10-08)

Some sessions are given project knowledge as a read-only folder (`/mnt/project`); others reach it only through the **Projects tool**. Measured on
2026-10-08: the folder was absent, and Steve cannot mount it — it comes with the kind of session. Without it, `package_check`'s pool argument has
nothing to read and section J, K-4…K-9 and K-12 cannot run. Verify a ship this way instead:
- **Presence, absence, duplicates and count** from the Projects listing (`project_info`): it reads no contents and, unlike a mounted folder, it
  SHOWS two files with one name. ⚠ A mounted folder cannot show duplicates — at v5.94 the pool was counted as 123 from the folder while the
  listing held 126 (three names twice, from August and September). Count from the listing.
- **Byte-exact content** for large files: `project_read` writes them to a local file — hash that against the package. Small files come back
  inline; read those through a helper agent so their text does not fill the working context, and record that they were compared as content, not
  hashed.
- Record in the stop report which pool checks were run which way.

### K-12 · every manifest row names a pool file, or says why not (added in the ops package of 2026-10-12)

E-29 (g). K-8 checks hashed rows with a plain name and K-9 runs pool → manifest, so a row WITHOUT a hash naming a file that has left the
pool was seen by nothing — 22 of 24 stale rows on 2026-09-04 were of that kind. K-12 reads every row of the manifest's three indexing
sections (*Test and harness file hashes*, *Everything else in knowledge*, *Audit findings and scopes*; the Retirement list and the rest are
excluded — they name files that left on purpose) and requires each to name a pool file **or** carry one of two exact phrases: `repo-only`,
or `in neither the repo nor the pool` (a history row for a file never committed). A closed vocabulary on purpose: the naive form fires on
every legitimate repo-only row, and a loose one would excuse a stale row that merely mentions the repo. **When a file leaves the pool, its
row gets `repo-only` in the same edit** — that is now the rule K-12 enforces. 50 rows were marked when it was built (47 repo-only, three
in neither). ⚠ The ID `K-10` that E-29 first proposed is taken (TESTING's Current-build line), as is `K-11`. Controls P74 (fires) and P75
(silent when marked, and must have run).

### Annual data refreshes — the three cycles, and why none of them is a paste (added at v6.15, 2026-10-16)

**Why this is here.** Through v6.14 the app's Events tab carried the maintainer's three refresh cycles as alarms shown to **every user**,
with a paste-into-the-source workflow and a Google Drive folder. v6.15 removed them (`docs/SCOPE_EVENTS_USER_FACING_V615.md`): users now see
only a notice of which year's tax figures their copy carries. The in-app text was the only written record of the cycles, so the record
moved here (scope DC-3). The reminders are Claude scheduled tasks on Steve's account; **this subsection is the record and they are only
the alarm clock** — a task can be deleted, a section here cannot silently disappear.

| Cycle | When | Primary sources | What changes in the source | Reminder (research-only) |
|---|---|---|---|---|
| **Tax and IRMAA figures** | yearly; research from mid-November, **ship before January 1** | IRS Rev. Proc. for the year (late Oct: brackets, deductions, §63(f), LTCG, AMT, QCD); IRS retirement-plan limits notice (Nov: §402(g)); SSA COLA fact sheet (Oct: wage base); CMS Part B/D income-related premiums (mid-Nov: IRMAA tiers, surcharges); the statutes for the unindexed items | from v6.33 (D-67) a new year's entry in each year-keyed table — `FED_TABLES`, `IRMAA_TABLES`, `WAGE_BASE_TABLES`, `ACA_CONSTS.tableCurrentByCoverageYear` — never an edit to last year's; `TAX_CONSTANTS_YEAR` is read from `FED_TABLES` and is not bumped by hand; state figures per `docs/MissingFeatures.md` D-18 | "Danger Close — yearly tax figures research", every Nov 15 |
| **Historical returns row** | yearly, January | Damodaran (NYU Stern), *Historical Returns on Stocks, Bonds and Bills* — S&P 500 incl. dividends, 10-year T-bond, 3-month T-bill; BLS CPI-U all items, NSA (`CUUR0000SA0`), December over December | one row appended to `HISTORICAL_RETURNS` | "Danger Close — January returns row research", every Jan 20 |
| **Peer benchmarks** | triennial: the Fed SCF, published the fall after the survey (the 2028 survey ~Oct 2029) | Federal Reserve SCF Summary Extract Public Data (`qa/tools/peer_scf.py` computes the figures); the other peer sources the Ranking tab names | `PEER_DATA_SCF_YEAR`, `PEER_BENCHMARKS` | "Danger Close — 2028 SCF peer data check", once, 2029-10-22 |

**Every refresh is a scoped release, never a paste.** The figures are reference values in the suite as well as in the app, so a pasted
block turns suites red, and a figure that moves a projection is a modelling change. Each cycle
therefore goes scope → build → full suite → §L package like any other release; the scope's census finds which suites carry the old year's
figures, and §B2 decides each gate. The models: `docs/SCOPE_PEER_DATA_SCF2025_V610.md` (the last peer refresh) and, for the tax figures,
the research brief the November task produces.

**What the user sees meanwhile.** The Events tab's tax-figures notice reads "current for <year>" until October, then "<next year>
figures publish Oct–Nov; an updated version follows by January". From January 1 of a year past `TAX_CONSTANTS_YEAR` the notice turns red
and the ⌛ STALE DATA strip appears on every tab (amber the first year, red from the second) until a current build is loaded. **The app
promises "by January"** (scope DC-5): a tax refresh that misses January 1 is announced to every user by that strip. The returns row and the
peer tables have no in-app alarm any more; their vintages are listed in the Field Manual's *Data vintages* table.

**The reminders** run in the cloud, are instructed to read the public repo and never edit it, deliver their research as the final message of their
own session with email and push notifications, and stop early ("already refreshed") if the live source already carries the new figures.
None of them uses Google Drive — Steve's standing decision is that the app's users must never need it, and the maintainer path follows
suit. *(A one-off task created earlier, "Danger Close — 2027 tax constants prep" for Nov 15, 2026, still saves to Drive; it is Steve's to
keep or delete.)*

## J. Re-baseline the regression suite each build

The suite compares immediately-prior → current, and re-baselines every build. There is no permanent floor:
the MC-parity guardrail (§E) already proves the engines haven't drifted release over release, which is
what a permanent baseline would otherwise guard.

## K. The standing code audit (run on command; nudge, never gate)

Specified in `SCOPE_STANDING_AUDIT.md`. Triggered two ways only: **on Steve's command**, or **as a soft
reminder** from Claude that never blocks a release. The audit is explicitly **NOT a release gate** — a
release ships on its own scope + green suite. When running it: "Section C means arithmetic, not
inspection" (compute the expected figure by hand from primary-source law, then compare to engine output),
and "border cases are the point" (one dollar below and one dollar above every threshold). Distinguish a
disclosed limitation from an undisclosed defect; only the undisclosed one is a finding.

### K1. The boundary census — run it at SCOPE time (added 2026-08-23)

`qa/tools/boundaries.mjs`. Answers one question about a household: **does it exercise the behaviour
a scope is about to describe, or is that behaviour $0 there?** Run it two ways:

- **On the example household, before writing a brief.** If the row for the behaviour reads ON, the
  brief cannot quote example-household figures as evidence and must say so up front instead of
  discovering it mid-build.
- **On a PROPOSED FIXTURE, before writing any test code.** This is the more valuable use. At v5.46
  the fixture built for the spouse-B claim gate exercised seven ladder years and looked complete,
  but B claimed in **January**, so a pro-rata gate and a whole-year gate produced identical figures
  and the release's actual modelling decision would have shipped **unverified**. A second fixture was
  needed. The census reports `dobB_month` as ON for that fixture in about five seconds.

**It nudges; it never gates** — the same standing as the audit in §K. A release ships on its own scope
and a green suite, not on a clean census. And per §B1 an unexpected result is a finding on its own
**only while `t29` is green**.

**It hardcodes no constant.** Every numeric threshold is read live through the shim, so the tool
cannot disagree with the app about what a threshold is; `t29` §F pins that, including a check that the
tool's source contains no §86 threshold literal at all — because a band hardcoded to the
currently-correct value passes every comparison until the day the constant moves.

**THE MAINTENANCE RULE — this is the only place it is written down.** *When a release fixes a defect
that was invisible in the example data, the boundary that hid it is added to the census in the same
release.* The structural rows (is the DOB month January; does B's claim year equal the ladder start)
have no source of truth to read and cannot be derived, so growth is what keeps them honest. A census
that never grows is a list of yesterday's blind spots.

**What it does NOT catch, stated so nobody reads more into a clean run.** Two recent defects were not
of this kind and this tool would not have found either: v5.42 was non-zero on the example household
and hid behind the **default slider position** (a view, not a household), and v5.44 was visible on the
example household and simply **unnoticed**. The v5.46 build brief called these part of a four-release
streak of $0-on-example defects; that was wrong, and the honest streak is two — v5.45 and v5.46.

### K2. Sweep the registers for the MECHANISM at scope time, and cite every item a fix closes (added 2026-10-15)

Twice running, a release closed a register item without naming it, and the register said OPEN until a later scope stumbled on the
fix: **C-10** (fixed by v6.09's D-35, found at the v6.12 scope) and **C-9** (fixed by v6.07's D-33, found at the v6.13 scope). Both
scopes searched the registers for their own ID; neither searched for the thing they were changing. So at scope time, search
`docs/FlawsToFix-*`, `docs/ARCHITECTUREIssues.md` and `docs/MissingFeatures.md` for the **mechanism** — the variable, function or rule
the change touches (`annShare`, `_gainPoolInit`, "fixed share") — not only for an ID, and list in the scope every item the fix closes or
changes. A prose search, not a census (§B1 governs claims about code; this is a claim about documents). The release then corrects each
row it closes, with its evidence.

## L. Release packaging — one zip, two destinations

Deliverables reach Steve as a **single zip per release**, never as individual files across messages.

```
danger-close-<version>/
├── README-FIRST.md      <- what to upload where, the delete-first list, the commit message
├── MANIFEST.txt         <- every file + md5
├── COMMIT_MESSAGE.txt   <- title + description, pre-split for GitHub's two boxes
├── github/              <- loose files go to repo root; folder names ARE repo paths
└── knowledge/           <- flat; knowledge has no folders
```

⚠ **`PROJECT_KNOWLEDGE_INDEX.md` is a RELEASE DELIVERABLE, not optional housekeeping** (added
2026-09-03). §G has always called the manifest mandatory and step 1 of the freshness check, but
§L — the checklist a session actually packages from — never named it, and at v5.61 it was omitted
from the zip entirely. Both build tables were left describing the previous release, the §A2 fallback
hash table carried **21 wrong hashes**, and **12 pool files had no row at all**. Nothing caught it;
post-ship verification did. **Every release package that changes any pooled file ships an updated
manifest**, and `package_check` **section K** now asserts it against the clone and the pool.
⚠ **Shipping the manifest is not the same as rolling its per-file hash rows, and the second is where
this has failed three times — see §I, *The hash rows are a per-release obligation*, which also
carries the four-argument `package_check` invocation.** Not restated here on purpose: two copies of
this answer is the drift this project keeps recording.

Rules: versioned outer folder · loose files at the top of `github/`, no `root/` wrapper · **changed files
only** (for the repo, differs from what's committed; for knowledge, differs from *or is absent from* the
pool) · knowledge files ride in the same zip · **one zip, cut once, at the end** — if anything changes,
regenerate the whole zip, never a patch file on the side · **test the packaged files before zipping** (run
the suite from the packaged copies; not green → no zip) · the manifest is the authority · name the
`index.html`-shaped files distinctly — there are **three**: the built app (ships to repo root),
`src/index.html` (the Vite template), and a **test-only** rewritten copy that exists during §N verification
and never ships · **`qa/smoke_built.mjs` runs after the build and before the zip is cut** — a release is
not verified until the built artifact has been *exercised*, not merely inspected.

⚠ **A file's POOL MEMBERSHIP is answered by the manifest, not by its repo path (added 2026-09-18).**
"Changed files only" above says which files ship; it does not say which *destinations* each one ships to,
and a file that lives in the pool **and** the repo has to ship to both or the two drift apart. The test is
the manifest's inventory — never the directory the file sits in.

**The instance.** The 2026-09-18 probe package edited `qa/tools/package_check.mjs`, rolled its §A2 hash row
to the new value, and shipped only the `github/` copy. `package_check.mjs` is pooled, so the pool kept the
old bytes while the manifest asserted the new hash — the false-MATCH shape §I calls worse than no row,
because §A's fallback then returns a confident MATCH on a file that has drifted. It was caught post-ship by
`package_check` **K-8** and corrected by a second package the same day.

**Why the mistake was available.** The package's other new files were probes under
`qa/tools/audit_phase2_v573/`, which are correctly repo-only, and `package_check.mjs` sits one directory up.
The package was assembled as *"`qa/tools/` is repo-only"* — true of the probes, false of the tool, and the
directory is what carried the error across. The manifest's own §A2 note already records this same file being
uploaded to the pool and going a day without a row, so this is the second time `package_check.mjs`
specifically has been caught by the gap between "where it lives" and "where it belongs."

**The check to run, in one line:** for every file in `github/`, ask whether the manifest names it as pooled;
if it does, there must be a `knowledge/` copy and a delete-first entry for it. `package_check` K-8 catches
the manifest half post-ship, which is a gate and not a plan — the plan is to answer the question while
packaging.


**The shape of the zip is CHECKED, not remembered** (added 2026-08-21). `qa/tools/package_check.mjs`
takes the built zip and a fresh clone and verifies what this section requires: the three index files
are present; every `MANIFEST.txt` md5 matches the file it names; `github/` holds **exactly** the
files that differ from the committed tree — so both a *missing* file and a needlessly-shipped
*unchanged* one fail; `knowledge/` is flat, carries no built `index.html`, and holds exactly one
`DangerClose-vN_NN.jsx` (any single-digit major — this read `v5_*` until 2026-10-11) and **no `qa/` file** (B-4, from 2026-10-19 — every
`qa/` file ships to `github/` only, §G); and `MANIFEST.txt` records that the suite was run from the packaged copies.
Run it before sending — **on EVERY package, including ones that ship no app source.**

**Ops packages (added 2026-08-26).** Not every zip is a release. A documentation or tooling package
ships no `DangerClose-vN_NN.jsx` and no built `index.html`, so the app-release predicates above cannot
apply to it — and `package_check` knows this even though this section previously did not. Such a
package **declares `KIND: ops` on its own line in `MANIFEST.txt`**; undeclared, the tool fails closed
to `app-release` and reports failures that are artifacts of the mis-declaration rather than real
defects. An ops package also takes an **unversioned** outer folder name, `danger-close-<slug>`, so it
cannot be mistaken for a release, and its manifest still has to record how it *was* verified — the
standard does not lapse just because no app suite applies.

**An ops package carries a `CHANGELOG.md` entry (written down 2026-09-10).** Headed
`## ops YYYY-MM-DD — <what>`, newest first like any entry, opening with `KIND: ops`, the build it
leaves current, and how the package was verified. This was the practice — every 2026-09-08 ops package
has one — but it was never written here, and **the three 2026-09-09 ops packages shipped without
one**. Their record lives in the manifest's retirement list. They are **not back-filled**: an entry
written after the fact would carry a date it was not written on, and the gap is recorded instead.

⚠ **Upload by editing in place, not by drag-and-drop (added 2026-08-28).** §L has always described
what goes in the zip and never how the files reach the repo, and that gap has now cost two commits
twice over. **GitHub's drag-and-drop upload silently renames dotfiles** — it landed a `.gitignore` as
a file called `download`, which then had to be found and deleted. The same upload path **drops the
executable bit on any NEW shell script**, which lands as `100644` and cannot be run as
`./script.sh`; replacing an *existing* tracked file preserves its mode, which is why
`qa/runsuite.sh` survived the v5.53 upload at `100755` while a new script would not have. Edit in
place for dotfiles and for any new `.sh`, and check `git ls-files -s` afterwards — the repo's shell
scripts are all `100755` and a `100644` among them is the tell. **Since 2026-09-22 `G-3c` asks this before
the upload:** every NEW packaged file with a shebang must have its `git update-index --chmod=+x <path>` line in
`COMMIT_MESSAGE.txt`. At the v5.74 ship a new `.py` with a shebang arrived `100644` without one and took a follow-up
commit. Controls `P64`/`P65`.

⚠ **`F-1` runs in BOTH modes and is not a formality: the pool is ADD-ONLY.** A same-name upload
creates a *second* copy rather than replacing the first, so every package — release or ops — must
name its delete-first list explicitly in `README-FIRST.md`.

This paragraph exists because the v5.50 documentation package was **shipped without `package_check`
being run at all**. The cause was legible in hindsight: this section described the tool purely in
release terms — one versioned source in `knowledge/`, a suite run from the packaged copies — none of
which a doc package can satisfy, so it read as a section that did not apply. Re-run afterwards, that
zip failed **4 of 25**, and one failure (the missing delete-first list) was real in either mode.
**A section that visibly does not apply to the package in hand will be skipped, so it has to say
which packages it covers.**

This exists because §L was skipped at v5.42 while being perfectly legible —
a rule nothing checks is a rule this project has now watched drift five separate times (§B2), and
the answer here is the same as everywhere else: make it fail loudly.

**Never ship a reconstructed file.** If a needed input is missing from knowledge, stop and ask for it
rather than inferring it. At v5.11 a reconstructed `src/main.jsx` produced a build that rendered perfectly
and was silently unable to persist data (§N2). A reconstruction also must not be packaged, because
uploading it would overwrite the real file in the repo.

⚠ **A STOP enumerates EVERY modified file and its destination — source and suite alike (added
2026-09-04).** §L governs release packaging, and a stopped build is not a release, so a session that
runs out of budget mid-build has no section telling it what to do with the code it has already
written. The v5.63 stop cut a correct handover zip containing the documents, committed those, and
left the modified code out of both the repo and the zip. Two things were lost, not one: the
maintainer happened to keep `DangerClose-v5_63.jsx` on local disk, but **the suite's `v563`
version-gate extensions across sixteen files and the new `dom_entry_v563.jsx` survived nowhere** —
work that had already hit the `t24` `_k` trap once and had to be redone from scratch, trap included,
by the next session.

The tell is that "code" reads as *the app source*. It is not: a version-gate edit, a new
`dom_entry_*.jsx`, a control script and a fixture are all code, and all of them are release inputs.
**A stop report ends with a table of every file the session modified or created, its md5, and where
it goes** — repo path, knowledge, both, or session-only. If a stop leaves modified files that are
not being committed, the report says so in that table rather than in prose, because prose is what
was read and skimmed the first time. A handover that names only what was *finished* hands over the
finished half and silently discards the rest.

## M. Engine instrumentation ceiling (added 2026-08-08)

Not every engine is testable to the dollar, and a scope must not assume otherwise.

- **Module-level engines are dollar-exact testable.** `shim.txt` exports module-level bindings, so
  `runRothStrategies` and friends can be driven headlessly and compared to the cent.
- **Component-inline engines are NOT.** An engine computed inside the `DangerClose` component body has
  no module-level binding, so the shim cannot reach its row array. Its only output path is the rendered
  DOM — which formats every figure as `Math.round(x / 1000)` (`toFixed(1)` on the IRMAA surcharge).
  **Ceiling: ±$500, and ±$50 for the IRMAA surcharge.**
- **This category is NOT empty, and the sentence that said it was stood for 25 releases.** ⚠ From
  v5.21 until 2026-08-23 this bullet read *"This category is now EMPTY … Every engine is module-level
  AND dollar-exact tested."* **That was false**, and it was contradicted the whole time by the
  manifest (which says the conversion ladder is component-inline, twice) and by five suites that run
  at ±$500 citing this very section. Corrected at the v5.47 freshness check.
  - **What is true.** The four DRAWDOWN engines left the category and are dollar-exact: Engine C at
    v5.17–v5.18 (hoisted, exported, asserted by `t17`), **Engine B at v5.19–v5.21** (hoisted to
    `computeTaxPlan`, exported, asserted by `t18`), alongside Engine A (`runRothStrategies`) and
    Engine D (`computeWithdrawalPlan`, hoisted v5.23).
  - ⚠ **Nothing remains inline from v6.66 (2026-12-27, D-99).** The Roth tab's ladder is gone: its table and RMD cards read `rothYearTable`, a module-level
    function in the shim's `__test`, on Engines B, C and D's own figures (`t129`). The next bullet, and the two about the ladder's suites and cards
    further down, are true of legs through v6.65. From v6.66 `t23`, `t24`, `t26` and `t28` read the DOM by choice.
  - **What remained inline, through v6.65.** The **Roth tab's conversion ladder** — `_perRmd` and the ladder loop
    around it, computed inside `DangerCloseMain`. It appears in NONE of the shim's three export
    surfaces (`__g`, `__test`, `__engines`) and never has. `runRothStrategies` being exported is not
    the same thing: it is the strategy COMPARISON, not the tab's per-year ladder.
  - **How the error was made, because the shape recurs.** The claim traces to a comment in
    `shim.txt` at the `__engines` export — *"which empties the ±$500 category in OPERATIONS §M — no
    engine is now both inline AND unreachable."* True **of the four drawdown engines**; this section
    generalised it to "every engine." ✓ **That comment WAS corrected, at v5.47** — the shim's own text reads "CORRECTED v5.47". This bullet said otherwise until the v5.93 build, which found it while adding the shim's two D-12 exports: the stale copy was this one.
- **TWO different reasons a suite reads at ±$500 — do not conflate them.** `t13`, `t14`, `t16` read
  the DOM **by design**: the engine behind them IS reachable, and these suites exist to prove the
  tabs render what it computes. `t23`, `t24`, `t26`, `t27`, `t28` read the DOM **by necessity**:
  there is no module-level binding to read. Only the second group is a measurement gap.
  - ⚠ **The ladder's RMD cards are the exception, and they matter.** They render
    `_perRmd.A.noConv.toLocaleString()` — **full dollars, no `/1000`** — so RMD figures on that tab
    ARE dollar-exact pinnable (`t23` pins $44,991). MAGI and the balance columns are not. A scope
    touching the ladder should say which of the two it is measuring rather than assuming ±$500
    across the tab.

- **Hoist and export stay in SEPARATE releases.** Run twice now (C at v5.17/v5.18, B at v5.19/v5.21)
  and it held both times: a refactor that ships new assertions is one whose safety you can no longer
  check, because green stops distinguishing "the code is unchanged" from "the tests were written to
  match whatever it now does". Do not read "the Taxes and IRMAA engines" anywhere as a permanent
  pairing; it was true through v5.16 only.
- **Consequence for scopes:** never write "dollar-exact confirmation pending a jsdom render" for the
  four drawdown engines — they are reachable, so drive them. State the achievable precision, and
  state whether the effect being measured **exceeds** it. ⚠ **An effect smaller than the ceiling is
  the trap**: a $300/yr change to a figure rendered at `Math.round(x/1000)` is invisible, so a
  DOM-based invariant for it passes vacuously. Measure it at the engine or do not claim to have
  measured it.
- Lifting the ceiling does **not** require a new harness capability, which is what the v5.17/v5.18 pair
  demonstrated. The earlier plan here — splicing a test-only rows hook into the `app_<tag>.jsx` copy —
  was **superseded**: it needed a reliable anchor into a file that changes every release. Hoisting the
  engine to module level needs no anchor, is provable by "every figure identical", and leaves the engine
  reachable permanently. **That pattern has now been run three times** — `taxFactsFor` (v5.16),
  Engine C (v5.17/v5.18), Engine B (v5.19) — and is the default approach for anything computed inside
  the component body: hoist with no behaviour change, prove it by every figure returning identical,
  then export and test in a SEPARATE release.

*(Background: `STOP-REPORT-EngineBC-render-precision.md`.)*

## N. Building and verifying `index.html` (added 2026-08-08)

The published artifact is built, not hand-assembled, and a green source suite says **nothing** about it.
Both failures below are structural — they recur in any session starting from knowledge alone.

### N1. The scaffold, and what each file does

| File | Role |
|---|---|
| `src/DangerClose.jsx` | The canonical app source. |
| `src/index.html` | Vite HTML entry template. Carries the first-open **disclaimer gate**, which is plain inline script and runs independently of React. |
| `src/main.jsx` | **The browser bootstrap — not a trivial mount.** Installs a `window.storage` localStorage shim and an Anthropic fetch wrapper *before* rendering. |
| `vite.config.js` | `root: "src"`, `viteSingleFile()`, output to `../dist`. |
| `package.json` | Pins the toolchain. |
| `package-lock.json` | **Also a build input.** Pins the *resolved* tree, including `mammoth`, which `package.json`'s `^1.8.0` does not. Install with `npm ci`, never `npm install` — §N3a. |

Build: copy the five scaffold files plus canonical source into a scratch folder, `npm ci`, then
`npx vite build` → `dist/index.html`. Publish by copying that file over the repo-root `index.html`.

**Mount-name gotcha:** project knowledge presents the config to a session as **`vite_config.js`** (the
mount rewrites the inner dot; it is correctly named `vite.config.js` in the pool and the repo). Copy it to
`vite.config.js` in the build folder — Vite silently ignores a differently-named config and falls back to
defaults, which produces a `dist/` with separate JS files instead of one self-contained file.

### N2. NEVER reconstruct `src/main.jsx`

If it is missing, **stop and ask for it.** Do not infer it from the template's `<script src>`.

The app calls `window.storage.*`, an API that exists in the artifact environment but **not** in a normal
browser; `main.jsx` supplies the localStorage-backed shim. A build made from a plain
`createRoot(...).render(<App/>)` entry:

- renders correctly,
- loads the example household,
- passes every source-level suite (they test the source, not the bootstrap),
- and **cannot save or reload a plan.**

The failure is invisible to inspection and to any test that doesn't exercise persistence. This happened at
v5.11 and was caught only when the real file arrived and was compared by hash. The same caution applies to
any bootstrap-shaped file: reconstructing an entry point is guessing, and guessing is what "verify, don't
recall" forbids.

### N3. Verify the built artifact, not just the source

Run all four against `dist/index.html`:

1. **Version:** all four in-app strings present exactly once; zero stale prior-version strings.
2. **Self-containment:** no `<script src=...>`; the only external reference is the intentional Google
   Fonts `<link>`.
3. **Provenance:** built from the canonical md5 the suite ran against; record source **and** built md5s in
   the CHANGELOG and commit message.
4. **Behavior:** run `qa/smoke_built.mjs` — boots, gate renders and dismisses, React mounts, example
   household loads, a data tab renders, **Ask AI sends nothing without a key or a Local Model** (added v5.70 — the
   only check that sees the app and the real bootstrap together), and **the `window.storage` shim round-trips** (set/get/list/delete,
   the `dc:`-prefixed localStorage write-through, and get-throws-on-missing).

**Check 4 is the one that catches a wrong bootstrap; 1–3 all pass on a broken build.**

### N3a. The runnable recipe (executed 2026-08-11, not inferred)

From a clean folder holding the four §N1 scaffold files **plus `package-lock.json`** and the canonical
source as `src/DangerClose.jsx`. Copy the config to **`vite.config.js` — with the dot** (§N1 gotcha; §G).

```
npm ci                          # NOT `npm install` — see the lockfile note below
npm install --no-save jsdom     # only to run smoke_built.mjs here; --no-save keeps the scaffold package.json
                                # byte-identical. The SUITE's harness is locked separately (qa/harness/, §B step 1).
npx vite build                  # -> dist/index.html, the ONLY output
node qa/smoke_built.mjs         # -> 20 checks at v5.70. An optional first argument overrides the
                                # input path: `node qa/smoke_built.mjs some/other.html`
```

⚠ **`package-lock.json` is a build input, added 2026-09-04 at the v5.63 build.** It was committed at
v5.62 and this recipe did not know about it for one release, which is exactly the shape §A2 records
for `src/index.html`: a build input present in the repo and absent from the recipe. Under the old
four-file recipe, rebuilding v5.62 from its own unmodified source gave
`99dbcac2fbe3dbc8e0207278e9179ea8` against the published `ceb7fb4af26560b0944030ffb5da1d6a` — 85
bytes, all inside the vendored `mammoth` bundle, because `package.json` carries `mammoth: ^1.8.0`
and a plain `npm install` resolves 1.12.2 over the lockfile's 1.12.1. With `npm ci` it reproduced
byte-identically. **Do not "simplify" this back to `npm install`**, and do not re-derive the
`mammoth` pin as a thing to remember — the lockfile is what remembers it now.

**The build emits `dist/index.html` and nothing else.** `qa/smoke_built.mjs` derives its own
classic-script copy in-process, writes it beside the input as `*.__smoketest__.html`, and unlinks it on
exit. It is not a file that is kept, committed, or carried between sessions — do not add a build output
to produce one.

**Recorded so this is not re-solved a third time.** Before commit `455a2f1` the script read a hand-made
`dist/index_classicscript_TESTONLY.html` that **no build step ever produced** — so a check added because a
build passed every source check while being unable to save a plan had itself depended on an
unreproducible input from v5.11 until 2026-08-10. If a session ever again finds this test unable to
locate its input, the fix is in the test, not in `vite.config.js`. Rewriting the `<script type="module">`
tag *in place* is not an acceptable substitute for the relocation in §N4 — recorded 2026-08-10 (and not
re-reproduced since): a partial pass with React never mounting, the #299 signature.

**Expected result: 16 passed, 0 failed, exit 0.** Negative-controlled 2026-08-11 — building with a plain
`createRoot(...).render(<App/>)` entry gives **10 passed, 2 failed**, failing only the two
bootstrap-contract checks while still rendering, loading the example household and reaching the Taxes tab.
Note the denominator moves: with the shim absent the four `window.storage` round-trip checks sit inside
`if (window.storage)` and do not run at all, so the run reports out of 12, not 16. The run still exits
non-zero, so nothing escapes — but do not read a ratio without reading the total.

**Bit-reproducibility — LOST at v5.30, RESTORED at v5.31, and the v5.30 diagnosis was wrong.**
On this recipe both v5.21 and the v5.22 candidate rebuilt **byte-identical** to their published
artifacts. At v5.30 that appeared to break: rebuilding **v5.29 from its own unmodified source**
produced `bccfd60d4afa19992d9c1f0c0713e4cb` against the published `fe6bf7d4230abdacbf7ce1171798feb3`,
with the source hash verified identical and all five recorded toolchain versions matching. That
session blamed **rollup**, an unpinned transitive caret dependency of vite (`^4.20.0`), and recorded
the loss as permanent absent a lockfile.

⚠ **That diagnosis does not hold.** At v5.31, rebuilding **v5.30 from its own unmodified source**
reproduced its published artifact EXACTLY — `183b58b463fcd56dfb71311a4cd68caf` — while resolving
**rollup 4.62.4, the very version blamed**. Rollup was not the cause. The v5.30 session was comparing
across a toolchain *generation*: it rebuilt v5.29, an artifact produced by an older dependency tree.
Reproducibility holds release over release when the tree matches, and breaks when you reach back past
a tree change — which is a different and much less alarming property than "reproducibility is gone."

**So the useful check is to rebuild the IMMEDIATELY-PRIOR release, not an older one.** If that
reproduces, the scaffold is complete and the current build's hash is trustworthy. If it does not,
suspect the tree before suspecting the source.

Toolchain resolved at v5.31, and byte-identical to what produced v5.30: vite 5.4.21,
@vitejs/plugin-react 4.7.0, vite-plugin-singlefile 2.3.3, **rollup 4.62.4 (still unpinned)**, react
and react-dom 18.3.1, node 22.22.2, jsdom 30.

**What this means in practice.** A matching built md5 is strong confirmation the scaffold is
complete, and after v5.31 a mismatch against the *immediately-prior* release is worth investigating
rather than shrugging at — but a mismatch against an *older* release is expected and means little.
**The binding check on a built artifact is `smoke_built.mjs` at 20/20 (v5.70) plus the §N3 checks — not the
hash.** Record the built md5 for provenance, and do not hold a release for it. ⚠ **The last sentence
of this paragraph used to read "If byte-identical rebuilds are ever wanted back, the fix is a
committed lockfile, not a longer list here." That fix landed at v5.62 and this section did not
notice for a release** — see the lockfile note above. With `npm ci`, byte-identical rebuilds are
back, and a mismatch against the immediately-prior release is now a real signal rather than an
expected toolchain drift.

### N4. Three jsdom traps when testing the built file

Both cost real time at v5.11; neither indicates a defect in the build.

- **jsdom does not execute `<script type="module">`.** The app appears never to mount. Workaround used by
  `qa/smoke_built.mjs`: rewrite the inlined module to a classic `<script>` **and relocate it to just before
  `</body>`**. The relocation is not optional — module scripts are *deferred*, classic ones are not, so
  running it in place executes before `<div id="root">` exists and throws **React error #299**. This is a
  test-only transform on a copy; never modify the shipped file.
- **jsdom ships no `fetch`.** The bootstrap calls `window.fetch.bind(window)` before mounting, so it throws
  and the app never mounts. Stub `fetch` in JSDOM's **`beforeParse`** hook — anything later is too late,
  because the inline scripts have already parsed.
- **The tag rewrite must use a *function* replacement.** `String.prototype.replace` with a string
  replacement interprets `$&`, `` $` ``, `$'` and `$1` inside the *replacement* text — and the minified
  bundle is full of them, so the script is silently corrupted. Symptom: "Unexpected end of input" and a
  gate that will not dismiss, which reads like a broken build rather than a broken test. Pass a function
  (`.replace("</body>", () => block + "\n</body>")`) and the replacement text is taken literally.
