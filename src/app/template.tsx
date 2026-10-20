// Remounted on navigation, so the CSS page-enter animation replays between routes.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
