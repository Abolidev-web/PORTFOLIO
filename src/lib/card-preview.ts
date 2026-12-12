// Smaller copies of the bundled covers for list views on static hosts.
const previews: Record<string, string> = {
  "/images/projects/aria-service-concept.jpg": "/images/previews/aria-service-concept.webp",
  "/images/projects/atelier-concept.jpg": "/images/previews/atelier-concept.webp",
  "/images/projects/noor-wordpress-concept.jpg": "/images/previews/noor-wordpress-concept.webp",
  "/images/projects/nova-commerce-concept.jpg": "/images/previews/nova-commerce-concept.webp",
  "/images/projects/orbit-custom-concept.jpg": "/images/previews/orbit-custom-concept.webp",
  "/images/projects/vertex-corporate-concept.jpg": "/images/previews/vertex-corporate-concept.webp",
};

export function cardPreview(url: string) {
  return previews[url] ?? url;
}
