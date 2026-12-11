# Ankara — système visuel « Braise & Paprika »

## Intention

Ankara est un restaurant turc de quartier à l’identité chaleureuse, gourmande et puissante. Le site doit faire comprendre en quelques secondes ce que l’on mange, où se trouve le restaurant et comment consulter la carte. La broche 3D est la signature principale : elle apporte le mouvement et la profondeur, tandis que le reste de l’interface s’appuie sur des surfaces de braise et des transitions paprika.

## Direction artistique

- **Charbon profond** `#211613` : fonds principaux, hero et footer.
- **Brun viande grillée** `#57291E` : sections secondaires, cartes et menu.
- **Rouge paprika** `#A83F26` : bordures, états actifs et profondeur des CTA.
- **Orange feu** `#E66B2E` : boutons, actions importantes et repères d’interaction.
- **Or épicé** `#D5A13A` : titres, prix, navigation et détails de contraste.

## Palette extraite

## Composition

### Desktop

Le hero est une composition asymétrique en deux zones : une copie courte alignée à gauche, et la vraie broche Three.js à droite, assez grande pour être mémorable sans recouvrir les actions. Les sections utilisent des respirations généreuses et des surfaces brunes plutôt qu’une succession de cartes identiques.

### Mobile

Le mobile est une expérience dédiée, pas une simple réduction du desktop : header compact, texte court, broche en arrière-plan, CTA principal immédiatement accessible, puis une section “À ne pas manquer” compacte. La carte repose sur une catégorie active et une divulgation progressive des plats.

## Typographie extraite

- **DM Serif Display** (`--accent`) : titre mobile et phrase d’introduction, pour une signature gastronomique.
- **Syne** (`--head`) : navigation, intertitres et prix, avec une présence compacte.
- **Plus Jakarta Sans** (`--body`) : lecture courante, boutons et informations pratiques.

## Principes

- Une seule signature spectaculaire : la broche 3D.
- Une seule action dominante par écran : consulter la carte ou commander par téléphone.
- Des contrastes de braise, avec des dégradés courts entre charbon, brun, paprika et orange.
- Des composants structurés, avec des rayons mesurés plutôt qu’un effet de “kit de cartes”.
- Les animations répondent à une intention : entrée de la broche, ouverture du menu, pression des CTA et apparition discrète du contenu.
- `prefers-reduced-motion`, focus visible, cibles tactiles et contenus réels sont préservés.
