# MLD — Gestion des contrats

Schéma relationnel dérivé du fichier MCD `mcd-gestion-contrats-v2.loo`.

**Légende :** `#` clé primaire · `*` clé étrangère · `?` valeur facultative.

```text
ROLE(
  #id_role,
  nom_role,
  description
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
  id_role*
)

TYPE_CONTRAT(
  #id_type,
  nom_type,
  description,
  actif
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
  id_type*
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
  id_plan*
)
```

## Relations entre les tables

- `UTILISATEUR.id_role` référence `ROLE.id_role`.
- `CONTRAT.id_utilisateur` référence son créateur dans `UTILISATEUR`.
- `CONTRAT.id_type` référence `TYPE_CONTRAT.id_type`.
- `CONTRAT_PARTIE` matérialise la relation plusieurs-à-plusieurs entre contrats et parties. Sa clé primaire est composée de `id_contrat` et `id_partie`.
- `DOCUMENT.id_contrat` référence le contrat concerné et `DOCUMENT.id_utilisateur` la personne qui l'a déposé.
- `APPROBATION.id_contrat` référence le contrat et `APPROBATION.id_utilisateur` la personne qui l'a examinée.
- `NOTIFICATION.id_utilisateur` référence son destinataire. `NOTIFICATION.id_contrat` est facultatif pour les notifications liées à un contrat.
- `ACTION_AUDIT.id_utilisateur` référence la personne qui a effectué l'action.
- `ABONNEMENT.id_plan` référence le plan utilisé.

## Contraintes de gestion à appliquer ensuite dans le MPD

- `UTILISATEUR.email` doit être unique.
- `CONTRAT.reference` doit être unique.
- `CONTRAT.date_fin` doit être postérieure à `CONTRAT.date_debut`.
- `CONTRAT.montant` ne doit pas être négatif.
- Les rôles autorisés seulement peuvent prendre une décision d'approbation.
- La suppression d'un contrat ne doit pas laisser ses documents, approbations ou lignes `CONTRAT_PARTIE` sans contrat.

Ce MLD reste indépendant du moteur de base de données. Les types SQL (`INT`, `VARCHAR`, `DATE`, etc.), les longueurs et les détails `NULL`/`NOT NULL` seront fixés à l'étape MPD pour MySQL.
