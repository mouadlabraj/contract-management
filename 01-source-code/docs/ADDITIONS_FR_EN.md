# Complément fonctionnel / Feature addendum

## Français

Ce complément décrit les améliorations ajoutées au projet sans remplacer le cahier des charges ni le rapport PFA.

- **Partie contractante :** chaque contrat enregistre s’il concerne un client, un fournisseur ou un partenaire, ainsi que son nom et ses coordonnées.
- **Portail client limité :** un contrat peut être lié à un compte client actif de la même entreprise. Le client connecté ne voit que les contrats associés à son compte et ne peut lire/télécharger que leurs documents. L’administrateur peut associer les anciens contrats de type client depuis l’administration.
- **Notifications ciblées :** les responsables et administrateurs reçoivent l’avis de soumission; le créateur et le client lié reçoivent la décision. Le client est aussi averti quand un contrat est associé à son compte.
- **Priorité du contrat :** basse, moyenne ou haute.
- **Planning d’équipe :** création de tâches avec échéance, priorité, membre assigné, contrat facultatif et état « à faire / en cours / terminée ». Un calendrier mensuel permet de consulter les échéances.
- **Administration :** ajout du téléphone/WhatsApp aux comptes et association des contrats aux comptes clients.
- **Connexion sociale :** Google, Facebook et Microsoft apparaissent comme options désactivées. Leur authentification réelle nécessite encore les identifiants OAuth et la configuration des fournisseurs.

Un compte client doit être actif et créé dans l’administration. Le lien de contrat est vérifié côté serveur; un identifiant de contrat ne suffit pas à autoriser l’accès.

## English

This addendum records the project improvements without replacing the original requirements document or PFA report.

- **Contracting party:** each contract records whether the counterparty is a client, supplier, or partner, along with contact details.
- **Scoped client portal:** a contract can be linked to an active client account in the same company. A signed-in client sees only linked contracts and can read/download only their documents. Administrators can link existing client contracts from the administration page.
- **Targeted notifications:** managers and administrators are notified when a contract is submitted; its creator and linked client receive the decision. The client is also notified when a contract is linked to their account.
- **Contract priority:** low, medium, or high.
- **Team planner:** tasks have a due date, priority, assignee, optional contract, and to-do / in-progress / completed status. A monthly calendar shows due dates.
- **Administration:** user accounts now include a phone/WhatsApp number, and administrators can link contracts to client accounts.
- **Social sign-in:** Google, Facebook, and Microsoft are shown as disabled options. Real authentication still needs provider OAuth credentials and configuration.

A client account must be active and created by an administrator. Contract access is checked server-side; knowing a contract ID does not grant access.
