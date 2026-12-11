# 日常纪 · H5

习惯打卡 + 情绪记录工具，依据《产品设计文档 V2.0》与飞书原型实现。Vue 3 + Vite + TypeScript + Pinia，数据存于浏览器 localStorage。

## 本地开发

```bash
npm install
npm run dev
```

浏览器打开终端输出的地址（默认 http://localhost:5173）。

## 构建

```bash
npm run build
```

产物在 `dist/`，可直接部署到任意静态托管（GitHub Pages、Vercel、Netlify 等）。

## 部署到 GitHub Pages

本项目已配置 GitHub Actions（`.github/workflows/deploy.yml`），推送即自动构建部署：

1. 在 GitHub 新建仓库（例如 `daily-ji`）。
2. 将本目录内容推送到仓库的 `main` 或 `master` 分支：
   ```bash
   cd h5
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/<你的用户名>/daily-ji.git
   git push -u origin main
   ```
3. 进入仓库 **Settings → Pages**，Build and deployment → Source 选择 **GitHub Actions**。
4. 等待 Actions 运行完成，访问 `https://<你的用户名>.github.io/daily-ji/`。

> 路由使用 hash 模式（`/today` → `#/today`），无需服务端 rewrite，刷新页面不会 404。

## 数据与功能说明

- 首次打开为**空数据**，需自行添加习惯。
- 想快速看效果：在「我的 → 数据备份 → 载入演示数据」可一键加载演示数据（5 个习惯、46 天打卡、37 天心情记录）。
- 在「我的 → 数据备份 → 清空所有数据」可随时清除。
- 登录与云端同步为前端模拟，不连接真实后端；所有数据仅存本机浏览器。
- 深色模式在「我的 → 通用设置」切换。
