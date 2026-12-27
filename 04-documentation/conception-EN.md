# Design (Merise method)

The design describes the application before the code. The diagrams are in `03-conception/`.

## The three data levels
**1. MCD (conceptual)**: what are we talking about? Entities: role, user, contract, contract type, party, document, approval, notification. Client and supplier inherit from party (overlapping, partial inheritance). A contract can renew another one, only once. Rule RG8 forbids deciding on a contract you created.

**2. MLD (logical)**: how are the tables organised? An (x,n)/(1,1) association becomes a foreign key (`#id_type`). The many-to-many CONCLURE association becomes a table with a composite key. Renewal becomes a unique `id_contrat_precedent`.

**3. MPD (physical)**: the MySQL script, with types, keys, constraints and the RG8 triggers.

## Processes
- **MCT**: what is done. Six operations: create, submit, review, activate, expire, archive.
- **MCTA**: which data each operation reads, creates or changes.
- **MOT**: who does what and when. The employee enters and submits, the manager decides (2 days at most), the application activates and expires daily.
- **CVO**: a contract’s life: draft → pending → approved or rejected → active → expired → archived.

## Design and code
The design is the target. The current code does not apply all of it yet (see `backend-EN.md`).
