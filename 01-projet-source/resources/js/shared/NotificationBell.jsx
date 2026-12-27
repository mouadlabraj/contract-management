import { useEffect, useRef, useState } from 'react';
import Icon from './icons';
import { useI18n } from './i18n';
import { csrfToken } from './mount';
import { Skeleton } from './fx';

export default function NotificationBell() {
    const { t } = useI18n();
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [error, setError] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [ring, setRing] = useState(false);
    const lastUnread = useRef(0);
    const box = useRef(null);

    useEffect(() => {
        let stop = false;
        async function load() {
            try {
                const res = await fetch('/notifications', { headers: { Accept: 'application/json' } });
                if (!res.ok) throw new Error();
                const data = await res.json();
                if (!stop) { setItems(data); setError(false); setLoaded(true); }
            } catch (e) {
                if (!stop) { setError(true); setLoaded(true); }
            }
        }
        load();
        const timer = setInterval(load, 15000);
        return () => { stop = true; clearInterval(timer); };
    }, []);

    useEffect(() => {
        if (!open) return;
        const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
        const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('mousedown', close);
        document.addEventListener('keydown', esc);
        return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
    }, [open]);

    async function markRead(n) {
        if (n.lu) return;
        const res = await fetch(`/notifications/${n.id_notification}/lire`, {
            method: 'PATCH',
            headers: { 'X-CSRF-TOKEN': csrfToken(), Accept: 'application/json' },
        });
        if (res.ok) setItems((list) => list.map((i) => (i.id_notification === n.id_notification ? { ...i, lu: true } : i)));
    }

    const unread = items.filter((n) => !n.lu).length;

    useEffect(() => {
        if (unread > lastUnread.current) {
            setRing(true);
            const id = setTimeout(() => setRing(false), 1300);
            lastUnread.current = unread;
            return () => clearTimeout(id);
        }
        lastUnread.current = unread;
        return undefined;
    }, [unread]);

    return (
        <div className="popover-wrap" ref={box}>
            <button type="button" className={`icon-btn${ring ? ' ring' : ''}`} onClick={() => setOpen(!open)} data-tip={t('notif.title')} aria-label={t('notif.title')} aria-expanded={open}>
                <Icon name="bell" />
                {unread > 0 && <span className="dot-count">{unread > 9 ? '9+' : unread}</span>}
            </button>

            {open && (
                <div className="popover" role="dialog" aria-label={t('notif.title')}>
                    <h3>{t('notif.title')}</h3>
                    {error && <p className="field-error">{t('notif.loadError')}</p>}
                    {!loaded ? (
                        <Skeleton lines={3} />
                    ) : items.length === 0 ? (
                        <p className="muted pad">{t('notif.empty')}</p>
                    ) : (
                        <ul className="notif-list">
                            {items.map((n) => (
                                <li key={n.id_notification}>
                                    <button type="button" className={n.lu ? '' : 'unread'} onClick={() => markRead(n)}>
                                        <span>{n.message}</span>
                                        {!n.lu && <em>{t('notif.new')}</em>}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}
