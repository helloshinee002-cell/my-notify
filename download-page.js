// Saves a 037 movie (list of PNG-wrapped TS segments from download.js) as one .mp4.
// Streams to disk: fetch a few segments ahead, strip the fake header (ts.js), remux with mux.js,
// write in order. The file is a fragmented MP4 (init once, then moof+mdat per segment).
const $ = (id) => document.getElementById(id);
const job = new URLSearchParams(location.search).get("job");
const AHEAD = 4;

function fail(text) {
  $("status").textContent = text;
  $("status").className = "err";
  document.title = "ดาวน์โหลดไม่สำเร็จ";
}

async function fetchSeg(url) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { referrerPolicy: "no-referrer" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const b = new Uint8Array(await r.arrayBuffer());
      const at = tsStart(b);
      if (at < 0) throw new Error("ไม่ใช่ไฟล์วิดีโอ");
      return b.subarray(at);
    } catch (e) {
      if (i >= 2) throw e;
      await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
    }
  }
}

async function run({ title, segments }) {
  const safe = title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "").trim().slice(0, 120) || "video";
  let handle;
  try {
    handle = await showSaveFilePicker({ suggestedName: safe + ".mp4", types: [{ description: "MP4", accept: { "video/mp4": [".mp4"] } }] });
  } catch { return; } // picker cancelled
  $("go").disabled = true;
  const out = await handle.createWritable();
  const tm = new muxjs.mp4.Transmuxer({ remux: true });
  let pending = [];
  let wroteInit = false;
  tm.on("data", (s) => {
    if (!wroteInit) { pending.push(s.initSegment); wroteInit = true; }
    pending.push(s.data);
  });
  $("bar").hidden = false;
  $("bar").max = segments.length;
  let bytes = 0;
  const queue = segments.slice(0, AHEAD).map(fetchSeg);
  try {
    for (let i = 0; i < segments.length; i++) {
      if (i + AHEAD < segments.length) queue.push(fetchSeg(segments[i + AHEAD]));
      const seg = await queue[i];
      queue[i] = null; // let it be collected
      tm.push(seg);
      tm.flush();
      if (i === 0 && !wroteInit) throw new Error("อ่านภาพ/เสียงจากไฟล์ไม่ได้");
      for (const p of pending) { await out.write(p); bytes += p.byteLength; }
      pending = [];
      $("bar").value = i + 1;
      const pct = Math.floor(((i + 1) / segments.length) * 100);
      $("status").textContent = `${i + 1} / ${segments.length} ส่วน · ${(bytes / 1048576).toFixed(0)} MB · ${pct}%`;
      document.title = pct + "% " + title;
    }
    await out.close();
    $("status").textContent = `เสร็จแล้ว · ${(bytes / 1048576).toFixed(0)} MB · ${handle.name}`;
    document.title = "เสร็จแล้ว " + title;
    chrome.storage.session.remove(job);
  } catch (e) {
    await out.close().catch(() => {}); // keep what was written; it plays up to that point
    fail("หยุดที่ส่วนที่ " + ($("bar").value + 1) + ": " + (e.message || e) + " (ไฟล์ที่ได้ เล่นได้ถึงตรงนั้น)");
  }
}

chrome.storage.session.get(job).then((all) => {
  const data = all[job];
  if (!data) return fail("ไม่พบรายการ กดปุ่ม ⬇ ในตัวเล่นอีกครั้ง");
  $("title").textContent = data.title;
  $("info").textContent = `${data.segments.length} ส่วน`;
  document.title = data.title;
  $("go").disabled = false;
  $("go").addEventListener("click", () => run(data));
});
