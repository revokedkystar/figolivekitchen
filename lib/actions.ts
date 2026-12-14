"use server";

import { headers } from "next/headers";
import { isIP } from "node:net";
import { deliverEnquiry, isEnquiryHoneypotFilled, isEnquiryRateLimited, validateEnquiry } from "./contact";

export type EnquiryActionState = {
  status: "idle" | "error" | "success";
  message: string;
};

export async function submitEnquiry(
  _previousState: EnquiryActionState,
  formData: FormData,
): Promise<EnquiryActionState> {
  // A filled honeypot is silently discarded so automated submissions learn nothing.
  if (isEnquiryHoneypotFilled(formData)) {
    return { status: "success", message: "Thanks, your enquiry has been sent." };
  }

  const validation = validateEnquiry(formData);
  if (!validation.ok) return { status: "error", message: validation.error };

  // x-real-ip must be supplied by the trusted hosting proxy, not passed through from clients.
  const suppliedIp = (await headers()).get("x-real-ip")?.trim();
  const clientIp = suppliedIp && isIP(suppliedIp) ? suppliedIp : null;
  if (clientIp && isEnquiryRateLimited(clientIp)) {
    return {
      status: "error",
      message: "Too many enquiries have been sent from this connection. Please try again later or email us directly.",
    };
  }

  const sent = await deliverEnquiry(validation.value);
  if (!sent) {
    return {
      status: "error",
      message: "We couldn’t send your enquiry just now. Please try again or email us directly.",
    };
  }

  return { status: "success", message: "Thanks, your enquiry has been sent. We’ll be in touch soon." };
}
