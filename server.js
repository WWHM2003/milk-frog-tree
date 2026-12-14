/**
 * 奶蛙圣诞树 · 零依赖全栈多人共享服务端
 * ------------------------------------------------------------
 * 无需 npm install 任何第三方包，直接 `node server.js` 即可启动：
 * - 托管全部前端 3D 页面与静态资源
 * - 提供多人共享祝福与照片存储 REST API（支持持久化到 data/ 目录）
 * - 自动适配 Zeabur / Render / Railway / Fly.io / 任意云服务器的 PORT 环境变量
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const ADMIN_KEY = String(process.env.ADMIN_KEY || 'frog2026').trim();
const ROOT_DIR = __dirname;
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT_DIR, 'data'));
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const WISHES_FILE = path.join(DATA_DIR, 'wishes.json');
const MAX_BODY_BYTES = 6 * 1024 * 1024; // 单次提交上限 6MB

const ALLOWED_COLORS = new Set(['crimson', 'cream', 'midnight', 'pine', 'blush']);
const ALLOWED_SEALS = new Set(['🐸', '⭐', '❄️', '🎄', '❤️']);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon'
};

// 确保数据与上传目录存在
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function createSampleWishes() {
  const now = Date.now();
  return [
    {
      id: 'sample-1',
      author: '树梢值班小奶蛙',
      message: '欢迎来到奶蛙圣诞树！点进链接的每一位朋友，都祝你在这个冬天被暖黄灯光、好消息和温柔拥抱包围。记得也写一封属于你的信挂上来呀 🎄',
      color: 'crimson',
      seal: '🐸',
      photo: '',
      likes: 6,
      createdAt: now - 1000 * 60 * 60 * 5,
      isSample: true,
      ownerToken: ''
    },
    {
      id: 'sample-2',
      author: '正在等初雪的阿星',
      message: '把今晚最亮的一颗星星折进信封里送给你！愿所有奔赴山海的努力，在明年都有闪闪发光的回响 ✨',
      color: 'midnight',
      seal: '⭐',
      photo: '',
      likes: 4,
      createdAt: now - 1000 * 60 * 60 * 3,
      isSample: true,
      ownerToken: ''
    },
    {
      id: 'sample-3',
      author: '冬日热红酒',
      message: '圣诞快乐呀！这棵 360° 旋转的奶蛙圣诞树替我把最温暖的祝福挂在了星光里 ❄️',
      color: 'pine',
      seal: '❄️',
      photo: '',
      likes: 2,
      createdAt: now - 1000 * 60 * 40,
      isSample: true,
      ownerToken: ''
    }
  ];
}

function loadWishesFromDisk() {
  try {
    if (fs.existsSync(WISHES_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(WISHES_FILE, 'utf8'));
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('[MilkFrogTree] 读取 wishes.json 失败，将重新初始化:', err.message);
  }
  const initial = createSampleWishes();
  saveWishesToDisk(initial);
  return initial;
}

function saveWishesToDisk(list) {
  const tmpFile = WISHES_FILE + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(list, null, 2), 'utf8');
  fs.renameSync(tmpFile, WISHES_FILE);
}

let wishesCache = loadWishesFromDisk();

function isValidAdminKey(provided) {
  if (!ADMIN_KEY || !provided) return false;
  const a = Buffer.from(String(provided).trim(), 'utf8');
  const b = Buffer.from(ADMIN_KEY, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, X-Client-Token, X-Admin-Key',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('请求内容过大，请上传更小的图片'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (_) {
        reject(new Error('无效的 JSON 请求格式'));
      }
    });
    req.on('error', () => reject(new Error('读取请求流失败')));
  });
}

function sanitizeForClient(wish, reqToken) {
  return {
    id: wish.id,
    author: wish.author,
    message: wish.message,
    color: wish.color,
    seal: wish.seal,
    photo: wish.photo,
    likes: Number(wish.likes || 0),
    createdAt: Number(wish.createdAt || Date.now()),
    isSample: Boolean(wish.isSample),
    isMine: Boolean(reqToken && wish.ownerToken && reqToken === wish.ownerToken)
  };
}

/**
 * 将前端上传的 data:image/... Base64 落盘为本地文件并返回可访问的 /uploads/ URL
 */
function persistDataUrlImage(dataUrl, wishId) {
  if (!dataUrl || typeof dataUrl !== 'string') return '';
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return '';

  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 4 * 1024 * 1024) {
    throw new Error('压缩后的图片仍超过 4MB，请更换小一点的照片');
  }
  const safeName = `${wishId.replace(/[^a-zA-Z0-9_-]/g, '')}.${ext}`;
  const outPath = path.join(UPLOADS_DIR, safeName);
  fs.writeFileSync(outPath, buffer);
  return `./uploads/${safeName}`;
}

function serveStaticFile(res, filePath, cacheControl) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': cacheControl || 'public, max-age=300'
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(urlObj.pathname);
  const reqToken = String(req.headers['x-client-token'] || '').trim().slice(0, 64);
  const reqAdminKey = String(req.headers['x-admin-key'] || '').trim().slice(0, 64);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, X-Client-Token, X-Admin-Key',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS'
    });
    res.end();
    return;
  }

  // -------------------- API 路由 --------------------
  if (pathname === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, { ok: true, mode: 'api', count: wishesCache.length });
    return;
  }

  // 树主管理口令校验：POST /api/admin/verify
  if (pathname === '/api/admin/verify' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const key = String(body.adminKey || reqAdminKey || '').trim();
      if (isValidAdminKey(key)) {
        sendJson(res, 200, { ok: true });
      } else {
        sendJson(res, 401, { ok: false, error: '树主口令不正确，请重试' });
      }
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message || '校验失败' });
    }
    return;
  }

  if (pathname === '/api/wishes' && req.method === 'GET') {
    const list = wishesCache.map((w) => sanitizeForClient(w, reqToken));
    sendJson(res, 200, { wishes: list });
    return;
  }

  if (pathname === '/api/wishes' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const author = String(body.author || '').trim().slice(0, 20);
      const message = String(body.message || '').trim().slice(0, 320);

      if (!author) {
        sendJson(res, 400, { error: '请填写你的署名' });
        return;
      }
      if (!message) {
        sendJson(res, 400, { error: '请填写圣诞祝福语' });
        return;
      }

      const id = `wish-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const color = ALLOWED_COLORS.has(body.color) ? body.color : 'crimson';
      const seal = ALLOWED_SEALS.has(body.seal) ? body.seal : '🐸';
      const photoUrl = persistDataUrlImage(body.photo, id);

      const newWish = {
        id,
        author,
        message,
        color,
        seal,
        photo: photoUrl,
        likes: 0,
        createdAt: Date.now(),
        isSample: false,
        ownerToken: reqToken || String(body.ownerToken || '').slice(0, 64)
      };

      wishesCache.push(newWish);
      saveWishesToDisk(wishesCache);
      sendJson(res, 201, { wish: sanitizeForClient(newWish, reqToken) });
    } catch (err) {
      sendJson(res, 400, { error: err.message || '提交祝福失败' });
    }
    return;
  }

  // 点赞/取消点赞：POST /api/wishes/:id/like
  const likeMatch = pathname.match(/^\/api\/wishes\/([^/]+)\/like$/);
  if (likeMatch && req.method === 'POST') {
    try {
      const wishId = likeMatch[1];
      const wish = wishesCache.find((w) => w.id === wishId);
      if (!wish) {
        sendJson(res, 404, { error: '未找到该祝福信封' });
        return;
      }
      const body = await readJsonBody(req);
      const delta = Number(body.delta) < 0 ? -1 : 1;
      wish.likes = Math.max(0, Number(wish.likes || 0) + delta);
      saveWishesToDisk(wishesCache);
      sendJson(res, 200, { id: wish.id, likes: wish.likes });
    } catch (err) {
      sendJson(res, 400, { error: err.message || '操作失败' });
    }
    return;
  }

  // 撤下祝福：DELETE /api/wishes/:id（普通访客仅可撤下自己写的；树主口令可撤下任意一封含示例信）
  const deleteMatch = pathname.match(/^\/api\/wishes\/([^/]+)$/);
  if (deleteMatch && req.method === 'DELETE') {
    const wishId = deleteMatch[1];
    const idx = wishesCache.findIndex((w) => w.id === wishId);
    if (idx < 0) {
      sendJson(res, 404, { error: '未找到该祝福信封' });
      return;
    }
    const target = wishesCache[idx];
    const isAdmin = isValidAdminKey(reqAdminKey);
    const isOwner = !target.isSample && target.ownerToken && target.ownerToken === reqToken;
    if (!isAdmin && !isOwner) {
      sendJson(res, 403, { error: '只能撤下自己写下的寄语哦' });
      return;
    }

    // 清理对应上传图片文件
    if (target.photo && target.photo.startsWith('./uploads/')) {
      const fileName = path.basename(target.photo);
      const imgPath = path.join(UPLOADS_DIR, fileName);
      if (fs.existsSync(imgPath)) {
        try { fs.unlinkSync(imgPath); } catch (_) {}
      }
    }

    wishesCache.splice(idx, 1);
    saveWishesToDisk(wishesCache);
    sendJson(res, 200, { ok: true, id: wishId });
    return;
  }

  // -------------------- 上传照片静态访问 --------------------
  if (pathname.startsWith('/uploads/') && req.method === 'GET') {
    const fileName = path.basename(pathname);
    const imgPath = path.resolve(UPLOADS_DIR, fileName);
    if (imgPath.startsWith(UPLOADS_DIR) && fs.existsSync(imgPath)) {
      serveStaticFile(res, imgPath, 'public, max-age=86400');
      return;
    }
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  // -------------------- 前端静态文件托管 --------------------
  if (req.method === 'GET' || req.method === 'HEAD') {
    const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    // 禁止访问后端源码与数据目录
    const forbidden = relPath.startsWith('data') || relPath === 'server.js' || relPath === 'package.json' || relPath.startsWith('dist');
    const resolved = path.resolve(ROOT_DIR, relPath);
    if (!forbidden && resolved.startsWith(ROOT_DIR) && fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      serveStaticFile(res, resolved, relPath === 'index.html' ? 'no-cache' : 'public, max-age=600');
      return;
    }
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, HOST, () => {
  console.log(`\n🎄 奶蛙圣诞树多人共享服务已启动！`);
  console.log(`👉 本地访问地址: http://localhost:${PORT}/`);
  console.log(`💾 数据存储目录: ${DATA_DIR}\n`);
});
