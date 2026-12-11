"use server";

import { deliverEnquiry, validateEnquiry } from "./contact";

export type EnquiryActionState = {
  status: "idle" | "error" | "success";
  message: string;
};

export async function submitEnquiry(
  _previousState: EnquiryActionState,
  formData: FormData,
): Promise<EnquiryActionState> {
  // A filled honeypot is silently discarded so automated submissions learn nothing.
  const website = formData.get("website");
  if (typeof website === "string" && website.length > 0) {
    return { status: "success", message: "Thanks, your enquiry has been sent." };
  }

  const validation = validateEnquiry(formData);
  if (!validation.ok) return { status: "error", message: validation.error };

  const sent = await deliverEnquiry(validation.value);
  if (!sent) {
    return {
      status: "error",
      message: "We couldn’t send your enquiry just now. Please try again or email us directly.",
    };
  }

  return { status: "success", message: "Thanks, your enquiry has been sent. We’ll be in touch soon." };
}
