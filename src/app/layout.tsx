import type { Metadata } from 'next';
import { JetBrains_Mono, Newsreader, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const serif = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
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
    <html lang="en" className={[sans.variable, serif.variable, mono.variable].join(' ')}>
      <body>{children}</body>
    </html>
  );
}
