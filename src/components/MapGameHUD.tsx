import { useEffect, useState } from 'react'
import { Star, Footprints, Timer, Trophy, Square, Zap, Flag, Car } from 'lucide-react'
import type { MapGameState, Player } from '../hooks/useMultiplayer'

interface MapGameHUDProps {
  mapGameState: MapGameState
  mapGameClockOffsetMs: number
  mapGameNotice: string | null
  myId: string
  players: Record<string, Player>
  isInKart: boolean
  onToggleKart: () => void
  onStartGame: (mode: 'star-rush' | 'tag' | 'race') => void
  onStopGame: () => void
}

export const MapGameHUD = ({
  mapGameState,
  mapGameClockOffsetMs,
  mapGameNotice,
  myId,
  players,
  isInKart,
  onToggleKart,
  onStartGame,
  onStopGame,
}: MapGameHUDProps) => {
  const [nowTick, setNowTick] = useState(() => Date.now())

  useEffect(() => {
    if (mapGameState.phase !== 'playing') return
    const timer = window.setInterval(() => setNowTick(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [mapGameState.phase])

  const playerCount = Math.max(1, Object.keys(players).length)
  const remainingSec =
    mapGameState.phase === 'playing'
      ? Math.max(0, Math.ceil((mapGameState.endsAt - (nowTick + mapGameClockOffsetMs)) / 1000))
      : 0

  const rankedScores = Object.values(mapGameState.scores || {}).sort((a, b) => b.score - a.score)
  const totalCheckpoints = mapGameState.checkpoints?.length || 8
  const itPlayerName =
    (mapGameState.itPlayerId &&
      (players[mapGameState.itPlayerId]?.name || mapGameState.scores[mapGameState.itPlayerId]?.name)) ||
    '...'
  const isMeIt = Boolean(myId && mapGameState.itPlayerId === myId)

  return (
    <div className="flex flex-col gap-2 items-start">
      {mapGameState.phase === 'idle' && (
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 backdrop-blur-xl px-2.5 py-1.5 rounded-2xl border border-white/10 shadow-xl">
          <button
            type="button"
            onClick={onToggleKart}
            className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
              isInKart
                ? 'bg-red-500 hover:bg-red-400 text-white border-red-300 shadow-md shadow-red-500/30'
                : 'bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 border-sky-400/35'
            }`}
            title="กด K เพื่อขึ้น/ลงรถ Go-Kart (กด Shift ค้าง = Nitro Turbo!)"
          >
            <Car className="w-3.5 h-3.5" />
            {isInKart ? 'ลงจาก Go-Kart (K)' : 'ขับ Go-Kart (K)'}
          </button>

          <span className="text-[11px] font-bold text-slate-400 hidden sm:inline px-0.5">|</span>

          <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            เล่น:
          </span>
          <button
            type="button"
            onClick={() => onStartGame('star-rush')}
            className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 border border-amber-400/35 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
            title="วิ่งเก็บดาวทั่วออฟฟิศ (เล่นคนเดียวหรือหลายคนก็ได้!)"
          >
            <Star className="w-3.5 h-3.5 text-amber-300" />
            เก็บดาว
          </button>
          <button
            type="button"
            onClick={() => onStartGame('race')}
            className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-400/35 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
            title="ขับ Go-Kart แข่งผ่าน 8 จุดทั่วออฟฟิศ!"
          >
            <Flag className="w-3.5 h-3.5 text-emerald-300" />
            แข่ง Go-Kart
          </button>
          <button
            type="button"
            onClick={() => onStartGame('tag')}
            className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              playerCount >= 2
                ? 'bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 border-rose-400/35'
                : 'bg-slate-800/70 hover:bg-slate-800 text-slate-400 border-white/10'
            }`}
            title="วิ่งไล่จับในออฟฟิศ (ต้องมี 2 คนขึ้นไป)"
          >
            <Footprints className="w-3.5 h-3.5 text-rose-300" />
            วิ่งไล่จับ ({playerCount >= 2 ? 'พร้อม!' : '2+'})
          </button>
          {isInKart && (
            <span className="text-[10px] text-amber-300 font-semibold pl-1">
              🔥 กด <kbd className="px-1 py-0.5 bg-slate-800 rounded border border-white/10 text-white">Shift</kbd> เร่ง Nitro!
            </span>
          )}
        </div>
      )}

      {mapGameState.phase === 'playing' && (
        <div className="min-w-[235px] max-w-xs bg-slate-900/95 backdrop-blur-xl p-3 rounded-2xl border border-amber-400/40 shadow-2xl space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              {mapGameState.mode === 'star-rush' ? (
                <>
                  <Star className="w-4 h-4 text-amber-400" />
                  <span>Star Rush</span>
                </>
              ) : mapGameState.mode === 'race' ? (
                <>
                  <Flag className="w-4 h-4 text-emerald-400" />
                  <span>Go-Kart Race</span>
                </>
              ) : (
                <>
                  <Footprints className="w-4 h-4 text-rose-400" />
                  <span>วิ่งไล่จับ (Tag!)</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleKart}
                className={`px-1.5 py-0.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                  isInKart
                    ? 'bg-red-500/30 border-red-400/60 text-red-100'
                    : 'bg-slate-800 border-white/10 text-slate-300'
                }`}
                title="ขึ้น/ลง Go-Kart (K)"
              >
                🏎️ {isInKart ? 'ON' : 'OFF'}
              </button>
              <span
                className={`px-2 py-0.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 ${
                  remainingSec <= 10 ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-800 text-amber-300'
                }`}
              >
                <Timer className="w-3 h-3" />
                {remainingSec}s
              </span>
              <button
                type="button"
                onClick={onStopGame}
                className="p-1 rounded-lg bg-slate-800 hover:bg-rose-600/80 text-slate-300 hover:text-white cursor-pointer transition-colors"
                title="หยุดเกม"
              >
                <Square className="w-3 h-3" />
              </button>
            </div>
          </div>

          {mapGameState.mode === 'tag' && (
            <div
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${
                isMeIt
                  ? 'bg-rose-600/30 border-rose-400 text-rose-100 animate-pulse'
                  : 'bg-emerald-600/20 border-emerald-400/40 text-emerald-200'
              }`}
            >
              {isMeIt
                ? '👹 คุณเป็นยักษ์! รีบวิ่งไปชนตัวเพื่อนเพื่อแปะ!'
                : `🏃 หนี ${itPlayerName} ให้ไว! (กด Shift วิ่ง)`}
            </div>
          )}

          {(mapGameState.mode === 'star-rush' || mapGameState.mode === 'race') && (
            <div className="space-y-1">
              <div className="text-[10px] text-slate-400">
                {mapGameState.mode === 'race'
                  ? `ขับผ่านวงแหวน 🏁 ให้ครบ ${totalCheckpoints} จุด! (Shift = Nitro 🔥)`
                  : '⭐ +1 | 🌟 +3 (กด Shift วิ่งไว / ขับรถได้!)'}
              </div>
              {rankedScores.slice(0, 4).map((entry, idx) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between text-[11px] px-2 py-1 rounded-lg ${
                    entry.id === myId ? 'bg-indigo-600/35 text-white font-bold' : 'bg-slate-800/60 text-slate-300'
                  }`}
                >
                  <span className="truncate">
                    #{idx + 1} {entry.name}
                  </span>
                  <span className="font-mono font-bold text-amber-300">
                    {mapGameState.mode === 'race'
                      ? `${entry.score}/${totalCheckpoints} 🏁`
                      : `${entry.score} ⭐`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {mapGameState.phase === 'finished' && (
        <div className="min-w-[240px] max-w-xs bg-slate-900/95 backdrop-blur-xl p-3 rounded-2xl border border-emerald-400/45 shadow-2xl space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
            <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{mapGameState.winnerSummary || 'จบเกมแล้ว!'}</span>
          </div>
          {(mapGameState.mode === 'star-rush' || mapGameState.mode === 'race') && rankedScores.length > 0 && (
            <div className="space-y-1">
              {rankedScores.slice(0, 3).map((entry, idx) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between text-[11px] px-2 py-0.5 rounded bg-slate-800/70 text-slate-200"
                >
                  <span className="truncate">
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'} {entry.name}
                  </span>
                  <span className="font-mono font-bold text-amber-300">
                    {mapGameState.mode === 'race' ? `${entry.score}/${totalCheckpoints}` : entry.score}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() =>
                onStartGame(
                  mapGameState.mode === 'tag' ? 'tag' : mapGameState.mode === 'race' ? 'race' : 'star-rush'
                )
              }
              className="flex-1 py-1 px-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer"
            >
              เล่นอีกครั้ง
            </button>
            <button
              type="button"
              onClick={onStopGame}
              className="py-1 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold cursor-pointer"
            >
              ปิด
            </button>
          </div>
        </div>
      )}

      {mapGameNotice && (
        <div className="bg-amber-950/95 border border-amber-400/50 text-amber-200 text-[11px] font-semibold px-3 py-1.5 rounded-xl shadow-lg max-w-xs">
          {mapGameNotice}
        </div>
      )}
    </div>
  )
}
