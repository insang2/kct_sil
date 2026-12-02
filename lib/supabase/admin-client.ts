import { createClient } from '@supabase/supabase-js'

/** 브라우저용 관리자 DB 클라이언트: 같은 출처 프록시(/admin/db)를 거쳐 Supabase 에 접근한다(토큰은 httpOnly 쿠키라 JS 에 노출되지 않음). */
export function createAdminDb() {
  return createClient(`${window.location.origin}/admin/db`, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
