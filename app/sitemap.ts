import type { MetadataRoute } from "next";
import { PAGES } from "./elements";
import { SITE_URL } from "./site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...Object.values(PAGES)].map((path) => ({ url: `${SITE_URL}${path}` }));
}
