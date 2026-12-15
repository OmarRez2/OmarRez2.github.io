import type { Metadata } from "next";
import { CopyEmailButton } from "@/components/copy-email-button";
import { pageMetadata } from "@/lib/metadata";
import { contact, cv } from "@/lib/profile";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Contact Omar Rezk about data analyst, BI analyst and Power BI roles, analytics projects or training, by email, WhatsApp, phone or LinkedIn.",
  path: "/contact/",
});

const mail = (subject: string, body: string) =>
  `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

const starters = [
  { title: "A role", text: "Share the job description, the location and how the team works.", action: "Email about a role", href: mail("Role for Omar Rezk", "Hi Omar,\n\nRole:\nCompany:\nLocation or remote:\nLink to the job description:\n\n") },
  { title: "A project", text: "Describe the decision you need to make and the data you have.", action: "Email about a project", href: mail("Analytics project", "Hi Omar,\n\nThe decision we need to make:\nThe data we have:\nTimeline:\n\n") },
  { title: "Training", text: "Tell me about the learners, their level and the topics you need.", action: "Email about training", href: mail("Data training", "Hi Omar,\n\nWho the training is for:\nTopics:\nFormat and dates:\n\n") },
];

const external = { target: "_blank", rel: "noreferrer" } as const;

export default function ContactPage() {
  return (
    <div data-contact-page className="shell pt-14 pb-20 lg:pt-20 lg:pb-28">
      <header>
        <h1 className="type-page max-w-[14ch]">Tell me what you need to know</h1>
        <p className="mt-5 max-w-[60ch] text-lg text-muted">I am open to data analyst, BI analyst and Power BI roles, project work and training, in Egypt or remotely.</p>
      </header>

      <section className="mt-14">
        <h2 className="sr-only">Start an email</h2>
        <div className="grid gap-x-12 gap-y-10 md:grid-cols-3">
          {starters.map((item) => (
            <div key={item.title} className="flex flex-col border-t-2 border-ink pt-5">
              <h3 className="type-finding">{item.title}</h3>
              <p className="mt-2 mb-5 flex-1 text-muted">{item.text}</p>
              <a href={item.href} className="btn btn-quiet self-start">{item.action}</a>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.7fr]">
        <h2 className="type-section">Or reach me directly</h2>
        <dl className="border-t border-ink [&>div]:grid [&>div]:min-h-16 [&>div]:items-center [&>div]:gap-x-6 [&>div]:border-b [&>div]:border-line [&>div]:py-2 sm:[&>div]:grid-cols-[9rem_1fr] [&_dd]:text-lg [&_dt]:text-muted">
          <div><dt>Email</dt><dd className="flex flex-wrap items-center gap-x-1"><a className="link" href={`mailto:${contact.email}`}>{contact.email}</a><CopyEmailButton /></dd></div>
          <div><dt>WhatsApp</dt><dd><a className="link" href={contact.whatsapp} {...external}>Message {contact.phone}</a></dd></div>
          <div><dt>Phone</dt><dd><a className="link" href={contact.phoneHref}>Call {contact.phone}</a></dd></div>
          <div><dt>LinkedIn</dt><dd><a className="link" href={contact.linkedin} {...external}>Omar Rezk on LinkedIn</a></dd></div>
          <div><dt>CV</dt><dd><a className="link" href={cv.href} download={cv.download}>Download the PDF</a></dd></div>
          <div><dt>Location</dt><dd>{contact.location}</dd></div>
        </dl>
      </section>
    </div>
  );
}
