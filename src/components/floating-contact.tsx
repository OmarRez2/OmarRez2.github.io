"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function FloatingContact({ href, children }: { href: string; children: React.ReactNode }) {
  const link = useRef<HTMLAnchorElement>(null);
  const path = usePathname();

  useEffect(() => {
    const pill = link.current!;
    // Observe only the space behind the pill. No layout reads on scroll.
    let observer: IntersectionObserver;
    const occupied = new Set<Element>();
    function observeControls() {
      observer.disconnect();
      occupied.clear();
      const targets = document.querySelectorAll(
        "a, button, input, textarea, select, summary, video, figure, main img, h1, h2, h3, dt, dd, p, [tabindex='0']"
      );
      for (const target of targets) if (target !== pill) observer.observe(target);
    }
    function measure() {
      observer?.disconnect();
      const box = pill.getBoundingClientRect();
      const margins = [box.top, innerWidth - box.right, innerHeight - box.bottom, box.left];
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.boundingClientRect.width) occupied.add(entry.target);
          else occupied.delete(entry.target);
        }
        pill.toggleAttribute("data-covered", occupied.size > 0);
      }, { rootMargin: margins.map(distance => (6 - distance) + "px").join(" ") });
      observeControls();
    }
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(pill);
    const changes = new MutationObserver(observeControls);
    changes.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", measure);
    return () => {
      resize.disconnect();
      observer.disconnect();
      changes.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [path]);

  return (
    <a ref={link} className="talk-link" href={href} target="_blank" rel="noreferrer"
      aria-label="Let’s talk on WhatsApp (opens in a new tab)">
      {children}
    </a>
  );
}
