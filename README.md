# Geometry

Un modeliseur de fonctions et de figures géométriques inspiré de GeoGebra, avec une interface minimaliste.

## Description

Application web sans dépendance permettant de tracer des fonctions mathématiques et de créer des figures géométriques à partir de formules.

## Fonctionnalités

- Tracé de fonctions en `x` : `sin(x)`, `x^2 - 4`, `exp(x)`, `sqrt(x + 5)`…
- Équations de fonctions : `y = 2x + 1` ou `f(x) = sin(x)`
- Points : `(3, 4)`
- Cercles : `cercle(0, 0, 5)` ou `x^2 + y^2 = 25`
- Droites verticales : `x = 3`
- Plan cartésien avec grille adaptive, axes gradués et gestion des discontinuités
- Zoom à la molette ou avec les boutons, déplacement à la souris ou au tactile et recentrage
- Interface réorganisée avec les éléments à gauche, un canevas agrandi et les exemples en pied de page
- Clavier de calculatrice intégré au champ de saisie, ouvert au clic avec chiffres, opérateurs, parenthèses, puissances, fonctions trigonométriques, logarithmes, racines et constantes
- Vue par genre : 7 moteurs génériques avec curseurs, aperçus et presets repliables ; vue par nom : index alphabétique des 63 courbes MacTutor
- 63 presets MacTutor et 20 modèles interactifs restent traçables, soit 83 fonctions uniques ; une équation de travail est affichée par preset lorsqu’elle est disponible dans la source
- Transitions animées par interpolation des paramètres sur les moteurs A, B et G, avec les échantillonneurs de référence par défaut
- La rubrique Éléments affiche le nom et la formule mathématique de chaque modèle, et permet de cliquer sur un modèle pour modifier ses paramètres
- Un panneau refermable sous le canevas raconte l’histoire, la découverte et les premières applications de chaque modèle
- Liste des éléments avec suppression individuelle
- Parseur d’expressions sans `eval`
- Rechargement sans vidage de cache grâce aux assets versionnés et au service worker

## Syntaxe

Les angles des fonctions trigonométriques sont en radians. Utilisez le point comme séparateur décimal.

| Expression | Résultat |
|------------|----------|
| `sin(x)` | Courbe de sinus |
| `x^2 - 4` | Parabole |
| `y = 2x + 1` | Droite de pente 2 |
| `x = y` | Même droite que `y = x` |
| `(3, 4)` | Point en (3, 4) |
| `cercle(0, 0, 5)` | Cercle centré à l’origine, rayon 5 |
| `x^2 + y^2 = 25` | Cercle à l’origine, rayon 5 |
| `x = -2` | Droite verticale passant par x = -2 |

Le parseur accepte également la multiplication implicite (`2x`, `2(x + 1)`), les constantes `pi` et `e`, ainsi que les fonctions `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `sqrt`, `ln`, `log`, `abs`, `exp`, `floor`, `ceil`, `round` et `pow`.

## Structure

```
├── index.html           # Page principale et clavier
├── sw.js                # Revalidation réseau du service worker
├── css/
│   └── style.css        # Styles
├── js/
│   ├── expression.js    # Parseur et évaluateur d’expressions
│   ├── models.js        # Échantillonneurs des 20 modèles 2D interactifs
│   ├── mactutor.js      # Données MacTutor et familles d’équations
│   ├── mactutor-models.js # Échantillonneurs des 63 variantes MacTutor et leurs arbres
│   ├── engines.js       # 7 moteurs génériques, presets, index et interpolation
│   └── app.js           # Canevas, vues genre/nom et interactions
├── tests/
│   ├── expression.test.js
│   ├── models.test.js
│   ├── mactutor.test.js
│   ├── mactutor-models.test.js
│   ├── engines.test.js
│   ├── app.test.js
│   └── cache.test.js
└── README.md
```

## Utilisation

Ouvrez `index.html` dans un navigateur. Cliquez sur le champ **Fonction/élément** pour ouvrir le clavier, saisissez une fonction ou utilisez les boutons, puis cliquez sur **Tracer / Ajouter**.

Le bouton **Calculer** évalue une expression numérique. Une expression contenant `x` doit être tracée avec **Tracer / Ajouter**.

Dans la galerie **Modèles 2D**, la vue **Par genre** présente les 7 moteurs génériques avec leurs curseurs, leur aperçu et leurs presets repliables. La vue **Par nom** fournit un index alphabétique des 63 courbes MacTutor : chaque entrée indique son moteur, ses paramètres et son lien MacTutor sous CC BY-SA 4.0. Choisissez un preset, ajustez ses curseurs de la borne minimale — parfois négative — à la borne maximale, puis cliquez sur **Tracer le modèle** ou **Tracer le preset**. Les moteurs A, B et G proposent aussi **Animer la transition** pour interpoler visuellement les paramètres. Les 11 doublons de fonctions restent regroupés dans des arbres dans la vue par nom. Vous pouvez cliquer sur un modèle dans **Éléments** pour modifier ses paramètres sans le dupliquer ; sa documentation historique s’ouvre sous le canevas et se referme avec la croix rouge.

Décompte vérifiable : 7 moteurs, 63 presets MacTutor et 20 modèles interactifs, soit 83 fonctions uniques traçables. La vue par nom affiche 72 nœuds de galerie (20 modèles d’origine + 52 presets MacTutor indépendants), les 11 autres variantes étant imbriquées dans les arbres. La fiche Tschirnhaus’s Cubic reste sans équation affichée, conformément à sa page source.

Dans le plan cartésien, faites glisser le canevas pour vous déplacer, utilisez la molette pour zoomer autour du pointeur ou cliquez sur **Recentrer** pour restaurer la vue initiale.

## Modèles 2D

Les modèles 14 et 15 utilisent respectivement leur version paramétrique modulée et leur version de Bézier composite 2D. La clothoïde est calculée par intégration numérique. Le modèle 20 utilise des phases déterministes issues du paramètre `seed` et des amplitudes `amplitude / n`.

## Copyright / Source

Les équations et les noms des courbes MacTutor de la galerie sont issus de [MacTutor History of Mathematics — Famous Curves Index](https://mathshistory.st-andrews.ac.uk/Curves/), University of St Andrews. Le site indique une licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) sauf mention contraire ; consultez ses [informations de copyright](https://mathshistory.st-andrews.ac.uk/Miscellaneous/copyright/). Les classifications, les descriptions et cette interface sont originales. Les images du site ne sont pas reproduites.

## Cache

Les assets sont référencés avec `?v=15`. Le service worker revalide les ressources auprès du serveur à chaque rechargement et utilise le cache uniquement comme repli hors ligne. Pour une nouvelle version, incrémentez la version des assets dans `index.html` et `CACHE_NAME` dans `sw.js`.

## Tests

```bash
node tests/expression.test.js
node tests/models.test.js
node tests/mactutor.test.js
node tests/mactutor-models.test.js
node tests/engines.test.js
node tests/app.test.js
node tests/cache.test.js
node --check js/models.js
node --check js/mactutor.js
node --check js/mactutor-models.js
node --check js/engines.js
node --check js/app.js
node --check sw.js
```
