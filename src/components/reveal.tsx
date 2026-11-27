// Layout wrapper kept for call sites. Content no longer animates on scroll:
// motion is reserved for interactions (see the motion notes in globals.css).
export function Reveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return <div className={className}>{children}</div>;
}
