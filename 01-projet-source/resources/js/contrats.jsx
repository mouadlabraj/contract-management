import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';


const contrats = window.contrats || [];
const utilisateurId = Number(window.utilisateurId);
const roleId = Number(window.roleId);
const peutCreerContrat = Boolean(window.peutCreerContrat);
const csrfToken =
    document.querySelector('meta[name="csrf-token"]')?.content || '';

function afficherStatut(statut) {
    const statuts = {
        BROUILLON: 'Brouillon',
        EN_ATTENTE: 'En attente',
        ACCEPTE: 'Accepté',
        REFUSE: 'Refusé',
    };

    return statuts[statut] || statut;
}

function ContratsPage() {
    return (
        <main className="contracts-page">
            <header className="contracts-header">
                <h1>Liste des contrats</h1>

                <div className="contracts-links">
                    {roleId === 2 && peutCreerContrat && (
                        <a className="button" href="/contrats/create">
                            Ajouter un contrat
                        </a>
                    )}

                    {roleId === 3 && (
                        <a className="button" href="/approbations">
                            Voir les contrats à approuver
                        </a>
                    )}

                    {roleId === 4 && (
                        <a className="button" href="/admin">
                            Administration
                        </a>
                    )}
                   <NotificationBell />
                    <form action="/logout" method="POST">
                        <input type="hidden" name="_token" value={csrfToken} />
                        <button
                            className="button button-secondary"
                            type="submit"
                        >
                            Se déconnecter
                        </button>
                    </form>
                </div>
            </header>

            {contrats.length === 0 ? (
                <p>Aucun contrat trouvé.</p>
            ) : (
                <div className="table-wrapper">
                    <table className="contracts-table">
                        <thead>
                            <tr>
                                <th>Référence</th>
                                <th>Titre</th>
                                <th>Date début</th>
                                <th>Date fin</th>
                                <th>Montant</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {contrats.map((contrat) => {
                                const estMonContrat =
                                    Number(contrat.id_utilisateur) ===
                                    utilisateurId;

                                const peutGerer =
                                    roleId === 2 &&
                                    (estMonContrat ||
                                        (peutCreerContrat &&
                                            Number(contrat.id_createur) === utilisateurId)) &&
                                    contrat.statut === 'BROUILLON';
                                const estCreateurRH = peutCreerContrat &&
                                    Number(contrat.id_createur) === utilisateurId;

                                return (
                                    <tr key={contrat.id_contrat}>
                                        <td>{contrat.reference}</td>
                                        <td>{contrat.titre}</td>
                                        <td>{contrat.date_debut}</td>
                                        <td>{contrat.date_fin}</td>
                                        <td>
                                            {Number(contrat.montant).toFixed(2)}
                                        </td>
                                        <td>{afficherStatut(contrat.statut)}</td>

                                        <td>
                                            {peutGerer ? (
                                                <div className="row-actions">
                                                    <a
                                                        href={`/contrats/${contrat.id_contrat}/edit`}
                                                    >
                                                        Modifier
                                                    </a>
                                                    
                                                    <form
                                                        action={`/contrats/${contrat.id_contrat}`}
                                                        method="POST"
                                                        onSubmit={(event) => {
                                                            if (
                                                                !window.confirm(
                                                                    'Supprimer ce contrat ?'
                                                                )
                                                            ) {
                                                                event.preventDefault();
                                                            }
                                                        }}
                                                    >
                                                        <input
                                                            type="hidden"
                                                            name="_token"
                                                            value={csrfToken}
                                                        />
                                                        <input
                                                            type="hidden"
                                                            name="_method"
                                                            value="DELETE"
                                                        />
                                                        <button
                                                            className="text-button danger"
                                                            type="submit"
                                                        >
                                                            Supprimer
                                                        </button>
                                                    </form>

                                                    <form
                                                        action={`/contrats/${contrat.id_contrat}/soumettre`}
                                                        method="POST"
                                                    >
                                                        <input
                                                            type="hidden"
                                                            name="_token"
                                                            value={csrfToken}
                                                        />
                                                        <button
                                                            className="text-button"
                                                            type="submit"
                                                        >
                                                            Envoyer pour approbation
                                                        </button>
                                                    </form>
                                                </div>
                                            ) : (
                                                '—'
                                            )}
                                            {(roleId !== 2 || estMonContrat || estCreateurRH) && (
    <UploadDocument contrat={contrat} peutAjouter={peutGerer} />
)}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}function UploadDocument({ contrat, peutAjouter = false })  {
    const [fichier, setFichier] = useState(null);
    const [message, setMessage] = useState('');
    const [envoi, setEnvoi] = useState(false);
    const [documents, setDocuments] = useState([]);
useEffect(() => {
    let annule = false;

    async function chargerDocuments() {
        try {
            const reponse = await fetch(
                `/contrats/${contrat.id_contrat}/documents`,
                { headers: { Accept: 'application/json' } }
            );

            const resultat = await reponse.json();

            if (!reponse.ok) {
                throw new Error('Impossible de charger les fichiers.');
            }

            if (!annule) setDocuments(resultat);
        } catch (erreur) {
            if (!annule) setMessage(erreur.message);
        }
    }

    chargerDocuments();

    return () => {
        annule = true;
    };
}, [contrat.id_contrat]);
    async function envoyer(e) {
        e.preventDefault();
        if (!fichier) return;

        setMessage('');
        setEnvoi(true);

        const donnees = new FormData();
        donnees.append('fichier', fichier);

        try {
            const csrf = document.querySelector(
                'meta[name="csrf-token"]'
            )?.content;

            const reponse = await fetch(
                `/contrats/${contrat.id_contrat}/documents`,
                {
                    method: 'POST',
                    headers: {
                        'X-CSRF-TOKEN': csrf,
                        Accept: 'application/json',
                    },
                    body: donnees,
                }
            );

            const resultat = await reponse.json();

            if (!reponse.ok) {
                throw new Error(
                    resultat.message ||
                    Object.values(resultat.errors || {}).flat()[0] ||
                    'Échec de l’envoi du fichier.'
                );
            }

            setDocuments((anciens) => [...anciens, resultat.document]);
            setMessage('Fichier ajouté avec succès.');
            setFichier(null);
            e.target.reset();
        } catch (erreur) {
            setMessage(erreur.message);
        } finally {
            setEnvoi(false);
        }
    }

    

    return (
    <div>
        {peutAjouter && contrat.statut === 'BROUILLON' && (
            <form onSubmit={envoyer}>
                <input
                    type="file"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                    required
                    onChange={(e) => setFichier(e.target.files[0])}
                />

                <button type="submit" disabled={envoi}>
                    {envoi ? 'Envoi...' : 'Ajouter un fichier'}
                </button>
            </form>
        )}

        {message && <p>{message}</p>}

        {documents.length > 0 && (
            <ul>
                {documents.map((document) => (
                    <li key={document.id}>
                        {document.nom_original}{' '}
                        <a href={`/contrats/${contrat.id_contrat}/documents/${document.id}`}>
                            Télécharger
                        </a>
                    </li>
                ))}
            </ul>
        )}
    </div>
);
}
function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [ouvert, setOuvert] = useState(false);
    const [erreur, setErreur] = useState('');

    useEffect(() => {
        async function charger() {
            try {
                const reponse = await fetch('/notifications', {
                    headers: { Accept: 'application/json' },
                });

                if (!reponse.ok) {
                    throw new Error('Impossible de charger les notifications.');
                }

                setNotifications(await reponse.json());
            } catch (erreur) {
                setErreur(erreur.message);
            }
        }

        charger();
        const timer = setInterval(charger, 15000);

        return () => clearInterval(timer);
    }, []);

    async function marquerLue(notification) {
        if (notification.lu) return;

        const csrf = document.querySelector('meta[name="csrf-token"]')?.content;

        const reponse = await fetch(
            `/notifications/${notification.id_notification}/lire`,
            {
                method: 'PATCH',
                headers: {
                    'X-CSRF-TOKEN': csrf,
                    Accept: 'application/json',
                },
            }
        );

        if (reponse.ok) {
            setNotifications((liste) =>
                liste.map((item) =>
                    item.id_notification === notification.id_notification
                        ? { ...item, lu: true }
                        : item
                )
            );
        }
    }

    const nonLues = notifications.filter((notification) => !notification.lu).length;

    return (
        <div style={{ position: 'relative', display: 'inline-block' }}>
            <button type="button" onClick={() => setOuvert(!ouvert)}>
                🔔 Notifications {nonLues > 0 && `(${nonLues})`}
            </button>

            {ouvert && (
                <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '100%',
                    zIndex: 10,
                    width: '320px',
                    padding: '12px',
                    background: 'white',
                    border: '1px solid #ccc',
                }}>
                    {erreur && <p>{erreur}</p>}

                    {notifications.length === 0 ? (
                        <p>Aucune notification.</p>
                    ) : (
                        notifications.map((notification) => (
                            <button
                                key={notification.id_notification}
                                type="button"
                                onClick={() => marquerLue(notification)}
                                style={{
                                    display: 'block',
                                    width: '100%',
                                    padding: '10px',
                                    textAlign: 'left',
                                    background: notification.lu ? 'white' : '#eaf2ff',
                                    border: 0,
                                    cursor: 'pointer',
                                }}
                            >
                                {notification.message}
                                {!notification.lu && <strong> · Nouveau</strong>}
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
const root = document.getElementById('contrats-app');

if (root) {
    createRoot(root).render(<ContratsPage />);

}
