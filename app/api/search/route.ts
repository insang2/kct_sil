import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_COOKIE, verifySession } from '@/lib/admin-auth'

export async function GET(req: NextRequest) {
  // 관리자 전용 검색: 세션 없으면 거부
  const token = (await cookies()).get(ADMIN_COOKIE)?.value
  if (!token || !(await verifySession(token))) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  // PostgREST or() 필터 구문 주입 방지: 구분자·와일드카드 문자 제거
  const q = (req.nextUrl.searchParams.get('q') ?? '').replace(/[,()%*\\:"']/g, ' ').trim().slice(0, 60)
  if (q.length < 2) return NextResponse.json({ products: [], contacts: [], docs: [], deals: [] })

  const supabase = await createClient()
  const like = `%${q}%`

  const [products, contacts, docs, deals] = await Promise.all([
    supabase.from('products').select('id,brand,sku,name_ko').or(`name_ko.ilike.${like},sku.ilike.${like},brand.ilike.${like}`).limit(5),
    supabase.from('admin_contacts').select('id,company_name,contact_person').or(`company_name.ilike.${like},contact_person.ilike.${like}`).limit(5),
    supabase.from('admin_documents').select('id,doc_type,doc_number,title').or(`title.ilike.${like},doc_number.ilike.${like}`).limit(5),
    supabase.from('admin_deals').select('id,title,stage').ilike('title', like).limit(5),
  ])

  return NextResponse.json({
    products: products.data ?? [],
    contacts: contacts.data ?? [],
    docs: docs.data ?? [],
    deals: deals.data ?? [],
  })
}
