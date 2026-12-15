"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { X } from "lucide-react";
import { openDialog } from "@/lib/dialog";
import type { Certificate } from "@/lib/profile";

export function CertificateList({ groups }: { groups: { name: string; items: Certificate[] }[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Certificate | null>(null);

  function view(event: MouseEvent<HTMLAnchorElement>, item: Certificate) {
    // Ctrl, Cmd and Shift clicks, and visitors without JavaScript, open the scan itself.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    // Render the content first, so the dialog opens with its close button to focus.
    flushSync(() => setActive(item));
    openDialog(event, dialog);
  }

  return (
    <>
      <div className="space-y-16">
        {groups.map((group) => (
          <section key={group.name} className="grid gap-x-12 gap-y-4 lg:grid-cols-[15rem_1fr]">
            <h2 className="type-section !text-[1.75rem]">{group.name}</h2>
            <ul className="border-t border-ink">
              {group.items.map((item) => (
                <li key={item.title} className={`border-b border-line py-6 ${item.image ? "grid grid-cols-[1fr_5.5rem] items-start gap-x-5 sm:grid-cols-[1fr_11rem]" : ""}`}>
                  <div>
                    <h3 className="type-sub">{item.title}</h3>
                    <p className="mt-1 font-medium">{item.issuer}</p>
                    <p className="type-data text-muted">{item.date}</p>
                    <p className="mt-2 max-w-[60ch] leading-snug text-muted">{item.detail}</p>
                  </div>
                  {item.image ? (
                    <a href={item.image.original} aria-haspopup="dialog" aria-label={`View ${item.title} certificate`} onClick={(event) => view(event, item)} className="relative block aspect-[4/3] overflow-hidden rounded-sm border border-line bg-white hover:border-ink">
                      <Image src={item.image.src} alt="" fill sizes="176px" className="object-contain p-1" />
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <dialog ref={dialog} aria-label={active ? `${active.title} certificate` : "Certificate"} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }} className="modal fixed inset-0 m-auto max-h-[94dvh] w-[min(94vw,62rem)] overflow-auto rounded-lg bg-surface p-0 text-ink">
        {active?.image ? (
          <div className="p-4 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div><p className="type-sub">{active.title}</p><p className="text-muted">{active.issuer}</p></div>
              <button type="button" aria-label="Close certificate" onClick={() => dialog.current?.close()} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-context-soft"><X className="size-5" aria-hidden /></button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={active.image.src} alt={`${active.title} certificate issued by ${active.issuer}`} width={active.image.width} height={active.image.height} className="mx-auto mt-4 h-auto max-h-[68dvh] w-auto max-w-full" />
            <a href={active.image.original} target="_blank" rel="noreferrer" className="link mt-3 inline-flex min-h-11 items-center">Open the original scan</a>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
