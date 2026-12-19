import Link from 'next/link';
import { ArrowUpRight, GraduationCap, ShieldCheck, Download } from 'lucide-react';

export default function InstallPage() {
  return (
    <div className="dash-page">
      <header className="mb-7">
        <span className="dash-eyebrow">Operator · Share</span>
        <h1 className="dash-title">Share practice lessons</h1>
        <p className="dash-sub">Share the public Academy page or the offline lesson file with learners. Neither requires an account.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-5 max-w-4xl">
        <section className="dash-card lg:col-span-3 overflow-hidden">
          <div className="dash-card-head">
            <h2 className="dash-card-title">
              <GraduationCap className="w-4 h-4" strokeWidth={1.8} />
              Public Academy
            </h2>
            <span className="dash-card-meta">No account</span>
          </div>
          <div className="p-5 md:p-6">
            <p className="text-sm leading-relaxed text-[#565068]">
              Learners open the Academy in any browser, practise step by step, and keep their progress on their own device.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link className="btn pill-sun btn-md" href="/academy">
                Open Muongozo Academy
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <span className="font-mono text-[11px] text-[#7a7690]">/academy</span>
            </div>
          </div>
        </section>

        <section className="dash-card lg:col-span-2 overflow-hidden">
          <div className="dash-card-head">
            <h2 className="dash-card-title">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.8} />
              Keep the preview private
            </h2>
          </div>
          <div className="p-5 md:p-6">
            <p className="text-sm leading-relaxed text-[#565068]">
              The AI preview is private. Cross-site widgets and browser extensions are paused during this pilot.
              Never share the operator password or paste credentials into an installation snippet.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#565068]">
              <Download className="w-3.5 h-3.5" />
              Offline lessons ship as files
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
