"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { contact } from "@/lib/profile";

export function CopyEmailButton() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 3000);
  }

  return (
    <span className="js-only inline-flex items-center gap-1">
      <button type="button" onClick={copy} aria-label="Copy email address" className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-current/10">
        {state === "copied" ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      </button>
      <span role="status" className="text-[0.95rem]">{state === "copied" ? "Copied" : state === "failed" ? "Select it to copy" : ""}</span>
    </span>
  );
}
