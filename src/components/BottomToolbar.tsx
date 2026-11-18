import { Mic, MicOff, Video, VideoOff, MonitorUp, MessageSquare, Users, Sparkles, MapPin } from 'lucide-react'

interface BottomToolbarProps {
  isConnected?: boolean
  isMuted: boolean
  isVideoOff: boolean
  isScreenSharing: boolean
  currentZone: string
  activeParticipantsCount: number
  isChatOpen: boolean
  unreadCount: number
  onToggleMute: () => void
  onToggleVideo: () => void
  onToggleScreenShare: () => void
  onToggleChat: () => void
  onToggleParticipants: () => void
}

export const BottomToolbar = ({
  isConnected = true,
  isMuted,
  isVideoOff,
  isScreenSharing,
  currentZone,
  activeParticipantsCount,
  isChatOpen,
  unreadCount,
  onToggleMute,
  onToggleVideo,
  onToggleScreenShare,
  onToggleChat,
  onToggleParticipants,
}: BottomToolbarProps) => {
  return (
    <footer className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 sm:gap-3 bg-slate-900/90 backdrop-blur-xl px-4 py-2.5 rounded-2xl border border-white/10 shadow-2xl">
      {/* Connection Status Badge */}
      <div
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold ${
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
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-white/5 text-xs font-medium text-slate-300 mr-2">
        <MapPin className="w-3.5 h-3.5 text-indigo-400" />
        <span>{currentZone}</span>
      </div>

      <div className="h-6 w-[1px] bg-white/10 hidden md:block" />

      {/* Mic Button */}
      <button
        onClick={onToggleMute}
        className={`flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200 cursor-pointer ${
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
        className={`flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200 cursor-pointer ${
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
        className={`flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200 cursor-pointer ${
          isScreenSharing
            ? 'bg-emerald-500/30 hover:bg-emerald-500/40 text-emerald-300 border border-emerald-400'
            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10'
        }`}
        title="Share Screen"
      >
        <MonitorUp className="w-5 h-5" />
      </button>

      <div className="h-6 w-[1px] bg-white/10" />

      {/* Chat Toggle Button */}
      <button
        onClick={onToggleChat}
        className={`relative flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200 cursor-pointer ${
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
        className="flex items-center gap-1.5 px-3 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 transition-all cursor-pointer text-xs font-semibold"
        title="Active Coworkers"
      >
        <Users className="w-4 h-4 text-indigo-400" />
        <span>{activeParticipantsCount}</span>
      </button>

      {/* Keyboard Controls Hint */}
      <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/60 border border-white/5 text-[11px] text-slate-400 ml-2">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span>Use <kbd className="px-1 py-0.5 bg-slate-800 rounded text-slate-200">WASD</kbd> to walk</span>
      </div>
    </footer>
  )
}
