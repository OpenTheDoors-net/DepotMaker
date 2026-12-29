'use strict';
/* Traductions supplémentaires : GPG, keyring .deb, AppStream */
Object.assign(I18N.K,{
g_security:['Sécurité','Security'],g_appstream:['AppStream','AppStream'],keys:['Clés GPG','GPG keys'],keyringdeb:['Keyring .deb','Keyring .deb'],
sign:['Signer à l’export','Sign on export'],appstream:['AppStream','AppStream'],as_import:['Importer metainfo','Import metainfo'],as_export:['Exporter (ZIP)','Export (ZIP)'],
gpg_ready:['prête à signer','ready to sign'],gpg_pubonly:['clé publique seule','public key only'],gpg_none_s:['aucune clé','no key'],
c_as:['{0} : AppStream incomplet ({1})','{0}: incomplete AppStream ({1})'],
/* GPG */
passphrase:['Phrase secrète','Passphrase'],optional:['facultatif','optional'],never:['Jamais','Never'],no:['Non','No'],year:['an','year'],years:['ans','years'],
gpg_badkey:['Aucun bloc de clé PGP reconnu','No PGP key block recognised'],gpg_badpass:['Phrase secrète incorrecte','Wrong passphrase'],gpg_nokey:['Créez ou importez d’abord une clé','Create or import a key first'],
gpg_key:['Clé de signature','Signing key'],gpg_fpr:['Empreinte','Fingerprint'],gpg_uid:['Identité','Identity'],gpg_algo:['Algorithme','Algorithm'],gpg_created:['Créée le','Created'],gpg_expires:['Expire le','Expires'],
gpg_priv:['Clé privée','Private key'],gpg_prot:['Oui (protégée par phrase secrète)','Yes (passphrase-protected)'],gpg_remember:['Mémorisée dans ce navigateur','Stored in this browser'],
gpg_pub:['Clé publique','Public key'],gpg_priv_exp:['Clé privée (.asc)','Private key (.asc)'],gpg_rev:['Certificat de révocation','Revocation certificate'],
gpg_remember_browser:['Mémoriser dans ce navigateur','Remember in this browser'],gpg_forget_browser:['Ne plus mémoriser','Stop remembering'],gpg_forget:['Oublier la clé','Forget key'],
gpg_none:['Aucune clé. Générez-en une ou importez la vôtre : tout se passe dans votre navigateur.','No key yet. Generate one or import yours: everything happens in your browser.'],
gpg_gen:['Générer une clé','Generate a key'],gpg_imp:['Importer une clé','Import a key'],gpg_imp_d:['Collez une clé armorée (privée pour signer, publique pour fabriquer un keyring).','Paste an armored key (private to sign, public to build a keyring).'],
gpg_sign:['Signature du dépôt','Repository signing'],gpg_sign_d:['À l’export ZIP, Release est signé : InRelease (texte signé) et Release.gpg (signature détachée) sont ajoutés, avec la clé publique.','On ZIP export, Release is signed: InRelease (clear-signed) and Release.gpg (detached) are added, with the public key.'],
gpg_can:['Une clé privée est disponible : la signature est possible.','A private key is available: signing is possible.'],gpg_cannot:['Pas de clé privée : l’export ne sera pas signé.','No private key: the export will not be signed.'],
gpg_usage:['Utilisation côté client','Client-side usage'],gpg_usage_d:['Ligne à placer dans /etc/apt/sources.list.d/ — installez d’abord la clé (.gpg) dans /usr/share/keyrings/, ou le .deb de keyring.','Line for /etc/apt/sources.list.d/ — first install the key (.gpg) in /usr/share/keyrings/, or the keyring .deb.'],
gpg_name:['Nom','Name'],gpg_email:['E-mail','Email'],gpg_type:['Type de clé','Key type'],gpg_fast:['rapide, moderne','fast, modern'],gpg_compat:['très compatible, plus lent','most compatible, slower'],gpg_valid:['Validité','Validity'],
gpg_confirm:['Confirmation','Confirm'],gpg_mismatch:['Les phrases secrètes ne correspondent pas','Passphrases do not match'],gpg_busy:['Génération de la clé…','Generating key…'],gpg_done:['Clé prête','Key ready'],
gpg_priv_warn:['La clé privée permet de signer en votre nom. Ne la partagez pas. Exporter quand même ?','The private key lets anyone sign as you. Do not share it. Export anyway?'],
gpg_forget_c:['Oublier cette clé dans l’application ? (sans export, une clé privée est perdue)','Forget this key in the app? (without an export, a private key is lost)'],
gpg_unsigned:['Signature annulée : export non signé','Signing cancelled: unsigned export'],
/* keyring deb */
kd_title:['Keyring .deb','Keyring .deb'],kd_d:['Fabrique un paquet .deb qui installe la clé publique dans /usr/share/keyrings/ — à distribuer à vos utilisateurs.','Builds a .deb that installs the public key in /usr/share/keyrings/ — to distribute to your users.'],
kd_hint:['Le .deb est construit entièrement dans le navigateur (ar + tar + gzip).','The .deb is built entirely in the browser (ar + tar + gzip).'],kd_pkg:['Nom du paquet','Package name'],
kd_desc:['Clé de signature de {0}','Signing key for {0}'],kd_sources:['Inclure /etc/apt/sources.list.d/*.sources (avec Signed-By)','Include /etc/apt/sources.list.d/*.sources (with Signed-By)'],
kd_add:['Ajouter aussi ce paquet au dépôt','Also add this package to the repository'],kd_build:['Fabriquer le .deb','Build the .deb'],kd_busy:['Fabrication du .deb…','Building .deb…'],kd_done:['{0} créé','{0} created'],
/* AppStream */
as_badxml:['metainfo.xml invalide','Invalid metainfo.xml'],as_tab_form:['Formulaire','Form'],as_tab_xml:['metainfo.xml','metainfo.xml'],as_tab_dep11:['DEP-11 (YAML)','DEP-11 (YAML)'],
as_none:['pas de métadonnées','no metadata'],as_off:['Ce paquet n’a pas de métadonnées AppStream. Activez-les pour décrire son icône, sa description, ses captures, ses versions…','This package has no AppStream metadata. Enable it to describe its icon, description, screenshots, releases…'],
as_enable:['Activer AppStream','Enable AppStream'],as_defaults:['Pré-remplir depuis le paquet','Prefill from package'],as_disable:['Désactiver','Disable'],as_missing:['Manque','Missing'],as_complete:['Complet','Complete'],
as_identity:['Identité','Identity'],as_id:['Identifiant (ID)','Identifier (ID)'],as_type:['Type de composant','Component type'],as_name:['Nom affiché','Display name'],as_summary:['Résumé (une ligne)','Summary (one line)'],
as_desc_ph:['Paragraphes séparés par une ligne vide. Lignes commençant par « - » = liste.','Paragraphs separated by a blank line. Lines starting with “- ” = list.'],
as_legal:['Éditeur & licences','Developer & licences'],as_dev:['Éditeur / développeur','Developer'],as_license:['Licence du projet (SPDX)','Project licence (SPDX)'],as_mlicense:['Licence des métadonnées','Metadata licence'],as_oars:['Classification de contenu OARS (tout public)','OARS content rating (all ages)'],
as_links:['Liens','Links'],as_u_homepage:['Site web','Homepage'],as_u_bugtracker:['Suivi de bogues','Bug tracker'],as_u_help:['Aide','Help'],as_u_faq:['FAQ','FAQ'],as_u_donation:['Dons','Donation'],as_u_translate:['Traduction','Translate'],as_u_contact:['Contact','Contact'],'as_u_vcs-browser':['Code source','Source code'],
as_class:['Classement','Classification'],as_cats:['Catégories (virgules)','Categories (commas)'],as_keywords:['Mots-clés (virgules)','Keywords (commas)'],as_launch:['Fichier .desktop','.desktop file'],as_bins:['Exécutables fournis','Provided binaries'],
as_icon:['Icône','Icon'],as_icon_kind:['Source de l’icône','Icon source'],as_ik_none:['Aucune','None'],as_ik_stock:['Icône du thème (nom)','Theme icon (name)'],as_ik_remote:['Adresse web','Web address'],as_ik_data:['Image importée','Uploaded image'],as_icon_pick:['Choisir une image…','Choose an image…'],
as_media:['Captures & versions','Screenshots & releases'],as_screens:['Captures (une par ligne : URL | légende)','Screenshots (one per line: URL | caption)'],as_caption:['légende','caption'],as_releases:['Versions (une par ligne : version | date | notes)','Releases (one per line: version | date | notes)'],as_notes:['notes de version','release notes'],
as_brand:['Couleurs de marque','Brand colours'],as_color_l:['Thème clair','Light scheme'],as_color_d:['Thème sombre','Dark scheme'],
as_disable_c:['Supprimer les métadonnées AppStream de ce paquet ?','Remove this package’s AppStream metadata?'],as_defaults_c:['Remplacer les champs par les valeurs déduites du paquet ?','Replace fields with values derived from the package?'],
as_badimg:['Image illisible','Unreadable image'],as_pick:['Sélectionnez d’abord un paquet','Select a package first'],as_imported:['metainfo importé','metainfo imported'],as_nothing:['Aucune métadonnée AppStream à exporter','No AppStream metadata to export']
});
