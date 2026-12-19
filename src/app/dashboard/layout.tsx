import Link from 'next/link';
import { ExternalLink, ArrowUpLeft } from 'lucide-react';
import { MuongozoLogo } from '@/components/MuongozoLogo';
import DashboardNav from './DashboardNav';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="en" className="dash-shell dot-canvas flex flex-col md:flex-row h-screen">
      {/* Sidebar */}
      <aside className="dash-side md:w-60 md:flex-shrink-0 flex flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-5 md:py-5 md:border-b md:border-[rgba(15,23,42,0.08)]">
          <Link href="/" className="flex items-center gap-2.5 min-w-0" aria-label="Muongozo home">
            <MuongozoLogo size={32} className="dash-mark flex-shrink-0" />
            <span className="flex flex-col leading-tight min-w-0">
              <span className="font-semibold text-[15px] tracking-[-0.02em] text-[#090d1c]">Muongozo</span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#565068] whitespace-nowrap">
                Hanki Technologies
              </span>
            </span>
          </Link>
          <Link href="/embed" target="_blank" className="btn pill-silver btn-sm md:hidden">
            <ExternalLink className="w-3 h-3" />
            Preview
          </Link>
        </div>
        <DashboardNav />
        <div className="dash-side-foot hidden md:flex flex-col gap-3 p-3">
          <Link href="/embed" target="_blank" className="btn pill-silver btn-md w-full">
            <ExternalLink className="w-3.5 h-3.5" />
            Preview Widget
          </Link>
          <div className="flex items-center justify-between px-1.5">
            <span className="dash-status">Private preview</span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#565068] hover:text-[#090d1c]"
            >
              <ArrowUpLeft className="w-3 h-3" />
              Site
            </Link>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 overflow-auto">{children}</main>
    </div>
  );
}
