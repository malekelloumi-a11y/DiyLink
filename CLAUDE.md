# CLAUDE.md — DiyLink

Ce fichier résume les règles du projet pour toutes les sessions futures. À lire avant toute
modification de code.

## Le produit

DiyLink est une **application web responsive** (pas d'app mobile native) de suivi de la
glycémie, reliant des **patients diabétiques**, des **médecins biologistes** (rattachés à un
laboratoire partenaire) et une **administration** DiyLink. 3 rôles stricts : `patient`,
`medecin`, `admin`.

## Référence design — règle absolue

`docs/DiyLink-figma.html` est la **maquette de référence** (19 écrans). Toute UI doit respecter
**fidèlement** ses couleurs, typographies et mises en page :
- Ne jamais inventer de nouvelles couleurs : réutiliser les variables du `:root` de ce fichier
  (`--olive`, `--orange`, `--pale`, `--ink`, `--sand`, etc.) comme design tokens.
- Polices : **Inter** (texte courant), **Plus Jakarta Sans** (authentification, espace médecin),
  **Noto Sans Arabic** (contenu en arabe).
- 4 familles de mise en page à reproduire comme composants réutilisables, exactement comme les
  `<template>` de la maquette :
  - **Style A** — sidebar large olive (280px), visiteur non connecté : Authentification,
    Accueil, **La glycémie** (page pédagogique sur le diabète/suivi, + produits recommandés),
    Rendez-vous.
  - **Style B** — sidebar compacte foncée (240px, même style/dimensions que le Style C depuis
    la correction du 2026-12-02 : bloc `brand` + `hr` + `nav`, items 40px, actif en fond blanc),
    espace patient connecté : **Accueil** (tableau de bord personnalisé : prochain RDV,
    dernières valeurs, courbe, note du médecin, historique), **La glycémie** (même contenu
    pédagogique que Style A + bandeau personnalisé avec la dernière valeur du patient),
    Résultats & suivi, Notes du médecin, Profil santé, Réclamations. Pas d'item « Rendez-vous »
    dans cette sidebar : la prise de RDV se fait via un bouton sur le tableau de bord, qui
    renvoie vers l'écran de réservation partagé avec le Style A.
  - **Style C** — sidebar foncée, espace médecin biologiste : Demandes de RDV, Saisie des
    résultats, Notes aux patients, Liste des patients.
  - **Style D** — sidebar admin : Validation médecin, Réclamations, Comptes patients,
    Laboratoires, **Produits** (catalogue de compléments/dispositifs vendus via les labos
    partenaires — hors maquette figée, ajouté par validation explicite le 2026-11-30).
- En cas de doute sur une couleur/espacement/texte, relire le fichier HTML avant de deviner.
- Le 2026-12-02, 7 maquettes corrigées (glycémie visiteur/patient, accueil patient,
  authentification, inscription patient/médecin, rendez-vous) ont été fournies hors Figma et
  intégrées à `docs/DiyLink-figma.html` par validation explicite ; les passages de la maquette
  qui les contredisaient (ancienne sidebar patient compacte, inscription à justificatif pour le
  médecin) ont été corrigés en conséquence plutôt que conservés.
- **Entête de sidebar unifiée** (validation du 2026-12-02) : les 4 styles (A/B/C/D) suivent la
  même structure d'entête — logo + libellé de rôle personnalisé (`Bienvenue` visiteur,
  `Espace patient`, `Espace médecin biologiste`, `Administration DiyLink`) juste au-dessus
  d'un `<hr>`, puis la nav. Style D a été aligné sur ce modèle (le libellé de rôle, auparavant
  en bas de sidebar, est remonté en haut avec le `hr`).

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
médicales, labId, referringDoctorId, patientCode `P-xxxx` — `labId` n'est plus demandé à
l'inscription, il est renseigné lors de la première prise de RDV) · `DoctorProfile` (labId,
analyserName *facultatif*, validationStatus pending/validated/rejected — depuis le
2026-12-02, plus de `licenceNumber`/justificatif à l'inscription : le médecin déclare
directement son laboratoire, et l'admin valide manuellement hors plateforme) · `Lab` (nom, ville,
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
  (`validationStatus = validated`) ; tant que `pending`/`rejected`, accès bloqué. Depuis le
  2026-12-02, l'inscription médecin ne demande plus de justificatif ni de numéro de licence :
  le médecin choisit son laboratoire (+ nom d'analyseur facultatif) et l'admin valide sur cette
  base, en vérifiant manuellement l'affiliation hors plateforme si besoin.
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
