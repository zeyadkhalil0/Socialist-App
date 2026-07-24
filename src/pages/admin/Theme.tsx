import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Palette } from 'lucide-react';
import { HexColorPicker } from 'react-colorful';
import { useTheme } from '../../context/ThemeContext';
import { useProfile } from '../../hooks/useProfile';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

const PRESET_PALETTES = [
  { name: 'Ocean Blue', primary: '#389efd', accent: '#ff6a71' },
  { name: 'Purple Haze', primary: '#8b5cf6', accent: '#ec4899' },
  { name: 'Emerald', primary: '#10b981', accent: '#f59e0b' },
  { name: 'Sunset', primary: '#f97316', accent: '#8b5cf6' },
  { name: 'Rose Gold', primary: '#e11d48', accent: '#f59e0b' },
  { name: 'Cyan', primary: '#06b6d4', accent: '#6366f1' },
];

export function ThemeSettings() {
  const { isDark, primaryColor, accentColor, toggleDark, setPrimaryColor, setAccentColor } = useTheme();
  const { updateProfile } = useProfile();
  const [showPrimaryPicker, setShowPrimaryPicker] = useState(false);
  const [showAccentPicker, setShowAccentPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await updateProfile({ primary_color: primaryColor, accent_color: accentColor, dark_mode: isDark });
    if (error) toast.error('Failed to save theme');
    else toast.success('Theme saved!');
    setSaving(false);
  };

  const applyPreset = (preset: typeof PRESET_PALETTES[0]) => {
    setPrimaryColor(preset.primary);
    setAccentColor(preset.accent);
    toast.success(`Applied "${preset.name}" palette!`);
  };

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Theme Settings</h1>
        <p className="text-sm text-[var(--color-text)] opacity-50 mt-0.5">Customize how your page looks</p>
      </div>

      {/* Dark mode */}
      <motion.div
        className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6 mb-4"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-sm font-semibold text-[var(--color-text)] mb-4">Appearance</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Light Mode', icon: Sun, active: !isDark },
            { label: 'Dark Mode', icon: Moon, active: isDark },
          ].map(({ label, icon: Icon, active }) => (
            <button
              key={label}
              onClick={toggleDark}
              className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                active
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                  : 'border-black/10 dark:border-white/10 hover:border-[var(--color-primary)]/50'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-[var(--color-primary)]' : 'opacity-40'}`} />
              <span className={`text-sm font-medium ${active ? 'text-[var(--color-primary)]' : 'text-[var(--color-text)] opacity-60'}`}>
                {label}
              </span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Preset palettes */}
      <motion.div
        className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6 mb-4"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
      >
        <h2 className="text-sm font-semibold text-[var(--color-text)] mb-4">Color Presets</h2>
        <div className="grid grid-cols-3 gap-3">
          {PRESET_PALETTES.map(preset => (
            <button
              key={preset.name}
              onClick={() => applyPreset(preset)}
              className="p-3 rounded-xl border border-black/10 dark:border-white/10 hover:border-[var(--color-primary)]/50 transition-all group"
            >
              <div className="flex gap-1.5 mb-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.primary }} />
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.accent }} />
              </div>
              <p className="text-xs text-[var(--color-text)] opacity-60 group-hover:opacity-100 transition-opacity">{preset.name}</p>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Custom colors */}
      <motion.div
        className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6 mb-4"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
      >
        <h2 className="text-sm font-semibold text-[var(--color-text)] mb-4 flex items-center gap-2">
          <Palette className="w-4 h-4" /> Custom Colors
        </h2>
        <div className="space-y-4">
          {/* Primary */}
          <div>
            <label className="text-xs text-[var(--color-text)] opacity-60 mb-1.5 block">Primary Color</label>
            <button
              onClick={() => { setShowPrimaryPicker(!showPrimaryPicker); setShowAccentPicker(false); }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 hover:border-[var(--color-primary)]/50"
            >
              <div className="w-6 h-6 rounded-lg shadow-sm" style={{ backgroundColor: primaryColor }} />
              <span className="text-sm text-[var(--color-text)] opacity-70">{primaryColor}</span>
            </button>
            {showPrimaryPicker && (
              <div className="mt-2"><HexColorPicker color={primaryColor} onChange={setPrimaryColor} /></div>
            )}
          </div>
          {/* Accent */}
          <div>
            <label className="text-xs text-[var(--color-text)] opacity-60 mb-1.5 block">Accent Color</label>
            <button
              onClick={() => { setShowAccentPicker(!showAccentPicker); setShowPrimaryPicker(false); }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 hover:border-[var(--color-accent)]/50"
            >
              <div className="w-6 h-6 rounded-lg shadow-sm" style={{ backgroundColor: accentColor }} />
              <span className="text-sm text-[var(--color-text)] opacity-70">{accentColor}</span>
            </button>
            {showAccentPicker && (
              <div className="mt-2"><HexColorPicker color={accentColor} onChange={setAccentColor} /></div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Live preview */}
      <motion.div
        className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6 mb-6"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
      >
        <h2 className="text-sm font-semibold text-[var(--color-text)] mb-3">Live Preview</h2>
        <div className="flex gap-2 flex-wrap">
          <div className="px-4 py-2 rounded-xl text-white text-sm font-medium" style={{ backgroundColor: primaryColor }}>
            Primary Button
          </div>
          <div className="px-4 py-2 rounded-xl text-white text-sm font-medium" style={{ backgroundColor: accentColor }}>
            Accent Button
          </div>
          <div className="px-4 py-2 rounded-xl text-sm font-medium border-2" style={{ borderColor: primaryColor, color: primaryColor }}>
            Outline
          </div>
        </div>
      </motion.div>

      <Button variant="primary" onClick={handleSave} loading={saving} className="w-full">
        Save Theme
      </Button>
    </div>
  );
}
