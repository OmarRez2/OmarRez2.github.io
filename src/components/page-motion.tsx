"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Progressive enhancement. Nothing is hidden while waiting for the observer. */
export function PageMotion() {
  const path = usePathname();

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.classList.add("entered");
      }
    });
    const targets = document.querySelectorAll("main :is(.credential, .showcase, .career-step, .kpi, figure, #work article)");
    targets.forEach((target) => observer.observe(target));
    function stop() {
      observer.disconnect();
      targets.forEach((target) => target.classList.remove("entered"));
    }
    reduced.addEventListener("change", stop);
    return () => {
      stop();
      reduced.removeEventListener("change", stop);
    };
  }, [path]);

  return null;
}
