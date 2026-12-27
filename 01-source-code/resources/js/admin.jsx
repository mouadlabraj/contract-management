import mount, { csrfToken } from './shared/mount';
import { useI18n } from './shared/i18n';
import AppShell from './shared/AppShell';
import { Alerts, PageHead } from './shared/ui';

function ActiveSelect({ value }) {
    const { t } = useI18n();
    return (
        <select name="actif" defaultValue={value ? '1' : '0'} required>
            <option value="1">{t('admin.active')}</option>
            <option value="0">{t('admin.inactive')}</option>
        </select>
    );
}

function AdminPage() {
    const { t } = useI18n();
    const users = window.utilisateurs || [];
    const roles = window.roles || [];
    const types = window.typesContrat || [];
    const token = csrfToken();
    const roleOptions = roles.map((r) => <option key={r.id_role} value={r.id_role}>{r.nom_role}</option>);

    return (
        <AppShell active="admin" crumb={t('nav.admin')}>
            <PageHead title={t('admin.title')} sub={t('admin.sub')} />
            <Alerts success={window.messageAdmin} errors={window.erreursAdmin || []} />

            <section className="card">
                <h2>{t('admin.addUser')}</h2>
                <form method="POST" action="/admin/utilisateurs" className="row-form">
                    <input type="hidden" name="_token" value={token} />
                    <input name="nom" placeholder={t('admin.lastName')} aria-label={t('admin.lastName')} required />
                    <input name="prenom" placeholder={t('admin.firstName')} aria-label={t('admin.firstName')} required />
                    <input name="email" type="email" placeholder={t('admin.email')} aria-label={t('admin.email')} required />
                    <input name="telephone" type="tel" maxLength="30" placeholder={t('admin.phone')} aria-label={t('admin.phone')} />
                    <input name="password" type="password" minLength="8" placeholder={t('admin.password')} aria-label={t('admin.password')} required />
                    <select name="id_role" defaultValue="" required aria-label={t('admin.chooseRole')}>
                        <option value="" disabled>{t('admin.chooseRole')}</option>
                        {roleOptions}
                    </select>
                    <button type="submit" className="btn btn-primary">{t('admin.addUserBtn')}</button>
                </form>
            </section>

            <section className="card">
                <h2>{t('admin.users')}</h2>
                {users.length === 0 && <p className="muted">{t('admin.noUsers')}</p>}
                <div className="stack-sm">
                    {users.map((u) => (
                        <form key={u.id_utilisateur} method="POST" action={`/admin/utilisateurs/${u.id_utilisateur}`} className="row-form row-item">
                            <input type="hidden" name="_token" value={token} />
                            <input type="hidden" name="_method" value="PATCH" />
                            <input name="nom" defaultValue={u.nom} aria-label={t('admin.lastName')} required />
                            <input name="prenom" defaultValue={u.prenom} aria-label={t('admin.firstName')} required />
                            <input name="email" type="email" defaultValue={u.email} aria-label={t('admin.email')} required />
                            <input name="telephone" type="tel" maxLength="30" defaultValue={u.telephone || ''} aria-label={t('admin.phone')} />
                            <select name="id_role" defaultValue={u.id_role} aria-label={t('admin.currentRole')} required>{roleOptions}</select>
                            <ActiveSelect value={u.actif} />
                            <input name="password" type="password" minLength="8" placeholder={t('admin.newPassword')} aria-label={t('admin.newPassword')} />
                            <button type="submit" className="btn btn-ghost">{t('admin.save')}</button>
                        </form>
                    ))}
                </div>
            </section>

            <section className="card">
                <h2>{t('admin.assignClient')}</h2>
                {(window.contratsAdmin || []).length === 0 ? <p className="muted">{t('admin.noContracts')}</p> : (
                    <div className="stack-sm">
                        {(window.contratsAdmin || []).map((contract) => (
                            <form key={contract.id_contrat} method="POST" action={`/admin/contrats/${contract.id_contrat}/client`} className="row-form row-item">
                                <input type="hidden" name="_token" value={token} />
                                <input type="hidden" name="_method" value="PATCH" />
                                <strong>{contract.reference} — {contract.titre}</strong>
                                <select name="id_client" defaultValue={contract.id_client || ''} aria-label={t('admin.assignClient')}>
                                    <option value="">{t('admin.noClient')}</option>
                                    {(window.clients || []).map((client) => <option key={client.id_utilisateur} value={client.id_utilisateur}>{client.prenom} {client.nom} — {client.email}</option>)}
                                </select>
                                <button type="submit" className="btn btn-ghost">{t('admin.save')}</button>
                            </form>
                        ))}
                    </div>
                )}
            </section>

            <section className="card">
                <h2>{t('admin.addType')}</h2>
                <form method="POST" action="/admin/types" className="row-form">
                    <input type="hidden" name="_token" value={token} />
                    <input name="nom_type" placeholder={t('admin.typeName')} aria-label={t('admin.typeName')} required />
                    <input name="description" placeholder={t('admin.typeDesc')} aria-label={t('admin.typeDesc')} />
                    <button type="submit" className="btn btn-primary">{t('admin.addTypeBtn')}</button>
                </form>
            </section>

            <section className="card">
                <h2>{t('admin.types')}</h2>
                {types.length === 0 && <p className="muted">{t('admin.noTypes')}</p>}
                <div className="stack-sm">
                    {types.map((ty) => (
                        <form key={ty.id_type} method="POST" action={`/admin/types/${ty.id_type}`} className="row-form row-item">
                            <input type="hidden" name="_token" value={token} />
                            <input type="hidden" name="_method" value="PATCH" />
                            <input name="nom_type" defaultValue={ty.nom_type} aria-label={t('admin.typeName')} required />
                            <input name="description" defaultValue={ty.description || ''} aria-label={t('admin.typeDesc')} />
                            <ActiveSelect value={ty.actif} />
                            <button type="submit" className="btn btn-ghost">{t('admin.save')}</button>
                        </form>
                    ))}
                </div>
            </section>
        </AppShell>
    );
}

mount('admin-app', AdminPage);
