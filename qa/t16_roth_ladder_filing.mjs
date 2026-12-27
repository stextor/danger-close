// t16 — ROTH LADDER FILING STATUS (finding C-2B-3 as amended, fixed at v5.15).
//
// The Roth tab's conversion-ladder projection carried its own private tax arithmetic — separate from
// every engine the rest of the app uses — and hardcoded the MARRIED constants throughout:
//
//     const stdDed2026 = TAX_CONSTS.MFJ_STD;      // half again too large for a single filer
//     const brackets2026 = TAX_CONSTS.MFJ_BR;     // twice as wide as Single's
//     const irmaaBase = IRMAA_CONSTS.MFJ[0];      // twice the Single cliff
//     if (provisional > 44000) …                  // loose literals, bypassing TAX_CONSTS entirely
//     irmaaThreshold: … Math.pow(1.03, …)         // and at a rate the whole app doesn't use
//
// There was no single-filer gate anywhere in the block, so a single filer was shown married figures
// on every row: roughly half the correct deduction subtracted, then taxed at brackets twice as wide.
// Both error channels ran the same way — understated tax makes conversions look cheaper, and the
// overstated IRMAA cliff means fewer crossings get flagged. The tab's whole job is sizing that
// decision.
//
// MEASURED (example household forced to single, 2029 ladder row):
//     v5.14   TAXABLE $61K · RATE 12% · FED TAX $6.7K
//     v5.15   TAXABLE $78K · RATE 22% · FED TAX $11.5K
// Taxable rises by ~$17K (the deduction correction), the marginal rate crosses a bracket, and
// federal tax rises 72%. The original finding estimated "~40% understated" from hand arithmetic on
// rounded display values and labelled it indicative; the executed figure is larger.
//
// THE MFJ HOUSEHOLD MUST NOT MOVE. Case 1 asserts that, and it is what proves the fix touches only
// the branch it was meant to.
//
// PRECISION: the ladder renders $NNK and $N.NK, so these are ±$500 assertions (OPERATIONS §M). The
// movements measured (~$17K of taxable income, ~$4.8K of tax, a whole bracket) dwarf that band.
//
// NEGATIVE CONTROL — run against pre-fix v5.14, 2026-08-09: recorded per case inline.
//
// A LIMITATION, STATED RATHER THAN PAPERED OVER. The scope proposed asserting that the ladder and the
// strategy comparator below it agree for the same household. That is not directly implementable: the
// ladder reports per-year figures across the conversion window, the comparator reports lifetime
// totals across the full horizon, and there is no shared quantity to compare. This suite therefore
// checks the ladder against an INDEPENDENT hand reference built from IRS Rev. Proc. 2025-32 (the
// same approach t10 takes with Engine A), which is arguably stronger than comparing two of the app's
// own engines. Making the two engines directly comparable would mean routing the ladder through
// Engine A — the scope's D-2 option 2, deliberately deferred.
//
// Run: node t16_roth_ladder_filing.mjs [dom_bundle.cjs]
import { JSDOM } from "jsdom";
import { createRequire } from "module";
import { readFileSync } from "fs";

let _s = 123456789;
Math.random = () => { _s = (1103515245 * _s + 12345) % 2147483648; return _s / 2147483648; };

const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", {
  url: "https://localhost/", pretendToBeVisual: true,
});
const { window } = dom;
global.window = window; global.document = window.document;
Object.defineProperty(global, "navigator", { value: window.navigator, configurable: true });
global.HTMLElement = window.HTMLElement; global.Element = window.Element; global.Node = window.Node;
global.getComputedStyle = window.getComputedStyle;
global.requestAnimationFrame = (cb) => setTimeout(cb, 0);
global.cancelAnimationFrame = clearTimeout;
window.requestAnimationFrame = global.requestAnimationFrame;
window.cancelAnimationFrame = global.cancelAnimationFrame;
window.matchMedia = window.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
global.ResizeObserver = window.ResizeObserver;
window.scrollTo = () => {};
window.HTMLCanvasElement.prototype.getContext = () => ({
  fillRect() {}, clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {}, arc() {},
  save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, fillText() {}, measureText: () => ({ width: 10 }),
  setLineDash() {}, closePath() {}, rect() {}, clip() {}, createLinearGradient: () => ({ addColorStop() {} }),
});
if (!globalThis.URL.createObjectURL) globalThis.URL.createObjectURL = () => "blob:stub";
if (!window.URL.createObjectURL) window.URL.createObjectURL = () => "blob:stub";
process.env.IS_REACT_ACT_ENVIRONMENT = "true";
window.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let pass = 0, fail = 0;
const ck = (name, ok, detail = "") => {
  if (ok) { pass++; console.log(`  \u2713 ${name}`); }
  else { fail++; console.log(`  \u2717 ${name}${detail ? " \u2014 " + detail : ""}`); }
};

const require = createRequire(import.meta.url);
require(process.argv[2] || "./dom_bundle.cjs");
if (window.__g && window.__g.PORTFOLIO && !/v6[0-5]\d(?!\d)/.test(process.argv[2] || "")) window.__g.PORTFOLIO().homeMoveCash = 0;   // v6.60 (D-39): this suite's hand reference has no home-move cash; without it every v6.59 pin must hold as it stood (t123 holds the cash)
{ const { isTabs, noSpending } = await import("./ladder_v666.mjs"), tag = ((process.argv[2] || "").match(/v\d{3}/) || [null])[0];   // no tag is the current build
  if (tag === null || isTabs(tag)) noSpending(window.__g); }   // v6.66 (D-99): the table counts the plan's spending and gains; this suite is about the filing status
const { root, act, DangerClose } = window.__mount(window.document.getElementById("root"));
const T = window.__test;
const React = require("react");
const flush = async () => { await act(async () => { await new Promise(r => setTimeout(r, 30)); }); };
const body = () => window.document.body;
const click = async (el) => { await act(async () => { el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); await flush(); };
const gotoTab = async (name) => {
  const tab = [...body().querySelectorAll("button, div, span")]
    .find(el => (el.textContent || "").trim().toLowerCase() === name);
  if (tab) { await click(tab); await flush(); await flush(); }
  return !!tab;
};

console.log("t16 \u2014 ROTH LADDER FILING STATUS + AGE-65 DEDUCTION (C-2B-3 / v5.20)");

// Independent reference — IRS Rev. Proc. 2025-32, typed here, NOT read from the app's tables.
// SR is the §63(f) age-65 ADDITIONAL standard deduction: per spouse for MFJ, single figure for
// Single. Indexed as the statute indexes it — v6.30 (D-60; docs/SCOPE_D60_DOLLAR_UNITS_V630.md): §1(f)(3)'s chained CPI-U, modelled
// as the plan's inflation less 0.25 points, from the as-of year (through v6.29, a flat 2%/yr proxy). `i` is Σ prob × inflation over the
// DOM app's live SCENARIOS table under its default preset (units_v630.mjs), read once the example data has loaded — never the app's helper.
// NOT the OBBBA $6,000 bonus (2025-2028), which the ladder deliberately does not model — see the
// note in projectBrackets(). Engine B does model it, so the Roth and Taxes tabs differ for any
// ladder year <= 2028. That divergence is disclosed, not asserted here.
// v6.49 (the 2027 tax figures, found by the build review): a build holding Rev. Proc. 2026-35's table reads it for every year from 2027,
// indexed from 2027; every row this suite reads is 2029 or 2031, so on such a build the reference is the 2027 table (tables_v649.mjs, typed
// from the document) indexed from 2027. The build is the bundle this suite loads: the current one by default (no tag), or the tag in a
// bundle path given on the command line (dom_v648.cjs → v648).
const _T16 = await import("./tables_v649.mjs");
const _TAG16 = ((process.argv[2] || "").match(/v\d{3}/) || [null])[0];
const H27_16 = _T16.holds2027(_TAG16), YR0 = H27_16 ? 2027 : 2026, _F16 = _T16.FED_T[YR0];
const STD_REF = H27_16 ? { S: _F16.STD.S, M: _F16.STD.M } : { S: 16100, M: 32200 }, SR_REF = H27_16 ? { S: _F16.SR.S, M: _F16.SR.M } : { S: 2050, M: 1650 };
const BR4 = st => H27_16 ? _F16.BR[st].slice(0, 4) : (st === "S" ? [[0.10, 12400], [0.12, 50400], [0.22, 105700], [0.24, 201775]] : [[0.10, 24800], [0.12, 100800], [0.22, 211400], [0.24, 403550]]);
let IDX_REF = (n) => Math.pow(1.02, n);   // replaced below, once the live table is readable
// Expected deduction in $K for a given year, filing status and count of spouses aged 65+.
const dedRefK = (year, single, n65) => {
  const i = IDX_REF(year - YR0);
  return single ? (STD_REF.S * i + (n65 > 0 ? SR_REF.S * i : 0)) / 1000
                : (STD_REF.M * i + n65 * SR_REF.M * i) / 1000;
};

// Ladder row shape: YEAR $CONVK $TAXABLEK RATE% $FEDK $MAGIK <irmaa flag> <trad> <roth>
const readLadder = () => {
  const t = body().textContent || "";
  const i = t.indexOf("TRAD BALROTH BAL");
  if (i < 0) return null;
  const seg = t.slice(i, i + 6000);
  const re = /(20\d\d)\$(\d+)K\$(\d+)K(\d+)%\$([\d.]+)K\$(\d+)K/g;
  const out = {}; let m;
  while ((m = re.exec(seg)) !== null)
    out[+m[1]] = { conv: +m[2], taxable: +m[3], rate: +m[4], fed: parseFloat(m[5]), magi: +m[6] };
  return out;
};

// applyLoadedData takes a WRAPPER and does not re-render, so park off the target tab first (§C).
const configure = async ({ single, lifeExpA, lifeExpB }) => {
  const P = JSON.parse(JSON.stringify(T.PORTFOLIO));
  P.single = single;
  if (lifeExpA !== undefined) P.lifeExpA = lifeExpA;
  if (lifeExpB !== undefined) P.lifeExpB = lifeExpB;
  if (single) P.incomeSources.ssB = { ...(P.incomeSources.ssB || {}), planned: 0, plannedAge: 67, tableByAge: {} };
  await act(async () => { T.applyLoadedData({ portfolio: P }); });
  await flush(); await flush();
  await gotoTab("taxes");
  return T.PLAN_TIMELINE;
};

try {
  await act(async () => { root.render(React.createElement(DangerClose)); });
  await flush(); await flush();
  const example = [...body().querySelectorAll("button, [role=button], div")]
    .filter(el => /use example data/i.test(el.textContent || "") && el.children.length === 0)[0];
  ck("harness: landing screen offers Use Example Data", !!example);
  await click(example); await flush(); await flush();

  const g = window.__g;
  { const { planInflation, CHAINED_GAP } = await import("./units_v630.mjs");
    const i = planInflation(g.SCENARIOS()), asOf = g.PLAN_TIMELINE().asOfYear;
    ck("harness: the as-of year is 2026 (the reference's year offsets count from it)", asOf === 2026, String(asOf));
    IDX_REF = (n) => Math.pow(1 + i - CHAINED_GAP, n);
    console.log(`  (bracket-family index: chained ${((i - CHAINED_GAP) * 100).toFixed(3)}%/yr from ${asOf})`); }
  const TC = g.TAX_CONSTS();
  const IC = g.IRMAA_CONSTS();
  ck("constants: Single standard deduction is half MFJ (the gap the defect lived in)",
    TC.SGL_STD * 2 === TC.MFJ_STD, `SGL ${TC.SGL_STD} vs MFJ ${TC.MFJ_STD}`);
  ck("constants: shared SS provisional thresholds exist for BOTH statuses",
    TC.SS_THR2_SGL === 34000 && TC.SS_THR2_MFJ === 44000,
    `SGL ${TC.SS_THR2_SGL} / MFJ ${TC.SS_THR2_MFJ} — the ladder used to hardcode 44000`);

  // ── CASE 1 — the MARRIED household must be untouched by this fix ────────────────────────────
  await configure({ single: false });
  ck("case 1: Roth tab reachable (couple)", await gotoTab("roth"));
  const mfj = readLadder();
  ck("case 1: ladder rows parsed (couple)", !!mfj && Object.keys(mfj).length > 3,
    mfj ? `${Object.keys(mfj).length} rows` : "none");
  if (mfj && mfj[2029]) {
    // The label used to read "unchanged by the fix", meaning the v5.15 FILING fix. v5.20's
    // deduction fix DID move these figures — 2029 taxable 74 -> 72, fed 8.3 -> 8.1 — so the
    // year is named explicitly to stop the next reader thinking something regressed.
    // v6.30 (D-60): the frozen $72K / 12% / $8.1K were v6.29-unit figures (a flat 2% bracket index, the ladder's SS and seeds in today's
    // dollars). From v6.30 the row is in 2029's own dollars, so the pin is re-derived rather than re-frozen: the couple's row is the MFJ
    // reading of its own MAGI — the MFJ deduction with ONE age-65 extra, the MFJ brackets, both from the Rev. Proc. 2025-32 reference
    // indexed as above. A filing-status leak (the collateral movement this check exists for) fails all three.
    const BR_M1 = BR4("M"), ix = IDX_REF(2029 - YR0);
    const ti1 = mfj[2029].magi * 1000 - dedRefK(2029, false, 1) * 1000;
    let tax1 = 0, prev1 = 0, rate1 = 0;
    for (const [rate, up] of BR_M1) { const u = up * ix; const seg = Math.min(ti1, u) - prev1; if (seg > 0) { tax1 += seg * rate; rate1 = rate; } prev1 = u; if (ti1 <= u) break; }
    ck("case 1: the couple's 2029 row is the MFJ reading of its own MAGI (no collateral movement from the v5.15 FILING fix)",
      Math.abs(mfj[2029].taxable - ti1 / 1000) <= 1.5 && mfj[2029].rate === Math.round(rate1 * 100) && Math.abs(mfj[2029].fed - tax1 / 1000) <= 0.3,
      `2029 taxable $${mfj[2029].taxable}K rate ${mfj[2029].rate}% fed $${mfj[2029].fed}K vs hand $${(ti1 / 1000).toFixed(1)}K ${Math.round(rate1 * 100)}% $${(tax1 / 1000).toFixed(2)}K`);

    // ── v5.20: the age-65 additional standard deduction ──────────────────────────────────────
    // Spouse A is 65 in 2029; spouse B (born two years later) not until 2031. So 2029 must carry
    // ONE extra and 2031 must carry TWO. A naive fix that adds the extra whenever the household
    // is 65+ would pass the 2031 case and fail 2029 — which is why both are asserted.
    // Gap = MAGI - taxable, both rounded to $K by the DOM, so tolerance is +/-1.5K.
    if (mfj[2031]) {
      const gap29 = mfj[2029].magi - mfj[2029].taxable;
      const exp29 = dedRefK(2029, false, 1);
      ck("case 1 [EXTINCTION]: 2029 deduction carries exactly ONE age-65 extra (spouse B is 63)",
        Math.abs(gap29 - exp29) <= 1.5,
        `gap $${gap29}K vs expected $${exp29.toFixed(1)}K; bare deduction would be $${dedRefK(2029, false, 0).toFixed(1)}K`);

      const gap31 = mfj[2031].magi - mfj[2031].taxable;
      const exp31 = dedRefK(2031, false, 2);
      ck("case 1 [EXTINCTION]: 2031 deduction carries TWO age-65 extras (both spouses 65+)",
        Math.abs(gap31 - exp31) <= 1.5,
        `gap $${gap31}K vs expected $${exp31.toFixed(1)}K`);

      // The discriminating check: between 2029 and 2031 the deduction must grow by MORE than
      // two years of indexation, because a second person crossed 65. Indexation alone would
      // give gap29 * 1.02^2. This is what separates "the extra is applied per spouse" from
      // "the extra is applied once and then inflated".
      const idxOnly = gap29 * IDX_REF(2);
      ck("case 1: the 2029->2031 rise is a SECOND extra, not just two years of indexation",
        gap31 - idxOnly >= 1,
        `gap $${gap29}K -> $${gap31}K; indexation alone would give $${idxOnly.toFixed(1)}K`);
    }
  }

  // ── CASE 2 — the SINGLE filer, which is the whole finding ───────────────────────────────────
  await configure({ single: true });
  ck("case 2: Roth tab reachable (single filer) — it is NOT gated off", await gotoTab("roth"));
  const sgl = readLadder();
  ck("case 2: ladder rows parsed (single)", !!sgl && Object.keys(sgl).length > 3);
  if (sgl && sgl[2029]) {
    const r = sgl[2029];
    // The deduction is the MAGI-to-taxable gap. Before v5.15 it was ~$34K, which is MFJ_STD
    // indexed and nothing else — the earlier note here called that "MFJ_STD + senior", which was
    // wrong twice over: no senior extra was applied anywhere in this ladder until v5.20, and
    // MFJ_STD plus two extras would have been ~$38K. Post-fix it must be roughly half.
    const gap = r.magi - r.taxable;
    // v5.20: this expectation now includes the single age-65 extra ($2,050 indexed), and the
    // tolerance drops from +/-3K to +/-1.5K. At +/-3K it could not discriminate: the extra is
    // ~$2.2K at 2029, INSIDE the old tolerance, so this check passed identically before and
    // after the fix and proved nothing about the deduction it names.
    const expSgl = dedRefK(2029, true, 1);
    ck("case 2 [EXTINCTION]: the deduction is the SINGLE standard deduction PLUS the age-65 extra",
      Math.abs(gap - expSgl) <= 1.5,
      `MAGI $${r.magi}K - taxable $${r.taxable}K = $${gap}K, expected ~$${expSgl.toFixed(1)}K ` +
      `(bare Single $${dedRefK(2029, true, 0).toFixed(1)}K; pre-v5.15 married ~$34K)`);
    // The bracket. $78K of taxable income is in Single's 22% band and MFJ's 12% band.
    ck("case 2 [EXTINCTION]: the marginal rate is scored against SINGLE brackets",
      r.rate === 22, `rate ${r.rate}% on $${r.taxable}K taxable (pre-fix 12%, the MFJ band)`);
    // Independent hand reference from IRS Rev. Proc. 2025-32, NOT the app's own tables.
    const BR_S = BR4("S");
    const infl = IDX_REF(2029 - YR0);
    let ti = r.taxable * 1000, tax = 0, prev = 0;
    for (const [rate, up] of BR_S) { const u = up * infl; const seg = Math.min(ti, u) - prev; if (seg > 0) tax += seg * rate; prev = u; if (ti <= u) break; }
    ck("case 2 [EXTINCTION]: federal tax matches an independent Single-bracket computation",
      Math.abs(r.fed * 1000 - tax) <= 500,
      `shown $${r.fed}K vs hand-computed $${(tax / 1000).toFixed(1)}K`);
    // v6.23 (D-49): RE-PINNED. Through v6.22 this asserted `r.fed > 9` against the v5.14 build's $6.7K — both figures measured on a
    // household that ran on the built-in spouse-B wages (every plan with no streams was paid them, single plans included; 2029 is this
    // household's retirement year, $20,000). From v6.23 a single plan is paid none, so the row's tax falls to ~$6.6K with the deduction and
    // the brackets still Single (the three EXTINCTION checks above). The statement is unchanged — the fix RAISES a single filer's tax
    // above what married figures would charge — and is now made on this build's own row: the pre-v5.15 reading (MFJ_STD indexed, no
    // age-65 extra, MFJ brackets — hand reference, Rev. Proc. 2025-32) charged on the SAME MAGI, by more than the ±$500 display band.
    const BR_M = BR4("M");
    let tiM = Math.max(0, r.magi * 1000 - dedRefK(2029, false, 0) * 1000), taxM = 0, prevM = 0;
    for (const [rate, up] of BR_M) { const u = up * infl; const seg = Math.min(tiM, u) - prevM; if (seg > 0) taxM += seg * rate; prevM = u; if (tiM <= u) break; }
    ck("case 2: the correction RAISES the single filer's tax (non-conservative defect removed) — above the married-figures tax on the same MAGI",
      r.fed * 1000 - taxM > 500, `shown $${r.fed}K vs $${(taxM / 1000).toFixed(1)}K on married figures (MAGI $${r.magi}K); v6.22's household, with the built-in wages, showed more than $9K`);
  }

  // ── CASE 3 — the shared IRMAA threshold helper, not a fifth private copy ────────────────────
  // STRUCTURAL, and deliberately so. The ladder only renders its cliff figure on rows that actually
  // trigger IRMAA, which the example household never does, so there is no rendered number to read
  // without inventing a second high-income fixture. Asserting the SOURCE is the honest alternative:
  // the block must hold no private copy of the threshold arithmetic and must call the shared helper.
  // (An earlier draft of this case computed the expected threshold from constants and compared it to
  // itself — a tautology that passed on both builds. Recorded because the failure mode is easy to
  // repeat: a test that never touches the app cannot fail for the right reason.)
  {
    const src = readFileSync(new URL("../DangerClose.jsx", import.meta.url), "utf8");
    const i = src.indexOf('activeTab === "roth"');
    const j = src.indexOf("single: !!_tlR.single", i);
    const ladder = i >= 0 && j > i ? src.slice(i, j) : null;
    ck("case 3: ladder block located in canonical source", !!ladder);
    if (ladder) {
      ck("case 3 [EXTINCTION]: the ladder holds NO private IRMAA inflator (was Math.pow(1.03, ...))",
        !/Math\.pow\(1\.03/.test(ladder), "a 1.03 inflator is still present in the ladder block");
      // ⚠ v5.75 (D-7): the ladder's bracket projection was HOISTED out of the tab to module level as
      // `projectBracketsAt`, so one of the two call sites now sits OUTSIDE the `ladder` slice. The
      // assertion is unchanged in substance — both sites must still call the shared helper and hold
      // no private copy — so the region searched is widened to follow the code, rather than the
      // count being lowered to 1, which would have retired half the check silently.
      const _pbAt = src.indexOf("function projectBracketsAt(");
      ck("case 3: the hoisted projection is present in canonical source (v5.75, D-7)", _pbAt >= 0);
      // v6.66 (D-99): and the lookback site moved to module level with the table's rows (`rothYearTable`); the region follows it too.
      const _ryAt = src.indexOf("function rothYearTable(");
      const region = ladder + (_pbAt >= 0 ? src.slice(_pbAt, src.indexOf("\n}", _pbAt)) : "") + (_ryAt >= 0 ? src.slice(_ryAt, src.indexOf("\n}", _ryAt)) : "");
      ck("case 3 [EXTINCTION]: the ladder calls the shared irmaaThresholdFor helper",
        (region.match(/irmaaThresholdFor\(/g) || []).length >= 2,
        "expected both the projection and the lookback site to use the shared helper");
      ck("case 3 [EXTINCTION]: the ladder no longer hardcodes the married SS provisional literals",
        !/provisional > 44000/.test(ladder) && !/provisional > 32000/.test(ladder),
        "loose 32000/44000 literals still present, bypassing TAX_CONSTS");
      ck("case 3: the ladder no longer hardcodes married brackets or deduction",
        !/const stdDed2026 = TAX_CONSTS\.MFJ_STD/.test(ladder)
        && !/const brackets2026 = TAX_CONSTS\.MFJ_BR/.test(ladder));
    }
  }

  // ── CASE 4 — the survivor transition (scope change 3) ───────────────────────────────────────
  // A couple whose first death lands inside the ladder window: years after it must switch to Single.
  const tl = await configure({ single: false, lifeExpA: 66, lifeExpB: 87 });
  const dY = Math.min(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB);
  ck("case 4 setup: first death falls inside the conversion window", dY < 2040, `deathYr1 ${dY}`);
  ck("case 4: Roth tab reachable", await gotoTab("roth"));
  const surv = readLadder();
  if (surv && surv[dY] && surv[dY + 1]) {
    const before = surv[dY], after = surv[dY + 1];
    // Pub. 501: the death year still files jointly; the year after switches. With income roughly
    // flat, the Single switch narrows the deduction and the brackets, so tax jumps.
    // NOT DISCRIMINATING on its own: tax also rose across this boundary pre-fix, because income
    // moves there anyway. It earns its place paired with the deduction assertion below, which is
    // what isolates the filing switch.
    ck("case 4: the year after the first death shows a tax step-up",
      after.fed > before.fed, `${dY} $${before.fed}K -> ${dY + 1} $${after.fed}K`);
    const g2 = after.magi - after.taxable, g1 = before.magi - before.taxable;
    ck("case 4 [EXTINCTION]: the survivor's deduction drops to the Single figure",
      g2 < g1 - 8, `deduction gap $${g1}K -> $${g2}K`);
  } else {
    ck("case 4: rows present around the death year", false, `deathYr1 ${dY}; rows ${surv ? Object.keys(surv).join(",") : "none"}`);
  }
} catch (e) {
  fail++; console.log(`  \u2717 t16 run threw: ${String(e).slice(0, 400)}`);
}

console.log(`\nt16 SUITE: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
