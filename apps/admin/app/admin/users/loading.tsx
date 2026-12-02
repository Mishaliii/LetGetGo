export default function UsersLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading users directory">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line pb-5">
        <div className="space-y-2">
          <div className="h-7 w-28 rounded bg-line/70 animate-pulse" />
          <div className="h-4 w-80 rounded bg-line/50 animate-pulse" />
        </div>
        <div className="h-9 w-72 rounded-full bg-line/60 animate-pulse" />
      </div>

      <div className="bg-white border border-line rounded-xl p-4 space-y-3">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div key={idx} className="h-12 rounded bg-line/40 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
