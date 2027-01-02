// t127 — v6.64: unsaved changes, and saves the browser refuses (D-96, D-97, D-98). docs/SCOPE_D96_D97_SAVES.md, FA-1 (a).
//   §A  the source, by parser. EXTINCTION: every button on My Data marks the form as changed or is named here as changing nothing; every path that stores a
//       plan ends in sayStored, and nothing else says a plan was saved
//   §C  the save itself, against a storage that refuses each part in turn, and one with a fixed amount of room and random plans: a refused save leaves
//       what was stored byte for byte; a good one stores what v6.63 stored
//   §D  the rendered buttons      §E  the rendered notice, on every path that stores a plan
//   §P  in Chromium on the built page (tools/refused_save.py): storage really full, storage blocked, a phone's width. It FAILS without a browser
//   §H  the documents
// usage: node t127_unsaved_refused.mjs v664   (the v6.63 leg pins the three defects)
import { existsSync, readFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "663";           // the prior build — spelled so the registrar cannot widen it
const KD = d => `[KNOWN DEFECT 2026-12-26, ${d} — flips at v6.64]`;
const ON = x => !process.env.T127_SECTIONS || process.env.T127_SECTIONS.split(",").includes(x);   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o));
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(127); Math.random = () => _src();   // before the app loads
const M = await import(`./app_${VER}.mjs`), g = { ...M.__test, ...M.__g, ...M.__engines };
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES()), K = g.STORAGE_KEYS();
console.log(`\nt127 — unsaved changes, and saves the browser refuses (${VER})`);

if (ON("A")) {
  console.log("  A — the source");
  const { Parser } = require("acorn"), parse = s => Parser.extend(require("acorn-jsx")()).parse(s, { ecmaVersion: 2022, sourceType: "module", locations: true }), AST = parse(SRC);
  const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc") continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
  const all = (root, pred, out = [], anc = []) => { if (pred(root, anc)) out.push({ n: root, anc: [...anc] }); anc.push(root); for (const c of kids(root)) all(c, pred, out, anc); anc.pop(); return out; };
  const at = ({ n }) => `L${n.loc.start.line}`, code = n => SRC.slice(n.start, n.end).replace(/\s+/g, " "), call = (n, ...f) => n.type === "CallExpression" && n.callee.type === "Identifier" && f.includes(n.callee.name);
  const ed = all(AST, n => n.type === "FunctionDeclaration" && n.id && n.id.name === "MyDataEditor")[0].n;
  // each button's handler, and the functions it names
  const edited = new Set(all(ed, n => n.type === "VariableDeclarator" && n.init && call(n.init, "edits")).map(({ n }) => n.id.name));
  const clicks = all(ed, n => n.type === "JSXAttribute" && n.name.name === "onClick").map(({ n }) => ({ l: n.loc.start.line, src: code(n.value), marks: all(n.value, q => q.type === "Identifier" && (edited.has(q.name) || q.name === "edits")).length > 0 }));
  // …and those that change nothing on the form, each with what it does instead
  const NOT = { "{restoreDraft}": "applies the draft", "{discardDraft}": "drops the draft", "{handleSave}": "saves", "{handleExport}": "writes a file", "{() => fileRef.current && fileRef.current.click()}": "opens the file picker", "{() => setShowWizard(true)}": "opens the guided setup", "{() => setShowClearConfirm(true)}": "asks", "{() => setShowClearConfirm(false)}": "stops asking", "{e => e.stopPropagation()}": "keeps the question open", "{performClearAll}": "deletes the plan" };
  const loads = s => /^\{\(\) => \{ if \(window\.confirm\("Load the built-in sample plan\?/.test(s) && /\) onLoadSample\(\); \}\}$/.test(s), un = clicks.filter(c => !c.marks && !NOT[c.src] && !loads(c.src)), seen = new Set(clicks.map(c => c.src));
  const form = ["setSingle(opt.k)", "addRow", "delRow(r.id)", "addOther", "delOther(o.id)", "addExp", "delExp(e.id)", "addStream", "delStream(s.id)", 'addWorkStream(nameA || "Spouse A")', 'addWorkStream(nameB || "Spouse B")'];
  if (POST) {
    T(`A-1 [EXTINCTION] every button on My Data (${clicks.length}) marks the form as changed or is named here as changing nothing on it`, clicks.length === 24 && !un.length && clicks.filter(c => c.marks).length === 11 && Object.keys(NOT).every(k => seen.has(k)), J([clicks.length, un.map(c => `L${c.l} ${c.src.slice(0, 80)}`), Object.keys(NOT).filter(k => !seen.has(k))]));
    // the state behind the form: every setter is called from a box's onChange, from inside edits(), or by a function only boxes call
    const UI = ["setDirty", "setDraftInfo", "setDraftSavedAt", "setShowWizard", "setImportErr", "setExported", "setExportName", "setExportMode", "setShowClearConfirm"];
    const setters = all(ed, n => n.type === "VariableDeclarator" && n.id.type === "ArrayPattern" && n.init && call(n.init, "useState")).map(({ n }) => n.id.elements[1].name).filter(x => !UI.includes(x));
    const inChange = anc => anc.some(a => a.type === "JSXAttribute" && a.name.name === "onChange"), inEdits = anc => anc.some(a => call(a, "edits"));
    const refs = nm => all(ed, (n, anc) => n.type === "Identifier" && n.name === nm && !(anc.at(-1).type === "VariableDeclarator" && anc.at(-1).id === n) && anc.at(-1).type !== "ArrayPattern" && !(anc.at(-1).type === "Property" && anc.at(-1).key === n && !anc.at(-1).shorthand) && !(anc.at(-1).type === "MemberExpression" && anc.at(-1).property === n && !anc.at(-1).computed));
    const onlyBoxes = (nm, d = 0) => { const r = refs(nm); return r.length > 0 && r.every(({ anc }) => ok(anc, d + 1)); }, owner = anc => { for (let i = anc.length - 1; i > 0; i--) if (/^(ArrowFunction|Function)Expression$/.test(anc[i].type) && anc[i - 1].type === "VariableDeclarator") return anc[i - 1].id.name; return null; };
    const ok = (anc, d = 0) => inChange(anc) || inEdits(anc) || (d < 4 && !!owner(anc) && onlyBoxes(owner(anc), d));
    const bad = setters.flatMap(s => refs(s).filter(({ anc }) => !ok(anc)).map(r => `${s} ${at(r)}`));
    T(`A-2 …and nothing else changes the form: each of its ${setters.length} settings is set only from a box or through edits()`, setters.length >= 40 && !bad.length, bad.join(", "));
    const marks = all(ed, n => call(n, "setDirty") && n.arguments[0].value === true), ret = ed.body.body.filter(s => s.type === "ReturnStatement").pop().argument;
    T("A-3 one place marks the form, for the boxes and the buttons alike", marks.length === 1 && marks[0].anc.some(a => a.type === "VariableDeclarator" && a.id.name === "mark") && ret.openingElement.attributes.length === 1 && code(ret.openingElement.attributes[0]) === "onChange={mark}" && /^edits = \(fn\) => \(\.\.\.a\) => \{ mark\(\); fn\(\.\.\.a\); \}$/.test(code(all(ed, n => n.type === "VariableDeclarator" && n.id.name === "edits")[0].n)));
  } else T(`A-1 ${KD("D-97")}: eleven buttons change the form and none marks it`, un.length === 11 && !edited.size && form.every(f => un.some(c => c.src.includes(f))), J(un.map(c => c.src.slice(0, 60))));
  const saves = all(AST, n => call(n, "saveToStorage")), says = all(AST, n => call(n, "sayStored")), flashes = all(AST, n => call(n, "flashNotice"));
  const block = anc => [...anc].reverse().find(a => a.type === "BlockStatement"), after = (s, ...f) => all(block(s.anc), n => call(n, ...f)).some(({ n }) => n.start > s.n.end);
  const own = all(SRC ? AST : AST, n => n.type === "VariableDeclarator" && ["handleApplyData", "handleImportData", "handleLoadSample", "handleLoaded"].includes(n.id.name)).map(({ n }) => n);
  if (POST) {
    T("A-4 [EXTINCTION] each of the seven places that store a plan then tells the notice, itself or by handing over to handleLoaded, which does", saves.length === 7 && saves.every(s => after(s, "sayStored", "onLoaded")) && says.length === 4 && own.length === 4 && own.every(f => all(f, n => call(n, "sayStored")).length === 1), J([saves.map(at), says.map(at)]));
    T("A-5 …and nothing else puts one up: flashNotice is called by sayStored alone, and My Data's own early \"✓ Saved\" is gone", flashes.length === 1 && flashes[0].anc.some(a => a.type === "VariableDeclarator" && a.id.name === "sayStored") && !/setSaved\(|every tab updated &amp; cached/.test(SRC), flashes.map(at).join());
    const sets = all(AST, n => n.type === "MemberExpression" && n.object.type === "Identifier" && n.object.name === "STORAGE_KEYS" && ["portfolio", "expenses"].includes(n.property.name)).filter(({ anc }) => anc.at(-1).type === "CallExpression" && anc.at(-1).callee.type === "MemberExpression" && anc.at(-1).callee.property.name === "set");
    T("A-6 …and only two places write a plan's text: the save, and the Roth amounts into the one key that holds them", sets.length === 1 && sets[0].anc.some(a => a.type === "FunctionDeclaration" && a.id.name === "keepRothPlan"), sets.map(at).join());
  } else T(`A-4 ${KD("D-96")}: four notices say "✓" and none knows what became of the save`, flashes.length === 4 && !says.length && saves.length === 7, J([flashes.map(at), says.length]));
  if (POST && source(C_PRIOR)) {
    const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw", "loc"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "string" ? x.replace(/v6\.6[34](?= │| · PUBLIC| · docu|$)/g, "v6.x") : x;
    const tops = s => { const m = new Map(); for (const st of parse(s).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || st.type; while (m.has(k)) k += "+"; m.set(k, J(strip(st))); } return m; };
    const A = tops(SRC), B = tops(source(C_PRIOR)), moved = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).sort().join();
    T(`A-7 of ${A.size} declarations only the save, My Data, the app's root and the Field Manual differ from v6.63's: no engine and no other tab`, A.size > 300 && moved === "DOCS_HTML,DangerCloseRoot,MyDataEditor,saveToStorage", moved);
  } else if (POST) console.log(`     (A-7: no ${C_PRIOR}.jsx in this run folder — skipped)`);
}

// a storage with room for `cap` characters (keys counted, as a browser does) and a rule for what it refuses; the same shape as src/main.jsx's
const store = ({ cap = Infinity, no = () => false, seed = {}, slow = 0 } = {}) => { const m = new Map(Object.entries(seed)), used = () => [...m].reduce((a, [k, v]) => a + k.length + v.length, 0), wait = () => slow ? new Promise(r => setTimeout(r, slow)) : null, log = []; let peak = used();
  return { m, log, peak: () => peak, used, dump: () => J([...m].sort((a, b) => a[0] < b[0] ? -1 : 1)), rule: f => { no = f; },
    async get(k) { await wait(); if (no(k, null, "get")) throw new Error("denied"); if (!m.has(k)) throw new Error("key not found: " + k); return { key: k, value: m.get(k) }; },
    async set(k, v) { await wait(); if (no(k, v, "set") || used() - (m.has(k) ? k.length + m.get(k).length : 0) + k.length + v.length > cap) { log.push("✗" + k); throw new Error("QuotaExceededError"); } m.set(k, v); peak = Math.max(peak, used()); log.push(k); return { key: k, value: v }; },
    async delete(k) { await wait(); if (no(k, null, "delete")) throw new Error("denied"); m.delete(k); return { key: k, deleted: true }; } }; };
const PLAN = (n, x = 3) => ({ portfolio: { nameA: "A".repeat(n), rothPlan: { all: n, byYear: {} } }, expenses: Array.from({ length: x }, (_, i) => ({ label: "e" + i, amount: n + i })) });

if (ON("C")) {
  console.log("  C — the save");
  globalThis.window = globalThis.window || {}; const W = globalThis.window, had = W.storage, save = async (st, p, note = "") => { W.storage = st; await g.saveToStorage({ ...p, masterPrompt: note }); return g.planKept(); };
  const KEYS = [K.portfolio, K.expenses, K.prompt, K.meta], body = s => J([...s.m].filter(([k]) => k !== K.meta).sort());
  { const s = store(), k = await save(s, PLAN(5), "notes"); const a = JSON.parse(s.m.get(K.portfolio)), x = JSON.parse(s.m.get(K.expenses));
    T("C-1 a good save stores the plan, the expense table, the notes and the date, and nothing else", s.m.size === 4 && J(a) === J(PLAN(5).portfolio) && J(x) === J(PLAN(5).expenses) && s.m.get(K.prompt) === "notes" && Math.abs(Date.now() - Date.parse(JSON.parse(s.m.get(K.meta)).loadedAt)) < 5000 && k.stored === true && k.refused === false, J([...s.m]));
    await save(s, PLAN(6), ""); T("C-1b …and a plan without notes removes the old ones", !s.m.has(K.prompt) && s.m.size === 3 && JSON.parse(s.m.get(K.portfolio)).nameA.length === 6); }
  // each part refused in turn, over a stored plan and over none
  const res = {}; for (const old of [true, false]) for (const bad of KEYS) { const s = store(); if (old) await save(s, PLAN(5), "old notes"); const was = s.dump(); s.rule((k, v, how) => how === "set" && k === bad); const k = await save(s, PLAN(9, 6), "new notes"); res[`${old ? "over a plan" : "first"}:${bad.split(":")[1]}`] = [s.dump() === was, k.refused, J([...s.m.keys()].map(q => q.split(":")[1]))]; }
  if (POST) {
    T("C-2 [EXTINCTION] whichever part the browser refuses, what was stored before is there byte for byte, date included, and the app knows it was refused", Object.entries(res).every(([n, [same, how]]) => same && how === (n.startsWith("first") ? "none" : "old")), J(res));
    // room for a fixed number of characters, random plans: a save fits, or leaves the storage as it was; and putting it back never needs more room than it had
    const R = mulberry(98), n = a => Math.floor(R() * a); let kept = 0, refused = 0, bad = [];
    for (let i = 0; i < 1500; i++) { const cap = 700 + n(900), s = store({ cap, seed: R() < .5 ? { other: "z".repeat(n(300)) } : {} }); let last = s.dump(), had1 = false;
      for (let j = 0; j < 4; j++) { const p = PLAN(n(500), n(14)), note = R() < .5 ? "n".repeat(n(300)) : "", k = await save(s, p, note);
        if (k.refused === false) { kept++; had1 = true; if (s.m.get(K.portfolio) !== J(p.portfolio) || s.m.get(K.expenses) !== J(p.expenses) || (s.m.get(K.prompt) ?? "") !== note) bad.push(["kept", i, j]); last = s.dump(); }
        else { refused++; if (s.dump() !== last || k.refused !== (had1 ? "old" : "none")) bad.push(["refused", i, j, k.refused]); } } if (s.peak() > cap) bad.push(["room", i]); }
    T(`C-3 [EXTINCTION] with room for a fixed amount of text and 6,000 random saves, ${kept} were stored whole and ${refused} left the storage byte for byte as it was`, kept > 1000 && refused > 1000 && !bad.length, J(bad.slice(0, 5)));
    { const s = store(); await save(s, PLAN(5), "old"); s.rule((k, v, how) => how === "set" && (k === K.expenses || (k === K.portfolio && v === J(PLAN(5).portfolio)))); const k = await save(s, PLAN(9), "new"); T("C-4 if the old plan cannot be put back either, the app does not claim it is whole", k.refused === "partial", J(k)); }
    { const s = store(); await save(s, PLAN(5), "old"); s.log.length = 0; s.rule((k, v, how) => how === "set" && k === K.expenses); await save(s, PLAN(9), "new"); const mid = J(s.log);   // the storage's log: each write, a refusal marked ✗
      s.rule(() => false); await save(s, PLAN(400), ""); s.log.length = 0; s.rule((k, v, how) => how === "set" && k === K.meta); await save(s, PLAN(10, 12), ""); const last = J(s.log);
      T("C-5 the save stops at the first refusal, and puts back first the part that frees room", mid === J([K.portfolio, "✗" + K.expenses, K.portfolio]) && last === J([K.portfolio, K.expenses, "✗" + K.meta, K.expenses, K.portfolio]), J([mid, last])); }
    { const s = store({ no: () => true }), k = await save(s, PLAN(5), "n"); T("C-6 a browser that blocks its storage altogether holds no plan, and the app knows", k.refused === "none" && s.m.size === 0, J(k)); s.rule(() => false); const k2 = await save(s, PLAN(5), "n"); T("C-7 a later save that works clears it", k2.refused === false && s.m.size === 4); }
    { const s = store({ slow: 3 }); await save(s, PLAN(5), "old"); const was = s.dump(); s.rule((k, v, how) => how === "set" && k === K.expenses); const k = await save(s, PLAN(9), "new"); T("C-8 the same with a storage that answers late", s.dump() === was && k.refused === "old", J(k)); }
    if (existsSync(join(HERE, `app_${C_PRIOR}.mjs`))) { const O = (await import(`./app_${C_PRIOR}.mjs`)).__g, bad2 = []; for (const [p, note] of [[{ portfolio: P0, expenses: X0 }, "n"], [{ portfolio: P0, expenses: X0 }, ""], [{ portfolio: P0, expenses: X0 }, undefined], [PLAN(5), "x"], [{}, undefined], [{ portfolio: P0 }, "n"]]) { const seed = { [K.prompt]: "old", [K.expenses]: "[]" }, a = store({ seed }), b = store({ seed }); W.storage = a; await g.saveToStorage({ ...clone(p), masterPrompt: note }); W.storage = b; await O.saveToStorage({ ...clone(p), masterPrompt: note }); if (body(a) !== body(b) || a.m.size !== b.m.size) bad2.push(J([...a.m.keys()])); }
      T("C-9 a save that works stores exactly what v6.63 stored, with notes, without, and when a part is not given", !bad2.length, bad2.join()); } else console.log(`     (C-9: no app_${C_PRIOR}.mjs in this run folder — skipped)`);
  } else T(`C-2 ${KD("D-98")}: with one part refused, half the new plan is stored with half of the old`, res["over a plan:portfolio_v1"] && !res["over a plan:portfolio_v1"][0] && !res["over a plan:expenses_v1"][0], J(res));
  W.storage = had;
}

if (ON("D") || ON("E")) {
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; globalThis.FileReader = window.FileReader; window.confirm = () => true;
  let S = store(); window.storage = { get: k => S.get(k), set: (k, v) => S.set(k, v), delete: k => S.delete(k), async list(q = "") { return { keys: [...S.m.keys()].filter(k => k.startsWith(q)) }; } };
  let blob = null; for (const U of [window.URL, globalThis.URL]) { U.createObjectURL = b => { blob = b; return "blob:t127"; }; U.revokeObjectURL = () => {}; }
  require(`./dom_${VER}.cjs`);
  const React = require("react"), BD = () => window.document.body; let root = null, act, el, DC;
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(150); return true; };
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); root = null; } };
  const render = async () => { await unmount(); el = window.document.createElement("div"); BD().appendChild(el); ({ root, act, DangerClose: DC } = window.__mount(el)); await act(async () => { root.render(React.createElement(DC)); }); await flush(400); };
  const open = async (p = P0, x = X0) => { S = store({ seed: p ? { [K.portfolio]: J(p), [K.expenses]: J(x), [K.meta]: J({ loadedAt: "2026-01-02T03:04:05.000Z" }) } : {} }); await render(); };
  const btns = () => [...BD().querySelectorAll("button")], btn = re => btns().find(b => re.test(b.textContent || "")), tab = async n => { if (btn(/SHOW ALL TABS/)) await click(btn(/SHOW ALL TABS/)); await click([...BD().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === n)); await flush(200); };
  const chip = () => /● Unsaved changes/.test(BD().textContent), asked = () => /You have unsaved edits in My Data/.test(BD().textContent), read = k => S.m.has(K[k]) ? JSON.parse(S.m.get(K[k])) : null;
  const notice = () => BD().querySelector("[data-dc-not-saved]"), toast = () => ([...BD().querySelectorAll("div")].find(d => d.style.position === "fixed" && d.children.length === 0 && /✓/.test(d.textContent)) || {}).textContent || "";
  const type = async (e, v) => { await act(async () => { Object.getOwnPropertyDescriptor(e.constructor.prototype, "value").set.call(e, v); e.dispatchEvent(new window.Event("input", { bubbles: true })); }); await flush(); };
  const textOf = b => typeof b.text === "function" ? b.text() : new Promise(r => { const f = new window.FileReader(); f.onload = () => r(f.result); f.readAsText(b); });
  const refuse = (bad = () => true) => S.rule((k, v, how) => how === "set" && bad(k));

  if (ON("D")) {
    console.log("  D — the buttons");
    const P1 = { ...clone(P0), incomeStreams: [{ id: "s1", label: "Rental", kind: "rental", owner: "joint", monthly: 900, startYear: 2030, endYear: "", cola: true, tax: "ordinary" }] };
    const near = (re, t) => { const h = [...BD().querySelectorAll("div")].find(d => d.children.length === 0 && re.test(d.textContent)); let c = h; while (c && !(c.classList && c.classList.contains("card"))) c = c.parentElement; return c ? [...c.querySelectorAll("button")].filter(b => t.test(b.textContent.trim())) : []; };
    const B = { "a holding deleted": () => near(/^RETIREMENT HOLDINGS/, /^×$/)[0], "a holding added": () => btn(/^\+ Add holding/), "an account deleted": () => near(/^OTHER ACCOUNTS/, /^×$/)[0], "an account added": () => btn(/^\+ Add account/), "an expense deleted": () => near(/^Expenses$/, /^×$/)[0], "an expense added": () => btn(/^\+ Add expense/),
      "a stream deleted": () => btns().find(b => b.textContent.trim() === "✕"), "a stream added": () => btn(/^\+ Add income stream/), "a job for the first person": () => btn(/^\+ Spouse A works after/), "a job for the second": () => btn(/^\+ Spouse B works after/), "Couple to Single": () => btn(/^Single$/) };
    const boxes = () => [...BD().querySelectorAll("input,select")].filter(e => !/^dangerclose-backup-/.test(e.value)).map(e => e.type === "checkbox" ? e.checked : e.value).join("|");   // the backup's suggested name holds the time to the minute
    await open(P1); await tab("my data"); const r = {}; T("D-0 SETUP: the tab opens unmarked, with each button there", !chip() && Object.values(B).every(f => !!f()), J(Object.entries(B).filter(([, f]) => !f()).map(([k]) => k)));
    for (const [n, f] of Object.entries(B)) { const b0 = boxes(); await click(f()); const moved = boxes() !== b0, m = chip(); await tab("skins"); const a = asked(); await click(btn(/DISCARD & LEAVE/)); await tab("my data"); for (let i = 0; i < 20 && boxes() !== b0; i++) await flush(100); r[n] = [moved, m, a, boxes() === b0 && !chip()]; }
    if (POST) T("D-1 each button that changes the form marks it, leaving asks, and discarding puts it back", Object.values(r).every(x => x.every(Boolean)), J(r)); else T(`D-1 ${KD("D-97")}: each button changes the form, nothing marks it, leaving does not ask, and the change is gone`, Object.values(r).every(([mv, m, a, back]) => mv && !m && !a && back), J(r));
    // those that change nothing on it
    const q = {}; for (const [n, go] of [["Couple on a couple's plan", async () => click(btn(/^Couple$/))], ["the guided setup, opened and cancelled", async () => { await click(btn(/GUIDED SETUP/)); await click(btn(/CANCEL/i)); }], ["Clear all data, then cancel", async () => { await click(btn(/CLEAR ALL DATA/)); await click(btn(/KEEP MY DATA/)); }], ["Export Backup", async () => click(btn(/EXPORT BACKUP/))]]) { await go(); q[n] = chip(); }
    T("D-2 a button that changes nothing on the form does not", Object.values(q).every(x => !x), J(q));
    if (POST) {
      const n0 = P1.positions.length; await click(B["a holding deleted"]()); await flush(2600); const d = read("draft"); T("D-3 the draft holds a deletion made with the button alone, and the saved plan does not yet", !!d && d.portfolio.positions.length === n0 - 1 && read("portfolio").positions.length === n0, J(d && d.portfolio.positions.length));
      await tab("skins"); await click(btn(/SAVE & APPLY, THEN LEAVE/)); await flush(400); T("D-4 Save & Apply, then leave stores it and lands on the other tab, unmarked", read("portfolio").positions.length === n0 - 1 && !/Pick the asset type from the dropdown/.test(BD().textContent) && !read("draft")); await tab("my data"); T("D-5 …and it is still gone on return", near(/^RETIREMENT HOLDINGS/, /^×$/).length === n0 - 1 && !chip());
    }
    await unmount();
  }

  if (ON("E")) {
    console.log("  E — the notice");
    const nm = () => [...BD().querySelectorAll("input")].find(e => e.type === "text"), shut = async () => { const n = notice(); if (!n) return false; await click(n.querySelector("button")); return !notice(); }, edit = async v => { await tab("my data"); await type(nm(), v); }, OLD = s => s.dump();
    await open(); await edit("Spouse Ann"); const was = OLD(S); refuse(); await click(btn(/SAVE & APPLY NOW/)); await flush(300);
    if (!POST) { T(`E-1 ${KD("D-96")}: with every write refused, Save & Apply says saved`, /✓ SAVED & APPLIED/.test(toast()) && !notice() && OLD(S) === was, toast()); }
    else {
      const t = notice() ? notice().textContent : "";
      T("E-1 with every write refused, Save & Apply says so, says what the browser still holds, and points to Export Backup; nothing says saved", /^⚠ Not saved: this browser refused to store your plan/.test(t) && /only for this visit\. The plan this browser held before is still there, unchanged\. ?To keep it, open My Data and press Export Backup\./.test(t) && notice().getAttribute("role") === "alert" && !toast() && !/✓ Saved/.test(BD().textContent) && OLD(S) === was, t || toast());
      T("E-2 the plan is in use: the edit is on My Data, unmarked, and in a backup exported now", nm().value === "Spouse Ann" && !chip() && await (async () => { blob = null; await click(btn(/EXPORT BACKUP/)); await flush(100); const b = blob && JSON.parse(await textOf(blob)); return !!b && b.portfolio.nameA === "Spouse Ann"; })());
      await flush(3600); const still = !!notice(); await tab("taxes"); const other = !!notice(), shuts = await shut(); T("E-3 it stays past the three seconds a good save gets, on another tab too, until it is closed", still && other && shuts, J([still, other, shuts]));
      S.rule(() => false); await edit("Spouse Ann B"); refuse(k => k === K.expenses); await click(btn(/SAVE & APPLY NOW/)); await flush(300); T("E-4 one part refused: the same notice, and the browser still holds the earlier plan byte for byte", !!notice() && notice().getAttribute("data-dc-not-saved") === "old" && OLD(S) === was, OLD(S).length);
      S.rule(() => false); await edit("Spouse Ann C"); await click(btn(/SAVE & APPLY NOW/)); await flush(300); T("E-5 a later save that works takes the notice down and says saved", !notice() && /✓ SAVED & APPLIED/.test(toast()) && read("portfolio").nameA === "Spouse Ann C", toast());
      await render(); await tab("my data"); T("E-6 the next visit opens the plan last stored", nm().value === "Spouse Ann C");
      // the other paths on My Data
      const file = async (p, x) => { const i = [...BD().querySelectorAll('input[type="file"]')][0], f = new window.File([J({ app: "danger-close", portfolio: p, expenses: x, masterPrompt: "", ...JSON.parse(BK) })], "backup.json", { type: "application/json" }); Object.defineProperty(i, "files", { configurable: true, value: [f] }); await act(async () => { i.dispatchEvent(new window.Event("change", { bubbles: true })); }); await flush(700); };
      blob = null; await click(btn(/EXPORT BACKUP/)); await flush(100); const BKo = JSON.parse(await textOf(blob)); const BK = J({ ...BKo, portfolio: { ...BKo.portfolio, nameA: "Spouse Bak" } });
      { const b = OLD(S); refuse(k => k !== K.checklist && k !== K.skin); await file(); T("E-7 a backup restored on My Data and refused", !!notice() && !toast() && nm() && nm().value === "Spouse Bak" && OLD(S) === b, J([!!notice(), toast(), nm() && nm().value])); }
      // each closes the notice before it first, so one left up cannot pass for the next
      { const b = OLD(S); await tab("my data"); const c = await shut(); await click(btn(/LOAD SAMPLE DATA/)); await flush(500); T("E-8 the sample plan loaded and refused", c && !!notice() && !toast() && OLD(S) === b, toast()); }
      { await tab("my data"); const c = await shut(); await click(btn(/GUIDED SETUP/)); const b = OLD(S); await setup(); T("E-9 the guided setup from My Data, refused", c && !!notice() && !toast() && OLD(S) === b, J([!!notice(), toast()])); }
      { S.rule(() => false); await edit("Spouse Dee"); await flush(2600); await render(); refuse(); await tab("my data"); const b = J([...S.m].filter(([k]) => k !== K.draft)); await click(btn(/RESTORE & APPLY DRAFT/)); await flush(500); T("E-10 a restored draft, refused", !!notice() && !toast() && J([...S.m].filter(([k]) => k !== K.draft)) === b, J([!!notice(), toast()])); }
      // the first screen, with nothing stored
      for (const [id, n, go] of [["E-11", "Start Fresh", async () => click(btn(/START FRESH|ENTER .*MANUALLY|START WITH A BLANK/i))], ["E-12", "the guided setup", async () => { await click(btn(/GUIDED SETUP|WALK ME THROUGH|GUIDED/i)); await setup(); }], ["E-13", "a restored backup", async () => file()]]) { await open(null); refuse(k => k !== K.checklist && k !== K.skin); await go(); await flush(500); const t2 = notice() ? notice().textContent : ""; T(`${id} on the first screen, ${n}, refused: it says so, and that the browser holds no plan`, /Not saved: this browser refused/.test(t2) && /This browser holds no saved plan\./.test(t2) && !S.m.has(K.portfolio) && !S.m.has(K.expenses), J([t2.slice(0, 80), btns().slice(0, 12).map(b => b.textContent.slice(0, 24)), [...S.m.keys()]])); }
      { await open(null); refuse(); await click(btns().concat([...BD().querySelectorAll("div")]).find(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)); await flush(700); T("E-14 \"Use example data\" stores no plan, so there is nothing to say", !notice() && !!btn(/MY DATA/i)); }
      { S.rule(() => false); await edit("Spouse Eve"); refuse(); await click(btn(/SAVE & APPLY NOW/)); await flush(300); const up = !!notice(); S.rule(() => false); await tab("my data"); await click(btn(/CLEAR ALL DATA/)); await click(btn(/^Yes, delete everything/)); await flush(400); await click(btns().concat([...BD().querySelectorAll("div")]).find(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)); await flush(700); T("E-15 the notice does not outlive the plan it was about", up && !notice()); }
    }
    await unmount();
    async function setup() { for (let i = 0; i < 12; i++) { const b = btn(/BUILD MY PLAN|BUILD/); const money = [...BD().querySelectorAll("input")].find(e => /TOTAL|retirement/i.test((e.closest("label") || e.parentElement).textContent || "") && e.value === "" && e.type !== "file"); const nx = btn(/NEXT/); if (nx && !nx.disabled) { await click(nx); continue; } if (nx && nx.disabled) { for (const e of [...BD().querySelectorAll("input")].filter(e => e.value === "" && e.type !== "file")) { await type(e, "500000"); if (!btn(/NEXT/).disabled) break; } continue; } if (b) { await click(b); await flush(700); return; } } }
  }
}

if (ON("P")) {
  const page = ["..", "../.."].map(d => join(HERE, d, "index.html")).find(existsSync), PAGE_IS = page && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `);
  // the folder holds one page, the newest build's. The newest leg always runs, so a missing or wrong page fails P-0.
  if (!PAGE_IS && VER !== KNOWN_VERSIONS[KNOWN_VERSIONS.length - 1]) console.log("     (P: the page in this run folder is a later build's — skipped on this leg)");
  else {
    console.log("  P — in a real browser");
    const { Parser } = require("acorn"), sk = Parser.extend(require("acorn-jsx")()).parse(SRC, { ecmaVersion: 2022, sourceType: "module" }).body.find(n => n.declarations && n.declarations[0].id.name === "SKINS").declarations[0].init, SKINS = Object.entries(Function("return " + SRC.slice(sk.start, sk.end))()).map(([key, x]) => ({ key, label: x.label, bg: x.tokens.bg }));
    const r = spawnSync("python3", [join(HERE, "tools", "refused_save.py"), page || "", J(SKINS)], { encoding: "utf8", timeout: 400000 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
    T("P-0 SETUP: Chromium opened this build's page", !!o && !o.error && o.footer.includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `), (o && o.error) || (r.stderr || "").slice(-300));
    if (o && !o.error) {
      T("P-1 with the browser's own storage really full, a larger plan is refused: the app says so and the earlier plan is there byte for byte, on the next visit too", o.full.refused && o.full.notice === "old" && o.full.same && o.full.next === "Spouse A" && o.full.free >= 0, J(o.full));
      T("P-2 …and once there is room the same save works", o.full.later === "saved" && o.full.laterName, J(o.full));
      T("P-3 with storage blocked by the browser, the app still opens, and a save says it was refused", o.blocked.notice === "none" && o.blocked.tabs > 20, J(o.blocked));
      T("P-4 a row deleted with the mouse marks the form, leaving asks, and coming back the row is there", o.row.marked && o.row.asked && o.row.back, J(o.row));
      T("P-5 the notice fits a phone 390 and 320 wide, its button can be tapped, and the page does not scroll sideways", o.phone.every(x => x.inside && x.button >= 30 && !x.sideways), J(o.phone));
      T(`P-6 its text can be read on each of the ${SKINS.length} skins (contrast of at least 4.5 to 1)`, o.contrast.length === SKINS.length && SKINS.length >= 13 && o.contrast.every(c => c.landed && c.min >= 4.5), J(o.contrast.filter(c => !c.landed || c.min < 4.5)));
    }
  }
}

if (ON("H") && POST) {
  const D = g.DOCS_HTML().replace(/<[^>]+>/g, "").replace(/\s+/g, " "), i = D.indexOf("Unsaved changes, and saves the browser refuses (v6.64).");
  T("H-1 the Field Manual: §13's v6.64 note first, with the three things that changed", i > 0 && i < D.indexOf("The first change you make on My Data is kept (v6.63).") && /now counts as unsaved: leaving the tab asks first, and a draft is kept/.test(D) && /the app now says Not saved and points to Export Backup/.test(D) && /A refused save leaves the plan that was stored before as it was/.test(D));
}
finished = true;
console.log(`\nt127 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
