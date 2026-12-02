import type { MetadataRoute } from "next";

import { APP_DESCRIPTION, APP_NAME } from "@/lib/constants";
import { DASHBOARD_HOME } from "@/lib/navigation";

/** Web app manifest — lets the dashboard be installed as a PWA using the icons in `public/icons`. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${APP_NAME} — Inventory & Store Operations`,
    short_name: APP_NAME,
    description: APP_DESCRIPTION,
    start_url: DASHBOARD_HOME,
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#0f766e",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
