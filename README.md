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
3. Première installation (Expo choisit lui-même les versions compatibles) :
   ```
   npm install expo@latest
   npx expo install react react-native expo-router expo-linking expo-constants expo-font expo-linear-gradient expo-secure-store expo-splash-screen expo-status-bar react-native-safe-area-context react-native-screens @expo/vector-icons @react-navigation/bottom-tabs @expo-google-fonts/bricolage-grotesque @expo-google-fonts/plus-jakarta-sans
   npx expo install --fix
   ```
4. Ensuite : `npx expo start` puis scannez le QR code.
