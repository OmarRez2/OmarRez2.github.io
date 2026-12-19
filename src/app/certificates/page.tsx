import type { Metadata } from "next";
import { CertificateList } from "@/components/certificate-list";
import { pageMetadata } from "@/lib/metadata";
import { certificates } from "@/lib/profile";

export const metadata: Metadata = pageMetadata({
  title: "Certificates",
  description: "Explore Omar Rezk’s data analysis and AI training and eYouth’s recognition for teaching and mentoring in the Digital Egypt Cubs Initiative.",
  path: "/certificates/",
});

export default function CertificatesPage() {
  return (
    <div className="shell pt-10 pb-20 lg:pt-14 lg:pb-28">
      <header className="pb-6">
        <h1 className="type-page">Certificates and training</h1>
        <p className="mt-5 max-w-[62ch] text-lg text-muted">Select a certificate to see the details and open the original document.</p>
      </header>
      <CertificateList items={certificates} />
    </div>
  );
}
