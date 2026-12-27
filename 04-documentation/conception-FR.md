# Conception (méthode Merise)

La conception décrit l’application avant le code. Les schémas sont dans `03-conception/`.

## Les trois niveaux des données
**1. MCD (conceptuel)** : de quoi parle-t-on ? Entités : ROLE, UTILISATEUR, CONTRAT, TYPE_CONTRAT, PARTIE, DOCUMENT, APPROBATION, NOTIFICATION. CLIENT et FOURNISSEUR héritent de PARTIE (héritage non disjoint et partiel). Un contrat peut en renouveler un autre, une seule fois. La règle RG8 interdit de décider sur un contrat que l’on a créé.

**2. MLD (logique)** : comment organiser les tables ? Une association (x,n)/(1,1) devient une clé étrangère (`#id_type`). L’association CONCLURE, plusieurs à plusieurs, devient une table à clé composée. Le renouvellement devient `id_contrat_precedent`, unique.

**3. MPD (physique)** : le script SQL MySQL, avec types, clés, contraintes et les triggers de la règle RG8.

## Les traitements
- **MCT** : quoi faire. Six opérations : créer, soumettre, examiner, activer, expirer, archiver.
- **MCTA** : quelles données chaque opération consulte, crée ou modifie.
- **MOT** : qui fait quoi et quand. L’employé saisit et soumet, le responsable décide (2 jours maximum), l’application active et expire chaque jour.
- **CVO** : la vie d’un contrat : brouillon → en attente → approuvé ou rejeté → actif → expiré → archivé.

## Conception et code
La conception est la cible. Le code actuel n’applique pas encore tout (voir `backend-FR.md`).
