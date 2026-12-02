import { createClient as sbClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE } from '@/lib/admin-auth'

/** 서버 전용 관리자 DB 클라이언트: anon 키 + 관리자 세션 토큰 헤더. DB(RLS)가 admin_verify_session 으로 토큰을 검증한다. */
export async function createClient() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value ?? ''
  return sbClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { 'x-admin-token': token } },
  })
}
