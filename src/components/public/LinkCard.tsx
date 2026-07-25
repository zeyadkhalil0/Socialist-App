import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { getPlatformColor } from '../../lib/utils';
import { Button } from '../ui/Button';
import type { Platform } from '../../types';
import { PlatformIcon } from './PlatformIcon';

interface LinkCardProps {
  platform: Platform;
  onVisit: (platform: Platform) => void;
  index: number;
}

export function LinkCard({ platform, onVisit, index }: LinkCardProps) {
  const color = getPlatformColor(platform.icon);
  const hasIcon = platform.icon_url || (platform.icon && platform.icon !== 'none');

  return (
    <motion.div
      className="group relative bg-white/60 dark:bg-white/5 backdrop-blur-sm border border-black/8 dark:border-white/10 rounded-2xl p-5 flex items-center gap-4 hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: 'easeOut' }}
      whileHover={{ y: -3, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      style={{
        '--card-color': color,
      } as React.CSSProperties}
    >
      {/* Glow background on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"
        style={{ background: `radial-gradient(ellipse at top left, ${color}15, transparent 60%)` }}
      />

      {/* Left accent bar */}
      <div
        className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ backgroundColor: color }}
      />

      {/* Icon — only render the wrapper when there's an icon to show */}
      {hasIcon && (
        <motion.div
          className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center shadow-md"
          style={{ backgroundColor: `${color}15`, border: `1px solid ${color}30` }}
          whileHover={{ rotate: [0, -5, 5, 0], transition: { duration: 0.4 } }}
        >
          <PlatformIcon name={platform.icon} color={color} size={24} iconUrl={platform.icon_url} />
        </motion.div>
      )}

      {/* Text */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-[var(--color-text)] text-sm">{platform.name}</h3>
        <p className="text-xs text-[var(--color-text)] opacity-50 truncate mt-0.5">{platform.description}</p>
      </div>

      {/* Visit button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => onVisit(platform)}
        className="flex-shrink-0 gap-1.5 text-xs"
        style={{ borderColor: color, color }}
      >
        {platform.button_text || 'Visit'}
        <ExternalLink className="w-3 h-3" />
      </Button>
    </motion.div>
  );
}
