"use client";

import React from "react";
import { WhatsAppButton } from "@letgetgo/ui";

interface ContextualWhatsAppProps {
  destinationName?: string;
}

export function ContextualWhatsApp({ destinationName }: ContextualWhatsAppProps) {
  const message = destinationName
    ? `Hello LetGetGo team, I am looking to plan a trip to ${destinationName} and would like to get verified transfer details.`
    : "Hello LetGetGo team, I am exploring travel in Kerala and would like help planning my journey.";

  return (
    <aside
      aria-label="Direct travel desk support"
      className="fixed bottom-4 right-4 z-50 md:hidden"
    >
      <WhatsAppButton
        options={{
          phoneNumber: "+919400000000",
          message
        }}
        variant="primary"
        size="md"
        label="Ask Local Desk"
        className="shadow-xl ring-2 ring-paper"
      />
    </aside>
  );
}
