"use client";

import { useState } from "react";

// Click-to-load so Google's cookies are only set after the visitor chooses to see the map.
export function MapEmbed({ query }: { query: string }) {
  const [show, setShow] = useState(false);
  if (show) {
    return (
      <iframe
        title="Map showing Fig & Olive Kitchen at The Cider Press Centre"
        src={`https://www.google.com/maps?q=${query}&output=embed`}
        className="aspect-[4/3] w-full border border-border"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  }
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 border border-border bg-surface p-6 text-center text-sm text-muted">
      <p>The map is provided by Google and may set cookies.</p>
      <button
        type="button"
        onClick={() => setShow(true)}
        className="rounded-lg border border-ink px-7 py-3.5 font-display text-ink hover:bg-ink hover:text-bg"
      >
        Load map
      </button>
    </div>
  );
}
