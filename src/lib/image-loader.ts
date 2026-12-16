/**
 * Static hosting cannot resize images, so scripts/optimize-images.py writes a
 * "-720.webp" file beside every published image and this loader picks between them.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return width <= 720 && src.endsWith(".webp") ? src.replace(/\.webp$/, "-720.webp") : src;
}
