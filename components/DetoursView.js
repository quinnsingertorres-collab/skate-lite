"use client";
// Detours view: active bus detours from the MBTA's public alerts. Routes with a detour also get a
// warning sign on their ladder.
import { useState } from "react";

const when = (iso) => iso ? new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }) : "—";
const titleCase = (s) => String(s || "").toLowerCase().replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export default function DetoursView({ detours, error, routes, selectedRoutes }) {
  const [scope, setScope] = useState(selectedRoutes.length ? "selected" : "all");
  const [open, setOpen] = useState(null);
  const nameOf = (id) => routes.find((r) => r.id === id)?.name || id;
  const rows = (detours || []).filter((d) => scope === "all" || d.routes.some((r) => selectedRoutes.includes(r)));
  return (
    <div className="late-view dt-view">
      <div className="late-head">
        <h1>Detours</h1>
        <div className="late-scope" role="radiogroup" aria-label="Which routes">
          <button role="radio" aria-checked={scope === "selected"} className={scope === "selected" ? "is-on" : ""} onClick={() => setScope("selected")} disabled={!selectedRoutes.length}>My routes{selectedRoutes.length ? ` (${selectedRoutes.length})` : ""}</button>
          <button role="radio" aria-checked={scope === "all"} className={scope === "all" ? "is-on" : ""} onClick={() => setScope("all")}>All routes</button>
        </div>
      </div>
      <section className="late-panel">
        <h2>Active detours <span>{detours ? rows.length : "…"}</span></h2>
        {error && <p className="late-empty">{error}</p>}
        {detours && !rows.length && !error && <p className="late-empty">No active detours on these routes.</p>}
        {rows.length > 0 && (
          <div className="late-table-wrap">
            <table className="late-table dt-table">
              <thead><tr><th>Route</th><th>Detour</th><th className="hide-sm">Cause</th><th className="hide-sm">Started</th><th className="hide-sm">Updated</th></tr></thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id} onClick={() => setOpen(open === d.id ? null : d.id)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setOpen(open === d.id ? null : d.id)}>
                    <td className="dt-routes">{d.routes.slice(0, 6).map((r) => <span key={r} className="route-pill">{nameOf(r)}</span>)}{d.routes.length > 6 && <small> +{d.routes.length - 6}</small>}</td>
                    <td>
                      <div className="dt-head">{d.header}</div>
                      {open === d.id && d.description && <div className="dt-desc">{d.description}</div>}
                    </td>
                    <td className="hide-sm">{titleCase(d.cause) || "—"}</td>
                    <td className="hide-sm nowrap">{when(d.start)}</td>
                    <td className="hide-sm nowrap">{when(d.updated)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="dt-note">From the MBTA&apos;s public service alerts. Tap a detour for details.</p>
      </section>
    </div>
  );
}
