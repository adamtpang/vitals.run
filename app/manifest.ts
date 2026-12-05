import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vitals",
    short_name: "Vitals",
    description: "A wellness strain index from your band. Not a medical device.",
    // The Home Screen icon opens the app, not the marketing page.
    start_url: "/demo",
    display: "standalone",
    background_color: "#f7f3f0",
    theme_color: "#f7f3f0",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
