"use client";

import { useActionState } from "react";
import { BreakAt } from "./break-at";
import { submitEnquiry, type EnquiryActionState } from "../lib/actions";

const initialState: EnquiryActionState = { status: "idle", message: "" };
const fieldClass = "mt-2 w-full rounded-md border border-border bg-bg px-4 py-3 text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function ContactForm({ email }: { email: string }) {
  const [state, formAction, pending] = useActionState(submitEnquiry, initialState);

  return (
    <form action={formAction} className="mt-6 max-w-xl space-y-5">
      <div>
        <label htmlFor="enquiry-name" className="font-display">Your name</label>
        <input id="enquiry-name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={100} className={fieldClass} />
      </div>
      <div>
        <label htmlFor="enquiry-email" className="font-display">Email address</label>
        <input id="enquiry-email" name="email" type="email" autoComplete="email" required maxLength={254} className={fieldClass} />
      </div>
      <div>
        <label htmlFor="enquiry-message" className="font-display">How can we help?</label>
        <textarea id="enquiry-message" name="message" required minLength={10} maxLength={5000} rows={5} className={fieldClass} />
      </div>
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto size-px overflow-hidden">
        <label htmlFor="enquiry-website">Leave this field empty</label>
        <input id="enquiry-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" disabled={pending} className="rounded-lg bg-ink px-7 py-3.5 font-display text-bg transition-colors hover:bg-accent disabled:cursor-wait disabled:opacity-60">
        {pending ? "Sending…" : "Send enquiry"}
      </button>
      <p aria-live="polite" role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "text-sm text-red-800" : "text-sm text-muted"}>
        {state.message}
      </p>
      <p className="text-sm text-muted">Or email us directly at <a className="underline underline-offset-4" href={`mailto:${email}`}><BreakAt text={email} /></a>.</p>
    </form>
  );
}
