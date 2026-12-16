import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import { ArrowUpRight, Download, FileText, Mail, MapPin, Phone } from "lucide-react";
import { BrandIcon, type Brand } from "@/components/brand-icons";
import { ContactForm } from "@/components/contact-form";
import { CopyEmailButton } from "@/components/copy-email-button";
import { pageMetadata } from "@/lib/metadata";
import { contact, cv } from "@/lib/profile";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Contact Omar Rezk about data analyst, BI analyst and Power BI roles, analytics projects or training, by email, WhatsApp, phone or LinkedIn.",
  path: "/contact/",
});

const external = { target: "_blank", rel: "noreferrer" } as const;
const tone = (name: string, on?: string) => ({ "--c": `var(--brand-${name})`, ...(on ? { "--c-on": on } : {}) }) as CSSProperties;
const newTab = <span className="sr-only"> (opens in a new tab)</span>;

function Tile({ href, brand, icon, label, value, style, className = "" }: { href: string; brand?: Brand; icon?: ReactNode; label: string; value: string; style: CSSProperties; className?: string }) {
  const isExternal = href.startsWith("http");
  return (
    <a href={href} {...(isExternal ? external : {})} style={style} className={`c-tile ${className}`}>
      <span className={`c-ico ${brand ? `c-logo c-logo-${brand}` : ""}`}>{brand ? <BrandIcon name={brand} className="size-[1.4rem]" /> : icon}</span>
      <span className="min-w-0">
        <span className="block font-semibold leading-tight">{label}</span>
        <span className="block break-words text-[0.95rem] leading-snug text-muted">{value}</span>
      </span>
      {isExternal ? <ArrowUpRight className="c-arrow size-4" aria-hidden /> : null}
      {isExternal ? newTab : null}
    </a>
  );
}

const social = [
  { name: "Facebook", href: contact.facebook, brand: "facebook" },
  { name: "Instagram", href: contact.instagram, brand: "instagram" },
] as const;

/** One stroke is drawn twice at different weights so the line tapers like a pen. */
function Scribble() {
  return (
    <svg aria-hidden viewBox="0 0 300 20" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.22em] left-0 h-[0.3em] w-full overflow-visible" fill="none" strokeLinecap="round" style={{ stroke: "var(--contact-warm)" }}>
      <path className="c-draw" pathLength="1" d="M4 13.5C58 6.5 120 4.5 176 7.2S262 8.6 296 3.2" strokeWidth="5.5" />
      <path className="c-draw c-draw-2" pathLength="1" d="M34 16.8C96 11.4 168 11.6 222 11.4" strokeWidth="2.6" opacity="0.9" />
      <g className="c-spark" strokeWidth="4.5">
        <path d="M312 -36 L322 -52" />
        <path d="M319 -22 L336 -32" />
        <path d="M321 -6 L339 -10" />
      </g>
    </svg>
  );
}

export default function ContactPage() {
  return (
    <div data-contact-page className="c-canvas relative isolate overflow-hidden">
      <svg aria-hidden viewBox="0 0 1440 1100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 size-full max-sm:top-auto max-sm:h-[34rem]">
        <path className="c-wave-a" d="M0 700C170 620 330 800 560 840S960 930 1100 1100H0Z" />
        <path className="c-wave-b" d="M0 820C200 760 380 900 620 930S980 1010 1160 1100H0Z" />
        <path className="c-wave-a max-sm:hidden" d="M1440 0V380C1330 350 1230 270 1160 170C1110 100 1020 40 930 0Z" />
        <path className="c-wave-b max-sm:hidden" d="M1440 0V210C1390 190 1330 140 1290 80C1270 50 1240 20 1210 0Z" />
      </svg>

      <div className="shell grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-12 xl:gap-x-20 pt-14 pb-20 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:pt-20 lg:pb-28">
        <section>
          <h1 className="type-page max-w-[12ch]">
            Let&rsquo;s make your data{" "}
            <span className="c-mark relative inline-block whitespace-nowrap">make sense.<Scribble /></span>
          </h1>
          <p className="mt-9 max-w-[46ch] text-lg text-muted">Hiring for a data analyst, BI analyst or Power BI developer role? Have a project, a training plan or an idea to work on together? Tell me about it.</p>
          <p className="c-pill mt-6 inline-flex items-center gap-2.5 rounded-full py-1.5 pr-4 pl-3 text-[0.95rem] font-semibold">
            <span className="c-dot size-2.5 shrink-0 rounded-full" aria-hidden />
            Open to work in Egypt and remotely
          </p>

          <div className="c-tiles mt-9 grid grid-cols-2 gap-3">
            <div className="c-tile c-tile-lead col-span-2">
              <a href={`mailto:${contact.email}`} className="c-main">
                <span className="c-ico"><Mail className="size-6" aria-hidden /></span>
                <span className="min-w-0">
                  <span className="block font-semibold leading-tight">Email</span>
                  <span className="block break-words text-[0.8rem] leading-snug text-muted min-[360px]:text-[0.95rem] min-[380px]:text-[1.05rem] min-[420px]:text-[1.1rem]">{contact.email}</span>
                </span>
              </a>
              <CopyEmailButton tile />
            </div>
            <Tile href={contact.whatsapp} brand="whatsapp" label="WhatsApp" value={contact.phone} style={tone("whatsapp", "#fff")} className="max-sm:col-span-2" />
            <Tile href={contact.phoneHref} icon={<Phone className="size-[1.3rem]" aria-hidden />} label="Phone" value={contact.phone} style={tone("phone", "#fff")} className="max-sm:col-span-2" />
            <Tile href={contact.linkedin} brand="linkedin" label="LinkedIn" value="Omar Rezk" style={tone("linkedin", "#fff")} />
            <Tile href={contact.github} brand="github" label="GitHub" value="OmarRez2" style={{ "--c": "var(--brand-github)", "--c-on": "var(--brand-github-on)" } as CSSProperties} />
            <Tile href={contact.kaggle} brand="kaggle" label="Kaggle" value="omarrezk" style={tone("kaggle", "#06222c")} />
            <a href={cv.href} download={cv.download} className="c-tile c-tile-cv">
              <span className="c-ico"><FileText className="size-[1.4rem]" aria-hidden /></span>
              <span className="min-w-0">
                <span className="block font-semibold leading-tight">My CV</span>
                <span className="block text-[0.95rem] leading-snug text-muted">PDF, 2 pages</span>
              </span>
              <Download className="c-arrow size-4" aria-hidden />
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="flex items-center gap-2 font-semibold"><MapPin className="size-5 text-[var(--contact-warm)]" aria-hidden />{contact.location}</p>
            <ul className="flex gap-3">
              {social.map((item) => (
                <li key={item.name}>
                  <a href={item.href} {...external} className={`c-social c-logo-${item.brand}`}>
                    <BrandIcon name={item.brand} className="size-5" />
                    <span className="c-tip" aria-hidden>{item.name}</span>
                    <span className="sr-only">{item.name} (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="c-panel p-6 sm:p-9 lg:p-7 xl:p-9" aria-labelledby="write-to-me">
          <div className="flex items-center gap-4">
            <svg aria-hidden viewBox="0 0 60 56" className="c-mark size-14 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <g transform="rotate(-9 28 29)">
                <rect x="5" y="14" width="42" height="32" rx="7" fill="var(--contact-field)" />
                <path d="m7 18 16 13q3 2 6 0l16-13" />
              </g>
              <path className="c-draw" pathLength="1" stroke="var(--contact-warm)" d="m43 7 2-5m4 9 6-5m-3 11 6-1" />
            </svg>
            <div>
              <h2 id="write-to-me" className="type-finding">Write to me</h2>
              <p className="js-only text-muted">Pick a topic or just start typing.</p>
            </div>
          </div>
          <noscript><p className="mt-5 text-lg">The form needs JavaScript. Email me directly at <a className="link" href={`mailto:${contact.email}`}>{contact.email}</a>.</p></noscript>
          <ContactForm />
        </section>
      </div>
    </div>
  );
}
