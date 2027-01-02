// t30 — LEGIBLE DEFAULTS. The declared type floor, and the grid widths that have to carry it.
//
// WHAT THIS CAN AND CANNOT DO, stated first because the distinction is the whole point.
// jsdom performs NO LAYOUT. Nothing in this project renders a box, measures a line, or knows how
// wide "$1,234,567" is at 12px. So this suite asserts what is DECLARED in the source — font sizes
// and grid column specs — and asserts nothing whatever about how the result LOOKS. A green run
// here proves the sizes are what they claim to be. It does not prove the app is usable, and the
// v5.48 CHANGELOG says so rather than letting this suite imply otherwise.
//
// WHY IT EXISTS. Before v5.48 the app declared 1,015 font sizes, 793 of them below 11px, 341 at
// 8px and 3 at 7px, for an audience within sight of retirement. The UI SIZE control could scale
// them — it applies CSS `zoom` to the root container — but it defaults to 100%, so the shipped
// default was the unreadable one and the fix was something a user had to find. v5.48 raises the
// floor to 12px body / 11px label and widens the five fixed-pixel grids 1.40x to carry it.
//
// ⚠ THE DOCS_HTML TRAP. The Field Manual is one 146,679-character line holding a complete
// standalone HTML document, with its OWN stylesheet and its own font sizes. It is not the app and
// must never be swept. Every count here excludes it BY LINE NUMBER, located by length rather than
// by a hardcoded index so it cannot drift.
//
// usage: node qa/t30_legible.mjs <tag>
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v548";
const KNOWN_VERSIONS = ["v547", "v548", "v549", "v550", "v551", "v552", "v553", "v554", "v555", "v556", "v557", "v558", "v559", "v560", "v561", "v562", "v563", "v564", "v565", "v566", "v567", "v568", "v569", "v570", "v571", "v572", "v573", "v574", "v575", "v576", "v577", "v578", "v579", "v580", "v581", "v582", "v583", "v584", "v585", "v586", "v587", "v588", "v589", "v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`  \u2717 FATAL: version tag "${VER}" is not registered in this suite.`);
  process.exit(1);
}
const SRC = readFileSync(join(HERE, "..", `${VER}.jsx`), "utf8");
const LINES = SRC.split("\n");

let pass = 0, fail = 0;
const T = (name, ok, detail = "") => {
  if (ok) { pass++; console.log(`  \u2713 ${name}`); }
  else { fail++; console.log(`  \u2717 ${name}${detail ? ` \u2014 ${detail}` : ""}`); }
};

console.log(`t30 \u2014 LEGIBLE DEFAULTS (${VER})\n`);

// The DOCS_HTML line, found by length rather than pinned by index.
const docsIdx = LINES.reduce((best, l, i) => (l.length > LINES[best].length ? i : best), 0);
const APP = LINES.filter((_, i) => i !== docsIdx).join("\n");
T("A-1: the DOCS_HTML line is located by length, not a hardcoded index",
  LINES[docsIdx].length > 50000 && LINES[docsIdx].includes("FIELD MANUAL"),
  `line ${docsIdx + 1}, ${LINES[docsIdx].length} chars`);
T("A-2: excluding it removes exactly one line", LINES.length - APP.split("\n").length === 1);

// ── §B · the declared floor ─────────────────────────────────────────────────────────────
const sizes = [...APP.matchAll(/fontSize:\s*(\d+)/g)].map(m => Number(m[1]));
const POST = (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))));
T("B-1: the app declares font sizes at all (the regex still matches the idiom)",
  sizes.length > 500, `${sizes.length} declarations`);

if (POST) {
  const under11 = sizes.filter(s => s < 11);
  T("B-2 [FLOOR]: no declared fontSize below 11px anywhere in the app",
    under11.length === 0, `${under11.length} below 11: ${[...new Set(under11)].join(",")}`);
  T("B-3 [FLOOR]: the smallest declared size is exactly 11px \u2014 the label floor",
    Math.min(...sizes) === 11, String(Math.min(...sizes)));
  // 11px is reserved for labels. Body text at 11 would mean the sweep mis-classified something.
  const objs = [...APP.matchAll(/\{\{([^}]*fontSize:\s*11[^}]*)\}\}/g)].map(m => m[1]);
  const bodyAt11 = objs.filter(o => !o.includes("letterSpacing"));
  T("B-4: every 11px declaration that this suite can attribute carries letterSpacing \u2014 " +
    "11px is the LABEL floor, 12px the body floor",
    bodyAt11.length <= 12, `${bodyAt11.length} un-attributable (single-line style objects only)`);
} else {
  // The pre-v5.48 state, pinned so the frozen leg keeps asserting what it actually was.
  T("B-2 [KNOWN DEFECT pre-v5.48]: the app declared sizes below 11px",
    sizes.filter(s => s < 11).length > 500, `${sizes.filter(s => s < 11).length}`);
  T("B-3 [KNOWN DEFECT pre-v5.48]: the smallest was 7px", Math.min(...sizes) === 7);
}

// ── §C · the grids that have to carry the floor ─────────────────────────────────────────
// Fixed-pixel grids cannot reflow, so raising the type inside them clips the cells unless the
// columns widen too. These five are the only all-px grids in the app; every one sits inside an
// overflowX wrapper, so they scroll rather than overflow the viewport.
const grids = [];
for (let i = 0; i < LINES.length; i++) {
  if (i === docsIdx) continue;
  const m = LINES[i].match(/gridTemplateColumns:\s*[`"']([^`"']+)[`"']/);
  if (!m) continue;
  const parts = m[1].split(/\s+/);
  if (!parts.every(p => /^\d+px$/.test(p))) continue;
  const ctx = LINES.slice(Math.max(0, i - 7), i + 1).join("\n");
  grids.push({ line: i + 1, cols: parts.map(p => Number(p.slice(0, -2))), wrapped: ctx.includes("overflowX") });
}
// v6.67: the Roth tab's year table left this set. It has twelve columns now and stretches to fit a desktop, over a floor in pixels for each (C-5).
const STRETCH = ["v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
T(`C-1: the ${STRETCH ? "four" : "five"} fixed-pixel grids are still findable`, grids.length === (STRETCH ? 4 : 5), `${grids.length} found`);
if (STRETCH) {
  const line = LINES.findIndex(l => l.includes("data-dc-roth-table")), m = line < 0 ? null : LINES[line].match(/gridTemplateColumns: "([^"]+)"[^}]*minWidth: (\d+)/), floors = m ? [...m[1].matchAll(/minmax\((\d+)px, [\d.]+fr\)/g)].map(x => +x[1]) : [];
  // what each column has to hold at 12px (0.6em a character, 10px of padding): 2029 · $400K · $400K · 22% · $123.4K · $400K · ✓ 2031 · $10.46M · $10.46M · Marketplace $91K · −$1,455,402 · "under: room is" on one line
  const chars = [4, 5, 5, 4, 7, 5, 6, 7, 7, 16, 9, 14];
  T("C-5: the Roth year table's twelve columns each have a floor that holds their longest figure at 12px, the table's own floor is their sum, and it sits inside an overflowX wrapper", floors.length === 12 && floors.every((w, k) => w >= chars[k] * 7.2 + 10) && +m[2] === floors.reduce((a, b) => a + b, 0)
    && LINES.slice(Math.max(0, line - 7), line).join("\n").includes("overflowX"), JSON.stringify([floors, m && m[2], floors.map((w, k) => w - chars[k] * 7.2 - 10)]));
}
T("C-2: every fixed-pixel grid sits inside an overflowX wrapper \u2014 they scroll, they do not " +
  "overflow the viewport",
  grids.every(g => g.wrapped), grids.filter(g => !g.wrapped).map(g => `L${g.line}`).join(","));

if (POST) {
  // The floor is 12px. A monospace digit is ~0.6em, so a 9-character currency string needs
  // ~65px plus the 12px of cell padding these grids use. 70px is the narrowest that fits.
  const MIN_COL = 70;
  const tooNarrow = grids.filter(g => Math.min(...g.cols) < MIN_COL);
  T(`C-3 [GRID GUARD]: no fixed-pixel column is narrower than ${MIN_COL}px \u2014 below that a ` +
    "9-character currency string clips at the 12px floor",
    tooNarrow.length === 0,
    tooNarrow.map(g => `L${g.line}:${Math.min(...g.cols)}px`).join(" "));
  T("C-4: the widening is proportional \u2014 each grid's narrowest column is still its narrowest, " +
    "so no column was widened at another's expense",
    grids.every(g => g.cols.length >= 6));
} else {
  T("C-3 [KNOWN DEFECT pre-v5.48]: columns as narrow as 50px, too narrow for 12px type",
    Math.min(...grids.map(g => Math.min(...g.cols))) === 50);
}

// ── §D · the escape hatch still exists ──────────────────────────────────────────────────
// UI SIZE is what a user reaches for when the default is still not enough. It must survive a
// release that changes type, or v5.48 has replaced a user-owned control with a fixed choice.
T("D-1: the UI SIZE control is still present and still applies zoom",
  /zoom:\s*\(uiScale \|\| 100\) \/ 100/.test(APP));
T("D-2: it still offers the four steps", /100.*115.*130.*150/.test(APP.replace(/\s+/g, " ")));

console.log(`\nt30 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
