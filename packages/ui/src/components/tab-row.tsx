"use client";

import type { KeyboardEvent } from "react";

export interface TabItem {
  id: string;
  label: string;
  badge?: string;
  disabled?: boolean;
}

export interface TabRowProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: "pill" | "underline";
  className?: string;
}

export function TabRow({
  tabs,
  activeTab,
  onChange,
  variant = "pill",
  className = ""
}: TabRowProps) {
  const handleKeyDown = (e: KeyboardEvent, index: number) => {
    let nextIndex = -1;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    }

    if (nextIndex >= 0) {
      const targetTab = tabs[nextIndex];
      if (targetTab && !targetTab.disabled) {
        e.preventDefault();
        onChange(targetTab.id);
      }
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Content Tabs"
      className={`flex items-center overflow-x-auto no-scrollbar ${
        variant === "underline"
          ? "border-b border-line gap-6 sm:gap-8"
          : "p-1.5 bg-ground rounded-full gap-1 inline-flex"
      } ${className}`}
    >
      {tabs.map((tab, idx) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            id={`tab-${tab.id}`}
            disabled={tab.disabled}
            tabIndex={isActive ? 0 : -1}
            onClick={() => !tab.disabled && onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`transition-all duration-150 select-none flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              variant === "underline"
                ? `pb-3 text-sm font-medium border-b-2 relative -mb-[1px] ${
                    isActive
                      ? "border-navy text-navy font-semibold"
                      : "border-transparent text-muted hover:text-ink"
                  }`
                : `px-4 py-2 rounded-full text-xs sm:text-sm font-medium ${
                    isActive
                      ? "bg-white text-navy font-semibold shadow-sm"
                      : "text-ink/80 hover:text-navy hover:bg-white/60"
                  }`
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                  isActive
                    ? "bg-navy text-white"
                    : "bg-line text-ink"
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
