// Daily check (Vercel Cron, see vercel.json): has the MBTA published a newer schedule than this
// deploy was built with? If so, trigger a redeploy through a Vercel Deploy Hook, so the app
// picks up new seasons and schedule changes without anyone pushing code.
//   CRON_SECRET      - Vercel sends it as "Authorization: Bearer <secret>"; other callers are refused
//   DEPLOY_HOOK_URL  - the project's Deploy Hook (Vercel > Settings > Git > Deploy Hooks)
import { lastIndexedDate, load, todayServiceDate } from "@/lib/adherence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const GTFS_URL = process.env.GTFS_URL || "https://cdn.mbta.com/MBTA_GTFS.zip";

export async function GET(req) {
  const secret = (process.env.CRON_SECRET || "").trim();
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }
  const idx = load();
  const built = idx?.gtfsModified || "";
  let published = "";
  try {
    const r = await fetch(GTFS_URL, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(8000) });
    published = r.headers.get("last-modified") || "";
  } catch {}
  const today = todayServiceDate(Math.floor(Date.now() / 1000));
  const last = idx ? lastIndexedDate(idx) : "";
  const newer = !!published && published !== built;
  const runningOut = !!last && today >= last; // calendar about to end: rebuild even if unsure
  const hook = (process.env.DEPLOY_HOOK_URL || "").trim();
  let redeploy = "not needed";
  if (newer || runningOut || !idx) {
    if (!hook) redeploy = "needed, but DEPLOY_HOOK_URL isn't set";
    else {
      const r = await fetch(hook, { method: "POST" }).catch(() => null);
      redeploy = r?.ok ? "started" : `failed (${r?.status ?? "no response"})`;
    }
  }
  return Response.json({ season: idx?.rating || "", built, published, scheduleEnds: last, today, redeploy }, { headers: { "Cache-Control": "no-store" } });
}
