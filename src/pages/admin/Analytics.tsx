import { motion } from 'framer-motion';
import { MousePointerClick, TrendingUp, Award } from 'lucide-react';
import { useAnalytics } from '../../hooks/useAnalytics';
import { useLinks } from '../../hooks/useLinks';
import { getPlatformColor } from '../../lib/utils';
import { PlatformIcon } from '../../components/public/PlatformIcon';

export function Analytics() {
  const { totalClicks, topPlatforms, getClicksByDay } = useAnalytics();
  const { platforms } = useLinks();
  const clicksByDay = getClicksByDay();
  const maxClicks = Math.max(...clicksByDay.map(d => d.count), 1);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Analytics</h1>
        <p className="text-sm text-[var(--color-text)] opacity-50 mt-0.5">Track your link performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Clicks', value: totalClicks, icon: MousePointerClick, color: 'var(--color-primary)' },
          { label: 'Platforms', value: platforms.length, icon: TrendingUp, color: 'var(--color-secondary)' },
          { label: 'Top Platform', value: topPlatforms[0]?.name || '—', icon: Award, color: 'var(--color-accent)' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-5 flex items-center gap-4"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${stat.color}20` }}>
              <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
            </div>
            <div>
              <p className="text-xl font-bold text-[var(--color-text)] truncate max-w-[120px]">{stat.value}</p>
              <p className="text-xs text-[var(--color-text)] opacity-50">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Click chart */}
      <motion.div
        className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6 mb-6"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
      >
        <h2 className="text-sm font-semibold text-[var(--color-text)] mb-5">Clicks — Last 7 Days</h2>
        {clicksByDay.length === 0 ? (
          <p className="text-sm text-[var(--color-text)] opacity-40 py-8 text-center">No click data yet.</p>
        ) : (
          <div className="flex items-end gap-3 h-32">
            {clicksByDay.map(({ date, count }) => (
              <div key={date} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-[var(--color-text)] opacity-40">{count}</span>
                <div
                  className="w-full rounded-lg transition-all duration-500"
                  style={{
                    height: `${Math.max((count / maxClicks) * 100, 4)}%`,
                    backgroundColor: 'var(--color-primary)',
                    opacity: count === maxClicks ? 1 : 0.5,
                  }}
                />
                <span className="text-xs text-[var(--color-text)] opacity-30 truncate w-full text-center">
                  {new Date(date).toLocaleDateString('en', { weekday: 'short' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Top platforms */}
      <motion.div
        className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
      >
        <h2 className="text-sm font-semibold text-[var(--color-text)] mb-4">Top Platforms by Clicks</h2>
        <div className="space-y-4">
          {topPlatforms.length === 0 ? (
            <p className="text-sm text-[var(--color-text)] opacity-40">No data yet.</p>
          ) : topPlatforms.map((p, i) => {
            const color = getPlatformColor(p.icon);
            const pct = totalClicks > 0 ? Math.round((p.click_count / totalClicks) * 100) : 0;
            return (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-xs font-bold text-[var(--color-text)] opacity-30 w-4">#{i + 1}</span>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
                  <PlatformIcon name={p.icon} color={color} size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-[var(--color-text)] truncate">{p.name}</span>
                    <span className="text-xs text-[var(--color-text)] opacity-50 flex-shrink-0 ml-2">{p.click_count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.5 + i * 0.1, duration: 0.6, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
