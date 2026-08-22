import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const siteUrl = process.env.SITE_URL ?? 'http://localhost:3000';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'EverydayDone — Everyday tasks, simply done',
  description: 'Fast, friendly everyday calculators and private file tools made for real life in Australia.',
  openGraph: {
    title: 'EverydayDone — Everyday tasks, simply done',
    description: 'Fast, friendly everyday calculators and private file tools made for real life in Australia.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'EverydayDone — Everyday tasks, simply done.' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EverydayDone — Everyday tasks, simply done',
    description: 'Fast, friendly everyday calculators and private file tools made for real life in Australia.',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
