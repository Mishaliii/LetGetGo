import { NextResponse, type NextRequest } from "next/server";
import {
  generateLocalDeterministicItinerary,
  type PlanRequest,
  type PlanResponse
} from "../../../lib/itinerary-planner";

export async function POST(request: NextRequest) {
  try {
    const body: PlanRequest = await request.json();

    // Attempt to call Python FastAPI AI Service if running
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const aiServiceUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";
      const aiRes = await fetch(`${aiServiceUrl}/api/v1/plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (aiRes.ok) {
        const data: PlanResponse = await aiRes.json();
        return NextResponse.json(data);
      }
    } catch {
      // Service offline or timeout; gracefully fall back to local deterministic generator
    }

    const fallbackPlan = generateLocalDeterministicItinerary(body);
    return NextResponse.json(fallbackPlan);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal error generating plan";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
