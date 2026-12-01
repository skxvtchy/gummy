import type { Metadata, Viewport } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/inter-tight";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import { AnnouncementBar, Header } from "@/components/sections/Header";
import { WaitlistProvider } from "@/components/waitlist/WaitlistProvider";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: {
    default: `${BRAND.name}: Caffeinated Gummies, Coming Soon`,
    template: `%s · ${BRAND.name}`,
  },
  description: BRAND.description,
  openGraph: {
    title: `${BRAND.name}: ${BRAND.tagline}`,
    description: BRAND.description,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fffaea",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <WaitlistProvider>
          <AnnouncementBar />
          <Header />
          {children}
        </WaitlistProvider>
      </body>
    </html>
  );
}
