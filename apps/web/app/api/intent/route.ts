import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { classifyIntentLocally, type IntentResponse } from "../../../lib/intent-router";

const IntentRequestSchema = z.object({
  query: z.string().min(1, "Query is required")
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parseResult = IntentRequestSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const query = parseResult.data.query.trim();

    // Attempt to call Python FastAPI AI Service if available, with a fast 2.5s timeout
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);

      const aiServiceUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";
      const aiRes = await fetch(`${aiServiceUrl}/api/v1/intent-router`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (aiRes.ok) {
        const data: IntentResponse = await aiRes.json();
        return NextResponse.json(data);
      }
    } catch {
      // Python AI service offline or timed out; deterministic instant fallback below
    }

    // Instant local keyword fallback
    const localResult = classifyIntentLocally(query);
    return NextResponse.json(localResult);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
