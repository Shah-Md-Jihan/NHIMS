// Test reports are hosted by a third party. Some hosts serve PDFs with a
// "Content-Disposition: attachment" header, which makes the browser download
// the file instead of opening it. Fetching the file and opening it as a blob
// URL lets the browser's built-in PDF viewer render it inline.
export async function openPdfReport(url: string) {
  if (typeof window === "undefined" || !url) return;

  // Open the tab synchronously so popup blockers allow it.
  const newTab = window.open("", "_blank");

  const show = (href: string) => {
    if (newTab && !newTab.closed) {
      newTab.location.href = href;
    } else {
      window.location.href = href;
    }
  };

  try {
    const response = await fetch(url, { mode: "cors" });

    if (!response.ok) {
      throw new Error("Could not load the PDF report.");
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(
      new Blob([blob], { type: "application/pdf" }),
    );

    show(objectUrl);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  } catch {
    // If the host does not allow CORS, render the PDF through a viewer so it
    // still opens instead of silently downloading.
    show(
      `https://docs.google.com/viewer?url=${encodeURIComponent(
        url,
      )}&embedded=true`,
    );
  }
}
