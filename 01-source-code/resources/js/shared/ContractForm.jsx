import { useI18n } from './i18n';
import { csrfToken } from './mount';
import { Field } from './ui';
import AppShell from './AppShell';
import { PageHead } from './ui';

export default function ContractForm({ mode }) {
    const { t } = useI18n();
    const edit = mode === 'edit';
    const contrat = edit ? window.contrat || {} : {};
    const types = window.typesContrat || [];
    const clients = window.clients || [];
    const errors = window.erreursContrat || {};
    const old = window.valeursAnciennes || {};
    const err = (k) => errors[k]?.[0] || '';
    const val = (k) => old[k] ?? contrat[k] ?? '';
    const day = (k) => String(val(k)).slice(0, 10);

    return (
        <AppShell active={edit ? 'dashboard' : 'create'} crumb={edit ? t('form.editTitle') : t('form.createTitle')}>
            <PageHead title={edit ? t('form.editTitle') : t('form.createTitle')} sub={edit ? t('form.editSub') : t('form.createSub')} />

            <form
                className="card form-grid"
                method="POST"
                action={edit ? `/contrats/${contrat.id_contrat}` : '/contrats'}
            >
                <input type="hidden" name="_token" value={csrfToken()} />
                {edit && <input type="hidden" name="_method" value="PUT" />}

                <Field id="reference" label={t('form.reference')} error={err('reference')}>
                    <input id="reference" name="reference" maxLength="50" defaultValue={val('reference')} required />
                </Field>
                <Field id="titre" label={t('form.title')} error={err('titre')}>
                    <input id="titre" name="titre" maxLength="200" defaultValue={val('titre')} required />
                </Field>
                <Field id="description" label={t('form.description')} error={err('description')} wide>
                    <textarea id="description" name="description" rows="4" defaultValue={val('description')} />
                </Field>
                <Field id="date_debut" label={t('form.start')} error={err('date_debut')}>
                    <input id="date_debut" name="date_debut" type="date" defaultValue={day('date_debut')} required />
                </Field>
                <Field id="date_fin" label={t('form.end')} error={err('date_fin')}>
                    <input id="date_fin" name="date_fin" type="date" defaultValue={day('date_fin')} required />
                </Field>
                <Field id="montant" label={t('form.amount')} error={err('montant')}>
                    <input id="montant" name="montant" type="number" min="0" step="0.01" defaultValue={val('montant')} required />
                </Field>
                <Field id="id_type" label={t('form.type')} error={err('id_type')}>
                    <select id="id_type" name="id_type" defaultValue={val('id_type')} required>
                        <option value="">{t('form.chooseType')}</option>
                        {types.map((ty) => <option key={ty.id_type} value={ty.id_type}>{ty.nom_type}</option>)}
                    </select>
                </Field>
                <Field id="type_partie" label={t('form.partyType')} error={err('type_partie')}>
                    <select id="type_partie" name="type_partie" defaultValue={old.type_partie ?? contrat.type_partie ?? 'CLIENT'} required>
                        <option value="CLIENT">{t('form.partyClient')}</option>
                        <option value="FOURNISSEUR">{t('form.partySupplier')}</option>
                        <option value="PARTENAIRE">{t('form.partyPartner')}</option>
                    </select>
                </Field>
                <Field id="partie_nom" label={t('form.partyName')} error={err('partie_nom')}>
                    <input id="partie_nom" name="partie_nom" maxLength="150" defaultValue={val('partie_nom')} required />
                </Field>
                <Field id="partie_email" label={t('form.partyEmail')} error={err('partie_email')}>
                    <input id="partie_email" name="partie_email" type="email" maxLength="254" defaultValue={val('partie_email')} />
                </Field>
                <Field id="partie_telephone" label={t('form.partyPhone')} error={err('partie_telephone')}>
                    <input id="partie_telephone" name="partie_telephone" type="tel" maxLength="30" defaultValue={val('partie_telephone')} />
                </Field>
                <Field id="id_client" label={t('form.portalClient')} error={err('id_client')}>
                    <select id="id_client" name="id_client" defaultValue={old.id_client ?? contrat.id_client ?? ''}>
                        <option value="">{t('form.noPortalClient')}</option>
                        {clients.map((client) => <option key={client.id_utilisateur} value={client.id_utilisateur}>{client.prenom} {client.nom} — {client.email}</option>)}
                    </select>
                </Field>
                <Field id="priorite" label={t('form.priority')} error={err('priorite')}>
                    <select id="priorite" name="priorite" defaultValue={old.priorite ?? contrat.priorite ?? 'MOYENNE'} required>
                        <option value="BASSE">{t('tasks.low')}</option>
                        <option value="MOYENNE">{t('tasks.medium')}</option>
                        <option value="HAUTE">{t('tasks.high')}</option>
                    </select>
                </Field>

                <div className="form-actions field-wide">
                    <button type="submit" className="btn btn-primary">{edit ? t('form.saveChanges') : t('form.save')}</button>
                    <a className="btn btn-ghost" href="/contrats">{t('back')}</a>
                </div>
            </form>
        </AppShell>
    );
}
