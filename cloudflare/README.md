# 部署到 Cloudflare（freechat.truthailabs.com）

线上：<https://freechat.truthailabs.com>。静态页面由 Worker 的 `ASSETS` 直接发；
接口走两条路，都到源站 `:1920`：

```
浏览器 ──https──> freechat.truthailabs.com   (Worker + ASSETS：dist/)
   │
   ├─ 直连（默认）：https://fcapi.ruixiuzhang.com:1920/freechat/*
   │     · 域名直接解析到源站，国内最快；境外连不上
   │
   └─ 回退：https://freechat.truthailabs.com/freechat/*  (Worker 转发)
         · 页面里的 fetch 在直连发生网络错误（TypeError）后改走这里，10 分钟内一直走
         · Worker 在 OriginPool（Durable Object，美西）里保持到源站的 TLS 长连接
         · 源站 IP 和共享密钥是 secret，不写进代码

API（带 fc-… key）：
   https://freechat.truthailabs.com/v1/*  →  /freechat/api/v1/*
```

两条路都在源站完成 CORS、服务端 API key、人机校验令牌（绑定访客 IP）和
每访客并发 1 的限制；Worker 不持有 key。

## 为什么回退要补 Origin

源站的 `/freechat` 入口只服务白名单里的 `Origin`（现在：
`https://freechat.truthailabs.com`、`https://ruixiuzhang.com`、
`https://www.ruixiuzhang.com`、`https://cerynitius.github.io`），别的 Origin 回
`403 origin_not_allowed`（正文是 `this endpoint only serves the Free Chat page`）。

**Safari / WKWebView 的同源 POST 不带 `Origin` 头**（Chrome 会带）。回退请求是
同源的，于是 iPhone 和微信里请求到源站时没有 Origin，被 403 挡住 —— 表现就是
发消息立刻报「代理不转发这个路径」。所以 `relay.js` 转发 `/freechat/*` 时，
缺 Origin（或 Origin 是 `null` / `http://`）就补一个白名单里的
`https://freechat.truthailabs.com`；同源请求本来也用不上 CORS。

自检（不带 Origin 的 POST 应该拿到 401 + `token_required`，不是 403）：

```bash
curl -s -o /dev/null -w '%{http_code}\n' \
  -X POST https://freechat.truthailabs.com/freechat/v1/chat/completions \
  -H 'Content-Type: application/json' -d '{}'
# 401 = 正常；403 origin_not_allowed = 回退这条路的 Origin 又丢了
```

换域名/换站点时，要在 GPU 服务器上改两处（都带 `ruixiuzhang.com`，一搜就找到）：

1. **nginx** 的 CORS 白名单（`map $http_origin ...` + 预检 204 那段）——
   预检是 nginx 直接答的，不在应用里；
2. **代理进程**的环境变量 `ALLOWED_ORIGINS`（逗号分隔，`systemd` 单元或 `env` 里）。

改完：

```bash
sudo nginx -t && sudo nginx -s reload
sudo systemctl restart free-chat-proxy   # 单元名按实际改
```

## 发布

```bash
npm ci
npm run typecheck
npm run build
npx wrangler deploy --config cloudflare/wrangler.toml
```

需要一个有 **Workers Scripts:Edit + DNS:Edit** 权限的 API token
（`CLOUDFLARE_API_TOKEN`，账号 ID 用 `CLOUDFLARE_ACCOUNT_ID`）。token 不要进仓库。

两个 secret 部署前配好（deploy 不会覆盖它们）：

```bash
npx wrangler secret put ORIGIN_IP     --config cloudflare/wrangler.toml
npx wrangler secret put RELAY_SECRET  --config cloudflare/wrangler.toml
```

`DEPLOY_ID` 每次发布换一个：`OriginPool` 的实例名里带着它，换新实例等于丢掉
旧实例里可能还跑着的旧代码（部署不会重启已经在跑的 Durable Object）。

`custom_domain = true` 会自己建 `freechat.truthailabs.com` 的 DNS 记录和证书；
`workers_dev = true` 另外开一个 `freechat.<账号>.workers.dev` 方便自测。

## 文件

| 文件 | 作用 |
|---|---|
| `worker.js` | Worker 入口：http→https、`/v1/*` 和 `/freechat/*` 交给 OriginPool、发 `dist/`、往 HTML 注入回退脚本和 `/fc-apikey.js` |
| `relay.js` | 到源站的手写 HTTP/1.1 转发（TLS socket + 连接池）；Origin 缺失时补白名单值 |
| `apikey-ui.txt` | 注入到设置弹窗的「API Key」分页（申请 / 吊销 / 复制） |
| `wrangler.toml` | 项目名、静态资源、Durable Object、自定义域 |
