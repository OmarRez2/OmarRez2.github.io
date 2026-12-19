import type { Metadata } from "next";
import { AnalyticsPreferences } from "@/components/analytics-consent";
import { pageMetadata } from "@/lib/metadata";
import { contact } from "@/lib/profile";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description: "How this portfolio handles analytics, browser preferences and contact links.",
  path: "/privacy/",
});

export default function PrivacyPage() {
  return (
    <div className="shell pt-14 pb-20 lg:pt-20 lg:pb-28">
      <h1 className="type-page">Privacy</h1>
      <div className="mt-10 max-w-[68ch] space-y-10">
        <section>
          <h2 className="type-sub">Optional analytics</h2>
          <p className="mt-2">Google Analytics loads only after you allow it. It can use cookies to measure visits, page views and interactions. Google processes analytics data under its own policies. If you turn it off here, collection stops in this browser and this site&apos;s Google Analytics cookies are removed. Data already collected is not erased.</p>
          <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">Google privacy policy</a>
          <AnalyticsPreferences />
        </section>
        <section>
          <h2 className="type-sub">Browser preferences</h2>
          <p className="mt-2">Your theme, highlight colour and analytics choice are saved in this browser&apos;s local storage. Clearing site data resets them.</p>
        </section>
        <section>
          <h2 className="type-sub">Contact and external links</h2>
          <p className="mt-2">The contact form prepares a draft in your email app or lets you copy the text. The site does not send or store your message. WhatsApp links open a conversation with a suggested message you can edit before sending.</p>
          <p className="mt-2">LinkedIn, GitHub, Kaggle, WhatsApp and other external services have their own privacy policies. The site is hosted on GitHub Pages, so GitHub processes hosting requests.</p>
        </section>
        <section>
          <h2 className="type-sub">Questions</h2>
          <p className="mt-2">Email <a className="link" href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
        </section>
      </div>
    </div>
  );
}
