"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Ladder from "@/components/Ladder";
import VehiclePanel from "@/components/VehiclePanel";
import SchedulePanel from "@/components/SchedulePanel";
import RosterPanel from "@/components/RosterPanel";
import SettingsPage from "@/components/SettingsPage";
import { setLabelMode } from "@/lib/labels";
import RoutePicker from "@/components/RoutePicker";
import SearchMap from "@/components/SearchMap";
import LateView from "@/components/LateView";
import SwingsView from "@/components/SwingsView";
import ShuttleView from "@/components/ShuttleView";
import DetoursView from "@/components/DetoursView";
import { BottomNav, LeftNav, TopNav, VIEW_LABELS } from "@/components/Nav";
import { CloseIcon, PlusIcon, SaveIcon } from "@/components/Icons";
import { useLadderTabs } from "@/lib/useLadderTabs";

const NAV_KEY = "skate-lite:nav-collapsed";
const PICKER_KEY = "skate-lite:picker-open"; // remembered on this device
const POLL_MS = 10000;
const VIEWS = ["ladders", "late", "swings", "shuttle", "map", "detours", "settings"];

function NameInput({ initial, placeholder, onDone, onCancel, label }) {
  const [val, setVal] = useState(initial || "");
  return (
    <input
      className="tab-name-input"
      autoFocus
      value={val}
      placeholder={placeholder}
      aria-label={label}
      maxLength={60}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setVal(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onDone(val);
        if (e.key === "Escape") onCancel();
      }}
      onBlur={() => onDone(val)}
    />
  );
}

function TabBar({ tabs, current, isDirty, onSelect, onClose, onAdd, onSave, onRename }) {
  // editing: { id, mode: "save" | "rename" }
  const [editing, setEditing] = useState(null);
  const finish = (t, mode) => (name) => {
    setEditing(null);
    if (mode === "save") onSave(name);
    else if (name.trim()) onRename(t.id, name);
  };
  return (
    <div className="tab-bar" role="tablist" aria-label="Route ladder tabs">
      {tabs.map((t) => {
        const active = t.id === current?.id;
        const isEditing = editing?.id === t.id;
        return (
          <div key={t.id} className={`tab${active ? " tab--current" : ""}${isEditing ? " tab--editing" : ""}`}>
            {isEditing ? (
              <NameInput
                initial={editing.mode === "save" && t.title === "Untitled" ? t.routes.join(", ") : t.title}
                placeholder="Preset name"
                label={editing.mode === "save" ? "Name this preset" : "Rename tab"}
                onDone={finish(t, editing.mode)}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <button
                role="tab"
                aria-selected={active}
                className="tab-title"
                onClick={() => onSelect(t.id)}
                onDoubleClick={() => setEditing({ id: t.id, mode: "rename" })}
                title={`${t.title} (double-click to rename)`}
              >
                {t.title}{active && isDirty ? " *" : ""}
              </button>
            )}
            {active && !isEditing && (
              <button
                className="tab-icon"
                onClick={() => (t.presetId ? onSave() : setEditing({ id: t.id, mode: "save" }))}
                disabled={!t.routes.length}
                aria-label={t.presetId ? "Update preset" : "Save as preset"}
                title={t.presetId ? "Update preset" : "Save as preset"}
              >
                <SaveIcon size={13} />
              </button>
            )}
            <button className="tab-icon" onClick={() => onClose(t.id)} aria-label={`Close tab ${t.title}`}>
              <CloseIcon size={11} />
            </button>
          </div>
        );
      })}
      <button className="tab-add" onClick={onAdd} aria-label="New tab" title="New tab">
        <PlusIcon size={14} />
      </button>
    </div>
  );
}

export default function Home() {
  const [index, setIndex] = useState(null);
  const [routeData, setRouteData] = useState({});
  const [feed, setFeed] = useState({ vehicles: [], ghosts: [], fetched: null, error: null, sources: {} });
  // Settings (Skate-style): vehicle labels and adherence colors. From the account; applied right away.
  const [settings, setSettings] = useState({ ladderLabel: "vehicle", earlyColor: "blue" });
  setLabelMode(settings.ladderLabel);
  useEffect(() => { document.documentElement.dataset.adh = settings.earlyColor === "red" ? "early-red" : "early-blue"; }, [settings.earlyColor]);
  const [selVehicleId, setSelVehicleId] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [schedTarget, setSchedTarget] = useState(null); // block/run opened from the schedule
  const [rosterOpen, setRosterOpen] = useState(false);
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const [view, setView] = useState("ladders");
  const [pickerOpen, setPickerOpen] = useState(true);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const t = useLadderTabs();
  const [me, setMe] = useState(null);
  useEffect(() => {
    const loadMe = () =>
      fetch("/api/auth/me", { cache: "no-store" })
        .then((r) => (r.status === 401 ? (window.location.href = "/signin", null) : r.json()))
        .then((d) => { if (d) { setMe(d); if (d.settings) setSettings(d.settings); } })
        .catch(() => {});
    loadMe();
    const i = setInterval(loadMe, 5 * 60 * 1000);
    return () => clearInterval(i);
  }, []);
  const selected = t.selected;

  const requested = useRef(new Set()); // route files already loaded or loading
  const loadRoute = useCallback((id) => {
    if (!id || requested.current.has(id)) return;
    requested.current.add(id);
    fetch(`/data/r/${encodeURIComponent(id)}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d ? setRouteData((m) => (m[id] ? m : { ...m, [id]: d })) : requested.current.delete(id)))
      .catch(() => requested.current.delete(id));
  }, []);

  useEffect(() => {
    fetch("/data/routes.json").then((r) => r.json()).then(setIndex);
    const params = new URLSearchParams(window.location.search);
    const v = params.get("view");
    if (VIEWS.includes(v)) setView(v);
    try { setNavCollapsed(localStorage.getItem(NAV_KEY) === "1"); } catch {}

    // No pinch/double-tap zoom of the page on phones (maps still zoom on their own)
    const stop = (e) => e.preventDefault();
    document.addEventListener("gesturestart", stop, { passive: false });
    document.addEventListener("gesturechange", stop, { passive: false });
    return () => {
      document.removeEventListener("gesturestart", stop);
      document.removeEventListener("gesturechange", stop);
    };
  }, []);

  // Open the picker on first load only if the current tab is empty (or on wide screens)
  useEffect(() => {
    if (!t.ready) return;
    let saved = null;
    try { saved = localStorage.getItem(PICKER_KEY); } catch {}
    if (saved === "0" || saved === "1") { setPickerOpen(saved === "1"); return; }
    const narrow = window.matchMedia("(max-width: 800px), (max-height: 500px)").matches;
    setPickerOpen(!narrow || t.selected.length === 0);
  }, [t.ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!t.ready) return;
    const url = new URL(window.location.href);
    if (selected.length) url.searchParams.set("r", selected.join(",")); else url.searchParams.delete("r");
    if (view !== "ladders") url.searchParams.set("view", view); else url.searchParams.delete("view");
    window.history.replaceState(null, "", url);
    selected.forEach(loadRoute);
  }, [selected, view, t.ready, loadRoute]);

  const poll = useCallback(async () => {
    try {
      const r = await fetch("/api/vehicles", { cache: "no-store" });
      if (r.status === 401) { window.location.href = "/signin"; return; }
      const d = await r.json();
      setFeed({ vehicles: d.vehicles || [], ghosts: d.ghosts || [], fetched: d.fetched, error: d.error || null, sources: d.sources || {}, schedule: d.schedule || null });
    } catch (e) {
      setFeed((f) => ({ ...f, error: String(e) }));
    }
  }, []);

  useEffect(() => {
    poll();
    const a = setInterval(poll, POLL_MS);
    const b = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => { clearInterval(a); clearInterval(b); };
  }, [poll]);

  const byRoute = useMemo(() => {
    const m = {};
    for (const v of feed.vehicles) if (v.route) (m[v.route] ||= []).push(v);
    return m;
  }, [feed.vehicles]);
  const ghostsByRoute = useMemo(() => {
    const m = {};
    for (const g of feed.ghosts) (m[g.route] ||= []).push(g);
    return m;
  }, [feed.ghosts]);
  // Ghosts open in the vehicle panel (N/A), like Skate
  const openGhost = useCallback((g) => { setSchedTarget(null); setSelVehicleId(g.id); setPanelOpen(true); loadRoute(g.route); }, [loadRoute]);

  // Late View needs stop names for whichever routes have late buses
  useEffect(() => {
    if (view !== "late") return;
    new Set(feed.vehicles.filter((v) => v.adherence > 900 && v.route).map((v) => v.route)).forEach(loadRoute);
  }, [view, feed.vehicles, loadRoute]);

  // Active detours (MBTA alerts): for the Detours view and the warning sign on ladder route pills
  const [detours, setDetours] = useState({ list: null, error: "" });
  useEffect(() => {
    const load = () => fetch("/api/detours", { cache: "no-store" }).then((r) => r.json().then((d) => setDetours({ list: d.detours || [], error: r.ok ? "" : d.error || "Couldn't load detours" })))
      .catch(() => setDetours((d) => ({ ...d, error: "Couldn't load detours" })));
    load();
    const i = setInterval(load, 2 * 60 * 1000);
    return () => clearInterval(i);
  }, []);
  const detourRoutes = useMemo(() => new Set((detours.list || []).flatMap((d) => d.routes)), [detours.list]);

  const selVehicle = feed.vehicles.find((v) => v.id === selVehicleId) || feed.ghosts.find((g) => g.id === selVehicleId) || null;
  const selRoute = selVehicle?.route ? routeData[selVehicle.route] : null;

  const openVehicle = useCallback((v) => {
    setSelVehicleId(v.id);
    setPanelOpen(true);
    loadRoute(v.route);
  }, [loadRoute]);

  const changePicker = useCallback((open) => {
    setPickerOpen(open);
    try { localStorage.setItem(PICKER_KEY, open ? "1" : "0"); } catch {}
  }, []);

  const collapseNav = () => setNavCollapsed((c) => {
    try { localStorage.setItem(NAV_KEY, c ? "0" : "1"); } catch {}
    return !c;
  });

  const routes = index?.routes || [];
  const stale = !!feed.error || (feed.fetched && now - feed.fetched > 60);
  const liveText = feed.error ? "Live data unavailable" : feed.fetched ? `${feed.vehicles.length} buses` : "Connecting…";

  return (
    <div className="app">
      <TopNav title={view === "ladders" ? (t.current?.title && t.current.title !== "Untitled" ? t.current.title : "Route Ladders") : VIEW_LABELS[view]} liveText={liveText} stale={stale} onRefresh={poll} me={me} onMe={setMe} onOpenRoster={() => { setPanelOpen(false); setSchedTarget(null); setRosterOpen(true); }} onOpenSettings={() => setView("settings")} onOpenLate={() => setView("late")} swiftly={{ status: feed.sources.swiftly, detail: feed.sources.swiftlyDetail }} />
      <LeftNav view={view} onView={setView} collapsed={navCollapsed} onCollapse={collapseNav} />

      <main className="content">
        {stale && feed.fetched && (
          <div className="data-banner" role="status">
            {feed.error ? "Live bus data isn't coming through right now. Positions may be out of date." : "Live bus data is delayed. Positions may be out of date."}
          </div>
        )}
        {feed.schedule?.stale && (
          <div className="data-banner" role="status">
            This app&apos;s copy of the MBTA schedule ({feed.schedule.season}) ended {`${feed.schedule.ends.slice(4, 6)}/${feed.schedule.ends.slice(6, 8)}`}. Redeploy to load the new one; until then each day uses the same weekday from the last week it covers.
          </div>
        )}
        {view === "ladders" && (
          <div className={`ladder-page${pickerOpen ? " picker-visible" : ""}`}>
            <RoutePicker
              routes={routes}
              selected={selected}
              onToggle={t.toggleRoute}
              open={pickerOpen}
              onOpenChange={changePicker}
              loading={!index}
              presets={t.presets}
              onOpenPreset={t.openPreset}
              onDeletePreset={t.deletePreset}
              onRenamePreset={t.renamePreset}
            />
            <div className="ladder-main">
              <TabBar
                tabs={t.tabs}
                current={t.current}
                isDirty={t.isDirty}
                onSelect={t.selectTab}
                onClose={t.closeTab}
                onAdd={t.addTab}
                onSave={t.saveCurrentAsPreset}
                onRename={t.renameTab}
              />
              <div className="route-ladders">
                {selected.length === 0 && (
                  <div className="ladders-empty">
                    <p>Select routes from the route picker to see their ladders.</p>
                    <p className="legend">
                      <i className="early" /> Early <i className="ontime" /> On time <i className="late" /> Late
                    </p>
                  </div>
                )}
                {selected.map((id) =>
                  routeData[id] ? (
                    <Ladder
                      key={id}
                      route={routeData[id]}
                      vehicles={byRoute[id] || []}
                      ghosts={ghostsByRoute[id] || []}
                      onGhost={openGhost}
                      selectedId={selVehicleId}
                      onSelect={openVehicle}
                      onRemove={() => t.toggleRoute(id)}
                      detour={detourRoutes.has(id)}
                    />
                  ) : (
                    <section key={id} className="rl rl--loading">Loading {id}…</section>
                  )
                )}
              </div>
            </div>
          </div>
        )}
        {view === "late" && (
          <LateView vehicles={feed.vehicles} ghosts={feed.ghosts} onGhost={openGhost} now={now} routes={routes} routeData={routeData} selectedRoutes={selected} selectedId={selVehicleId} onSelect={openVehicle} />
        )}
        {view === "swings" && (
          <SwingsView vehicles={feed.vehicles} now={now} routes={routes} selectedRoutes={selected} onSelect={openVehicle}
            onBlock={(block) => { setPanelOpen(false); setSchedTarget({ kind: "block", block, date: null }); }} />
        )}
        {view === "shuttle" && <ShuttleView vehicles={feed.vehicles} selectedId={selVehicleId} onSelect={openVehicle} />}
        {view === "detours" && <DetoursView detours={detours.list} error={detours.error} routes={routes} selectedRoutes={selected} />}
        {view === "settings" && <SettingsPage settings={settings} onChange={setSettings} />}
        {view === "map" && (
          <SearchMap vehicles={feed.vehicles} routes={routes} routeData={routeData} selectedId={selVehicleId} onSelect={openVehicle} now={now} loadRoute={loadRoute}
            onOpenSchedule={(t) => { setPanelOpen(false); setSchedTarget(t); }} />
        )}
      </main>

      <BottomNav view={view} onView={setView} />

      {rosterOpen && (
        <>
          <div className="pp-dim" onClick={() => setRosterOpen(false)} />
          <RosterPanel vehicles={feed.vehicles} onClose={() => setRosterOpen(false)} onOpenVehicle={(v) => { setRosterOpen(false); openVehicle(v); }} onChanged={poll} />
        </>
      )}
      {schedTarget && !panelOpen && (
        <>
          <div className="pp-dim" onClick={() => setSchedTarget(null)} />
          <SchedulePanel target={schedTarget} vehicles={feed.vehicles} routes={routes} onClose={() => setSchedTarget(null)}
            onOpenVehicle={(v) => { setSchedTarget(null); openVehicle(v); }} />
        </>
      )}
      {selVehicle && panelOpen && <div className="pp-dim" onClick={() => { setPanelOpen(false); setSelVehicleId(null); }} />}
      {selVehicle && panelOpen && (
        <VehiclePanel
          vehicle={selVehicle}
          route={selRoute}
          now={now}
          onClose={() => { setPanelOpen(false); setSelVehicleId(null); }}
          onOpenMap={() => { setPanelOpen(false); setView("map"); }}
          me={me}
          onChanged={poll}
        />
      )}
    </div>
  );
}
