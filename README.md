# Guitare

Petite application web personnelle (PWA pour iPhone) qui centralise mon apprentissage de la guitare :

- **Accueil** : 2 morceaux du jour tirés au sort (en favorisant ceux pas joués depuis longtemps) avec une case « Joué aujourd'hui », les morceaux en cours d'apprentissage, et un bloc-notes libre.
- **Bibliothèque** : les morceaux que je connais, avec liens (tab, vidéo…), tags, recherche, filtre par tags, export JSON et déconnexion.

Un seul utilisateur autorisé (connexion par e-mail + mot de passe, compte créé à la main dans Supabase).

## Stack

Next.js (App Router) + TypeScript, Tailwind CSS, Supabase (Postgres + Auth), Vitest, hébergé sur Vercel.

## Lancer en local

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
cp .env.example .env.local   # puis remplir les valeurs (voir ci-dessous)
npm run dev                  # http://localhost:3000
```

| Commande                      | Rôle                                                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                 | serveur de développement                                                                                                        |
| `npm run build` / `npm start` | build de production / le lancer                                                                                                 |
| `npm run lint`                | ESLint                                                                                                                          |
| `npm run typecheck`           | vérification TypeScript                                                                                                         |
| `npm test`                    | tests Vitest (`npx vitest run src/lib/dates.test.ts` pour un seul fichier, `npx vitest run -t "nom du test"` pour un seul test) |
| `npm run format`              | formatage Prettier                                                                                                              |

## Variables d'environnement

| Variable                               | Valeur                                                                     |
| -------------------------------------- | -------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | URL du projet Supabase (_Project Settings → API_)                          |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | clé publique `sb_publishable_…` (ou clé `anon` sur un ancien projet)       |
| `ALLOWED_EMAIL`                        | la seule adresse autorisée à se connecter (jamais préfixée `NEXT_PUBLIC_`) |

## Base de données

Le schéma est dans [`supabase/migrations/`](supabase/migrations). Pour l'appliquer : Supabase → **SQL Editor** → coller le contenu du fichier → **Run**. Les migrations déjà appliquées ne sont jamais modifiées : tout changement passe par un nouveau fichier numéroté (`0002_…sql`).

Chaque table est protégée par RLS (Row Level Security : Postgres ne renvoie que les lignes de l'utilisateur connecté).

## Configuration Supabase (une seule fois)

1. **Authentication → Users → Add user → Create new user** : mon adresse e-mail et un mot de passe, cocher _Auto Confirm User_.
2. **Authentication → Sign In / Providers** : désactiver _Allow new users to sign up_ ; garder _Email_ activé.

## Déploiement (Vercel)

Le dépôt GitHub est importé dans Vercel (_Add New → Project_), avec les 3 variables d'environnement ci-dessus. Chaque push sur `main` redéploie ; chaque branche a son adresse de prévisualisation.

## Installer sur iPhone

Ouvrir l'adresse Vercel dans Safari → **Partager** → **Sur l'écran d'accueil**. Se connecter dans l'app installée avec son e-mail et son mot de passe.

## Organisation du code

- `src/lib/` : logique pure testée (tirage du jour, dates à l'heure de Paris, liens, tags, validation) + clients Supabase et vérification de session (`requireUser`).
- `src/data/` : lectures en base (côté serveur).
- `src/actions/` : Server Actions (écritures), chacune revérifie la session.
- `src/components/` : composants d'interface.
- `src/app/` : pages (`(app)/` = pages protégées avec barre d'onglets), `login`, `api/export`.
- `src/proxy.ts` : rafraîchit la session et redirige vers `/login` sans session.
- `design/icon.svg` : source de l'icône (PNG générés dans `public/icons/`).
