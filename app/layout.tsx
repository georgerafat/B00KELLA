import './globals.css';

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';

import { Providers } from '@/components/providers';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bookella - متجرك الموثوق لأفضل الكتب في جميع المجالات",
  description: "🪷📚 Bookella - نوفر لك تجربة قراءة استثنائية مع آلاف الكتب في جميع المجالات. اكتشف كتبك المفضلة واحصل على توصيات ذكية من الذكاء الاصطناعي.",
  keywords: ["كتب", "كتب عربية", "كتب إنجليزية", "قراءة", "متجر كتب", "استعارة كتب", "توصيات ذكية", "Bookella"],
  authors: [{ name: "Bookella Team" }],
  openGraph: {
    title: "Bookella - متجرك الموثوق لأفضل الكتب",
    description: "نوفر لك تجربة قراءة استثنائية مع آلاف الكتب في جميع المجالات",
    type: "website",
    locale: "ar_EG",
    siteName: "Bookella",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bookella - متجرك الموثوق لأفضل الكتب",
    description: "نوفر لك تجربة قراءة استثنائية مع آلاف الكتب في جميع المجالات",
  },
  robots: {
    index: true,
    follow: true,
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "var(--background)",
                color: "var(--foreground)",
                border: "1px solid var(--border)",
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}

