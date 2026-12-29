/* ==========================================================================
   Configuration de base / Base configuration
   Modifiez ces valeurs puis rechargez la page. Les réglages faits ensuite
   par l’utilisateur (Paramètres) sont mémorisés et priment sur ces défauts.
   Edit these values and reload. Settings changed later by the user are
   stored in the browser and take precedence over these defaults.
   ========================================================================== */
window.APP_CONFIG = {
  /* --- Identité --- */
  name: 'DepotMaker - OpenTheDoors',        // nom de l’app, appliqué partout (titre, accueil, à propos, exports…)
  version: '27.1.4',          // version affichée dans « À propos »
  showName: false,            // afficher le nom en haut à gauche (le logo reste affiché)
  icon: 'icon.svg',          // URL de l’icône (favicon, logo, À propos…) : fichier local ou adresse complète
  titleBar: false,           // true = barre de titre séparée au-dessus du ruban (logo, titre, boutons rapides, recherche)
  showLogo: true,            // afficher le logo en haut à gauche
  storagePrefix: 'apts',     // préfixe du stockage local (changez-le pour isoler plusieurs déploiements)

  /* --- Apparence par défaut --- */
  accent: '#006622',         // couleur de base (hexadécimal)
  theme: 'auto',             // 'light' | 'dark' | 'auto'
  lang: 'auto',              // 'auto' (langue du navigateur) | 'fr' | 'en'
  tile: 'm',                 // taille des tuiles : 's' | 'm' | 'l'
  density: 'n',              // densité des listes : 'c' compacte | 'n' normale | 'a' aérée
  fontSize: 14,              // taille du texte en px (11 à 20)
  animations: true,          // animations d’interface

  /* --- Affichage des paquets --- */
  mode: 'tiles',             // 'tiles' | 'list' | 'details' | 'icons' | 'table'
  group: 'Section',          // 'none' | 'Section' | 'Architecture' | 'Component' | 'Priority' | 'Maintainer' | 'Letter'
  perPage: 100,              // éléments par page : 50 | 100 | 200 | 500
  inspector: true,           // ouvrir l’inspecteur automatiquement au clic sur un paquet

  /* --- Comportement --- */
  autosave: true,            // sauvegarde automatique du projet dans le navigateur
  sign: true,    

  /* --- Nouveau dépôt --- */
  repoName: '',              // nom par défaut ('' = nom traduit par défaut)
  repoUrl: 'https://repo.example.org/debian',  // URL de base utilisée pour sources.list
  release: { Origin: 'Custom', Label: 'Custom', Suite: 'stable', Codename: 'stable', Version: '1.0' }
};
