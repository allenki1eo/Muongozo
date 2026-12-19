'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { LayoutDashboard, BookOpen, BarChart2, Settings, Download, Clapperboard, Plug } from 'lucide-react';

const nav = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/enterprise', label: 'Organizations', icon: Plug },
  { href: '/dashboard/studio', label: 'Studio', icon: Clapperboard },
  { href: '/dashboard/knowledge', label: 'Knowledge Base', icon: BookOpen },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart2 },
  { href: '/dashboard/install', label: 'Share lessons', icon: Download },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

function isActive(pathname: string, href: string) {
  if (href === '/dashboard') return pathname === '/dashboard';
  return pathname === href || pathname.startsWith(href + '/');
}

export default function DashboardNav() {
  const pathname = usePathname() || '/dashboard';
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    // On the mobile top bar, keep the active route visible in the scrolling strip.
    const nav = ref.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollLeft += active.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);
  return (
    <nav ref={ref} aria-label="Dashboard" className="dash-nav flex md:block overflow-x-auto flex-1 gap-1 px-3 py-2 md:px-3 md:py-4 md:space-y-1">
      {nav.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className="dash-nav-link"
          >
            <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={1.9} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
