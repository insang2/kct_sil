import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import {
  verifySession, listAdminUsers,
  createAdminUser, deleteAdminUser, changeAdminPassword,
  ADMIN_COOKIE,
} from '@/lib/admin-auth'

export async function POST(req: NextRequest) {
  // Verify request comes from a valid admin session (cookie must match posted token)
  const cookieStore = await cookies()
  const cookieToken = cookieStore.get(ADMIN_COOKIE)?.value

  let body: any
  try { body = await req.json() } catch { return NextResponse.json({ ok: false, error: '잘못된 요청' }, { status: 400 }) }
  const { fn, token: _ignored, ...args } = body ?? {}
  const token = cookieToken

  if (!token) {
    return NextResponse.json({ ok: false, error: '인증 오류' }, { status: 401 })
  }

  // CSRF 방어(sameSite=strict 쿠키에 더해 Origin 검증)
  const origin = req.headers.get('origin')
  if (!origin || new URL(origin).host !== req.headers.get('host')) {
    return NextResponse.json({ ok: false, error: '잘못된 요청' }, { status: 403 })
  }

  for (const k of ['username', 'password', 'targetUsername', 'newPassword']) {
    if (k in args && (typeof args[k] !== 'string' || args[k].length > 200)) {
      return NextResponse.json({ ok: false, error: '잘못된 요청' }, { status: 400 })
    }
  }
  if (typeof args.password === 'string' && args.password.length < 10 || typeof args.newPassword === 'string' && args.newPassword.length < 10) {
    return NextResponse.json({ ok: false, error: '비밀번호는 10자 이상이어야 합니다.' })
  }

  const currentUsername = await verifySession(token)
  if (!currentUsername) {
    return NextResponse.json({ ok: false, error: '세션 만료' }, { status: 401 })
  }

  try {
    if (fn === 'create') {
      const ok = await createAdminUser(token, args.username, args.password)
      if (!ok) return NextResponse.json({ ok: false, error: '이미 존재하는 아이디입니다.' })
      const users = await listAdminUsers(token)
      return NextResponse.json({ ok: true, users })
    }

    if (fn === 'delete') {
      if (args.targetUsername === currentUsername) {
        return NextResponse.json({ ok: false, error: '본인 계정은 삭제할 수 없습니다.' })
      }
      const ok = await deleteAdminUser(token, args.targetUsername)
      if (!ok) return NextResponse.json({ ok: false, error: '삭제 실패' })
      const users = await listAdminUsers(token)
      return NextResponse.json({ ok: true, users })
    }

    if (fn === 'changePw') {
      const ok = await changeAdminPassword(token, args.targetUsername, args.newPassword)
      if (!ok) return NextResponse.json({ ok: false, error: '비밀번호 변경 실패' })
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ ok: false, error: '잘못된 요청' }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: '서버 오류' }, { status: 500 })
  }
}
