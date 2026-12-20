// "⬇ ดาวน์โหลด .mp4" under fairyanime's player. The player itself is now usually the abyss one, which we
// don't add to (encrypted), so the button sits on the watch page and bg.js finds the episode's plain HLS copy.
(() => {
  const vid = () => {
    const f = document.querySelector("#video_player iframe");
    return /\/playback\/[a-z]\/([A-Za-z0-9]+)/.exec(f?.src || f?.dataset.src || "")?.[1];
  };
  const add = () => {
    const box = document.getElementById("video_player");
    if (!box || document.getElementById("fa-dl")) return;
    const b = document.createElement("button");
    b.id = "fa-dl";
    b.type = "button";
    b.textContent = "⬇ ดาวน์โหลด .mp4";
    b.style.cssText = "display:block;margin:8px auto;padding:6px 14px;border:0;border-radius:6px;background:#2d6cdf;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer";
    const say = (t) => { b.textContent = t; setTimeout(() => { b.textContent = "⬇ ดาวน์โหลด .mp4"; b.disabled = false; }, 5000); };
    b.addEventListener("click", async () => {
      const v = vid();
      if (!v) return say("ไม่พบตัวเล่น");
      b.disabled = true;
      b.textContent = "…";
      try {
        const r = await chrome.runtime.sendMessage({ fairyDl: v });
        say(r?.ok ? "เปิดแท็บดาวน์โหลดแล้ว" : (r?.err || "ไม่สำเร็จ"));
      } catch { say("รีเฟรชหน้า"); }
    });
    box.after(b);
  };
  add();
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
})();
