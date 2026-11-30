import { Sparkles, Moon, Flame } from 'lucide-react';
import type { AestheticId } from '../../../shared/catalog';
import { useTheme } from '../../context/ThemeContext';

const THEME_OPTIONS: {
  id: AestheticId;
  label: string;
  shortLabel: string;
  icon: typeof Sparkles;
}[] = [
  { id: 'y2k', label: 'Y2K', shortLabel: 'Y2K', icon: Sparkles },
  { id: 'alternative', label: 'Alternative', shortLabel: 'Alt', icon: Flame },
  { id: 'fairycore', label: 'Fairy Grunge', shortLabel: 'Fairy', icon: Moon },
];

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      className="theme-switcher"
      role="group"
      aria-label="Visual aesthetic theme switcher"
    >
      {THEME_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            className="theme-pill"
            aria-pressed={active}
            onClick={() => setTheme(opt.id)}
            title={`Switch site visual theme to ${opt.label}`}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
              <Icon size={13} aria-hidden="true" />
              {compact ? opt.shortLabel : opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
