
## Prérequis

- Node.js 18+
- npm

## Installation

Depuis la racine du projet :

```bash
npm init -y
```

Puis :

```bash
npm install
```

installer manuellement les dépendances principales :

```bash
npm i express cors dotenv ejs express-ejs-layouts @supabase/supabase-js bcrypt
```

## Lancer l’application

```bash
npm start
```

## Fonctionnalités

### Côté utilisateur
- Inscription / connexion
- Démarrage d’une session de parking
- Suivi de session active sur carte
- Fin de session
- Historique personnel
- Modification du profil et mot de passe

### Côté admin
- Dashboard utilisateurs (recherche / modification / suppression)
- Gestion des véhicules
- Carte des sessions actives
- Accès à l’historique global

## Routes principales

### Pages
- `GET /`
- `GET /login`, `POST /login`
- `GET /signup`, `POST /signup`
- `GET /logout`
- `GET /settings`, `POST /settings/profile`, `POST /settings/password`
- `GET /history`

### Admin
- `GET /admin/dashboard`
- `POST /admin/users/:id`
- `POST /admin/users/:id/delete`
- `GET /admin/vehicles`
- `POST /admin/vehicles`
- `POST /admin/vehicles/:id`
- `POST /admin/vehicles/:id/delete`
- `GET /admin/active-sessions-map`

## Structure du projet

- `server.js` : bootstrap Express
- `routes/` : routing
- `Controllers/` : logique métier HTTP
- `Models/` : accès Supabase
- `middlewares/` : auth et contrôle d’accès
- `Views/` : templates EJS + CSS

## Scripts npm

- `npm start` : démarre le serveur


