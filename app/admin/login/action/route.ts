import { NextRequest, NextResponse } from 'next/server'
import { verifyCredentials, ADMIN_COOKIE } from '@/lib/admin-auth'

export async function POST(req: NextRequest) {
  let body: any
  try { body = await req.json() } catch { return NextResponse.json({ ok: false }, { status: 400 }) }
  const { username, password } = body ?? {}
  if (typeof username !== 'string' || typeof password !== 'string' || !username || username.length > 100 || password.length > 200) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const token = await verifyCredentials(username, password)

  if (!token) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24,
  })
  return res
}
