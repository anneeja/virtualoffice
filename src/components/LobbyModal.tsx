import { useState, useMemo, useRef, type ChangeEvent } from 'react'
import { Video, Mic, Sparkles, Building2, Gamepad2, Upload, Link2 } from 'lucide-react'
import { AVATAR_STYLES, getAvatarPreviewDataUrl } from '../game/pixelArt'
import {
  packCodexSpritesheet,
  loadImageFile,
  loadCorsImage,
  type CodexLayoutMode,
  type PackedCodexSheet,
} from '../game/codexPetImporter'
import { isCustomCodexAvatar } from '../game/avatarLoader'

interface LobbyModalProps {
  onJoin: (name: string, avatar: string) => void
}

const PROFILE_STORAGE_KEY = 'virtualoffice:profile'
const CUSTOM_PET_STORAGE_KEY = 'virtualoffice:custom-pet'

function readSavedProfile(): { name: string; avatar: string } {
  if (typeof window === 'undefined') return { name: '', avatar: 'pet-kitten' }
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return { name: '', avatar: 'pet-kitten' }
    const parsed = JSON.parse(raw) as { name?: string; avatar?: string }
    const validAvatar =
      AVATAR_STYLES.some((a) => a.id === parsed?.avatar) || isCustomCodexAvatar(parsed?.avatar)
        ? parsed.avatar!
        : 'pet-kitten'
    return { name: parsed?.name || '', avatar: validAvatar }
  } catch {
    return { name: '', avatar: 'pet-kitten' }
  }
}

function readSavedCustomPet(): PackedCodexSheet | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(CUSTOM_PET_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PackedCodexSheet
  } catch {
    return null
  }
}

export const LobbyModal = ({ onJoin }: LobbyModalProps) => {
  const [name, setName] = useState(() => readSavedProfile().name)
  const [selectedAvatar, setSelectedAvatar] = useState(() => readSavedProfile().avatar)
  const [avatarFilter, setAvatarFilter] = useState<'all' | 'pet' | 'manga'>('all')
  const [customPet, setCustomPet] = useState<PackedCodexSheet | null>(() => readSavedCustomPet())
  const [showImporter, setShowImporter] = useState(false)
  const [layoutMode, setLayoutMode] = useState<CodexLayoutMode>('auto')
  const [petUrlInput, setPetUrlInput] = useState('')
  const [importError, setImportError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const lastImportedImgRef = useRef<{ img: HTMLImageElement; label: string } | null>(null)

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

  const saveCustomPet = (packed: PackedCodexSheet, closeImporter = true) => {
    setCustomPet(packed)
    setSelectedAvatar(packed.avatarToken)
    setImportError(null)
    if (closeImporter) setShowImporter(false)
    try {
      window.localStorage.setItem(CUSTOM_PET_STORAGE_KEY, JSON.stringify(packed))
    } catch {
      // Ignore storage quota error
    }
  }

  const handleUploadCodexFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const img = await loadImageFile(file)
      const label = file.name.replace(/\.[^/.]+$/, '') || 'Custom Codex Pet'
      lastImportedImgRef.current = { img, label }
      saveCustomPet(packCodexSpritesheet(img, label, layoutMode))
    } catch {
      setImportError('ไม่สามารถอ่านไฟล์รูปได้ (รองรับ .webp / .png / .jpg)')
    }
  }

  const handleLoadCodexUrl = async () => {
    const trimmed = petUrlInput.trim()
    if (!trimmed) return
    try {
      const img = await loadCorsImage(trimmed)
      lastImportedImgRef.current = { img, label: 'Imported Codex Pet' }
      saveCustomPet(packCodexSpritesheet(img, 'Imported Codex Pet', layoutMode))
      setPetUrlInput('')
    } catch {
      // Fallback: save direct URL if browser allows direct image display or warn user
      setImportError('เว็บต้นทางบล็อกการดึงข้ามโดเมน แนะนำดาวน์โหลดไฟล์ .webp/.png แล้วกด Upload แทนครับ')
    }
  }

  const handleChangeLayoutMode = (mode: CodexLayoutMode) => {
    setLayoutMode(mode)
    if (lastImportedImgRef.current) {
      const { img, label } = lastImportedImgRef.current
      saveCustomPet(packCodexSpritesheet(img, label, mode), false)
    }
  }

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-slate-900 border border-white/10 rounded-3xl shadow-2xl p-4 sm:p-8">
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

            <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
              {customPet && (
                <button
                  type="button"
                  onClick={() => setSelectedAvatar(customPet.avatarToken)}
                  className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all cursor-pointer col-span-2 ${
                    selectedAvatar === customPet.avatarToken
                      ? 'bg-emerald-600/25 border-emerald-400 shadow-md shadow-emerald-600/15'
                      : 'bg-slate-800/60 border-white/5 hover:bg-slate-800'
                  }`}
                >
                  <div className="w-11 h-12 rounded-xl bg-slate-950/70 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                    <img
                      src={customPet.previewDataUrl}
                      alt={customPet.name}
                      className="w-10 h-11 object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{customPet.name}</div>
                    <div className="text-[10px] text-emerald-300">
                      ✨ Imported{customPet.detectedGrid ? ` (${customPet.detectedGrid})` : ''}
                    </div>
                  </div>
                </button>
              )}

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

            {/* CodexPets.app Spritesheet Importer */}
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setShowImporter((v) => !v)}
                className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                {showImporter
                  ? 'ซ่อนตัวนำเข้าจาก codexpets.app'
                  : 'นำเข้าตัวละครจากเว็บ codexpets.app (Spritesheet .webp/.png)'}
              </button>

              {showImporter && (
                <div className="mt-2 p-2.5 rounded-xl bg-slate-950/80 border border-amber-400/25 space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload Spritesheet
                    </button>
                    <span className="text-[10px] text-slate-400 leading-tight">
                      รองรับไฟล์ <code className="text-amber-200">spritesheet.webp / .png</code> ที่โหลดจาก codexpets.app
                    </span>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/webp,image/png,image/jpeg,image/gif"
                      onChange={handleUploadCodexFile}
                      className="hidden"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] text-slate-400 mr-1">Layout:</span>
                    {(
                      [
                        { id: 'auto', label: 'Auto' },
                        { id: 'codex8x9', label: 'Codex 8×9' },
                        { id: 'codex8x11', label: 'Codex 8×11' },
                        { id: 'single', label: 'ภาพเดี่ยว 1×1' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleChangeLayoutMode(m.id)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-medium border cursor-pointer transition-colors ${
                          layoutMode === m.id
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/60'
                            : 'bg-slate-900 text-slate-400 border-white/10 hover:text-slate-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={petUrlInput}
                      onChange={(e) => setPetUrlInput(e.target.value)}
                      placeholder="หรือวาง URL รูป spritesheet..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={handleLoadCodexUrl}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-[11px] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Link2 className="w-3 h-3" />
                      Load
                    </button>
                  </div>
                  {importError && <p className="text-[10px] text-rose-400">{importError}</p>}
                </div>
              )}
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
