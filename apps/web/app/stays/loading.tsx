import React from "react";

export default function StaysLoading() {
  return (
    <div
      className="min-h-screen bg-ground text-ink flex flex-col font-poppins"
      aria-busy="true"
      aria-label="Loading stays"
    >
      <div className="h-16 bg-white border-b border-line" />
      <div className="h-12 bg-white border-b border-line" />
      <div className="bg-gradient-brand px-4 sm:px-6 lg:px-10 py-6">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="h-8 w-24 mx-auto rounded-full bg-white/20 animate-pulse" />
          <div className="h-14 w-full rounded-2xl lg:rounded-full bg-white/90 animate-pulse" />
        </div>
      </div>
      <div className="bg-white border-b border-line h-16 animate-pulse" />
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-4">
          <div className="h-12 rounded-md bg-white border border-line animate-pulse" />
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-44 rounded-md bg-white border border-line animate-pulse"
            />
          ))}
        </div>
        <div className="hidden lg:block lg:col-span-4 h-96 rounded-md bg-white border border-line animate-pulse" />
      </div>
    </div>
  );
}
