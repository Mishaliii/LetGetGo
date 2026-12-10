"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  ExternalLink,
  MessageCircle,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  X
} from "lucide-react";
import { Logo } from "@letgetgo/ui";
import type {
  ChatDoneMeta,
  ChatEntityType,
  ChatSourceChip,
  ChatWhatsAppHandoff
} from "../lib/chat-grounding";

interface UiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSourceChip[];
  whatsappHandoff?: ChatWhatsAppHandoff | null;
  isStreaming?: boolean;
  isFallback?: boolean;
  isTimeoutFallback?: boolean;
}

const STARTER_QUESTIONS = [
  "What places to see and eat in Munnar?",
  "Show stays in Fort Kochi with prices",
  "Cab transfer fare from COK airport to Munnar",
  "Tell me about Alappuzha packages"
];

const ENTITY_LABELS: Record<ChatEntityType, string> = {
  destination: "Destination",
  place: "Place",
  stay: "Stay",
  transfer: "Transfer",
  package: "Package"
};

function renderFormattedChatLine(line: string): React.ReactNode {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-navy">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedChatBody(text: string): React.ReactNode {
  const lines = text.split(/\r?\n/);
  return lines.map((line, idx) => (
    <React.Fragment key={idx}>
      {renderFormattedChatLine(line)}
      {idx < lines.length - 1 ? <br /> : null}
    </React.Fragment>
  ));
}

async function streamChatAnswer(params: {
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  sessionId: string;
  pageContext: string;
  signal: AbortSignal;
  onSources: (sources: ChatSourceChip[]) => void;
  onDelta: (chunk: string) => void;
  onError: (errText: string) => void;
  onDone: (meta: ChatDoneMeta) => void;
}) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: params.messages,
      sessionId: params.sessionId,
      pageContext: params.pageContext
    }),
    signal: params.signal
  });

  if (!response.ok || !response.body) {
    let serverError = "Unable to reach the Kerala travel assistant right now.";
    try {
      const errJson = (await response.json()) as { error?: string };
      if (errJson?.error) serverError = errJson.error;
    } catch {
      // Ignore non-JSON error body
    }
    throw new Error(serverError);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let currentEvent = "message";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (line.startsWith("event:")) {
        currentEvent = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        const rawData = line.slice(5).trim();
        if (!rawData) continue;

        try {
          const payload = JSON.parse(rawData) as Record<string, unknown>;
          if (currentEvent === "sources" && Array.isArray(payload.sources)) {
            params.onSources(payload.sources as ChatSourceChip[]);
          } else if (currentEvent === "delta" && typeof payload.text === "string") {
            params.onDelta(payload.text);
          } else if (currentEvent === "error") {
            const errText =
              typeof payload.error === "string"
                ? payload.error
                : "Assistant request could not complete.";
            params.onError(errText);
          } else if (currentEvent === "done") {
            params.onDone(payload as unknown as ChatDoneMeta);
          }
        } catch {
          // Ignore malformed SSE chunk
        }
      }
    }
  }
}

export function ChatWidget() {
  const pathname = usePathname() || "/";
  const isPortalRoute =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/supplier") ||
    pathname.startsWith("/unauthorized");
  const panelId = useId();
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const wasOpenRef = useRef(false);
  const msgCounterRef = useRef(0);

  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<UiChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sessionId] = useState(
    () => `web-${Math.random().toString(36).slice(2, 10)}`
  );

  // Offset above the mobile WhatsApp CTA (and above booking bottom bars on checkout pages)
  const isBookingPath =
    pathname.includes("/book") || pathname.includes("/checkout");
  const mobileBottomClass = isBookingPath
    ? "bottom-[calc(9.25rem+env(safe-area-inset-bottom,0px))]"
    : "bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))]";

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Focus management: focus input on open, return focus to bubble button on close,
  // trap Tab within open dialog, and close on Escape.
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const focusTarget = inputRef.current ?? closeBtnRef.current;
      focusTarget?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setIsOpen(false);
          return;
        }
        if (event.key !== "Tab" || !panelRef.current) return;

        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const active = document.activeElement;

        if (event.shiftKey && (active === first || !panelRef.current.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !panelRef.current.contains(active))) {
          event.preventDefault();
          first.focus();
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  async function sendQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage(null);
    setInputValue("");
    setIsLoading(true);

    msgCounterRef.current += 1;
    const userId = `u-${msgCounterRef.current}`;
    msgCounterRef.current += 1;
    const assistantId = `a-${msgCounterRef.current}`;

    const userMsg: UiChatMessage = {
      id: userId,
      role: "user",
      content: trimmed
    };
    const placeholderAssistant: UiChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      sources: [],
      isStreaming: true
    };

    const nextHistory = [...messages, userMsg];
    setMessages([...nextHistory, placeholderAssistant]);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChatAnswer({
        messages: nextHistory.map((m) => ({
          role: m.role,
          content: m.content
        })),
        sessionId,
        pageContext: pathname === "/" ? "Home" : pathname,
        signal: controller.signal,
        onSources: (nextSources) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, sources: nextSources } : m
            )
          );
        },
        onDelta: (chunk) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: `${m.content}${chunk}` } : m
            )
          );
        },
        onError: (errText) => {
          setErrorMessage(errText);
        },
        onDone: (doneMeta) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content:
                      m.content ||
                      "I don't have that yet. Please ask our local desk on WhatsApp.",
                    sources: doneMeta.sources ?? m.sources ?? [],
                    whatsappHandoff: doneMeta.whatsapp_handoff ?? null,
                    isStreaming: false,
                    isFallback: Boolean(doneMeta.fallback_used),
                    isTimeoutFallback: Boolean(doneMeta.timed_out)
                  }
                : m
            )
          );
        }
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId && m.isStreaming ? { ...m, isStreaming: false } : m
        )
      );
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === "AbortError") {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : "Network timeout or server error while loading answer.";
        setErrorMessage(msg);
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
      }
    } finally {
      setIsLoading(false);
    }
  }

  function handleFormSubmit(event: React.FormEvent) {
    event.preventDefault();
    void sendQuestion(inputValue);
  }

  if (isPortalRoute) {
    return null;
  }

  return (
    <div className="print:hidden">
      {/* Floating Chat Trigger Bubble */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close Kerala travel assistant" : "Open Kerala travel assistant"}
        aria-expanded={isOpen}
        aria-controls={panelId}
        data-testid="chat-widget-bubble"
        className={`fixed ${mobileBottomClass} right-4 md:bottom-6 md:right-6 z-40 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-xl ring-2 ring-white transition-all duration-200 hover:bg-mid-blue hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy min-h-[44px]`}
      >
        {isOpen ? (
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{isOpen ? "Close Chat" : "Kerala Assistant"}</span>
      </button>

      {/* Expandable Grounded Chat Panel */}
      {isOpen && (
        <section
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-testid="chat-widget-panel"
          className="fixed bottom-4 right-3 left-3 sm:left-auto sm:right-6 sm:bottom-20 z-50 flex max-h-[80vh] sm:w-[24rem] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl"
        >
          {/* Header */}
          <header className="border-b border-line bg-white px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Logo size="xs" />
                <span
                  id={titleId}
                  className="text-xs font-semibold uppercase tracking-wide text-navy truncate"
                >
                  Kerala Assistant
                </span>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      abortRef.current?.abort();
                      setMessages([]);
                      setErrorMessage(null);
                    }}
                    aria-label="Reset conversation"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-ground hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Kerala travel assistant"
                  data-testid="chat-widget-close"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-ground hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p
              data-testid="chat-widget-disclaimer"
              className="mt-2 rounded-lg bg-ground px-2.5 py-1.5 text-[11px] leading-snug text-ink"
            >
              AI assistant. It can be wrong. Check prices and availability before booking.
            </p>
          </header>

          {/* Messages & Starters */}
          <div
            role="log"
            aria-live="polite"
            aria-label="Chat messages"
            className="min-h-0 flex-1 overflow-y-auto px-4 py-3 pb-4 space-y-3 bg-white"
          >
            {messages.length === 0 && (
              <div data-testid="chat-starter-list" className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
                  <Sparkles className="h-3.5 w-3.5 text-mid-blue" aria-hidden="true" />
                  Try asking about our Kerala catalogue:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendQuestion(q)}
                      className="rounded-full border border-line bg-ground px-3 py-1.5 text-left text-xs font-medium text-navy transition-colors hover:border-navy hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                data-testid={
                  msg.role === "user" ? "chat-message-user" : "chat-message-assistant"
                }
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-navy text-white rounded-br-sm"
                      : "bg-ground text-ink rounded-bl-sm"
                  }`}
                >
                  {msg.content
                    ? msg.role === "assistant"
                      ? renderFormattedChatBody(msg.content)
                      : msg.content
                    : msg.isStreaming
                      ? "Checking LetGetGo database..."
                      : ""}
                </div>

                {/* Grounded Source Chips under each assistant answer */}
                {msg.role === "assistant" &&
                  msg.sources &&
                  msg.sources.length > 0 && (
                    <div
                      data-testid="chat-source-chips"
                      className="mt-1.5 flex flex-wrap gap-1.5 max-w-[95%]"
                    >
                      {msg.sources.map((src) => (
                        <Link
                          key={src.id}
                          href={src.href}
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-0.5 text-[11px] font-medium text-navy hover:border-navy hover:bg-ground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                        >
                          <span className="text-muted">
                            {ENTITY_LABELS[src.type]}:
                          </span>
                          <span>{src.label}</span>
                          <ExternalLink className="h-2.5 w-2.5 text-muted" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  )}

                {/* Timeout notice when keyword fallback took over */}
                {msg.role === "assistant" && msg.isTimeoutFallback && (
                  <p className="mt-1 text-[11px] text-muted">
                    Model timed out — showing instant database summary.
                  </p>
                )}

                {/* Prefilled WhatsApp Handoff Button */}
                {msg.role === "assistant" && msg.whatsappHandoff && (
                  <a
                    href={msg.whatsappHandoff.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="chat-whatsapp-handoff"
                    className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-red px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{msg.whatsappHandoff.label}</span>
                  </a>
                )}
              </div>
            ))}

            {isLoading && (
              <div
                data-testid="chat-loading-indicator"
                className="flex items-center gap-2 text-xs text-muted"
              >
                <span className="inline-block h-2 w-2 rounded-full bg-mid-blue animate-pulse" />
                <span>Searching database...</span>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                data-testid="chat-error-banner"
                className="flex items-start justify-between gap-2 rounded-xl border border-red bg-white p-2.5 text-xs text-red"
              >
                <div className="flex items-start gap-1.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="text-[11px] font-semibold underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div ref={logEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-line bg-white px-3 py-2.5 flex items-center gap-2"
          >
            <label htmlFor="chat-widget-input" className="sr-only">
              Ask about Kerala destinations, stays, transfers or packages
            </label>
            <input
              ref={inputRef}
              id="chat-widget-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about destinations, stays, transfers..."
              disabled={isLoading}
              maxLength={1500}
              className="flex-1 rounded-full border border-line bg-ground px-3.5 py-2 text-xs sm:text-sm text-ink placeholder:text-muted focus:border-navy focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-navy disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              aria-label="Send message"
              data-testid="chat-widget-send"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue text-white transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
