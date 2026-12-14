/**
 * 三合一智能数据持久化与多人同步层
 * ------------------------------------------------------------
 * 自动按以下优先级识别运行模式：
 *  1. supabase - 当 js/cloud-config.js 中填入了 Supabase URL 与 anonKey（纯静态托管即可多人共享）
 *  2. api      - 当页面运行在内置 server.js 全栈服务端（自动探测 /api/health）
 *  3. local    - 本地单机体验模式（IndexedDB + localStorage 自动降级，双击 index.html 也能玩）
 */
(function (global) {
  const FrogTree = (global.FrogTree = global.FrogTree || {});

  const DB_NAME = 'MilkFrogChristmasTreeDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'wishes';
  const FALLBACK_KEY = 'milk_frog_tree_wishes_v1';
  const SEEDED_KEY = 'milk_frog_tree_seeded_v1';
  const CLIENT_TOKEN_KEY = 'milk_frog_tree_client_token_v1';
  const ADMIN_SESSION_KEY = 'milk_frog_tree_admin_key_v1';

  let verifiedAdminKey = '';
  try {
    if (hasSupabaseConfig()) {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } else {
      verifiedAdminKey = sessionStorage.getItem(ADMIN_SESSION_KEY) || '';
    }
  } catch (_) {}

  function getClientToken() {
    function newToken() {
      if (global.crypto?.randomUUID) return global.crypto.randomUUID();
      if (global.crypto?.getRandomValues) {
        const bytes = global.crypto.getRandomValues(new Uint8Array(16));
        return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
      }
      return 'u-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    }
    try {
      let token = localStorage.getItem(CLIENT_TOKEN_KEY);
      if (!token) {
        token = newToken();
        localStorage.setItem(CLIENT_TOKEN_KEY, token);
      }
      return token;
    } catch (_) {
      return newToken();
    }
  }

  const clientToken = getClientToken();

  function svgToDataUrl(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
  }

  const SAMPLE_PHOTO_COCOA = svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
      <defs>
        <linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#132652"/>
          <stop offset="60%" stop-color="#27406b"/>
          <stop offset="100%" stop-color="#3c2f3f"/>
        </linearGradient>
        <radialGradient id="warm1" cx="50%" cy="62%" r="45%">
          <stop offset="0%" stop-color="#ffd582" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#ffd582" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="600" height="450" fill="url(#bg1)"/>
      <circle cx="110" cy="78" r="2.5" fill="#fff"/>
      <circle cx="185" cy="54" r="2" fill="#ffe8a8"/>
      <circle cx="480" cy="68" r="3" fill="#fff"/>
      <circle cx="520" cy="118" r="2" fill="#cde8ff"/>
      <rect x="0" y="315" width="600" height="135" fill="#4b2f28"/>
      <ellipse cx="300" cy="315" rx="260" ry="95" fill="url(#warm1)"/>
      <path d="M362 245 C406 245 406 312 362 312" fill="none" stroke="#c83e4d" stroke-width="18" stroke-linecap="round"/>
      <rect x="225" y="218" width="142" height="122" rx="22" fill="#d44554"/>
      <rect x="225" y="265" width="142" height="22" fill="#ffe08a" opacity="0.88"/>
      <ellipse cx="296" cy="222" rx="64" ry="18" fill="#5d3224"/>
      <circle cx="272" cy="218" r="13" fill="#fffaf2"/>
      <circle cx="298" cy="213" r="14" fill="#fffaf2"/>
      <circle cx="323" cy="220" r="12" fill="#fffaf2"/>
      <path d="M266 184 Q256 158 272 136 Q284 118 270 98" fill="none" stroke="#fff7e2" stroke-width="5" stroke-linecap="round" opacity="0.55"/>
      <path d="M306 178 Q318 150 302 128 Q290 110 306 88" fill="none" stroke="#fff7e2" stroke-width="5" stroke-linecap="round" opacity="0.45"/>
      <text x="300" y="405" text-anchor="middle" fill="#ffeec8" font-size="22" font-family="serif" letter-spacing="4">WINTER COCOA NIGHT</text>
    </svg>
  `);

  const SAMPLE_PHOTO_SNOW = svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
      <defs>
        <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#091533"/>
          <stop offset="55%" stop-color="#18386d"/>
          <stop offset="100%" stop-color="#2c5b8c"/>
        </linearGradient>
      </defs>
      <rect width="600" height="450" fill="url(#sky2)"/>
      <circle cx="475" cy="92" r="34" fill="#fff2bf"/>
      <circle cx="490" cy="84" r="30" fill="#0f234b"/>
      <path d="M0 320 Q150 250 310 305 T600 285 L600 450 L0 450 Z" fill="#c7e3ff" opacity="0.32"/>
      <path d="M0 355 Q190 300 360 345 T600 330 L600 450 L0 450 Z" fill="#e8f4ff" opacity="0.9"/>
      <polygon points="210,335 280,268 350,335" fill="#7c2e3b"/>
      <rect x="228" y="330" width="104" height="62" fill="#5e3c2f"/>
      <rect x="248" y="346" width="28" height="28" rx="3" fill="#ffe28c"/>
      <rect x="292" y="346" width="24" height="46" rx="3" fill="#3a231c"/>
      <polygon points="135,355 162,272 189,355" fill="#18524e"/>
      <polygon points="415,355 446,262 477,355" fill="#144545"/>
      <text x="300" y="424" text-anchor="middle" fill="#234169" font-size="20" font-family="serif" letter-spacing="4">STARRY SNOWFALL</text>
    </svg>
  `);

  const SAMPLE_WISHES = [
    {
      id: 'sample-1',
      author: '树梢值班小奶蛙',
      message: '欢迎来到奶蛙圣诞树！点进链接的每一位朋友，都祝你在这个冬天被暖黄灯光、好消息和温柔拥抱包围。记得也写一封属于你的信挂上来呀 🎄',
      color: 'crimson',
      seal: '🐸',
      photo: SAMPLE_PHOTO_COCOA,
      likes: 6,
      createdAt: Date.now() - 1000 * 60 * 60 * 5,
      isSample: true
    },
    {
      id: 'sample-2',
      author: '正在等初雪的阿星',
      message: '把今晚最亮的一颗星星折进信封里送给你！愿所有奔赴山海的努力，在明年都有闪闪发光的回响 ✨',
      color: 'midnight',
      seal: '⭐',
      photo: SAMPLE_PHOTO_SNOW,
      likes: 4,
      createdAt: Date.now() - 1000 * 60 * 60 * 3,
      isSample: true
    },
    {
      id: 'sample-3',
      author: '烤栗子爱好者',
      message: 'Merry Christmas! 祝你胃口极好、睡眠极香、钱包鼓鼓，每天都有像拆礼物一样开心的小瞬间 🎁',
      color: 'cream',
      seal: '🎄',
      photo: '',
      likes: 3,
      createdAt: Date.now() - 1000 * 60 * 95,
      isSample: true
    },
    {
      id: 'sample-4',
      author: '冬日热红酒',
      message: '平安夜快乐呀！虽然隔着屏幕，但这棵会旋转发光的奶蛙圣诞树替我把最温暖的祝福挂在了星光里 ❄️',
      color: 'pine',
      seal: '❄️',
      photo: '',
      likes: 2,
      createdAt: Date.now() - 1000 * 60 * 35,
      isSample: true
    }
  ];

  // ============================================================
  // 1. 本地 IndexedDB + localStorage 引擎
  // ============================================================
  function openDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IndexedDB open error'));
    });
  }

  function readFallback() {
    try {
      const raw = localStorage.getItem(FALLBACK_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return [];
  }

  function writeFallback(list) {
    try {
      localStorage.setItem(FALLBACK_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  async function localLoadWishes() {
    try {
      const db = await openDB();
      const existing = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
      const alreadySeeded = localStorage.getItem(SEEDED_KEY) === '1';
      if (existing.length === 0 && !alreadySeeded) {
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          SAMPLE_WISHES.forEach((w) => store.put(w));
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
        try { localStorage.setItem(SEEDED_KEY, '1'); } catch (_) {}
        return SAMPLE_WISHES.slice().sort((a, b) => a.createdAt - b.createdAt);
      }
      return existing.sort((a, b) => a.createdAt - b.createdAt);
    } catch (_) {
      const existing = readFallback();
      const alreadySeeded = localStorage.getItem(SEEDED_KEY) === '1';
      if (existing.length === 0 && !alreadySeeded) {
        writeFallback(SAMPLE_WISHES);
        try { localStorage.setItem(SEEDED_KEY, '1'); } catch (_) {}
        return SAMPLE_WISHES.slice();
      }
      return existing.sort((a, b) => a.createdAt - b.createdAt);
    }
  }

  async function localSaveWish(wish) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(wish);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      const list = readFallback();
      const idx = list.findIndex((item) => item.id === wish.id);
      if (idx >= 0) list[idx] = wish;
      else list.push(wish);
      writeFallback(list);
    }
  }

  async function localDeleteWish(id) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      const list = readFallback().filter((item) => item.id !== id);
      writeFallback(list);
    }
  }

  // ============================================================
  // 2. 自动模式探测（Supabase -> 内置 API -> Local）
  // ============================================================
  let activeMode = 'local'; // 'supabase' | 'api' | 'local'
  let initialized = false;

  function getConfig() {
    return global.FROG_TREE_CONFIG || {};
  }

  function getApiBase() {
    const base = (getConfig().apiBaseUrl || '').trim();
    return base.replace(/\/+$/, '');
  }

  function hasSupabaseConfig() {
    const sb = getConfig().supabase;
    return Boolean(sb && sb.url && sb.url.trim() && sb.anonKey && sb.anonKey.trim());
  }

  function getSupabaseHeaders() {
    const sb = getConfig().supabase;
    return {
      apikey: sb.anonKey.trim(),
      Authorization: `Bearer ${sb.anonKey.trim()}`,
      'Content-Type': 'application/json'
    };
  }

  function getSupabaseRestUrl(path) {
    const base = getConfig().supabase.url.trim().replace(/\/+$/, '');
    return `${base}/rest/v1/${path}`;
  }

  async function callSupabaseRpc(name, args, errorMessage) {
    const res = await fetch(getSupabaseRestUrl(`rpc/${name}`), {
      method: 'POST',
      headers: getSupabaseHeaders(),
      body: JSON.stringify(args)
    });
    if (!res.ok) {
      const result = await res.json().catch(() => ({}));
      const missing = result.code === 'PGRST202';
      const error = new Error(missing ? '请先在 Supabase 运行新版摘信脚本' : errorMessage);
      error.code = result.code;
      throw error;
    }
    return res.json();
  }

  function mapSupabaseRow(row) {
    return {
      id: row.id,
      author: row.author,
      message: row.message,
      color: row.color || 'crimson',
      seal: row.seal || '🐸',
      photo: row.photo || '',
      likes: Number(row.likes || 0),
      createdAt: Number(row.created_at || Date.now()),
      isSample: Boolean(row.is_sample),
      isMine: row.is_mine === true
    };
  }

  async function detectMode() {
    if (initialized) return activeMode;
    initialized = true;

    if (hasSupabaseConfig()) {
      activeMode = 'supabase';
      return activeMode;
    }

    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      try {
        const ctrl = new AbortController();
        const timer = window.setTimeout(() => ctrl.abort(), 1600);
        const res = await fetch(`${getApiBase()}/api/health`, {
          method: 'GET',
          signal: ctrl.signal,
          cache: 'no-store'
        });
        window.clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok) {
            activeMode = 'api';
            return activeMode;
          }
        }
      } catch (_) {}
    }

    activeMode = 'local';
    return activeMode;
  }

  // ============================================================
  // 3. 统一对外 CRUD 接口
  // ============================================================
  async function loadWishes() {
    await detectMode();

    if (activeMode === 'supabase') {
      let rows;
      try {
        rows = await callSupabaseRpc('list_tree_wishes', { client_token: clientToken }, '云端寄语读取失败');
      } catch (error) {
        // 先上线前端时，旧数据库仍可提供公开的寄语内容。
        if (error.code !== 'PGRST202') throw error;
        const res = await fetch(getSupabaseRestUrl(
          'wishes?select=id,author,message,color,seal,photo,likes,created_at,is_sample&order=created_at.asc'
        ), { headers: getSupabaseHeaders(), cache: 'no-store' });
        if (!res.ok) throw new Error('云端寄语读取失败');
        rows = await res.json();
      }
      return rows.map(mapSupabaseRow);
    }

    if (activeMode === 'api') {
      const res = await fetch(`${getApiBase()}/api/wishes`, {
        headers: { 'X-Client-Token': clientToken },
        cache: 'no-store'
      });
      if (!res.ok) throw new Error('加载祝福列表失败');
      const data = await res.json();
      return Array.isArray(data.wishes) ? data.wishes : [];
    }

    return localLoadWishes();
  }

  async function createWish(wishInput) {
    await detectMode();

    const payload = {
      id: wishInput.id || `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: wishInput.author,
      message: wishInput.message,
      color: wishInput.color || 'crimson',
      seal: wishInput.seal || '🐸',
      photo: wishInput.photo || '',
      likes: 0,
      createdAt: wishInput.createdAt || Date.now(),
      isSample: false,
      ownerToken: clientToken
    };

    if (activeMode === 'supabase') {
      const res = await fetch(getSupabaseRestUrl('wishes'), {
        method: 'POST',
        headers: Object.assign({}, getSupabaseHeaders(), { Prefer: 'return=minimal' }),
        body: JSON.stringify({
          id: payload.id,
          author: payload.author,
          message: payload.message,
          color: payload.color,
          seal: payload.seal,
          photo: payload.photo,
          likes: 0,
          created_at: payload.createdAt,
          is_sample: false,
          owner_token: clientToken
        })
      });
      if (!res.ok) throw new Error('云端保存失败，请检查 Supabase 表权限配置');
      return payload;
    }

    if (activeMode === 'api') {
      const res = await fetch(`${getApiBase()}/api/wishes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Token': clientToken
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || '提交祝福失败，请稍后重试');
      }
      const data = await res.json();
      return data.wish || payload;
    }

    await localSaveWish(payload);
    return payload;
  }

  async function updateWishLikes(wish, delta) {
    await detectMode();
    const nextLikes = Math.max(0, Number(wish.likes || 0) + delta);

    if (activeMode === 'supabase') {
      await fetch(getSupabaseRestUrl(`wishes?id=eq.${encodeURIComponent(wish.id)}`), {
        method: 'PATCH',
        headers: getSupabaseHeaders(),
        body: JSON.stringify({ likes: nextLikes })
      });
      return nextLikes;
    }

    if (activeMode === 'api') {
      const res = await fetch(`${getApiBase()}/api/wishes/${encodeURIComponent(wish.id)}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta })
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.likes === 'number') return data.likes;
      }
      return nextLikes;
    }

    wish.likes = nextLikes;
    await localSaveWish(wish);
    return nextLikes;
  }

  async function verifyAdminKey(inputKey) {
    await detectMode();
    const key = String(inputKey || '').trim();
    if (!key) {
      throw new Error('请输入树主管理口令');
    }

    if (activeMode === 'supabase') {
      const verified = await callSupabaseRpc(
        'verify_tree_admin', { admin_key: key }, '云端暂时无法验证树主口令'
      );
      if (verified !== true) throw new Error('树主口令不正确或尚未在 Supabase 设置');
      verifiedAdminKey = key;
      return true;
    }

    if (activeMode === 'api') {
      const res = await fetch(`${getApiBase()}/api/admin/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminKey: key })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || '树主口令不正确');
      }
    } else {
      const expected = String(getConfig().adminKey || 'frog2026').trim();
      if (key !== expected) {
        throw new Error('树主口令不正确');
      }
    }

    verifiedAdminKey = key;
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, key);
    } catch (_) {}
    return true;
  }

  function logoutAdmin() {
    verifiedAdminKey = '';
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch (_) {}
  }

  function isAdminMode() {
    return Boolean(verifiedAdminKey);
  }

  async function deleteWish(id) {
    await detectMode();

    if (activeMode === 'supabase') {
      const deleted = await callSupabaseRpc(
        'delete_tree_wish',
        { wish_id: id, client_token: clientToken, admin_key: verifiedAdminKey || null },
        '云端撤下失败，请稍后重试'
      );
      if (deleted !== true) throw new Error('无法撤下这封寄语。请确认它仍在树上，并使用原设备或有效的树主口令。');
      return;
    }

    if (activeMode === 'api') {
      const headers = { 'X-Client-Token': clientToken };
      if (verifiedAdminKey) {
        headers['X-Admin-Key'] = verifiedAdminKey;
      }
      const res = await fetch(`${getApiBase()}/api/wishes/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || '仅可撤下自己写下的寄语');
      }
      return;
    }

    await localDeleteWish(id);
  }

  function isOwnWish(wish) {
    if (!wish || wish.isSample) return false;
    if (activeMode === 'local') return true;
    return wish.isMine === true || wish.ownerToken === clientToken;
  }

  function canDeleteWish(wish) {
    if (!wish) return false;
    if (isAdminMode()) return true;
    return isOwnWish(wish);
  }

  /**
   * 客户端图片压缩（最大边长 1000px，兼顾画质与跨网上传速度）
   */
  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        reject(new Error('请选择有效的图片文件（JPG / PNG / WebP）'));
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error('读取图片失败，请重试'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('图片格式暂不支持，请换一张试试'));
        img.onload = () => {
          const maxSide = 1000;
          let { width, height } = img;
          if (width > maxSide || height > maxSide) {
            const ratio = Math.min(maxSide / width, maxSide / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL('image/jpeg', 0.80);
          resolve({
            dataUrl,
            width,
            height,
            sizeKB: Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024))
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  FrogTree.storage = {
    detectMode,
    getMode: () => activeMode,
    isOnlineShared: () => activeMode === 'api' || activeMode === 'supabase',
    isOwnWish,
    canDeleteWish,
    isAdminMode,
    verifyAdminKey,
    logoutAdmin,
    loadWishes,
    createWish,
    updateWishLikes,
    deleteWish,
    compressImageFile
  };
})(window);
