import { useEffect, useRef, useState } from 'react';

export const reducedMotion = () =>
    typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* Nombre qui « compte » de 0 jusqu’à la valeur */
export function CountUp({ value, format = (n) => String(n), duration = 900 }) {
    const [shown, setShown] = useState(reducedMotion() ? value : 0);
    const from = useRef(0);

    useEffect(() => {
        if (reducedMotion()) { setShown(value); return undefined; }
        const start = performance.now();
        const a = from.current;
        let raf;
        const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setShown(Math.round(a + (value - a) * eased));
            if (p < 1) raf = requestAnimationFrame(tick);
            else from.current = value;
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [value, duration]);

    return <>{format(shown)}</>;
}

/* Lignes grises qui brillent pendant le chargement */
export function Skeleton({ lines = 3 }) {
    return (
        <div className="skeleton-list" aria-hidden="true">
            {Array.from({ length: lines }, (_, i) => <span key={i} className="skeleton" />)}
        </div>
    );
}

/* Effets globaux : ripple sur les boutons, fondu entre les pages */
let ready = false;
export function initFx() {
    if (ready || typeof document === 'undefined') return;
    ready = true;
    document.documentElement.classList.add('fx');

    document.addEventListener('click', (e) => {
        if (reducedMotion() || e.detail === 0) return;
        const el = e.target.closest?.('.btn, .filters button');
        if (!el || el.disabled) return;
        const r = el.getBoundingClientRect();
        const size = Math.max(r.width, r.height) * 2;
        const s = document.createElement('span');
        s.className = 'ripple';
        s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
        el.appendChild(s);
        setTimeout(() => s.remove(), 650);
    });

    document.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reducedMotion()) return;
        const a = e.target.closest?.('a[href]');
        if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
        const url = new URL(a.href, location.href);
        if (url.origin !== location.origin) return;
        if (url.pathname === location.pathname && url.search === location.search) return;
        if (/\/documents\//.test(url.pathname)) return;
        e.preventDefault();
        document.body.classList.add('leaving');
        setTimeout(() => { location.href = url.href; }, 170);
        setTimeout(() => document.body.classList.remove('leaving'), 2500);
    });

    document.addEventListener('submit', (e) => {
        if (e.defaultPrevented || reducedMotion()) return;
        document.body.classList.add('leaving');
        setTimeout(() => document.body.classList.remove('leaving'), 2500);
    });

    window.addEventListener('pageshow', () => document.body.classList.remove('leaving'));
}
