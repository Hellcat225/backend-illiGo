# illiGo Backend API

Backend Node.js/Express avec MongoDB pour l'application illiGo.

## Installation

```bash
# Installer les dépendances
npm install

# Copier le fichier d'environnement
copy .env.example .env

# Configurer MongoDB dans .env
# MONGODB_URI=mongodb://localhost:27017/illigo
# ou utiliser MongoDB Atlas

# Démarrer le serveur
npm run dev
```

## Configuration MongoDB

### Option 1: MongoDB Local
1. Installer MongoDB: https://www.mongodb.com/try/download/community
2. Démarrer MongoDB: `mongod`
3. URI: `mongodb://localhost:27017/illigo`

### Option 2: MongoDB Atlas (Cloud - Recommandé)
1. Créer un compte sur https://www.mongodb.com/cloud/atlas
2. Créer un cluster gratuit
3. Obtenir la connection string
4. Remplacer dans .env: `MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/illigo`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur (protégé)
- `PUT /api/auth/profile` - Mise à jour profil (protégé)
- `PUT /api/auth/password` - Changer mot de passe (protégé)

### Trips
- `GET /api/trips` - Liste des trajets (public)
- `GET /api/trips/:id` - Détails trajet (public)
- `POST /api/trips` - Créer trajet (driver only)
- `PUT /api/trips/:id` - Modifier trajet (owner only)
- `DELETE /api/trips/:id` - Supprimer trajet (owner only)
- `GET /api/trips/driver/my-trips` - Mes trajets (driver only)

### Bookings
- `POST /api/bookings` - Créer réservation (protégé)
- `GET /api/bookings/my-bookings` - Mes réservations (protégé)
- `GET /api/bookings/:id` - Détails réservation (protégé)
- `PUT /api/bookings/:id/status` - Changer statut (driver only)
- `PUT /api/bookings/:id/cancel` - Annuler réservation (passenger only)
- `PUT /api/bookings/:id/rate` - Noter trajet (passenger only)

## Structure

```
backend/
├── config/
│   └── database.js          # Configuration MongoDB
├── controllers/
│   ├── authController.js    # Logique authentification
│   ├── tripController.js    # Logique trajets
│   └── bookingController.js # Logique réservations
├── middleware/
│   ├── auth.js             # JWT authentication
│   ├── validation.js       # Validation errors
│   └── upload.js           # File uploads
├── models/
│   ├── User.js             # Modèle utilisateur
│   ├── Vehicle.js          # Modèle véhicule
│   ├── Trip.js             # Modèle trajet
│   ├── Booking.js          # Modèle réservation
│   └── Message.js          # Modèle message
├── routes/
│   ├── auth.js             # Routes auth
│   ├── trips.js            # Routes trajets
│   └── bookings.js         # Routes réservations
├── .env.example            # Variables d'environnement
├── .gitignore
├── package.json
└── server.js               # Point d'entrée
```

## Scripts

```bash
npm start       # Démarrer en production
npm run dev     # Démarrer en développement (nodemon)
```

## Technologies

- **Express.js** - Framework web
- **MongoDB** - Base de données
- **Mongoose** - ODM MongoDB
- **JWT** - Authentication
- **bcryptjs** - Hash passwords
- **express-validator** - Validation
- **multer** - File uploads
- **helmet** - Security headers
- **cors** - CORS support
- **morgan** - HTTP logger

## Sécurité

- Mots de passe hashés avec bcrypt
- JWT pour l'authentification
- Rate limiting (100 req/15min)
- Helmet pour headers sécurisés
- CORS configuré
- Validation des données

## Prochaines Étapes

1. Tester les endpoints avec Postman/Insomnia
2. Ajouter les routes pour véhicules
3. Implémenter Socket.io pour chat temps réel
4. Ajouter upload d'images (Cloudinary)
5. Intégrer paiements (Orange Money, MTN, Wave)
