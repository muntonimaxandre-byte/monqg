# Mon QG, web app privée (Cloudflare Workers + D1)

Une application **à toi seul** : connexion par identifiant et mot de passe, données stockées dans ta base Cloudflare, hébergement gratuit, installable comme appli sur ton ordinateur.

## Structure du projet

```
mon-qg/
  public/            tout ce que voit le navigateur (protégé par la connexion, sauf la page /login)
    index.html       l'application
    login.*          la page de connexion
    css/app.css      le style
    js/app.js        la logique de l'appli
    js/data-*.js     les contenus modifiables (citations, idées, envies, hooks)
    js/platform.js   la liaison avec le serveur
    js/backup.js     sauvegarde, import, déconnexion
  src/index.js       le serveur : connexion, sessions, API, en-têtes de sécurité
  migrations/        la création de la base de données
  scripts/set-password.mjs   génère le hash de ton mot de passe
  wrangler.jsonc     la configuration Cloudflare
```

## 1. Prérequis

- Node.js 20 ou plus récent, Git
- Un compte **GitHub** et un compte **Cloudflare** (gratuits), avec la **double authentification activée sur les deux**

## 2. Installation

```bash
npm install
```

## 3. Test en local (facultatif mais conseillé)

```bash
cp .dev.vars.example .dev.vars        # puis édite APP_USER
npm run set-password                  # tape ton mot de passe, copie la ligne "pbkdf2$..." dans .dev.vars (PASSWORD_HASH=...)
npm run db:local
npm run dev                           # ouvre http://localhost:8787
```

## 4. Déploiement sur Cloudflare

```bash
npx wrangler login
npx wrangler d1 create mon-qg-db --location weur     # Europe de l'Ouest
```
Copie le `database_id` affiché dans `wrangler.jsonc` (remplace `REMPLACE_PAR_TON_ID`). Puis :

```bash
npm run db:remote                       # crée les tables
npm run deploy                          # met l'appli en ligne (elle répond "configuration manquante" tant que les secrets ne sont pas là : c'est normal)
npx wrangler secret put APP_USER        # ton identifiant
npm run set-password                    # génère le hash de ton mot de passe
npx wrangler secret put PASSWORD_HASH   # colle la ligne "pbkdf2$sha256$..." entière
```
Ton adresse : `https://mon-qg.<ton-sous-domaine>.workers.dev` (affichée à la fin du déploiement).

## 5. Premier usage

1. Ouvre l'adresse, connecte-toi.
2. Dans ta version locale actuelle, clique sur **💾 Sauvegarder** (ça télécharge un fichier). Ici, clique sur **📂 Importer** et choisis ce fichier : tu retrouves tout.
3. **Installer comme appli sur ton ordinateur** : dans Chrome ou Edge, clique sur l'icône « Installer » à droite de la barre d'adresse (ou menu ⋮ > « Installer Mon QG »).

## 6. Mises à jour et GitHub

```bash
git init && git add . && git commit -m "Mon QG"
```
Crée un dépôt **privé** sur GitHub et pousse-le. Pour redéployer après une modification : `npm run deploy`. Tu peux aussi connecter le dépôt dans le tableau de bord Cloudflare (Workers & Pages > mon-qg > Settings > Builds) pour un déploiement automatique à chaque `git push`.

## 7. Sécurité

**Ce qui est en place**
- Aucune inscription : un seul compte, défini par des secrets Cloudflare (jamais dans le code).
- Mot de passe haché avec PBKDF2-SHA256 + sel unique ; il n'est enregistré nulle part en clair.
- Sessions : jeton aléatoire de 256 bits, seule son empreinte est stockée ; cookie `__Host-` `Secure` `HttpOnly` `SameSite=Strict` ; expiration après 7 jours d'inactivité (30 jours maximum) ; révocation à la déconnexion.
- Anti force brute : 5 échecs par IP ou 25 échecs au total en 15 minutes = blocage temporaire ; message d'erreur identique pour un mauvais identifiant ou un mauvais mot de passe ; comparaisons à temps constant.
- Anti CSRF : cookie SameSite strict + vérification de l'en-tête `Origin` + en-tête `X-QG` obligatoire sur les écritures.
- Tout le site (code et données) est derrière la connexion ; seules la page de connexion et les fichiers d'installation sont publics.
- En-têtes : CSP stricte (aucun script en ligne), HSTS, anti-clickjacking, `nosniff`, `Referrer-Policy: no-referrer`, pas de cache partagé.
- Requêtes SQL paramétrées, taille des données limitée, validation du format, écritures avec contrôle de version (pas d'écrasement entre deux appareils).
- Journal des connexions (table `audit`).

**Ce que toi, tu dois faire**
- Choisis une **phrase de passe longue et unique** (gestionnaire de mots de passe conseillé).
- Double authentification sur GitHub et Cloudflare, dépôt GitHub **privé**, ne publie jamais `.dev.vars`.
- Mets à jour de temps en temps : `npm update`, puis `npm run deploy`.
- Le choix « mot de passe seul » repose donc entièrement sur la qualité de ta phrase de passe. Une double authentification pourra être ajoutée plus tard.

**Commandes utiles**
```bash
# 20 derniers événements de connexion
npx wrangler d1 execute mon-qg-db --remote --command "SELECT datetime(ts,'unixepoch') AS quand, event, ip FROM audit ORDER BY id DESC LIMIT 20"
# Déconnecter tous les appareils
npx wrangler d1 execute mon-qg-db --remote --command "DELETE FROM sessions"
# Débloquer après trop d'échecs
npx wrangler d1 execute mon-qg-db --remote --command "DELETE FROM login_attempts"
```
**Changer de mot de passe** : `npm run set-password`, puis `npx wrangler secret put PASSWORD_HASH`, puis déconnecte tous les appareils (commande ci-dessus).

## 8. Sauvegardes

- Bouton **💾 Sauvegarder** dans l'appli (un fichier sur ton ordinateur), à faire régulièrement.
- Export direct : ouvre `/api/export` une fois connecté.
- D1 propose aussi un retour en arrière : `npx wrangler d1 time-travel info mon-qg-db`.

## 9. Dépannage

| Symptôme | Cause et solution |
|---|---|
| « Configuration manquante » (503) | Les secrets `APP_USER` et `PASSWORD_HASH` ne sont pas définis (étape 4). |
| Erreur 1102 / « Worker exceeded resource limits » à la connexion | Le hachage dépasse le temps de calcul du plan gratuit. Régénère avec moins d'itérations : `npm run set-password -- --iter=50000`, remets le secret, et garde une phrase de passe très longue. |
| « Trop de tentatives » | Attends 15 minutes ou utilise la commande de déblocage. |
| Boucle sur la page de connexion en local | Utilise `http://localhost:8787` (pas une autre adresse). |
| Les données ne se sauvegardent pas | Vérifie la connexion ; si la session a expiré, la page te renvoie vers /login. |

## 10. Limites

- Plan gratuit Cloudflare : quotas quotidiens largement suffisants pour un usage personnel (vérifie les chiffres actuels sur la page des tarifs de Cloudflare).
- Les fonctions qui s'appuyaient sur Claude (phrases libres dans la barre d'ajout, plans sur mesure, citations par thème) sont désactivées : la barre d'ajout garde les commandes simples (`150`, `envie: …`, `idée: …`, `note: …`, `citation: … - auteur`).
- La dictée vocale 🎤 fonctionne dans Chrome et Edge.
