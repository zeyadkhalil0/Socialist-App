import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HeroSection } from '../components/public/HeroSection';
import { SearchBar } from '../components/public/SearchBar';
import { CategoryFilter } from '../components/public/CategoryFilter';
import { LinkCard } from '../components/public/LinkCard';
import { SkeletonCard, SkeletonHero } from '../components/ui/Skeleton';
import { useLinks } from '../hooks/useLinks';
import { useCategories } from '../hooks/useCategories';
import { useProfile } from '../hooks/useProfile';
import { formatUrl } from '../lib/utils';

export function Home() {
  const { platforms, loading: linksLoading, recordClick } = useLinks();
  const { categories, loading: catsLoading } = useCategories();
  const { profile, loading: profileLoading } = useProfile();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const loading = linksLoading || catsLoading || profileLoading;

  const visiblePlatforms = platforms.filter(p => p.is_visible);
  const visibleCategories = categories.filter(c => c.is_visible !== false);

  const filtered = visiblePlatforms.filter(p => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase());
    const matchCat = !selectedCategory || p.category_id === selectedCategory;
    return matchSearch && matchCat;
  });

  const handleVisit = async (platform: typeof platforms[0]) => {
    await recordClick(platform.id);
    window.open(formatUrl(platform.url), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Background gradient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[var(--color-primary)]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[var(--color-accent)]/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[var(--color-secondary)]/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-2xl mx-auto px-4 pb-16">
        {/* Admin link */}
        <div className="flex justify-end pt-4">
          <a
            href="/admin"
            className="text-xs text-[var(--color-text)] opacity-30 hover:opacity-60 transition-opacity"
          >
            ⚙️ Admin
          </a>
        </div>

        {loading ? (
          <>
            <SkeletonHero />
            <div className="space-y-3 mt-8">
              {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          </>
        ) : (
          <>
            <HeroSection profile={profile} platforms={visiblePlatforms} categories={visibleCategories} />
            <SearchBar value={search} onChange={setSearch} />
            <CategoryFilter categories={visibleCategories} selected={selectedCategory} onSelect={setSelectedCategory} />

            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {filtered.length === 0 ? (
                  <motion.div
                    className="text-center py-16 text-[var(--color-text)] opacity-40"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="text-5xl mb-3">🔍</div>
                    <p className="text-sm">No platforms found for "{search}"</p>
                  </motion.div>
                ) : (
                  filtered.map((platform, i) => (
                    <LinkCard
                      key={platform.id}
                      platform={platform}
                      onVisit={handleVisit}
                      index={i}
                    />
                  ))
                )}
              </AnimatePresence>
            </div>
          </>
        )}

        {/* Footer */}
        <motion.footer
          className="text-center mt-12 pt-8 border-t border-black/5 dark:border-white/5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <p className="text-xs text-[var(--color-text)] opacity-30">
            Crafted with ❤️ by{' '}
            <span className="text-[var(--color-primary)] opacity-100 font-medium">@{profile.username}</span>
          </p>
        </motion.footer>
      </div>
    </div>
  );
}
