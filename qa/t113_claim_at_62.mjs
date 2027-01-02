// t113 — A CLAIM AT 62 IS PAID FROM THE FIRST MONTH THE CLAIMANT IS 62 THROUGHOUT (D-78; docs/SCOPE_D78_CLAIM_AT_62.md, DM-1 to DM-3 (a)).
// NEW at v6.50. Both legs; the v6.49 leg pins each defect as `[KNOWN DEFECT 2026-12-18, D-78 — flips at v6.50]`.
//   Run: node t113_claim_at_62.mjs v650   |   node t113_claim_at_62.mjs v649
//
// WHAT WAS WRONG. Every claim date was built as { year: birth year + claim age, month: the birth month } — at every age, whatever the day of the
// month. SSA pays a claim at 62 only for months the claimant is 62 THROUGHOUT (POMS RS 00201.001 §C; for a spouse, RS 00202.010 §B.3; 20 CFR
// 404.311(a); SSR 83-42a): the birth month only for a birthday on the 1st or 2nd, the month after for any other (a December birthday: January
// of the next year). So for most birthdays every projection paid a claim at 62 one month early — and from v6.47 a spousal top-up starting with
// it. From v6.50 one helper, `ssClaimDate`, builds every claim date (the timeline's two, the Social Security tab's at its sliders' ages); the
// timeline carries the claim ages, so no claim age is a claim date's year less the birth year (63 for a December birthday claiming at 62).
// DM-1 (a): the month moves, the benefit the plan holds does not. DM-2 (a): a birthday on the 1st at 63–70 stays in the birth month.
// A date of birth stored without a day is read the later way (the conservative reading, as `_ssDobS` reads it for full retirement age).
//
// SECTIONS. §A the source by AST. §B the timeline's claim dates against an oracle written here from the calendar (an age is attained the day
// before the birthday — 20 CFR 404.102 — and a claim at 62 starts in the first month whose 1st falls on or after that day): every day of every
// month of two birth years, a date without a day, ages 62–70, both spouses. §C twin plans: born on the 2nd and on the 3rd, claiming at 62 —
// Engines B and D pay one month less in the claim year and the same after, Engine C (whole years) the same; a December pair, where the claim
// moves into January and Engine C moves a year; a spousal pair, where the top-up starts a month later and is reduced for 59 months, not 60
// (`tools/spousal_oracle.mjs`). §D the example and every fixture household (none claims at 62) bit-identical to v6.49 in Engines A–D, the
// Monte Carlo's tax schedule, What Breaks' tax and both Monte Carlo engines, and the Social Security, Income and Exit Plan tabs' text (v6.49
// dumped in a child process to a file). §E rendered on a plan claiming at 62: the Social Security tab's claim date, the Income tab's start,
// the Exit Plan's date and age (the December plan reads age 62), Ask AI's claim start. §F the Field Manual and METHODOLOGY.
//
// HARNESS TRAPS (t110's and t111's): each rendered plan is stored and the app mounted afresh; text is read by a tree walk with a space between
// nodes; the prior leg's dump goes through a file. Engine A's P carries `asOfYr` and `...spousalTopUpFields()`. Exits with process.exit.
import { createRequire } from "module";
import { existsSync, readFileSync, writeFileSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { spawnSync } from "child_process";
import { createHash } from "crypto";
import { dirname, join } from "path";
import { fileURLToPath, pathToFileURL } from "url";
import "./env_dom.mjs";
import { spousalOracle, ym as ymAbs } from "./tools/spousal_oracle.mjs";
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(113); Math.random = () => _src();
globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.FileReader = window.FileReader;   // t38's HARNESS TRAP
console.error = () => {}; console.warn = () => {};

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v650";
const DUMP = process.argv[3] === "--dumpdom";
const KNOWN_VERSIONS = ["v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST = ["v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v649";                // §D's prior leg — a constant, so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2026-12-18, D-78 — flips at v6.50]";
const require = createRequire(import.meta.url);
const clone = o => JSON.parse(JSON.stringify(o));
const md5 = o => createHash("md5").update(JSON.stringify(o)).digest("hex");
const normVer = t => t.replace(/v6\.(49|50)\b/g, "v6.xx").replace(/\bv6(49|50)\b/g, "v6xx");
const ON = x => !process.env.T113_SECTIONS || process.env.T113_SECTIONS.split(",").includes(x);   // the negative controls' switch only
const SKIP = x => console.log(`     (§${x}: skipped by T113_SECTIONS — the controls' switch)`);

// ── the oracle: the first month a claim is paid, from the calendar ────────────────────────────────────────────────────────────────────
// 62: 20 CFR 404.102 — an age is attained the day before the birthday; POMS RS 00201.001 §C — the claimant must be 62 throughout the month,
// so the first month whose 1st is on or after the day 62 is attained. A day the plan never stored is read as a day after the 2nd (the model's
// decided, conservative reading). 63–70: the birth month (DM-2 (a) — the model's rule; SSA's earliest month for a birthday on the 1st is the
// month before, which the model does not take).
const claimOracle = (y, m, d, age) => {
  if (age !== 62) return { year: y + age, month: m };
  const dd = d == null ? 28 : d;
  const at = new Date(Date.UTC(y + 62, m - 1, dd)); at.setUTCDate(at.getUTCDate() - 1);
  let fy = at.getUTCFullYear(), fm = at.getUTCMonth() + 1;
  if (at.getUTCDate() !== 1) { fm++; if (fm === 13) { fm = 1; fy++; } }
  return { year: fy, month: fm };
};
const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const pad = n => String(n).padStart(2, "0");

// ── the plans (each from a fresh copy of the example) ────────────────────────────────────────────────────────────────────────────────
// spouse A claiming at 62 at his table's 62 figure ($2,200 on the example), born on `dob`; the example retires in January 2029.
const aAt62 = dob => P => { const Q = clone(P); Q.dobA = dob; Q.incomeSources = { ...Q.incomeSources, ssA: { ...Q.incomeSources.ssA, planned: Q.incomeSources.ssA.tableByAge[62], plannedAge: 62 } }; return Q; };
// spouse B with no benefit of her own, claiming at 62 on `dob`, after spouse A (born 1 January 1964) has filed at 62 in January 2026 —
// so her spousal top-up starts with her own filing (POMS GN 00204.035).
const bTop62 = dob => P => { const Q = aAt62("1964-01-01")(P); Q.dobB = dob; Q.incomeSources.ssB = { tableByAge: {}, planned: 0, plannedAge: 62 }; return Q; };
const PLANS = {
  may2: aAt62("1967-05-02"), may3: aAt62("1967-05-03"), may15: aAt62("1967-05-15"),
  dec2: aAt62("1967-12-02"), dec3: aAt62("1967-12-03"), dec15: aAt62("1967-12-15"),
  topB2: bTop62("1967-05-02"), topB3: bTop62("1967-05-03"), topB15: bTop62("1967-05-15"),
  // spouse B claiming at 62 at her table's 62 figure, born 15 January 1966 (the example's B is born on the 1st, claiming at 63)
  bAt62: P => { const Q = clone(P); Q.dobB = "1966-01-15"; Q.incomeSources = { ...Q.incomeSources, ssB: { ...Q.incomeSources.ssB, planned: Q.incomeSources.ssB.tableByAge[62], plannedAge: 62 } }; return Q; },
};

// ── the rendered app (t111's mount: every plan stored, then a fresh mount) ───────────────────────────────────────────────────────────
const PREFIX = "dc:";
window.confirm = () => true;
window.storage = {
  async get(key) { const v = window.localStorage.getItem(PREFIX + key); if (v === null) throw new Error("key not found: " + key); return { key, value: v }; },
  async set(key, value) { window.localStorage.setItem(PREFIX + key, value); return { key, value }; },
  async delete(key) { window.localStorage.removeItem(PREFIX + key); return { key, deleted: true }; },
  async list(prefix = "") { const keys = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i);
    if (k.startsWith(PREFIX) && k.slice(PREFIX.length).startsWith(prefix)) keys.push(k.slice(PREFIX.length)); } return { keys }; },
};
const mountApp = async ver => {
  require(`./dom_${ver}.cjs`);
  const React = require("react");
  const DG = window.__g, K = DG.STORAGE_KEYS();
  const body = () => window.document.body;
  let root = null, act, el;
  const flush = async (ms = 40) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(); return true; };
  const btn = re => [...body().querySelectorAll("button")].find(b => re.test(b.textContent || ""));
  const tabBtn = name => [...body().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === name);
  const textOf = node => { const w = window.document.createTreeWalker(node, window.NodeFilter.SHOW_TEXT); let out = "";
    while (w.nextNode()) { const p = w.currentNode.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; out += " " + w.currentNode.nodeValue; }
    return out.replace(/\s+/g, " "); };
  const text = () => textOf(body());
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} } if (el) el.remove(); root = null; };
  const render = async () => { await unmount(); el = window.document.createElement("div"); body().appendChild(el); let DangerClose; ({ root, act, DangerClose } = window.__mount(el));
    try { await act(async () => { root.render(React.createElement(DangerClose)); }); } catch (e) {} for (let i = 0; i < 4; i++) await flush(); };
  const put = (k, v) => window.localStorage.setItem(PREFIX + K[k], JSON.stringify(v));
  const settle = async () => { let t0 = text(); for (let i = 0; i < 20; i++) { await flush(100); const t1 = text(); if (t1 === t0) break; t0 = t1; } return t0; };
  window.localStorage.clear(); await render();
  await click([...body().querySelectorAll("button, [role=button], div")].filter(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)[0]);
  for (let i = 0; i < 3; i++) await flush();
  const DP0 = clone(DG.PORTFOLIO()), DX0 = clone(DG.EXPENSES());
  const cards = () => [...body().querySelectorAll(".card")].map(textOf).join(" | ");
  // Ask AI's EXACTLY WHAT'S SENT panel (t103's reader)
  const pre = () => { const d = [...body().querySelectorAll("details")].find(x => /EXACTLY WHAT/.test(x.textContent || "")); const p = d && d.querySelector("pre"); return p && /LIVE PORTFOLIO CONTEXT/.test(p.textContent || "") ? p.textContent : null; };
  const visit = async (P, tabs) => { await unmount(); window.localStorage.clear(); put("portfolio", P); put("expenses", DX0); _src = mulberry(113); await render();
    if (btn(/SHOW ALL TABS/)) await click(btn(/SHOW ALL TABS/));
    const out = {}; for (const t of tabs) { _src = mulberry(113); const b = tabBtn(t); if (!b) { out[t] = "(no tab)"; continue; } await click(b); await flush(150);
      if (t === "ask ai") { for (let i = 0; i < 300 && !pre(); i++) await flush(400); out[t] = pre() || "(no panel)"; continue; }
      await settle(); out[t] = cards(); }
    return out; };
  return { DG, DP0, DX0, visit, unmount };
};
const D_TABS = ["ss", "income", "exit plan"];
if (DUMP) {
  const { HOUSEHOLDS } = await import(pathToFileURL(join(HERE, "tools", "fixture", "households.mjs")).href);
  const app = await mountApp(VER), out = {};
  const plans = [["example", P => clone(P)], ...Object.keys(HOUSEHOLDS).map(n => [`fixture ${n}`, P => { const Q = clone(P); HOUSEHOLDS[n].apply(Q); return Q; }]),
    ["may15", PLANS.may15], ["dec15", PLANS.dec15]];
  for (const [nm, f] of plans) out[nm] = await app.visit(f(app.DP0), D_TABS);
  await app.unmount();
  writeFileSync(process.argv[4], JSON.stringify(out));   // a file, not stdout (t109's truncated pipe)
  process.exit(0);
}

const M = await import(pathToFileURL(join(HERE, `app_${VER}.mjs`)).href);
const g = M.__g, E = M.__engines, TT = M.__test;
const SRC = readFileSync(join(HERE, "..", `${VER}.jsx`), "utf8");
const { Parser } = require("acorn"); const jsx = require("acorn-jsx");
const AST = Parser.extend(jsx()).parse(SRC, { ecmaVersion: 2022, sourceType: "module", locations: true, ranges: true });
const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc" || k === "range") continue; const v = n[k];
  if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
const all = (root, pred, out = [], anc = []) => { if (pred(root, anc)) out.push({ n: root, anc: [...anc] }); anc.push(root); for (const c of kids(root)) all(c, pred, out, anc); anc.pop(); return out; };
const topOf = anc => { for (const a of anc) { if (a.type === "FunctionDeclaration" && a.id) return a.id.name;
  if (a.type === "VariableDeclaration" && a.declarations[0] && a.declarations[0].id.type === "Identifier") return a.declarations[0].id.name; } return "<top>"; };
const SRCOF = n => SRC.slice(n.range[0], n.range[1]);
const topDecl = name => AST.body.flatMap(s => s.type === "VariableDeclaration" ? s.declarations : []).find(d => d.id && d.id.name === name);
const fnDecl = name => AST.body.find(s => s.type === "FunctionDeclaration" && s.id && s.id.name === name);
const DOCS = (() => { const d = topDecl("DOCS_HTML"); const n = d && d.init; return n && n.type === "TemplateLiteral" ? n.quasis.map(q => q.value.cooked).join("") : n && n.type === "Literal" ? n.value : ""; })();
const METH = existsSync(join(HERE, "..", "METHODOLOGY.md")) ? readFileSync(join(HERE, "..", "METHODOLOGY.md"), "utf8") : "";

let pass = 0, fail = 0, finished = false;
const T = (n, ok, d = "") => { if (ok) { pass++; if (process.env.T113_VERBOSE) console.log(`  ✓ ${n}`); } else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 500) : ""}`); } };
process.on("exit", () => { if (!finished) { console.log(`t113 SUITE (${VER}): ${pass} passed, ${fail + 1} failed (DIED before the end)`); process.exitCode = 1; } });
console.log(`t113 — A CLAIM AT 62 FROM THE FIRST MONTH THE CLAIMANT IS 62 THROUGHOUT (${VER})`);

// ── §A · the source, by AST ──────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  A — the source");
if (!ON("A")) SKIP("A"); else {
  const helper = fnDecl("ssClaimDate");
  // a claim age as a year difference: <x>.ssA_date.year − <y>.dobA.year (or B)
  const yearDiff = all(AST, n => n.type === "BinaryExpression" && n.operator === "-" && /ss[AB]_date\.year$/.test(SRCOF(n.left)) && /dob[AB]\??\.year$/.test(SRCOF(n.right)));
  // a claim built from a birth year and a claim age: <birth year> + <claim age>, where the birth year is a `.year` of a date of birth (or the
  // SS tab's `_dobAYear`/`_dobBYear`) and the age a name that holds a claim age
  const isBY = n => (n.type === "MemberExpression" && !n.computed && n.property.name === "year" && /dob[AB]?\??$|dob[AB]?\)$/.test(SRCOF(n.object))) || (n.type === "Identifier" && /^_dob[AB]Year$/.test(n.name));
  const isAge = n => (n.type === "Identifier" && /^(age|ageA|ageB|ss[AB]_age|spouse[AB]ClaimAge|plannedAge[AB]?|claimAge[AB]?)$/.test(n.name));
  const built = all(AST, n => n.type === "BinaryExpression" && n.operator === "+" && isBY(n.left) && isAge(n.right)).map(r => topOf(r.anc));
  if (POST) {
    T("A-1 `ssClaimDate` is a module-level function: one test for a claim at 62 and one day rule (a stored day of 2 or less keeps the birth month)",
      !!helper && /age === 62/.test(SRCOF(helper)) && /dob\.day <= 2/.test(SRCOF(helper)));
    const dayRules = all(AST, n => n.type === "BinaryExpression" && n.operator === "<=" && n.right.type === "Literal" && n.right.value === 2 && /\.day$/.test(SRCOF(n.left))).map(r => topOf(r.anc));
    T(`A-2 the day rule appears once in the source, in \`ssClaimDate\` (got ${dayRules.join(", ") || "none"})`, dayRules.length === 1 && dayRules[0] === "ssClaimDate");
    const tlFn = fnDecl("buildPlanTimeline");
    const decl = nm => all(tlFn, n => n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.id.name === nm)[0];
    const viaHelper = nm => { const d = decl(nm); return !!d && d.n.init && d.n.init.type === "CallExpression" && d.n.init.callee.name === "ssClaimDate"; };
    T("A-3 the timeline builds both claim dates with `ssClaimDate`", viaHelper("ssA_date") && viaHelper("ssB_date"));
    const calls = all(AST, n => n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === "ssClaimDate").map(r => topOf(r.anc));
    const per = h => calls.filter(w => w === h).length;
    const C675 = ["v675", "v676"].includes(VER) ? 2 : 0;   // v6.75 (D-110): the claiming grid dates both claims at each cell's ages, for what would be held back for work
    T(`A-4 \`ssClaimDate\` is called by the timeline (2), the Social Security tab (its claim dates at the sliders' ages, 2, and spouse B's breakeven, 1${C675 ? "; from v6.75 its claiming grid, 2" : ""}) and \`spousalTopUpAtAges\` (2) — nothing else builds a claim date (got ${calls.join(", ")})`,
      calls.length === 7 + C675 && per("buildPlanTimeline") === 2 && per("DangerCloseMain") === 3 + C675 && per("spousalTopUpAtAges") === 2);
    T(`A-5 EXTINCTION: no claim date or claim month is built from a birth year plus a claim age outside \`ssClaimDate\` (got ${built.join(", ") || "none"})`,
      built.length > 0 && built.every(w => w === "ssClaimDate"));
    T(`A-6 EXTINCTION: no claim age is a claim date's year less the birth year (got ${yearDiff.length}: ${yearDiff.map(r => `L${r.n.loc.start.line}`).join(", ")})`, yearDiff.length === 0);
    const tlRet = tlFn.body.body.filter(st => st.type === "ReturnStatement").pop();
    const keys = tlRet && tlRet.argument && tlRet.argument.type === "ObjectExpression" ? tlRet.argument.properties.map(pp => pp.key && pp.key.name) : [];
    T(`A-7 the timeline returns the plan's claim ages (\`ssA_age\`, \`ssB_age\`) beside the claim dates`, ["ssA_age", "ssB_age", "ssA_date", "ssB_date"].every(k => keys.includes(k)));
  } else {
    T(`A-1 ${KD}: there is no claim-date helper, and five sites take a claim age as a claim date's year less the birth year (got ${yearDiff.length})`, !helper && yearDiff.length === 5);
    T(`A-2 ${KD}: claim dates and months are built from the birth month at ${built.length} sites outside any helper`, built.length >= 6 && !built.includes("ssClaimDate"));
  }
}

// ── §B · the timeline's claim dates against the oracle ───────────────────────────────────────────────────────────────────────────────
console.log("  B — the claim dates");
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
if (!ON("B")) SKIP("B"); else {
  let n = 0, wrong = 0, moved = 0; const bad = [];
  for (const who of ["A", "B"]) for (const y of [1964, 1966]) for (let m = 1; m <= 12; m++) for (const d of [null, ...Array.from({ length: daysIn(y, m) }, (_, i) => i + 1)])
    for (let age = 62; age <= 70; age++) {
      const Q = clone(P0); const k = who === "A" ? "dobA" : "dobB", s = who === "A" ? "ssA" : "ssB";
      Q[k] = d == null ? `${y}-${pad(m)}` : `${y}-${pad(m)}-${pad(d)}`; Q.incomeSources = { ...Q.incomeSources, [s]: { ...Q.incomeSources[s], plannedAge: age } };
      g.setPortfolio(Q); const tl = g.buildPlanTimeline(); const got = tl[who === "A" ? "ssA_date" : "ssB_date"], want = claimOracle(y, m, d, age);
      n++; const same = got.year === want.year && got.month === want.month; if (!same) { wrong++; if (bad.length < 5) bad.push(`${who} ${Q[k]} @${age}: ${got.month}/${got.year} vs ${want.month}/${want.year}`); }
      if (want.year !== y + age || want.month !== m) moved++;
    }
  g.setPortfolio(clone(P0));
  if (POST) T(`B-1 every claim date equals the calendar's: two birth years, every day of every month and a date without a day, ages 62–70, both spouses (${n.toLocaleString()} cases, ${moved.toLocaleString()} of them after the birth month)`, wrong === 0, bad.join(" | "));
  else T(`B-1 ${KD}: every claim date is in the birth month, so the ${moved.toLocaleString()} claims at 62 on a later day (of ${n.toLocaleString()}) are paid a month early`, wrong === moved && moved > 0, bad.join(" | "));
  // the four hand cases the scope names (§0.1), read off the timeline
  const at = (dob, age = 62) => { const Q = clone(P0); Q.dobA = dob; Q.incomeSources = { ...Q.incomeSources, ssA: { ...Q.incomeSources.ssA, plannedAge: age } }; g.setPortfolio(Q);
    const d = g.buildPlanTimeline().ssA_date; return `${d.month}/${d.year}`; };
  const H = { d1: at("1965-03-01"), d2: at("1965-03-02"), d3: at("1965-03-03"), dec: at("1965-12-20"), noDay: at("1965-06"), d1at63: at("1965-03-01", 63), d3at63: at("1965-03-03", 63), d3at70: at("1965-03-03", 70) };
  g.setPortfolio(clone(P0));
  if (POST) T(`B-2 hand cases: born 1 and 2 March 1965 → March 2027; the 3rd → April 2027; 20 December → January 2028; June 1965 with no day → July 2027; the 1st and the 3rd at 63 → March 2028 (DM-2 (a)), the 3rd at 70 → March 2035 (got ${JSON.stringify(H)})`,
    H.d1 === "3/2027" && H.d2 === "3/2027" && H.d3 === "4/2027" && H.dec === "1/2028" && H.noDay === "7/2027" && H.d1at63 === "3/2028" && H.d3at63 === "3/2028" && H.d3at70 === "3/2035");
  else T(`B-2 ${KD}: the 3rd, 20 December and a June date with no day all claim in the birth month (got ${JSON.stringify(H)})`, H.d3 === "3/2027" && H.dec === "12/2027" && H.noDay === "6/2027");
  if (POST) { const Q = clone(P0); Q.dobA = "1967-12-15"; Q.incomeSources = { ...Q.incomeSources, ssA: { ...Q.incomeSources.ssA, plannedAge: 62 } }; g.setPortfolio(Q); const tl = g.buildPlanTimeline(); g.setPortfolio(clone(P0));
    T(`B-3 the timeline carries the plan's claim age: 62 for a December birthday whose claim falls in January of the next year (got ${tl.ssA_age}, ${tl.ssA_date.month}/${tl.ssA_date.year})`, tl.ssA_age === 62 && tl.ssA_date.year === 2030 && tl.ssA_date.month === 1); }
}

// ── the engines, on the loaded plan (t111's runAll) ──────────────────────────────────────────────────────────────────────────────────
const runAll = (G, Eng, roth, pre, R) => {
  const tl = G.PLAN_TIMELINE(), Pl = G.PORTFOLIO(), rsb = G.retireStartBalances(R);
  const ser = G.withdrawalPlanSeries({ retireYear: R, rothAmount: roth, scenarioPreset: pre });
  const B = Eng.computeTaxPlan({ retireYear: R, rothAmount: roth, qcdAnnual: 0, taxYield: 2.0, ...ser }).rows;
  const C = Eng.computeIrmaaPlan({ retireYear: R, rothAmount: roth, qcdAnnual: 0, taxYield: 2.0, ...ser }).rows;
  const w = G.computeWithdrawalPlan({ retireYear: R, rothAmount: roth, scenarioPreset: pre });
  const PO = { single: !!tl.single, asOfYr: tl.asOfYear, retireYr: R,
    horizonYr: Math.max(tl.dobA.year + tl.lifeExpA, tl.single ? 0 : tl.dobB.year + tl.lifeExpB), ladderEnd: tl.rothLadderEnd, dobAYr: tl.dobA.year, dobBYr: tl.dobB ? tl.dobB.year : tl.dobA.year,
    deathYr1: tl.single ? Infinity : Math.min(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB),
    ssA: G.getSSA(), ssB: tl.single ? 0 : G.getSSB(), ...(G.spousalTopUpFields ? G.spousalTopUpFields() : {}),
    ssAYr: tl.ssA_date.year, ssAMo: tl.ssA_date.month, ssBYr: tl.ssB_date.year, ssBMo: tl.ssB_date.month,
    pen: G.getPension(), penOwner: G.getPensionOwner(), stateRate: tl.stateTaxRate || 0, stateCode: Pl.stateCode || null,
    convTaxFunding: "taxable", taxableGainFrac: 0, acaPremium: (Pl.acaBridge || {}).premium || 0, acaSize: (Pl.acaBridge || {}).size || 0,
    ...rsb, laterB: G.laterBContribSeries ? G.laterBContribSeries(R) : undefined, ladderEndA: tl.rothLadderEndA, ladderEndB: tl.rothLadderEndB,
    survivor: tl.single ? "A" : ((tl.dobA.year + tl.lifeExpA) >= (tl.dobB.year + tl.lifeExpB) ? "A" : "B"),
    taxableInit: G.taxableInitAll(), workMagi: G.workMagi(), taxYieldPct: 2.0, currentConv: 0, ordDrawByYr: ser.ordDrawByYr };
  const A = G.runRothStrategies(PO, [{ key: "f", label: "x", policy: { kind: "fixed", amount: roth } }, { key: "b", label: "x", policy: { kind: "fillBracket", rate: 22 } }]);
  const hz = PO.horizonYr;
  _src = mulberry(7); const mc6 = G.runMonteCarlo(R, 300, {});
  const mc30 = G.runExtendedMC(R, 30, 300, { rng: mulberry(7) });
  return { rows: { B, C, D: w.schedule }, h: { A: md5(A), B: md5(B), C: md5(C), D: md5(w.schedule), S: md5(G.mcIncomeTaxSchedule(R, { rothAmount: roth, scenarioPreset: pre })),
    WB: md5(G.whatBreaksAnnualTax(R, hz, { rothAmount: roth, qcdAnnual: 0, taxYield: 2.0, scenarioPreset: pre })), MC6: md5(mc6), MC30: md5(mc30) } };
};
const loadIn = (G, P, X) => { G.applyLoadedData({ portfolio: clone(P), expenses: clone(X) }); G.applyScenarioProbs(G.PROB_PRESETS().base.probs); return G.PLAN_TIMELINE(); };
const yrOf = (rows, y) => rows.find(r => r.yr === y);

// ── §C · twin plans ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  C — the twin plans");
if (!ON("C")) SKIP("C"); else {
  const run = nm => { const tl = loadIn(g, PLANS[nm](P0), X0); return { tl, r: runAll(g, { ...E, ...TT }, 70000, "base", tl.targetRetireYear) }; };
  const m2 = run("may2"), m3 = run("may3");
  const ssYr = (x, eng, y, f = "ssA_y") => { const r = yrOf(x.r.rows[eng], y); return r ? r[f] : null; };
  // Engine C takes Engine D's draws through the bridge, so the pair's draws differ; fed one plan's draws, it shows its own reading of the claim
  const cFed = (nm, from) => { loadIn(g, PLANS[from](P0), X0); const ser = g.withdrawalPlanSeries({ retireYear: 2029, rothAmount: 70000, scenarioPreset: "base" });
    loadIn(g, PLANS[nm](P0), X0); return E.computeIrmaaPlan({ retireYear: 2029, rothAmount: 70000, qcdAnnual: 0, taxYield: 2.0, ...ser }).rows; };
  if (POST) {
    // born 2 May 1967: 62 throughout May 2029, paid May–December (8 months); born the 3rd: June–December (7 months)
    const okBD = ["B", "D"].every(e => { const a = ssYr(m2, e, 2029), b = ssYr(m3, e, 2029); return a > 0 && Math.abs(b - a * 7 / 8) < 0.01; });
    const after = ["B", "D"].every(e => [2030, 2031, 2035].every(y => ssYr(m2, e, y) === ssYr(m3, e, y) && ssYr(m2, e, y) > 0));
    T(`C-1 born on the 3rd, Engines B and D pay spouse A's 2029 Social Security for seven months where the 2nd pays eight (B ${Math.round(ssYr(m2, "B", 2029))} → ${Math.round(ssYr(m3, "B", 2029))}; D ${Math.round(ssYr(m2, "D", 2029))} → ${Math.round(ssYr(m3, "D", 2029))})`, okBD);
    T("C-2 and the same from 2030 on (2030, 2031, 2035)", after);
    T(`C-3 Engine C reads whole years — fed the same draws, identical on the pair (and Engine A, the Monte Carlo's schedule and both Monte Carlo engines, which read the month, are not: ${["A", "S", "MC6", "MC30"].filter(k => m2.r.h[k] !== m3.r.h[k]).join(", ")})`,
      md5(cFed("may2", "may2")) === md5(cFed("may3", "may2")) && ["A", "S", "MC6", "MC30"].every(k => m2.r.h[k] !== m3.r.h[k]));
    T(`C-4 the claim dates: May 2029 and June 2029 (got ${m2.tl.ssA_date.month}/${m2.tl.ssA_date.year}, ${m3.tl.ssA_date.month}/${m3.tl.ssA_date.year})`,
      m2.tl.ssA_date.year === 2029 && m2.tl.ssA_date.month === 5 && m3.tl.ssA_date.year === 2029 && m3.tl.ssA_date.month === 6);
    // December: born 2 December 1967 → December 2029 (one month in 2029); the 3rd → January 2030
    const d2 = run("dec2"), d3 = run("dec3");
    T(`C-5 December: born the 3rd, the claim is January 2030 and Engines B and D pay nothing in 2029 where the 2nd pays one month (B ${Math.round(ssYr(d2, "B", 2029))} → ${ssYr(d3, "B", 2029)}; D ${Math.round(ssYr(d2, "D", 2029))} → ${ssYr(d3, "D", 2029)})`,
      d3.tl.ssA_date.year === 2030 && d3.tl.ssA_date.month === 1 && ["B", "D"].every(e => ssYr(d2, e, 2029) > 0 && ssYr(d3, e, 2029) === 0));
    const c2 = cFed("dec2", "dec2"), c3 = cFed("dec3", "dec2"), cy = (rows, y) => { const r = yrOf(rows, y); return r ? Math.round(r.magi) : null; };
    T(`C-6 December: fed the same draws, Engine C moves a year — 2029's MAGI falls (no Social Security that year) and 2030's on agree (2029 ${cy(c2, 2029)} → ${cy(c3, 2029)}; 2030 ${cy(c2, 2030)} → ${cy(c3, 2030)})`,
      cy(c3, 2029) < cy(c2, 2029) && [2030, 2031, 2035].every(y => md5(yrOf(c2, y)) === md5(yrOf(c3, y))));
    T(`C-7 December: the timeline still carries a claim age of 62 (got ${d3.tl.ssA_age})`, d3.tl.ssA_age === 62);
    // the spousal pair: spouse B with no benefit of her own, claiming at 62 after A has filed
    const tB = nm => { loadIn(g, PLANS[nm](P0), X0); return g.spousalTopUp("B"); };
    const t2 = tB("topB2"), t3 = tB("topB3");
    loadIn(g, PLANS.topB2(P0), X0); const piaA = g.PORTFOLIO().incomeSources.ssA.tableByAge[67];
    const oc = (dobDay, cm) => spousalOracle({ piaW: piaA, piaS: 0, ownS: 0, dobS: { year: 1967, month: 5, day: dobDay }, ymS: ymAbs(2029, cm), ymW: ymAbs(2026, 1) });
    const o2 = oc(2, 5), o3 = oc(3, 6);
    T(`C-8 the spousal top-up starts with B's claim: May 2029 born the 2nd ($${t2.monthly}, 60 months early — 32.5% of A's $${piaA}), June 2029 born the 3rd ($${t3.monthly}, 59 months — SSA's oracle $${o3.monthly})`,
      t2.monthly === o2.monthly && t2.date && t2.date.year === 2029 && t2.date.month === 5 && t3.monthly === o3.monthly && t3.date && t3.date.year === 2029 && t3.date.month === 6 && t3.monthly > t2.monthly);
  } else {
    T(`C-1 ${KD}: born on the 2nd or the 3rd, every engine reads the same — both claim in May 2029 (${Object.keys(m2.r.h).filter(k => m2.r.h[k] !== m3.r.h[k]).join(", ") || "no difference"})`,
      Object.keys(m2.r.h).every(k => m2.r.h[k] === m3.r.h[k]) && m3.tl.ssA_date.month === 5);
  }
  loadIn(g, P0, X0);
}

// ── §D · the example and every fixture against v6.49 ────────────────────────────────────────────────────────────────────────────────
console.log("  D — v6.49 where no one claims at 62");
let app = null;
if (!ON("D")) SKIP("D"); else if (POST && existsSync(join(HERE, `app_${C_PRIOR}.mjs`))) {
  const { HOUSEHOLDS } = await import(pathToFileURL(join(HERE, "tools", "fixture", "households.mjs")).href);
  const PM = await import(pathToFileURL(join(HERE, `app_${C_PRIOR}.mjs`)).href);
  const pg = PM.__g, pE = { ...PM.__engines, ...PM.__test };
  const plans = [["example", clone(P0)], ...Object.keys(HOUSEHOLDS).map(n => { const Q = clone(P0); HOUSEHOLDS[n].apply(Q); return [`fixture ${n}`, Q]; })];
  const moved = [], at62 = [];
  for (const [nm, P] of plans) {
    const tl = loadIn(g, P, X0), ptl = loadIn(pg, P, X0);
    if ([tl.ssA_age, tl.single ? null : tl.ssB_age].includes(62)) at62.push(nm);
    if (JSON.stringify([tl.ssA_date, tl.ssB_date]) !== JSON.stringify([ptl.ssA_date, ptl.ssB_date])) moved.push(`${nm} dates`);
    for (const roth of [0, 70000]) { const a = runAll(g, { ...E, ...TT }, roth, "base", tl.targetRetireYear).h, b = runAll(pg, pE, roth, "base", tl.targetRetireYear).h;
      for (const e of Object.keys(a)) if (a[e] !== b[e]) moved.push(`${nm} ${e}@${roth}`); }
  }
  T(`D-1 no one claims at 62 on the example or any fixture household (${plans.length} plans) — the boundary this release crosses`, at62.length === 0, at62.join(", "));
  T(`D-2 their claim dates, Engines A–D, the Monte Carlo's tax schedule, What Breaks' tax and both Monte Carlo engines are bit-identical to v6.49 on all ${plans.length} plans, at $0 and $70,000`,
    moved.length === 0, moved.slice(0, 6).join(" | "));
  // rendered: the v6.49 leg dumped in a child process, to a file
  if (existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) {
    const f = join(tmpdir(), `t113_${process.pid}.json`);
    const r = spawnSync(process.execPath, [join(HERE, "t113_claim_at_62.mjs"), C_PRIOR, "--dumpdom", f], { cwd: HERE, encoding: "utf8", timeout: 3000000, maxBuffer: 1 << 26 });
    const prior = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f);
    if (!prior) T(`D-3 the v6.49 dump ran (rc ${r.status})`, false, (r.stderr || "").slice(-300));
    else {
      app = await mountApp(VER);
      const diffs = [];
      for (const [nm, P] of plans) { const cur = await app.visit(P, D_TABS);
        for (const t of D_TABS) { const a = normVer(cur[t]), b = normVer(prior[nm][t]); if (a !== b || a.length < 300) { let i = 0; while (i < a.length && a[i] === b[i]) i++;
          diffs.push(`${nm}/${t} @${i}: …${a.slice(Math.max(0, i - 50), i + 50)}… vs …${b.slice(Math.max(0, i - 50), i + 50)}…`); } } }
      T(`D-3 the Social Security, Income and Exit Plan tabs read the same text as v6.49's on all ${plans.length} plans`, diffs.length === 0, diffs.slice(0, 3).join(" ‖ "));
      globalThis.__t113prior = prior;
    }
  } else console.log(`     (§D rendered: no dom_${C_PRIOR}.cjs in this run folder — skipped)`);
} else console.log(`     (§D: ${POST ? `no app_${C_PRIOR}.mjs in this run folder — skipped` : "the v6.49 leg has nothing to compare with — skipped"})`);

// ── §E · rendered, on plans claiming at 62 ───────────────────────────────────────────────────────────────────────────────────────────
console.log("  E — rendered");
if (!ON("E")) SKIP("E"); else if (POST) {
  if (!app) app = await mountApp(VER);
  const nA = (app.DP0.nameA || "Spouse A").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), ageA = a => new RegExp(`SS · ${nA} \\(age ${a}\\)`);
  const may = await app.visit(PLANS.may15(app.DP0), ["ss", "income", "exit plan", "ask ai"]);
  const dec = await app.visit(PLANS.dec15(app.DP0), ["ss", "income", "exit plan"]);
  const bv = await app.visit(PLANS.bAt62(app.DP0), ["ss"]), tv = await app.visit(PLANS.topB15(app.DP0), ["ss"]);
  T("E-1 the Social Security tab's claiming table dates spouse A's claim at 62 June 2029 (born 15 May 1967), not May, and its extra-draw period runs to May 2029",
    / 62 Jun 2029 70 %/.test(may.ss) && !/ 62 May 2029 /.test(may.ss) && /Jan 2029 to May 2029/.test(may.ss), (may.ss.match(/.{20} 62 (May|Jun) 2029.{20}/) || [""])[0]);
  // the claim at 62 collects 59 months before 67 and 155 to 75: $2,310 × 155 = $358,050; the breakeven's forgone months 59 (60 through v6.49)
  T("E-1b the tab's cumulative figure counts from the claim's month — $358K to 75 at 62 ($2,310 × 155 months; $360K through v6.49) — and the breakeven forgoes 59 months",
    / 62 Jun 2029 70 % \$ 2,310 \$ 28 K \$ 358 K /.test(may.ss) && /\$ ?2,310 ?\/mo × 59 months/.test(may.ss), `${(may.ss.match(/ 62 Jun 2029 70 %.{30}/) || [""])[0]} | ${(may.ss.match(/\/mo × \d+ months/) || [""])[0]}`);
  T("E-2 the Income tab starts spouse A's Social Security in June 2029 at planned age 62", /Jun 2029 \(planned age 62\)/.test(may.income), (may.income.match(/.{60}planned age 62.{10}/) || [""])[0]);
  T("E-3 the Exit Plan names the claim at age 62 and dates it June 2029", ageA(62).test(may["exit plan"]) && /Jun 2029/.test(may["exit plan"]) && !/May 2029/.test(may["exit plan"]),
    (may["exit plan"].match(/.{40}\(age 6\d\).{60}/) || [""])[0]);
  T("E-4 Ask AI is told the claim starts in June 2029", /SS \$2,200 \(Jun 2029\)/.test(may["ask ai"]), (may["ask ai"].match(/.{60}\((May|Jun) 2029\).{10}/) || [may["ask ai"].slice(0, 120)])[0]);
  T("E-5 December (born 15 December 1967): the Exit Plan reads age 62, not 63, and January 2030", ageA(62).test(dec["exit plan"]) && !ageA(63).test(dec["exit plan"]) && /Jan 2030/.test(dec["exit plan"]),
    (dec["exit plan"].match(/.{40}\(age 6\d\).{60}/) || [""])[0]);
  T("E-6 December: the Income tab starts it in January 2030 at planned age 62, and the Social Security tab's table dates the claim at 62 January 2030",
    /Jan 2030 \(planned age 62\)/.test(dec.income) && / 62 Jan 2030 70 %/.test(dec.ss) && !/ 62 Dec 2029 /.test(dec.ss));
  T("E-8 spouse B at 62, born 15 January 1966: her claiming table dates the claim February 2028, and her breakeven forgoes 59 months",
    /AGE 62 \$ ?1,260 Feb 2028/.test(bv.ss) && !/AGE 62 \$ ?1,260 Jan 2028/.test(bv.ss) && /\$ ?1,260 ?\/mo × 59 months/.test(bv.ss),
    `${(bv.ss.match(/AGE 62 \$ ?[\d,]+ \w+ \d{4}/) || [""])[0]} | ${(bv.ss.match(/\/mo × \d+ months/g) || []).join(", ")}`);
  T("E-9 the tab's spousal top-up for spouse B at 62 (no benefit of her own, born 15 May 1967) is $1,079 from June 2029 — a month later, and reduced for 59 months",
    /\+ \$ ?1,079 ?\/mo spousal benefit on .{1,40}from Jun 2029/.test(tv.ss), (tv.ss.match(/\+ \$ ?[\d,]+ ?\/mo spousal benefit on .{1,60}/) || [""])[0]);
  const pr = globalThis.__t113prior;
  if (pr) T("E-7 on v6.49 the same plans read May 2029 and December 2029 — the month this release moves",
    /May 2029 \(planned age 62\)/.test(pr.may15.income) && /Dec 2029 \(planned age 62\)/.test(pr.dec15.income) && /SS · [^(]*\(age 62\) Dec 2029/.test(pr.dec15["exit plan"]),
    `${(pr.may15.income.match(/.{20}planned age 62/) || [""])[0]} | ${(pr.dec15["exit plan"].match(/.{30}\(age 6\d\).{10}/) || [""])[0]}`);
} else console.log("     (§E: the v6.49 leg — the month it pays is pinned by §B and §C)");

// ── §F · the copy ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  F — the copy");
if (!ON("F")) SKIP("F"); else {
  const fm = DOCS.indexOf("<strong>A claim at 62 (from v6.50).</strong>");
  if (POST) {
    const para = fm < 0 ? "" : DOCS.slice(fm, DOCS.indexOf("</p>", fm));
    T("F-1 the Field Manual's Social Security entry states the rule: 62 throughout the month, the 1st or 2nd in the birth month, anyone else the month after, December into January, a date with no day read the later way, the benefit unchanged (0.42%), the top-up reduced for 59 months, the whole-year readers moving only into January",
      fm > 0 && /62 throughout/.test(para) && /1st or 2nd/.test(para) && /month after/.test(para) && /January of the next year/.test(para) && /without a day/.test(para) && /0\.42%/.test(para) && /Every other claim age is paid from the birth month/.test(para)
      && /reduced for 59 months/.test(para) && /move only when the claim crosses into January/.test(para));
    const notes = [...DOCS.matchAll(/<li><strong>[^<]*\((v\d\.\d\d)\)\.?<\/strong>/g)].map(m => m[1]);
    const n650 = DOCS.indexOf("<li><strong>A claim at 62 (v6.50).</strong>"), li = n650 < 0 ? "" : DOCS.slice(n650, DOCS.indexOf("</li>", n650));
    // v6.51: a later release's note goes above it — the v6.50 note is first among the notes of v6.50 and earlier.
    const at650 = notes.indexOf("v6.50");
    T(`F-2 §13's v6.50 note is its first release note (or follows only later releases' notes) and names the sources and the example unchanged (first: ${notes[0]})`,
      at650 >= 0 && notes.slice(0, at650).every(v => v > "v6.50") && /POMS RS 00201\.001/.test(li) && /RS 00202\.010/.test(li) && /neither does the example/.test(li));
    if (METH) { const i = METH.indexOf("## A claim at 62 (v6.50)"), sec = i < 0 ? "" : METH.slice(i, METH.indexOf("\n## ", i + 5));
      T("F-3 METHODOLOGY has the rule, its sources, the decisions and the measurement", i > 0 && /RS 00201\.001/.test(sec) && /404\.311/.test(sec) && /DM-1/.test(sec) && /DM-2/.test(sec) && /Measured/.test(sec)); }
  } else T(`F-1 ${KD}: the Field Manual does not state the rule`, fm < 0);
}

if (app) await app.unmount();
finished = true;
console.log(`\nt113 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
