import { useEffect, useRef } from 'react'
import type { PeerStreamData } from '../hooks/useWebRTC'
import type { Player } from '../hooks/useMultiplayer'
import { Mic, MicOff, Video, VideoOff, Wifi, MapPin } from 'lucide-react'

interface VideoOverlayProps {
  localStream: MediaStream | null
  isMuted: boolean
  isVideoOff: boolean
  isScreenSharing: boolean
  userName: string
  currentZone: string
  remoteStreams: Record<string, PeerStreamData>
  players: Record<string, Player>
}

// Sub-component for individual video stream element
const VideoTile = ({
  stream,
  name,
  isMuted,
  isVideoOff,
  distance: _distance,
  volume,
  zone,
  isWhisper = false,
  isLocal = false,
}: {
  stream: MediaStream | null
  name: string
  isMuted?: boolean
  isVideoOff?: boolean
  distance?: number
  volume?: number
  zone?: string | null
  isWhisper?: boolean
  isLocal?: boolean
}) => {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-white/10 bg-slate-900/80 backdrop-blur-md transition-all duration-300 w-28 h-20 sm:w-48 sm:h-36 flex flex-col justify-between p-1.5 sm:p-2 shrink-0">
      {/* Video Element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal} // Always mute local video playback to avoid feedback loop
        className={`absolute inset-0 w-full h-full object-cover rounded-xl ${
          isVideoOff ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Fallback Avatar Placeholder when camera is off */}
      {isVideoOff && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950">
          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-indigo-500/30 border border-indigo-400 flex items-center justify-center text-indigo-300 font-bold text-xs sm:text-lg">
            {name.slice(0, 2).toUpperCase()}
          </div>
          <span className="hidden sm:inline text-xs text-slate-400 mt-2">Camera Off</span>
        </div>
      )}

      {/* Top Badges */}
      <div className="relative z-10 flex items-center justify-between gap-1">
        {isWhisper ? (
          <span className="flex items-center gap-1 text-[10px] font-bold bg-purple-600/85 backdrop-blur px-2 py-0.5 rounded-full text-white border border-purple-300/40">
            🤫 Whisper
          </span>
        ) : zone ? (
          <span className="flex items-center gap-1 text-[10px] font-medium bg-black/60 backdrop-blur px-2 py-0.5 rounded-full text-slate-200 border border-white/10">
            <MapPin className="w-2.5 h-2.5 text-indigo-400" />
            {zone}
          </span>
        ) : <div />}

        {!isLocal && volume !== undefined && (
          <div
            className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full backdrop-blur border"
            style={{
              backgroundColor: volume > 0.5 ? 'rgba(34, 197, 94, 0.2)' : 'rgba(234, 179, 8, 0.2)',
              borderColor: volume > 0.5 ? 'rgba(34, 197, 94, 0.4)' : 'rgba(234, 179, 8, 0.4)',
              color: volume > 0.5 ? '#86efac' : '#fde047',
            }}
          >
            <Wifi className="w-2.5 h-2.5" />
            {Math.round(volume * 100)}%
          </div>
        )}
      </div>

      {/* Bottom Info Bar */}
      <div className="relative z-10 flex items-center justify-between bg-black/70 backdrop-blur-md px-2 py-1 rounded-lg border border-white/5">
        <span className="text-xs font-semibold text-white truncate max-w-[100px]">
          {name} {isLocal && '(You)'}
        </span>
        <div className="flex items-center gap-1">
          {isMuted ? (
            <MicOff className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <Mic className="w-3.5 h-3.5 text-emerald-400" />
          )}
          {isVideoOff ? (
            <VideoOff className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <Video className="w-3.5 h-3.5 text-indigo-400" />
          )}
        </div>
      </div>
    </div>
  )
}

export const VideoOverlay = ({
  localStream,
  isMuted,
  isVideoOff,
  userName,
  currentZone,
  remoteStreams,
  players,
}: VideoOverlayProps) => {
  // Filter active peers that are nearby or in the same private zone
  const activePeers = Object.values(remoteStreams).filter((s) => s.isProximityActive)

  return (
    <>
      {/* Top Floating Video Strip for nearby teammates */}
      {activePeers.length > 0 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 p-2 bg-slate-950/60 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl overflow-x-auto max-w-[90vw]">
          {activePeers.map((peer) => {
            // Find player data matching this peerId
            const player = Object.values(players).find((p) => p.peerId === peer.peerId)
            const pName = player?.name || 'Co-worker'
            const pMuted = player?.isMuted ?? false
            const pVideoOff = player?.isVideoOff ?? false
            const pZone = player?.zone || null

            return (
              <VideoTile
                key={peer.peerId}
                stream={peer.stream}
                name={pName}
                isMuted={pMuted}
                isVideoOff={pVideoOff}
                distance={peer.distance}
                volume={peer.volume}
                zone={pZone}
                isWhisper={peer.isWhisperActive}
              />
            )
          })}
        </div>
      )}

      {/* Local Video Preview (Top-right under zoom on mobile so joystick stays clear, bottom-left on desktop) */}
      <div className="absolute top-14 right-3 sm:top-auto sm:bottom-20 sm:left-4 sm:right-auto z-30">
        <VideoTile
          stream={localStream}
          name={userName}
          isMuted={isMuted}
          isVideoOff={isVideoOff}
          zone={currentZone}
          isLocal={true}
        />
      </div>
    </>
  )
}
