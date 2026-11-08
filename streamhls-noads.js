// 037-hdd.com's player (playlist.streamhls1688.com/embed/…) asks
// GET /api/player/<id>/session and gets ad_gate.ads = [gambling clips] before the movie
// (mp4s until Oct 2026, now HLS /ad-playlists/<uuid>/master.m3u8; same `ads` key).
// adgate-player.js skips straight to completeGate() when ads is empty, so empty it here.
// gate_token is left alone: POST /playback needs it.
// The server used to hold playback ~12 s (425 AD_GATE_NOT_READY); by Nov 2026 it sends
// min_gate_seconds 0. A slow start now is the server building an old movie's playlist (~2 min, once).
// Runs in the page's MAIN world at document_start, before adgate-player.js.
(() => {
  const realFetch = window.fetch;
  const isSession = (u) => /\/api\/player\/[^/]+\/session(\?|$)/.test(u);
  window.fetch = async function (input, init) {
    const res = await realFetch.apply(this, arguments);
    const url = typeof input === "string" ? input : (input && (input.url || input.href)) || "";
    if (!isSession(url)) return res;
    let j;
    try { j = await res.clone().json(); } catch { return res; }
    const g = j && j.ad_gate;
    if (!g) return res;
    g.ads = [];
    g.min_gate_seconds = 0;
    if (g.popup) g.popup.enabled = false;
    return new Response(JSON.stringify(j), { status: res.status, statusText: res.statusText, headers: res.headers });
  };
})();
