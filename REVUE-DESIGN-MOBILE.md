# Revue design mobile — Ankara

## Verdict

La direction actuelle est bonne : Ankara est immédiatement identifiable, la palette sombre correspond au restaurant et la broche 3D apporte une signature réelle. Le hero est lisible à 320, 390 et 412 px, sans débordement horizontal visible. La prochaine amélioration ne doit pas ajouter davantage d’effets. Elle doit réduire les couches décoratives, raccourcir le chemin vers la carte et rendre la commande plus évidente.

La priorité est de transformer le premier écran en outil de décision : comprendre l’offre, voir la broche, ouvrir la carte ou appeler. La broche doit rester l’unique élément spectaculaire.

## À conserver

- **La broche 3D** et son apparition au défilement. C’est l’élément distinctif du site. Elle possède du volume, des ombres et une vraie profondeur.
- **Le couple typographique mobile** DM Serif Display pour le titre et Plus Jakarta Sans pour le texte courant. Il donne une personnalité gastronomique sans rendre le contenu difficile à lire.
- **La palette charbon, brun fumé, cuivre et or.** Elle est cohérente avec la viande grillée. En revanche, le vert du statut ouvert doit disparaître pour respecter cette direction.
- **Le CTA “Voir la carte”**, placé dans le hero et visible sans faire défiler. Sa taille et sa zone tactile sont adaptées au mobile.
- **Le menu burger de la carte**, qui réduit nettement la longueur de la section. Le principe “catégorie active + six plats + voir toute la catégorie” est pertinent.
- **Les horaires, l’adresse et les boutons d’itinéraire**, regroupés dans un bloc pratique. Les règles mobiles prévues pour les horaires et l’adresse répondent au problème de débordement signalé auparavant.
- **Le bouton “Afficher la carte” différé.** Le chargement de Google Maps à la demande protège les performances initiales.

## À supprimer ou réduire

### P1 — Supprimer le ruban animé sur mobile

Le ruban `Pide / Pizza / Tacos / Kebab / Grillades` est masqué à la ligne 295, puis réintroduit par les dernières règles mobiles aux lignes 517–518. Sur 390 et 412 px, il revient juste sous le hero et coupe visuellement la composition. Il est décoratif, répète l’offre déjà annoncée dans le texte et attire l’œil après le CTA.

Sur mobile, je le supprimerais entièrement. Si l’équipe tient à garder ce repère, il faudrait le remplacer par une ligne statique courte du type “Sur place · À emporter · Fait minute”, sans défilement.

### P1 — Réduire la hauteur du hero

Le hero occupe environ 35 rem sur mobile et la copie commence après un `padding-top` de 7,25 rem à la ligne 507. La composition fonctionne, mais elle retarde l’accès à la carte. La broche peut rester grande tout en étant légèrement plus basse et moins opaque. L’objectif est de faire apparaître le début de “À ne pas manquer” avant la fin du premier défilement sur un téléphone standard.

### P2 — Supprimer les animations décoratives permanentes

Plusieurs animations tournent en continu : halo du hero, respiration du badge, flottement de la carte desktop et défilement du ticker. La broche fournit déjà le mouvement vivant. Je supprimerais le `badge-breathe` à la ligne 87 et le flottement `.hcard` à la ligne 228. Le halo peut rester fixe ou très lent, sans modifier la position de toute la forme.

### P2 — Nettoyer les anciennes couches CSS

Le fichier contient environ 43,7 Ko de CSS, 12 blocs `@media (max-width:820px)` et plusieurs palettes historiques encore présentes entre les lignes 309 et 440. Les dernières règles gagnent, mais cette structure rend les prochains ajustements risqués : un ancien `display:none`, une couleur claire ou une ancienne hauteur peut être réactivé par erreur.

Il faut fusionner les règles mobiles en un seul bloc final et supprimer les palettes abandonnées. Ce nettoyage n’est pas une refonte visuelle, mais il réduira les régressions.

### P2 — Retirer les effets hover inutiles du mobile

Les effets de survol des cartes et des boutons sont correctement limités dans certains cas, mais plusieurs règles hover restent globales. Sur écran tactile, elles n’apportent pas d’information durable. Il faut réserver les transformations de cartes et le tilt aux pointeurs fins, comme c’est déjà fait pour l’interaction JavaScript desktop.

## À ajouter

### P1 — Une action de commande claire

Le site permet d’appeler, mais le premier écran ne dit pas explicitement “Commander”. Il manque une action métier directe : appel téléphonique avec le verbe “Commander par téléphone”, ou lien vers le canal réel utilisé par le restaurant si celui-ci existe. Il faut éviter d’ajouter une plateforme inventée ou de remettre Uber Eats puisqu’il n’est plus utilisé.

Le meilleur arrangement mobile serait : bouton principal “Voir la carte”, puis un lien secondaire discret “Commander par téléphone”. Le second CTA ne doit pas prendre la même largeur visuelle que le premier.

### P1 — Une preuve locale plus concrète

La ligne “Sur place · À emporter · Fait minute” est utile, mais générique. Elle peut être remplacée ou complétée par une information vérifiable et directement utile : “Niederbronn-les-Bains · 4 A rue du Maréchal Leclerc” ou “Ouvert aujourd’hui jusqu’à 23 h”. Le site possède déjà ces données dans le script ; il faut les faire remonter dans le hero sans ajouter une nouvelle carte.

### P2 — Un repère de progression discret

Le bouton “Voir la carte” suffit presque, mais le hero pourrait contenir un petit indice statique “La carte ↓” au bord inférieur. Il ne doit pas clignoter ni bouger en boucle. Le scroll progress global de 4 px est peu utile sur mobile et peut être supprimé au profit de ce repère plus compréhensible.

### P2 — Un avis réellement visible

La section “Les avis Google” ne montre pas de note, de nombre d’avis ou de citation. Elle ressemble donc à une redirection vers Google plutôt qu’à une preuve sociale. Ajouter une donnée réelle et vérifiée — par exemple la note et le nombre d’avis — améliorerait la confiance. Ne pas inventer ces valeurs. Si elles ne sont pas disponibles de façon fiable, réduire la section à un lien simple “Voir les avis Google”.

### P3 — Un état d’ouverture accessible par le texte et la couleur

Le statut utilise actuellement un point vert à la ligne 87. Remplacer ce point par un cuivre ou un or, avec le texte comme information principale. La couleur ne doit jamais être le seul indicateur.

## Revue accessibilité

Les bases sont bonnes : `lang="fr"`, lien d’évitement, focus visible, bouton burger natif avec `aria-expanded`, nom accessible de la broche 3D, textes alternatifs des images, boutons d’au moins 44 px dans le hero et carte chargée à la demande.

À contrôler avant la prochaine mise en production : le groupe de catégories devrait annoncer plus clairement le changement de liste aux lecteurs d’écran ; `aria-live="polite"` est présent sur la liste, mais le nom de la catégorie active doit aussi être mis à jour de manière annoncée. Le bouton “Afficher la carte” doit conserver un nom explicite après insertion de l’iframe. Il faut aussi tester le menu burger au clavier et vérifier qu’un lien ciblé n’est pas masqué par un élément fixe.

## Revue des animations

| Avant | Recommandation | Pourquoi |
| --- | --- | --- |
| `.badge` en `badge-breathe` en continu, ligne 87 | Supprimer l’animation | Le badge est vu à chaque visite ; sa respiration n’explique aucun état. |
| `.hcard` en flottement continu, ligne 228 | Supprimer ou garder uniquement sur desktop | Mouvement décoratif concurrent de la broche. |
| `.hero::after` en `hero-orbit` pendant 9 s, ligne 68 | Rendre le halo statique ou très discret | Réduit l’activité visuelle et la charge de composition. |
| `.ticker` en marquee 30/38 s, lignes 95–96 et 517–518 | Supprimer sur mobile | Élément décoratif, répétitif et actuellement contradictoire avec la règle de masquage mobile. |
| `.scroll-progress` animé par `width`, ligne 47 | Supprimer ou passer à `transform: scaleX()` | Évite une animation de largeur déclenchée à chaque scroll. |
| `.reveal` à 700 ms, ligne 45 | Garder seulement pour les sections importantes | Une révélation de marketing peut être longue, mais chaque section ne doit pas apparaître de la même façon. |
| `nav-drop` à 240 ms, ligne 582 | Conserver | Le menu répond à une action et reste dans le budget de 150–250 ms. |
| `pointermove` sur cartes et carte, lignes 769–774 | Conserver sur pointeur fin uniquement | Le code exclut déjà le tactile et le reduced motion. |

La préférence `prefers-reduced-motion` est prise en compte. Le prochain nettoyage doit conserver les transitions d’état utiles et enlever les mouvements de position décoratifs, plutôt que désactiver indistinctement toute animation.

## Priorité d’intervention proposée

1. **P1 :** supprimer le ticker mobile, réduire la hauteur du hero et rendre l’action de commande explicite.
2. **P1 :** remonter une information locale utile dans le hero et remplacer le point vert.
3. **P2 :** supprimer les animations permanentes du badge et de la carte, puis garder la broche comme animation principale.
4. **P2 :** fusionner les blocs CSS mobiles et retirer les anciennes palettes.
5. **P2 :** simplifier la section avis avec une preuve réelle ou un lien direct.
6. **P3 :** affiner le repère de progression et les annonces pour lecteur d’écran.

Aucune de ces recommandations n’a été appliquée dans le code pendant cette revue.
