# CHOIX_TECHNIQUES.md — Journal des choix techniques

Tous les choix techniques du projet, au fur et à mesure. Sert de base à la partie « Choix de conception » du [README](../README.md).
Voir aussi : [EVALUATION.md](EVALUATION.md) (consignes) · [CURRENTS.md](CURRENTS.md) (état) · [AGENTS.md](../AGENTS.md) (règles).

## Choix imposés par le sujet ou fournis par l'enseignant

| Choix | À quoi ça sert | Alternative écartée | Fichiers |
|---|---|---|---|
| Expo SDK 58 + Expo Router, testé dans Expo Go | Une route par fichier, test direct sur le téléphone | Development build (hors cadre) | `src/app/` |
| Base SQLite à la place de `kv-store` | Données reliées entre elles, filtrables en SQL | Tout relire et filtrer en JavaScript | `src/data/database.ts` |
| Repository : tout le SQL au même endroit | Les écrans ne dépendent pas de la forme de la base | SQL écrit dans les écrans | `src/data/dream-repository.ts` |
| Requêtes paramétrées (`?`) | Empêche l'injection SQL | Concaténer les valeurs dans la requête | `dream-repository.ts` |
| Transactions (`withTransactionAsync`) | Un rêve n'est jamais enregistré sans ses tags | Requêtes indépendantes | `dream-repository.ts` |
| Table de liaison `dream_tags` | Relation plusieurs à plusieurs entre rêves et tags | Liste de tags dans une colonne de `dreams` | `database.ts` |
| `tags.normalized` en `UNIQUE` | « Vol » et « VOL » donnent un seul tag, garanti par la base | Vérifier les doublons dans le code seulement | `database.ts` |
| `ON DELETE CASCADE` sur `dream_tags.dream_id` | Supprimer un rêve supprime ses liaisons | Les supprimer à la main | `database.ts` |
| Colonne `search_text` normalisée | Recherche sans accents ni casse | Normaliser chaque rêve à chaque recherche | `database.ts`, `dream-repository.ts` |
| Personnages stockés en JSON | Liste simple, sans table ni filtre dédiés | Une table `characters` | `database.ts` |
| Migrations avec `PRAGMA user_version` | Faire évoluer le schéma sans perdre les données | Recréer la base | `database.ts` |
| `DreamForm` réutilisé pour la modification (`initialValue`, `submitLabel`) et `onPressDream` dans `DreamList` | Un seul formulaire pour créer et modifier ; la liste reste indépendante de la navigation. Demandé par le sujet (section 7.2) | Un second formulaire dédié à la modification | `DreamForm.tsx`, `DreamList.tsx`, `src/app/dream/[id].tsx` |
| Écrans branchés avec `useSQLiteContext()`, `db` passé en premier paramètre au repository | Un hook ne s'appelle que dans un composant ; le repository reste de simples fonctions. Imposé par la signature des fonctions fournies (étape 1 : j'ai branché `index.tsx` et `journal.tsx`, supprimé `dream-storage.ts`) | Appeler le hook dans le repository (impossible) | `(tabs)/index.tsx`, `(tabs)/journal.tsx`, `_layout.tsx` |
| Filtres type / tonalité / tag dans `searchDreams` (une condition par filtre, reliées par `AND`) ; filtre par tag en sous-requête `IN (SELECT …)` ; `DreamFilters` affiché dans le Journal (étape 3) | Les filtres se combinent entre eux et avec la recherche en une seule requête paramétrée ; la sous-requête garde tous les tags du rêve dans le résultat (un `JOIN` filtrerait aussi les tags affichés) | Filtrer le tableau déjà chargé en JavaScript (`.filter()` sur le state) : écarté car le sujet demande les conditions dans `searchDreams` | `dream-repository.ts`, `DreamFilters.tsx`, `(tabs)/journal.tsx` |

## Mes choix

### 2026-12-16 — Méthode de travail avec l'IA
- **Décision :** l'agent explique l'étape, je propose mon approche, puis il code par petits morceaux commentés. J'écris parfois moi-même ; la répartition pourra changer.
- **Pourquoi :** le projet est noté sur la compréhension, et le délai est serré.
- **Alternatives écartées :** pour l'instant, écrire tout le code seul.
- **Fichiers concernés :** tout le projet.

### 2026-12-17 — `deleteDream` sans transaction explicite
- **Décision :** `deleteDream` fait un simple `db.runAsync('DELETE FROM dreams WHERE id = ?', id)`, sans `withTransactionAsync`.
- **Pourquoi :** un seul `DELETE` est une seule instruction, donc déjà atomique (SQLite l'enveloppe dans une transaction implicite). Le nettoyage de `dream_tags` est fait par `ON DELETE CASCADE` (avec `PRAGMA foreign_keys = ON`), dans la même instruction. Une transaction explicite ne sert que pour plusieurs instructions, comme dans `createDream` et `updateDream` (écriture du rêve puis de ses tags).
- **Alternatives écartées :** envelopper le `DELETE` dans `withTransactionAsync` pour être cohérent avec les deux autres fonctions (sans effet ici) ; supprimer les liens `dream_tags` à la main (inutile avec la cascade).
- **Fichiers concernés :** `src/data/dream-repository.ts`, `src/data/database.ts` (cascade).

### 2026-12-17 — État `loading` séparé de `dream` dans l'écran de modification
- **Décision :** l'écran `dream/[id].tsx` a deux états : `loading` (booléen, `true` au départ) et `dream` (`Dream | null`). Le rendu distingue trois cas : chargement, rêve introuvable, formulaire.
- **Pourquoi :** le code est plus lisible et plus compréhensible. Chaque état a un sens clair, alors qu'avec une seule variable `dream`, « pas encore chargé » et « introuvable » se confondent.
- **Alternatives écartées :** une seule variable à trois valeurs (`undefined` = pas chargé, `null` = introuvable, `Dream` = chargé) : moins de code, mais plus subtil à relire.
- **Fichiers concernés :** `src/app/dream/[id].tsx`.

### 2026-12-17 — `router.back()` après l'enregistrement d'une modification
- **Décision :** après `updateDream`, l'écran appelle `router.back()` pour revenir au Journal.
- **Pourquoi :** la navigation reste naturelle, sans empiler un écran de plus. Le Journal se recharge tout seul grâce à son `useFocusEffect`.
- **Alternatives écartées :** `router.push('/(tabs)/journal')` : il ajoute le Journal à l'historique, donc un « retour » ramènerait à l'écran de modification.
- **Fichiers concernés :** `src/app/dream/[id].tsx`.

### 2026-12-18 — Confirmation de suppression dans un `Modal`
- **Décision :** un clic sur « Supprimer ce rêve » n'efface rien : il ouvre une boîte de dialogue (composant `ConfirmModal`, basé sur le `Modal` de React Native) avec « Annuler » et « Supprimer ». Le composant est générique (titre, message, libellés en props) ; l'écran possède l'état `confirmOpen`.
- **Pourquoi :** le sujet interdit `Alert.alert` seul, car il ne fait rien sur le web. Un `Modal` marche sur Android, iOS et le web, et se superpose à l'écran en forçant à répondre : c'est ce que les utilisateurs connaissent dans une vraie application. Il suit le thème clair/sombre (`useTheme`) et le bouton retour d'Android annule (`onRequestClose`).
- **Alternatives écartées :** confirmation en ligne dans la page (moins de code mais rendu moins « application », et le changement peut passer inaperçu) ; `Alert.alert` avec repli `window.confirm` sur le web (deux chemins de code à maintenir, et déconseillé par le sujet).
- **Fichiers concernés :** `src/components/ConfirmModal.tsx`, `src/app/dream/[id].tsx`.

### 2026-12-18 — `router.back()` après la suppression
- **Décision :** après `deleteDream`, l'écran appelle `router.back()` pour revenir au Journal.
- **Pourquoi :** même raison que pour la modification : la navigation reste naturelle, sans empiler un écran, et le Journal se recharge tout seul grâce à son `useFocusEffect`, donc le rêve supprimé disparaît de la liste. Rester sur l'écran du rêve n'aurait pas de sens, puisqu'il n'existe plus.
- **Alternatives écartées :** `router.replace('/journal')` (explicite, mais modifie l'historique pour un résultat identique).
- **Fichiers concernés :** `src/app/dream/[id].tsx`.

### 2026-12-18 — Carte de la boîte de confirmation : `Pressable` avec `onPress` vide
- **Décision :** dans `ConfirmModal`, la carte est un `Pressable` avec `onPress={() => {}}`, à l'intérieur du voile sombre qui est lui aussi un `Pressable` (clic = annuler).
- **Pourquoi :** en React Native, un toucher sur un élément non « cliquable » remonte au parent cliquable. Sans ce `Pressable`, un clic sur la carte fermerait la boîte, car il serait compté comme un clic sur le voile (essayé : sans `onPress`, la carte ne réagit plus). Le `onPress` vide ne fait rien : il sert à ce que la carte capte le toucher.
- **Alternatives écartées :** voile et carte frères dans une `View` (voile en `StyleSheet.absoluteFill` derrière la carte, sans `onPress` vide) : plus explicite, mais je garde la version qui fonctionne déjà et que j'ai comprise.
- **Fichiers concernés :** `src/components/ConfirmModal.tsx`.

### 2026-12-18 — Tags chargés dans un `useFocusEffect` séparé
- **Décision :** dans le Journal, la liste des tags (`listTags`) est chargée dans son propre `useFocusEffect`, distinct de celui qui charge les rêves.
- **Pourquoi :** les tags ne dépendent pas des filtres. Ils ne sont donc rechargés qu'au retour sur l'onglet (un rêve a pu créer ou libérer un tag), et non à chaque frappe dans la recherche : moins de requêtes.
- **Alternatives écartées :** charger `listTags` dans le même `load` que `searchDreams` : plus simple (un seul effet), mais la requête serait relancée à chaque changement de filtre pour rien.
- **Fichiers concernés :** `src/app/(tabs)/journal.tsx`.

### 2026-12-18 — Tag « fantôme » : retour automatique à « Tous »
- **Décision :** quand les tags sont rechargés, si le `tagId` du filtre n'existe plus dans la liste (son dernier rêve a été supprimé), on le retire des filtres avec `setFilters((f) => …)`.
- **Pourquoi :** sinon le Journal resterait vide, sans explication, avec un `Picker` qui pointe vers un tag absent. La forme fonctionnelle de `setFilters` évite de mettre `filters` dans les dépendances de l'effet, ce qui le relancerait à chaque changement de filtre (et annulerait l'intérêt de l'effet séparé).
- **Alternatives écartées :** ne rien faire (zéro code, mais journal vide à rechoisir « Tous » à la main).
- **Fichiers concernés :** `src/app/(tabs)/journal.tsx`.

### 2026-12-18 — Constante `ALL` pour l'option « Tous » des `Picker`
- **Décision :** dans `DreamFilters`, l'option « Tous » a la valeur `ALL = 'all'` ; au changement, `ALL` est converti en `undefined` (filtre absent) avant `onChange`.
- **Pourquoi :** un `Picker` renvoie toujours une valeur, et `type: ''` ou `'all'` serait envoyé à la base comme un vrai filtre. La constante nommée se lit toute seule et sert aux trois `Picker`. Aucun risque de collision : les types et tonalités sont fixés, et l'id d'un tag est un UUID.
- **Alternatives écartées :** la chaîne vide `''` (rien à déclarer, mais moins explicite : elle peut passer pour un oubli).
- **Fichiers concernés :** `src/components/DreamFilters.tsx`.

### 2026-12-18 — Onglet « Accueil » ajouté (3 onglets)
- **Décision :** l'app passe de 2 à 3 onglets (Accueil, Nouveau rêve, Journal), comme dans la maquette. L'Accueil affiche le nombre de rêves, le nombre de rêves lucides et le dernier rêve. **Fait (2026-12-18)** : `(tabs)/index.tsx` (accueil, premier onglet ; « Nouveau rêve » devient `new.tsx` car Expo Router ouvre toujours `index`), `countDreams` et `getLatestDream` dans le repository (une seule requête de décompte avec `COUNT(*)` et `SUM(type = ?)`, une requête `LIMIT 1` pour le dernier rêve), état vide au premier lancement. La carte d'un rêve est extraite de `DreamList` dans `DreamCard` pour être réutilisée par l'Accueil.
- **Pourquoi :** c'est un bonus « interface et ergonomie » qui reste dans le cadre du sujet ; il demande seulement deux lectures de plus dans le repository (un décompte et le dernier rêve).
- **Alternatives écartées :** le laisser pour la fin du projet (moins de risque, mais la maquette serait incomplète).
- **Fichiers concernés :** `src/app/(tabs)/index.tsx`, `src/components/DreamCard.tsx`, `src/components/DreamList.tsx`, `src/data/dream-repository.ts`.

### 2026-12-18 — Police système conservée, palette de la maquette reprise
- **Décision :** pas de Fraunces ni d'Inter : on garde la police système. La palette bleu nuit / turquoise de la maquette remplace les couleurs neutres du starter dans `Colors` ; les anciens noms sont conservés et les rôles `accent`, `onAccent`, `border`, `chipBackground`, `chipText`, `dotOff` sont ajoutés.
- **Pourquoi :** pas de dépendance de plus (`expo-font`, `@expo-google-fonts`) à justifier ni à charger au démarrage. Garder les noms existants évite de casser les écrans déjà écrits : les couleurs changent d'un seul coup, en un seul fichier.
- **Alternatives écartées :** installer Fraunces et Inter (rendu plus proche de la maquette, mais plus de dépendances et un écran de chargement des polices).
- **Fichiers concernés :** `src/constants/theme.ts`.

### 2026-12-18 — Cartes du Journal en « frise »
- **Décision :** `DreamList` affiche chaque rêve avec la date à gauche (jour de la semaine, jour, mois) sur un trait vertical, et une carte à droite (type en couleur d'accent, tonalité en gris, clarté en 5 points, début du récit, tags). La date est découpée par la nouvelle fonction `formatDateParts`.
- **Pourquoi :** c'est la maquette ; le trait est un `View` absolu derrière la colonne de date, dont le fond masque le trait. Les 5 points sont du texte (`●`), avec les points éteints dans la couleur `dotOff` : aucune image ni bibliothèque.
- **Alternatives écartées :** une icône SVG par point (plus lourd, nécessite une bibliothèque) ; garder l'ancienne ligne de résumé en une phrase.
- **Fichiers concernés :** `src/components/DreamList.tsx`, `src/lib/text.ts`.

### 2026-12-18 — Filtres du Journal : style de la maquette, sans changer la logique
- **Décision :** `DreamFilters` garde ses trois `Picker` natifs et son champ de recherche. Le champ devient une « pilule » (fond carte, bordure fine, coins arrondis). Les trois filtres sont sur une ligne, un tiers de la largeur chacun ; le libellé (Type, Tonalité, Tag) est **au-dessus** du sélecteur, qui est dans une puce arrondie de 40 px. L'`Host` reçoit `seedColor={theme.accent}`.
- **Pourquoi :** `Picker` n'accepte pas de `style` ; on le place donc dans une `Row`, qui accepte fond, bordure et coins arrondis. Le libellé à côté du sélecteur était écrasé (trois puces sur une ligne), d'où le libellé au-dessus. `seedColor` règle le thème natif (texte, menu) sur la couleur d'accent, pour que les valeurs restent lisibles.
- **Alternatives écartées :** refaire les filtres en puces entièrement personnalisées (plus de code, risque de régression sur la logique testée) ; libellé à côté du sélecteur (écrasé).
- **Fichiers concernés :** `src/components/DreamFilters.tsx`.

### 2026-12-18 — Rêves du même jour regroupés dans le Journal
- **Décision :** dans `DreamList`, un rêve du même jour calendaire que le précédent n'affiche pas sa date ; la colonne de date reste vide mais garde sa largeur. La comparaison utilise `toDateString()` (sans l'heure).
- **Pourquoi :** la liste est déjà triée par date (`ORDER BY d.dream_date DESC`), donc les rêves d'un même jour se suivent. Une comparaison avec l'élément précédent (`dreams[index - 1]`) suffit : environ 10 lignes, sans changer de composant de liste.
- **Alternatives écartées :** `SectionList` avec un en-tête par jour (plus propre visuellement, mais environ trois fois plus de code et plus de risque pour le « tirer pour rafraîchir »).
- **Fichiers concernés :** `src/components/DreamList.tsx`.

### 2026-12-18 — Titre d'écran partagé : `ScreenTitle`
- **Décision :** un petit composant `ScreenTitle` (32 px, semi-gras, espace dessous) affiche le titre « Journal » et « Nouveau rêve ».
- **Pourquoi :** le style du titre n'existe qu'à un endroit, au lieu d'être copié dans chaque écran. L'écran Modifier n'en a pas besoin : il a l'en-tête de navigation.
- **Alternatives écartées :** un titre écrit à la main dans chaque écran (duplication).
- **Fichiers concernés :** `src/components/ScreenTitle.tsx`, `(tabs)/journal.tsx`, `(tabs)/index.tsx`.

### 2026-12-18 — Formulaire : composants Expo UI conservés, mise en forme par le style seulement
- **Décision :** `DreamForm` garde les composants d'Expo UI (`Picker`, `Slider`, `Button` ; les champs texte ont été remplacés ensuite, voir l'entrée « Champs texte du formulaire en React Native »). La mise en forme se fait uniquement par des propriétés de style : champs et lignes Type/Tonalité en « cartes » (fond carte, bordure fine, coins arrondis à 12, lignes de 48 px), libellés au style de la maquette, bouton « Enregistrer » de 52 px arrondi, `seedColor` sur les `Host` (aussi dans `DateField`), champ « Récit » de hauteur fixe (140 px).
- **Pourquoi :** `Picker`, `Slider` et `Button` n'acceptent presque aucune option de style ; on s'en tient à ce que le style permet, sans nouveau fichier ni nouvelle logique. La hauteur fixe du récit évite qu'un long récit déborde sur la ligne de date (le conteneur mesure sa hauteur une seule fois).
- **Alternatives écartées :** reconstruire le formulaire en React Native pur (5 nouveaux composants : lignes, champs, choix en boîte, 5 crans pour la clarté, bouton en pilule) pour coller exactement à la maquette. Essayé puis abandonné : trop de fichiers pour un projet à expliquer, et le formulaire fourni par l'enseignant aurait été remplacé.
- **Ce que le style seul ne permet pas :** traits fins sous chaque ligne, valeur alignée à droite en accent avec flèche, 5 crans visibles du curseur, pastille de date.
- **Fichiers concernés :** `src/components/DreamForm.tsx`, `src/components/DateField.tsx`.

### 2026-12-18 — Boîte de suppression et navigation aux couleurs de l'app
- **Décision :** `ConfirmModal` prend le style de la maquette (carte à coins de 24 avec bordure, boutons en pilules de 44 px, « Annuler » aux couleurs des puces). Le blanc fixe du bouton « Supprimer » est remplacé par une couleur de thème `onError`. Dans `_layout.tsx`, le thème de navigation (`ThemeProvider`) est construit sur la palette de l'app (fond, en-tête, bordures, accent), et le trait sous l'en-tête de l'écran Modifier est retiré.
- **Pourquoi :** sinon l'en-tête, les fonds et le bouton retour gardaient les couleurs par défaut du système, en décalage avec le reste. `onError` suit le thème clair/sombre, ce qu'un blanc fixe ne faisait pas.
- **Alternatives écartées :** laisser les couleurs de navigation par défaut ; régler seulement l'en-tête de l'écran Modifier (le fond des autres écrans resterait différent).
- **Fichiers concernés :** `src/components/ConfirmModal.tsx`, `src/app/_layout.tsx`, `src/app/dream/[id].tsx`, `src/constants/theme.ts`.

### 2026-12-18 — En-tête de l'écran Modifier dessiné par l'écran (`BackHeader`)
- **Décision :** l'en-tête natif de `dream/[id]` est masqué (`headerShown: false`) ; le composant `BackHeader` dessine la flèche de retour (à la couleur d'accent) et le titre « Modifier le rêve » (19 px), à gauche, comme la maquette. Le bouton « Supprimer ce rêve » est passé dans le défilement du formulaire grâce à une prop `footer` de `DreamForm`.
- **Pourquoi :** le rendu de l'en-tête natif change selon la plateforme (titre centré sur iOS, style différent sur Android) et ne peut pas reproduire la maquette. Le bouton hors du défilement réduisait la zone du formulaire et le faisait défiler autrement que « Nouveau rêve ».
- **Alternatives écartées :** personnaliser l'en-tête natif avec des options (`headerLeft`, `headerTitleAlign`…), moins fidèle et dépendant de la plateforme ; laisser le bouton sous le formulaire.
- **Fichiers concernés :** `src/components/BackHeader.tsx`, `src/app/dream/[id].tsx`, `src/app/_layout.tsx`, `src/components/DreamForm.tsx`.

### 2026-12-18 — Barre d'onglets aux couleurs du thème
- **Décision :** les `NativeTabs` reçoivent les couleurs du thème (fond, icône et libellé inactifs en gris-bleu, actif à l'accent en semi-gras, bordure fine, pas de pastille d'indicateur sur Android).
- **Pourquoi :** reprendre l'apparence de la maquette en gardant la barre native. Sur iOS 26 et plus, le système dessine lui-même le fond : seules les couleurs des icônes et libellés s'appliquent.
- **Alternatives écartées :** une barre d'onglets faite à la main (perd les barres natives et le comportement système).
- **Fichiers concernés :** `src/app/(tabs)/_layout.tsx`.

### 2026-12-18 — Filtres : un `Host` par colonne, marges par une `View`
- **Décision :** dans `DreamFilters`, la recherche et chacun des trois filtres ont leur propre `Host` ; les trois filtres sont dans une `View` en ligne, chacun en `flex: 1` (même largeur), et les marges de l'écran sont posées par une `View` React Native.
- **Pourquoi :** le `paddingHorizontal` mis directement sur un `Host` n'est pas respecté : le premier filtre débordait sur la gauche. Des largeurs en pourcentage ne garantissent ni l'égalité ni le centrage.
- **Alternatives écartées :** largeurs en pourcentage (32 %, puis 31 %, puis 35/31/26 %) dans un seul `Host`.
- **Fichiers concernés :** `src/components/DreamFilters.tsx`.

### 2026-12-18 — Champs texte du formulaire en React Native, `KeyboardAvoidingView`
- **Décision :** Récit, Personnages et Tags utilisent le `TextInput` de React Native (état en `useState`, plus `useNativeState`), et `DreamForm` est entouré d'un `KeyboardAvoidingView`. `Picker`, `Slider` et `Button` restent ceux d'Expo UI.
- **Pourquoi :** avec le clavier ouvert, les champs du bas étaient recouverts. En défilant, le champ Récit (un `Host` natif d'Expo UI) restait collé à l'écran et passait sur la date : un `Host` est une vue native dont la position ne reste pas toujours synchronisée avec le `ScrollView` React Native. Fixer sa hauteur n'a rien changé.
- **Alternatives écartées :** garder les champs Expo UI avec une hauteur fixe (essayé, sans effet) ; reconstruire tout le formulaire en React Native pur (trop de fichiers pour un projet à expliquer).
- **Fichiers concernés :** `src/components/DreamForm.tsx`.
