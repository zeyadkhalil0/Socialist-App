import { motion } from 'framer-motion';
import {CircleCheck , Globe } from 'lucide-react';
import { getInitials } from '../../lib/utils';
import type { Profile } from '../../types';
import type { Platform, Category } from '../../types';

interface HeroSectionProps {
  profile: Profile;
  platforms: Platform[];
  categories: Category[];
}

export function HeroSection({ profile, platforms, categories }: HeroSectionProps) {
  const visibleCount = platforms.filter(p => p.is_visible).length;

  return (
    <motion.div
      className="flex flex-col items-center text-center py-12 px-4"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      {/* Avatar */}
      <motion.div
        className="relative mb-6"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
      >
        <div className="w-28 h-28 rounded-full overflow-hidden ring-4 ring-[var(--color-primary)]/30 ring-offset-4 ring-offset-[var(--color-bg)] shadow-xl">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-3xl font-bold text-white"
              style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))' }}
            >
              {getInitials(profile.name)}
            </div>
          )}
        </div>
        {/* Online indicator */}
        <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-[var(--color-bg)] shadow-md" />
      </motion.div>

      {/* Name + badge */}
      <motion.div
        className="flex items-center gap-2 mb-1"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text)]">
          {profile.name}
        </h1>
        {profile.verified && (
          <CircleCheck className="w-7 h-7 text-[var(--color-primary)] flex-shrink-0"  />
        )}
      </motion.div>

      {/* Username */}
      <motion.div
        className="flex items-center gap-1.5 mb-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
      >
        <Globe className="w-3.5 h-3.5 opacity-40" />
        <span className="text-sm text-[var(--color-text)] opacity-50 font-medium">
          @{profile.username}
        </span>
      </motion.div>

      {/* Bio */}
      <motion.p
        className="text-sm md:text-base text-[var(--color-text)] opacity-60 max-w-sm leading-relaxed mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {profile.bio}
      </motion.p>

      {/* Stats */}
      <motion.div
        className="flex items-center gap-1 divide-x divide-black/10 dark:divide-white/10"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <StatPill value={visibleCount} label="Platforms" icon="🔗" />
        <StatPill value={categories.length} label="Categories" icon="📂" />
        <StatPill value={platforms.reduce((s, p) => s + (p.click_count || 0), 0)} label="Total Clicks" icon="👆" />
      </motion.div>
    </motion.div>
  );
}

function StatPill({ value, label, icon }: { value: number; label: string; icon: string }) {
  return (
    <div className="flex flex-col items-center px-5 py-1 first:pl-0 last:pr-0">
      <span className="text-xl font-bold text-[var(--color-text)]">
        <span className="mr-1">{icon}</span>{value}
      </span>
      <span className="text-xs text-[var(--color-text)] opacity-40 font-medium">{label}</span>
    </div>
  );
}
