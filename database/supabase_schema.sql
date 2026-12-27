-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> New Query

create table if not exists public.artworks (
  id text primary key,
  title text not null,
  category text not null,
  price numeric(10, 2) not null default 0,
  availability text not null default 'Available' check (availability in ('Available', 'Closed')),
  status text not null default 'Draft' check (status in ('Published', 'Draft')),
  featured boolean not null default false,
  description text not null default '',
  image_url text not null,
  updated_by text not null default 'Admin',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_settings (
  id integer primary key default 1,
  whatsapp_number text not null default '',
  instagram_url text not null default '',
  instagram_handle text not null default '@instagram',
  x_url text not null default '',
  about_us text not null default '',
  updated_at timestamptz not null default now()
);

-- Seed data awal (aman dijalankan berulang kali)
insert into public.artworks
  (id, title, category, price, availability, status, featured, description, image_url, updated_by, created_at, updated_at)
values
  ('ART-001', 'The Quiet Garden', 'Illustration', 12, 'Available', 'Published', true, 'Lorem ipsum elit scelerisque gravida non erat justo proin lacus metus dui nec auctor facilisis vitae turpis nulla turpis vulputate commodo est convallis gravida posuere lacus lectus purus venenatis enim.', '/artworks/art-europeana-roses.png', 'Admin', '2025-06-12T14:30:00Z', '2025-06-12T14:30:00Z'),
  ('ART-002', 'A Study in Light', 'Painting', 18, 'Available', 'Published', true, 'An atmospheric interior study exploring quiet architectural symmetry, soft afternoon reflections, and vintage gallery warmth.', '/artworks/art-nga-interior.png', 'Admin', '2025-06-10T09:15:00Z', '2025-06-10T09:15:00Z'),
  ('ART-003', 'Summer Reverie', 'Digital Art', 15, 'Available', 'Published', true, 'Warm sunlit streetscape capturing nostalgic mid-century storefronts and vibrant coastal light.', '/artworks/art-bpl-street.png', 'Admin', '2025-06-08T16:45:00Z', '2025-06-08T16:45:00Z'),
  ('ART-004', 'Botanical Notes', 'Illustration', 4, 'Available', 'Published', true, 'Lorem ipsum elit scelerisque gravida non erat justo proin lacus metus dui nec auctor facilisis vitae turpis nulla turpis vulputate commodo est convallis gravida posuere lacus lectus purus venenatis enim.', '/artworks/art-bpl-birds.png', 'Admin', '2025-06-05T11:20:00Z', '2025-06-05T11:20:00Z'),
  ('ART-005', 'A Distant Place', 'Painting', 24, 'Available', 'Published', true, 'Rich chiaroscuro floral composition painted against a deep obsidian backdrop with delicate botanical detail.', '/artworks/art-europeana-dark.png', 'Admin', '2025-06-02T13:10:00Z', '2025-06-02T13:10:00Z'),
  ('ART-006', 'The Gilded Hour', 'Mixed Media', 19, 'Closed', 'Draft', true, 'Expressive mixed-media bouquet study pairing vivid cobalt and vermilion strokes with textured paper grain.', '/artworks/art-mcgill.png', 'Admin', '2025-05-29T10:05:00Z', '2025-05-29T10:05:00Z'),
  ('ART-007', 'Quiet Solitude', 'Illustration', 14, 'Available', 'Published', true, 'Minimalist ink and wash figure seated beneath leafy boughs, balancing crisp patternwork and calm negative space.', '/artworks/art-smithsonian.png', 'Admin', '2025-05-25T15:20:00Z', '2025-05-25T15:20:00Z'),
  ('ART-008', 'Crimson Seraph', 'Printmaking', 22, 'Available', 'Published', false, 'Fine-line crimson relief etching radiating delicate geometric wings and classical figurative linework.', '/artworks/art-british-library.png', 'Admin', '2025-05-20T11:00:00Z', '2025-05-20T11:00:00Z')
on conflict (id) do nothing;

insert into public.contact_settings
  (id, whatsapp_number, instagram_url, instagram_handle, x_url, about_us)
values
  (1, '081234567890', 'https://instagram.com/urname', '@instagram', 'https://x.com/urname', 'Lorem ipsum vestibulum sit leo nisl amet scelerisque pulvinar faucibus elit tristique malesuada aliquet accumsan faucibus dis scelerisque risus malesuada dui quisque dictumst convallis posuere quisque sem at ut viverra urna magna faucibus eget sed in at eget in ut est neque nullam metus arcu et amet purus cursus feugiat.')
on conflict (id) do nothing;

-- Aktifkan Row Level Security (RLS)
alter table public.artworks enable row level security;
alter table public.contact_settings enable row level security;

-- Pastikan role anon & authenticated memiliki hak akses tabel di schema public
grant usage on schema public to anon, authenticated;
grant select on public.artworks to anon;
grant select, insert, update, delete on public.artworks to authenticated;
grant select on public.contact_settings to anon;
grant select, insert, update, delete on public.contact_settings to authenticated;

-- Policy tabel artworks: publik hanya bisa melihat yang Published, admin (authenticated) penuh
drop policy if exists "Public can view published artworks" on public.artworks;
create policy "Public can view published artworks"
  on public.artworks for select
  to anon
  using (status = 'Published');

drop policy if exists "Admin can view all artworks" on public.artworks;
create policy "Admin can view all artworks"
  on public.artworks for select
  to authenticated
  using (true);

drop policy if exists "Admin can insert artworks" on public.artworks;
create policy "Admin can insert artworks"
  on public.artworks for insert
  to authenticated
  with check (true);

drop policy if exists "Admin can update artworks" on public.artworks;
create policy "Admin can update artworks"
  on public.artworks for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin can delete artworks" on public.artworks;
create policy "Admin can delete artworks"
  on public.artworks for delete
  to authenticated
  using (true);

-- Policy tabel contact_settings: publik bisa membaca, admin bisa mengubah
drop policy if exists "Public can view contact settings" on public.contact_settings;
create policy "Public can view contact settings"
  on public.contact_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can insert contact settings" on public.contact_settings;
create policy "Admin can insert contact settings"
  on public.contact_settings for insert
  to authenticated
  with check (true);

drop policy if exists "Admin can update contact settings" on public.contact_settings;
create policy "Admin can update contact settings"
  on public.contact_settings for update
  to authenticated
  using (true)
  with check (true);

-- Bucket Storage untuk upload gambar karya dari halaman Admin
insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read artwork images" on storage.objects;
create policy "Public can read artwork images"
  on storage.objects for select
  to public
  using (bucket_id = 'artworks');

drop policy if exists "Admin can upload artwork images" on storage.objects;
create policy "Admin can upload artwork images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'artworks');

drop policy if exists "Admin can update artwork images" on storage.objects;
create policy "Admin can update artwork images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'artworks');

drop policy if exists "Admin can delete artwork images" on storage.objects;
create policy "Admin can delete artwork images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'artworks');

-- Tabel daftar admin yang sinkron otomatis dengan Supabase Auth (auth.users)
create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
grant select on public.admins to authenticated;

drop policy if exists "Authenticated can view admins" on public.admins;
create policy "Authenticated can view admins"
  on public.admins for select
  to authenticated
  using (true);

create or replace function public.handle_new_admin_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.admins (id, username, email, created_at)
  values (
    new.id,
    split_part(coalesce(new.email, 'admin'), '@', 1),
    coalesce(new.email, ''),
    coalesce(new.created_at, now())
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_admin_user();

insert into public.admins (id, username, email, created_at)
select id, split_part(coalesce(email, 'admin'), '@', 1), coalesce(email, ''), created_at
from auth.users
on conflict (id) do nothing;
