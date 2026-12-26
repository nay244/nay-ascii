// The gate that hides the change between the two Homes: two black halves of the screen that slide shut along a slope, carrying a
// station sign, and slide on past each other once the next page is in place. The two looks share no styles, so going from one to
// the other loads a whole new page, and that page has to start with the gate already shut.
export type Sign = "home" | "projects" | "blog" | "career";

// How long the halves take to shut and to open, matched in gate.css.
const SHUT = 170, OPEN = 420, KEY = "gate";

// Runs in <head> before the first paint. If the page never wakes up, the gate opens anyway.
export const GATE_SCRIPT =
  `(function(){var s,d=document.documentElement.dataset;try{s=sessionStorage.getItem("${KEY}");sessionStorage.removeItem("${KEY}")}catch(e){}` +
  'if(!s)return;d.sign=s;d.gate="shut-now";setTimeout(function(){if(d.gate==="shut-now")delete d.gate},4000)})()';

const page = () => document.documentElement.dataset;
let timer: ReturnType<typeof setTimeout> | undefined;

export function clearGate() {
  clearTimeout(timer);
  delete page().gate;
}

// For a page to call once it's up. A gate that a quick visitor has already shut on the way out stays shut.
export function arrive() {
  if (page().gate === "shut-now") openGate();
}

function openGate() {
  clearTimeout(timer);
  page().gate = "opening";
  timer = setTimeout(clearGate, OPEN);
}

export function goThrough(href: string, sign: Sign) {
  clearTimeout(timer);
  page().sign = sign;
  page().gate = "shut";
  timer = setTimeout(() => {
    try { sessionStorage.setItem(KEY, sign); } catch {}
    location.assign(href);
    // A page that is slow to arrive never leaves the reader facing a shut gate.
    timer = setTimeout(openGate, 4000);
  }, SHUT);
}
