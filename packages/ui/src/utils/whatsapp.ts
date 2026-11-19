/**
 * Utility functions for building contextual WhatsApp enquiry links.
 * Respects E.164 format and url-encodes contextual enquiry messages.
 */

export interface WhatsAppLinkOptions {
  /** Phone number in E.164 format (e.g. +919876543210 or 919876543210) */
  phoneNumber?: string;
  /** Contextual prefilled message */
  message: string;
}

const DEFAULT_OPERATIONS_PHONE = "+919400000000"; // Kerala operations dispatch contact

export function normalizeE164(phone: string): string {
  // Strip non-digit characters except leading plus
  const cleaned = phone.trim().replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) {
    return cleaned.slice(1);
  }
  return cleaned;
}

export function buildWhatsAppUrl(options: WhatsAppLinkOptions): string {
  const rawPhone = options.phoneNumber || DEFAULT_OPERATIONS_PHONE;
  const normalizedPhone = normalizeE164(rawPhone);
  const encodedText = encodeURIComponent(options.message);

  return `https://wa.me/${normalizedPhone}?text=${encodedText}`;
}
