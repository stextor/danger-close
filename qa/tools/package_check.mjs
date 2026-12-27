// package_check.mjs — validate a release zip against OPERATIONS §L before it is sent.
//
// WHY THIS EXISTS. §L has been written and detailed since v5.36 and was skipped anyway at the v5.42
// ship: nothing cross-referenced it, and the project instructions — injected into every conversation
// — described a DIFFERENT deliverable layout, so the always-present instruction won and §L was never
// read. Both documents are now fixed, but a prose rule that nothing checks is a rule this project has
// watched drift five separate times (§B2, E-14, E-18). This is the executable half.
//
// It answers the question §L actually cares about — "is this zip shaped right, and does it contain
// exactly the right files?" — rather than "did someone remember to read §L."
//
//   usage: node qa/tools/package_check.mjs <zip-or-unpacked-dir> [clone-dir] [workspace-dir] [pool-dir]
//   The pool argument is POST-SHIP: run it again after uploading to close section J.
//
// The clone is the committed tree to diff `github/` against. Omit it and the content checks that
// need it are SKIPPED AND SAID SO — never silently passed. Clone it yourself, WITH HISTORY:
//   git clone https://github.com/stextor/danger-close.git /tmp/ship
// v5.93: this line used to say `--depth 1`. K-5b searches the clone's HISTORY for the Prior source, so a shallow clone failed it
// with a false cause (measured at the v5.91 post-upload run: 49/1/1 shallow, 50/0/1 after `git fetch --unshallow`). K-5b now
// SKIPS on a shallow clone and names the fix; the other clone checks read only the tip and are unaffected by depth.
//
// The THIRD argument is optional and is the run folder the release was built and verified in. With
// it, section G answers the question the rest of this file structurally cannot: not "is everything
// in the package correct?" but "is everything that CHANGED actually in the package?" Without it,
// section G is skipped and says so. E-1b covers the common case with no extra input.
//
// TOOLING. Asserts about the PACKAGE, not the app. Counted in NO release check total (OPERATIONS
// §B1) — it verifies the delivery, not the build.
import { existsSync, readFileSync, readdirSync, statSync, mkdtempSync } from "fs";
import { join, relative, sep, basename } from "path";
import { tmpdir } from "os";
import { execFileSync } from "child_process";
import { createHash } from "crypto";

let pass = 0, fail = 0, skip = 0;
const fails = [];
const ck = (name, ok, detail = "") => {
  if (ok) { pass++; console.log(`  \u2713 ${name}`); }
  else { fail++; const m = `  \u2717 ${name}${detail ? " \u2014 " + detail : ""}`; console.log(m); fails.push(m); }
};
const skipped = (name, why) => { skip++; console.log(`  \u2013 SKIPPED: ${name} \u2014 ${why}`); };

const md5 = p => createHash("md5").update(readFileSync(p)).digest("hex");
const walk = (dir, base = dir) => {
  const out = [];
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) out.push(...walk(p, base));
    else out.push(relative(base, p).split(sep).join("/"));
  }
  return out;
};

// ── resolve the package ──────────────────────────────────────────────────────────────────
const ARG = process.argv[2];
const CLONE = process.argv[3] || null;
const WORK = process.argv[4] || null;
const POOL = process.argv[5] || null;
if (!ARG) {
  // ⚠ THIS LINE NAMED ONLY TWO OF THE FOUR POSITIONALS UNTIL 2026-09-08, AND THAT SHIPPED A DEFECT.
  // The header comment above has been correct since the pool argument was added; this line, which is
  // the one anyone actually reads, was not. A session passing the pool THIRD gets it bound to WORK,
  // leaving POOL null — so K-4..K-6, K-8 and K-9 report "no pool given — this is the POST-SHIP half,"
  // which reads as a benign skip and is the whole post-ship half of section K going unrun. The v5.66
  // session read exactly that and came within one step of recording a false green; the manifest
  // shipped with 25 stale hash rows, 1 ghost row and 4 files unrowed. Keep all four names here.
  console.log("usage: node package_check.mjs <zip-or-unpacked-dir> [clone-dir] [workspace-dir] [pool-dir]");
  console.log("  the POOL is the FOURTH positional, and it is the POST-SHIP half: pass all four after upload.");
  process.exit(2);
}
let ROOT;
if (statSync(ARG).isDirectory()) {
  ROOT = ARG;
} else {
  const tmp = mkdtempSync(join(tmpdir(), "pkgchk-"));
  execFileSync("unzip", ["-q", ARG, "-d", tmp]);
  const tops = readdirSync(tmp);
  ROOT = tops.length === 1 ? join(tmp, tops[0]) : tmp;
}

// ── package KIND ─────────────────────────────────────────────────────────────────────────
// Not every package is a version release: an ops/tooling package legitimately has no app source,
// no version bump, no suite run and no built artifact. Those checks are GATED on kind rather than
// waived — the same rule as §B2's per-leg gating, one level up: assert what is true for THIS
// package, never relax a check until it passes.
// FAIL-CLOSED: an undeclared package is treated as an app release and must meet the full bar.
// Declare in MANIFEST.txt with a line reading:  KIND: app-release   or   KIND: ops
const _man0 = existsSync(join(ROOT, "MANIFEST.txt")) ? readFileSync(join(ROOT, "MANIFEST.txt"), "utf8") : "";
// `handover` (added v5.57.1): a STOP package. It carries a workbench of unverified work and a
// stop-report, has no shippable half, and must NOT be measured against §L's release bar. Before
// this existed a handover had to declare `ops` and have G-1 softened by hand — a gate talked round
// instead of gated, which is the thing §B2 exists to forbid.
const KIND = (/^KIND:\s*(app-release|ops|handover)\s*$/mi.exec(_man0) || [, "app-release"])[1].toLowerCase();

console.log(`package_check \u2014 OPERATIONS \u00a7L`);
console.log(`     kind:    ${KIND}${/^KIND:/mi.test(_man0) ? "" : "  (UNDECLARED \u2014 defaulting to app-release, fail-closed)"}`);
console.log(`     package: ${ARG}`);
console.log(`     clone:   ${CLONE || "(none given \u2014 tree-diff checks will be SKIPPED)"}`);
console.log(`     work:    ${WORK || "(none given \u2014 section G will be SKIPPED)"}\n`);

// ── A · the outer shape ──────────────────────────────────────────────────────────────────
console.log("A. Structure");
if (KIND === "app-release") {
  ck("A-1: versioned outer folder named danger-close-<version>",
    /^danger-close-v\d+\.\d+/.test(basename(ROOT)), basename(ROOT));
} else {
  ck("A-1 (ops): outer folder is named danger-close-<slug>, and carries NO version",
    /^danger-close-/.test(basename(ROOT)) && !/^danger-close-v\d+\.\d+/.test(basename(ROOT)), basename(ROOT));
}
for (const f of ["README-FIRST.md", "MANIFEST.txt", "COMMIT_MESSAGE.txt"])
  ck(`A-2: ${f} present`, existsSync(join(ROOT, f)));
ck("A-3: github/ present", existsSync(join(ROOT, "github")));
ck("A-4: knowledge/ present", existsSync(join(ROOT, "knowledge")));
// §L: loose files sit at the top of github/, there is no root/ wrapper.
ck("A-5: no root/ wrapper inside github/ (loose files go to repo root)",
  !existsSync(join(ROOT, "github", "root")));

const GH = join(ROOT, "github"), KN = join(ROOT, "knowledge");
const ghFiles = existsSync(GH) ? walk(GH) : [];
const knFiles = existsSync(KN) ? walk(KN) : [];

// ── B · knowledge/ is flat, and holds the right kind of thing ────────────────────────────
console.log("\nB. knowledge/ \u2014 the pool has no folders");
ck("B-1: knowledge/ is flat (no subdirectories)",
  knFiles.every(f => !f.includes("/")), knFiles.filter(f => f.includes("/")).join(", "));
// The BUILT index.html is output, not input (§G). Shipping it to the pool is a real error:
// it would sit beside src/index.html under a name that cannot distinguish them.
//
// ⚠ THIS MATCHED ON FILENAME ALONE UNTIL 2026-09-14, AND THAT WAS A FALSE POSITIVE. The pool's
// `index.html` is `src/index.html`, the VITE ENTRY TEMPLATE — a legitimate build input, whose
// manifest row records that it was restored to the pool on 2026-08-20 after being found absent
// for eleven releases. Measured at v5.71: template 5,029 bytes, built artifact 1,428,589 — a
// factor of ~284. The name-only test fired on any package that shipped the template, which
// v5.71 had to do, and it landed in that package's DO NOT SEND list as a known false alarm.
//
// The real rule is not "no file called index.html" but "THE POOL COPY MUST NOT BE THE BUILT
// ARTIFACT", so compare bytes against the artifact the package itself is shipping to the repo
// root. No size threshold: a magic number goes stale as the bundle grows.
//
// ⚠ If the package ships no github/index.html there is nothing to compare against, and this
// falls back to the size-free content marker — the built artifact carries the inlined bundle
// inside a <script> tag, the ~5 KB Vite template does not. Stated, not silent.
const knIndex = knFiles.filter(f => f === "index.html");
let b2bad = [], b2why = "";
if (knIndex.length) {
  const ghIndex = join(GH, "index.html");
  const kIdx = join(KN, "index.html");
  // ⚠ v6.20 ship (2026-10-18): the byte comparison alone caught only THIS package's built artifact. A DIFFERENT built page — the prior
  // release's, say, copied from the repo root — passed, because it is not byte-identical to github/index.html. package_check_controls P48
  // plants exactly that (the clone's built page) and first ran on an app release at v6.20 (until then it was skipped without a pool); it
  // went NOT CAUGHT. The content marker now applies whether or not the package ships a github/index.html.
  const txt = readFileSync(kIdx, "utf8");
  if (existsSync(ghIndex) && md5(kIdx) === md5(ghIndex)) {
    b2bad = ["index.html"];
    b2why = `knowledge/index.html is byte-identical to github/index.html (the BUILT artifact, ${statSync(ghIndex).size} bytes)`;
  } else if (/<script\b[^>]*>[\s\S]{5000,}<\/script>/.test(txt)) {
    // The bundle is inlined into the artifact; the template only <script src=…>s its entry.
    b2bad = ["index.html"];
    b2why = `knowledge/index.html carries an inlined <script> bundle (${txt.length} bytes) \u2014 it is a built artifact, not src/index.html`;
  }
}
ck("B-2: knowledge/index.html is the src/ template, NOT the built artifact (output is not input \u2014 \u00a7G)",
  b2bad.length === 0, b2why);
const knSrc = knFiles.filter(f => /^DangerClose-v\d_\d+\.jsx$/.test(f));

// ── B-4 · qa/ IS REPO-ONLY (ops package of 2026-10-19 (second), docs/SCOPE_UNPOOL_QA_CODE.md DC-1 (a)) ──────────────
// Until 2026-10-19 the pool held every suite, tool and harness file — 126 files, about half of project knowledge — while no
// build could run from the pool (mk_runfolder.sh needs the repo's tree), so every session that ran the suite read it from a
// clone anyway. Steve: "Let's fix the size of the project knowledge pool"; DC-1 (a): every qa/ file leaves the pool.
// A pool NAME is a qa file when every repo path carrying that basename lies under qa/ — read from the clone's tree and the
// package's own github/ (a NEW qa file is in neither the clone nor the pool yet) — plus two families the basename cannot
// see from the clone alone: the DOM-leg entry shims (`dom_entry_vNNN.jsx` — a NEW entry is in no clone yet, and a package
// may not ship it to github/), and the two qa files the flat pool knew under another name until 2026-10-19 (RENAMED_QA). A
// name that also lives OUTSIDE qa/ is not a qa file: README.md (root, validation/, and qa/qa-baseline/) and package.json
// (root, and qa/harness/) stay pooled; index.html (root, src/) is not under qa/ at all.
// Without a clone only github/ and the two families are known, and B-4 says so rather than passing blind.
const RENAMED_QA = new Set(["tools_fixture.jsx", "qa-baseline-README.md"]);
const _qaPaths = new Map();   // basename -> [repo paths]
for (const f of [...(CLONE && existsSync(CLONE) ? walk(CLONE).filter(x => !x.startsWith(".git/")) : []), ...ghFiles]) {
  const b = f.split("/").pop(); if (!_qaPaths.has(b)) _qaPaths.set(b, new Set()); _qaPaths.get(b).add(f);
}
const isQaName = n => RENAMED_QA.has(n) || /^dom_entry_v\d\d\d\.jsx$/.test(n) ||
  (_qaPaths.has(n) && [..._qaPaths.get(n)].every(p => p.startsWith("qa/")));
{
  const qaIn = knFiles.filter(f => !f.includes("/") && isQaName(f));
  if (!CLONE || !existsSync(CLONE)) console.log("     (B-4 judged from github/ and the name families only \u2014 no clone given)");
  ck("B-4: no qa/ file ships to knowledge/ \u2014 qa/ is repo-only from 2026-10-19 (OPERATIONS \u00a7G)",
    qaIn.length === 0, qaIn.join(", "));
}
if (KIND === "app-release") {
  ck("B-3: exactly one versioned app source in knowledge/ (the incoming half of the two-source rotation)",
    knSrc.length === 1, knSrc.join(", ") || "none");
} else {
  ck("B-3 (ops): NO app source ships \u2014 an ops package that carries one would rotate the pool by accident",
    knSrc.length === 0, knSrc.join(", "));
}

// ── C · MANIFEST is the authority, so it must be true ────────────────────────────────────
console.log("\nC. MANIFEST.txt \u2014 \u00a7L: 'the manifest is the authority'");
const manPath = join(ROOT, "MANIFEST.txt");
if (!existsSync(manPath)) {
  ck("C-1: MANIFEST.txt readable", false, "absent");
} else {
  const man = readFileSync(manPath, "utf8");
  // rows look like: <md5>  <path-relative-to-its-section>
  const rows = [...man.matchAll(/^([0-9a-f]{32})\s\s+(\S.*)$/gm)].map(m => ({ md5: m[1], name: m[2].trim() }));
  ck("C-1: MANIFEST lists files with md5s", rows.length > 0, `${rows.length} rows`);

  // Every row must resolve to a real file in the package, with a matching hash. A manifest that
  // names a file the zip does not hold is the failure that sent the maintainer looking for
  // files that were never delivered.
  const bad = [], missing = [];
  for (const r of rows) {
    const cands = [join(GH, r.name), join(KN, r.name), join(ROOT, r.name)];
    const hit = cands.find(existsSync);
    if (!hit) { missing.push(r.name); continue; }
    if (md5(hit) !== r.md5) bad.push(`${r.name} (listed ${r.md5.slice(0, 8)}, actual ${md5(hit).slice(0, 8)})`);
  }
  ck("C-2: every MANIFEST row resolves to a file in the package", missing.length === 0, missing.join(", "));
  ck("C-3: every MANIFEST md5 matches the file it names", bad.length === 0, bad.join(" | "));

  // …and the reverse: a file present but unlisted is invisible to anyone working from the
  // manifest, which is the same shape as an unlisted pool file (E-14).
  const listed = new Set(rows.map(r => r.name));
  const unlisted = [...ghFiles, ...knFiles].filter(f => !listed.has(f));
  ck("C-4: no file in the package is missing from MANIFEST", unlisted.length === 0, unlisted.join(", "));

  // §L requires the suite to be run FROM THE PACKAGED COPIES before the zip is cut. That cannot
  // be verified from the outside, so require it to be RECORDED — an unrecorded run is one nobody
  // can check, and "I ran it" is exactly the kind of claim this project does not accept.
  if (KIND === "app-release") {
    ck("C-5: MANIFEST records a suite run from the PACKAGED copies (\u00a7L)",
      /packaged copies/i.test(man) && /\d+\s+app checks|\d+\s+passed/i.test(man));
    ck("C-6: MANIFEST records smoke_built against the packaged index.html (\u00a7L)",
      /smoke[_ ]built/i.test(man));
  } else {
    // An ops package still has to say how IT was verified — the standard does not lapse just
    // because no app suite applies.
    ck("C-5 (ops): MANIFEST records how this package was verified",
      /verified|negative-control|controls|checks/i.test(man));
    ck("C-6 (ops): no built index.html ships from an ops package",
      !ghFiles.includes("index.html"), "index.html present in github/");
  }

  // ── C-7 · a file this package RETIRES must be DECLARED (added 2026-09-22, SCOPE_PACKAGE_CHECK_DECLARATIONS) ──
  // J-5 confirms that a RETIRE: file left the pool, but only for a file DECLARED with a `RETIRE:` line, and
  // nothing checked that the declaration was made. At the v5.74 ship the package's own manifest said
  // `SCOPE_TAXES_DRAWDOWN.md | un-pooled — delete, do not re-upload`, MANIFEST.txt carried no RETIRE: line,
  // J-5 printed "nothing leaves the pool", and the scope stayed in the pool until files were counted by hand.
  // This compares two things every package already writes: the retirement block(s) NEW to this package
  // (headings absent from the committed manifest) and MANIFEST.txt's RETIRE: lines. A row leaves WITHOUT a
  // replacement when knowledge/ carries no copy of it. Rotation legs are excluded — J-3/J-4 own them, and two
  // gates doing one job is how their reasons drift apart (decision D-1).
  // PHASE: pre-ship the block is new and is judged. Post-ship the committed manifest IS the package's, so no
  // block is new and C-7 says so; J-5 then does the post-ship half for every declared name (decision D-2).
  {
    const pkgMan = [join(GH, "PROJECT_KNOWLEDGE_INDEX.md"), join(KN, "PROJECT_KNOWLEDGE_INDEX.md")].find(existsSync);
    const cloneMan = CLONE ? join(CLONE, "PROJECT_KNOWLEDGE_INDEX.md") : null;
    if (!pkgMan) {
      console.log("     (informational: C-7 \u2014 the package ships no manifest, so it retires nothing)");
    } else if (!cloneMan || !existsSync(cloneMan)) {
      skipped("C-7: retirements are declared", "no committed manifest to tell which retirement block is this package's");
    } else {
      const committed = new Set(readFileSync(cloneMan, "utf8").split("\n"));
      const mtext = readFileSync(pkgMan, "utf8"), at = mtext.indexOf("\n## Retirement list");
      const leaving = []; let inNew = false;
      for (const l of (at < 0 ? [] : mtext.slice(at + 1).split("\n").slice(1))) {
        if (/^## /.test(l)) break;
        if (/^### /.test(l)) { inNew = !committed.has(l); continue; }
        const r = inNew && /^\|\s*`([^`]+)`\s*\|/.exec(l);
        if (r && !existsSync(join(KN, r[1])) && !/^DangerClose-v\d_\d+\.jsx$|^dom_entry_v\d\d\d\.jsx$/.test(r[1])) leaving.push(r[1]);
      }
      const declared = new Set([..._man0.matchAll(/^\s*RETIRE:\s*(\S+)\s*$/gm)].map(x => x[1]));
      const judged = [...new Set(leaving)], undeclared = judged.filter(x => !declared.has(x));
      if (!judged.length) console.log("     (informational: C-7 \u2014 no retirement block new to this package removes a file without a replacement)");
      else ck(`C-7: every file this package's new retirement block removes without a replacement is declared RETIRE: in MANIFEST.txt (${judged.length} judged)`,
        undeclared.length === 0, `undeclared, so nothing after upload can confirm they left: ${undeclared.join(", ")}` /* no check id in this text: P55 judges by substring */);
    }
  }
}

// ── PHASE · which complement of D-1 applies ──────────────────────────────────────────────
// D-1 has two complements and the tool is invoked IDENTICALLY in both phases, so it has to
// infer which one it is being asked. Pre-ship the question is "does everything in github/
// differ from the tree?" (nothing should be shipped that did not change). Post-ship it is the
// mirror — "did everything in github/ LAND?" — and until 2026-09-14 that was asserted nowhere.
//
// THE ORACLE IS J-1/J-2's CONDITION: every knowledge/ file has reached the pool, and none
// landed stale. False pre-ship (the upload has not happened), true post-ship. It is evaluated
// HERE rather than read from section J because J runs later in the file; the two must stay in
// agreement, so J re-derives it from the same walk rather than this value being passed along.
//
// ⚠ WHY NOT K-2 (manifest's Current source md5 == the committed source), which was the first
// recommendation: an OPS package changes no source, so K-2 is true in BOTH phases for one.
// Every ops package would be judged post-ship and its complement would fire pre-ship, every
// time. The carve-out that would have patched that was dropped — the package that introduced
// this check is itself KIND: ops, so the special case would have been exercised immediately.
// J-1/J-2 discriminate without depending on the source having changed.
//
// ⚠ PHASE-UNKNOWN IS A REAL THIRD STATE AND IT IS PRINTED, never silently defaulted. Two ways
// in: no pool argument at all (the ordinary pre-ship invocation), and a package with no
// knowledge/ half, which skips J entirely. In both, assert the PRE-SHIP form only and SAY that
// the post-ship complement was not evaluated. A silent skip here is the same shape as passing
// the pool THIRD, which came within one step of a false green at v5.66.
let PHASE = "unknown", phaseWhy = "";
if (!POOL || !existsSync(POOL)) {
  phaseWhy = "no pool argument given \u2014 this is the PRE-SHIP invocation";
} else if (!existsSync(KN)) {
  phaseWhy = "package has no knowledge/ half, so section J is skipped and the oracle is unavailable";
} else if (walk(KN).length === 0) {
  // ⚠ AN EMPTY knowledge/ IS NOT EVIDENCE OF A PHASE. J-1 and J-2 would both assert over an
  // empty set and both come back green, which reads as post-ship in EVERY phase — a green
  // reading from an empty set, the exact shape §B2 exists to forbid. Found while testing this
  // check rather than by reading it: the first draft judged such a package post-ship pre-ship.
  phaseWhy = "knowledge/ is empty, so J-1/J-2 would be green over an empty set \u2014 not evidence";
} else {
  const _absent = [], _stale = [];
  for (const f of walk(KN)) {
    const there = join(POOL, f);
    if (!existsSync(there)) _absent.push(f);
    else if (md5(join(KN, f)) !== md5(there)) _stale.push(f);
  }
  PHASE = (_absent.length === 0 && _stale.length === 0) ? "post-ship" : "pre-ship";
  phaseWhy = `J-1/J-2 oracle: ${_absent.length} knowledge/ file(s) absent from the pool, ${_stale.length} stale`;
}

// ── D · changed-files-only, against the committed tree ───────────────────────────────────
console.log("\nD. github/ \u2014 \u00a7L: 'changed files only'");
console.log(`     phase: ${PHASE.toUpperCase()} \u2014 ${phaseWhy}`);
if (!CLONE || !existsSync(CLONE)) {
  skipped("D-1/D-2: github/ contents vs the committed tree",
    "no clone given. git clone https://github.com/stextor/danger-close.git /tmp/ship");
} else {
  const unchanged = [], changed = [];
  for (const f of ghFiles) {
    const r = join(CLONE, f);
    if (existsSync(r) && md5(r) === md5(join(GH, f))) unchanged.push(f); else changed.push(f);
  }
  // Shipping an unchanged file is not harmless: it pads the diff the maintainer has to review
  // and invites re-uploading a file that did not need it.
  //
  // ⚠ THE DEFECT THIS SPLIT EXISTS FOR (v5.71, 2026-09-14). 17 files were uploaded to the repo
  // ROOT instead of qa/, leaving a qa/ tree that could not test its own release. package_check
  // scored 44 passed, 2 failed with BOTH failures documented as expected, and said nothing. The
  // number that would have named all 17 was already computed and already printed — as an
  // informational line, not a check. Reproduced before this was written: with the qa/ paths
  // present but holding prior-release bytes, D-1 and D-2 BOTH pass green and `changed` is 20.
  //
  // ⚠ WHAT THIS CATCHES AND WHAT IT DOES NOT — read this before trusting it. The post-ship form
  // catches a packaged file that did NOT LAND AT ITS PATH. It does NOT catch an EXTRA copy
  // committed somewhere else, because in that case every packaged file DID land, `changed` is 0,
  // and this assertion passes clean. That is the v5.68 shape — six qa/qa-baseline/ files
  // committed at the repo root AS WELL AS their real paths — and it is still uncovered. The §F
  // clone diff remains the only thing in the release path that sees an extra path. A gate for
  // committed paths outside the package is deliberately left to its own scope (OPERATIONS §C):
  // a first census of it ran to 68 candidates of which 64 were false positives, because
  // index.html and README.md are legitimately multi-path.
  if (PHASE === "post-ship") {
    // The mirror question. `unchanged.length === ghFiles.length` is the D-2 half: it makes a
    // truncated github/ unable to pass by having nothing left to disagree about. ghFiles is
    // non-empty here because A-3 requires github/ to exist.
    ck("D-1 (post-ship): every file in github/ LANDED at its committed path",
      changed.length === 0 && unchanged.length === ghFiles.length,
      `${changed.length} of ${ghFiles.length} did NOT land: ${changed.join(", ")}`);
  } else {
    ck("D-1: every file in github/ actually differs from the committed tree",
      unchanged.length === 0, `unchanged: ${unchanged.join(", ")}`);
    if (PHASE === "unknown") {
      console.log("     \u26a0 post-ship complement NOT EVALUATED (phase unknown) \u2014 " +
        "re-run with all four positionals, pool FOURTH, after uploading.");
    }
  }

  // The other direction is the one that bit at v5.42. A misplaced path is the live risk here:
  // knowledge is flat while the repo is nested, so a file can easily land at github/qa/x.mjs when
  // it belongs at github/qa/tools/x.mjs — and that uploads to the wrong repo folder silently.
  // Any github/ path NOT already in the repo is either genuinely new or misplaced; require
  // README-FIRST to declare it, so a typo cannot pass as a new file.
  const rfText = existsSync(join(ROOT, "README-FIRST.md")) ? readFileSync(join(ROOT, "README-FIRST.md"), "utf8") : "";
  const repoPaths = new Set(walk(CLONE).filter(f => !f.startsWith(".git/")));
  // ⚠ The declaration must be by FULL PATH. An earlier version also accepted a bare basename,
  // and that silently defeated the whole check: README-FIRST lists every knowledge/ file by bare
  // name, so ANY misplaced repo file was excused by its own filename. Caught by negative control
  // P5 (§B2) — the control did not fire, and the control was right.
  const undeclared = ghFiles.filter(f => !repoPaths.has(f) && !rfText.includes(f));
  ck("D-2: every github/ path is an existing repo path, or is declared BY FULL PATH in README-FIRST (catches a misplaced folder)",
    undeclared.length === 0, undeclared.join(", "));
  console.log(`     (informational: ${changed.length} changed/new files in github/)`);

  // ── D-3 · AN EXTRA COPY COMMITTED SOMEWHERE ELSE (added 2026-09-14) ─────────────────────
  // D-1 asks whether every packaged file LANDED. It cannot ask whether one landed TWICE: in
  // that case every packaged file did land, `changed` is 0, and D-1 passes clean. That is the
  // v5.68 shape — six qa/qa-baseline/ files committed at the repo root AS WELL AS their real
  // paths, byte-identical — which only the §F clone diff saw, and which also switched E-1b off
  // for those six names for as long as the copies stood, with nothing printed.
  //
  // ⚠ THE QUESTION IS CONTENT, NOT BASENAME, AND THAT IS WHY THIS IS CHEAP. §C deferred this
  // gate because "a first census ran to 68 candidates of which 64 were false positives" — that
  // census matched BASENAMES, and index.html and README.md are multi-path BY DESIGN. Asking
  // instead which tracked paths hold BYTE-IDENTICAL content: measured 0 groups on the clean
  // tree, and 5 groups when five qa-baseline files were re-committed at the root to simulate
  // v5.68. Zero false positives, five true ones. The 68/64 problem was a property of the
  // question, not of the repo, and §C's deferral reason is corrected in the same package.
  //
  // ⚠ SCOPE IS THE WHOLE TREE, NOT THE PACKAGE (decision D-2). The defect's defining property is
  // that the extra path is one nobody is looking at; a gate scoped to what this package touched
  // cannot see an extra copy of a file this package did not ship, which is how v5.68 survived.
  //
  // ⚠ If two tracked paths ever legitimately hold identical bytes, the fix is an explicit
  // exemption HERE naming the pair and the reason — never widening this back to basenames.
  {
    const byHash = new Map();
    for (const f of repoPaths) {
      let h; try { h = md5(join(CLONE, f)); } catch { continue; }
      if (!byHash.has(h)) byHash.set(h, []);
      byHash.get(h).push(f);
    }
    const dupes = [...byHash.values()].filter(v => v.length > 1);
    ck("D-3: no two committed paths hold byte-identical content (an EXTRA copy elsewhere \u2014 the v5.68 shape)",
      dupes.length === 0, dupes.map(v => v.join(" == ")).join(" | "));
  }
}

// ── E · the two destinations agree with each other ───────────────────────────────────────
console.log("\nE. Cross-destination consistency");
// A file that goes to BOTH destinations must be the same bytes in both, or the pool and the repo
// diverge the moment they are uploaded — the drift the freshness check exists to catch, shipped
// pre-made.
const ghByName = new Map(ghFiles.map(f => [f.split("/").pop(), join(GH, f)]));
const mismatched = [];
for (const k of knFiles) {
  const g = ghByName.get(k);
  if (g && md5(g) !== md5(join(KN, k))) mismatched.push(k);
}
ck("E-1: files shipped to BOTH destinations are byte-identical in both",
  mismatched.length === 0, mismatched.join(", "));

// ── E-1b · THE REVERSE DIRECTION. D-1 asks "does everything in github/ differ from the tree?";
// nothing asked "does everything that differs from the tree appear in github/?" A file simply
// OMITTED from github/ is invisible to every check above, because it is not in the package at all.
//
// That is not hypothetical. At the v5.47 ship `PROJECT_KNOWLEDGE_INDEX.md` was updated in the pool
// half and left out of the repo half. package_check passed 23/23, and the repo's copy sat naming a
// `.jsx` the rotation had just deleted until the post-ship freshness sweep found it a day later.
//
// NEGATIVE CONTROL, run 2026-08-23: the v5.47 package UNMODIFIED, as it actually shipped, against a
// clone of the pre-v5.47 tree. It passed 23/23 at the time; with E-1b it reports DO NOT SEND THIS
// ZIP and names `PROJECT_KNOWLEDGE_INDEX.md`. The control is the real artifact, not a simulation.
//
// The package cannot know what the maintainer's workspace holds — but it does not have to. Most
// documents that live in both places ship to both, so a `knowledge/` file whose repo counterpart
// EXISTS and DIFFERS is a file that should have gone to `github/` too. That is exactly the shape
// of the v5.47 miss, and it needs no extra input.
// ── E-1b · ROUTE (a), 2026-09-07 · EVALUATE THE TREE AS THIS PACKAGE WILL LEAVE IT ────────
// THE DEFECT. E-1b resolved a knowledge/ file to its repo counterpart by basename against the
// CLONE — the PRE-ship tree. A deletion cannot be expressed as a file in a zip; it is an
// instruction in README-FIRST.md. So a package that removes a repo path kept resolving to the
// path it was removing, and E-1b reported the package red BECAUSE OF THE DELETION IT WAS
// SHIPPING. H-3 (`docs/qa-baseline-README.md`, a byte-identical duplicate) could not be executed
// for that reason alone, and the scope recorded it rather than working around it.
//
// ⚠ THIS IS THE THIRD INSTANCE OF ONE DEFECT SHAPE IN THIS FILE. I-2 was fixed for it and its own
// comment states the principle — "not 'is the tree clean now' but 'will the tree be clean once
// this lands'". I-3 was then found reading the pre-ship tree while I-2 read the post-ship one.
// E-1b was left reading the pre-ship tree alone. K-8 was found with the same shape on 2026-09-07
// and is fixed below. **When a fix like this lands, sweep the WHOLE file for the shape.**
//
// THE DECLARATION IS AN EXACT LINE FORM, DELIBERATELY. D-2 accepts a full path appearing anywhere
// in README-FIRST, which is safe for D-2 (it asks "was this path declared at all?"). It would NOT
// be safe here: README-FIRST lists every shipped github/ path, so a bare `includes` would let a
// file's own upload row silently switch off the gate for it — the P5 defect exactly, which was a
// basename `includes` excusing every misplaced file by its own filename. A deletion therefore
// declares itself and nothing else can:
//
//     DELETE FROM REPO: docs/qa-baseline-README.md
//
// One path per line, full repo path, nothing else on the line. Negative-controlled by P36/P37.
const declaredRepoDeletions = () => {
  const rf = existsSync(join(ROOT, "README-FIRST.md"))
    ? readFileSync(join(ROOT, "README-FIRST.md"), "utf8") : "";
  return new Set([...rf.matchAll(/^\s*DELETE FROM REPO:\s*`?([^\s`|]+)`?\s*$/gmi)].map(m => m[1]));
};
if (CLONE && existsSync(CLONE)) {
  const deleted = declaredRepoDeletions();
  if (deleted.size) console.log(`     (declared repo deletions: ${[...deleted].join(", ")})`);
  const repoAll = walk(CLONE).filter(f => !f.startsWith(".git/"));
  const byBase = new Map();
  for (const r of repoAll) {
    const b = r.split("/").pop();
    if (!byBase.has(b)) byBase.set(b, []);
    byBase.get(b).push(r);
  }
  const ghSet = new Set(ghFiles);
  const orphans = [];
  const ambiguous = [];
  // ⚠ ops 2026-10-12 (E-29 (c), docs/SCOPE_E29_BCGI_OPS.md): A NAME THE BASENAME CANNOT RESOLVE IS RESOLVED THROUGH THE MANIFEST.
  //   Through v6.07 a pool name with NO repo basename — a file renamed for the flat pool (`tools_fixture.jsx` is
  //   `qa/tools/fixture/fixture.jsx`, `qa-baseline-README.md` is `qa/qa-baseline/README.md`) — was skipped WITHOUT A LINE, and a
  //   name with several (`README.md`, `index.html`) was skipped with one. Four pool files E-1b could not see. The manifest's hash
  //   rows already carry each file's repo path in their third cell; that is the rename map, kept where the rows are rolled, not
  //   in this file. It is read from the package's own manifest first (the copy that will stand), then the clone's. A mapped path
  //   is used only if the clone holds it AND, for a multi-path name, it is one of the candidates; anything still unresolved is
  //   NAMED below, never skipped silently. Negative-controlled by P72 (renamed) and P73 (multi-path) in package_check_controls.sh.
  const _mText = [join(KN, "PROJECT_KNOWLEDGE_INDEX.md"), join(GH, "PROJECT_KNOWLEDGE_INDEX.md"), join(CLONE, "PROJECT_KNOWLEDGE_INDEX.md")]
    .filter(existsSync).map(f => readFileSync(f, "utf8"))[0] || "";
  const pathOf = new Map([..._mText.matchAll(/^\|\s*`([^`\/]+)`\s*\|\s*`[0-9a-f]{32}`\s*\|\s*`([^`]+)`/gm)].map(m => [m[1], m[2]]));
  const unresolved = [], viaManifest = [];
  for (const k of knFiles) {
    // The versioned source is renamed across the two destinations by design; E-2 covers it.
    if (/^DangerClose-v\d_\d+\.jsx$/.test(k)) continue;
    let cands = byBase.get(k) || [];
    // Unambiguous counterpart only. A basename matching several repo paths cannot be resolved
    // from here, and guessing which one was meant is how a check starts lying.
    //
    // ⚠ THIS SKIP IS NOW ANNOUNCED (decision D-5, 2026-09-14). It used to be silent, and that
    // silence has already cost a release: at v5.68 six qa/qa-baseline/ files were committed at
    // the repo root as well as their real paths, which gave each of those basenames TWO
    // candidates — so E-1b switched itself off for all six, for as long as the copies stood,
    // with nothing printed. A gate that is off looks exactly like a gate that is passing.
    // Today the ambiguous set is `README.md` (3 paths) and `index.html` (2), both multi-path
    // BY DESIGN, so this list should be short and boring; a NEW name appearing in it is the
    // early warning that E-1b has gone partly blind. D-3 is what catches the duplicate itself.
    // Repairing the matcher to disambiguate by content is deliberately left to its own scope —
    // it is a real change to a gate that has no controls of its own yet.
    if (cands.length !== 1) {
      const mp = pathOf.get(k);
      if (mp && existsSync(join(CLONE, mp)) && (cands.length === 0 || cands.includes(mp))) { viaManifest.push(`${k} -> ${mp}`); cands = [mp]; }
      else { if (cands.length > 1) ambiguous.push(`${k} (${cands.length} paths)`); else unresolved.push(k); continue; }
    }
    const repoPath = cands[0];
    // ⚠ The package is REMOVING this path, so there is nothing to ship to it. Checked BEFORE the
    // md5 comparison deliberately: a deletion is owed nothing whether the bytes match or not, and
    // H-3's file is a BYTE-IDENTICAL duplicate, so a check placed after the comparison would
    // silently never exercise this branch on the very case it was written for.
    if (deleted.has(repoPath)) continue;
    if (md5(join(CLONE, repoPath)) === md5(join(KN, k))) continue;   // identical: nothing owed
    if (!ghSet.has(repoPath)) orphans.push(`${k} (differs from ${repoPath}, absent from github/)`);
  }
  ck("E-1b: every knowledge/ file that DIFFERS from its repo counterpart also ships to github/",
    orphans.length === 0, orphans.join(" | "));
  // Not a check — a disclosure. E-1b did not evaluate these, and saying so is the whole point.
  if (viaManifest.length) console.log(`     (E-1b resolved ${viaManifest.length} through the manifest's path cell: ${viaManifest.join(", ")})`);
  console.log(ambiguous.length || unresolved.length
    ? `     \u26a0 E-1b SKIPPED ${ambiguous.length + unresolved.length} name(s), NOT evaluated` +
      (ambiguous.length ? ` \u2014 ambiguous: ${ambiguous.join(", ")}` : "") + (unresolved.length ? ` \u2014 no repo path found: ${unresolved.join(", ")}` : "")
    : "     (E-1b evaluated every knowledge/ file \u2014 none ambiguous, none unresolved)");
} else {
  skipped("E-1b: knowledge/ files that differ from the repo but are missing from github/",
    "no clone given — this is the check that caught nothing at v5.47");
}

// The versioned source in knowledge/ must be the same bytes as src/DangerClose.jsx in github/ —
// the "shipped jsx == canonical == build input" hash rule, checked rather than asserted.
const srcGh = join(GH, "src/DangerClose.jsx");
if (knSrc.length === 1 && existsSync(srcGh)) {
  ck("E-2: knowledge/DangerClose-vN_NN.jsx == github/src/DangerClose.jsx (the hash-verify rule)",
    md5(join(KN, knSrc[0])) === md5(srcGh));
} else if (KIND === "app-release") {
  ck("E-2: versioned source vs canonical source both present", false, "one of the two is absent");
}  // ops packages ship neither, by design (B-3 (ops) already asserts that) — nothing to compare

// ── F · README-FIRST carries the delete-first list ───────────────────────────────────────
console.log("\nF. README-FIRST.md");
const rfPath = join(ROOT, "README-FIRST.md");
if (existsSync(rfPath)) {
  const rf = readFileSync(rfPath, "utf8");
  // The pool is add-only: a same-name upload creates a SECOND copy. A package without an explicit
  // delete list will silently double files in the pool.
  ck("F-1: names the delete-first list for the pool (\u00a7G \u2014 the pool is add-only)",
    /delete[- ]first|DELETE FIRST/i.test(rf));
  ck("F-2: every knowledge/ file that replaces a pool file is named for deletion",
    knFiles.filter(f => !/^DangerClose-v\d_\d+\.jsx$/.test(f))
           .every(f => rf.includes(f)),
    knFiles.filter(f => !/^DangerClose-v\d_\d+\.jsx$/.test(f) && !rf.includes(f)).join(", "));
  ck("F-3: states the two destinations explicitly", /github/i.test(rf) && /knowledge/i.test(rf));
} else ck("F-1: README-FIRST.md readable", false, "absent");

// ── G · did anything that CHANGED get left out? ──────────────────────────────────────────
// The one question the zip and the clone cannot answer between them. E-1b catches the common
// shape (a doc that lives in both destinations); this catches the rest, including a repo-only
// file — REVIEWING.md, VERIFICATION_REPORT.md, the built index.html — edited and then forgotten.
// Needs the run folder the release was verified in, because that is the only place the full set
// of changes exists.
//
// NEGATIVE CONTROL, run 2026-08-23: a workspace with REVIEWING.md edited and absent from the
// package. E-1b passes (REVIEWING.md is repo-only, so no knowledge/ copy exists to compare) and
// G-1 fires. The two checks are complementary, not nested — which is why both are here.
//
// ⚠ FIRST REAL USE, 2026-08-23: G-1 fired on the very package that introduced it, naming
// `package.json`. It was RIGHT. `npm i <pkg>` in a run folder rewrites package.json with resolved
// dependency versions, so a working run folder drifts from the committed scaffold as a side effect
// of setting itself up — which is exactly why OPERATIONS §N3a installs jsdom with `--no-save`. The
// fix is to quarantine the drift and revert to the shipped copy, not to exempt the file here: a
// polluted package.json that ships would change the build scaffold for everyone. If G-1 names a
// file you did not mean to change, that is the check working.
console.log("\nG. Completeness \u2014 everything that differs from the tree is IN the package");
if (!WORK || !existsSync(WORK)) {
  skipped("G-1: workspace vs the committed tree",
    "no workspace given. Pass the run folder as the third argument to close this.");
} else if (!CLONE || !existsSync(CLONE)) {
  skipped("G-1: workspace vs the committed tree", "needs a clone as well as a workspace");
} else {
  // Map workspace paths onto repo paths the way the run folder flattens them: sources at the root,
  // every harness and suite file together in qa/.
  const repoAll = new Set(walk(CLONE).filter(f => !f.startsWith(".git/")));
  const candidates = (w) => {
    if (w === "DangerClose.jsx") return ["src/DangerClose.jsx"];
    if (w.startsWith("qa/")) return [w, `qa/qa-baseline/${w.slice(3)}`];
    return [w];
  };
  const ghSet = new Set(ghFiles);
  // ⚠ ADDED 2026-09-15 (SCOPE_TOOLING_GAPS_V572 item 3, D-4). A `KIND: handover` package carries its
  //   unshipped workbench source in handover/, deliberately NOT in github/src/ — so G-1 used to name it as
  //   missing. It is accepted only BY CONTENT (a file under handover/ with the same md5) and only for this
  //   kind; a name-based allowance would let any file called *WORKBENCH* through.
  const HO = join(ROOT, "handover");
  const hoHashes = (KIND === "handover" && existsSync(HO)) ? new Set(walk(HO).map(f => md5(join(HO, f)))) : new Set();
  const missing = [], viaHandover = [];
  for (const w of walk(WORK)) {
    if (w.startsWith("node_modules/") || w.includes("/node_modules/")) continue;
    for (const r of candidates(w)) {
      if (!repoAll.has(r)) continue;
      const wm = md5(join(WORK, w));
      if (wm === md5(join(CLONE, r))) break;   // unchanged: nothing owed
      if (!ghSet.has(r)) {
        if (hoHashes.has(wm)) viaHandover.push(`${w} (in handover/, by content)`);
        else missing.push(`${w} -> ${r}`);
      }
      break;
    }
  }
  if (viaHandover.length) console.log(`     (G-1 accepted under KIND: handover — ${viaHandover.join(" | ")})`);
  ck("G-1: every workspace file that differs from the committed tree is in github/",
    missing.length === 0, missing.join(" | "));

  // ── G-2 (added v5.57.1) · the case G-1 STRUCTURALLY CANNOT SEE ────────────────────────────
  // G-1's loop reads `if (!repoAll.has(r)) continue;` — it only considers workspace files that
  // ALREADY EXIST in the repo. A brand-new file has no counterpart, so it is skipped. G-1 can
  // catch a file you CHANGED and forgot to ship; it can never catch one you CREATED.
  //
  // THE INSTANCE THAT EARNED THIS. v5.57 shipped `github/qa/tools/` EMPTY. Three instruments the
  // release's own CHANGELOG cites — `vergates.cjs`, `notes_probe.cjs`, `lits.cjs` — were left in
  // the workspace. G-1 passed twice: once because it was handed the VERIFICATION folder, which is
  // derived from the package and can only agree with it, and once correctly invoked, because of
  // the `continue` above. Found by the maintainer noticing an empty directory.
  //
  // ⚠ SCOPED DELIBERATELY, because a check that cries wolf gets ignored — the VERIFY.sh failure
  //   by another road. A run folder is FULL of legitimately new files: built artifacts, the two
  //   source legs, node_modules. G-2 asks only about hand-written suite and tool files under
  //   `qa/`, which is where a forgotten instrument actually lands.
  const DERIVED = /^(app_|dom_|v\d\d\d|DangerClose\.jsx|package(-lock)?\.json|METHODOLOGY\.md)/;
  const orphans = [];
  for (const w of walk(WORK)) {
    if (w.startsWith("node_modules/") || w.includes("/node_modules/")) continue;
    if (!w.startsWith("qa/")) continue;                       // sources at the root are the legs
    const leaf = w.slice(w.lastIndexOf("/") + 1);
    if (DERIVED.test(leaf)) continue;                          // built by mk_testable / esbuild
    if (!/\.(mjs|cjs|jsx|js|sh|md)$/.test(leaf)) continue;     // fixtures and data are not owed
    if (candidates(w).some(r => repoAll.has(r))) continue;     // not new; G-1 owns it
    if (!ghSet.has(w) && !ghSet.has(`qa/qa-baseline/${leaf}`)) orphans.push(w);
  }
  ck("G-2: every NEW hand-written file under qa/ is in github/ (the case G-1 skips)",
    orphans.length === 0, orphans.join(" | "));
}

// ── G-3 · FILE MODES (added 2026-09-14) ──────────────────────────────────────────────────
// ⚠ THIS GATE EXISTS BECAUSE A GREEN RUN ALREADY OVER-REPORTED A SHIP. The ops package of
// 2026-09-14 scored 45 passed, 0 failed against a tree in which F-4 — one of the five fixes
// that package named — had not been applied. package_check was not wrong; `md5` is content-only
// and `statSync` was used for isDirectory() and .size and nothing else, so a mode was invisible
// to every check in this file. A green run that over-reports what shipped is the property this
// project treats as worse than a red one.
//
// THE RULE (decision D-1): A TRACKED FILE WITH A SHEBANG CARRIES THE EXECUTABLE BIT. Measured
// across 340 tracked files at HEAD b2b76cf: the reverse direction holds with ZERO
// counterexamples — every 100755 file has a shebang — and the forward direction had exactly
// four violations, all .py, all fixed in the package that added this check.
//
// ⚠ THIS SUPERSEDES DECISION D-4 OF THE PRECEDING SCOPE, which left the seven .py files at
// 100644 because "no document claims the .py files are directly executable". Four of them make
// exactly that claim in their own first line. D-4 is superseded on measurement, not overruled
// on taste — three .py files carry no shebang and are correctly left alone.
//
// ⚠ A MODE CANNOT BE SHIPPED AS A PACKAGED FILE, which is why this gate is the only thing that
// can confirm one landed. The content does not change, so D-1 fires on it as `unchanged`; and
// §L records that replacing an existing tracked file PRESERVES its mode, so the upload path
// cannot carry it either. Mode fixes are `git update-index --chmod=+x` lines in
// COMMIT_MESSAGE.txt, and until this check existed nothing verified they were ever run.
//
// Reads git's index rather than the filesystem: a `cp -r` or a zip round-trip does not preserve
// modes reliably, so the filesystem would be measuring the copy, not the commit.
console.log("\nG-3. File modes in the committed tree");
if (!CLONE) {
  skipped("G-3: file modes", "no clone given");
} else {
  let idx = null;
  try {
    idx = execFileSync("git", ["-C", CLONE, "ls-files", "-s"], { encoding: "utf8" });
  } catch { idx = null; }
  if (!idx) {
    skipped("G-3: file modes", "clone is not a git repo (no index to read) \u2014 modes NOT verified");
  } else {
    const fwd = [], rev = [];
    for (const line of idx.split("\n").filter(Boolean)) {
      const m = line.match(/^(\d{6})\s+\S+\s+\d+\t(.+)$/);
      if (!m) continue;
      const [, mode, path] = m;
      if (mode === "120000" || mode === "160000") continue;   // symlink / submodule
      let first = "";
      try { first = readFileSync(join(CLONE, path), "utf8").split("\n", 1)[0]; } catch { continue; }
      const hasShebang = first.startsWith("#!");
      if (hasShebang && mode !== "100755") fwd.push(`${path} (shebang, ${mode})`);
      if (!hasShebang && mode === "100755") rev.push(`${path} (100755, no shebang)`);
    }
    ck("G-3a: every tracked file WITH a shebang is committed executable (100755)",
      fwd.length === 0, fwd.join(" | "));
    ck("G-3b: and no file is committed executable WITHOUT one (the rule holds both ways)",
      rev.length === 0, rev.join(" | "));

    // ── G-3c · a NEW packaged file with a shebang carries its chmod line (added 2026-09-22, same scope) ──
    // G-3a judges TRACKED files only, so before the upload it cannot see a new one — and a new file lands
    // 100644 through the web upload (§L). The fix is a `git update-index --chmod=+x <path>` line in
    // COMMIT_MESSAGE.txt, the convention recorded above. At the v5.74 ship `qa/tools/controls_v574_c8.py`
    // arrived with a shebang and no such line; G-3a caught it post-ship and it cost a follow-up commit
    // (d0b9305). This asks while it is still cheap. Post-ship the file is tracked, so it is not new, and
    // G-3a is the check that applies (decision D-3).
    if (existsSync(GH)) {
      const tracked = new Set(idx.split("\n").map(l => (l.match(/\t(.+)$/) || [])[1]).filter(Boolean));
      const fresh = walk(GH).filter(p => !tracked.has(p)).filter(p => {
        try { return readFileSync(join(GH, p), "utf8").split("\n", 1)[0].startsWith("#!"); } catch { return false; } });
      const cmPath = join(ROOT, "COMMIT_MESSAGE.txt");
      const cm = existsSync(cmPath) ? readFileSync(cmPath, "utf8") : "";
      const chmodded = new Set([...cm.matchAll(/git update-index --chmod=\+x\s+([^\n]+)/g)].flatMap(x => x[1].trim().split(/\s+/)));
      const bare = fresh.filter(p => !chmodded.has(p));
      if (!fresh.length) console.log("     (informational: G-3c \u2014 no NEW packaged file carries a shebang)");
      else ck(`G-3c: every NEW packaged file with a shebang has its chmod line in COMMIT_MESSAGE.txt (${fresh.length} new)`,
        bare.length === 0, `no \`git update-index --chmod=+x\` line for: ${bare.join(" | ")}`);
    }
  }
}

// ── H · PROVENANCE over an INDEPENDENT path (added 2026-08-28, decision D-1 route A1) ────
// Every other check in this file reads the clone. The clone is the same object the package was
// built against, so it cannot answer "does what GitHub actually holds match what the release
// CLAIMS?" — a claim that nothing makes expire (docs/SCOPE_CLAIM_EXPIRY_VERIFICATION.md §1).
//
// The gap is not hypothetical. Commit 66db033 was titled "v5.53" while `src/DangerClose.jsx` at
// that commit still hashed to v5.52's source: the built artifact went up ahead of the source, and
// for the span between that commit and b825fa5 the repo carried a release whose source was the
// PREVIOUS one. Nothing detected the window while it was open.
//
// So: fetch the two artifacts over raw.githubusercontent.com — a path that is not the clone — and
// compare BOTH to the provenance line of the newest CHANGELOG entry. Source alone is not enough;
// built alone is not enough; the 66db033 shape is precisely the two disagreeing.
//
// ⚠ This proves what the REPO holds, not what Pages SERVES. Pages can trail a commit. The
// maintainer-side one-liner in OPERATIONS §I is the only thing that verifies the served bytes,
// and this check does not replace it. Saying so here is the point: a check that overstates what
// it proves is worse than no check.
//   ⚠ THE STATED REASON HERE WAS WRONG AND IS CORRECTED (2026-09-14). It read "a session cannot
//   reach stextor.github.io (403 — not in the egress allowlist)". That is false: a session CAN
//   reach Pages. Measured twice, on 2026-09-14 and again when this edit was made — HTTP 200,
//   1,429,130 bytes, md5 e1bd283b638cdab74941804708987bb2, byte-identical to the shipped
//   artifact, with smoke_built 22/22 against those served bytes. The CONCLUSION above is
//   unchanged and still correct; only the reason was wrong, which is the more dangerous kind of
//   stale comment — it justified the limitation with a fact that had expired, so a reader
//   re-deriving it would have found the justification gone and assumed the limitation gone too.
//   ⚠ A served-bytes check is therefore now POSSIBLE. Building one is deliberately OUT OF SCOPE:
//   turning H into a live-serving check is a design change with its own failure modes (Pages
//   caching, mid-deploy windows). The measurement is recorded here because it is what a future
//   scope for that check would need as its premise.
console.log("\nH. Provenance \u2014 what GitHub holds vs what the CHANGELOG claims (independent path)");
{
  const RAW = "https://raw.githubusercontent.com/stextor/danger-close/main";
  const chPath = join(CLONE, "CHANGELOG.md");
  if (!existsSync(chPath)) {
    skipped("H-1: provenance cross-check", "no CHANGELOG.md in the clone");
  } else {
    const ch = readFileSync(chPath, "utf8");
    // Newest entry only. The provenance line (OPERATIONS §G, from v5.12) ends that entry and
    // carries both md5s; older entries have their own and must not be matched.
    // ⚠ Slice FROM the newest `## v` heading, not from the top of the file. The original sliced
    // from byte 0, which was correct only while the newest version entry was also the FIRST
    // entry. On 2026-08-28 five `## Unreleased — qa/ only:` entries were added above v5.53 —
    // legitimately, that is the house convention for ops work — and each correctly quoted the
    // v5.53 source hash. That widened this window to include them, and H-1 then PASSED against a
    // v5.53 provenance line whose md5 had been corrupted, because the hash was still findable
    // elsewhere in the window. Caught by testing it before shipping the entries that caused it.
    //
    // The lesson is the one this release cycle keeps re-teaching: when a check's INPUTS change,
    // the check can quietly start asserting something weaker than its name claims. Ask what it
    // would take to fail, every time it passes.
    // ⚠ v6.05 (2026-10-12): the window ENDS at the next heading of ANY kind. It ended at the next `## v` heading, so an app release
    //   shipped after ops packages (`## ops …` entries, which quote the build they leave current) read those entries too — found in the
    //   v6.05 rehearsal, where H-1/H-2 passed against the PRIOR build's md5s quoted by the 2026-10-11 ops entries, the shape above again.
    const firstHeading = ch.indexOf("\n## v");
    const end = firstHeading >= 0 ? ch.indexOf("\n## ", firstHeading + 1) : -1;
    const head = firstHeading >= 0 ? ch.slice(firstHeading, end > 0 ? end : undefined) : ch;
    const hashes = [...head.matchAll(/\b([0-9a-f]{32})\b/g)].map(m => m[1]);
    const version = (/^## (v[0-9][^\s—-]*)/m.exec(ch) || [, "?"])[1];
    if (hashes.length < 2) {
      skipped("H-1: provenance cross-check",
        `newest CHANGELOG entry (${version}) carries ${hashes.length} md5(s); need the source+built pair`);
    } else {
      let fetched = null;
      try {
        const get = u => execFileSync("curl", ["-fsSL", "--max-time", "25", u],
          { maxBuffer: 1 << 28, encoding: "buffer" });
        fetched = {
          src: createHash("md5").update(get(`${RAW}/src/DangerClose.jsx`)).digest("hex"),
          built: createHash("md5").update(get(`${RAW}/index.html`)).digest("hex"),
        };
      } catch (e) {
        // Offline is a legitimate state; a silent pass is not. Skip loudly, per this file's idiom.
        skipped("H-1: provenance cross-check", `could not reach raw.githubusercontent.com (${e.code || "fetch failed"})`);
      }
      if (fetched) {
        const set = new Set(hashes);
        ck(`H-1: served source md5 appears in the newest CHANGELOG entry (${version})`,
          set.has(fetched.src), `fetched ${fetched.src.slice(0, 8)}, entry lists ${hashes.map(h => h.slice(0, 8)).join(" ")}`);
        ck(`H-2: served built index.html md5 appears in the newest CHANGELOG entry (${version})`,
          set.has(fetched.built), `fetched ${fetched.built.slice(0, 8)}, entry lists ${hashes.map(h => h.slice(0, 8)).join(" ")}`);
        // The 66db033 shape: both individually plausible, but taken from different releases.
        // Also compare to the clone — a mismatch here means the clone and the raw path disagree,
        // which is either a mid-push window or a cache, and is worth saying out loud either way.
        const cs = existsSync(join(CLONE, "src/DangerClose.jsx")) ? md5(join(CLONE, "src/DangerClose.jsx")) : null;
        const cb = existsSync(join(CLONE, "index.html")) ? md5(join(CLONE, "index.html")) : null;
        ck("H-3: the independent path and the clone agree on both artifacts",
          cs === fetched.src && cb === fetched.built,
          `clone src=${(cs || "?").slice(0, 8)} raw src=${fetched.src.slice(0, 8)} | clone built=${(cb || "?").slice(0, 8)} raw built=${fetched.built.slice(0, 8)}`);
      }
    }
  }
}

// ── I · SCOPE STATUS LINES (added 2026-08-28, decision D-2 route B2) ─────────────────────
// A scope's status line is written by the session that drafts it and read by every session after;
// nothing in the release path makes it expire. Swept 2026-08-26: nine live-looking, SEVEN already
// shipped, two saying DO NOT PROCEED about shipped work. Swept again 2026-08-28: twelve, one
// reading BUILD GATE OPEN about work shipped twenty-nine releases earlier.
//
// ⚠ This REPORTS; it does not decide, and that is deliberate. The obvious automation — "the scope
// names a version, that version is in the CHANGELOG, so retire it" — is UNSOUND. `## v5.34` is in
// the CHANGELOG, but v5.34 narrowed mid-build ("backed out and held for v5.35") and the work
// re-landed at v5.36; that test would have written a false history automatically, at every ship.
// Resolving a candidate means reading what the release actually shipped. A machine can find the
// candidates; only a person can close them.
//
// The OPEN list below is the allowlist, and it lives HERE rather than in a document on purpose: a
// scope that is neither retired nor listed fails this check, so adding one without classifying it
// is loud. Keep it short, and delete from it when a scope is retired.
console.log("\nI. Scope status lines \u2014 candidates for retirement (reports, does not decide)");
{
  const docs = join(CLONE, "docs");
  if (!existsSync(docs)) {
    skipped("I-1: scope status-line sweep", "no docs/ in the clone");
  } else {
    // ⚠ AN ENTRY HERE NEEDS THE SAME CONTENT CHECK A RETIREMENT DOES. Read the scope's premises
    //   against the CURRENT source and decide whether they still hold. A status line is evidence
    //   of what was true when it was written, nothing more.
    //   THE INSTANCE THAT EARNED THIS. Two entries were added at v5.54 on the strength of a
    //   session brief's classification, with no content check, in the release whose entire lesson
    //   was that status lines go stale. Both named scopes whose work had ALREADY SHIPPED —
    //   `SCOPE_v5_40_disclosures_and_mechanics` at v5.40 and `SCOPE_FIX_tidyup_six` across
    //   v5.42–v5.47. I-2 would have caught both. This list excused them, for four releases.
    //   Removed at v5.57.1 after re-verifying every premise by content against v5.57.
    const OPEN = new Set([
      "SCOPE_STANDING_AUDIT.md",                  // not a build scope at all (OPERATIONS §K)
      // ── ADDED at the v6.66 ship (2026-12-27): OPEN-because-HALF-BUILT. Release 1 (D-99) shipped at v6.66; Release 2 (the line, the room and the fill button) is
      //    decided and not built. Remove it in the package that builds Release 2 and marks the scope FULFILLED.
      "SCOPE_INCOME_VIEW.md",
      // ── REMOVED at the v6.65 ship (2026-12-26): "SCOPE_ROTH_BY_YEAR.md" — added at the v6.62 ship as OPEN-because-HALF-BUILT. v6.65 built its Release 2,
      //    marked the scope FULFILLED with its §10 build record, and removed this entry in the same package, as its own entry required.
      // ── REMOVED at the v6.53 ship (2026-12-19): "SCOPE_D82_STREAMS_TODAYS_DOLLARS.md" — added 2026-12-19 (ops package of that date) as
      //    OPEN-because-UNDECIDED. DQ-1 to DQ-4 decided (a) the same day; v6.53 built it, marked the scope FULFILLED with its §8 build
      //    record, and removed this entry in the same package, as its own entry required.
      // ── REMOVED at the v6.52 ship (2026-12-19): "SCOPE_D81_PENSION_TODAYS_DOLLARS.md" — added 2026-12-18 as OPEN-because-UNDECIDED.
      //    DP-1 to DP-4 decided (a) on 2026-12-19; v6.52 built it, marked the scope FULFILLED with its §8 build record, and removed this
      //    entry in the same package, as its own entry required.
      // ── REMOVED at the v6.51 ship (2026-12-18): "SCOPE_F37_D56_D79.md" — added 2026-11-16 as OPEN-because-UNBUILT (DN-1 to DN-5
      //    decided). v6.51 built it, marked the scope FULFILLED with its §8 build record, and removed this entry in the same package, as its
      //    own entry required.
      // ── REMOVED at the v6.50 ship (2026-12-18): "SCOPE_D78_CLAIM_AT_62.md" — added in the ops package of 2026-11-16 as OPEN-because-UNBUILT
      //    (DM-1 to DM-3 decided). v6.50 built it, marked the scope FULFILLED with its §8 build record, and removed this entry in the same
      //    package, as its own entry required.
      // ── REMOVED at the v6.49 ship (2026-12-07): "SCOPE_TY2027_REFRESH_V633_V634.md" — added at the v6.33 ship as OPEN-because-HALF-BUILT
      //    (v6.33 built the year-keyed tables; the 2027 figures waited on the IRS and CMS, renumbered fifteen times). v6.49 built the second
      //    half, marked the scope FULFILLED with its §9 build record, and removed this entry in the same package, as its own entry required.
      // ── REMOVED in the second ops package of 2026-10-19: "SCOPE_UNPOOL_QA_CODE.md" — added that morning as OPEN-because-UNDECIDED;
      //    Steve took DC-1 to DC-4 as recommended the same day, the package built it, marked the scope FULFILLED with its §6 build
      //    record, and removed this entry in the same package, as its own expiry note required.
      // ── REMOVED at the v6.20 ship: "SCOPE_D40_MC_TAX_V620.md" — added at the v6.19 ship as OPEN-because-UNBUILT (decided, waiting one
      //    release for the calendar); v6.20 built it, marked it FULFILLED with its §7 build record, and removed this entry in the same
      //    package, as its own expiry note required.
      // ── REMOVED at the v5.95 ship: "SCOPE_D12_PLAN_TYPE_PER_PERSON.md" — FULFILLED (all three phases), un-pooled, repo-only; the removal
      //    shipped in the same package that marked it FULFILLED, as its own entry required.
      // ── REMOVED at the v5.74 ship: "SCOPE_TAXES_DRAWDOWN.md". The release built it: Engines B and C consume
      //    Engine D's spending draws through ONE shared bridge, `withdrawalPlanSeries`, and recompute the Traditional
      //    balance from those draws at their OWN growth. That is D-2 as QUALIFIED by D-9 — "the path recomputed from
      //    the draws", not D's path copied — and it is NOT the A1 fallback this entry warned about. The entry's own
      //    expiry text ("consume Engine D's draw series and balance path") predates D-9, which is the stale-reason
      //    shape this block keeps recording, caught this time at removal. The scope carries its FULFILLED marker in its
      //    first 12 lines and its build record (§12), leaves the pool, and stays in docs/ — all in this same package.
      // ── REMOVED by the 2026-09-14 t21 Section F ops package: "SCOPE_HOUSEKEEPING_THREE.md". Its last item, B,
      //    is answered and closed; the scope carries its RETIRED marker and its build record in this same package.
      //    ⚠ The answer was NOT the coverage the item asked for. Re-measured by AST, twelve acorn-parsing tools are
      //    uncovered, and ZERO of them are reachable by `fixture.jsx` — `census_p1.cjs` runs against it but answers
      //    zero to all fifteen of its questions, so a sabotaged copy produces byte-identical output. Item B closed on
      //    DISCLOSURE plus a header pin; the fixture-design work it would need is a separate scope if it is ever wanted.
      // ── REMOVED at the v5.70 ship: "SCOPE_B3_KEYLESS_AI_ROUTE.md". The release built it; the scope carries its RETIRED
      //    marker, and its manifest hash row left (D-3), in the same package.
      // Added v5.61, REWRITTEN 2026-09-04, REASON CORRECTED 2026-09-07. The entry is right and
      // its reason has now gone stale TWICE, which is the point of this comment.
      //   2026-09-04: reason changed from "awaiting D-2 and D-3" to "approved, unbuilt", and the
      //   expiry was written as WHEN THE FIELD SHIPS — phrased for a single shipping moment.
      //   2026-09-07: that expiry was already wrong when it was written. The scope converts FIVE
      //   states ONE PER RELEASE, so it ships five times. v5.65 built the CONNECTICUT half; the
      //   field has shipped and the scope is still legitimately OPEN. An expiry that assumed one
      //   moment would have had to be rewritten four more times, so it is restated as a COUNT.
      // ⚠ NOW EXPIRES WHEN THE LAST OF THE FIVE CONVERTS — NM, RI, VA and NJ remain unconditional
      // as of v5.65. Nothing here can detect that: I-3 fires only on an entry naming a file that
      // is GONE, and this file will still be there. A person removes it, in the release that
      // converts the fifth state — the same mechanism, and the same warning shape, as the
      // SCOPE_ROTH_FICA_OTHERORD entry removed below.
      // ⚠ REASON ROLLED 2026-09-09: NEW JERSEY SHIPPED AT v5.67, so this read "THREE left" while
      // two remain. That is the FOURTH reason in this block to rot while its entry stayed correct,
      // exactly as the comments above predict, and it is rolled here rather than left to the fifth.
      // ⚠ REASON ROLLED AT v5.68: VIRGINIA SHIPPED, so ONE left. Expires when Rhode Island converts.
      // ── REMOVED at the v5.69 ship: "SCOPE_INCOME_CONDITIONING.md". Rhode Island converted, the last of the five;
      //    the scope carries its RETIRED marker in the same package. Its expiry was stated as a COUNT — "ONE left" —
      //    and the count reached zero here. Removed together with SCOPE_RI_POPULATE.md below, as both entries required.
      // Added 2026-09-09; REASON ROLLED the same day, which is the point. It was added as "OPEN and
      // explicitly NOT BUILDABLE" while its §6 carried two decisions that measurement had REOPENED.
      // Both were settled hours later, so the entry is now OPEN-because-UNBUILT, not OPEN-because-
      // -undecided — a materially different state, and the block above records three earlier reasons
      // that rotted precisely by not being rolled when the underlying fact moved.
      // ── REMOVED at the v5.68 ship: "SCOPE_VA_POPULATE.md", added 2026-09-09. Its entry named its
      // own expiry — "when Virginia is built" — and said both edits belong in that release. Virginia
      // shipped at v5.68, the scope carries its RETIRED marker in the same package, and the entry
      // above was rolled to ONE left. The two halves shipped together.
      // Added 2026-09-10 (ops package). The Rhode Island populate scope, the fifth and last under
      // SCOPE_INCOME_CONDITIONING. All six of its decisions were approved the day it was written, so it is
      // OPEN-because-UNBUILT, not OPEN-because-undecided. ⚠ EXPIRES AT THE RHODE ISLAND BUILD, TOGETHER WITH
      // THE SCOPE_INCOME_CONDITIONING ENTRY ABOVE: that release retires BOTH scopes and must remove BOTH
      // entries in the same package — the two-halves rule recorded in the removal notes below.
      // ── REMOVED at the v5.69 ship: "SCOPE_RI_POPULATE.md", added 2026-09-10. Its entry named its own expiry — the
      //    Rhode Island build — and the scope is RETIRED with a §10 build record in the same package.
      // ── REMOVED at the v5.72 ship (2026-09-15): "SCOPE_STATE_SET_SELECTOR.md" and "SCOPE_IMPORT_HARDENING.md",
      //    TOGETHER, as the second entry's own note required. Both entries named their expiry — the structural
      //    field shipping, and the build that retires the import scope — and v5.72 is both: it ships
      //    `incomeLimitedInLaw` (S-2) and H-1…H-6 with D-10. Both scopes carry RETIRED markers and §10 build
      //    records in this same package. The two halves shipped together.
      // ── REMOVED 2026-09-14 (this package): "SCOPE_RELEASE_GATES_AND_HOUSEKEEPING.md", added earlier
      // the same day and one package LATE — the scope shipped without its entry and I-2 went red naming
      // it, which is the gate working as designed. Its entry named its own expiry: "EXPIRES AT THE BUILD
      // THAT RETIRES IT — the ops package fixing D-1's completeness gap and B-2's name match." That
      // condition is MET by this package, which builds D-1, D-2, B-2, F-4 and both OPERATIONS traps.
      //   ⚠ THE TWO HALVES SHIP TOGETHER, as every removal note in this block requires: the entry goes
      //   and the scope carries its RETIRED marker with a §10 build record in this same package. Nothing
      //   here could have caught a missed removal — I-3 fires only on an entry naming a file that is
      //   GONE, and the scope is still present carrying its marker. A person removed it, which the
      //   entry's own text said was the only mechanism there is.
      // ── REMOVED at v5.71 (2026-09-13): "SCOPE_A3_DRAFT_AUTOSAVE.md", added 2026-09-12 with the
      // scope itself. Its entry named its own expiry — "EXPIRES AT THE v5.71 BUILD, which retires it
      // with a build record" — and that condition is MET: v5.71 builds A-3, A-6 and F-3, and the
      // scope ships RETIRED with a §10 build record in this same package.
      //   ⚠ THE TWO HALVES SHIPPED TOGETHER, as the SCOPE_TREE_AND_POOL_HOUSEKEEPING note below
      //   requires. Nothing here could have caught a missed removal: I-3 fires only on an entry
      //   naming a file that is GONE, and this file is still present carrying a RETIRED marker. The
      //   entry's own text said "a person removes it", and a person did.
      // ⚠ The comment that used to sit here described SCOPE_TREE_AND_POOL_HOUSEKEEPING.md and was
      // orphaned when that entry was removed on 2026-09-07; it is folded into the removal note
      // below rather than left pointing at nothing.
      // ── REMOVED 2026-09-07 (sixth package): "SCOPE_TREE_AND_POOL_HOUSEKEEPING.md", added
      // 2026-09-04. Its entry named its own expiry — "Expires when BOTH of those are done", meaning
      // H-3 and the third scope-status sweep. H-3 closed in the third package of 2026-09-07 and the
      // sweep ran in the fifth, so the condition was MET and the entry was removed in the next
      // package, together with the scope's retirement.
      //   ⚠ THE TWO HALVES MUST SHIP TOGETHER. This file's first 12 lines are all I-2 reads, so
      //   dropping the allowlist entry while the scope still reads "OPEN — NOT YET BUILT" turns a
      //   correct retirement into a red gate, and retiring the scope without dropping the entry
      //   leaves a permanent excuse behind. They shipped together.
      //   ⚠ Its reason had ALREADY gone stale once, on 2026-09-07, for the same cause as the
      //   INCOME_CONDITIONING entry above: it was written expecting H-2 to be a single act, and H-2
      //   took two sessions with K-8 red in between. That is the THIRD entry in this block whose
      //   REASON rotted while the entry itself stayed correct, and I-3 can see none of them — I-3
      //   fires only on an entry naming a file that is GONE. Only a person retires this class.
      // ── REMOVED 2026-09-04 at the v5.63 ship: "SCOPE_ROTH_FICA_OTHERORD.md". Its entry was
      // added 2026-09-03 with the note that it EXPIRES THE MOMENT v5.63 SHIPS and that I-3
      // could not catch it going stale, since I-3 only fires on an entry naming a file that is
      // gone and that file would still be there. v5.63 shipped; the scope is marked FULFILLED
      // and is now caught by the RETIRED regex like any other closed scope. The expiry was
      // honoured by a person reading the note, which is the only mechanism there is for this
      // class of entry — leave the warning shape on any future one.
    ]);
    const RETIRED = /\bRETIRED\b|\bSUPERSEDED\b|\bFULFILLED\b/;
    // ⚠ The INVENTORY is post-ship too, not just the reading of each file. A scope the package
    // ADDS does not exist in the clone, so a clone-only listing makes I-3 report it as an
    // allowlist entry naming a nonexistent scope — which is what happened the first time this
    // release was packaged, on its own new scope. I-2 was fixed to read the post-ship tree and
    // I-3 was left reading the pre-ship one; the two must agree on what "the tree" means.
    const fromClone = readdirSync(docs).filter(f => /^SCOPE_.*\.md$/.test(f));
    const ghDocs = join(GH, "docs");
    const fromPkg = existsSync(ghDocs)
      ? readdirSync(ghDocs).filter(f => /^SCOPE_.*\.md$/.test(f))
      : [];
    const scopes = [...new Set([...fromClone, ...fromPkg])].sort();
    // ⚠ Read each scope from the PACKAGE when the package replaces it, and from the clone
    // otherwise — i.e. evaluate the tree AS THIS PACKAGE WILL LEAVE IT. Reading the clone alone
    // was the first draft and it was wrong in the worst direction: a release that retires a scope
    // would be marked red BY the retirement it is shipping, so every well-behaved package would
    // trip this check and it would be trained into noise within two releases. The question worth
    // asking is not "is the tree clean now" but "will the tree be clean once this lands."
    const shipped = f => {
      const p = join(GH, "docs", f);
      return existsSync(p) ? p : join(docs, f);
    };
    // A sweep that finds no scopes is a green reading from an empty set (OPERATIONS §B2). Say so.
    ck("I-1: the scope sweep actually found scopes to sweep", scopes.length > 0, `${scopes.length} found`);
    const unclassified = [];
    for (const f of scopes) {
      if (OPEN.has(f)) continue;
      // Read the head only: a retirement marker belongs at the top, where a reader meets it.
      const head = readFileSync(shipped(f), "utf8").split("\n").slice(0, 12).join("\n");
      if (!RETIRED.test(head)) unclassified.push(f);
    }
    ck("I-2: every scope is retired/superseded/fulfilled or on the OPEN allowlist, AS THIS PACKAGE LEAVES THE TREE",
      unclassified.length === 0,
      unclassified.length ? `unclassified: ${unclassified.join(", ")} \u2014 read what the release SHIPPED, not the version number` : "");
    // The allowlist is itself a claim that expires. A stale entry is the same defect one level up.
    const ghosts = [...OPEN].filter(f => !scopes.includes(f));
    ck("I-3: no OPEN-allowlist entry names a scope that no longer exists",
      ghosts.length === 0, ghosts.join(", "));
    console.log(`     (informational: ${scopes.length} scopes, ${OPEN.size} held open by name)`);
  }
}

// ── verdict ──────────────────────────────────────────────────────────────────────────────
// ── J · the POOL, after the upload ───────────────────────────────────────────────────────
// Optional 4th argument: a directory holding the project-knowledge pool. Everything above runs
// BEFORE the upload and cannot see what actually landed. Four separate post-ship corrections in
// August 2026 were all caught by hand-diffing rather than by a gate; this is that diff, gated.
if (POOL && existsSync(POOL)) {
  console.log("\nJ. Pool \u2014 what actually landed in project knowledge");
  const kn = join(ROOT, "knowledge");
  if (!existsSync(kn)) {
    skipped("J-1: knowledge/ vs the pool", "this package has no knowledge/ half");
  } else {
    const absent = [], stale = [];
    for (const f of walk(kn)) {
      const there = join(POOL, f);
      if (!existsSync(there)) absent.push(f);
      else if (md5(join(kn, f)) !== md5(there)) stale.push(f);
    }
    ck("J-1: every knowledge/ file reached the pool", absent.length === 0, absent.join(" | "));
    ck("J-2: and none of them landed STALE \u2014 the pool is add-only, so a same-name upload " +
       "without the delete first leaves the OLD copy in place",
      stale.length === 0, stale.join(" | "));
    // 2026-09-28 (SCOPE_SINGLE_SOURCE_POOL): the pool keeps ONE source — the current — and one dom entry; the prior
    // build is read from the repo's history by its recorded md5 (mk_runfolder.sh). Until then these asserted TWO of each.
    // A pool holding two sources now means the outgoing one was not deleted at the rotation.
    const legs = readdirSync(POOL).filter(f => /^DangerClose-v\d_\d+\.jsx$/.test(f)).sort();
    ck("J-3: the pool holds exactly ONE source (the prior build lives in the repo's history)",
      legs.length === 1, legs.join(", ") || "none");
    // ── J-4 RETIRED 2026-10-19 (second ops package of the day, docs/SCOPE_UNPOOL_QA_CODE.md). It asserted exactly ONE
    //    dom entry in the pool; from that package no qa/ file is pooled, dom entries included, and J-6 below owns the
    //    question. The ID is not reused.

    // ── J-5 · A FILE THAT SHOULD HAVE *LEFT* THE POOL (F-2, added 2026-09-14) ─────────────
    // J-1..J-4 assert PRESENCE and rotation. Nothing asserted ABSENCE, so a document retired
    // from the repo could sit in the pool indefinitely: §A2's both-direction check reports it
    // as a pool-only file — drift — and the manifest keeps advertising a file nobody should
    // open. §G calls deletion a THREE-place operation for exactly this reason, and the third
    // place had no gate.
    //
    // THE DECLARATION (decision D-3): a `RETIRE: <name>` line in MANIFEST.txt, one per line.
    // ⚠ NOT the README-FIRST delete-first list, which was the other candidate. That list means
    // "delete, then upload the new copy"; this means "delete and do NOT replace". Two different
    // meanings in one section is how the index.html name confusion started, and B-2 spent a
    // release firing on a legitimate file because one name was doing two jobs.
    // ⚠ NOT derived from "no repo counterpart and no manifest row" either: K-9 already requires
    // every pool file to carry a row, so a derived rule would let a K-9 repair silently satisfy
    // this one. An explicit declaration cannot be satisfied by accident.
    //
    // ⚠ PHASE-SPLIT, for the same reason D-1 is. Pre-ship the file is still in the pool and
    // SHOULD be — the assertion is only that the declaration is not a typo, because a RETIRE:
    // line naming a file that was never there is a no-op that reads exactly like a success.
    // Post-ship it must be GONE. A gate that only ever ran post-ship would be silent in the
    // phase where a typo is still cheap to fix.
    const retires = [..._man0.matchAll(/^\s*RETIRE:\s*(\S+)\s*$/gm)].map(m => m[1]);
    if (retires.length) {
      const stillThere = retires.filter(f => existsSync(join(POOL, f)));
      if (PHASE === "post-ship") {
        ck(`J-5 (post-ship): every RETIRE: file is GONE from the pool (${retires.length} declared)`,
          stillThere.length === 0, `still present: ${stillThere.join(", ")}`);
      } else {
        ck(`J-5 (pre-ship): every RETIRE: file is currently IN the pool, so the declaration is not a typo (${retires.length} declared)`,
          stillThere.length === retires.length,
          `declared but not in the pool \u2014 check the spelling: ${retires.filter(f => !existsSync(join(POOL, f))).join(", ")}`);
        if (PHASE === "unknown") {
          console.log("     \u26a0 post-ship complement NOT EVALUATED (phase unknown) \u2014 " +
            "the retirement is UNVERIFIED until this is re-run after upload.");
        }
      }
    } else {
      console.log("     (informational: no RETIRE: lines in MANIFEST \u2014 nothing leaves the pool)");
    }

    // ── J-6 · NO qa/ FILE IN THE POOL (2026-10-19, with B-4; replaces J-4) ───────────────────────────────────────────
    // B-4 stops a package shipping a qa file to knowledge/; this is the pool's half. Phase-split like J-5: POST-SHIP the
    // pool holds no qa file at all. PRE-SHIP a qa file may still be there, but only if THIS package declares it RETIRE: —
    // so the package that un-pools the suite is judged on whether it will leave the pool clean, and a later package that
    // finds a stray qa file in the pool is red until it retires it.
    {
      const qaPool = readdirSync(POOL).filter(isQaName).sort();
      if (PHASE === "post-ship") {
        ck("J-6 (post-ship): the pool holds no qa/ file \u2014 qa/ is repo-only from 2026-10-19",
          qaPool.length === 0, `${qaPool.length} still pooled: ${qaPool.join(", ")}`);
      } else {
        const undeclared = qaPool.filter(f => !retires.includes(f));
        ck(`J-6 (pre-ship): every qa/ file still in the pool is declared RETIRE: by this package (${qaPool.length} in the pool)`,
          undeclared.length === 0, `not declared, so the pool keeps them: ${undeclared.join(", ")}`);
      }
    }
  }
}


// ── K · the MANIFEST vs external truth (added 2026-09-03, ops item D-4) ──────────────────
//
// WHY THIS EXISTS, and why it is NOT the check D-4 asked for. D-4 was carried for ELEVEN releases
// as "nothing compares the manifest's two build tables," and PROJECT_KNOWLEDGE_INDEX.md's own
// Prior-build table proposed the remedy: "a one-line package_check assertion would close it."
//
// At the v5.61 ship the manifest was omitted from the release package, so NEITHER table rolled.
// Run against that defect, the proposed assertion PASSES: Current v5.60 / Prior v5.59 is a
// perfectly self-consistent pair. So does "the Current table's md5 matches the pool file it
// names" — the manifest was internally coherent while describing the wrong build entirely.
//
// Internal consistency is the one property a not-updated-at-all manifest preserves. So every
// check below that can catch that class anchors the manifest to EXTERNAL truth: the clone's
// CHANGELOG, the clone's source and artifact, and the pool's actual contents. Had D-4 been built
// as described, it would have shipped green through the defect that motivated it and been
// trusted. That is §B2 one level up — a check carried on an untested description of what it
// would catch.
console.log("\nK. Manifest — PROJECT_KNOWLEDGE_INDEX.md vs the clone and the pool");
{
  // ⚠ Read the manifest the package WILL LEAVE, not the one already there. A package whose whole
  // job is to correct this document would otherwise be failed BY the correction it is shipping, and
  // every well-behaved manifest fix would trip K and train it into noise within two releases. This
  // is the identical mistake I-2's own comment records making and fixing on its first draft; it was
  // made again here, on the first package section K was run against, and caught the same way.
  // Order: the package's github/ copy, then knowledge/, then the pool, then the clone.
  const mCands = [join(GH, "PROJECT_KNOWLEDGE_INDEX.md"), join(KN, "PROJECT_KNOWLEDGE_INDEX.md"),
                  POOL && join(POOL, "PROJECT_KNOWLEDGE_INDEX.md"),
                  CLONE && join(CLONE, "PROJECT_KNOWLEDGE_INDEX.md")];
  const mPath = mCands.find(p => p && existsSync(p));
  if (!mPath) {
    skipped("K-1..K-9: manifest checks", "no manifest in the package, the pool or the clone");
  } else {
    const src = mPath.startsWith(GH) ? "the package's github/" : mPath.startsWith(KN) ? "the package's knowledge/"
              : (POOL && mPath.startsWith(POOL)) ? "the pool" : "the clone";
    console.log(`     (reading the manifest from ${src})`);
    const M = readFileSync(mPath, "utf8");
    // Build tables are pipe rows under a heading. Read the FIRST table after each heading only:
    // both sections carry historical rolled-notes below them and those must not be parsed.
    const table = heading => {
      const i = M.indexOf(heading);
      if (i < 0) return null;
      const out = {};
      for (const line of M.slice(i, i + 800).split("\n")) {
        const m = line.match(/^\|\s*([^|]+?)\s*\|\s*(.+?)\s*\|\s*$/);
        if (!m) continue;
        const k = m[1].replace(/`/g, "").trim(), v = m[2].replace(/[`*]/g, "").trim();
        if (k && k !== "Field" && !/^-+$/.test(k)) out[k] = v;
      }
      return Object.keys(out).length ? out : null;
    };
    const C = table("## Current build"), P = table("## Prior build");
    if (!C || !P) {
      ck("K-0: both build tables parse", false, "Current or Prior table not found \u2014 headings moved?");
    } else {
      ck("K-0: both build tables parse", true);

      // K-1..K-3 anchor the CURRENT table to the committed tree. These are the three that catch
      // a manifest which simply was not updated.
      // ⚠ CHANGED 2026-09-15 (SCOPE_TOOLING_GAPS_V572 item 2, D-3). K-1..K-3 now read the tree AS THIS
      //   PACKAGE LEAVES IT: the package's github/ copy of each file if it ships one, else the clone. Until
      //   then they read the clone only, so a CORRECT app-release manifest was red pre-upload by construction
      //   (OPERATIONS §I recorded the split as "real and unscoped"), and control P29 — a stale manifest —
      //   could not fire against an app release because K-1 was already red. NOTHING IS SOFTENED: a manifest
      //   that was not rolled still disagrees with the package's own new source and is red pre-upload;
      //   post-upload the two copies are identical, so behaviour there is unchanged; an ops package ships
      //   none of the three and still reads the clone. The detail line names which copy was read.
      if (CLONE && existsSync(CLONE)) {
        const asLeft = (rel) => {
          const g = join(GH, rel);
          return existsSync(g) ? { p: g, from: "package" } : { p: join(CLONE, rel), from: "clone" };
        };
        const chg = asLeft("CHANGELOG.md");
        const clV = (readFileSync(chg.p, "utf8").match(/^## (v[\d._]+)/m) || [])[1];
        ck("K-1: manifest's Current version == the newest CHANGELOG entry (the tree as this package leaves it)",
          C.Version === clV, `manifest ${C.Version}, CHANGELOG ${clV} (read from the ${chg.from})`);
        const srcA = asLeft("src/DangerClose.jsx"), artA = asLeft("index.html");
        const srcP = srcA.p, artP = artA.p;
        ck("K-2: manifest's Current source md5 == src/DangerClose.jsx (the tree as this package leaves it)",
          existsSync(srcP) && C["Source md5"] === md5(srcP),
          `manifest ${C["Source md5"]}, tree ${existsSync(srcP) ? md5(srcP) : "absent"} (read from the ${srcA.from})`);
        ck("K-3: manifest's Current built md5 == index.html (the tree as this package leaves it)",
          existsSync(artP) && C["Built index.html md5"] === md5(artP),
          `manifest ${C["Built index.html md5"]}, tree ${existsSync(artP) ? md5(artP) : "absent"} (read from the ${artA.from})`);
      } else {
        skipped("K-1..K-3: Current table vs the committed tree", "no clone given");
      }

      // K-4..K-6 anchor BOTH tables to the pool. K-4 is what catches a table naming a leg the
      // rotation has already removed.
      if (POOL && existsSync(POOL)) {
        // From 2026-09-28 only the CURRENT table names a pool file; the Prior table's source is in the repo's history.
        const named = [C].map(t => t["Source file in knowledge"]);
        const missing = named.filter(f => !f || !existsSync(join(POOL, f)));
        ck("K-4: the source file the Current table names is in the pool",
          missing.length === 0, missing.join(", "));
        const wrong = [];
        for (const t of [C]) {
          const f = t["Source file in knowledge"];
          if (!f || !existsSync(join(POOL, f))) continue;
          if (md5(join(POOL, f)) !== t["Source md5"]) wrong.push(`${f} (table ${t["Source md5"]}, pool ${md5(join(POOL, f))})`);
        }
        ck("K-5: the Current table's source md5 == the actual md5 of the pool file it names",
          wrong.length === 0, wrong.join(" | "));
        // K-5b: the Prior table's md5 must be a real commit's src/DangerClose.jsx in the clone — the property
        // mk_runfolder.sh now relies on to build the prior leg. A Prior md5 no commit holds cannot be built from.
        if (CLONE) {
          let hit = "";
          try {
            const shas = execFileSync("git", ["-C", CLONE, "log", "--format=%H", "--", "src/DangerClose.jsx"], { encoding: "utf8" }).split("\n").filter(Boolean);
            for (const c of shas) {
              const buf = execFileSync("git", ["-C", CLONE, "show", `${c}:src/DangerClose.jsx`], { maxBuffer: 64 * 1024 * 1024 });
              if (createHash("md5").update(buf).digest("hex") === P["Source md5"]) { hit = c.slice(0, 7); break; }
            }
          } catch (e) { hit = ""; }
          // v5.93: a SHALLOW clone has no history to search, so "no commit has it" would be a false cause. Skip and name the fix;
          // a FULL clone that lacks the md5 still fails. A hit is a pass at any depth.
          let shallow = false;
          try { shallow = execFileSync("git", ["-C", CLONE, "rev-parse", "--is-shallow-repository"], { encoding: "utf8" }).trim() === "true"; } catch (e) { shallow = false; }
          if (!hit && shallow) skipped("K-5b: the Prior table's md5 in the clone's history",
            `the clone is SHALLOW and holds no history to search. Run: git -C ${CLONE} fetch --unshallow — then re-run`);
          else ck("K-5b: the Prior table's source md5 is held by a commit in the clone's history (mk_runfolder.sh builds the prior leg from it)",
            !!hit, hit ? `commit ${hit}` : `no commit has ${P["Source md5"]}`);
        } else skipped("K-5b: the Prior table's md5 in the clone's history", "no clone given");
        const legs = readdirSync(POOL).filter(f => /^DangerClose-v\d_\d+\.jsx$/.test(f)).sort();
        ck("K-6: the pool's one source IS the one the Current table names",
          legs.join() === named.filter(Boolean).sort().join(),
          `pool [${legs.join(", ")}] vs manifest [${named.filter(Boolean).sort().join(", ")}]`);

        // K-8: the §A2 fallback hash table. Its own header records 2026-08-28, when it "VOUCHED
        // for two stale pool files, and the freshness check passed on them." At v5.61, 21 of its
        // 72 hashed rows were wrong. A fallback nobody checks is a fallback that lies.
        // ⚠ TIGHTENED 2026-09-07 (D-C-1 (a)). The matcher was:
        //     /\|\s*`?(<file>)`?\s*\|[^|]*\|?\s*`?([0-9a-f]{32})`?/g
        // whose `[^|]*\|?\s*` let ANY prose sit between the filename and the hash — so a
        // DESCRIPTION row that merely QUOTES an md5 was read as that file's hash row.
        // THE INSTANCE: `MissingFeatures.md`'s index row carries the historical note
        // "RE-PINNED TO v5.48 on 2026-08-25 (`6b30580a…`, tree `ba6d598`)". K-8 read that dated
        // statement about a PAST build as a live hash. It had been accidentally CORRECT for two
        // weeks because the file had not been edited since; the first edit to it turned K-8 red,
        // pointing at a row that is not a row and a hash nobody should ever roll — rolling it
        // would have falsified the record of what the file WAS at v5.48.
        // ⚠ The file also therefore did NOT appear in the "carries no md5 row" set, so
        // `SCOPE_HOUSEKEEPING_THREE.md` Item C listed it as unrowed while this check saw it as
        // rowed. A human and the gate disagreed about the same file, and neither could see the
        // other. That disagreement WAS the defect.
        // The form now required is the row's own cell: `| <file> | <hash> |`, anchored at the
        // start of a line, with the hash cell holding NOTHING BUT the hash. Measured against the
        // live manifest before and after: 73 -> 72 rows, the single dropped entry being the false
        // one, no legitimate row lost and no hash disagreement.
        // ⚠ WIDENED 2026-09-08 (D-1 (a)) — `py` ADDED. THE INSTANCE: the pool holds three Python
        // files and NONE could carry a checkable hash row, so a stale row on any of them was
        // invisible. Measured rather than argued: a scratch manifest given a deliberately stale
        // `oracle_nm.py` row left this check GREEN under the old set and fires under this one.
        // ⚠ THE SET STAYS AN EXPLICIT ALLOWLIST, deliberately (D-1 (a) over (b)). It documents
        // which files the table is FOR; `[A-Za-z0-9]+` would have measured identically — all
        // three candidates see the same 78 rows on the live manifest — and said nothing.
        // ⚠ THIS EXPRESSION EXISTS IN THREE PLACES and they must agree: here, the manifest's D-5
        // count block, and `controls_manifest_rows.py`'s ROW. `qa/tools/row_census.cjs` is the
        // check that they do — run it, do not trust that they were edited together. A fourth copy
        // in `package_check_controls.sh` (P32) is narrower ON PURPOSE and is excluded there.
        const rows = [...M.matchAll(/^\|\s*`?([A-Za-z0-9_.-]+\.(?:mjs|cjs|jsx|js|sh|md|html|json|txt|py))`?\s*\|\s*`?([0-9a-f]{32})`?\s*\|/gm)];
        const seen = new Set(), badHash = [], ghostRow = [];
        // ⚠ FIXED 2026-09-07 — AS THIS PACKAGE WILL LEAVE THE POOL, not as it finds it. THE
        // INSTANCE: the 2026-09-07 manifest-repair package changed `package_check.mjs` and did
        // NOT roll its own hash row. K-8 passed pre-ship and went red the moment the package
        // landed. It could not have done otherwise — it compared the NEW manifest row against
        // the OLD pool copy, and pre-upload those are the two things that are guaranteed not to
        // correspond. **A row for a file the package is replacing is exactly the row most likely
        // to need rolling, and it was the one row K-8 structurally could not check.**
        // Third instance of the shape I-2 and E-1b were fixed for; see E-1b's note.
        for (const [, f, h] of rows) {
          if (seen.has(f + h)) continue; seen.add(f + h);
          const shipped = join(KN, f);                 // the package's own knowledge/ copy, if any
          const there = existsSync(shipped) ? shipped : join(POOL, f);
          if (!existsSync(there)) { ghostRow.push(f); continue; }
          if (md5(there) !== h) badHash.push(f + (there === shipped ? " (vs the package's own copy)" : ""));
        }
        ck("K-8: every hashed manifest row matches its pool file, and names a file that exists",
          badHash.length === 0 && ghostRow.length === 0,
          [badHash.length ? `stale: ${badHash.join(", ")}` : "",
           ghostRow.length ? `not in pool: ${ghostRow.join(", ")}` : ""].filter(Boolean).join(" | "));

        // K-9: §G requires every pool file listed explicitly — "never elide a range with '…',
        // because a file inside the ellipsis becomes invisible." 14 pool files were unnamed at
        // v5.61, eleven of them predating it.
        const unlisted = readdirSync(POOL).filter(f => !M.includes(f));
        ck("K-9: every pool file is named somewhere in the manifest (\u00a7G: list every file explicitly)",
          unlisted.length === 0, unlisted.join(", "));

        // K-12 (ops 2026-10-12, E-29 (g), docs/SCOPE_E29_BCGI_OPS.md): THE MANIFEST -> POOL DIRECTION, FOR EVERY ROW. K-8 checks hashed
        // rows with a plain name; K-9 runs pool -> manifest. A row naming a file that has LEFT the pool, with no hash, was seen by
        // nothing — 22 of 24 stale rows on 2026-09-04 were of that kind, and 50 rows carried no word saying they were repo-only when
        // this was built. Every row of the three indexing sections (`| \`name\` | …`; the Retirement list and every other section are
        // excluded — they name files that have left on purpose) must name a pool file OR say why not, in one of two exact phrases:
        // `repo-only`, or `in neither the repo nor the pool` (a history row for a file that was never committed). A closed
        // vocabulary, not a loose match: the naive form fires on every legitimate repo-only row, and a loose one would excuse a stale
        // row that merely mentions the repo. ⚠ The ID K-10 that E-29 proposed is taken (TESTING's Current-build line), as is K-11.
        // Negative-controlled by P74 (an unmarked row for a file not in the pool must fire) and P75 (the same row marked must not).
        {
          // 2026-10-19: "## Test and harness file hashes" moved to docs/MANIFEST_ARCHIVE_test_hash_table_to_v6_20.md (repo-only); its
          // successor, holding only the pooled files' rows, is "## Pooled file hashes".
          const SECS = ["## Pooled file hashes", "## Everything else in knowledge", "## Audit findings and scopes"];
          const poolSet = new Set(readdirSync(POOL)), stale = [];
          let inSec = false;
          for (const line of M.split("\n")) {
            if (line.startsWith("## ")) { inSec = SECS.some(h => line.startsWith(h)); continue; }
            if (!inSec) continue;
            const m = /^\|\s*`([^`]+)`\s*\|(.*)$/.exec(line);
            if (!m || poolSet.has(m[1])) continue;
            if (/repo-only|in neither the repo nor the pool/i.test(m[2])) continue;
            stale.push(m[1]);
          }
          ck("K-12: every manifest row names a pool file, or says it is repo-only (or in neither) \u2014 the manifest -> pool direction",
            stale.length === 0, stale.join(", "));
        }
      } else {
        skipped("K-4..K-6, K-8, K-9, K-12: manifest vs the pool", "no pool given \u2014 this is the POST-SHIP half");
      }

      // K-7 is D-4 EXACTLY AS ORIGINALLY FRAMED, and it is kept deliberately underneath a warning.
      // \u26a0 IT DOES NOT FIRE on a manifest that was never updated: if neither table rolls they stay
      // mutually consistent, which is precisely the v5.61 defect. It DOES catch the other real
      // case \u2014 one table rolled and the other not \u2014 which ran for SEVEN releases before v5.59
      // caught it by eye. Ship it, but never as the manifest's only guard: K-1..K-6 are the ones
      // that catch a stale-in-both-tables manifest. The danger was never this assertion; it was
      // believing it sufficient.
      const num = v => Number(String(v).replace(/[^\d]/g, ""));
      // v5.93: version numbers that were NEVER RELEASED, each with its reason, so "one below" steps over them. Without this K-7 reds on
      // every correct v5.91 -> v5.93 manifest. A NAMED exception, not a looser rule: v5.90 -> v5.93 still fails.
      const NEVER_RELEASED = new Map([[592, "v5.92 skipped: its suite tag `v592` is the retired v5.9.2 leg's (OPERATIONS \u00a7G, the registry shapes)"]]);
      let _below = num(C.Version) - 1; while (NEVER_RELEASED.has(_below)) _below--;
      ck("K-7: Prior is exactly one release below Current (WEAK \u2014 cannot see a both-tables-stale manifest; see K-1..K-6)",
        num(P.Version) === _below, `Current ${C.Version}, Prior ${P.Version}` + (_below !== num(C.Version) - 1 ? ` (expected ${_below}: ${NEVER_RELEASED.get(num(C.Version) - 1)})` : ""));
    }
  }
}

// ── K-10, K-11 · the two present-tense lines that kept going stale (added at v5.78, SCOPE_IRMAA_TOP_TIER T-3) ──────
// Neither reads the pool, so both run PRE-SHIP. App releases only: an ops package does not move either line.
// K-10: TESTING.md's "Current build" sentence outlived its release FOUR times (v5.71; v5.73–v5.74; v5.75–v5.76) — each
//   caught by eye at a later build, never by a check.
// K-11: the manifest's lead ship note was skipped by BOTH v5.75 and v5.76; the block kept leading with a v5.74-era note.
if (KIND === "app-release") {
  const pkgVer = (/^danger-close-v(\d+\.\d+)/.exec(basename(ROOT)) || [])[1];
  const tst = join(GH, "TESTING.md"), idx = join(GH, "PROJECT_KNOWLEDGE_INDEX.md");
  const tVer = existsSync(tst) ? (/\*\*Current build: v(\d+\.\d+)\*\*/.exec(readFileSync(tst, "utf8")) || [])[1] : undefined;
  ck("K-10: TESTING.md ships, and its \"Current build\" line names this package's version",
    !!pkgVer && tVer === pkgVer, existsSync(tst) ? `TESTING says v${tVer}, package is v${pkgVer}` : "TESTING.md is not in github/ — an app release changes its counts");
  const iVer = existsSync(idx) ? (/\*\*v(\d+\.\d+) SHIPPED/.exec(readFileSync(idx, "utf8")) || [])[1] : undefined;
  ck("K-11: the manifest's newest ship note names this package's version",
    !!pkgVer && iVer === pkgVer, existsSync(idx) ? `newest ship note is v${iVer}, package is v${pkgVer}` : "PROJECT_KNOWLEDGE_INDEX.md is not in github/");
}

console.log(`\npackage_check: ${pass} passed, ${fail} failed, ${skip} skipped`);
if (skip) console.log("  \u26a0 A SKIPPED check is not a passed one. Re-run with a clone to close the gap.");
if (fail) { console.log("\nDO NOT SEND THIS ZIP:"); fails.forEach(f => console.log(f)); }
process.exit(fail ? 1 : 0);
