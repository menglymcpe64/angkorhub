/* AngkorHub Seed Data — Authentic Cambodian Communities, Channels, Members & Conversations */
window.AngkorApp = window.AngkorApp || {};

(function (App) {
  function svgDataUrl(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const ART_ANGKOR_SUNRISE = svgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 440">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#191645"/>
          <stop offset="45%" stop-color="#4e3d78"/>
          <stop offset="76%" stop-color="#c67855"/>
          <stop offset="100%" stop-color="#f2c46d"/>
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a8685c"/>
          <stop offset="50%" stop-color="#332854"/>
          <stop offset="100%" stop-color="#121426"/>
        </linearGradient>
        <radialGradient id="sun" cx="50%" cy="68%" r="28%">
          <stop offset="0%" stop-color="#fff3b0" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#f59e0b" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="310" fill="url(#sky)"/>
      <circle cx="400" cy="285" r="210" fill="url(#sun)"/>
      <circle cx="400" cy="260" r="54" fill="#ffe9a8" opacity="0.92"/>
      <!-- Subtle clouds -->
      <ellipse cx="180" cy="110" rx="110" ry="18" fill="#8b6998" opacity="0.32"/>
      <ellipse cx="620" cy="135" rx="125" ry="20" fill="#a87082" opacity="0.28"/>
      <!-- Angkor Wat Silhouette -->
      <g fill="#121024">
        <rect x="130" y="286" width="540" height="26"/>
        <rect x="200" y="262" width="400" height="28"/>
        <path d="M372 262v-62l12-30 16-38 16 38 12 30v62z"/>
        <path d="M294 262v-42l10-22 12-26 12 26 10 22v42z"/>
        <path d="M462 262v-42l10-22 12-26 12 26 10 22v42z"/>
        <path d="M228 262v-24l12-20 12 20v24z"/>
        <path d="M548 262v-24l12-20 12 20v24z"/>
        <!-- Palm trees -->
        <path d="M90 312q-6-45-2-90l8 2q-2 45 4 88z"/>
        <path d="M710 312q8-48 2-96l-8 2q4 46-4 94z"/>
      </g>
      <!-- Water reflection -->
      <rect y="310" width="800" height="130" fill="url(#water)"/>
      <g fill="#1b1433" opacity="0.52">
        <path d="M372 310v52l12 24 16 28 16-28 12-24v-52z"/>
        <path d="M294 310v34l10 18 12 20 12-20 10-18v-34z"/>
        <path d="M462 310v34l10 18 12 20 12-20 10-18v-34z"/>
      </g>
      <text x="28" y="42" fill="#ffffff" opacity="0.88" font-family="sans-serif" font-size="19" font-weight="700">Siem Reap • Angkor Wat Sunrise</text>
      <text x="28" y="66" fill="#f7da8d" opacity="0.85" font-family="sans-serif" font-size="13">អង្គរវត្ត នាពេលព្រឹកព្រលឹម — ខេត្តសៀមរាប</text>
    </svg>
  `);

  const ART_TECH_MEETUP = svgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 380">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#111834"/>
          <stop offset="55%" stop-color="#272462"/>
          <stop offset="100%" stop-color="#1a4173"/>
        </linearGradient>
      </defs>
      <rect width="800" height="380" fill="url(#bg)"/>
      <circle cx="680" cy="80" r="140" fill="#6c63ff" opacity="0.22"/>
      <circle cx="130" cy="310" r="120" fill="#e5b95c" opacity="0.14"/>
      <rect x="44" y="46" width="170" height="34" rx="17" fill="#e5b95c" fill-opacity="0.18" stroke="#e5b95c" stroke-opacity="0.5"/>
      <text x="64" y="68" fill="#f7da8d" font-family="sans-serif" font-size="13" font-weight="700">PHNOM PENH MEETUP</text>
      <text x="44" y="142" fill="#ffffff" font-family="sans-serif" font-size="40" font-weight="800">Khmer Dev &amp; AI Night</text>
      <text x="44" y="182" fill="#c7d2fe" font-family="sans-serif" font-size="22">ជំនួបអ្នកអភិវឌ្ឍន៍កម្មវិធី និង AI កម្ពុជា 2026</text>
      <g font-family="monospace" font-size="14" fill="#93c5fd">
        <rect x="44" y="232" width="430" height="96" rx="14" fill="#0b1022" stroke="#6c63ff" stroke-opacity="0.4"/>
        <text x="68" y="266">const meetup = { city: "Phnom Penh",</text>
        <text x="68" y="290">  topics: ["Web", "AI", "Khmer NLP"],</text>
        <text x="68" y="314">  coffee: "Free Khmer Iced Latte" };</text>
      </g>
      <text x="530" y="275" fill="#e5b95c" font-family="sans-serif" font-size="16" font-weight="700">Saturday • 6:00 PM</text>
      <text x="530" y="302" fill="#cbd5e1" font-family="sans-serif" font-size="14">BKK1 Co-working Hub</text>
    </svg>
  `);

  const ART_GAMING_BANNER = svgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360">
      <defs>
        <linearGradient id="gb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="50%" stop-color="#311a5e"/>
          <stop offset="100%" stop-color="#1e3a8a"/>
        </linearGradient>
      </defs>
      <rect width="800" height="360" fill="url(#gb)"/>
      <polygon points="560,0 800,0 800,360 440,360" fill="#6c63ff" opacity="0.16"/>
      <text x="50" y="128" fill="#e5b95c" font-family="sans-serif" font-size="15" font-weight="800" letter-spacing="3">SABAY ESPORTS • CAMBODIA</text>
      <text x="50" y="190" fill="#ffffff" font-family="sans-serif" font-size="48" font-weight="900">MLBB Khmer Cup</text>
      <text x="50" y="232" fill="#bfdbfe" font-family="sans-serif" font-size="22">ការប្រកួត 5v5 សហគមន៍ខ្មែរ • Prize Pool $500</text>
      <rect x="50" y="268" width="210" height="44" rx="12" fill="#6c63ff"/>
      <text x="84" y="296" fill="#fff" font-family="sans-serif" font-size="15" font-weight="700">REGISTER TEAM →</text>
    </svg>
  `);

  function hoursAgo(h, m = 0) {
    return new Date(Date.now() - (h * 60 + m) * 60000).toISOString();
  }

  App.createSeedState = function () {
    const users = {
      u_sokha: {
        id: "u_sokha",
        displayName: "សុខា មាស (Sokha)",
        nameEn: "Sokha Meas",
        username: "sokha.kh",
        email: "sokha@angkorhub.kh",
        role: "admin",
        status: "online",
        customStatus: "Building AngkorHub 🇰🇭",
        bio: "Founder & community builder from Phnom Penh. Love Khmer culture, web engineering & iced coffee ☕",
        avatarBg: "linear-gradient(135deg,#6c63ff,#e5b95c)",
        avatarEmoji: "SM",
        avatarUrl: "",
        joinedAt: "2024-01-12",
      },
      u_dara: {
        id: "u_dara",
        displayName: "តារា វិសាល (Dara)",
        nameEn: "Dara Visal",
        username: "dara.dev",
        role: "moderator",
        status: "online",
        customStatus: "Coding Khmer NLP ✨",
        bio: "Senior Full-stack Developer in BKK1. Helping Khmer devs grow.",
        avatarBg: "linear-gradient(135deg,#3b82f6,#06b6d4)",
        avatarEmoji: "DV",
        avatarUrl: "",
        joinedAt: "2024-02-05",
      },
      u_sophea: {
        id: "u_sophea",
        displayName: "សុភា ចាន់ (Sophea)",
        nameEn: "Sophea Chan",
        username: "sophea.art",
        role: "moderator",
        status: "online",
        customStatus: "Photography @ Siem Reap",
        bio: "Visual designer & photographer capturing Angkor temples and everyday Cambodian stories.",
        avatarBg: "linear-gradient(135deg,#ec4899,#8b5cf6)",
        avatarEmoji: "SC",
        avatarUrl: "",
        joinedAt: "2024-02-19",
      },
      u_vannak: {
        id: "u_vannak",
        displayName: "វណ្ណៈ រតនា (Vannak)",
        nameEn: "Vannak Rathana",
        username: "vannak.gg",
        role: "member",
        status: "idle",
        customStatus: "Mythic Glory grind 🎮",
        bio: "MLBB captain & esports shoutcaster from Battambang.",
        avatarBg: "linear-gradient(135deg,#f59e0b,#ef4444)",
        avatarEmoji: "VR",
        avatarUrl: "",
        joinedAt: "2024-04-02",
      },
      u_bopha: {
        id: "u_bopha",
        displayName: "បុប្ផា ស្រីនាង (Bopha)",
        nameEn: "Bopha Sreyneang",
        username: "bopha.ui",
        role: "member",
        status: "online",
        customStatus: "UI/UX • Kantumruy Pro",
        bio: "Product designer passionate about accessible Khmer typography & modern interfaces.",
        avatarBg: "linear-gradient(135deg,#10b981,#3b82f6)",
        avatarEmoji: "BS",
        avatarUrl: "",
        joinedAt: "2024-05-14",
      },
      u_piseth: {
        id: "u_piseth",
        displayName: "ពិសិដ្ឋ កែវ (Piseth)",
        nameEn: "Piseth Keo",
        username: "piseth.music",
        role: "member",
        status: "dnd",
        customStatus: "Mixing lo-fi Khmer beats 🎧",
        bio: "Music producer blending traditional chapei with chill lo-fi.",
        avatarBg: "linear-gradient(135deg,#8b5cf6,#ec4899)",
        avatarEmoji: "PK",
        avatarUrl: "",
        joinedAt: "2024-06-21",
      },
      u_kanya: {
        id: "u_kanya",
        displayName: "កញ្ញា លី (Kanya)",
        nameEn: "Kanya Ly",
        username: "kanya.hr",
        role: "member",
        status: "offline",
        customStatus: "Sharing tech jobs in KH",
        bio: "Tech recruiter connecting Cambodian talent with remote & local startups.",
        avatarBg: "linear-gradient(135deg,#14b8a6,#6366f1)",
        avatarEmoji: "KL",
        avatarUrl: "",
        joinedAt: "2024-08-03",
      },
      u_rithy: {
        id: "u_rithy",
        displayName: "រិទ្ធី សុវណ្ណ (Rithy)",
        nameEn: "Rithy Sovann",
        username: "rithy.travel",
        role: "member",
        status: "offline",
        customStatus: "Kampot pepper coffee ☕",
        bio: "Travel vlogger exploring all 25 provinces of Cambodia.",
        avatarBg: "linear-gradient(135deg,#f97316,#eab308)",
        avatarEmoji: "RS",
        avatarUrl: "",
        joinedAt: "2024-09-10",
      },
    };

    const servers = [
      {
        id: "srv_angkor",
        nameKm: "អង្គរហាប់",
        nameEn: "AngkorHub KH",
        icon: "🇰🇭",
        useLogo: true,
        bannerBg: "linear-gradient(135deg,#312e81 0%,#1d4ed8 60%,#b45309 100%)",
        descKm: "ផ្ទះឌីជីថលធំជាងគេសម្រាប់សហគមន៍ខ្មែរទូទាំងពិភពលោក។",
        descEn: "The welcoming digital home for Cambodian people worldwide.",
        category: "culture",
        verified: true,
        joined: true,
        memberCount: 12480,
        onlineCount: 1842,
        categories: [
          {
            id: "cat_general",
            nameKm: "🇰🇭 ទូទៅ",
            nameEn: "🇰🇭 General",
            collapsed: false,
            channels: [
              { id: "ch_announcements", type: "announcement", nameKm: "ប្រកាសសហគមន៍", nameEn: "announcements", descKm: "ព័ត៌មាន និងព្រឹត្តិការណ៍ផ្លូវការពីអ្នកគ្រប់គ្រង", descEn: "Official news & community events", isPrivate: false, unread: 1 },
              { id: "ch_welcome", type: "text", nameKm: "ស្វាគមន៍", nameEn: "welcome", descKm: "ណែនាំខ្លួនអ្នកមកកាន់សហគមន៍ខ្មែរ!", descEn: "Introduce yourself to the Khmer community!", isPrivate: false, unread: 0 },
              { id: "ch_general", type: "text", nameKm: "ទូទៅ", nameEn: "general", descKm: "ជជែកពិភាក្សាទូទៅជារៀងរាល់ថ្ងៃ", descEn: "Daily general Khmer & English chat", isPrivate: false, unread: 3 },
            ],
          },
          {
            id: "cat_chat",
            nameKm: "💬 ជជែកកំសាន្ត",
            nameEn: "💬 Hangout",
            collapsed: false,
            channels: [
              { id: "ch_chitchat", type: "text", nameKm: "ជជែកលេង", nameEn: "chitchat", descKm: "សំណើច រឿងកំប្លែង និងមិត្តភាព", descEn: "Fun stories, memes & friendly banter", isPrivate: false, unread: 0 },
              { id: "ch_food_travel", type: "text", nameKm: "ម្ហូប និងទេសចរណ៍", nameEn: "food-travel", descKm: "រូបភាពអង្គរវត្ត កំពត កែប និងម្ហូបខ្មែរឆ្ងាញ់ៗ", descEn: "Photos from Siem Reap, Kampot & Khmer cuisine", isPrivate: false, unread: 2 },
              { id: "ch_private_mods", type: "text", nameKm: "បន្ទប់អ្នកគ្រប់គ្រង", nameEn: "mods-lounge", descKm: "ឆានែលឯកជនសម្រាប់ Admin និង Moderator", descEn: "Private channel for Admins & Moderators", isPrivate: true, unread: 0 },
            ],
          },
          {
            id: "cat_tech",
            nameKm: "💻 បច្ចេកវិទ្យា",
            nameEn: "💻 Tech & Learning",
            collapsed: false,
            channels: [
              { id: "ch_coding", type: "text", nameKm: "សរសេរកូដ", nameEn: "coding-kh", descKm: "Web, Mobile, AI និង Khmer NLP", descEn: "Web, Mobile, AI & Khmer NLP", isPrivate: false, unread: 0 },
              { id: "ch_design", type: "text", nameKm: "រចនា UI/UX", nameEn: "design-showcase", descKm: "បង្ហាញស្នាដៃរចនា និងពុម្ពអក្សរខ្មែរ", descEn: "Share design work & Khmer typography", isPrivate: false, unread: 0 },
            ],
          },
          {
            id: "cat_gaming",
            nameKm: "🎮 ហ្គេម និងតន្ត្រី",
            nameEn: "🎮 Gaming & Music",
            collapsed: false,
            channels: [
              { id: "ch_gaming", type: "text", nameKm: "ហ្គេមខ្មែរ", nameEn: "gaming-kh", descKm: "MLBB, Valorant, Dota 2 & ការប្រកួត", descEn: "MLBB, Valorant, Dota 2 & tournaments", isPrivate: false, unread: 0 },
              { id: "ch_music", type: "text", nameKm: "ជ្រុងតន្ត្រី", nameEn: "music-corner", descKm: "ចម្រៀងខ្មែរ Lo-fi និងភ្លេងចាប៉ី", descEn: "Khmer songs, lo-fi beats & chapei", isPrivate: false, unread: 0 },
            ],
          },
          {
            id: "cat_jobs",
            nameKm: "💼 ការងារ និងជំនួយ",
            nameEn: "💼 Jobs & Help",
            collapsed: false,
            channels: [
              { id: "ch_jobs", type: "text", nameKm: "ឱកាសការងារ", nameEn: "jobs-board", descKm: "ការងារក្នុងស្រុក និង Remote សម្រាប់ខ្មែរ", descEn: "Local & remote jobs across Cambodia", isPrivate: false, unread: 0 },
              { id: "ch_help", type: "text", nameKm: "សួរ-ឆ្លើយ និងជំនួយ", nameEn: "help-desk", descKm: "ត្រូវការជំនួយ? សួរមិត្តភក្តិនៅទីនេះ", descEn: "Ask questions and help each other out", isPrivate: false, unread: 0 },
            ],
          },
          {
            id: "cat_voice",
            nameKm: "🔊 បន្ទប់សំឡេង & វីដេអូ",
            nameEn: "🔊 Voice & Video",
            collapsed: false,
            channels: [
              { id: "vc_cafe", type: "voice", nameKm: "កាហ្វេភ្នំពេញ", nameEn: "Phnom Penh Lounge", descKm: "បន្ទប់ជជែកកំសាន្ត និងផឹកកាហ្វេជុំគ្នា", descEn: "Chill hangout & voice chat", isPrivate: false, occupants: ["u_dara", "u_sophea"] },
              { id: "vc_study", type: "voice", nameKm: "សិក្សា និងធ្វើការ", nameEn: "Study & Cowork", descKm: "សិក្សា ឬធ្វើការស្ងៀមៗជាមួយគ្នា", descEn: "Quiet focus & study room", isPrivate: false, occupants: ["u_bopha"] },
              { id: "vc_stage", type: "voice", nameKm: "បន្ទប់វីដេអូផ្ទាល់", nameEn: "Video Stage", descKm: "សន្និសីទវីដេអូ និងការចែករំលែកអេក្រង់", descEn: "Video calling & screen share stage", isPrivate: false, occupants: [] },
            ],
          },
        ],
      },
      {
        id: "srv_khdev",
        nameKm: "អ្នកអភិវឌ្ឍន៍ខ្មែរ",
        nameEn: "Khmer Dev",
        icon: "💻",
        bannerBg: "linear-gradient(135deg,#0f172a 0%,#2563eb 65%,#7c3aed 100%)",
        descKm: "សហគមន៍វិស្វករសូហ្វវែរ UI/UX និង AI នៅកម្ពុជា។",
        descEn: "Cambodian software engineers, AI builders & designers.",
        category: "tech",
        verified: true,
        joined: true,
        memberCount: 6320,
        onlineCount: 918,
        categories: [
          {
            id: "cat_dev_main",
            nameKm: "💻 ការពិភាក្សា",
            nameEn: "💻 Dev Channels",
            collapsed: false,
            channels: [
              { id: "ch_dev_general", type: "text", nameKm: "ទូទៅ-dev", nameEn: "dev-general", descKm: "ពិភាក្សាបច្ចេកវិទ្យាទូទៅ", descEn: "General tech discussion", isPrivate: false, unread: 1 },
              { id: "ch_dev_ai", type: "text", nameKm: "AI-កម្ពុជា", nameEn: "ai-cambodia", descKm: "Khmer LLM, OCR & NLP projects", descEn: "Khmer LLM, OCR & NLP projects", isPrivate: false, unread: 0 },
              { id: "vc_dev_pair", type: "voice", nameKm: "បន្ទប់ Pair Coding", nameEn: "Pair Coding Room", descKm: "សរសេរកូដរួមគ្នា", descEn: "Live pair programming room", isPrivate: false, occupants: [] },
            ],
          },
        ],
      },
      {
        id: "srv_gaming",
        nameKm: "សប្បាយ ហ្គេម",
        nameEn: "Sabay Gaming",
        icon: "🎮",
        bannerBg: "linear-gradient(135deg,#4c1d95 0%,#db2777 100%)",
        descKm: "ការប្រកួត esports និងក្រុមលេងហ្គេមខ្មែរ។",
        descEn: "Cambodian esports, MLBB squads & tournament hub.",
        category: "gaming",
        verified: false,
        joined: true,
        memberCount: 9410,
        onlineCount: 1520,
        categories: [
          {
            id: "cat_gm_main",
            nameKm: "🎮 ការប្រកួត",
            nameEn: "🎮 Squads",
            collapsed: false,
            channels: [
              { id: "ch_gm_mlbb", type: "text", nameKm: "mlbb-រកក្រុម", nameEn: "mlbb-lfg", descKm: "ស្វែងរកសមាជិកក្រុម 5v5", descEn: "Find teammates for ranked 5v5", isPrivate: false, unread: 0 },
              { id: "vc_gm_squad", type: "voice", nameKm: "ក្រុមទី 1", nameEn: "Squad Voice #1", descKm: "Voice comms for matches", descEn: "Low-latency match voice room", isPrivate: false, occupants: ["u_vannak"] },
            ],
          },
        ],
      },
      {
        id: "srv_creative",
        nameKm: "អង្គរ ច្នៃប្រឌិត",
        nameEn: "Angkor Creative",
        icon: "🎨",
        bannerBg: "linear-gradient(135deg,#7c2d12 0%,#d97706 55%,#7e22ce 100%)",
        descKm: "សហគមន៍សិល្បករ អ្នកថតរូប អ្នករចនា និងតន្ត្រីករខ្មែរ។",
        descEn: "Artists, photographers, designers & musicians of Cambodia.",
        category: "creative",
        verified: true,
        joined: false,
        memberCount: 4180,
        onlineCount: 492,
        categories: [
          {
            id: "cat_cr_main",
            nameKm: "🎨 ស្នាដៃ",
            nameEn: "🎨 Showcase",
            collapsed: false,
            channels: [
              { id: "ch_cr_art", type: "text", nameKm: "បង្ហាញស្នាដៃ", nameEn: "art-gallery", descKm: "ចែករំលែករូបថត និងគំនូរ", descEn: "Share art & photography", isPrivate: false, unread: 0 },
            ],
          },
        ],
      },
      {
        id: "srv_study",
        nameKm: "សាលា អនឡាញខ្មែរ",
        nameEn: "Khmer Study Hub",
        icon: "📚",
        bannerBg: "linear-gradient(135deg,#065f46 0%,#0284c7 100%)",
        descKm: "រៀនភាសាអង់គ្លេស កូដ អាហារូបករណ៍ និងការប្រឡងបាក់ឌុប។",
        descEn: "Scholarships, IELTS prep, Bak Touk & university study group.",
        category: "education",
        verified: true,
        joined: false,
        memberCount: 7850,
        onlineCount: 1120,
        categories: [
          {
            id: "cat_st_main",
            nameKm: "📚 ការសិក្សា",
            nameEn: "📚 Study",
            collapsed: false,
            channels: [
              { id: "ch_st_scholar", type: "text", nameKm: "អាហារូបករណ៍", nameEn: "scholarships", descKm: "ឱកាសសិក្សាក្រៅប្រទេស", descEn: "Global scholarship opportunities", isPrivate: false, unread: 0 },
            ],
          },
        ],
      },
      {
        id: "srv_startup",
        nameKm: "ធុរកិច្ច & Startup KH",
        nameEn: "Cambodia Founders",
        icon: "🚀",
        bannerBg: "linear-gradient(135deg,#1e1b4b 0%,#0f766e 100%)",
        descKm: "អ្នកបង្កើតអាជីវកម្មថ្មី និងបណ្តាញទំនាក់ទំនងសេដ្ឋកិច្ចឌីជីថល។",
        descEn: "Founders, makers & entrepreneurs building Cambodia's digital economy.",
        category: "business",
        verified: false,
        joined: false,
        memberCount: 2940,
        onlineCount: 310,
        categories: [
          {
            id: "cat_bs_main",
            nameKm: "🚀 អាជីវកម្ម",
            nameEn: "🚀 Founders",
            collapsed: false,
            channels: [
              { id: "ch_bs_pitch", type: "text", nameKm: "ចែករំលែកគំនិត", nameEn: "pitch-feedback", descKm: "ផ្តល់មតិយោបល់លើគម្រោងថ្មី", descEn: "Share your startup pitch", isPrivate: false, unread: 0 },
            ],
          },
        ],
      },
    ];

    const messages = {
      ch_announcements: [
        {
          id: "m_ann_1",
          authorId: "u_sokha",
          text: "🇰🇭 **សូមស្វាគមន៍មកកាន់ អង្គរហាប់ (AngkorHub v2.0)!**\nយើងខ្ញុំបានបន្ថែមមុខងារថ្មីៗជាច្រើន៖ បន្ទប់សំឡេង & វីដេអូ, ភាសាខ្មែរ/អង់គ្លេស, ស្វែងរកសារ និងផ្ទាំងគ្រប់គ្រងសហគមន៍។\n\nWelcome to AngkorHub — our digital home for the Khmer community! Share this link with your friends and enjoy connecting.",
          timestamp: hoursAgo(36),
          pinned: true,
          reactions: { "🇰🇭": ["u_dara", "u_sophea", "u_bopha", "u_vannak"], "🔥": ["u_dara", "u_piseth"], "❤️": ["u_sophea", "u_kanya"] },
          attachments: [],
        },
        {
          id: "m_ann_2",
          authorId: "u_dara",
          text: "🎉 **ជំនួបអ្នកអភិវឌ្ឍន៍ខ្មែរ (Khmer Dev & AI Night)** នឹងប្រព្រឹត្តទៅនៅថ្ងៃសៅរ៍នេះ ម៉ោង 6:00 ល្ងាច នៅ BKK1 ភ្នំពេញ! កុំភ្លេចចុះឈ្មោះនៅ #coding-kh ណា។",
          timestamp: hoursAgo(5),
          pinned: false,
          reactions: { "🙏": ["u_sokha", "u_bopha"], "💻": ["u_sokha", "u_dara", "u_kanya"] },
          attachments: [{ id: "att_meetup", kind: "image", name: "khmer-dev-meetup-2026.svg", url: ART_TECH_MEETUP, size: 148000 }],
        },
      ],
      ch_welcome: [
        {
          id: "m_w_1",
          authorId: "u_sokha",
          text: "ជម្រាបសួរសមាជិកថ្មីទាំងអស់គ្នា! 🙏 សូមណែនាំឈ្មោះ ខេត្ត/ក្រុង និងចំណង់ចំណូលចិត្តរបស់អ្នកនៅទីនេះ។\nHello everyone! Feel free to introduce yourself in Khmer or English.",
          timestamp: hoursAgo(20),
          reactions: { "🙏": ["u_bopha", "u_sophea", "u_vannak"] },
          attachments: [],
        },
        {
          id: "m_w_2",
          authorId: "u_bopha",
          text: "សួស្តីបងៗទាំងអស់គ្នា! ខ្ញុំឈ្មោះបុប្ផា ជាអ្នករចនា UI/UX នៅភ្នំពេញ។ រីករាយណាស់ដែលបានស្គាល់អ្នកទាំងអស់គ្នា! 😊",
          timestamp: hoursAgo(18),
          reactions: { "❤️": ["u_sokha", "u_sophea"], "👏": ["u_dara"] },
          attachments: [],
        },
      ],
      ch_general: [
        {
          id: "m_g_1",
          authorId: "u_sophea",
          text: "អរុណសួស្តីអ្នកទាំងអស់គ្នា! ☀️ ព្រឹកនេះនៅសៀមរាប អាកាសធាតុល្អណាស់ ទើបតែថតរូបថ្ងៃរះនៅអង្គរវត្តមកផ្ញើបងប្អូនមើល។",
          timestamp: hoursAgo(4, 20),
          reactions: { "😍": ["u_sokha", "u_bopha", "u_dara"], "🇰🇭": ["u_sokha", "u_vannak", "u_piseth"] },
          attachments: [{ id: "att_angkor", kind: "image", name: "angkor-wat-sunrise.svg", url: ART_ANGKOR_SUNRISE, size: 224000 }],
        },
        {
          id: "m_g_2",
          authorId: "u_dara",
          text: "ស្អាតណាស់ @sophea.art! 😍 មើលទៅស្ងប់ស្ងាត់ និងមានអារម្មណ៍ស្រស់ស្រាយណាស់។",
          timestamp: hoursAgo(4, 10),
          replyToId: "m_g_1",
          reactions: { "❤️": ["u_sophea"] },
          attachments: [],
        },
        {
          id: "m_g_3",
          authorId: "u_sokha",
          text: "ល្ងាចនេះមានអ្នកណាចូល **☕ កាហ្វេភ្នំពេញ (Lounge)** ជជែកគ្នាលេងទេ? យើងនឹងពិភាក្សាអំពីគម្រោងសហគមន៍ខែក្រោយ! Anyone joining voice chat tonight?",
          timestamp: hoursAgo(2, 15),
          reactions: { "👍": ["u_dara", "u_bopha", "u_vannak"], "☕": ["u_piseth"] },
          attachments: [],
        },
        {
          id: "m_g_4",
          authorId: "u_vannak",
          text: "ខ្ញុំចូលដែរបង! ចាំលេង MLBB មួយវគ្គសិន 😂",
          timestamp: hoursAgo(1, 5),
          reactions: { "😂": ["u_sokha", "u_dara"] },
          attachments: [],
        },
      ],
      ch_food_travel: [
        {
          id: "m_f_1",
          authorId: "u_rithy",
          text: "សួស្តី! អ្នកណាមានហាង **បាយសាច់ជ្រូក** ឬ **គុយទាវ** ឆ្ងាញ់ៗនៅទួលទំពូងជួយណែនាំផង? 🍜",
          timestamp: hoursAgo(8),
          reactions: { "🍜": ["u_sokha", "u_vannak"] },
          attachments: [],
        },
      ],
      ch_chitchat: [
        {
          id: "m_cc_1",
          authorId: "u_piseth",
          text: "សួស្តីអ្នកទាំងអស់គ្នា ទើបតែធ្វើ beat lo-fi លាយសំឡេងចាប៉ីដងវែងរួច 🎧 សង្ឃឹមថាបងប្អូនចូលចិត្ត!",
          timestamp: hoursAgo(6),
          reactions: { "🔥": ["u_sokha", "u_sophea", "u_bopha"] },
          attachments: [{ id: "att_track", kind: "file", name: "Chapei_Sunset_Lofi_Demo.mp3", url: "", size: 4280000 }],
        },
      ],
      ch_private_mods: [
        {
          id: "m_pm_1",
          authorId: "u_sokha",
          text: "🔒 **Mod Sync:** សប្តាហ៍នេះសហគមន៍យើងមានសមាជិកថ្មីច្រើនណាស់។ សូមជួយស្វាគមន៍ពួកគាត់នៅ `#welcome` ផង!",
          timestamp: hoursAgo(3),
          reactions: { "🙏": ["u_dara", "u_sophea"] },
          attachments: [],
        },
      ],
      ch_coding: [
        {
          id: "m_cd_1",
          authorId: "u_dara",
          text: "បងប្អូនណាធ្លាប់ប្រើ `Kantumruy Pro` ជាមួយ `line-height: 1.6` សម្រាប់ web app ខ្មែរទេ? វាមើលទៅស្អាតហើយអានងាយមែនទែន!",
          timestamp: hoursAgo(7),
          reactions: { "💯": ["u_bopha", "u_sokha"] },
          attachments: [],
        },
      ],
      ch_design: [
        {
          id: "m_ds_1",
          authorId: "u_bopha",
          text: "ចែករំលែក tip រចនា៖ សម្រាប់ Dark Mode ខ្មែរ ប្រើពណ៌ charcoal-navy (`#151c2e`) លាយ accent indigo (`#6c63ff`) និង gold (`#e5b95c`) ធ្វើឱ្យ UI មើលទៅ premium ហើយមិនចាំងភ្នែក! ✨",
          timestamp: hoursAgo(12),
          reactions: { "✨": ["u_sokha", "u_sophea"] },
          attachments: [],
        },
      ],
      ch_gaming: [
        {
          id: "m_gm_1",
          authorId: "u_vannak",
          text: "🏆 ការប្រកួត **MLBB Khmer Cup 5v5** បើកទទួលការចុះឈ្មោះហើយ! ក្រុមណាចង់ចូលរួមទម្លាក់ឈ្មោះក្រុមនៅខាងក្រោម!",
          timestamp: hoursAgo(9),
          reactions: { "🔥": ["u_sokha", "u_dara", "u_piseth"], "🎮": ["u_vannak"] },
          attachments: [{ id: "att_mlbb", kind: "image", name: "mlbb-khmer-cup.svg", url: ART_GAMING_BANNER, size: 132000 }],
        },
      ],
      ch_music: [
        {
          id: "m_ms_1",
          authorId: "u_piseth",
          text: "យប់នេះចាក់ភ្លេងស៊ិន ស៊ីសាមុត និងបទ lo-fi កម្ដៅអារម្មណ៍ក្នុង **សិក្សា និងធ្វើការ** 🎵",
          timestamp: hoursAgo(10),
          reactions: { "❤️": ["u_sokha", "u_sophea"] },
          attachments: [],
        },
      ],
      ch_jobs: [
        {
          id: "m_jb_1",
          authorId: "u_kanya",
          text: "💼 **Hiring: Frontend Engineer (React/TypeScript)**\nLocation: Phnom Penh (Hybrid) • Salary: $1,200 – $2,000\nSend portfolio via DM to @kanya.hr!",
          timestamp: hoursAgo(14),
          reactions: { "🙏": ["u_dara", "u_bopha"] },
          attachments: [],
        },
      ],
      ch_help: [
        {
          id: "m_hp_1",
          authorId: "u_bopha",
          text: "សួស្តី! មានបងណាដឹងវិធីកំណត់ keyboard ខ្មែរ Unicode ឱ្យស្រួលប្រើលើ Windows 11 ទេ?",
          timestamp: hoursAgo(11),
          reactions: {},
          attachments: [],
        },
      ],
      ch_dev_general: [
        {
          id: "m_dg_1",
          authorId: "u_dara",
          text: "សួស្តីអ្នកអភិវឌ្ឍន៍ខ្មែរទាំងអស់! តើសប្តាហ៍នេះបងប្អូនកំពុងសាងសង់ project អ្វីដែរ? 🚀",
          timestamp: hoursAgo(3),
          reactions: { "🚀": ["u_sokha"] },
          attachments: [],
        },
      ],
      dm_u_dara: [
        {
          id: "m_dm1_1",
          authorId: "u_dara",
          text: "សួស្តីបងសុខា! AngkorHub ថ្មីមើលទៅស្អាតណាស់ 🔥 ល្ងាចនេះតេស្ត voice room ជាមួយគ្នាអត់?",
          timestamp: hoursAgo(2),
          reactions: { "❤️": ["u_sokha"] },
          attachments: [],
        },
        {
          id: "m_dm1_2",
          authorId: "u_sokha",
          text: "អរគុណតារា! បានតើ ម៉ោង 8 យប់ជួបគ្នានៅបន្ទប់កាហ្វេភ្នំពេញ ☕",
          timestamp: hoursAgo(1, 40),
          reactions: { "👍": ["u_dara"] },
          attachments: [],
        },
      ],
      dm_u_sophea: [
        {
          id: "m_dm2_1",
          authorId: "u_sophea",
          text: "បងសុខា ខ្ញុំផ្ញើរូបអង្គរវត្តថ្មីសម្រាប់ដាក់ banner សហគមន៍រួចហើយណា! 🙏",
          timestamp: hoursAgo(6),
          reactions: { "🙏": ["u_sokha"] },
          attachments: [],
        },
      ],
      dm_u_bopha: [
        {
          id: "m_dm3_1",
          authorId: "u_bopha",
          text: "Hi Sokha! The Kantumruy Pro font looks super crisp on dark mode ✨",
          timestamp: hoursAgo(15),
          reactions: {},
          attachments: [],
        },
      ],
    };

    return {
      version: 2,
      loggedIn: true,
      currentUserId: "u_sokha",
      settings: {
        lang: "km",
        theme: "dark",
        sound: true,
        simReplies: true,
        showMembers: true,
      },
      view: {
        mode: "server", // "server" | "home" | "explore"
        homeTab: "friends", // "friends" | "dm"
        friendsTab: "online", // "online" | "all" | "pending" | "add"
        serverId: "srv_angkor",
        channelId: "ch_general",
        dmUserId: "u_dara",
        voiceChannelId: null,
        voiceRoomOpen: false,
        searchQuery: "",
      },
      users,
      servers,
      messages,
      dms: [
        { userId: "u_dara", unread: 1 },
        { userId: "u_sophea", unread: 0 },
        { userId: "u_bopha", unread: 0 },
      ],
      friends: ["u_dara", "u_sophea", "u_bopha", "u_vannak"],
      pendingRequests: [
        { id: "fr_1", userId: "u_piseth", direction: "incoming", note: "សួស្តី! ចូលចិត្តភ្លេង lo-fi ខ្មែរដូចគ្នា 🎧" },
        { id: "fr_2", userId: "u_kanya", direction: "incoming", note: "Hi Sokha, let's connect for Khmer tech jobs!" },
      ],
      invites: [
        { code: "angkor-2026", serverId: "srv_angkor", uses: 42, maxUses: 100, createdBy: "u_sokha", expires: "Never" },
        { code: "khmer-dev", serverId: "srv_khdev", uses: 19, maxUses: 50, createdBy: "u_dara", expires: "30 days" },
      ],
      notifications: [
        { id: "n1", title: "តារា (Dara)", text: "បានឆ្លើយតបសាររបស់អ្នកនៅ #ទូទៅ", time: hoursAgo(4, 10), read: false, target: { mode: "server", serverId: "srv_angkor", channelId: "ch_general" } },
        { id: "n2", title: "សំណើសុំមិត្តភក្តិ", text: "ពិសិដ្ឋ (Piseth) ចង់ក្លាយជាមិត្តរបស់អ្នក", time: hoursAgo(2), read: false, target: { mode: "home", homeTab: "friends", friendsTab: "pending" } },
        { id: "n3", title: "សេចក្តីប្រកាស", text: "Khmer Dev & AI Night — ថ្ងៃសៅរ៍ 6:00 PM", time: hoursAgo(5), read: true, target: { mode: "server", serverId: "srv_angkor", channelId: "ch_announcements" } },
      ],
      voiceState: {
        muted: false,
        deafened: false,
        camera: false,
        screenShare: false,
        handRaised: false,
        joinedAt: null,
      },
      collapsedCategories: {},
    };
  };
})(window.AngkorApp);
