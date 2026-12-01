"use client";
// Shuttle Map, like Skate's: buses working special runs (999-xxxx), e.g. rail replacement
// shuttles. Pick a run to see only its buses.
import { useEffect, useMemo, useRef, useState } from "react";
import { TILE_OPTS, TILE_URL, vehicleMarkerHtml } from "@/lib/mapStyle";
import { isShuttle } from "@/lib/vehicleInfo";

export default function ShuttleView({ vehicles, selectedId, onSelect }) {
  const el = useRef(null), map = useRef(null), Lref = useRef(null), layer = useRef(null);
  const [ready, setReady] = useState(false);
  const [run, setRun] = useState("all");
  const shuttles = useMemo(() => vehicles.filter(isShuttle), [vehicles]);
  const runs = useMemo(() => {
    const m = new Map();
    for (const v of shuttles) m.set(v.run, (m.get(v.run) || 0) + 1);
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [shuttles]);
  const shown = run === "all" ? shuttles : shuttles.filter((v) => v.run === run);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    let dead = false;
    import("leaflet").then(({ default: L }) => {
      if (dead || !el.current || map.current) return;
      Lref.current = L;
      map.current = L.map(el.current, { zoomControl: false }).setView([42.355, -71.07], 11);
      L.control.zoom({ position: "topright" }).addTo(map.current);
      L.tileLayer(TILE_URL, TILE_OPTS).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);
      setReady(true);
    });
    return () => { dead = true; map.current?.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    const L = Lref.current;
    if (!ready || !L) return;
    layer.current.clearLayers();
    for (const v of shown) {
      if (v.lat == null) continue;
      const sel = v.id === selectedId;
      L.marker([v.lat, v.lon], { icon: L.divIcon({ className: "", html: vehicleMarkerHtml(v, { selected: sel, primary: true }), iconSize: [26, 26], iconAnchor: [13, 13] }), keyboard: false })
        .on("click", () => onSelectRef.current(v)).addTo(layer.current);
    }
  }, [shown, selectedId, ready]);
  const fit = () => {
    const pts = shown.filter((v) => v.lat != null).map((v) => [v.lat, v.lon]);
    if (pts.length && map.current) map.current.fitBounds(pts, { padding: [40, 40], maxZoom: 14 });
  };
  useEffect(() => { if (ready) fit(); }, [run, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="shuttle">
      <div className="shuttle-list">
        <div className="shuttle-head">Run #</div>
        <button className={`shuttle-run${run === "all" ? " is-on" : ""}`} onClick={() => setRun("all")}>
          <span>All specials (999*)</span><b>{shuttles.length}</b>
        </button>
        {runs.map(([r, n]) => (
          <button key={r} className={`shuttle-run${run === r ? " is-on" : ""}`} onClick={() => setRun(r)}>
            <span>Special {r.replace("-", " ")}</span><b>{n}</b>
          </button>
        ))}
        {!shuttles.length && <p className="shuttle-empty">No buses are on special 999 runs right now. Shuttle buses show up here when Swiftly reports a 999 run.</p>}
      </div>
      <div className="shuttle-map" ref={el} />
    </div>
  );
}
