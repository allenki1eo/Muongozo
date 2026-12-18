import Link from 'next/link';

export default function InstallPage() {
  return (
    <div className="max-w-xl p-8 space-y-4">
      <h1 className="text-2xl font-bold">Share practice lessons</h1>
      <p>Share the public Academy page or the offline lesson file with learners. Neither requires an account.</p>
      <Link className="block underline" href="/academy">Open Muongozo Academy</Link>
      <p>The AI preview is private. Cross-site widgets and browser extensions are paused during this pilot.
        Never share the operator password or paste credentials into an installation snippet.</p>
    </div>
  );
}
