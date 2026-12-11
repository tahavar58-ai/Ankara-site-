# Ankara — système visuel premium

## Intention

Ankara est un restaurant turc de quartier à l’identité nocturne et chaleureuse. Le site doit faire comprendre en quelques secondes ce que l’on mange, où se trouve le restaurant et comment consulter la carte. La broche 3D est la signature principale : elle apporte le mouvement et la profondeur, tandis que le reste de l’interface reste éditorial, lisible et calme.

## Direction artistique

- **Charbon profond** `#090706` : profondeur du hero et du footer.
- **Brun fumé** `#120D0B` : fond principal, pour rappeler la cuisson et la salle en soirée.
- **Brun surface** `#251914` : cartes, menu et contrôles interactifs.
- **Ivoire chaud** `#F3E8DA` : texte principal et contraste doux, jamais blanc pur.
- **Cuivre braisé** `#C87545` : action principale, boutons et états actifs.
- **Or braisé** `#D2A061` : slogan, repères et lumière de la scène 3D.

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
- Des contrastes chauds et nuancés, sans vert ni blanc dominant.
- Des composants structurés, avec des rayons mesurés plutôt qu’un effet de “kit de cartes”.
- Les animations répondent à une intention : entrée de la broche, ouverture du menu, pression des CTA et apparition discrète du contenu.
- `prefers-reduced-motion`, focus visible, cibles tactiles et contenus réels sont préservés.
