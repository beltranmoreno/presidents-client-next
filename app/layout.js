import localFont from "next/font/local";
import "./globals.css";
import { AccountProvider } from "@/components/account/AccountProvider";
import { themeScript } from "@/utils/themeScript";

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

export const metadata = {
  title: "Presidents",
  description: "The card game where going out first makes you President.",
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
