/* AngkorHub Modals & Popovers — Auth, Profile/Settings, Admin Dashboard, Channels, Invites */
window.AngkorApp = window.AngkorApp || {};

(function (App) {
  const AVATAR_GRADIENTS = [
    "linear-gradient(135deg,#6c63ff,#e5b95c)",
    "linear-gradient(135deg,#3b82f6,#06b6d4)",
    "linear-gradient(135deg,#ec4899,#8b5cf6)",
    "linear-gradient(135deg,#10b981,#3b82f6)",
    "linear-gradient(135deg,#f59e0b,#ef4444)",
    "linear-gradient(135deg,#8b5cf6,#4f46e5)",
    "linear-gradient(135deg,#14b8a6,#84cc16)",
  ];

  function openDialog(html, size = "md") {
    const dlg = document.getElementById("app-dialog");
    dlg.className = `app-dialog ${size === "sm" ? "sm" : ""}`;
    dlg.innerHTML = html;
    if (!dlg.open) dlg.showModal();
  }

  function closeDialog() {
    const dlg = document.getElementById("app-dialog");
    if (dlg && dlg.open) dlg.close();
  }

  App.closePopovers = function () {
    const root = document.getElementById("popover-root");
    if (root) root.innerHTML = "";
  };

  App.showPopover = function (anchorEl, html, align = "left") {
    App.closePopovers();
    const root = document.getElementById("popover-root");
    const panel = document.createElement("div");
    panel.className = "popover-panel";
    panel.innerHTML = html;
    root.appendChild(panel);

    const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: window.innerWidth / 2 - 140, top: 80, bottom: 80, right: window.innerWidth / 2 + 140 };
    const pRect = panel.getBoundingClientRect();
    let left = align === "right" ? rect.right - pRect.width : rect.left;
    let top = rect.bottom + 8;

    if (left + pRect.width > window.innerWidth - 12) left = window.innerWidth - pRect.width - 12;
    if (left < 12) left = 12;
    if (top + pRect.height > window.innerHeight - 12) top = Math.max(12, rect.top - pRect.height - 8);

    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  };

  /* ---------- Lightbox ---------- */
  App.openLightbox = function (src, caption) {
    const lb = document.getElementById("lightbox-dialog");
    lb.innerHTML = `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:10px">
        <img src="${App.esc(src)}" alt="${App.esc(caption || "")}" />
        <div style="display:flex;align-items:center;gap:12px;color:#fff;font-size:13px">
          <span>${App.esc(caption || "")}</span>
          <button class="btn btn-sm btn-secondary" id="lb-close-btn">${App.icon("x", 15)} ${App.esc(App.t("close"))}</button>
        </div>
      </div>`;
    lb.showModal();
    lb.querySelector("#lb-close-btn").onclick = () => lb.close();
    lb.onclick = (e) => { if (e.target === lb) lb.close(); };
  };

  /* ---------- Auth Screen ---------- */
  App.renderAuthOverlay = function () {
    const overlay = document.getElementById("auth-overlay");
    if (App.store.state.loggedIn) {
      overlay.hidden = true;
      overlay.innerHTML = "";
      return;
    }
    overlay.hidden = false;
    const mode = App._authMode || "login";

    overlay.innerHTML = `
      <div class="auth-card">
        <div style="display:flex;flex-direction:column;align-items:center;text-align:center;margin-bottom:20px">
          <div style="width:60px;height:60px;border-radius:20px;background:var(--accent-gradient);display:grid;place-items:center;box-shadow:var(--shadow-glow);margin-bottom:12px">
            ${App.brandLogoSvg(36)}
          </div>
          <h1 style="margin:0;font-size:24px;font-weight:800;color:#fff">${App.esc(App.t("brand"))}</h1>
          <p style="margin:4px 0 0;font-size:13px;color:#b4bdd1">${App.esc(App.t("brandSub"))}</p>
        </div>

        <div class="tabs-row" style="justify-content:center;margin-bottom:16px;background:rgba(255,255,255,0.04);padding:4px;border-radius:var(--radius-sm)">
          <button class="tab-btn ${mode === "login" ? "active" : ""}" style="flex:1" id="auth-tab-login">${App.esc(App.t("signIn"))}</button>
          <button class="tab-btn ${mode === "register" ? "active" : ""}" style="flex:1" id="auth-tab-register">${App.esc(App.t("register"))}</button>
        </div>

        <form id="auth-form">
          ${mode === "register" ? `
            <div class="field">
              <label>${App.esc(App.t("displayName"))}</label>
              <input class="input" id="auth-name" placeholder="ឧ. សំណាង ច័ន្ទ (Samnang)" required />
            </div>
            <div class="field">
              <label>${App.esc(App.t("username"))}</label>
              <input class="input" id="auth-username" placeholder="samnang.kh" required />
            </div>
          ` : ""}
          <div class="field">
            <label>${App.esc(App.t("email"))}</label>
            <input class="input" type="email" id="auth-email" value="${mode === "login" ? "sokha@angkorhub.kh" : ""}" placeholder="name@angkorhub.kh" required />
          </div>
          <div class="field">
            <label>${App.esc(App.t("password"))}</label>
            <input class="input" type="password" id="auth-password" value="${mode === "login" ? "••••••••" : ""}" placeholder="••••••••" required />
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;height:42px;margin-top:6px">
            ${App.esc(mode === "login" ? App.t("signIn") : App.t("register"))}
          </button>
        </form>

        <div style="margin-top:14px;text-align:center">
          <button class="btn btn-sm btn-ghost" id="auth-demo-btn" style="color:var(--accent-gold)">✨ ${App.esc(App.t("demoHint"))}</button>
        </div>
      </div>
    `;

    overlay.querySelector("#auth-tab-login").onclick = () => { App._authMode = "login"; App.renderAuthOverlay(); };
    overlay.querySelector("#auth-tab-register").onclick = () => { App._authMode = "register"; App.renderAuthOverlay(); };
    overlay.querySelector("#auth-demo-btn").onclick = () => {
      App.store.state.loggedIn = true;
      App.store.state.currentUserId = "u_sokha";
      App.store.save();
      App.render();
    };
    overlay.querySelector("#auth-form").onsubmit = (e) => {
      e.preventDefault();
      if (mode === "register") {
        const displayName = overlay.querySelector("#auth-name").value.trim() || "សមាជិកថ្មី";
        const username = overlay.querySelector("#auth-username").value.trim().replace(/^@/, "") || "khmer.user";
        const email = overlay.querySelector("#auth-email").value.trim();
        const id = App.uid("u");
        App.store.state.users[id] = {
          id,
          displayName,
          nameEn: displayName,
          username,
          email,
          role: "member",
          status: "online",
          customStatus: "Just joined AngkorHub 🇰🇭",
          bio: "Member of the Khmer community!",
          avatarBg: AVATAR_GRADIENTS[Math.floor(Math.random() * AVATAR_GRADIENTS.length)],
          avatarEmoji: App.initials(displayName),
          avatarUrl: "",
          joinedAt: new Date().toISOString().slice(0, 10),
        };
        App.store.state.currentUserId = id;
        App.toast(`${App.t("welcomeTo")} ${App.t("brand")}, ${displayName}!`, "success");
      } else {
        App.toast(App.store.state.settings.lang === "km" ? "ចូលប្រើប្រាស់បានជោគជ័យ!" : "Welcome back to AngkorHub!", "success");
      }
      App.store.state.loggedIn = true;
      App.store.save();
      App.render();
    };
  };

  /* ---------- Profile & Settings Modal ---------- */
  App.openSettingsModal = function () {
    const u = App.store.currentUser();
    const st = App.store.state;
    openDialog(`
      <div class="dialog-inner">
        <div class="dialog-header">
          <h3>${App.icon("settings", 19)} ${App.esc(App.t("profile"))} & ${App.esc(App.t("settings"))}</h3>
          <button class="icon-btn" data-dialog-close>${App.icon("x")}</button>
        </div>
        <div class="dialog-body">
          <div style="display:flex;align-items:center;gap:16px;padding:14px;border-radius:var(--radius-md);background:var(--bg-surface);border:1px solid var(--border-subtle);margin-bottom:18px;flex-wrap:wrap">
            <div id="settings-avatar-preview">${App.renderAvatar(u, "xl", true)}</div>
            <div style="flex:1;min-width:180px">
              <div style="font-size:17px;font-weight:800">${App.esc(u.displayName)}</div>
              <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px">@${App.esc(u.username)} • ${App.roleBadge(u.role)}</div>
              <label class="btn btn-sm btn-secondary" style="cursor:pointer;display:inline-flex">
                ${App.icon("paperclip", 14)} ${App.esc(App.t("uploadAvatar"))}
                <input type="file" id="avatar-file-input" accept="image/*" hidden />
              </label>
            </div>
          </div>

          <div class="field">
            <label>${App.esc(App.t("avatarColor"))}</label>
            <div class="swatch-row">
              ${AVATAR_GRADIENTS.map((g) => `<button type="button" class="swatch-btn ${u.avatarBg === g ? "selected" : ""}" data-grad="${App.esc(g)}" style="background:${App.esc(g)}"></button>`).join("")}
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label>${App.esc(App.t("displayName"))}</label>
              <input class="input" id="set-display-name" value="${App.esc(u.displayName)}" />
            </div>
            <div class="field">
              <label>${App.esc(App.t("customStatus"))}</label>
              <input class="input" id="set-status-text" value="${App.esc(u.customStatus || "")}" />
            </div>
          </div>

          <div class="field">
            <label>${App.esc(App.t("bio"))}</label>
            <textarea class="textarea" id="set-bio">${App.esc(u.bio || "")}</textarea>
          </div>

          <hr style="border:none;border-top:1px solid var(--border-subtle);margin:16px 0" />
          <div style="font-weight:700;font-size:13px;margin-bottom:10px;color:var(--accent-gold)">${App.esc(App.t("appearance"))}</div>

          <div class="switch-row">
            <span>${App.esc(App.t("language"))}</span>
            <div class="tabs-row">
              <button type="button" class="tab-btn ${st.settings.lang === "km" ? "active" : ""}" data-set-lang="km">🇰🇭 ខ្មែរ</button>
              <button type="button" class="tab-btn ${st.settings.lang === "en" ? "active" : ""}" data-set-lang="en">EN</button>
            </div>
          </div>

          <div class="switch-row">
            <span>${App.esc(App.t("darkMode"))}</span>
            <button type="button" class="btn btn-sm btn-secondary" id="toggle-theme-btn">
              ${App.icon(st.settings.theme === "dark" ? "moon" : "sun", 15)} ${st.settings.theme === "dark" ? "Dark" : "Light"}
            </button>
          </div>

          <div class="switch-row">
            <span>${App.esc(App.t("soundEffects"))}</span>
            <input type="checkbox" id="set-sound" ${st.settings.sound ? "checked" : ""} />
          </div>

          <div class="switch-row">
            <span>${App.esc(App.t("simulatedReplies"))}</span>
            <input type="checkbox" id="set-sim" ${st.settings.simReplies ? "checked" : ""} />
          </div>

          <div class="switch-row">
            <span>${App.esc(App.t("rolePreview"))}</span>
            <select class="select" id="set-role" style="width:170px">
              <option value="admin" ${u.role === "admin" ? "selected" : ""}>👑 ${App.esc(App.t("roleAdmin"))}</option>
              <option value="moderator" ${u.role === "moderator" ? "selected" : ""}>🛡️ ${App.esc(App.t("roleMod"))}</option>
              <option value="member" ${u.role === "member" ? "selected" : ""}>${App.esc(App.t("roleMember"))}</option>
            </select>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">
            <button type="button" class="btn btn-sm btn-danger" id="btn-sign-out">${App.icon("logOut", 15)} ${App.esc(App.t("signOut"))}</button>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-reset-demo">${App.esc(App.t("resetDemo"))}</button>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn btn-secondary" data-dialog-close>${App.esc(App.t("cancel"))}</button>
          <button class="btn btn-primary" id="save-settings-btn">${App.icon("check", 15)} ${App.esc(App.t("save"))}</button>
        </div>
      </div>
    `);

    const dlg = document.getElementById("app-dialog");
    let chosenBg = u.avatarBg;
    let chosenUrl = u.avatarUrl || "";

    dlg.querySelectorAll(".swatch-btn").forEach((btn) => {
      btn.onclick = () => {
        chosenBg = btn.dataset.grad;
        chosenUrl = "";
        dlg.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        dlg.querySelector("#settings-avatar-preview").innerHTML = App.renderAvatar({ ...u, avatarBg: chosenBg, avatarUrl: "" }, "xl", true);
      };
    });

    dlg.querySelector("#avatar-file-input").onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        chosenUrl = reader.result;
        dlg.querySelector("#settings-avatar-preview").innerHTML = App.renderAvatar({ ...u, avatarUrl: chosenUrl }, "xl", true);
      };
      reader.readAsDataURL(file);
    };

    dlg.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.onclick = () => {
        st.settings.lang = btn.dataset.setLang;
        App.store.save();
        App.render();
        App.openSettingsModal();
      };
    });

    dlg.querySelector("#toggle-theme-btn").onclick = () => {
      st.settings.theme = st.settings.theme === "dark" ? "light" : "dark";
      App.store.save();
      App.render();
      App.openSettingsModal();
    };

    dlg.querySelector("#btn-sign-out").onclick = () => {
      closeDialog();
      st.loggedIn = false;
      App.store.save();
      App.render();
    };

    dlg.querySelector("#btn-reset-demo").onclick = () => {
      if (!confirm(App.t("deleteConfirm"))) return;
      closeDialog();
      App.store.reset();
      App.render();
      App.toast("Demo data restored!", "success");
    };

    dlg.querySelector("#save-settings-btn").onclick = () => {
      u.displayName = dlg.querySelector("#set-display-name").value.trim() || u.displayName;
      u.customStatus = dlg.querySelector("#set-status-text").value.trim();
      u.bio = dlg.querySelector("#set-bio").value.trim();
      u.avatarBg = chosenBg;
      u.avatarUrl = chosenUrl;
      u.role = dlg.querySelector("#set-role").value;
      st.settings.sound = dlg.querySelector("#set-sound").checked;
      st.settings.simReplies = dlg.querySelector("#set-sim").checked;
      App.store.save();
      closeDialog();
      App.render();
      App.toast(st.settings.lang === "km" ? "បានរក្សាទុកការកំណត់!" : "Profile & settings saved!", "success");
    };
  };

  /* ---------- Create / Edit Channel Modal ---------- */
  App.openCreateChannelModal = function (categoryId) {
    const srv = App.store.getServer();
    if (!srv) return;
    openDialog(`
      <div class="dialog-inner">
        <div class="dialog-header">
          <h3>${App.icon("plus", 18)} ${App.esc(App.t("createChannel"))}</h3>
          <button class="icon-btn" data-dialog-close>${App.icon("x")}</button>
        </div>
        <form id="create-channel-form">
          <div class="dialog-body">
            <div class="field">
              <label>${App.esc(App.t("category"))}</label>
              <select class="select" id="ch-cat">
                ${srv.categories.map((c) => `<option value="${App.esc(c.id)}" ${c.id === categoryId ? "selected" : ""}>${App.esc(App.bi(c, "nameKm", "nameEn"))}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label>${App.esc(App.t("channelType"))}</label>
              <select class="select" id="ch-type">
                <option value="text"># ${App.esc(App.t("textChannel"))}</option>
                <option value="voice">🔊 ${App.esc(App.t("voiceChannel"))}</option>
                <option value="announcement">📢 ${App.esc(App.t("announcementChannel"))}</option>
              </select>
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label>${App.esc(App.t("channelName"))}</label>
                <input class="input" id="ch-name-km" placeholder="ឧ. រឿងកំប្លែង" required />
              </div>
              <div class="field">
                <label>${App.esc(App.t("channelNameEn"))}</label>
                <input class="input" id="ch-name-en" placeholder="memes-kh" required />
              </div>
            </div>
            <div class="field">
              <label>${App.esc(App.t("channelDesc"))}</label>
              <input class="input" id="ch-desc" placeholder="ចែករំលែករឿងសប្បាយៗ..." />
            </div>
            <div class="switch-row">
              <span>🔒 ${App.esc(App.t("privateChannel"))}</span>
              <input type="checkbox" id="ch-private" />
            </div>
          </div>
          <div class="dialog-footer">
            <button type="button" class="btn btn-secondary" data-dialog-close>${App.esc(App.t("cancel"))}</button>
            <button type="submit" class="btn btn-primary">${App.esc(App.t("create"))}</button>
          </div>
        </form>
      </div>
    `, "sm");

    document.getElementById("create-channel-form").onsubmit = (e) => {
      e.preventDefault();
      const catId = document.getElementById("ch-cat").value;
      const cat = srv.categories.find((c) => c.id === catId);
      if (!cat) return;
      const type = document.getElementById("ch-type").value;
      const nameKm = document.getElementById("ch-name-km").value.trim();
      const nameEn = document.getElementById("ch-name-en").value.trim().toLowerCase().replace(/\s+/g, "-");
      const desc = document.getElementById("ch-desc").value.trim();
      const isPrivate = document.getElementById("ch-private").checked;
      const newCh = {
        id: App.uid(type === "voice" ? "vc" : "ch"),
        type,
        nameKm,
        nameEn,
        descKm: desc || nameKm,
        descEn: desc || nameEn,
        isPrivate,
        unread: 0,
        occupants: type === "voice" ? [] : undefined,
      };
      cat.channels.push(newCh);
      if (type !== "voice") {
        App.store.state.messages[newCh.id] = [{
          id: App.uid("m"),
          authorId: App.store.state.currentUserId,
          text: `${App.t("welcomeTo")} **#${nameKm}** (${nameEn})! 🎉`,
          timestamp: new Date().toISOString(),
          reactions: { "🎉": [App.store.state.currentUserId] },
          attachments: [],
        }];
        App.store.state.view.channelId = newCh.id;
        App.store.state.view.voiceRoomOpen = false;
      }
      App.store.save();
      closeDialog();
      App.render();
      App.toast(`Created #${nameKm}`, "success");
    };
  };

  /* ---------- Create Community Modal ---------- */
  App.openCreateServerModal = function () {
    openDialog(`
      <div class="dialog-inner">
        <div class="dialog-header">
          <h3>${App.icon("sparkles", 18)} ${App.esc(App.t("createServer"))}</h3>
          <button class="icon-btn" data-dialog-close>${App.icon("x")}</button>
        </div>
        <form id="create-srv-form">
          <div class="dialog-body">
            <div class="form-grid-2">
              <div class="field">
                <label>${App.esc(App.t("serverName"))} (ខ្មែរ / EN)</label>
                <input class="input" id="srv-name" placeholder="ឧ. សៀមរាប អ្នកថតរូប" required />
              </div>
              <div class="field">
                <label>${App.esc(App.t("serverIcon"))}</label>
                <input class="input" id="srv-icon" value="🏛️" maxlength="4" />
              </div>
            </div>
            <div class="field">
              <label>${App.esc(App.t("category"))}</label>
              <select class="select" id="srv-cat">
                <option value="culture">${App.esc(App.t("culture"))}</option>
                <option value="tech">${App.esc(App.t("tech"))}</option>
                <option value="gaming">${App.esc(App.t("gaming"))}</option>
                <option value="creative">${App.esc(App.t("creative"))}</option>
                <option value="education">${App.esc(App.t("education"))}</option>
                <option value="business">${App.esc(App.t("business"))}</option>
              </select>
            </div>
            <div class="field">
              <label>${App.esc(App.t("serverDesc"))}</label>
              <textarea class="textarea" id="srv-desc" placeholder="សហគមន៍សម្រាប់..."></textarea>
            </div>
          </div>
          <div class="dialog-footer">
            <button type="button" class="btn btn-secondary" data-dialog-close>${App.esc(App.t("cancel"))}</button>
            <button type="submit" class="btn btn-primary">${App.esc(App.t("create"))}</button>
          </div>
        </form>
      </div>
    `, "sm");

    document.getElementById("create-srv-form").onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("srv-name").value.trim();
      const icon = document.getElementById("srv-icon").value.trim() || "🇰🇭";
      const cat = document.getElementById("srv-cat").value;
      const desc = document.getElementById("srv-desc").value.trim() || "សហគមន៍ខ្មែរថ្មីនៅលើ AngkorHub";
      const chId = App.uid("ch");
      const vcId = App.uid("vc");
      const srv = {
        id: App.uid("srv"),
        nameKm: name,
        nameEn: name,
        icon,
        bannerBg: "linear-gradient(135deg,#312e81 0%,#4f46e5 55%,#d97706 100%)",
        descKm: desc,
        descEn: desc,
        category: cat,
        verified: false,
        joined: true,
        memberCount: 1,
        onlineCount: 1,
        categories: [
          {
            id: App.uid("cat"),
            nameKm: "🇰🇭 ទូទៅ",
            nameEn: "🇰🇭 General",
            collapsed: false,
            channels: [
              { id: chId, type: "text", nameKm: "ទូទៅ", nameEn: "general", descKm: desc, descEn: desc, isPrivate: false, unread: 0 },
              { id: vcId, type: "voice", nameKm: "បន្ទប់ជជែក", nameEn: "Lounge", descKm: "Voice chat", descEn: "Voice chat", isPrivate: false, occupants: [] },
            ],
          },
        ],
      };
      App.store.state.servers.push(srv);
      App.store.state.messages[chId] = [{
        id: App.uid("m"),
        authorId: App.store.state.currentUserId,
        text: `🎉 សូមស្វាគមន៍មកកាន់សហគមន៍ថ្មី **${name}**!`,
        timestamp: new Date().toISOString(),
        reactions: { "🇰🇭": [App.store.state.currentUserId] },
        attachments: [],
      }];
      App.store.state.view.mode = "server";
      App.store.state.view.serverId = srv.id;
      App.store.state.view.channelId = chId;
      App.store.save();
      closeDialog();
      App.render();
      App.toast(`Community "${name}" created!`, "success");
    };
  };

  /* ---------- Invite Link Modal ---------- */
  App.openInviteModal = function () {
    const srv = App.store.getServer();
    let invite = App.store.state.invites.find((i) => i.serverId === srv.id);
    if (!invite) {
      invite = { code: `${srv.nameEn.toLowerCase().replace(/[^a-z0-9]/g, "")}-${Math.floor(100 + Math.random() * 900)}`, serverId: srv.id, uses: 0, maxUses: 100, createdBy: App.store.state.currentUserId, expires: "7 days" };
      App.store.state.invites.push(invite);
      App.store.save();
    }
    const url = `https://angkorhub.kh/invite/${invite.code}`;
    openDialog(`
      <div class="dialog-inner">
        <div class="dialog-header">
          <h3>${App.icon("link", 18)} ${App.esc(App.t("inviteTitle"))}</h3>
          <button class="icon-btn" data-dialog-close>${App.icon("x")}</button>
        </div>
        <div class="dialog-body">
          <p style="margin-top:0;color:var(--text-secondary);font-size:13.5px">${App.esc(App.t("inviteDesc"))}</p>
          <div style="display:flex;gap:8px">
            <input class="input" id="invite-link-input" readonly value="${App.esc(url)}" />
            <button class="btn btn-primary" id="copy-invite-btn">${App.icon("copy", 15)} ${App.esc(App.t("copy"))}</button>
          </div>
          <div style="margin-top:12px;font-size:12px;color:var(--text-muted)">
            ${App.esc(App.bi(srv, "nameKm", "nameEn"))} • ${invite.uses}/${invite.maxUses} uses • Expires: ${App.esc(invite.expires)}
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn btn-secondary" id="new-invite-btn">${App.icon("sparkles", 14)} ${App.esc(App.t("generateNewInvite"))}</button>
          <button class="btn btn-ghost" data-dialog-close>${App.esc(App.t("close"))}</button>
        </div>
      </div>
    `, "sm");

    document.getElementById("copy-invite-btn").onclick = () => {
      App.copyText(url).then(() => App.toast(App.t("copied"), "success"));
    };
    document.getElementById("new-invite-btn").onclick = () => {
      const code = `kh-${Math.random().toString(36).slice(2, 8)}`;
      App.store.state.invites.unshift({ code, serverId: srv.id, uses: 0, maxUses: 50, createdBy: App.store.state.currentUserId, expires: "7 days" });
      App.store.save();
      document.getElementById("invite-link-input").value = `https://angkorhub.kh/invite/${code}`;
      App.toast("New invite generated!", "success");
    };
  };

  /* ---------- Admin & Moderator Dashboard ---------- */
  App.openAdminDashboard = function (tab = "overview") {
    if (!App.store.isModOrAdmin()) {
      App.toast("Admin/Moderator permission required", "error");
      return;
    }
    const st = App.store.state;
    const srv = App.store.getServer();
    const userArr = Object.values(st.users);
    const totalChannels = srv.categories.reduce((a, c) => a + c.channels.length, 0);
    const activeRooms = srv.categories.reduce((a, c) => a + c.channels.filter((ch) => ch.type === "voice" && ch.occupants && ch.occupants.length).length, 0);

    let body = "";
    if (tab === "overview") {
      body = `
        <div class="stat-grid">
          <div class="stat-card"><div class="stat-value">${userArr.length}</div><div class="stat-label">${App.esc(App.t("totalMembers"))}</div></div>
          <div class="stat-card"><div class="stat-value">${App.store.totalMessagesCount()}</div><div class="stat-label">${App.esc(App.t("messagesToday"))}</div></div>
          <div class="stat-card"><div class="stat-value">${totalChannels}</div><div class="stat-label">${App.esc(App.t("totalChannels"))}</div></div>
          <div class="stat-card"><div class="stat-value" style="color:var(--status-online)">${activeRooms}</div><div class="stat-label">${App.esc(App.t("activeRooms"))}</div></div>
        </div>
        <div style="padding:14px;border-radius:var(--radius-md);background:var(--bg-surface);border:1px solid var(--border-subtle)">
          <h4 style="margin:0 0 10px">📢 ${App.esc(App.t("postAnnouncement"))}</h4>
          <form id="admin-ann-form">
            <div class="field"><label>${App.esc(App.t("announcementTitle"))}</label><input class="input" id="ann-title" placeholder="ឧ. កិច្ចប្រជុំសហគមន៍ចុងសប្តាហ៍" required /></div>
            <div class="field"><label>${App.esc(App.t("announcementBody"))}</label><textarea class="textarea" id="ann-body" required placeholder="សូមអញ្ជើញបងប្អូនចូលរួម..."></textarea></div>
            <button type="submit" class="btn btn-primary">${App.icon("megaphone", 15)} ${App.esc(App.t("postAnnouncement"))}</button>
          </form>
        </div>`;
    } else if (tab === "members") {
      body = `
        <table class="admin-table">
          <thead><tr><th>Member</th><th>Username</th><th>Role</th><th>Status</th></tr></thead>
          <tbody>
            ${userArr.map((u) => `
              <tr>
                <td><div style="display:flex;align-items:center;gap:8px">${App.renderAvatar(u, "xs", false)}<strong>${App.esc(u.displayName)}</strong></div></td>
                <td style="color:var(--text-muted)">@${App.esc(u.username)}</td>
                <td>
                  <select class="select" style="padding:4px 8px;width:135px" data-admin-role-uid="${App.esc(u.id)}">
                    <option value="admin" ${u.role === "admin" ? "selected" : ""}>Admin</option>
                    <option value="moderator" ${u.role === "moderator" ? "selected" : ""}>Moderator</option>
                    <option value="member" ${u.role === "member" ? "selected" : ""}>Member</option>
                  </select>
                </td>
                <td><span style="font-size:12px;color:var(--text-secondary)">${App.esc(App.t(u.status || "offline"))}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>`;
    } else if (tab === "channels") {
      body = `
        <div style="margin-bottom:12px;display:flex;justify-content:flex-end">
          <button class="btn btn-sm btn-primary" id="admin-new-ch-btn">${App.icon("plus", 14)} ${App.esc(App.t("createChannel"))}</button>
        </div>
        <table class="admin-table">
          <thead><tr><th>Channel</th><th>Category</th><th>Visibility</th><th></th></tr></thead>
          <tbody>
            ${srv.categories.flatMap((cat) => cat.channels.map((ch) => `
              <tr>
                <td><strong>${ch.type === "voice" ? "🔊" : ch.type === "announcement" ? "📢" : "#"} ${App.esc(App.bi(ch, "nameKm", "nameEn"))}</strong></td>
                <td style="color:var(--text-muted)">${App.esc(App.bi(cat, "nameKm", "nameEn"))}</td>
                <td>
                  <button class="btn btn-sm btn-secondary" data-toggle-priv="${App.esc(ch.id)}">${ch.isPrivate ? `🔒 ${App.esc(App.t("privateLocked"))}` : `🌐 ${App.esc(App.t("public"))}`}</button>
                </td>
                <td style="text-align:right">
                  <button class="icon-btn danger" data-del-ch="${App.esc(ch.id)}" title="${App.esc(App.t("delete"))}">${App.icon("trash", 15)}</button>
                </td>
              </tr>
            `)).join("")}
          </tbody>
        </table>`;
    } else {
      body = `
        <div style="margin-bottom:12px;display:flex;justify-content:flex-end">
          <button class="btn btn-sm btn-primary" id="admin-new-inv-btn">${App.icon("plus", 14)} ${App.esc(App.t("generateNewInvite"))}</button>
        </div>
        <table class="admin-table">
          <thead><tr><th>Code</th><th>Uses</th><th>Expires</th><th></th></tr></thead>
          <tbody>
            ${st.invites.map((inv) => `
              <tr>
                <td><code>angkorhub.kh/invite/${App.esc(inv.code)}</code></td>
                <td>${inv.uses}/${inv.maxUses}</td>
                <td>${App.esc(inv.expires)}</td>
                <td style="text-align:right">
                  <button class="icon-btn" data-copy-inv="${App.esc(inv.code)}">${App.icon("copy", 14)}</button>
                  <button class="icon-btn danger" data-del-inv="${App.esc(inv.code)}">${App.icon("trash", 14)}</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>`;
    }

    openDialog(`
      <div class="dialog-inner">
        <div class="dialog-header">
          <h3>${App.icon("shield", 19)} ${App.esc(App.t("adminDashboard"))} — ${App.esc(App.bi(srv, "nameKm", "nameEn"))}</h3>
          <button class="icon-btn" data-dialog-close>${App.icon("x")}</button>
        </div>
        <div style="padding:10px 20px;border-bottom:1px solid var(--border-subtle);background:rgba(0,0,0,0.08)">
          <div class="tabs-row">
            <button class="tab-btn ${tab === "overview" ? "active" : ""}" data-admin-tab="overview">${App.esc(App.t("overview"))}</button>
            <button class="tab-btn ${tab === "members" ? "active" : ""}" data-admin-tab="members">${App.esc(App.t("membersTab"))}</button>
            <button class="tab-btn ${tab === "channels" ? "active" : ""}" data-admin-tab="channels">${App.esc(App.t("channelsTab"))}</button>
            <button class="tab-btn ${tab === "invites" ? "active" : ""}" data-admin-tab="invites">${App.esc(App.t("invitesTab"))}</button>
          </div>
        </div>
        <div class="dialog-body">${body}</div>
      </div>
    `);

    const dlg = document.getElementById("app-dialog");
    dlg.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.onclick = () => App.openAdminDashboard(btn.dataset.adminTab);
    });
    const annForm = dlg.querySelector("#admin-ann-form");
    if (annForm) {
      annForm.onsubmit = (e) => {
        e.preventDefault();
        const title = dlg.querySelector("#ann-title").value.trim();
        const text = dlg.querySelector("#ann-body").value.trim();
        const targetCh = srv.categories.flatMap((c) => c.channels).find((c) => c.type === "announcement") || srv.categories[0].channels[0];
        App.store.getMessages(targetCh.id).push({
          id: App.uid("m"),
          authorId: st.currentUserId,
          text: `📢 **${title}**\n${text}`,
          timestamp: new Date().toISOString(),
          pinned: true,
          reactions: { "🇰🇭": [st.currentUserId] },
          attachments: [],
        });
        st.notifications.unshift({
          id: App.uid("n"),
          title: App.t("announcementsTab"),
          text: title,
          time: new Date().toISOString(),
          read: false,
          target: { mode: "server", serverId: srv.id, channelId: targetCh.id },
        });
        App.store.save();
        closeDialog();
        st.view.channelId = targetCh.id;
        App.render();
        App.toast("Announcement published!", "success");
      };
    }
    dlg.querySelectorAll("[data-admin-role-uid]").forEach((sel) => {
      sel.onchange = () => {
        const target = st.users[sel.dataset.adminRoleUid];
        if (target) {
          target.role = sel.value;
          App.store.save();
          App.render();
          App.toast(`${target.nameEn || target.displayName} → ${sel.value}`, "success");
        }
      };
    });
    const newChBtn = dlg.querySelector("#admin-new-ch-btn");
    if (newChBtn) newChBtn.onclick = () => App.openCreateChannelModal(srv.categories[0].id);
    dlg.querySelectorAll("[data-toggle-priv]").forEach((btn) => {
      btn.onclick = () => {
        const found = App.store.getChannel(btn.dataset.togglePriv, srv.id);
        if (found) {
          found.channel.isPrivate = !found.channel.isPrivate;
          App.store.save();
          App.render();
          App.openAdminDashboard("channels");
        }
      };
    });
    dlg.querySelectorAll("[data-del-ch]").forEach((btn) => {
      btn.onclick = () => {
        if (!confirm(App.t("deleteConfirm"))) return;
        for (const cat of srv.categories) {
          cat.channels = cat.channels.filter((c) => c.id !== btn.dataset.delCh);
        }
        App.store.save();
        App.render();
        App.openAdminDashboard("channels");
      };
    });
    const newInvBtn = dlg.querySelector("#admin-new-inv-btn");
    if (newInvBtn) {
      newInvBtn.onclick = () => {
        st.invites.unshift({ code: `kh-${Math.random().toString(36).slice(2, 8)}`, serverId: srv.id, uses: 0, maxUses: 100, createdBy: st.currentUserId, expires: "30 days" });
        App.store.save();
        App.openAdminDashboard("invites");
      };
    }
    dlg.querySelectorAll("[data-copy-inv]").forEach((btn) => {
      btn.onclick = () => App.copyText(`https://angkorhub.kh/invite/${btn.dataset.copyInv}`).then(() => App.toast(App.t("copied"), "success"));
    });
    dlg.querySelectorAll("[data-del-inv]").forEach((btn) => {
      btn.onclick = () => {
        st.invites = st.invites.filter((i) => i.code !== btn.dataset.delInv);
        App.store.save();
        App.openAdminDashboard("invites");
      };
    });
  };

  /* ---------- Member Profile Popover ---------- */
  App.openMemberPopover = function (anchorEl, userId) {
    const u = App.store.state.users[userId];
    if (!u) return;
    const isMe = userId === App.store.state.currentUserId;
    const isFriend = App.store.state.friends.includes(userId);
    App.showPopover(anchorEl, `
      <div style="margin:-10px -10px 10px;height:54px;border-radius:13px 13px 0 0;background:${App.esc(u.avatarBg || "var(--accent-gradient)")}"></div>
      <div style="margin-top:-36px;display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:8px">
        <div style="border:4px solid var(--bg-elevated);border-radius:50%">${App.renderAvatar(u, "lg", true)}</div>
        ${App.roleBadge(u.role)}
      </div>
      <div style="font-size:16px;font-weight:800">${App.esc(u.displayName)}</div>
      <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px">@${App.esc(u.username)} • ${App.esc(App.t(u.status || "offline"))}</div>
      ${u.customStatus ? `<div style="font-size:12.5px;padding:6px 9px;border-radius:8px;background:var(--bg-surface);margin-bottom:8px">${App.esc(u.customStatus)}</div>` : ""}
      ${u.bio ? `<p style="margin:0 0 10px;font-size:12.5px;color:var(--text-secondary)">${App.esc(u.bio)}</p>` : ""}
      <div style="font-size:11px;color:var(--text-muted);margin-bottom:10px">Joined: ${App.esc(u.joinedAt || "2024")}</div>
      ${isMe ? `
        <button class="btn btn-sm btn-primary" style="width:100%" id="pop-edit-profile">${App.icon("edit", 14)} ${App.esc(App.t("edit"))} ${App.esc(App.t("profile"))}</button>
      ` : `
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm btn-primary" style="flex:1" id="pop-dm-btn">${App.icon("messageSquare", 14)} ${App.esc(App.t("message"))}</button>
          ${!isFriend ? `<button class="btn btn-sm btn-secondary" id="pop-add-btn" title="${App.esc(App.t("addFriend"))}">${App.icon("userPlus", 14)}</button>` : ""}
        </div>
      `}
    `, "right");

    const editBtn = document.getElementById("pop-edit-profile");
    if (editBtn) editBtn.onclick = () => { App.closePopovers(); App.openSettingsModal(); };
    const dmBtn = document.getElementById("pop-dm-btn");
    if (dmBtn) dmBtn.onclick = () => { App.closePopovers(); App.openDM(userId); };
    const addBtn = document.getElementById("pop-add-btn");
    if (addBtn) addBtn.onclick = () => {
      App.store.state.friends.push(userId);
      App.store.save();
      App.closePopovers();
      App.toast(`Added ${u.displayName} as friend!`, "success");
    };
  };

  /* ---------- Notifications Popover ---------- */
  App.openNotificationsPopover = function (anchorEl) {
    const st = App.store.state;
    App.showPopover(anchorEl, `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 4px 10px;border-bottom:1px solid var(--border-subtle);margin-bottom:6px">
        <strong style="font-size:13.5px">${App.icon("bell", 14)} ${App.esc(App.t("notifications"))}</strong>
        <button class="btn btn-sm btn-ghost" id="mark-all-read-btn" style="height:24px;font-size:11.5px;color:var(--accent)">${App.esc(App.t("markAllRead"))}</button>
      </div>
      ${st.notifications.length ? st.notifications.map((n) => `
        <button class="menu-item" style="align-items:flex-start;background:${n.read ? "transparent" : "var(--accent-soft)"};margin-bottom:4px" data-notif-id="${App.esc(n.id)}">
          <span style="width:8px;height:8px;border-radius:50%;background:${n.read ? "transparent" : "var(--accent)"};margin-top:6px;flex-shrink:0"></span>
          <div style="min-width:0;flex:1">
            <div style="font-weight:700;font-size:12.5px">${App.esc(n.title)}</div>
            <div style="font-size:12px;color:var(--text-secondary)">${App.esc(n.text)}</div>
            <div style="font-size:10.5px;color:var(--text-muted);margin-top:2px">${App.formatTime(n.time)}</div>
          </div>
        </button>
      `).join("") : `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:13px">${App.esc(App.t("noNotifications"))}</div>`}
    `, "right");

    const markBtn = document.getElementById("mark-all-read-btn");
    if (markBtn) markBtn.onclick = () => {
      st.notifications.forEach((n) => { n.read = true; });
      App.store.save();
      App.closePopovers();
      App.render();
    };
    document.querySelectorAll("[data-notif-id]").forEach((el) => {
      el.onclick = () => {
        const n = st.notifications.find((x) => x.id === el.dataset.notifId);
        if (!n) return;
        n.read = true;
        if (n.target) {
          Object.assign(st.view, n.target);
          st.view.voiceRoomOpen = false;
        }
        App.store.save();
        App.closePopovers();
        App.render();
      };
    });
  };

  /* ---------- Status Picker Popover ---------- */
  App.openStatusPopover = function (anchorEl) {
    const u = App.store.currentUser();
    const statuses = [
      { id: "online", color: "var(--status-online)" },
      { id: "idle", color: "var(--status-idle)" },
      { id: "dnd", color: "var(--status-dnd)" },
      { id: "offline", color: "var(--status-offline)" },
    ];
    App.showPopover(anchorEl, `
      ${statuses.map((s) => `
        <button class="menu-item" data-set-status="${s.id}">
          <span style="width:10px;height:10px;border-radius:50%;background:${s.color}"></span>
          <span style="flex:1">${App.esc(App.t(s.id))}</span>
          ${u.status === s.id ? App.icon("check", 14) : ""}
        </button>
      `).join("")}
      <hr style="border:none;border-top:1px solid var(--border-subtle);margin:6px 0"/>
      <button class="menu-item" id="pop-open-settings">${App.icon("settings", 15)} ${App.esc(App.t("profile"))} & ${App.esc(App.t("settings"))}</button>
    `, "left");

    document.querySelectorAll("[data-set-status]").forEach((btn) => {
      btn.onclick = () => {
        u.status = btn.dataset.setStatus;
        App.store.save();
        App.closePopovers();
        App.render();
      };
    });
    document.getElementById("pop-open-settings").onclick = () => { App.closePopovers(); App.openSettingsModal(); };
  };

  /* Close dialog on light-dismiss backdrop click */
  document.addEventListener("DOMContentLoaded", () => {
    const dlg = document.getElementById("app-dialog");
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
      if (e.target.closest("[data-dialog-close]")) dlg.close();
    });
  });

  App.openDialog = openDialog;
  App.closeDialog = closeDialog;
})(window.AngkorApp);
