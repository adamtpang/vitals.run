import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vitals",
    short_name: "Vitals",
    description: "A wellness strain index from your band. Not a medical device.",
    // The Home Screen icon opens the app, not the marketing page.
    start_url: "/demo",
    display: "standalone",
    background_color: "#f6f2ee",
    theme_color: "#f6f2ee",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
