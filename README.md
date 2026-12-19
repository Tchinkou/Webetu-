# Webetu — بوابة الطالب (Portail Étudiant)

Reproduction **à l'identique de l'interface** de l'application Webetu / PROGRES
(Portail Étudiant du Ministère de l'Enseignement Supérieur), en **HTML / CSS / JavaScript**.

> ⚠️ **Interface seule, sans API.** L'application ne se connecte **pas** au serveur
> officiel PROGRES. Toutes les données affichées (notes, emploi du temps, carte…)
> sont des **données de démonstration**. L'écran de connexion accepte n'importe
> quel identifiant. Le code est structuré pour brancher une vraie API plus tard
> (voir `js/data.js`).

## ✨ Fonctionnalités

- Écran de connexion PROGRES (logo, ministère, drapeau).
- Accueil avec les 14 rubriques :
  Décharge, Emploi du temps, Groupe & Section, Calendrier des examens, Notes
  d'examen, Évaluation continue, Pourcentage, Relevés de notes, Dettes, Congé
  académique, Inscriptions, Absences & Exclusions, Services ONOU, Autres services.
- Onglet **Carte** : carte étudiant qui se retourne (recto/verso).
- **Scan de la carte étudiant** au 1ᵉʳ lancement (caméra + lecture du QR code) ;
  la carte scannée remplace la carte de démo.
- Profil : infos personnelles, **multilingue AR / FR / EN** (RTL/LTR),
  **mode clair / sombre**, 2FA.
- **PWA installable** (hors-ligne) + génération automatique d'un **fichier APK**.

## ▶️ Lancer en local

Il suffit d'un petit serveur web (la caméra et le service worker ont besoin de
`http://localhost`, pas d'ouvrir le fichier directement) :

```bash
# Python
python3 -m http.server 8080
# ou Node
npx serve .
```

Puis ouvrez <http://localhost:8080>.

## 📱 Installer comme une application

### Option 1 — PWA (le plus simple)
Ouvrez le site dans Chrome sur Android → menu ⋮ → **« Ajouter à l'écran d'accueil »**.
L'app s'installe et fonctionne hors-ligne.

### Option 2 — Fichier APK
Un **APK est généré automatiquement** par GitHub Actions à chaque push :

1. Onglet **Actions** du dépôt → dernier run **« Build Android APK »** → section
   **Artifacts** → téléchargez `webetu-apk`.
2. Ou dans **Releases** → version **`latest`** → téléchargez **`webetu.apk`**.
3. Sur le téléphone, ouvrez le fichier et installez-le (autorisez
   « Installer des applications inconnues » si demandé).

> L'APK est un **APK debug** (non signé pour le Play Store), parfait pour une
> installation directe depuis GitHub.

### Construire l'APK soi-même (facultatif)
Nécessite Node, le JDK 17 et le SDK Android :

```bash
npm install
npm run apk        # prépare www/, synchronise Capacitor, build l'APK debug
# -> android/app/build/outputs/apk/debug/app-debug.apk
```

## 🗂️ Structure

```
index.html              Point d'entrée
css/style.css           Styles (thème vert, clair/sombre, RTL)
js/data.js              Données de démo (à remplacer par l'API réelle)
js/i18n.js              Traductions AR / FR / EN
js/icons.js             Jeu d'icônes SVG
js/app.js               Logique (routage, écrans, scan, carte)
manifest.webmanifest    Manifeste PWA
sw.js                   Service worker (hors-ligne)
icons/                  Icônes de l'app
capacitor.config.json   Config Capacitor (wrapper APK)
scripts/make-www.js     Copie les fichiers web dans www/ pour l'APK
.github/workflows/      CI : build automatique de l'APK
```

## Remarques

- Reproduction réalisée d'après des captures vidéo de l'application, à but
  pédagogique / personnel. « PROGRES » et les marques associées appartiennent à
  leurs propriétaires respectifs.
