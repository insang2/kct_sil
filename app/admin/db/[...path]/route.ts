import { NextRequest } from 'next/server'
import { ADMIN_COOKIE, verifySession } from '@/lib/admin-auth'

// 관리자 화면 → Supabase(REST/Storage) 프록시. 관리자 세션 쿠키를 검증하고 토큰을 x-admin-token 으로 붙여 전달한다.
const PASS_REQ = ['content-type', 'accept', 'prefer', 'range', 'accept-profile', 'content-profile', 'x-upsert', 'cache-control', 'content-length']
const PASS_RES = ['content-type', 'content-range', 'content-length', 'etag', 'content-location']

async function handle(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const deny = (s: number) => new Response(JSON.stringify({ message: 'unauthorized' }), { status: s, headers: { 'content-type': 'application/json' } })
  const token = req.cookies.get(ADMIN_COOKIE)?.value
  if (!token || !(await verifySession(token))) return deny(401)
  if (!['GET', 'HEAD'].includes(req.method)) {
    const o = req.headers.get('origin')
    if (!o || new URL(o).host !== req.headers.get('host')) return deny(403)
  }

  const { path } = await params
  const [svc, ver] = path
  if (!['rest', 'storage'].includes(svc) || ver !== 'v1' || path.some((s) => s === '..' || s === '.')) return deny(404)

  const url = new URL(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/${path.join('/')}`)
  url.search = req.nextUrl.search
  const headers = new Headers()
  PASS_REQ.forEach((h) => { const v = req.headers.get(h); if (v) headers.set(h, v) })
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  headers.set('apikey', anon)
  headers.set('authorization', `Bearer ${anon}`) // 사용자 세션이 있어도 항상 anon 역할로 전달
  headers.set('x-admin-token', token)

  const hasBody = !['GET', 'HEAD'].includes(req.method)
  const up = await fetch(url, { method: req.method, headers, body: hasBody ? req.body : undefined, ...(hasBody ? { duplex: 'half' } : {}) } as RequestInit)
  const out = new Headers({ 'cache-control': 'private, no-store' })
  PASS_RES.forEach((h) => { const v = up.headers.get(h); if (v) out.set(h, v) })
  return new Response(up.body, { status: up.status, headers: out })
}

export const GET = handle, POST = handle, PATCH = handle, PUT = handle, DELETE = handle, HEAD = handle
