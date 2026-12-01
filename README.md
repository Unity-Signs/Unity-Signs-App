# Unity Signs

Application web mobile-first pour découvrir les langues des signes et expérimenter un parcours de traduction.

## Stack
- Next.js 15 / React 19 / TypeScript
- Tailwind CSS
- Déploiement cible : Vercel

## Démarrer en local
```bash
npm install
npm run dev
```
Ouvrir http://localhost:3000.

## Déploiement Vercel
1. Importer le dépôt GitHub `preciliacoquelin-netizen/Unity-Signs` dans Vercel.
2. Framework Preset : Next.js (détection automatique).
3. Build Command : `npm run build`.
4. Déployer. Aucun secret ou variable d'environnement n'est requis pour ce prototype.

## État fonctionnel et limites honnêtes du MVP
- Navigation responsive et identité graphique celadon / orange.
- Dictionnaire de démonstration, filtres et sélection de langue.
- Accès caméra navigateur via `getUserMedia` (HTTPS ou localhost requis).
- Historique temporaire en mémoire de session.
- Parcours de traduction simulé explicitement comme démonstration.

**La reconnaissance automatique de la langue des signes et la génération de vidéos signées ne sont pas encore implémentées.** Les entrées du dictionnaire sont des contenus éditoriaux provisoires, pas des vidéos de signes validées. Il faudra intégrer un corpus de vidéos validées par des locuteurs sourds/natifs et entraîner ou connecter un modèle distinct pour chaque langue avant de présenter la traduction comme fiable.

## Prochaines étapes techniques
1. Construire un corpus consentant, équilibré et annoté par langue.
2. Ajouter un service de reconnaissance vidéo (pose des mains, visage, corps et séquences temporelles).
3. Retourner une transcription avec score de confiance et possibilité de correction.
4. Traduire entre langues via une représentation intermédiaire validée, puis produire la restitution signée à partir de vidéos ou d'un avatar adapté.
5. Ajouter Supabase pour comptes, favoris, historique et stockage des médias.
6. Ajouter tests automatisés, politique de confidentialité et consentement caméra.

## Accessibilité et éthique
La traduction doit être testée avec des personnes sourdes et des locuteurs de chaque langue concernée. Ne pas utiliser ce prototype pour des décisions médicales, juridiques ou d'urgence. La vidéo caméra est traitée localement par le navigateur dans cette version et n'est pas envoyée à un serveur.
