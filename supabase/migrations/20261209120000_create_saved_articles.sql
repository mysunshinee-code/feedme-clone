-- Saved articles: a user's own snapshots of converted pages, readable and writable only by the owner.

create table public.saved_articles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null,
  title text not null,
  author text not null default '',
  markdown text not null,
  saved_at timestamptz not null default now(),
  -- Saving the same URL again refreshes the existing row.
  unique (user_id, url)
);

create index saved_articles_user_saved_at_idx
  on public.saved_articles (user_id, saved_at desc);

alter table public.saved_articles enable row level security;

-- Owner-only access. An upsert needs SELECT, INSERT and UPDATE policies.
create policy "saved_articles_select_own" on public.saved_articles
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_articles_insert_own" on public.saved_articles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_articles_update_own" on public.saved_articles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Expose only what the app needs; there is no delete in this version.
revoke all on public.saved_articles from anon, authenticated;
grant select, insert on public.saved_articles to authenticated;
grant update (title, author, markdown, saved_at) on public.saved_articles to authenticated;
