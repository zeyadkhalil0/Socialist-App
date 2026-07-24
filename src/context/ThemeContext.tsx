import React, { createContext, useContext, useEffect, useState } from 'react';

interface ThemeContextType {
  isDark: boolean;
  primaryColor: string;
  accentColor: string;
  toggleDark: () => void;
  setPrimaryColor: (c: string) => void;
  setAccentColor: (c: string) => void;
  applyTheme: (primary: string, accent: string, dark: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const [primaryColor, setPrimaryColorState] = useState('#389efd');
  const [accentColor, setAccentColorState] = useState('#ff6a71');

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const savedPrimary = localStorage.getItem('primaryColor');
    const savedAccent = localStorage.getItem('accentColor');
    if (saved === 'dark') { setIsDark(true); document.documentElement.classList.add('dark'); }
    if (savedPrimary) { setPrimaryColorState(savedPrimary); document.documentElement.style.setProperty('--color-primary', savedPrimary); }
    if (savedAccent) { setAccentColorState(savedAccent); document.documentElement.style.setProperty('--color-accent', savedAccent); }
  }, []);

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark'); }
    else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme', 'light'); }
  };

  const setPrimaryColor = (c: string) => {
    setPrimaryColorState(c);
    document.documentElement.style.setProperty('--color-primary', c);
    localStorage.setItem('primaryColor', c);
  };

  const setAccentColor = (c: string) => {
    setAccentColorState(c);
    document.documentElement.style.setProperty('--color-accent', c);
    localStorage.setItem('accentColor', c);
  };

  const applyTheme = (primary: string, accent: string, dark: boolean) => {
    setPrimaryColor(primary);
    setAccentColor(accent);
    if (dark !== isDark) toggleDark();
  };

  return (
    <ThemeContext.Provider value={{ isDark, primaryColor, accentColor, toggleDark, setPrimaryColor, setAccentColor, applyTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
