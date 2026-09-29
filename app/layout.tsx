import type { Metadata } from "next";
import { Geist, Geist_Mono, Open_Sans, Poppins } from "next/font/google";


import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import { SITE_URL } from "@/lib/config/site";
import { GLOBAL_SOCIAL_IMAGE_URL } from "@/lib/seo/social";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const openSans = Open_Sans({
  subsets: ['latin'],
  display: 'swap',
})

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FlowATS | Software de selección de personal",
    template: "%s | FlowATS",
  },
  description:
    "FlowATS es el software de selección de personal para gestionar candidatos, vacantes y procesos de contratación desde un solo lugar.",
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
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "FlowATS",
    locale: "es_AR",
    title: "FlowATS | Software de selección de personal",
    description:
      "FlowATS es el software de selección de personal para gestionar candidatos, vacantes y procesos de contratación desde un solo lugar.",
    images: [
      {
        url: GLOBAL_SOCIAL_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "FlowATS, software de selección de personal",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FlowATS | Software de selección de personal",
    description:
      "FlowATS es el software de selección de personal para gestionar candidatos, vacantes y procesos de contratación desde un solo lugar.",
    images: [GLOBAL_SOCIAL_IMAGE_URL],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-AR"
      className={`${poppins.variable} ${poppins.className} h-full antialiased dark `}
    >
      <AuthProvider>
        <body className="min-h-full flex flex-col">{children}
          <Toaster position="top-right" />
        </body>
      </AuthProvider>
    </html>
  );
}
