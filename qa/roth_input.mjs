// qa/roth_input.mjs — v6.62 (D-92): the Roth tab's "one amount for every year" control, on either build. Through v6.61 it is the slider ($0-$400,000,
// step $5,000); from v6.62 it is the "Set every year to" box, which takes typed text and applies it on Enter. A suite that only wants "convert $X a year"
// uses this and reads the same on both legs. t125 tests the boxes themselves.
//   get()  the amount in force for every year (NaN when the years differ);  set(v)  change it;  el()  the control, or null when the tab is not open
export function rothControl(window, act) {
  const doc = window.document;
  const box = () => doc.querySelector("[data-dc-roth-every]");
  const slider = () => [...doc.querySelectorAll("input[type=range]")].find(s => s.max === "400000" && s.step === "5000") || null;
  const el = () => box() || slider();
  const get = () => { const e = el(); if (!e) return NaN; const t = String(e.value).replace(/[$,]/g, ""); return t === "" ? NaN : Number(t); };
  const setNative = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  const type = async (e, v) => {
    await act(async () => { setNative.call(e, String(v)); e.dispatchEvent(new window.Event("input", { bubbles: true })); });
    if (e.type !== "range") await act(async () => { e.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); });
  };
  const set = async v => { const e = el(); if (!e) return false; await type(e, v); return true; };
  return { el, get, set, type, isBox: () => !!box() };
}
