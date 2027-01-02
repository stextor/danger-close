// t126 — v6.63: the first change made on My Data is kept (D-95). docs/SCOPE_D95_FIRST_EDIT.md.
//   §A  the source, by parser. EXTINCTION: nothing in the app handles an event in the capture phase; My Data marks itself changed in one place, from
//       onChange; nothing inside stops an edit reaching it; and nothing else in the program differs from v6.62's
//   §B  the rendered tab, edited by script: every kind of edit still marks the form, asks before leaving and keeps a draft; a save clears it
//   §P  the first edit in every box, from the keyboard, in Chromium on the built page (tools/mydata_first_edit.py). It FAILS without a browser, as t45 does
//   §D  the documents
// D-95 is invisible to §B: an event made by a script does not let the page redraw between its two halves, and a real key press does. The v6.62 leg pins
// its cause in §A; its page is not in the folder. usage: node t126_mydata_first_edit.mjs v663
import { existsSync, readFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "662";           // the prior build — spelled so the registrar cannot widen it
const D97 = ["v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);    // v6.64 (D-97): the buttons mark the form too, through the same `mark` — an array, so the next registration widens it
const KD = "[KNOWN DEFECT 2026-12-26, D-95 — flips at v6.63]";
const ON = x => !process.env.T126_SECTIONS || process.env.T126_SECTIONS.split(",").includes(x);   // the negative controls' switches only: which sections, and
const EVERY = process.env.T126_EVERY || "1";                                                       // …to edit only each Nth box
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o));
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(126); Math.random = () => _src();   // before the app loads
const M = await import(`./app_${VER}.mjs`), g = { ...M.__test, ...M.__g, ...M.__engines };
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
console.log(`\nt126 — the first change made on My Data (${VER})`);

if (ON("A")) {
  console.log("  A — the source");
  const { Parser } = require("acorn"), parse = s => Parser.extend(require("acorn-jsx")()).parse(s, { ecmaVersion: 2022, sourceType: "module", locations: true }), AST = parse(SRC);
  const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc") continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
  const all = (root, pred, out = [], anc = []) => { if (pred(root, anc)) out.push({ n: root, anc: [...anc] }); anc.push(root); for (const c of kids(root)) all(c, pred, out, anc); anc.pop(); return out; };
  const fnOf = anc => { for (const a of anc) if (a.type === "FunctionDeclaration" && a.id) return a.id.name; return "<top>"; };
  const at = ({ n, anc }) => `${fnOf(anc)}:${n.loc.start.line}`, code = n => SRC.slice(n.start, n.end);
  const cap = all(AST, n => (n.type === "JSXAttribute" && /^on\w+Capture$/.test(n.name.name)) || (n.type === "Property" && !n.computed && /^on\w+Capture$/.test(n.key.name || n.key.value || "")));
  const lis = all(AST, n => n.type === "CallExpression" && n.callee.type === "MemberExpression" && n.callee.property.name === "addEventListener"), phase = lis.filter(({ n }) => n.arguments.length > 2);
  const ed = all(AST, n => n.type === "FunctionDeclaration" && n.id && n.id.name === "MyDataEditor")[0].n, marks = all(ed, n => n.type === "CallExpression" && n.callee.name === "setDirty" && n.arguments[0] && n.arguments[0].value === true);
  const ret = ed.body.body.filter(s => s.type === "ReturnStatement").pop().argument, attrs = ret.openingElement.attributes.map(a => a.name.name);
  if (POST) {
    T("A-1 [EXTINCTION] no handler in the app runs in the capture phase, before the box that was edited has read the edit", !cap.length && lis.length >= 2 && !phase.length, [...cap, ...phase].map(at).join(", "));
    T("A-2 My Data marks itself changed in one place, the outermost element's onChange, and that is its only handler", marks.length === 1 && J(attrs) === J(["onChange"]) && code(ret.openingElement.attributes[0].value) === (D97 ? "{mark}" : "{() => { if (!dirty) setDirty(true); }}") && (!D97 || marks[0].anc.some(a => a.type === "VariableDeclarator" && a.id.name === "mark" && code(a.init) === "() => { if (!dirty) setDirty(true); }")), J([marks.map(at), attrs]));
    const inp = all(ed, n => n.type === "JSXAttribute" && /^onInput/.test(n.name.name)); T("A-3 nothing on the tab handles \"input\" by itself: a dropdown sends it ahead of the \"change\" its own handler waits for", !inp.length, inp.map(at).join());
    const stop = all(AST, n => n.type === "CallExpression" && n.callee.type === "MemberExpression" && /^stop(Immediate)?Propagation$/.test(n.callee.property.name)).filter(({ anc }) => !anc.some(a => a.type === "JSXAttribute" && a.name.name === "onClick"));
    T("A-4 nothing stops an edit on its way up: the app's stopPropagation calls are all on clicks", !stop.length, stop.map(at).join());
  } else T(`A-1 ${KD}: the tab marks itself changed in the capture phase, before the box has read the edit`, cap.length === 2 && cap.every(c => fnOf(c.anc) === "MyDataEditor") && J(attrs) === J(["onInputCapture", "onChangeCapture"]) && marks.length === 2, J([cap.map(at), attrs]));
  if (POST && source(C_PRIOR)) {
    const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw", "loc"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "string" ? x.replace(/v6\.6[23](?= │| · PUBLIC| · docu|$)/g, "v6.x") : x;
    const tops = s => { const m = new Map(); for (const st of parse(s).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || st.type; while (m.has(k)) k += "+"; m.set(k, J(strip(st))); } return m; };
    const O = source(C_PRIOR), A = tops(SRC), B = tops(O), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort().join();
    T(`A-5 of ${A.size} declarations only My Data and the Field Manual differ from v6.62's, the version aside: no engine, no other tab, no saved field`, A.size > 300 && moved === "DOCS_HTML,MyDataEditor", moved);
    const H = "{() => { if (!dirty) setDirty(true); }}", was = `<div onInputCapture=${H} onChangeCapture=${H}>`, now = `<div onChange=${H}>`;
    T("A-6 …and My Data by that one handler alone", SRC.split(now).length === 2 && O.split(was).length === 2 && tops(SRC.replace(now, was)).get("MyDataEditor") === B.get("MyDataEditor"));
  } else if (POST) console.log(`     (A-5, A-6: no ${C_PRIOR}.jsx in this run folder — skipped)`);
}

if (ON("B")) {
  console.log("  B — the rendered tab, edited by script");
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; globalThis.FileReader = window.FileReader; window.confirm = () => true;
  const PX = "dc:"; window.storage = {
    async get(k) { const v = window.localStorage.getItem(PX + k); if (v === null) throw new Error("key not found: " + k); return { key: k, value: v }; },
    async set(k, v) { window.localStorage.setItem(PX + k, v); return { key: k, value: v }; }, async delete(k) { window.localStorage.removeItem(PX + k); return { key: k, deleted: true }; },
    async list(q = "") { const keys = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i); if (k.startsWith(PX + q)) keys.push(k.slice(PX.length)); } return { keys }; } };
  require(`./dom_${VER}.cjs`);
  const React = require("react"), DG = window.__g, BD = () => window.document.body, K = DG.STORAGE_KEYS(); let root, act, DC; const el = window.document.createElement("div"); BD().appendChild(el);
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); await flush(120); return true; };
  const put = (k, v) => window.localStorage.setItem(PX + K[k], J(v)), read = k => { const v = window.localStorage.getItem(PX + K[k]); return v === null ? null : JSON.parse(v); };
  put("portfolio", P0); put("expenses", X0); ({ root, act, DangerClose: DC } = window.__mount(el)); await act(async () => { root.render(React.createElement(DC)); }); await flush(500);
  const btn = re => [...BD().querySelectorAll("button")].find(b => re.test(b.textContent || "")), tab = async n => { if (btn(/SHOW ALL TABS/)) await click(btn(/SHOW ALL TABS/)); await click([...BD().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); };
  const chip = () => /● Unsaved changes/.test(BD().textContent), asked = () => /You have unsaved edits in My Data/.test(BD().textContent), onTab = () => /Pick the asset type from the dropdown/.test(BD().textContent);
  const set = async (e, v, ev) => { await act(async () => { Object.getOwnPropertyDescriptor(e.constructor.prototype, "value").set.call(e, v); e.dispatchEvent(new window.Event(ev, { bubbles: true })); }); await flush(); };
  const leave = async () => { await tab("skins"); const a = asked(); await click(btn(/DISCARD & LEAVE/)); await tab("my data"); return a; };
  const inp = (f, sel = "input") => [...BD().querySelectorAll(sel)].find(f);
  await tab("my data"); T("B-0 SETUP: My Data opens with nothing marked as changed", onTab() && !chip());
  const nm = () => inp(e => e.value.startsWith("Spouse A")), dt = () => inp(e => e.type === "date"), dd = () => inp(e => e.options.length > 3 && e.offsetParent !== undefined && e.closest("table"), "select"), cb = () => inp(e => e.type === "checkbox");
  const res = {};
  await set(nm(), "Spouse Ann", "input"); res.text = [nm().value === "Spouse Ann", chip(), await leave()];
  await set(dt(), "1961-02-03", "input"); res.date = [dt().value === "1961-02-03", chip(), await leave()];
  { const v = dd().options[dd().selectedIndex === 2 ? 1 : 2].value; await set(dd(), v, "change"); res.dropdown = [dd().value === v, chip(), await leave()]; }
  { const c = cb().checked; await click(cb()); res.checkbox = [cb().checked === !c, chip(), await leave()]; }
  T("B-1 a text box, a date, a dropdown and a checkbox: the edit shows, the form is marked as changed, and leaving asks first", Object.values(res).every(r => r.every(Boolean)), J(res));
  T("B-2 …and discarding puts back what was there", nm().value === "Spouse A" && !chip());
  await set(nm(), "Spouse Ann", "input"); await flush(2600); const d = read("draft"); T("B-3 the draft holds the edit", !!d && d.portfolio.nameA === "Spouse Ann", J(d && d.portfolio.nameA));
  await click(btn(/SAVE & APPLY NOW/)); await flush(500); T("B-4 Save & Apply stores it, clears the mark and drops the draft", read("portfolio").nameA === "Spouse Ann" && !chip() && read("draft") === null, J([read("portfolio").nameA, chip()]));
  // D-97, open: buttons that change the form send no edit event
  await tab("my data"); const rows = () => BD().querySelectorAll('button[title="Delete"]').length, n0 = rows(); await click(BD().querySelector('button[title="Delete"]')); const n1 = rows(), mk = chip(); await tab("skins"); const as = asked(); await tab("my data");
  if (D97) { await click(btn(/DISCARD & LEAVE/)); await tab("my data"); T("B-5 a change made with a button alone (here a deleted row) is marked, and leaving asks (D-97, fixed at v6.64; t127 presses every button)", n1 === n0 - 1 && mk && as && rows() === n0, J([n0, n1, mk, as, rows()])); }
  else T("B-5 [KNOWN DEFECT 2026-12-26, D-97 — flips at v6.64] a change made with a button alone (here a deleted row) is not marked: leaving does not ask, and the row is back", n1 === n0 - 1 && !mk && !as && rows() === n0, J([n0, n1, mk, as, rows()]));
  await act(async () => { root.unmount(); });
}

if (ON("P")) {
  const page = ["..", "../.."].map(d => join(HERE, d, "index.html")).find(existsSync), PAGE_IS = page && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `);
  // the folder holds one page, the newest build's. The newest leg always runs, so a missing or wrong page fails P-0.
  if (!PAGE_IS && VER !== KNOWN_VERSIONS[KNOWN_VERSIONS.length - 1]) console.log("     (P: the page in this run folder is a later build's — skipped on this leg)");
  else {
    console.log("  P — every box, in a real browser");
    const r = spawnSync("python3", [join(HERE, "tools", "mydata_first_edit.py"), page || "", EVERY], { encoding: "utf8", timeout: 840000 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
    T("P-0 SETUP: Chromium opened this build's page", !!o && !o.error && o.footer.includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `), (o && o.error) || (r.stderr || "").slice(-300));
    if (o && !o.error) {
      const n = Object.values(o.boxes).reduce((a, b) => a + b, 0);
      T(`P-1 [EXTINCTION] the first edit after the tab opens lands in every box: ${n} of them (${Object.entries(o.boxes).map(([k, v]) => `${v} ${k}`).join(", ")})`, !o.lost.length && !o.skipped.length && o.shell === 0 && (EVERY !== "1" || (n >= 450 && o.boxes.text > 200 && o.boxes.dropdown > 200 && o.boxes.checkbox > 30 && o.boxes.date === 2)), J([o.lost.length, o.lost.slice(0, 6), o.skipped.slice(0, 3)]));
      T("P-2 …and each marks the form as changed", !o.unmarked.length, J(o.unmarked.slice(0, 6)));
      T("P-3 a year typed over another is that year, on screen and in the saved plan", o.year === "2031" && o.yearStored === 2031, J([o.year, o.yearStored]));
      T("P-4 the first key after a save is kept", o.afterSave === "Spouse AXYZ", o.afterSave);
      T("P-5 letters typed at the front stay together there, the draft holds them, and leaving asks", o.front === "XYZSpouse A" && o.draft === "XYZSpouse A" && o.asks, J([o.front, o.draft, o.asks]));
      T("P-6 with a mouse, in the guided setup opened from the tab, and by touch on a phone", o.mouse === "Pat" && o.setup === "Pat" && o.touch === "Spouse AXYZ", J([o.mouse, o.setup, o.touch]));
    }
  }
}

if (ON("D") && POST) {
  const D = g.DOCS_HTML().replace(/<[^>]+>/g, "").replace(/\s+/g, " "), i = D.indexOf("The first change you make on My Data is kept (v6.63).");
  T("D-1 the Field Manual: §13's v6.63 note first, saying what was lost and to look over My Data", i > 0 && i < D.indexOf("A Roth amount for each year (v6.62).") && /the first key in a box, or the first choice in a dropdown/.test(D) && /look over My Data once for a figure you did not mean/.test(D));
}
finished = true;
console.log(`\nt126 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
