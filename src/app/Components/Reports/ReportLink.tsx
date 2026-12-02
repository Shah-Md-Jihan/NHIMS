"use client";

import type { ReactNode } from "react";

import { openPdfReport } from "@/lib/report";

const defaultClassName =
  "text-[11px] font-medium text-teal-700 underline underline-offset-2 hover:text-[#0a7362]";

export const ReportLink = ({
  url,
  children = "View report",
  className = defaultClassName,
}: {
  url: string;
  children?: ReactNode;
  className?: string;
}) => (
  <a
    className={className}
    href={url}
    onClick={(event) => {
      event.preventDefault();
      void openPdfReport(url);
    }}
    rel="noopener noreferrer"
    target="_blank"
    title="Open PDF report"
  >
    {children}
  </a>
);

export default ReportLink;
