export type MediaProvider = 'youtube' | 'spotify'

export interface ParsedMediaLink {
  provider: MediaProvider
  embedUrl: string
  originalUrl: string
  defaultTitle: string
}

/**
 * Parses a YouTube or Spotify share URL into an official embed URL.
 */
export function parseMediaUrl(rawUrl: string): ParsedMediaLink | null {
  const trimmed = rawUrl.trim()
  if (!trimmed) return null

  let url: URL
  try {
    url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`)
  } catch {
    return null
  }

  const host = url.hostname.replace(/^www\./, '').toLowerCase()

  // 1. YouTube & YouTube Music
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtu.be') {
    let videoId: string | null = null
    let listId: string | null = url.searchParams.get('list')

    if (host === 'youtu.be') {
      videoId = url.pathname.split('/').filter(Boolean)[0] || null
    } else if (url.pathname.startsWith('/watch')) {
      videoId = url.searchParams.get('v')
    } else if (url.pathname.startsWith('/shorts/') || url.pathname.startsWith('/embed/') || url.pathname.startsWith('/live/')) {
      videoId = url.pathname.split('/').filter(Boolean)[1] || null
    }

    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      const listParam = listId ? `&list=${encodeURIComponent(listId)}` : ''
      return {
        provider: 'youtube',
        embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0${listParam}`,
        originalUrl: trimmed,
        defaultTitle: 'YouTube Track',
      }
    }

    if (listId && /^[a-zA-Z0-9_-]{6,64}$/.test(listId)) {
      return {
        provider: 'youtube',
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}&autoplay=1`,
        originalUrl: trimmed,
        defaultTitle: 'YouTube Playlist',
      }
    }

    return null
  }

  // 2. Spotify (track / playlist / album / episode / artist)
  if (host === 'open.spotify.com') {
    const parts = url.pathname.split('/').filter(Boolean)
    // Handle optional intl locale prefix e.g. /intl-th/track/xxx
    const cleanParts = parts[0]?.startsWith('intl-') ? parts.slice(1) : parts
    const kind = cleanParts[0]
    const id = cleanParts[1]

    if (
      id &&
      ['track', 'playlist', 'album', 'episode', 'artist'].includes(kind) &&
      /^[a-zA-Z0-9]{10,40}$/.test(id)
    ) {
      return {
        provider: 'spotify',
        embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`,
        originalUrl: trimmed,
        defaultTitle: `Spotify ${kind.charAt(0).toUpperCase() + kind.slice(1)}`,
      }
    }
  }

  return null
}

export const KARAOKE_PRESETS: { title: string; url: string; provider: MediaProvider }[] = [
  {
    title: 'Lofi Hip Hop Radio (Chill Beats)',
    url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    provider: 'youtube',
  },
  {
    title: 'Synthwave Radio (Neon Vibes)',
    url: 'https://www.youtube.com/watch?v=4xDzrJKXOOY',
    provider: 'youtube',
  },
  {
    title: 'Spotify Today’s Top Hits Playlist',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M',
    provider: 'spotify',
  },
]
