export default function AdminLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading admin view">
      <div className="space-y-2">
        <div className="h-7 w-48 rounded bg-line/70 animate-pulse" />
        <div className="h-4 w-72 rounded bg-line/50 animate-pulse" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div
            key={idx}
            className="bg-white border border-line rounded-xl p-5 space-y-3"
          >
            <div className="h-3.5 w-28 rounded bg-line/60 animate-pulse" />
            <div className="h-8 w-16 rounded bg-line/80 animate-pulse" />
            <div className="h-3 w-40 rounded bg-line/40 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
