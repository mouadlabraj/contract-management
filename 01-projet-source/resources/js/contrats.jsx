import { Fragment, useEffect, useMemo, useState } from 'react';
import mount, { csrfToken, currentUser } from './shared/mount';
import { useI18n } from './shared/i18n';
import AppShell from './shared/AppShell';
import Icon from './shared/icons';
import { StatusBadge } from './shared/ui';
import { CountUp, Skeleton } from './shared/fx';

const STATUSES = ['BROUILLON', 'EN_ATTENTE', 'ACCEPTE', 'REFUSE'];
const DAY = 86400000;

/* ---------- Documents d’un contrat (chargés à l’ouverture) ---------- */
function DocumentsPanel({ contrat, canAdd }) {
    const { t } = useI18n();
    const [docs, setDocs] = useState(null);
    const [file, setFile] = useState(null);
    const [msg, setMsg] = useState({ text: '', error: false });
    const [sending, setSending] = useState(false);

    useEffect(() => {
        let stop = false;
        fetch(`/contrats/${contrat.id_contrat}/documents`, { headers: { Accept: 'application/json' } })
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((d) => { if (!stop) setDocs(d); })
            .catch(() => { if (!stop) { setDocs([]); setMsg({ text: t('docs.loadError'), error: true }); } });
        return () => { stop = true; };
    }, [contrat.id_contrat]);

    async function send(e) {
        e.preventDefault();
        if (!file) return;
        const form = e.target;
        setSending(true);
        setMsg({ text: '', error: false });
        const body = new FormData();
        body.append('fichier', file);
        try {
            const res = await fetch(`/contrats/${contrat.id_contrat}/documents`, {
                method: 'POST',
                headers: { 'X-CSRF-TOKEN': csrfToken(), Accept: 'application/json' },
                body,
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || Object.values(data.errors || {}).flat()[0] || t('docs.uploadError'));
            setDocs((d) => [...(d || []), data.document]);
            setMsg({ text: t('docs.added'), error: false });
            setFile(null);
            form.reset();
        } catch (err) {
            setMsg({ text: err.message, error: true });
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="docs">
            {canAdd && (
                <form onSubmit={send} className="upload">
                    <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" required onChange={(e) => setFile(e.target.files[0])} />
                    <button type="submit" className="btn btn-ghost" disabled={sending}>
                        <Icon name="paperclip" size={16} />{sending ? t('docs.sending') : t('docs.add')}
                    </button>
                </form>
            )}
            {msg.text && <p className={msg.error ? 'field-error' : 'ok-text'}>{msg.text}</p>}
            {docs === null && <Skeleton lines={3} />}
            {docs && docs.length === 0 && !msg.text && <p className="muted">{t('docs.none')}</p>}
            {docs && docs.length > 0 && (
                <ul className="doc-list">
                    {docs.map((d) => (
                        <li key={d.id}>
                            <Icon name="file" size={16} />
                            <span>{d.nom_original}</span>
                            <a href={`/contrats/${contrat.id_contrat}/documents/${d.id}`}><Icon name="download" size={15} />{t('docs.download')}</a>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/* ---------- Actions d’une ligne ---------- */
function RowActions({ c, canManage, open, onToggle }) {
    const { t } = useI18n();
    const token = csrfToken();
    return (
        <div className="row-actions">
            <button type="button" className={`act${open ? ' on' : ''}`} onClick={onToggle} aria-expanded={open} data-tip={t('docs.toggle')} aria-label={t('docs.toggle')}>
                <Icon name="paperclip" size={16} />
            </button>
            {canManage && (
                <>
                    <a className="act" href={`/contrats/${c.id_contrat}/edit`} data-tip={t('actions.edit')} aria-label={t('actions.edit')}>
                        <Icon name="edit" size={16} />
                    </a>
                    <form method="POST" action={`/contrats/${c.id_contrat}/soumettre`}>
                        <input type="hidden" name="_token" value={token} />
                        <button type="submit" className="act" data-tip={t('actions.submit')} aria-label={t('actions.submit')}>
                            <Icon name="send" size={16} />
                        </button>
                    </form>
                    <form
                        method="POST"
                        action={`/contrats/${c.id_contrat}`}
                        onSubmit={(e) => { if (!window.confirm(t('actions.confirmDelete'))) e.preventDefault(); }}
                    >
                        <input type="hidden" name="_token" value={token} />
                        <input type="hidden" name="_method" value="DELETE" />
                        <button type="submit" className="act danger" data-tip={t('actions.delete')} aria-label={t('actions.delete')}>
                            <Icon name="trash" size={16} />
                        </button>
                    </form>
                </>
            )}
        </div>
    );
}

/* ---------- Page ---------- */
function ContratsPage() {
    const { t, lang, toDate, fmtDate, fmtNumber, fmtAmount, fmtDays } = useI18n();
    const user = currentUser();
    const contrats = window.contrats || [];
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('ALL');
    const [openId, setOpenId] = useState(null);

    const stats = useMemo(() => {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const daysLeft = (c) => Math.round((toDate(c.date_fin) - today) / DAY);
        const approved = contrats.filter((c) => c.statut === 'ACCEPTE');
        const upcoming = approved
            .map((c) => ({ c, left: daysLeft(c) }))
            .filter((x) => x.left >= 0)
            .sort((a, b) => a.left - b.left);
        return {
            total: contrats.length,
            active: upcoming.length,
            pending: contrats.filter((c) => c.statut === 'EN_ATTENTE').length,
            expiring: upcoming.filter((x) => x.left <= 30).length,
            upcoming: upcoming.slice(0, 5),
        };
    }, [contrats, toDate]);

    const rows = contrats.filter((c) => {
        if (filter !== 'ALL' && c.statut !== filter) return false;
        const q = query.trim().toLowerCase();
        return !q || `${c.reference} ${c.titre}`.toLowerCase().includes(q);
    });

    const hour = new Date().getHours();
    const greet = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';

    const cards = [
        { key: 'total', icon: 'file', value: stats.total },
        { key: 'active', icon: 'shield', value: stats.active },
        { key: 'pending', icon: 'clock', value: stats.pending },
        { key: 'expiring', icon: 'alert', value: stats.expiring, warn: stats.expiring > 0 },
    ];

    return (
        <AppShell active="dashboard">
            <div className="page-head">
                <div>
                    <h1>{t(`greeting.${greet}`)}{user.prenom ? `${lang === 'ar' ? '،' : ','} ${user.prenom}` : ''}</h1>
                    <p className="muted">{t(user.role === 1 ? 'subtitleClient' : 'subtitle')}</p>
                </div>
                {user.role === 2 && (
                    <a className="btn btn-primary" href="/contrats/create"><Icon name="plus" size={16} />{t('nav.newContract')}</a>
                )}
            </div>

            <section className="stats">
                {cards.map((s, i) => (
                    <article key={s.key} className={`stat${s.warn ? ' warn' : ''}`} style={{ '--i': i }}>
                        <header><span>{t(`stats.${s.key}`)}</span><Icon name={s.icon} size={16} /></header>
                        <strong><CountUp value={s.value} format={fmtNumber} /></strong>
                        <small>{t(`stats.${s.key}Hint`)}</small>
                    </article>
                ))}
            </section>

            <div className="stack">
                <section className="card">
                    <header className="card-head"><h2>{t('deadlines.title')}</h2></header>
                    {stats.upcoming.length === 0 ? (
                        <p className="empty">{t('deadlines.empty')}</p>
                    ) : (
                        <ul className="deadlines">
                            {stats.upcoming.map(({ c, left }, i) => (
                                <li key={c.id_contrat} style={{ '--i': i }}>
                                    <span>{c.titre}</span>
                                    <b className={left <= 30 ? 'soon' : ''}>{left === 0 ? t('deadlines.today') : fmtDays(left)}</b>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
                <section className="card">
                    <header className="card-head">
                        <h2>{t('list.title')}</h2>
                        <label className="search">
                            <Icon name="search" size={16} />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('list.search')} aria-label={t('list.search')} />
                        </label>
                    </header>

                    <div className="filters" role="group">
                        {['ALL', ...STATUSES].map((s) => (
                            <button key={s} type="button" className={filter === s ? 'on' : ''} aria-pressed={filter === s} onClick={() => setFilter(s)}>
                                {s === 'ALL' ? t('list.all') : t(`status.${s}`)}
                            </button>
                        ))}
                    </div>

                    {contrats.length === 0 ? (
                        <p className="empty">{t('list.empty')}</p>
                    ) : rows.length === 0 ? (
                        <p className="empty">{t('list.noMatch')}</p>
                    ) : (
                        <div className="table-wrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>{t('cols.title')}</th>
                                        <th>{t('cols.party')}</th>
                                        <th>{t('cols.priority')}</th>
                                        <th>{t('cols.end')}</th>
                                        <th className="num">{t('cols.amount')}</th>
                                        <th>{t('cols.status')}</th>
                                        <th>{t('cols.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((c, idx) => {
                                        const mine = Number(c.id_utilisateur) === user.id;
                                        const canManage = user.role === 2 && mine && c.statut === 'BROUILLON';
                                        const canSee = user.role !== 2 || mine;
                                        const open = openId === c.id_contrat;
                                        return (
                                            <Fragment key={c.id_contrat}>
                                                <tr className="row-in" style={{ '--i': Math.min(idx, 12) }}>
                                                    <td>
                                                        <div className="strong">{c.titre}</div>
                                                        <span className="ref">{c.reference}</span>
                                                    </td>
                                                    <td>
                                                        <div>{c.partie_nom || '—'}</div>
                                                        <span className="ref">{t(`form.party${c.type_partie === 'FOURNISSEUR' ? 'Supplier' : c.type_partie === 'PARTENAIRE' ? 'Partner' : 'Client'}`)}</span>
                                                    </td>
                                                    <td><span className={`badge priority-${(c.priorite || 'MOYENNE').toLowerCase()}`}>{t(`tasks.${c.priorite === 'HAUTE' ? 'high' : c.priorite === 'BASSE' ? 'low' : 'medium'}`)}</span></td>
                                                    <td className="nowrap">{fmtDate(c.date_fin)}</td>
                                                    <td className="num">{fmtAmount(c.montant)}</td>
                                                    <td><StatusBadge status={c.statut} /></td>
                                                    <td>
                                                        {canSee ? (
                                                            <RowActions c={c} canManage={canManage} open={open} onToggle={() => setOpenId(open ? null : c.id_contrat)} />
                                                        ) : '—'}
                                                    </td>
                                                </tr>
                                                {open && canSee && (
                                                    <tr className="sub-row">
                                                        <td colSpan="7"><DocumentsPanel contrat={c} canAdd={canManage} /></td>
                                                    </tr>
                                                )}
                                            </Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

            </div>
        </AppShell>
    );
}

mount('contrats-app', ContratsPage);
