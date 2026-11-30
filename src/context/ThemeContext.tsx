import React, { createContext, useContext, useEffect, useState } from 'react';
import type { AestheticId } from '../../shared/catalog';

interface ThemeContextValue {
  theme: AestheticId;
  setTheme: (next: AestheticId) => void;
  transitioningTo: AestheticId | null;
}

const STORAGE_KEY = 'sss_visual_theme';

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AestheticId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'y2k' || saved === 'alternative' || saved === 'fairycore') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'y2k';
  });

  const [transitioningTo, setTransitioningTo] = useState<AestheticId | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const setTheme = (next: AestheticId) => {
    if (next === theme) return;
    setThemeState(next);
    setTransitioningTo(next);
    window.setTimeout(() => {
      setTransitioningTo((curr) => (curr === next ? null : curr));
    }, 860);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, transitioningTo }}>
      {children}
      {transitioningTo && (
        <div className="theme-transition-overlay" aria-hidden="true">
          <div className="theme-transition-motif">
            {transitioningTo === 'y2k' && '✨💖✨'}
            {transitioningTo === 'alternative' && '🦇⛓️'}
            {transitioningTo === 'fairycore' && '🦋🌙✨'}
          </div>
        </div>
      )}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
