import { cn } from "@/lib/utils";

// Scroll-driven reveal implemented in CSS (.reveal in globals.css); no client JavaScript.
export function Reveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return <div className={cn("reveal", className)}>{children}</div>;
}
