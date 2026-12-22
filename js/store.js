/* AngkorHub Store — Persistent localStorage state & permission helpers */
window.AngkorApp = window.AngkorApp || {};

(function (App) {
  const STORAGE_KEY = "angkorhub_state_v2";

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 2 && parsed.users && parsed.servers) {
          // Ensure voice session resets cleanly on fresh reload
          parsed.voiceState = parsed.voiceState || { muted: false, deafened: false, camera: false, screenShare: false, handRaised: false, joinedAt: null };
          parsed.view.voiceRoomOpen = false;
          return parsed;
        }
      }
    } catch (_) {}
    return App.createSeedState();
  }

  const store = {
    state: loadState(),

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (_) {
        // Ignore quota exceeded gracefully
      }
    },

    reset() {
      this.state = App.createSeedState();
      this.save();
    },

    currentUser() {
      return this.state.users[this.state.currentUserId] || Object.values(this.state.users)[0];
    },

    isAdmin(user = this.currentUser()) {
      return user && user.role === "admin";
    },

    isModOrAdmin(user = this.currentUser()) {
      return user && (user.role === "admin" || user.role === "moderator");
    },

    getServer(serverId = this.state.view.serverId) {
      return this.state.servers.find((s) => s.id === serverId) || this.state.servers[0];
    },

    getChannel(channelId = this.state.view.channelId, serverId) {
      const servers = serverId ? [this.getServer(serverId)] : this.state.servers;
      for (const srv of servers) {
        if (!srv) continue;
        for (const cat of srv.categories) {
          const found = cat.channels.find((c) => c.id === channelId);
          if (found) return { channel: found, category: cat, server: srv };
        }
      }
      return null;
    },

    canSeeChannel(channel) {
      if (!channel) return false;
      if (!channel.isPrivate) return true;
      return this.isModOrAdmin();
    },

    canPostInChannel(channel) {
      if (!channel) return false;
      if (channel.type === "announcement") return this.isModOrAdmin();
      if (channel.isPrivate) return this.isModOrAdmin();
      return true;
    },

    dmKey(userId) {
      return `dm_${userId}`;
    },

    activeMsgKey() {
      if (this.state.view.mode === "home" && this.state.view.homeTab === "dm") {
        return this.dmKey(this.state.view.dmUserId);
      }
      return this.state.view.channelId;
    },

    getMessages(key) {
      if (!this.state.messages[key]) this.state.messages[key] = [];
      return this.state.messages[key];
    },

    unreadNotifications() {
      return this.state.notifications.filter((n) => !n.read).length;
    },

    serverUnreadCount(server) {
      if (!server || !server.joined) return 0;
      let total = 0;
      for (const cat of server.categories) {
        for (const ch of cat.channels) {
          if (this.canSeeChannel(ch)) total += ch.unread || 0;
        }
      }
      return total;
    },

    dmUnreadTotal() {
      return this.state.dms.reduce((acc, d) => acc + (d.unread || 0), 0);
    },

    totalMessagesCount() {
      return Object.values(this.state.messages).reduce((acc, arr) => acc + arr.length, 0);
    },
  };

  App.store = store;
})(window.AngkorApp);
