/**
 * Cloudflare 部署入口（Workers + 静态资源）。
 *
 * 一个 Worker 干两件事：
 *   1. 把 dist/ 里的 SPA 原样发出去（binding: ASSETS）
 *   2. 把 /api/* 反代到源站的 Free Chat 入口
 *
 * 为什么不是「浏览器直接打源站」：
 *   源站的 /freechat 入口只认 Origin: https://ruixiuzhang.com，别的 Origin
 *   （包括 https://freechat.truthailabs.com）一律 403 origin_not_allowed。
 *   浏览器不能改自己的 Origin，所以必须在中间有一层能改 Origin 的服务端 —— 就是这里。
 *
 * 为什么不是「Worker 直接 fetch 裸 IP」：
 *   Workers 的 edge 不连裸 IP（1003），而且源站的证书只有 IP SAN。
 *   所以 Worker 打的是本域的 fc-origin.truthailabs.com —— 一条橙色云朵的 A 记录
 *   指到 182.92.245.176，加一条 Origin Rule 把目标端口改成 1920。
 *   Cloudflare 到源站这一段走的是「SSL/TLS = Full（不校验证书）」，
 *   于是 IP-SAN 的自签/短周期证书也没问题。
 *
 * 上游那个入口自带两道闸（工作量证明令牌 + 固定参数改写），所以这里从不
 * 注入 API key：key 留在源站 nginx 后面，profile 也不会被客户端改掉。
 * /tools/challenge、/tools/token、/v1/*、/tools/* 全部原样透传。
 */

/** 源站 Free Chat 入口（本域的一条 A 记录 + Origin Rule，见 wrangler.toml 的注释）。 */
const UPSTREAM = 'https://fc-origin.truthailabs.com'
const UPSTREAM_PREFIX = '/freechat'

/** 源站入口只服务这个 Origin —— 服务端可以撒谎，浏览器不行。 */
const UPSTREAM_ORIGIN = 'https://ruixiuzhang.com'

/** 页面里的 VITE_PROXY_URL 就是这个前缀。 */
const API_PREFIX = '/api'

/** 逐跳头：只对当前这一跳有意义，转出去只会让下游出错。 */
const HOP_BY_HOP = ['connection', 'keep-alive', 'transfer-encoding', 'te', 'trailer', 'upgrade', 'host']

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || ''
  const headers = new Headers({
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, X-Requested-With, X-FC-Token',
    'Access-Control-Expose-Headers': 'Content-Type, Retry-After',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  })
  // 正常情况页面和 /api 同源，用不上 CORS；留着是为了别的站点想接这个入口时能排查
  if (origin) headers.set('Access-Control-Allow-Origin', origin)
  else headers.set('Access-Control-Allow-Origin', '*')
  return headers
}

async function proxy(request, url) {
  // 预检自己答：源站那一侧的 nginx 鉴权层会把 OPTIONS 用 401 挡掉
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(request) })
  }

  const path = url.pathname.slice(API_PREFIX.length) || '/'
  const target = UPSTREAM + UPSTREAM_PREFIX + path + url.search

  const headers = new Headers(request.headers)
  for (const name of HOP_BY_HOP) headers.delete(name)
  // 请求体解码/编码由 edge 决定，别让客户端的协商头透过去
  headers.delete('accept-encoding')
  headers.set('origin', UPSTREAM_ORIGIN)
  headers.set('referer', UPSTREAM_ORIGIN + '/freechat/')

  const init = { method: request.method, headers, redirect: 'manual' }
  if (request.method !== 'GET' && request.method !== 'HEAD' && request.body) {
    init.body = request.body
    init.duplex = 'half'
  }

  let upstream
  try {
    upstream = await fetch(target, init)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return new Response(JSON.stringify({ error: { type: 'proxy_error', message } }, null, 2), {
      status: 502,
      headers: new Headers({ 'Content-Type': 'application/json; charset=utf-8', ...Object.fromEntries(corsHeaders(request)) }),
    })
  }

  const out = new Headers(upstream.headers)
  // 源站回的是它自己的 CORS 结论（只认 ruixiuzhang.com），这里换成我们的
  out.delete('access-control-allow-origin')
  out.delete('access-control-allow-headers')
  out.delete('access-control-allow-methods')
  out.delete('access-control-expose-headers')
  out.delete('access-control-max-age')
  out.delete('access-control-allow-credentials')
  // edge 已经解过压缩，长度和编码都得重算
  out.delete('content-encoding')
  out.delete('content-length')
  for (const [name, value] of corsHeaders(request)) out.set(name, value)

  // ★ 逐块回传 —— 上游是 SSE，攒成整段再吐就没有流式了
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: out })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (url.pathname === API_PREFIX || url.pathname.startsWith(API_PREFIX + '/')) {
      return proxy(request, url)
    }

    const response = await env.ASSETS.fetch(request)
    // 没有前端路由，但保底：任何没命中静态文件的页面请求都给 index.html
    if (response.status === 404 && (request.headers.get('Accept') || '').includes('text/html')) {
      return env.ASSETS.fetch(new Request(new URL('/index.html', url), request))
    }
    return response
  },
}
