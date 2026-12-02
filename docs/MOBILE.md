# Application mobile Unity Signs (Android et iOS)

Unity Signs utilise Capacitor 8 pour disposer d'une application native Android et iOS tout en conservant l'application Next.js et son backend Vercel.

## Architecture actuelle

- Application mobile : conteneur natif Capacitor.
- Interface : application web Unity Signs hébergée sur Vercel et chargée dans la WebView native.
- API d'analyse : endpoint Next.js `/api/analyze` hébergé sur Vercel.
- Authentification et données : Supabase.
- Identifiant Android/iOS : `com.unitysigns.app`.

**Important — étape de préparation, pas encore une version publiable :** le projet Next.js utilise des routes serveur (dont `/api/analyze`). Il ne peut donc pas être exporté tel quel en site statique pour être embarqué dans Capacitor. La configuration actuelle charge l'URL HTTPS de production dans la WebView pour permettre les premiers essais sur appareils. Les fonctions Gemini et Supabase nécessitent une connexion Internet. La page locale de secours ne remplace pas l'application et ne rend pas les analyses disponibles hors ligne. Avant une soumission aux stores, il faudra fournir une véritable interface mobile embarquée dans le binaire et utiliser Vercel comme backend. Une simple WebView distante risque de ne pas satisfaire les critères de fonctionnalité minimale d'Apple ; cette configuration ne doit donc pas être considérée comme prête pour l'App Store.

## Prérequis

- Node.js 22 ou supérieur et npm.
- Android : Android Studio et Android SDK.
- iOS : macOS, Xcode et CocoaPods.
- Une URL HTTPS stable pour le site Unity Signs déployé sur Vercel.

## Adresse du site et prévisualisation mobile

L'adresse de production connue est :

`https://unity-signs-app.vercel.app`

Elle est enregistrée comme valeur par défaut de prévisualisation. Pour afficher temporairement le site dans le conteneur Capacitor pendant les essais, activer explicitement le mode distant :

```bash
export CAPACITOR_REMOTE_PREVIEW=true
export CAPACITOR_SERVER_URL="https://unity-signs-app.vercel.app"
```

Sous PowerShell :

```powershell
$env:CAPACITOR_REMOTE_PREVIEW = "true"
$env:CAPACITOR_SERVER_URL = "https://unity-signs-app.vercel.app"
```

**Ne pas activer ce mode pour une version envoyée aux stores.** La documentation Capacitor précise que `server.url` sert au live reload et n'est pas destiné à la production. En mode normal, Capacitor charge les fichiers locaux de `mobile-web/`. Cette page est actuellement un écran de secours, pas encore l'interface complète Unity Signs.

Pour une version réellement publiable, il faut porter l'interface dans un bundle mobile local (ou une app frontend dédiée), tout en gardant les API Next.js/Gemini et Supabase hébergées en ligne. L'architecture Next.js actuelle contient des routes serveur et ne peut pas être simplement exportée comme un site statique complet.

## Installer et générer les projets natifs

À la racine du dépôt :

```bash
npm install
npm run mobile:add:android
npm run mobile:add:ios
npm run mobile:sync
```

Les commandes `mobile:add:android` et `mobile:add:ios` sont à exécuter une seule fois chacune. Elles créent les dossiers natifs `android/` et `ios/`. Le dossier `mobile-web/` est un écran local de secours ; l'application de production est chargée depuis `CAPACITOR_SERVER_URL`.

Ouvrir les projets :

```bash
npm run mobile:android
npm run mobile:ios
```

Ou directement avec Android Studio et Xcode en ouvrant les dossiers `android/` et `ios/`.

## Permissions et caméra

Le flux vidéo doit être testé sur appareils physiques Android et iPhone. Vérifier les autorisations caméra et microphone, la sélection/importation vidéo, les formats acceptés et le comportement lorsque l'autorisation est refusée. Ne pas demander une permission avant que l'utilisateur lance une fonction qui en a besoin.

La caméra et l'import vidéo sont des fonctions essentielles de Unity Signs. Une validation sur appareils réels est obligatoire avant publication.

## Préparation des stores

### Google Play

1. Vérifier le nom, l'icône, les captures d'écran, la description et l'adresse de support.
2. Configurer la signature de l'application et protéger les clés de signature.
3. Générer un Android App Bundle (AAB) de release depuis Android Studio.
4. Compléter la fiche Play Console, la déclaration de confidentialité, la section sécurité des données et la classification du contenu.
5. Tester une version interne puis une version fermée avant la production.

### Apple App Store

1. Ouvrir le projet iOS sur macOS avec Xcode.
2. Configurer l'équipe de signature Apple, le bundle identifier et les icônes.
3. Vérifier les descriptions d'utilisation caméra/microphone et les liens de confidentialité.
4. Archiver une version Release, puis l'envoyer via App Store Connect / TestFlight.
5. Compléter la fiche App Store et répondre aux exigences de revue Apple.

## Points bloquants avant publication

- Confirmer l'URL publique réelle de production et la configurer dans `CAPACITOR_SERVER_URL`.
- Générer et committer les projets natifs Android/iOS sur un poste équipé des outils correspondants.
- Ajouter les icônes natives aux tailles exigées par les stores.
- Tester caméra, microphone, import vidéo, navigation, clavier, connexion et réinitialisation du mot de passe sur appareils physiques.
- Préparer les pages de confidentialité et les déclarations de collecte/traitement des données.
- Vérifier les règles des stores : une simple WebView sans expérience mobile utile peut être refusée. Unity Signs doit démontrer une valeur mobile réelle, notamment son parcours caméra/vidéo et ses interactions natives.
- Prévoir une stratégie de mise à jour : l'interface distante peut être mise à jour sur Vercel, mais les changements natifs nécessitent une nouvelle version soumise aux stores.

## Commandes disponibles

- `npm run mobile:add:android` : crée le projet Android (une seule fois).
- `npm run mobile:add:ios` : crée le projet iOS (une seule fois).
- `npm run mobile:sync` : synchronise Capacitor avec les plateformes natives.
- `npm run mobile:android` : ouvre Android Studio.
- `npm run mobile:ios` : ouvre Xcode (sur macOS).
