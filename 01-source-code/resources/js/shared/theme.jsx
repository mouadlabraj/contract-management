import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'contrats.theme';

function readTheme() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === 'light' || stored === 'dark') return stored;
    } catch (e) { /* ignore */ }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState(() => {
        const t = readTheme();
        document.documentElement.dataset.theme = t;
        return t;
    });

    const toggle = useCallback(() => {
        setThemeState((current) => {
            const next = current === 'dark' ? 'light' : 'dark';
            try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* ignore */ }
            const root = document.documentElement;
            root.classList.add('theme-anim');
            setTimeout(() => root.classList.remove('theme-anim'), 450);
            root.dataset.theme = next;
            return next;
        });
    }, []);

    const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    return useContext(ThemeContext);
}
