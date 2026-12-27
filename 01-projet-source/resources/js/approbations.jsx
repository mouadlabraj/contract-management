import React from 'react';
import { createRoot } from 'react-dom/client';

const root = document.getElementById('approbations-app');

if (root) {
    const contrats = window.contratsAValider || [];
    const erreurs = window.erreursApprobation || [];
    const messageSucces = window.messageSucces || '';
    const ancienCommentaire = window.ancienCommentaire || '';
    const csrfToken =
        document.querySelector('meta[name="csrf-token"]')?.content || '';

    function ApprovalPage() {
        return (
            <main className="approval-page">
                <h1>Contrats à approuver</h1>

                {messageSucces && (
                    <p className="approval-success">{messageSucces}</p>
                )}

                {erreurs.length > 0 && (
                    <div className="approval-errors">
                        {erreurs.map((erreur, index) => (
                            <p key={index}>{erreur}</p>
                        ))}
                    </div>
                )}

                {contrats.length === 0 ? (
                    <p>Aucun contrat en attente d’approbation.</p>
                ) : (
                    contrats.map((contrat) => (
                        <section
                            className="approval-card"
                            key={contrat.id_contrat}
                        >
                            <h2>
                                {contrat.reference} — {contrat.titre}
                            </h2>

                            <p>Date début : {contrat.date_debut}</p>
                            <p>Date fin : {contrat.date_fin}</p>
                            <p>
                                Montant : {Number(contrat.montant).toFixed(2)}
                            </p>
                            <p>
                                Description :{' '}
                                {contrat.description || 'Aucune description'}
                            </p>

                            <form
                                action={`/approbations/${contrat.id_contrat}/decision`}
                                method="POST"
                                className="approval-form"
                            >
                                <input
                                    type="hidden"
                                    name="_token"
                                    value={csrfToken}
                                />

                                <label htmlFor={`commentaire-${contrat.id_contrat}`}>
                                    Commentaire
                                </label>
                                <textarea
                                    id={`commentaire-${contrat.id_contrat}`}
                                    name="commentaire"
                                    rows="3"
                                    defaultValue={ancienCommentaire}
                                />

                                <div className="approval-buttons">
                                    <button
                                        type="submit"
                                        name="decision"
                                        value="APPROUVEE"
                                        className="approve-button"
                                    >
                                        Approuver
                                    </button>

                                    <button
                                        type="submit"
                                        name="decision"
                                        value="REFUSEE"
                                        className="reject-button"
                                    >
                                        Refuser
                                    </button>
                                </div>
                            </form>
                        </section>
                    ))
                )}

                <a href="/contrats">Retour aux contrats</a>
            </main>
        );
    }

    createRoot(root).render(<ApprovalPage />);
}