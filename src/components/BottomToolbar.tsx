import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  MessageSquare,
  Users,
  Sparkles,
  MapPin,
  Gamepad2,
  Paintbrush,
  Mic2,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  UserCog,
  Clapperboard,
} from 'lucide-react'

interface BottomToolbarProps {
  isConnected?: boolean
  isMuted: boolean
  isVideoOff: boolean
  isScreenSharing: boolean
  currentZone: string
  activeParticipantsCount: number
  isChatOpen: boolean
  isArcadeOpen: boolean
  isDecorateOpen: boolean
  isKaraokeOpen: boolean
  isKaraokePlaying?: boolean
  isCinemaOpen?: boolean
  isCinemaPlaying?: boolean
  isDancing?: boolean
  isBgmEnabled?: boolean
  isBgmOpen?: boolean
  isProfileOpen?: boolean
  memberUsername?: string | null
  unreadCount: number
  onToggleMute: () => void
  onToggleVideo: () => void
  onToggleScreenShare: () => void
  onToggleChat: () => void
  onToggleArcade: () => void
  onToggleDecorate: () => void
  onToggleKaraoke: () => void
  onToggleCinema?: () => void
  onToggleParticipants: () => void
  onSendEmote: (emoji: string) => void
  onToggleDance?: () => void
  onToggleBgm?: () => void
  onToggleBgmPanel?: () => void
  onToggleProfile?: () => void
}

const EMOTES = [
  { emoji: '👋', key: '1', label: 'Wave' },
  { emoji: '🎉', key: '2', label: 'Celebrate' },
  { emoji: '❤️', key: '3', label: 'Love' },
  { emoji: '☕', key: '4', label: 'Coffee Break' },
]

export const BottomToolbar = ({
  isConnected = true,
  isMuted,
  isVideoOff,
  isScreenSharing,
  currentZone,
  activeParticipantsCount,
  isChatOpen,
  isArcadeOpen,
  isDecorateOpen,
  isKaraokeOpen,
  isKaraokePlaying = false,
  isCinemaOpen = false,
  isCinemaPlaying = false,
  isDancing = false,
  isBgmEnabled = true,
  isBgmOpen = false,
  isProfileOpen = false,
  memberUsername = null,
  unreadCount,
  onToggleMute,
  onToggleVideo,
  onToggleScreenShare,
  onToggleChat,
  onToggleArcade,
  onToggleDecorate,
  onToggleKaraoke,
  onToggleCinema,
  onToggleParticipants,
  onSendEmote,
  onToggleDance,
  onToggleBgm,
  onToggleBgmPanel,
  onToggleProfile,
}: BottomToolbarProps) => {
  return (
    <footer className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 sm:gap-2.5 bg-slate-900/90 backdrop-blur-xl px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-2xl border border-white/10 shadow-2xl max-w-[97vw] overflow-x-auto">
      {/* Connection Status Badge */}
      <div
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold shrink-0 ${
          isConnected
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            : 'bg-rose-500/10 border-rose-500/30 text-rose-400 animate-pulse'
        }`}
        title={isConnected ? 'Connected to Server' : 'Connecting to Server...'}
      >
        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-rose-400'}`} />
        <span className="hidden sm:inline">{isConnected ? 'Online' : 'Offline'}</span>
      </div>

      {/* Current Zone Tag */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-white/5 text-xs font-medium text-slate-300 shrink-0">
        <MapPin className="w-3.5 h-3.5 text-indigo-400" />
        <span>{currentZone}</span>
      </div>

      <div className="h-6 w-[1px] bg-white/10 hidden md:block shrink-0" />

      {/* Mic Button */}
      <button
        onClick={onToggleMute}
        className={`flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all duration-200 cursor-pointer shrink-0 ${
          isMuted
            ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/40'
            : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-white/10'
        }`}
        title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
      >
        {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
      </button>

      {/* Camera Button */}
      <button
        onClick={onToggleVideo}
        className={`flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all duration-200 cursor-pointer shrink-0 ${
          isVideoOff
            ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/40'
            : 'bg-slate-800 hover:bg-slate-700 text-indigo-400 border border-white/10'
        }`}
        title={isVideoOff ? 'Turn Camera On' : 'Turn Camera Off'}
      >
        {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
      </button>

      {/* Screen Share Button */}
      <button
        onClick={onToggleScreenShare}
        className={`flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all duration-200 cursor-pointer shrink-0 ${
          isScreenSharing
            ? 'bg-emerald-500/30 hover:bg-emerald-500/40 text-emerald-300 border border-emerald-400'
            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10'
        }`}
        title="Share Screen"
      >
        <MonitorUp className="w-5 h-5" />
      </button>

      <div className="h-6 w-[1px] bg-white/10 shrink-0" />

      {/* Quick Emotes */}
      <div className="hidden sm:flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-white/5 shrink-0">
        {EMOTES.map((em) => (
          <button
            key={em.key}
            onClick={() => onSendEmote(em.emoji)}
            className="w-8 h-8 rounded-lg hover:bg-slate-800 active:scale-90 transition-all flex items-center justify-center text-base cursor-pointer"
            title={`${em.label} (Press ${em.key})`}
          >
            {em.emoji}
          </button>
        ))}
      </div>

      {/* Background Music Toggle + Customizer Pill */}
      {onToggleBgm && (
        <div className="flex items-center rounded-xl overflow-hidden border border-white/10 shrink-0">
          <button
            onClick={onToggleBgm}
            className={`flex items-center gap-1 px-2 h-10 sm:h-11 transition-all cursor-pointer text-xs font-semibold ${
              isBgmEnabled
                ? 'bg-sky-500/20 hover:bg-sky-500/30 text-sky-300'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
            }`}
            title={isBgmEnabled ? 'ปิดเพลงพื้นหลัง (Mute BGM)' : 'เปิดเพลงพื้นหลัง (Unmute BGM)'}
          >
            {isBgmEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          {onToggleBgmPanel && (
            <button
              onClick={onToggleBgmPanel}
              className={`flex items-center gap-1 px-2 h-10 sm:h-11 border-l border-white/10 transition-all cursor-pointer text-xs font-semibold ${
                isBgmOpen
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-800/90 hover:bg-slate-700 text-slate-300'
              }`}
              title="เลือกเพลงพื้นหลังเอง (Custom BGM / Upload MP3)"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">BGM</span>
            </button>
          )}
        </div>
      )}

      {/* Dance Toggle Button (Key Z) */}
      {onToggleDance && (
        <button
          onClick={onToggleDance}
          className={`flex items-center gap-1.5 px-2.5 h-10 sm:h-11 rounded-xl transition-all duration-200 cursor-pointer shrink-0 text-xs font-semibold ${
            isDancing
              ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-lg shadow-pink-500/35 animate-pulse'
              : 'bg-slate-800 hover:bg-slate-700 text-pink-300 border border-pink-500/30'
          }`}
          title="เต้น / หยุดเต้น (กด Z)"
        >
          <span className="text-base leading-none">💃</span>
          <span className="hidden lg:inline">{isDancing ? 'Dancing!' : 'Dance (Z)'}</span>
        </button>
      )}

      {/* Office Decorate & Theme Button */}
      <button
        onClick={onToggleDecorate}
        className={`flex items-center gap-1.5 px-3 h-10 sm:h-11 rounded-xl transition-all duration-200 cursor-pointer shrink-0 text-xs font-semibold ${
          isDecorateOpen
            ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30'
            : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30'
        }`}
        title="Decorate Office & Style Desk"
      >
        <Paintbrush className="w-4 h-4" />
        <span className="hidden md:inline">Decorate</span>
      </button>

      {/* Karaoke Room Button */}
      <button
        onClick={onToggleKaraoke}
        className={`relative flex items-center gap-1.5 px-3 h-10 sm:h-11 rounded-xl transition-all duration-200 cursor-pointer shrink-0 text-xs font-semibold ${
          isKaraokeOpen
            ? 'bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/30'
            : 'bg-slate-800 hover:bg-slate-700 text-fuchsia-300 border border-fuchsia-500/30'
        }`}
        title="Karaoke Lounge (YouTube / Spotify)"
      >
        <Mic2 className="w-4 h-4" />
        <span className="hidden md:inline">Karaoke</span>
        {isKaraokePlaying && (
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" />
        )}
      </button>

      {/* Cinema Room Button */}
      {onToggleCinema && (
        <button
          onClick={onToggleCinema}
          className={`relative flex items-center gap-1.5 px-3 h-10 sm:h-11 rounded-xl transition-all duration-200 cursor-pointer shrink-0 text-xs font-semibold ${
            isCinemaOpen
              ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
              : 'bg-slate-800 hover:bg-slate-700 text-rose-300 border border-rose-500/30'
          }`}
          title="Cinema Room (Netflix / HBO / Prime / Viu / iQIYI)"
        >
          <Clapperboard className="w-4 h-4" />
          <span className="hidden md:inline">Cinema</span>
          {isCinemaPlaying && (
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse shadow-sm shadow-rose-400" />
          )}
        </button>
      )}

      {/* Mini-Games Arcade Button */}
      <button
        onClick={onToggleArcade}
        className={`flex items-center gap-1.5 px-3 h-10 sm:h-11 rounded-xl transition-all duration-200 cursor-pointer shrink-0 text-xs font-semibold ${
          isArcadeOpen
            ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30'
            : 'bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30'
        }`}
        title="Open Office Mini-Games"
      >
        <Gamepad2 className="w-4 h-4" />
        <span className="hidden md:inline">Games</span>
      </button>

      {/* Chat Toggle Button */}
      <button
        onClick={onToggleChat}
        className={`relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all duration-200 cursor-pointer shrink-0 ${
          isChatOpen
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10'
        }`}
        title="Open Chat"
      >
        <MessageSquare className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Participants Button */}
      <button
        onClick={onToggleParticipants}
        className="flex items-center gap-1.5 px-3 h-10 sm:h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 transition-all cursor-pointer text-xs font-semibold shrink-0"
        title="Active Coworkers"
      >
        <Users className="w-4 h-4 text-indigo-400" />
        <span>{activeParticipantsCount}</span>
      </button>

      {/* Member / Switch Character Button */}
      {onToggleProfile && (
        <button
          onClick={onToggleProfile}
          className={`flex items-center gap-1.5 px-3 h-10 sm:h-11 rounded-xl transition-all duration-200 cursor-pointer shrink-0 text-xs font-semibold ${
            isProfileOpen
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10'
          }`}
          title={memberUsername ? `Member @${memberUsername} — เปลี่ยนตัวละคร / ออกจากระบบ` : 'เปลี่ยนตัวละคร / เข้าสู่ระบบสมาชิก'}
        >
          <UserCog className={`w-4 h-4 ${memberUsername ? 'text-emerald-400' : 'text-indigo-300'}`} />
          <span className="hidden md:inline max-w-[90px] truncate">
            {memberUsername ? `@${memberUsername}` : 'ตัวละคร'}
          </span>
        </button>
      )}

      {/* Keyboard Controls Hint */}
      <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/60 border border-white/5 text-[11px] text-slate-400 shrink-0">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span>
          <kbd className="px-1 py-0.5 bg-slate-800 rounded text-slate-200">WASD</kbd> Walk ·{' '}
          <kbd className="px-1 py-0.5 bg-slate-800 rounded text-slate-200">1-4</kbd> Emote
        </span>
      </div>
    </footer>
  )
}
