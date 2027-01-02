// t43 — ONE §86 RULE FOR EVERY ENGINE (C-4 + §1f)
// (SCOPE_SS86_ONE_RULE; added for v5.77). Runs on BOTH legs:
//     node t43_ss86_one_rule.mjs v576   |   node t43_ss86_one_rule.mjs v577
//
// THE LAW. 26 U.S.C. §86(a), and its executable form, the Social Security Benefits Worksheet in the
// 2025 Form 1040 instructions (lines 6a/6b). Re-read from irs.gov (i1040gi.pdf) at the v5.77 build:
// line 8 base $25,000 single / $32,000 joint; line 9 stops at zero when line 7 does not exceed it;
// line 10 $9,000 / $12,000; line 14 "the smaller of line 2 or line 13" (½ of benefits vs ½ of the
// capped excess); line 18 "the smaller of line 16 or line 17" (85% of benefits).
//
// WHAT v5.77 CHANGED. Through v5.76 the rule was written out four times (Engines A, B, C and the
// Roth tab). Engine A's copy dropped line 14's ½-of-benefits limb in the upper tier (C-4,
// pessimistic). Engine C's copy was right but was handed the JOINT thresholds for a household single
// from the start (§1f, optimistic — it hid an IRMAA surcharge). v5.77 replaces all four with one
// module-level `taxableSS86(ss, other, filingSingle)`.
//
// THE ORACLES are written HERE, independently of the app: `worksheet` follows the IRS lines with
// the dollar amounts typed in (not read from TAX_CONSTS), and `statute` follows §86(a)'s own
// wording. Section B asserts the two agree with each other before either is used as a reference.
//
// ⚠ ENGINE A'S RESOLUTION. Engine A (runRothStrategies) returns only totals, not per-year taxable
//   SS. It is measured through its tax on a one-year household whose only other income is a pension
//   (no state tax, no investment income): totTax must equal the ordinary tax on
//   pension + worksheet − deductions, to the dollar. That resolves taxable SS to about $10 at the
//   10% rate — far finer than the defect (up to $1,838 single / $2,463 joint) — but it is not "to
//   the cent", and cells with no taxable income carry no information; section C counts those out.
//   Engines B and C are read directly and compared to the cent.
//
// HAND CHECKS (worked from the worksheet, not from the oracle below; single, born 1958, 2026,
// deductions 16,100 + 2,050 = 18,150; 10% to 12,400 then 12%):
//   A-1  SS 6,000, pension 32,000: line 7 = 35,000; line 9 = 10,000; line 11 = 1,000; line 13 = 4,500;
//        line 14 = min(3,000, 4,500) = 3,000; line 15 = 850; line 18 = min(3,850, 5,100) = 3,850.
//        Tax on 32,000 + 3,850 − 18,150 = 17,700 → 1,240 + 0.12 × 5,300 = 1,876.
//        Engine A through v5.76 used 0.5 × min(10,000, 9,000) + 850 = 5,350 → capped 5,100 → 2,026.
//   A-2  SS 8,000, pension 31,000: line 14 = min(4,000, 4,500) = 4,000; + 850 = 4,850 (cap 6,800).
//        31,000 + 4,850 − 18,150 = 17,700 → 1,876. v5.76: 5,350 → 18,200 → 1,936.
//   D-1  single, SS 60,000, pension 62,500: line 7 = 92,500; line 11 = 58,500 → line 15 = 49,725;
//        line 14 = min(30,000, 4,500) = 4,500; line 16 = 54,225 > line 17 = 51,000 → 51,000.
//        MAGI = 62,500 + 51,000 = 113,500. With the joint amounts (v5.76's Engine C): line 11 = 48,500
//        → 41,225; line 14 = 6,000; 47,225 → MAGI 109,725. The TIER and the $1,150 lifetime surcharge
//        are MEASURED engine output (IRMAA tables and lookback), pinned, not hand-derived.
//
// GATED PER LEG (OPERATIONS §B2). The v576 leg asserts what was true for v5.76, as dated
// [KNOWN DEFECT 2026-09-24] pins; it is the before/after witness for this release.
import { execFileSync } from "child_process";
import { existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2];
const KNOWN_VERSIONS = ["v576", "v577", "v578", "v579", "v580", "v581", "v582", "v583", "v584", "v585", "v586", "v587", "v588", "v589", "v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  \u2717 FATAL: version tag "${VER}" is not registered in this suite.\n    Registered: ${KNOWN_VERSIONS.join(", ")}`);
  process.exit(1);
}
const POST = VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))));

// Optional third argument: a module path, for the negative controls (qa/tools/controls_v577_ss86.py). The parser
// check reads the .jsx beside it, so a control's mutant is what the structural check sees too.
const MODPATH = process.argv[3] || `./app_${VER}.mjs`;
const mod = await import(MODPATH);
const G = mod.__g, E = mod.__engines;
// v6.30 (D-60; docs/SCOPE_D60_DOLLAR_UNITS_V630.md): the IRMAA tiers index at CPI-U (the plan's inflation) and Engine C states each year in
// its own dollars. §D's household was a knife-edge at the 2% proxy (MAGI $113,500 against a 2028 tier-1 floor of $113,404); at CPI-U the floor
// is above it and the household no longer discriminates, so on the v6.30 leg its pension is raised to $64,500 — the single reading lands in
// tier 1, the joint-threshold defect would not — and every figure is derived. §F's MAGI figures (measured through v6.29) are derived on this
// leg from the shared federal oracle's §86 MAGI (qa/tools/fed_oracle_v630.mjs) on Engine B's rows for the same run, with Engine C's own
// legs checked against Engine B's. `i` is Σ prob × inflation over this module's SCENARIOS table (units_v630.mjs).
const U630 = ["v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so register_tag2 widens it each release
const I30 = Object.values(G.SCENARIOS()).reduce((t, sc) => t + sc.prob * sc.inflation, 0);
let FED30 = null;
const { holds2027: _h27_43 } = await import("./tables_v649.mjs");   // v6.49: the oracle's 2027 table on a leg that holds it
if (U630) { const { existsSync } = await import("fs");
  const _f = [new URL("./tools/fed_oracle_v630.mjs", import.meta.url), new URL("./fed_oracle_v630.mjs", import.meta.url)].find(u => existsSync(u));
  FED30 = (await import(_f.href)).makeFedOracle; }
// v6.18 (D-41): Engine D reads the expense table year by year, which moved three §F figures (they ride on the example's draws). PIN18
// picks the v6.18 figures (measured at the build); the v6.18 leg is ALSO run with DC_V617_SPENDING=1, where §F loads v6.17's spending as
// a table (qa/tools/v617_spending.mjs) and every v6.17 figure must still come out exactly — the attribution of each move.
const POST_D41 = ["v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the registrar widens it
const SPEND17 = POST_D41 && process.env.DC_V617_SPENDING === "1";
const PIN18 = POST_D41 && !SPEND17;
const P41 = (v617, v618) => PIN18 ? v618 : v617;
// v6.21 (D-42): the example's table carries four $40,000 car rows from 2037, which Engine D now spends, so every example figure here that
// rides on its draws after 2036 moved. PIN21 picks the v6.21 figures (measured at the build). The v6.21 leg is ALSO run with
// DC_V620_TABLE=1 — the example's table without its car rows, which is v6.20's — and there every v6.20 figure must come out exactly: that
// second run attributes each move to the rows alone (runsuite.sh, "<suite>-<cur>-table620"; t84 C proves v6.21 on that table IS v6.20).
const POST_D42 = ["v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the registrar widens it
const TABLE620 = POST_D42 && process.env.DC_V620_TABLE === "1";
const PIN21 = POST_D42 && !TABLE620;
const P42 = (v620, v621) => PIN21 ? v621 : v620;
// v6.23 (D-49): through v6.22 every plan with no income streams was paid built-in spouse-B wages ($20,000, $18,000 and $15,000 in its
// retirement year and the two after), single plans included — so §F's example made single ran on $18,000 of wages in 2030 (its retirement
// year is 2029). From v6.23 a single plan is paid none, and F-3 and F-4 — controls for §1f, which must otherwise never move — move once.
// P49 picks the v6.23 figures; the v6.22 figures stay on the v6.22 leg. ATTRIBUTION, measured at the build: on each of the three tables
// §F runs on, v6.23's Engine C rows equal v6.22's with the built-in work switched off (a $0 stream) — every row, bit for bit — so the whole
// move is the wages (t86 §C proves the same across every engine). F-1, F-2 and F-5 do not move.
const POST_D49 = ["v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the registrar widens it
const P49 = (v622, v623) => POST_D49 ? v623 : v622;
const EX0 = JSON.parse(JSON.stringify(G.EXPENSES())).filter(e => !(TABLE620 && e && e.label === "Replacement car"));   // v6.21: TABLE620 → v6.20's table
const { v617Table } = await import("./tools/v617_spending.mjs");
if (SPEND17) console.log("  (DC_V617_SPENDING=1 — §F on v6.17's spending, as a table: every v6.17 figure must come out exactly)");
const EXAMPLE = JSON.parse(JSON.stringify(G.PORTFOLIO()));   // captured before section A replaces the portfolio

let pass = 0, fail = 0; const fails = [];
const T = (name, got, exp) => { const ok = typeof exp === "number" ? Math.abs(got - exp) < 0.005 : got === exp;
  if (ok) pass++; else { fail++; fails.push(`  \u2717 ${name}: got ${got}  exp ${exp}`); } };
const OK = (name, cond, detail = "") => { if (cond) pass++; else { fail++; fails.push(`  \u2717 ${name}${detail ? " — " + detail : ""}`); } };
console.log(`t43 — ONE §86 RULE FOR EVERY ENGINE (${VER})`);

// ── the two independent oracles ────────────────────────────────────────────────────────────────
const worksheet = (L1, L3, joint) => {                 // lines 4 and 6 are zero for these households
  const L2 = 0.5 * L1, L7 = L2 + L3, L8 = joint ? 32000 : 25000;
  if (!(L8 < L7)) return 0;                            // line 9: "Is line 8 less than line 7?" No → 0
  const L9 = L7 - L8, L10 = joint ? 12000 : 9000;
  const L11 = Math.max(0, L9 - L10), L12 = Math.min(L9, L10), L13 = 0.5 * L12, L14 = Math.min(L2, L13);
  const L15 = 0.85 * L11, L16 = L14 + L15, L17 = 0.85 * L1;
  return Math.min(L16, L17);                           // line 18
};
const statute = (ss, other, joint) => {                // §86(a)(1) and (a)(2), §86(c) amounts
  const base = joint ? 32000 : 25000, adj = joint ? 44000 : 34000, prov = other + ss / 2;
  const a1 = Math.min(ss / 2, Math.max(0, prov - base) / 2);
  if (prov <= adj) return a1;
  return Math.min(0.85 * ss, 0.85 * (prov - adj) + Math.min(a1, (adj - base) / 2));
};

// ── A · Engine A's worked cases (the audit probe's household) ─────────────────────────────────
G.setPortfolio({ positions: [], stateCode: null, incomeStreams: [{ monthly: 0, tax: "ordinary", owner: "A", startYear: 2000, endYear: 9999 }] });
const baseA = (o) => ({ single: true, asOfYr: 2026, retireYr: 2026, horizonYr: 2026, ladderEnd: 2026, ladderEndA: 2026, ladderEndB: 2026,
  dobAYr: 1958, dobBYr: 1958, survivor: "A", deathYr1: 2099, ssA: 0, ssB: 0, ssAYr: 2025, ssAMo: 1, ssBYr: 2025, ssBMo: 1,
  pen: 0, stateRate: 0, stateCode: null, convTaxFunding: "withhold", taxableGainFrac: 0, acaPremium: 0, acaSize: 0, taxYieldPct: 0, currentConv: 0,
  tradInit: 0, rothInit: 0, tradInitA: 0, rothInitA: 0, tradInitB: 0, rothInitB: 0, taxableInit: 0, ...o });
const taxA = (ss, pen, joint) => G.runRothStrategies(baseA({ single: !joint, ssA: ss / 12, pen: pen / 12 })).find(x => x.key === "none").totTax;
if (POST) {
  T("A-1 Engine A, SS 6,000 / pension 32,000: tax $1,876 (worksheet, hand-checked)", taxA(6000, 32000, false), 1876);
  T("A-2 Engine A, SS 8,000 / pension 31,000: tax $1,876 (hand-checked)", taxA(8000, 31000, false), 1876);
} else {
  T("A-1 [KNOWN DEFECT 2026-09-24, C-4] Engine A overstates by $150: tax $2,026", taxA(6000, 32000, false), 2026);
  T("A-2 [KNOWN DEFECT 2026-09-24, C-4] Engine A overstates by $60: tax $1,936", taxA(8000, 31000, false), 1936);
}
T("A-3 control (85% cap binds), SS 6,000 / pension 34,000: $2,266 on every leg", taxA(6000, 34000, false), 2266);
T("A-4 control (large benefits), SS 24,000 / pension 40,000: $4,750 on every leg", taxA(24000, 40000, false), 4750);

// ── B · the helper against both oracles, across every border ──────────────────────────────────
const H = G.taxableSS86;
const SS = [0, 1, 2999.99, 3000, 6000, 8000, 8999, 9000, 9001, 11999, 12000, 12001, 15600, 18000, 24000, 36000, 55200, 80000];
const OTH = [0, 5000, 12345.67, 20000, 24999, 25000, 28000, 30000, 31999.5, 34000, 38000, 44000, 50000, 62500, 90000, 150000];
const cells = [];
for (const joint of [false, true]) {
  const base = joint ? 32000 : 25000, adj = joint ? 44000 : 34000;
  for (const ss of SS) {
    const extra = [base, adj].flatMap(t => [t - ss / 2 - 1, t - ss / 2, t - ss / 2 + 0.01, t - ss / 2 + 1]);
    // where line 16 meets line 17 (the 85% cap starts to bind), and a dollar either side
    const l14 = Math.min(ss / 2, (adj - base) / 2), capP = adj + (0.85 * ss - l14) / 0.85;
    if (capP > adj) extra.push(capP - ss / 2 - 1, capP - ss / 2, capP - ss / 2 + 1);
    for (const o of [...OTH, ...extra]) if (o >= 0) cells.push([ss, o, joint]);
  }
}
let agreeOr = 0; const region = { none: 0, middle: 0, limbBinds: 0, capBinds: 0, upperOther: 0 };
for (const [ss, o, j] of cells) {
  const w = worksheet(ss, o, j), s = statute(ss, o, j); if (Math.abs(w - s) < 1e-9) agreeOr++;
  const base = j ? 32000 : 25000, adj = j ? 44000 : 34000, prov = o + ss / 2;
  if (prov <= base) region.none++; else if (prov <= adj) region.middle++;
  else if (w === 0.85 * ss) region.capBinds++; else if (ss / 2 < (adj - base) / 2) region.limbBinds++; else region.upperOther++;
}
T("B-0 the worksheet and statute oracles agree on every cell (the reference is sound)", agreeOr, cells.length);
for (const k of Object.keys(region)) OK(`B-0 the sweep reaches the ${k} region (no border left unpriced)`, region[k] > 0, `${region[k]} cells`);
if (POST) {
  OK("B-1 taxableSS86 is exported by this build", typeof H === "function");
  let bad = 0, worst = 0, ex = "";
  for (const [ss, o, j] of cells) { const d = Math.abs(H(ss, o, !j) - worksheet(ss, o, j)); if (d >= 0.005) { bad++; if (d > worst) { worst = d; ex = `SS ${ss}, other ${o}, ${j ? "joint" : "single"}`; } } }
  OK(`B-2 taxableSS86 = the worksheet to the cent on all ${cells.length} cells, single and joint`, bad === 0, `${bad} disagree, worst ${worst.toFixed(2)} at ${ex}`);
  T("B-3 line 14 binds: single SS 6,000 / other 32,000 → 3,850 (not 5,100)", H(6000, 32000, true), 3850);
  T("B-4 line 14 binds: joint SS 8,000 / other 42,000 → 4,850", H(8000, 42000, false), worksheet(8000, 42000, true));
  T("B-5 at the base amount exactly (single, provisional 25,000) nothing is taxable", H(10000, 20000, true), 0);
} else {
  OK("B-1 [pre-v5.77] no shared §86 helper exists on this build (four private copies)", typeof H === "undefined");
}

// ── C · Engines A, B and C on one grid, against the worksheet ─────────────────────────────────
const BASE = JSON.parse(JSON.stringify(G.PORTFOLIO()));
const load = (S, P, joint) => { const X = JSON.parse(JSON.stringify(BASE));
  Object.assign(X, { positions: [], otherAccounts: [], stateCode: null, _incomeFromForm: true, single: !joint,
    dobA: "1958-01-01", dobB: "1958-01-01", lifeExpA: 95, lifeExpB: 95,
    incomeStreams: [{ monthly: 0, tax: "ordinary", owner: "A", startYear: 2000, endYear: 9999 }] });
  X.incomeSources = { ...X.incomeSources, pension: { amount: P / 12 },
    ssA: { tableByAge: {}, planned: S / 12, plannedAge: 62 }, ssB: { tableByAge: {}, planned: 0, plannedAge: 62 } };
  G.applyLoadedData({ portfolio: X }); };
const TC = G.TAX_CONSTS();
const ordTax = (ti, joint) => { let t = 0, lo = 0; for (const b of joint ? TC.MFJ_BR : TC.SGL_BR) { const up = b.upper == null ? Infinity : b.upper;
  if (ti > lo) t += (Math.min(ti, up) - lo) * b.rate; lo = up; } return t; };
const dedA = (joint) => joint ? TC.MFJ_STD + 2 * TC.SENIOR_EXTRA_MFJ : TC.SGL_STD + TC.SENIOR_EXTRA_SGL;   // both 68 in 2026; Engine A omits the OBBBA bonus
const AA = { retireYear: 2026, rothAmount: 0, qcdAnnual: 0, taxYield: 0 };
let n = 0, bB = 0, bC = 0, wC = 0, bCj = 0, bA = 0, infoA = 0, overA = 0, infoLimbA = 0;
for (const joint of [false, true]) for (const S of [3000, 6000, 8000, 9000, 11000, 12500, 20000, 40000])
  for (const P of [10000, 20000, 25000, 28000, 30000, 32000, 34000, 38000, 44000, 60000]) {
    load(S, P, joint); n++;
    const b = E.computeTaxPlan(AA).rows.find(r => r.yr === 2026), c = E.computeIrmaaPlan(AA).rows.find(r => r.yr === 2026);
    const law = worksheet(b.ssTotal, P, joint);
    if (Math.abs(b.ssTaxable - law) >= 0.005) bB++;
    const dC = Math.abs((c.magi - P) - law);             // Engine C: MAGI minus the only other income
    if (dC >= 0.005) { bC++; wC = Math.max(wC, dC); if (joint) bCj++; }
    // v6.47 (D-77): Engine A's figure is the worksheet on the benefit its hand-built P pays — spouse A's S alone, as the P carries no spousal
    // fields (a P without them pays none). Engines B and C read the loaded plan, whose joint households give spouse B no benefit of her own, so
    // from v6.47 their Social Security includes her spousal top-up (b.ssTotal). On every earlier leg b.ssTotal is S and the two are the same.
    const ti = P + worksheet(S, P, joint) - dedA(joint);
    if (ti > 0) {                                        // a cell with no taxable income says nothing about Engine A
      infoA++; const a = taxA(S, P, joint), exp = Math.round(ordTax(ti, joint));
      if (worksheet(S, P, joint) < 0.85 * S && S / 2 < (joint ? 6000 : 4500) && P + S / 2 > (joint ? 44000 : 34000)) infoLimbA++;
      if (a !== exp) { bA++; if (a > exp) overA++; }
    }
  }
console.log(`  measured: sweep ${cells.length} cells ${JSON.stringify(region)} | grid: B off ${bB}, C off ${bC} (joint ${bCj}, worst ${wC.toFixed(2)}), A informative ${infoA} (line-14 ${infoLimbA}), A off ${bA} (over ${overA})`);
T("C-0 the grid is 160 households (8 benefits × 10 pensions × 2 filing statuses)", n, 160);
T("C-1 Engine B = the worksheet on all 160, to the cent (correct since v5.45)", bB, 0);
OK("C-2 Engine A is measurable on this grid (cells with taxable income, including line-14 cells)", infoA >= 100 && infoLimbA > 0, `${infoA} informative, ${infoLimbA} where line 14 binds`);
if (POST) {
  T("C-3 Engine C = the worksheet on all 160, single AND joint, to the cent (D-5)", bC, 0);
  T("C-4 Engine A's tax = tax on the worksheet's figure, to the dollar, on every informative cell", bA, 0);
} else {
  T("C-3 [KNOWN DEFECT 2026-09-24, §1f] Engine C disagrees on 55 cells", bC, 55);
  T("C-3a [KNOWN DEFECT §1f] every disagreement is a SINGLE household (joint 80/80 agree)", bCj, 0);
  T("C-3b [KNOWN DEFECT §1f] worst disagreement $7,000 of taxable SS", Math.round(wC), 7000);
  OK("C-4 [KNOWN DEFECT 2026-09-24, C-4] Engine A disagrees on some cells, and only by OVERSTATING", bA > 0 && overA === bA, `${bA} disagree, ${overA} over`);
}

// C-5 · Engine A where line 14 BINDS — the region C-4 lives in. It is NARROW: from the adjusted base to
// the point where the 85% cap takes over, i.e. provisional income adj … adj + (0.85 − 0.5)/0.85 × SS
// (about 0.41 × benefits wide — $412 of pension for a $1,000 benefit). A pension grid in round steps
// jumps straight over it (a first draft of this section did, and reached 2 cells), so the cells are
// PLACED inside it, at fixed fractions of its width, for benefits under the line-10 half-gap.
{ let cellsL = 0, badL = 0, overL = 0, inRegion = 0, oldMatch = 0;
  // Engine A's pre-v5.77 upper tier, transcribed so the v576 leg can assert the defect's exact shape.
  const oldA = (ss, o, j) => { const t1 = j ? 32000 : 25000, t2 = j ? 44000 : 34000, p = o + 0.5 * ss;
    if (p <= t1) return 0; if (p <= t2) return Math.min(0.5 * (p - t1), 0.5 * ss);
    return Math.min(0.85 * ss, 0.5 * Math.min(p - t1, t2 - t1) + 0.85 * (p - t2)); };
  const G5 = [[false, [1000, 2500, 4000, 5500, 7000, 8500, 8990]], [true, [1000, 3000, 5000, 7000, 9000, 11000, 11990]]];
  for (const [joint, SSs] of G5) for (const S of SSs) for (const f of [0.05, 0.25, 0.5, 0.75, 0.95]) {
    const adj = joint ? 44000 : 34000, P = Math.round(adj - S / 2 + f * (0.35 / 0.85) * S);
    const law = worksheet(S, P, joint), ti = P + law - dedA(joint); if (ti <= 0) continue;
    cellsL++; if (P + S / 2 > adj && S / 2 < (joint ? 6000 : 4500) && law < 0.85 * S) inRegion++;
    const a = taxA(S, P, joint), exp = Math.round(ordTax(ti, joint)); if (a !== exp) { badL++; if (a > exp) overL++; }
    if (a === Math.round(ordTax(P + oldA(S, P, joint) - dedA(joint), joint))) oldMatch++; }
  console.log(`  measured: Engine A line-14 grid ${cellsL} cells (${inRegion} inside the region), off ${badL} (over ${overL})`);
  T("C-5 the line-14 grid: 70 cells, every one inside the region where line 14 binds", `${cellsL}/${inRegion}`, "70/70");
  if (POST) T("C-5 Engine A's tax = tax on the worksheet's figure on every line-14 cell, single and joint", badL, 0);
  // 66, not 70: the four cells with benefits $10 under the half-gap ($8,990 single, $11,990 joint)
  // overstate taxable SS by exactly $5.00 — at most 60 cents of tax, which rounds to the same dollar.
  // Measured at the v5.77 build; a first draft of this pin said 60, typed before the run.
  else { T("C-5 [KNOWN DEFECT 2026-09-24, C-4] Engine A's tax is wrong on 66 of the 70 cells (measured)", badL, 66);
         T("C-5 [KNOWN DEFECT C-4] …and on ALL 70 it equals the tax on the pre-v5.77 formula (the defect's exact shape)", oldMatch, 70);
         T("C-5 [KNOWN DEFECT C-4] …and every one is an OVERSTATEMENT (pessimistic)", overL, badL); }
}

// ── D · the IRMAA consequence of §1f (Engine C, single household) ─────────────────────────────
if (U630) {
  // v6.49: premium year 2028 reads CMS's 2027 table ($112,000 × (1+i)) on a leg that holds it (tables_v649.mjs); 2026's $109,000 × (1+i)² before
  const PEN = 64500, SS = 60000, thr = (await import("./tables_v649.mjs")).irmaaModel(VER, I30).thr(true, 0, 2028);   // the single tier-1 floor, premium year 2028
  const single = PEN + Math.min(0.85 * SS, 0.85 * (PEN + SS / 2 - 34000) + 4500);         // §86, single pair: the 85% cap binds — 115,500
  const joint = PEN + Math.min(0.85 * SS, 0.85 * (PEN + SS / 2 - 44000) + 6000);          // the §1f defect's joint pair — 113,425
  load(SS, PEN, false); const C = E.computeIrmaaPlan(AA), r = C.rows.find(x => x.yr === 2026);
  T(`D-0 (v6.30) the fixture straddles the 2028 single tier-1 floor ($${Math.round(thr).toLocaleString()}): single reading above it, the joint-threshold defect below`,
    single > thr && joint <= thr, true);
  T(`D-1 single SS 60,000 / pension 64,500 (v6.30 fixture): MAGI ${single.toLocaleString()} (hand-checked)`, Math.round(r.magi), single);
  T("D-2 …which is tier 1 (derived: above the CPI-U-indexed floor, below tier 2's)", r.tier, single > thr && single <= 137000 * Math.pow(1 + I30, 2) ? 1 : -1);
  // v6.49 (the 2027 tax figures): a premium year from 2027 bills from CMS's 2027 table, grown from 2027, on a leg that holds it — the typed
  // surcharges and their rule in tables_v649.mjs (the tier is the engine's; t17 and t99 place it against the thresholds).
  const { irmaaModel: _im43 } = await import("./tables_v649.mjs"); const IM43 = _im43(VER, I30);
  const want = C.rows.filter(x => x.tier > 0).reduce((t, x) => t + IM43.sur(x.tier, x.irmaaYr) * x.personsOnMedicare, 0);
  T(`D-3 …and lifetime IRMAA is each surcharged year's tier at its premium year's table and dollars ($1,150 a person from 2026's, $1,190 from 2027's) — $${want.toFixed(2)}`, Math.round(C.totalIrmaa), Math.round(want));
  T("D-3b …and it is not zero (the fixture surcharges at least 2028)", C.totalIrmaa > 1150, true);
} else {
load(60000, 62500, false); { const C = E.computeIrmaaPlan(AA), r = C.rows.find(x => x.yr === 2026);
  if (POST) {
    T("D-1 single SS 60,000 / pension 62,500: MAGI 113,500 (hand-checked)", Math.round(r.magi), 113500);
    T("D-2 …which is tier 1 (measured)", r.tier, 1);
    T("D-3 …and $1,150 of lifetime IRMAA (measured)", Math.round(C.totalIrmaa), 1150);
  } else {
    T("D-1 [KNOWN DEFECT §1f] MAGI 109,725 — joint thresholds on a single return", Math.round(r.magi), 109725);
    T("D-2 [KNOWN DEFECT §1f] tier 0", r.tier, 0);
    T("D-3 [KNOWN DEFECT §1f] no surcharge", Math.round(C.totalIrmaa), 0);
  } } }

// ── F · §1f on a realistic household: the shipped example, made SINGLE ────────────────────────
// Added at the build, after measuring that v5.77 raises this household's Engine C MAGI in eight years
// while t6 and t42 — which both run it — stayed green on both legs: they compare cases or pin other
// outputs, so neither witnesses §1f. Where the 85% cap binds under NEITHER pair of thresholds, the single
// form minus the joint form is [0.85(p − 34,000) + 4,500] − [0.85(p − 44,000) + 6,000] = 8,500 − 1,500
// = $7,000 exactly, whatever p is — so the two legs' pins below differ by exactly $7,000 (hand-derived);
// the figures themselves are measured. 2030 and 2039 are controls: unchanged on both legs.
{ const X = JSON.parse(JSON.stringify(EXAMPLE)); X.single = true; G.applyLoadedData({ portfolio: X, expenses: JSON.parse(JSON.stringify(EX0)) });
  if (SPEND17) G.applyLoadedData({ portfolio: JSON.parse(JSON.stringify(X)), expenses: v617Table(G, EX0) });
  const RY = G.PLAN_TIMELINE().targetRetireYear, AF = { retireYear: RY, rothAmount: 0, qcdAnnual: 0, taxYield: 0, scenarioPreset: "base" };
  const S = G.withdrawalPlanSeries(AF), C = E.computeIrmaaPlan({ ...AF, gainByYr: S.gainByYr, ordDrawByYr: S.ordDrawByYr });
  const mg = (y) => Math.round(C.rows.find(x => x.yr === y).magi * 100) / 100;
  if (U630) {
    const B = E.computeTaxPlan({ ...AF, gainByYr: S.gainByYr, ordDrawByYr: S.ordDrawByYr }).rows, O = FED30(I30, G.PLAN_TIMELINE(), 2026, _h27_43(VER) ? 2027 : 2026);
    const om = y => Math.round(O(B.find(x => x.yr === y)).magi * 100) / 100;
    const legs = [2030, 2032, 2038, 2039].every(y => { const b = B.find(x => x.yr === y), c = C.rows.find(x => x.yr === y);
      return Math.abs(b.rmdTax_y - c.rmdTax_y) < 0.005 && Math.abs(b.conv_y - c.conv_y) < 0.005 && Math.abs(b.ordDraw_y - c.ordDraw_y) < 0.005; });
    T("F-0 (v6.30) Engine C's RMD, conversion and draw legs are Engine B's in the four years read (so B's rows carry the same income)", legs, true);
    T(`F-1 example made single, 2032 Engine C MAGI — the oracle's single-pair §86 MAGI, $${om(2032).toLocaleString()} ($78,768.81 at v5.77–v6.29)`, mg(2032), om(2032));
    T(`F-2 example made single, 2038 Engine C MAGI — the oracle's, $${om(2038).toLocaleString()}`, mg(2038), om(2038));
    T(`F-3 control: 2030 — the oracle's, $${om(2030).toLocaleString()}`, mg(2030), om(2030));
    T(`F-4 control: 2039 — the oracle's, $${om(2039).toLocaleString()} (the 85% cap binds under either pair)`, mg(2039), om(2039));
  } else {
  T(`F-1 example made single, 2032 Engine C MAGI${POST ? "" : " [KNOWN DEFECT §1f — $7,000 low]"}`, mg(2032), POST ? 78768.81 : 71768.81);
  // v6.18 (D-41): 2038, 2030 and 2039 move with the year-by-year spending read (2030 carries the spouse's $600 ACA row, which v6.17's
  // single-household FULL snapshot never did; from 2034 the car is paid off). 2032 does not move. The v6.17 figures hold under
  // DC_V617_SPENDING=1. F-1 and F-2's $7,000 legs-difference is a v5.76 → v5.77 statement and is not re-derived here.
  T(`F-2 example made single, 2038 Engine C MAGI${POST ? (PIN18 ? " (v6.18, D-41; $79,751.88 at v5.77–v6.17)" : "") : " [KNOWN DEFECT §1f — $7,000 low]"}`, mg(2038), PIN18 ? 72631.12 : POST ? 79751.88 : 72751.88);
  T(`F-3 control: 2030 ${P49(P41("unchanged on every leg", "$81,701.22 from v6.18 (D-41; $79,075.84 through v6.17)"), P41("$75,883.88 from v6.23 (D-49: no built-in wages for a single plan; $79,075.84 on v6.17's spending, through v6.22)", "$78,594.39 from v6.23 (D-49: no built-in wages for a single plan; $81,701.22 at v6.18–v6.22)"))}`,
    mg(2030), P49(P41(79075.84, 81701.22), P41(75883.88, 78594.39)));
  T(`F-4 control: 2039 ${P49(P41("unchanged on every leg", P42("$105,193.31 from v6.18 (D-41; $109,408.26 through v6.17)", "$104,896.41 from v6.21 (D-42: the car rows; $105,193.31 at v6.18–v6.20)")), P41("$108,571.47 from v6.23 (D-49; $109,408.26 on v6.17's spending, through v6.22)", P42("$104,352.23 from v6.23 (D-49; $105,193.31 at v6.18–v6.22)", "$104,055.33 from v6.23 (D-49: no built-in wages for a single plan; $104,896.41 at v6.21–v6.22)")))} (the 85% cap binds under either pair)`,
    mg(2039), P49(P41(109408.26, P42(105193.31, 104896.41)), P41(108571.47, P42(104352.23, 104055.33))));
  }
  T("F-5 lifetime IRMAA $0 on every leg — on this household the correction moves MAGI, not the surcharge", Math.round(C.totalIrmaa), 0);
  if (SPEND17) G.applyLoadedData({ portfolio: JSON.parse(JSON.stringify(X)), expenses: JSON.parse(JSON.stringify(EX0)) });
}

// ── E · structural extinction, by parser (census.cjs, tested by t21) ──────────────────────────
// The census reads the testable copy app_<ver>.jsx (source + test shim; the shim reads no threshold).
const TOOL = [join(HERE, "tools", "census.cjs"), join(HERE, "census.cjs")].find(p => existsSync(p));
OK("E-0 census.cjs is present (qa/tools/, or beside the suites in the flat pool)", !!TOOL);
if (TOOL) {
  const outer = (name, kind) => execFileSync("node", [TOOL, join(HERE, MODPATH.replace(/\.mjs$/, ".jsx")), name, `--kind=${kind}`], { encoding: "utf8" })
    .split("\n").filter(l => /^L\s*\d+/.test(l)).map(l => { const cols = l.replace(/^L\s*\d+\s+\S+\s+/, "").split(/\s{2,}/)[0].split(" < ");
      return cols[cols.length - 1].split("@")[0]; });
  const readers = [...outer("ssThr1", "prop"), ...outer("ssThr2", "prop")];
  if (POST) {
    OK("E-1 the §86 thresholds are read ONLY inside taxableSS86 (a fifth private copy fails here)",
      readers.length > 0 && readers.every(f => f === "taxableSS86"), [...new Set(readers)].join(","));
    const callers = new Set(outer("taxableSS86", "ident").filter(f => f !== "taxableSS86"));
    for (const f of ["runRothStrategies", "computeIrmaaPlan", "computeTaxPlan", ...(["v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? [] : ["DangerCloseMain"])])
      OK(`E-2 ${f} calls the shared helper`, callers.has(f), [...callers].join(","));
    // v6.66 (D-99): the Roth tab's table reads the Taxes tab, so the page itself no longer works out taxable Social Security at all.
    if (["v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) OK("E-2 DangerCloseMain does not call the helper: no tab works out taxable benefits of its own (v6.66)", !callers.has("DangerCloseMain"), [...callers].join(","));
    // v6.12 (C-5): Engine D was the one engine outside the helper — it took a flat 85% of benefits, which E-1 cannot see (it reads no
    // threshold). Gated per leg; t75 D-4 adds the extinction that no `× 0.85` product survives outside the helper.
    if (["v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) OK("E-2 computeWithdrawalPlan calls the shared helper (v6.12, C-5)", callers.has("computeWithdrawalPlan"), [...callers].join(","));
    else OK("E-2 [KNOWN DEFECT C-5, fixed v6.12] computeWithdrawalPlan does not call the helper (a flat 85%)", !callers.has("computeWithdrawalPlan"), [...callers].join(","));
    T("E-3 Engine A's private ssTaxF is gone", outer("ssTaxF", "any").length, 0);
  } else {
    const fns = [...new Set(readers)].sort().join(",");
    T("E-1 [pre-v5.77] the thresholds are read in four functions — the four copies", fns, "DangerCloseMain,computeIrmaaPlan,computeTaxPlan,runRothStrategies");
  }
}

console.log(fails.join("\n"));
console.log(`\nt43 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
