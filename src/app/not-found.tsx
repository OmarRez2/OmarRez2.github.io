import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <div className="shell py-24 lg:py-36">
      <h1 className="type-page max-w-[14ch]">This page is not in the data</h1>
      <p className="mt-5 max-w-[52ch] text-lg text-muted">The address may be mistyped, or the page may have moved. The case studies are the best place to start again.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/projects/" className="btn btn-primary">See the projects</Link>
        <Link href="/" className="btn btn-quiet">Go to the home page</Link>
      </div>
    </div>
  );
}
