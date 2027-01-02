// t99 — THE 2027 TAX FIGURES (v6.49 — docs/SCOPE_TY2027_REFRESH_V633_V634.md §1, §3, §8; DT-1 to DT-8 (a), DT-2 revised, DT-5's state
// ride-alongs deferred by Steve, 2026-12-07)
// Run: node t99_ty2027.mjs v649   |   node t99_ty2027.mjs v648
//
// WHAT CHANGED. v6.33 keyed every published table by its year (D-67) and held only 2026's. v6.49 adds 2027's, each figure typed from its
// primary source and re-read at the build (2026-12-07): the federal family from IRS Rev. Proc. 2026-35; the QCD and §402(g) limits from IRS
// Notice 2026-66; the wage base from SSA; Medicare's IRMAA tiers and Part B / Part D add-ons from CMS's 2027 fact sheet (17 Nov 2026), the
// same figures as SSA's POMS HI 01101.020 §B; the ACA applicable percentages for 2027 coverage from Rev. Proc. 2026-26 §3.01.
// A 2026 row does not move; a 2027 row reads 2027's table; every later row indexes from 2027 instead of from 2026.
//
// THE ORACLES. Every expected figure below is TYPED HERE from the document, never read from the app. The surcharges are derived here from
// the typed CMS monthlies by the rule that reproduces 2026's row (A-9). The plan's inflation i is an INPUT read from the scenario table
// (Σ p·inflation), and the bracket family's rate is i − 0.25 point (C-CPI-U, D-60's fixed gap) — written out here, never by calling the
// helper under test.
//
// SECTIONS. §A every 2027 figure against its document, and the 2026 tables unchanged. §B the year helpers: 2026 reads 2026, 2027 reads 2027,
// a later year indexes from 2027. §C IRMAA tier placement at every 2027 edge, ±$1, both filing statuses (`irmaaTierFor`, the ONE function that
// compares a MAGI with a threshold — `t44` holds that by AST, so this is the placement Engines A and C use). §D the ACA 2027 table at every band
// edge and at 400% FPL. §E Engine B's 2027 and 2028 rows to the cent against an independent bracket walk, on a household that reaches the
// standard deduction, the §63(f) extra, the brackets and the OBBBA senior bonus's phase-out; and Engine C's 2027-MAGI tier. §F copy (source and
// Field Manual) states the tables' figures. §G rendered: the IRMAA, Taxes and Roth tabs name 2027's figures. §H a 2026 row is unchanged across
// v6.48 → v6.49 (needs app_v648.mjs in the run folder; a skip line otherwise).
//
// GATED PER LEG (OPERATIONS §B2). The v6.48 leg asserts what v6.48 holds: no 2027 table, 2027 rows priced from 2026's indexed forward, the
// copy naming 2026. Exits with process.exit (the app leaves timers running).
import { window, dom } from "./env_dom.mjs";
import { createRequire } from "module";
import { existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath, pathToFileURL } from "url";

const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(99); Math.random = () => _src();   // before any app module loads (d3 captures Math.random at load)
globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.FileReader = window.FileReader;
console.error = () => {}; console.warn = () => {};

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v649";
const KNOWN_VERSIONS = ["v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST = ["v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const PRE = "[v6.48: no 2027 table held — 2027 indexed from 2026]";
const require = createRequire(import.meta.url);
const clone = o => JSON.parse(JSON.stringify(o));
let pass = 0, fail = 0, finished = false;
const T = (n, ok, d = "") => { if (ok) { pass++; console.log("  ✓ " + n); } else { fail++; console.log("  ✗ " + n + (d !== "" ? "   — " + d : "")); } };
const EQ = (n, got, want) => T(n, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
const NEAR = (n, got, want, tol = 0.005) => T(n, Number.isFinite(got) && Math.abs(got - want) <= tol, `got ${got}, want ${want}`);
process.on("exit", () => { if (!finished) console.log(`\nt99 SUITE (${VER}): ${pass} passed, ${fail + 1} failed (did not finish)`); });

// ══ THE DOCUMENTS, TYPED ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// IRS Rev. Proc. 2026-35 (taxable years beginning in 2027): §3.01 Tables 1 and 3, §3.03, §3.11, §3.15. IRS Notice 2026-66. SSA.
const F27 = { SGL_STD: 16600, MFJ_STD: 33200, SENIOR_EXTRA_SGL: 2100, SENIOR_EXTRA_MFJ: 1700,
  SGL_TOPS: [12800, 52025, 109125, 208325, 264550, 661375], MFJ_TOPS: [25600, 104050, 218250, 416650, 529100, 793650],
  SGL_LTCG: [51050, 563200], MFJ_LTCG: [102100, 633600], SGL_AMT_EXEMPT: 93000, MFJ_AMT_EXEMPT: 144700,
  SGL_AMT_PHASE: 515950, MFJ_AMT_PHASE: 1031900, AMT_28_BREAK: 252500, LIMIT_402G: 25500, QCD_LIMIT: 114000, WAGE_BASE: 192300 };
// IRS Rev. Proc. 2025-32 (2026), Notice 2025-67, SSA — the 2026 table, which must not move.
const F26 = { SGL_STD: 16100, MFJ_STD: 32200, SENIOR_EXTRA_SGL: 2050, SENIOR_EXTRA_MFJ: 1650,
  SGL_TOPS: [12400, 50400, 105700, 201775, 256225, 640600], MFJ_TOPS: [24800, 100800, 211400, 403550, 512450, 768700],
  SGL_LTCG: [49450, 545500], MFJ_LTCG: [98900, 613700], SGL_AMT_EXEMPT: 90100, MFJ_AMT_EXEMPT: 140200,
  SGL_AMT_PHASE: 500000, MFJ_AMT_PHASE: 1000000, AMT_28_BREAK: 244500, LIMIT_402G: 24500, QCD_LIMIT: 111000, WAGE_BASE: 184500 };
const RATES = [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
// CMS, 2027 Medicare Parts A & B Premiums and Deductibles (17 Nov 2026) == SSA POMS HI 01101.020 §B.
const I27 = { SGL: [112000, 141000, 177000, 212000, 500000], MFJ: [224000, 282000, 354000, 424000, 750000],
  STD_B: 209.40, B_TOTAL: [293.10, 418.80, 544.40, 670.00, 711.80], D: [15.40, 39.70, 64.00, 88.30, 96.40] };
// CMS 2026 (the held 2026 table) and its monthlies, for the surcharge rule's own check.
const I26 = { SGL: [109000, 137000, 171000, 205000, 500000], MFJ: [218000, 274000, 342000, 410000, 750000],
  B_ADD: [81.20, 202.90, 324.60, 446.30, 487.00], D: [14.50, 37.50, 60.40, 83.30, 91.00], SUR: [0, 1150, 2880, 4620, 6360, 6940] };
const surRule = (bAdd, d) => [0, ...bAdd.map((b, k) => Math.round((b + d[k]) * 12 / 10) * 10)];
const B27_ADD = I27.B_TOTAL.map(t => Math.round((t - I27.STD_B) * 100) / 100);
// IRS Rev. Proc. 2026-26 §3.01 (2027 coverage) and Rev. Proc. 2025-25 (2026).
const ACA27 = [[0, 1.33, 0.0215, 0.0215], [1.33, 1.5, 0.0323, 0.043], [1.5, 2.0, 0.043, 0.0678], [2.0, 2.5, 0.0678, 0.0866], [2.5, 3.0, 0.0866, 0.1022], [3.0, 4.0, 0.1022, 0.1022]];
const ACA26 = [[0, 1.33, 0.021, 0.021], [1.33, 1.5, 0.0314, 0.0419], [1.5, 2.0, 0.0419, 0.066], [2.0, 2.5, 0.066, 0.0844], [2.5, 3.0, 0.0844, 0.0996], [3.0, 4.0, 0.0996, 0.0996]];
// OBBBA §70103 (statutory, unindexed, through 2028).
const BONUS = { per: 6000, thrSgl: 75000, rate: 0.06 };

// ══ THE MODULE ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const M = await import(pathToFileURL(join(HERE, `app_${VER}.mjs`)).href);
const g = { ...M.__test, ...M.__g }, E = M.__engines;
const val = n => (typeof g[n] === "function" && ["FED_TABLES", "IRMAA_TABLES", "WAGE_BASE_TABLES", "ACA_CONSTS", "TAX_CONSTANTS_YEAR", "DOCS_HTML", "SCENARIOS", "PORTFOLIO", "EXPENSES"].includes(n)) ? g[n]() : g[n];
const FED = val("FED_TABLES"), IRM = val("IRMAA_TABLES"), WB = val("WAGE_BASE_TABLES"), ACA = val("ACA_CONSTS");
// a table the build failed to hold reads as empty here, so each check on it fails by name rather than the suite dying (the controls' K1/K3)
const IR27 = IRM[2027] || { SGL: [], MFJ: [], SUR: [] }, FD27 = FED[2027] || { SGL_BR: [], MFJ_BR: [], SGL_LTCG: [], MFJ_LTCG: [] };
const verifyChecks = gg => { try { return gg.buildVerificationChecks(); } catch (e) { return [{ cat: "THREW", name: String(e).slice(0, 120), expect: null, pass: false }]; } };
const i = Object.values(val("SCENARIOS")).reduce((s, sc) => s + sc.prob * sc.inflation, 0);   // the plan's CPI-U, an input
const c = i - 0.0025;                                                                         // C-CPI-U, D-60's fixed gap, written out
const fm = n => n.toLocaleString("en-US");
const tops = br => br.filter(b => Number.isFinite(b.upper)).map(b => b.upper);

// ── §A every 2027 figure against its document; the 2026 tables unchanged ────────────────────────────────────────────────────────────────
console.log("\n── §A the tables against their documents");
const tableIs = (t, F, lbl) => {
  EQ(`${lbl} standard deduction (single / joint)`, [t.SGL_STD, t.MFJ_STD], [F.SGL_STD, F.MFJ_STD]);
  EQ(`${lbl} §63(f) extra (unmarried / married)`, [t.SENIOR_EXTRA_SGL, t.SENIOR_EXTRA_MFJ], [F.SENIOR_EXTRA_SGL, F.SENIOR_EXTRA_MFJ]);
  EQ(`${lbl} single bracket tops`, tops(t.SGL_BR), F.SGL_TOPS); EQ(`${lbl} joint bracket tops`, tops(t.MFJ_BR), F.MFJ_TOPS);
  EQ(`${lbl} bracket rates 10%–37%`, [t.SGL_BR.map(b => b.rate), t.MFJ_BR.map(b => b.rate)], [RATES, RATES]);
  EQ(`${lbl} LTCG 0% / 15% tops (single, joint)`, [tops(t.SGL_LTCG), tops(t.MFJ_LTCG)], [F.SGL_LTCG, F.MFJ_LTCG]);
  EQ(`${lbl} AMT exemptions, phase-out starts, 28% break`, [t.SGL_AMT_EXEMPT, t.MFJ_AMT_EXEMPT, t.SGL_AMT_PHASE, t.MFJ_AMT_PHASE, t.AMT_28_BREAK],
    [F.SGL_AMT_EXEMPT, F.MFJ_AMT_EXEMPT, F.SGL_AMT_PHASE, F.MFJ_AMT_PHASE, F.AMT_28_BREAK]);
  EQ(`${lbl} §402(g) and QCD limits`, [t.LIMIT_402G, t.QCD_LIMIT], [F.LIMIT_402G, F.QCD_LIMIT]);
};
tableIs(FED[2026], F26, "A-1 2026:");
EQ("A-2 the 2026 wage base", WB[2026], 184500);
EQ("A-3 the 2026 IRMAA tiers and surcharges", [IRM[2026].SGL.slice(0, 5), IRM[2026].MFJ.slice(0, 5), IRM[2026].SUR], [I26.SGL, I26.MFJ, I26.SUR]);
EQ("A-4 the 2026 ACA table", ACA.tableCurrentByCoverageYear[2026], ACA26);
// the surcharge rule: (Part B add-on + Part D) × 12, to the nearest $10 — it must give 2026's held row exactly before it is trusted for 2027
EQ("A-5 SETUP the surcharge rule reproduces 2026's held row from CMS's 2026 monthlies", surRule(I26.B_ADD, I26.D), I26.SUR);
if (POST) {
  EQ("A-6 the federal tables held are 2026 and 2027", Object.keys(FED).map(Number), [2026, 2027]);
  tableIs(FD27, F27, "A-7 2027:");
  // statutory, unindexed figures carry unchanged (the spread)
  const stat = t => [t.SGL_NIIT, t.MFJ_NIIT, t.SS_THR1_SGL, t.SS_THR1_MFJ, t.SS_THR2_SGL, t.SS_THR2_MFJ, t.FICA_SS_RATE, t.FICA_MED_RATE, t.ADDL_MED_RATE, t.ADDL_MED_SGL, t.ADDL_MED_MFJ, t.SE_MIN_NET, t.AMT_PHASE_RATE];
  EQ("A-8 2027's statutory figures (NIIT, §86, payroll, AMT phase-out rate) equal 2026's", stat(FD27), stat(FED[2026]));
  EQ("A-9 the 2027 wage base is SSA's $192,300", WB[2027], F27.WAGE_BASE);
  EQ("A-10 the 2027 IRMAA thresholds (single, joint) are CMS's", [IR27.SGL.slice(0, 5), IR27.MFJ.slice(0, 5)], [I27.SGL, I27.MFJ]);
  EQ("A-11 the Part B add-ons, from CMS's totals less the $209.40 standard premium", B27_ADD, [83.70, 209.40, 335.00, 460.60, 502.40]);
  EQ("A-12 the 2027 surcharges are (B add-on + D) × 12 to $10, from CMS's monthlies", IR27.SUR, surRule(B27_ADD, I27.D));
  EQ("A-13 the 2027 top tier is the frozen $500,000 / $750,000 (BBA-2018 §53114, through 2027)", [IR27.SGL[4], IR27.MFJ[4], IR27.TOP_TIER_FROZEN_THROUGH], [500000, 750000, 2027]);
  EQ("A-14 the 2027 ACA table is Rev. Proc. 2026-26 §3.01's", ACA.tableCurrentByCoverageYear[2027], ACA27);
  EQ("A-15 the year the staleness strip keys on is 2027 (DT-8: the federal table's)", val("TAX_CONSTANTS_YEAR"), 2027);
  const V = verifyChecks(g), bad = V.filter(x => !x.pass), y27 = V.filter(x => /\(2027\)/.test(x.cat));
  T("A-16 every Verify-tab check passes", bad.length === 0, bad.map(b => `${b.cat} | ${b.name}`).join("; "));
  T("A-17 the Verify tab checks 2027's tables under their own (2027) labels (DT-6) — 30 or more rows", y27.length >= 30, `${y27.length} rows`);
  T("A-18 2026's Verify rows are still there (DT-6: every held year, not only the newest)", V.some(x => x.name === "Single standard deduction" && x.expect === 16100) && V.some(x => x.cat === "MEDICARE IRMAA (2026)" && x.expect === 109000));
} else {
  EQ(`A-6 ${PRE}: the federal tables held are 2026 only`, Object.keys(FED).map(Number), [2026]);
  EQ(`A-7 ${PRE}: IRMAA, wage base and ACA tables hold 2026 only`, [Object.keys(IRM), Object.keys(WB), Object.keys(ACA.tableCurrentByCoverageYear)], [["2026"], ["2026"], ["2026"]]);
}

// ── §B the year helpers ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n── §B the year helpers");
const yrs = [2025, 2026, 2027, 2028, 2031];
EQ("B-1 fedTableYear: 2025 and 2026 read 2026; 2027 and later read the newest held", yrs.map(y => g.fedTableYear(y)), POST ? [2026, 2026, 2027, 2027, 2027] : [2026, 2026, 2026, 2026, 2026]);
const tfs = (y, s) => g.taxFactsFor(s, y);
const BASE_Y = POST ? 2027 : 2026, BASE_F = POST ? F27 : F26;
EQ("B-2 taxFactsFor(·, 2026) is 2026's table exactly", [tfs(2026, true).std, tfs(2026, false).std, tops(tfs(2026, false).br)], [16100, 32200, F26.MFJ_TOPS]);
if (POST) EQ("B-3 taxFactsFor(·, 2027) is 2027's table exactly", [tfs(2027, true).std, tfs(2027, false).std, tops(tfs(2027, true).br), tops(tfs(2027, false).br)], [16600, 33200, F27.SGL_TOPS, F27.MFJ_TOPS]);
else EQ(`B-3 ${PRE}: taxFactsFor(·, 2027) is still 2026's table (the engines index it)`, [tfs(2027, false).tableYear, tfs(2027, false).std], [2026, 32200]);
// a later year is the newest table indexed at C-CPI-U from that table's year — through the engines' own inflator, checked against the typed figure
const inflT = (b, y) => b * Math.pow(1 + c, y - BASE_Y);
NEAR("B-4 inflateTaxConst: 2028's joint standard deduction = the newest table's × (1 + C-CPI-U)^(2028 − its year)", g.inflateTaxConst(tfs(2028, false).std, 2028), inflT(BASE_F.MFJ_STD, 2028));
NEAR("B-5 … and 2031's single 22% top the same way", g.inflateTaxConst(tops(tfs(2031, true).br)[2], 2031), inflT(BASE_F.SGL_TOPS[2], 2031));
EQ("B-6 wageBaseFor: 2026 and the newest held year exactly", [g.wageBaseFor(2026), g.wageBaseFor(BASE_Y)], [184500, BASE_F.WAGE_BASE]);
NEAR("B-7 wageBaseFor(2029) = the newest held wage base × (1 + CPI-U)^(2029 − its year)", g.wageBaseFor(2029), BASE_F.WAGE_BASE * Math.pow(1 + i, 2029 - BASE_Y), 0.01);
const IB = POST ? I27 : I26, IY = POST ? 2027 : 2026, irT = (k, y) => g.irmaaThresholdFor(g.irmaaTableFor(y).SGL[k], k === 4, y);
if (POST) EQ("B-8 premium year 2027: every IRMAA threshold is CMS's 2027 figure exactly", [0, 1, 2, 3, 4].map(k => irT(k, 2027)), I27.SGL);
else EQ(`B-8 ${PRE}: premium year 2026 reads its own table`, [0, 1, 2, 3, 4].map(k => irT(k, 2026)), I26.SGL);
NEAR("B-9 premium year 2030: tier 1 indexes from the newest table at CPI-U", irT(0, 2030), IB.SGL[0] * Math.pow(1 + i, 2030 - IY), 0.01);
NEAR("B-10 premium year 2030: the top tier indexes only from 2028 (frozen through 2027)", irT(4, 2030), 500000 * Math.pow(1 + i, 2030 - 2027), 0.01);

// ── §C IRMAA tier placement at every 2027 edge, ±$1 ──────────────────────────────────────────────────────────────────────────────────
console.log("\n── §C IRMAA tier placement, premium year 2027");
if (POST) {
  for (const [lbl, up] of [["single", IR27.SGL], ["joint", IR27.MFJ]]) {
    const typed = lbl === "single" ? I27.SGL : I27.MFJ, got = [], want = [];
    typed.forEach((thr, k) => {
      const top = k === 4;   // tiers 1–4 include their threshold (≤); the top tier starts AT it (≥)
      got.push([g.irmaaTierFor(thr - 1, up, 2027), g.irmaaTierFor(thr, up, 2027), g.irmaaTierFor(thr + 1, up, 2027)]);
      want.push(top ? [4, 5, 5] : [k, k, k + 1]);
    });
    EQ(`C-1 ${lbl}: each 2027 threshold places $1 below, at, and $1 above it in the right tier (≤ for tiers 1–4, ≥ at the top)`, got, want);
  }
  const s = g.irmaaTableFor(2027).SUR;
  EQ("C-2 each 2027 tier's annual surcharge per person", [0, 1, 2, 3, 4, 5].map(k => s[k]), [0, 1190, 2990, 4790, 6590, 7190]);
} else {
  T(`C-1 ${PRE}: premium year 2027's tier-1 threshold is 2026's $109,000 indexed one year, not CMS's $112,000`, Math.abs(irT(0, 2027) - 109000 * (1 + i)) < 0.01, irT(0, 2027));
}

// ── §D the ACA 2027 table ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n── §D the ACA applicable percentages, coverage year 2027");
const acaWant = (r, tbl) => { if (r < 1) return null; if (r > 4) return null; for (const [lo, hi, a, b] of tbl) if (r >= lo && (r < hi || (hi === 4 && r <= 4))) return a + (b - a) * ((r - lo) / (hi - lo)); return null; };
const RS = [1.0, 1.2, 1.33, 1.4, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0, 3.5, 4.0];
const near4 = (a, b) => (a === null && b === null) || (a !== null && b !== null && Math.abs(a - b) < 1e-9);
const tblD = POST ? ACA27 : ACA26;
T(`D-1 coverage year 2027: every band edge and midpoint reads ${POST ? "Rev. Proc. 2026-26's" : "2026's table (" + PRE + ")"} percentage`,
  RS.every(r => near4(g.acaApplicablePct(r, "current", 2027), acaWant(r, tblD))), RS.map(r => `${r}:${g.acaApplicablePct(r, "current", 2027)}`).join(" "));
EQ("D-2 one dollar past 400% FPL and below 100%: ineligible (no percentage)", [g.acaApplicablePct(4.0001, "current", 2027), g.acaApplicablePct(0.999, "current", 2027)], [null, null]);
T("D-3 coverage year 2026 is unchanged — Rev. Proc. 2025-25's percentages", RS.every(r => near4(g.acaApplicablePct(r, "current", 2026), acaWant(r, ACA26))));
if (POST) T("D-4 coverage year 2030 holds the newest table (2027's), as the model's disclosed rule", RS.every(r => near4(g.acaApplicablePct(r, "current", 2030), acaWant(r, ACA27))));

// ── §E Engine B's 2027 and 2028 rows to the cent; Engine C's tier ────────────────────────────────────────────────────────────────────
console.log("\n── §E Engine B's 2027 and 2028 rows against an independent bracket walk");
// A single filer born 1960 (67 in 2027: the §63(f) extra and the OBBBA bonus apply; RMDs at 75, from 2035), retiring 2027, dated 2026, Florida,
// a $3M IRA, no Social Security, a $4,000/mo pension (a fixed amount — the dollars paid), no taxable account, a fixed $80,000 conversion a year.
const BASE = clone(val("PORTFOLIO")), BASE_E = clone(val("EXPENSES"));
const HH = { ...clone(BASE), asOf: "2026-04-18", single: true, nameB: "", dobB: "", dobA: "1960-01-01", lifeExpA: 85, retireYear: 2027,
  positions: [], otherAccounts: [{ name: "IRA", balance: 3000000, owner: "A", taxType: "trad", planType: "ira" }],
  contributions: { monthly401k: 0, hsaMonthly: 0, spouseBMonthly: 0, contribPreTaxA: 0, contribRothA: 0, contribPreTaxB: 0, contribRothB: 0, allocations: {} },
  total401k: 3000000, household: 3000000, homeMoveCash: 0, stateName: "Florida", stateTaxRate: 0, stateCode: "FL", incomeStreams: [],
  incomeSources: { ssA: { tableByAge: {}, planned: 0, plannedAge: 70 }, ssB: { tableByAge: {}, planned: 0, plannedAge: 70 }, pension: { amount: 4000, owner: "A" } } };
delete HH.acaBridge;
g.applyLoadedData({ portfolio: clone(HH), expenses: clone(BASE_E) });
const CONV = 80000;
const B = E.computeTaxPlan({ retireYear: 2027, rothAmount: CONV, qcdAnnual: 0, taxYield: 0, gainByYr: {}, ordDrawByYr: {} });
const walk = (taxable, topsArr) => { let t = 0, lo = 0; for (let k = 0; k < RATES.length; k++) { const hi = k < topsArr.length ? topsArr[k] : Infinity; if (taxable > lo) t += (Math.min(taxable, hi) - lo) * RATES[k]; lo = hi; } return t; };
// The row's income legs are INPUTS (as tools/fed_oracle_v630.mjs takes them); the deductions, the bonus and the brackets are computed here.
const legs = r => r.pen_y + r.work_y + (r.otherOrd_y || 0) + r.rmdTax_y + r.conv_y + r.ordDraw_y;
const magiB = {};
for (const y of [2027, 2028]) {
  const r = B.rows.find(x => x.yr === y);
  T(`E-0 SETUP Engine B has a ${y} row with ordinary income only — no Social Security, dividends, gains, payroll tax or AMT`,
    !!r && (r.ssA_y + r.ssB_y) === 0 && (r.div_y || 0) === 0 && (r.capGains_y || 0) === 0 && r.fica === 0 && r.amt_y === 0 && r.conv_y > 0 && r.pen_y > 0,
    r ? `ss ${r.ssA_y + r.ssB_y}, div ${r.div_y}, gains ${r.capGains_y}, fica ${r.fica}, amt ${r.amt_y}, conv ${r.conv_y}, pen ${r.pen_y}` : "no row");
  if (!r) continue;
  const f = Math.pow(1 + c, y - BASE_Y);   // the newest table indexed at C-CPI-U from its own year (1 in 2027 on v6.49)
  const std = Math.round(BASE_F.SGL_STD * f), extra = Math.round(BASE_F.SENIOR_EXTRA_SGL * f);   // the IRS tables round to the dollar
  const magi = magiB[y] = legs(r), bonus = Math.round(Math.max(0, BONUS.per - BONUS.rate * Math.max(0, magi - BONUS.thrSgl)));
  const taxable = Math.max(0, magi - std - extra - bonus);
  const want = walk(taxable, BASE_F.SGL_TOPS.map(t => t * f));
  EQ(`E-1 ${y}: the standard deduction is ${POST && y === 2027 ? "Rev. Proc. 2026-35's $16,600" : `the ${BASE_Y} table's, indexed ($${fm(std)})`}`, r.stdDed, std);
  EQ(`E-2 ${y}: the §63(f) extra (${POST && y === 2027 ? "$2,100" : `$${fm(extra)}`}) plus the OBBBA bonus at MAGI $${fm(Math.round(magi))} ($${fm(bonus)})`, r.seniorExtra, extra + bonus);
  NEAR(`E-3 ${y}: federal tax = the bracket walk on $${fm(Math.round(taxable))} of taxable income, to the cent`, r.fedTax, want, 0.01);
}
const C = E.computeIrmaaPlan({ retireYear: 2027, rothAmount: CONV, qcdAnnual: 0, taxYield: 0, gainByYr: {}, ordDrawByYr: {} });
const rc = C.rows.find(x => x.yr === 2027);
T("E-4 SETUP Engine C's 2027 row carries Engine B's 2027 MAGI, for premium year 2029", !!rc && Math.abs(rc.magi - magiB[2027]) < 0.01 && rc.irmaaYr === 2029, rc ? `${rc.magi} vs ${magiB[2027]} → ${rc.irmaaYr}` : "no row");
if (rc) {   // the tier from the typed table, indexed at CPI-U from its year to 2029 (≤ for tiers 1–4)
  const thr = IB.SGL.map((u, k) => k === 4 ? u * Math.pow(1 + i, 2029 - 2027) : u * Math.pow(1 + i, 2029 - IY));
  let want = thr.findIndex((t, k) => k === 4 ? rc.magi < t : rc.magi <= t); if (want < 0) want = 5;
  EQ(`E-5 premium year 2029: MAGI $${fm(Math.round(rc.magi))} against ${POST ? "2027's" : "2026's"} thresholds indexed two${POST ? "" : " more"} years — tier ${want}`, rc.tier, want);
}

// ── §F copy states the tables' figures ───────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n── §F copy (source and Field Manual)");
const DOCS = val("DOCS_HTML");
if (POST) {
  T("F-1 the Field Manual's blind / 65+ extra is 2027's, from Rev. Proc. 2026-35", DOCS.includes(`$${fm(FD27.SENIOR_EXTRA_MFJ)} per spouse filing jointly, $${fm(FD27.SENIOR_EXTRA_SGL)} single, for 2027 (Rev. Proc. 2026-35)`));
  T("F-2 the glossary's QCD cap is 2027's", DOCS.includes(`2027 cap $${FD27.QCD_LIMIT / 1000}K/person`) && !DOCS.includes("2026 cap $111K"));
  T("F-3 Data vintages: the wage base row names both years' figures", DOCS.includes(`2026 ($${fm(WB[2026])}) and 2027 ($${fm(WB[2027])})`));
  T("F-4 Data vintages: an ACA row, coverage years 2026 and 2027", DOCS.includes("<td>ACA applicable percentages</td><td>Coverage years 2026 and 2027</td>"));
  const n49 = DOCS.indexOf("The 2027 tax figures (v6.49)."), n48 = DOCS.indexOf("The Roth ladder’s starting balances and its rate column (v6.48).");
  T("F-5 §13 carries the v6.49 note first, ahead of v6.48's", n49 > 0 && n48 > n49);
  const note = n49 > 0 ? DOCS.slice(n49, n48) : "";
  T("F-6 the §13 note's figures are the tables' (QCD, 402(g), wage base, IRMAA tier 1)", [`$${fm(FD27.QCD_LIMIT)}`, `$${fm(FD27.LIMIT_402G)}`, `$${fm(WB[2027])}`, `$${fm(IR27.SGL[0])} single / $${fm(IR27.MFJ[0])} joint`].every(s => note.includes(s)), note.slice(0, 300));
  T("F-7 the Verify description names both years and their sources", DOCS.includes("for 2026 and for 2027") && DOCS.includes("2026-35") && DOCS.includes("2026-66"));
  // F-8 to F-10 — added after the build review: three sentences that still described the 2026 table alone
  T("F-8 the Field Manual's Verify-trust paragraph names both years' Rev. Procs. and notices, and says 2027's 15% tops are checked (2026's are not)",
    DOCS.includes("for 2026 and for 2027 (IRS Rev. Procs. 2025-32 and 2026-35, IRS Notices 2025-67 and 2026-66, the statute, CMS, SSA, IRS Pub. 590-B)")
    && DOCS.includes("and 2026’s 15% capital-gains bracket tops.") && !DOCS.includes("re-checked against their primary-source values (IRS Rev. Proc. 2025-32, the statute"));
  T("F-9 the ACA entry names Rev. Proc. 2026-26 for 2027 coverage", DOCS.includes("Constants come from IRS Rev. Proc. 2025-25 (coverage year 2026) and Rev. Proc. 2026-26 (2027, held for every later year)"));
  T("F-10 the Field Manual's byline names the years its constants cover", DOCS.includes("constants verified against IRS/CMS/SSA · 2026–2027 · not financial advice"));
} else {
  T(`F-1 ${PRE}: the Field Manual's QCD and extra-deduction figures are 2026's`, DOCS.includes("2026 cap $111K/person") && DOCS.includes("$1,650 per spouse filing jointly, $2,050 single, for 2026"));
}

// ── §G rendered ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n── §G rendered: the IRMAA, Taxes, Roth and Verify tabs, the footer, and My Data's 402(g) line");
{
  const PREFIX = "dc:";
  window.confirm = () => true;
  window.storage = {
    async get(key) { const v = window.localStorage.getItem(PREFIX + key); if (v === null) throw new Error("key not found: " + key); return { key, value: v }; },
    async set(key, value) { window.localStorage.setItem(PREFIX + key, value); return { key, value }; },
    async delete(key) { window.localStorage.removeItem(PREFIX + key); return { key, deleted: true }; },
    async list(prefix = "") { const keys = []; for (let k = 0; k < window.localStorage.length; k++) { const n = window.localStorage.key(k); if (n.startsWith(PREFIX) && n.slice(PREFIX.length).startsWith(prefix)) keys.push(n.slice(PREFIX.length)); } return { keys }; },
  };
  const grab = () => "blob:t99"; window.URL.createObjectURL = grab; window.URL.revokeObjectURL = () => {}; globalThis.URL.createObjectURL = grab; globalThis.URL.revokeObjectURL = () => {};
  dom.reconfigure({ url: "https://stextor.github.io/danger-close/" }); globalThis.location = window.location;
  _src = mulberry(99);
  require(`./dom_${VER}.cjs`);
  const React = require("react");
  const DG = window.__g, K = DG.STORAGE_KEYS();
  const body = () => window.document.body;
  const txt = () => { const cl = body().cloneNode(true); cl.querySelectorAll("style,script").forEach(x => x.remove()); return cl.textContent.replace(/\s+/g, " "); };
  const btn = re => [...body().querySelectorAll("button")].find(b => re.test(b.textContent || ""));
  const tabBtn = name => [...body().querySelectorAll("button.tab")].find(b => b.textContent.trim() === name);
  let root = null, act, DangerClose, el;
  const flush = async (ms = 40) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(); return true; };
  const go = async name => { if (!tabBtn(name) && btn(/SHOW ALL TABS/)) await click(btn(/SHOW ALL TABS/)); await click(tabBtn(name)); await flush(); await flush(); };
  window.localStorage.clear();
  window.localStorage.setItem(PREFIX + K.portfolio, JSON.stringify(DG.PORTFOLIO()));
  window.localStorage.setItem(PREFIX + K.expenses, JSON.stringify(DG.EXPENSES()));
  el = window.document.createElement("div"); body().appendChild(el); ({ root, act, DangerClose } = window.__mount(el));
  try { await act(async () => { root.render(React.createElement(DangerClose)); }); } catch (e) {} for (let k = 0; k < 4; k++) await flush();
  await go("irmaa"); const ir = txt();
  T("G-0 SETUP the example (married) renders the IRMAA tab's tier table", /IRMAA TIERS \(MFJ\)/.test(ir), ir.slice(0, 120));
  if (POST) {
    T("G-1 the IRMAA tab's heading names 2027 and its first row is CMS's $224K", /2027 IRMAA TIERS \(MFJ\)/.test(ir) && /≤ \$224K/.test(ir) && !/2026 IRMAA TIERS/.test(ir));
    T("G-2 its footnote names 2027's add-ons and both held premium years", /approximate 2027 Part B \+ Part D add-ons \(CMS\)/.test(ir) && /uses it \(2026, 2027\)/.test(ir));
  } else T(`G-1 ${PRE}: the IRMAA tab's heading names 2026 and its first row is $218K`, /2026 IRMAA TIERS \(MFJ\)/.test(ir) && /≤ \$218K/.test(ir));
  await go("taxes"); const tx = txt();
  if (POST) {
    T("G-3 the Taxes tab's method note names each year's Rev. Proc.", tx.includes("2026: IRS Rev. Proc. 2025-32; 2027: IRS Rev. Proc. 2026-35") && !tx.includes("official 2026 brackets"));
    T("G-4 … and 2027's AMT phase-out start ($515,950 / $1,031,900)", tx.includes("from $515,950 / $1,031,900 in 2027"));
    T("G-5 the QCD panel states 2027's $114K cap (a couple: $228K while both live)", tx.includes("2027 cap: $114K per eligible person ($228K here while both spouses live; $114K for the survivor)"));
  } else T(`G-3 ${PRE}: the Taxes tab names 2026's brackets and QCD cap`, tx.includes("official 2026 brackets per Rev. Proc. 2025-32") && tx.includes("2026 cap: $111K"));
  await go("roth"); const ro = txt();
  if (POST) T("G-6 the Roth tab's rules box states 2027's joint deduction and §63(f) extra, and IRMAA's $224K", ro.includes("Standard deduction MFJ: $33,200 (2027) + $1,700 per spouse age 65+") && ro.includes("threshold ~$224K+"));
  else T(`G-6 ${PRE}: the Roth tab's rules box states 2026's`, ro.includes("Standard deduction MFJ: $32,200 (2026) + $1,650 per spouse age 65+"));
  // G-7 / G-8 — added after the build review: the Verify tab's intro and the footer named the 2026 table alone
  await go("verify"); const vf = txt();
  if (POST) {
    T("G-7 the Verify tab's intro names each held year's Rev. Proc. and notice, and the years its constants cover; every check passes",
      vf.includes("for each year this copy holds (2026–2027: IRS Rev. Proc. 2025-32 and IRS Notice 2025-67; IRS Rev. Proc. 2026-35 and IRS Notice 2026-66;")
      && vf.includes("the constants are for tax years 2026–2027") && vf.includes("and 2026's 15% capital-gains bracket tops") && /116 of 116 checks passed/.test(vf), vf.slice(vf.indexOf("These checks"), vf.indexOf("These checks") + 200));
    T("G-8 the footer names the years its constants cover", vf.includes("constants verified against IRS/CMS/SSA · 2026–2027 · not financial advice"));
  } else T(`G-7 ${PRE}: the Verify tab's intro names 2026's Rev. Proc. and one tax year; the footer 2026`,
    vf.includes("(IRS Rev. Proc. 2025-32, the statute, CMS, SSA, IRS Pub. 590-B)") && vf.includes("the constants are for tax year 2026") && vf.includes("constants verified against IRS/CMS/SSA · 2026 · not financial advice"));
  // G-9 / G-10 — My Data's 402(g) line, added after the build review (its new branch had no test): it names the limit of the table held for the
  // plan's as-of year. Spouse B defers $2,100 a month ($25,200 — over 2026's $24,500, under 2027's $25,500) or $2,200 ($26,400 — over both).
  const seedB = async (asOf, mo) => { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove();
    const P = { ...clone(DG.PORTFOLIO()), asOf }; P.contributions = { ...(P.contributions || {}), contribPreTaxB: mo, spouseBMonthly: mo, contribRothB: 0 };
    window.localStorage.clear(); window.localStorage.setItem(PREFIX + K.portfolio, JSON.stringify(P)); window.localStorage.setItem(PREFIX + K.expenses, JSON.stringify(DG.EXPENSES()));
    el = window.document.createElement("div"); body().appendChild(el); ({ root, act, DangerClose } = window.__mount(el));
    try { await act(async () => { root.render(React.createElement(DangerClose)); }); } catch (e) {} for (let k = 0; k < 4; k++) await flush();
    await go("my data"); return txt(); };
  const m26 = await seedB("2026-04-18", 2100), m27a = await seedB("2027-01-15", 2100), m27b = await seedB("2027-01-15", 2200);
  const warn = t => { const i = t.indexOf("employee deferral exceeds the"); return i < 0 ? "" : t.slice(i, i + 140); };
  T("G-9 SETUP dated 2026, $2,100 a month: the line warns against 2026's $24,500 (IRS Notice 2025-67)", warn(m26).includes("exceeds the $24,500 2026 402(g) elective-deferral limit (IRS Notice 2025-67)"), warn(m26));
  if (POST) {
    T("G-10 dated 2027: $2,100 a month is under 2027's $25,500 — no warning; $2,200 warns against $25,500 2027 (IRS Notice 2026-66)",
      warn(m27a) === "" && warn(m27b).includes("exceeds the $25,500 2027 402(g) elective-deferral limit (IRS Notice 2026-66)"), `${warn(m27a)} | ${warn(m27b)}`);
  } else T(`G-10 ${PRE}: dated 2027, $2,100 a month still warns against 2026's $24,500 (the only table held)`, warn(m27a).includes("$24,500"), warn(m27a));
  try { await act(async () => { root.unmount(); }); } catch (e) {}
}

// ── §H a 2026 row is unchanged across v6.48 → v6.49 ─────────────────────────────────────────────────────────────────────────────────
console.log("\n── §H 2026 rows across the pair");
if (POST && existsSync(join(HERE, "app_v648.mjs"))) {
  const P = await import(pathToFileURL(join(HERE, "app_v648.mjs")).href);
  const gp = { ...P.__test, ...P.__g }, EP = P.__engines;
  // already retired (2024) and dated 2026: rows in 2024–2026 read the 2026 table (deflated before it), so nothing may move there
  const RT = { ...clone(HH), retireYear: 2024, dobA: "1958-01-01" };
  const run = (gg, EE) => { gg.applyLoadedData({ portfolio: clone(RT), expenses: clone(BASE_E) });
    const a = { retireYear: 2024, rothAmount: CONV, qcdAnnual: 0, taxYield: 0, gainByYr: {}, ordDrawByYr: {} };
    return { B: EE.computeTaxPlan(a).rows.filter(r => r.yr < 2027), C: EE.computeIrmaaPlan(a).rows.filter(r => r.yr < 2027 && r.irmaaYr < 2027) }; };
  const cur = run(g, E), pri = run(gp, EP);
  T("H-0 SETUP the retired plan has Engine B rows before 2027", cur.B.length >= 1, cur.B.length);
  T("H-1 Engine B's rows before 2027 are bit-identical to v6.48's", JSON.stringify(cur.B) === JSON.stringify(pri.B));
  T("H-2 Engine C's rows priced in premium years before 2027 are bit-identical to v6.48's", JSON.stringify(cur.C) === JSON.stringify(pri.C), `${cur.C.length} rows`);
  const v48 = gp.buildVerificationChecks().map(x => [x.cat, x.name, x.expect]), v49 = verifyChecks(g).map(x => [x.cat, x.name, x.expect]);
  const changed = v48.filter(x => !v49.some(y => JSON.stringify(y) === JSON.stringify(x))).map(x => x[1]);
  EQ("H-3 every v6.48 Verify row is still on the tab, unchanged, but the one re-derived for the newest table (premium-year indexing)", changed, ["Thresholds indexed to the PREMIUM year, not the MAGI year"]);
} else console.log(`     (§H: ${POST ? "no app_v648.mjs in this folder — a later run folder holds none by construction" : "the v6.48 leg has no prior to compare"}; skipped)`);

finished = true;
console.log(`\nt99 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
