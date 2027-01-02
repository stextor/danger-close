// t52 — A STATE NOTE NAMES ONLY THE AGE THE MODEL APPLIES, OR SAYS THE MODEL DIFFERS (D-23) · docs/SCOPE_D23_AGE_START_NOTES.md · v5.87
//
// WHAT v5.87 CHANGED. Six `STATE_RULES` notes described a start age the model does not use, or none at all. Measured on v5.86
// (scope §7a), single filer, $50,000 retirement income: New York's note said "59½+" and the model applied the exclusion from 65;
// Georgia's said "$35K at 62–64" and the model applied nothing before 65; Iowa's said "55+" and Pennsylvania's "59½+" while the
// model exempted retirement income at ANY age (`retExempt` carries no age gate — the optimistic direction); Arkansas's and
// Oklahoma's named no age. v5.87 rewrites those six notes only. No figure, rate, rule or age moves (presentation release).
//
// THE LAW EACH NOTE NOW STATES WAS READ AT THE BUILD (2026-10-01), from these primary sources:
//   NY — tax.ny.gov "Information for retired persons": 59½ or older, $20,000 per person.
//   AR — DFA Subject 206 (rev. 2/24/2023): $6,000 for employer-sponsored pensions, no age stated; traditional IRAs from 59½.
//   GA — Dept. of Audits and Accounts, Retirement Income Exclusion evaluation (Feb 2023): $35,000 at 62–64, $65,000 at 65+.
//   IA — Iowa DOR, Retirement Income Tax Guidance: 55 or older on 31 Dec, or disabled, or a qualifying survivor; per spouse.
//   PA — DOR rev-636 (IRA distributions before 59½ taxable); PA-40 instructions (employer plans: after the plan's own age or service).
//   OK — OAC 710:50-15-49 read; it does NOT settle an age condition, so Oklahoma's note claims none (D-24).
//
// Run: node t52_age_start_notes.mjs <tag>     Current leg. v586 is registered ONLY so the pre-fix failure stays reproducible:
//      on v5.86 this suite must fail (shown at the build — see the CHANGELOG entry for the count).
import { hold2026 } from "./state_rows_2026.mjs";   // v6.57: the hand figures are 2026 law; the shipped rows are held by t120
import { window } from "./env_dom.mjs";
import { createRequire } from "module";
import { d30Pins } from "./d30_ref.mjs";
import { existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const VER = process.argv[2] || "";
const KNOWN_VERSIONS = ["v586", "v587", "v588", "v589", "v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
let pass = 0, fail = 0;
const CK = (n, ok, d = "") => { if (ok) { pass++; console.log(`  \u2713 ${n}`); } else { fail++; console.log(`  \u2717 ${n}${d ? " \u2014 " + String(d).slice(0, 240) : ""}`); } };
const done = () => { console.log(`\nt52 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
console.log(`t52 \u2014 STATE NOTES AND THE AGE THE MODEL APPLIES (${VER})`);
if (!KNOWN_VERSIONS.includes(VER)) { CK(`0-0 version tag ${JSON.stringify(VER)} is registered`, false, `registered: ${KNOWN_VERSIONS}`); done(); }
console.error = () => {}; console.warn = () => {};
require(`./dom_${VER}.cjs`);
const React = require("react");
const g = window.__g;
const SR = hold2026(g.STATE_RULES(), VER);
const HERE = dirname(fileURLToPath(import.meta.url));
const SETS = [join(HERE, "tools", "state_sets.cjs"), join(HERE, "state_sets.cjs")].find(existsSync);
const EQ = (n, got, exp) => CK(n + D30.tag(), Math.abs(got - exp) <= 0.005, `engine ${Number(got).toFixed(4)}, hand ${Number(exp).toFixed(4)}`);
// single filer, $50,000 of retirement-account income, nothing else — the scope §7a probe household
// v6.02 (D-30 batch 1 — docs/SCOPE_D30_DEDUCTIONS_V602.md, DD-14): NY, AR and OK take their deductions, exemptions and credits. Each §M pin
// keeps its BASE and on a D-30 leg expects it after them (qa/d30_ref.mjs, on the calculator's own record of the call). A version LIST.
const D30L = ["v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER), D30 = d30Pins((a) => g.stateTaxAnnual(a), SR, D30L);
// v6.03 (D-30 batch 2, DD-14): Georgia and Iowa take theirs too; these pins keep their base and on the batch-2 leg expect it after them (qa/d30_ref.mjs D30F). A version LIST.
const D30FL = ["v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
const tax = (code, age) => D30.S({ code, retIncome: 50000, pen: 0, work: 0, capGains: 0, ssTaxableFed: 0, ssGrossA: 0, ssGrossB: 0, ageA: age, ageB: null, single: true });
const note = c => (SR[c] && SR[c].note) || "";
const MODEL_AGE = r => r.retExempt ? (r.retExemptAge || 0) : (r.exclAge === undefined || r.exclAge === null ? 65 : r.exclAge);   // stateTaxAnnual's _floor; retBase has no gate
const DISCLOSE = /applied here (?:from (\d{2})|at any age)/i;

// ── T · each rewritten note states the model's age, the law's age, and the direction (typed from the sources above) ─────
const n = { NY: note("NY"), AR: note("AR"), GA: note("GA"), IA: note("IA"), PA: note("PA"), OK: note("OK") };
CK("T-NY1 New York: applied here from 65", /applied here from 65\b/.test(n.NY), n.NY);
CK("T-NY2 New York: the law's 59½, as the law's — and never \"59½+\" as if it were the model's", /law allows it from 59½/.test(n.NY) && !/59½\s*\+/.test(n.NY), n.NY);
CK("T-NY3 New York: conservative; the $20K figure and the NYC disclosure kept", /\(conservative\)/.test(n.NY) && /\$20K\/person/.test(n.NY) && /NYC local tax not modeled/.test(n.NY), n.NY);
CK("T-AR1 Arkansas: applied here from 65", /applied here from 65\b/.test(n.AR), n.AR);
CK("T-AR2 Arkansas: the law's split — IRAs from 59½, employer plans at any age; conservative", /from 59½ for IRAs/.test(n.AR) && /at any age for employer plans/.test(n.AR) && /\(conservative\)/.test(n.AR), n.AR);
CK("T-GA1 Georgia: applied here from 65 only", /applied here from 65 only/.test(n.GA), n.GA);
CK("T-GA2 Georgia: the law's $35K at 62–64 is named as NOT modelled; conservative", /\$35K at 62–64 is not modelled/.test(n.GA) && /\(conservative\)/.test(n.GA), n.GA);
CK("T-IA1 Iowa: applied here from 55 (v5.90, D-24 — was \"at any age\")", /applied here from 55\b/.test(n.IA), n.IA);
if ((VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))) CK("T-IA2 Iowa (v5.95): the law's 55 on 31 December, disability and survivor not modelled, PER PERSON; conservative", /55 or older on 31 December/.test(n.IA) && /disability/.test(n.IA) && /survivor/.test(n.IA) && /per person/.test(n.IA) && !/both spouses/.test(n.IA) && /\(conservative\)/.test(n.IA), n.IA);
else CK("T-IA2 Iowa (v5.90): the law's 55 on 31 December, disability and survivor not modelled, both spouses on a joint return; conservative", /55 or older on 31 December/.test(n.IA) && /disability/.test(n.IA) && /survivor/.test(n.IA) && /both spouses are 55 or older/.test(n.IA) && /\(conservative\)/.test(n.IA) && !/55\s*\+/.test(n.IA), n.IA);
CK("T-PA1 Pennsylvania: applied here from 60 (v5.90, D-24 — was \"at any age\")", /applied here from 60\b/.test(n.PA), n.PA);
if ((VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))) CK("T-PA2 Pennsylvania (v5.95): IRAs from 59½ in whole years, employer plans and pensions at any age (the plan's own age or service), PER PERSON; conservative", /59½ in whole years/.test(n.PA) && /plan's own retirement age or service/.test(n.PA) && /per person/.test(n.PA) && !/both spouses/.test(n.PA) && /\(conservative\)/.test(n.PA), n.PA);
else CK("T-PA2 Pennsylvania (v5.90): withdrawals from 59½ in whole years, pensions at any age (the plan's own age or service), both spouses; conservative", /59½ in whole years/.test(n.PA) && /plan's own retirement age or service/.test(n.PA) && /both spouses qualify/.test(n.PA) && /\(conservative\)/.test(n.PA) && !/59½\s*\+/.test(n.PA), n.PA);
CK("T-OK1 Oklahoma: applied here from 65, per person, and claims NO law age (not settled from a primary source)", /applied here from 65\b/.test(n.OK) && /per person/.test(n.OK) && /not verified/.test(n.OK) && !/law/.test(n.OK), n.OK);

// ── M · the model does what each disclosure says — dollar-exact by hand, so a note and the engine cannot drift apart ─────
// When D-24 age-gates Iowa or Pennsylvania, M-IA/M-PA fail ON PURPOSE: the note must change in the same release (OPERATIONS §B2).
// v6.00 (D-22 option 3, SCOPE_D22_BRACKETS_V600): New York and Oklahoma are taxed on their own schedules from v6.00. These cells pin the
// exclusion's start age, so each keeps its base; on a bracket leg the hand figure is that base on the state's printed table. A version LIST.
const BRK = ["v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
EQ(BRK ? "M-NY1 NY 64: no exclusion — $50,000 on New York's single schedule: $586 + 5.4 % × $36,100 = $2,535.40 (bracket sum $2,535.00)" : "M-NY1 NY 64: no exclusion — 6 % × $50,000 = $3,000", tax("NY", 64), D30L ? D30.B("NY", 50000) : BRK ? 2535 : 3000);
EQ(`M-NY2 NY 59 (inside the law's 59½+ only next year, outside the model's 65): ${BRK ? "$50,000 on the schedule, $2,535.00" : "6 % × $50,000 = $3,000"}`, tax("NY", 59), D30L ? D30.B("NY", 50000) : BRK ? 2535 : 3000);
EQ(BRK ? "M-NY3 NY 65: $20,000 excluded — $30,000 on the schedule: $586 + 5.4 % × $16,100 = $1,455.40 (bracket sum $1,455.00)" : "M-NY3 NY 65: $20,000 excluded — 6 % × $30,000 = $1,800", tax("NY", 65), D30L ? D30.B("NY", 30000) : BRK ? 1455 : 1800);
// v6.01 (D-22 batch 2): Arkansas is on its own 2026 table (Act 1 of the 2026 First Extraordinary Session): the bracket sum to $26,399 is $609.60, then
// 3.7 %. The exclusion arithmetic (none at 60, $6,000 at 65) is what these pin; the base keeps it. A version LIST.
const AR2 = ["v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
EQ(AR2 ? "M-AR1 AR 60: no exclusion — $50,000 on Arkansas's table: $609.60 + 3.7 % × $23,601 = $1,482.837" : "M-AR1 AR 60: no exclusion — 3.9 % × $50,000 = $1,950", tax("AR", 60), D30L ? D30.B("AR", 50000) : AR2 ? 1482.837 : 1950);
EQ(AR2 ? "M-AR2 AR 65: $6,000 excluded — $44,000 on the table: $609.60 + 3.7 % × $17,601 = $1,260.837" : "M-AR2 AR 65: $6,000 excluded — 3.9 % × $44,000 = $1,716", tax("AR", 65), D30L ? D30.B("AR", 44000) : AR2 ? 1260.837 : 1716);
// v5.97 (D-22): Georgia 4.99 % and Oklahoma 4.5 % from TY2026; earlier legs keep 5.19 % and 4.75 %.
const D22 = ["v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the registration tool extends it (v5.98: the single-tag form it could not)
EQ(D22 ? "M-GA1 GA 63: no $35K tier — 4.99 % × $50,000 = $2,495" : "M-GA1 GA 63: no $35K tier — 5.19 % × $50,000 = $2,595", tax("GA", 63), D30FL ? D30.B("GA", 50000) : D22 ? 2495 : 2595);
EQ("M-GA2 GA 65: $65,000 cap covers it — $0", tax("GA", 65), 0);
EQ("M-IA1 IA 50 (v5.90): no longer exempt below the law's 55 — 3.8 % × $50,000 = $1,900", tax("IA", 50), D30FL ? D30.B("IA", 50000) : 1900);
EQ("M-PA1 PA 50 (v5.90): withdrawals no longer exempt below 59½ — 3.07 % × $50,000 = $1,535", tax("PA", 50), 1535);
EQ(BRK ? "M-OK1 OK 64: no exclusion — $109.25 + 4.5 % × $42,800 = $2,035.25 (Oklahoma's schedule)" : D22 ? "M-OK1 OK 64: no exclusion — 4.5 % × $50,000 = $2,250" : "M-OK1 OK 64: no exclusion — 4.75 % × $50,000 = $2,375", tax("OK", 64), D30L ? D30.B("OK", 50000) : BRK ? 2035.25 : D22 ? 2250 : 2375);
EQ(BRK ? "M-OK2 OK 65: $10,000 excluded — $109.25 + 4.5 % × $32,800 = $1,585.25 (Oklahoma's schedule)" : D22 ? "M-OK2 OK 65: $10,000 excluded — 4.5 % × $40,000 = $1,800" : "M-OK2 OK 65: $10,000 excluded — 4.75 % × $40,000 = $1,900", tax("OK", 65), D30L ? D30.B("OK", 40000) : BRK ? 1585.25 : D22 ? 1800 : 1900);

// ── X · extinction: across ALL rows, a note names only the age the model applies, or carries a TRUE disclosure ───────────
// An age mention is a 2-digit 50–75 with a qualifier: "NN+", "NN½+", "NN–NN", "from/at (age) NN", "aged NN", "under NN".
// `$`, `§` and digit/decimal contexts are not ages (Utah's §59-10-1042 was the false positive found at scope time).
const AGES = s => { const out = []; const re = /\b(under\s+|from\s+(?:age\s+)?|at\s+(?:age\s+)?|aged?\s+)?(\d{2})(½)?(\s*\+|\s*[–-]\s*\d{2}\b)?/g; let m;
  while ((m = re.exec(s))) { const pre = s[m.index - 1]; if (pre === "$" || pre === "§" || pre === "." || pre === "," || /\d/.test(pre || "")) continue;
    if (/^(\d|,\d|%|K)/.test(s.slice(m.index + m[0].length, m.index + m[0].length + 2))) continue;
    if (!m[1] && !m[4]) continue; const v = +m[2] + (m[3] ? 0.5 : 0); if (v < 50 || v > 75) continue;
    out.push({ v, under: /^under/.test(m[1] || ""), t: m[0].trim() }); } return out; };
const rows = Object.keys(SR); const x1 = [], x2 = [], x3 = []; let named = 0;
for (const c of rows) { const r = SR[c], s = r.note || "", M = MODEL_AGE(r), a = AGES(s); if (a.length) named++;
  const d = s.match(DISCLOSE);
  if (d) { const dv = d[1] ? +d[1] : 0; if (dv !== M) x2.push(`${c}: says ${d[1] || "any age"}, model ${M || "any age"}`); }
  else { const ok = new Set([M, r.ssRule && r.ssRule.fullAge, r.ssRule && r.ssRule.midAge, r.ssRule && r.ssRule.ageMin].filter(v => v !== undefined && v !== null));
    for (const e of a) if (e.under ? e.v !== M : !ok.has(e.v)) x1.push(`${c} "${e.t}" vs model ${M || "any age"}`); }
  if (r.excl65 > 0 && !a.length && !/any age/i.test(s)) x3.push(c); }
CK(`X-0 all ${rows.length} rows read (51 jurisdictions)`, rows.length === 51, rows.length);
CK("X-1 no note names an age the model does not apply, unless it says \"applied here …\"", x1.length === 0, x1.join(" · "));
CK("X-2 every \"applied here …\" disclosure states the model's real age (retExempt → any age; else exclAge ?? 65)", x2.length === 0, x2.join(" · "));
CK("X-3 every row with a dollar exclusion names the age it is applied from (or \"any age\") — none silent", x3.length === 0, x3.join(" "));
CK(`X-4 not vacuous: at least 18 rows name an age (§B2 empty-set guard; ${named} do)`, named >= 18, named);
CK("X-5 exactly the seven rows carry the disclosure phrase (v5.90: Mississippi joins)", rows.filter(c => DISCLOSE.test(note(c))).sort().join(",") === "AR,GA,IA,MS,NY,OK,PA", rows.filter(c => DISCLOSE.test(note(c))).join(","));
const { NOTE_MATCHER } = require(SETS);
CK("X-6 none of the six enters the income-limited set (NOTE_MATCHER)", ["NY", "AR", "GA", "IA", "PA", "OK"].every(c => !NOTE_MATCHER.test(note(c))));

// ── D · the display: My Data carries the new note (one conservative, one optimistic, one tier) ─────────────────────────
const body = () => window.document.body;
let root, act, DangerClose, el;
const flush = async () => { try { await act(async () => { await new Promise(r => setTimeout(r, 40)); }); } catch (e) {} };
const click = async (x) => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(); return true; };
const tabBtn = (name) => [...body().querySelectorAll("button.tab")].find(b => b.textContent.trim() === name);
const stateSelect = () => [...body().querySelectorAll("select")].find(s => [...s.options].some(o => o.value === "ME"));
const pick = async (code) => {
  const s = stateSelect(); if (!s) return false;
  try { await act(async () => { Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(s, code); s.dispatchEvent(new window.Event("change", { bubbles: true })); }); } catch (e) {}
  await flush(); return true;
};
const modelLine = () => { const d = [...body().querySelectorAll("div")].filter(x => /^Model[ :(]/.test(x.textContent || "") && /effective rate|flat rate|the state's own brackets/.test(x.textContent || ""));   // v6.03: a flat-rate state's line says "flat rate" // v6.00: a bracket state's line
  return d.length ? d.sort((a, b) => a.textContent.length - b.textContent.length)[0].textContent : ""; };
{
  window.localStorage.clear();
  el = window.document.createElement("div"); body().appendChild(el);
  ({ root, act, DangerClose } = window.__mount(el));
  try { await act(async () => { root.render(React.createElement(DangerClose)); }); } catch (e) {}
  await flush(); await flush();
  const example = [...body().querySelectorAll("button, div")].filter(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)[0];
  await click(example); await flush();
  await click(tabBtn("my data")); await flush();
  CK("D-0 setup — My Data shows a state selector", !!stateSelect());
  await pick("NY"); const ny = modelLine();
  CK("D-1 New York's line says the model applies it from 65 and the law from 59½", /applied here from 65, although the law allows it from 59½/.test(ny) && !/59½\+/.test(ny), ny.slice(0, 220));
  await pick("PA"); const pa = modelLine();
  CK("D-2 Pennsylvania's line says the model applies it from 60 and is conservative (v5.90, D-24 — was \"at any age … (optimistic)\")", /applied here from 60/.test(pa) && /\(conservative\)/.test(pa), pa.slice(0, 260));
  await pick("GA"); const ga = modelLine();
  CK("D-3 Georgia's line says the 62–64 tier is not modelled", /\$35K at 62–64 is not modelled/.test(ga), ga.slice(0, 220));
  try { await act(async () => { root.unmount(); }); } catch (e) {}
}
// ── F · the Field Manual's state-age paragraph (v6.05 — docs/SCOPE_V605_RI_FIELD_MANUAL.md, found at the ship's §I re-read) ─────────────────
// Through v6.04 it said "One threshold remains deliberately NOT applied: South Carolina's under-65 tier" (Georgia's 62–64 tier, disclosed in its
// note since v5.87, was missing), "Both are stated in their own state notes" (one thing named), and "Thirteen of the nineteen states remain
// unverified" (false since D-18 read every exclusion state's figure at v5.86) — the in-app twin of METHODOLOGY's E-29 (f). A version LIST.
{
  const DOCS = (g.DOCS_HTML ? g.DOCS_HTML() : "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  if (["v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) {
    CK("F-1 [v6.05, extinction] the Field Manual no longer says thirteen of the nineteen states remain unverified", DOCS.length > 0 && !/thirteen of the nineteen states remain unverified/i.test(DOCS));
    CK("F-2 [v6.05] it names both lower tiers the model does not apply — South Carolina's under-65 and Georgia's $35,000 at 62–64",
      /South Carolina's under-65 tier and Georgia's \$35,000 at 62–64/.test(DOCS) && /not modelled/.test(n.GA) && /under-65 tier is not modelled/.test(note("SC")));
    // derived from the notes: every state whose note says the model applies it from 65 although the law starts earlier is named in that sentence
    const early = Object.keys(SR).filter(k => /applied here from 65, although the law allows it from/.test(note(k)));
    const sent = (DOCS.match(/Since v5\.86 every exclusion state's figure[^.]*\./) || [""])[0];
    const unnamed = early.filter(k => !sent.includes(SR[k].name));
    CK(`F-3 [v6.05] every state whose note applies it from 65 although the law starts earlier (${early.join(" ") || "none"}) is named in the Field Manual (missing: ${unnamed.join(" ") || "none"})`,
      early.length >= 1 && sent.length > 0 && unnamed.length === 0, sent.slice(0, 240));
  } else {
    CK("F-1 [KNOWN STALE pre-v6.05] the Field Manual said thirteen of the nineteen states remain unverified", /thirteen of the nineteen states remain unverified/i.test(DOCS));
  }
}
done();
