// Active bus detours, from the MBTA's public alerts (effect DETOUR). Cached for two minutes.
import { getSession, json } from "@/lib/authServer";
import { liveJson } from "@/lib/liveFetch";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const API = (process.env.API_URL || "https://api-v3.mbta.com/").replace(/\/?$/, "/");
const KEY = (process.env.API_KEY || process.env.MBTA_API_KEY || "").trim();

export async function GET(req) {
  const s = await getSession(req);
  if (!s) return json({ error: "Sign in required" }, 401);
  const url = `${API}alerts?filter[route_type]=3&filter[datetime]=NOW`;
  const res = await liveJson(url, { ttlMs: 120000, headers: { Accept: "application/vnd.api+json", ...(KEY ? { "x-api-key": KEY } : {}) } }).catch(() => null);
  if (!res?.ok || !res.body?.data) return json({ error: "MBTA alerts aren't available right now", detours: [] }, 502);
  const detours = res.body.data
    .filter((a) => a.attributes?.effect === "DETOUR")
    .map((a) => {
      const at = a.attributes;
      const ents = at.informed_entity || [];
      const routes = [...new Set(ents.map((e) => e.route).filter(Boolean))];
      const dirs = [...new Set(ents.map((e) => e.direction_id).filter((d) => d != null))];
      const start = (at.active_period || []).map((p) => p.start).filter(Boolean).sort()[0] || null;
      const ends = (at.active_period || []).map((p) => p.end);
      const end = ends.includes(null) ? null : ends.sort().slice(-1)[0] || null;
      return { id: a.id, routes, dirs, header: at.header, description: at.description || "", cause: at.cause || "", start, end, updated: at.updated_at || null, timeframe: at.timeframe || "" };
    })
    .sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
  return json({ detours }, 200, { "Cache-Control": "private, no-store" });
}
