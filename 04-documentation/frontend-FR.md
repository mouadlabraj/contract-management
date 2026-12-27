# Frontend (React / Vite / CSS)

## Principe
Laravel sert une page Blade (`resources/views`). Elle transmet les données au navigateur, puis React construit l’interface. Vite compile les fichiers.

## Pages (`01-projet-source/resources/js`)
| Fichier | Page |
|---|---|
| `login.jsx` | Connexion |
| `contrats.jsx` | Tableau de bord : liste, recherche, filtres, documents |
| `contrat-create.jsx`, `contrat-edit.jsx` | Ajout et modification (formulaire commun) |
| `approbations.jsx` | Décisions du responsable |
| `taches.jsx` | Planning des tâches |
| `admin.jsx` | Utilisateurs, types et clients |

## Éléments partagés (`shared/`)
- `AppShell` : menu et structure commune.
- `ContractForm` : formulaire de contrat.
- `i18n` : français, arabe et anglais.
- `theme` : mode clair et sombre.
- `NotificationBell` : notifications.
- `ui`, `Controls`, `icons`, `fx` : composants visuels et effets.
- `mount` : démarre React sur chaque page.

## Communication avec le backend
Les formulaires envoient les données à Laravel avec un jeton CSRF. Les documents et les notifications utilisent `fetch`. Les styles sont dans `resources/css/app.css`.
