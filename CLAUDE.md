# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Petite App Guitare

Ce fichier explique à Claude Code ce qu'on construit, avec quels outils, et comment travailler avec moi.

---

## 1. Qui je suis et comment travailler avec moi

- Je m'appelle Samuel. Je débute en développement web. Je connais Git et GitHub, mais pas React, Next.js, TypeScript ni Supabase.
- **Parle-moi en français**, simplement, sans jargon non expliqué. Quand tu utilises un terme technique pour la première fois (composant, Server Action, RLS, migration…), explique-le en une phrase.
- **Avance par petites étapes.** Avant chaque étape, dis-moi en 2 ou 3 phrases ce que tu vas faire et pourquoi. Après, dis-moi ce qui a changé et comment le vérifier moi-même (quelle commande lancer, quelle page ouvrir, quoi cliquer).
- **Demande-moi avant tout choix important** : ajouter une dépendance, changer la structure des données, modifier ce cahier des charges, supprimer des fichiers, ou toute action hors du dépôt (créer un compte, toucher à la base de production, modifier des réglages Vercel/Supabase). Propose une option recommandée, je valide.
- Quand une action doit être faite **par moi** (dans le tableau de bord Supabase ou Vercel, dans mes mails, sur mon iPhone), donne-moi des instructions pas à pas, numérotées, avec le nom exact des boutons et menus. Si tu n'es pas sûr de l'interface actuelle, dis-le.
- Si une erreur survient, explique sa cause probable avant de corriger.
- Ne fais pas plus que ce qui est demandé : pas de fonctionnalités en plus « au cas où ».

---

## 2. Le projet en bref

Une petite application web personnelle, **pour moi seul**, qui centralise mon apprentissage de la guitare.

- **Mobile d'abord** : je l'utilise surtout sur iPhone, ajoutée à l'écran d'accueil (PWA).
- **Interface entièrement en français.**
- **Simple, propre, épurée.** Peu d'écrans, gros boutons faciles à toucher, lisible en mode clair et sombre.
- Un seul utilisateur : moi. Personne d'autre ne doit pouvoir se connecter ni lire mes données.

### Deux onglets (barre de navigation en bas de l'écran)

#### Onglet « Accueil » (page d'arrivée)

De haut en bas :

1. **Morceaux du jour**
   - 2 morceaux tirés au sort chaque jour parmi les morceaux de ma bibliothèque (les morceaux que je connais).
   - Le tirage est **stable pour la journée** : si je recharge la page, ce sont les mêmes 2 morceaux.
   - Le tirage **favorise les morceaux que je n'ai pas joués récemment** (voir section 7).
   - Chaque morceau a une case **« Joué aujourd'hui »**. La cocher enregistre une entrée dans l'historique de pratique ; la décocher la retire.
   - Chaque morceau affiche son titre, l'artiste, ses tags et ses liens (ouvrables d'un toucher).
   - S'il y a moins de 2 morceaux dans la bibliothèque, afficher ce qu'il y a, avec un message d'encouragement à en ajouter.

2. **En cours d'apprentissage**
   - Liste des morceaux que j'apprends en ce moment. J'en ajoute librement (mêmes champs qu'un morceau de bibliothèque, seul le titre est obligatoire).
   - Une action **« Je le connais ! »** marque le morceau comme appris : il quitte cette liste et entre dans la bibliothèque (il devient alors éligible au tirage du jour).
   - Je peux aussi modifier ou supprimer un morceau en cours.

3. **Notes**
   - Une zone de texte libre pour noter ce que je veux apprendre ensuite et mes ressources (cours, techniques, liens). Ce ne sont **pas** des morceaux.
   - Sauvegarde automatique (après une courte pause de frappe) avec un petit indicateur « Enregistré ».
   - Les URL dans le texte deviennent des liens cliquables à l'affichage.

#### Onglet « Bibliothèque »

- Liste des morceaux que je connais, triée par titre (ou par date d'ajout, à choisir dans un petit menu).
- **Ajout rapide** : un bouton bien visible ouvre un formulaire court. Seul le titre est obligatoire.
- Champs d'un morceau :
  - **Titre** (obligatoire)
  - **Artiste** (facultatif)
  - **Liens** (zéro, un ou plusieurs) : tablature Songsterr, vidéo YouTube, ou autre. L'app reconnaît le type à partir de l'adresse et affiche une petite icône ou étiquette (« Tab », « Vidéo », « Lien »).
  - **Tags** (zéro ou plusieurs) : par exemple `open D`, `drop D`, `électrique`, `acoustique`, `rock`, `blues`. Lors de la saisie, proposer les tags déjà utilisés pour éviter les doublons (`Blues` et `blues` sont le même tag : enregistrer en minuscules).
- **Recherche** par titre ou artiste (champ en haut de la liste).
- **Filtre par tag** : des puces cliquables ; on peut en sélectionner plusieurs (un morceau doit avoir tous les tags sélectionnés).
- Modifier et supprimer un morceau (avec confirmation avant suppression).
- **Pas** de niveau de maîtrise, **pas** de notes personnelles sur les morceaux. Ne pas les ajouter.

#### Ailleurs

- Un bouton **« Exporter mes données (JSON) »** (par exemple dans un petit menu ou en bas de la Bibliothèque) qui télécharge un fichier `guitare-export-AAAA-MM-JJ.json` contenant tous mes morceaux, l'historique de pratique, les tirages et les notes.
- Un bouton **« Se déconnecter »**.

---

## 3. Stack technique

| Rôle | Outil |
|---|---|
| Framework | **Next.js** (App Router) + **TypeScript** |
| Style | **Tailwind CSS** |
| Base de données + authentification | **Supabase** (Postgres + Auth), via `@supabase/supabase-js` et `@supabase/ssr` |
| Hébergement | **Vercel** (déploiement automatique depuis GitHub) |
| Tests | **Vitest** |
| Qualité | **ESLint** + **Prettier** |
| Gestionnaire de paquets | **npm** |

Règles :
- Utilise les **versions stables actuelles** et **vérifie la documentation officielle à jour** (Next.js, Supabase, Vercel) avant d'écrire du code d'intégration : ces outils évoluent vite (noms de fichiers comme `middleware.ts`/`proxy.ts`, noms des clés Supabase, etc.). Si la doc contredit ce fichier sur un détail technique, suis la doc et préviens-moi.
- Garde les dépendances au minimum. Pas de bibliothèque de composants lourde. Demande-moi avant d'en ajouter une.
- Privilégie les **Server Components** et les **Server Actions** de Next.js pour lire et écrire les données. N'utilise des composants client (`"use client"`) que là où il faut de l'interactivité (cases à cocher, formulaires, recherche, zone de notes).

---

## 4. Structure du projet (cible)

```
.
├── CLAUDE.md
├── README.md
├── .env.example            # liste des variables, sans valeurs secrètes
├── .env.local              # mes vraies valeurs (JAMAIS commité)
├── supabase/
│   └── migrations/
│       └── 0001_init.sql   # schéma + RLS (je le colle dans l'éditeur SQL de Supabase)
├── public/
│   └── icons/              # icônes PWA (192, 512, apple-touch-icon 180)
└── src/
    ├── app/
    │   ├── layout.tsx          # layout racine, métadonnées, viewport iOS
    │   ├── manifest.ts         # manifeste PWA
    │   ├── login/page.tsx      # connexion par e-mail (lien magique + code)
    │   ├── auth/confirm/route.ts  # callback du lien magique
    │   ├── (app)/
    │   │   ├── layout.tsx      # vérifie la session + barre d'onglets en bas
    │   │   ├── page.tsx        # Accueil
    │   │   └── bibliotheque/page.tsx
    │   └── api/export/route.ts # export JSON
    ├── components/             # petits composants réutilisables (SongCard, TagPicker, TabBar…)
    ├── lib/
    │   ├── supabase/           # clients Supabase (serveur, navigateur) + rafraîchissement de session
    │   ├── daily-draw.ts       # logique pure du tirage du jour
    │   ├── daily-draw.test.ts
    │   ├── dates.ts            # « aujourd'hui » dans le fuseau Europe/Paris
    │   ├── links.ts            # détection du type de lien (Songsterr / YouTube / autre)
    │   └── links.test.ts
    ├── actions/                # Server Actions (songs, practice, notes, auth)
    └── types/                  # types TypeScript (dont types générés depuis Supabase si utile)
    (+ middleware.ts ou proxy.ts selon la version de Next.js, pour rafraîchir la session)
```

Principes :
- **Petits composants**, un rôle chacun. Si un fichier dépasse ~150 lignes, propose de le découper.
- La **logique métier pure** (tirage, dates, liens) vit dans `src/lib/`, sans dépendance à React ni à Supabase, pour pouvoir la tester facilement.
- Noms de code (variables, fonctions, fichiers) en **anglais** ; textes affichés en **français**.

---

## 5. Modèle de données (Supabase / Postgres)

Fichier `supabase/migrations/0001_init.sql`. Point de départ à relire avec moi avant de l'appliquer :

```sql
-- Morceaux : en cours d'apprentissage OU connus (bibliothèque)
create table public.songs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title       text not null check (char_length(trim(title)) > 0),
  artist      text,
  links       text[] not null default '{}',   -- URLs (Songsterr, YouTube, autre)
  tags        text[] not null default '{}',   -- en minuscules
  status      text not null default 'learning' check (status in ('learning', 'known')),
  learned_at  timestamptz,                     -- rempli quand status passe à 'known'
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index songs_user_status_idx on public.songs (user_id, status);
create index songs_tags_idx on public.songs using gin (tags);

-- Historique de pratique : une ligne par morceau joué et par jour
create table public.practice_log (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  song_id    uuid not null references public.songs(id) on delete cascade,
  played_on  date not null,
  created_at timestamptz not null default now(),
  unique (user_id, song_id, played_on)
);

-- Tirage du jour : mémorisé pour rester stable toute la journée
create table public.daily_picks (
  user_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day       date not null,
  position  smallint not null check (position between 1 and 2),
  song_id   uuid not null references public.songs(id) on delete cascade,
  primary key (user_id, day, position),
  unique (user_id, day, song_id)
);

-- Notes libres : une seule ligne par utilisateur
create table public.notes (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  content    text not null default '',
  updated_at timestamptz not null default now()
);

-- Sécurité au niveau des lignes (RLS) : chacun ne voit et ne modifie que ses lignes
alter table public.songs        enable row level security;
alter table public.practice_log enable row level security;
alter table public.daily_picks  enable row level security;
alter table public.notes        enable row level security;

create policy "own rows" on public.songs
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.practice_log
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.daily_picks
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.notes
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- updated_at automatique
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create trigger songs_updated_at before update on public.songs
  for each row execute function public.set_updated_at();
create trigger notes_updated_at before update on public.notes
  for each row execute function public.set_updated_at();
```

Remarques :
- « Bibliothèque » = `songs` où `status = 'known'`. « En cours » = `status = 'learning'`. « Je le connais ! » = passer `status` à `known` et remplir `learned_at`.
- Un morceau supprimé disparaît aussi de l'historique et des tirages (`on delete cascade`).
- Tout changement de schéma ultérieur = **nouveau fichier de migration** numéroté (`0002_…sql`), jamais de modification d'une migration déjà appliquée. Demande-moi avant.

---

## 6. Authentification : moi seul

Connexion **sans mot de passe** par e-mail (Supabase Auth, « magic link »), avec plusieurs verrous :

1. **Liste autorisée côté app** : la variable `ALLOWED_EMAIL` contient mon adresse. L'action de connexion (côté serveur) refuse toute autre adresse avec un message neutre, sans appeler Supabase.
2. **Pas de création de compte** : appeler `signInWithOtp` avec `shouldCreateUser: false`. Mon compte est créé une seule fois à la main dans Supabase (voir section 9), puis les inscriptions sont désactivées dans les réglages Supabase.
3. **RLS** : même connecté, un utilisateur ne peut lire et écrire que les lignes où `user_id` = son identifiant (section 5).
4. **Protection des pages** : toutes les pages sauf `/login` et `/auth/*` redirigent vers `/login` sans session valide. Le layout `(app)` revérifie la session côté serveur et que l'e-mail est bien `ALLOWED_EMAIL`.
5. **Server Actions et routes API** : le layout ne les protège pas (elles sont appelables directement). Chacune revérifie la session et `ALLOWED_EMAIL` via une fonction commune (`requireUser()`).

⚠️ **Piège iPhone + PWA** : sur iOS, un lien magique cliqué dans l'app Mail s'ouvre dans Safari, pas dans l'app installée sur l'écran d'accueil ; la session se retrouve alors dans Safari et pas dans la PWA. Solution à mettre en place :
- Modifier le modèle d'e-mail « Magic Link » dans Supabase pour qu'il contienne **aussi le code à 6 chiffres** (`{{ .Token }}`) en plus du lien.
- Sur la page `/login`, après l'envoi, afficher un champ « Code reçu par e-mail » qui appelle `verifyOtp` (type `email`). Depuis la PWA, je tape le code ; depuis un navigateur, je peux cliquer le lien.
- Régler une durée de session longue pour ne pas devoir me reconnecter souvent.

Ne jamais utiliser la clé secrète / `service_role` de Supabase dans l'app : elle n'est pas nécessaire ici.

---

## 7. Logique du tirage du jour

Fonction **pure** dans `src/lib/daily-draw.ts`, testée avec Vitest :

```ts
pickDailySongs(params: {
  songs: { id: string }[];                     // morceaux 'known'
  lastPlayed: Record<string, string | undefined>; // songId -> date ISO (AAAA-MM-JJ) du dernier « joué »
  today: string;                                // AAAA-MM-JJ (fuseau Europe/Paris)
  seed: string;                                 // ex. `${userId}:${today}`
  count?: number;                               // 2 par défaut
}): string[]                                    // ids choisis, sans doublon
```

Règles :
- **Pondération** : poids = `min(joursDepuisDernierJeu, 30) + 1` ; un morceau jamais joué a le poids maximal (31). Un morceau joué hier a donc très peu de chances de sortir, un morceau oublié depuis un mois a les meilleures chances.
- **Aléatoire déterministe** : générateur pseudo-aléatoire initialisé avec `seed` (par exemple hachage simple + mulberry32). Même entrée → même résultat.
- **Tirage pondéré sans remise** : jamais deux fois le même morceau.
- Moins de `count` morceaux disponibles → renvoyer tous ceux disponibles.

Côté serveur (page Accueil) :

> Toutes les dates « du jour » de l'app (tirage, `practice_log.played_on`, nom du fichier d'export) passent par `src/lib/dates.ts` (fuseau Europe/Paris), jamais par une date UTC.

1. Calculer `today` dans le fuseau **Europe/Paris** (`src/lib/dates.ts`), pas en UTC, pour que la journée change à minuit heure française.
2. Lire `daily_picks` pour `today`. S'il y en a, les utiliser.
3. Sinon, calculer avec `pickDailySongs` et **enregistrer** le résultat dans `daily_picks` (en gérant le cas où deux requêtes arrivent en même temps grâce à la contrainte d'unicité).
4. Si un morceau tiré a été supprimé entre-temps, compléter la place libre avec un nouveau tirage parmi les autres.

Tests minimum (`daily-draw.test.ts`) : déterminisme (même seed = même résultat), seeds différentes = résultats qui varient, pas de doublon, liste vide, liste plus petite que `count`, pondération (sur un grand nombre de seeds, un morceau jamais joué sort nettement plus souvent qu'un morceau joué hier). Tester aussi `dates.ts` (changement de jour à minuit à Paris, heure d'été) et `links.ts`.

---

## 8. Variables d'environnement

`.env.example` (commité, sans valeurs réelles) :

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=   # clé publique « publishable » (ou « anon » sur les anciens projets)
ALLOWED_EMAIL=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- `.env.local` contient mes vraies valeurs en local et est listé dans `.gitignore`.
- Sur Vercel, les mêmes variables sont saisies dans les réglages du projet (avec `NEXT_PUBLIC_SITE_URL` = l'adresse Vercel).
- Les variables `NEXT_PUBLIC_*` sont visibles dans le navigateur : n'y mettre que des valeurs publiques. `ALLOWED_EMAIL` ne doit **pas** être préfixée `NEXT_PUBLIC_`.
- Adapte les noms si la doc Supabase actuelle en recommande d'autres, et préviens-moi.

---

## 9. Mise en place des services (à faire par moi, guide-moi)

Quand on arrive à l'étape concernée, guide-moi pas à pas. Je m'inscris partout **avec mon compte GitHub**.

### Supabase
1. Créer un compte sur supabase.com (« Continue with GitHub »), puis un nouveau projet (région Europe, ex. Paris ou Francfort). Noter le mot de passe de la base dans un endroit sûr.
2. Dans **SQL Editor**, coller et exécuter `supabase/migrations/0001_init.sql`.
3. Dans **Authentication → Users**, ajouter mon utilisateur avec mon adresse e-mail.
4. Dans les réglages d'authentification : **désactiver les nouvelles inscriptions**, garder le fournisseur Email activé, régler la durée de session.
5. Modifier le modèle d'e-mail **Magic Link** pour y ajouter le code `{{ .Token }}` (section 6) et adapter le lien au callback `/auth/confirm` si la doc le recommande.
6. Dans **URL Configuration** : Site URL = l'adresse Vercel ; Redirect URLs = `http://localhost:3000/**` et l'adresse Vercel `/**`.
7. Récupérer l'URL du projet et la clé publique (« publishable » / « anon ») pour `.env.local`.

Note : l'envoi d'e-mails intégré à Supabase est limité (quelques e-mails par heure), suffisant pour moi seul. Pas besoin de configurer un SMTP pour l'instant.

### Vercel
1. Créer un compte sur vercel.com (« Continue with GitHub »), offre gratuite « Hobby ».
2. **Add New → Project**, importer le dépôt GitHub de l'app.
3. Saisir les variables d'environnement (section 8), puis déployer.
4. Chaque push sur `main` redéploie automatiquement ; chaque branche ou pull request a sa propre adresse de prévisualisation.
5. Reporter l'adresse Vercel dans les réglages URL de Supabase.

### iPhone
Ouvrir l'adresse Vercel dans Safari → bouton Partager → « Sur l'écran d'accueil ». Se connecter avec le code à 6 chiffres.

---

## 10. PWA (installable sur l'écran d'accueil)

- `src/app/manifest.ts` : nom « Guitare », nom court, `display: "standalone"`, couleurs de thème et de fond, icônes 192 et 512.
- `apple-touch-icon` 180×180, métadonnées `appleWebApp` (capable, titre, style de barre d'état) et `viewport` (`viewport-fit=cover`) dans `layout.tsx`.
- Respecter les zones sûres de l'iPhone (`env(safe-area-inset-*)`), surtout pour la barre d'onglets en bas.
- Pas de mode hors ligne ni de service worker complexe pour l'instant (demande-moi si tu penses que c'est utile).
- Icônes : propose-moi une icône simple (par ex. un médiator ou une guitare stylisée en SVG) que je valide.

---

## 11. Règles de qualité

- **TypeScript strict** (`"strict": true` et `noUncheckedIndexedAccess`). Pas de `any` ; si c'est vraiment nécessaire, explique pourquoi en commentaire.
- **ESLint + Prettier** configurés. Scripts npm : `dev`, `build`, `start`, `lint`, `format`, `typecheck`, `test`.
- Avant chaque commit : `npm run lint`, `npm run typecheck`, `npm test` doivent passer. Lance `npm run build` à la fin de chaque jalon.
- **Valider les entrées** dans les Server Actions (titre non vide, URLs valides en `http`/`https`, tags nettoyés et en minuscules, longueurs maximales raisonnables).
- **Accessibilité** de base : vrais `<button>` et `<label>`, contrastes suffisants, zones tactiles d'au moins 44 px.
- États vides soignés (« Ta bibliothèque est vide. Ajoute ton premier morceau ! ») et messages d'erreur compréhensibles en français.
- Pas de code mort, pas de `console.log` oublié.

### Git
- **Ne jamais commiter de secret.** `.env.local` (et tout `.env*` sauf `.env.example`) dans `.gitignore` dès le premier commit. Avant chaque commit, vérifie qu'aucune clé ni adresse e-mail personnelle n'est dans les fichiers suivis.
- **Branches de fonctionnalité** : une branche par jalon ou fonctionnalité (`feat/library`, `feat/daily-draw`, `fix/…`), fusionnée dans `main` quand elle fonctionne. Demande-moi avant de fusionner ou de pousser.
- **Conventional Commits**, messages en anglais : `feat: add quick add form to library`, `fix: …`, `test: …`, `docs: …`, `chore: …`, `refactor: …`.
- **Petits commits ciblés** : un changement logique par commit.
- **README à jour** : à chaque jalon, mettre à jour le README (ce que fait l'app, comment l'installer et la lancer en local, variables d'environnement, comment déployer, comment appliquer les migrations).

---

## 12. Plan de construction par jalons

Construis dans cet ordre. **Un jalon = une branche, des petits commits, et un point d'étape avec moi** (ce qui marche, comment le tester, ce qui vient ensuite). Ne passe pas au jalon suivant sans mon accord.

0. **Initialisation** : `create-next-app` (TypeScript, App Router, Tailwind, ESLint, dossier `src/`), Prettier, Vitest, TypeScript strict, `.gitignore`, `.env.example`, README de base, scripts npm. Page d'accueil « Bonjour ».
1. **Supabase et connexion** : je crée le projet Supabase (guide-moi), migration `0001_init.sql`, clients Supabase, page `/login` (lien magique + code), callback, protection des pages, déconnexion, vérification `ALLOWED_EMAIL`.
2. **Mise en page et premier déploiement** : layout mobile, barre d'onglets Accueil / Bibliothèque, thème clair/sombre. Je crée le projet Vercel (guide-moi) et on vérifie la connexion sur mon iPhone.
3. **Bibliothèque** : liste, ajout rapide, modification, suppression, liens avec type détecté (+ tests `links.ts`), tags avec suggestions, recherche, filtre par tags.
4. **En cours d'apprentissage** : section sur l'Accueil, ajout, modification, suppression, action « Je le connais ! ».
5. **Morceaux du jour** : `dates.ts` et `daily-draw.ts` **avec leurs tests d'abord**, puis enregistrement dans `daily_picks`, affichage, case « Joué aujourd'hui » reliée à `practice_log`.
6. **Notes** : zone libre avec sauvegarde automatique et liens cliquables.
7. **Export JSON** : route `/api/export` (session obligatoire, ne renvoie que mes données) + bouton de téléchargement.
8. **PWA** : manifeste, icônes, métadonnées iOS, zones sûres ; test d'installation sur iPhone.
9. **Finitions** : relecture de l'accessibilité, des états vides, des messages d'erreur, du README.

Idées pour plus tard (**ne pas construire sans que je le demande**) : import JSON, statistiques de pratique, mode hors ligne.
