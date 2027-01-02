// t120 — v6.57: the 2027 state tax refresh (docs/SCOPE_D18_STATE_REFRESH_2027.md; MissingFeatures D-18).
//
// THIS SUITE HOLDS THE SHIPPED STATE FIGURES. From v6.57 the older state suites (t34 to t68) run on the frozen 2026 rows (state_rows_2026.mjs), so
// they check the calculator's rules, not the table. Every changed figure is typed here from the state's own document (named beside it), never read
// back from STATE_RULES. A yearly refresh edits §A's table, R27 and the hand cases.
//
//   §A  the figures: every changed row against the typed table; the untouched rows bit-identical to v6.56's
//   §B  an independent calculator, one plain function per changed state, against the app on a grid of incomes, filing statuses, ages and years
//   §C  hand cases, to the cent, on each side of each new threshold
//   §D  the decisions: Colorado (DR-1), Virginia's two dates (DR-5), Rhode Island's age test, and the claims the notes make about later law
//   §E  the notes and the dates over the SHIPPED rows
//   §F  nothing else moved: every other top-level declaration is the same program as v6.56's
//   §G  the copy
//   §H  the rendered app: My Data on the shipped rows, and a plan saved with last year's rate
// The v6.56 leg asserts the defects this release removes, each a dated pin, and that the frozen rows ARE v6.56's table.
//
// usage: node t120_state_2027.mjs v657
import { existsSync, readFileSync } from "fs";
import { createRequire } from "module";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { ROWS_2026 } from "./state_rows_2026.mjs";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v657";
const KNOWN_VERSIONS = ["v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST = ["v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const U674 = ["v674", "v675", "v676"].includes(VER);   // v6.74 (D-75): the pay of a spouse who retires later counts
const C_PRIOR = "v656";                // §F's prior leg — a constant, so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2026-12-23, D-18 — flips at v6.57]";
const ON = x => !process.env.T120_SECTIONS || process.env.T120_SECTIONS.split(",").includes(x);   // the negative controls' switch only
const SKIP = x => console.log(`     (§${x}: skipped by T120_SECTIONS — the controls' switch)`);
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) { pass++; } else { fail++; console.log(`  ✗ ${n}${d ? " — " + d : ""}`); } };
const near = (a, b, e = 0.005) => Math.abs(a - b) <= e;
const g = (await import(`./app_${VER}.mjs`)).__g;
const SR = g.STATE_RULES(), ST = g.stateTaxAnnual;
const canon = v => Array.isArray(v) ? "[" + v.map(canon).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map(k => k + ":" + canon(v[k])).join(",") + "}" : String(v);
const S = JSON.stringify;
console.log(`\nt120 — the 2027 state tax refresh (${VER})`);

const CHANGED = ["AZ", "CA", "CO", "GA", "HI", "IL", "IN", "IA", "KY", "LA", "ME", "MI", "MN", "MS", "MO", "MT", "NE", "NM", "NY", "NC", "ND", "OR", "RI", "VT", "VA"];
const DATED_ONLY = ["DC"];   // the figures stand; the source now confirms them for 2026
const I = Infinity;

// ── §A · the figures, typed from each state's document ──────────────────────────────────────────────
// `sched`: [upTo…, rates…] per status. `one` marks a chart every status shares.
const SCHED = {
  CA: { single: [[11456, .01], [27157, .02], [42861, .04], [59498, .06], [75197, .08], [384109, .093], [460927, .103], [768213, .113], [1000000, .123], [I, .133]],
        joint: [[22912, .01], [54314, .02], [85722, .04], [118996, .06], [150394, .08], [768218, .093], [921854, .103], [1000000, .113], [1536426, .123], [I, .133]] },   // FTB, 2026 California Tax Rate Schedules X and Y, with §17043's 1 % above $1,000,000
  CO: { one: [[500000, .044], [750000, .074], [1000000, .079], [I, .084]] },   // DR-1 (b): C.R.S. 39-22-104's 4.4 % to $500,000, then Amendment 87
  HI: { single: [[14400, .014], [19200, .025], [24000, .05], [36000, .064], [48000, .068], [125000, .072], [175000, .076], [225000, .0825], [275000, .09], [325000, .1], [500000, .11], [I, .13]],
        joint: [[28800, .014], [38400, .025], [48000, .05], [72000, .064], [96000, .068], [250000, .072], [350000, .076], [450000, .0825], [550000, .09], [650000, .1], [1000000, .11], [I, .13]] },   // Act 24 of 2026 (GM 1124), tax years 2027 and 2028
  ME: { single: [[28250, .058], [66850, .0675], [1030400, .0715], [I, .0915]], joint: [[56500, .058], [133750, .0675], [1545600, .0715], [I, .0915]] },   // MRS, Individual Income Tax 2027 Rates, 5 Nov 2026, with the 2 % surcharge line it prints
  MN: { single: [[34390, .0535], [112980, .068], [209740, .0785], [I, .0985]], joint: [[50280, .0535], [199750, .068], [348890, .0785], [I, .0985]] },   // DOR, Tax Year 2027 Inflation-Adjusted Amounts
  MO: { one: [[1392, 0], [2784, .02], [4176, .025], [5568, .03], [6960, .035], [8352, .04], [9744, .045], [I, .047]] },   // Form 4282 (2027)
  MS: { one: [[10000, 0], [I, .0375]] },   // HB 1 (2025), 2027
  MT: { single: [[65000, .047], [I, .054]], joint: [[130000, .047], [I, .054]] },   // DOR Publication 1 (2026); HB 337 (2025)
  NE: { single: [[4270, .0246], [25570, .0351], [I, .0399]], joint: [[8520, .0246], [51150, .0351], [I, .0399]] },   // 2027 Form 1040N-ES
  NY: { single: [[8500, .038], [11700, .043], [13900, .0505], [80650, .053], [215400, .058], [1077550, .0685], [5000000, .0965], [25000000, .103], [I, .109]],
        joint: [[17150, .038], [23600, .043], [27900, .0505], [161550, .053], [323200, .058], [2155350, .0685], [5000000, .0965], [25000000, .103], [I, .109]] },   // Tax Law §601(a)-(c), 2027
  RI: { one: [[84700, .0375], [192550, .0475], [1000000, .0599], [I, .0899]] },   // ADV 2026-24; the surtax of H 7127 Article 6 at its 2029 rate
};
const YEARS = {   // the tax year each figure is good for
  AZ: { deduct: 2026 }, CA: { brackets: 2026, deduct: 2026 }, CO: { excl65: 2026, ssRule: 2026, brackets: 2027, deduct: 2027 }, DC: { brackets: 2026, deduct: 2026 },
  GA: { excl65: 2027, deduct: 2026 }, HI: { brackets: 2027, deduct: 2026 }, IL: { deduct: 2027 }, IN: { deduct: 2026 }, IA: { deduct: 2027 }, KY: { excl65: 2026, deduct: 2027 },
  LA: { excl65: 2026, deduct: 2026 }, ME: { excl65: 2026, exclTest: 2025, brackets: 2027, deduct: 2027 }, MI: { retCap: 2026, deduct: 2027 },
  MN: { ssRule: 2027, brackets: 2027, deduct: 2027 }, MS: { brackets: 2027, deduct: 2026 }, MO: { brackets: 2027, deduct: 2027 }, MT: { excl65: 2026, brackets: 2027, deduct: 2027 },
  NE: { brackets: 2027, deduct: 2027 }, NM: { excl65: 2026, exclTest: 2026, ssRule: 2026, brackets: 2026, deduct: 2027 }, NY: { excl65: 2026, brackets: 2027, deduct: 2026 },
  NC: { deduct: 2027 }, ND: { brackets: 2026, deduct: 2027 }, OR: { brackets: 2026, deduct: 2026 }, RI: { excl65: 2026, exclTest: 2026, ssRule: 2026, brackets: 2027, deduct: 2027 },
  VT: { ssRule: 2026, brackets: 2026, deduct: 2026 }, VA: { excl65: 2026, exclTest: 2026, brackets: 2026, deduct: 2027 },
};
const FLAT = { AZ: .025, GA: .0499, IA: .038, IL: .0495, IN: .029, KY: .035, LA: .03, MI: .0425, NC: .0349 };
const asRows = x => x.map(([u, r]) => [u === null ? I : u, r]);
if (!ON("A")) SKIP("A"); else {
  console.log("  A — the figures");
  if (POST) {
    for (const [c, s] of Object.entries(SCHED)) for (const k of ["single", "joint"])
      T(`A-1${c} ${k}: the schedule equals the document's`, SR[c].brackets && S(asRows(SR[c].brackets[k])) === S(s.one || s[k]), S(SR[c].brackets && SR[c].brackets[k]));
    for (const c of Object.keys(SCHED)) T(`A-2${c} the top rate the row shows is its schedule's`, SR[c].rate === (SCHED[c].one || SCHED[c].single).at(-1)[1], String(SR[c].rate));
    for (const [c, r] of Object.entries(FLAT)) T(`A-3${c} flat rate ${(r * 100).toFixed(2)}%, no schedule`, SR[c].rate === r && !SR[c].brackets, String(SR[c].rate));
    for (const [c, y] of Object.entries(YEARS)) T(`A-4${c} dated ${S(y)}`, canon(SR[c].years) === canon(y), S(SR[c].years));
    T("A-5 Georgia excludes $70,000 a person (HB 463)", SR.GA.excl65 === 70000, String(SR.GA.excl65));
    T("A-6 Michigan's cap: $67,610 single / $135,220 joint (Form 446, 2026)", S(SR.MI.retCap) === S({ single: 67610, joint: 135220 }), S(SR.MI.retCap));
    T("A-7 Minnesota's Social Security thresholds: $89,210 / $114,370", S(SR.MN.ssRule.threshold) === S({ single: 89210, joint: 114370 }), S(SR.MN.ssRule));
    T("A-8 Rhode Island: income lines $110,500 / $138,100 on both reliefs; no age test on Social Security; 67 stays on the pension exclusion (ADV 2026-24)",
      S(SR.RI.ssRule.threshold) === S({ single: 110500, joint: 138100 }) && !("ageMin" in SR.RI.ssRule) && SR.RI.exclAge === 67
      && SR.RI.exclTest.rows.joint[0].upTo === 138100 && SR.RI.exclTest.rows.single[0].upTo === 110500 && SR.RI.excl65 === 50000, S(SR.RI.ssRule));
    T("A-9 New York's recapture moves to the new flat rates, 5.8 % / 5.3 %; its lines do not", canon(SR.NY.recapture) === canon({ start: 107650, width: 50000, flat: { single: .058, joint: .053 }, flatUpTo: { single: 215400, joint: 161550 } }), S(SR.NY.recapture));
    const others = Object.keys(ROWS_2026).filter(c => !CHANGED.includes(c) && !DATED_ONLY.includes(c)), off = others.filter(c => canon(SR[c]) !== canon(U674 && c === "PA" ? { ...ROWS_2026[c], taxesDeferrals: true } : ROWS_2026[c]));   // v6.74: Pennsylvania's row says it taxes a pre-tax contribution
    T(`A-10 the ${others.length} rows not touched are v6.56's, bit for bit (UT and ID among them)${U674 ? ", but for Pennsylvania's new mark" : ""}`, others.length === 25 && off.length === 0 && others.includes("UT") && others.includes("ID"), off.join(","));
    const same = CHANGED.filter(c => { const { note: a, years: b, ...x } = SR[c], { note: d, years: e, ...y } = ROWS_2026[c]; return canon(x) === canon(y); });
    T("A-11 every row named as changed did change, and D.C.'s figures did not", same.length === 0 && (() => { const { note: a, years: b, ...x } = SR.DC, { note: d, years: e, ...y } = ROWS_2026.DC; return canon(x) === canon(y); })(), same.join(","));
    // the fields that must NOT have moved on a changed row (each a kind this release did not mean to touch)
    // A-13: every OTHER leaf of a changed row is v6.56's. Each changed path is named here, so an unchanged figure that moves by accident is red.
    const leaves = (v, at = "", o = {}) => { if (v && typeof v === "object") for (const k of Object.keys(v)) leaves(v[k], at ? `${at}.${k}` : k, o); else o[at] = v; return o; };
    const MOVES = {
      AZ: "deduct.0.amt", CA: "brackets deduct.0.amt deduct.1.amt deduct.2.amt", CO: "rate brackets deduct.1.amt deduct.1.add.amt", GA: "excl65", HI: "brackets", IL: "deduct.0.amt", IN: "rate", IA: "deduct.0.amt deduct.0.add.amt", KY: "deduct.0.amt", LA: "deduct.0.amt",
      ME: "brackets deduct.0.amt deduct.0.add.amt deduct.1.amt", MI: "deduct.0.amt retCap", MN: "brackets ssRule.threshold deduct.0.amt deduct.0.add.amt deduct.0.phase.tiers", MS: "rate brackets", MO: "brackets deduct.0.amt deduct.0.add.amt", MT: "rate brackets deduct.0.amt deduct.0.add.amt",
      NE: "rate brackets deduct.0.amt deduct.0.add.amt deduct.1.amt", NM: "deduct.0.amt deduct.0.add.amt", NY: "brackets recapture.flat", NC: "rate", ND: "deduct.0.amt deduct.0.add.amt", OR: "deduct.0.amt deduct.1.amt deduct.2.cap.rows",
      RI: "brackets deduct.0.amt deduct.0.phase deduct.1.amt deduct.1.phase ssRule.threshold ssRule.ageMin exclTest.rows.joint.0.upTo exclTest.rows.single.0.upTo", VT: "deduct.0.amt deduct.0.add.amt deduct.1.amt", VA: "deduct",
    };
    const stray = [], idle = [];
    for (const c of CHANGED) { const a = leaves(SR[c]), b = leaves(ROWS_2026[c]), allow = MOVES[c].split(" "), under = k => allow.find(p => k === p || k.startsWith(p + "."));
      const d = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => k !== "note" && !k.startsWith("years.") && a[k] !== b[k]);
      d.filter(k => !under(k)).forEach(k => stray.push(`${c}.${k}`)); allow.filter(p => !d.some(k => k === p || k.startsWith(p + "."))).forEach(p => idle.push(`${c}.${p}`)); }
    T("A-13 [EXTINCTION] every other figure, age and test on the 25 changed rows is v6.56's; and every path named as moving did move", stray.length === 0 && idle.length === 0, `stray ${stray.join(" ")} · idle ${idle.join(" ")}`);
    T("A-14 Montana's $5,660 is re-dated, not changed (Publication 1, 2026)", SR.MT.excl65 === 5660 && SR.MT.years.excl65 === 2026);
    const KEEP = ["name", "reliefKinds", "incomeLimitedInLaw", "ss", "retExempt", "retExemptAge", "retExemptPensionAnyAge", "retExemptEmployerAnyAge", "ssOffset", "ssSharesCap", "exclPerPerson", "exclAge", "gainsExempt", "local", "ssCap"];
    const moved = CHANGED.flatMap(c => KEEP.filter(k => canon(SR[c][k]) !== canon(ROWS_2026[c][k])).map(k => `${c}.${k}`));
    T("A-12 no changed row's kind of relief moved: which income is exempt, the age tests, the offsets", moved.length === 0, moved.join(","));
  } else {
    T("A-1 the frozen 2026 rows ARE this build's table, all 51, bit for bit", Object.keys(SR).length === 51 && Object.keys(ROWS_2026).length === 51 && Object.keys(SR).every(c => canon(SR[c]) === canon(ROWS_2026[c])), Object.keys(SR).filter(c => canon(SR[c]) !== canon(ROWS_2026[c])).join(","));
    T(`A-2 ${KD}: Colorado is a flat 4.4 % at every income`, SR.CO.rate === .044 && !SR.CO.brackets);
    T(`A-3 ${KD}: Rhode Island requires full retirement age before Social Security is untaxed`, SR.RI.ssRule.ageMin === 67);
    T(`A-4 ${KD}: Virginia's larger deduction never ends`, SR.VA.deduct.length === 2 && !SR.VA.deduct[0].years, S(SR.VA.deduct));
  }
}

// ── §B · an independent calculator ──────────────────────────────────────────────────────────────────
// One plain function per changed state, from the same documents, in none of the app's data shapes. A caller with only wages has state base =
// federal AGI = wages (x). n = filers 65 or older; p = filers; ft = federal income tax; yr = tax year.
const sum = (rows, x) => { let t = 0, lo = 0; for (const [u, r] of rows) { if (x <= lo) break; t += (Math.min(x, u) - lo) * r; lo = u; } return t; };
const sch = (c, s) => SCHED[c].one || (s ? SCHED[c].single : SCHED[c].joint);
const FED27 = (s, n) => (s ? 16600 : 33200) + (s ? 2100 : 1700) * n;                       // Rev. Proc. 2026-35
const SEN = (s, n, x, yr) => (yr >= 2025 && yr <= 2028) ? n * Math.max(0, 6000 - .06 * Math.max(0, x - (s ? 75000 : 150000))) : 0;   // IRC §151(d)(5)(C)
const R27 = {
  AZ: ({ s, n, x, yr }) => .025 * Math.max(0, x - (s ? 16100 : 32200) - 2100 * n - SEN(s, n, x, yr)),
  CA: ({ s, p, n, x }) => { const over = x - (s ? 252203 : 504411), k = over > 0 ? Math.ceil(over / 2500) : 0;
    return Math.max(0, sum(sch("CA", s), Math.max(0, x - (s ? 5900 : 11800))) - Math.max(0, 158 - 6 * k) * (p + n)); },
  CO: ({ s, n, x, yr }) => { const f = FED27(s, n); return sum(SCHED.CO.one, Math.max(0, x - (x >= 300000 ? (s ? 12000 : 16000) : f) - SEN(s, n, x, yr))); },
  GA: ({ s, x }) => .0499 * Math.max(0, x - (s ? 15000 : 30000)),
  HI: ({ s, p, n, x }) => sum(sch("HI", s), Math.max(0, x - (s ? 8000 : 16000) - 1144 * (p + n))),
  IA: ({ s, p, n, x, yr }) => Math.max(0, .038 * Math.max(0, x - FED27(s, n) - SEN(s, n, x, yr)) - 40 * p - 20 * n),
  IL: ({ s, p, n, x }) => .0495 * Math.max(0, x - (x > (s ? 250000 : 500000) ? 0 : 3025 * p + 1000 * n)),
  IN: ({ p, n, x }) => .029 * Math.max(0, x - 1000 * p - 1000 * n - (x < 40000 ? 500 * n : 0)),
  KY: ({ n, x }) => Math.max(0, .035 * Math.max(0, x - 3470) - 40 * n),
  LA: ({ s, x }) => .03 * Math.max(0, x - (s ? 12838 : 25676)),
  ME: ({ s, p, n, x }) => { const sd = (s ? 16600 : 33200) + (s ? 2100 : 1700) * n, r = (a, w) => Math.min(1, Math.round(Math.max(0, x - a) / w * 1e4) / 1e4);
    return sum(sch("ME", s), Math.max(0, x - sd * (1 - r(s ? 102250 : 204550, s ? 75000 : 150000)) - 5450 * p * (1 - r(s ? 341000 : 409150, 125000)))); },
  MI: ({ p, x }) => .0425 * Math.max(0, x - 6100 * p),
  MN: ({ s, n, x }) => { const sd = (s ? 15800 : 31600) + (s ? 2100 : 1650) * n, cut = .03 * Math.max(0, Math.min(x, 348750) - 252350) + .1 * Math.max(0, x - 348750);
    return sum(sch("MN", s), Math.max(0, x - sd + Math.min(cut, .8 * sd))); },
  MO: ({ s, n, x, ft }) => { const pct = x <= 25000 ? .35 : x <= 50000 ? .25 : x <= 100000 ? .15 : x <= 125000 ? .05 : 0;
    return sum(SCHED.MO.one, Math.max(0, x - FED27(s, n) - Math.min(s ? 5000 : 10000, pct * ft))); },
  MS: ({ s, n, x }) => .0375 * Math.max(0, x - (s ? 8300 : 16600) - 1500 * n - 10000),
  MT: ({ s, n, x, yr }) => sum(sch("MT", s), Math.max(0, x - FED27(s, n) - SEN(s, n, x, yr))),
  NE: ({ s, p, n, x }) => Math.max(0, sum(sch("NE", s), Math.max(0, x - (s ? 9100 : 18200) - (s ? 2150 : 1750) * n)) - 181 * p),
  NM: ({ s, p, n, x }) => sum(s ? [[5500, .015], [16500, .032], [33500, .043], [66500, .047], [210000, .049], [I, .059]] : [[8000, .015], [25000, .032], [50000, .043], [100000, .047], [315000, .049], [I, .059]],
    Math.max(0, x - FED27(s, n) - p * Math.max(0, 2500 - (s ? .15 : .1) * Math.max(0, x - (s ? 20000 : 30000))))),
  NY: ({ s, x }) => { const ti = Math.max(0, x - (s ? 8000 : 16050)), rows = sch("NY", s), t = sum(rows, ti); if (x <= 107650) return t;
    if (ti <= (s ? 215400 : 161550)) return t + ((s ? .058 : .053) * ti - t) * Math.min(1, Math.round((x - 107650) / 5) / 1e4);
    return ti * rows.find(([u]) => ti <= u)[1]; },
  NC: ({ s, x }) => .0349 * Math.max(0, x - (s ? 12750 : 25500)),
  ND: ({ s, n, x, yr }) => sum(s ? [[49575, 0], [250400, .0195], [I, .025]] : [[82800, 0], [304850, .0195], [I, .025]], Math.max(0, x - FED27(s, n) - SEN(s, n, x, yr))),
  OR: ({ s, p, n, x, ft }) => { const k = s ? 1 : 2, cap = x < 125000 * k ? 8750 : x < 130000 * k ? 7000 : x < 135000 * k ? 5250 : x < 140000 * k ? 3500 : x < 145000 * k ? 1750 : 0;
    const rows = s ? [[4550, .0475], [11400, .0675], [125000, .0875], [I, .099]] : [[9100, .0475], [22800, .0675], [250000, .0875], [I, .099]];
    return Math.max(0, sum(rows, Math.max(0, x - (s ? 2910 : 5820) - (s ? 1200 : 1000) * n - Math.min(ft, cap))) - (x <= 100000 * k ? 263 * p : 0)); },
  RI: ({ s, p, x }) => { const k = x > 269550 ? Math.ceil((x - 269550) / 7700) : 0, f = Math.max(0, 1 - .2 * k); return sum(SCHED.RI.one, Math.max(0, x - ((s ? 11550 : 23150) + 5400 * p) * f)); },
  VT: ({ s, p, n, x }) => sum(s ? [[50750, .0335], [122850, .066], [256300, .076], [I, .0875]] : [[84700, .0335], [204750, .066], [312050, .076], [I, .0875]], Math.max(0, x - (s ? 7850 : 15700) - 1300 * n - 5400 * p)),
  VA: ({ s, p, n, x, yr }) => sum([[3000, .02], [5000, .03], [17000, .05], [I, .0575]], Math.max(0, x - (yr <= 2029 ? (s ? 9200 : 18400) : (s ? 3000 : 6000)) - 930 * p - 800 * n)),
};
const wage = (code, x, { s = false, a = 45, b = 45, yr = 2027, ft = 0 } = {}) => ST({ code, work: x, ageA: a, ageB: s ? null : b, single: s, taxYear: yr, fedIncomeTax: ft });
if (!ON("B")) SKIP("B"); else {
  console.log("  B — an independent calculator");
  const DIFF = POST ? [] : CHANGED.filter(c => [30000, 90000, 260000, 900000].some(x => !near(wage(c, x), R27[c]({ s: false, p: 2, n: 0, x, ft: 0, yr: 2027 }))));
  if (!POST) T("B-1 (prior leg) the 2027 calculator does not describe this build: on wages every changed state differs somewhere but Georgia (its change is the 65+ exclusion)",
    CHANGED.filter(c => !DIFF.includes(c)).join() === "GA", CHANGED.filter(c => !DIFF.includes(c)).join());
  else for (const c of CHANGED) {
    const xs = []; for (let x = 0; x <= 400000; x += 1237) xs.push(x); for (let x = 400000; x <= 2400000; x += 41999) xs.push(x);
    // each side of every typed line this state has, on the income measure and after its deductions
    for (const e of [40000, 100000, 107650, 125000, 200000, 250000, 252203, 252350, 269550, 277250, 300000, 348750, 500000, 504411]) xs.push(e - 1, e, e + 1);
    let n = 0; const bad = [];
    for (const x of xs) for (const s of [true, false]) for (const [a, b] of [[45, 45], [66, 45], [70, 68]]) for (const yr of [2027, 2028, 2030]) for (const ft of c === "MO" || c === "OR" ? [0, 6000, 60000] : [0]) {
      const cnt = (a >= 65 ? 1 : 0) + (!s && b >= 65 ? 1 : 0), want = R27[c]({ s, p: s ? 1 : 2, n: cnt, x, ft, yr }), got = wage(c, x, { s, a, b, yr, ft }); n++;
      if (!near(got, want)) bad.push(`${s ? "single" : "joint"} ${a}/${b} ${yr} $${x} ft ${ft}: ${got.toFixed(2)} vs ${want.toFixed(2)}`);
    }
    T(`B-1${c} the app equals the independent calculator at ${n} points`, bad.length === 0, `${bad.length} off: ${bad.slice(0, 2).join(" · ")}`);
  }
}

// ── §C · hand cases ──────────────────────────────────────────────────────────────────────────────────
// Each line's arithmetic is written out; the expected figure is a literal.
if (!ON("C")) SKIP("C"); else if (!POST) {
  console.log("  C — hand cases (the prior leg's own figures for the same households)");
  T(`C-1 ${KD}: Colorado, joint 45, wages $750,000 — 4.4 % × $734,000 = $32,296`, near(wage("CO", 750000), 32296), String(wage("CO", 750000)));
  T(`C-2 ${KD}: Georgia, single 66, IRA $100,000 — 4.99 % × ($100,000 − $65,000 − $15,000) = $998`, near(ST({ code: "GA", retIncome: 100000, ageA: 66, single: true, taxYear: 2027 }), 998));
} else {
  console.log("  C — hand cases");
  const H = (id, what, got, want) => T(`C-${id} ${what} = $${want}`, near(got, want, 0.006), String(got));
  H("AZ", "joint 45/45, wages $100,000: 2.5 % × 67,800", wage("AZ", 100000), 1695);
  H("CA", "single 45, $100,000: 114.56 + 314.02 + 628.16 + 998.22 + 1,255.92 + 9.3 % × 18,903 − 158", wage("CA", 100000, { s: true }), 4910.859);
  H("CO1", "joint 45/45, $750,000: 4.4 % × 500,000 + 7.4 % × 234,000", wage("CO", 750000), 39316);
  H("CO2", "single 45, $1,500,000: 22,000 + 18,500 + 19,750 + 8.4 % × 488,000", wage("CO", 1500000, { s: true }), 101242);
  H("CO3", "joint 45/45, $299,999: 4.4 % × 266,799", wage("CO", 299999), 11739.156);
  H("CO4", "joint 45/45, $300,000 (the addback): 4.4 % × 284,000", wage("CO", 300000), 12496);
  H("CO5", "joint 66/66, $100,000 in 2027 (senior deduction $12,000): 4.4 % × 51,400", wage("CO", 100000, { a: 66, b: 66 }), 2261.6);
  H("CO6", "…in 2030 (it has ended): 4.4 % × 63,400", wage("CO", 100000, { a: 66, b: 66, yr: 2030 }), 2789.6);
  H("GA1", "single 66, IRA $100,000: 4.99 % × 15,000", ST({ code: "GA", retIncome: 100000, ageA: 66, single: true, taxYear: 2027 }), 748.5);
  H("GA2", "joint 66/66, IRA $200,000: 4.99 % × 30,000", ST({ code: "GA", retIncome: 200000, ageA: 66, ageB: 66, taxYear: 2027 }), 1497);
  H("HI1", "joint 45/45, $100,000: 403.20 + 240 + 480 + 1,536 + 6.8 % × 9,712", wage("HI", 100000), 3319.616);
  H("HI2", "single 45, $600,000: 44,364.60 to $500,000 + 13 % × 90,856", wage("HI", 600000, { s: true }), 56175.88);
  H("IA", "joint 45/45, $100,000: 3.8 % × 66,800 − 80", wage("IA", 100000), 2458.4);
  H("IL1", "joint 45/45, $500,000: 4.95 % × 493,950", wage("IL", 500000), 24450.525);
  H("IL2", "…one dollar more, no exemption: 4.95 % × 500,001", wage("IL", 500001), 24750.0495);
  H("IN", "joint 45/45, $100,000: 2.9 % × 98,000", wage("IN", 100000), 2842);
  H("KY", "joint 45/45, $100,000: 3.5 % × 96,530", wage("KY", 100000), 3378.55);
  H("LA", "joint 45/45, $100,000: 3 % × 74,324", wage("LA", 100000), 2229.72);
  H("ME1", "joint 45/45, $100,000: 5.8 % × 55,900", wage("ME", 100000), 3242.2);
  H("ME2", "single 45, $177,250 (the standard deduction gone): 1,638.50 + 2,605.50 + 7.15 % × 104,950", wage("ME", 177250, { s: true }), 11747.925);
  H("ME3", "single 45, $2,000,000: 4,244 + 7.15 % × 963,550 + 9.15 % × 969,600", wage("ME", 2000000, { s: true }), 161856.225);
  H("MI1", "single 66, IRA $80,000: 4.25 % × (80,000 − 67,610 − 6,100)", ST({ code: "MI", retIncome: 80000, ageA: 66, single: true, taxYear: 2027 }), 267.325);
  H("MI2", "joint 66/66, IRA $150,000: 4.25 % × (150,000 − 135,220 − 12,200)", ST({ code: "MI", retIncome: 150000, ageA: 66, ageB: 66, taxYear: 2027 }), 109.65);
  H("MN1", "single 45, $100,000: 1,839.865 + 6.8 % × 49,810", wage("MN", 100000, { s: true }), 5226.945);
  H("MN2", "joint 45/45, $400,000 (deduction cut by 2,892 + 5,125): 2,689.98 + 10,163.96 + 11,707.49 + 9.85 % × 27,527", wage("MN", 400000), 27272.8395);
  const mn = r => ST({ code: "MN", retIncome: r, ssTaxableFed: 30000, ssGrossA: 20000, ssGrossB: 20000, ageA: 70, ageB: 70, taxYear: 2027 });
  H("MN3", "joint 70/70, $30,000 of taxable SS, AGI $114,370 — none taxed: 5.35 % × 49,470", mn(84370), 2646.645);
  H("MN4", "…AGI $114,371 — a tenth taxed: 2,689.98 + 6.8 % × 2,191", mn(84371), 2838.968);
  H("MO", "single 45, $50,000: 271.44 + 4.7 % × 23,656", wage("MO", 50000, { s: true }), 1383.272);
  H("MS", "single 45, $50,000: 3.75 % × 31,700", wage("MS", 50000, { s: true }), 1188.75);
  H("MT", "joint 45/45, $200,000: 6,110 + 5.4 % × 36,800", wage("MT", 200000), 8097.2);
  H("NE", "single 45, $50,000: 105.042 + 747.63 + 3.99 % × 15,330 − 181", wage("NE", 50000, { s: true }), 1283.339);
  H("NM", "joint 45/45, $100,000: 120 + 544 + 1,075 + 4.7 % × 16,800", wage("NM", 100000), 2528.6);
  H("NY1", "joint 45/45, $100,000: 651.70 + 277.35 + 217.15 + 5.3 % × 56,050", wage("NY", 100000), 4116.85);
  H("NY2", "single 45, $120,000 (inside the recapture band, 0.2470): 5,927.75 + 0.2470 × (6,496 − 5,927.75)", wage("NY", 120000, { s: true }), 6068.10775);
  H("NY3", "joint 45/45, $200,000 (above it): 5.8 % × 183,950", wage("NY", 200000), 10669.1);
  H("NC", "joint 45/45, $100,000: 3.49 % × 74,500", wage("NC", 100000), 2600.05);
  H("ND", "joint 45/45, $200,000: 1.95 % × 84,000", wage("ND", 200000), 1638);
  H("OR1", "single 45, $124,999, federal tax $20,000 (the $8,750 cap): 678.50 + 8.75 % × 101,939", wage("OR", 124999, { s: true, ft: 20000 }), 9598.1625);
  H("OR2", "…at $125,000 (the $7,000 step): 678.50 + 8.75 % × 103,690", wage("OR", 125000, { s: true, ft: 20000 }), 9751.375);
  H("OR3", "joint 45/45, $60,000: 432.25 + 924.75 + 8.75 % × 31,380 − 526", wage("OR", 60000), 3576.75);
  H("RI1", "single 45, $269,550: 3,176.25 + 5,122.875 + 5.99 % × 60,050", wage("RI", 269550, { s: true }), 11896.12);
  H("RI2", "…one dollar more, a fifth of $16,950 lost: + 5.99 % × 3,391", wage("RI", 269551, { s: true }), 12099.2409);
  H("RI3", "single 45, $1,200,000: 3,176.25 + 5,122.875 + 48,366.255 + 8.99 % × 200,000", wage("RI", 1200000, { s: true }), 74645.38);
  H("VT", "single 66, wages $50,000: 3.35 % × 35,450", wage("VT", 50000, { s: true, a: 66 }), 1187.575);
}

// ── §D · the decisions, and what the notes claim about later law ──────────────────────────────────────
if (!ON("D")) SKIP("D"); else {
  console.log("  D — the decisions");
  // Rhode Island at 63 (H 7127 Article 6 §5): $30,000 of gross Social Security, $25,500 of it federally taxable, the rest IRA money
  const ri = (r, a = 63, o = {}) => ST({ code: "RI", retIncome: r, ssTaxableFed: 25500, ssGrossA: 15000, ssGrossB: 15000, ageA: a, ageB: a, taxYear: 2027, ...o });
  if (POST) {
    T("D-1 Rhode Island 63/63, IRA $60,000: the Social Security is untaxed at any age — 3.75 % × 26,050 = $976.875", near(ri(60000), 976.875), String(ri(60000)));
    T("D-2 …the age decides nothing: the same couple on $60,000 of wages pays the same at 63 and at 70", near(ri(0, 63, { work: 60000 }), 976.875) && near(ri(0, 70, { work: 60000 }), 976.875), `${ri(0, 63, { work: 60000 })} / ${ri(0, 70, { work: 60000 })}`);
    T("D-3 …one dollar under the income line ($138,099): 3.75 % × 78,649 = $2,949.3375", near(ri(112599), 2949.3375), String(ri(112599)));
    T("D-4 …at it ($138,100): all of it taxed, 3,176.25 + 4.75 % × 19,450 = $4,100.125", near(ri(112600), 4100.125), String(ri(112600)));
    const pen = a => ST({ code: "RI", pen: 40000, ageA: a, single: true, taxYear: 2027 });
    T("D-5 the $50,000 pension exclusion keeps its age test: at 66 a $40,000 pension pays 3.75 % × 23,050 = $864.375, at 67 nothing", near(pen(66), 864.375) && pen(67) === 0, `${pen(66)} / ${pen(67)}`);
    // Virginia (§58.1-322.03): the larger deduction ends with 2029
    const va = (yr, s) => wage("VA", 50000, { s, a: 66, b: 66, yr });
    T("D-6 Virginia single 66, $50,000: 2029 = 720 + 5.75 % × 22,070 = $1,989.025; 2030 = 720 + 5.75 % × 28,270 = $2,345.525", near(va(2029, true), 1989.025) && near(va(2030, true), 2345.525), `${va(2029, true)} / ${va(2030, true)}`);
    T("D-7 …joint: the step is 5.75 % × 12,400 = $713 at $100,000", near(wage("VA", 100000, { yr: 2030 }) - wage("VA", 100000, { yr: 2029 }), 713));
    T("D-8 …and 2027, 2028 and 2029 are alike, as are 2030 and 2055", near(va(2027, true), va(2029, true)) && near(va(2028, false), va(2029, false)) && near(va(2030, false), va(2055, false)));
    // Colorado (DR-1 b): never below either outcome of the suit, at most $325 above the law as enacted
    const law = [[25000, .037], [100000, .042], [500000, .044], [750000, .074], [1000000, .079], [I, .084]]; let low = "", mx = 0;
    for (let x = 0; x <= 5000000; x += x < 1100000 ? 500 : 25000) { const m = sum(asRows(SR.CO.brackets.joint), x), a = sum(law, x), b = .044 * x; if (m < a - 1e-6 || m < b - 1e-6) low = low || `$${x}`; mx = Math.max(mx, m - a); }
    T("D-9 Colorado: at every taxable income to $5M the model charges no less than Amendment 87 and no less than the old 4.4 %, and at most $325 more than the amendment", low === "" && near(mx, 325), `${low} max ${mx}`);
    // Hawaii: Act 24's schedule from 2029 is lower or equal at every income
    const HI29 = { single: [[19200, .014], [24000, .025], [36000, .05], [48000, .064], [125000, .068], [175000, .072], [225000, .0825], [275000, .09], [325000, .1], [500000, .11], [I, .13]] };
    HI29.joint = HI29.single.map(([u, r]) => [u * 2, r]);
    const over = []; for (const k of ["single", "joint"]) for (let x = 0; x <= 3000000; x += 500) if (sum(asRows(SR.HI.brackets[k]), x) < sum(HI29[k], x) - 1e-6) { over.push(`${k} $${x}`); break; }
    T("D-10 Hawaii's note: the schedule Act 24 sets from 2029 is lower or equal at every income to $3M", over.length === 0, over.join());
    // Rhode Island's surtax: 1 % in 2027, 2 % in 2028, 3 % from 2029, taken at 3 %
    T("D-11 Rhode Island's note: the 8.99 % top rate is 5.99 % plus the surtax's last step, 3 %", near(SR.RI.brackets.joint.at(-1)[1], .0599 + .03, 1e-9));
    // Missouri: one chart where the law has one per spouse
    const f = sum(SCHED.MO.one, 60000), h = 2 * sum(SCHED.MO.one, 30000);
    T("D-12 Missouri's note: charting the couple's income once overstates by up to $186.53 (9,744 × 4.7 % − 271.44)", near(f - h, 186.528) && SR.MO.note.includes("$186.53"), String(f - h));
    // Vermont: the 3 % minimum tax above $150,000 of federal AGI (32 V.S.A. §5822(a)(6)) cannot bind, with the larger 2026 deductions
    const lowVT = []; for (const s of [true, false]) for (const a of [50, 66, 72]) for (const ret of [150001, 160000, 200000, 400000, 2000000]) for (const ss of [0, 40000]) {
      let d = null; const t = ST({ code: "VT", retIncome: ret, ssTaxableFed: ss, ssGrossA: ss ? 48000 : 0, ageA: a, ageB: s ? null : a, single: s, taxYear: 2027, _onDetail: q => { d = q; } });
      if (t < .03 * d.agi) lowVT.push(`${s} ${a} ${ret} ${ss}`); }
    T("D-13 Vermont's note: the 3 % minimum tax still cannot bind", lowVT.length === 0, lowVT.join(" · "));
    // Direction: against v6.56's rows, only Colorado above $500,000 of taxable income and Virginia from 2030 rise on wages
    const up = new Set(), hold = structuredClone(SR), pts = [];
    for (const c of CHANGED) for (const s of [true, false]) for (const yr of [2027, 2030]) for (let x = 0; x <= 2000000; x += 9500) pts.push([c, s, yr, x, wage(c, x, { s, yr })]);
    for (const c of CHANGED) { for (const k of Object.keys(SR[c])) delete SR[c][k]; Object.assign(SR[c], structuredClone(ROWS_2026[c])); }
    for (const [c, s, yr, x, t] of pts) if (t > wage(c, x, { s, yr }) + .005) up.add(`${c}${yr >= 2030 && c === "VA" ? " from 2030" : ""}`);
    for (const c of CHANGED) { for (const k of Object.keys(SR[c])) delete SR[c][k]; Object.assign(SR[c], hold[c]); }
    T("D-14 on wages no state's tax rises against v6.56 except Colorado's top bands and Virginia's from 2030", [...up].sort().join() === "CO,VA from 2030", [...up].join());
  } else {
    T(`D-1 ${KD}: Rhode Island 63/63, IRA $60,000 — all $25,500 of Social Security taxed: 3.75 % × 52,600 = $1,972.50`, near(ri(60000), 1972.5), String(ri(60000)));
    T(`D-2 ${KD}: Virginia pays the same in 2055 as in 2029 — the $6,200 / $12,400 increase never ends`, near(wage("VA", 100000, { yr: 2055 }), wage("VA", 100000, { yr: 2029 })));
  }
}

// ── §E · the notes and the dates, over the shipped rows ────────────────────────────────────────────────
if (!ON("E")) SKIP("E"); else {
  console.log("  E — the notes and the dates");
  const DOLLAR = r => ["brackets", "deduct", "exclTest", "retCap"].filter(k => r[k]).concat(r.excl65 > 0 ? ["excl65"] : [], r.ssRule && r.ssRule.threshold ? ["ssRule"] : []);
  const undated = Object.entries(SR).flatMap(([c, r]) => DOLLAR(r).filter(k => !(r.years && r.years[k])).map(k => `${c}.${k}`));
  T("E-1 every dollar-bearing field of every row is dated", undated.length === 0, undated.join(","));
  const ys = Object.entries(SR).flatMap(([c, r]) => Object.entries(r.years || {}).map(([k, y]) => [c + "." + k, y])), last = POST ? 2027 : 2026;
  T(`E-2 every date is a tax year from 2025 to ${last}`, ys.every(([, y]) => Number.isInteger(y) && y >= 2025 && y <= last) && ys.some(([, y]) => y === last), ys.filter(([, y]) => !(y >= 2025 && y <= last)).join(" "));
  const sched = Object.keys(SR).filter(c => SR[c].brackets).sort().join(","), W = "AL,AR,CA," + (POST ? "CO," : "") + "CT,DC,DE,HI,ID,KS,MD,ME,MN,MO,MS,MT,ND,NE,NJ,NM,NY,OH,OK,OR,RI,SC,VA,VT,WI,WV";
  T(`E-3 the ${POST ? "thirty" : "twenty-nine"} rows with a schedule`, sched === W, sched);
  if (POST) {
    const held = ys.filter(([, y]) => y === 2025).map(([k]) => k).sort().join(" ");
    T("E-4 the figures still dated 2025 are the ones the states have not published since (named, so a new one is a decision)", held === "AR.deduct ID.brackets ID.deduct MD.deduct ME.exclTest OH.deduct UT.deduct", held);
    // each changed row's note names its new figures and none of the old ones
    const NEW = { AZ: ["$16,100", "$32,200"], CA: ["$5,900", "$11,800", "$158", "TY2026", "2025's"], CO: ["Amendment 87", "3 November 2026", "3.7%", "4.2%", "7.4%", "7.9%", "8.4%", "$325", "suit", "$16,600", "$33,200", "$2,100", "$1,700"],
      DC: ["for 2026", "October 2026"], GA: ["$70K", "$65K through 2026", "not found at v6.57"], HI: ["Act 24 of 2026", "for 2027", "$500,000", "from 2029"], IL: ["$3,025", "2027"], IN: ["2.90% for 2027", "2.95% for 2026"], IA: ["$16,600", "$33,200", "$2,100", "$1,700"],
      KY: ["$3,470"], LA: ["$12,838", "$25,676"], ME: ["2027 schedule", "$1,030,400", "$1,545,600", "$16,600", "$33,200", "$5,450", "are 2026's"], MI: ["$67,610", "$135,220", "$6,100"], MN: ["$114,370", "$89,210", "TY2027", "$15,800", "$31,600", "$1,650", "$252,350", "$348,750"],
      MS: ["3.75% for 2027"], MO: ["for 2027", "$186.53", "$16,600", "$33,200"], MT: ["$5,660 (2026)", "$16,600"], NE: ["3.99%", "for 2027", "$9,100", "$18,200", "$2,150", "$1,750", "$181"], NM: ["$16,600", "$33,200"],
      NY: ["3.8% to 10.9% for 2027", "5.8%", "5.3%"], NC: ["3.49% for 2027"], ND: ["$16,600", "$33,200", "2027's thresholds were not published"], OR: ["$2,910", "$5,820", "$263", "$8,750"],
      RI: ["$138,100", "$110,500", "ADV 2026-24", "at any age", "in 2027", "keeps its age test"], VT: ["$7,850", "$15,700", "$1,300", "$5,400"], VA: ["$9,200", "$18,400", "$3,000", "$6,000", "2029"] };
    const OLD = { AZ: ["$15,750"], CA: ["$5,706", "$11,412", "$153"], CO: ["rate 4.4%", "$16,100"], HI: ["Act 46 of 2024", "in the 2026 schedule"], IL: ["$2,925"], IA: ["$16,100", "$32,200", "$2,050"], KY: ["$3,360"], LA: ["$12,500"], ME: ["$15,700", "$5,300", "2026 schedule"], MI: ["$65,897", "$131,794", "$5,900"],
      MN: ["$110,780", "$86,410", "$15,300", "$244,400", "$337,800"], MS: ["rate 4% for 2026"], MO: ["$180.63", "$16,100"], MT: ["5.65%", "$47,500", "$16,100"], NE: ["4.55%", "$8,850", "$176"], NM: ["$16,100"], NY: ["3.9%", "5.9%", "5.4%"], NC: ["3.99%"], ND: ["$16,100"],
      OR: ["$2,835", "$5,670", "$256", "$8,500"], RI: ["$133,750", "$107,000", "$11,200", "$5,250", "$261,000"], VT: ["$7,650", "$15,300", "$1,250", "$5,300"], VA: ["$8,750", "$17,500"] };
    for (const [c, l] of Object.entries(NEW)) T(`E-5${c} the note names the new figures`, l.every(x => SR[c].note.includes(x)), l.filter(x => !SR[c].note.includes(x)).join(" · "));
    const never = Object.entries(OLD).flatMap(([c, l]) => l.filter(x => !ROWS_2026[c].note.includes(x)).map(x => `${c} ${x}`));
    T("E-7 every old figure looked for was in v6.56's note (a phrase that never was could not fail)", never.length === 0, never.join(" · "));
    for (const [c, l] of Object.entries(OLD)) T(`E-6${c} and none of the old ones`, l.every(x => !SR[c].note.includes(x)), l.filter(x => SR[c].note.includes(x)).join(" · "));
  }
}

// ── §F · nothing else moved ─────────────────────────────────────────────────────────────────────────
const SRCP = join(HERE, "..", `${VER}.jsx`), PRIP = join(HERE, "..", `${C_PRIOR}.jsx`), SRC = existsSync(SRCP) ? readFileSync(SRCP, "utf8") : "";
const require = createRequire(import.meta.url);
if (!ON("F")) SKIP("F"); else if (!POST) console.log("     (§F: the prior leg has nothing to compare with)"); else if (!existsSync(PRIP)) console.log(`     (§F: no ${C_PRIOR}.jsx in this run folder — skipped)`); else {
  console.log("  F — nothing else moved");
  const { Parser } = require("acorn"), jsx = require("acorn-jsx");
  const parse = s => Parser.extend(jsx()).parse(s, { ecmaVersion: 2022, sourceType: "module" });
  const strip = n => Array.isArray(n) ? n.map(strip) : n && typeof n === "object" ? Object.fromEntries(Object.entries(n).filter(([k]) => !["start", "end", "raw"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof n === "string" ? n.replace(/v6\.5[67]\b/g, "v6.xx") : n;
  const name = st => { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; return (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || "#" + st.type; };
  const tops = s => { const m = new Map(); for (const st of parse(s).body) { let k = name(st); while (m.has(k)) k += "'"; m.set(k, S(strip(st))); } return m; };   // the program, not its text: comments and layout do not count
  // the stored-rate display (H): each new expression put back to v6.56's, so what is left is everything else that moved
  const UNDO = [
    ["{PORTFOLIO.stateCode && STATE_RULES[PORTFOLIO.stateCode] && STATE_RULES[PORTFOLIO.stateCode].brackets ? `its own brackets, top rate ${(_stateRate * 100).toFixed(2)}%` : `${(_stateRate * 100).toFixed(2)}% of taxable income`}", "{(_stateRate * 100).toFixed(2)}% of taxable income"],
    ["src.stateCode && STATE_RULES[src.stateCode] ? +(STATE_RULES[src.stateCode].rate * 100).toFixed(3) /* v6.57: the row's, not the rate saved with it */ : src.stateTaxRate", "src.stateTaxRate"],
    ["top rate ${+(STATE_RULES[stateCode].rate * 100).toFixed(3)}%`", "top rate ${num(stateTax)}%`"],
    ["${stateCode && STATE_RULES[stateCode] ? +(STATE_RULES[stateCode].rate * 100).toFixed(3) : num(stateTax)}% flat", "${num(stateTax)}% flat"],
    ["  const _stRow = PORTFOLIO.stateCode ? STATE_RULES[PORTFOLIO.stateCode] : null;\n", ""],
    ["const stateTaxRate = _stRow ? _stRow.rate : (", "const stateTaxRate = ("],
  ];
  T("F-0 the six edits that show the row's rate each occur once", UNDO.every(([n]) => SRC.split(n).length === 2), UNDO.filter(([n]) => SRC.split(n).length !== 2).map(([n]) => n.slice(0, 50)).join(" | "));
  const A = tops(UNDO.reduce((t, [n, o]) => t.replace(n, () => o), SRC)), B = tops(readFileSync(PRIP, "utf8"));
  const moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort();
  const want = ["DOCS_HTML", "STATE_RULES"], extra = moved.filter(k => !want.includes(k));
  T(`F-1 of ${A.size} top-level declarations only the state table, the Field Manual and the Verify table's one expected figure differ as programs once F-0's six edits are put back — no engine moved (moved: ${moved.join(", ")})`, want.every(k => moved.includes(k)) && extra.length === 1 && /erif/i.test(extra[0]), extra.join(", "));
  const v = extra[0] && B.get(extra[0]) && B.get(extra[0]).replaceAll("65000", "70000");
  const cut = x => x.replace(/"value":"(HB 463[^"]*|GA DOR)"/, '"value":"(cited)"');
  T("F-2 …and that function differs only in Georgia's $70,000 and its citation", !!v && cut(v) === cut(A.get(extra[0])));
}

// ── §G · the copy ───────────────────────────────────────────────────────────────────────────────────
if (!ON("G")) SKIP("G"); else {
  console.log("  G — the copy");
  const NOTE = "<li><strong>State income tax for 2027 (v6.57).</strong>", i = SRC.indexOf(NOTE), li = i < 0 ? "" : SRC.slice(i, SRC.indexOf("</li>", i));
  if (POST) {
    const notes = [...SRC.matchAll(/<li><strong>[^<]*\((v\d\.\d\d)\)\.?<\/strong>/g)].map(m => m[1]), at = notes.indexOf("v6.57");
    T(`G-1 §13's v6.57 note is first (or follows only later releases' notes) (first: ${notes[0]})`, at >= 0 && notes.slice(0, at).every(v => v > "v6.57"));
    T("G-2 it counts the states, names Colorado's suit and what the model charges meanwhile, Rhode Island's age test, Virginia's two amounts and v6.56's understatement, and that 2026 now reads low",
      /twenty-five have newer figures \(five of them for 2026/.test(li) && /a suit to void them is open/.test(li) && /4\.4% up to \$500,000/.test(li) && /no longer requires full retirement age/.test(li)
      && /\$9,200 single \/ \$18,400 joint \(2027’s amount\) through 2029, then \$3,000 \/ \$6,000/.test(li) && /understated Virginia tax/.test(li) && /state tax for 2026 itself now reads a little low in the states whose tax fell, and high in Colorado above \$500,000/.test(li) && /names its state’s current rate/.test(li), li.slice(0, 160));
    const five = CHANGED.filter(c => Math.max(...Object.values(SR[c].years)) === 2026 && !(!SR[c].brackets && SR[c].rate !== ROWS_2026[c].rate));   // Indiana's new figure is its 2027 rate, which carries no year of its own
    T("G-3 …and its counts are the table's: twenty-five changed, five of them newest at 2026", CHANGED.length === 25 && five.length === 5, five.join());
    const rate = c => (SR[c].brackets ? SR[c].brackets.joint : [[null, SR[c].rate]]).map(r => r[1]), low = CHANGED.filter(c => c !== "CO" && c !== "HI" && rate(c).some((r, k) => ROWS_2026[c].brackets ? r < rate2(c)[k] : r < ROWS_2026[c].rate));
    function rate2(c) { return ROWS_2026[c].brackets.joint.map(r => r[1]); }
    T("G-4 …and the six it says charge lower rates are the six that do (Hawaii is named with the schedules)", low.sort().join() === "IN,MS,MT,NC,NE,NY", low.join());
    const mp = [join(HERE, "..", "docs", "METHODOLOGY.md"), join(HERE, "..", "METHODOLOGY.md")].find(existsSync);
    if (mp) { const m = readFileSync(mp, "utf8"), s = m.indexOf("## State income tax for 2027 (v6.57)"), sec = s < 0 ? "" : m.slice(s, m.indexOf("\n## ", s + 5));
      T("G-5 METHODOLOGY: the new section (DR-1 to DR-5, measured)", s > 0 && ["DR-1", "DR-2", "DR-5", "Measured"].every(x => sec.includes(x)), sec.slice(0, 120)); }
    else console.log("     (§G-5: no METHODOLOGY.md beside this run folder — skipped)");
  } else T(`G-1 ${KD}: no v6.57 note`, i < 0);
}
// ── §H · the rendered app: My Data's line on the shipped rows, and a plan saved with last year's rate ────────────────────────────────
if (!ON("H")) SKIP("H"); else {
  console.log("  H — the rendered app");
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; globalThis.FileReader = window.FileReader; window.confirm = () => true;
  const PREFIX = "dc:";
  window.storage = {
    async get(key) { const v = window.localStorage.getItem(PREFIX + key); if (v === null) throw new Error("key not found: " + key); return { key, value: v }; },
    async set(key, value) { window.localStorage.setItem(PREFIX + key, value); return { key, value }; },
    async delete(key) { window.localStorage.removeItem(PREFIX + key); return { key, deleted: true }; },
    async list(prefix = "") { const keys = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i);
      if (k.startsWith(PREFIX) && k.slice(PREFIX.length).startsWith(prefix)) keys.push(k.slice(PREFIX.length)); } return { keys }; },
  };
  require(`./dom_${VER}.cjs`);
  const React = require("react"), DG = window.__g, K = DG.STORAGE_KEYS(), body = () => window.document.body, clone = o => JSON.parse(JSON.stringify(o));
  let root = null, act, el;
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(); return true; };
  const render = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); } el = window.document.createElement("div"); body().appendChild(el); let DangerClose; ({ root, act, DangerClose } = window.__mount(el));
    try { await act(async () => { root.render(React.createElement(DangerClose)); }); } catch (e) {} for (let i = 0; i < 4; i++) await flush(); };
  const tab = async nm => { const all = [...body().querySelectorAll("button")].find(b => /SHOW ALL TABS/.test(b.textContent || "")); if (all) await click(all);
    await click([...body().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === nm)); await flush(150); };
  const text = () => (body().textContent || "").replace(/\s+/g, " ");
  window.localStorage.clear(); await render();
  await click([...body().querySelectorAll("button, [role=button], div")].filter(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)[0]); await flush();
  const P0 = clone(DG.PORTFOLIO()), X0 = clone(DG.EXPENSES());
  const open = async (code, name, rate) => { window.localStorage.clear(); window.localStorage.setItem(PREFIX + K.portfolio, JSON.stringify({ ...clone(P0), stateCode: code, stateName: name, stateTaxRate: rate, _stateFromForm: true }));
    window.localStorage.setItem(PREFIX + K.expenses, JSON.stringify(X0)); await render(); };
  const note = () => (text().match(/and state tax \((.*?)\)\./) || [])[1] || "";
  const box = () => { const l = [...body().querySelectorAll("label")].find(x => /State income tax rate/.test(x.textContent || "")); return l ? l.parentElement.querySelector("input").value : null; };
  await open("CO", "Colorado", 0.044); await tab("taxes"); const co = note();
  await open("NC", "North Carolina", 0.0399); await tab("taxes"); const nc = note();
  if (POST) {
    T("H-1 a Colorado plan saved at 4.4 %: the Taxes tab says \"Colorado: its own brackets, top rate 8.40%\"", co === "Colorado: its own brackets, top rate 8.40%", co);
    T("H-2 a North Carolina plan saved at 3.99 %: \"North Carolina: 3.49% of taxable income\"", nc === "North Carolina: 3.49% of taxable income", nc);
    await tab("my data"); T("H-3 …and My Data's rate box shows the row's 3.49, not the saved 3.99", box() === "3.49", String(box()));
    await open(null, "Elsewhere", 0.05); await tab("taxes"); const man = note(); await tab("my data");
    T("H-4 a plan with no state code keeps the rate it typed: 5 %", man === "Elsewhere: 5.00% of taxable income" && box() === "5", `${man} / ${box()}`);
    T("H-5 the Ask AI context reads the row's rate for a coded plan, on both of its forms", SRC.includes("top rate ${+(STATE_RULES[stateCode].rate * 100).toFixed(3)}%`") && SRC.includes("${stateCode && STATE_RULES[stateCode] ? +(STATE_RULES[stateCode].rate * 100).toFixed(3) : num(stateTax)}% flat"));
    const sel = () => [...body().querySelectorAll("select")].find(s => [...s.options].some(o => o.value === "ME"));
    const pick = async c => { try { await act(async () => { const s = sel(); Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(s, c); s.dispatchEvent(new window.Event("change", { bubbles: true })); }); } catch (e) {} await flush(20); };
    const line = () => { const n = [...body().querySelectorAll("div")].filter(d => /^Model: /.test(d.textContent || "")); return n.length ? n.sort((a, b) => a.textContent.length - b.textContent.length)[0].textContent : ""; };
    const LAB = { excl65: "exclusion", exclTest: "income test", ssRule: "Social Security rule", retCap: "retirement cap", brackets: "brackets", deduct: "deductions" }, pc = x => (x * 100).toFixed(2) + "%", bad = [];
    for (const c of [...CHANGED, ...DATED_ONLY]) { await pick(c); const l = line();
      const rows = SCHED[c] && (SCHED[c].one || SCHED[c].single), head = rows ? `Model: the state's own brackets, ${pc(rows[0][1])} to ${pc(rows.at(-1)[1])}` : FLAT[c] ? `Model: ${pc(FLAT[c])} flat rate` : "Model: the state's own brackets, ";
      const yrs = (l.match(/Dollar figures by tax year: ([^.]*)\./) || [])[1] || "", got = yrs.split(" · ");
      const missing = Object.entries(YEARS[c]).filter(([k, y]) => !got.includes(`${LAB[k]} ${y}`));
      if (!l.startsWith(head) || missing.length || got.length !== Object.keys(YEARS[c]).length) bad.push(`${c}: ${l.slice(0, 70)} … ${yrs}`); }
    T("H-6 My Data's line for each of the 26 rows opens with the shipped rates and lists the shipped years", bad.length === 0, bad.slice(0, 3).join(" | "));
  } else T(`H-1 ${KD}: the Taxes tab names the rate saved with the plan, whatever the state's row holds`, await (async () => { await open("NC", "North Carolina", 0.01); await tab("taxes"); return note() === "North Carolina: 1.00% of taxable income" && co === "Colorado: 4.40% of taxable income"; })(), `${co} / ${nc}`);
  try { await act(async () => { root.unmount(); }); } catch (e) {}
}
finished = true;
console.log(`\nt120 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
