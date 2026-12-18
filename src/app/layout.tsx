import type { Metadata } from 'next';
import { Fraunces, JetBrains_Mono, Outfit } from 'next/font/google';
import './globals.css';

const sans = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const display = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Muongozo · Hanki Technologies',
  description:
    'Jifunze kutumia mifumo ya kidijitali hatua kwa hatua, kwa Kiswahili au Kiingereza. Bidhaa ya Hanki Technologies.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={[sans.variable, display.variable, mono.variable].join(' ')}>
      <body>{children}</body>
    </html>
  );
}
