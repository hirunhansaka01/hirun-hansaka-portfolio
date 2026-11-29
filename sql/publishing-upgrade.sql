-- Applied to the live database by the portfolio_publishing_enquiries_cv migration.
alter table public.site_settings add column if not exists cv_url text, add column if not exists cv_label text default 'Download CV';
alter table public.projects add column if not exists cover_alt text, add column if not exists project_role text, add column if not exists brief text, add column if not exists outcome text;
alter table public.contact_messages add column if not exists service text, add column if not exists timeline text, add column if not exists budget text, add column if not exists enquiry_stage text not null default 'new';
create table if not exists public.content_revisions (id uuid primary key default gen_random_uuid(), entity_type text not null, entity_id text not null, snapshot jsonb not null, created_at timestamptz not null default now());
alter table public.content_revisions enable row level security;
create table if not exists public.content_drafts (id text primary key, payload jsonb not null, updated_at timestamptz not null default now());
alter table public.content_drafts enable row level security;
create or replace function public.capture_content_revision() returns trigger language plpgsql security definer set search_path=public as $$
declare saved jsonb;
begin
 saved := to_jsonb(old);
 if tg_table_name = 'projects' then
   saved := saved || jsonb_build_object('gallery_details',coalesce((select jsonb_agg(jsonb_build_object('image_url', image_url, 'caption', caption) order by sort_order) from project_images where project_id=old.id),'[]'::jsonb));
 end if;
 insert into content_revisions(entity_type,entity_id,snapshot) values(tg_table_name,old.id::text,saved);
 return case when tg_op='DELETE' then old else new end;
end; $$;
drop trigger if exists settings_revision on public.site_settings;
create trigger settings_revision before update on public.site_settings for each row execute function public.capture_content_revision();
drop trigger if exists project_revision on public.projects;
create trigger project_revision before update or delete on public.projects for each row execute function public.capture_content_revision();
update storage.buckets set allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif','image/gif','image/svg+xml','application/pdf'] where id='media';
drop trigger if exists skill_revision on public.skills;
create trigger skill_revision before update or delete on public.skills for each row execute function public.capture_content_revision();
drop trigger if exists service_revision on public.services;
create trigger service_revision before update or delete on public.services for each row execute function public.capture_content_revision();
drop trigger if exists social_revision on public.social_links;
create trigger social_revision before update or delete on public.social_links for each row execute function public.capture_content_revision();
