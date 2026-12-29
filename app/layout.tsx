import type { Metadata } from "next";
import { STIX_Two_Text } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import NavigationProgress from "@/components/layout/navigation-progress";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { siteConfig } from "@/config/site";
import "@/styles/index.css";

const font = STIX_Two_Text({
  subsets: ["latin", "latin-ext", "greek"],
});

const { name, description, url, keywords, author } = siteConfig;
const analyticsId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS;

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: name, template: `%s | ${name}` },
  description,
  keywords,
  authors: [author],
  creator: author.name,
  openGraph: { type: "website", locale: "en_US", url, title: name, description, siteName: name },
  twitter: { card: "summary", title: name, description, creator: author.name },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={font.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <NavigationProgress />
          {children}
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
        {analyticsId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`} />
            <Script id="google-analytics">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${analyticsId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
