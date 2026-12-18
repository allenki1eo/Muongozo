import type { Metadata } from 'next';
import LandingPage from '@/components/landing/LandingPage';

export const metadata: Metadata = {
  title: 'Muongozo · Bilingual Digital Guidance by Hanki Technologies',
  description:
    'Kiswahili-first digital guidance, live workplace coaching, cited knowledge answers, and offline HTML lessons. A product of Hanki Technologies.',
};

export default function Home() {
  return <LandingPage />;
}
