-- Run this in Supabase → SQL Editor

create table if not exists watchlist (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references auth.users not null,
  video_id    text not null,
  video_title text not null,
  video_type  text not null default 'video',
  thumbnail   text,
  youtube_id  text,
  added_at    timestamptz default now(),
  unique(user_id, video_id)
);

alter table watchlist enable row level security;

create policy "Users can read own watchlist"
  on watchlist for select
  using (auth.uid() = user_id);

create policy "Users can insert into own watchlist"
  on watchlist for insert
  with check (auth.uid() = user_id);

create policy "Users can delete from own watchlist"
  on watchlist for delete
  using (auth.uid() = user_id);
