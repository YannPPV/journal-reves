# AGENTS.md — Instructions pour les agents (Claude Code)

Ceci est une application mobile Expo / React Native. Privilégie les approches mobile-first, la performance et la compatibilité multiplateforme.

## Expo a changé — ne te fie pas à tes connaissances d'entraînement

Expo publie des changements cassants à chaque version du SDK. Les API dont tu te souviens ont probablement été renommées, déplacées ou supprimées. Avant d'écrire du code qui touche une API Expo, EAS ou React Native :

1. Lis la version majeure du paquet `expo` dans `package.json`.
2. Consulte la documentation versionnée correspondante : `https://docs.expo.dev/versions/v<major>.0.0/`
3. Pour le reste, consulte https://docs.expo.dev/llms.txt — un index de toute la documentation Expo, avec des corrections des erreurs fréquentes des LLM. Suis ses liens vers la page voulue ; ne réponds jamais de mémoire.

## Commandes

Utilise `bunx` à la place de `npx` si le projet utilise bun (présence de `bun.lock`).

```bash
npx expo install <paquet>   # TOUJOURS à la place de npm/yarn/pnpm/bun add — résout les versions compatibles avec le SDK
npx expo start              # lance le serveur de développement
npx expo lint               # lint
npx tsc --noEmit            # vérification des types
npx expo-doctor             # diagnostic des dépendances et de la configuration
npx expo install --fix      # corrige les versions de paquets incompatibles
```

Lance le lint et la vérification des types avant de déclarer une tâche terminée.

## Navigation et routage

- Utilise **Expo Router** pour toute la navigation. Les routes sont dans `src/app/` — chaque fichier est un écran, les fichiers `_layout.tsx` définissent les navigateurs. Garde le code hors routes (composants, hooks, utilitaires) en dehors de `src/app/`.
- Importe `Link`, `router` et `useLocalSearchParams` depuis `expo-router`.
- Doc : https://docs.expo.dev/router/introduction.md

## Build avec EAS

EAS sert à compiler, signer et soumettre l'app dans le cloud (`eas build`, `eas submit`) et à publier des mises à jour à distance (`eas update`), sans Xcode ni Android Studio en local. Lance EAS CLI avec `bunx eas-cli <commande>` dans un projet Bun, sinon `npx eas-cli@latest <commande>`, à la place de `eas` seul dans les exemples de la doc.
Doc : https://docs.expo.dev/eas/index.md

## Règles

- Si les dossiers `ios/` et `android/` n'existent pas, ils sont générés (Continuous Native Generation). Ne les crée ni ne les modifie jamais à la main — configure le natif dans `app.json` et les config plugins.
- Expo Go n'inclut que ses modules natifs fournis. Après l'ajout d'une bibliothèque avec du code natif, l'app nécessite un development build : `npx expo run:ios|android` en local, ou `eas build --profile development`. (Pour ce projet évalué : Expo Go uniquement, donc pas de bibliothèque qui l'exige.)
- Préfère les modules Expo recommandés aux bibliothèques tierces, et consulte les skills disponibles avant d'ajouter une dépendance. Doc : https://docs.expo.dev/versions/latest/index.md

## Projet : Journal de rêves (projet évalué)

Application mobile de journal de rêves, projet **individuel noté /20** du cours « Développement Environnement Mobile » (EPSI Bordeaux B2, enseignant Julien Couraud). Données locales sur le téléphone, sans serveur. Le projet prolonge le TD : passage de `kv-store` à une base **SQLite relationnelle**, avec modification, suppression, recherche et filtres.

**Avant toute tâche, lis [docs/EVALUATION.md](docs/EVALUATION.md) (consignes, barème, checklist) et [docs/CURRENTS.md](docs/CURRENTS.md) (état, reprise).** Rappelle proactivement à Yann toute consigne oubliée ou non respectée, et passe la checklist de la section 10 d'EVALUATION.md avant chaque rendu ou fin de session.

- Stack : Expo SDK 58, React Native 0.88, React 19, Expo Router (`src/app/`), TypeScript, `expo-sqlite`, `expo-crypto`, React Compiler et typed routes activés.
- Langue : interface et commentaires en français. Alias d'import : `@/` = `src/`.
- Doit fonctionner dans **Expo Go** (pas de development build) : toute lib via `npx expo install` + vérification de compatibilité Expo Go.

### Règles imposées par l'évaluation (résumé)
- Aucun SQL dans les écrans/composants : tout passe par `src/data/dream-repository.ts`.
- Requêtes toujours paramétrées (`?`), jamais de concaténation. Écritures multi-tables dans `withTransactionAsync`.
- Suppression avec confirmation dans l'écran (pas `Alert.alert` seul : sans effet sur le web).
- `npx tsc --noEmit` et `npx expo lint` sans erreur avant chaque commit significatif ; commits fréquents et explicites.
- Code typé et commenté (rôle de chaque fichier et fonction) ; clair et sombre lisibles.
- Projet noté sur la compréhension : expliquer, ne pas livrer de code opaque.
- Éliminatoire : l'app doit démarrer après `npm install` + `npx expo start`.
- Rendu : dépôt Git + README (rapport) + captures dans `docs/captures/`, envoi par e-mail (détails dans EVALUATION.md).

### Méthode de travail (apprentissage)
Yann doit comprendre ce qui est fait : le guider et l'aider, pas faire à sa place.
1. Expliquer l'étape avant de coder.
2. Laisser Yann proposer son approche.
3. Coder par petits morceaux et les expliquer. Yann peut aussi écrire lui-même (répartition à ajuster avec lui).
   **Choix techniques : c'est Yann qui décide.** Quand il y a un choix à faire (approche, bibliothèque, structure, comportement), présenter les options avec leurs avantages et inconvénients, donner une recommandation si utile, puis attendre sa décision avant de coder. Ne jamais trancher à sa place.
4. Noter chaque nouveau choix technique dans [docs/CHOIX_TECHNIQUES.md](docs/CHOIX_TECHNIQUES.md) (date, décision, raison, alternatives, fichiers).

### Structure
Actuelle :
- `src/app/` : routes. `_layout.tsx` racine ; `(tabs)/index.tsx` (accueil), `(tabs)/new.tsx` (nouveau rêve), `(tabs)/journal.tsx` (liste).
- `src/components/` : `DreamForm`, `DreamList`, `DreamCard` (carte d'un rêve), `DreamFilters`, `DateField` (+ `.web.tsx`), `Screen`, `ScreenTitle` (titre d'écran), `BackHeader` (en-tête avec retour), `ConfirmModal` (confirmation de suppression).
- `src/data/` : `database.ts` (schéma, migrations) et `dream-repository.ts` (tout le SQL). L'ancien `src/storage/dream-storage.ts` (kv-store) est supprimé.
- `src/types/dream.ts` : modèle `Dream`, `DreamInput`. `src/lib/text.ts` : texte et dates. `src/constants/theme.ts`, `src/hooks/` : thème.

### Documentation (dossier `docs/`) — à lire pour te repérer
- [docs/EVALUATION.md](docs/EVALUATION.md) : consignes complètes du projet évalué (cahier des charges, bonus, livrables, barème, règles de travail, **checklist de suivi**). Référence de ce qu'il faut livrer ; cocher la checklist au fil de l'avancement.
- [docs/CHOIX_TECHNIQUES.md](docs/CHOIX_TECHNIQUES.md) : tous les choix techniques et leurs raisons.
- [docs/CURRENTS.md](docs/CURRENTS.md) : état courant : fait, en cours, à faire, comment reprendre. À lire en début de session, à mettre à jour en fin de session.
- `AGENTS.md` (ce fichier, à la racine car les outils le chargent automatiquement) : règles et infos générales.
- `docs/captures/` : captures d'écran intégrées au README (rendu).
- [docs/MAQUETTE_CLAUDE_DESIGN.md](docs/MAQUETTE_CLAUDE_DESIGN.md) : brief détaillé (écrans, données, style, contraintes) à fournir à Claude Design pour générer la maquette de l'app.
- [README.md](README.md) (racine) : le rapport noté ; mis à jour automatiquement à chaque étape fonctionnelle (voir règle ci-dessous).

Règle : tout nouveau fichier `.md` de documentation va dans `docs/` et doit être décrit ici.

### Mise à jour automatique du README
Le `README.md` à la racine est le **rapport noté** (2 pts). Mets-le à jour **automatiquement, sans qu'on te le demande**, après chaque modification qui aboutit à un résultat fonctionnel ou à une étape du projet (fonctionnalité branchée, fichier fourni intégré, bonus terminé…). Respecte les consignes de `docs/EVALUATION.md` (section 2) : 
1. **Lancement** (prérequis, commandes) ; 2. **Structure et architecture** (dossiers, rôle de chaque partie, schéma de la base) ; 3. **Choix de conception et fonctionnalités** (obligatoires, bonus, justifications, difficultés) ; 4. **Captures** dans `docs/captures/`, intégrées au README (formulaire, Journal, filtres, modification, suppression, chaque bonus, clair et sombre).
Tiens à jour le tableau « État d'avancement ». N'invente rien : ne marque « fait » que ce qui fonctionne et a été vérifié. Mets aussi à jour `docs/CURRENTS.md` et la checklist d'`EVALUATION.md` au même moment. Rédige en français.
