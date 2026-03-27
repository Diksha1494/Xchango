export default function DashboardLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-24 rounded-2xl bg-gray-200/60" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-28 rounded-2xl bg-gray-200/60" />
        <div className="h-28 rounded-2xl bg-gray-200/60" />
        <div className="h-28 rounded-2xl bg-gray-200/60" />
      </div>
      <div className="h-64 rounded-2xl bg-gray-200/60" />
    </div>
  );
}

