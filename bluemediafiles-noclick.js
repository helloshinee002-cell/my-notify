// bluemediafiles.com (igg's download countdown): a 1 MB inline ad script opens a pop-under tab on the
// first click/mousedown. It's inline, so DNR can't block it. The page needs no click handlers of its
// own (the countdown redirects by itself; Cloudflare's check is in its own iframe), so page handlers
// never see clicks and window.open does nothing. Links still follow by default.
(() => {
  const stop = (e) => e.stopImmediatePropagation();
  for (const t of ["click", "mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend", "auxclick", "contextmenu"])
    window.addEventListener(t, stop, true);
  window.open = () => null;
})();

// Skip the 5 s countdown: the page's own inline script defines the globals timeStart and
// generateDownloadUrl(); backdating timeStart passes its 3 s check, and the URL it builds goes
// straight to the file host. If the page changes and this throws, the normal countdown still runs.
document.addEventListener("DOMContentLoaded", () => {
  try {
    timeStart = 0;
    generateDownloadUrl();
    const href = document.getElementById("btn-download").href;
    if (href.includes("/get-url.php")) location.replace(href);
  } catch {}
});
