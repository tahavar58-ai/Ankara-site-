# Ankara — système visuel mobile

## Intention

Ankara est un restaurant turc de quartier à l’identité nocturne et chaleureuse. Le mobile doit faire comprendre en quelques secondes : ce que l’on mange, où se trouve le restaurant et comment consulter la carte. La broche 3D est le signe distinctif principal ; elle doit rester visible sans prendre le dessus sur le contenu.

## Palette extraite

- **Charbon profond** `#0E0B0A` : footer, contraste maximal.
- **Brun fumé** `#15100E` : fond principal et hero.
- **Brun surface** `#2C211B` : cartes, menu et éléments interactifs.
- **Beige chaud** `#F0E4D4` : texte principal et CTA clair.
- **Cuivre braisé** `#B9683E` : action principale et états actifs.
- **Or braisé** `#C18B52` : détails, repères et lumière de la scène 3D.

## Typographie extraite

- **DM Serif Display** (`--accent`) : titre mobile et phrase d’introduction, pour une signature gastronomique.
- **Syne** (`--head`) : navigation, intertitres et prix, avec une présence compacte.
- **Plus Jakarta Sans** (`--body`) : lecture courante, boutons et informations pratiques.

## Structure mobile retenue

1. Header compact avec logo, bouton burger et appel rapide.
2. Hero sombre à hauteur maîtrisée : broche 3D en arrière-plan, titre et phrase courte au premier plan, un seul CTA principal.
3. Bande de catégories discrète, sans effet de ruban dominant.
4. Incontournables en cartes tactiles, puis menu avec catégorie active clairement identifiable.
5. Avis puis bloc pratique : horaires, adresse, boutons d’itinéraire.
6. Footer simple, empilé et sans débordement.

## Principes

- Une seule action dominante par écran.
- Des surfaces brun fumé plutôt que des cartes claires répétées.
- Des rayons mesurés : les boutons sont arrondis, les blocs de contenu restent plus structurés.
- Les informations pratiques utilisent une grille et des tailles tabulaires pour éviter les sauts de ligne imprévus.
- Les animations restent douces et sont désactivées avec `prefers-reduced-motion`.
