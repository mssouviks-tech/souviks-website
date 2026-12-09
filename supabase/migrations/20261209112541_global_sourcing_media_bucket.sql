-- Private media storage for Global Sourcing enquiries.
-- Public visitors receive short-lived signed upload tokens from the
-- global-sourcing-media Edge Function; reads are shared through expiring
-- signed download URLs only. This bucket must never be made public.
insert into storage.buckets
  (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'global-sourcing-media',
    'global-sourcing-media',
    false,
    20971520,
    array[
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/avif',
      'image/heic',
      'image/heif',
      'video/mp4',
      'video/quicktime',
      'video/webm',
      'video/3gpp'
    ]
  )
on conflict (id) do update
set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
