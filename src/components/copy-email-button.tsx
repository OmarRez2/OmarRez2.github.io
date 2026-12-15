"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { contact } from "@/lib/profile";

/** `tile` is the labelled button on the contact page; the default is the quiet icon used in the footer. */
export function CopyEmailButton({ tile = false }: { tile?: boolean }) {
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

  const message = state === "copied" ? "Copied" : state === "failed" ? "Select it to copy" : "";
  return (
    <span className="js-only inline-flex items-center gap-1">
      <button type="button" onClick={copy} aria-label="Copy email address" className={tile ? "c-copy" : "grid size-11 shrink-0 place-items-center rounded-md hover:bg-current/10"}>
        {state === "copied" ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        {tile ? <span aria-hidden className="max-sm:sr-only">{state === "copied" ? "Copied" : state === "failed" ? "Select it" : "Copy"}</span> : null}
      </button>
      <span role="status" className={tile ? "sr-only" : "text-[0.95rem]"}>{message}</span>
    </span>
  );
}
