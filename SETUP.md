# 🚀 Guide de Démarrage Backend

## Problème résolu : MongoDB Connection Error

### ✅ Corrections apportées

1. **Création du fichier `.env`**
   - Copié depuis `.env.example`
   - Contient la configuration MongoDB

2. **Correction de l'index dupliqué**
   - Supprimé l'index dupliqué dans `Booking.js`
   - Gardé uniquement l'index unique composé

---

## 🔧 Configuration MongoDB

### Option 1: MongoDB Local (Recommandé pour développement)

1. **Installer MongoDB Community Server**
   - Télécharger : https://www.mongodb.com/try/download/community
   - Installer avec les options par défaut

2. **Démarrer MongoDB**
   ```bash
   # Windows (si installé comme service)
   # MongoDB démarre automatiquement
   
   # Ou manuellement
   mongod
   ```

3. **Vérifier que MongoDB fonctionne**
   ```bash
   # Ouvrir MongoDB Shell
   mongosh
   
   # Devrait afficher la connexion
   # mongodb://localhost:27017
   ```

### Option 2: MongoDB Atlas (Cloud - Gratuit)

1. **Créer un compte**
   - Aller sur https://www.mongodb.com/cloud/atlas
   - Créer un compte gratuit

2. **Créer un cluster**
   - Choisir "Free Tier" (M0)
   - Sélectionner une région proche (Europe)
   - Créer le cluster

3. **Configurer l'accès**
   - Database Access → Add New User
   - Créer un utilisateur avec mot de passe
   - Network Access → Add IP Address → Allow Access from Anywhere (0.0.0.0/0)

4. **Obtenir la connection string**
   - Clusters → Connect → Connect your application
   - Copier la connection string
   - Format: `mongodb+srv://username:password@cluster.mongodb.net/illigo`

5. **Mettre à jour `.env`**
   ```env
   MONGODB_URI=mongodb+srv://votre_user:votre_password@cluster.mongodb.net/illigo
   ```

---

## 🚀 Démarrer le Backend

```bash
# Aller dans le dossier backend
cd backend

# Installer les dépendances (si pas déjà fait)
npm install

# Démarrer le serveur en mode développement
npm run dev
```

### Résultat attendu

```
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🚗 illiGo API Server                               ║
║                                                       ║
║   Environment: development                           ║
║   Port: 5000                                         ║
║   Database: MongoDB                                  ║
║                                                       ║
║   API Ready: http://localhost:5000                  ║
║   Health Check: http://localhost:5000/api/health    ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝

✅ MongoDB Connected: localhost:27017
```

---

## 🧪 Tester l'API

### 1. Health Check
```bash
curl http://localhost:5000/api/health
```

Réponse attendue :
```json
{
  "success": true,
  "message": "illiGo API is running",
  "timestamp": "2024-12-09T01:20:00.000Z"
}
```

### 2. Créer un utilisateur (Inscription)

**Avec curl :**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@test.com",
    "phone": "0707070707",
    "password": "password123",
    "role": "passenger"
  }'
```

**Avec PowerShell :**
```powershell
$body = @{
    firstName = "John"
    lastName = "Doe"
    email = "john@test.com"
    phone = "0707070707"
    password = "password123"
    role = "passenger"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $body -ContentType "application/json"
```

### 3. Se connecter

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@test.com",
    "password": "password123"
  }'
```

Réponse :
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 🔍 Troubleshooting

### Erreur : "MongoDB connection error"

**Solution :**
- Vérifier que MongoDB est démarré
- Vérifier l'URI dans `.env`
- Pour MongoDB local : `mongodb://localhost:27017/illigo`
- Pour Atlas : vérifier username, password, et whitelist IP

### Erreur : "Port 5000 already in use"

**Solution :**
```bash
# Windows - Trouver le processus
netstat -ano | findstr :5000

# Tuer le processus (remplacer PID)
taskkill /PID <PID> /F

# Ou changer le port dans .env
PORT=5001
```

### Erreur : "Cannot find module"

**Solution :**
```bash
# Réinstaller les dépendances
rm -rf node_modules
npm install
```

---

## 📊 Vérifier la base de données

### Avec MongoDB Compass (GUI)

1. Télécharger : https://www.mongodb.com/try/download/compass
2. Se connecter à `mongodb://localhost:27017`
3. Voir la base `illigo` et les collections

### Avec mongosh (CLI)

```bash
# Se connecter
mongosh

# Utiliser la base illigo
use illigo

# Voir les collections
show collections

# Voir les utilisateurs
db.users.find().pretty()

# Compter les documents
db.users.countDocuments()
db.trips.countDocuments()
```

---

## 🎯 Prochaines étapes

1. ✅ Backend démarré
2. ✅ MongoDB connecté
3. ➡️ Tester les endpoints avec Postman/Insomnia
4. ➡️ Démarrer le frontend
5. ➡️ Créer un compte via l'interface
6. ➡️ Publier des trajets
7. ➡️ Faire des réservations

---

**Le backend devrait maintenant fonctionner parfaitement ! 🚀**
