import type { Metadata } from "next";
import { Inter, Space_Grotesk, Plus_Jakarta_Sans, Fira_Code } from "next/font/google";
import { Toaster } from "sonner";
import { UserProvider } from "@/context/UserContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Use system font fallback if Google Fonts fetch fails
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});


const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
});

export const viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://colloabuilder.online"),
  title: {
    default: "Colloabuilder | The Digital Forge",
    template: "%s | Colloabuilder",
  },
  description: "Bridge the gap between solving algorithms and building production-ready web apps. Learn, code, collaborate, and deploy in one unified space.",
  keywords: [
    "Colloabuilder",
    "Digital Forge",
    "collaborative code editor",
    "real-time development",
    "learn code",
    "web development platform",
    "algorithm to production",
    "online IDE",
    "collaborative IDE",
    "deploy web apps",
    "software engineering classroom",
    "nextjs editor"
  ],
  authors: [{ name: "Colloabuilder Team" }],
  creator: "Colloabuilder",
  icons: {
    icon: [
      { url: "https://ik.imagekit.io/DEMOPROJECT/8e860f02-ad41-4d82-b951-335a7cb9d3db.png", type: "image/png" },
    ],
    apple: [
      { url: "https://ik.imagekit.io/DEMOPROJECT/8e860f02-ad41-4d82-b951-335a7cb9d3db.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "Colloabuilder | The Digital Forge",
    description: "Bridge the gap between solving algorithms and building production-ready web apps. Learn, code, collaborate, and deploy in one unified space.",
    url: "https://colloabuilder.online",
    siteName: "Colloabuilder",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://ik.imagekit.io/DEMOPROJECT/8e860f02-ad41-4d82-b951-335a7cb9d3db.png",
        width: 1200,
        height: 630,
        alt: "Colloabuilder Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Colloabuilder | The Digital Forge",
    description: "Bridge the gap between solving algorithms and building production-ready web apps. Learn, code, collaborate, and deploy in one unified space.",
    images: ["https://ik.imagekit.io/DEMOPROJECT/8e860f02-ad41-4d82-b951-335a7cb9d3db.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link 
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${plusJakarta.variable} ${firaCode.variable} antialiased`}
        suppressHydrationWarning={true}
      >
        <ThemeProvider>
          <UserProvider>
            <Toaster position="top-right" theme="dark" richColors closeButton />
            {children}
          </UserProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
