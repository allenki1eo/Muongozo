import { notFound } from 'next/navigation';
import { library } from '@/studio/server';
import { validId, currentRelease, validated } from '@/studio/model';
import Player from '@/studio/Player';
import '@/live/live.css';
import '@/studio/studio.css';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false }, title: 'Muongozo · Hanki' };
export default async function Learn({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!validId(id)) notFound();
  const book = library().find((b) => b.id === id);
  const release = book && currentRelease(book);
  if (!release) notFound();
  return <Player lesson={validated(release.lesson)} version={release.version} />;
}
