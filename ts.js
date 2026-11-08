// 037's movie segments are MPEG-TS behind a fake 1x1 PNG header (67 bytes when checked).
// Returns where the TS starts: the first 0x47 sync byte that repeats every 188 bytes, or -1.
function tsStart(b) {
  for (let i = 0; i + 376 < b.length && i < 4096; i++) {
    if (b[i] === 0x47 && b[i + 188] === 0x47 && b[i + 376] === 0x47) return i;
  }
  return -1;
}

if (typeof module !== "undefined") module.exports = { tsStart };
