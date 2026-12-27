import { IBM_Plex_Mono } from "next/font/google";
import { SITE_URL, markdownUrl, profile } from "@/constants/profile";
import { OG_IMAGE } from "@/lib/seo";
import { withBasePath } from "@/lib/basePath";
import { getFontFacesCSS } from "@/lib/fontFaces";
import "./globals.css";
import "@/components/Typography/Typography.css";

const CF_ANALYTICS_TOKEN = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;

// Downloaded at build time and served from this site. Exposed as a CSS variable for the footer.
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${profile.name} — Software Engineer`,
    template: `%s — ${profile.name}`,
  },
  description: profile.summary,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: `${SITE_URL}/` }],
  creator: profile.name,
  publisher: profile.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: profile.name,
    title: profile.name,
    description: profile.tagline,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: profile.name,
    description: profile.tagline,
    images: [OG_IMAGE.url],
  },
  icons: {
    icon: withBasePath("/logo.svg"),
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={plexMono.variable}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: getFontFacesCSS() }} />
        <link rel="describedby" href={markdownUrl("llms.txt")} />
      </head>
      <body>
        {children}
        {CF_ANALYTICS_TOKEN && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: CF_ANALYTICS_TOKEN })}
          />
        )}
      </body>
    </html>
  );
}
