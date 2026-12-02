// 봇·과다 요청 차단. 검색엔진 봇은 통과시키고, 스크래퍼·헤드리스·단순 HTTP 클라이언트는 막는다.
// shortcut: 한도는 Cloudflare 데이터센터 단위(전역 합산 아님), 디도스급 공격은 Cloudflare 대시보드 WAF/Rate Limiting 규칙이 1차 방어. 정확한 전역 한도가 필요하면 Durable Object 로 교체.

const GOOD_BOT = /(googlebot|google-inspectiontool|bingbot|msnbot|yeti|naverbot|daum|duckduckbot|applebot|facebookexternalhit|twitterbot|linkedinbot|slackbot|kakaotalk-scrap)/i
const BAD_UA = /(curl|wget|python|aiohttp|httpx|scrapy|go-http-client|java\/|okhttp|libwww|node-fetch|axios|undici|got\/|headless|phantomjs|selenium|puppeteer|playwright|httrack|mj12bot|ahrefsbot|semrushbot|dotbot|petalbot|bytespider|dataforseo|blexbot|zoominfo|scrapingbot|crawler|spider|scraper)/i

interface Limiter { limit(o: { key: string }): Promise<{ success: boolean }> }

async function limiter(name: 'RL_PAGE' | 'RL_API'): Promise<Limiter | undefined> {
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare')
    return (getCloudflareContext().env as unknown as Record<string, Limiter | undefined>)[name]
  } catch { return undefined } // 로컬 개발 등 바인딩이 없으면 통과(fail-open)
}

/** 차단해야 하면 Response, 통과면 null */
export async function guard(req: Request, pathname: string): Promise<Response | null> {
  const ua = req.headers.get('user-agent') ?? ''
  const claimedGood = GOOD_BOT.test(ua)
  if (!claimedGood && (ua.length < 10 || BAD_UA.test(ua))) {
    return new Response('Forbidden', { status: 403, headers: { 'Cache-Control': 'no-store' } })
  }
  const ip = req.headers.get('cf-connecting-ip')
  if (!ip) return null
  const isApi = pathname.startsWith('/api') || pathname.startsWith('/admin/login/action')
  const rl = await limiter(isApi ? 'RL_API' : 'RL_PAGE')
  if (rl && !(await rl.limit({ key: ip })).success) {
    return new Response('Too Many Requests', { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } })
  }
  return null
}
