-- 관리자 테이블 잠금: RLS + 관리자 세션 토큰 검증.
-- 앱은 /admin/db 프록시(또는 서버 클라이언트)가 x-admin-token 헤더로 세션 토큰을 전달하고,
-- 정책은 admin_verify_session() 으로 그 토큰을 DB 에서 검증한다. 앱 코드 배포 후 적용할 것.

create or replace function admin_token_ok() returns boolean
language sql stable security definer set search_path = public as $$
  select admin_verify_session(
    nullif(current_setting('request.headers', true), '')::json ->> 'x-admin-token'
  ) is not null
$$;
revoke execute on function admin_token_ok() from public;
grant execute on function admin_token_ok() to anon, authenticated;

alter table admin_contacts  enable row level security;
alter table admin_deals     enable row level security;
alter table admin_documents enable row level security;
alter table admin_inventory enable row level security;

drop policy if exists admin_inventory_all on admin_inventory;

do $$
declare t text;
begin
  foreach t in array array['admin_contacts','admin_deals','admin_documents','admin_inventory','products','quotes'] loop
    execute format('drop policy if exists admin_token_all on %I', t);
    execute format('create policy admin_token_all on %I for all to anon, authenticated using ((select admin_token_ok())) with check ((select admin_token_ok()))', t);
  end loop;
end $$;

-- 제품 이미지 버킷: 읽기는 공개 유지, 쓰기/수정/삭제는 관리자 토큰만
drop policy if exists "admin upload product images" on storage.objects;
drop policy if exists "admin update product images" on storage.objects;
drop policy if exists "admin delete product images" on storage.objects;
create policy "admin token insert product images" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'product-images' and (select admin_token_ok()));
create policy "admin token update product images" on storage.objects for update to anon, authenticated
  using (bucket_id = 'product-images' and (select admin_token_ok()))
  with check (bucket_id = 'product-images' and (select admin_token_ok()));
create policy "admin token delete product images" on storage.objects for delete to anon, authenticated
  using (bucket_id = 'product-images' and (select admin_token_ok()));

-- 불필요한 권한 회수 (TRUNCATE 는 RLS 를 우회한다)
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
