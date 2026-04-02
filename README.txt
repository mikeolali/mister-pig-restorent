Mister Pig Restorent - version pro avec dossier public

Structure :
- public/index.html
- public/style.css
- public/script.js
- public/assets/images/...
- server.js
- package.json
- .env.example

Installation locale :
1. npm install
2. renomme .env.example en .env
3. change SESSION_SECRET et ADMIN_PASSWORD
4. node server.js
5. ouvre http://localhost:3000

Render :
- Type : Web Service
- Build Command : npm install
- Start Command : node server.js
- Variables :
  - SESSION_SECRET
  - ADMIN_PASSWORD

Important :
- cette version est plus propre que la précédente
- le mot de passe admin reste côté serveur
- les données admin sont en mémoire seulement
- si le service redémarre, les modifications repartent à zéro
