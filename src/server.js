const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Fichier JSON pour stocker les utilisateurs
const usersFile = path.join(__dirname, "users.json");

// Créer le fichier s’il n’existe pas
if (!fs.existsSync(usersFile)) {
  fs.writeFileSync(usersFile, "[]", "utf-8");
}

// Helpers
const getUsers = () => JSON.parse(fs.readFileSync(usersFile, "utf-8"));
const saveUsers = (users) => fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), "utf-8");

// Routes
app.post("/register", (req, res) => {
  const { email, password } = req.body;
  const users = getUsers();

  if (users.find(u => u.email === email)) {
    return res.json({ success: false, message: "Utilisateur déjà existant" });
  }

  users.push({ email, password });
  saveUsers(users);

  res.json({ success: true });
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const users = getUsers();

  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.json({ success: false, message: "Email ou mot de passe incorrect" });

  res.json({ success: true });
});

// Test si le serveur tourne
app.get("/", (req, res) => {
  res.send("Backend fonctionne !");
});

// Démarrage
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
