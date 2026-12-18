import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const sans = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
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
    <html lang="en" className={[sans.variable, mono.variable].join(' ')}>
      <body>{children}</body>
    </html>
  );
}
