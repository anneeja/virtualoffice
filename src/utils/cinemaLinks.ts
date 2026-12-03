export type CinemaProvider =
  | 'netflix'
  | 'hbo'
  | 'prime'
  | 'viu'
  | 'iqiyi'
  | 'youtube'
  | 'direct'

export interface CinemaPlatformMeta {
  id: CinemaProvider
  name: string
  badge: string
  homeUrl: string
  accentHex: string
  bgClass: string
  borderClass: string
  textClass: string
  supportsInlineEmbed: boolean
}

export const CINEMA_PLATFORMS: Record<CinemaProvider, CinemaPlatformMeta> = {
  netflix: {
    id: 'netflix',
    name: 'Netflix',
    badge: 'NETFLIX',
    homeUrl: 'https://www.netflix.com',
    accentHex: '#E50914',
    bgClass: 'bg-red-600/20',
    borderClass: 'border-red-500/40',
    textClass: 'text-red-300',
    supportsInlineEmbed: false,
  },
  hbo: {
    id: 'hbo',
    name: 'HBO / Max',
    badge: 'HBO · MAX',
    homeUrl: 'https://www.max.com',
    accentHex: '#7C3AED',
    bgClass: 'bg-violet-600/20',
    borderClass: 'border-violet-500/40',
    textClass: 'text-violet-300',
    supportsInlineEmbed: false,
  },
  prime: {
    id: 'prime',
    name: 'Prime Video',
    badge: 'PRIME',
    homeUrl: 'https://www.primevideo.com',
    accentHex: '#00A8E1',
    bgClass: 'bg-sky-500/20',
    borderClass: 'border-sky-400/40',
    textClass: 'text-sky-300',
    supportsInlineEmbed: false,
  },
  viu: {
    id: 'viu',
    name: 'Viu',
    badge: 'VIU',
    homeUrl: 'https://www.viu.com',
    accentHex: '#F59E0B',
    bgClass: 'bg-amber-500/20',
    borderClass: 'border-amber-400/40',
    textClass: 'text-amber-300',
    supportsInlineEmbed: false,
  },
  iqiyi: {
    id: 'iqiyi',
    name: 'iQIYI',
    badge: 'iQIYI',
    homeUrl: 'https://www.iq.com',
    accentHex: '#00BE06',
    bgClass: 'bg-emerald-500/20',
    borderClass: 'border-emerald-400/40',
    textClass: 'text-emerald-300',
    supportsInlineEmbed: false,
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    badge: 'YOUTUBE',
    homeUrl: 'https://www.youtube.com',
    accentHex: '#EF4444',
    bgClass: 'bg-rose-500/20',
    borderClass: 'border-rose-400/40',
    textClass: 'text-rose-300',
    supportsInlineEmbed: true,
  },
  direct: {
    id: 'direct',
    name: 'Direct Video',
    badge: 'MP4 / STREAM',
    homeUrl: '',
    accentHex: '#38BDF8',
    bgClass: 'bg-cyan-500/20',
    borderClass: 'border-cyan-400/40',
    textClass: 'text-cyan-300',
    supportsInlineEmbed: true,
  },
}

export const STREAMING_LAUNCHERS: CinemaPlatformMeta[] = [
  CINEMA_PLATFORMS.netflix,
  CINEMA_PLATFORMS.hbo,
  CINEMA_PLATFORMS.prime,
  CINEMA_PLATFORMS.viu,
  CINEMA_PLATFORMS.iqiyi,
]

export interface ParsedCinemaUrl {
  provider: CinemaProvider
  url: string
  embedUrl?: string
  defaultTitle: string
}

/**
 * Parses streaming URLs from Netflix, HBO/Max, Prime Video, Viu, iQIYI, YouTube, or Direct MP4/WebM.
 */
export function parseCinemaUrl(rawUrl: string): ParsedCinemaUrl | null {
  const trimmed = rawUrl.trim()
  if (!trimmed) return null

  let parsed: URL
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`)
  } catch {
    return null
  }

  const normalizedUrl = parsed.toString()
  const host = parsed.hostname.replace(/^www\./, '').toLowerCase()
  const fullPath = parsed.pathname.toLowerCase()

  if (host === 'netflix.com' || host.endsWith('.netflix.com')) {
    return {
      provider: 'netflix',
      url: normalizedUrl,
      defaultTitle: 'Netflix Watch Party',
    }
  }

  if (
    host === 'max.com' ||
    host.endsWith('.max.com') ||
    host === 'hbogoasia.com' ||
    host.endsWith('.hbogoasia.com') ||
    host === 'hbomax.com' ||
    host.endsWith('.hbomax.com') ||
    host === 'hbo.com'
  ) {
    return {
      provider: 'hbo',
      url: normalizedUrl,
      defaultTitle: 'HBO / Max Watch Party',
    }
  }

  if (
    host === 'primevideo.com' ||
    host.endsWith('.primevideo.com') ||
    ((host === 'amazon.com' || host.endsWith('.amazon.com') || host === 'amazon.co.uk') &&
      (fullPath.includes('/gp/video') || fullPath.includes('/dp/')))
  ) {
    return {
      provider: 'prime',
      url: normalizedUrl,
      defaultTitle: 'Prime Video Watch Party',
    }
  }

  if (host === 'viu.com' || host.endsWith('.viu.com')) {
    return {
      provider: 'viu',
      url: normalizedUrl,
      defaultTitle: 'Viu Watch Party',
    }
  }

  if (
    host === 'iq.com' ||
    host.endsWith('.iq.com') ||
    host === 'iqiyi.com' ||
    host.endsWith('.iqiyi.com')
  ) {
    return {
      provider: 'iqiyi',
      url: normalizedUrl,
      defaultTitle: 'iQIYI Watch Party',
    }
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    let videoId: string | null = null
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] || null
    } else if (parsed.pathname.startsWith('/watch')) {
      videoId = parsed.searchParams.get('v')
    } else if (
      parsed.pathname.startsWith('/shorts/') ||
      parsed.pathname.startsWith('/embed/') ||
      parsed.pathname.startsWith('/live/')
    ) {
      videoId = parsed.pathname.split('/').filter(Boolean)[1] || null
    }

    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        provider: 'youtube',
        url: normalizedUrl,
        embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`,
        defaultTitle: 'YouTube Theater Video',
      }
    }
  }

  if (/\.(mp4|webm|ogg|m4v)(\?.*)?$/i.test(parsed.pathname)) {
    return {
      provider: 'direct',
      url: normalizedUrl,
      embedUrl: normalizedUrl,
      defaultTitle: 'Direct Stream Movie',
    }
  }

  return null
}

export function formatPlaybackTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hrs = Math.floor(safe / 3600)
  const mins = Math.floor((safe % 3600) / 60)
  const secs = safe % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`
}
