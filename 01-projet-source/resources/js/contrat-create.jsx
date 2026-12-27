import React from 'react';
import { createRoot } from 'react-dom/client';

const root = document.getElementById('create-contract-app');

if (root) {
    const types = window.typesContrat || [];
    const utilisateurs = window.utilisateursContrat || [];
    const errors = window.erreursContrat || {};
    const old = window.valeursAnciennes || {};
    const csrfToken =
        document.querySelector('meta[name="csrf-token"]')?.content || '';

    function erreur(champ) {
        return errors[champ]?.[0] || '';
    }

    function CreateContractPage() {
        return (
            <main className="contract-form-page">
                <h1>Ajouter un contrat</h1>

                <form action="/contrats" method="POST" className="contract-form">
                    <input type="hidden" name="_token" value={csrfToken} />

                    <label htmlFor="reference">Référence</label>
                    <input
                        id="reference"
                        name="reference"
                        type="text"
                        maxLength="50"
                        defaultValue={old.reference || ''}
                        required
                    />
                    {erreur('reference') && (
                        <p className="field-error">{erreur('reference')}</p>
                    )}

                    <label htmlFor="titre">Titre</label>
                    <input
                        id="titre"
                        name="titre"
                        type="text"
                        maxLength="200"
                        defaultValue={old.titre || ''}
                        required
                    />
                    {erreur('titre') && (
                        <p className="field-error">{erreur('titre')}</p>
                    )}

                    <label htmlFor="description">Description</label>
                    <textarea
                        id="description"
                        name="description"
                        rows="4"
                        defaultValue={old.description || ''}
                    />

                    <label htmlFor="date_debut">Date de début</label>
                    <input
                        id="date_debut"
                        name="date_debut"
                        type="date"
                        defaultValue={old.date_debut || ''}
                        required
                    />
                    {erreur('date_debut') && (
                        <p className="field-error">{erreur('date_debut')}</p>
                    )}

                    <label htmlFor="date_fin">Date de fin</label>
                    <input
                        id="date_fin"
                        name="date_fin"
                        type="date"
                        defaultValue={old.date_fin || ''}
                        required
                    />
                    {erreur('date_fin') && (
                        <p className="field-error">{erreur('date_fin')}</p>
                    )}

                    <label htmlFor="montant">Montant</label>
                    <input
                        id="montant"
                        name="montant"
                        type="number"
                        min="0"
                        step="0.01"
                        defaultValue={old.montant || ''}
                        required
                    />
                    {erreur('montant') && (
                        <p className="field-error">{erreur('montant')}</p>
                    )}

                    <label htmlFor="id_type">Type de contrat</label>
                    <select
                        id="id_type"
                        name="id_type"
                        defaultValue={old.id_type || ''}
                        required
                    >
                        <option value="">Choisir un type</option>
                        {types.map((type) => (
                            <option key={type.id_type} value={type.id_type}>
                                {type.nom_type}
                            </option>
                        ))}
                    </select>
                    {erreur('id_type') && (
                        <p className="field-error">{erreur('id_type')}</p>
                    )}

                    <label htmlFor="id_utilisateur">Employé concerné</label>
                    <select
                        id="id_utilisateur"
                        name="id_utilisateur"
                        defaultValue={old.id_utilisateur || ''}
                        required
                    >
                        <option value="">Choisir un employé</option>
                        {utilisateurs.map((utilisateur) => (
                            <option key={utilisateur.id_utilisateur} value={utilisateur.id_utilisateur}>
                                {utilisateur.prenom} {utilisateur.nom} — {utilisateur.email}
                            </option>
                        ))}
                    </select>
                    {erreur('id_utilisateur') && (
                        <p className="field-error">{erreur('id_utilisateur')}</p>
                    )}

                    <div className="form-buttons">
                        <button type="submit">Enregistrer</button>
                        <a href="/contrats">Retour à la liste</a>
                    </div>
                </form>
            </main>
        );
    }

    createRoot(root).render(<CreateContractPage />);
}
