// Root layout for the whole admin panel. Self-hosts Poppins via next/font (matches the
// mobile app's font, no runtime Google Fonts request, no layout shift) and applies it as
// the default sans font through the --font-poppins CSS variable wired in tailwind.config.ts.
import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: 'PrepStation Admin',
  description: 'Content and student management for PrepStation.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="font-sans text-ink">{children}</body>
    </html>
  );
}
