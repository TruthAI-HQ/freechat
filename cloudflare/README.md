# 部署到 Cloudflare（freechat.truthailabs.com）

线上：<https://freechat.truthailabs.com> —— 静态页面挂在 Cloudflare，接口仍然由源站的
`/freechat` 入口提供，**浏览器直连**（不经 Cloudflare 转一次）。

```
浏览器 ──https──> freechat.truthailabs.com   (Worker + ASSETS：dist/)
   └────https───> 182.92.245.176:1920/freechat/*   (源站 nginx → proxy/)
                  · CORS 白名单里有本站
                  · 服务端注入 API key
                  · 人机校验令牌（绑定访客 IP）
                  · 每个访客 IP 同时 1 个生成
```

## 为什么接口不放在 Cloudflare 上

试过了，不是没试：

| 做法 | 结果 |
|---|---|
| Worker 直接 `fetch('https://182.92.245.176:1920/...')` | 边缘回 `1003`：Cloudflare 不连 IP 地址 |
| 用一个指向该 IP 的域名给 Worker fetch | `526`：源站证书只有 IP SAN，对不上主机名 |
| 本域一条橙云 A 记录指到源站 + Origin Rule 把目标端口改成 1920 + SSL/TLS = Full | 普通 http 请求能拿到源站 nginx 的 `400 plain HTTP request was sent to HTTPS port`（说明 TCP 和端口改写都通），但 https 一律 `525` —— 源站那台 nginx 拒绝 Cloudflare 边缘的 ClientHello。同一时刻在本机用 OpenSSL 同端口、同 SNI 握手是通的，所以不是源站挂了，是两边 TLS 指纹对不上 |
| `wrangler` 把上面那套留成线上方案 | 已回滚（A 记录、Origin Rule、`origin_max_http_version` 都恢复原样） |

就算 TLS 通了也不该这么用：源站按**访客 IP** 发令牌、按**访客 IP** 限并发 1。
所有访客挤在 Cloudflare 的出口 IP 上，令牌会互相串，并发生效变成全局串行。

## 前提：源站白名单

源站的 `/freechat` 入口只服务白名单里的 `Origin`（现在：
`https://freechat.truthailabs.com`、`https://ruixiuzhang.com`、
`https://www.ruixiuzhang.com`、`https://cerynitius.github.io`），别的 Origin 回
`403 origin_not_allowed`。

自检（把域名换成你的）：

```bash
curl -s -o /dev/null -w '%{http_code}\n' \
  -X POST https://182.92.245.176:1920/freechat/v1/chat/completions \
  -H 'Origin: https://freechat.truthailabs.com' \
  -H 'Content-Type: application/json' -d '{}'
# 401 + token_required  = 白名单没问题（缺人机校验令牌，正常）
# 403 + origin_not_allowed = 源站还没放行这个 Origin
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
npm run build     # 默认 PROXY_URL 就是 https://182.92.245.176:1920/freechat
npx wrangler deploy --config cloudflare/wrangler.toml
```

需要一个有 **Workers Scripts:Edit + DNS:Edit** 权限的 API token
（`CLOUDFLARE_API_TOKEN`，账号 ID 用 `CLOUDFLARE_ACCOUNT_ID`）。token 不要进仓库。

`cloudflare/wrangler.toml` 里的 `custom_domain = true` 会自己建
`freechat.truthailabs.com` 的 DNS 记录和证书；`workers_dev = true` 另外开一个
`freechat.<账号>.workers.dev` 方便自测。

## 换接口地址

`src/config.ts` 里的 `PUBLIC_PROXY_URL` 是**构建期默认值**，线上站点用它。
临时换一个不用改代码：构建时给 `VITE_PROXY_URL=...`（GitHub Actions 的 Pages
发布就是这么做的）。

## 文件

| 文件 | 作用 |
|---|---|
| `worker.mjs` | Workers Static Assets 的入口：发 `dist/`，没命中就给 `index.html` |
| `wrangler.toml` | 项目名、静态资源目录、自定义域 |
