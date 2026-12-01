// Small helpers shared by the vehicle panel and the search card.
function distM(aLat, aLon, bLat, bLon) {
  const k = Math.PI / 180;
  const x = (bLon - aLon) * k * Math.cos(((aLat + bLat) / 2) * k);
  const y = (bLat - aLat) * k;
  return Math.sqrt(x * x + y * y) * 6371000;
}

/** Nearest stop on the bus's route pattern, for "Current location". */
export function nearestStop(pattern, v) {
  let best = null, bestD = Infinity;
  if (v?.lat == null || v?.lon == null) return null;
  for (const s of pattern?.stops || []) {
    if (s.lat == null) continue;
    const d = distM(v.lat, v.lon, s.lat, s.lon);
    if (d < bestD) { bestD = d; best = s; }
  }
  return best ? { name: best.name, d: bestD } : null;
}

export function currentLocationText(pattern, v) {
  const near = nearestStop(pattern, v);
  if (near) return near.name;
  return v?.lat != null ? `${v.lat.toFixed(4)}, ${v.lon.toFixed(4)}` : "Not available";
}

export function directionsUrl(v) {
  const apple = typeof navigator !== "undefined" && /iPhone|iPad|Macintosh/.test(navigator.userAgent);
  return apple
    ? `https://maps.apple.com/?daddr=${v.lat},${v.lon}&dirflg=d`
    : `https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lon}`;
}

/** "Shuttle" for buses on special 999 runs with no route. */
export const isShuttle = (v) => /^999-/.test(String(v?.run || ""));
