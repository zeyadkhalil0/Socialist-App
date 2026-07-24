import { motion } from 'framer-motion';
import type { Category } from '../../types';

interface CategoryFilterProps {
  categories: Category[];
  selected: string | null;
  onSelect: (id: string | null) => void;
}

export function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  if (categories.length === 0) return null;

  const all = [{ id: null, name: 'All', color: '#389efd', icon: '✨' }, ...categories.map(c => ({ ...c, id: c.id as string | null }))];

  return (
    <motion.div
      className="flex flex-wrap gap-2 justify-center px-4 mb-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      {all.map((cat, i) => (
        <motion.button
          key={cat.id ?? 'all'}
          onClick={() => onSelect(cat.id)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${
            selected === cat.id
              ? 'text-white border-transparent shadow-md'
              : 'bg-transparent border-black/10 dark:border-white/10 text-[var(--color-text)] opacity-60 hover:opacity-100 hover:border-[var(--color-primary)]/50'
          }`}
          style={selected === cat.id ? { backgroundColor: cat.color, boxShadow: `0 4px 14px ${cat.color}40` } : {}}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="mr-1">{cat.icon}</span>
          {cat.name}
        </motion.button>
      ))}
    </motion.div>
  );
}
