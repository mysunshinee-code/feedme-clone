-- PostgREST upsert sets every payload column on conflict, url included, so UPDATE must cover it.
-- The row is matched on (user_id, url), so url is rewritten to its own value; user_id stays immutable.
grant update (url) on public.saved_articles to authenticated;
