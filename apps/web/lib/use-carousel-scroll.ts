"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface CarouselScrollState {
  railRef: React.RefObject<HTMLDivElement | null>;
  canScroll: boolean;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  scrollByDirection: (direction: "prev" | "next") => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  refresh: () => void;
}

/**
 * Shared horizontal carousel controller tracking overflow, start/end arrow
 * disabled state, ResizeObserver updates, pointer drag-to-scroll, and
 * Left/Right keyboard navigation.
 */
export function useCarouselScroll(depsKey?: string | number): CarouselScrollState {
  const railRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState({
    canScroll: false,
    canScrollPrev: false,
    canScrollNext: false
  });

  const refresh = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const canScroll = maxScroll > 2;
    const canScrollPrev = canScroll && el.scrollLeft > 2;
    const canScrollNext = canScroll && el.scrollLeft < maxScroll - 2;
    setState((prev) =>
      prev.canScroll === canScroll &&
      prev.canScrollPrev === canScrollPrev &&
      prev.canScrollNext === canScrollNext
        ? prev
        : { canScroll, canScrollPrev, canScrollNext }
    );
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;

    if (el.scrollLeft > 0) {
      el.scrollLeft = 0;
    }
    refresh();
    const rafId = window.requestAnimationFrame(refresh);

    const onScroll = () => refresh();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", refresh);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => refresh());
      observer.observe(el);
    }

    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;
    let moved = false;

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      isDragging = true;
      moved = false;
      startX = e.pageX - el.offsetLeft;
      startScrollLeft = el.scrollLeft;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const x = e.pageX - el.offsetLeft;
      const delta = x - startX;
      if (Math.abs(delta) > 5) {
        moved = true;
        el.scrollLeft = startScrollLeft - delta;
      }
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onClickCapture = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };

    el.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    el.addEventListener("click", onClickCapture, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", refresh);
      observer?.disconnect();
      el.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      el.removeEventListener("click", onClickCapture, true);
    };
  }, [refresh, depsKey]);

  const scrollByDirection = useCallback((direction: "prev" | "next") => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.75));
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth"
    });
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollByDirection("next");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollByDirection("prev");
      }
    },
    [scrollByDirection]
  );

  return {
    railRef,
    ...state,
    scrollByDirection,
    handleKeyDown,
    refresh
  };
}
