import { useState, useMemo } from 'react'
import { Video, Mic, Sparkles, Building2, Gamepad2 } from 'lucide-react'
import { AVATAR_STYLES, getAvatarPreviewDataUrl } from '../game/pixelArt'

interface LobbyModalProps {
  onJoin: (name: string, avatar: string) => void
}

const PROFILE_STORAGE_KEY = 'virtualoffice:profile'

function readSavedProfile(): { name: string; avatar: string } {
  if (typeof window === 'undefined') return { name: '', avatar: 'pet-kitten' }
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return { name: '', avatar: 'pet-kitten' }
    const parsed = JSON.parse(raw) as { name?: string; avatar?: string }
    const validAvatar = AVATAR_STYLES.some((a) => a.id === parsed?.avatar)
      ? parsed.avatar!
      : 'pet-kitten'
    return { name: parsed?.name || '', avatar: validAvatar }
  } catch {
    return { name: '', avatar: 'pet-kitten' }
  }
}

export const LobbyModal = ({ onJoin }: LobbyModalProps) => {
  const [name, setName] = useState(() => readSavedProfile().name)
  const [selectedAvatar, setSelectedAvatar] = useState(() => readSavedProfile().avatar)
  const [avatarFilter, setAvatarFilter] = useState<'all' | 'pet' | 'manga'>('all')

  const previews = useMemo(() => {
    const map: Record<string, string> = {}
    for (const av of AVATAR_STYLES) {
      map[av.id] = getAvatarPreviewDataUrl(av.id)
    }
    return map
  }, [])

  const filteredAvatars = useMemo(
    () =>
      AVATAR_STYLES.filter((av) => {
        const cat = av.category || 'manga'
        return avatarFilter === 'all' || cat === avatarFilter
      }),
    [avatarFilter]
  )

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault()
    const finalName = name.trim() || 'Alex'
    try {
      window.localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({ name: finalName, avatar: selectedAvatar })
      )
    } catch {
      // Ignore storage quota errors
    }
    onJoin(finalName, selectedAvatar)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-8">
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Virtual Office{' '}
              <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-medium">
                Gather Clone
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Enter your name and pick a pixel character to join
            </p>
          </div>
        </div>

        <form onSubmit={handleJoin} className="space-y-6">
          {/* Name Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Your Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Chen"
              className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Avatar Selector (Manga Cast & Codex Pets) */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Choose Character ({AVATAR_STYLES.length})
              </label>
              <div className="flex items-center gap-1">
                {[
                  { id: 'all' as const, label: `✨ All (${AVATAR_STYLES.length})` },
                  {
                    id: 'pet' as const,
                    label: `🐾 Codex Pets (${AVATAR_STYLES.filter((a) => a.category === 'pet').length})`,
                  },
                  {
                    id: 'manga' as const,
                    label: `🎨 Manga (${AVATAR_STYLES.filter((a) => (a.category || 'manga') === 'manga').length})`,
                  },
                ].map((tab) => (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() => setAvatarFilter(tab.id)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition cursor-pointer ${
                      avatarFilter === tab.id
                        ? 'bg-indigo-600 text-white border-indigo-400'
                        : 'bg-slate-800/80 text-slate-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              {filteredAvatars.map((av) => (
                <button
                  type="button"
                  key={av.id}
                  onClick={() => setSelectedAvatar(av.id)}
                  className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedAvatar === av.id
                      ? 'bg-indigo-600/25 border-indigo-400 shadow-md shadow-indigo-600/15'
                      : 'bg-slate-800/60 border-white/5 hover:bg-slate-800'
                  }`}
                >
                  <div className="w-11 h-12 rounded-xl bg-slate-950/70 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                    {previews[av.id] ? (
                      <img
                        src={previews[av.id]}
                        alt={av.name}
                        className="w-9 h-11 object-contain"
                      />
                    ) : (
                      <span className="text-xs font-bold text-white">{av.name[0]}</span>
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">{av.name}</div>
                    <div className="text-[10px] text-slate-400">{av.role}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Feature highlights */}
          <div className="p-3 bg-slate-950/60 rounded-xl border border-white/5 space-y-1.5 text-[11px] text-slate-400">
            <div className="flex items-center gap-2 text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Animated pixel avatars &amp; emotes (Keys 1-4)</span>
            </div>
            <div className="flex items-center gap-2">
              <Mic className="w-3.5 h-3.5 text-emerald-400" />
              <span>Proximity Video &amp; Soundproof Meeting Rooms</span>
            </div>
            <div className="flex items-center gap-2">
              <Gamepad2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Interactive Office Mini-Games (Snake &amp; Live XO)</span>
            </div>
            <div className="flex items-center gap-2">
              <Video className="w-3.5 h-3.5 text-sky-400" />
              <span>Walk near arcade or game table &amp; press E</span>
            </div>
          </div>

          {/* Join Button */}
          <button
            type="submit"
            className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-600/25 transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
          >
            Enter Office Space
          </button>
        </form>
      </div>
    </div>
  )
}
