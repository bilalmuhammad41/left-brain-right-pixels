import { CONTACT_EMAIL } from "@/constants/profile";

/** FormSubmit rejects uploads over 10 MB. */
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

/**
 * Email a contact request through FormSubmit. The site is a static export, so it has no server of its own.
 * Throws unless the service accepts the message: it answers 200 with success "false" while not activated.
 */
export async function sendContactRequest(formData) {
  const response = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
    method: "POST",
    headers: { Accept: "application/json" },
    body: formData,
  });
  const result = await response.json();

  if (!response.ok || String(result.success) !== "true") {
    throw new Error(result.message || "Contact request was not accepted");
  }
}
