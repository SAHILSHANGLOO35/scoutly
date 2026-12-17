import type { Metadata } from "next"
import { Geist, Inter, Manrope } from "next/font/google"

import "@workspace/ui/globals.css"
import { ThemeProvider } from "@/components/theme-provider"

const fontInter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const fontManrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
})

const fontGeist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "Scoutly - Your next-level research engine",
    template: "%s · Scoutly",
  },
  description:
    "Ask anything. Scoutly searches the live web, weighs the sources, and writes you a clear, cited answer with smarter follow-up questions.",
  applicationName: "Scoutly",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      {
        media: "(prefers-color-scheme: light)",
        url: "/favicon-light-32x32.png",
        type: "image/png",
        sizes: "32x32",
      },
      {
        media: "(prefers-color-scheme: dark)",
        url: "/favicon-32x32.png",
        type: "image/png",
        sizes: "32x32",
      },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fontInter.variable} ${fontManrope.variable} ${fontGeist.variable} font-inter antialiased`}
    >
      <body className="font-sans antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
