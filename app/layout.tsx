import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'M Group Enterprise',
  description: 'M Group Enterprise Operations Portal',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
