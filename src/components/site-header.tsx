"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Menu, X } from "lucide-react";
import { openDialog } from "@/lib/dialog";
import { contact, cv } from "@/lib/profile";
import { AppearanceMenu } from "./appearance-menu";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects/", label: "Projects" },
  { href: "/about/", label: "About" },
  { href: "/certificates/", label: "Certificates" },
  { href: "/contact/", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const current = (href: string) => (href === "/" ? pathname === "/" : (pathname + "/").startsWith(href)) ? "page" as const : undefined;

  // Close the menu when a desktop layout takes over, so focus is never trapped in a hidden dialog.
  useEffect(() => {
    const wide = matchMedia("(min-width: 768px)");
    const close = () => menu.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <header className="site-header on-studio sticky top-0 z-40 border-b border-studio-line bg-studio text-studio-text">
      <div className="shell flex h-[4.25rem] items-center justify-between gap-4">
        <Link href="/" aria-label="Omar Rezk, home" className="inline-flex min-h-11 items-center text-xl font-bold tracking-tight [font-stretch:116%]">Omar Rezk</Link>
        <nav aria-label="Main navigation" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} aria-current={current(link.href)} className="inline-flex min-h-11 items-center border-b-2 border-transparent px-3 font-medium text-studio-muted hover:text-studio-text aria-[current=page]:border-accent aria-[current=page]:text-studio-text">{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <AppearanceMenu />
          <button type="button" aria-label="Open navigation" aria-haspopup="dialog" onClick={(event) => openDialog(event, menu)} className="js-only grid size-11 place-items-center rounded-md hover:bg-studio-raised md:hidden">
            <Menu className="size-6" aria-hidden />
          </button>
        </div>
      </div>

      <noscript>
        <nav aria-label="Navigation without JavaScript" className="shell flex flex-wrap gap-x-5 pb-3 md:hidden">
          {links.map((link) => <a key={link.href} href={link.href} aria-current={current(link.href)} className="inline-flex min-h-11 items-center underline aria-[current=page]:text-accent">{link.label}</a>)}
        </nav>
      </noscript>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        className="modal on-studio fixed inset-x-0 top-0 m-0 w-full max-w-none bg-studio text-studio-text md:hidden"
      >
        <div className="shell flex h-[4.25rem] items-center justify-between">
          <span className="text-xl font-bold tracking-tight [font-stretch:116%]">Omar Rezk</span>
          <button type="button" aria-label="Close navigation" onClick={() => menu.current?.close()} className="grid size-11 place-items-center rounded-md hover:bg-studio-raised"><X className="size-6" aria-hidden /></button>
        </div>
        <nav aria-label="Mobile navigation" className="shell pb-7">
          <ul className="border-t border-studio-line">
            {links.map((link) => (
              <li key={link.href} className="border-b border-studio-line">
                <Link href={link.href} aria-current={current(link.href)} onClick={() => menu.current?.close()} className="type-sub flex min-h-16 items-center aria-[current=page]:text-accent">{link.label}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <a href={cv.href} download={cv.download} className="btn btn-primary">Download CV</a>
            <a href={contact.whatsapp} target="_blank" rel="noreferrer" className="btn btn-quiet">WhatsApp</a>
          </div>
        </nav>
      </dialog>
    </header>
  );
}
