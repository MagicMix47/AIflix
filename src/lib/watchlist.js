import { supabase } from './supabase'

export async function getWatchlist(userId) {
  if (!supabase) return []
  const { data } = await supabase
    .from('watchlist')
    .select('*')
    .eq('user_id', userId)
    .order('added_at', { ascending: false })
  return data ?? []
}

export async function addToWatchlist(userId, item) {
  if (!supabase) return
  await supabase.from('watchlist').upsert({
    user_id:     userId,
    video_id:    item.id,
    video_title: item.title,
    video_type:  item.type ?? 'video',
    thumbnail:   item.thumbnail || item.youtubeId || null,
    youtube_id:  item.youtubeId || null,
  }, { onConflict: 'user_id,video_id' })
}

export async function removeFromWatchlist(userId, videoId) {
  if (!supabase) return
  await supabase
    .from('watchlist')
    .delete()
    .eq('user_id', userId)
    .eq('video_id', videoId)
}

export async function isInWatchlist(userId, videoId) {
  if (!supabase) return false
  const { data } = await supabase
    .from('watchlist')
    .select('video_id')
    .eq('user_id', userId)
    .eq('video_id', videoId)
    .maybeSingle()
  return !!data
}
