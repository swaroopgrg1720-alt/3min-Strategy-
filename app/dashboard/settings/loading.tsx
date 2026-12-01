export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading settings" className="animate-pulse space-y-5">
      <div className="h-44 rounded-3xl border border-line bg-bg2/60" />
      <div className="h-12 rounded-2xl border border-line bg-bg2/60" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-72 rounded-3xl border border-line bg-bg2/60" />
        <div className="h-72 rounded-3xl border border-line bg-bg2/60" />
      </div>
    </div>
  );
}
