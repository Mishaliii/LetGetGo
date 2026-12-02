export default function PlacesLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading places">
      <div className="space-y-2 border-b border-line pb-5">
        <div className="h-4 w-32 rounded bg-line/60 animate-pulse" />
        <div className="h-7 w-64 rounded bg-line/70 animate-pulse" />
      </div>
      <div className="space-y-3">
        {[1, 2, 3].map((idx) => (
          <div key={idx} className="h-24 rounded-xl bg-white border border-line animate-pulse" />
        ))}
      </div>
    </div>
  );
}
