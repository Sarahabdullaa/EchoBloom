/* =========================================
   EchoBloom AI — Shared Theme, Auth & Profile
   ========================================= */

const DEFAULT_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <rect width="100" height="100" fill="#e8edff"/>
      <circle cx="50" cy="37" r="17" fill="#233bd4"/>
      <path d="M18 88c0-18 14-31 32-31s32 13 32 31" fill="#f25c24"/>
    </svg>
  `);
(function ensureEchoBloomFavicon() {
  if (document.querySelector('link[rel~="icon"]')) return;
  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/svg+xml";
  link.href =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='6' fill='%23ff7433'/%3E%3Cg fill='%23ffffff'%3E%3Ccircle cx='12' cy='12' r='2.3'/%3E%3Ccircle cx='12' cy='6.5' r='2.7' opacity='0.92'/%3E%3Ccircle cx='17.2' cy='10.3' r='2.7' opacity='0.92'/%3E%3Ccircle cx='15.2' cy='16.5' r='2.7' opacity='0.92'/%3E%3Ccircle cx='8.8' cy='16.5' r='2.7' opacity='0.92'/%3E%3Ccircle cx='6.8' cy='10.3' r='2.7' opacity='0.92'/%3E%3C/g%3E%3C/svg%3E";
  document.head.appendChild(link);
})();

function initTheme() {
  const saved = localStorage.getItem("echobloom_theme") || "light";
  document.body.classList.toggle("dark-theme", saved === "dark");
  updateThemeButtons();
}

function toggleTheme() {
  document.body.classList.toggle("dark-theme");
  const isDark = document.body.classList.contains("dark-theme");
  localStorage.setItem("echobloom_theme", isDark ? "dark" : "light");
  updateThemeButtons();
}

function updateThemeButtons() {
  const isDark = document.body.classList.contains("dark-theme");
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
  });
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("echobloom_user"));
  } catch {
    return null;
  }
}

function saveUser(user) {
  localStorage.setItem("echobloom_user", JSON.stringify(user));
}

function logoutUser() {
  localStorage.removeItem("echobloom_user");
  window.location.href = "index.html";
}

function renderHeaderAndProfile() {
  const user = getUser();
  const authSlot = document.getElementById("headerAuthSlot");
  const guestNav = document.getElementById("guestNavLinks");
  const memberNav = document.getElementById("memberNavLinks");

  // On index.html: guests do not see tester/studio dashboards
  if (guestNav && memberNav) {
    if (user) {
      guestNav.style.display = "none";
      memberNav.style.display = "flex";
    } else {
      guestNav.style.display = "flex";
      memberNav.style.display = "none";
    }
  }

  if (authSlot && user) {
    authSlot.innerHTML = `
      <div class="profile-chip" onclick="openProfileModal()" title="Edit Profile">
        <img src="${user.avatar || DEFAULT_AVATAR}" alt="${user.name}">
        <span>${user.name}</span>
      </div>
    `;
  }

  document.querySelectorAll(".js-user-name").forEach((el) => {
    if (user && user.name) el.textContent = user.name;
  });

  document.querySelectorAll(".js-user-avatar").forEach((img) => {
    img.src = (user && user.avatar) ? user.avatar : DEFAULT_AVATAR;
  });
}

function injectProfileModal() {
  if (document.getElementById("profileModal")) return;
  const user = getUser();
  if (!user) return;

  const modal = document.createElement("div");
  modal.id = "profileModal";
  modal.className = "modal-overlay";
  modal.innerHTML = `
    <div class="modal-sheet">
      <div class="modal-top">
        <h3>Edit Profile</h3>
        <button class="close-x" onclick="closeProfileModal()" aria-label="Close">✕</button>
      </div>
      <div class="text-center" style="margin-bottom:18px;">
        <img id="editAvatarPreview" src="${user.avatar || DEFAULT_AVATAR}" alt="Profile"
             style="width:78px;height:78px;border-radius:50%;object-fit:cover;margin:0 auto 10px;border:3px solid var(--brand-accent);">
        <label class="btn btn-outline btn-sm" style="cursor:pointer;">
          Upload Avatar
          <input type="file" id="editAvatarInput" accept="image/*" style="display:none;">
        </label>
      </div>
      <div class="input-group">
        <label for="editName">Display Name</label>
        <input type="text" id="editName" value="${user.name}">
      </div>
      <div class="input-group">
        <label for="editEmail">Email</label>
        <input type="email" id="editEmail" value="${user.email}">
      </div>
      <div class="input-group">
        <label>Role</label>
        <input type="text" value="${user.role}" disabled>
      </div>
      <div style="display:flex;justify-content:space-between;gap:10px;margin-top:20px;">
        <button class="btn btn-outline" onclick="logoutUser()">Logout</button>
        <button class="btn btn-accent" onclick="saveProfileChanges()">Save Profile</button>
      </div>
    </div>
  `;

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeProfileModal();
  });

  document.body.appendChild(modal);

  document.getElementById("editAvatarInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById("editAvatarPreview").src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function openProfileModal() {
  const m = document.getElementById("profileModal");
  if (m) m.classList.add("open");
}

function closeProfileModal() {
  const m = document.getElementById("profileModal");
  if (m) m.classList.remove("open");
}

function saveProfileChanges() {
  const user = getUser();
  if (!user) return;
  user.name = document.getElementById("editName").value.trim() || user.name;
  user.email = document.getElementById("editEmail").value.trim() || user.email;
  user.avatar = document.getElementById("editAvatarPreview").src;
  saveUser(user);
  renderHeaderAndProfile();
  closeProfileModal();
  alert("Profile updated!");
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderHeaderAndProfile();
  injectProfileModal();
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.addEventListener("click", toggleTheme);
  });
});