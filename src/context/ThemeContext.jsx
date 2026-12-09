import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { local, KEYS } from '../services/storage';

const ThemeContext = createContext(null);

// Saved preference wins; otherwise follow the operating-system setting (matchMedia browser API).
function initialDark() {
  const saved = local.read(KEYS.prefs, {}).dark;
  if (typeof saved === 'boolean') return saved;
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(initialDark);

  // Side effect: sync React state with the DOM class the CSS listens to, and persist it.
  useEffect(() => {
    document.body.classList.toggle('dark', dark);
    local.write(KEYS.prefs, { ...local.read(KEYS.prefs, {}), dark });
  }, [dark]);

  const toggleTheme = useCallback(() => setDark((d) => !d), []);
  const value = useMemo(() => ({ dark, toggleTheme }), [dark, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
