"use client";

import React from "react";
import { WhatsAppButton } from "@letgetgo/ui";

interface ContextualWhatsAppProps {
  destinationName?: string;
  pageContext?: string;
  isBookingPage?: boolean;
}

export function ContextualWhatsApp({
  destinationName,
  pageContext,
  isBookingPage = false
}: ContextualWhatsAppProps) {
  let message = "Hello LetGetGo team, I am exploring travel in Kerala and would like help planning my journey.";

  if (pageContext) {
    message = `Hello LetGetGo team, I am ${pageContext} and would like direct assistance.`;
  } else if (destinationName) {
    message = `Hello LetGetGo team, I am looking into travel for ${destinationName} and would like verified details.`;
  }

  // On booking checkout pages, elevate the WhatsApp button above the sticky pay/book bar
  const bottomPositionClass = isBookingPage
    ? "bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] right-4"
    : "bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-4";

  return (
    <aside
      aria-label="Direct travel desk support"
      className={`fixed ${bottomPositionClass} z-40 md:hidden`}
    >
      <WhatsAppButton
        options={{
          phoneNumber: "+919400000000",
          message
        }}
        variant="primary"
        size="md"
        label="Ask Local Desk"
        className="shadow-xl ring-2 ring-white min-h-[44px] min-w-[44px] px-4 py-3 rounded-full flex items-center justify-center text-xs font-semibold"
      />
    </aside>
  );
}
