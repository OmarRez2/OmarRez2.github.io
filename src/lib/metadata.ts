import type { Metadata } from "next";

/** Title, description, canonical URL and share card for one page. `path` ends with a slash. */
export function pageMetadata({ title, description, path, image = "/images/social/home.jpg", imageAlt = "Omar Rezk | Data Engineering, Data Analytics and Business Intelligence" }: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
}): Metadata {
  const shareTitle = path === "/" ? title : `${title} | Omar Rezk`;
  const images = [{ url: image, width: 1200, height: 630, alt: imageAlt }];
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "en_US", siteName: "Omar Rezk", title: shareTitle, description, url: path, images },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}

/** Serialises structured data safely inside a <script> element. */
export const jsonLd = (value: object) => ({ __html: JSON.stringify(value).replace(/</g, "\\u003c") });
