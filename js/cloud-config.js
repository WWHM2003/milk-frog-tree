/**
 * 奶蛙圣诞树 · 站点个性化与多人云同步配置
 * ------------------------------------------------------------
 * 【方式一：全栈部署（最省心，推荐 Zeabur / Render / 自有服务器）】
 *   直接部署本项目（运行 node server.js），下面的 supabase 保持留空即可，
 *   页面会自动检测并连接内置的 /api/wishes 多人同步接口！
 *
 * 【方式二：纯静态托管 + 免费 Supabase 云端数据库】
 *   如果你想把本文件夹直接拖到 Cloudflare Pages / EdgeOne Pages / Netlify / GitHub Pages，
 *   只需去 https://supabase.com 免费创建一个项目，在 SQL Editor 运行本项目里的
 *   supabase-schema.sql，再把 Project URL 和 anon public key 填到下方即可实现全网多人互写！
 */
(function (global) {
  global.FROG_TREE_CONFIG = {
    // 网页默认标题（也可以通过网址参数 ?title=小明的奶蛙圣诞树 动态定制）
    siteTitle: '奶蛙圣诞树',

    // 分享弹窗里的默认邀请语
    shareInviteText: '🎄 我种了一棵会 360° 旋转的 3D 奶蛙圣诞树！点链接进来给我写一封冬日祝福、挂张照片吧 🐸💌',

    // 本地/纯静态模式下的默认树主管理口令（若部署在 Render/Zeabur 全栈版，强烈建议在平台环境变量中设置 ADMIN_KEY 覆盖！）
    adminKey: 'frog2026',

    // 方式一：自定义后端接口基地址（同源部署保持 '' 即可，无需修改）
    apiBaseUrl: '',

    // 方式二：Supabase 云端多人共享配置（不使用则保持为空字符串）
    supabase: {
      url: '',      // 例如：'https://xxxxxxxx.supabase.co'
      anonKey: ''   // 例如：'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
    },

    // 多人在线模式下，自动静默拉取朋友新寄语的时间间隔（毫秒，默认 15 秒）
    pollIntervalMs: 15000
  };
})(window);
supabase: { url: 'https://cgwmfdjbwzpsavddwrep.supabase.co', anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnd21mZGpid3pwc2F2ZGR3cmVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMjkyMjIsImV4cCI6MjExMjgwNTIyMn0.Fc1x54JeikGdSuEgO8TFqzwMrywXOtCYPAMps18Z3K0' }
