-- 보안 강화 (검토 후 적용). 관리자 화면이 깨지지 않는 항목만 포함한다.
-- ※ admin_contacts / admin_deals / admin_documents / admin_inventory 의 RLS 활성화는
--    관리자 화면이 anon 키로 직접 접근하는 구조라 앱 개편과 함께 해야 한다(별도 작업).

-- 1. 인증 관련 테이블은 API 로 직접 접근 불가 (RPC 만 사용)
revoke all on admin_users, admin_sessions from anon, authenticated;

-- 2. 관리자 로그인 무차별 대입 방지: 계정별 15분 5회 실패 시 잠금
create table if not exists admin_login_attempts (
  id bigserial primary key,
  username text not null,
  at timestamptz not null default now()
);
create index if not exists admin_login_attempts_user_at on admin_login_attempts (username, at desc);
alter table admin_login_attempts enable row level security;
revoke all on admin_login_attempts from anon, authenticated;

create or replace function admin_login(p_username text, p_password text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare v_hash text; v_token text;
begin
  if p_username is null or length(p_username) > 100 or p_password is null or length(p_password) > 200 then return null; end if;
  delete from admin_login_attempts where at < now() - interval '1 day';
  if (select count(*) from admin_login_attempts where username = p_username and at > now() - interval '15 minutes') >= 5 then
    return null;
  end if;
  select password_hash into v_hash from admin_users where username = p_username;
  if v_hash is null or crypt(p_password, v_hash) <> v_hash then
    insert into admin_login_attempts (username) values (p_username);
    return null;
  end if;
  delete from admin_login_attempts where username = p_username;
  delete from admin_sessions where expires_at < now();
  v_token := encode(gen_random_bytes(32), 'hex');
  insert into admin_sessions (token, username, expires_at) values (v_token, p_username, now() + interval '1 day');
  return v_token;
end $$;

-- 3. search_path 고정
alter function admin_change_password(text, text, text) set search_path = public, extensions;
alter function profiles_guard_protected_columns() set search_path = public;
alter function update_inventory_updated_at() set search_path = public;

-- 4. 제품 이미지 버킷: 익명 쓰기/삭제 차단. 주의: 현재 관리자 화면 이미지 업로드가 anon 으로 동작하므로 적용 시 업로드가 막힌다(서버 경유로 개편 필요).
drop policy if exists "admin upload product images" on storage.objects;
drop policy if exists "admin update product images" on storage.objects;
drop policy if exists "admin delete product images" on storage.objects;
