# 🎄 奶蛙圣诞树 · 3D 星夜旋转许愿树

一棵可以 **360° 自由旋转、缩放、互动** 的 3D 梦幻粒子奶蛙圣诞树：树上挂着 66 只拥有 **6 种生动动作 × 5 种百变神态** 的修长深暖黄奶蛙，朋友们点进分享链接后，可以写下冬日寄语、选择信封纸色与火漆印章、上传照片，把寄语挂成迷你 3D 蜡封信封挂在树上一起旋转与拆阅！

---

## 🚀 如何 3 分钟上线拿到分享链接（让所有朋友一起写寄语并互看）

本项目已封装为**三合一自适应架构**（零第三方 npm 依赖，开箱即用），推荐任选以下两种**免费公网部署方案**之一：

### 方案一：最省心（零数据库配置，推荐 Zeabur / Render / 自有服务器）
本项目自带零依赖全栈服务端 `server.js`（内置静态托管 + 多人共享 API + 照片落盘保存）：

1. 将本文件夹上传到你的 GitHub 仓库（或直接上传压缩包到支持容器/Node 的平台）。
2. 打开 [Zeabur](https://zeabur.com) 或 [Render](https://render.com)（选 New Web Service），绑定你的仓库：
   - **Start Command**：`node server.js`
   - **Build Command**：留空（零依赖，无需 `npm install`）
   - （可选）挂载一个持久化磁盘到 `/app/data` 并设置环境变量 `DATA_DIR=/app/data`，重启也不会丢数据。
3. 几十秒部署完成后，平台会分配一个公网 `https://xxx.zeabur.app` 链接！
4. 打开该链接，点击右上角 **「🔗 分享」**，可自定义专属树名（如 `小明的奶蛙圣诞树`）并一键复制邀请语发给微信/QQ 朋友，所有人写下的寄语与照片会自动实时同步！

---

### 方案二：永久免费 + 国内访问极快（静态托管 + 免费 Supabase 云端数据库）
如果你不想管服务器，希望把网页直接拖到 **Cloudflare Pages / 腾讯云 EdgeOne Pages / Netlify / GitHub Pages** 永久免费托管：

1. 前往 [Supabase](https://supabase.com) 免费注册并创建一个新项目（New Project）。
2. 在 Supabase 左侧菜单打开 **SQL Editor**，把本项目的 [`supabase-schema.sql`](./supabase-schema.sql) 全部复制进去，点 **Run** 建好 `wishes` 数据表。
3. 在 Supabase 左侧 **Project Settings → API** 中复制两项：
   - **Project URL**（如 `https://xxxxxx.supabase.co`）
   - **anon public** key
4. 打开本项目的 [`js/cloud-config.js`](./js/cloud-config.js)，把这两项填进 `supabase.url` 和 `supabase.anonKey` 中保存。
5. 把整个项目文件夹（或打包好的 `dist/milk-frog-christmas-tree.zip`）直接拖到 **Cloudflare Pages / EdgeOne Pages / Netlify Drop** 即可秒级拿到永久免费 HTTPS 公网分享链接！

Supabase 模式下，访客可在原浏览器撤下自己的寄语。更新已有站点时，先部署新版前端，再到 SQL Editor 运行整份 `supabase-schema.sql`。首次运行会显示 `tree_admin_key`，请私下保存。重复执行会保留寄语和已有口令。

---

## 💻 本地预览与体验
- **Windows 一键启动**：直接双击 [`start-local.bat`](./start-local.bat)（已装 Node.js 时自动开启全栈多人模式；未装 Node.js 时自动使用 Windows 内置 PowerShell 启动本地预览并打开浏览器）。
- **直接打开**：也可直接双击 [`index.html`](./index.html) 体验（自动降级为本机浏览器 `IndexedDB` 离线持久化模式）。

---

## ✨ 功能速览
- **360° 3D 旋转与视角切换**：拖拽自由旋转、滚轮/双指缩放、一键切换 `全景 / 仰望 / 微距` 与左侧 4 套星夜灯光主题。
- **66+ 只百变 3D 奶蛙**：6 种动作（经典垂手、实时挥手招手、双手摸大肚皮、双手高举欢呼、歪头托腮、胸前合手许愿）× 5 种神态（一字呆萌嘴、弯弯月牙笑眼、单眼 Wink、好奇小圆嘴、微笑），支持 `+ 奶蛙` 加挂与 `🎪 围坐聚会`。
- **迷你 3D 蜡封信封与照片上传**：写寄语、选 5 种信封色与 5 种火漆印、上传照片自动压缩，带照片的信封会在右上角微露迷你拍立得相片角，悬停预览、点击拆信看大图与星光点赞。
- **个性化分享与纪念明信片**：右上角「🔗 分享」支持自定义圣诞树标题链接与一键复制邀请文案；「📸 合影留念」可一键导出当前角度的 3D 圣诞树高清 PNG 明信片。
- **树主管理口令**　在「💌 信箱」底部点击 `🔑 树主管理`（或连点左上角奶蛙头像 3 下），输入口令后可撤下其他人写的寄语。Supabase 模式使用 SQL Editor 生成的 `tree_admin_key`。使用内置 Node 服务存储时，在 Render / Zeabur 的环境变量中设置 `ADMIN_KEY`。
