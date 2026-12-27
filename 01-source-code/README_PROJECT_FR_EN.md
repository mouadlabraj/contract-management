# Démarrer le projet / Run the project

## Français

1. Installer PHP/Composer, MySQL (XAMPP) et Node.js.
2. À la racine Laravel, copier `.env.example` vers `.env`, puis configurer `DB_CONNECTION=mysql`, `DB_DATABASE`, `DB_USERNAME` et `DB_PASSWORD` selon XAMPP.
3. Exécuter `composer install`, `npm ci`, puis `php artisan key:generate`.
4. Démarrer MySQL et créer la base configurée dans `.env`.
5. Exécuter `php artisan migrate` pour créer les tables, y compris les nouvelles colonnes de rattachement client et les tâches. Pour une base déjà peuplée, faire une sauvegarde avant la migration.
6. Sur une base vide seulement, exécuter `php artisan db:seed` pour créer l’entreprise et les comptes de démonstration. Le mot de passe de démonstration est dans `database/seeders/DatabaseSeeder.php`; le remplacer avant tout déploiement.
7. Ouvrir deux terminaux à la racine du projet : `php artisan serve` dans le premier et `npm run dev` dans le second.
8. Ouvrir `http://127.0.0.1:8000/login`. Un administrateur peut créer les comptes et associer les contrats clients depuis Administration.

Les boutons Google/Facebook/Microsoft sont volontairement désactivés jusqu’à la configuration OAuth. Le champ téléphone/WhatsApp stocke une coordonnée; aucun message WhatsApp n’est envoyé.

Pour Docker, définir un mot de passe MySQL local avant le démarrage : `$env:DB_ROOT_PASSWORD='choisir-un-mot-de-passe'; docker compose up --build`.

## English

1. Install PHP/Composer, MySQL (XAMPP), and Node.js.
2. From the Laravel root, copy `.env.example` to `.env` and set `DB_CONNECTION=mysql`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` for XAMPP.
3. Run `composer install`, `npm ci`, then `php artisan key:generate`.
4. Start MySQL and create the database configured in `.env`.
5. Run `php artisan migrate` to create the tables, including client-link fields and task storage. Back up an existing populated database first.
6. Only for a blank database, run `php artisan db:seed` to create the company and demo accounts. The demo password is in `database/seeders/DatabaseSeeder.php`; replace it before deployment.
7. Open two terminals in the project root: run `php artisan serve` in one and `npm run dev` in the other.
8. Open `http://127.0.0.1:8000/login`. An administrator can create accounts and link client contracts from Administration.

Google/Facebook/Microsoft buttons are disabled until OAuth is configured. The phone/WhatsApp field stores contact information; it does not send WhatsApp messages.

For Docker, set a local MySQL password before startup: `$env:DB_ROOT_PASSWORD='choose-a-password'; docker compose up --build`.
