# Backend (PHP / Laravel / MySQL)

## Role
The backend receives requests, checks identity and role, validates data, reads and writes MySQL, then returns a Blade page or JSON.

## Main folders (`01-projet-source/`)
| Folder | Content |
|---|---|
| `routes/web.php` | Every application URL and its allowed roles |
| `app/Http/Controllers` | The logic of each feature |
| `app/Http/Middleware/CheckRole.php` | Denies access (403) to unauthorised roles |
| `app/Models` | Contrat, User, Role, Approbation, DocumentContrat, NotificationContrat |
| `database/migrations` | Table creation |
| `database/seeders` | Roles, company, types and demo accounts |

## Controllers
- **AuthController**: login (active accounts only, 5 attempts per minute) and logout.
- **ContratController**: list, create, edit, delete and submit. Only the employee who owns a draft can change it.
- **ApprobationController**: the manager accepts or rejects a pending contract inside a transaction.
- **DocumentContratController**: upload (PDF, Word, images, 10 MB max), list and download, with private storage.
- **TacheController**: task planning, assignment and status.
- **NotificationController**: list and mark notifications as read.
- **AdminController**: users, contract types and linking a client to a contract.

## Permissions by role
| Role | Can |
|---|---|
| Client | View contracts linked to their account and their documents |
| Employee | Create and manage their drafts, submit them, manage their tasks |
| Manager | See company contracts, approve or reject, manage tasks |
| Administrator | Manage users and types, link clients, manage tasks |

## Contract cycle in the code
`BROUILLON` (draft) → `EN_ATTENTE` (pending) → `ACCEPTE` (accepted) or `REFUSE` (rejected)

## Current limitations
- The database allows `ACTIF`, `EXPIRE` and `ARCHIVE`, but no scheduled job applies them.
- The 30-day end-date alert from the specification is not implemented.
- The code differs from the design in places: client accounts, party stored in `contrat`, `tache` table.

## Running it
`composer install`, `npm ci`, copy `.env.example` to `.env`, `php artisan key:generate`, `php artisan migrate`, `php artisan db:seed`, then `npm run dev` and `php artisan serve`.

## History
Main actions are recorded in the `historique_action` table.
