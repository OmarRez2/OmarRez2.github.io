import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/profile";
import { projects } from "@/lib/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, images: [`${siteUrl}/images/omar-portrait-suit-v2.webp`] },
    ...["projects", "about", "certificates", "contact", "privacy"].map((path) => ({ url: `${siteUrl}/${path}/` })),
    ...projects.map((project) => ({
      url: `${siteUrl}/projects/${project.slug}/`,
      images: project.views.map((view) => `${siteUrl}${view.src}`),
    })),
  ];
}
