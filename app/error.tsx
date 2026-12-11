"use client";

import { useEffect } from "react";
import { business } from "./content";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto max-w-6xl px-6 py-24">
      <h1 className="font-display text-4xl">Something went wrong</h1>
      <p className="mt-4 max-w-md text-muted">
        Sorry, this page didn&rsquo;t load properly. Please try again, or email us at{" "}
        <a
          href={`mailto:${business.email}`}
          aria-label={`Email ${business.name} at ${business.email}`}
          className="break-words text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {business.email}
        </a>
        .
      </p>
      <button
        type="button"
        onClick={retry}
        className="mt-8 rounded-lg border border-ink px-7 py-3.5 font-display hover:bg-ink hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        Try again
      </button>
    </div>
  );
}
