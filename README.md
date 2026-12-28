# OpentheDoors DepotMaker

Un éditeur et visualiseur graphique de dépôts APT (Debian/Ubuntu), qui s’utilise directement dans le navigateur.
Rien n’est envoyé nulle part : tout reste sur votre machine.

Pour démarrer, ouvrez `index.html`.

## Prendre en main

1. **Accueil** : un écran de tuiles donne la vue d’ensemble du dépôt (paquets, sections, architectures, composants, taille, état des vérifications) et mène à chaque fonction. « Charger un exemple » remplit le dépôt avec des paquets de démonstration pour tout essayer.
2. **Importer** : glissez vos fichiers n’importe où dans la fenêtre, ou utilisez *Fichier › Ouvrir / Importer*.
3. **Éditer** : cliquez un paquet pour ouvrir l’inspecteur et modifier ses champs ; modifiez plusieurs paquets d’un coup avec l’édition en masse.
4. **Exporter** : *Fichier › Dépôt ZIP* produit l’arborescence complète du dépôt, prête à publier.

## Ce que l’on peut importer

- `Packages`, `Packages.gz`
- `Release`, `InRelease`
- fichiers `.deb` (leurs métadonnées sont lues et les sommes de contrôle calculées)
- un ZIP de dépôt complet (`dists/…`)
- un projet enregistré (`.json`)
- du texte collé, ou une adresse web

## Ce que l’on peut exporter

- le dépôt complet en ZIP : `Packages`, `Packages.gz` et `Release` (avec sommes MD5, SHA1, SHA256) pour chaque composant et architecture, plus un `sources.list` prêt à l’emploi ; les `.deb` importés peuvent être ajoutés
- `Packages`, `Packages.gz` ou `Release` seuls
- le projet (JSON), un tableau CSV, un `sources.list`

Le dépôt exporté n’est pas signé : utilisez `[trusted=yes]` dans `sources.list`, ou signez `Release` vous-même.

## Façons de voir les paquets

- **Tuiles, Liste, Détails, Icônes, Tableau** : à choisir dans l’onglet *Affichage*, le pied de page ou l’onglet *Paquets*.
- **Regrouper** par section, architecture, composant, priorité, mainteneur ou initiale ; **trier** et **filtrer** par texte, section, architecture, composant ou priorité.
- **Tableau** : colonnes au choix, tri en cliquant les en-têtes.

## Analyser

- **Graphe** des dépendances : zoom à la molette, déplacement par glisser, clic pour sélectionner, double-clic pour centrer. Il montre soit les paquets sélectionnés et leur voisinage, soit tout le dépôt.
- **Statistiques** : répartitions, paquets les plus gros, les plus requis.
- **Vérification** : doublons, versions ou noms invalides, dépendances introuvables, champs manquants.
- **Structure** et **texte source** : aperçu de ce qui sera exporté.

## Personnaliser

- Dans l’application (*Paramètres*) : langue français/anglais, thème clair/sombre/auto, couleur d’accentuation, taille des tuiles, densité, taille du texte, animations, sauvegarde automatique.
- Dans `config.js` : nom, version, affichage du nom et du logo, couleur de base, valeurs par défaut, et barre de titre supplémentaire (`titleBar: true`) avec logo, titre, boutons rapides et recherche.
- `icon.svg` : l’icône de l’application (onglet du navigateur, en-tête, accueil, À propos). Remplacez le fichier ou indiquez une autre adresse avec `icon` dans `config.js`.

## Raccourcis

`Ctrl+F` rechercher · `Ctrl+Z` / `Ctrl+Y` annuler / rétablir · `Ctrl+A` tout sélectionner · `Suppr` supprimer · `Ctrl+clic` sélection multiple · `Échap` fermer l’inspecteur · clic droit sur un paquet : menu rapide.

Le projet est sauvegardé automatiquement dans le navigateur ; exportez-le en JSON pour le conserver ou le partager.

## Limites

Les archives compressées en `.xz`, `.bz2` ou `.zst` ne sont pas lues : utilisez `.gz` ou des fichiers non compressés.
