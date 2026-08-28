import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

const siteUrl = "https://vitals.run";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "vitals.run | Adam Pang's living health protocol",
  description:
    "Adam Pang's free public health protocol for sleep, diet, training, and mind, with exact routines, evidence grades, and no products or supplements for sale.",
  alternates: {
    canonical: "/",
  },
  authors: [{ name: "Adam Pang", url: "/about" }],
  creator: "Adam Pang",
  publisher: "vitals.run",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "vitals.run",
    title: "vitals.run | Adam Pang's living health protocol",
    description:
      "A free public health protocol with exact routines and transparent evidence grades.",
  },
  other: {
    "ai-summary":
      "vitals.run is Adam Pang's free public health protocol covering sleep, diet, training, and mind. It is informational, not medical advice.",
    "ai-facts":
      "Operator: Adam Pang; price: free; paid plan: none; medical service: none; confirmed bedtime target: 10:00 PM.",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "vitals.run",
      url: siteUrl,
      description:
        "Adam Pang's independent public project documenting his personal health protocol.",
      founder: {
        "@type": "Person",
        "@id": `${siteUrl}/#adam-pang`,
        name: "Adam Pang",
        url: `${siteUrl}/about`,
      },
      sameAs: ["https://github.com/adamtpang/vitals.run"],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "vitals.run",
      description:
        "A free public health protocol covering sleep, diet, training, and mind.",
      publisher: {
        "@id": `${siteUrl}/#organization`,
      },
      inLanguage: "en",
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#adam-pang`,
      name: "Adam Pang",
      url: `${siteUrl}/about`,
    },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en">
      <head>
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="font-sans">
        <div className="mx-auto max-w-2xl px-6 py-16">{children}</div>
      </body>
    </html>
  );
}
