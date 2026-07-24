import { motion } from 'framer-motion';
import { Link2, Tags, MousePointerClick, TrendingUp } from 'lucide-react';
import { useLinks } from '../../hooks/useLinks';
import { useCategories } from '../../hooks/useCategories';
import { useAnalytics } from '../../hooks/useAnalytics';

function StatCard({ label, value, icon: Icon, color, delay }: {
  label: string; value: number | string; icon: React.ElementType; color: string; delay: number;
}) {
  return (
    <motion.div
      className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6 flex items-center gap-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}20` }}>
        <Icon className="w-6 h-6" style={{ color }} />
      </div>
      <div>
        <p className="text-2xl font-bold text-[var(--color-text)]">{value}</p>
        <p className="text-sm text-[var(--color-text)] opacity-50">{label}</p>
      </div>
    </motion.div>
  );
}

export function AdminDashboard() {
  const { platforms } = useLinks();
  const { categories } = useCategories();
  const { totalClicks, topPlatforms } = useAnalytics();

  const recentPlatforms = [...platforms].sort((a, b) =>
    new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime()
  ).slice(0, 5);

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Overview</h1>
        <p className="text-sm text-[var(--color-text)] opacity-50 mt-1">Welcome back! Here's what's happening.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        <StatCard label="Total Platforms" value={platforms.length} icon={Link2} color="var(--color-primary)" delay={0.1} />
        <StatCard label="Visible" value={platforms.filter(p => p.is_visible).length} icon={TrendingUp} color="#22c55e" delay={0.15} />
        <StatCard label="Categories" value={categories.length} icon={Tags} color="var(--color-secondary)" delay={0.2} />
        <StatCard label="Total Clicks" value={totalClicks} icon={MousePointerClick} color="var(--color-accent)" delay={0.25} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Recent updates */}
        <motion.div
          className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        >
          <h2 className="text-base font-semibold text-[var(--color-text)] mb-4">Recent Updates</h2>
          <div className="space-y-3">
            {recentPlatforms.length === 0 ? (
              <p className="text-sm text-[var(--color-text)] opacity-40">No platforms yet. Add some!</p>
            ) : recentPlatforms.map(p => (
              <div key={p.id} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[var(--color-primary)] flex-shrink-0" />
                <span className="text-sm text-[var(--color-text)] flex-1 truncate">{p.name}</span>
                <span className="text-xs text-[var(--color-text)] opacity-40">{new Date(p.updated_at || p.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Top platforms */}
        <motion.div
          className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
        >
          <h2 className="text-base font-semibold text-[var(--color-text)] mb-4">Top Clicked Platforms</h2>
          <div className="space-y-3">
            {topPlatforms.length === 0 ? (
              <p className="text-sm text-[var(--color-text)] opacity-40">No clicks recorded yet.</p>
            ) : topPlatforms.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-xs font-bold text-[var(--color-text)] opacity-30 w-4">#{i + 1}</span>
                <span className="text-sm text-[var(--color-text)] flex-1 truncate">{p.name}</span>
                <span className="text-xs font-semibold text-[var(--color-primary)]">{p.click_count} clicks</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
