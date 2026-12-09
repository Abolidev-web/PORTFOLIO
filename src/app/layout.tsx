import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn/wght.css";
import "@fontsource-variable/inter/wght.css";
import "./globals.css";
import { AppProvider } from "@/components/providers/app-provider";
import { getSettings } from "@/lib/db/repositories";
import { canonicalHref } from "@/lib/paths";
import { getRequestPreferences } from "@/lib/server-preferences";

function canonicalBase() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  try {
    return new URL(raw);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();
  const settings = getSettings();
  const fa = locale === "fa";
  const title = fa ? settings.seoTitleFa : settings.seoTitleEn;
  const description = fa ? settings.seoDescriptionFa : settings.seoDescriptionEn;
  const base = canonicalBase();

  return {
    metadataBase: base,
    title: {
      default: title,
      template: fa ? `%s | ${settings.ownerNameFa}` : `%s | SYED ABOLFAZL`,
    },
    description,
    applicationName: "SYED ABOLFAZL",
    authors: [{ name: settings.ownerNameEn, url: base }],
    creator: settings.ownerNameEn,
    publisher: settings.brandName,
    keywords: fa
      ? ["سید ابوالفضل", "SYED ABOLFAZL", "طراحی سایت", "توسعه وب", "UI UX", "طراحی سایت فروشگاهی", "وردپرس", "Next.js"]
      : ["Syed Abolfazl", "SYED", "web designer", "web developer", "UI UX designer", "Next.js developer", "WordPress", "e-commerce design"],
    alternates: { canonical: canonicalHref("/") },
    openGraph: {
      type: "website",
      url: base,
      siteName: "SYED ABOLFAZL",
      locale: fa ? "fa_IR" : "en_US",
      alternateLocale: fa ? ["en_US"] : ["fa_IR"],
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    category: "technology",
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#080B12" },
    { media: "(prefers-color-scheme: light)", color: "#F4F7FF" },
  ],
};

const bootScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var c=function(n){var m=document.cookie.match(new RegExp('(?:^|; )'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):''};var t=c('syed_theme')||localStorage.getItem('syed_theme');if(t==='light'||t==='dark'){d.dataset.theme=t;d.style.colorScheme=t}}catch(e){}})();`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { locale, theme } = await getRequestPreferences();
  const dir = locale === "fa" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} data-theme={theme} style={{ colorScheme: theme }} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <AppProvider initialLocale={locale} initialTheme={theme}>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
