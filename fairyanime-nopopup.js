// fairyanime's pages and every player frame behind it (streaming/anime.tonytonychopper, marimo, abysscdn,
// playhydrax) open pop-under ad tabs on click (seen 2026-12-20: decafeligiblyhad.com/sklnk, rm358.com/afu.php).
// The loaders are inline or in frames we can't block by host, and the players need clicks, so the ways out
// are shut instead:
//  - window.open returns a fake, already-"open" window, so no tab opens and adblock checks that test the
//    return value (abysscdn shows "AdBlock detected" on null) still pass;
//  - the same goes for the fresh window.open a script borrows from a hidden iframe it just made
//    (the watch page's loader adds a display:none javascript:false iframe for that);
//  - the watch page's inline loader quits if its window key already exists;
//  - a click on a new-tab link to another site is cancelled (the sites' own links don't use one).
(() => {
  const fake = () => ({
    closed: false, opener: null, name: "",
    close() { this.closed = true; }, focus() {}, blur() {}, postMessage() {},
    location: { href: "about:blank", assign() {}, replace() {} },
    document: { open() {}, write() {}, writeln() {}, close() {} },
  });
  const shut = (w) => {
    try { Object.defineProperty(w, "open", { value: fake, writable: false, configurable: false }); }
    catch { try { w.open = fake; } catch {} }
  };
  shut(window);
  try { Object.defineProperty(window, "b8edfe4fff456f15ddbc79b31befbdb9", { value: Object.freeze([]) }); } catch {}

  const cw = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentWindow");
  Object.defineProperty(HTMLIFrameElement.prototype, "contentWindow", {
    ...cw,
    get() { const w = cw.get.call(this); if (w) shut(w); return w; },
  });

  const own = /(^|\.)(fairyanime\.net|tonytonychopper\.(com|net)|marimo\.me|abysscdn\.com|abyss\.to|playhydrax\.com)$/;
  window.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || !a.target || a.target === "_self" || a.target === "_top" || a.target === "_parent") return;
    try { if (!own.test(new URL(a.href, location.href).hostname)) e.preventDefault(); } catch {}
  }, true);
})();
