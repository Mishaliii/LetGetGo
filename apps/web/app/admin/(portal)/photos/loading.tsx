export default function PhotosLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading photos">
      <div className="h-8 w-36 rounded bg-line/70 animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((idx) => (
          <div key={idx} className="h-36 rounded-xl bg-white border border-line animate-pulse" />
        ))}
      </div>
    </div>
  );
}
