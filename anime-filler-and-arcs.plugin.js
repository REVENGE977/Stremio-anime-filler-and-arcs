/**
 * @name Anime Filler & Arcs
 * @description Tags anime episodes with Canon, Mixed, Filler, Recap, and Story Arc badges using AnimeFillerList, Jikan (MAL), and arc guides, with quick filter chips and settings toggles.
 * @version 1.0.0
 * @author REVENGE977
 * @updateUrl https://raw.githubusercontent.com/REVENGE977/Stremio-anime-filler-and-arcs/refs/heads/main/anime-filler-and-arcs.plugin.js
 */
(function () {
    'use strict';

    if (window.__animeFillerAndArcsLoaded) return;
    window.__animeFillerAndArcsLoaded = true;

    const CACHE_PREFIX = 'afb_cache_v2:';
    const ARC_CACHE_PREFIX = 'afb_arcs_v1:';
    const SHOWS_CACHE_KEY = 'afb_afl_shows_v1';
    const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
    const ARC_CACHE_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
    const STYLE_ID = 'afb-styles';
    const SUMMARY_ID = 'afb-summary-bar';

    const DEFAULT_SETTINGS = {
        showArcBadges: true,
        showFillerBadges: true,
        showCanonBadge: true,
        dimFillerEpisodes: true,
        hideFillerByDefault: false,
        useAnimeFillerList: true,
        onlyCheckAnime: true
    };

    // Curated Story Arc ranges: [startEp, endEp, arcName]
    const CURATED_ARCS = {
        'dragon ball z': [
            [1, 35, 'Saiyan Saga'],
            [36, 67, 'Namek Saga'],
            [68, 74, 'Captain Ginyu Saga'],
            [75, 107, 'Frieza Saga'],
            [108, 117, 'Garlic Jr. Saga'],
            [118, 125, 'Trunks Saga'],
            [126, 139, 'Androids Saga'],
            [140, 152, 'Imperfect Cell Saga'],
            [153, 165, 'Perfect Cell Saga'],
            [166, 194, 'Cell Games Saga'],
            [195, 199, 'Other World Saga'],
            [200, 209, 'Great Saiyaman Saga'],
            [210, 219, 'World Tournament Saga'],
            [220, 231, 'Babidi Saga'],
            [232, 253, 'Majin Buu Saga'],
            [254, 275, 'Fusion Saga'],
            [276, 291, 'Kid Buu Saga']
        ],
        'dragon ball': [
            [1, 13, 'Emperor Pilaf Saga'],
            [14, 28, '21st World Tournament'],
            [29, 45, 'Red Ribbon Army'],
            [46, 57, 'General Blue Saga'],
            [58, 68, 'Commander Red Saga'],
            [69, 83, 'Fortuneteller Baba'],
            [84, 101, '22nd World Tournament'],
            [102, 122, 'King Piccolo Saga'],
            [123, 153, 'Piccolo Jr. Saga']
        ],
        'dragon ball super': [
            [1, 14, 'Battle of Gods'],
            [15, 27, 'Resurrection F'],
            [28, 46, 'Universe 6 Saga'],
            [47, 76, 'Future Trunks Saga'],
            [77, 131, 'Universe Survival']
        ],
        'one piece': [
            [1, 61, 'East Blue'],
            [62, 135, 'Alabasta'],
            [136, 206, 'Sky Island'],
            [207, 325, 'Water 7 / Enies Lobby'],
            [326, 384, 'Thriller Bark'],
            [385, 516, 'Summit War'],
            [517, 574, 'Fish-Man Island'],
            [575, 746, 'Dressrosa'],
            [747, 877, 'Whole Cake Island'],
            [878, 1085, 'Wano Country'],
            [1086, 1200, 'Egghead']
        ],
        'naruto': [
            [1, 19, 'Land of Waves'],
            [20, 67, 'Chunin Exams'],
            [68, 80, 'Konoha Crush'],
            [81, 100, 'Search for Tsunade'],
            [101, 106, 'Land of Tea'],
            [107, 135, 'Sasuke Recovery'],
            [136, 220, 'Pre-Shippuden Fillers']
        ],
        'naruto shippuden': [
            [1, 32, 'Kazekage Rescue'],
            [33, 53, 'Tenchi Bridge'],
            [54, 71, 'Twelve Guardian Ninja'],
            [72, 88, 'Akatsuki Suppression'],
            [89, 112, 'Three-Tails Appearance'],
            [113, 143, 'Itachi Pursuit'],
            [144, 151, 'Six-Tails Unleashed'],
            [152, 175, 'Pain Assault'],
            [176, 196, 'Past: Locus of Konoha'],
            [197, 221, 'Five Kage Summit'],
            [222, 242, 'Paradise on the Ship'],
            [243, 275, 'Fourth Shinobi War: Countdown'],
            [276, 320, 'Fourth Shinobi War: Confrontation'],
            [321, 375, 'Fourth Shinobi War: Climax'],
            [376, 413, 'Birth of the Ten-Tails Jinchuriki'],
            [414, 479, 'Kaguya Otsutsuki Strikes'],
            [480, 500, 'Blank Period']
        ],
        'bleach': [
            [1, 20, 'Substitute Soul Reaper'],
            [21, 41, 'Soul Society: Entry'],
            [42, 63, 'Soul Society: Rescue'],
            [64, 109, 'The Bount'],
            [110, 131, 'Arrancar: Arrival'],
            [132, 167, 'Arrancar: Hueco Mundo'],
            [168, 189, 'New Captain Amagai'],
            [190, 229, 'Arrancar vs. Shinigami'],
            [230, 265, 'Zanpakuto Unknown Tales'],
            [266, 316, 'Arrancar: Downfall'],
            [317, 342, 'Gotei 13 Invading Army'],
            [343, 366, 'The Lost Agent']
        ],
        'hunter x hunter': [
            [1, 21, 'Hunter Exam'],
            [22, 26, 'Zoldyck Family'],
            [27, 36, 'Heavens Arena'],
            [37, 58, 'Yorknew City'],
            [59, 75, 'Greed Island'],
            [76, 136, 'Chimera Ant'],
            [137, 148, '13th Chairman Election']
        ],
        'attack on titan': [
            [1, 13, 'Battle of Trost'],
            [14, 25, 'Female Titan'],
            [26, 37, 'Clash of the Titans'],
            [38, 49, 'Royal Government'],
            [50, 59, 'Return to Shiganshina'],
            [60, 75, 'Marley & War for Paradis'],
            [76, 94, 'Final Chapters']
        ],
        'my hero academia': [
            [1, 13, 'U.A. / USJ'],
            [14, 26, 'Sports Festival'],
            [27, 38, 'Vs. Hero Killer'],
            [39, 50, 'Hideout Raid'],
            [51, 63, 'Provisional License'],
            [64, 88, 'Shie Hassaikai / Culture Festival'],
            [89, 113, 'Joint Training / Endeavor Agency'],
            [114, 138, 'Paranormal Liberation War / Dark Hero'],
            [139, 159, 'Final War']
        ],
        'demon slayer': [
            [1, 26, 'Unwavering Resolve'],
            [27, 33, 'Mugen Train'],
            [34, 44, 'Entertainment District'],
            [45, 55, 'Swordsmith Village'],
            [56, 63, 'Hashira Training']
        ],
        'jujutsu kaisen': [
            [1, 13, 'Cursed Womb / Vs. Mahito'],
            [14, 24, 'Kyoto Goodwill / Death Painting'],
            [25, 29, 'Hidden Inventory'],
            [30, 47, 'Shibuya Incident']
        ],
        'black clover': [
            [1, 13, 'Magic Knights Entrance'],
            [14, 50, 'Eye of the Midnight Sun'],
            [51, 72, 'Witches Forest / Royal Knights'],
            [73, 129, 'Elf Reincarnation'],
            [130, 157, 'Heart Kingdom Training'],
            [158, 170, 'Spade Kingdom']
        ],
        'fullmetal alchemist brotherhood': [
            [1, 14, 'Introduction / Dublith'],
            [15, 26, 'Xerxes / Gluttony'],
            [27, 45, 'Briggs / Promised Day Prep'],
            [46, 64, 'Promised Day']
        ],
        'yu yu hakusho': [
            [1, 25, 'Spirit Detective'],
            [26, 66, 'Dark Tournament'],
            [67, 94, 'Chapter Black'],
            [95, 112, 'Three Kings']
        ],
        'fairy tail': [
            [1, 48, 'Phantom Lord / Tower of Heaven'],
            [49, 68, 'Oracion Seis'],
            [69, 95, 'Edolas'],
            [96, 124, 'Tenrou Island'],
            [125, 150, 'Key of the Starry Sky'],
            [151, 203, 'Grand Magic Games'],
            [204, 226, 'Eclipse Celestial Spirits'],
            [227, 277, 'Tartaros / Zero'],
            [278, 328, 'Alvarez Empire']
        ],
        'jojos bizarre adventure': [
            [1, 9, 'Phantom Blood'],
            [10, 26, 'Battle Tendency'],
            [27, 74, 'Stardust Crusaders'],
            [75, 113, 'Diamond Is Unbreakable'],
            [114, 152, 'Golden Wind'],
            [153, 190, 'Stone Ocean']
        ],
        'boruto naruto next generations': [
            [1, 15, 'Academy Entrance'],
            [16, 32, 'Sarada / School Trip'],
            [33, 66, 'Chunin Exams / Momoshiki'],
            [67, 140, 'Mitsuki / Time Slip'],
            [141, 220, 'Kara / Kawaki'],
            [221, 293, 'Code / Prophecy']
        ]
    };

    const ARC_PALETTE = [
        { bg: 'rgba(56, 189, 248, 0.16)', fg: '#7dd3fc', border: 'rgba(56, 189, 248, 0.38)' },
        { bg: 'rgba(168, 85, 247, 0.18)', fg: '#d8b4fe', border: 'rgba(168, 85, 247, 0.4)' },
        { bg: 'rgba(236, 72, 153, 0.16)', fg: '#f9a8d4', border: 'rgba(236, 72, 153, 0.38)' },
        { bg: 'rgba(20, 184, 166, 0.16)', fg: '#5eead4', border: 'rgba(20, 184, 166, 0.38)' },
        { bg: 'rgba(249, 115, 22, 0.16)', fg: '#fdba74', border: 'rgba(249, 115, 22, 0.38)' },
        { bg: 'rgba(99, 102, 241, 0.18)', fg: '#a5b4fc', border: 'rgba(99, 102, 241, 0.4)' }
    ];

    let settings = { ...DEFAULT_SETTINGS };
    let activeFilter = 'all'; // 'all' | 'hide-filler' | 'canon-only' | 'filler-only'

    const fillerMemoryCache = new Map();
    const arcMemoryCache = new Map();
    let aflShowsMemory = null;
    let activeFetchToken = 0;
    let currentRouteMetaId = '';
    let currentMeta = null;
    let currentFillerData = null;
    let currentArcData = null;
    let lastAppliedSig = '';
    let isApplyingDom = false;
    let renderTimer = null;

    function getApi() {
        return typeof StremioEnhancedAPI !== 'undefined'
            ? StremioEnhancedAPI
            : window.StremioEnhancedAPI || null;
    }

    async function loadSettings() {
        const api = getApi();
        if (!api?.registerSettings) return;
        try {
            await api.registerSettings([
                {
                    key: 'showArcBadges',
                    type: 'toggle',
                    title: 'Show Story Arc Badges',
                    description: 'Display the story arc / saga badge on each episode.',
                    defaultValue: true
                },
                {
                    key: 'showFillerBadges',
                    type: 'toggle',
                    title: 'Show Filler Badges',
                    description: 'Display Canon / Mixed / Filler / Recap badges on episodes.',
                    defaultValue: true
                },
                {
                    key: 'showCanonBadge',
                    type: 'toggle',
                    title: 'Show Canon Badges',
                    description: 'Display green Canon badges on non-filler episodes (disable to only highlight Filler/Mixed/Recap).',
                    defaultValue: true
                },
                {
                    key: 'dimFillerEpisodes',
                    type: 'toggle',
                    title: 'Dim Filler Episodes',
                    description: 'Visually fade pure filler episodes in the episode list.',
                    defaultValue: true
                },
                {
                    key: 'hideFillerByDefault',
                    type: 'toggle',
                    title: 'Hide Filler by Default',
                    description: 'Automatically select the "Hide Filler" filter when opening an anime series.',
                    defaultValue: false
                },
                {
                    key: 'useAnimeFillerList',
                    type: 'toggle',
                    title: 'Use AnimeFillerList',
                    description: 'Fetch detailed Manga Canon / Mixed / Anime Canon / Filler tags from AnimeFillerList before falling back to Jikan (MAL).',
                    defaultValue: true
                },
                {
                    key: 'onlyCheckAnime',
                    type: 'toggle',
                    title: 'Anime Only',
                    description: 'Only check series with anime IDs (Kitsu/MAL) or Animation/Anime genres.',
                    defaultValue: true
                }
            ]);

            const saved = await api.getSettings();
            if (saved && typeof saved === 'object') {
                settings = { ...DEFAULT_SETTINGS, ...saved };
                if (settings.hideFillerByDefault) {
                    activeFilter = 'hide-filler';
                }
            }

            if (typeof api.onSettingsSaved === 'function') {
                api.onSettingsSaved((updated) => {
                    settings = { ...settings, ...updated };
                    if (updated.hideFillerByDefault !== undefined) {
                        activeFilter = settings.hideFillerByDefault ? 'hide-filler' : 'all';
                    }
                    lastAppliedSig = '';
                    scheduleRender(true);
                });
            }
        } catch (err) {
            console.warn('[AnimeFillerAndArcs] Settings init failed:', err);
        }
    }

    function injectStyles() {
        if (document.getElementById(STYLE_ID)) return;
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
            #${SUMMARY_ID} {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                margin: 8px 0 12px 0;
                padding: 10px 12px;
                border-radius: 10px;
                background: rgba(255, 255, 255, 0.06);
                border: 1px solid rgba(255, 255, 255, 0.1);
                backdrop-filter: blur(8px);
                color: #f4f4f5;
                font-size: 0.82rem;
                z-index: 5;
            }
            .afb-stats-group {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 6px;
            }
            .afb-pill {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                padding: 2px 8px;
                border-radius: 999px;
                font-size: 0.74rem;
                font-weight: 600;
                line-height: 1.3;
                white-space: nowrap;
            }
            .afb-pill-canon {
                background: rgba(34, 197, 94, 0.16);
                color: #4ade80;
                border: 1px solid rgba(34, 197, 94, 0.35);
            }
            .afb-pill-mixed {
                background: rgba(245, 158, 11, 0.16);
                color: #fbbf24;
                border: 1px solid rgba(245, 158, 11, 0.35);
            }
            .afb-pill-filler {
                background: rgba(239, 68, 68, 0.16);
                color: #f87171;
                border: 1px solid rgba(239, 68, 68, 0.35);
            }
            .afb-pill-recap {
                background: rgba(139, 92, 246, 0.18);
                color: #c4b5fd;
                border: 1px solid rgba(139, 92, 246, 0.38);
            }
            .afb-pill-arc {
                background: rgba(56, 189, 248, 0.16);
                color: #7dd3fc;
                border: 1px solid rgba(56, 189, 248, 0.35);
            }
            .afb-controls {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 6px;
            }
            .afb-chip {
                appearance: none;
                border: 1px solid rgba(255, 255, 255, 0.14);
                background: rgba(255, 255, 255, 0.05);
                color: rgba(255, 255, 255, 0.82);
                padding: 4px 9px;
                border-radius: 999px;
                font-size: 0.74rem;
                font-weight: 600;
                cursor: pointer;
                transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
            }
            .afb-chip:hover {
                background: rgba(255, 255, 255, 0.13);
                color: #fff;
            }
            .afb-chip.active {
                background: var(--accent-color, var(--primary-accent-color, #735bf2));
                border-color: var(--accent-color, var(--primary-accent-color, #735bf2));
                color: #fff;
            }
            .afb-ep-badge, .afb-arc-badge {
                display: inline-flex;
                align-items: center;
                margin-left: 6px;
                padding: 2px 7px;
                border-radius: 5px;
                font-size: 0.68rem;
                font-weight: 700;
                letter-spacing: 0.02em;
                vertical-align: middle;
                flex-shrink: 0;
                line-height: 1.3;
                white-space: nowrap;
            }
            .afb-ep-badge {
                text-transform: uppercase;
            }
            .afb-ep-canon {
                background: rgba(34, 197, 94, 0.18);
                color: #4ade80;
                border: 1px solid rgba(34, 197, 94, 0.4);
            }
            .afb-ep-mixed {
                background: rgba(245, 158, 11, 0.18);
                color: #fbbf24;
                border: 1px solid rgba(245, 158, 11, 0.4);
            }
            .afb-ep-filler {
                background: rgba(239, 68, 68, 0.22);
                color: #f87171;
                border: 1px solid rgba(239, 68, 68, 0.48);
            }
            .afb-ep-recap {
                background: rgba(139, 92, 246, 0.22);
                color: #c4b5fd;
                border: 1px solid rgba(139, 92, 246, 0.48);
            }
            .afb-dimmed {
                opacity: 0.45 !important;
                transition: opacity 0.15s ease;
            }
            .afb-dimmed:hover {
                opacity: 0.92 !important;
            }
            .afb-hidden {
                display: none !important;
            }
            [class*="info-"] [class*="meta-"] {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 4px;
            }
        `;
        document.head.appendChild(style);
    }

    function parseDetailRoute() {
        const hash = window.location.hash || '';
        if (!hash.startsWith('#/detail/')) return null;
        const clean = hash.split('?')[0];
        const parts = clean.split('/');
        const type = decodeURIComponent(parts[2] || '').toLowerCase();
        const id = decodeURIComponent(parts[3] || '');
        if (!type || !id || type === 'movie') return null;
        return { type, id };
    }

    function getReactFiber(el) {
        if (!el || typeof el !== 'object') return null;
        const key = Object.keys(el).find(
            (k) => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')
        );
        return key ? el[key] : null;
    }

    function readRowFiberProps(el) {
        let fiber = getReactFiber(el);
        for (let i = 0; i < 6 && fiber; i++) {
            const p = fiber.memoizedProps || fiber.pendingProps;
            if (p && (p.id !== undefined || p.episode !== undefined || p.season !== undefined)) {
                return p;
            }
            fiber = fiber.return;
        }
        return null;
    }

    async function getCoreState(model) {
        const candidates = [
            () => window.PermanentCore?.getState?.(model),
            () => window.__permanentCore?.getState?.(model),
            () => window.services?.core?.transport?.getState?.(model),
            () => window.services?.core?.getState?.(model),
            () => window.core?.transport?.getState?.(model),
            () => window.core?.getState?.(model)
        ];
        for (const fn of candidates) {
            try {
                const res = await fn();
                if (res && typeof res === 'object') return res;
            } catch (_) {}
        }
        return null;
    }

    async function getReadyMetaDetails(expectedId) {
        const s = await getCoreState('meta_details');
        if (!s || !s.metaItem || !s.metaItem.content) return null;

        const wrapper = s.metaItem.content;
        let meta = null;
        if (wrapper.type === 'Ready' && wrapper.content) {
            meta = wrapper.content;
        } else if (wrapper.content && wrapper.content.id && wrapper.content.name) {
            meta = wrapper.content;
        } else if (wrapper.id && wrapper.name && wrapper.type !== 'Loading') {
            meta = wrapper;
        }

        if (!meta || !meta.id || !meta.name) return null;
        if (expectedId && meta.id !== expectedId) return null;
        return meta;
    }

    function normalizeTitle(title) {
        return String(title || '')
            .toLowerCase()
            .replace(/\(.*?\)/g, ' ')
            .replace(/&/g, ' and ')
            .replace(/[^a-z0-9]+/g, ' ')
            .replace(/\b(the|tv|season|series)\b/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function normalizeArcTitle(title) {
        return String(title || '')
            .toLowerCase()
            .replace(/\(.*?\)/g, ' ')
            .replace(/[^a-z0-9]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function slugifyForAfl(title) {
        return String(title || '')
            .replace(/\([^)]*\)/g, ' ')
            .toLowerCase()
            .replace(/['’]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    function similarity(a, b) {
        if (!a || !b) return 0;
        if (a === b) return 1;
        const grams = (s) => {
            const out = new Map();
            const t = s.replace(/ /g, '');
            for (let i = 0; i < t.length - 1; i++) {
                const g = t.slice(i, i + 2);
                out.set(g, (out.get(g) || 0) + 1);
            }
            return out;
        };
        const ga = grams(a);
        const gb = grams(b);
        let hit = 0;
        let total = 0;
        for (const [g, n] of ga) {
            hit += Math.min(n, gb.get(g) || 0);
            total += n;
        }
        for (const n of gb.values()) total += n;
        return total ? (2 * hit) / total : 0;
    }

    function buildAbsoluteEpisodeMap(videos) {
        const byVideoId = {};
        const bySeasonEp = {};
        const byTitle = {};

        if (!Array.isArray(videos) || !videos.length) {
            return { byVideoId, bySeasonEp, byTitle, videos: [] };
        }

        const regular = videos
            .filter((v) => v && (v.season === undefined || v.season === null || Number(v.season) > 0))
            .slice()
            .sort((a, b) => {
                const sa = Number(a.season ?? 1);
                const sb = Number(b.season ?? 1);
                if (sa !== sb) return sa - sb;
                const ea = Number(a.episode ?? a.number ?? 0);
                const eb = Number(b.episode ?? b.number ?? 0);
                return ea - eb;
            });

        regular.forEach((v, idx) => {
            const absNum = idx + 1;
            if (v.id) byVideoId[String(v.id)] = absNum;
            const s = Number(v.season ?? 1);
            const e = Number(v.episode ?? v.number ?? absNum);
            bySeasonEp[`${s}:${e}`] = absNum;
            if (v.title || v.name) {
                byTitle[normalizeTitle(v.title || v.name)] = absNum;
            }
        });

        return { byVideoId, bySeasonEp, byTitle, videos: regular };
    }

    function isLikelyAnime(route, metaItem) {
        if (!settings.onlyCheckAnime) return true;
        if (route.type === 'anime') return true;
        if (/^(kitsu|mal|anilist|anidb):/i.test(route.id)) return true;

        const genres = [];
        if (Array.isArray(metaItem?.genres)) genres.push(...metaItem.genres);
        if (Array.isArray(metaItem?.links)) {
            metaItem.links.forEach((l) => {
                if (l?.category && /genre/i.test(l.category) && l.name) genres.push(l.name);
            });
        }

        const lower = genres.map((g) => String(g).toLowerCase());
        if (lower.includes('anime') || lower.includes('animation')) return true;
        return false;
    }

    function readLocal(key, ttl = CACHE_TTL_MS) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.timestamp || Date.now() - parsed.timestamp > ttl) {
                localStorage.removeItem(key);
                return null;
            }
            return parsed.data;
        } catch (_) {
            return null;
        }
    }

    function writeLocal(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify({
                timestamp: Date.now(),
                data
            }));
        } catch (_) {}
    }

    function delay(ms) {
        return new Promise((r) => setTimeout(r, ms));
    }

    // --- Filler Data Fetching ---
    async function getAflShowList() {
        if (aflShowsMemory) return aflShowsMemory;
        const cached = readLocal(SHOWS_CACHE_KEY);
        if (Array.isArray(cached) && cached.length) {
            aflShowsMemory = cached;
            return cached;
        }

        const res = await fetch('https://www.animefillerlist.com/shows');
        if (!res.ok) return [];
        const html = await res.text();
        const list = [];
        for (const m of html.matchAll(/href="\/shows\/([a-z0-9-]+)">([^<]+)</g)) {
            const raw = m[2].replace(/&amp;/g, '&').replace(/&#039;/g, "'").trim();
            const alt = /\(([^)]+)\)/.exec(raw);
            list.push([m[1], normalizeTitle(raw), alt ? normalizeTitle(alt[1]) : '']);
        }
        if (list.length) {
            aflShowsMemory = list;
            writeLocal(SHOWS_CACHE_KEY, list);
        }
        return list;
    }

    async function matchAflSlug(names) {
        const list = await getAflShowList().catch(() => []);
        let best = null;
        for (const name of names) {
            const n = normalizeTitle(name);
            if (!n) continue;
            for (const [slug, title, alt] of list) {
                const score = Math.max(
                    similarity(n, title),
                    similarity(n, alt),
                    similarity(n, slug.replace(/-/g, ' '))
                );
                if (!best || score > best.score) best = { slug, score };
            }
        }
        if (best && best.score >= 0.85) return best.slug;
        return slugifyForAfl(names[0]) || null;
    }

    async function fetchFromAnimeFillerList(names) {
        const slug = await matchAflSlug(names);
        if (!slug) return null;

        const url = `https://www.animefillerlist.com/shows/${slug}`;
        const res = await fetch(url);
        if (!res.ok) return null;
        const html = await res.text();
        if (!html || !html.includes('EpisodeList')) return null;

        const doc = new DOMParser().parseFromString(html, 'text/html');
        const rows = doc.querySelectorAll('table.EpisodeList tbody tr, table.EpisodeList tr');
        if (!rows.length) return null;

        const episodes = {};
        rows.forEach((row) => {
            const numCell = row.querySelector('td.Number');
            const typeCell = row.querySelector('td.Type');
            const epNum = parseInt((numCell?.textContent || '').trim(), 10);
            if (!Number.isFinite(epNum)) return;

            const cls = (row.className || '').toLowerCase();
            const typeText = (typeCell?.textContent || '').trim().toLowerCase();

            let category = 'canon';
            if (cls.includes('mixed') || typeText.includes('mixed')) {
                category = 'mixed';
            } else if (cls.includes('filler') && !typeText.includes('canon')) {
                category = 'filler';
            } else if (typeText.includes('recap')) {
                category = 'recap';
            } else if (typeText.includes('anime canon')) {
                category = 'canon';
            }

            episodes[epNum] = {
                type: category,
                label: typeCell ? typeCell.textContent.trim() : category
            };
        });

        if (!Object.keys(episodes).length) return null;
        return {
            source: 'AnimeFillerList',
            url,
            episodes
        };
    }

    async function fetchFromJikan(title, malIdHint) {
        let malId = malIdHint || null;

        if (!malId) {
            const clean = String(title || '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
            const query = encodeURIComponent(clean);
            if (!query) return null;
            const searchRes = await fetch(`https://api.jikan.moe/v4/anime?q=${query}&limit=5`);
            if (!searchRes.ok) return null;
            const searchJson = await searchRes.json();
            const list = Array.isArray(searchJson?.data) ? searchJson.data : [];
            if (!list.length) return null;

            const targetLower = normalizeTitle(title);
            const exact = list.find((item) => {
                const titles = [item.title, item.title_english, ...(item.titles || []).map((t) => t.title)]
                    .filter(Boolean)
                    .map((t) => normalizeTitle(t));
                return titles.includes(targetLower);
            });
            malId = (exact || list[0]).mal_id;
        }

        if (!malId) return null;

        const episodes = {};
        let page = 1;
        let hasNext = true;
        const MAX_PAGES = 15;

        while (hasNext && page <= MAX_PAGES) {
            if (page > 1) await delay(380);
            const epRes = await fetch(`https://api.jikan.moe/v4/anime/${malId}/episodes?page=${page}`);
            if (!epRes.ok) break;
            const epJson = await epRes.json();
            const items = Array.isArray(epJson?.data) ? epJson.data : [];
            items.forEach((ep) => {
                const num = Number(ep.mal_id);
                if (!Number.isFinite(num)) return;
                let type = 'canon';
                let label = 'Canon';
                if (ep.filler) {
                    type = 'filler';
                    label = 'Filler';
                } else if (ep.recap) {
                    type = 'recap';
                    label = 'Recap';
                }
                episodes[num] = { type, label };
            });
            hasNext = Boolean(epJson?.pagination?.has_next_page);
            page++;
        }

        if (!Object.keys(episodes).length) return null;
        return {
            source: 'Jikan (MAL)',
            url: `https://myanimelist.net/anime/${malId}/episode`,
            episodes
        };
    }

    async function loadFillerData(route, metaItem, forceRefresh = false) {
        const memKey = route.id;
        if (!forceRefresh && fillerMemoryCache.has(memKey)) {
            return fillerMemoryCache.get(memKey);
        }

        const storageKey = CACHE_PREFIX + memKey;
        if (!forceRefresh) {
            const cached = readLocal(storageKey);
            if (cached && cached.episodes && Object.keys(cached.episodes).length > 0) {
                fillerMemoryCache.set(memKey, cached);
                return cached;
            }
        }

        const names = [metaItem.name, ...(Array.isArray(metaItem.aliases) ? metaItem.aliases : [])].filter(Boolean);
        let result = null;

        if (settings.useAnimeFillerList && names.length) {
            try {
                result = await fetchFromAnimeFillerList(names);
            } catch (e) {
                console.debug('[AnimeFillerAndArcs] AFL fetch error:', e);
            }
        }

        if (!result && names.length) {
            let malHint = null;
            if (/^mal:/i.test(route.id)) {
                malHint = parseInt(route.id.split(':')[1], 10) || null;
            }
            try {
                result = await fetchFromJikan(names[0], malHint);
            } catch (e) {
                console.debug('[AnimeFillerAndArcs] Jikan fetch error:', e);
            }
        }

        if (result && result.episodes && Object.keys(result.episodes).length > 0) {
            fillerMemoryCache.set(memKey, result);
            writeLocal(storageKey, result);
        }
        return result;
    }

    // --- Story Arc Data Fetching ---
    function findCuratedArcs(names) {
        for (const name of names) {
            const norm = normalizeArcTitle(name);
            if (!norm) continue;
            if (CURATED_ARCS[norm]) {
                return { source: 'Arc Guide', ranges: CURATED_ARCS[norm] };
            }
            // Fuzzy fallback against curated keys
            for (const [key, ranges] of Object.entries(CURATED_ARCS)) {
                if (similarity(norm, key) >= 0.9) {
                    return { source: 'Arc Guide', ranges };
                }
            }
        }
        return null;
    }

    async function fetchWikipediaArcs(title) {
        const clean = String(title || '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
        if (!clean) return null;

        const searchUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(`List of ${clean} episodes`)}&limit=3&format=json&origin=*`;
        const searchRes = await fetch(searchUrl);
        if (!searchRes.ok) return null;
        const searchData = await searchRes.json();
        const titles = Array.isArray(searchData?.[1]) ? searchData[1] : [];
        const targetPage = titles.find((t) => /episodes/i.test(t));
        if (!targetPage) return null;

        const parseUrl = `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(targetPage)}&prop=wikitext|sections&section=1&format=json&origin=*`;
        const parseRes = await fetch(parseUrl);
        if (!parseRes.ok) return null;
        const parseJson = await parseRes.json();
        const wikitext = parseJson?.parse?.wikitext?.['*'] || '';

        // Parse {{Series overview}} episode counts & arc/season labels
        const counts = {};
        const labels = {};
        for (const m of wikitext.matchAll(/\|\s*episodes(\d+)\s*=\s*(\d+)/gi)) {
            counts[Number(m[1])] = parseInt(m[2], 10);
        }
        for (const m of wikitext.matchAll(/\|\s*(?:link|info|title)(\d+)\s*=\s*([^\n|]+)/gi)) {
            const idx = Number(m[1]);
            let val = m[2].replace(/<[^>]+>/g, '').replace(/\[\[[^\]|]*\|?([^\]]*)\]\]/g, '$1').trim();
            if (val.includes('#')) val = val.split('#').pop().trim();
            val = val.replace(/\([^)]*\)\s*$/, '').trim();
            if (val && !/^Season\s+\d+$/i.test(val)) {
                labels[idx] = val.replace(/^Season\s+\d+\s*[:\-–]\s*/i, '').trim();
            }
        }

        // Also try full page sections for "Season X: Arc Name"
        const secRes = await fetch(`https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(targetPage)}&prop=sections&format=json&origin=*`);
        if (secRes.ok) {
            const secJson = await secRes.json();
            const secs = Array.isArray(secJson?.parse?.sections) ? secJson.parse.sections : [];
            let idx = 1;
            secs.forEach((s) => {
                if (s.toclevel === 2 && /season|saga|arc/i.test(s.line)) {
                    const cleanLine = s.line
                        .replace(/<[^>]+>/g, '')
                        .replace(/\([^)]*\)\s*$/, '')
                        .replace(/^Season\s+\d+\s*[:\-–]\s*/i, '')
                        .trim();
                    if (cleanLine && !labels[idx] && !/^Season\s+\d+$/i.test(cleanLine)) {
                        labels[idx] = cleanLine;
                    }
                    idx++;
                }
            });
        }

        const indices = Object.keys(counts).map(Number).sort((a, b) => a - b);
        if (!indices.length) return null;

        const ranges = [];
        let cursor = 1;
        for (const i of indices) {
            const count = counts[i];
            if (!count || count <= 0) continue;
            const arcName = labels[i];
            if (arcName) {
                ranges.push([cursor, cursor + count - 1, arcName]);
            }
            cursor += count;
        }

        return ranges.length ? { source: 'Wikipedia', ranges } : null;
    }

    async function loadArcData(route, metaItem, forceRefresh = false) {
        const memKey = route.id;
        if (!forceRefresh && arcMemoryCache.has(memKey)) {
            return arcMemoryCache.get(memKey);
        }

        const names = [metaItem.name, ...(Array.isArray(metaItem.aliases) ? metaItem.aliases : [])].filter(Boolean);
        const curated = findCuratedArcs(names);
        if (curated) {
            arcMemoryCache.set(memKey, curated);
            return curated;
        }

        const storageKey = ARC_CACHE_PREFIX + memKey;
        if (!forceRefresh) {
            const cached = readLocal(storageKey, ARC_CACHE_TTL_MS);
            if (cached && Array.isArray(cached.ranges) && cached.ranges.length > 0) {
                arcMemoryCache.set(memKey, cached);
                return cached;
            }
        }

        if (names.length) {
            try {
                const wiki = await fetchWikipediaArcs(names[0]);
                if (wiki && wiki.ranges.length > 0) {
                    arcMemoryCache.set(memKey, wiki);
                    writeLocal(storageKey, wiki);
                    return wiki;
                }
            } catch (e) {
                console.debug('[AnimeFillerAndArcs] Wikipedia arc lookup error:', e);
            }
        }

        return null;
    }

    function lookupArcForEpisode(arcData, epNum) {
        if (!arcData || !Array.isArray(arcData.ranges)) return null;
        for (const [start, end, name] of arcData.ranges) {
            if (epNum >= start && epNum <= end) return name;
        }
        return null;
    }

    function getArcColor(arcName) {
        let hash = 0;
        for (let i = 0; i < arcName.length; i++) {
            hash = ((hash << 5) - hash + arcName.charCodeAt(i)) | 0;
        }
        return ARC_PALETTE[Math.abs(hash) % ARC_PALETTE.length];
    }

    function getSelectedSeason() {
        const seasonEl = document.querySelector('[class*="seasons-bar-"], [class*="seasons-bar"], [class*="seasons-"]');
        if (seasonEl) {
            const m = (seasonEl.textContent || '').match(/(\d+)/);
            if (m) return parseInt(m[1], 10);
        }
        const candidates = document.querySelectorAll('button, [role="button"], [class*="label-"]');
        for (const el of candidates) {
            const txt = (el.textContent || '').trim();
            const m = txt.match(/^Season\s+(\d+)$/i);
            if (m) return parseInt(m[1], 10);
        }
        return 1;
    }

    function findEpisodeElements() {
        const matches = document.querySelectorAll(
            '[class*="video-"][class*="button-container-"], [class*="video-container-"]'
        );
        return Array.from(matches).filter((el) => {
            if (el.closest('[class*="player-container"]')) return false;
            return Boolean(el.querySelector('[class*="info-"], [class*="title-"]'));
        });
    }

    function extractEpisodeNumber(el, indexFallback, meta, selectedSeason) {
        const map = meta?.absoluteEpisodeMap;

        const fiberProps = readRowFiberProps(el);
        if (fiberProps) {
            if (fiberProps.id && map?.byVideoId?.[String(fiberProps.id)]) {
                return map.byVideoId[String(fiberProps.id)];
            }
            if (fiberProps.season != null && fiberProps.episode != null) {
                const k = `${Number(fiberProps.season)}:${Number(fiberProps.episode)}`;
                if (map?.bySeasonEp?.[k]) return map.bySeasonEp[k];
                return Number(fiberProps.episode);
            }
        }

        const href = el.getAttribute('href') || el.querySelector('a[href]')?.getAttribute('href') || '';
        if (href && map?.byVideoId) {
            const tail = decodeURIComponent(href.split('/').pop()?.split('?')[0] || '');
            if (map.byVideoId[tail]) return map.byVideoId[tail];
        }

        const titleEl = el.querySelector('[class*="title-"]') || el;
        const titleText = (titleEl.textContent || '').trim();
        const numMatch =
            titleText.match(/^\s*(\d{1,4})\s*[.\-:]/) ||
            titleText.match(/(?:^|\b)(?:E|Ep\.?|Episode)\s*(\d{1,4})\b/i);

        if (numMatch) {
            const epInSeason = parseInt(numMatch[1], 10);
            const rowTitle = el.getAttribute('title') || '';
            if (rowTitle && map?.videos?.length) {
                const exactVideo = map.videos.find(
                    (v) => Number(v.episode) === epInSeason &&
                        (v.title === rowTitle || v.name === rowTitle) &&
                        Number(v.season ?? 1) === selectedSeason
                );
                if (exactVideo && map.byVideoId[String(exactVideo.id)]) {
                    return map.byVideoId[String(exactVideo.id)];
                }
            }
            if (map?.bySeasonEp?.[`${selectedSeason}:${epInSeason}`]) {
                return map.bySeasonEp[`${selectedSeason}:${epInSeason}`];
            }
            return epInSeason;
        }

        if (map?.byTitle && titleText) {
            const norm = normalizeTitle(titleText);
            if (map.byTitle[norm]) return map.byTitle[norm];
        }

        return indexFallback + 1;
    }

    function renderSummaryBar(firstEpEl, fillerData, arcData, route, metaItem) {
        const rowWrapper = firstEpEl.closest('[class*="row-"]');
        const listContainer = rowWrapper ? rowWrapper.parentElement : firstEpEl.parentElement;
        if (!listContainer) return;

        let bar = document.getElementById(SUMMARY_ID);
        if (!bar) {
            bar = document.createElement('div');
            bar.id = SUMMARY_ID;
            listContainer.insertBefore(bar, rowWrapper || firstEpEl);
        }

        const counts = { canon: 0, mixed: 0, filler: 0, recap: 0 };
        if (fillerData?.episodes) {
            Object.values(fillerData.episodes).forEach((ep) => {
                if (counts[ep.type] !== undefined) counts[ep.type]++;
            });
        }
        const total = fillerData?.episodes ? (Object.keys(fillerData.episodes).length || 1) : 1;
        const fillerPct = Math.round((counts.filler / total) * 100);
        const arcCount = arcData?.ranges?.length || 0;

        const chips = [
            { id: 'all', label: 'All' },
            { id: 'hide-filler', label: 'Hide Filler' },
            { id: 'canon-only', label: 'Canon Only' },
            { id: 'filler-only', label: 'Filler Only' }
        ];

        bar.innerHTML = `
            <div class="afb-stats-group">
                ${fillerData ? `
                    <span class="afb-pill afb-pill-canon">${counts.canon} Canon</span>
                    ${counts.mixed ? `<span class="afb-pill afb-pill-mixed">${counts.mixed} Mixed</span>` : ''}
                    <span class="afb-pill afb-pill-filler">${counts.filler} Filler (${fillerPct}%)</span>
                    ${counts.recap ? `<span class="afb-pill afb-pill-recap">${counts.recap} Recap</span>` : ''}
                ` : ''}
                ${arcCount > 0 ? `<span class="afb-pill afb-pill-arc">${arcCount} Arcs</span>` : ''}
            </div>
            <div class="afb-controls">
                ${fillerData ? chips.map((c) => `<button type="button" class="afb-chip ${activeFilter === c.id ? 'active' : ''}" data-afb-filter="${c.id}">${c.label}</button>`).join('') : ''}
                <button type="button" class="afb-chip" data-afb-refresh="1" title="Refresh filler & arc data">Refresh</button>
            </div>
        `;

        bar.querySelectorAll('[data-afb-filter]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                activeFilter = btn.getAttribute('data-afb-filter') || 'all';
                lastAppliedSig = '';
                applyBadgesAndFilters(route, metaItem);
            });
        });

        const refreshBtn = bar.querySelector('[data-afb-refresh]');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                refreshBtn.textContent = 'Refreshing...';
                const [freshFiller, freshArcs] = await Promise.all([
                    loadFillerData(route, metaItem, true),
                    loadArcData(route, metaItem, true)
                ]);
                if (freshFiller) currentFillerData = freshFiller;
                if (freshArcs) currentArcData = freshArcs;
                lastAppliedSig = '';
                applyBadgesAndFilters(route, metaItem);
            });
        }
    }

    function applyBadgesAndFilters(route, metaItem) {
        if (!currentFillerData && !currentArcData) return;
        const epElements = findEpisodeElements();
        if (!epElements.length) return;

        const selectedSeason = getSelectedSeason();
        const firstText = (epElements[0].textContent || '').slice(0, 40);
        const sig = [
            route.id,
            selectedSeason,
            activeFilter,
            epElements.length,
            firstText,
            settings.showArcBadges,
            settings.showFillerBadges,
            settings.showCanonBadge,
            settings.dimFillerEpisodes,
            currentFillerData ? 'F1' : 'F0',
            currentArcData ? 'A1' : 'A0'
        ].join('|');

        if (sig === lastAppliedSig && document.getElementById(SUMMARY_ID)) return;

        isApplyingDom = true;
        try {
            lastAppliedSig = sig;
            renderSummaryBar(epElements[0], currentFillerData, currentArcData, route, metaItem);

            const metaWrapper = {
                metaItem,
                absoluteEpisodeMap: buildAbsoluteEpisodeMap(metaItem?.videos)
            };

            epElements.forEach((el, idx) => {
                const epNum = extractEpisodeNumber(el, idx, metaWrapper, selectedSeason);

                el.querySelectorAll('.afb-ep-badge, .afb-arc-badge').forEach((b) => b.remove());
                el.classList.remove('afb-dimmed', 'afb-hidden');
                const rowWrapper = el.closest('[class*="row-"]');
                rowWrapper?.classList.remove('afb-hidden');

                const metaEl = el.querySelector('[class*="info-"] [class*="meta-"]');
                const fallbackTarget =
                    el.querySelector('[class*="released-container-"]')?.parentElement ||
                    el.querySelector('[class*="flex-row-container-"]') ||
                    el.querySelector('[class*="info-"]') ||
                    el;
                const target = metaEl || fallbackTarget;

                // 1. Arc badge
                if (settings.showArcBadges && currentArcData) {
                    const arcName = lookupArcForEpisode(currentArcData, epNum);
                    if (arcName) {
                        const color = getArcColor(arcName);
                        const arcBadge = document.createElement('span');
                        arcBadge.className = 'afb-arc-badge';
                        arcBadge.textContent = arcName;
                        arcBadge.title = `Episode ${epNum} • ${arcName}`;
                        arcBadge.style.background = color.bg;
                        arcBadge.style.color = color.fg;
                        arcBadge.style.border = `1px solid ${color.border}`;
                        target.appendChild(arcBadge);
                    }
                }

                // 2. Filler badge & filtering
                if (currentFillerData) {
                    const info = currentFillerData.episodes[epNum];
                    const type = info ? info.type : 'canon';
                    const label = info ? info.label : 'Canon';

                    const shouldHide =
                        (activeFilter === 'hide-filler' && type === 'filler') ||
                        (activeFilter === 'canon-only' && type !== 'canon') ||
                        (activeFilter === 'filler-only' && type !== 'filler');

                    if (shouldHide) {
                        (rowWrapper || el).classList.add('afb-hidden');
                    }

                    if (type === 'filler' && settings.dimFillerEpisodes) {
                        el.classList.add('afb-dimmed');
                    }

                    if (settings.showFillerBadges && (type !== 'canon' || settings.showCanonBadge)) {
                        const badge = document.createElement('span');
                        badge.className = `afb-ep-badge afb-ep-${type}`;
                        badge.textContent = type === 'mixed' ? 'Mixed' : (label || type);
                        badge.title = `Episode ${epNum}: ${label} (${currentFillerData.source})`;
                        target.appendChild(badge);
                    }
                }
            });
        } finally {
            isApplyingDom = false;
        }
    }

    async function runCheck(forceDomRefresh = false) {
        const route = parseDetailRoute();
        if (!route) {
            if (currentRouteMetaId) {
                currentRouteMetaId = '';
                currentMeta = null;
                currentFillerData = null;
                currentArcData = null;
                lastAppliedSig = '';
                document.getElementById(SUMMARY_ID)?.remove();
            }
            return;
        }

        injectStyles();

        if (route.id !== currentRouteMetaId) {
            currentRouteMetaId = route.id;
            currentMeta = null;
            currentFillerData = null;
            currentArcData = null;
            lastAppliedSig = '';
            activeFilter = settings.hideFillerByDefault ? 'hide-filler' : 'all';
            document.getElementById(SUMMARY_ID)?.remove();
        }

        const metaItem = currentMeta || (await getReadyMetaDetails(route.id));
        if (!metaItem) return;

        if (!currentMeta) {
            currentMeta = metaItem;
            if (!isLikelyAnime(route, metaItem)) {
                return;
            }

            const token = ++activeFetchToken;
            const [fillerData, arcData] = await Promise.all([
                loadFillerData(route, metaItem, false),
                loadArcData(route, metaItem, false)
            ]);
            if (token !== activeFetchToken || route.id !== currentRouteMetaId) return;

            currentFillerData = fillerData;
            currentArcData = arcData;
        }

        if (currentFillerData || currentArcData) {
            if (forceDomRefresh) lastAppliedSig = '';
            applyBadgesAndFilters(route, currentMeta);
        }
    }

    function scheduleRender(forceDomRefresh = false) {
        if (renderTimer) clearTimeout(renderTimer);
        renderTimer = setTimeout(() => {
            runCheck(forceDomRefresh);
        }, 180);
    }

    function init() {
        injectStyles();
        loadSettings();

        window.addEventListener('hashchange', () => scheduleRender(true));
        window.addEventListener('popstate', () => scheduleRender(true));
        window.addEventListener('scroll', () => {
            if (parseDetailRoute() && (currentFillerData || currentArcData)) scheduleRender(false);
        }, { passive: true, capture: true });

        const observer = new MutationObserver((mutations) => {
            if (isApplyingDom) return;
            if (!parseDetailRoute()) return;
            const onlyOwn = mutations.every((m) => {
                const t = m.target;
                return t && t.nodeType === 1 && (
                    t.id === SUMMARY_ID ||
                    t.closest?.(`#${SUMMARY_ID}`) ||
                    t.classList?.contains('afb-ep-badge') ||
                    t.classList?.contains('afb-arc-badge')
                );
            });
            if (onlyOwn) return;
            scheduleRender(false);
        });

        const startObserver = () => {
            if (!document.body) return;
            observer.observe(document.body, { childList: true, subtree: true });
        };

        if (document.body) startObserver();
        else document.addEventListener('DOMContentLoaded', startObserver, { once: true });

        setInterval(() => {
            if (parseDetailRoute() && ((!currentFillerData && !currentArcData) || !document.getElementById(SUMMARY_ID))) {
                runCheck(false);
            }
        }, 800);

        scheduleRender(true);
    }

    init();
})();
