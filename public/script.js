const themeKey = "misterPigClientThemePublic";

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    ...options
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

function applyTheme(theme) {
  document.body.classList.toggle("dark-theme", theme === "dark");
  localStorage.setItem(themeKey, theme);
  document.getElementById("themeSelect").value = theme;
}

function renderPosts(posts = []) {
  const postsContainer = document.getElementById("postsContainer");
  const adminPostList = document.getElementById("adminPostList");
  postsContainer.innerHTML = "";
  adminPostList.innerHTML = "";

  posts.forEach((post, index) => {
    const article = document.createElement("article");
    article.className = "community-post";
    article.innerHTML = `
      <span class="post-tag">${escapeHtml(post.tag)}</span>
      <h3 class="section-title">${escapeHtml(post.title)}</h3>
      <p>${escapeHtml(post.body)}</p>
    `;
    postsContainer.appendChild(article);

    const card = document.createElement("div");
    card.className = "admin-card";
    card.innerHTML = `
      <strong>${escapeHtml(post.tag)}</strong><br>
      ${escapeHtml(post.title)}
      <div class="inline-actions">
        <button class="control-btn" data-edit-post="${index}">Modifier</button>
        <button class="control-btn" data-delete-post="${index}">Supprimer</button>
      </div>
    `;
    adminPostList.appendChild(card);
  });
}

function fillAdminFields(data) {
  document.getElementById("adminBrandSubtitle").value = data.brandSubtitle || "";
  document.getElementById("adminHeroTitle").value = data.heroTitle || "";
  document.getElementById("adminTagline").value = data.tagline || "";
  document.getElementById("adminPresentationText").value = data.presentationText || "";
  document.getElementById("adminAddress").value = data.address || "";
  document.getElementById("adminMotivation").value = data.motivation || "";
  document.getElementById("adminGoal").value = data.goal || "";
  document.getElementById("socialInstagramText").value = data.socials?.instagram?.text || "";
  document.getElementById("socialInstagramUrl").value = data.socials?.instagram?.url || "";
  document.getElementById("socialYoutubeText").value = data.socials?.youtube?.text || "";
  document.getElementById("socialYoutubeUrl").value = data.socials?.youtube?.url || "";
  document.getElementById("socialTiktokText").value = data.socials?.tiktok?.text || "";
  document.getElementById("socialTiktokUrl").value = data.socials?.tiktok?.url || "";
}

function applyContent(data) {
  document.getElementById("brandSubtitle").textContent = data.brandSubtitle || "";
  document.getElementById("heroTitle").innerHTML = escapeHtml(data.heroTitle || "").replace(/\n/g, "<br>");
  document.getElementById("tagline").textContent = data.tagline || "";
  document.getElementById("presentationText").innerHTML = `<strong>Mister Pig Restorent</strong> ${escapeHtml((data.presentationText || "").replace(/^Mister Pig Restorent\s*/i, ""))}`;
  document.getElementById("address").textContent = data.address || "";
  document.getElementById("motivation").textContent = data.motivation || "";
  document.getElementById("goal").textContent = data.goal || "";

  const instagramLink = document.getElementById("instagramLink");
  instagramLink.textContent = data.socials?.instagram?.text || "";
  instagramLink.href = data.socials?.instagram?.url || "#";

  const youtubeLink = document.getElementById("youtubeLink");
  youtubeLink.textContent = data.socials?.youtube?.text || "";
  youtubeLink.href = data.socials?.youtube?.url || "#";

  const tiktokLink = document.getElementById("tiktokLink");
  tiktokLink.textContent = data.socials?.tiktok?.text || "";
  tiktokLink.href = data.socials?.tiktok?.url || "#";

  renderPosts(data.posts || []);
  fillAdminFields(data);
}

async function refreshContent() {
  const { data } = await api("/api/content");
  applyContent(data);
  return data;
}

function gatherContentPayload() {
  return {
    brandSubtitle: document.getElementById("adminBrandSubtitle").value,
    heroTitle: document.getElementById("adminHeroTitle").value,
    tagline: document.getElementById("adminTagline").value,
    presentationText: document.getElementById("adminPresentationText").value,
    address: document.getElementById("adminAddress").value,
    motivation: document.getElementById("adminMotivation").value,
    goal: document.getElementById("adminGoal").value,
    socials: {
      instagram: { text: document.getElementById("socialInstagramText").value, url: document.getElementById("socialInstagramUrl").value },
      youtube: { text: document.getElementById("socialYoutubeText").value, url: document.getElementById("socialYoutubeUrl").value },
      tiktok: { text: document.getElementById("socialTiktokText").value, url: document.getElementById("socialTiktokUrl").value }
    }
  };
}

document.getElementById("settingsToggle").addEventListener("click", () => {
  document.getElementById("settingsPanel").classList.add("open");
});

document.getElementById("adminToggle").addEventListener("click", async () => {
  document.getElementById("adminPanel").classList.add("open");
  const { response, data } = await api("/api/me");
  if (response.ok && data.ok) {
    document.getElementById("adminLoginArea").classList.add("hidden");
    document.getElementById("adminEditorArea").classList.remove("hidden");
    await refreshContent();
  }
});

document.querySelectorAll("[data-close]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.close).classList.remove("open");
  });
});

document.getElementById("saveThemeBtn").addEventListener("click", () => {
  applyTheme(document.getElementById("themeSelect").value);
  document.getElementById("settingsPanel").classList.remove("open");
});

document.getElementById("adminLoginBtn").addEventListener("click", async () => {
  const password = document.getElementById("adminPassword").value;
  const msg = document.getElementById("adminLoginMessage");
  const { response, data } = await api("/api/login", {
    method: "POST",
    body: JSON.stringify({ password })
  });

  if (response.ok && data.ok) {
    msg.textContent = "Connexion réussie.";
    document.getElementById("adminLoginArea").classList.add("hidden");
    document.getElementById("adminEditorArea").classList.remove("hidden");
    await refreshContent();
  } else {
    msg.textContent = data.error || "Mot de passe incorrect.";
  }
});

document.getElementById("logoutAdminBtn").addEventListener("click", async () => {
  await api("/api/logout", { method: "POST" });
  document.getElementById("adminLoginArea").classList.remove("hidden");
  document.getElementById("adminEditorArea").classList.add("hidden");
  document.getElementById("adminPassword").value = "";
  document.getElementById("adminLoginMessage").textContent = "";
});

document.getElementById("saveAdminBtn").addEventListener("click", async () => {
  const payload = gatherContentPayload();
  const { response, data } = await api("/api/content", {
    method: "PUT",
    body: JSON.stringify(payload)
  });

  if (response.ok) {
    alert("Modifications enregistrées.");
    await refreshContent();
  } else {
    alert(data.error || "Erreur de sauvegarde");
  }
});

document.getElementById("addPostBtn").addEventListener("click", async () => {
  const tag = document.getElementById("postTag").value.trim();
  const title = document.getElementById("postTitle").value.trim();
  const body = document.getElementById("postBody").value.trim();

  if (!tag || !title || !body) {
    alert("Remplis les trois champs du post.");
    return;
  }

  const { response, data } = await api("/api/posts", {
    method: "POST",
    body: JSON.stringify({ tag, title, body })
  });

  if (response.ok) {
    document.getElementById("postTag").value = "";
    document.getElementById("postTitle").value = "";
    document.getElementById("postBody").value = "";
    await refreshContent();
  } else {
    alert(data.error || "Erreur d'ajout");
  }
});

document.getElementById("resetPostsBtn").addEventListener("click", async () => {
  const { response, data } = await api("/api/posts/reset", { method: "POST" });
  if (response.ok) {
    await refreshContent();
  } else {
    alert(data.error || "Erreur de réinitialisation");
  }
});

document.getElementById("adminPostList").addEventListener("click", async (event) => {
  const editIndex = event.target.getAttribute("data-edit-post");
  const deleteIndex = event.target.getAttribute("data-delete-post");

  if (editIndex !== null) {
    const data = await refreshContent();
    const post = data.posts[Number(editIndex)];
    document.getElementById("postTag").value = post.tag || "";
    document.getElementById("postTitle").value = post.title || "";
    document.getElementById("postBody").value = post.body || "";
    await api("/api/posts/" + editIndex, { method: "DELETE" });
    await refreshContent();
  }

  if (deleteIndex !== null) {
    const { response, data } = await api("/api/posts/" + deleteIndex, { method: "DELETE" });
    if (response.ok) {
      await refreshContent();
    } else {
      alert(data.error || "Erreur de suppression");
    }
  }
});

applyTheme(localStorage.getItem(themeKey) || "light");
refreshContent();
