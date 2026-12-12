# Kinoo Couple

Application mobile (iPhone + Android) avec son propre serveur.

- `server/` : serveur Express + PostgreSQL (comptes, code couple, « je pense à toi », humeur, flamme)
- `app/` : application Expo (React Native), écrans fidèles aux maquettes

## Lancer le serveur (sur votre ordinateur)
1. Créez une base PostgreSQL neuve (ex. un nouveau projet Supabase « kinoo-couple »).
2. `cd server && cp .env.example .env` puis remplissez `DATABASE_URL` et `JWT_SECRET` (dans le fichier, pas dans le chat).
3. `npm install && npm run migrate && npm run dev`

## Lancer l'app sur votre téléphone
1. Installez **Expo Go** sur le téléphone.
2. `cd app && cp .env.example .env` et mettez l'adresse du serveur dans `EXPO_PUBLIC_API_URL`.
3. `npm install && npx expo install --fix && npx expo start` puis scannez le QR code.
