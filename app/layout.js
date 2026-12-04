import localFont from "next/font/local";
import "./globals.css";
import { AccountProvider } from "@/components/account/AccountProvider";
import { themeScript } from "@/utils/themeScript";
import { SITE_URL } from "@/utils/site";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const description = "The card game where going out first makes you President.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Presidents",
  description,
  openGraph: {
    title: "Presidents",
    description,
    siteName: "Presidents",
    type: "website",
    images: [{ url: "/og", width: 1200, height: 630, alt: "Presidents" }],
  },
  twitter: { card: "summary_large_image", title: "Presidents", description, images: ["/og"] },
};

export default function RootLayout({ children }) {
  return (
    // The theme script sets the "dark" class before React loads, so the classes differ.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased `}
      >
        <AccountProvider>{children}</AccountProvider>
      </body>
    </html>
  );
}
