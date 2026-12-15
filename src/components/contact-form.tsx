"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { AlertCircle, Briefcase, Check, Copy, GraduationCap, Handshake, Layers, Send } from "lucide-react";
import { contact } from "@/lib/profile";

const topics = [
  { id: "role", label: "Full-time role", Icon: Briefcase, color: "var(--contact-blue)", subject: "Role for Omar Rezk", hint: "The company, the location or remote, and a link to the job description." },
  { id: "project", label: "Freelance project", Icon: Layers, color: "var(--topic-orange)", subject: "Freelance analytics project", hint: "The decision you need to make, the data you have and when you need it." },
  { id: "training", label: "Training or mentorship", Icon: GraduationCap, color: "var(--topic-violet)", subject: "Data training or mentorship", hint: "Who the learners are, their level and the topics you need." },
  { id: "collab", label: "Collaboration", Icon: Handshake, color: "var(--topic-green)", subject: "Collaboration idea", hint: "Your idea and what you need help with." },
] as const;

type Field = "name" | "email" | "subject" | "message";
const order: Field[] = ["name", "email", "subject", "message"];
const problems: Record<Field, string> = {
  name: "Enter your name.",
  email: "Enter an email address like name@company.com.",
  subject: "Add a subject.",
  message: "Write a short message.",
};
const valid = (field: Field, value: string) => (field === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) : value.trim() !== "");

function Label({ htmlFor, children }: { htmlFor: string; children: string }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-[0.95rem] font-semibold">{children}</label>;
}

function Problem({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return <p id={id} className="c-error"><AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />{text}</p>;
}

/**
 * The inputs are uncontrolled on purpose: a controlled input loses whatever the
 * visitor typed before the page's JavaScript finished loading.
 */
export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [topic, setTopic] = useState<(typeof topics)[number]["id"] | "">("");
  const [status, setStatus] = useState("");
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function change(field: Field) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      if (errors[field] && valid(field, value)) setErrors((current) => ({ ...current, [field]: undefined }));
    };
  }

  function pick(id: (typeof topics)[number]["id"]) {
    setTopic(id);
    const input = form.current?.elements.namedItem("subject") as HTMLInputElement;
    const isOwn = input.value.trim() !== "" && !topics.some((item) => item.subject === input.value);
    if (isOwn) return;
    input.value = topics.find((item) => item.id === id)!.subject;
    setErrors((current) => ({ ...current, subject: undefined }));
  }

  /** Returns the draft, or null after showing what is missing. */
  function prepare() {
    const data = new FormData(form.current!);
    const values = Object.fromEntries(order.map((name) => [name, String(data.get(name) ?? "")])) as Record<Field, string>;
    const found: Partial<Record<Field, string>> = {};
    for (const field of order) if (!valid(field, values[field])) found[field] = problems[field];
    setErrors(found);
    const first = order.find((field) => found[field]);
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      setStatus("");
      return null;
    }
    const body = `Hi Omar,\n\n${values.message.trim()}\n\nFrom: ${values.name.trim()}\nEmail: ${values.email.trim()}`;
    return { subject: values.subject.trim(), body };
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const mail = prepare();
    if (!mail) return;
    setDraft("");
    const link = document.createElement("a");
    link.href = `mailto:${contact.email}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`;
    document.body.append(link);
    link.click();
    link.remove();
    setStatus("Your email app should open now. Review the message and press send there.");
  }

  async function copy() {
    const mail = prepare();
    if (!mail) return;
    const text = `To: ${contact.email}\nSubject: ${mail.subject}\n\n${mail.body}`;
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setDraft("");
      setCopied(true);
      setStatus(`Copied. Paste it into Gmail, Outlook or any other app and send it to ${contact.email}.`);
      timer.current = setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
      setDraft(text);
      setStatus("Copying is blocked here. Select the text below instead.");
    }
  }

  const field = (name: Field) => ({
    id: `contact-${name}`,
    name,
    onChange: change(name),
    className: "c-field",
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });
  const hint = topics.find((item) => item.id === topic)?.hint;

  return (
    <form ref={form} noValidate onSubmit={submit} className="js-only">
      <fieldset className="mt-6 min-w-0">
        <legend className="sr-only">Topic</legend>
        <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
          {topics.map(({ id, label, Icon, color }) => (
            <label key={id} className="c-chip" style={{ "--t": color } as React.CSSProperties}>
              <input type="radio" name="topic" value={id} checked={topic === id} onChange={() => pick(id)} className="sr-only" />
              <Icon className="c-chip-ico size-5" aria-hidden />
              <span>{label}</span>
              <Check className="c-chip-check size-4" strokeWidth={3} aria-hidden />
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name">Name</Label>
          <input {...field("name")} type="text" autoComplete="name" placeholder="Your name" />
          <Problem id="contact-name-error" text={errors.name} />
        </div>
        <div>
          <Label htmlFor="contact-email">Email</Label>
          <input {...field("email")} type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" />
          <Problem id="contact-email-error" text={errors.email} />
        </div>
      </div>
      <div className="mt-5">
        <Label htmlFor="contact-subject">Subject</Label>
        <input {...field("subject")} type="text" placeholder="What would you like to discuss?" />
        <Problem id="contact-subject-error" text={errors.subject} />
      </div>
      <div className="mt-5">
        <Label htmlFor="contact-message">Message</Label>
        <textarea {...field("message")} placeholder={hint ?? "Tell me about the role, project or idea."} />
        <Problem id="contact-message-error" text={errors.message} />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button type="submit" className="c-primary"><Send className="size-4" aria-hidden />Open in my email app</button>
        <button type="button" onClick={copy} className="c-second whitespace-nowrap">
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? "Copied" : "Copy message"}
        </button>
      </div>
      <p className="mt-4 text-[0.95rem] text-muted">This opens a ready-to-send email in your own app. Nothing is sent or stored by this website.</p>
      <p role="status" className="text-[0.95rem] font-semibold not-empty:mt-3">{status}</p>
      {draft ? (
        <div className="mt-2">
          <Label htmlFor="contact-draft">Draft email</Label>
          <textarea id="contact-draft" readOnly value={draft} className="c-field !min-h-48 font-mono !text-[0.9rem]" />
        </div>
      ) : null}
    </form>
  );
}

export function PanelPortrait() {
  return (
    <span className="relative block size-14 shrink-0">
      <span className="relative block size-14 overflow-hidden rounded-full bg-studio ring-2 ring-[var(--contact-blue)]/30">
        <Image src="/images/omar-portrait-suit-v2.webp" alt="" fill sizes="56px" className="origin-[50%_18%] scale-[2.1] object-cover object-[50%_8%]" />
      </span>
      <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-[var(--surface)] bg-[var(--topic-green)]" />
    </span>
  );
}
