import { ensureDefaultOrg, getAnalytics } from '@/lib/store';
import { MessageSquare, MousePointer2, Zap, TrendingUp, MapPin } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function AnalyticsPage() {
  const org = ensureDefaultOrg();
  const events = getAnalytics(org.id, 14);

  const totalMessages = events.filter((e) => e.type === 'message_sent').length;
  const widgetOpens = events.filter((e) => e.type === 'widget_open').length;
  const triggers = events.filter((e) => e.type === 'trigger_fired');

  const triggerBreakdown: Record<string, number> = {};
  for (const t of triggers) {
    const key = (t.data.trigger as string) || 'unknown';
    triggerBreakdown[key] = (triggerBreakdown[key] || 0) + 1;
  }

  // 14-day daily breakdown
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86_400_000);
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

  // Page distribution
  const pageCounts: Record<string, number> = {};
  for (const e of events) {
    if (e.type === 'message_sent' && e.data.url) {
      const url = e.data.url as string;
      try {
        const path = new URL(url).pathname;
        pageCounts[path] = (pageCounts[path] || 0) + 1;
      } catch {
        pageCounts[url] = (pageCounts[url] || 0) + 1;
      }
    }
  }
  const topPages = Object.entries(pageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const triggerLabels: Record<string, string> = {
    inactivity: 'Idle / Stuck',
    rage_click: 'Rage Click',
    error: 'JS Error',
    user: 'User-initiated',
  };

  return (
    <div className="dash-page">
      <header className="mb-7">
        <span className="dash-eyebrow">Operator · Analytics</span>
        <h1 className="dash-title">Analytics</h1>
        <p className="dash-sub">
          Last 14 days · <span className="font-medium text-[#090d1c]">{org.name}</span>
        </p>
      </header>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mb-5 md:mb-6">
        {[
          { label: 'Total messages', value: totalMessages, icon: MessageSquare },
          { label: 'Widget opens', value: widgetOpens, icon: MousePointer2 },
          { label: 'Smart triggers fired', value: triggers.length, icon: Zap },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="dash-card dash-stat">
            <div className="dash-stat-label">
              <span>{label}</span>
              <Icon className="w-4 h-4" strokeWidth={1.8} />
            </div>
            <div className="dash-stat-value">{value}</div>
            <div className="dash-stat-foot">Last 14 days</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
        {/* Daily chart */}
        <section className="dash-card overflow-hidden">
          <div className="dash-card-head">
            <h2 className="dash-card-title">
              <TrendingUp className="w-4 h-4" strokeWidth={1.8} />
              Daily Messages — 14 days
            </h2>
            <span className="dash-card-meta">Peak {peak}</span>
          </div>
          <div className="p-5 md:p-6">
            {totalMessages === 0 ? (
              <div className="dash-empty h-36">
                <span className="dash-empty-icon">
                  <TrendingUp className="w-[18px] h-[18px]" strokeWidth={1.8} />
                </span>
                No data yet — embed the widget to start seeing activity
              </div>
            ) : (
              <>
                <div className="dash-chart h-32 px-1">
                  {days.map((d) => {
                    const count = dailyMap[d] || 0;
                    const pct = (count / maxCount) * 100;
                    const cls = count === 0 ? 'dash-bar-zero' : count === peak ? 'dash-bar-peak' : '';
                    return (
                      <div key={d} className="flex-1 h-full flex flex-col items-center justify-end">
                        <div
                          className={`dash-bar ${cls}`}
                          style={{ height: `${Math.max(pct, 3)}%`, minHeight: '3px' }}
                          title={`${count}`}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-[0.45rem] px-1 mt-2">
                  {days.map((d) => (
                    <span key={d} className="dash-axis flex-1 text-center">
                      {new Date(d + 'T00:00:00').getDate()}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Smart trigger breakdown */}
        <section className="dash-card overflow-hidden">
          <div className="dash-card-head">
            <h2 className="dash-card-title">
              <Zap className="w-4 h-4" strokeWidth={1.8} />
              Smart Trigger Breakdown
            </h2>
            <span className="dash-card-meta">{triggers.length} fired</span>
          </div>
          <div className="p-5 md:p-6">
            {Object.keys(triggerBreakdown).length === 0 ? (
              <div className="dash-empty h-36">
                <span className="dash-empty-icon">
                  <Zap className="w-[18px] h-[18px]" strokeWidth={1.8} />
                </span>
                No triggers fired yet
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(triggerBreakdown)
                  .sort((a, b) => b[1] - a[1])
                  .map(([key, count]) => {
                    const pct = Math.round((count / triggers.length) * 100);
                    return (
                      <div key={key}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="font-medium text-[#090d1c]">{triggerLabels[key] || key}</span>
                          <span className="font-mono text-xs tabular-nums text-[#565068]">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="dash-meter dash-meter-lake">
                          <span style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </section>

        {/* Top pages */}
        <section className="dash-card lg:col-span-2 overflow-hidden">
          <div className="dash-card-head">
            <h2 className="dash-card-title">
              <MapPin className="w-4 h-4" strokeWidth={1.8} />
              Top Pages Where Users Ask for Help
            </h2>
            <span className="dash-card-meta">Top {topPages.length || 5}</span>
          </div>
          {topPages.length === 0 ? (
            <div className="dash-empty">
              <span className="dash-empty-icon">
                <MapPin className="w-[18px] h-[18px]" strokeWidth={1.8} />
              </span>
              No page data yet
            </div>
          ) : (
            <div className="divide-y divide-[rgba(15,23,42,0.07)] px-5 md:px-6">
              {topPages.map(([path, count], i) => {
                const maxP = topPages[0][1];
                return (
                  <div key={path} className="py-3.5 flex items-center gap-3 md:gap-4">
                    <span className="font-mono text-[11px] tabular-nums text-[#7a7690] w-5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[13px] font-mono text-[#090d1c] min-w-0 flex-1 truncate">{path}</span>
                    <div className="dash-meter w-20 sm:w-32 flex-shrink-0">
                      <span style={{ width: `${(count / maxP) * 100}%` }} />
                    </div>
                    <span className="font-mono text-sm tabular-nums text-[#090d1c] w-8 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
