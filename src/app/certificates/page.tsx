import type { Metadata } from "next";
import { CertificateList } from "@/components/certificate-list";
import { pageMetadata } from "@/lib/metadata";
import { certificates } from "@/lib/profile";

export const metadata: Metadata = pageMetadata({
  title: "Certificates",
  description: "Omar Rezk's training and recognition in data analysis, SQL, AI and development, including DEPI, Almentor, Samsung, Huawei, IEEE and ITI.",
  path: "/certificates/",
});

const groups = (["Data and AI", "Development", "Recognition"] as const).map((name) => (
  { name, items: certificates.filter((item) => item.group === name) }
));

export default function CertificatesPage() {
  return (
    <div className="shell pt-10 pb-20 lg:pt-14 lg:pb-28">
      <header className="pb-6">
        <h1 className="type-page">Certificates and training</h1>
        <p className="mt-5 max-w-[62ch] text-lg text-muted">Select a certificate to see the details and open the original scan.</p>
      </header>
      <CertificateList groups={groups} />
    </div>
  );
}
