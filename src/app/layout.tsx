import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/lib/site";
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource-variable/nunito/wght.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource-variable/literata/wght.css";
import "@fontsource-variable/literata/wght-italic.css";
import "./globals.css";
import { brand } from "@/lib/brand";
import { Providers } from "@/components/shell/providers";
import { themeScript } from "@/lib/theme";
import { Sky } from "@/components/art/sky";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
  applicationName: brand.name,
  openGraph: { type: "website", siteName: brand.name, title: `${brand.name}: ${brand.tagline}`, description: brand.description, url: "/" },
  twitter: { card: "summary_large_image", title: `${brand.name}: ${brand.tagline}`, description: brand.description },
  appleWebApp: { capable: true, title: brand.name, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#070920" },
    { media: "(prefers-color-scheme: dark)", color: "#070920" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className="dark h-full">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-on-ink"
        >
          Skip to content
        </a>
        <Sky />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
