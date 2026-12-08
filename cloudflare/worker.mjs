/**
 * Cloudflare 部署入口（Workers Static Assets）。
 *
 * 这里只发静态文件 —— 不要指望它能顺手把接口也代理了，实测过两次都不行：
 *
 *   1. Worker 直接 fetch 源站裸 IP（https://182.92.245.176:1920）→ 边缘回 1003，
 *      Cloudflare 不连 IP 地址；换成指向同一个 IP 的域名 → 526，源站证书只有
 *      IP SAN，对不上主机名。
 *   2. 让边缘帮忙转（本域一条橙云 A 记录指到源站 + Origin Rule 把目标端口改成
 *      1920，SSL/TLS = Full）→ TCP 能连上（http 请求能拿到源站 nginx 的
 *      "plain HTTP request was sent to HTTPS port"），但 TLS 握手一律 525：
 *      源站那台 nginx 会把 Cloudflare 边缘的 ClientHello 拒掉（本机用 OpenSSL
 *      同样的 SNI/端口握手是通的，说明不是源站挂 —— 是两边 TLS 指纹对不上）。
 *
 * 还有一层原因：源站的 /freechat 入口按「访客 IP」发人机校验令牌、并且每个 IP
 * 同时只许一个生成。所有访客挤在 Cloudflare 的出口 IP 上，令牌会互相串、并发生效
 * 变成全局串行 —— 就算 TLS 通了，体验也是坏的。
 *
 * 所以正确的接法是把接口地址指到源站入口本身（浏览器直连，见 README
 * 「部署到 Cloudflare」），源站那边把本站的 Origin 加进白名单即可。
 */

export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request)
    // 这个前端没有路由，但保底：没命中静态文件的页面请求都给 index.html
    if (response.status === 404 && (request.headers.get('Accept') || '').includes('text/html')) {
      return env.ASSETS.fetch(new Request(new URL('/index.html', request.url), request))
    }
    return response
  },
}
