/* AngkorHub Specialized Views — Friends, Explore Communities, Voice & Video Stage */
window.AngkorApp = window.AngkorApp || {};

(function (App) {
  let localStream = null;
  let screenStream = null;
  let voiceTimer = null;
  let speakInterval = null;
  let activeSpeakerId = null;

  function stopMediaTracks() {
    if (localStream) {
      localStream.getTracks().forEach((t) => t.stop());
      localStream = null;
    }
    if (screenStream) {
      screenStream.getTracks().forEach((t) => t.stop());
      screenStream = null;
    }
  }

  function clearVoiceIntervals() {
    if (voiceTimer) { clearInterval(voiceTimer); voiceTimer = null; }
    if (speakInterval) { clearInterval(speakInterval); speakInterval = null; }
    activeSpeakerId = null;
  }

  App.leaveVoiceRoom = function (silent = false) {
    const st = App.store.state;
    if (st.view.voiceChannelId) {
      const info = App.store.getChannel(st.view.voiceChannelId);
      if (info && info.channel.occupants) {
        info.channel.occupants = info.channel.occupants.filter((id) => id !== st.currentUserId);
      }
    }
    stopMediaTracks();
    clearVoiceIntervals();
    st.view.voiceChannelId = null;
    st.view.voiceRoomOpen = false;
    st.voiceState = { muted: false, deafened: false, camera: false, screenShare: false, handRaised: false, joinedAt: null };
    App.store.save();
    if (!silent) {
      App.playChime("leave");
      App.toast(App.t("disconnect"), "info");
    }
    App.render();
  };

  App.joinVoiceRoom = function (channelId, autoCamera = false) {
    const st = App.store.state;
    if (st.view.voiceChannelId && st.view.voiceChannelId !== channelId) {
      App.leaveVoiceRoom(true);
    }
    const info = App.store.getChannel(channelId);
    if (!info) return;
    if (!info.channel.occupants) info.channel.occupants = [];
    if (!info.channel.occupants.includes(st.currentUserId)) {
      info.channel.occupants.push(st.currentUserId);
    }
    st.view.voiceChannelId = channelId;
    st.view.voiceRoomOpen = true;
    st.view.serverId = info.server.id;
    st.view.mode = "server";
    if (!st.voiceState.joinedAt) st.voiceState.joinedAt = Date.now();
    App.playChime("join");

    // Start speaking ring simulator among occupants
    clearVoiceIntervals();
    speakInterval = setInterval(() => {
      const curInfo = App.store.getChannel(App.store.state.view.voiceChannelId);
      if (!curInfo || !curInfo.channel.occupants || curInfo.channel.occupants.length === 0) return;
      const list = curInfo.channel.occupants.filter((id) => !(id === App.store.state.currentUserId && App.store.state.voiceState.muted));
      activeSpeakerId = list.length ? list[Math.floor(Math.random() * list.length)] : null;
      document.querySelectorAll(".voice-tile[data-uid]").forEach((el) => {
        el.classList.toggle("speaking", el.dataset.uid === activeSpeakerId);
      });
    }, 1800);

    voiceTimer = setInterval(() => {
      const durEl = document.getElementById("voice-duration-text");
      if (durEl && App.store.state.voiceState.joinedAt) {
        const sec = Math.max(0, Math.floor((Date.now() - App.store.state.voiceState.joinedAt) / 1000));
        durEl.textContent = App.formatDuration(sec);
      }
    }, 1000);

    App.store.save();
    App.render();

    if (autoCamera) {
      App.toggleVoiceCamera();
    }
  };

  App.toggleVoiceCamera = async function () {
    const vs = App.store.state.voiceState;
    if (vs.camera) {
      vs.camera = false;
      if (localStream) {
        localStream.getTracks().forEach((t) => t.stop());
        localStream = null;
      }
      App.render();
      return;
    }
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      vs.camera = true;
      App.render();
      const vid = document.getElementById("local-camera-video");
      if (vid && localStream) vid.srcObject = localStream;
    } catch (_) {
      vs.camera = true; // Visual simulated cam tile when no camera device/permission
      App.toast(App.store.state.settings.lang === "km" ? "កំពុងប្រើរបៀបកាមេរ៉ាសាកល្បង (Simulated)" : "Camera unavailable — showing preview mode", "info");
      App.render();
    }
  };

  App.toggleScreenShare = async function () {
    const vs = App.store.state.voiceState;
    if (vs.screenShare) {
      vs.screenShare = false;
      if (screenStream) {
        screenStream.getTracks().forEach((t) => t.stop());
        screenStream = null;
      }
      App.render();
      return;
    }
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        screenStream.getVideoTracks()[0].onended = () => {
          App.store.state.voiceState.screenShare = false;
          screenStream = null;
          App.render();
        };
      }
      vs.screenShare = true;
      App.render();
      const vid = document.getElementById("screen-share-video");
      if (vid && screenStream) vid.srcObject = screenStream;
    } catch (_) {
      vs.screenShare = false;
      App.toast(App.store.state.settings.lang === "km" ? "បានបោះបង់ការចែករំលែកអេក្រង់" : "Screen sharing canceled", "info");
    }
  };

  App.renderVoiceStage = function (container) {
    const st = App.store.state;
    const info = App.store.getChannel(st.view.voiceChannelId);
    if (!info) {
      st.view.voiceRoomOpen = false;
      App.render();
      return;
    }
    const ch = info.channel;
    const occupants = ch.occupants && ch.occupants.length ? ch.occupants : [st.currentUserId];
    const vs = st.voiceState;
    const sec = vs.joinedAt ? Math.max(0, Math.floor((Date.now() - vs.joinedAt) / 1000)) : 0;

    container.innerHTML = `
      <header class="main-header">
        <div class="header-left">
          <button class="icon-btn mobile-menu-btn" data-action="toggle-mobile-nav" aria-label="Menu">${App.icon("menu")}</button>
          <span style="color:var(--status-online)">${App.icon("volume", 19)}</span>
          <div class="header-title-wrap">
            <span class="header-title">${App.esc(App.bi(ch, "nameKm", "nameEn"))}</span>
            <span class="header-divider"></span>
            <span class="header-desc">${App.esc(App.bi(ch, "descKm", "descEn"))}</span>
          </div>
        </div>
        <div class="header-actions">
          <button class="btn btn-sm btn-secondary" data-action="back-to-chat">${App.icon("messageSquare", 15)} ${App.esc(App.store.state.settings.lang === "km" ? "ត្រឡប់ទៅឆាត" : "Back to Chat")}</button>
          <button class="icon-btn" data-action="toggle-members" title="${App.esc(App.t("memberList"))}">${App.icon("users")}</button>
        </div>
      </header>

      <section class="voice-stage">
        <div class="voice-stage-header">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <span class="voice-live-pill"><span class="live-dot"></span> ${App.esc(App.t("voiceLive"))}</span>
            <span style="font-size:13px;color:var(--text-secondary)" id="voice-duration-text">${App.formatDuration(sec)}</span>
            <span style="font-size:13px;color:var(--text-muted)">• ${occupants.length} ${App.esc(App.t("members"))}</span>
          </div>
          <span class="color-pill-tag">${App.esc(App.bi(info.server, "nameKm", "nameEn"))}</span>
        </div>

        <div class="voice-grid">
          ${vs.screenShare ? `
            <div class="voice-tile" style="grid-column:span 2;min-height:280px;background:#090d16">
              ${screenStream ? `<video id="screen-share-video" autoplay playsinline muted style="transform:none"></video>` : `<div style="text-align:center;color:var(--text-secondary)">${App.icon("monitor", 42)}<div style="margin-top:8px">${App.esc(App.t("shareScreen"))}</div></div>`}
              <div class="voice-tile-label">${App.icon("monitor", 14)} ${App.esc(App.store.currentUser().displayName)} • Screen</div>
            </div>
          ` : ""}
          ${occupants.map((uid) => {
            const u = st.users[uid];
            if (!u) return "";
            const isMe = uid === st.currentUserId;
            const showRealCam = isMe && vs.camera && localStream;
            const showSimCam = isMe && vs.camera && !localStream;
            return `
              <div class="voice-tile ${uid === activeSpeakerId ? "speaking" : ""}" data-uid="${App.esc(uid)}">
                ${showRealCam ? `<video id="local-camera-video" autoplay playsinline muted></video>` : ""}
                ${!showRealCam ? `
                  <div style="position:relative;z-index:1">
                    ${App.renderAvatar(u, "xl", false)}
                    ${showSimCam ? `<div style="margin-top:10px;text-align:center;font-size:11.5px;color:#86efac">${App.icon("video", 13)} Camera Preview Active</div>` : ""}
                  </div>
                ` : ""}
                ${isMe && vs.handRaised ? `<div class="voice-tile-hand">✋</div>` : ""}
                <div class="voice-tile-label">
                  ${isMe && vs.muted ? `<span style="color:#f87171">${App.icon("micOff", 13)}</span>` : `<span style="color:#4ade80">${App.icon("mic", 13)}</span>`}
                  <span>${App.esc(u.displayName)}${isMe ? ` (${App.esc(App.t("you"))})` : ""}</span>
                </div>
              </div>`;
          }).join("")}
        </div>

        <div class="voice-controls-dock">
          <button class="voice-ctrl-btn ${vs.muted ? "off" : ""}" data-action="voice-mute" title="${App.esc(vs.muted ? App.t("unmute") : App.t("mute"))}">${App.icon(vs.muted ? "micOff" : "mic", 20)}</button>
          <button class="voice-ctrl-btn ${vs.deafened ? "off" : ""}" data-action="voice-deafen" title="${App.esc(vs.deafened ? App.t("undeafen") : App.t("deafen"))}">${App.icon("headphones", 20)}</button>
          <button class="voice-ctrl-btn ${vs.camera ? "active" : ""}" data-action="voice-camera" title="${App.esc(vs.camera ? App.t("cameraOff") : App.t("cameraOn"))}">${App.icon(vs.camera ? "video" : "videoOff", 20)}</button>
          <button class="voice-ctrl-btn ${vs.screenShare ? "active" : ""}" data-action="voice-screen" title="${App.esc(App.t("shareScreen"))}">${App.icon("monitor", 20)}</button>
          <button class="voice-ctrl-btn ${vs.handRaised ? "active" : ""}" data-action="voice-hand" title="${App.esc(App.t("raiseHand"))}">${App.icon("hand", 20)}</button>
          <button class="voice-ctrl-btn leave" data-action="voice-leave" title="${App.esc(App.t("disconnect"))}">${App.icon("phoneOff", 20)}</button>
        </div>
      </section>
    `;

    // Reattach live streams after DOM re-render
    setTimeout(() => {
      const camEl = document.getElementById("local-camera-video");
      if (camEl && localStream) camEl.srcObject = localStream;
      const scrEl = document.getElementById("screen-share-video");
      if (scrEl && screenStream) scrEl.srcObject = screenStream;
    }, 0);
  };

  App.renderFriendsView = function (container) {
    const st = App.store.state;
    const tab = st.view.friendsTab || "online";
    const pendingCount = st.pendingRequests.length;
    const friendsList = st.friends.map((id) => st.users[id]).filter(Boolean);
    const onlineFriends = friendsList.filter((u) => u.status && u.status !== "offline");

    let bodyHtml = "";
    if (tab === "online" || tab === "all") {
      const list = tab === "online" ? onlineFriends : friendsList;
      bodyHtml = `
        <div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:10px">${App.esc(App.t(tab))} — ${list.length}</div>
        ${list.length ? list.map((u) => `
          <div class="friend-card">
            <div style="display:flex;align-items:center;gap:12px;min-width:0">
              ${App.renderAvatar(u, "md", true)}
              <div style="min-width:0">
                <div style="font-weight:700;display:flex;align-items:center;gap:6px">${App.esc(u.displayName)} ${App.roleBadge(u.role)}</div>
                <div style="font-size:12px;color:var(--text-muted)" class="truncate">@${App.esc(u.username)} • ${App.esc(u.customStatus || App.t(u.status || "offline"))}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              <button class="icon-btn" data-action="open-dm" data-uid="${App.esc(u.id)}" title="${App.esc(App.t("message"))}">${App.icon("messageSquare", 17)}</button>
              <button class="icon-btn" data-action="quick-call" data-uid="${App.esc(u.id)}" title="${App.esc(App.t("startCall"))}">${App.icon("phone", 17)}</button>
              <button class="icon-btn" data-action="quick-video" data-uid="${App.esc(u.id)}" title="${App.esc(App.t("videoCall"))}">${App.icon("video", 17)}</button>
            </div>
          </div>
        `).join("") : `<div class="empty-state">${App.icon("users", 36)}<div>${App.esc(App.t("noFriendsYet"))}</div></div>`}
      `;
    } else if (tab === "pending") {
      bodyHtml = `
        <div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:10px">${App.esc(App.t("pending"))} — ${pendingCount}</div>
        ${st.pendingRequests.length ? st.pendingRequests.map((req) => {
          const u = st.users[req.userId];
          if (!u) return "";
          return `
            <div class="friend-card">
              <div style="display:flex;align-items:center;gap:12px;min-width:0">
                ${App.renderAvatar(u, "md", true)}
                <div style="min-width:0">
                  <div style="font-weight:700">${App.esc(u.displayName)}</div>
                  <div style="font-size:12px;color:var(--text-muted)" class="truncate">${App.esc(req.note || `@${u.username}`)}</div>
                </div>
              </div>
              <div style="display:flex;gap:6px">
                <button class="btn btn-sm btn-success" data-action="accept-friend" data-req="${App.esc(req.id)}">${App.icon("check", 14)} ${App.esc(App.t("accept"))}</button>
                <button class="btn btn-sm btn-danger" data-action="decline-friend" data-req="${App.esc(req.id)}">${App.icon("x", 14)} ${App.esc(App.t("decline"))}</button>
              </div>
            </div>`;
        }).join("") : `<div class="empty-state">${App.icon("check", 36)}<div>${App.esc(App.t("noNotifications"))}</div></div>`}
      `;
    } else {
      const suggestions = Object.values(st.users).filter((u) => u.id !== st.currentUserId && !st.friends.includes(u.id) && !st.pendingRequests.some((r) => r.userId === u.id));
      bodyHtml = `
        <div style="padding:18px;border-radius:var(--radius-lg);background:var(--bg-surface);border:1px solid var(--border-subtle);margin-bottom:18px">
          <h3 style="margin:0 0 6px;font-size:16px">${App.esc(App.t("addFriend"))}</h3>
          <p style="margin:0 0 12px;font-size:13px;color:var(--text-secondary)">${App.store.state.settings.lang === "km" ? "ស្វែងរកមិត្តភក្តិតាមរយៈ @username" : "Enter a username (e.g. rithy.travel) to send a friend request."}</p>
          <form id="add-friend-form" style="display:flex;gap:8px;flex-wrap:wrap">
            <input class="input" id="add-friend-input" placeholder="@rithy.travel" style="flex:1;min-width:200px" required />
            <button type="submit" class="btn btn-primary">${App.icon("userPlus", 16)} ${App.esc(App.t("sendRequest"))}</button>
          </form>
        </div>
        ${suggestions.length ? `
          <div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:10px">${App.store.state.settings.lang === "km" ? "សមាជិកដែលអ្នកអាចស្គាល់" : "People you may know"}</div>
          ${suggestions.map((u) => `
            <div class="friend-card">
              <div style="display:flex;align-items:center;gap:12px;min-width:0">
                ${App.renderAvatar(u, "md", true)}
                <div style="min-width:0">
                  <div style="font-weight:700">${App.esc(u.displayName)}</div>
                  <div style="font-size:12px;color:var(--text-muted)">@${App.esc(u.username)} • ${App.esc(u.customStatus || "")}</div>
                </div>
              </div>
              <button class="btn btn-sm btn-primary" data-action="send-friend-req" data-uid="${App.esc(u.id)}">${App.icon("userPlus", 14)} ${App.esc(App.t("addFriend"))}</button>
            </div>
          `).join("")}
        ` : ""}
      `;
    }

    container.innerHTML = `
      <header class="main-header">
        <div class="header-left">
          <button class="icon-btn mobile-menu-btn" data-action="toggle-mobile-nav" aria-label="Menu">${App.icon("menu")}</button>
          <span style="color:var(--accent)">${App.icon("users", 19)}</span>
          <span class="header-title">${App.esc(App.t("friends"))}</span>
          <span class="header-divider"></span>
          <div class="tabs-row">
            <button class="tab-btn ${tab === "online" ? "active" : ""}" data-action="friends-tab" data-tab="online">${App.esc(App.t("online"))}</button>
            <button class="tab-btn ${tab === "all" ? "active" : ""}" data-action="friends-tab" data-tab="all">${App.esc(App.t("all"))}</button>
            <button class="tab-btn ${tab === "pending" ? "active" : ""}" data-action="friends-tab" data-tab="pending">${App.esc(App.t("pending"))}${pendingCount ? ` <span class="role-badge admin" style="margin-left:4px">${pendingCount}</span>` : ""}</button>
            <button class="tab-btn ${tab === "add" ? "active" : ""}" data-action="friends-tab" data-tab="add" style="background:var(--success-soft);color:var(--success)">${App.esc(App.t("addFriend"))}</button>
          </div>
        </div>
      </header>
      <div class="page-scroll">${bodyHtml}</div>
    `;
  };

  App.renderExploreView = function (container) {
    const st = App.store.state;
    const activeCat = App._exploreCat || "all";
    const q = (App._exploreQuery || "").trim().toLowerCase();
    const cats = ["all", "culture", "tech", "gaming", "creative", "education", "business"];

    const filtered = st.servers.filter((s) => {
      if (activeCat !== "all" && s.category !== activeCat) return false;
      if (!q) return true;
      return `${s.nameKm} ${s.nameEn} ${s.descKm} ${s.descEn} ${s.category}`.toLowerCase().includes(q);
    });

    container.innerHTML = `
      <header class="main-header">
        <div class="header-left">
          <button class="icon-btn mobile-menu-btn" data-action="toggle-mobile-nav" aria-label="Menu">${App.icon("menu")}</button>
          <span style="color:var(--accent-gold)">${App.icon("compass", 19)}</span>
          <span class="header-title">${App.esc(App.t("explore"))}</span>
        </div>
        <div class="header-actions">
          <button class="btn btn-sm btn-primary" data-action="open-create-server">${App.icon("plus", 15)} ${App.esc(App.t("createServer"))}</button>
        </div>
      </header>
      <div class="page-scroll">
        <div class="explore-hero">
          <h2>${App.esc(App.t("exploreHeroTitle"))}</h2>
          <p>${App.esc(App.t("exploreHeroDesc"))}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;max-width:520px">
            <input id="explore-search-input" class="input" value="${App.esc(App._exploreQuery || "")}" placeholder="${App.esc(App.t("searchCommunities"))}" style="background:rgba(11,15,25,0.65);border-color:rgba(255,255,255,0.18);color:#fff" />
          </div>
        </div>

        <div class="tabs-row" style="margin-bottom:18px">
          ${cats.map((c) => `
            <button class="tab-btn ${activeCat === c ? "active" : ""}" data-action="explore-cat" data-cat="${c}">
              ${App.esc(App.t(c === "all" ? "allCategories" : c))}
            </button>
          `).join("")}
        </div>

        <div class="explore-grid">
          ${filtered.map((s) => `
            <article class="community-card">
              <div class="community-banner" style="background:${App.esc(s.bannerBg)}">
                <div class="community-card-icon" style="background:var(--bg-elevated)">${s.useLogo ? App.brandLogoSvg(28) : App.esc(s.icon)}</div>
              </div>
              <div class="community-card-body">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <strong style="font-size:15.5px">${App.esc(App.bi(s, "nameKm", "nameEn"))}</strong>
                  ${s.verified ? `<span class="role-badge verified">${App.icon("check", 10, 2.5)} KH</span>` : ""}
                </div>
                <p style="margin:0;font-size:13px;color:var(--text-secondary)">${App.esc(App.bi(s, "descKm", "descEn"))}</p>
                <div class="community-card-stats">
                  <span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--status-online);margin-right:4px"></span>${s.onlineCount.toLocaleString()} ${App.esc(App.t("onlineCount"))}</span>
                  <span>• ${s.memberCount.toLocaleString()} ${App.esc(App.t("members"))}</span>
                </div>
                <button class="btn btn-sm ${s.joined ? "btn-secondary" : "btn-primary"}" style="margin-top:6px;width:100%" data-action="join-or-open-server" data-sid="${App.esc(s.id)}">
                  ${App.esc(s.joined ? App.t("open") : App.t("join"))}
                </button>
              </div>
            </article>
          `).join("")}
        </div>
      </div>
    `;
  };
})(window.AngkorApp);
