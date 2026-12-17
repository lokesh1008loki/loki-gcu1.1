import type { NextRequest } from "next/server";

const aura = "https://seomanager.site/gcu-scrapling/api";

export async function postToScraper(req: NextRequest, path: string, body: unknown) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  let base = aura;
  if (process.env.VERCEL) {
    // Vercel injects this per invocation. Aura verifies the production project and signature.
    const identity = req.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
    if (!identity) throw new Error("Flight service identity unavailable");
    headers.Authorization = `Bearer ${identity}`;
  } else {
    if (!process.env.SCRAPER_API_KEY) throw new Error("Flight service key unavailable");
    headers["X-API-Key"] = process.env.SCRAPER_API_KEY;
    if (process.env.SCRAPER_API_URL) {
      base = process.env.SCRAPER_API_URL.replace(/\/+$/, "") + "/api";
    }
  }
  return fetch(`${base}/${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(50_000),
  });
}
