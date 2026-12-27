import React from 'react';
import { createRoot } from 'react-dom/client';

const root = document.getElementById('admin-app');

if (root) {
    const utilisateurs = window.utilisateurs || [];
    const roles = window.roles || [];
    const types = window.typesContrat || [];
    const erreurs = window.erreursAdmin || [];
    const message = window.messageAdmin || '';
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';

    function AdminPage() {
        return (
            <main className="admin-page">
                <header className="admin-header">
                    <h1>Administration</h1>
                    <a href="/contrats">Retour aux contrats</a>
                </header>

                {message && <p className="admin-success">{message}</p>}

                {erreurs.length > 0 && (
                    <div className="admin-errors">
                        {erreurs.map((erreur, index) => (
                            <p key={index}>{erreur}</p>
                        ))}
                    </div>
                )}

                <section className="admin-section">
                    <h2>Ajouter un utilisateur</h2>

                    <form action="/admin/utilisateurs" method="POST" className="admin-form">
                        <input type="hidden" name="_token" value={csrf} />
                        <input name="nom" placeholder="Nom" required />
                        <input name="prenom" placeholder="Prénom" required />
                        <input name="email" type="email" placeholder="E-mail" required />
                        <input
                            name="password"
                            type="password"
                            placeholder="Mot de passe (8 caractères minimum)"
                            minLength="8"
                            required
                        />

                        <select name="id_role" defaultValue="" required>
                            <option value="" disabled>Choisir un rôle</option>
                            {roles.map((role) => (
                                <option key={role.id_role} value={role.id_role}>
                                    {role.nom_role}
                                </option>
                            ))}
                        </select>
                        <label className="admin-permission">
                            <input type="checkbox" name="peut_creer_contrat" value="1" />
                            RH autorisé à créer des contrats
                        </label>

                        <button type="submit">Ajouter l’utilisateur</button>
                    </form>
                </section>

                <section className="admin-section">
                    <h2>Utilisateurs</h2>

                    {utilisateurs.map((utilisateur) => (
                        <form
                            key={utilisateur.id_utilisateur}
                            action={`/admin/utilisateurs/${utilisateur.id_utilisateur}`}
                            method="POST"
                            className="admin-form admin-card"
                        >
                            <input type="hidden" name="_token" value={csrf} />
                            <input type="hidden" name="_method" value="PATCH" />

                            <input name="nom" defaultValue={utilisateur.nom} required />
                            <input name="prenom" defaultValue={utilisateur.prenom} required />
                            <input
                                name="email"
                                type="email"
                                defaultValue={utilisateur.email}
                                required
                            />

                            <select
                                name="id_role"
                                defaultValue={utilisateur.id_role}
                                required
                            >
                                {roles.map((role) => (
                                    <option key={role.id_role} value={role.id_role}>
                                        {role.nom_role}
                                    </option>
                                ))}
                            </select>
                            <label className="admin-permission">
                                <input
                                    type="checkbox"
                                    name="peut_creer_contrat"
                                    value="1"
                                    defaultChecked={Boolean(utilisateur.peut_creer_contrat)}
                                />
                                Autoriser la création de contrats (RH)
                            </label>

                            <select
                                name="actif"
                                defaultValue={utilisateur.actif ? '1' : '0'}
                                required
                            >
                                <option value="1">Actif</option>
                                <option value="0">Désactivé</option>
                            </select>

                            <input
                                name="password"
                                type="password"
                                placeholder="Nouveau mot de passe (facultatif)"
                                minLength="8"
                            />

                            <button type="submit">Enregistrer</button>
                            <small>Rôle actuel : {utilisateur.nom_role}</small>
                        </form>
                    ))}

                    {utilisateurs.length === 0 && <p>Aucun autre utilisateur.</p>}
                </section>

                <section className="admin-section">
                    <h2>Ajouter un type de contrat</h2>

                    <form action="/admin/types" method="POST" className="admin-form">
                        <input type="hidden" name="_token" value={csrf} />
                        <input name="nom_type" placeholder="Nom du type" required />
                        <input
                            name="description"
                            placeholder="Description (facultative)"
                        />
                        <button type="submit">Ajouter le type</button>
                    </form>
                </section>

                <section className="admin-section">
                    <h2>Types de contrat</h2>

                    {types.map((type) => (
                        <form
                            key={type.id_type}
                            action={`/admin/types/${type.id_type}`}
                            method="POST"
                            className="admin-form admin-card"
                        >
                            <input type="hidden" name="_token" value={csrf} />
                            <input type="hidden" name="_method" value="PATCH" />

                            <input
                                name="nom_type"
                                defaultValue={type.nom_type}
                                required
                            />
                            <input
                                name="description"
                                defaultValue={type.description || ''}
                            />

                            <select
                                name="actif"
                                defaultValue={type.actif ? '1' : '0'}
                                required
                            >
                                <option value="1">Actif</option>
                                <option value="0">Désactivé</option>
                            </select>

                            <button type="submit">Enregistrer</button>
                        </form>
                    ))}

                    {types.length === 0 && <p>Aucun type de contrat.</p>}
                </section>
            </main>
        );
    }

    createRoot(root).render(<AdminPage />);
}
