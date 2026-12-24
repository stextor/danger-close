# ARCHITECTURE ISSUES — Section E of the standing code audit

> **CURRENT PIN: v5.73 (2026-09-15) — the standing audit's full run, all four phases, is COMPLETE.** Read **§ Standing audit at v5.73 — Phase 3, Section E**, near the end of the file (items E-21–E-28) first.
> The table below records the ORIGINAL v5.29 audit and is kept as history. *(Added 2026-09-26: this header read as "build
> under audit: v5.29", and it misled the v5.77 handover — and a recommendation made from it — into proposing a Phase 3 that
> had already run. Items fixed since v5.73 are annotated at their entries.)*

## Census at v5.97 (2026-10-08) — read this first

*E-29 added 2026-10-11 (ops package, third): open threads whose only pooled record was a document leaving the pool. Statuses above are as of v5.97 except E-29's, which is as of the ops package of 2026-10-12: (d) and (k) closed by Steve's decisions, (e) and (f) fixed at v6.05, (b), (c), (g) and (i) fixed in that ops package. E-30 added 2026-10-19 (ops package, the fourth trim), on the same rule. E-31 added the same day (the second ops package: `qa/` left the pool).*

**Method.** One pass per register on 2026-10-08 against the shipped v5.97 (repo `2cfe5e2`, source `4157137a…`): every ID the register defines, what it says, what the CHANGELOG and archives record, and — for anything still open — the current source or suite, read by parser where a count is claimed. The body below is the record as written; where a marker in it disagrees with this table, **this table is current**.
**E-15 is two items.** The ID was given twice: **E-15a** below is the MC-parity/ACA entry, **E-15b** the `taxOrd` entry. Cite them that way; neither is renumbered, because other documents cite both by the bare ID.

| ID | Status at v5.97 | Evidence / today's figure |
|---|---|---|
| E-1 | **OPEN** | `t19` still labels two correct behaviours `[KNOWN DEFECT]` (its L73, L100); the blindness to `othOrdDraw` was not re-measured |
| E-2 | **FIXED v5.31** | `OBBBA_CONSTS` + the dated sunset, Verify rows |
| E-3 | **FIXED v5.30** | the false comment is gone |
| E-4 | **OPEN** | the version is still four string literals (DATA LOAD, Field Manual ×2, footer) |
| E-5 | **OPEN** | the backup export's keys carry `version: 5` (the envelope) and no build |
| E-6 | **OPEN** | **9** jsdom set-ups in `qa/` (8 inline + `env_dom.mjs`), **10** with `validation/run.cjs`; 29 files now import `env_dom`; the trap-by-trap audit has never run. ⚠ OPERATIONS §C1 said EIGHT — corrected in this package |
| E-7 | **OPEN, grown** | **4,222** `VER` comparisons across 34 suite files (AST), not 202 |
| E-8 | **OPEN** | the eight orphaned pre-v5.10 pins remain (`t3`, `t5`, `t6`) |
| E-9 | **CLOSED v6.30** (D-60) | both constants are gone: two rates, each named for its statute, read from one place — `chainedCpiRate()` (the §1(f)(3) family, the plan's inflation less 0.25 point) and `cpiuRate()` (IRMAA tiers, the poverty line, the wage base: the plan's inflation); `t93` H-1 fails on any numeric `1.02` in the source, H-2 on either old name |
| E-10 | **RE-OPENED (pool)** | `t19` still cites `SCOPE_FIX_otherAccounts_tax_treatment_v5_21.md` and `SCOPE_ENGINE_D_MAGI_v5_24.md`; both are in the repo's `docs/`, **neither is in the pool** (Projects listing, 125 files), while the manifest rows say "retained deliberately" |
| E-11 | **OPEN, accepted as procedure** | `DOCS_HTML` is 157,656 bytes / 156,483 characters at v5.97 (144,008 bytes at v5.29) |
| E-12 | **OPEN** (no decision recorded) | three calling conventions remain |
| E-13 | **OPEN (records only)** | the code is fixed (`t15` has no default tag); the manifest's numbered item 11 still describes the old `"v514"` default |
| E-14 | **PARTLY FIXED** | §A2 procedure (v5.30) and `package_check` section K; automatic hash emission not done. The summary table's "Open/High" is stale |
| E-15a | **OPEN, Low** | the ENHANCED ACA regime is still unexported and unfingerprinted; its vehicle ("A3") was declined (MissingFeatures D-8b), so nothing schedules it. Parity is **10/10** since v5.48, not 9/9 |
| E-15b | **FIXED v5.37** | `taxOrd` grows |
| E-16 | **FIXED v5.36** | gains enter the §86 test |
| E-17 | **FIXED v5.37** | fixtures converted; the trap stays an OPERATIONS §C2 rule |
| E-18 | **PARTLY FIXED (process)** | `package_check` G/K/E-1b checks |
| E-19 | **PARTLY FIXED** | `qa/controls.sh`, named below, was deleted 2026-08-21; per-release controls now live in `qa/tools/controls_v5NN_*` |
| E-20 | **FIXED v5.36**; the rule stands | — |
| E-21 | **NARROWED** (v5.74 Engines B/C; v5.84 Engine A taxes the draw) | the D-9 RMD gap is pinned by `t40` |
| E-22 | **PARTLY FIXED** | §86 is one helper (v5.77) and every engine calls it from v6.12 (C-5: Engine D's flat 85% is gone; `t75` D-4 fails any `× 0.85` product outside the helper), IRMAA tiers one helper (v5.78), C-3/C-6 fixed (v5.75); still two LTCG copies and two federal-bracket copies (Engine D adds none — it reads `projectBracketsAt`'s table). *v6.30 (D-60): narrowed — the four indexation lambdas (Engines A, B and C and `projectBracketsAt`) each delegate to one helper, `inflateTaxConst`; the bracket-walk copies stay* |
| E-23 | **NARROWED v6.14** *(row updated 2026-10-15; note added v6.29)* | payroll rates and the Additional Medicare thresholds now live in `TAX_CONSTS`, read by one helper (`payrollTax`; `t77` B-2 fails any stray payroll literal); NIIT and AMT rates still inline at three sites each. *v6.29 (F-25, DF-5 (b)): the six AMT figures in `TAX_CONSTS` are now Verify-tab checks (72 → 78; `t92` A-5b proves each by mutation), and the tab says the inline AMT and NIIT rates are not checked — the rates themselves stay inline. v6.30 (D-60): `ACA_CONSTS.fplInflProxy` is gone (the poverty line grows at `cpiuRate()`); the NIIT and AMT rates stay inline* |
| E-24 | **OPEN** | Engine A exposes no bracket field |
| E-25 | **FIXED v6.13** *(row updated 2026-10-15)* | all eight classes covered: `t40`–`t44` six; C-10's by `t72` (C-10 fixed v6.09); C-9's — the annuity share over a long horizon — by `t70` §C since v6.07 (an independent recursion carrying annuity dollars every year), and by `t76` §C, C-9's own extinction statement, from v6.13 |
| E-26 | **OPEN** | no build identity in the export or the built page beyond the version |
| E-27 | **ACCEPTED** | run the controls twice (OPERATIONS §I) |
| E-28 | **FIXED** (both passages) | — |
| E-29 | **OPEN** (three of eleven threads, each Low: (a), (h), (j)) | re-homed 2026-10-11 from documents leaving the pool; (d) and (k) closed by decision, (e) and (f) fixed at v6.05, (b), (c), (g) and (i) fixed in the ops package of 2026-10-12 — see its entry |
| E-30 | **OPEN** (five threads, each Low; (c) closed v6.31, (d) closed v6.59) | re-homed 2026-10-19 from text leaving the pool — see its entry |
| E-31 | **OPEN** (ten threads, each Low, and one list of stale statements, (e)) | re-homed 2026-10-19 from the `qa/` files' comments and the manifest's hash table, which left the pool — see its entry |
| E-32 | **OPEN** (Low, no figure) *(added at v6.22)* | two dead load paths: `handleReload` with `STATE_CARRYOVER`, and the landing screen's file statuses — recorded, not removed |

**Stale figures below, left as written:** E-6 "imported by only four files"; E-7 "202"; E-11 "144,008" and "12,151 lines"; the summary table (frozen at the v5.30 additions, with E-14 still Open/High); E-15a "parity 9/9" and "scheduled to fold into the A3 release"; E-10 "CLOSED … must not be re-retired"; E-19's `qa/controls.sh`; E-21's annotation (omits v5.84); E-22 and E-25 (no fix notes). Line addresses in E-4, E-5, E-8, E-9, E-12, E-15a, E-23 and E-26 are v5.29/v5.73 addresses.

---


| Field | Value |
|---|---|
| Build under audit | **v5.29** (findings as audited) |
| Source md5 | **`4ef69e9a820fac18b99aa2aa46a8b2a1`** |
| Built `index.html` md5 | `fe6bf7d4230abdacbf7ce1171798feb3` |
| Prior build (comparison) | v5.28 · `9e06482087f415661196b1c47f7e8be0` |
| Phase | 3 (Sections D + E) · governing doc `SCOPE_STANDING_AUDIT.md` §E |
| Date | 2026-08-12 · **updated 2026-08-13 after v5.30** |
| Status | **Section E covered.** See §0 for what was and was not reached. |

**Post-audit updates (2026-08-13, after v5.30 shipped).** The findings below were written against
v5.29 and are left as written — an audit record is not rewritten to match later work. What has changed
since is recorded in place: **E-3 is CLOSED**, **E-11's measurement question is resolved** (the figure
was right, the unit label was wrong), and one finding is **added — E-14**, surfaced by the v5.30 build
rather than by the audit. Current build is **v5.30**, source `8fcc546263f59fb4a88c131e97f4c882`, built
`183b58b463fcd56dfb71311a4cd68caf`.

Every claim below was checked against the v5.29 source or executed in this session. Site counts come
from `qa/tools/` (OPERATIONS §B1), never greps. Where a figure recorded elsewhere in the project
disagrees with what was measured here, the measured figure is given and the discrepancy is named.

---

## 0. Coverage statement

**Reached and verified:** test-suite health (stale pins, coverage blindness, orphaned branches),
duplication of the jsdom environment, hard-coded law-dependent constants and statutory sunsets,
cross-engine consistency of the OBBBA deduction, the version-identity standing requirement, and
dangling references to documents absent from project knowledge.

**Not reached:** a full structural review of the 12,151-line single file (component decomposition,
state management, render-cost hot spots); `DOCS_HTML` internal structure beyond its size; the
`validation/` suite's relationship to `qa/`; and the Field Manual glossary / §10 / §14, which
`AUDIT_DOCS_HTML_v5_27.md` records as never audited and which belong to Section F.

**Negative controls run this session:** one (E-1). It fired in `t20` and did *not* fire in `t19`;
that split is the finding, and it was investigated rather than adjusted (OPERATIONS §B2).

---

## E-1 · Two `[KNOWN DEFECT]` pins in `t19` assert behaviour that v5.26 made correct

**What.** `t19_engineD_exact.mjs` carries two pins tagged `[KNOWN DEFECT 2026-08-11 | rel c]`.
Release (c) of the `otherAccounts` plan — "fold and classify" — shipped as **v5.26**. Its third pin
(B-3) was flipped there and reads `[FIXED v5.26, was KNOWN DEFECT]`. B-1 and B-2 were not, so two
pins now label correct, intended behaviour as a defect, and instruct the next session to break it.

**Where.**
- `qa/t19_engineD_exact.mjs` L73 (B-1) and L100 (B-2); governing comments L68–72 and L78–101.
- Engine D: `src/DangerClose.jsx` L4197 `_taxInit`, L4198 `_taxOrdInit`, L4338–4341 the proportional
  draw, L4387 `magi`.

**Verified this session.** `t19` runs **14 passed, 0 failed** against v5.29, matching `VERIFY.sh`.
On the shipped example household:

| Quantity | Value | Meaning |
|---|---|---|
| `_taxInit` (L4197) | **$147,000** | the Priority-1 pool — unchanged since the pin was written |
| `otherAccounts` total | **$147,000** | equal by design; the draw ORDER was never revisited |
| `_taxOrdInit` (L4198) | **$111,000** | the ordinary-taxed share, added at v5.26 |

`_taxOrdInit` is `_rsbW.othOrdA + _rsbW.othOrdB` = $90,000 (Rollover IRA $70K + Traditional IRA $20K)
+ $21,000 (State Plan $14K + Annuity $7K). Every `otherAccounts` row now carries a `taxType`
(`trad` / `taxable` / `hsa` / `annuity`). So **76% of the pot is no longer spent as already-taxed
cash**, which is exactly what B-1's comment says is wrong.

**B-1** asserts `_taxInit === oaTotal`. That still passes — but it now measures *pool size*, not tax
treatment, and pool size equalling the `otherAccounts` total is **correct and required**: B-3's own
flipped assertion at L136 demands `_taxInit` grow by $100K when a named IRA does, "because the DRAW
ORDER is unchanged." B-1's instruction — *"RELEASE (c) FIXES THIS — this assertion must then FAIL and
be replaced"* — therefore instructs a future session to break an invariant the same file asserts
twelve lines later. **The two pins now contradict each other.**

**B-2** asserts the `magi` expression omits `drawFromTaxable`. That is correct and must stay (a
brokerage draw is mostly return of basis). But its label says "misclassified pot", and the pot is no
longer misclassified: L4387 reads
`const magi = taxableSS + pen_y + work_y + streamsOrd_y + rmd_y + tradDraw + othOrdDraw + conv_y;`
— **`othOrdDraw` is present**, so the classified ordinary share does reach MAGI. Its instruction
("re-point this pin at `tradDraw`") was never carried out, and the mechanism turned out to be
`othOrdDraw`, not `tradDraw`.

**Negative control (the more important half).** Removing `+ othOrdDraw` from L4387 — one site,
asserted unique before editing:

| Suite | Result |
|---|---|
| `t19_engineD_exact` (14) | **14 passed, 0 failed — did not fire** |
| `t20_other_taxtype` (94) | **fired**, 1 failure (annuity lifetime MAGI excess) |
| `t18_engineB_exact` (47) | unaffected (correct — different engine) |

So the behaviour *is* covered, by `t20`. But **`t19` — the suite whose pin claims to guard it — is
blind to it.** A reader trusting the pin's label would believe `t19` witnesses Engine D's MAGI
wiring. It does not. This is OPERATIONS §B2's rule "a suite's name is not a coverage claim,"
recurring one level down: a *pin* is not a coverage claim either.

*(`t12_engineD_survivor` could not be run — it requires `qa/dom_bundle.cjs`, which I did not build.
Its behaviour under this control is unknown and is not claimed either way.)*

**Suspected cause.** v5.26 was a large figure-moving release. The session flipped the pin whose
assertion *failed* under the fix (B-3, which had to change) and left the two whose assertions still
*passed*. Passing pins are invisible at flip time — nothing goes red to prompt the edit. This is the
inverse of the v5.27 disclosure defect recorded in OPERATIONS §B2: there, an assertion held stale
copy in place by going green; here, a stale label survives for the same reason.

**Severity.** Medium. No user-visible figure is wrong. The exposure is that the suite mis-describes
its own coverage and carries a forward instruction that would introduce a defect.

**Exposure.** **Creator-side.** No user-facing effect.

---

## ~~E-2~~ · ~~Three OBBBA constants and a statutory sunset live outside the single source of truth~~

> **CLOSED at v5.31 (2026-08-13).** The four figures (there are four, not three — the per-person
> amount, both MAGI phase-out thresholds and the 6% rate) plus the sunset year now live in a named
> `OBBBA_CONSTS` block, a sibling of `IRMAA_CONSTS` inside the shared-constants banner region, each
> carrying its P.L. 119-21 §70103 citation and a `// statutory, unindexed` marker. `computeTaxPlan`
> reads the named constants; the arithmetic is byte-for-byte unchanged, proven by parity 8/8 strict
> and `t18`'s three OBBBA cases passing with identical figures. The Verify tab gained five rows — the
> four values checked against statute plus a dated row naming 2028 — so the tab no longer renders
> green on constants it has never checked, which was the actual harm. Verified in the committed tree
> at `17636ea1b24ea37c806008e7a6b1a32f`. `t1` asserts the block against statute (not against the
> source), asserts the four literals are extinct inside `computeTaxPlan`, and asserts the sunset stays
> independent of `TAX_CONSTANTS_YEAR`; both negative controls fired.
>
> **Two things this finding got wrong, recorded rather than quietly dropped.** Its stated cause — that
> the figures sat outside the block because anything needing an indexation decision is excluded — is
> contradicted by the source: `niit`, `ssThr1` and `ssThr2` are unindexed statutory values already
> living there under an established convention, and `TOP_TIER_FROZEN_THROUGH: 2027` is a statutory
> year fuse already living in a constants block. There was no design obstacle, only a pattern to
> follow, which made the fix far smaller than the finding implied. Its line numbers were also off by
> one. And its framing of the sunset as an urgent time fuse does not hold — the fuse **fails safe**:
> if the provision expires as written the model is correct, and if Congress extends it the model omits
> the deduction and overstates tax, the conservative direction. **This shipped for the verification
> gap, not the sunset.**
>
> A **new** finding surfaced while verifying this one's blast radius and was fixed in the same
> release: the Taxes tab's closing footnote said the OBBBA senior deduction was not modelled, while
> the same tab's header listed it and its "Senior deduction (65+)" line item rendered a figure that
> includes it. False since v5.24. v5.30 corrected this same claim in Field Manual §13 and swept for
> assertions locking the old copy — but swept the manual, where the sentence never was. Sweeping the
> documentation is not sweeping the app.

<details><summary>Original finding, as written</summary>


**What.** The `TAX_CONSTS` block declares itself the sole place to update when the law changes:
*"When the IRS/CMS publish next year's figures, update THIS BLOCK ONLY"* (L777–780). Three
statutory OBBBA figures and one statutory expiry date are **not** in it — they are inline literals
inside Engine B.

**Where.** `src/DangerClose.jsx` L4626–4636 (`computeTaxPlan`):

| Literal | Value | Statutory meaning |
|---|---|---|
| `yr <= 2028` (L4629) | 2028 | last tax year the bonus deduction exists |
| `bonusThr` (L4630) | 75000 / 150000 | MAGI phase-out start, single / MFJ — **unindexed** |
| `6000` (L4631) | $6,000 | per-person deduction |
| `0.06` (L4631) | 6% | phase-out rate |

**Suspected cause.** The bonus is MAGI-phased, so it cannot be expressed as a flat `TAX_CONSTS`
entry the way `SENIOR_EXTRA_MFJ` can, and `taxFactsFor` deliberately excludes anything requiring a
decision about indexation (L842–845). The figures were placed where the arithmetic is instead of
where the contract says constants live.

**Why it matters beyond tidiness.** This is the only law-dependent arithmetic in the app whose
constants are invisible to the two mechanisms that exist to catch staleness: the **Verify tab**
re-checks `TAX_CONSTS` and `IRMAA_CONSTS` against cited primary sources on every load, and the
**⌛ STALE DATA strip** keys off `TAX_CONSTANTS_YEAR`. Neither sees these four values. If Congress
extends the provision past 2028 — or lets it expire and the model should stop applying it — nothing
in the app flags it, and the Verify tab still reads green.

**Severity.** Medium-high, and it is **time-fused**: the `yr <= 2028` condition silently changes the
app's behaviour at a date certain, three tax years out, with no alarm attached.

**Exposure.** **User-side.** A stale or extended provision changes projected tax for every 65+
household with MAGI under the phase-out ceiling.

</details>

---

## ~~E-3~~ · ~~Two source comments disagree about which engine models the OBBBA bonus, and one is false~~

> **CLOSED at v5.30 (2026-08-13).** The false comment at L829–831 was corrected: it now states that
> Engine B applies the bonus in the tax schedule and that Engine A does **not** model it, which agrees
> with Engine A's own comment at its deduction site. Verified in the committed tree at
> `8fcc546263f59fb4a88c131e97f4c882`, with an extinction check confirming the phrase *"Engine A models
> it on the conversion side"* no longer appears anywhere in source. The same release corrected the two
> **user-facing** statements this finding sat beside (Field Manual §13 and METHODOLOGY §5), and added
> three hand-computed `t18` cases so Engine B's OBBBA arithmetic is asserted rather than merely
> described. Closure named explicitly in the v5.30 CHANGELOG.
>
> *Retained rather than deleted, per the precedent set by E-10: a closed finding stays visible so the
> record shows it existed and how it was resolved.*

**The finding as audited at v5.29 follows.**

**What.** Three statements exist in-source about where the bonus deduction is implemented. They are
not consistent.

**Where and what each says.**

| Site | Claim | True? |
|---|---|---|
| L829–831 (beside `seniorExtraFor`) | *"**Engine A models it on the conversion side** and Engine B in the schedule"* | **FALSE** |
| L3677–3679 (inside `runRothStrategies` = Engine A) | *"modeled on the Taxes tab but **not here** — it expires before typical conversion windows and would make the bracket-fill solver circular"* | **TRUE** |
| L4626–4636 (inside `computeTaxPlan` = Engine B) | implements it | **TRUE** |

AST census of the phase-out arithmetic (`6000 - 0.06 *`, `bonusThr`) returns **exactly two sites,
both inside `computeTaxPlan`** (L4630, L4631). `seniorExtraFor` is called at four sites — L832
(definition), L3676 (Engine A), L4625 (Engine B), L8280 (`projectBrackets`) — and supplies only the
*ordinary* age-65 extra at all of them.

So: **Engine B models the bonus. Engine A and `projectBrackets` do not.** L829–831 asserts the
opposite of L3677–3679 about the same engine.

**Suspected cause.** L829–831 was written during the v5.16 `taxFactsFor` extraction, describing an
intended split; Engine A's own comment records the decision actually taken (circularity in the
bracket-fill solver) and was written later. Nothing reconciles the two — OPERATIONS §D notes that
comments have no guard rail, and this is the C-2C-4 stale-header class recurring.

**Severity.** Medium. Comment-only in itself, but it is the comment a future session would read first
when deciding whether Engine A needs the deduction, and it would tell them the work is already done.

**Exposure.** **Creator-side.** (The *modelling* consequence of the divergence is D-1 in
`MissingFeatures.md`; the *disclosure* consequence is D-1's second half.)

---

## E-4 · The version tag is a repeated string literal in four places, with no constant

**What.** There is **no `APP_VERSION` constant** — AST census returns **0 hits**. The four in-app
version sites the release checklist requires bumping (OPERATIONS §I) are four independent string
literals.

**Where.** `src/DangerClose.jsx` L3402 (DATA LOAD header), L10731 (footer), and two occurrences
inside the `DOCS_HTML` blob at L3464 (Field Manual callsign and Field Manual footer). Two further
`v5.29` occurrences at L981 and L8713 are code comments, not user-visible sites.

**Suspected cause.** The Field Manual is a frozen HTML string rather than rendered markup, so two of
the four sites cannot read a JS constant without templating the blob. The other two could, and never
were.

**Severity.** Low-medium. `t1`'s STATIC checks assert all four, so a partial bump fails loudly — the
guard rail works. But the guard rail exists *because* of the duplication.

**Exposure.** **Creator-side.**

---

## E-5 · The exported backup does not identify the build that produced it

**What.** `SCOPE_STANDING_AUDIT.md`'s standing requirement states the version must be *"written into
any exported data file, so a user's export identifies the build that produced it"*, and that **"any
of these missing is itself a finding for `.planning/ARCHITECTUREIssues.md`."** It is missing.

**Where.** `src/DangerClose.jsx` L11176:

```js
app: "DangerClose", version: 5, exportedAt: new Date().toISOString(),
```

`version: 5` is a **schema** version, not the build version. It has been `5` across at least v5.22–v5.29.

**Why this is worse than a plain omission.** The field is named `version` and holds `5`, while the
app's own version is `v5.29` — so a reader inspecting a backup will reasonably read `5` as "version
5.x" and conclude the build is identified when it is not. A user reporting "the Withdrawal tab shows
X" with a backup attached cannot be pinned to a build, which is precisely the failure the standing
requirement was written to prevent — and this project has shipped **four releases since v5.24 that
changed what `otherAccounts` money costs**, so "which build produced this file" is a live question,
not a hypothetical one.

**Severity.** Medium-high against the standing requirement, which treats it as mandatory.

**Exposure.** **Creator-side** (bug reports cannot be pinned), with a **user-side** edge: a user
restoring an old backup gets no signal about which modelling generation it was built under.

**Note on the other four clauses of the standing requirement**, all of which pass: the version is
visible in the running app (footer + DATA LOAD header), appears in the embedded manual and the
CHANGELOG, a source hash is recorded per release (the provenance line, OPERATIONS §G), and the footer
line is copyable. **Only the export clause fails.**

---

## E-6 · The jsdom environment is duplicated **nine** times, not eight

**What.** `qa/env_dom.mjs` exists as the shared environment but is imported by only four files. The
rest stand up their own inline `new JSDOM(...)`.

**Where.** Measured this session against the v5.29 `qa/` set:

| | Files |
|---|---|
| **Import `env_dom.mjs` (4)** | `cap_tabs.mjs`, `t4_dom.mjs`, `t5_storage.mjs`, `t6_single.mjs` |
| **Own inline JSDOM (8)** | `domdiff_withdrawal.mjs`, `smoke_built.mjs`, `t9_dom_smoke.mjs`, `t11_survivor_rmd.mjs`, `t12_engineD_survivor.mjs`, `t13_engineC_irmaa.mjs`, `t14_cross_engine_survivor.mjs`, `t16_roth_ladder_filing.mjs` |
| **The shared copy itself** | `env_dom.mjs` |

**Total distinct environment setups: 9.** OPERATIONS §C1 records eight and lists seven inline
importers — it **omits `domdiff_withdrawal.mjs`**. §C1 anticipates this ("an earlier note said seven
… Recount before relying on the figure"); this is that recount, and the figure moved again.

**Why it matters.** Every trap in OPERATIONS §C — seeding `Math.random` *before* import, stubbing
`globalThis.URL.createObjectURL` rather than `window.URL`, the `applyLoadedData` wrapper, parking on
a different tab to force re-render, read-window headroom — must hold in **nine** places to hold
everywhere, and **which copies carry which fix has still never been audited.** A suite missing the
`Math.random` seeding produces non-deterministic Monte Carlo output that reads as an app defect.

`domdiff_withdrawal.mjs` is the newest omission and the most consequential one to have missed: it is
the *cross-version DOM diff* — the artifact OPERATIONS §B2 calls "the proof the hoist changed
nothing." A determinism trap in that file would undermine the one test the project points to when it
needs to prove an engine did not move.

**Suspected cause.** `env_dom.mjs` was introduced after several suites already existed and was never
retrofitted; each new suite since has copied the nearest existing sibling rather than the shared file.

**Severity.** **High** — this is the largest structural item in the suite, and OPERATIONS itself
names it as an outstanding audit. `qa/tools/diverge.cjs` exists precisely to compare these
normalised fingerprints, and running it across the nine copies is a small, well-defined scope.

**Exposure.** **Creator-side.**

---

## E-7 · The version-tag gates are 202 hard-coded comparisons across five suites

**What.** Five suites branch on an enumerated list of version tags. Every release must add the new
tag to each, or the leg falls through to the wrong branch. This is the tax OPERATIONS §I warns about;
it is measured here.

**Where.** Count of `VER === "v5nn"` comparisons at v5.29:

| Suite | Comparisons |
|---|---|
| `t4_dom.mjs` | 57 |
| `t1_units.mjs` | 56 |
| `t5_storage.mjs` | 42 |
| `t6_single.mjs` | 26 |
| `t3_roth.mjs` | 21 |
| **Total** | **202** |

`t3_roth.mjs` L133 is representative — a single `if` chain enumerating **21 tags** from `v5101`
through `v529`, whose comment reads "fixed at v5.10.1; holds for all later builds" while its code
enumerates every build individually.

**Suspected cause.** The chains encode "this build is v5.10.1 or later," which is a *predicate on
ordering*, expressed as membership in a hand-maintained set. No tag-ordering helper exists, so the
set grows by one entry per suite per release.

**Severity.** Medium. Failures are loud rather than silent (a missed tag flips a whole branch), and
the release checklist budgets for them — but the cost is monotonic and the shape actively invites the
substring-prefix bug §I records (`"v5.10"` prefixes `v5.10.1` but not `v5.11`).

**Exposure.** **Creator-side.**

---

## E-8 · Orphaned pin branches for builds that can no longer be run

**What.** Several `[KNOWN DEFECT]` pins sit in `else` branches reachable only by version tags older
than v5.10.1 or v5.10.2. Project knowledge holds exactly two sources (current + prior, §G rotation),
so those legs cannot be built without archaeology through commit history. The branches are dead.

**Where.** `t3_roth.mjs` L134 · `t5_storage.mjs` L244, L245, L273, L274, L275 · `t6_single.mjs`
L130, L132.

**Important distinction.** These are **correctly written** — they are the legitimate §B2 pattern
("each leg asserts the copy that was true for its own build"), and `t10_taxcases.mjs` L491's Montana
pin gated at pre-v5.29 is the same pattern working as intended for a *live* pair. The finding is not
that they are wrong; it is that eight assertions are permanently unreachable while remaining in the
enumerated chains of E-7, which they lengthen at every release.

**Suspected cause.** No retirement policy for pins whose builds have rotated out of knowledge. §J
re-baselines the *suite*; nothing re-baselines the *pins*.

**Severity.** Low. They cost maintenance, not correctness, and they are honest history.

**Exposure.** **Creator-side.**

**Assessed and deliberately excluded:** `t21_tools.mjs` L147/L150. These pin `census.cjs`'s
double-reporting of object shorthand and export specifiers, which v5.29 addressed by *reporting both
counts* rather than deduplicating. L135–146 states this in full and explains why the two assertions
still assert 2 hits each. That is a documented, current, deliberate retention — **not stale**, and
not a finding.

---

## E-9 · Two independent copies of the same indexation proxy

**What.** The 2%/yr threshold-indexation proxy is declared twice as two constants.

**Where.** `src/DangerClose.jsx` L825 `const TAX_INDEX_RATE = 1.02;` and L879
`const IRMAA_INDEX_RATE = 1.02;`. Both comments cross-reference the same source ("the same 2%/yr
proxy the tax brackets use — see METHODOLOGY §6").

**Assessment — weaker than it looks.** These are arguably two *facts* that happen to share a value:
tax thresholds and IRMAA tiers are indexed under different statutes and could legitimately diverge.
Keeping them separate is defensible. But nothing in the source says which reading is intended, and
the project has a recorded history of exactly this shape drifting (finding C-2B-3: a fifth IRMAA
site "drifted to a different inflation rate entirely").

**Severity.** Low. Recommend a comment stating whether they are intentionally independent, rather
than a merge.

**Exposure.** **Creator-side.**

**Closed at v6.30 (D-60, `docs/SCOPE_D60_DOLLAR_UNITS_V630.md`).** The assessment above was right that they are two facts: by statute the
bracket family indexes by C-CPI-U (26 U.S.C. §1(f)(3)) and IRMAA tiers by CPI-U (42 U.S.C. §1395r(i)(5)(A)), about 0.25 point apart. Both
constants were replaced by two rate helpers that read the plan's own inflation (`chainedCpiRate`, `cpiuRate`), and the indexation goes
through `inflateTaxConst`, `irmaaThresholdFor`, `acaFplFor` and `inflateWageBase`. `t93` H-1/H-2 keep both the literal and the names extinct;
`qa/tools/controls_v630_dollar_units.py` U5 puts a `1.02` back and shows them red.

---

## E-10 · Two governing scope documents referenced by the suite are absent from project knowledge

> ✅ **CLOSED 2026-08-12 — Steve restored both to project knowledge.** `t19`'s two references now
> resolve. **The closure is conditional:** these are *fulfilled* scopes, and OPERATIONS §I's release
> checklist retires fulfilled scopes by default, so the next release will delete them and re-open
> this finding unless the manifest's "retain deliberately" marking is honoured. The durable fix is to
> re-point `t19` L61 and L96 at the v5.24 and v5.26 CHANGELOG entries, which record the same outcomes
> and are never retired. **Recommend doing that when E-1 is scoped**, since it touches the same lines.
>
> Reading the restored `SCOPE_ENGINE_D_MAGI_v5_24.md` **strengthens E-1**: its §8 re-tagged the B-2
> pin `| rel c` and stated that *"the assertion itself can stand; only its label and comment are
> wrong"* — so the label was already identified as the fragile part before v5.26 shipped. §8 closes by
> warning that this finding *"is unusually good at being restated wrongly,"* counting three prior
> wrong statements. E-1 is the next instance: not a wrong restatement this time, but a label left
> standing when the release that falsified it shipped.

**What.** `t19_engineD_exact.mjs` directs a future session to two documents that are not in the pool.

**Where.**
- `qa/t19_engineD_exact.mjs` L61: *"Governing scope: `SCOPE_FIX_otherAccounts_tax_treatment_v5_21.md`
  (releases b and c)"* — **not in project knowledge.**
- `qa/t19_engineD_exact.mjs` L96–97: *"if you are about to 'fix' magi, read
  `SCOPE_ENGINE_D_MAGI_v5_24.md` §1 before touching anything"* — **not in project knowledge.**

The pool holds four `SCOPE_*` files: `SCOPE_AUDIT_PHASE2_v5_10_2.md`, `SCOPE_DEFECTS_v5_10_1.md`,
`SCOPE_FIX_docs_disclosure_v5_27.md`, `SCOPE_STANDING_AUDIT.md`.

**Why it matters.** L96 is a **stop-instruction** guarding a finding the file itself says "has now
been stated wrongly four times across three documents." The one document a session is told to read
before touching `magi` cannot be read. Under OPERATIONS §L ("never ship a reconstructed file") the
correct response is to stop and ask for it — but nothing tells the session it is missing until they
go looking.

**Suspected cause.** OPERATIONS §I retires *fulfilled* scope docs at release. Releases (a) and (b)
fulfilled parts of the `otherAccounts` scope and v5.26 fulfilled (c), so it was retired as complete —
but its text is still load-bearing for the pins that outlived it (E-1).

**Severity.** Medium. Compounds E-1: a session correcting the stale pins is pointed at two absent
documents for the reasoning.

**Exposure.** **Creator-side.**

---

## E-11 · `DOCS_HTML` is a single 144,008-character line, and the figures on record understate it

**What.** The Field Manual is one string literal on one source line.

**Where.** `src/DangerClose.jsx` **L3464**, measured at **144,008** — 1.2% of the file's
12,151 lines carrying a double-digit percentage of its bytes.

> **PARTIALLY RESOLVED at v5.30 (2026-08-13) — the unit, not the finding.** The 144,008 figure is the
> **UTF-8 byte** count, not the character count. At v5.29 the line was **142,885 characters** (142,882
> code points) and **144,008 bytes**; at v5.30 it is **142,990 characters / 144,111 bytes**. Both
> numbers were always correct measurements — of different things — and the ~1,100 gap is the manual's
> en- and em-dashes at three bytes each. OPERATIONS §C0 now carries both figures and says which is
> which. **The finding itself stands:** the line is still one line, still enormous, still edited only
> through anchored bounded edits, and the recorded figures still go stale on every edit inside it.

**Figures on record are stale.** OPERATIONS §C0 says "~141,000"; the Phase 3 session brief says
"~142,000". Neither is wrong by much, and neither has been re-measured since the manual grew at
v5.27 and v5.28. Any document quoting a character count should re-measure.

**Assessment.** OPERATIONS §C0 already governs editing it — quote-free anchors, print the full
surrounding sentence back after any edit, assert both markers unique and print span length and net
file delta for bounded edits — and those rules were written from two real incidents (a half-replaced
sentence at v5.26; a 25,000-character silent deletion at v5.28). **The controls are adequate and
proven.** The structural point is that they are *procedural* controls around a shape no tooling can
check, and the shape is growing.

**Severity.** Medium, and rising with the manual's size. Not actionable as a defect; recorded because
§C0's cost scales with this number and the number is no longer what the documents say.

**Exposure.** **Creator-side.**

---

## E-12 · Engines take their parameters three different ways

**What.** The four hoisted engines have three different calling conventions.

**Where.**
- **Engine A** `runRothStrategies` (L3554) — takes a single `P` object; reads `P.asOfYr`, `P.single`,
  `P.taxYieldPct` internally.
- **Engine B** `computeTaxPlan` (L4419) and **Engine C** `computeIrmaaPlan` — destructured parameters.
- **Engine D** `computeWithdrawalPlan` (L4151) — takes `{ retireYear, rothAmount, scenarioPreset }`
  and reads module-level `PORTFOLIO` for the rest.

**Consequence, and it is already documented as a harness trap.** The `P`-object convention is the
reason OPERATIONS §C carries *two* separate warnings: engine tests must supply `asOfYr` or every tax
figure silently becomes `NaN`, and hand-built `P` objects bypass `retireStartBalances` and silently
exclude Other accounts — the second of which "produced a vacuous assertion during v5.26" and is
recorded in `t20`. Engine D's module-global read is why `t19` must call `g.setPortfolio()` and
restore it afterwards (L116, L138).

**Assessment — do not unify on this finding alone.** OPERATIONS §M records that hoist-and-export was
deliberately split across releases three times, on the reasoning that a refactor shipping new
assertions is one whose safety can no longer be checked. A calling-convention change is the same
shape, and the MC-parity guardrail (§E) would be the only thing standing behind it. This is worth a
scope of its own, or worth leaving alone with the traps documented — which they are.

**Severity.** Low-medium. The inconsistency has *already* produced two silent-failure classes; both
are now documented and pinned.

**Exposure.** **Creator-side.**

---

## E-13 · `t15` has no default version tag and dies if run bare

**What.** `t15_engineA_death_filing.mjs` L56 reads `const VER = process.argv[2] || null;`.

**Assessment — this has been FIXED and the record is stale.** Manifest item 11 (in
`PROJECT_KNOWLEDGE_INDEX.md`) states that *"`t15` defaults to the version tag `v514`
(`process.argv[2] || "v514"`) and dies with a module-not-found error if run bare"*, and flags it as
"the enumerated-tag trap in its most brittle form … should be fixed in the next release that touches
the harness." **The source now reads `|| null`, not `|| "v514"`.** The brittle default is gone.

**The finding is therefore the record, not the code:** manifest item 11 describes v5.17-era behaviour
and has not been updated. `VERIFY.sh` passes no argument to `t15` (step 4 runs every feature suite
bare), so whatever `null` does there is exercised on every release — but manifest item 11 would send
a reader looking for a defect that is not present.

**Severity.** Low.

**Exposure.** **Creator-side.**

---

## Summary table

| # | Finding | Severity | Exposure |
|---|---|---|---|
**Open findings**, highest severity first:

| # | Finding | Severity | Exposure |
|---|---|---|---|
| E-6 | jsdom environment duplicated **9×**, never audited | **High** | Creator |
| ~~**E-15**~~ | ~~MC-parity fingerprint runs premium-zero, so no ACA code executes inside the guardrail at all~~ — **DOWNGRADED 2026-08-14**: current regime now inside the guardrail (parity 9/9); enhanced regime still outside | **Low** | Creator |
| E-14 | Freshness check hashed sources only; a stale test in the pool was invisible | **High** | Creator |
| ~~E-2~~ | ~~OBBBA constants + 2028 sunset outside `TAX_CONSTS`, invisible to Verify tab and stale-data strip~~ | **CLOSED at v5.31** — named `OBBBA_CONSTS` block, five Verify rows incl. a dated sunset row, extinction-checked, both negative controls fired | — |
| E-5 | Exported backup does not identify the build (standing requirement) | Med-High | Creator (+User) |
| E-1 | Two stale `rel c` pins in `t19`; `t19` blind to the MAGI wiring it claims to guard | Medium | Creator |
| E-11 | `DOCS_HTML` one line, ~143,000 chars; recorded figures go stale on every edit | Medium | Creator |
| E-7 | 202 hard-coded version-tag comparisons across five suites | Medium | Creator |
| E-12 | Three engine calling conventions; two documented silent-failure classes | Low-Med | Creator |
| E-4 | Version is a repeated literal ×4, no `APP_VERSION` constant | Low-Med | Creator |
| E-8 | Eight orphaned pin branches for unbuildable legs | Low | Creator |
| E-9 | Two independent copies of the 1.02 indexation proxy | Low | Creator |
| E-13 | Manifest item 11 describes a `t15` defect that no longer exists | Low | Creator |

**Closed** — retained so the record shows they existed and how they were resolved:

| # | Finding | Resolution |
|---|---|---|
| ~~E-3~~ | ~~Source comments disagree on which engine models OBBBA; one is false~~ | **CLOSED at v5.30** — comment corrected, extinction-checked, named in the CHANGELOG |
| ~~E-10~~ | ~~Two governing scope docs referenced by `t19` absent from knowledge~~ | **CLOSED 2026-08-12** — restored; **must not be re-retired** |

**E-11 note.** Severity unchanged, but its measurement dispute is settled: 144,008 was the UTF-8 *byte*
count, not characters. See the finding for both figures.

**No fixes were made in the audit session itself.** Each finding above is written as a finding;
several imply work that should be scoped separately, one release at a time, as Phase 2's findings
were. Two have since been closed by release: **E-10** (2026-08-12) and **E-3** (v5.30). **E-14 was
added after the audit**, having been surfaced by the v5.30 build.

---

## E-14 · The freshness check hashed the sources only, so a stale test file was invisible

*Added 2026-08-13. Not found by the audit — found by the v5.30 build, the hard way.*

**Severity.** High. **Exposure.** Creator-side, but it consumes build budget and can mislead a session
into believing the shipped app is broken.

**What.** OPERATIONS §A's pre-build freshness check hashed `DangerClose-<current>.jsx` and compared it
to the manifest. It did not hash anything else. **No test or harness file had a recorded md5 anywhere**
— not in the manifest, not in `TESTING.md`, not in OPERATIONS. Project knowledge is a flat, add-only
pool where a stale file is byte-indistinguishable from a current one, so a drifted test could sit in
the pool indefinitely and no procedure would detect it.

**How it surfaced.** At the v5.30 build the pool's `t8_invariant.mjs` was an older copy: 35 checks, 3
of them failing against correct v5.29 source. The committed `qa/t8_invariant.mjs` had 38 and was green.
The three failures were stale assertions naming `taxableInitFromPositions` after the consolidation
choke point had moved up a level to `taxableInitAll` — the invariant was intact under a new name, and
the app was never defective. The build halted at the baseline run, and diagnosis consumed most of a
session before a repo clone settled it.

**Why it is High despite being creator-side.** The failure mode is not "a test is missing." It is
**"the suite lies about the build."** A stale test fails against correct code and looks exactly like a
regression — which is what happened — or, worse, passes vacuously and conceals one. Every downstream
guarantee this project makes rests on "the full suite is green", and until now that phrase could be
true of a pool that did not match the shipped tree. The published `976 green` for v5.29 was not
reproducible from project knowledge, though it was reproducible from the repo.

**Evidence it was a single-file problem, not systemic rot.** All 33 shared test and harness files were
compared against a fresh clone: **`t8_invariant.mjs` was the only one that had drifted.** Two files
are knowledge-only by design or accident — `tools_fixture.jsx` (which is `qa/tools/fixture/fixture.jsx`
in the repo, byte-identical, merely flattened) and `probe_classify.mjs` (genuinely unversioned).

**Fixed at v5.30 (procedure).** OPERATIONS **§A2** now extends the freshness check to test and harness
files, with clone-and-diff as the primary method — zero maintenance, and it is what actually found the
drift — and a per-file md5 table in the manifest as the offline fallback. Two mapping caveats are
recorded there: the pool flattens repo paths, and not every pool file exists in the repo.

**Residual risk.** The fallback table is only as current as the release that wrote it, and this project
has three separate documented cases of a recorded block going stale. Prefer the clone. The deeper fix
— which is **not** done — is for the packaging step to emit the hash table automatically rather than
relying on it being hand-maintained.


---

## E-15 · The MC-parity fingerprint household is premium-zero, so the guardrail cannot see the ACA path at all

> ### DOWNGRADED High → Low, 2026-08-14, by the E-15 test addendum
>
> A second, premium-positive household now sits in `t2`'s fingerprint under the key `rothAca`,
> and parity is **9/9**. The current regime is inside the guardrail. **What remains open is the
> enhanced regime only** — see "What remains" at the end of this entry.
>
> **The gap was demonstrated, not argued.** Deleting the 100%-of-FPL floor constant outright — a
> one-line change reproducing the pre-v5.32 defect exactly — was run against both versions of the
> guardrail on the same pair of builds:
>
> | Guardrail | Result on a build with the ACA floor deleted |
> |---|---|
> | `t2` as shipped through v5.32 | **8 passed, 0 failed** — completely silent |
> | `t2` with the E-15 addendum | **8 passed, 1 failed** — fails on `rothAca`, and nothing else |
>
> The first row is this entry's claim, measured rather than reasoned. The second row is also the
> discrimination test: a guardrail that fired on everything would be no more useful than one that
> fired on nothing.
>
> The analysis below is kept as originally written, because it is the record of how the gap was
> found and why it went unnoticed for the life of the ACA feature.

**Found at v5.32, verified at the line.** `t2_engines.mjs` L128 builds the Roth fingerprint
household with `acaPremium: 0, acaSize: 0`. `acaHeads` returns 0 whenever `acaPrem <= 0`, so
`bridgeInWindow` is false, `baselineSubByYr` is null, and `acaSubByYr` is never populated.

**No ACA code executes inside the MC-parity guardrail — in either law regime.**

### Why this is worse than the note it replaces

The v5.32 scope described the blind spot as *current-regime*: the fingerprint runs with
`ACA_REGIME` at its default of `"current"`, so a change confined to the enhanced branch is
invisible to it. That is true and it understates the problem by a wide margin. The regime never
comes into it, because the ACA path is not reached at all. The correct description is
**premium-zero**, and the consequence is that an entire feature area — every line of the subsidy
machinery, both regimes, the bridge detection, the baseline run, the per-year charge against
conversions — sits outside the strongest guarantee this project has.

### Why it matters more than an ordinary coverage gap

§E states the guardrail's role plainly: any release claiming "engines unchanged" must keep parity
at 8/8. That sentence is load-bearing in every scope document, and on any release touching the ACA
path it is **true but not evidence**. The v5.32 scope initially assigned parity the job of proving
that release's no-movement claim; that assignment was wrong, and it was caught only because
someone read the fixture rather than the result.

This is the **third** instance of the class in this project:

| | Guardrail | What it was blind to | Found |
|---|---|---|---|
| 1 | The whole 757-check suite | A +10% inflation perturbation inside Engine D moving `totalDrawn` by $50,320 | v5.23 prep |
| 2 | `t2` parity | Engine D moving while the v5.33 capital-gains partial passed 8/8 | v5.33 partial |
| 3 | `t2` parity | **The entire ACA feature area, both regimes** | v5.32 |

§B2 already says a green suite is not evidence of coverage and that coverage must be demonstrated
per claim by negative control. E-15 is what that rule looks like when the guardrail everybody
trusts is the one that is blind.

### Mitigation shipped at v5.32 — narrow, not a fix

`t22` group F runs Engine A on a genuine ACA-bridge household across the version pair and requires
`acaSubByYr`, `totAcaLoss` and `estate` to be byte-identical on every strategy. That covers the
claim v5.32 needed to make and nothing more. It is a per-release check, not a guardrail.

### The actual fix — DONE 2026-08-14 for the current regime

Added a **second fingerprint household with a positive benchmark premium and a real bridge
window** to `t2`'s `compare` set, so the ACA path is inside the guardrail permanently and every
future release gets the same protection the non-ACA engines have had since v5.10.

Three design points are worth carrying forward, because each was a live way to get it wrong:

1. **The fingerprint records the subsidy map, `totAcaLoss` AND `estate` — all three.** Measured
   on the floor-deletion corruption: **estate alone catches 5 of 7 strategies, the subsidy map
   alone catches 4 of 7, the union catches 7 of 7.** They are complementary, not nested. The
   `none` and `current` rows are invisible to estate because with no incremental conversions
   `lost = baselineSubByYr − subY` is zero either way, so the subsidy moves and the loss does
   not; `fill12`/`fill22`/`irmaa1` are invisible to the subsidy map because their own subsidy
   is unchanged while the **baseline** run's moved. Copying `fp.roth`'s estates-only shape — the
   obvious design — would have left the no-conversion baseline row uncovered, which is the row
   every improvement claim in the app is measured against.
2. **The household is fully explicit and must stay that way.** It does not derive from
   `PORTFOLIO()`/`PLAN_TIMELINE()` like the original, so a future example-data change cannot
   silently rewrite the fingerprint. A guardrail household should be inert.
3. **A coverage assertion guards the guard.** `t2` asserts the subsidy map is non-empty before
   fingerprinting it. Without that, a future change to `acaHeads`, the bridge window or the
   retirement year could empty it and the key would fingerprint `{}` forever while staying
   green — which is precisely how this entry came to exist in the first place.

`acaFloorYrs` is deliberately excluded from the fingerprint: it does not exist before v5.32, and
including it would have forced an `INTENDED_DIFFS` entry on a release that changes no engine.

### What remains

**The enhanced regime is still outside this guardrail.** `ACA_REGIME` is a module-level `let`
(L1197 at v5.32) whose only assignment is inside a React toggle handler (L4932), and nothing
exports it — so a module-level harness cannot switch regimes without a source change, and the
addendum was deliberately test-only. Two sites are `ACA_REGIME === "current"` gated (L3786, the
cliff solver; L4032, the baseline subsidy run), so the enhanced paths through them are unfingerprinted.

Coverage there is currently `t22` groups A, B and D, which assert the enhanced branch directly
against the statute. **Scheduled to fold into the A3 release**, which is entirely about sub-floor
behaviour, will touch this code anyway, and by then a regime setter is justified by the feature
rather than added solely for a test.

### Superseded — the original "not done" reasoning, kept for the record

Two things make this more than a one-line change and are why it is recorded rather than done
here. First, it moves the parity check count off 8, which several documents and `VERIFY.sh` state
as a literal — so it is a release with its own scope, not a ride-along. Second, and more
importantly, **a release that adds a guardrail must not also change what the guardrail measures**:
adding the household in the same release as the ACA fix would have meant the new fingerprint was
first recorded against already-changed code, which proves nothing. Same reasoning as the
hoist-then-export separation in §M. The right sequencing is to add the household on a release that
touches no ACA code, so its first recorded value is a known-good baseline.

**Until then:** on any release touching the ACA path, state explicitly in the release notes that
parity does not cover it, and carry the claim with its own check. `t22`'s header says this in the
file itself so the group is not deleted as redundant.

---

# Post-audit additions — 2026-08-16, surfaced by the v5.36 build (session 2)

Current build at the time of writing: **v5.36 ship candidate**, source `b7396c1c14861dc149b71e8edb1a00d5`,
built `c6d7474725d150a616a8ee8d389e8c72` (E-16 was fixed in-release after these entries were first drafted; its closure is recorded in place). Prior shipped: v5.35 · `a28843d3e1f441e90c765419264954ff`.
Written in the E-14 form: findings surfaced by build work rather than by the standing audit, recorded
here so they do not live only in a session transcript. Measurements are from this session's suite runs
and probes, parsed, never restated.

## E-15 · `taxOrd` never grows, so growth on Other-account ordinary money is never taxed

A $600,000 Traditional IRA entered under Other accounts produces **exactly $600,000** of lifetime
ordinary income however much it compounds — `t20` asserts this as an exact invariant (`annuity −
taxable` ordinary excess is exactly $600,000; `trad − annuity` exactly $0). The invariant is correct
about today's code and useful precisely because it pins the omission: growth on that money escapes
ordinary-income recognition entirely. **Understates lifetime tax — the wrong direction for this
app.** Pre-existing (v5.26 onward), measured at v5.36. Fixing it moves `t20`'s hand-verified exact
figures and raises MAGI across most Other-account households, dragging IRMAA and ACA with it — **its
own release**, per STATUS v5.36 §6's agreed disposition. Severity: High. Direction: optimistic.

**CLOSED at v5.37 (2026-08-16), by the agreed own-release.** One line at the `taxGainPool` growth
point: `taxOrd = min(taxable − taxGainPool, taxOrd × (1 + growth.tax))` — ordered caps so
`taxOrd + taxGainPool ≤ taxable` holds every year by construction, the growth rate the sleeve's own
so the cap binds zero years (watched by `t19`'s in-suite independent ledger, which re-validates
against the published balances to the cent before its conservation report is trusted). Derived by
an independent simulator before the engine was edited and matched to six decimals: the pin above
moved $600,000 → **$724,266** (the balance plus $124,266 of growth recognised on the way out);
`trad − annuity` stayed exactly $0 (both characters grow identically — a property of the
full-exhaustion regime, now documented as such in the fixture). MAGI rose on ordinary-bearing
households as predicted ($30,074 lifetime on `t19`'s mixed household; $3,333 on the shipped
example, never crossing a bracket edge, so no rendered cell moved); IRMAA and ACA were NOT dragged
— the census showed `taxOrd` is write-only into MAGI and Engines B/C are byte-identical, a smaller
blast radius than this entry predicted. `t20` carries the extinction: the ordinary excess must
EXCEED the opening balance, so the exact-balance form of this defect cannot silently return.
Control **C13** reverts the growth line and fires t19(1)+t20(2).

## E-16 · Engine B's provisional-income test omits realized capital gains (IRC §86 includes them)

`ssTaxable = taxableSSPortion(ssTotal, ordinaryIncome + div_y)` — realized gains are absent from the
proxy. Under IRC §86, provisional income includes capital gains, so on a gain-bearing household with
SS in the phase-in range the taxable share of SS is **understated**. Vacuously harmless from v5.10
through v5.35 while `capGains_y` was hardcoded 0; **live from v5.36**, the release that wires real
gains in. Pinned in `t18` as a dated `[DISCLOSED LIMITATION 2026-08-16]` (a $100K injected gain
leaves `ssTaxable` unchanged, asserted exactly), disclosed in the Taxes-tab footer and the Field
Manual's Honest-limits line. The fix is one expression (`ordinaryIncome + qdcg_y`) but moves SS
taxability on many households — **own release, decision pending the maintainer**. Note Engine D's
`magi` shares the same simplification family (its `taxableSS` proxy); scope the fix cross-engine.
Severity: High. Direction: optimistic.

**CLOSED same day, in-release (2026-08-16).** Presented to the maintainer with a recommendation of
own-release; he chose fix-now. `qdcg_y` now feeds `taxableSSPortion`. The `t18` pin flipped in place
to five exact assertions (the $100K gain drives `ssTaxable` to precisely `round(0.85 × ssTotal)` —
the §86(a)(2) cap, COLA-robust because it is computed from the row's own published `ssTotal` — and
MAGI rises by exactly gain + ΔssTaxable), the short-lived omission copy was corrected on both
surfaces in the same session that wrote it, and control **C12** reverts the term and fires t18(3)
with a fingerprint that moves only the SS-phase-in probe households — the capped and no-SS
households are unmoved, which is what the statute predicts. The cross-engine question was then MEASURED and closed: Engine D has no provisional-income test
at all — its `taxableSS` is the flat 85% maximum (L4809), the conservative simplification — so
E-16 never extended to it. The stale Engine D comment found during that measurement (claiming
gains are "ignored here," one line above the code that carries them — the E-3 defect class) was
corrected in the same release.

## E-17 · Object-shaped `dobA`/`dobB` are silently ignored — a fixture plans a different household than it declares

`buildPlanTimeline`'s date helper returns `null` unless the value is a string, then falls through to
defaults, with no error. A fixture supplying `{ year: 1962, month: 6, day: 1 }` runs at the default
ages. The app is correct — its own form produces strings — so this is a **fixture trap**, already in
OPERATIONS §C2 (added v5.35); recorded here because two suites (`t20`, `t7`) carry object-shaped
dates and any age-keyed expectation in them is a property of the default household. Standing rule:
sweep new fixtures for object dates; prefer strings. Severity: Medium (test-integrity, not app).

**CLOSED at v5.37.** Both carriers converted to the strings their runs actually resolve to
(`"1964-01-01"` / `"1966-01-01"`), so each fixture now declares the household it runs. Measured,
not assumed: all five engines value-identical to the object-dob run across all eight `t20`
households (canonical-JSON hashes equal; the sole raw-byte delta is dob key order inside the
`_tlW` debug echo), and `t7`'s stdout byte-identical. The dates the old objects were *labelled*
with (1962/1964) were also measured and rejected: that household does not exhaust the Priority-1
pool in-horizon, and outside the full-exhaustion regime `t20` E2's exact invariants are undefined
— both pins fail on the unchanged v5.36 engine. The standing §C2 sweep rule remains in force for
future fixtures; the trap itself (silent fall-through in `buildPlanTimeline`) is unchanged and
still only a fixture hazard, not an app defect.

**Update, v5.72 (2026-09-15).** The fall-through is no longer SILENT on the load path. `applyLoadedData`
now removes a birth date the timeline's parser cannot read — an object-shaped one included — and lists it
on My Data (`SCOPE_IMPORT_HARDENING` D-10, `t38` group Y). The fallback itself is unchanged, so no figure
moves. This does not reach a fixture that sets `PORTFOLIO` directly and calls an engine without going
through `applyLoadedData`, so the §C2 sweep rule still stands. The same work found the v5.9.1 birth-year
clamp had never fired, because it read `.year` off a string; it is now string-aware.

## E-18 · Dual-homed files drift, and the fourth recorded block was nearly fatal to a release

Project knowledge and the repo each hold copies of the suite; the pool is flat, add-only, and a
partial refresh is invisible (the count comes back right either way). At the v5.36 session-2 start,
**six of the seven suite files the session brief said carried session-1 edits were the pre-session-1
repo copies** — the session-1 versions existed nowhere in the pool, under any name. Only the
maintainer's local archive recovered them. Fourth recorded drift block (v5.11 amendment, v5.30
`t8`, the manifest's dom_entry row, now this). Mitigation adopted this release: end-of-session
STATUS records the md5 of **every file the session changed** — source and suites — extending E-14's
hash-table principle from packaging to session close. Severity: High (process).

## E-19 · Verdict-instrument failures: a dead probe and a no-op patch both read as green

Three instances now on record, two of them this session, all the same shape — the *instrument*
fails and its silence is read as a verdict. (1) Session 1's control harness ran suites from the
wrong cwd; they died at module load and "no `N failed` line" was read as UNCAUGHT-is-wrong /
nothing-failed. (2) This session's widened fingerprint probe called `computeTaxPlan` on `__g` when
engines live on `__engines`; it died silently and empty-vs-empty compared as **NO-OP**. (3) This
session's C10/C11 control patched the source but skipped `mk_testable.sh`, so the DOM bundle was
built from the **stale splice** and the control was a no-op at the bundle level — it "passed" twice
before the miss was caught. Codified in the adopted `qa/controls.sh`: exit status checked, a dead
probe reports `PROBE DIED` (never NO-OP), rebuild regenerates the splice before bundling, and a
fingerprint-unchanged-but-suite-caught state is reported as probe-blindness, not no-op.
Severity: High (test-integrity).

## E-20 · Homogeneous fixtures hide proportional bugs; witnesses satisfied by the wrong difference hide dead wiring

Two instances of one failure class: coverage that exists only when the fixture can express the
defect. (1) Session 1's C7 (sale never depletes the sub-pool) did not fire because every fixture
was all-ordinary, all-HSA or all-brokerage — the mixed pool (brokerage + IRA + HSA, the shipped
example's own shape) was the discriminating case, and reverting the depletion moved lifetime gain
$89,673 → $194,928 with the whole suite green until it was added (`t19` carries it now). (2) This
session's first call-site witness asserted the Taxes/IRMAA tabs DIFFER across the version pair —
run as its own negative control with both call sites dead, it **did not fire**, because the v5.36
copy differs across the pair regardless: the check was satisfied by the wrong difference. Re-anchored
to figures-only regions (year tables, past all changed copy); the control now fails exactly the two
witness checks. Standing rule, both halves: the discriminating fixture is the heterogeneous one, and
a divergence witness must be anchored to a region only the claimed mechanism can move.
Severity: Medium (test-integrity).

---

# Standing audit at v5.73 — Phase 3, Section E (2026-09-15)

**Build:** v5.73 · source `3bf1e15f1b28659aae9a78e3186d2ae8` · built `index.html` `345ccbceb58bf74f9fbdde5db0646d1d` · repo
`a06f41c`. Written after Phase 2 (`FlawsToFix-v5_73-Phase2.md`), whose defects are the evidence for most items here.
**Findings only.** Earlier E-items were not re-verified in this pass except where named. ⚠ **Numbering note:** `E-15` is
used twice above (the MC-parity household, and `taxOrd` growth); left as is so existing references stay valid, and new
items start at E-21.

## E-21 · The Taxes and Withdrawal engines are parallel projections of one household

> **⚠ NARROWED at v5.74 (2026-09-21), not closed.** C-8 is fixed: Engines B and C now also consume Engine D's spending
> draws, through one bridge (`withdrawalPlanSeries`), and `t40` compares the tabs — the draw agrees to the cent every
> year. The engines remain parallel projections **by decision**: under the scope's D-9 the Taxes tab keeps its own 4.5%
> growth, so lifetime RMDs still differ ($1,321,030 against the Withdrawal plan's $1,021,349 on the example household),
> and `t40` pins that gap as a known divergence. *Annotation only; the entry below is as written.*

Engine B and Engine D each project the same household's income, balances and RMDs, and share only Engine D's realized-gains
series (v5.32 D-4 chose this, noting it "warrants an ARCHITECTUREIssues note when it lands" — this is that note, late). The
consequence is Phase 2's **C-8**: the Taxes tab never taxes Traditional spending draws, and its RMDs run on a never-drawn
balance ($1.63M against $1.02M on the example household). **No suite compares the two tabs:** `t17`/`t18` drive Engine B
on draw-free households, and `domdiff` asserts byte identity across builds, not agreement between tabs. **Severity: high.**
The fix is a design decision (one drawdown owner, as v5.32 chose for gains), not a line edit.

## E-22 · The same statute is implemented many times, and fixes land in some copies only

Measured at v5.73:

| Rule | Sites | What drifted |
|---|---|---|
| IRC §86 taxable Social Security | **5** — Engine A L4161–4166, Engine C L4908–4910, Engine D L5360 (flat 85%), Engine B L5502–5517, Roth tab L9457 | v5.45 fixed "two places"; Engine A kept the error (**C-4**); Engine D never implemented §86 (**C-5**) |
| LTCG / qualified-dividend stacking | **2** — `ltcgF` (A), `ltcgTax` (B) | both lose unused deduction the same way (**C-6**) |
| IRMAA tier selection | **4** comparisons (A ×3, C ×1) around one shared threshold helper | the helper fixed the *year*; the comparator stayed `<=` everywhere (**C-1**) |
| Age-65 extra, single filer | 1 shared helper, 3 callers, none passing liveness | **C-3** — the helper cannot know who died |
| Federal ordinary brackets | `fedTaxF` (A), `fedOrdinaryTax` (B), `projectBrackets` (Roth tab), Engine D's display bracket | Engine D's display uses the joint table for everyone (**C-5**) |

This is the pattern `E-9` and the v5.16 `taxFactsFor` extraction already named; it continues. **Severity: medium** —
the cost is not the duplication but that a correction to one copy reads as closed. Suggested direction: shared pure
functions for §86, LTCG stacking and tier selection, each with its own dollar-exact test, as `stateTaxAnnual` already is.

*v6.30 (D-60): the indexation the copies share is now one helper — Engines A, B and C and `projectBracketsAt` each indexed at 2% through
its own local inflator; each now delegates to `inflateTaxConst`. The bracket walks
and LTCG copies themselves are unchanged, so this entry stays open.*

## E-23 · Law-dependent constants that live outside the constant blocks

`TAX_CONSTS`, `OBBBA_CONSTS`, `IRMAA_CONSTS`, `ACA_CONSTS` and `STATE_RULES` are the sanctioned homes and were verified
against primary sources in Phase 2 §1. A parser census of numeric literals (v5.73) finds statutory rates repeated **inline**:

| Literal | What it is | Inline sites |
|---|---|---|
| `0.038` | NIIT rate | **3** (L4399, 4519, 5659) — the census also hit L727/730/743 (historical-returns data) and L1087 (Iowa's 3.8% state rate), which are not NIIT |
| `0.26`, `0.28` | AMT rates | 3 each (L4403, 4523, 5671) |
| `0.062` | OASDI rate | 3 (L4417, 4536, 5676) |
| `0.0145` | Medicare HI rate | **3** (L4417, 4536, 5676) — plus one historical-returns value at L727 |
| `0.85` | §86 cap | at the §86 sites in E-22 (the census also counts unrelated `0.85`s in state tables and UI grading) |
| `73`, `75` | SECURE 2.0 RMD ages | 3 and 15 literals, some unrelated (the census cannot tell an RMD age from another 75) |

*Sites read one by one after the census, which had over-counted by value (corrected before shipping).* None is wrong today. Each is a place that must change in lock-step if the law changes, and none is covered by the
Verify tab. *(v6.29: the Verify tab now checks the six AMT figures in `TAX_CONSTS` — exemptions, phase-out starts, phase-out rate, 28% break — and states that the inline AMT and NIIT rates are not checked. Moving the rates into `TAX_CONSTS` was option DF-5 (a), an engine refactor; v6.29 took (b).)* **Severity: low–medium.** ⚠ The census is by literal value; distinguishing a statutory 75 from any other 75
needs reading each site, which this pass did not do.

## E-24 · Tests that pass on amounts cannot see a $1 bracket-edge error

Found while building Phase 2's border harness: moving one bracket top by $1 changes tax by (upper rate − lower rate) × $1,
which is always under $1, so a dollar-tolerance **tax** assertion cannot detect it. Phase 2 added a marginal-bracket check
(Engine B reports its bracket); **Engine A reports none**, so its edges are covered only within the tolerance. Suites that
assert tax at bracket edges (`t10`, `t15`, `t17`, `t18`) inherit the same blindness unless they also assert the rate.
**Severity: low.** Suggested direction: every border test pairs the amount with the rate, and Engine A exposes its bracket.

## E-25 · Missing test classes, each of which would have caught a Phase 2 finding

| Class | Would have caught | Nearest existing test |
|---|---|---|
| Cross-tab agreement: Taxes tab vs Withdrawal plan, same year, same household | C-8, C-5 | none |
| Ordinary income below the deduction, with gains or dividends | C-6 | `t18`/`t17` households all have ordinary income above the deduction |
| Survivor under 65, older spouse deceased | C-3 | `t15` uses equal birth years |
| MAGI exactly on an IRMAA threshold (not ±1) | C-1 | `t13` checks transitions, not the exact edge |
| Single household with stored spouse-B data, in every engine | C-7 | the Roth tab's guard is tested; Engine D's absence is not |
| Every Other-account type through every engine, with realized gains on | C-10 | `t20` covers tax type, not gains |
| Annuity share over a long horizon | C-9 | opening-balance checks only — **covered since v6.07** by `t70` §C, and from v6.13 by `t76` §C |
| A §86 case with benefits under $9,000 / $12,000, per engine | C-4 | `t27` covers the Roth tab and Engine B, not Engine A |

**Severity: medium** as a class. Phase 2's probes (`qa/tools/audit_phase2_v573/`) reproduce each case and are the natural
seed for suites, but they assert nothing today.

## E-26 · The standing version requirement is only partly met

`SCOPE_STANDING_AUDIT.md` requires the version to be visible in the app, in every artifact a user might quote, in every
exported data file, with a recorded source hash and a copyable bug-report line. At v5.73:

| Requirement | Status |
|---|---|
| Visible in the running app | ✓ — footer "DANGER CLOSE v5.73 │ …" (L11944), DATA LOAD header, Field Manual callsign and footer |
| In quotable artifacts | ✓ — Field Manual; CHANGELOG |
| **In the exported backup** | **✗** — the export object is `{ app: "DangerClose", version: 5, exportedAt, … }` (L12440). `version: 5` is a **file-format** number; the build (5.73) and hash are absent, and the embedded AI context does not carry the version either (the version string occurs only at the four UI sites) |
| Source hash recorded per release | ✓ — CHANGELOG and the manifest |
| **Copyable bug-report line (version + hash)** | **✗** — no hash appears anywhere in the app |

**Severity: low–medium.** User reports quoting a backup cannot be pinned to a build; the fix is small (add the build
string, and a build hash if the build can inject one, to the export and the footer).

## E-27 · The control harness is phase-bound, and one run always reports a miss

`package_check_controls.sh`'s P17 fires only against the pre-upload tree and P48 only against the post-upload one, so any
single invocation reports one miss (measured twice on 2026-09-15). `OPERATIONS.md` now says to run it in both phases.
**Severity: low**; recorded here because a harness that always shows one red teaches its readers to ignore red.

## E-28 · Documents that describe the code have gone stale in two measured places

- METHODOLOGY's §86 passage says the half-benefits cap "is applied in both places as of v5.45" and, in the next
  paragraph, that the same fixes "remain uncorrected" (Phase 2 **D-1**); neither mentions Engine A.
  **[FIXED v5.77]** — replaced by one account of the single shared §86 helper and every engine that calls it.
- `OPERATIONS.md`'s registry-shapes table said `vercensus` missed three shapes; measured, it missed one (corrected in the
  tooling ops package, 2026-09-15).
**Severity: low.** The pattern — prose that records a fix but not its scope — is the documentary twin of E-22.

## E-29 · Open threads re-homed 2026-10-11 from documents leaving the pool

Recorded here, not fixed. (a)–(e) and (g)–(j) each had its only pooled record in a document that left the pool on 2026-10-11 (`FlawsToFix-v5_69-Phase1.md`,
or the manifest's superseded ship notes, now in `docs/MANIFEST_ARCHIVE_notes_and_lists_to_v6_03.md`). OPERATIONS §G: an open thread is
re-homed in the package that un-pools its document. (f) and (k) were found while tracing them. (g)–(j) were missed by the first trace
and found by an independent second read before the package shipped. Each is small; none is a defect a user meets today.

- **(a) `D-B3-1 (b)` — the `/anthropic` fetch rewrite in `src/main.jsx` and the dev proxy in `vite.config.js`.** `SCOPE_B3_KEYLESS_AI_ROUTE.md`
  chose option (a) for v5.70 (the keyless Ask-AI fix lives in the app) and left removing the bootstrap's rewrite of `https://api.anthropic.com`
  to `/anthropic` — and, optionally, the proxy it relies on in development — for "its own later release". Both are still there at
  `c200261`: an acorn walk finds the rewrite's string literals at `main.jsx` L57 and L65 and the proxy's at `vite.config.js` L20–21.
  **Never scoped.** It changes app behaviour, so it is a release with a scope.
- ✅ **FIXED in the ops package of 2026-10-12** (`docs/SCOPE_E29_BCGI_OPS.md`; Steve took every recommendation). `t13` §E runs both cases through Engine C: the death effect equals the SS term plus the rollover's RMD change to the cent, the SS term equals 85 % of
  the smaller check to the cent, each engine run tied to its DOM row; the DOM check is renamed to what it reads. *(The entry as re-homed is retained:)*
  **(b) `t13`'s survivor check measures more than its name says.** Counterfactual (both deaths past the horizon), case 1's isolated death
  effect is $17,100.81 against the $13,260.00 the check is named for; the $3,840.81 residual is the Traditional rollover and the survivor's
  RMD recomputation. Margins 2.26 and 1.74, so recorded, not fixed (2026-08-23). **The fix is a counterfactual anchor and `t13` is
  DOM-driven, so it needs a scope.** The full measurement is in OPERATIONS §B2a, with the warning not to apply `t14`'s drift correction to `t13`.
- ✅ **FIXED in the ops package of 2026-10-12** (`docs/SCOPE_E29_BCGI_OPS.md`; Steve took every recommendation). E-1b resolves a name with zero or several basename candidates through the manifest's hash-row path cell (`qa-baseline-README.md` rowed for it)
  and names anything still unresolved; controls P72, P73. *(The entry as re-homed is retained:)*
  **(c) `package_check` `E-1b` skips a `knowledge/` file with no repo counterpart by basename, silently.** Its "multi-candidate" skip has
  been announced since 2026-09-14; the zero-candidate case — a pool file renamed from its repo path (`tools_fixture.jsx`,
  `qa-baseline-README.md`) — is still skipped without a line. Recorded 2026-09-07 as "the fix, if it ever matters, is a rename map rather
  than a looser match. Not built."
- ✅ **CLOSED by decision (Steve, 2026-10-12): leave it disclosed, unpinned.** METHODOLOGY and the v5.69 CHANGELOG entry keep the disclosure; no
  assertion is added. *(The entry as re-homed is retained:)* **(d) The v5.69 Roth best-cell move is disclosed, not pinned.** One of four Rhode Island households measured at v5.69 changed its best
  Roth cell (`fill12` → `current`); CHANGELOG and METHODOLOGY disclose it and no assertion pins it. The recommendation given was *leave it
  disclosed, unpinned*. **No decision is recorded** — Steve's to confirm or overrule.
- ✅ **FIXED v6.05 (2026-10-12; Steve: "fix in a small v6.05").** Read against the v6.04 source, both sentences were false: they counted **five**
  income-limited exclusions while `STATE_RULES` holds six (Maine, listed at v5.72 and conditioned at v5.73), and the second said Rhode Island's
  exclusion *"is still applied to IRA money"* — false from v5.95 (D-12), since every in-app call passes the per-person split. `t35` RI-7 asserted
  the IRA clause on every leg from v5.69, an OPERATIONS §B2 lock, which is why the sentence outlived v5.95. Both sentences corrected; RI-7 inverted
  and gated per build, with RI-9 deriving the count from the table (`docs/SCOPE_V605_RI_FIELD_MANUAL.md`, repo-only).
  *(The entry as re-homed is retained:)* **(e) The v5.69 Field Manual wording.** Steve was asked (2026-09-11) to read the two rewritten Rhode Island sentences; no answer is recorded.
  They are locked by `t35`'s RI-5…RI-7 (acorn walk). **Steve's read**, or close this item.
- ✅ **FIXED v6.05** — the sentence is rewritten and the correction recorded where it stands. Three more METHODOLOGY lines of the same kind were
  corrected with it: the income-conditioning section's "five states" (Maine is the sixth), the v5.69 Rhode Island paragraph's unmodelled points
  (three modelled from v5.95), and the *Not modeled* list's "Rhode Island's IRA distinction and per-person cap" (modelled from v5.95).
  The Field Manual carried the same sentence in its state-age paragraph, beside "One threshold remains deliberately NOT applied" (Georgia's
  62–64 tier, disclosed in its note since v5.87, was missing); found at the release's own re-read and corrected too (`t52` F-1–F-3).
  *(The entry as re-homed is retained:)* **(f) METHODOLOGY contradicts itself on the exclusion states — found 2026-10-11, not fixed.** It still says *"Thirteen of the nineteen
  exclusion states remain unverified"* directly before its own v5.86 update saying D-18 read every exclusion state's figure against a
  primary source. The update is right. A wording fix for the next release that touches METHODOLOGY.

- ✅ **FIXED in the ops package of 2026-10-12** (`docs/SCOPE_E29_BCGI_OPS.md`; Steve took every recommendation). Built as **K-12** (OPERATIONS §I): every row of the three indexing sections names a pool file or says `repo-only` (or `in neither the repo nor
  the pool`); 50 rows marked, none deleted; controls P74, P75. *(The entry as re-homed is retained:)*
  **(g) `K-10` as first proposed — the manifest → pool direction for UNHASHED rows — was never built.** K-8 checks hashed rows only and
  K-9 runs pool → manifest, so an unhashed row naming a file that has left the pool is seen by nothing (22 of 24 stale rows on 2026-09-04
  were of that kind). The proposal's correct form is *every row NOT marked repo-only names a pool file* — its naive form would fire on the
  legitimate repo-only rows — and it needs its own §B2 control. ⚠ **The ID was reused:** the `K-10` that shipped at v5.78 checks
  `TESTING.md`'s "Current build" line, a different check. A new check here needs a new ID.
- **(h) A-2's last bullet — an imported checklist is replaced wholesale and persisted with no shape check** (`typeof === "object"` only;
  object-valued `done`/`notes`/`contact` were stored at v5.69; rendering with a real item id was inconclusive). `SCOPE_IMPORT_HARDENING.md`
  §6 put it out of scope ("needs its own probe first"); A-2's other bullets were fixed at v5.72. Low, user-side, needs a doctored file.
- ✅ **FIXED in the ops package of 2026-10-12** (`docs/SCOPE_E29_BCGI_OPS.md`; Steve took every recommendation). `qa/harness/package.json` + `package-lock.json` lock the whole harness tree (184 packages, v6.07's); `mk_runfolder.sh` installs it with
  `npm ci`; `controls_runfolder_prior.sh` G and H. *(The entry as re-homed is retained:)*
  **(i) The suite's harness dependencies are resolved fresh at every run folder.** `qa/mk_runfolder.sh` runs one `npm install` of
  `jsdom`, `acorn`, `acorn-jsx`, `acorn-walk`, `esbuild` and the app's packages, and `package-lock.json` carries no `jsdom` entry, so two
  sessions can run the suite on different `jsdom` versions (observed 2026-09-11: `jsdom ^30.0.1` and `esbuild ^0.28.2` resolved on the day).
  OPERATIONS §N3a records the `--no-save` install as deliberate; the version drift itself has no remedy. *"The remedy needs a scope, not a flag."*
- *(2026-10-19: one item in (j)'s list is answered — `t36` and `t66` set a `location` global; E-31 (h).)* **(j) No Section A/B register stays in the pool.** With `FlawsToFix-v5_69-Phase1.md` repo-only (and the v5.10.1 Phase 1 already so),
  the pool holds no record of A-1 (holds, by design), B-1 (disclosed; not re-verified at v5.69), or that audit's *"Not examined, and therefore
  not cleared"* list: `GuidedWizard`'s save path, `startFresh` and `applyAndContinue`'s file-status branches; the export side of PF3 and B-1's
  Field Manual wording; checklist rendering with a real item id and inherited skin names other than `"constructor"`; anything in a real
  browser; claude.ai's storage method list from a primary source; whether any suite sets a `location` global. **The next Phase 1 run starts
  from that list** (`docs/FlawsToFix-v5_69-Phase1.md`, repo).
- ✅ **CLOSED by decision (Steve, 2026-10-12): keep it.** An unsaved My Data draft survives a rejected import; `t38` I-5 pins it (its pre-v5.72 leg
  pins the old drop as a known defect). *(The entry as re-homed is retained:)* **(k) A v5.72 behaviour change was "flagged for the maintainer" and never acknowledged.** The import-hardening work made an unsaved
  My Data draft survive a rejected import — beyond the scope's letter. Its only record is the v5.72-era handover entry, repo-only in
  `docs/CHANGELOG_ARCHIVE_v5_60_to_v5_74.md` since 2026-09-28. **Steve's to accept or reverse** (found while tracing; not from a document
  leaving in this package).

**Severity: low** for all eleven. (a), (b), (g), (h) and (i) are the ones that would take a release or a scope. **Open at v6.05:** (a), (b), (c), (g),
(h), (i), (j). **Open after the ops package of 2026-10-12:** (a), (h), (j).

## E-30 · Open threads re-homed 2026-10-19 from text leaving the pool

Recorded here, not fixed. Each had its only pooled record in text that left the pool on 2026-10-19 — `CHANGELOG.md`'s v6.00–v6.15 entries
(now `docs/CHANGELOG_ARCHIVE_v6_00_to_v6_15.md`), `TESTING.md`'s write-ups to v5.40 (`docs/TESTING_ARCHIVE_release_notes_to_v5_40.md`) or
`MissingFeatures.md`'s closed write-ups (`docs/MissingFeatures_ARCHIVE_closed_to_v6_20.md`). OPERATIONS §G: an open thread is re-homed in
the package that un-pools its text. **The author's trace found only `t38`'s (re-homed to `TESTING.md`); all seven below were found by an
independent second read before the package shipped** — the same shape as E-29's (g)–(j).

- **(a) D-12's residuals.** D-12's closing banner re-homed from its scope's out-of-scope list: *"a public/private pension flag (WV's
  public-pension offsets); inherited IRAs; 457(b)'s penalty exception; Roth subtypes; a second pension for a couple (P3-1: one pension, one
  owner, disclosed); Iowa's survivor and disability paths."* Only the West Virginia flag is also held by METHODOLOGY. The rest: the model
  cannot express them; none is scoped. Record: `docs/SCOPE_D12_PLAN_TYPE_PER_PERSON.md`.
- **(b) The checklist suggests a 401(k)-to-IRA rollover**, which for a Rhode Island household below its income cliff forfeits the pension
  modification (D-12's v5.69 finding: *"recorded so the scope that picks this up weighs it"*). No scope weighed it; the suggestion is still
  in the source (the retirement-countdown event's instructions, `"401(k) rollover decisions"`).
- **(c) AI-6 — which model Ask AI uses. A decision for Steve, open since v6.02.** The source still names `claude-sonnet-4-6`. v6.02's entry:
  *"The model is unchanged (`claude-sonnet-4-6`); a newer, cheaper Sonnet is listed — Steve's call (scope AI-6)."* Record:
  `docs/SCOPE_D30_DEDUCTIONS_V602.md` (AI-6). Whatever is listed now should be re-checked before deciding — the v6.02 listing is not current evidence.
  **✅ Closed at v6.31** (Steve: *"Opus 4.8 in medium effort"*; `docs/SCOPE_D51_AI6_V631.md` AI-1 to AI-4): every Anthropic route asks
  `claude-opus-4-8` with `output_config.effort` `"medium"` and no thinking field; text is read from blocks whose type is `"text"`; a refusal
  says so; the timeout is 180 s; the Field Manual's cost note is restated at Opus 4.8's prices and tokenizer. One constant each (`AI_MODEL`,
  `AI_EFFORT`, `AI_REFUSAL_NOTICE`). `t94` §E–§F.
- **(d) A household with no holdings at all** is healed at load to `total401k` = its whole household, so Engine D holds every dollar in the
  buckets. Seen at v6.08 while building fixtures and **not examined** (v6.09: *"still not examined"*); every fixture carries holdings.
  **✅ Closed at v6.59** (MissingFeatures D-87, `docs/SCOPE_D86_D87.md`): the tab opened at $0. The total is now the household less the Other accounts, and the plan has a mix.
- **(e) The Ranking tab's "Which benchmark?" still calls Empower's engaged savers "the crowd you actually belong to"** — a verdict, against
  v6.11's own "figures, not verdicts" rule; outside v6.11's scope and left as it was. Still in the source.
- **(f) Engine A's ACA-premium and conversion-tax sales: their gain reached neither NIIT nor the state module's capital-gains input at v5.38**
  — left *"tracked for its own release"*, held only by METHODOLOGY's v5.38 paragraph, never registered. **Not re-verified at v6.20:** v6.04 gave
  the state calculator realized gains at all three call sites, which may have closed the state half; check by parser before scoping.
- **(g) `t14`'s Engine A/B/C survivor checks are presence checks** whose drift is *"not zero. Recorded rather than fixed"* — held in `t14`'s
  own comments; its other record (TESTING's v5.3x write-up) left the pool. Matters if the qa code leaves too (`docs/SCOPE_UNPOOL_QA_CODE.md`).

**Severity: low** for all seven. (a), (b) and (f) would each take a scope; (c) was Steve's to decide (closed v6.31); (d) closed at v6.59; (e) is a wording fix.

## E-31 · Open threads re-homed 2026-10-19 from the qa/ files and the manifest's hash table

Recorded here, not fixed. On 2026-10-19 every `qa/` file left the pool (`docs/SCOPE_UNPOOL_QA_CODE.md`; OPERATIONS §G, *qa/ is repo-only*),
and the manifest's test and harness hash table went to `docs/MANIFEST_ARCHIVE_test_hash_table_to_v6_20.md`. The 126 files' comments were read
by the author and, independently, by six readers covering all of them; the table's prose was read line by line. **Standing rules and harness
traps went to OPERATIONS §C4**; the open threads are below. Each file still holds its thread at the cited line (in the repo).

- **(a) `qa/tools/oracle_ri.py` is frozen at v5.69's Rhode Island model.** Its docstring (L16–21) lists as current, and "disclosed in RI's
  note", a flat 5% rate, half of federally taxable SS, a household cap and IRA money qualifying — but RI carries brackets from v6.01, its SS
  cliff and deduction from v6.02, and excludes IRA money from v5.95. Nothing records that the oracle describes a superseded model.
- **(b) Two TY2026 state bracket schedules were read from non-final sources** — Nebraska's from a **draft**, Vermont's from **preliminary**
  rates (`qa/t65_state_brackets_b2.mjs` L7–8). METHODOLOGY says each schedule was "read at its primary source for TY2026". A re-read is owed
  when the final versions publish; it belongs with `MissingFeatures.md` D-18's refresh.
  *(Narrowed 2026-12-23, v6.57: Nebraska's row now carries the final 2027 Form 1040N-ES. Vermont's schedule is still the 2026 preliminary one.)*
- **(c) The `stateEstate` fixture waits for a D-7 release that will not come.** `qa/tools/fixture/households.mjs` L71–75: "the fixture waits
  for the D-7 release, where it has something to measure" (decision D2 of the un-pooled `SCOPE_STATE_FIXTURES.md`); MissingFeatures D-7's
  modelling half was **declined**. Keep the wait recorded or drop the fixture.
- **(d) A delete-first list is checked in one direction only** (the manifest's hash-table prose, 2026-08-23): F-2 verifies that every
  `knowledge/` file replacing a pool file is named for deletion; nothing verifies that every name on the list **exists in the pool** — a list
  derived from the package rather than the pool silently adds files (the pool grew 89 → 90 that way). J-5 covers `RETIRE:` names only.
- **(e) Stale statements found by the trace, left as written** — a list for the next document pass:
  - `TESTING.md`: the `t24` row's "dated `[KNOWN DEFECT]` pin for the middle tier" (fixed v5.45; rewritten v5.77); the `t11` note's "requires
    a new harness capability and is scoped separately" (superseded by §M's hoists; `t11` itself is still DOM-read); the "five-state in-law
    list" (stage 1; membership is the `incomeLimitedInLaw` field from v5.72); the `t35` row's "agreement to the cent" (one-sided where a
    per-person rule applies, since v5.95 — `t35` L555).
  - `TESTING.md`'s per-file index (moved verbatim from the manifest): `t31`'s "key set deliberately two" (12 now); `t35`'s §D-7 set "must be
    lowered by one as each converts" (empty since v5.73, the check gated); `t44`'s "every engine placed bit-for-bit" — Engine A's solver
    loop is not (`t44` L21–22; OPERATIONS §C4). `FlawsToFix-v5_73-Phase2.md` L163 says the same about `t44`.
  - `OPERATIONS.md`: §B's "the prior leg's `.jsx` is not in the repo … this repo has no tags" and the third argument "required" (stale since
    `mk_runfolder.sh`'s git mode, 2026-09-28; the script's own header L33–37 says the same); §I's statement that `package_check`'s §H comment
    "still says" Pages is unreachable (the comment was corrected 2026-09-14).
  - In `qa/` comments (repo): `runsuite.sh` L4 ("scratch tooling for this session"); `t21` L23 (a pin "in A4", fixed v5.29) and L302
    (`vercensus` "accepts only v5 tags"); `package_check.mjs` L349–357 (the extra-copy case "still uncovered" — D-3 is built);
    `tools/state_sets.cjs` L14 (Maine "not yet conditioned" — conditioned v5.73); `tools/notes_probe.cjs`'s header (MD and ME; the code reads
    KY and DE); `t2` L276 (the enhanced ACA regime "joins this guardrail with the A3 release" — A3 was declined, E-15a); `t52` L70 (D-24,
    fixed v5.90); `domdiff_withdrawal.mjs`'s default pair (`v565 → v566`; harmless, `runsuite.sh` passes the pair).
- **(f) `qa/tools/derive_rmd_expectations.mjs` produces figures v5.41 did not ship** (a dividend term in `nonSS`; a conversion allocation
  not gated by each spouse's ladder window) and was left uncorrected on purpose, "to be corrected with the `div_y` release" (the manifest's
  hash-table note). Dividends reached the ladder at v5.53; whether the script was corrected was not checked. Repo-only tool.
- **(g) The MC-parity guardrail does not cover Engine B** (`t27` L24–28, v5.45): `computeTaxPlan` and the ladder's `taxableSS*` sit on no
  fingerprinted path, so "parity green" was "not evidence of containment" for that release. Not re-measured at v6.20; `t2`'s fingerprint has
  since gained keys (`stateTax` at v5.48).
- **(h) No suite can observe the Reload navigation** (`t38` L57–58): jsdom's `location` is unforgeable, so `t38` B-6 asserts only that
  pressing Reload changes no data. And **E-29 (j)'s "whether any suite sets a `location` global" is answered**: `t36` and `t66` do
  (OPERATIONS §C4).
- **(i) A disclosure on one surface only:** the Backtest tab tells the user the backtest "deliberately omits" the LTC shocks and the Taxes
  tab's income tax that the Monte Carlo charges (`t83` I-6, L551); METHODOLOGY's backtest section does not say so.
- **(j) Two recorded blind spots in controls:** with every in-law row conditioned, a SHRUNK `IN_LAW` list cannot move `unconverted()`, so
  `t29`/`t35` stay green and only S-1 and the drift guard see it (`tools/controls_state_sets.py` L147–148); two of v5.43's five controls fire
  `t1` STRUCT S-4 but not `t25` (`t25` L174–183; probably moot since the shared `taxableSS86`, v5.77).
- **(k) Three Indiana, Kentucky and Michigan credits named only in the app's notes** (`t67` L120–125: Michigan's pre-1946 deduction, Indiana's
  unified elderly credit, Kentucky's family-size credit) — MissingFeatures D-32 names Ohio's and Utah's. Immaterial as judged by the reader;
  recorded so the next D-32 pass sees them.

**Severity: low** for all ten threads. (a), (b), (d) and (f) are small fixes; (b) has a date attached; (e) is one documentation pass.

## E-32 · Two dead load paths (found at the v6.22 scope)

Recorded here, not removed (`docs/SCOPE_D53_PROMPT_V622.md` §4). Census at v6.21 (`qa/tools/census.cjs`):
- **`handleReload` and `STATE_CARRYOVER`.** `DangerCloseRoot` passes `handleReload` to `DangerCloseMain` as `onReloadData`, which destructures
  it as `_onReloadData` and never calls it (one AST hit, the destructuring). So the "Load New Data" path — clear storage, reset the bindings
  to the example, return to the landing screen — and the only writer of `STATE_CARRYOVER` (a state of residence carried across that reload)
  are unreachable; `applyAndContinue`'s carry-over branch reads a value nothing sets.
- **The landing screen's file statuses.** `DataLoader` declares `const [xlsxStatus] = useState(null)` and `const [promptStatus] =
  useState(null)` with no setter, so `applyAndContinue`'s spreadsheet and master-prompt branches never run: the app reads no spreadsheet and
  no prompt file (as the Field Manual says).

Neither changes a figure. Both make the load code look as if more paths reach the loader than do, which cost the D-53 scope a census of paths
that cannot run. A removal belongs to a cleanup release with its own census and tests.
