# Journal de rêves

Application mobile (Expo / React Native) pour noter ses rêves : récit, date, type, tonalité, clarté, personnages et tags. On peut les retrouver (recherche par mots-clés et filtres), les modifier et les supprimer. Les données restent sur le téléphone, dans une base SQLite locale, sans serveur.

Projet individuel évalué — cours « Développement Environnement Mobile », EPSI Bordeaux B2 (2026/2027).

**Sommaire** : [1. Lancement](#1-lancement) · [2. Structure et architecture](#2-structure-et-architecture) · [3. Choix de conception et fonctionnalités](#3-choix-de-conception-et-fonctionnalités) · [4. Captures d'écran](#4-captures-décran)

## 1. Lancement

**Prérequis**

- Node.js en version LTS (22.13 ou plus, 24.3 ou plus, ou 26 et plus) et npm ;
- l'application **Expo Go** sur un téléphone (iOS ou Android), sur le même réseau que l'ordinateur ;
- un compte Expo (`npx expo login`) : indispensable pour Expo Go sur un iPhone physique.

**Installation et démarrage**

```bash
git clone https://github.com/YannPPV/journal-reves.git
cd journal-reves
npm install        # installe les dépendances
npx expo start     # lance le serveur de développement
```

Scanner le QR code avec Expo Go (Android) ou avec l'appareil photo (iOS). Aucun *development build* n'est nécessaire : toutes les bibliothèques utilisées fonctionnent dans Expo Go. Dans le terminal Expo, `a` ouvre l'émulateur Android, `w` la version web (simple aide : le comportement de référence est celui du téléphone) et `r` recharge l'application.

**Vérifications de qualité** (sans erreur à la date du rendu)

```bash
npx tsc --noEmit   # vérification des types TypeScript
npx expo lint      # analyse du code
```

**Note** : les rêves du TD (ancien stockage `kv-store`) ne sont pas repris dans la base SQLite. Le journal repart vide au premier lancement.

## 2. Structure et architecture

### Organisation des dossiers

```
src/
├── app/                      # Routes (Expo Router : un fichier = un écran)
│   ├── _layout.tsx           # Layout racine : SQLiteProvider (ouvre et migre la base), pile de navigation, thème
│   ├── dream/[id].tsx        # Écran de modification et de suppression d'un rêve (route dynamique)
│   └── (tabs)/
│       ├── _layout.tsx       # Onglets natifs (Accueil, Nouveau rêve, Journal)
│       ├── index.tsx         # Onglet « Accueil » : compteurs et dernier rêve
│       ├── new.tsx           # Onglet « Nouveau rêve » : formulaire de création
│       └── journal.tsx       # Onglet « Journal » : recherche, filtres et liste
├── components/               # Composants réutilisables
│   ├── DreamForm.tsx         # Formulaire de rêve (création ET modification)
│   ├── DreamList.tsx         # Liste en frise (FlatList, tirer pour rafraîchir)
│   ├── DreamCard.tsx         # Carte d'un rêve, utilisée par le Journal et l'Accueil
│   ├── DreamFilters.tsx      # Recherche et filtres du Journal (type, tonalité, tag)
│   ├── DateField.tsx / .web.tsx  # Sélecteur de date (natif / web)
│   ├── ConfirmModal.tsx      # Boîte de confirmation de suppression (Modal)
│   ├── BackHeader.tsx        # En-tête avec flèche de retour (écran Modifier)
│   ├── ScreenTitle.tsx       # Titre d'écran d'onglet
│   └── Screen.tsx            # Conteneur commun des écrans
├── data/
│   ├── database.ts           # Schéma SQLite et migrations (PRAGMA user_version)
│   └── dream-repository.ts   # Toutes les requêtes SQL
├── types/dream.ts            # Modèle de données (Dream, DreamInput, Tag, types et tonalités)
├── lib/text.ts               # Normalisation des textes (tags, recherche) et mise en forme des dates
├── constants/theme.ts        # Palette clair / sombre
└── hooks/                    # Thème (use-theme, use-color-scheme)
```

### Architecture en trois couches

```
Écrans (src/app) ──► Composants (src/components) ──► Repository (src/data/dream-repository.ts) ──► SQLite (database.ts)
```

- **Écrans** : ils gèrent la navigation et l'état (chargement, filtres, rêve affiché). Ils récupèrent la base avec `useSQLiteContext()`, fournie par le `SQLiteProvider` de `_layout.tsx`, et la passent en premier paramètre aux fonctions du repository (`createDream(db, input)`, `searchDreams(db, filters)`).
- **Composants** : ils affichent et ne connaissent ni la base ni la navigation. `DreamForm` reçoit une valeur initiale (`initialValue`) et un libellé de bouton (`submitLabel`) : le même formulaire sert à créer et à modifier un rêve. `DreamList` reçoit `onPressDream` : la liste ne sait pas où elle navigue.
- **Repository** : c'est le **seul endroit où il y a du SQL**. Les requêtes sont toutes paramétrées (`?`, aucune concaténation de valeurs) et les écritures sur plusieurs tables sont dans `withTransactionAsync`. Les écrans et les composants n'écrivent jamais de SQL.

Fonctions du repository :

| Fonction | Rôle |
|---|---|
| `searchDreams(db, filters)` | Recherche avec mots-clés et filtres (type, tonalité, tag), du plus récent au plus ancien |
| `getDream(db, id)` | Lit un rêve avec ses tags |
| `createDream(db, input)` | Crée un rêve et ses tags (transaction) |
| `updateDream(db, id, input)` | Modifie un rêve et ses tags (transaction) |
| `deleteDream(db, id)` | Supprime un rêve (les liens de tags partent par cascade) |
| `listTags(db)` | Tags utilisés par au moins un rêve, triés par libellé |
| `countDreams(db)` / `getLatestDream(db)` | Chiffres et dernier rêve de l'Accueil |
| `dreamToInput(dream)` | Convertit un `Dream` en `DreamInput` pour pré-remplir le formulaire |

### Schéma de la base (version 1, `src/data/database.ts`)

Trois tables, dans le fichier `journal.db` stocké dans le dossier privé de l'application.

```
┌──────────────────────────┐        ┌─────────────────────────────┐        ┌──────────────────────────┐
│ dreams                   │        │ dream_tags                  │        │ tags                     │
├──────────────────────────┤        ├─────────────────────────────┤        ├──────────────────────────┤
│ id          TEXT  PK     │◄───────│ dream_id  TEXT  FK, PK      │        │ id         TEXT  PK      │
│ text        TEXT         │ CASCADE│ tag_id    TEXT  FK, PK      │───────►│ label      TEXT          │
│ dream_date  TEXT         │        └─────────────────────────────┘        │ normalized TEXT  UNIQUE  │
│ type        TEXT         │          clé primaire (dream_id, tag_id)      └──────────────────────────┘
│ tone        TEXT         │
│ clarity     INTEGER      │
│ characters  TEXT (JSON)  │
│ search_text TEXT         │
│ created_at  TEXT         │
│ updated_at  TEXT         │
└──────────────────────────┘
  index idx_dreams_date sur dream_date
```

- **`dreams`** : un rêve par ligne. `characters` est un tableau JSON (`["Ma sœur","Un chat"]`). `search_text` réunit récit, personnages et tags en minuscules et sans accents : c'est la colonne interrogée par la recherche.
- **`tags`** : un tag par ligne. `normalized` est **UNIQUE** : « Vol », « VOL » et « #vol » donnent « vol », donc un seul tag, garanti par la base elle-même.
- **`dream_tags`** : table de liaison (relation plusieurs à plusieurs, un rêve a plusieurs tags et un tag sert à plusieurs rêves). `dream_id` référence `dreams(id)` avec **`ON DELETE CASCADE`** : supprimer un rêve supprime ses liaisons.
- **Migrations** : `PRAGMA user_version` mémorise la version du schéma installée, et seules les étapes manquantes sont exécutées. `PRAGMA foreign_keys = ON` est activé au démarrage, sinon la cascade ne fonctionnerait pas.

## 3. Choix de conception et fonctionnalités

### Fonctionnalités obligatoires

**1. Stockage dans une base SQLite.** Les écrans « Nouveau rêve » et « Journal » sont branchés sur `createDream` et `searchDreams`. Les rêves restent après la fermeture complète de l'application, et deux rêves qui partagent un tag écrit différemment (« Vol », « VOL ») partagent le même tag en base. L'ancien stockage `kv-store` (`src/storage/dream-storage.ts`) est supprimé.

**2. Modification et suppression.** Un toucher sur un rêve du Journal ouvre `/dream/<id>` (`router.push`). L'écran lit l'identifiant avec `useLocalSearchParams()`, charge le rêve (trois états : chargement, introuvable, formulaire), pré-remplit `DreamForm` avec `dreamToInput`, enregistre avec `updateDream` puis revient au Journal avec `router.back()`. Le Journal se recharge tout seul grâce à son `useFocusEffect`. La suppression demande une confirmation dans l'écran (voir ci-dessous) avant d'appeler `deleteDream`.

**3. Recherche et filtres.** `searchDreams` construit sa requête dynamiquement : chaque filtre actif ajoute une condition à la liste `where` et sa valeur à la liste `params`, les conditions étant reliées par `AND`. Recherche et filtres se combinent donc en une seule requête. La recherche cherche chaque mot saisi dans `search_text` (récit, personnages, tags), sans tenir compte des accents ni de la casse : « lycee » trouve « lycée ». Le Journal affiche trois `Picker` (type, tonalité, tag), chacun avec une option « Tous » qui le désactive.

### Choix techniques

| Choix | Justification |
|---|---|
| **Repository unique** pour tout le SQL | Les écrans ne dépendent pas de la forme de la base. |
| **Requêtes paramétrées** (`?`) | Elles protègent contre les injections SQL : les valeurs ne sont jamais collées dans la requête. |
| **Transactions** (`withTransactionAsync`) pour `createDream` et `updateDream` | Un rêve n'est jamais enregistré sans ses tags : soit tout passe, soit rien. |
| **`deleteDream` sans transaction explicite** | Un seul `DELETE` est déjà atomique, et la cascade nettoie `dream_tags` dans la même instruction. |
| **Filtre par tag en sous-requête** `IN (SELECT …)` | Le rêve garde tous ses tags dans le résultat : un `JOIN` filtrerait aussi les tags affichés. |
| **Tags chargés dans un `useFocusEffect` séparé** | Les tags ne dépendent pas des filtres : ils ne sont rechargés qu'au retour sur l'onglet, pas à chaque frappe. |
| **Retour automatique à « Tous »** si le tag filtré disparaît | Sinon le Journal resterait vide sans explication quand le dernier rêve de ce tag est supprimé. |
| **Constante `ALL`** pour l'option « Tous » | Un `Picker` renvoie toujours une valeur : `ALL` est converti en `undefined` (filtre absent) avant la recherche. |
| **Suppression avec `ConfirmModal`** (basé sur `Modal`) | `Alert.alert` ne fait rien sur le web. Un `Modal` fonctionne sur Android, iOS et web, et le bouton retour d'Android l'annule. |
| **`router.back()`** après enregistrement ou suppression | La navigation reste naturelle, sans empiler un écran de plus ; `router.push` vers le Journal ajouterait une entrée à l'historique. |
| **Tags normalisés** (`normalizeLabel`) | « Vol », « VOL » et « #vol » désignent le même tag. |
| **Thème clair et sombre** | La palette suit le réglage du téléphone (`src/constants/theme.ts`). |

L'historique complet des choix, avec les alternatives écartées, est dans [`docs/CHOIX_TECHNIQUES.md`](docs/CHOIX_TECHNIQUES.md).

**Ce qui vient du sujet et ce qui est de moi.** Le schéma, les migrations et la structure du repository étaient fournis par l'enseignant : je les ai branchés sur les écrans et je sais les expliquer, mais ce ne sont pas mes choix de conception. J'ai écrit `updateDream`, `deleteDream`, `dreamToInput`, `listTags`, les filtres de `searchDreams`, l'écran de modification, la confirmation de suppression, le Journal avec ses filtres et l'interface.

### Bonus

**Interface et ergonomie** (refonte graphique d'après une maquette) :

- palette bleu nuit / turquoise en clair et en sombre, appliquée aussi à la barre d'onglets et au thème de navigation ;
- **onglet Accueil** : nombre de rêves, nombre de rêves lucides (`countDreams`, un seul `COUNT(*)` avec `SUM`) et dernier rêve (`getLatestDream`), avec un état vide au premier lancement ;
- **Journal en frise** : date à gauche (affichée une seule fois pour les rêves du même jour), carte à droite avec type, tonalité, clarté en cinq points, début du récit et tags ;
- recherche en pilule et trois filtres de même largeur ;
- formulaire en champs « cartes », écran Modifier avec en-tête de retour (`BackHeader`), boîte de suppression restylée.

Contraintes respectées : police système conservée et aucune dépendance de plus. Les sélecteurs, le curseur et le bouton du formulaire restent des composants d'Expo UI (mis en forme par leur seul `style`) ; les trois champs texte (récit, personnages, tags) sont des `TextInput` React Native dans un `KeyboardAvoidingView`, pour que le clavier ne cache pas les champs du bas.

Aucun autre bonus (statistiques, rappels, export, API publique, évolution du modèle) n'est réalisé : la base reste en version 1.

### Difficultés rencontrées

- **Boîte de confirmation qui se ferme quand on clique dessus** (suppression) : le voile sombre ferme la boîte au clic, et la carte est à l'intérieur. Mon premier essai, sans `onPress` sur la carte, ne fonctionnait pas, et je ne comprenais pas pourquoi. J'ai compris que le toucher remonte au parent cliquable : la carte doit elle aussi être un `Pressable` (avec un `onPress` vide) pour garder le clic pour elle.
- **Filtres décalés sur la gauche** : le `paddingHorizontal` posé directement sur un `Host` d'Expo UI n'est pas respecté, et le premier filtre débordait de l'écran. Des largeurs en pourcentage ne garantissaient ni l'égalité ni le centrage des trois filtres. Solution : un `Host` par colonne, chacun en `flex: 1` dans une `View` React Native, qui porte les marges.
- **Formulaire difficile à mettre en forme** : `Picker`, `Slider` et `Button` d'Expo UI n'acceptent presque aucun style. J'ai essayé de reconstruire tout le formulaire en React Native pur pour coller à la maquette, puis j'ai abandonné : trop de fichiers pour un projet à expliquer. Je me suis limité à ce que le style permet (les champs texte ont ensuite été passés en React Native, voir ci-dessous).
- **Champs du formulaire cachés par le clavier, puis qui chevauchent la date en défilant** : avec le clavier ouvert, les champs du bas (Personnages, Tags) étaient recouverts ; j'ai entouré le `ScrollView` d'un `KeyboardAvoidingView`. En défilant ensuite, le champ Récit (un `Host` natif d'Expo UI) restait collé à l'écran et passait sur la date au lieu de défiler avec la page. Fixer la hauteur du `Host` n'a rien changé. Chaque `Host` est une vue native placée dans un `ScrollView` React Native, et leurs positions ne restent pas toujours synchronisées. Solution choisie : Récit, Personnages et Tags utilisent le `TextInput` de React Native (état en `useState`), et Expo UI reste pour `Picker`, `Slider` et `Button`.
- **Onglet Accueil impossible en `index.tsx` pour « Nouveau rêve »** : Expo Router ouvre toujours la route `index` en premier. « Nouveau rêve » est donc passé dans `new.tsx`, et l'Accueil est devenu `index.tsx`.

## 4. Captures d'écran

Les captures sont dans [`docs/captures/`](docs/captures/). Chacune existe en mode clair et en mode sombre.

| Écran | Mode clair | Mode sombre |
|---|---|---|
| Accueil | <img src="docs/captures/accueil-clair.png" alt="Accueil, mode clair" width="240"> | <img src="docs/captures/accueil-sombre.png" alt="Accueil, mode sombre" width="240"> |
| Formulaire « Nouveau rêve » | <img src="docs/captures/formulaire-clair.png" alt="Formulaire « Nouveau rêve », mode clair" width="240"> | <img src="docs/captures/formulaire-sombre.png" alt="Formulaire « Nouveau rêve », mode sombre" width="240"> |
| Journal (liste) | <img src="docs/captures/journal-clair.png" alt="Journal (liste), mode clair" width="240"> | <img src="docs/captures/journal-sombre.png" alt="Journal (liste), mode sombre" width="240"> |
| Recherche et filtres | <img src="docs/captures/filtres-clair.png" alt="Recherche et filtres, mode clair" width="240"> | <img src="docs/captures/filtres-sombre.png" alt="Recherche et filtres, mode sombre" width="240"> |
| Modification d'un rêve | <img src="docs/captures/modification-clair.png" alt="Modification d'un rêve, mode clair" width="240"> | <img src="docs/captures/modification-sombre.png" alt="Modification d'un rêve, mode sombre" width="240"> |
| Confirmation de suppression | <img src="docs/captures/suppression-clair.png" alt="Confirmation de suppression, mode clair" width="240"> | <img src="docs/captures/suppression-sombre.png" alt="Confirmation de suppression, mode sombre" width="240"> |
