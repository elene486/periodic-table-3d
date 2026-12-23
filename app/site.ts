// The site's name, description and address, used for search engines and shared links.

export const SITE_TITLE = "3D Periodic Table";
export const SITE_DESCRIPTION =
  "Explore real-looking 3D elements, from the sample down to the atom, with sourced facts for chemistry students.";

// On Vercel the address is filled in for you. On another host, or to choose the
// address yourself, set NEXT_PUBLIC_SITE_URL, such as https://example.com.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")
).replace(/\/$/, "");
