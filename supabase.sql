create table if not exists public.canva_links (
  id bigint generated always as identity primary key,
  url text not null unique,
  used boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.claims (
  id bigint generated always as identity primary key,
  canva_link_id bigint references public.canva_links(id),
  claimed_at timestamptz not null default now()
);
create table if not exists public.settings (
  key text primary key,
  value text not null
);
insert into public.settings(key,value) values
('title','NONGTUNG CANVA FREE'),
('follow_url','https://x.com/'),
('repost_url','https://x.com/'),
('active','true') on conflict(key) do nothing;

-- Atomically reserve one unused link so two visitors cannot receive the same item.
create or replace function public.claim_canva_link()
returns text language plpgsql security definer set search_path = public as $$
declare chosen canva_links%rowtype;
begin
  if (select value from settings where key='active') = 'false' then
    raise exception 'กิจกรรมปิดอยู่';
  end if;
  select * into chosen from canva_links where used=false order by id
    for update skip locked limit 1;
  if not found then raise exception 'สิทธิ์หมดแล้ว กรุณากลับมาใหม่ภายหลัง'; end if;
  update canva_links set used=true where id=chosen.id;
  insert into claims(canva_link_id) values(chosen.id);
  return chosen.url;
end; $$;
revoke all on function public.claim_canva_link() from public, anon, authenticated;
grant execute on function public.claim_canva_link() to service_role;
alter table public.canva_links enable row level security;
alter table public.claims enable row level security;
alter table public.settings enable row level security;
