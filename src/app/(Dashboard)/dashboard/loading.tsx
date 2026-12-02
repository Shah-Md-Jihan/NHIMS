const DashboardLoading = () => (
  <div
    aria-busy="true"
    aria-label="Loading dashboard"
    className="flex min-h-[50vh] w-full items-center justify-center"
    role="status"
  >
    <div className="flex flex-col items-center gap-3">
      <span className="loading loading-bars loading-xl text-[#0d8a76]" />
      <p className="text-sm font-medium text-zinc-500">Loading dashboard…</p>
    </div>
  </div>
);

export default DashboardLoading;
