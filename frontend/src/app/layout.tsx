import type { Metadata } from 'next';
import { Playfair_Display, DM_Sans } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Footer } from '@/components/layout/Footer';
import { AuthProvider } from '@/components/providers/AuthProvider';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Luxe & Co — Premium Lifestyle Essentials',
    template: '%s | Luxe & Co',
  },
  description:
    'Discover curated premium apparel, accessories, footwear, and home essentials. Quality craftsmanship meets timeless design at Luxe & Co.',
  keywords: ['premium fashion', 'lifestyle', 'accessories', 'ecommerce', 'luxury essentials'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Luxe & Co',
    title: 'Luxe & Co — Premium Lifestyle Essentials',
    description: 'Curated essentials for the modern lifestyle.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable}`} data-scroll-behavior="smooth">
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <AnnouncementBar />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
