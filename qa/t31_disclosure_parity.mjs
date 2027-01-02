// t31 — CROSS-SURFACE DISCLOSURE PARITY. If METHODOLOGY.md names a limitation, the user must be
// able to find it too.
//
// WHY THIS EXISTS. D-6 (the IRMAA SSA-44 relief) sat "partially disclosed" for seven releases and
// was then recorded as CLOSED because METHODOLOGY.md had been fixed. It had not been closed. The
// creator-side half was written and the user-side half never was, and D-6's own entry sets its
// exposure as user-side. Nothing could catch that, because NO TEST IN THIS PROJECT READ
// METHODOLOGY.md — every occurrence of that filename across t1–t30 is a code comment. The two
// surfaces were asserted independently or not at all, so a limitation could be documented in one
// and absent from the other forever and the suite would report green.
//
// That is the project's own recorded pattern one level up: a fixture that cannot reach a behaviour
// makes every assertion about it vacuous. Here there was no fixture at all. This suite is the
// extinction invariant for the CLASS, not a check on the D-6 instance — the instance is two
// sentences of copy and would not be worth a suite on its own.
//
// ⚠ THIS TEST MATCHES LITERAL STRINGS IN THE **RAW** DOCS_HTML, AND THAT IS DELIBERATE.
// It will go red on copy that is visually correct but raw-different. The Field Manual heading
//     <h3>IRMAA Cliff <span class="tag" ...>strategy</span></h3>
// renders as "IRMAA Cliff strategy" but contains no such substring — ~80 characters of badge
// markup sit between the two words. That exact difference invalidated this scope's own site
// anchor on 2026-08-25 (SCOPE_D6_SSA44_USER_SIDE.md §7.1), and it is the FOURTH recorded instance
// of one class: a DERIVED ARTIFACT MISTAKEN FOR THE PRIMARY SOURCE.
//
// So when a key fails here, there are two candidate causes and only one correct response:
//   (a) the clause is genuinely absent user-side          -> write the clause. This is the point.
//   (b) the clause is present but split by a tag          -> fix the COPY, not this test.
// DO NOT "fix" a failure by decoding DOCS_HTML and matching the rendered text. Stripping tags with
// a regex is what produced false zeros during the v5.48 verification — an unmatched `<` consumed
// spans of real text and `OBBBA`, `senior` and `standard deduction` all returned 0 hits against a
// string that held 2, 1 and 4 (MissingFeatures.md errata, 2026-08-25). Decoding is the failure
// mode, not the remedy. Keys are kept short, plain and markup-free so that (b) stays rare.
//
// ⚠ WHAT THIS SUITE DOES NOT CLAIM. It asserts that a NAMED STRING appears on both surfaces. It
// says nothing about whether the two say the same thing, whether the user-side wording is
// accurate, or whether it is comprehensible. A key can pass here against a sentence that is
// misleading. Parity of vocabulary is the floor, not the ceiling.
//
// ⚠ THE KEY SET IS DELIBERATELY SMALL. Two keys. A list that grows carelessly is how a green
// check stops meaning anything, and every key added is a claim that the string is load-bearing on
// both surfaces. Widening it is a scope, not a convenience (SCOPE_D6_SSA44_USER_SIDE.md §5).
//
// usage: node qa/t31_disclosure_parity.mjs <tag>
import { readFileSync, existsSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v549";
const KNOWN_VERSIONS = ["v548", "v549", "v550", "v551", "v552", "v553", "v554", "v555", "v556", "v557", "v558", "v559", "v560", "v561", "v562", "v563", "v564", "v565", "v566", "v567", "v568", "v569", "v570", "v571", "v572", "v573", "v574", "v575", "v576", "v577", "v578", "v579", "v580", "v581", "v582", "v583", "v584", "v585", "v586", "v587", "v588", "v589", "v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`  \u2717 FATAL: version tag "${VER}" is not registered in this suite.`);
  process.exit(1);
}

const SRC = readFileSync(join(HERE, "..", `${VER}.jsx`), "utf8");
const LINES = SRC.split("\n");

// METHODOLOGY.md is a NEW harness input — no suite before t31 read it, so the flat run folder was
// never required to contain it. Resolve across the plausible shapes and FAIL LOUDLY if absent.
// A skipped check that reports green is the exact defect this suite exists to prevent, so a
// missing file is a hard exit, never a silent pass.
const METH_CANDIDATES = [
  join(HERE, "..", "METHODOLOGY.md"),
  join(HERE, "METHODOLOGY.md"),
  join(HERE, "..", "..", "METHODOLOGY.md"),
];
const METH_PATH = METH_CANDIDATES.find(p => existsSync(p));
if (!METH_PATH) {
  console.log("  \u2717 FATAL: METHODOLOGY.md not found. t31 is the first suite to read it, so the");
  console.log("    flat run folder must now contain it alongside the sources. Tried:");
  METH_CANDIDATES.forEach(p => console.log(`      ${p}`));
  process.exit(1);
}
const METH = readFileSync(METH_PATH, "utf8");

let pass = 0, fail = 0;
const T = (name, ok, detail = "") => {
  if (ok) { pass++; console.log(`  \u2713 ${name}`); }
  else { fail++; console.log(`  \u2717 ${name}${detail ? ` \u2014 ${detail}` : ""}`); }
};

console.log(`t31 \u2014 CROSS-SURFACE DISCLOSURE PARITY (${VER})\n`);

// ── §A · the two user-facing surfaces, separated ────────────────────────────────────────
// Located by length, not by index, per the standing DOCS_HTML rule. The Field Manual is a
// complete standalone HTML document living on one line; the render tree is everything else.
const docsIdx = LINES.reduce((best, l, i) => (l.length > LINES[best].length ? i : best), 0);
const DOCS = LINES[docsIdx];                                             // raw, undecoded
const APP = LINES.filter((_, i) => i !== docsIdx).join("\n");            // the render tree
// ⚠ THREE different numbers describe this one line and they are all "its length":
//   146,374 code points  (Python len)   146,377 UTF-16 units (JS .length)   147,515 bytes (utf-8)
// JS .length counts UTF-16 units, so the 3 non-BMP emoji in the manual (a key, a monitor and a
// compass) make it exceed the code-point count. Always say WHICH measure you recorded; a
// session comparing one against another reads drift that is not there.

T("A-1: the DOCS_HTML line is located by length and is the Field Manual",
  DOCS.length > 100000 && DOCS.includes("FIELD MANUAL"),
  `line ${docsIdx + 1}, ${DOCS.length} UTF-16 units / ${Buffer.byteLength(DOCS, "utf8")} bytes`);
T("A-2: excluding it leaves the render tree intact",
  LINES.length - APP.split("\n").length === 1);
T("A-3: METHODOLOGY.md resolved and is the real document",
  METH.length > 40000 && /Danger Close/i.test(METH),
  `${METH_PATH}, ${METH.length} code points`);

// The parity predicate. Creator-side names it -> at least one user-facing surface names it.
//
// ⚠ MATCHING IS CASE-INSENSITIVE, AND THAT IS A DELIBERATE NARROWING OF THE LITERAL RULE ABOVE.
// The claim under test is "this surface NAMES the limitation", not "this surface contains this
// exact byte sequence". Case is not semantically load-bearing in prose: the approved v5.49 Field
// Manual copy opens a sentence with "Work stoppage or reduction is one of eight..." while the
// IRMAA tab note says "work stoppage is one of eight...". Both name it. A case-sensitive check
// would fail on correct copy and the only way to satisfy it would be to contort a sentence-initial
// capital out of user-facing English — the test wagging the product.
//
// This is NOT a licence to loosen further. Everything else stays strict: the phrase must still be
// CONTIGUOUS and MARKUP-FREE in the raw string, which is the property that actually catches the
// failure mode (<strong>work</strong> stoppage names nothing a reader can search for). The
// negative control in §B-3 still has to detect absence, so case-folding cannot make this suite
// pass vacuously — if CTRL_NONE ever resolves, the run goes red regardless of case.
const norm = s => s.toLowerCase();
const METH_L = norm(METH), APP_L = norm(APP), DOCS_L = norm(DOCS);
const inMeth = k => METH_L.includes(norm(k));
const inApp  = k => APP_L.includes(norm(k));
const inDocs = k => DOCS_L.includes(norm(k));
const userSide = k => inApp(k) || inDocs(k);

// ── §B · CONTROLS. Run BEFORE the real keys, and on every leg. ───────────────────────────
// Three controls, chosen so that no constant-return bug can satisfy all three:
//   B-1 resolves only through the render tree  -> a checker ignoring APP fails it
//   B-2 resolves only through the raw manual   -> a checker ignoring DOCS fails it
//   B-3 resolves on NEITHER surface            -> a checker stuck on `true` fails it
// B-1 and B-2 together also fail any checker stuck on `false`. This is what makes a green run
// here evidence rather than decoration (OPERATIONS §B2).
const CTRL_APP  = "Uniform Lifetime Table divisors";
const CTRL_DOCS = "Roth break-even";
const CTRL_NONE = "Seeded common-random-numbers";

T("B-0: all three controls are present in METHODOLOGY.md \u2014 they are only controls if the " +
  "creator-side half is true",
  [CTRL_APP, CTRL_DOCS, CTRL_NONE].every(inMeth));
T(`B-1 [CONTROL/app arm]: "${CTRL_APP}" resolves through the RENDER TREE only`,
  inApp(CTRL_APP) && !inDocs(CTRL_APP) && userSide(CTRL_APP));
T(`B-2 [CONTROL/manual arm]: "${CTRL_DOCS}" resolves through the RAW MANUAL only`,
  inDocs(CTRL_DOCS) && !inApp(CTRL_DOCS) && userSide(CTRL_DOCS));
T(`B-3 [NEGATIVE CONTROL]: "${CTRL_NONE}" is named creator-side and reachable on NEITHER user ` +
  "surface \u2014 the predicate can still detect absence",
  inMeth(CTRL_NONE) && !userSide(CTRL_NONE),
  "if this fires, the phrase reached the UI: pick a new sentinel, do NOT loosen the predicate");

// ── §C · the declared key set ────────────────────────────────────────────────────────────
// Each key is a string a user would plausibly search for, kept short and markup-free.
const KEYS = [
  // Added v5.74 (C-8 / E-21 / D-14). Through v5.73 the Taxes and IRMAA tabs never taxed a spending
  // withdrawal and ran RMDs on a balance nothing was ever drawn from - one household projected two
  // ways, with the tab's own summary sentence asserting the opposite. Engine D now publishes the
  // draw and both tabs consume it. Direction: the correction LOWERS the headline (-$35,624, ~15%
  // on the example household), which is unusual in this project and is why it needs saying aloud.
  // WHY THIS KEY. "spending withdrawal", "drawdown", "RMD" and "capital gains" are each already on
  // one or both surfaces, so a key on the SUBJECT would pass before the fix existed - the vacuity
  // the v5.51, v5.52 and v5.54 controls each caught in turn. Measured against the PRISTINE v5.73
  // source and METHODOLOGY.md before any copy was written: this phrase returned 0 hits in both.
  // It names what CHANGED - that the tab carries the draw term at all.
  { key: "ordinary income your spending withdrawals create", since: "v574",
    why: "the Taxes and IRMAA tabs had no spending-draw term; both now import Engine D's" },
  { key: "SSA-44", since: "v549",
    why: "the form number is the only searchable handle a household has for IRMAA relief" },
  { key: "work stoppage", since: "v549",
    why: "the enumerated trigger that applies to most newly retired households" },
  // Added v5.50 (D-7). The comparator's estate figure carries NO estate or inheritance tax of any
  // kind — HEIR_RATE is an heir INCOME tax on Traditional balances only — and that figure is the
  // DEFAULT ranking objective. Before v5.50 neither surface said so: METHODOLOGY.md had zero
  // mentions and the raw Field Manual had zero, while the only in-app estate-limitation text was
  // gated to single households, so a couple never rendered it. Direction: OPTIMISTIC.
  // ⚠ The key is the DISCLOSURE PHRASE, not the word "heir". "heir" was already on both surfaces
  // at v5.50 (the estate figure names "heirs' taxes"), so keying on it passed before the fix
  // existed - the negative control caught that and this is the repair. Key on what CHANGED.
  { key: "assumption with no statutory source", since: "v551",
    why: "the estate figure's ONLY deduction is an assumed heir rate that no source supports" },
  { key: "estate tax", since: "v550",
    why: "the default ranking objective is an estate figure that deducts no estate tax at all" },
  // Added v5.52 (D-10). The app computes an IRMAA MAGI in TWO places and renders both under the
  // label MAGI: Engine C carries seven terms, the Roth ladder's render block carries five. The
  // ladder omits div_y and capGain_y, and its per-year IRMAA verdict is computed from the narrow
  // figure - so a taxable-heavy household reads a tick in a year a surcharge is due. Measured at
  // 8 of 8 ladder years wrong. Direction: OPTIMISTIC.
  // WHY THIS KEY AND NOT "MAGI" OR "IRMAA": both words are already all over both surfaces, so a
  // key on the SUBJECT passes before the fix exists - the exact vacuity the v5.51 control caught.
  // "dividends and realized capital gains" is also already present once in the render tree. The
  // key names what CHANGED: the clause that says the ladder figure LEAVES THEM OUT.
  // ⚠ `until` is set because v5.53 CARRIES the dividend term, so this sentence is false from
  // v5.53 on. A key with no expiry would hold the stale copy in place and pass because it
  // survived — the v5.26 lock, one level up (OPERATIONS §B2).
  { key: "omits dividends and realized capital gains", since: "v552", until: "v552",
    why: "the ladder's IRMAA verdict was computed from a MAGI missing two additive terms" },
  // Added v5.53 (D-10 modelling half). Dividends now land; realized capital gains do not, by
  // decision D-2, and the earned-income term stays narrower by scope. The disclosure narrowed
  // with the fix, in the same release, and this key is what holds those two together.
  // ⚠ KEY CHOICE. "realized capital gains" would be vacuous: v5.52's copy already contained it
  // ("omits dividends and realized capital gains"), so a key on it passes before the fix exists.
  // The key names what v5.53 CHANGED — that the column now carries the dividend term.
  // ⚠ `until`: from v6.66 (D-99) the table's MAGI is the Taxes tab's own, so no term is missing and this sentence has nothing left to say.
  { key: "counts the taxable sleeve's dividends", since: "v553", until: "v665",
    why: "the ladder's MAGI now carries the term that was the whole measured effect" },
  // Added v6.66 (D-99). The Roth tab's year table shows the Taxes tab's income beside the Withdrawal tab's balance, and those two grow the balance at
  // different rates (D-9), so a required withdrawal cannot be checked against the balance next to it. The key names that consequence.
  { key: "does not divide exactly into", since: "v666",
    why: "the table shows two tabs' figures side by side, and the reader is told where they will not reconcile" },
  // Added v5.54. AUDIT_STATE_EXCL65_NOTES.md checked six of the nineteen states carrying a 65+
  // exclusion against their own revenue authorities; FOUR misstate their own law. Three of the four
  // — MD, ME, CO — reduce the exclusion by SOCIAL SECURITY RECEIVED, and the model applies none of
  // it. Direction: OPTIMISTIC (overstates the exclusion, understates state tax).
  // ⚠ WHY THIS KEY. "Social Security", "exclusion" and "state tax" are each already all over both
  // surfaces, so a key on the SUBJECT passes before the fix exists — the vacuity the v5.51 and
  // v5.52 controls each caught. Measured before writing any copy: "reduced by Social Security",
  // "Social Security offset" and "offset by Social Security" all returned 0 hits in METHODOLOGY.md
  // AND 0 in source. The key names the MECHANISM the release discloses.
  // ⚠ IT IS A LITERAL SUBSTRING. The shipped copy says "reduced by Social Security received" in
  // MD's and ME's notes and "reduced by Social Security" in the Field Manual §13 and METHODOLOGY
  // §6. Rewriting any of those as "reduced dollar-for-dollar by Social Security" — the statute's
  // own phrasing, and the better sentence — would break this key against CORRECT copy. Change the
  // key in the same edit if the copy changes.
  // ⚠ NO `until`. Unlike v5.52's key this sentence does not expire on a modelling fix: it states
  // what the model does NOT do, so it stays true until the offset is actually modelled. The
  // release that models it must invert this key, not merely expire it.
  { key: "reduced by Social Security", since: "v554",
    why: "the verified exclusions are reduced by Social Security and BOTH surfaces must name the mechanism" },
  // v5.56 — THE INVERSION the key above told this release to make. Its `why` used to end "and the
  // model applies none of it"; v5.56 applies it for MD and ME, so that clause was false the moment
  // the offset shipped and is corrected above. The MECHANISM key stays live and un-expired because
  // the disclosure is still owed: Colorado's shared cap is still unmodelled, and both statutes still
  // work this way. What inverts is the CLAIM ABOUT THE MODEL, and that is this key.
  // ⚠ LITERAL SUBSTRING, and it is carried by the Field Manual s13 clause AND METHODOLOGY s12 in
  // the same words on purpose. Measured before it was written: 0 hits on v5.55, both surfaces.
  // Added v5.58 (D-3c disclosure half, AUDIT_STATE_EXCL65_ROUND3 §2a). VA's note stated income
  // thresholds of ~$75K/$150K; Va. Code § 58.1-322.03(5) says $50,000 single / $75,000 married —
  // read at law.lis.virginia.gov, 2026-updated section, not from a secondary source. The note
  // told the reader the limit bites $25K/$75K later than it does, COMPOUNDING the unconditional
  // application rather than mitigating it. Direction: OPTIMISTIC, both errors the same way.
  // ⚠ WHY THIS KEY AND NOT THE TAPER PHRASE. "reduced $1 for every $1", "adjusted federal AGI" and
  // "overstates the deduction" were each measured against the realistic future regression — the
  // thresholds reverted with the surrounding prose left intact — and ALL THREE STILL PASS it. Only
  // the figures catch it, because the figures are what was wrong. "income-limited" (8 hits at
  // v5.57) and "unconditional" (4) are vacuous outright: they pass before the fix exists, the trap
  // this file already records at v5.51, v5.52 and v5.54.
  // ⚠ LITERAL SUBSTRING, IN THIS ABBREVIATED FORM, ON BOTH SURFACES ON PURPOSE. METHODOLOGY §6
  // writes full figures and "dollar-for-dollar" elsewhere; writing them that way here would break
  // this key against CORRECT copy. The note and METHODOLOGY §6 change together or not at all.
  // ⚠ NO `until`. The sentence states what the model does NOT do, so it stays true until D-3c is
  // actually modelled. The release that models it must INVERT this key, not expire it.
  { key: "$50K single/$75K married", since: "v558",
    why: "the corrected statutory thresholds are the whole release, and only the figures catch a revert" },
  // Added v5.59 (SCOPE_EXCL65_STALE_RI_WI.md; AUDIT_STATE_EXCL65_ROUND4 §2b, §2c). Two STATE_RULES
  // figures were a legislative cycle stale: RI $20,000 (TY2023-24; $50,000 per person from TY2025,
  // P.L. 2024 ch. 117) and WI $5,000 (the old income-tested provision; $24,000 at 67+, 2025 Wis.
  // Act 15). Both notes rewritten to name the figure AND the 67 floor the model does not apply.
  // ⚠ WHY THESE KEYS AND NOT THE BARE FIGURES. The brief's candidates were "$50,000" and "$24,000".
  // Measured on v5.58 before writing: "$24,000" already has 1 app hit and 5 Field Manual hits, so
  // it PASSES BEFORE THE FIX EXISTS — the vacuous-key trap this file records at v5.51/52/54/58.
  // "$50,000" is clean on both user surfaces but already sits in METHODOLOGY §6 (Virginia's
  // sentence), so C-0 could not force a Rhode Island sentence into METHODOLOGY. Each key below
  // binds the figure to its provision: 0 hits on v5.58 across app, docs AND METHODOLOGY. A
  // figure-only revert of the note ("$20K pension/401k exclusion") fails the RI key; the WI old
  // note ("$5K retirement exclusion") fails the WI key.
  // ⚠ A t31 key reads PROSE. It cannot see STATE_RULES.excl65 — a revert of the CONSTANT with the
  // note intact is caught by t10 §2E's v5.59 block (boolean identity + hand case), not here. The
  // scope's control 1 expected this key to fail on a constant-only revert; that expectation was
  // impossible by construction and is corrected in the scope's §8 build record.
  // ⚠ NO `until`. Both sentences state what the model DOES (the amount) and does NOT do (the age
  // floor); the release that models exclAge for RI/WI must revisit the wording, not expire the key.
  { key: "$50,000 pension/401k exclusion", since: "v559",
    why: "the corrected RI statutory amount is half the release, and only the figure catches a revert" },
  { key: "$24,000 retirement-income exclusion", since: "v559",
    why: "the corrected WI statutory amount is the other half, and only the figure catches a revert" },
  { key: "Maryland's and Maine's dollar-for-dollar reductions are modelled", since: "v556",
    why: "the offset IS applied as of v5.56, so a manual still saying the model applies none of it contradicts the engine" },
];

T("C-0: every declared key is named in METHODOLOGY.md \u2014 parity is only owed for limitations " +
  "the creator side actually claims",
  KEYS.every(k => inMeth(k.key)),
  KEYS.filter(k => !inMeth(k.key)).map(k => k.key).join(", "));

const POST = VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))));
// EACH KEY IS GATED TO THE RELEASE THAT LANDED IT, not to the shared POST flag above.
// Found at the v5.50 build. Under one shared gate the v549 leg went GREEN on v5.50's expectation
// for the wrong reason twice over - METHODOLOGY.md is ONE shared file at the run-folder root, so a
// frozen leg is read against the CURRENT document; and inApp is a source-text search that cannot
// see JSX gating, so v5.49's single-household-gated estate card satisfied it even though a COUPLE
// never rendered a word of it - while the v548 leg FAILED outright, invisibly, because runsuite.sh
// only runs t31 for the prior and current tags.
const ORDER = ["v548", "v549", "v550", "v551", "v552", "v553", "v554", "v555", "v556", "v557", "v558", "v559", "v560", "v561", "v562", "v563", "v564", "v565", "v566", "v567", "v568", "v569", "v570", "v571", "v572", "v573", "v574", "v575", "v576", "v577", "v578", "v579", "v580", "v581", "v582", "v583", "v584", "v585", "v586", "v587", "v588", "v589", "v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
// ⚠ THIS IS THE THIRD OF THREE VERSION LISTS in this file — KNOWN_VERSIONS (L50), POST (L218)
// and ORDER. `post()` uses ORDER.indexOf(VER), so an unrolled tag scores -1 and EVERY key
// silently takes its pre-fix branch. Rolling two of the three fails 6 checks with no hint
// that a list is missing. Roll all three together.
const post = k => ORDER.indexOf(VER) >= ORDER.indexOf(k.since);
for (const k of KEYS) {
  const { key, why, since } = k;
  const expired = k.until && ORDER.indexOf(VER) > ORDER.indexOf(k.until);
  if (expired) {
    // The release that falsified this clause also removed it. Assert the ABSENCE, on the legs
    // where absence is correct — the inversion, gated (OPERATIONS §B2).
    T(`C [EXTINCTION post-${k.until}]: "${key}" is gone from both user surfaces — the release that made it false removed it`,
      !userSide(key), `app=${inApp(key)} docs=${inDocs(key)}`);
  } else if (post(k)) {
    T(`C [PARITY]: "${key}" is named creator-side AND user-side \u2014 ${why}`,
      inMeth(key) && userSide(key),
      `meth=${inMeth(key)} app=${inApp(key)} docs=${inDocs(key)}`);
  } else if (since === "v559") {
    // Pre-v5.59 state. v5.58's RI and WI notes carry the superseded amounts, so the corrected
    // figure-plus-provision phrases are absent from both user surfaces — correct for that build,
    // pinned rather than inverted bare (OPERATIONS §B2). Absence of the CORRECT phrase is asserted,
    // not presence of the old note, which would lock copy this release deletes (the v5.26 lock).
    T(`C [KNOWN DEFECT pre-v5.59]: "${key}" — the note carries a superseded amount and ` +
      "neither user surface carries the statutory one",
      inMeth(key) && !userSide(key), `meth=${inMeth(key)} app=${inApp(key)} docs=${inDocs(key)}`);
  } else if (since === "v558") {
    // Pre-v5.58 state. v5.57's note carries the WRONG thresholds (~$75K/$150K), so the corrected
    // figures are absent from both user surfaces — correct for that build, and pinned rather than
    // inverted bare so the frozen leg keeps replaying green (OPERATIONS §B2, the v5.27 defect).
    // Note this asserts absence of the CORRECT figures, not presence of the wrong ones: the old
    // note is a different sentence, and pinning its exact text here would lock copy this release
    // deletes — the v5.26 lock, which is the failure one level up from a stale gate.
    T(`C [KNOWN DEFECT pre-v5.58]: "${key}" — VA's note states the wrong income thresholds and ` +
      "neither user surface carries the statutory ones",
      inMeth(key) && !userSide(key), `meth=${inMeth(key)} app=${inApp(key)} docs=${inDocs(key)}`);
  } else if (since === "v556") {
    // Pre-v5.56 state: the offset was disclosed as NOT modelled, so the corrected sentence must be
    // absent. Gated rather than inverted bare — an ungated inversion asserts the fix against builds
    // that legitimately predate it and stops the frozen leg replaying green (OPERATIONS §B2).
    T(`C [KNOWN DEFECT pre-v5.56]: "${key}" \u2014 the SS offset is disclosed and NOT applied`,
      !userSide(key), `app=${inApp(key)} docs=${inDocs(key)}`);
  } else if (since === "v553") {
    T(`C [KNOWN DEFECT pre-v5.53]: "${key}" — the ladder's MAGI does not yet carry the dividend term`,
      !userSide(key), `app=${inApp(key)} docs=${inDocs(key)}`);
  } else if (since === "v552") {
    // Pre-v5.52 state. Both expressions existed and diverged; NEITHER user surface said so, and
    // no assertion anywhere pinned either expression. An appears/does-not-appear pin on "MAGI"
    // would be vacuous - it is on both surfaces already - so the pin is on the CLAUSE.
    T(`C [KNOWN DEFECT pre-v5.52]: "${key}" - the two MAGI figures diverge and neither user ` +
      "surface discloses it",
      !userSide(key),
      `app=${inApp(key)} docs=${inDocs(key)}`);
  } else if (since === "v551") {
    // Pre-v5.51 heir-rate state. The word appears on both surfaces at v5.50 already (the estate
    // figure names "heirs' taxes"), so an appears/does-not-appear pin would be vacuous. What was
    // true, and what v5.51 changed, is that NEITHER surface said the rate is an ASSUMPTION rather
    // than a computed or statutory figure.
    T(`C [KNOWN DEFECT pre-v5.51]: "${key}" is named but never disclosed as an assumption`,
      !/assumption with no statutory source/i.test(APP + DOCS),
      `app=${inApp("assumption with no statutory source")} docs=${inDocs("assumption with no statutory source")}`);
  } else if (since === "v550") {
    // Pre-v5.50 estate-tax state, pinned to what was ACTUALLY true of those builds. The render tree
    // DID carry the phrase - inside a single-household branch - so a !userSide pin would be false.
    // What was true, and what v5.50 changed, is that the FIELD MANUAL never named it at all.
    T(`C [KNOWN DEFECT pre-v5.50]: "${key}" never reaches the FIELD MANUAL, and the only ` +
      "render-tree mention is gated to single households, so a couple sees nothing",
      !inDocs(key),
      `app=${inApp(key)} docs=${inDocs(key)}`);
  } else {
    // The pre-v5.49 state, PINNED so the frozen leg keeps asserting what was actually true of it.
    // Inverting an assertion without gating it applies the new expectation to every frozen leg and
    // stops the prior leg replaying green (OPERATIONS §B2, the defect the v5.27 fix itself caused).
    T(`C [KNOWN DEFECT pre-v5.49]: "${key}" is named in METHODOLOGY.md and reaches NEITHER user ` +
      "surface \u2014 this is D-6's open half",
      inMeth(key) && !userSide(key),
      `app=${inApp(key)} docs=${inDocs(key)}`);
  }
}

// ── §D · both surfaces carry the clause, asserted SEPARATELY ─────────────────────────────
// The parity predicate in §C is an OR, so one surface alone satisfies it. D-6 is owed on both:
// the Field Manual entry and the IRMAA tab note are different readers arriving different ways.
// Asserting them separately means removing one cannot hide behind the other.
if (POST) {
  T("D-1: the FIELD MANUAL names SSA-44 \u2014 the IRMAA Cliff entry carries the clause",
    inDocs("SSA-44"));
  T("D-2: the RENDER TREE names SSA-44 \u2014 the IRMAA tab note carries the clause",
    inApp("SSA-44"));
  T("D-3: both surfaces name the trigger, not just the form number",
    inDocs("work stoppage") && inApp("work stoppage"),
    `docs=${inDocs("work stoppage")} app=${inApp("work stoppage")}`);
  // Direction. The clause must not imply the model prices an appeal in; it does not, and the
  // conservative direction is the reason the omission was acceptable in the first place.
  // ⚠ The phrase is a PARAMETER, set from the APPROVED COPY, not from a draft. It read
  // "charges the full surcharge" while the wording was still provisional; the copy approved
  // 2026-08-25 says "charges every surcharge in full" on both surfaces. Updating this to track
  // approved copy is correct; weakening it to something both a conservative and a non-conservative
  // sentence would satisfy is not.
  const DIRECTION = "charges every surcharge in full";
  if (VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))) {
    // The C predicate is an OR, and for this key the app arm was ALREADY satisfied before the fix
    // by single-gated text. Asserting the manual arm separately is what makes the key mean anything.
    T("D-5: the FIELD MANUAL names estate tax - the arm that was empty before v5.50",
      inDocs("estate tax"));
    T("D-6: the RENDER TREE names it outside the single-household branch",
      inApp("no estate tax and no inheritance tax"));
    T("D-7 [DIRECTION]: both surfaces name the direction of the error as optimistic",
      inDocs("optimistic") && inApp("optimistic"),
      `docs=${inDocs("optimistic")} app=${inApp("optimistic")}`);
  }
  if (VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))) {
    // E · CREATOR-SIDE LABEL DRIFT. Added after the v5.50 ship, when a sweep found METHODOLOGY.md
    // still describing the objective list as "max after-tax estate" in three places while its own
    // new section 12 explained why that phrase was wrong. The document contradicted itself, and
    // nothing caught it: the t1 extinction pin reads the .jsx SOURCE only, and this suite asked
    // whether a key APPEARS, never whether a retired label had stopped appearing.
    //
    // One occurrence is legitimate and expected - the sentence recording that the figure was called
    // "after-tax estate" before v5.50. More than one means a live description drifted back.
    const stale = (METH.match(/after-tax estate/gi) || []).length;
    T("E-1: METHODOLOGY.md describes the objective by its CURRENT label",
      /estate after heir income tax/i.test(METH));
    T("E-2 [EXTINCTION]: METHODOLOGY.md carries the retired label at most once, as history",
      stale <= 1, `occurrences=${stale}`);
  }
  if (VER === "v552") {
    // D-10. Asserted per surface: the OR in §C is satisfied by either one alone, and D-3 resolved
    // that BOTH surfaces owe this clause - the ladder footnote and the Field Manual register.
    T("D-8: the RENDER TREE names the divergence - the ladder footnote under the IRMAA? column",
      inApp("omits dividends and realized capital gains"));
    T("D-9: the FIELD MANUAL names it - the §13 limitations register",
      inDocs("omits dividends and realized capital gains"));
  }
  if (VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))) {
    if (["v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) {   // v6.66 (D-99): nothing is missing from the column, and both surfaces say whose figures it shows
      T("D-10: the RENDER TREE names the tab behind each of the table's figures", inApp("Where the table's figures come from.") && inApp("is the IRMAA tab's answer"));
      T("D-11: the FIELD MANUAL does too", inDocs("The table shows the other tabs' own figures (from v6.66)"));
      T("D-12 [EXTINCTION]: the RENDER TREE no longer says a term is missing", !inApp("it omits realized capital gains") && !inApp("One term is still missing"));
    } else {
    T("D-10: the RENDER TREE says the column now counts dividends",
      inApp("counts the taxable sleeve's dividends"));
    T("D-11: the FIELD MANUAL does too",
      inDocs("counts the taxable sleeve's dividends"));
    T("D-12: the RENDER TREE still names the term that REMAINS missing — a partial fix must not read as complete",
      inApp("it omits realized capital gains"));
    }
  }
  T(`D-4 [DIRECTION]: both surfaces state the model ${DIRECTION}`,
    inApp(DIRECTION) && inDocs(DIRECTION),
    `app=${inApp(DIRECTION)} docs=${inDocs(DIRECTION)}`);
} else {
  T("D-1 [KNOWN DEFECT pre-v5.49]: neither surface names SSA-44",
    !inDocs("SSA-44") && !inApp("SSA-44"));
}

console.log(`\nt31 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
