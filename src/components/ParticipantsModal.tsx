import type { Player } from '../hooks/useMultiplayer'
import { X, Mic, MicOff, Video, VideoOff, MapPin, UserCheck, Footprints, Navigation, MessageCircleHeart } from 'lucide-react'

interface ParticipantsModalProps {
  isOpen: boolean
  onClose: () => void
  players: Record<string, Player>
  myId: string
  myWhisperId: string | null
  autoNav: { mode: 'follow' | 'run'; targetId: string } | null
  onFollowPlayer: (targetId: string | null) => void
  onRunToPlayer: (targetId: string) => void
  onInviteWhisper: (targetId: string) => void
  onLeaveWhisper: () => void
}

export const ParticipantsModal = ({
  isOpen,
  onClose,
  players,
  myId,
  myWhisperId,
  autoNav,
  onFollowPlayer,
  onRunToPlayer,
  onInviteWhisper,
  onLeaveWhisper,
}: ParticipantsModalProps) => {
  if (!isOpen) return null

  const playerList = Object.values(players)
  const whisperMembers = myWhisperId
    ? playerList.filter((p) => p.whisperId === myWhisperId)
    : []

  return (
    <div className="absolute left-2 right-2 sm:left-auto sm:right-4 bottom-20 sm:w-96 z-40 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-4">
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

      {/* Active Whisper Huddle Card */}
      {myWhisperId && (
        <div className="mt-3 p-2.5 rounded-xl bg-purple-600/20 border border-purple-400/40 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-purple-300 flex items-center gap-1">
              🤫 Secret Whisper ({whisperMembers.length}/3)
            </div>
            <div className="text-[10px] text-purple-200/80 truncate mt-0.5">
              {whisperMembers.map((m) => m.name).join(', ')}
            </div>
          </div>
          <button
            onClick={onLeaveWhisper}
            className="px-2.5 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white text-[10px] font-bold shrink-0 cursor-pointer"
          >
            Leave
          </button>
        </div>
      )}

      <div className="mt-3 space-y-2 max-h-80 overflow-y-auto pr-1">
        {playerList.map((p) => {
          const isMe = p.id === myId
          const isFollowing = autoNav?.mode === 'follow' && autoNav.targetId === p.id
          const isSameWhisper = Boolean(myWhisperId && p.whisperId === myWhisperId)
          const whisperFull = whisperMembers.length >= 3

          return (
            <div
              key={p.id}
              className={`p-2.5 rounded-xl border space-y-2 ${
                isMe
                  ? 'bg-indigo-950/40 border-indigo-500/30'
                  : isSameWhisper
                  ? 'bg-purple-950/40 border-purple-500/40'
                  : 'bg-slate-800/50 border-white/5'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-indigo-600/40 border border-indigo-400/50 flex items-center justify-center text-xs font-bold text-indigo-200 shrink-0">
                    {p.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white flex items-center gap-1.5 truncate">
                      {p.name}
                      {isMe && (
                        <span className="text-[10px] text-indigo-400 font-normal">(You)</span>
                      )}
                      {p.whisperId && <span className="text-[11px]" title="In Whisper">🤫</span>}
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-2.5 h-2.5 text-slate-500" />
                      <span>{p.zone || 'Lobby'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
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

              {/* Action Buttons for Coworkers */}
              {!isMe && (
                <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-white/5">
                  <button
                    onClick={() => onRunToPlayer(p.id)}
                    className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-slate-900/80 hover:bg-sky-600/30 text-sky-300 border border-white/10 text-[10px] font-semibold transition-colors cursor-pointer"
                    title="Sprint to this person"
                  >
                    <Navigation className="w-3 h-3" />
                    Run To
                  </button>

                  <button
                    onClick={() => onFollowPlayer(isFollowing ? null : p.id)}
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-lg border text-[10px] font-semibold transition-colors cursor-pointer ${
                      isFollowing
                        ? 'bg-emerald-600 text-white border-emerald-400'
                        : 'bg-slate-900/80 hover:bg-emerald-600/30 text-emerald-300 border-white/10'
                    }`}
                    title={isFollowing ? 'Stop following' : 'Follow automatically'}
                  >
                    <Footprints className="w-3 h-3" />
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>

                  <button
                    onClick={() => onInviteWhisper(p.id)}
                    disabled={isSameWhisper || (Boolean(myWhisperId) && whisperFull)}
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-lg border text-[10px] font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-default ${
                      isSameWhisper
                        ? 'bg-purple-600 text-white border-purple-400'
                        : 'bg-slate-900/80 hover:bg-purple-600/30 text-purple-300 border-white/10'
                    }`}
                    title="Private 2-3 person whisper"
                  >
                    <MessageCircleHeart className="w-3 h-3" />
                    {isSameWhisper ? 'In Group' : 'Whisper'}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
