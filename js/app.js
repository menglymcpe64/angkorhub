/* AngkorHub Main Controller — Server Rail, Channels, Real-Time Chat, Search & Events */
window.AngkorApp = window.AngkorApp || {};

(function (App) {
  let replyToMsg = null;
  let editingMsgId = null;
  let pendingAttachments = [];
  let typingUser = null;
  let typingTimeout = null;
  let simReplyTimeout = null;

  const SIM_REPLIES_KM = [
    "ពិតជាឡូយណាស់បង! 🇰🇭🔥",
    "យល់ស្រប 100%! ចាំជួបគ្នានៅបន្ទប់សំឡេងល្ងាចនេះណា ☕",
    "អរគុណសម្រាប់ការចែករំលែក! 🙏",
    "ស្តាប់ទៅសប្បាយណាស់! តោះធ្វើគម្រោងនេះជាមួយគ្នា 🚀",
    "Wow, love this idea! សហគមន៍ខ្មែរយើងខ្លាំងណាស់ ✨",
  ];

  function syncThemeAndLang() {
    const st = App.store.state;
    document.documentElement.setAttribute("data-theme", st.settings.theme || "dark");
    document.documentElement.setAttribute("lang", st.settings.lang || "km");
    document.getElementById("app").classList.toggle("members-hidden", !st.settings.showMembers || st.view.mode !== "server");
  }

  function closeMobileDrawers() {
    const app = document.getElementById("app");
    app.classList.remove("mobile-nav-open", "mobile-members-open");
    document.getElementById("mobile-backdrop").classList.remove("open");
  }

  App.openDM = function (userId) {
    const st = App.store.state;
    if (!st.dms.some((d) => d.userId === userId)) {
      st.dms.unshift({ userId, unread: 0 });
    } else {
      const dm = st.dms.find((d) => d.userId === userId);
      if (dm) dm.unread = 0;
    }
    st.view.mode = "home";
    st.view.homeTab = "dm";
    st.view.dmUserId = userId;
    st.view.voiceRoomOpen = false;
    st.view.searchQuery = "";
    replyToMsg = null;
    editingMsgId = null;
    pendingAttachments = [];
    closeMobileDrawers();
    App.store.save();
    App.render();
  };

  /* ---------- Left Sidebar: Server Rail ---------- */
  function renderServerRail() {
    const st = App.store.state;
    const rail = document.getElementById("server-rail");
    const joinedServers = st.servers.filter((s) => s.joined);
    const dmUnread = App.store.dmUnreadTotal();
    const notifCount = App.store.unreadNotifications();

    rail.innerHTML = `
      <div class="rail-section">
        <div class="rail-item-wrap ${st.view.mode === "home" ? "active" : ""} ${dmUnread > 0 ? "has-unread" : ""}">
          <span class="rail-pill"></span>
          <button class="rail-btn brand-btn" data-action="go-home" title="${App.esc(App.t("home"))}" aria-label="${App.esc(App.t("home"))}">
            ${App.brandLogoSvg(28)}
            ${dmUnread > 0 ? `<span class="rail-badge">${dmUnread}</span>` : ""}
          </button>
        </div>

        <div class="rail-divider"></div>

        ${joinedServers.map((s) => {
          const isActive = st.view.mode === "server" && st.view.serverId === s.id;
          const unread = App.store.serverUnreadCount(s);
          return `
            <div class="rail-item-wrap ${isActive ? "active" : ""} ${unread > 0 ? "has-unread" : ""}">
              <span class="rail-pill"></span>
              <button class="rail-btn" data-action="select-server" data-sid="${App.esc(s.id)}" title="${App.esc(App.bi(s, "nameKm", "nameEn"))}" aria-label="${App.esc(App.bi(s, "nameKm", "nameEn"))}">
                ${s.useLogo ? App.brandLogoSvg(24) : `<span style="font-size:21px">${App.esc(s.icon)}</span>`}
                ${unread > 0 ? `<span class="rail-badge">${unread > 99 ? "99+" : unread}</span>` : ""}
              </button>
            </div>`;
        }).join("")}

        <div class="rail-divider"></div>

        <div class="rail-item-wrap ${st.view.mode === "explore" ? "active" : ""}">
          <span class="rail-pill"></span>
          <button class="rail-btn action-btn" data-action="go-explore" title="${App.esc(App.t("explore"))}" aria-label="${App.esc(App.t("explore"))}">
            ${App.icon("compass", 21)}
          </button>
        </div>

        <div class="rail-item-wrap">
          <button class="rail-btn action-btn" data-action="open-create-server" title="${App.esc(App.t("createServer"))}" aria-label="${App.esc(App.t("createServer"))}">
            ${App.icon("plus", 21)}
          </button>
        </div>
      </div>

      <div class="rail-bottom">
        <button class="rail-btn utility-btn" data-action="open-notifications" title="${App.esc(App.t("notifications"))}" aria-label="${App.esc(App.t("notifications"))}">
          ${App.icon("bell", 19)}
          ${notifCount > 0 ? `<span class="notif-badge">${notifCount}</span>` : ""}
        </button>
        <button class="rail-btn utility-btn lang-btn" data-action="toggle-lang" title="Switch Language / ប្តូរភាសា">
          ${st.settings.lang === "km" ? "ខ្មែរ" : "EN"}
        </button>
        <button class="rail-btn utility-btn" data-action="open-settings" title="${App.esc(App.t("settings"))}" aria-label="${App.esc(App.t("settings"))}">
          ${App.icon("settings", 18)}
        </button>
        <button class="rail-avatar-btn" data-action="open-status-menu" title="${App.esc(App.store.currentUser().displayName)}">
          ${App.renderAvatar(App.store.currentUser(), "md", true)}
        </button>
      </div>
    `;
  }

  /* ---------- Middle Sidebar: Channels / DMs ---------- */
  function renderMiddleSidebar() {
    const st = App.store.state;
    const el = document.getElementById("middle-sidebar");
    const me = App.store.currentUser();

    let topHtml = "";
    let bodyHtml = "";

    if (st.view.mode === "home" || st.view.mode === "explore") {
      const pendingCount = st.pendingRequests.length;
      topHtml = `
        <div class="sidebar-header">
          <div class="server-title-text">${App.icon("messageSquare", 17)} <span class="truncate">${App.esc(App.t("brand"))}</span></div>
          <button class="icon-btn" data-action="toggle-theme-quick" title="Theme">${App.icon(st.settings.theme === "dark" ? "sun" : "moon", 16)}</button>
        </div>`;
      bodyHtml = `
        <div class="sidebar-scroll">
          <button class="channel-item ${st.view.mode === "home" && st.view.homeTab === "friends" ? "active" : ""}" data-action="open-friends">
            <span class="channel-icon">${App.icon("users", 17)}</span>
            <span class="channel-meta"><span class="channel-name-line">${App.esc(App.t("friends"))}</span></span>
            ${pendingCount ? `<span class="channel-unread-pill">${pendingCount}</span>` : ""}
          </button>
          <button class="channel-item ${st.view.mode === "explore" ? "active" : ""}" data-action="go-explore">
            <span class="channel-icon">${App.icon("compass", 17)}</span>
            <span class="channel-meta"><span class="channel-name-line">${App.esc(App.t("explore"))}</span></span>
          </button>

          <div class="category-block">
            <div class="category-header"><span>${App.esc(App.t("directMessages"))}</span></div>
            ${st.dms.map((d) => {
              const u = st.users[d.userId];
              if (!u) return "";
              const isAct = st.view.mode === "home" && st.view.homeTab === "dm" && st.view.dmUserId === u.id;
              return `
                <button class="channel-item ${isAct ? "active" : ""} ${d.unread ? "unread" : ""}" data-action="open-dm" data-uid="${App.esc(u.id)}">
                  ${App.renderAvatar(u, "xs", true)}
                  <span class="channel-meta">
                    <span class="channel-name-line truncate">${App.esc(u.displayName)}</span>
                    <span class="channel-desc-line truncate">${App.esc(u.customStatus || App.t(u.status || "offline"))}</span>
                  </span>
                  ${d.unread ? `<span class="channel-unread-pill">${d.unread}</span>` : ""}
                </button>`;
            }).join("")}
          </div>
        </div>`;
    } else {
      const srv = App.store.getServer();
      const canManage = App.store.isModOrAdmin();
      topHtml = `
        <div class="sidebar-header">
          <button class="server-title-btn" data-action="open-invite" title="${App.esc(App.bi(srv, "descKm", "descEn"))}">
            <span class="server-title-text">
              <span class="truncate">${App.esc(App.bi(srv, "nameKm", "nameEn"))}</span>
              ${srv.verified ? `<span style="color:var(--accent-gold);display:grid;place-items:center" title="Verified Khmer Community">${App.icon("sparkles", 14)}</span>` : ""}
            </span>
          </button>
          <div style="display:flex;align-items:center;gap:2px">
            <button class="icon-btn" data-action="open-invite" title="${App.esc(App.t("invite"))}">${App.icon("userPlus", 16)}</button>
            ${canManage ? `<button class="icon-btn" data-action="open-admin" title="${App.esc(App.t("adminDashboard"))}">${App.icon("shield", 16)}</button>` : ""}
          </div>
        </div>`;

      bodyHtml = `
        <div class="sidebar-banner">
          <div class="sidebar-banner-top">
            <span class="sidebar-banner-title">${App.esc(App.bi(srv, "nameKm", "nameEn"))}</span>
            <span class="role-badge admin">🇰🇭 KH</span>
          </div>
          <div class="sidebar-banner-stats">
            <span><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--status-online);margin-right:4px"></span>${srv.onlineCount.toLocaleString()}</span>
            <span>• ${srv.memberCount.toLocaleString()} ${App.esc(App.t("members"))}</span>
          </div>
        </div>

        <div class="sidebar-scroll">
          ${srv.categories.map((cat) => {
            const visibleChannels = cat.channels.filter((ch) => App.store.canSeeChannel(ch));
            const collapsed = !!st.collapsedCategories[cat.id];
            return `
              <div class="category-block ${collapsed ? "collapsed" : ""}">
                <div class="category-header">
                  <button class="category-toggle" data-action="toggle-cat" data-cid="${App.esc(cat.id)}">
                    <span class="category-chevron">${App.icon("chevronDown", 13, 2.2)}</span>
                    <span class="truncate">${App.esc(App.bi(cat, "nameKm", "nameEn"))}</span>
                  </button>
                  ${canManage ? `<button class="category-add-btn" data-action="open-create-channel" data-cid="${App.esc(cat.id)}" title="${App.esc(App.t("createChannel"))}">${App.icon("plus", 14)}</button>` : ""}
                </div>
                <div class="category-channels">
                  ${visibleChannels.map((ch) => {
                    const isVoice = ch.type === "voice";
                    const isActive = !isVoice && st.view.channelId === ch.id && !st.view.voiceRoomOpen;
                    const isVoiceJoined = isVoice && st.view.voiceChannelId === ch.id;
                    const iconName = ch.isPrivate ? "lock" : ch.type === "voice" ? "volume" : ch.type === "announcement" ? "megaphone" : "hash";
                    const occupants = isVoice && ch.occupants ? ch.occupants : [];
                    return `
                      <button class="channel-item ${isActive ? "active" : ""} ${ch.unread > 0 ? "unread" : ""} ${isVoiceJoined ? "voice-connected" : ""}"
                              data-action="select-channel" data-chid="${App.esc(ch.id)}" title="${App.esc(App.bi(ch, "descKm", "descEn"))}">
                        <span class="channel-icon">${App.icon(iconName, 16)}</span>
                        <span class="channel-meta">
                          <span class="channel-name-line truncate">${App.esc(App.bi(ch, "nameKm", "nameEn"))}</span>
                          <span class="channel-desc-line truncate">${App.esc(App.bi(ch, "descKm", "descEn"))}</span>
                        </span>
                        ${ch.unread > 0 ? `<span class="channel-unread-pill">${ch.unread}</span>` : ""}
                      </button>
                      ${occupants.length ? `
                        <div class="voice-occupants">
                          ${occupants.map((uid) => {
                            const ou = st.users[uid];
                            if (!ou) return "";
                            return `<div class="voice-occupant">${App.renderAvatar(ou, "xs", false)}<span class="truncate">${App.esc(ou.displayName)}</span></div>`;
                          }).join("")}
                        </div>` : ""}
                    `;
                  }).join("")}
                </div>
              </div>`;
          }).join("")}
        </div>`;
    }

    let voiceBarHtml = "";
    if (st.view.voiceChannelId) {
      const vInfo = App.store.getChannel(st.view.voiceChannelId);
      if (vInfo) {
        voiceBarHtml = `
          <div class="voice-connection-bar">
            <div class="voice-conn-row">
              <div class="voice-conn-info" style="cursor:pointer" data-action="reopen-voice">
                <div class="voice-conn-status"><span class="live-dot"></span> ${App.esc(App.t("voiceConnected"))}</div>
                <div class="voice-conn-room truncate">${App.esc(App.bi(vInfo.channel, "nameKm", "nameEn"))}</div>
              </div>
              <div style="display:flex;gap:2px">
                <button class="icon-btn ${st.voiceState.muted ? "muted" : ""}" data-action="voice-mute" title="${App.esc(App.t("mute"))}">${App.icon(st.voiceState.muted ? "micOff" : "mic", 16)}</button>
                <button class="icon-btn danger" data-action="voice-leave" title="${App.esc(App.t("disconnect"))}">${App.icon("phoneOff", 16)}</button>
              </div>
            </div>
          </div>`;
      }
    }

    const userBarHtml = `
      <div class="user-bar">
        <button class="user-bar-profile" data-action="open-status-menu">
          ${App.renderAvatar(me, "sm", true)}
          <div style="min-width:0;flex:1">
            <div class="user-bar-name truncate">${App.esc(me.displayName)}</div>
            <div class="user-bar-status truncate">${App.esc(me.customStatus || App.t(me.status || "online"))}</div>
          </div>
        </button>
        <div class="user-bar-actions">
          <button class="icon-btn ${st.voiceState.muted ? "muted" : ""}" data-action="voice-mute" title="${App.esc(App.t("mute"))}">${App.icon(st.voiceState.muted ? "micOff" : "mic", 16)}</button>
          <button class="icon-btn ${st.voiceState.deafened ? "muted" : ""}" data-action="voice-deafen" title="${App.esc(App.t("deafen"))}">${App.icon("headphones", 16)}</button>
          <button class="icon-btn" data-action="open-settings" title="${App.esc(App.t("settings"))}">${App.icon("settings", 16)}</button>
        </div>
      </div>`;

    el.innerHTML = topHtml + bodyHtml + voiceBarHtml + userBarHtml;
  }

  /* ---------- Right Sidebar: Member List ---------- */
  function renderMemberSidebar() {
    const st = App.store.state;
    const el = document.getElementById("member-sidebar");
    if (st.view.mode !== "server") {
      el.innerHTML = "";
      return;
    }
    const users = Object.values(st.users);
    const groups = [
      { key: "admin", title: `${App.t("roleAdmin")} — Admin`, list: users.filter((u) => u.role === "admin" && u.status !== "offline") },
      { key: "moderator", title: `${App.t("roleMod")} — Mod`, list: users.filter((u) => u.role === "moderator" && u.status !== "offline") },
      { key: "member", title: `${App.t("online")}`, list: users.filter((u) => u.role === "member" && u.status !== "offline") },
      { key: "offline", title: `${App.t("offline")}`, list: users.filter((u) => u.status === "offline") },
    ];

    el.innerHTML = groups.filter((g) => g.list.length > 0).map((g) => `
      <div class="member-group-title"><span>${App.esc(g.title)}</span><span>${g.list.length}</span></div>
      ${g.list.map((u) => `
        <button class="member-row ${u.status === "offline" ? "offline" : ""}" data-action="open-member" data-uid="${App.esc(u.id)}">
          ${App.renderAvatar(u, "sm", true)}
          <div class="member-row-info">
            <div class="member-row-name truncate role-name-${App.esc(u.role)}">
              <span class="truncate">${App.esc(u.displayName)}</span>
              ${u.role === "admin" ? App.icon("crown", 12, 2.2) : u.role === "moderator" ? App.icon("shield", 11, 2.2) : ""}
            </div>
            <div class="member-row-status truncate">${App.esc(u.customStatus || App.t(u.status || "offline"))}</div>
          </div>
        </button>
      `).join("")}
    `).join("");
  }

  /* ---------- Main Content: Real-time Chat ---------- */
  function renderChatView(container) {
    const st = App.store.state;
    const isDM = st.view.mode === "home" && st.view.homeTab === "dm";
    let headerIcon = "hash";
    let title = "";
    let desc = "";
    let canPost = true;
    let msgKey = App.store.activeMsgKey();
    let dmUser = null;

    if (isDM) {
      dmUser = st.users[st.view.dmUserId];
      if (!dmUser) { st.view.homeTab = "friends"; App.render(); return; }
      title = dmUser.displayName;
      desc = `@${dmUser.username} • ${dmUser.customStatus || App.t(dmUser.status || "offline")}`;
    } else {
      const info = App.store.getChannel(st.view.channelId);
      if (!info) {
        const srv = App.store.getServer();
        const fallback = srv.categories.flatMap((c) => c.channels).find((c) => c.type !== "voice" && App.store.canSeeChannel(c));
        if (fallback) { st.view.channelId = fallback.id; msgKey = fallback.id; }
      }
      const resolved = App.store.getChannel(msgKey);
      if (!resolved) { container.innerHTML = `<div class="empty-state">${App.esc(App.t("noChannelsHint"))}</div>`; return; }
      headerIcon = resolved.channel.isPrivate ? "lock" : resolved.channel.type === "announcement" ? "megaphone" : "hash";
      title = App.bi(resolved.channel, "nameKm", "nameEn");
      desc = App.bi(resolved.channel, "descKm", "descEn");
      canPost = App.store.canPostInChannel(resolved.channel);
    }

    const allMsgs = App.store.getMessages(msgKey);
    const searchQ = (st.view.searchQuery || "").trim();
    const visibleMsgs = searchQ
      ? allMsgs.filter((m) => (m.text || "").toLowerCase().includes(searchQ.toLowerCase()) || (st.users[m.authorId]?.displayName || "").toLowerCase().includes(searchQ.toLowerCase()))
      : allMsgs;
    const pinnedMsg = [...allMsgs].reverse().find((m) => m.pinned);

    container.innerHTML = `
      <header class="main-header">
        <div class="header-left">
          <button class="icon-btn mobile-menu-btn" data-action="toggle-mobile-nav" aria-label="Menu">${App.icon("menu")}</button>
          ${isDM ? App.renderAvatar(dmUser, "xs", true) : `<span style="color:var(--accent)">${App.icon(headerIcon, 19)}</span>`}
          <div class="header-title-wrap">
            <span class="header-title">${App.esc(title)}</span>
            <span class="header-divider"></span>
            <span class="header-desc">${App.esc(desc)}</span>
          </div>
        </div>
        <div class="header-actions">
          ${isDM ? `
            <button class="icon-btn" data-action="quick-call" data-uid="${App.esc(dmUser.id)}" title="${App.esc(App.t("startCall"))}">${App.icon("phone", 17)}</button>
            <button class="icon-btn" data-action="quick-video" data-uid="${App.esc(dmUser.id)}" title="${App.esc(App.t("videoCall"))}">${App.icon("video", 17)}</button>
          ` : `
            <button class="icon-btn" data-action="jump-pinned" title="${App.esc(App.t("pinnedAnnouncements"))}" ${pinnedMsg ? "" : "disabled style='opacity:.35'"}>${App.icon("pin", 17)}</button>
            <button class="icon-btn" data-action="open-invite" title="${App.esc(App.t("invite"))}">${App.icon("userPlus", 17)}</button>
          `}
          <div class="header-search">
            <span class="header-search-icon">${App.icon("search", 14)}</span>
            <input id="chat-search-input" type="search" value="${App.esc(searchQ)}" placeholder="${App.esc(App.t("search"))}" aria-label="${App.esc(App.t("search"))}" />
            ${searchQ ? `<button class="header-search-clear" data-action="clear-search" title="${App.esc(App.t("clear"))}">${App.icon("x", 12)}</button>` : ""}
          </div>
          ${!isDM ? `<button class="icon-btn ${st.settings.showMembers ? "active" : ""}" data-action="toggle-members" title="${App.esc(App.t("memberList"))}">${App.icon("users", 17)}</button>` : ""}
        </div>
      </header>

      ${pinnedMsg && !searchQ ? `
        <div class="pinned-banner">
          <div class="pinned-banner-text truncate">
            <span style="color:var(--accent-gold);flex-shrink:0">${App.icon("pin", 14)}</span>
            <strong>${App.esc(App.t("pinned"))}:</strong>
            <span class="truncate">${App.esc(pinnedMsg.text.replace(/\*\*/g, "").slice(0, 120))}</span>
          </div>
          <button class="btn btn-sm btn-ghost" data-action="jump-msg" data-mid="${App.esc(pinnedMsg.id)}" style="height:24px;color:var(--accent-gold)">${App.esc(App.t("open"))}</button>
        </div>
      ` : ""}

      ${searchQ ? `
        <div class="search-results-banner">
          <span>${App.esc(App.t("searchMatches"))} "<strong>${App.esc(searchQ)}</strong>" — ${visibleMsgs.length}</span>
          <button class="btn btn-sm btn-ghost" data-action="clear-search" style="height:24px">${App.esc(App.t("clear"))}</button>
        </div>
      ` : ""}

      <div class="chat-scroll" id="chat-scroll">
        ${!searchQ ? `
          <div class="channel-welcome">
            <div class="channel-welcome-icon">${isDM ? App.renderAvatar(dmUser, "lg", false) : App.icon(headerIcon, 28)}</div>
            <h2>${App.esc(isDM ? title : `${App.t("welcomeTo")} #${title}!`)}</h2>
            <p>${App.esc(desc)}</p>
          </div>
        ` : ""}

        ${visibleMsgs.length ? visibleMsgs.map((m, idx) => {
          const author = st.users[m.authorId] || { displayName: "Member", role: "member", avatarBg: "#475569" };
          const prev = visibleMsgs[idx - 1];
          const compact = !searchQ && prev && prev.authorId === m.authorId && !m.replyToId && (new Date(m.timestamp) - new Date(prev.timestamp) < 5 * 60000);
          const replyTarget = m.replyToId ? allMsgs.find((x) => x.id === m.replyToId) : null;
          const replyAuthor = replyTarget ? st.users[replyTarget.authorId] : null;
          const canEdit = m.authorId === st.currentUserId;
          const canDelete = canEdit || App.store.isModOrAdmin();
          const reactions = m.reactions || {};
          const reactionEntries = Object.entries(reactions).filter(([, arr]) => arr && arr.length > 0);
          const isEditing = editingMsgId === m.id;

          return `
            <article class="msg-group ${compact ? "compact" : ""} ${m.pinned ? "pinned" : ""} ${searchQ ? "search-hit" : ""}" id="msg-${App.esc(m.id)}">
              <div class="msg-avatar-col">
                ${compact ? `<span class="msg-compact-time">${App.formatTime(m.timestamp, true)}</span>` : `<button data-action="open-member" data-uid="${App.esc(author.id)}" style="border-radius:50%">${App.renderAvatar(author, "md", false)}</button>`}
              </div>
              <div class="msg-body">
                ${replyTarget ? `
                  <div class="msg-reply-ref" data-action="jump-msg" data-mid="${App.esc(replyTarget.id)}">
                    ${App.icon("reply", 12)} <strong>${App.esc(replyAuthor ? replyAuthor.displayName : "Member")}</strong>:
                    <span class="truncate" style="max-width:260px">${App.esc(replyTarget.text.replace(/\*\*/g, ""))}</span>
                  </div>
                ` : ""}
                ${!compact ? `
                  <div class="msg-header">
                    <span class="msg-author role-name-${App.esc(author.role)}" data-action="open-member" data-uid="${App.esc(author.id)}">${App.esc(author.displayName)}</span>
                    ${App.roleBadge(author.role)}
                    <span class="msg-time">${App.formatTime(m.timestamp)}</span>
                    ${m.edited ? `<span class="msg-edited">(${App.esc(App.t("edited"))})</span>` : ""}
                    ${m.pinned ? `<span class="role-badge admin">${App.icon("pin", 10)} ${App.esc(App.t("pinned"))}</span>` : ""}
                  </div>
                ` : ""}
                ${isEditing ? `
                  <div class="msg-edit-box">
                    <textarea id="edit-msg-textarea">${App.esc(m.text)}</textarea>
                    <div class="msg-edit-actions">
                      <button class="btn btn-sm btn-primary" data-action="save-edit" data-mid="${App.esc(m.id)}">${App.esc(App.t("save"))}</button>
                      <button class="btn btn-sm btn-ghost" data-action="cancel-edit">${App.esc(App.t("cancel"))}</button>
                      <span>Esc = cancel • Enter = save</span>
                    </div>
                  </div>
                ` : `<div class="msg-text">${App.formatMsgHtml(m.text, searchQ)}</div>`}

                ${m.attachments && m.attachments.length ? `
                  <div class="msg-attachments">
                    ${m.attachments.map((att) => att.kind === "image" ? `
                      <div class="msg-img-wrap" data-action="lightbox" data-src="${App.esc(att.url)}" data-cap="${App.esc(att.name)}">
                        <img src="${App.esc(att.url)}" alt="${App.esc(att.name)}" loading="lazy" />
                        <div class="msg-img-caption"><span class="truncate">${App.esc(att.name)}</span><span>${App.formatFileSize(att.size)}</span></div>
                      </div>
                    ` : `
                      <div class="msg-file-card">
                        <div class="msg-file-icon">${App.icon("file", 18)}</div>
                        <div class="msg-file-info">
                          <div class="msg-file-name truncate">${App.esc(att.name)}</div>
                          <div class="msg-file-size">${App.formatFileSize(att.size)}</div>
                        </div>
                        ${att.url ? `<a href="${App.esc(att.url)}" download="${App.esc(att.name)}" class="btn btn-sm btn-secondary">↓</a>` : ""}
                      </div>
                    `).join("")}
                  </div>
                ` : ""}

                ${reactionEntries.length ? `
                  <div class="msg-reactions">
                    ${reactionEntries.map(([emoji, arr]) => `
                      <button class="reaction-pill ${arr.includes(st.currentUserId) ? "reacted" : ""}" data-action="react-msg" data-mid="${App.esc(m.id)}" data-emoji="${App.esc(emoji)}">
                        <span>${App.esc(emoji)}</span><span>${arr.length}</span>
                      </button>
                    `).join("")}
                    <button class="reaction-pill" data-action="open-emoji-react" data-mid="${App.esc(m.id)}" title="${App.esc(App.t("addReaction"))}">${App.icon("smile", 13)}</button>
                  </div>
                ` : ""}
              </div>

              ${!isEditing ? `
                <div class="msg-actions" role="toolbar" aria-label="Message actions">
                  ${App.QUICK_REACTIONS.slice(0, 3).map((em) => `<button class="msg-action-btn" data-action="react-msg" data-mid="${App.esc(m.id)}" data-emoji="${em}" title="${em}">${em}</button>`).join("")}
                  <button class="msg-action-btn" data-action="open-emoji-react" data-mid="${App.esc(m.id)}" title="${App.esc(App.t("addReaction"))}">${App.icon("smile", 14)}</button>
                  <button class="msg-action-btn" data-action="reply-msg" data-mid="${App.esc(m.id)}" title="${App.esc(App.t("reply"))}">${App.icon("reply", 14)}</button>
                  ${!isDM && App.store.isModOrAdmin() ? `<button class="msg-action-btn" data-action="pin-msg" data-mid="${App.esc(m.id)}" title="${App.esc(m.pinned ? App.t("unpin") : App.t("pin"))}">${App.icon("pin", 14)}</button>` : ""}
                  ${canEdit ? `<button class="msg-action-btn" data-action="edit-msg" data-mid="${App.esc(m.id)}" title="${App.esc(App.t("edit"))}">${App.icon("edit", 14)}</button>` : ""}
                  ${canDelete ? `<button class="msg-action-btn danger" data-action="delete-msg" data-mid="${App.esc(m.id)}" title="${App.esc(App.t("delete"))}">${App.icon("trash", 14)}</button>` : ""}
                </div>
              ` : ""}
            </article>
          `;
        }).join("") : `<div class="empty-state">${App.icon("search", 34)}<div>${App.esc(App.t("noSearchResults"))}</div></div>`}
      </div>

      <div class="composer-shell">
        <div class="typing-bar" id="typing-bar">
          ${typingUser ? `<span class="typing-dots"><span></span><span></span><span></span></span><span><strong>${App.esc(typingUser)}</strong> ${App.esc(App.t("typing"))}</span>` : ""}
        </div>
        ${canPost ? `
          ${replyToMsg ? `
            <div class="reply-preview-bar">
              <span class="truncate">${App.icon("reply", 13)} ${App.esc(App.t("replyingTo"))} <strong>${App.esc(st.users[replyToMsg.authorId]?.displayName || "")}</strong>: ${App.esc(replyToMsg.text.slice(0, 80))}</span>
              <button class="icon-btn" style="width:24px;height:24px" data-action="cancel-reply">${App.icon("x", 14)}</button>
            </div>
          ` : ""}
          ${pendingAttachments.length ? `
            <div class="pending-attachments">
              ${pendingAttachments.map((att, i) => `
                <div class="pending-att-chip">
                  ${att.kind === "image" ? `<img src="${App.esc(att.url)}" alt="${App.esc(att.name)}" />` : App.icon("file", 16)}
                  <span class="truncate" style="max-width:140px">${App.esc(att.name)}</span>
                  <button class="icon-btn" style="width:20px;height:20px" data-action="remove-pending-att" data-idx="${i}">${App.icon("x", 12)}</button>
                </div>
              `).join("")}
            </div>
          ` : ""}
          <div class="composer-box ${replyToMsg || pendingAttachments.length ? "with-top" : ""}">
            <label class="icon-btn" style="cursor:pointer" title="${App.esc(App.t("attachFile"))}">
              ${App.icon("paperclip", 18)}
              <input type="file" id="chat-file-input" multiple accept="image/*,.pdf,.doc,.docx,.txt,.zip,.mp3" hidden />
            </label>
            <textarea class="composer-input" id="chat-composer" rows="1" placeholder="${App.esc(`${isDM ? App.t("dmPlaceholder") : App.t("messagePlaceholder")} ${isDM ? title : `#${title}`}...`)}" aria-label="Message input"></textarea>
            <button class="icon-btn" data-action="open-composer-emoji" title="${App.esc(App.t("addReaction"))}">${App.icon("smile", 19)}</button>
            <button class="composer-send-btn" id="chat-send-btn" data-action="send-msg" title="${App.esc(App.t("send"))}">${App.icon("send", 17)}</button>
          </div>
        ` : `<div class="readonly-banner">🔒 ${App.esc(App.t("readonlyChannel"))}</div>`}
      </div>
    `;

    // Scroll to bottom when not editing/searching
    const scrollEl = document.getElementById("chat-scroll");
    if (scrollEl && !searchQ && !editingMsgId) {
      scrollEl.scrollTop = scrollEl.scrollHeight;
    }

    // Bind composer events
    const composer = document.getElementById("chat-composer");
    if (composer) {
      composer.addEventListener("input", () => {
        composer.style.height = "auto";
        composer.style.height = `${Math.min(150, composer.scrollHeight)}px`;
        if (typingTimeout) clearTimeout(typingTimeout);
        const me = App.store.currentUser();
        if (composer.value.trim()) {
          typingTimeout = setTimeout(() => { typingUser = null; }, 2200);
        }
        void me;
      });
      composer.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          sendCurrentMessage();
        }
      });
    }

    const fileInput = document.getElementById("chat-file-input");
    if (fileInput) {
      fileInput.onchange = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        let remaining = files.length;
        files.forEach((file) => {
          const isImg = file.type.startsWith("image/");
          const reader = new FileReader();
          reader.onload = () => {
            pendingAttachments.push({
              id: App.uid("att"),
              kind: isImg ? "image" : "file",
              name: file.name,
              url: reader.result,
              size: file.size,
            });
            remaining--;
            if (remaining === 0) App.render();
          };
          reader.readAsDataURL(file);
        });
      };
    }

    const searchInput = document.getElementById("chat-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        st.view.searchQuery = searchInput.value;
        const pos = searchInput.selectionStart;
        renderMainArea();
        const nextInput = document.getElementById("chat-search-input");
        if (nextInput) {
          nextInput.focus();
          try { nextInput.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    }

    const editBox = document.getElementById("edit-msg-textarea");
    if (editBox) {
      editBox.focus();
      editBox.onkeydown = (e) => {
        if (e.key === "Escape") { editingMsgId = null; App.render(); }
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          saveEditedMessage(editingMsgId);
        }
      };
    }
  }

  function sendCurrentMessage() {
    const composer = document.getElementById("chat-composer");
    const text = composer ? composer.value.trim() : "";
    if (!text && !pendingAttachments.length) return;
    const st = App.store.state;
    const msgKey = App.store.activeMsgKey();
    const list = App.store.getMessages(msgKey);
    const newMsg = {
      id: App.uid("m"),
      authorId: st.currentUserId,
      text,
      timestamp: new Date().toISOString(),
      replyToId: replyToMsg ? replyToMsg.id : undefined,
      reactions: {},
      attachments: [...pendingAttachments],
    };
    list.push(newMsg);
    replyToMsg = null;
    pendingAttachments = [];
    App.playChime("msg");
    App.store.save();
    renderMainArea();

    const nextComposer = document.getElementById("chat-composer");
    if (nextComposer) nextComposer.focus();

    // Optional friendly simulated real-time Khmer community reply
    if (st.settings.simReplies && (msgKey === "ch_general" || msgKey.startsWith("dm_"))) {
      if (simReplyTimeout) clearTimeout(simReplyTimeout);
      const responderId = msgKey.startsWith("dm_") ? msgKey.replace("dm_", "") : (["u_dara", "u_sophea", "u_bopha", "u_vannak"][Math.floor(Math.random() * 4)]);
      const responder = st.users[responderId];
      if (responder && responder.id !== st.currentUserId) {
        setTimeout(() => {
          typingUser = responder.displayName;
          const tb = document.getElementById("typing-bar");
          if (tb) tb.innerHTML = `<span class="typing-dots"><span></span><span></span><span></span></span><span><strong>${App.esc(typingUser)}</strong> ${App.esc(App.t("typing"))}</span>`;
        }, 700);
        simReplyTimeout = setTimeout(() => {
          typingUser = null;
          const replyText = SIM_REPLIES_KM[Math.floor(Math.random() * SIM_REPLIES_KM.length)];
          App.store.getMessages(msgKey).push({
            id: App.uid("m"),
            authorId: responder.id,
            text: replyText,
            timestamp: new Date().toISOString(),
            replyToId: newMsg.id,
            reactions: {},
            attachments: [],
          });
          App.store.save();
          if (App.store.activeMsgKey() === msgKey && !st.view.voiceRoomOpen) {
            renderMainArea();
          }
        }, 2500);
      }
    }
  }

  function saveEditedMessage(mid) {
    const box = document.getElementById("edit-msg-textarea");
    if (!box) return;
    const text = box.value.trim();
    if (!text) return;
    const list = App.store.getMessages(App.store.activeMsgKey());
    const msg = list.find((m) => m.id === mid);
    if (msg) {
      msg.text = text;
      msg.edited = true;
      App.store.save();
    }
    editingMsgId = null;
    App.render();
  }

  function renderMainArea() {
    const st = App.store.state;
    const main = document.getElementById("main-area");
    if (st.view.voiceRoomOpen && st.view.voiceChannelId) {
      App.renderVoiceStage(main);
    } else if (st.view.mode === "explore") {
      App.renderExploreView(main);
      const exSearch = document.getElementById("explore-search-input");
      if (exSearch) {
        exSearch.addEventListener("input", () => {
          App._exploreQuery = exSearch.value;
          const pos = exSearch.selectionStart;
          renderMainArea();
          const ni = document.getElementById("explore-search-input");
          if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (_) {} }
        });
      }
    } else if (st.view.mode === "home" && st.view.homeTab === "friends") {
      App.renderFriendsView(main);
      const af = document.getElementById("add-friend-form");
      if (af) {
        af.onsubmit = (e) => {
          e.preventDefault();
          const val = document.getElementById("add-friend-input").value.trim().replace(/^@/, "").toLowerCase();
          const found = Object.values(st.users).find((u) => u.username.toLowerCase() === val && u.id !== st.currentUserId);
          if (!found) {
            App.toast(st.settings.lang === "km" ? "រកមិនឃើញអ្នកប្រើប្រាស់នេះទេ" : "User not found — try @rithy.travel", "error");
            return;
          }
          if (!st.friends.includes(found.id)) st.friends.push(found.id);
          st.pendingRequests = st.pendingRequests.filter((r) => r.userId !== found.id);
          App.store.save();
          App.toast(`Added ${found.displayName}!`, "success");
          st.view.friendsTab = "all";
          App.render();
        };
      }
    } else {
      renderChatView(main);
    }
  }

  App.render = function () {
    syncThemeAndLang();
    App.renderAuthOverlay();
    renderServerRail();
    renderMiddleSidebar();
    renderMainArea();
    renderMemberSidebar();
  };

  /* ---------- Delegated Global Click Handler ---------- */
  document.addEventListener("click", (e) => {
    // Close popovers when clicking outside
    if (!e.target.closest(".popover-panel") && !e.target.closest("[data-action='open-member']") && !e.target.closest("[data-action='open-notifications']") && !e.target.closest("[data-action='open-status-menu']") && !e.target.closest("[data-action='open-emoji-react']") && !e.target.closest("[data-action='open-composer-emoji']")) {
      App.closePopovers();
    }

    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    const st = App.store.state;

    switch (action) {
      case "go-home":
        st.view.mode = "home";
        st.view.homeTab = "friends";
        st.view.voiceRoomOpen = false;
        App.store.save(); App.render();
        break;
      case "open-friends":
        st.view.mode = "home";
        st.view.homeTab = "friends";
        st.view.voiceRoomOpen = false;
        closeMobileDrawers();
        App.store.save(); App.render();
        break;
      case "friends-tab":
        st.view.friendsTab = btn.dataset.tab;
        App.render();
        break;
      case "go-explore":
        st.view.mode = "explore";
        st.view.voiceRoomOpen = false;
        closeMobileDrawers();
        App.render();
        break;
      case "explore-cat":
        App._exploreCat = btn.dataset.cat;
        renderMainArea();
        break;
      case "join-or-open-server": {
        const srv = st.servers.find((s) => s.id === btn.dataset.sid);
        if (!srv) break;
        if (!srv.joined) {
          srv.joined = true;
          srv.memberCount += 1;
          App.toast(`${App.t("joined")} ${App.bi(srv, "nameKm", "nameEn")}! 🎉`, "success");
        }
        st.view.mode = "server";
        st.view.serverId = srv.id;
        st.view.voiceRoomOpen = false;
        const firstCh = srv.categories.flatMap((c) => c.channels).find((c) => c.type !== "voice");
        if (firstCh) st.view.channelId = firstCh.id;
        App.store.save(); App.render();
        break;
      }
      case "select-server": {
        const srv = st.servers.find((s) => s.id === btn.dataset.sid);
        if (!srv) break;
        st.view.mode = "server";
        st.view.serverId = srv.id;
        st.view.voiceRoomOpen = false;
        const firstCh = srv.categories.flatMap((c) => c.channels).find((c) => c.type !== "voice" && App.store.canSeeChannel(c));
        if (firstCh) { st.view.channelId = firstCh.id; firstCh.unread = 0; }
        App.store.save(); App.render();
        break;
      }
      case "select-channel": {
        const info = App.store.getChannel(btn.dataset.chid);
        if (!info) break;
        if (info.channel.type === "voice") {
          closeMobileDrawers();
          App.joinVoiceRoom(info.channel.id);
        } else {
          info.channel.unread = 0;
          st.view.mode = "server";
          st.view.channelId = info.channel.id;
          st.view.voiceRoomOpen = false;
          st.view.searchQuery = "";
          replyToMsg = null;
          editingMsgId = null;
          pendingAttachments = [];
          closeMobileDrawers();
          App.store.save(); App.render();
        }
        break;
      }
      case "toggle-cat":
        st.collapsedCategories[btn.dataset.cid] = !st.collapsedCategories[btn.dataset.cid];
        App.store.save(); renderMiddleSidebar();
        break;
      case "open-dm":
        App.openDM(btn.dataset.uid);
        break;
      case "quick-call":
        App.joinVoiceRoom("vc_cafe", false);
        break;
      case "quick-video":
        App.joinVoiceRoom("vc_stage", true);
        break;
      case "reopen-voice":
        st.view.voiceRoomOpen = true;
        renderMainArea();
        break;
      case "back-to-chat":
        st.view.voiceRoomOpen = false;
        renderMainArea();
        break;
      case "voice-mute":
        st.voiceState.muted = !st.voiceState.muted;
        App.render();
        break;
      case "voice-deafen":
        st.voiceState.deafened = !st.voiceState.deafened;
        if (st.voiceState.deafened) st.voiceState.muted = true;
        App.render();
        break;
      case "voice-camera":
        App.toggleVoiceCamera();
        break;
      case "voice-screen":
        App.toggleScreenShare();
        break;
      case "voice-hand":
        st.voiceState.handRaised = !st.voiceState.handRaised;
        App.render();
        break;
      case "voice-leave":
        App.leaveVoiceRoom();
        break;
      case "toggle-lang":
        st.settings.lang = st.settings.lang === "km" ? "en" : "km";
        App.store.save(); App.render();
        break;
      case "toggle-theme-quick":
        st.settings.theme = st.settings.theme === "dark" ? "light" : "dark";
        App.store.save(); App.render();
        break;
      case "toggle-members":
        if (window.innerWidth <= 1180) {
          const app = document.getElementById("app");
          app.classList.toggle("mobile-members-open");
          document.getElementById("mobile-backdrop").classList.toggle("open", app.classList.contains("mobile-members-open"));
        } else {
          st.settings.showMembers = !st.settings.showMembers;
          App.store.save(); syncThemeAndLang(); renderMainArea();
        }
        break;
      case "toggle-mobile-nav": {
        const app = document.getElementById("app");
        app.classList.toggle("mobile-nav-open");
        document.getElementById("mobile-backdrop").classList.toggle("open", app.classList.contains("mobile-nav-open"));
        break;
      }
      case "open-settings":
        App.openSettingsModal();
        break;
      case "open-admin":
        App.openAdminDashboard("overview");
        break;
      case "open-invite":
        App.openInviteModal();
        break;
      case "open-create-server":
        App.openCreateServerModal();
        break;
      case "open-create-channel":
        App.openCreateChannelModal(btn.dataset.cid);
        break;
      case "open-notifications":
        App.openNotificationsPopover(btn);
        break;
      case "open-status-menu":
        App.openStatusPopover(btn);
        break;
      case "open-member":
        App.openMemberPopover(btn, btn.dataset.uid);
        break;
      case "send-msg":
        sendCurrentMessage();
        break;
      case "reply-msg": {
        const list = App.store.getMessages(App.store.activeMsgKey());
        replyToMsg = list.find((m) => m.id === btn.dataset.mid) || null;
        renderMainArea();
        const c = document.getElementById("chat-composer");
        if (c) c.focus();
        break;
      }
      case "cancel-reply":
        replyToMsg = null; renderMainArea();
        break;
      case "edit-msg":
        editingMsgId = btn.dataset.mid; renderMainArea();
        break;
      case "cancel-edit":
        editingMsgId = null; renderMainArea();
        break;
      case "save-edit":
        saveEditedMessage(btn.dataset.mid);
        break;
      case "delete-msg": {
        const key = App.store.activeMsgKey();
        st.messages[key] = App.store.getMessages(key).filter((m) => m.id !== btn.dataset.mid);
        App.store.save(); renderMainArea();
        break;
      }
      case "pin-msg": {
        const msg = App.store.getMessages(App.store.activeMsgKey()).find((m) => m.id === btn.dataset.mid);
        if (msg) {
          msg.pinned = !msg.pinned;
          App.store.save(); renderMainArea();
          App.toast(msg.pinned ? "Message pinned!" : "Message unpinned", "success");
        }
        break;
      }
      case "react-msg": {
        const msg = App.store.getMessages(App.store.activeMsgKey()).find((m) => m.id === btn.dataset.mid);
        if (!msg) break;
        if (!msg.reactions) msg.reactions = {};
        const em = btn.dataset.emoji;
        if (!msg.reactions[em]) msg.reactions[em] = [];
        const i = msg.reactions[em].indexOf(st.currentUserId);
        if (i >= 0) msg.reactions[em].splice(i, 1);
        else msg.reactions[em].push(st.currentUserId);
        App.store.save(); App.closePopovers(); renderMainArea();
        break;
      }
      case "open-emoji-react": {
        const mid = btn.dataset.mid;
        App.showPopover(btn, `<div class="emoji-grid">${App.EMOJIS.map((em) => `<button class="emoji-btn" data-action="react-msg" data-mid="${App.esc(mid)}" data-emoji="${em}">${em}</button>`).join("")}</div>`, "right");
        break;
      }
      case "open-composer-emoji":
        App.showPopover(btn, `<div class="emoji-grid">${App.EMOJIS.map((em) => `<button class="emoji-btn" data-insert-emoji="${em}">${em}</button>`).join("")}</div>`, "right");
        document.querySelectorAll("[data-insert-emoji]").forEach((eb) => {
          eb.onclick = () => {
            const c = document.getElementById("chat-composer");
            if (c) { c.value += eb.dataset.insertEmoji; c.focus(); }
            App.closePopovers();
          };
        });
        break;
      case "remove-pending-att":
        pendingAttachments.splice(Number(btn.dataset.idx), 1);
        renderMainArea();
        break;
      case "clear-search":
        st.view.searchQuery = "";
        renderMainArea();
        break;
      case "jump-pinned": {
        const pm = [...App.store.getMessages(App.store.activeMsgKey())].reverse().find((m) => m.pinned);
        if (pm) jumpToMsg(pm.id);
        break;
      }
      case "jump-msg":
        jumpToMsg(btn.dataset.mid);
        break;
      case "lightbox":
        App.openLightbox(btn.dataset.src, btn.dataset.cap);
        break;
      case "accept-friend": {
        const req = st.pendingRequests.find((r) => r.id === btn.dataset.req);
        if (req) {
          if (!st.friends.includes(req.userId)) st.friends.push(req.userId);
          st.pendingRequests = st.pendingRequests.filter((r) => r.id !== req.id);
          App.store.save(); App.render();
          App.toast("Friend request accepted! 🤝", "success");
        }
        break;
      }
      case "decline-friend":
        st.pendingRequests = st.pendingRequests.filter((r) => r.id !== btn.dataset.req);
        App.store.save(); App.render();
        break;
      case "send-friend-req":
        if (!st.friends.includes(btn.dataset.uid)) st.friends.push(btn.dataset.uid);
        App.store.save(); App.render();
        App.toast("Friend added!", "success");
        break;
    }
  });

  function jumpToMsg(mid) {
    const el = document.getElementById(`msg-${mid}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("highlighted");
      void el.offsetWidth;
      el.classList.add("highlighted");
    }
  }

  document.getElementById("mobile-backdrop").addEventListener("click", closeMobileDrawers);

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      const s = document.getElementById("chat-search-input");
      if (s) s.focus();
    }
    if (e.key === "Escape") {
      App.closePopovers();
      closeMobileDrawers();
    }
  });

  // Boot app
  document.addEventListener("DOMContentLoaded", () => {
    App.render();
  });
})(window.AngkorApp);
