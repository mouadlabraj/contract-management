# Backend (PHP / Laravel / MySQL)

## Rôle
Le backend reçoit les requêtes, vérifie l’identité et le rôle, valide les données, lit et écrit dans MySQL, puis renvoie une page Blade ou du JSON.

## Dossiers principaux (`01-projet-source/`)
| Dossier | Contenu |
|---|---|
| `routes/web.php` | Toutes les adresses de l’application et les rôles autorisés |
| `app/Http/Controllers` | La logique de chaque fonctionnalité |
| `app/Http/Middleware/CheckRole.php` | Refuse l’accès (403) si le rôle n’est pas autorisé |
| `app/Models` | Contrat, User, Role, Approbation, DocumentContrat, NotificationContrat |
| `database/migrations` | Création des tables |
| `database/seeders` | Rôles, entreprise, types et comptes de démonstration |

## Contrôleurs
- **AuthController** : connexion (compte actif uniquement, 5 essais par minute) et déconnexion.
- **ContratController** : liste, création, modification, suppression et soumission. Seul l’employé propriétaire peut modifier un brouillon.
- **ApprobationController** : le responsable accepte ou refuse un contrat en attente, dans une transaction.
- **DocumentContratController** : envoi (PDF, Word, images, 10 Mo max), liste et téléchargement, fichiers stockés en privé.
- **TacheController** : planning, assignation et statut des tâches.
- **NotificationController** : liste et lecture des notifications.
- **AdminController** : utilisateurs, types de contrats et association d’un client à un contrat.

## Droits par rôle
| Rôle | Peut |
|---|---|
| Client | Consulter les contrats associés à son compte et leurs documents |
| Employé | Créer et gérer ses brouillons, soumettre, gérer ses tâches |
| Responsable | Voir les contrats de l’entreprise, approuver ou refuser, gérer les tâches |
| Administrateur | Gérer utilisateurs et types, associer les clients, gérer les tâches |

## Cycle d’un contrat dans le code
`BROUILLON` → `EN_ATTENTE` → `ACCEPTE` ou `REFUSE`

## Limites actuelles
- La base prévoit `ACTIF`, `EXPIRE` et `ARCHIVE`, mais aucune tâche automatique ne les applique.
- L’alerte 30 jours avant la fin, prévue au cahier des charges, n’est pas implémentée.
- Le code diffère de la conception sur certains points : comptes clients, partie enregistrée dans `contrat`, table `tache`.

## Lancement
`composer install`, `npm ci`, copier `.env.example` en `.env`, `php artisan key:generate`, `php artisan migrate`, `php artisan db:seed`, puis `npm run dev` et `php artisan serve`.

## Historique
Les actions principales sont enregistrées dans la table `historique_action`.
