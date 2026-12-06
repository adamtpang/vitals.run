import type { Metadata, Viewport } from "next";
import { DM_Sans, Karla, Manrope } from "next/font/google";
import "./globals.css";
import { Disclaimer } from "@/components/disclaimer";
import { SwRegister } from "@/components/sw-register";

const body = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const display = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const label = Karla({ variable: "--font-karla", subsets: ["latin"], weight: "700" });

export const metadata: Metadata = {
  metadataBase: new URL("https://vitals.run"),
  title: "Vitals: see your heart score",
  description:
    "Vitals reads your Sensor Bio band, shows how well your heart recovered overnight and the one thing holding it back most, and gives you a plan to bring the number up. Your own nights show whether it is working. A wellness index, not a medical device.",
  applicationName: "Vitals",
  appleWebApp: { capable: true, title: "Vitals", statusBarStyle: "default" },
  openGraph: {
    title: "Vitals",
    description: "Heart disease takes years. Start tonight. See what is straining your heart, from the Sensor Bio band you already wear.",
    url: "/",
    siteName: "Vitals",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f3f0" },
    { media: "(prefers-color-scheme: dark)", color: "#121110" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} ${label.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <div className="flex-1">{children}</div>
        <Disclaimer />
        <SwRegister />
      </body>
    </html>
  );
}
