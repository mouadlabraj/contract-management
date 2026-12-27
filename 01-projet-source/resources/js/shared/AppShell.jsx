import { useEffect, useState } from 'react';
import Icon from './icons';
import Controls from './Controls';
import NotificationBell from './NotificationBell';
import { useI18n } from './i18n';
import { csrfToken, currentUser } from './mount';

export default function AppShell({ active, crumb, children }) {
    const { t } = useI18n();
    const user = currentUser();
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', esc);
        return () => document.removeEventListener('keydown', esc);
    }, []);

    const nav = [
        { id: 'dashboard', href: '/contrats', icon: 'grid', label: t('nav.dashboard'), show: true },
        { id: 'create', href: '/contrats/create', icon: 'plus', label: t('nav.newContract'), show: user.role === 2 },
        { id: 'approvals', href: '/approbations', icon: 'check', label: t('nav.approvals'), show: user.role === 3 },
        { id: 'tasks', href: '/taches', icon: 'clock', label: t('nav.tasks'), show: [2, 3, 4].includes(user.role) },
        { id: 'admin', href: '/admin', icon: 'users', label: t('nav.admin'), show: user.role === 4 },
    ].filter((n) => n.show);

    const fullName = [user.prenom, user.nom].filter(Boolean).join(' ');
    const initial = (user.prenom || user.nom || '?').trim().charAt(0).toUpperCase();

    return (
        <div className="shell">
            <aside className={`sidebar${open ? ' open' : ''}`}>
                <a className="brand" href="/contrats">
                    <span className="brand-mark">{t('brand').charAt(0)}</span>
                    <span className="brand-name">{t('brand')}</span>
                </a>

                <p className="side-label">{t('menu')}</p>
                <nav>
                    {nav.map((n) => (
                        <a key={n.id} href={n.href} className={n.id === active ? 'active' : ''} aria-current={n.id === active ? 'page' : undefined}>
                            <Icon name={n.icon} />
                            <span>{n.label}</span>
                        </a>
                    ))}
                </nav>

                <form action="/logout" method="POST" className="side-foot">
                    <input type="hidden" name="_token" value={csrfToken()} />
                    <button type="submit"><Icon name="logout" /><span>{t('logout')}</span></button>
                </form>
            </aside>
            {open && <div className="scrim" onClick={() => setOpen(false)} />}

            <div className="main">
                <header className="topbar">
                    <button type="button" className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label={open ? t('closeMenu') : t('openMenu')}>
                        <Icon name={open ? 'close' : 'menu'} />
                    </button>

                    <nav className="crumbs" aria-label="breadcrumb">
                        <a href="/contrats">{t('home')}</a>
                        <span aria-hidden="true">/</span>
                        <span>{crumb || t('breadcrumb')}</span>
                    </nav>

                    <div className="topbar-end">
                        <Controls />
                        <NotificationBell />
                        <div className="user-chip" title={fullName}>
                            <span className="avatar">{initial}</span>
                            <span className="user-name">{fullName}</span>
                        </div>
                    </div>
                </header>

                <main className="content">{children}</main>
            </div>
        </div>
    );
}
