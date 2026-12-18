# Journal de rêves

Application mobile (Expo / React Native) pour noter ses rêves : récit, date, type, tonalité, clarté, personnages et tags. Les données restent sur le téléphone, sans serveur.

Projet individuel évalué — cours « Développement Environnement Mobile », EPSI Bordeaux B2 (2026/2027).

> **Avancement** : voir la section [État d'avancement](#état-davancement). Ce README est mis à jour à chaque étape fonctionnelle du projet.

## 1. Lancement

**Prérequis** : Node.js (LTS), npm, l'application **Expo Go** sur un téléphone (iOS ou Android) sur le même réseau que l'ordinateur.

```bash
npm install        # installe les dépendances
npx expo start     # lance le serveur de développement
```

Scanner le QR code avec Expo Go (Android) ou l'appareil photo (iOS). Aucun development build n'est nécessaire : toutes les bibliothèques fonctionnent dans Expo Go.

Vérifications de qualité :

```bash
npx tsc --noEmit   # types
npx expo lint      # lint
```

## 2. Structure et architecture

```
src/
├── app/                      # Routes (Expo Router : un fichier = un écran)
│   ├── _layout.tsx           # Layout racine
│   ├── dream/[id].tsx        # Écran de modification et de suppression d'un rêve
│   └── (tabs)/
│       ├── _layout.tsx       # Onglets natifs
│       ├── index.tsx         # Onglet « Accueil » (appel à noter un rêve, compteurs, dernier rêve)
│       ├── new.tsx           # Onglet « Nouveau rêve »
│       └── journal.tsx       # Onglet « Journal » (liste)
├── components/               # Composants réutilisables
│   ├── DreamForm.tsx         # Formulaire de rêve
│   ├── DreamList.tsx         # Liste en frise (FlatList, pull-to-refresh)
│   ├── DreamCard.tsx         # Carte d'un rêve (date + carte), utilisée par le Journal et l'Accueil
│   ├── DreamFilters.tsx      # Recherche et filtres du Journal (type, tonalité, tag)
│   ├── DateField.tsx / .web.tsx  # Sélecteur de date (natif / web)
│   ├── ScreenTitle.tsx       # Titre d'écran d'onglet (style de la maquette)
│   ├── BackHeader.tsx        # En-tête avec flèche de retour (écran Modifier)
│   ├── ConfirmModal.tsx      # Boîte de confirmation (Modal), utilisée pour la suppression
│   └── Screen.tsx            # Conteneur d'écran
├── data/
│   ├── database.ts           # Schéma SQLite et migrations (PRAGMA user_version)
│   └── dream-repository.ts   # Toutes les requêtes SQL (création, lecture, recherche avec filtres, tags…)
├── types/dream.ts            # Modèle de données (Dream, DreamInput…)
├── lib/text.ts               # Utilitaires texte et dates
├── constants/theme.ts        # Couleurs clair / sombre (palette de la maquette)
└── hooks/                    # Thème (use-theme, use-color-scheme)
```

**Architecture** : `src/data/database.ts` (schéma et migrations SQLite) et `src/data/dream-repository.ts` (toutes les requêtes SQL). Les écrans n'appellent que des fonctions du repository et n'écrivent jamais de SQL. Ils récupèrent la base avec `useSQLiteContext()`, fournie par le `SQLiteProvider` de `src/app/_layout.tsx`, puis la passent en premier paramètre (`createDream(db, input)`, `searchDreams(db)`).

**Schéma de la base** (cible) : trois tables — `dreams` (un rêve par ligne), `tags` (un tag par ligne, libellé normalisé unique) et `dream_tags` (liaison many-to-many, suppression en cascade). *Schéma détaillé à ajouter une fois `database.ts` intégré.*

## 3. Choix de conception et fonctionnalités

- **Expo Router** et onglets natifs pour la navigation.
- **Tags normalisés** : « Vol », « VOL » et « #vol » désignent le même tag.
- **Thème clair et sombre** suivant le réglage du téléphone.
- **Composants réutilisés** : un même `DreamForm` pour créer et modifier un rêve.
- **Base SQLite (imposée par le sujet)** : le schéma, les migrations et le repository sont fournis par l'enseignant. J'ai branché les écrans dessus et je les ai expliqués, mais ce ne sont pas mes choix de conception.
- **Modification** : l'écran `dream/[id]` charge le rêve (états `loading`, introuvable, formulaire), pré-remplit `DreamForm` avec `dreamToInput`, enregistre avec `updateDream` (transaction : rêve puis tags) et revient au Journal avec `router.back()`.
- **Suppression avec confirmation dans un `Modal`** (`ConfirmModal`) : `Alert.alert` ne fait rien sur le web, alors qu'un `Modal` fonctionne partout et ressemble à une vraie boîte de dialogue. `deleteDream` est un seul `DELETE` : la cascade de la base nettoie `dream_tags`, sans transaction explicite. Retour au Journal avec `router.back()`, qui se recharge via `useFocusEffect`.
- **Recherche et filtres dans le repository** : chaque filtre actif ajoute une condition à la requête de `searchDreams` (valeurs en `?`, conditions reliées par `AND`), donc recherche et filtres se combinent. Le filtre par tag utilise une sous-requête `IN (SELECT …)` pour que le rêve garde tous ses tags. `listTags` ne propose que des tags utilisés. Le Journal garde les filtres dans un état et relance la recherche quand ils changent ; les tags sont chargés dans un `useFocusEffect` séparé, et si le tag filtré disparaît (dernier rêve supprimé), le filtre revient à « Tous ». L'option « Tous » des `Picker` est la constante `ALL`, convertie en `undefined`.
- **Refonte graphique** : palette bleu nuit / turquoise issue de la maquette (`src/constants/theme.ts`), police système conservée. Les composants natifs d'Expo UI (formulaire, filtres) ne sont mis en forme que par leur `style` et par `seedColor`, sans nouveau composant. Journal en frise : date à gauche, une seule fois pour les rêves du même jour. Détails et alternatives écartées dans `docs/CHOIX_TECHNIQUES.md`.
- *Autres choix de conception : à compléter (voir `docs/CHOIX_TECHNIQUES.md`, section « Mes choix »).*

### État d'avancement

| Fonctionnalité | Statut |
|---|---|
| Saisie d'un rêve (formulaire) et liste dans le Journal | ✅ Fait |
| Stockage dans une base SQLite | ✅ Fait : écrans branchés sur le repository ; rêves conservés après fermeture de l'app ; « Vol » et « VOL » donnent un seul tag (testé sur téléphone avec Expo Go) |
| Modification et suppression d'un rêve | ✅ Fait : `updateDream`, `deleteDream` et `dreamToInput` dans le repository, écran `dream/[id]` branché depuis le Journal, suppression avec confirmation (`ConfirmModal`) ; modification et suppression testées sur téléphone avec Expo Go (2026-12-18) |
| Recherche et filtres (type, tonalité, tag) | ✅ Fait : `searchDreams` avec une condition par filtre, `listTags`, `DreamFilters` (recherche + trois `Picker` avec « Tous ») branché dans le Journal ; testé sur téléphone avec Expo Go (2026-12-18) |
| Refonte graphique (d'après une maquette) | 🔄 **Écrite, pas encore vérifiée en entier sur téléphone** : palette clair/sombre, onglet Accueil (`countDreams`, `getLatestDream`, `DreamCard`), Journal (recherche en pilule, filtres sur trois colonnes égales, cartes en frise, rêves du même jour regroupés), formulaire, écran Modifier (en-tête `BackHeader`, bouton Supprimer dans le défilement), boîte de suppression, barre d'onglets et thème de navigation aux couleurs de l'app ; `tsc` et lint sans erreur. Reste : test clair/sombre sur téléphone et captures |
| Bonus | ⏳ À choisir |

### Difficultés rencontrées

- **Boîte de confirmation qui se ferme quand on clique dessus** (suppression) : le voile sombre ferme la boîte au clic, et la carte est à l'intérieur. Mon premier essai sans `onPress` sur la carte ne fonctionnait pas, et je ne comprenais pas pourquoi. J'ai compris que le toucher remonte au parent cliquable : la carte doit elle aussi être un `Pressable` (avec un `onPress` vide) pour garder le clic pour elle.
- **Champs du formulaire cachés par le clavier, puis qui chevauchent la date en défilant** : avec le clavier ouvert, les champs du bas (Personnages, Tags) étaient recouverts ; j'ai entouré le `ScrollView` d'un `KeyboardAvoidingView`. En défilant ensuite, le champ Récit (un `Host` natif d'Expo UI) restait collé à l'écran et passait sur la date au lieu de défiler avec la page. Fixer la hauteur du `Host` n'a rien changé. Chaque `Host` est une vue native placée dans un `ScrollView` React Native, et leurs positions ne restent pas toujours synchronisées. Solution choisie : Récit, Personnages et Tags utilisent le `TextInput` de React Native (état en `useState`), et Expo UI reste pour `Picker`, `Slider` et `Button`.

*À compléter au fil du projet.*

## 4. Captures d'écran

Les captures sont dans `docs/captures/` (formulaire, Journal, filtres, modification, suppression, bonus, modes clair et sombre). *À ajouter au fur et à mesure.*
