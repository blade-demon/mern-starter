# MERN

使用 MongoDB、Express、React、Node.js 的全栈项目。服务端要求 Node.js 22 或更高版本，客户端用 Vite 和 TypeScript 构建。

## 本地运行

```bash
cp .env.example .env
npm install
npm run dev
```

`npm install` 会同时安装服务端和 `client/` 的依赖。服务端从 `.env` 读取端口、MongoDB、Cookie、GitHub、Google 和 Stripe 配置（支付基于服务端创建的 Stripe Checkout Session，前端无需配置任何 Stripe 密钥）。

`.env.example` 里仅保留变量名，不要把密钥写回源码；仓库历史提交中曾出现过的旧密钥（MongoDB、GitHub、Google、Stripe、Cookie）请务必在对应平台轮换作废。

如果本机 5000 端口被占用，可以在 `.env` 中修改 `PORT`，或直接通过环境变量指定（Vite 开发代理会自动同步）：

```bash
PORT=5001 npm run dev
```

## 测试与生产构建

```bash
npm test
npm run build --prefix client
NODE_ENV=production npm start
```

`npm start` 启动 Express；`NODE_ENV=production` 时，服务端托管 `client/build` 里的前端产物。

## CI

推送到 GitHub 后，Actions 用 Node.js 22 安装依赖、运行服务端测试套件，并执行客户端类型检查与生产构建。工作流在 `.github/workflows/ci.yml`。
