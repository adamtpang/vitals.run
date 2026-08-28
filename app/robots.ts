import type { MetadataRoute } from "next";

const selectedAiCrawlers = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "CCBot",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: selectedAiCrawlers, allow: "/" },
    ],
    sitemap: "https://vitals.run/sitemap.xml",
    host: "https://vitals.run",
  };
}
