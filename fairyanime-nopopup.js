// fairyanime's player frames (and the page) open pop-under ad tabs on the first click (seen
// 2026-12-20: decafeligiblyhad.com/sklnk, rm358.com/afu.php). The loader is inline in the player
// page, so DNR can't block it; the player still needs clicks, so only the ways out are shut:
// window.open, and scripted (untrusted) clicks on target=_blank links.
// Not on abysscdn/playhydrax: they show "AdBlock detected" when window.open fails (abysscdn.css instead).
(() => {
  const no = () => null;
  try { Object.defineProperty(window, "open", { value: no, writable: false, configurable: false }); }
  catch { window.open = no; }
  window.addEventListener("click", (e) => {
    const a = !e.isTrusted && e.target.closest?.("a[target]");
    if (a && a.target !== "_self") e.preventDefault();
  }, true);
})();
