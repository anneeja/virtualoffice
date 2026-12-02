import { useState, useRef, type ChangeEvent } from 'react'
import { X, Palette, Armchair, Laptop, Trash2, Eraser, Check, Sparkles, Download, Upload } from 'lucide-react'
import {
  OFFICE_THEMES,
  DECOR_CATALOG,
  DECOR_CATEGORIES,
  DESK_COLORS,
  DESK_ACCESSORIES,
  type OfficeThemeId,
  type DecorCategory,
  type DecorItemType,
  type DeskColorId,
  type DeskAccessoryId,
} from '../game/themes'
import type { DeskCustomizationData, PlacedFurnitureData } from '../game/scenes/OfficeScene'
import type { OfficeSnapshot } from '../hooks/useMultiplayer'

interface DecoratePanelProps {
  isOpen: boolean
  activeTab: 'theme' | 'decor' | 'desk'
  onSelectTab: (tab: 'theme' | 'decor' | 'desk') => void
  onClose: () => void
  currentTheme: OfficeThemeId
  onSelectTheme: (themeId: OfficeThemeId) => void
  activeDecorTool: { mode: 'place' | 'erase'; itemType?: DecorItemType } | null
  onSelectDecorTool: (tool: { mode: 'place' | 'erase'; itemType?: DecorItemType } | null) => void
  placedCount: number
  customFurniture: PlacedFurnitureData[]
  onClearFurniture: () => void
  onRestoreSnapshot: (snapshot: OfficeSnapshot) => void
  myId: string
  userName?: string
  nearbyDesk: { deskId: string; ownerId: string | null; ownerName: string | null } | null
  deskCustomizations: Record<string, DeskCustomizationData>
  onCustomizeDesk: (deskId: string, color: DeskColorId, accessory: DeskAccessoryId) => void
  onUnclaimDesk: (deskId: string) => void
}

export const DecoratePanel = ({
  isOpen,
  activeTab,
  onSelectTab,
  onClose,
  currentTheme,
  onSelectTheme,
  activeDecorTool,
  onSelectDecorTool,
  placedCount,
  customFurniture,
  onClearFurniture,
  onRestoreSnapshot,
  myId,
  userName,
  nearbyDesk,
  deskCustomizations,
  onCustomizeDesk,
  onUnclaimDesk,
}: DecoratePanelProps) => {
  // Find if user already claimed a desk (by socket id or matching name across reconnects)
  const myOwnedDesk =
    Object.values(deskCustomizations).find(
      (d) =>
        d.ownerId === myId ||
        (userName && d.ownerName?.toLowerCase() === userName.toLowerCase())
    ) || null
  const targetDeskId = myOwnedDesk?.deskId || (nearbyDesk && (!nearbyDesk.ownerId || nearbyDesk.ownerId === myId) ? nearbyDesk.deskId : null)

  const [selectedColor, setSelectedColor] = useState<DeskColorId>(
    myOwnedDesk?.color || 'white'
  )
  const [selectedAcc, setSelectedAcc] = useState<DeskAccessoryId>(
    myOwnedDesk?.accessory || 'dual'
  )
  const [decorCategory, setDecorCategory] = useState<DecorCategory | 'all'>('festive')
  const [backupMsg, setBackupMsg] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!isOpen) return null

  const handleExportBackup = () => {
    const payload: OfficeSnapshot = {
      officeTheme: currentTheme,
      customFurniture,
      deskCustomizations,
      updatedAt: Date.now(),
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `virtualoffice-layout-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setBackupMsg('Exported layout backup!')
    setTimeout(() => setBackupMsg(null), 2500)
  }

  const handleImportBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as OfficeSnapshot
      if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON')
      onRestoreSnapshot(parsed)
      setBackupMsg('Restored layout for everyone!')
      setTimeout(() => setBackupMsg(null), 3000)
    } catch {
      setBackupMsg('ไฟล์ Backup ไม่ถูกต้อง')
      setTimeout(() => setBackupMsg(null), 3000)
    }
  }

  const effectiveColor = myOwnedDesk?.color ?? selectedColor
  const effectiveAcc = myOwnedDesk?.accessory ?? selectedAcc

  return (
    <aside className="absolute left-2 right-2 sm:right-auto sm:left-4 top-14 sm:top-4 bottom-20 sm:bottom-24 sm:w-80 z-40 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-950/60">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Office Studio &amp; Decor
          </h3>
        </div>
        <button
          onClick={() => {
            onSelectDecorTool(null)
            onClose()
          }}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 p-2 bg-slate-950/40 border-b border-white/10">
        <button
          onClick={() => {
            onSelectDecorTool(null)
            onSelectTab('theme')
          }}
          className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
            activeTab === 'theme' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          Themes
        </button>
        <button
          onClick={() => onSelectTab('decor')}
          className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
            activeTab === 'decor' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Armchair className="w-3.5 h-3.5" />
          Decor
        </button>
        <button
          onClick={() => {
            onSelectDecorTool(null)
            onSelectTab('desk')
          }}
          className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
            activeTab === 'desk' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Laptop className="w-3.5 h-3.5" />
          My Desk
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {activeTab === 'theme' && (
          <div className="space-y-2.5">
            <p className="text-[11px] text-slate-400">
              Switch the entire office vibe. Syncs live for everyone!
            </p>
            {OFFICE_THEMES.map((t) => {
              const active = currentTheme === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTheme(t.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-600/20 border-indigo-400 shadow-md'
                      : 'bg-slate-800/60 border-white/5 hover:bg-slate-800'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl border border-white/20 shrink-0 flex items-center justify-center"
                    style={{ background: t.previewBg }}
                  >
                    {active && <Check className="w-4 h-4 text-white drop-shadow" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">{t.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{t.subtitle}</div>
                  </div>
                </button>
              )
            })}

            {/* Auto-Save Status + JSON Backup / Restore */}
            <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-[10px] text-emerald-300">
                <span className="font-semibold">💾 Auto-saved (Server + Browser)</span>
                {backupMsg && <span className="text-amber-300">{backupMsg}</span>}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="flex-1 py-1.5 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-1.5 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Import JSON
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'decor' && (
          <div className="space-y-3">
            {/* Category / Theme Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {DECOR_CATEGORIES.map((cat) => {
                const isCatActive = decorCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    onClick={() => setDecorCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer border ${
                      isCatActive
                        ? 'bg-amber-500 text-slate-950 border-amber-300 shadow'
                        : 'bg-slate-800/80 text-slate-300 border-white/10 hover:bg-slate-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>

            {activeDecorTool?.mode === 'place' ? (
              <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-[11px] text-emerald-200 leading-snug">
                <strong className="text-emerald-300">พร้อมวางแล้ว!</strong> คลิกซ้ายบนพื้นออฟฟิศเพื่อวางลง Map (คลิกขวาหรือกด Stop เพื่อหยุด)
              </div>
            ) : (
              <p className="text-[11px] text-slate-400">
                เลือกของตกแต่งด้านล่าง แล้ว <strong className="text-amber-300">คลิกบนแผนที่</strong> เพื่อวางลงออฟฟิศได้เลย
              </p>
            )}

            <div className="grid grid-cols-2 gap-2">
              {DECOR_CATALOG.filter(
                (item) => decorCategory === 'all' || item.category === decorCategory
              ).map((item) => {
                const isSelected =
                  activeDecorTool?.mode === 'place' && activeDecorTool.itemType === item.type
                return (
                  <button
                    key={item.type}
                    onClick={() =>
                      onSelectDecorTool(
                        isSelected ? null : { mode: 'place', itemType: item.type }
                      )
                    }
                    className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow'
                        : 'bg-slate-800/60 border-white/5 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <span className="text-xl mb-1">{item.emoji}</span>
                    <span className="text-[11px] font-semibold text-center leading-tight">
                      {item.name}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Erase & Clear Controls */}
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    onSelectDecorTool(
                      activeDecorTool?.mode === 'erase' ? null : { mode: 'erase' }
                    )
                  }
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeDecorTool?.mode === 'erase'
                      ? 'bg-rose-600 text-white border-rose-400'
                      : 'bg-slate-800 hover:bg-slate-700 text-rose-400 border-white/10'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  {activeDecorTool?.mode === 'erase' ? 'Erasing (Click item)' : 'Remove Item'}
                </button>

                {activeDecorTool && (
                  <button
                    onClick={() => onSelectDecorTool(null)}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-white/10 cursor-pointer"
                  >
                    Stop
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>Placed items: {placedCount} / 80</span>
                {placedCount > 0 && (
                  <button
                    onClick={onClearFurniture}
                    className="text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear all
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'desk' && (
          <div className="space-y-4">
            {!targetDeskId ? (
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/10 text-center space-y-2">
                <div className="text-2xl">💻</div>
                <div className="text-xs font-bold text-white">No Desk Selected</div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Walk near any empty desk in the <strong className="text-indigo-300">Open Workspace</strong> to claim and style it as your own!
                </p>
                {nearbyDesk?.ownerName && (
                  <div className="text-[11px] text-amber-400 font-semibold pt-1">
                    Nearby desk belongs to {nearbyDesk.ownerName}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">
                      {myOwnedDesk ? 'Your Claimed Desk' : 'Available Nearby Desk'}
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5">
                      Station #{targetDeskId.replace('desk-', '')}
                    </div>
                  </div>
                  {myOwnedDesk ? (
                    <button
                      onClick={() => onUnclaimDesk(myOwnedDesk.deskId)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-rose-300 text-[10px] font-semibold border border-white/10 cursor-pointer"
                    >
                      Unclaim
                    </button>
                  ) : (
                    <button
                      onClick={() => onCustomizeDesk(targetDeskId, effectiveColor, effectiveAcc)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Claim Desk
                    </button>
                  )}
                </div>

                {/* Desk Color Picker */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Desk Surface Color
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {DESK_COLORS.map((dc) => (
                      <button
                        key={dc.id}
                        onClick={() => {
                          setSelectedColor(dc.id)
                          onCustomizeDesk(targetDeskId, dc.id, effectiveAcc)
                        }}
                        title={dc.name}
                        className={`h-9 rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                          effectiveColor === dc.id
                            ? 'border-indigo-400 scale-105 shadow-lg'
                            : 'border-white/15 hover:scale-105'
                        }`}
                        style={{ backgroundColor: dc.swatch }}
                      >
                        {effectiveColor === dc.id && (
                          <Check className={`w-4 h-4 ${dc.id === 'white' || dc.id === 'pink' || dc.id === 'mint' ? 'text-slate-900' : 'text-white'}`} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Desk Setup / Accessory */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Desk Setup &amp; Accessories
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {DESK_ACCESSORIES.map((acc) => (
                      <button
                        key={acc.id}
                        onClick={() => {
                          setSelectedAcc(acc.id)
                          onCustomizeDesk(targetDeskId, effectiveColor, acc.id)
                        }}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          effectiveAcc === acc.id
                            ? 'bg-emerald-600/20 border-emerald-400 text-white'
                            : 'bg-slate-800/60 border-white/5 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="text-base">{acc.emoji}</span>
                        <span className="text-[11px] font-semibold truncate">{acc.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
