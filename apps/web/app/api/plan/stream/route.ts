import { type NextRequest } from "next/server";
import {
  generateLocalDeterministicItinerary,
  type PlanRequest
} from "../../../../lib/itinerary-planner";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body: PlanRequest = await request.json();

    // 1. Try forwarding to Python FastAPI AI service
    try {
      const aiServiceUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);

      const aiRes = await fetch(`${aiServiceUrl}/api/v1/plan/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (aiRes.ok && aiRes.body) {
        return new Response(aiRes.body, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive"
          }
        });
      }
    } catch {
      // Python AI service unavailable; fall back to local readable stream below
    }

    // 2. Local deterministic streaming fallback
    const fullPlan = generateLocalDeterministicItinerary(body);
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        // Start event
        const startPayload = {
          title: fullPlan.title,
          duration_days: fullPlan.duration_days,
          total_days: fullPlan.days.length
        };
        controller.enqueue(encoder.encode(`event: start\ndata: ${JSON.stringify(startPayload)}\n\n`));

        // Progressive day streaming
        for (const day of fullPlan.days) {
          await new Promise((resolve) => setTimeout(resolve, 60));
          controller.enqueue(encoder.encode(`event: day\ndata: ${JSON.stringify(day)}\n\n`));
        }

        // Done event
        controller.enqueue(encoder.encode(`event: done\ndata: ${JSON.stringify(fullPlan)}\n\n`));
        controller.close();
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive"
      }
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Stream error";
    return new Response(`event: error\ndata: ${JSON.stringify({ error: msg })}\n\n`, {
      headers: { "Content-Type": "text/event-stream" },
      status: 500
    });
  }
}
