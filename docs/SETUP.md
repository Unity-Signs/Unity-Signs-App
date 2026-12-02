# Configuration des services Unity Signs

## 1. Analyse d'image expérimentale (Gemini)

1. Créer une clé dans [Google AI Studio](https://aistudio.google.com/apikey).
2. Copier `.env.example` vers `.env.local`.
3. Renseigner `GEMINI_API_KEY`.
4. Redémarrer Next.js.

Le endpoint `POST /api/analyze` envoie uniquement une image fixe après action volontaire de l'utilisateur. La clé reste côté serveur. Le modèle utilisé est `gemini-2.5-flash-lite`, qui dispose d'un niveau gratuit avec quotas susceptibles d'évoluer. Attention : les données envoyées sur le niveau gratuit peuvent être utilisées par Google pour améliorer ses produits selon ses conditions. Ne pas envoyer de visages identifiables, d'images sensibles ou de données personnelles sans consentement adapté. Voir https://ai.google.dev/gemini-api/docs/pricing et https://ai.google.dev/gemini-api/terms.

**Ce prototype ne traduit pas la LSF.** Une image isolée ne contient pas les mouvements, les transitions, les expressions faciales ni la grammaire nécessaires. L'analyse est une observation visuelle expérimentale, jamais une traduction fiable.

## 2. Base de données Supabase et comptes utilisateurs

1. Créer un projet sur https://supabase.com.
2. Exécuter le SQL de `supabase/migrations/202612020001_translation_history.sql` dans SQL Editor.
3. Renseigner dans `.env.local` :
   - `SUPABASE_URL` : URL du projet.
   - `SUPABASE_SERVICE_ROLE_KEY` : clé secrète service_role (jamais côté client).
   - `SESSION_SECRET` : secret aléatoire d'au moins 32 caractères (`openssl rand -base64 48`).
4. Redémarrer l'application.

L'API d'historique existante continue de fonctionner en mode invité avec un cookie HttpOnly. L'authentification facultative utilise Supabase Auth côté navigateur (`NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Ne jamais exposer `SUPABASE_SERVICE_ROLE_KEY` dans une variable `NEXT_PUBLIC_*`.\n\nLa migration `supabase/migrations/202612020002_user_saved_data.sql` crée les tables `saved_translations` et `learning_progress` avec Row Level Security : chaque utilisateur ne peut accéder qu'à ses propres données. Les visiteurs peuvent utiliser l'application sans compte ; l'historique local reste sur leur appareil. La page `/connexion` propose deux sections distinctes : création de compte et connexion, ainsi que la réinitialisation du mot de passe.\n\nDans Supabase Dashboard > Authentication > URL Configuration, définir l'URL du site en production et ajouter l'URL `/connexion` aux redirections autorisées (ainsi que `http://localhost:3000/connexion` en développement). Configurer également le modèle d'e-mail de confirmation.

## 3. PWA

Le manifeste Next.js et le service worker sont dans `app/manifest.ts` et `public/sw.js`. Servir l'application en HTTPS en production. Tester l'installation sur Chrome/Android et Safari/iOS. Vérifier les icônes et les critères d'installation avec Lighthouse.

## 4. Vérifications

```bash
npm install
npm run build
```

Tester caméra et installation sur HTTPS ou localhost. Vérifier les permissions caméra et supprimer les images de test après usage.
