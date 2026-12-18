import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Live from '../../live/Live';
import '../../live/live.css';

export default function LivePage() {
  return <Live academyLink={<Link href="/academy"><ArrowLeft/> Academy</Link>} />;
}
