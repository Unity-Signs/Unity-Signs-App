# Unity Signs

Application web mobile-first pour découvrir la langue des signes française (LSF) et expérimenter des outils d'accessibilité.

## Stack
- Next.js 15 / React 19 / TypeScript
- Tailwind CSS
- PWA : manifeste Next.js et service worker
- Application mobile Android/iOS : Capacitor (voir [docs/MOBILE.md](docs/MOBILE.md))
- Services optionnels : Google Gemini API et Supabase

## Démarrer en local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvrir http://localhost:3000. Les fonctionnalités serveur sont activées après configuration des variables décrites dans [docs/SETUP.md](docs/SETUP.md).

## Fonctionnalités présentes
- Navigation responsive et dictionnaire de démonstration LSF.
- Accès caméra via `getUserMedia` (HTTPS ou localhost requis).
- Analyse visuelle expérimentale d'une image fixe par Gemini (activation par clic explicite et clé API côté serveur).
- Historique conservé localement, avec synchronisation Supabase facultative par session anonyme signée.
- Manifeste PWA et service worker avec cache de l'application et page hors connexion.

## Limites importantes

**L'application ne traduit pas automatiquement la LSF.** Le modèle Gemini branché ici fournit uniquement une observation visuelle expérimentale d'une image fixe. Il ne peut pas déduire de manière fiable une phrase signée : les mouvements, les transitions, les expressions du visage, le corps et la grammaire sont indispensables.

La reconnaissance LSF réelle nécessitera un jeu de données vidéo annoté et consenti, une évaluation par des personnes sourdes et des locuteurs LSF, puis un modèle temporel spécialisé. La restitution en signes nécessitera également une bibliothèque de vidéos validées ou un avatar adapté.

Le niveau gratuit Gemini est soumis à des quotas et à des conditions de confidentialité spécifiques : les données soumises sur le niveau gratuit peuvent être utilisées pour améliorer les produits Google. Ne pas envoyer de données personnelles ou d'images sensibles sans consentement et analyse juridique adaptés.

## Application mobile Android et iOS

La base Capacitor est configurée. Voir [docs/MOBILE.md](docs/MOBILE.md) pour définir l'URL de production, générer les projets natifs Android/iOS et préparer les publications Google Play et App Store. Les projets natifs doivent être générés avec Android Studio et Xcode ; ils ne sont pas encore compilés ni publiés.

## Configuration et déploiement

Voir [docs/SETUP.md](docs/SETUP.md) pour :
1. Configurer la clé Gemini.
2. Créer le projet Supabase et exécuter la migration SQL.
3. Définir les secrets serveur sur Vercel.

Déployer sur Vercel avec le preset Next.js. Les variables serveur ne doivent jamais être préfixées par `NEXT_PUBLIC_`. Utiliser HTTPS en production pour la caméra et l'installation PWA.

## Accessibilité et éthique

La traduction doit être testée avec des personnes sourdes et des locuteurs de la LSF. Ne pas utiliser ce prototype pour des décisions médicales, juridiques ou d'urgence. La caméra reste locale tant que l'utilisateur ne déclenche pas l'analyse ; une image fixe est alors envoyée au fournisseur IA configuré.
