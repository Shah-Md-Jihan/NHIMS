const Loading = () => (
  <div
    aria-busy="true"
    aria-label="Loading page"
    className="flex min-h-[60vh] w-full items-center justify-center px-4"
    role="status"
  >
    <div className="flex flex-col items-center gap-3">
      <span className="loading loading-bars loading-xl text-[#0d8a76]" />
      <p className="text-sm font-medium text-zinc-500">Loading…</p>
    </div>
  </div>
);

export default Loading;
