"use client";

import Script from "next/script";
import Link from "next/link";
import { useSyncExternalStore } from "react";

const key = "omar-analytics-consent-v1";
const event = "analytics-consent-change";
let visitChoice: string | null = null;
function snapshot() {
  try { return localStorage.getItem(key) || visitChoice; } catch { return visitChoice; }
}
function subscribe(callback: () => void) {
  window.addEventListener(event, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(event, callback);
    window.removeEventListener("storage", callback);
  };
}
function choose(value: "allowed" | "denied") {
  const wasAllowed = snapshot() === "allowed";
  visitChoice = value;
  try { localStorage.setItem(key, value); } catch { /* Use this visit only. */ }
  window.dispatchEvent(new Event(event));
  if (value === "denied") {
    // Remove first-party GA cookies on this hostname and restart without the tag.
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.split("=")[0].trim();
      if (/^_ga(?:_|$)/.test(name)) {
        document.cookie = `${name}=; Max-Age=0; path=/`;
        document.cookie = `${name}=; Max-Age=0; path=/; domain=${location.hostname}`;
      }
    }
    if (wasAllowed) location.reload();
  }
}

export function AnalyticsPreferences() {
  const choice = useSyncExternalStore(subscribe, snapshot, () => null);
  return (
    <div className="mt-5 space-y-3">
      <p role="status">Analytics: {choice === "allowed" ? "allowed" : "off"}.</p>
      <div className="js-only flex flex-wrap gap-3">
        <button type="button" onClick={() => choose("allowed")} className="chip-button">Allow analytics</button>
        <button type="button" onClick={() => choose("denied")} className="chip-button">Turn analytics off</button>
      </div>
    </div>
  );
}

/** Sits in the page flow after the footer, so it never covers content. */
export function AnalyticsConsent({ measurementId }: { measurementId: string }) {
  const choice = useSyncExternalStore(subscribe, snapshot, () => "pending");
  if (choice === "allowed") return (
    <>
      <Script id="analytics-setup" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', ${JSON.stringify(measurementId)});
      `}</Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
    </>
  );
  if (choice !== null) return null;
  return (
    <aside aria-label="Analytics choice" className="border-t border-line bg-surface">
      <div className="shell flex flex-wrap items-center gap-4 py-5">
        <p className="max-w-[60ch] flex-1 basis-80 text-[0.95rem] leading-snug">Optional Google Analytics shows Omar which projects people read. It stays off unless you allow it. <Link href="/privacy/" className="link">Privacy choices</Link></p>
        <div className="flex gap-3">
          <button type="button" onClick={() => choose("allowed")} className="chip-button">Allow analytics</button>
          <button type="button" onClick={() => choose("denied")} className="chip-button">Decline</button>
        </div>
      </div>
    </aside>
  );
}
