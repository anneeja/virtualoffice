import { useRef, useState, type ChangeEvent } from 'react'
import { X, Volume2, VolumeX, Upload, Link2, CloudRain, Music2, Radio } from 'lucide-react'
import type { BgmConfig } from '../hooks/useBackgroundMusic'

interface BgmPopoverProps {
  isOpen: boolean
  onClose: () => void
  config: BgmConfig
  isDucked: boolean
  onToggleEnabled: () => void
  onChangeVolume: (vol: number) => void
  onSelectPreset: (preset: 'rain' | 'deep-pad') => void
  onUploadFile: (file: File) => Promise<void>
  onSubmitUrl: (url: string) => { ok: boolean; error?: string }
}

export const BgmPopover = ({
  isOpen,
  onClose,
  config,
  isDucked,
  onToggleEnabled,
  onChangeVolume,
  onSelectPreset,
  onUploadFile,
  onSubmitUrl,
}: BgmPopoverProps) => {
  const [urlInput, setUrlInput] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  if (!isOpen) return null

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setErrorMsg(null)
    try {
      await onUploadFile(file)
    } catch {
      setErrorMsg('ไม่สามารถโหลดไฟล์เสียงได้ (รองรับ .mp3, .wav, .ogg, .m4a)')
    }
  }

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const res = onSubmitUrl(urlInput)
    if (!res.ok) {
      setErrorMsg(res.error || 'ลิงก์ไม่ถูกต้อง')
    } else {
      setErrorMsg(null)
      setUrlInput('')
    }
  }

  const activeName =
    config.sourceType === 'rain'
      ? '🌧️ ฝนตกเบาๆ (Soft Rain)'
      : config.sourceType === 'deep-pad'
        ? '🎹 คอร์ดทุ้มนุ่ม (Deep Pad)'
        : config.customLabel || 'Custom Track'

  return (
    <div className="fixed bottom-16 sm:bottom-20 left-2 right-2 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-96 z-40 bg-slate-900/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl p-4 space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music2 className="w-4 h-4 text-sky-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Background Sound (ส่วนตัว)
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleEnabled}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              config.enabled
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-800 text-slate-400 border border-white/10'
            }`}
          >
            {config.enabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {config.enabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Now Playing & Volume */}
      <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/5 space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-300 font-medium truncate">
            {isDucked ? '⏸️ พักเสียงชั่วคราว (กำลังเปิด Karaoke)' : activeName}
          </span>
          <span className="font-mono text-sky-300 font-bold">{Math.round(config.volume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(config.volume * 100)}
          onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
          className="w-full accent-sky-400 cursor-pointer h-1.5"
        />
      </div>

      {/* Gentle Presets */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">เสียงนุ่มๆ ในระบบ</div>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => onSelectPreset('rain')}
            className={`px-2 py-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 cursor-pointer transition-all ${
              config.sourceType === 'rain'
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-slate-800/60 border-white/10 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <CloudRain className="w-4 h-4 text-sky-300" />
            <span>ฝนตกเบาๆ</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectPreset('deep-pad')}
            className={`px-2 py-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 cursor-pointer transition-all ${
              config.sourceType === 'deep-pad'
                ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                : 'bg-slate-800/60 border-white/10 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Music2 className="w-4 h-4 text-indigo-300" />
            <span>โทนทุ้มนุ่ม</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const res = onSubmitUrl('https://www.youtube.com/watch?v=jfKfPfyJRdk')
              if (!res.ok) setErrorMsg(res.error || null)
            }}
            className={`px-2 py-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 cursor-pointer transition-all ${
              config.sourceType === 'youtube' && config.customUrl?.includes('jfKfPfyJRdk')
                ? 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200'
                : 'bg-slate-800/60 border-white/10 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Radio className="w-4 h-4 text-fuchsia-300" />
            <span>Lofi Radio</span>
          </button>
        </div>
      </div>

      {/* Upload Own MP3 / Audio or Paste YouTube / Audio URL */}
      <div className="space-y-2 pt-1 border-t border-white/10">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            เลือกเพลงของคุณเอง
          </span>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-400/40 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            อัปโหลดไฟล์เสียง (.mp3)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <form onSubmit={handleUrlSubmit} className="flex items-center gap-1.5">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="วางลิงก์ YouTube หรือลิงก์ไฟล์ .mp3..."
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Link2 className="w-3.5 h-3.5" />
            เล่น
          </button>
        </form>
        {errorMsg && <p className="text-[11px] text-rose-400">{errorMsg}</p>}
      </div>
    </div>
  )
}
