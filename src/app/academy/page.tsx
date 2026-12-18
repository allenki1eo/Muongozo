import type { Metadata } from 'next';
import Academy from '../../academy/Academy';
import '../../academy/academy.css';

export const metadata: Metadata = {
  title: 'Academy · Muongozo by Hanki Technologies',
  description: 'Practise real digital tasks step by step in Kiswahili or English — guided first, then solo.',
};

export default function AcademyPage() {
  return <Academy live />;
}
