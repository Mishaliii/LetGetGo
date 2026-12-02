"use client";

import React from "react";
import { Check, Circle } from "lucide-react";
import { getPasswordChecklist } from "../lib/auth-utils";

interface PasswordChecklistProps {
  password: string;
  id?: string;
}

export function PasswordChecklist({ password, id }: PasswordChecklistProps) {
  const rules = getPasswordChecklist(password);

  return (
    <ul
      id={id}
      aria-label="Password requirements"
      className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-ground border border-line rounded-xl p-3"
    >
      {rules.map((rule) => (
        <li
          key={rule.id}
          data-met={rule.met ? "true" : "false"}
          className={`flex items-center gap-1.5 text-[11px] leading-snug ${
            rule.met ? "text-navy font-semibold" : "text-muted"
          }`}
        >
          {rule.met ? (
            <Check className="w-3.5 h-3.5 text-navy shrink-0" aria-hidden="true" />
          ) : (
            <Circle className="w-3 h-3 text-muted shrink-0" aria-hidden="true" />
          )}
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  );
}
