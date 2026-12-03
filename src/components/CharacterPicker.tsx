import { useState, useMemo, useRef, type ChangeEvent } from 'react'
import { Upload, Link2 } from 'lucide-react'
import { AVATAR_STYLES, getAvatarPreviewDataUrl } from '../game/pixelArt'
import {
  packCodexSpritesheet,
  loadImageFile,
  loadCorsImage,
  type CodexLayoutMode,
} from '../game/codexPetImporter'
import type { CustomPetData } from '../utils/memberApi'

interface CharacterPickerProps {
  selectedAvatar: string
  onSelectAvatar: (avatar: string) => void
  customPet: CustomPetData | null
  onChangeCustomPet: (pet: CustomPetData) => void
  maxHeightClass?: string
}

export const CharacterPicker = ({
  selectedAvatar,
  onSelectAvatar,
  customPet,
  onChangeCustomPet,
  maxHeightClass = 'max-h-52',
}: CharacterPickerProps) => {
  const [avatarFilter, setAvatarFilter] = useState<'all' | 'pet' | 'manga'>('all')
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

  const applyCustomPet = (packed: CustomPetData, closeImporter = true) => {
    onChangeCustomPet(packed)
    onSelectAvatar(packed.avatarToken)
    setImportError(null)
    if (closeImporter) setShowImporter(false)
  }

  const handleUploadCodexFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const img = await loadImageFile(file)
      const label = file.name.replace(/\.[^/.]+$/, '') || 'Custom Codex Pet'
      lastImportedImgRef.current = { img, label }
      applyCustomPet(packCodexSpritesheet(img, label, layoutMode))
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
      applyCustomPet(packCodexSpritesheet(img, 'Imported Codex Pet', layoutMode))
      setPetUrlInput('')
    } catch {
      setImportError('เว็บต้นทางบล็อกการดึงข้ามโดเมน แนะนำดาวน์โหลดไฟล์ .webp/.png แล้วกด Upload แทนครับ')
    }
  }

  const handleChangeLayoutMode = (mode: CodexLayoutMode) => {
    setLayoutMode(mode)
    if (lastImportedImgRef.current) {
      const { img, label } = lastImportedImgRef.current
      applyCustomPet(packCodexSpritesheet(img, label, mode), false)
    }
  }

  return (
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

      <div className={`grid grid-cols-2 gap-2 ${maxHeightClass} overflow-y-auto pr-1`}>
        {customPet && (
          <button
            type="button"
            onClick={() => onSelectAvatar(customPet.avatarToken)}
            className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all cursor-pointer col-span-2 ${
              selectedAvatar === customPet.avatarToken
                ? 'bg-emerald-600/25 border-emerald-400 shadow-md shadow-emerald-600/15'
                : 'bg-slate-800/60 border-white/5 hover:bg-slate-800'
            }`}
          >
            <div className="w-11 h-12 rounded-xl bg-slate-950/70 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
              {customPet.previewDataUrl ? (
                <img
                  src={customPet.previewDataUrl}
                  alt={customPet.name}
                  className="w-10 h-11 object-contain"
                />
              ) : (
                <span className="text-xs font-bold text-emerald-300">🐾</span>
              )}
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
            onClick={() => onSelectAvatar(av.id)}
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
  )
}
