# Bataillons

Relie tes bases, tiens les régions, prends le QG d'en face.

Application web (PWA) pour iPhone et iPad : duel de placement sur un réseau de bases. Mécanique inspirée de Toy Battle (Repos Production) ; nom, textes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur**, trois niveaux.
- **En ligne** : deux humains, chacun sur son appareil, avec un code à 4 lettres et le même compte que les autres jeux.
- **Plateau** : un iPad affiche la partie sans y jouer.

## Écarts avec le jeu d'origine

- Trois terrains originaux au lieu des huit du jeu (dessins et objectifs de médailles propres).
- Trois types de bases spéciales du jeu d'origine sur huit, plus une base qui annule les effets.
- Troupes renommées, forces et effets identiques.

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/moteur.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`.
