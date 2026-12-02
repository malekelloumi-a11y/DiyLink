# CLAUDE.md — DiyLink

Ce fichier résume les règles du projet pour toutes les sessions futures. À lire avant toute
modification de code.

## Le produit

DiyLink est une **application web responsive** (pas d'app mobile native) de suivi de la
glycémie, reliant des **patients diabétiques**, des **médecins biologistes** (rattachés à un
laboratoire partenaire) et une **administration** DiyLink. 3 rôles stricts : `patient`,
`medecin`, `admin`.

## Référence design — règle absolue

`docs/DiyLink-figma.html` est la **maquette de référence** (15 écrans, générée depuis Figma).
Toute UI doit respecter **fidèlement** ses couleurs, typographies et mises en page :
- Ne jamais inventer de nouvelles couleurs : réutiliser les variables du `:root` de ce fichier
  (`--olive`, `--orange`, `--pale`, `--ink`, `--sand`, etc.) comme design tokens.
- Polices : **Inter** (texte courant), **Plus Jakarta Sans** (authentification, espace médecin),
  **Noto Sans Arabic** (contenu en arabe).
- 4 familles de mise en page à reproduire comme composants réutilisables, exactement comme les
  `<template>` de la maquette :
  - **Style A** — sidebar large olive, visiteur non connecté : Authentification, Accueil,
    Rendez-vous.
  - **Style B** — sidebar compacte olive, espace patient connecté : Résultats & suivi,
    Notes du médecin, Profil santé, Réclamations.
  - **Style C** — sidebar foncée, espace médecin biologiste : Demandes de RDV, Saisie des
    résultats, Notes aux patients, Liste des patients.
  - **Style D** — sidebar admin : Validation médecin, Réclamations, Comptes patients,
    Laboratoires, **Produits** (catalogue de compléments/dispositifs vendus via les labos
    partenaires — hors maquette figée, ajouté par validation explicite le 2026-11-30).
- En cas de doute sur une couleur/espacement/texte, relire le fichier HTML avant de deviner.

## Stack

- **Frontend** : Next.js (App Router, TypeScript), Tailwind CSS configuré sur les tokens de la
  maquette.
- **Backend** : Node.js + Express (TypeScript), API REST sous `/api`.
- **Base de données** : MongoDB (Mongoose).
- **i18n** : `next-intl`, 4 langues — français (défaut), **arabe (RTL)**, anglais, allemand.

## Arborescence

```
DiyLink-perso/
├── docs/DiyLink-figma.html     # maquette de référence (ne pas modifier)
├── frontend/                    # Next.js
│   ├── app/[locale]/...         # routes préfixées par langue
│   ├── components/layout/       # SideA/TopA, SideB/TopB, SideC/TopC, SideD/TopD
│   ├── components/ui/           # Card, Chip, Badge, Tabs, DaySelector, SlotPicker, Icon…
│   ├── lib/                     # apiClient, auth, i18n, roleGuard
│   ├── messages/                # fr.json, ar.json, en.json, de.json
│   ├── styles/tokens.css        # variables CSS extraites de la maquette
│   └── middleware.ts            # protection de route par rôle
├── backend/
│   └── src/{models,routes,middleware,services}/
└── CLAUDE.md
```

## Modèles de données (MongoDB)

`User` (email, passwordHash, role, locale, status) · `PatientProfile` (identité, données
médicales, labId, referringDoctorId, patientCode `P-xxxx`) · `DoctorProfile` (labId,
licenceNumber, justificatif, validationStatus pending/validated/rejected) · `Lab` (nom, ville,
horaires, analyseur, status on/slow/off, tags) · `AnalysisType` (catalogue : Glycémie à jeun,
HbA1c, HGPO 75g…, plage de référence, jeûne requis) · `Appointment` (patient/lab/doctor,
créneaux, status pending/confirmed/refused/postponed/cancelled, ordonnance) · `Result`
(valeur, unité, plage, status draft/published, interprétation, commentaire **confidentiel**) ·
`Note` (médecin → patient) · `Message` (fil patient ↔ médecin) · `Complaint` (numéro `R-xxxx`,
priorité, status open/prog/done) · `Notification` · `Counter` (séquences patientCode / numéro
réclamation) · `Product` (catalogue admin : nom, SKU, catégorie, marque, prix, stock, seuil
d'alerte, labIds, images, status draft/published).

## Routes API (prefix `/api`)

- **Auth** : register (patient|medecin — medecin → status `pending`), login, logout,
  forgot/reset password, `GET /auth/me`.
- **Patient** : profil, labs (public), analysis-types, appointments, résultats + historique +
  PDF, notes, messages, réclamations.
- **Médecin** (rôle `medecin` + `validationStatus=validated` uniquement) : traitement des
  demandes de RDV, liste des patients, saisie/publication des résultats, notes aux patients,
  messagerie.
- **Admin** : validation/rejet des médecins, suspension/réactivation des comptes patients,
  traitement des réclamations, gestion des laboratoires, gestion du catalogue produits (CRUD),
  tableau de bord.

## Règles métier non négociables

- **Confidentialité clinique** : le commentaire de laboratoire sur un `Result` est marqué
  « confidentiel » dans la maquette (écran Saisie des résultats) → **ne jamais** l'exposer via
  un endpoint `/api/admin/*`. À appliquer côté API, pas seulement en cachant l'UI.
- Un compte médecin ne peut utiliser son espace qu'une fois validé par un admin
  (`validationStatus = validated`) ; tant que `pending`/`rejected`, accès bloqué.
- Les comptes admin sont créés par script de seed — pas d'auto-inscription (cohérent avec
  l'écran d'authentification qui ne propose que `patient` / `medecin`).
- Les résultats et notes d'un patient ne sont visibles que par lui-même et son laboratoire
  (cf. bandeau de confidentialité sur l'écran d'authentification et le profil patient).

## i18n / RTL

- Routes préfixées par locale (`/fr`, `/ar`, `/en`, `/de`), français par défaut.
- `<html dir="rtl">` automatique sur la locale `ar`, police Noto Sans Arabic.
- Préférer les propriétés CSS logiques (`margin-inline`, `padding-inline`, `inset-inline-start`)
  aux propriétés directionnelles (`margin-left`, etc.) pour que le RTL fonctionne sans CSS dupliqué.

## Méthode de travail

- **Aucun code applicatif n'est écrit sans validation explicite de l'utilisateur** sur
  l'architecture proposée (ce fichier fait suite à cette validation).
- Avant d'ajouter un écran ou un composant, relire la section correspondante de
  `docs/DiyLink-figma.html` (structure HTML + classes CSS) plutôt que d'improviser.
- Garder les commentaires de code en français, cohérent avec le reste du projet.
