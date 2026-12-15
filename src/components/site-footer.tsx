import Link from "next/link";
import { contact, cv } from "@/lib/profile";
import { BrandIcon } from "./brand-icons";
import { CopyEmailButton } from "./copy-email-button";

const external = { target: "_blank", rel: "noreferrer" } as const;

/** The one closing call to action. Pages do not add their own. */
export function SiteFooter() {
  return (
    <footer className="on-studio bg-studio text-studio-text">
      <div className="shell grid gap-12 py-16 lg:grid-cols-[1.25fr_1fr] lg:gap-20 lg:py-24">
        <div className="footer-pitch">
          <h2 className="type-section max-w-[16ch]">Hiring, or have data that needs a clear answer?</h2>
          <p className="mt-5 max-w-[52ch] text-lg text-studio-muted">I am open to analyst, BI and Power BI roles, project work and training, in Egypt or remotely.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`mailto:${contact.email}`} className="btn btn-primary">Email Omar</a>
            <a href={contact.whatsapp} {...external} className="btn btn-quiet">Message on WhatsApp</a>
          </div>
        </div>
        <div className="grid content-start gap-8 sm:grid-cols-2">
          <ul className="space-y-1">
            <li className="flex min-h-11 items-center gap-2"><a href={`mailto:${contact.email}`} className="underline underline-offset-4">{contact.email}</a><CopyEmailButton /></li>
            <li><a href={contact.phoneHref} className="inline-flex min-h-11 items-center underline underline-offset-4">{contact.phone}</a></li>
            <li className="flex min-h-11 items-center text-studio-muted">{contact.location}</li>
          </ul>
          <ul className="space-y-1">
            <li><a href={contact.linkedin} {...external} className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"><BrandIcon name="linkedin" className="size-4" />LinkedIn</a></li>
            <li><a href={contact.github} {...external} className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"><BrandIcon name="github" className="size-4" />GitHub</a></li>
            <li><a href={contact.kaggle} {...external} className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"><BrandIcon name="kaggle" className="size-4" />Kaggle</a></li>
            <li><a href={cv.href} download={cv.download} className="inline-flex min-h-11 items-center underline underline-offset-4">CV (PDF)</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-studio-line">
        <div className="shell flex flex-wrap items-center justify-between gap-x-8 py-4 text-[0.95rem] text-studio-muted">
          <p className="py-2">© 2026 Omar Rezk</p>
          <ul className="flex flex-wrap gap-x-6">
            <li><a href={contact.facebook} {...external} className="inline-flex min-h-11 items-center gap-2 hover:text-studio-text hover:underline"><BrandIcon name="facebook" className="size-4" />Facebook</a></li>
            <li><a href={contact.instagram} {...external} className="inline-flex min-h-11 items-center gap-2 hover:text-studio-text hover:underline"><BrandIcon name="instagram" className="size-4" />Instagram</a></li>
            <li><Link href="/privacy/" className="inline-flex min-h-11 items-center hover:text-studio-text hover:underline">Privacy</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
