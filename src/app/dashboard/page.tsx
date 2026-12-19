import Link from 'next/link';
import { ensureDefaultOrg, getAnalytics, getKnowledgeDocs } from '@/lib/store';
import { MessageSquare, MousePointer2, BookOpen, Zap, ShieldCheck, ArrowUpRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const org = ensureDefaultOrg();
  const events = getAnalytics(org.id, 7);
  const docs = getKnowledgeDocs(org.id);

  const totalMessages = events.filter((e) => e.type === 'message_sent').length;
  const widgetOpens = events.filter((e) => e.type === 'widget_open').length;
  const triggersFired = events.filter((e) => e.type === 'trigger_fired').length;

  // Build last-7-days daily message counts
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86_400_000);
    return d.toISOString().split('T')[0];
  });
  const dailyMap: Record<string, number> = {};
  for (const e of events) {
    if (e.type === 'message_sent') {
      const d = e.timestamp.split('T')[0];
      dailyMap[d] = (dailyMap[d] || 0) + 1;
    }
  }
  const peak = Math.max(...days.map((d) => dailyMap[d] || 0), 0);
  const maxCount = Math.max(peak, 1);

  const stats = [
    { label: 'Messages', hint: 'Last 7 days', value: totalMessages, icon: MessageSquare },
    { label: 'Widget opens', hint: 'Last 7 days', value: widgetOpens, icon: MousePointer2 },
    { label: 'Smart triggers', hint: 'Last 7 days', value: triggersFired, icon: Zap },
    { label: 'Knowledge docs', hint: 'In the guide', value: docs.length, icon: BookOpen },
  ];

  return (
    <div className="dash-page">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="dash-eyebrow">Operator · Overview</span>
          <h1 className="dash-title">Welcome back</h1>
          <p className="dash-sub">
            {org.assistantName} is active for <strong className="font-semibold text-[#090d1c]">{org.name}</strong>
          </p>
        </div>
        <Link href="/dashboard/analytics" className="btn pill-silver btn-md">
          View analytics
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-5 md:mb-6">
        {stats.map(({ label, hint, value, icon: Icon }) => (
          <div key={label} className="dash-card dash-stat">
            <div className="dash-stat-label">
              <span>{label}</span>
              <Icon className="w-4 h-4" strokeWidth={1.8} />
            </div>
            <div className="dash-stat-value">{value}</div>
            <div className="dash-stat-foot">{hint}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-5">
        {/* Activity chart */}
        <section className="dash-card lg:col-span-3 overflow-hidden">
          <div className="dash-card-head">
            <h2 className="dash-card-title">
              <MessageSquare className="w-4 h-4" strokeWidth={1.8} />
              Messages — last 7 days
            </h2>
            <span className="dash-card-meta">{totalMessages} total</span>
          </div>
          <div className="p-5 md:p-6">
            <div className="dash-chart flex items-end gap-2 h-32 px-1">
              {days.map((d) => {
                const count = dailyMap[d] || 0;
                const height = Math.max((count / maxCount) * 100, 4);
                const cls = count === 0 ? 'dash-bar-zero' : count === peak ? 'dash-bar-peak' : '';
                return (
                  <div key={d} className="flex-1 h-full flex flex-col items-center justify-end">
                    <span className="dash-axis mb-1">{count}</span>
                    <div
                      className={`dash-bar ${cls}`}
                      style={{ height: `${height}%`, minHeight: '4px' }}
                      title={`${count} messages`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex gap-2 px-1 mt-2">
              {days.map((d) => (
                <span key={d} className="dash-axis flex-1 text-center uppercase">
                  {new Date(d).toLocaleDateString('en', { weekday: 'short' })}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="dash-card lg:col-span-2 overflow-hidden">
          <div className="dash-card-head">
            <h2 className="dash-card-title">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.8} />
              Private preview
            </h2>
            <span className="dash-status">Pilot</span>
          </div>
          <div className="p-5 md:p-6">
            <p className="text-sm leading-relaxed text-[#565068]">
              These statistics cover the operator preview only. Public lessons stay on the learner’s device.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/dashboard/knowledge" className="btn pill-sun btn-md">
                <BookOpen className="w-3.5 h-3.5" />
                Knowledge Base
              </Link>
              <Link href="/academy" className="btn pill-silver btn-md">
                Academy
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
