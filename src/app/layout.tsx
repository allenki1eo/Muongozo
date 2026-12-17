import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Muongozo · Hanki',
  description: 'Jifunze kutumia mifumo ya kidijitali hatua kwa hatua, kwa Kiswahili au Kiingereza.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="sw"><body>{children}</body></html>;
}
