// app/layout.tsx
import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'CutOut — Free AI Background Remover',
  description:
    'Remove image backgrounds instantly with AI. Free, fast, and precise. Download transparent PNG in seconds. No sign-up required.',
  keywords: [
    'background remover',
    'remove background',
    'transparent PNG',
    'AI background removal',
    'free background remover',
    'image cutout',
  ],
  authors: [{ name: 'CutOut' }],
  openGraph: {
    title: 'CutOut — Free AI Background Remover',
    description: 'Remove image backgrounds instantly with AI. Free, no sign-up.',
    type: 'website',
    url: 'https://cutout.app',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CutOut — Free AI Background Remover',
    description: 'Remove image backgrounds instantly with AI.',
    images: ['/og-image.png'],
  },
  robots: { index: true, follow: true },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#fdfcf9" />
      </head>
      <body>{children}</body>
    </html>
  );
}
