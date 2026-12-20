// "⬇" button in the jwplayer control bar on streamhls (037-hdd) and fairyanime's anime.tonytonychopper.net player.
// It reads the movie's HLS playlist
// and hands the segment list to download.html, which saves it as .mp4.
// Isolated world: the page's jwplayer is out of reach, but the playlist URL (same origin, with its
// hls_token) is in the resource timing list once the movie has started.
(() => {
  const say = (b, text) => {
    b.title = text;
    b.textContent = text;
    setTimeout(() => { b.textContent = "⬇"; b.title = "ดาวน์โหลดเป็น .mp4"; }, 4000);
  };

  async function start(b) {
    const master = performance.getEntriesByType("resource").map((e) => e.name)
      .filter((u) => /\/sources\/.+\/master\.m3u8\?|anime\.tonytonychopper\.net\/file2\//.test(u)).pop();
    if (!master) return say(b, "กดเล่นก่อน");
    b.textContent = "…";
    let list = await (await fetch(master)).text();
    if (list.includes("#EXT-X-STREAM-INF")) {
      // pick the highest-bandwidth variant
      const lines = list.split("\n");
      let best = null, bw = -1;
      lines.forEach((l, i) => {
        const m = /BANDWIDTH=(\d+)/.exec(l);
        if (m && +m[1] > bw) { bw = +m[1]; best = lines[i + 1]?.trim(); }
      });
      if (!best) return say(b, "ไม่พบไฟล์วิดีโอ");
      list = await (await fetch(new URL(best, master))).text();
    }
    if (list.includes("#EXT-X-KEY")) return say(b, "เรื่องนี้เข้ารหัส ดาวน์โหลดไม่ได้");
    const base = new URL(master);
    const segments = list.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
      .map((l) => new URL(l, base).href);
    if (!segments.length) return say(b, "ไม่พบไฟล์วิดีโอ");
    const r = await chrome.runtime.sendMessage({ download: { segments } });
    say(b, r?.ok ? "เปิดแท็บดาวน์โหลดแล้ว" : "ไม่สำเร็จ");
  }

  const add = () => {
    const bar = document.querySelector(".jw-controlbar .jw-button-container");
    if (!bar || bar.querySelector(".t037-dl")) return;
    const b = document.createElement("div");
    b.className = "jw-icon jw-icon-inline jw-button-color jw-reset t037-dl";
    b.setAttribute("role", "button");
    b.setAttribute("aria-label", "ดาวน์โหลดเป็น .mp4");
    b.title = "ดาวน์โหลดเป็น .mp4";
    b.tabIndex = 0;
    b.textContent = "⬇";
    b.style.cssText = "font:700 14px/1 system-ui,sans-serif;width:auto;padding:0 8px;white-space:nowrap";
    const go = (e) => {
      e.stopPropagation(); // the bar would otherwise toggle play/pause
      e.preventDefault();
      start(b).catch(() => say(b, "ไม่สำเร็จ"));
    };
    b.addEventListener("click", go);
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") go(e); });
    const anchor = bar.querySelector(".jw-icon-settings") || bar.querySelector(".jw-icon-fullscreen");
    anchor ? anchor.before(b) : bar.append(b);
  };
  // jwplayer builds the bar after load, and may rebuild it
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
})();
