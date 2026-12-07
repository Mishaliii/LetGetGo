import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  buildLocalChatFallback,
  checkWebChatRateLimit,
  fetchWebGroundingBundle,
  scrubChatPii
} from "../../../lib/chat-grounding";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1500)
});

const ChatRequestSchema = z.object({
  messages: z.array(ChatMessageSchema).min(1).max(20),
  sessionId: z.string().max(128).optional(),
  pageContext: z.string().max(120).optional()
});

function buildLocalSseResponse(
  rawQuery: string,
  bundle: Awaited<ReturnType<typeof fetchWebGroundingBundle>>,
  pageContext?: string
): Response {
  const { reply, meta } = buildLocalChatFallback(rawQuery, bundle, pageContext);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(
        encoder.encode(
          `event: sources\ndata: ${JSON.stringify({ sources: meta.sources })}\n\n`
        )
      );

      const words = reply.split(" ");
      for (let i = 0; i < words.length; i += 6) {
        const segment =
          words.slice(i, i + 6).join(" ") + (i + 6 < words.length ? " " : "");
        controller.enqueue(
          encoder.encode(`event: delta\ndata: ${JSON.stringify({ text: segment })}\n\n`)
        );
        await new Promise((resolve) => setTimeout(resolve, 12));
      }

      controller.enqueue(
        encoder.encode(`event: done\ndata: ${JSON.stringify(meta)}\n\n`)
      );
      controller.close();
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}

export async function POST(request: NextRequest) {
  try {
    const jsonBody = await request.json();
    const parsed = ChatRequestSchema.safeParse(jsonBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid question (1-1500 characters)." },
        { status: 400 }
      );
    }

    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "local-client";
    const rateCheck = checkWebChatRateLimit(
      parsed.data.sessionId || clientIp,
      20
    );
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Too many messages right now. Please wait ${rateCheck.retryAfterSeconds}s and try again.`
        },
        { status: 429 }
      );
    }

    const userMessages = parsed.data.messages.filter((m) => m.role === "user");
    const rawQuery = userMessages[userMessages.length - 1]?.content ?? "";
    const groundingBundle = await fetchWebGroundingBundle();

    // Forward scrubbed messages + live grounded DB context to Python FastAPI AI service
    const aiServiceUrl = (
      process.env.AI_SERVICE_URL || "http://127.0.0.1:8000"
    ).replace(/\/$/, "");

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const aiRes = await fetch(`${aiServiceUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.AI_SERVICE_SHARED_SECRET
            ? { "X-AI-Service-Secret": process.env.AI_SERVICE_SHARED_SECRET }
            : {})
        },
        body: JSON.stringify({
          messages: parsed.data.messages.map((m) => ({
            role: m.role,
            content: scrubChatPii(m.content)
          })),
          session_id: parsed.data.sessionId,
          page_context: parsed.data.pageContext,
          grounding_context: groundingBundle
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (aiRes.ok && aiRes.body) {
        return new Response(aiRes.body, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive"
          }
        });
      }
    } catch {
      // Python AI service unavailable or timed out; stream local DB-grounded fallback below
    }

    return buildLocalSseResponse(
      rawQuery,
      groundingBundle,
      parsed.data.pageContext
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to handle chat request";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
