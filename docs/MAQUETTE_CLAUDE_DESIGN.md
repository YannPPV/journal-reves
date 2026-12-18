# Brief de maquette — Journal de rêves

Document à fournir à Claude Design pour générer la maquette de l'application mobile **Journal de rêves**. Il décrit le produit, les écrans, les données, les contraintes techniques et le style attendu.

---

## 1. Le produit en bref

**Journal de rêves** est une application mobile (Android et iOS, testée via Expo Go) qui permet de noter ses rêves au réveil, puis de les retrouver, les modifier et les supprimer. Tout est stocké **localement sur le téléphone** (base SQLite), sans compte ni serveur.

- **Public** : une personne qui veut garder une trace de ses rêves, y repérer des motifs récurrents (tags, personnages) et distinguer rêves ordinaires, lucides, cauchemars et rêves récurrents.
- **Moment d'usage** : le matin au réveil, vite, souvent à moitié endormi → saisie rapide, grands champs, peu d'étapes.
- **Ton** : calme, intime, nocturne, sans surcharge. L'app est un carnet personnel, pas un réseau social.
- **Langue de l'interface** : français.
- **Orientation** : portrait, usage à une main.

## 2. Structure de navigation

Barre d'onglets en bas, **2 onglets** (barre native : Material 3 sur Android, barre système sur iOS) :

| Onglet | Icône (iOS / Android) | Écran |
|---|---|---|
| Nouveau rêve | `square.and.pencil` / `edit_note` | Formulaire de saisie |
| Journal | `book` / `auto_stories` | Liste + recherche + filtres |

Un 3e écran s'ouvre **par-dessus** les onglets (navigation en pile) : **Modifier le rêve**, atteint en touchant un rêve du Journal, avec un bouton retour dans l'en-tête.

```
Onglets ── Nouveau rêve
       └── Journal ──(toucher un rêve)──> Modifier le rêve
```

## 3. Modèle de données (ce que l'interface affiche et saisit)

Un **rêve** possède :

| Champ | Type / valeurs | Remarque pour l'interface |
|---|---|---|
| Récit | texte long | Champ principal, multiligne |
| Date du rêve | date | Date de la nuit, par défaut aujourd'hui |
| Type | `Ordinaire`, `Lucide`, `Cauchemar`, `Récurrent` | 4 valeurs fixes |
| Tonalité | `Positive`, `Neutre`, `Négative` | 3 valeurs fixes |
| Clarté | entier de 1 (flou) à 5 (très net) | Curseur à 5 crans |
| Personnages | liste de textes | Saisis séparés par des virgules |
| Tags | liste de mots-clés | Saisis séparés par des virgules, **au moins 2 obligatoires**, réutilisés d'un rêve à l'autre (« Vol » et « #vol » = même tag) |

## 4. Écrans à maquetter

### 4.1 Écran « Nouveau rêve » (onglet 1)

Formulaire vertical défilant, dans cet ordre :
1. **Récit** : titre de section « Récit » en gras, zone de texte multiligne (5 lignes minimum), placeholder « Je me trouvais dans… ».
2. **Date** : sélecteur de date (date du rêve).
3. **Type** : libellé « Type » + sélecteur (menu déroulant) avec les 4 types.
4. **Tonalité** : libellé « Tonalité » + sélecteur avec les 3 tonalités.
5. **Clarté** : libellé dynamique « Clarté : 3 / 5 » + curseur à 5 crans (1 à 5).
6. **Personnages** : champ texte, placeholder « Personnages (séparés par des virgules) ».
7. **Tags** : champ texte, placeholder « Tags : vol, océan, école… (au moins 2) ».
8. **Message d'erreur** (rouge, conditionnel) :
   - « Décris ton rêve avant de l'enregistrer. »
   - « Ajoute au moins 2 tags, séparés par des virgules. »
   - « L'enregistrement a échoué. Réessaie. »
9. **Bouton « Enregistrer »** (devient « Enregistrement… » et désactivé pendant la sauvegarde).

Comportement : après un enregistrement réussi, le formulaire se vide.

États à montrer : formulaire vide, formulaire rempli, erreur de validation, enregistrement en cours.

### 4.2 Écran « Journal » (onglet 2)

De haut en bas :
1. **Barre de recherche** par mots-clés. Elle cherche dans le récit, les personnages et les tags, sans tenir compte des accents ni de la casse (« lycee » trouve « lycée »).
2. **Filtres** (3 sélecteurs, chacun avec une option **« Tous »** qui le désactive) :
   - par **type de rêve**,
   - par **tonalité**,
   - par **tag** (liste des tags utilisés au moins une fois).
   Les filtres se combinent entre eux et avec la recherche.
3. **Liste des rêves** (défilement vertical, « tirer pour rafraîchir »). Chaque ligne est une carte aux coins arrondis (12 px) :
   - le **début du récit** (2 lignes maximum, 16 px, graisse moyenne),
   - une ligne de résumé en gris (13 px) : `2 déc. 2026 · Lucide · #vol #ville`.
   - Toucher une carte ouvre « Modifier le rêve ». État « pressé » : fond légèrement plus foncé.
4. **État vide** : « Aucun rêve pour le moment. » (centré, gris). Prévoir aussi un état « aucun résultat » quand recherche/filtres ne donnent rien.

États à montrer : liste remplie (5 à 8 rêves variés), liste vide, filtres actifs, recherche active, aucun résultat.

### 4.3 Écran « Modifier le rêve » (pile)

- En-tête avec titre « Modifier le rêve » et bouton retour.
- Le **même formulaire** que « Nouveau rêve », pré-rempli avec les valeurs du rêve (récit, date, type, tonalité, clarté, personnages, tags). Le bouton d'enregistrement garde le libellé « Enregistrer ».
- Sous le formulaire, un bouton texte rouge **« Supprimer ce rêve »**.
- États annexes : « Chargement… » et « Ce rêve semble ne pas exister. ».

### 4.4 Boîte de dialogue de suppression (modale)

S'ouvre au toucher de « Supprimer ce rêve » (la confirmation est dans l'écran, pas une alerte système, pour fonctionner aussi sur le web) :
- Titre : **« Supprimer ce rêve ? »**
- Message : « Cette action est définitive : le rêve et ses liens avec ses tags seront effacés. »
- Deux boutons : **Annuler** (neutre) et **Supprimer** (rouge, danger). Pendant la suppression, le bouton est en état occupé.

## 5. Style visuel

Le socle actuel est volontairement sobre. La maquette peut l'améliorer, mais doit rester **réalisable avec les composants disponibles** (voir §6).

### Palette actuelle (à respecter ou à faire évoluer de façon cohérente)

| Rôle | Clair | Sombre |
|---|---|---|
| Texte | `#000000` | `#FFFFFF` |
| Fond | `#FFFFFF` | `#000000` |
| Fond des cartes / éléments | `#F0F0F3` | `#212225` |
| Fond sélectionné / pressé | `#E0E1E6` | `#2E3135` |
| Texte secondaire | `#60646C` | `#B0B4BA` |
| Erreur / danger | `#C62828` | `#FF6B6B` |

### Intentions

- **Deux thèmes obligatoires : clair et sombre**, tous deux lisibles. Le sombre est probablement le plus utilisé (lecture au réveil).
- Ambiance **nocturne et douce** : on peut ajouter une **couleur d'accent** (par exemple un violet ou bleu nuit) pour le bouton principal, l'onglet actif et les puces, tant que le contraste reste correct.
- Typographie système (San Francisco / Roboto), lisible, hiérarchie claire : titres en gras, texte courant 16 px, métadonnées 13 px en gris.
- Cartes arrondies (12 px), espacement généreux (16 px de marge, 8 px entre les cartes).
- **Pistes d'amélioration bienvenues** (bonus « Interface et ergonomie ») : icône ou pastille de couleur par type de rêve (lucide, cauchemar, récurrent, ordinaire), indicateur visuel de la tonalité, tags affichés en puces, clarté rendue visuellement (5 points ou étoiles) dans la liste.

## 6. Contraintes techniques (pour que la maquette soit implémentable)

- Application **Expo SDK 58 / React Native**, qui doit fonctionner dans **Expo Go** : pas de bibliothèque exigeant un development build.
- Barre d'onglets **native** (`NativeTabs`) : ne pas inventer une barre d'onglets entièrement personnalisée.
- Les champs du formulaire sont les composants **Expo UI** (rendu natif : Jetpack Compose sur Android, SwiftUI sur iOS) : champ texte, menu de sélection (`Picker`), curseur (`Slider`), bouton, sélecteur de date. Leur apparence suit donc la plateforme ; la maquette doit s'en inspirer plutôt que d'imposer des composants très personnalisés.
- La liste du Journal et les cartes sont en React Native pur, donc librement stylisables.
- Pas de photo, d'audio, de compte utilisateur ni de synchronisation : tout est local.

## 7. Consignes de génération (la maquette sera reproduite en React Native)

La maquette sert de modèle : elle sera ensuite **traduite à la main en React Native** (`View`, `Text`, `Pressable`, `StyleSheet`). Elle doit donc rester simple à traduire.

1. **HTML/CSS simple** : un seul fichier, valeurs en `px` et en hexadécimal. Pas de variables CSS complexes, pas d'animations, pas de framework.
2. **Ne dessiner que ce que React Native sait faire** : coins arrondis, couleurs unies, bordures fines, texte, flexbox. Éviter les dégradés, le flou, les ombres élaborées et les effets de transparence compliqués.
3. **Respecter les contraintes du §6** : barre d'onglets native, champs de formulaire Expo UI (apparence de la plateforme). Ne pas redessiner ces composants de façon très personnalisée.
4. **Styles regroupés et nommés** : une classe par élément (par exemple `.card`, `.card-title`, `.card-summary`, `.tag-chip`), sans styles imbriqués complexes, pour faciliter la correspondance avec un `StyleSheet`.
5. **Thème clair et sombre** : fournir les deux, avec les couleurs listées à part (tableau ou bloc de variables en tête de fichier).
6. **Un écran par bloc** : les 4 écrans du §4 séparés clairement, avec leurs états (vide, erreur, chargement, filtres actifs).
7. **Captures d'écran** : joindre une image de chaque écran, en clair et en sombre, pour comparer avec le rendu réel dans Expo Go.

## 8. Livrables attendus de la maquette

1. Les **4 écrans** (§4.1 à §4.4) en **clair et en sombre**.
2. Les **états** listés pour chaque écran (vide, erreur, chargement, filtres actifs…).
3. Un **format mobile** (par exemple 390 × 844 px).
4. Une courte **explication des choix** (couleurs, accent, éléments ajoutés comme les puces de tags ou les pastilles de type).

## 9. Exemples de contenu pour remplir la maquette

| Date | Type | Tonalité | Clarté | Récit | Personnages | Tags |
|---|---|---|---|---|---|---|
| 2 déc. 2026 | Lucide | Positive | 5 | Je survole la ville la nuit, je contrôle la hauteur de mon vol. | — | vol, ville |
| 28 nov. 2026 | Cauchemar | Négative | 4 | Je cours dans les couloirs de mon ancien lycée, la porte de sortie disparaît. | Mme Roche | lycée, poursuite |
| 25 nov. 2026 | Ordinaire | Neutre | 2 | Un repas de famille dans un jardin que je ne reconnais pas. | Maman, Tom | famille, jardin |
| 19 nov. 2026 | Récurrent | Neutre | 3 | Je suis encore au bord de l'océan, la marée monte lentement. | Un inconnu | océan, marée |
| 12 nov. 2026 | Lucide | Positive | 5 | Je comprends que je rêve et je fais apparaître un escalier de verre. | — | escalier, verre |
