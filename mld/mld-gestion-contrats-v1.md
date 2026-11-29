# MLD v1 — Gestion des contrats

Modèle logique relationnel dérivé du MCD v1. Cette version conserve l'entité `ENTREPRISE` et ses liens avec les utilisateurs, les contrats et les abonnements.

**Légende :** `#` clé primaire · `*` clé étrangère · `(PK composé)` clé primaire composée · `?` attribut facultatif.

```text
ENTREPRISE(
  #id_entreprise,
  nom_entreprise,
  email_contact
)

ROLE(
  #id_role,
  nom_role,
  description
)

TYPE_CONTRAT(
  #id_type,
  nom_type,
  description,
  actif
)

UTILISATEUR(
  #id_utilisateur,
  nom,
  prenom,
  email,
  mot_de_passe_hash,
  langue,
  actif,
  date_creation,
  id_role*,
  id_entreprise*
)

CONTRAT(
  #id_contrat,
  reference,
  titre,
  description,
  date_debut,
  date_fin,
  montant,
  statut,
  date_creation,
  id_utilisateur*,
  id_type*,
  id_entreprise*
)

PARTIE(
  #id_partie,
  nom,
  type_partie,
  email,
  telephone,
  adresse
)

CONTRAT_PARTIE(
  #id_contrat*,
  #id_partie*,
  role_dans_contrat
)

DOCUMENT(
  #id_document,
  nom_fichier,
  type_mime,
  taille_octets,
  chemin_stockage,
  date_ajout,
  id_contrat*,
  id_utilisateur*
)

APPROBATION(
  #id_approbation,
  decision,
  commentaire,
  date_decision,
  id_contrat*,
  id_utilisateur*
)

NOTIFICATION(
  #id_notification,
  type_notification,
  contenu,
  est_lue,
  date_creation,
  id_utilisateur*,
  id_contrat*?
)

ACTION_AUDIT(
  #id_action,
  action,
  type_entite,
  id_entite,
  details,
  date_action,
  id_utilisateur*
)

PLAN(
  #id_plan,
  nom_plan,
  limite_contrats,
  limite_stockage,
  prix
)

ABONNEMENT(
  #id_abonnement,
  statut,
  date_debut,
  date_fin,
  id_plan*,
  id_entreprise*
)
```

## Clés étrangères

- `UTILISATEUR.id_role` → `ROLE.id_role`.
- `UTILISATEUR.id_entreprise` → `ENTREPRISE.id_entreprise`.
- `CONTRAT.id_utilisateur` → `UTILISATEUR.id_utilisateur` (créateur).
- `CONTRAT.id_type` → `TYPE_CONTRAT.id_type`.
- `CONTRAT.id_entreprise` → `ENTREPRISE.id_entreprise`.
- `CONTRAT_PARTIE.id_contrat` → `CONTRAT.id_contrat` et `CONTRAT_PARTIE.id_partie` → `PARTIE.id_partie`.
- `DOCUMENT.id_contrat` → `CONTRAT.id_contrat` et `DOCUMENT.id_utilisateur` → `UTILISATEUR.id_utilisateur`.
- `APPROBATION.id_contrat` → `CONTRAT.id_contrat` et `APPROBATION.id_utilisateur` → `UTILISATEUR.id_utilisateur`.
- `NOTIFICATION.id_utilisateur` → `UTILISATEUR.id_utilisateur` ; `NOTIFICATION.id_contrat` → `CONTRAT.id_contrat` (facultative).
- `ACTION_AUDIT.id_utilisateur` → `UTILISATEUR.id_utilisateur`.
- `ABONNEMENT.id_plan` → `PLAN.id_plan` et `ABONNEMENT.id_entreprise` → `ENTREPRISE.id_entreprise`.

## Points à vérifier avant le MPD

- `UTILISATEUR.email` et `CONTRAT.reference` doivent être uniques.
- Chaque contrat doit avoir une date de fin postérieure à sa date de début et un montant positif ou nul.
- Le créateur du contrat doit appartenir à la même entreprise que le contrat ; cette cohérence doit être garantie par une contrainte composite ou par l'application.
- Le MCD impose au moins une partie par contrat. Une clé étrangère seule ne garantit pas cette cardinalité minimale ; elle doit être contrôlée par l'application ou un mécanisme SQL adapté.
- Une entreprise peut avoir plusieurs abonnements selon les cardinalités du MCD v1 ; si une seule souscription active est souhaitée, cette règle devra être ajoutée au MPD et à l'application.

Ce MLD v1 est distinct du MLD v2 : il contient `ENTREPRISE`, `UTILISATEUR.id_entreprise`, `CONTRAT.id_entreprise` et `ABONNEMENT.id_entreprise`.
