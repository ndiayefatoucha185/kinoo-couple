// Charge le fichier .env s'il existe (en local). Sur un hébergeur, les variables viennent de ses réglages.
try {
  process.loadEnvFile('.env');
} catch {
  /* pas de fichier .env : on utilise les variables déjà définies */
}
