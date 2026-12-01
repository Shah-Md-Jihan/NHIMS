"use client";

const DownloadIcon = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
    <path d="M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" />
  </svg>
);

/* The browser print dialog lets the patient save the summary as a PDF. */
const PrintButton = () => (
  <button
    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
    onClick={() => window.print()}
    type="button"
  >
    <DownloadIcon className="size-4" />
    Download PDF
  </button>
);

export default PrintButton;
