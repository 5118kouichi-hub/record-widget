-- 共有リストにジャケット画像を付けるための追加設定（1回だけ実行）
alter table public.playlist_tracks add column if not exists art_path text;

update storage.buckets
   set allowed_mime_types = array['audio/mp4', 'audio/m4a', 'audio/x-m4a', 'audio/aac', 'audio/mpeg', 'image/jpeg']
 where id = 'audio';

drop policy if exists "listen to own or public" on storage.objects;
create policy "listen to own or public" on storage.objects for select to authenticated
  using (bucket_id = 'audio' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
    or exists (select 1 from public.playlist_tracks t join public.playlists p on p.id = t.playlist_id
               where (t.storage_path = name or t.art_path = name) and p.is_public)));
