export default function ReviewsLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading reviews">
      <div className="border-b border-line pb-4 space-y-2">
        <div className="h-7 w-32 rounded bg-line/70 animate-pulse" />
        <div className="h-4 w-80 rounded bg-line/50 animate-pulse" />
      </div>
      <div className="flex gap-2">
        {[1, 2, 3].map((idx) => (
          <div key={idx} className="h-8 w-24 rounded-full bg-line/60 animate-pulse" />
        ))}
      </div>
      <div className="space-y-3">
        {[1, 2, 3].map((idx) => (
          <div key={idx} className="h-32 rounded-xl bg-white border border-line animate-pulse" />
        ))}
      </div>
    </div>
  );
}
