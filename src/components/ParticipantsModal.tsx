import type { Player } from '../hooks/useMultiplayer'
import { X, Mic, MicOff, Video, VideoOff, MapPin, UserCheck } from 'lucide-react'

interface ParticipantsModalProps {
  isOpen: boolean
  onClose: () => void
  players: Record<string, Player>
  myId: string
}

export const ParticipantsModal = ({
  isOpen,
  onClose,
  players,
  myId,
}: ParticipantsModalProps) => {
  if (!isOpen) return null

  const playerList = Object.values(players)

  return (
    <div className="absolute right-4 bottom-20 w-80 z-40 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-4 animate-in fade-in slide-in-from-right-4 duration-200">
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-indigo-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Online Coworkers ({playerList.length})
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 space-y-2 max-h-72 overflow-y-auto pr-1">
        {playerList.map((p) => {
          const isMe = p.id === myId
          return (
            <div
              key={p.id}
              className={`flex items-center justify-between p-2 rounded-xl border ${
                isMe
                  ? 'bg-indigo-950/40 border-indigo-500/30'
                  : 'bg-slate-800/50 border-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-600/40 border border-indigo-400/50 flex items-center justify-center text-xs font-bold text-indigo-200">
                  {p.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    {p.name}
                    {isMe && (
                      <span className="text-[10px] text-indigo-400 font-normal">
                        (You)
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-2.5 h-2.5 text-slate-500" />
                    <span>{p.zone || 'Lobby'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {p.isMuted ? (
                  <MicOff className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Mic className="w-3.5 h-3.5 text-emerald-400" />
                )}
                {p.isVideoOff ? (
                  <VideoOff className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Video className="w-3.5 h-3.5 text-indigo-400" />
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
