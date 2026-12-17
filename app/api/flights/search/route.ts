import { NextRequest, NextResponse } from "next/server";
import { postToScraper } from "../scraper";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60; // Allow sufficient time for live Booking.com scrape

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const response = await postToScraper(req, "search", {
      from: body.from,
      to: body.to,
      depart: body.depart,
      return: body.return || null,
      type: body.type || "ONEWAY",
      cabin_class: body.cabin_class || "ECONOMY",
      adults: Number(body.adults) || 1,
      children: Number(body.children) || 0,
      children_ages: Array.isArray(body.children_ages) ? body.children_ages : [],
      direct_only: Boolean(body.direct_only),
      currency: "USD",
      force_refresh: Boolean(body.force_refresh)
    });

    if (!response.ok) {
      console.error("Flight service returned HTTP", response.status);
      return NextResponse.json({ error: "Flight search service unavailable" }, { status: 502 });
    }
    const headers: Record<string, string> = response.headers.get("x-gcu-origin") === "aura" ? { "X-GCU-Origin": "aura" } : {};
    return NextResponse.json(await response.json(), { headers });
  } catch (error) {
    console.error("Flight search request failed", error instanceof Error ? error.name : "Error");
    return NextResponse.json({ error: "Flight search service unavailable" }, { status: 502 });
  }
}
