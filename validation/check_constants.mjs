// Danger Close — statutory-constant validation.
// Parses src/DangerClose.jsx and asserts the tax/IRMAA/QCD/state constants against their
// primary sources. Run: node validation/check_constants.mjs
import { readFileSync } from "fs";
const src = readFileSync(new URL("../src/DangerClose.jsx", import.meta.url), "utf8");
let pass = 0, fail = 0;
const check = (name, cond, cite) => { if (cond) { pass++; console.log("OK  ", name); } else { fail++; console.log("FAIL", name, "—", cite); } };
const has = (s) => src.includes(s);

// ── Federal 2026 (Rev. Proc. 2025-32, incl. OBBBA) — web-verified Jul 2026 ──
check("MFJ standard deduction $32,200", has("MFJ_STD: 32200"), "Rev. Proc. 2025-32");
check("Single standard deduction $16,100", has("SGL_STD: 16100"), "Rev. Proc. 2025-32");
// Every ordinary bracket edge, both filing statuses (verified against KPMG's Rev. Proc. 2025-32 summary):
const sglEdges = [[0.10,12400],[0.12,50400],[0.22,105700],[0.24,201775],[0.32,256225],[0.35,640600]];
const mfjEdges = [[0.10,24800],[0.12,100800],[0.22,211400],[0.24,403550],[0.32,512450],[0.35,768700]];
for (const [r,u] of sglEdges) check(`Single ${(r*100).toFixed(0)}% bracket top $${u.toLocaleString()}`, has(`{ rate: ${r.toFixed(2)}, upper: ${u} }`), "Rev. Proc. 2025-32");
for (const [r,u] of mfjEdges) check(`MFJ ${(r*100).toFixed(0)}% bracket top $${u.toLocaleString()}`, new RegExp(`MFJ_BR:[\\s\\S]{0,400}\\{ rate: ${r.toFixed(2)}, upper: ${u} \\}`).test(src), "Rev. Proc. 2025-32");
check("MFJ 0% LTCG bracket top $98,900", has("MFJ_LTCG: [{ rate: 0.0, upper: 98900 }"), "Rev. Proc. 2025-32");
check("Single 0% LTCG bracket top $49,450", has("SGL_LTCG: [{ rate: 0.0, upper: 49450 }"), "Rev. Proc. 2025-32");
check("NIIT thresholds $200K/$250K (statutory, unindexed)", has("SGL_NIIT: 200000, MFJ_NIIT: 250000"), "IRC §1411");
check("Senior extra std deduction $2,050/$1,650", has("SENIOR_EXTRA_SGL: 2050, SENIOR_EXTRA_MFJ: 1650"), "Rev. Proc. 2025-32");
check("SS provisional-income thresholds 25/32/34/44K", has("SS_THR1_SGL: 25000, SS_THR1_MFJ: 32000") && has("SS_THR2_SGL: 34000, SS_THR2_MFJ: 44000"), "IRC §86, unindexed");
check("2026 SS wage base $184,500", has("SS_WAGE_BASE: 184500"), "SSA Oct-2025 announcement; IRS Pub. 926");

// ── IRMAA 2026 (CMS; premiums $202.90 std, surcharges B $81.20–$487 + D $14.50–$91) ──
check("IRMAA first thresholds $109K/$218K", has("SGL: [109000,") && has("MFJ: [218000,"), "CMS 2026 (based on 2024 MAGI)");
check("IRMAA top statutory tier $500K/$750K", has("500000, Infinity]") && has("750000, Infinity]"), "CMS; top tier fixed by law");
// SUR = combined Part B + Part D annual surcharge per person. Derivation from CMS monthlies:
// tier1 (81.20+14.50)*12 = 1,148 ≈ 1150; top (487.00+91.00)*12 = 6,936 ≈ 6940.
check("IRMAA combined B+D annual surcharges [0,1150,2880,4620,6360,6940]", has("SUR: [0, 1150, 2880, 4620, 6360, 6940]"), "derived from CMS 2026 B+D monthlies");

// ── Federal 2027 (IRS Rev. Proc. 2026-35; IRS Notice 2026-66; SSA) — v6.49, read at the primary sources 2026-12-07 ──
// Asserted inside the 2027 table's own block (TAX_CONSTS_2027), so a figure typed into the 2026 table cannot satisfy a 2027 check.
const blockOf = (head) => { const i = src.indexOf(head); if (i < 0) return ""; const j = src.indexOf("\n};", i); return j < 0 ? "" : src.slice(i, j); };
const F27 = blockOf("const TAX_CONSTS_2027 = {"), I27 = blockOf("const IRMAA_CONSTS_2027 = {");
check("the 2027 federal table exists and is held (FED_TABLES[2027])", F27.length > 0 && has("const FED_TABLES = { 2026: TAX_CONSTS, 2027: TAX_CONSTS_2027 };"), "v6.49");
check("2027 standard deduction $16,600 / $33,200", F27.includes("SGL_STD: 16600, MFJ_STD: 33200"), "Rev. Proc. 2026-35 §3.15");
check("2027 §63(f) extra $2,100 / $1,700", F27.includes("SENIOR_EXTRA_SGL: 2100, SENIOR_EXTRA_MFJ: 1700"), "Rev. Proc. 2026-35 §3.15");
const sgl27 = [[0.10,12800],[0.12,52025],[0.22,109125],[0.24,208325],[0.32,264550],[0.35,661375]];
const mfj27 = [[0.10,25600],[0.12,104050],[0.22,218250],[0.24,416650],[0.32,529100],[0.35,793650]];
for (const [r,u] of sgl27) check(`2027 Single ${(r*100).toFixed(0)}% bracket top $${u.toLocaleString()}`, new RegExp(`SGL_BR:[\\s\\S]{0,400}\\{ rate: ${r.toFixed(2)}, upper: ${u} \\}`).test(F27), "Rev. Proc. 2026-35 §3.01 Table 3");
for (const [r,u] of mfj27) check(`2027 MFJ ${(r*100).toFixed(0)}% bracket top $${u.toLocaleString()}`, new RegExp(`MFJ_BR:[\\s\\S]{0,400}\\{ rate: ${r.toFixed(2)}, upper: ${u} \\}`).test(F27), "Rev. Proc. 2026-35 §3.01 Table 1");
check("2027 LTCG 0% / 15% tops, single $51,050 / $563,200", F27.includes("SGL_LTCG: [{ rate: 0.0, upper: 51050 }, { rate: 0.15, upper: 563200 }"), "Rev. Proc. 2026-35 §3.03");
check("2027 LTCG 0% / 15% tops, joint $102,100 / $633,600", F27.includes("MFJ_LTCG: [{ rate: 0.0, upper: 102100 }, { rate: 0.15, upper: 633600 }"), "Rev. Proc. 2026-35 §3.03");
check("2027 AMT exemptions $93,000 / $144,700", F27.includes("SGL_AMT_EXEMPT: 93000, MFJ_AMT_EXEMPT: 144700"), "Rev. Proc. 2026-35 §3.11");
check("2027 AMT phase-out starts $515,950 / $1,031,900", F27.includes("SGL_AMT_PHASE: 515950, MFJ_AMT_PHASE: 1031900"), "Rev. Proc. 2026-35 §3.11");
check("2027 AMT 28% break $252,500", F27.includes("AMT_28_BREAK: 252500"), "Rev. Proc. 2026-35 §3.11");
check("2027 §402(g) limit $25,500", F27.includes("LIMIT_402G: 25500"), "IRS Notice 2026-66");
check("2027 QCD limit $114,000", F27.includes("QCD_LIMIT: 114000"), "IRS Notice 2026-66");
check("2027 SS wage base $192,300", F27.includes("SS_WAGE_BASE: 192300"), "SSA, Contribution and Benefit Base");
// IRMAA 2027 — CMS fact sheet, 17 Nov 2026; SUR = (B add-on + D) × 12, to $10: B add-ons 83.70/209.40/335.00/460.60/502.40, D 15.40/39.70/64.00/88.30/96.40
check("2027 IRMAA table held (IRMAA_TABLES[2027])", I27.length > 0 && has("const IRMAA_TABLES = { 2026: IRMAA_CONSTS, 2027: IRMAA_CONSTS_2027 };"), "v6.49");
check("2027 IRMAA single tiers 112/141/177/212/500K", I27.includes("SGL: [112000, 141000, 177000, 212000, 500000, Infinity]"), "CMS 2027 fact sheet");
check("2027 IRMAA joint tiers 224/282/354/424/750K", I27.includes("MFJ: [224000, 282000, 354000, 424000, 750000, Infinity]"), "CMS 2027 fact sheet");
check("2027 IRMAA combined B+D annual surcharges [0,1190,2990,4790,6590,7190]", I27.includes("SUR: [0, 1190, 2990, 4790, 6590, 7190]"), "derived from CMS 2027 B+D monthlies");
check("2027 ACA applicable percentages 2.15%–10.22%", has("[0, 1.33, 0.0215, 0.0215]") && has("[3.0, 4.0, 0.1022, 0.1022]"), "Rev. Proc. 2026-26 §3.01");

// ── RMDs (IRS Uniform Lifetime Table, post-2022; SECURE 2.0 §107 start ages) ──
const ult = {72:27.4,73:26.5,74:25.5,75:24.6,76:23.7,77:22.9,78:22.0,79:21.1,80:20.2,85:16.0,90:12.2,95:8.9,100:6.4};
for (const [age,div] of Object.entries(ult)) check(`RMD divisor age ${age} = ${div}`, has(`${age}:${div}`), "IRS Pub. 590-B Uniform Lifetime Table");
check("RMD start age 73 (born 1951–59) / 75 (1960+)", /rmdStartAge[\s\S]{0,220}1960/.test(src) && has("73 (born 1951–1959), 75 (born 1960 or later)"), "SECURE 2.0 §107");

// ── QCD (IRS Rev. Proc. 2025-32 / IRC 408(d)(8), SECURE 2.0 indexing) ──
check("QCD 2026 per-person cap $111,000", has("QCD_LIMIT: 111000"), "Rev. Proc. 2025-32; $222K/couple");

// ── State module sanity ──
const ssPartial = [...src.matchAll(/([A-Z]{2}): \{ name: "[^"]+", rate: [\d.]+, ss: 0\.5/g)].map(m => m[1]).sort();
check("Exactly 8 partial-SS states (CO,CT,MN,MT,NM,RI,UT,VT)",
  JSON.stringify(ssPartial) === JSON.stringify(["CO","CT","MN","MT","NM","RI","UT","VT"]),
  "Kiplinger/TaxCompare 2026; WV phase-out complete");
const noTax = [...src.matchAll(/([A-Z]{2}): \{ name: "[^"]+", rate: 0,/g)].map(m => m[1]).sort();
check("Exactly 9 no-income-tax states (AK,FL,NV,NH,SD,TN,TX,WA,WY)",
  JSON.stringify(noTax) === JSON.stringify(["AK","FL","NH","NV","SD","TN","TX","WA","WY"]),
  "state DOR; NH I&D tax repealed 2025");
const stateCount = [...src.matchAll(/[A-Z]{2}: \{ name: "/g)].length;
check("51 jurisdictions in STATE_RULES", stateCount === 51, `found ${stateCount}`);
const badRates = [...src.matchAll(/rate: ([\d.]+), ss:/g)].map(m => Number(m[1])).filter(r => r < 0 || r > 0.14);
check("All state rates within [0, 14%]", badRates.length === 0, String(badRates));
check("IL retirement income exempt", /IL: \{[^}]*retExempt: true/.test(src), "35 ILCS 5/203");
check("PA retirement income exempt", /PA: \{[^}]*retExempt: true/.test(src), "72 P.S. 7303");
check("GA $65K/person 65+ exclusion", /GA: \{[^}]*excl65: 65000/.test(src), "O.C.G.A. 48-7-27");
check("WV no longer taxes SS (2026)", /WV: \{[^}]*ss: 0,/.test(src), "WV phase-out complete 1/1/2026");

// ── Gompertz sampler: median must land on the anchor ──
const b = 9, x = 64, med = 88;
const tMed = med - x, m = x + b * Math.log((Math.exp(tMed / b) - 1) / Math.LN2);
const xs = [];
for (let i = 0; i < 50001; i++) {
  const u = (i + 0.5) / 50001;
  xs.push(Math.min(105, Math.max(x + 1, Math.round(x + b * Math.log(1 - Math.log(u) / Math.exp((x - m) / b))))));
}
xs.sort((a, c) => a - c);
check("Gompertz sampled median == anchored life expectancy (±1)", Math.abs(xs[25000] - med) <= 1, `median ${xs[25000]} vs ${med}`);
check("Gompertz cap at 105 respected", xs[xs.length - 1] <= 105, String(xs[xs.length - 1]));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
