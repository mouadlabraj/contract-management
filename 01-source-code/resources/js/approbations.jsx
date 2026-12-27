import { useRef, useState } from 'react';
import mount, { csrfToken } from './shared/mount';
import { useI18n } from './shared/i18n';
import AppShell from './shared/AppShell';
import { Alerts, PageHead } from './shared/ui';
import { reducedMotion } from './shared/fx';

/* Carte d’un contrat à valider : elle s’anime (vert / rouge) puis part avant l’envoi de la décision */
function ApprovalCard({ c }) {
    const { t, fmtDate, fmtAmount } = useI18n();
    const [phase, setPhase] = useState(null); // 'ok' | 'no' | null
    const formRef = useRef(null);

    function onSubmit(e) {
        if (phase || reducedMotion()) return; // laisse l’envoi normal
        const decision = e.nativeEvent.submitter?.value;
        if (!decision) return;
        e.preventDefault();
        setPhase(decision === 'APPROUVEE' ? 'ok' : 'no');
        const form = formRef.current;
        setTimeout(() => {
            const hidden = document.createElement('input');
            hidden.type = 'hidden';
            hidden.name = 'decision';
            hidden.value = decision;
            form.appendChild(hidden);
            form.submit();
        }, 650);
    }

    return (
        <section className={`card${phase ? ` decided-${phase}` : ''}`}>
            <header className="card-head">
                <h2>{c.titre}</h2>
                <span className="chip">{c.reference}</span>
            </header>

            <dl className="facts">
                <div><dt>{t('form.start')}</dt><dd>{fmtDate(c.date_debut)}</dd></div>
                <div><dt>{t('form.end')}</dt><dd>{fmtDate(c.date_fin)}</dd></div>
                <div><dt>{t('form.amount')}</dt><dd>{fmtAmount(c.montant)}</dd></div>
            </dl>
            <p className="desc"><strong>{t('approvals.description')} :</strong> {c.description || t('approvals.noDescription')}</p>

            <form ref={formRef} method="POST" action={`/approbations/${c.id_contrat}/decision`} className="stack-sm" onSubmit={onSubmit}>
                <input type="hidden" name="_token" value={csrfToken()} />
                <label htmlFor={`com-${c.id_contrat}`}>{t('approvals.comment')}</label>
                <textarea id={`com-${c.id_contrat}`} name="commentaire" rows="3" defaultValue={window.ancienCommentaire || ''} />
                <div className="form-actions">
                    <button type="submit" name="decision" value="APPROUVEE" className="btn btn-success" disabled={!!phase}>{t('approvals.approve')}</button>
                    <button type="submit" name="decision" value="REFUSEE" className="btn btn-danger" disabled={!!phase}>{t('approvals.reject')}</button>
                </div>
            </form>
        </section>
    );
}

function ApprovalPage() {
    const { t } = useI18n();
    const contrats = window.contratsAValider || [];

    return (
        <AppShell active="approvals" crumb={t('nav.approvals')}>
            <PageHead title={t('approvals.title')} sub={t('approvals.sub')} />
            <Alerts success={window.messageSucces} errors={window.erreursApprobation || []} />

            {contrats.length === 0 ? (
                <div className="card empty">{t('approvals.empty')}</div>
            ) : (
                <div className="stack">
                    {contrats.map((c) => <ApprovalCard key={c.id_contrat} c={c} />)}
                </div>
            )}
        </AppShell>
    );
}

mount('approbations-app', ApprovalPage);
