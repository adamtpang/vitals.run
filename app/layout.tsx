import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "vitals.run - Adam Pang's living protocol",
  description:
    "A public, living expression of Adam Pang's own health system. Sleep, diet, training, and mind, stated in exact numbers, no products, no supplements to sell.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <div className="mx-auto max-w-2xl px-6 py-16">{children}</div>
      </body>
    </html>
  );
}
