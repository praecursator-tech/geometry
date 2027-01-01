# Geometry

Un modeliseur géométrique inspiré de GeoGebra, avec une interface minimaliste.

## Description

Application web permettant de créer des figures géométriques à partir de formules et équations, avec une interface épurée et basique.

## Fonctionnalités

- **Points** : `(x, y)` — ex: `(3, 4)`
- **Cercles** : `cercle(cx, cy, r)` — ex: `cercle(0, 0, 5)`
- **Cercles à l'origine** : `x^2 + y^2 = r^2` — ex: `x^2 + y^2 = 25`
- **Droites** : `y = ax + b` — ex: `y = 2x + 1`
- **Droites verticales** : `x = a` — ex: `x = 3`

## Structure

```
├── index.html      # Page principale
├── css/
│   └── style.css   # Styles
├── js/
│   └── app.js      # Logique JavaScript
└── README.md
```

## Getting Started

Ouvrez simplement `index.html` dans votre navigateur.

## Examples

Essayez ces formules dans le champ de saisie :

| Formule | Résultat |
|---------|----------|
| `(3, 4)` | Point en (3, 4) |
| `cercle(0, 0, 5)` | Cercle centré à l'origine, rayon 5 |
| `y = 2x + 1` | Droite de pente 2, ordonnée à l'origine 1 |
| `x = -2` | Droite verticale passant par x = -2 |
| `x^2 + y^2 = 16` | Cercle à l'origine, rayon 4 |
