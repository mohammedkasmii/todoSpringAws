# Plan de Déploiement AWS pour l'Application Todo (Full-Stack)

Voici un plan détaillé, étape par étape, pour déployer notre application (Frontend Vite/React, Backend Spring Boot, Base de données PostgreSQL) sur Amazon Web Services (AWS) en utilisant une architecture robuste et professionnelle.

## Architecture Proposée

Pour un projet de cette taille, la meilleure approche (rapport qualité/prix et simplicité) est d'utiliser :
1. **Amazon RDS (Relational Database Service)** : Pour héberger la base de données PostgreSQL de manière managée.
2. **Amazon EC2 (Elastic Compute Cloud)** : Pour héberger nos conteneurs Docker (Backend + Frontend).
3. **Amazon ECR (Elastic Container Registry)** : (Optionnel) Pour stocker nos images Docker, bien que nous puissions cloner le code directement sur EC2.

---

## Étape 1 : Préparation de la Base de Données (Amazon RDS)

Il est fortement déconseillé de faire tourner PostgreSQL dans un conteneur Docker sur le serveur de production pour des raisons de sécurité et de sauvegarde. Nous allons utiliser Amazon RDS.

1. **Création de l'instance RDS** :
   - Allez sur le service **RDS** dans la console AWS.
   - Cliquez sur **Créer une base de données**.
   - Choisissez **PostgreSQL** (version 15).
   - Sélectionnez le modèle **Offre gratuite** (Free Tier) si vous voulez minimiser les coûts (instance `db.t3.micro`).
   - Configurez les identifiants : nom d'utilisateur (ex: `todo_user`) et mot de passe.
2. **Configuration du Réseau** :
   - Assurez-vous que l'instance RDS autorise les connexions entrantes sur le port `5432` depuis l'adresse IP de votre future instance EC2 (via les Groupes de Sécurité AWS).

---

## Étape 2 : Lancement du Serveur (Amazon EC2)

1. **Création de l'instance EC2** :
   - Allez sur le service **EC2** et cliquez sur **Lancer une instance**.
   - **OS** : Choisissez **Ubuntu Server 22.04 LTS**.
   - **Type d'instance** : `t2.micro` ou `t3.micro` (éligible à l'offre gratuite, suffisant pour notre app).
   - **Paire de clés** : Créez et téléchargez une paire de clés SSH (fichier `.pem`) pour vous connecter au serveur.
2. **Configuration du Groupe de Sécurité (Security Group)** :
   - Ajoutez des règles entrantes (Inbound Rules) pour :
     - `SSH (Port 22)` - Pour vous connecter.
     - `HTTP (Port 80)` - Pour accéder au Frontend (Nginx).
     - `Custom TCP (Port 8080)` - (Optionnel) Si vous souhaitez accéder directement au Backend sans passer par Nginx.

---

## Étape 3 : Configuration du Serveur EC2

Connectez-vous à votre instance EC2 via SSH avec votre clé `.pem` :
```bash
ssh -i "votre_cle.pem" ubuntu@IP_PUBLIQUE_DE_VOTRE_EC2
```

1. **Installation de Docker et Docker Compose** :
   - Mettez à jour le serveur : `sudo apt update && sudo apt upgrade -y`
   - Installez Docker : `sudo apt install docker.io -y`
   - Installez Docker Compose : `sudo apt install docker-compose-v2 -y`
   - Démarrez Docker : `sudo systemctl enable docker && sudo systemctl start docker`

2. **Récupération du Code** :
   - Installez Git : `sudo apt install git -y`
   - Clonez le dépôt GitHub contenant votre projet (Front, Back et `docker-compose.yml`).

---

## Étape 4 : Adaptation du Code pour la Production

Avant de lancer l'application sur le serveur, quelques modifications sont nécessaires :

> [!WARNING]
> **Important : Les Variables d'Environnement**
> Vous ne devez pas exposer vos mots de passe dans le fichier `docker-compose.yml` en production. Utilisez un fichier `.env`.

1. **Modification du `docker-compose.yml`** :
   - Supprimez le service `postgres` de votre fichier `docker-compose.yml` (puisque nous utilisons Amazon RDS).
   - Mettez à jour le service `backend` pour pointer vers l'URL d'Amazon RDS :
     ```yaml
     environment:
       - SPRING_DATASOURCE_URL=jdbc:postgresql://<ENDPOINT_RDS>:5432/todo_db
       - SPRING_DATASOURCE_USERNAME=todo_user
       - SPRING_DATASOURCE_PASSWORD=votre_mot_de_passe_secret
       - JWT_SECRET=votre_cle_secrete_hyper_longue_et_aleatoire
     ```

2. **Modification du Frontend (`todo-front/src/services/api.ts`)** :
   - Dans `api.ts`, l'URL de base est actuellement `http://localhost:8080/api/v1`. 
   - Changez-la pour l'IP publique de votre instance EC2 ou un nom de domaine : `http://<IP_PUBLIQUE_EC2>:8080/api/v1`.
   - L'idéal est de configurer Nginx en tant que Reverse Proxy pour éviter de coder l'IP en dur.

---

## Étape 5 : Lancement de l'Application

Une fois les configurations terminées, exécutez votre application sur le serveur EC2 :

```bash
sudo docker compose up --build -d
```

Vos conteneurs Spring Boot et React se construiront et se lanceront en arrière-plan.

---

## Étape 6 : Améliorations Pro (Optionnelles mais recommandées)

> [!TIP]
> **Pour aller plus loin dans une vraie entreprise :**

1. **Nom de Domaine et HTTPS (SSL)** :
   - Achetez un nom de domaine (ex: Route 53).
   - Installez **Nginx** directement sur la machine EC2 (au lieu de Docker) pour servir de Reverse Proxy.
   - Utilisez **Certbot (Let's Encrypt)** pour générer un certificat SSL gratuit (`https://`).
2. **CI/CD avec GitHub Actions** :
   - Automatisez ce processus. À chaque fois que vous "pushez" sur GitHub, une action GitHub se connecte à EC2 et exécute automatiquement `docker compose pull && docker compose up -d`.
