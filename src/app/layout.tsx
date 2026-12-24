import type { Metadata } from "next";
import { Anek_Bangla, Inter } from "next/font/google";
import { Providers } from "@/components/site/providers";
import "./globals.css";

// One font for the whole site. Inter has no Bangla letters and no ৳ sign,
// so the browser takes those from Anek Bangla.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bangla = Anek_Bangla({
  variable: "--font-bangla",
  subsets: ["bengali"],
  preload: false,
});

export const metadata: Metadata = {
  title: { default: "FarmCart", template: "%s · FarmCart" },
  description: "Buy produce directly from farmers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${bangla.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
