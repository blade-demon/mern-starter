# Client

Vite + React + TypeScript 前端。开发服务器默认在 `http://localhost:3000`，并把 `/api` 和 `/auth` 代理到服务端。

在仓库根目录执行 `npm run dev` 会同时启动服务端和这里的开发服务器。只启动前端：

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
```

类型检查包含在 `build` 里。产物输出到 `build/`，由服务端在生产环境托管。
