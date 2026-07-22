import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { theme } from 'antd';
import type { ThemeConfig } from 'antd';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  mode: ThemeMode;
  toggle: () => void;
  config: ThemeConfig;
}

const ThemeContext = createContext<ThemeContextType>(null!);

const LIGHT_TOKEN = {
  colorPrimary: '#1677ff',
  colorBgContainer: '#ffffff',
  colorBgElevated: '#fafafa',
  colorBgLayout: '#f0f2f5',
  colorText: '#1a1a2e',
  colorTextSecondary: '#4b5563',
  borderRadius: 8,
  colorBorder: '#e5e7eb',
};

const DARK_TOKEN = {
  colorPrimary: '#4f9aff',
  colorBgContainer: '#1f1f1f',
  colorBgElevated: '#2a2a2a',
  colorBgLayout: '#141414',
  colorText: '#e5e7eb',
  colorTextSecondary: '#9ca3af',
  borderRadius: 8,
  colorBorder: '#374151',
};

function getStored(): ThemeMode {
  try {
    const mode = localStorage.getItem('inventario-theme');
    if (mode === 'dark' || mode === 'light') return mode;
  } catch {}
  return 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(getStored);

  const toggle = useCallback(() => {
    setMode((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('inventario-theme', next);
      return next;
    });
  }, []);

  const config: ThemeConfig = {
    algorithm: mode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: mode === 'dark' ? DARK_TOKEN : LIGHT_TOKEN,
  };

  document.documentElement.setAttribute('data-theme', mode);

  return (
    <ThemeContext.Provider value={{ mode, toggle, config }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
