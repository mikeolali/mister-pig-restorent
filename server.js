const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || "change-me-now";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Mister_pig_the_projet";

const PUBLIC_DIR = path.join(__dirname, "public");
const INDEX_FILE = path.join(PUBLIC_DIR, "index.html");

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 1000 * 60 * 60 * 6,
    },
  })
);

// Sert les fichiers statiques du dossier public
app.use(express.static(PUBLIC_DIR));

const defaultContent = {
  brandSubtitle: "blog officiel du projet de restaurant avec animatroniques",
  heroTitle: "Mister Pig\nRestorent",
  tagline:
    "Un projet de restaurant réel basé sur un concept de restaurant avec animatroniques, avec une identité visuelle rétro, colorée, mémorable et un vrai suivi d'avancement pour la communauté.",
  presentationText:
    "Mister Pig Restorent est un projet de véritable restaurant à animatroniques. Le but est de créer un lieu original, immédiatement reconnaissable, avec une forte identité visuelle, un univers marquant et une vraie communauté autour de son évolution.",
  address: "à compléter plus tard",
  motivation:
    "créer un restaurant réel, unique et immersif, avec ses propres personnages et son propre univers",
  goal: "partager les étapes du projet, les idées, les visuels, les annonces et l'avancement",
  socials: {
    instagram: { text: "@misterpigrestorent", url: "#" },
    youtube: { text: "youtube.com/@misterpigrestorent", url: "#" },
    tiktok: { text: "@misterpigrestorent", url: "#" },
  },
  posts: [
    {
      tag: "news",
      title: "ouverture du blog officiel",
      body: "Le site sert de base centrale pour suivre tout le développement de Mister Pig Restorent : inspirations, visuels, travaux, annonces et grandes étapes du projet.",
    },
    {
      tag: "avancement",
      title: "identité visuelle rétro",
      body: "Direction choisie : un style vieux Windows / vieux web, coloré, bizarre, fun et marquant, avec le rose et le blanc comme base principale.",
    },
    {
      tag: "prochaine étape",
      title: "ajout des vraies images",
      body: "Cette version est pensée pour recevoir ensuite les photos, illustrations, logos, rendus ou concepts que tu enverras.",
    },
  ],
};

// Démo sans base de données : données en mémoire seulement
let siteContent = JSON.parse(JSON.stringify(defaultContent));
let cachedPasswordHash = null;

async function getPasswordHash() {
  if (!cachedPasswordHash) {
    cachedPasswordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  }
  return cachedPasswordHash;
}

function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return next();
  }
  return res.status(401).json({ ok: false, error: "Non autorisé" });
}

// API
app.get("/api/content", (req, res) => {
  res.json(siteContent);
});

app.get("/api/me", (req, res) => {
  if (req.session && req.session.isAdmin) {
    return res.json({ ok: true, isAdmin: true });
  }
  return res.status(401).json({ ok: false });
});

app.post("/api/login", async (req, res) => {
  try {
    const password = String(req.body.password || "");
    const hash = await getPasswordHash();
    const ok = await bcrypt.compare(password, hash);

    if (!ok) {
      return res.status(401).json({ ok: false, error: "Mot de passe incorrect." });
    }

    req.session.isAdmin = true;
    return res.json({ ok: true });
  } catch (error) {
    console.error("Erreur login :", error);
    return res.status(500).json({ ok: false, error: "Erreur serveur." });
  }
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

app.put("/api/content", requireAdmin, (req, res) => {
  const body = req.body || {};

  siteContent.brandSubtitle = String(body.brandSubtitle || "");
  siteContent.heroTitle = String(body.heroTitle || "");
  siteContent.tagline = String(body.tagline || "");
  siteContent.presentationText = String(body.presentationText || "");
  siteContent.address = String(body.address || "");
  siteContent.motivation = String(body.motivation || "");
  siteContent.goal = String(body.goal || "");

  siteContent.socials = {
    instagram: {
      text: String(body.socials?.instagram?.text || ""),
      url: String(body.socials?.instagram?.url || "#"),
    },
    youtube: {
      text: String(body.socials?.youtube?.text || ""),
      url: String(body.socials?.youtube?.url || "#"),
    },
    tiktok: {
      text: String(body.socials?.tiktok?.text || ""),
      url: String(body.socials?.tiktok?.url || "#"),
    },
  };

  res.json({ ok: true });
});

app.post("/api/posts", requireAdmin, (req, res) => {
  const tag = String(req.body.tag || "").trim();
  const title = String(req.body.title || "").trim();
  const body = String(req.body.body || "").trim();

  if (!tag || !title || !body) {
    return res.status(400).json({ ok: false, error: "Champs du post incomplets." });
  }

  siteContent.posts.push({ tag, title, body });
  res.json({ ok: true });
});

app.delete("/api/posts/:index", requireAdmin, (req, res) => {
  const index = Number(req.params.index);

  if (!Number.isInteger(index) || index < 0 || index >= siteContent.posts.length) {
    return res.status(404).json({ ok: false, error: "Post introuvable." });
  }

  siteContent.posts.splice(index, 1);
  res.json({ ok: true });
});

app.post("/api/posts/reset", requireAdmin, (req, res) => {
  siteContent.posts = JSON.parse(JSON.stringify(defaultContent.posts));
  res.json({ ok: true });
});

// Route principale
app.get("/", (req, res) => {
  res.sendFile(INDEX_FILE);
});

// Fallback
app.get("*", (req, res) => {
  res.sendFile(INDEX_FILE);
});

app.listen(PORT, () => {
  console.log(`Mister Pig backend lancé sur http://localhost:${PORT}`);
});