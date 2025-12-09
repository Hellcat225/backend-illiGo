# 🔧 Démarrer MongoDB sur Windows

## Problème : MongoDB n'est pas démarré

L'erreur `ECONNREFUSED ::1:27017` signifie que MongoDB n'est pas en cours d'exécution.

---

## Solution 1 : Démarrer MongoDB comme Service (Recommandé)

Si MongoDB est installé comme service Windows :

```powershell
# Vérifier si le service existe
Get-Service -Name MongoDB

# Démarrer le service
Start-Service MongoDB

# Vérifier le statut
Get-Service -Name MongoDB
```

Ou via l'interface graphique :
1. Appuyer sur `Win + R`
2. Taper `services.msc`
3. Chercher "MongoDB"
4. Clic droit → Démarrer

---

## Solution 2 : Démarrer MongoDB Manuellement

Si MongoDB n'est pas installé comme service :

```powershell
# Aller dans le dossier MongoDB (adapter le chemin)
cd "C:\Program Files\MongoDB\Server\7.0\bin"

# Démarrer MongoDB
.\mongod.exe --dbpath "C:\data\db"
```

**Note :** Le dossier `C:\data\db` doit exister. Créez-le si nécessaire :
```powershell
mkdir C:\data\db
```

---

## Solution 3 : Utiliser MongoDB Atlas (Cloud)

Si vous ne voulez pas installer MongoDB localement :

### Étapes rapides :

1. **Créer un compte gratuit**
   - https://www.mongodb.com/cloud/atlas/register

2. **Créer un cluster**
   - Choisir "FREE" (M0)
   - Région : Europe (Paris ou Frankfurt)
   - Nom du cluster : illigo-cluster

3. **Créer un utilisateur**
   - Database Access → Add New Database User
   - Username: `illigo_user`
   - Password: (générer un mot de passe fort)
   - Database User Privileges: Read and write to any database

4. **Autoriser l'accès réseau**
   - Network Access → Add IP Address
   - Choisir "Allow Access from Anywhere" (0.0.0.0/0)
   - Ou ajouter votre IP actuelle

5. **Obtenir la connection string**
   - Clusters → Connect → Connect your application
   - Driver: Node.js
   - Version: 4.1 or later
   - Copier la connection string

6. **Mettre à jour `.env`**
   ```env
   MONGODB_URI=mongodb+srv://illigo_user:VOTRE_MOT_DE_PASSE@illigo-cluster.xxxxx.mongodb.net/illigo?retryWrites=true&w=majority
   ```
   
   ⚠️ Remplacer :
   - `VOTRE_MOT_DE_PASSE` par le mot de passe créé
   - `xxxxx` par votre cluster ID

---

## Vérifier que MongoDB fonctionne

### Avec mongosh (MongoDB Shell)

```bash
# Se connecter à MongoDB local
mongosh

# Devrait afficher :
# Current Mongosh Log ID: ...
# Connecting to: mongodb://127.0.0.1:27017
# Using MongoDB: 7.0.x
```

### Avec l'application

Une fois MongoDB démarré, relancer le backend :

```bash
cd backend
npm run dev
```

Vous devriez voir :
```
✅ MongoDB Connected: localhost
```

---

## Vérifier le port MongoDB

MongoDB écoute par défaut sur le port **27017**.

```powershell
# Vérifier si le port est utilisé
netstat -ano | findstr :27017

# Devrait afficher quelque chose comme :
# TCP    0.0.0.0:27017    0.0.0.0:0    LISTENING    12345
```

---

## Problèmes courants

### "MongoDB service not found"

MongoDB n'est pas installé. Options :
1. Installer MongoDB Community : https://www.mongodb.com/try/download/community
2. Utiliser MongoDB Atlas (cloud)

### "Access denied"

Lancer PowerShell en tant qu'administrateur :
1. Clic droit sur PowerShell
2. "Exécuter en tant qu'administrateur"

### "Port 27017 already in use"

Un autre processus utilise le port :
```powershell
# Trouver le processus
netstat -ano | findstr :27017

# Tuer le processus (remplacer PID)
taskkill /PID <PID> /F
```

---

## Recommandation

Pour un démarrage rapide, je recommande **MongoDB Atlas** :
- ✅ Gratuit (512 MB)
- ✅ Pas d'installation
- ✅ Accessible de partout
- ✅ Backups automatiques
- ✅ Prêt en 5 minutes

---

## Une fois MongoDB démarré

Le backend devrait afficher :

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

✅ MongoDB Connected: localhost
```

**Vous êtes prêt ! 🚀**
