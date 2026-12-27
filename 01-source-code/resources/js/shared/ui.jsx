import { useEffect, useState } from 'react';
import Icon from './icons';
import { useI18n } from './i18n';

export function StatusBadge({ status }) {
    const { t } = useI18n();
    return <span className={`badge badge-${String(status).toLowerCase()}`}>{t(`status.${status}`)}</span>;
}

export function Field({ id, label, error, children, wide = false }) {
    return (
        <div className={`field${wide ? ' field-wide' : ''}`}>
            <label htmlFor={id}>{label}</label>
            {children}
            {error && <p className="field-error">{error}</p>}
        </div>
    );
}

/* Message de succès : descend du haut puis disparaît tout seul */
export function Toast({ message, duration = 4500 }) {
    const { t } = useI18n();
    const [open, setOpen] = useState(true);

    useEffect(() => {
        const id = setTimeout(() => setOpen(false), duration);
        return () => clearTimeout(id);
    }, [duration]);

    if (!open) return null;
    return (
        <div className="toast" role="status" style={{ '--toast-ms': `${duration}ms` }}>
            <Icon name="check" size={18} />
            <span>{message}</span>
            <button type="button" className="toast-x" onClick={() => setOpen(false)} aria-label={t('closeMenu')}>×</button>
            <i className="toast-bar" />
        </div>
    );
}

export function Alerts({ success, errors = [] }) {
    return (
        <>
            {success && <Toast message={success} />}
            {errors.length > 0 && (
                <div className="alert alert-error" role="alert">
                    {errors.map((e, i) => <p key={i}>{e}</p>)}
                </div>
            )}
        </>
    );
}

export function PageHead({ title, sub, action }) {
    return (
        <div className="page-head">
            <div>
                <h1>{title}</h1>
                {sub && <p className="muted">{sub}</p>}
            </div>
            {action}
        </div>
    );
}
