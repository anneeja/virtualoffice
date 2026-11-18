import { useState, useEffect } from 'react'
import { GameCanvas } from './components/GameCanvas'
import { VideoOverlay } from './components/VideoOverlay'
import { BottomToolbar } from './components/BottomToolbar'
import { ChatPanel } from './components/ChatPanel'
import { ParticipantsModal } from './components/ParticipantsModal'
import { LobbyModal } from './components/LobbyModal'
import { useMultiplayer } from './hooks/useMultiplayer'
import { useWebRTC } from './hooks/useWebRTC'
import { EventBus } from './game/EventBus'
import { MapPin } from 'lucide-react'

export function App() {
  const [isJoined, setIsJoined] = useState(false)
  const [userName, setUserName] = useState('')
  const [userAvatar, setUserAvatar] = useState('char1')

  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  // WebRTC Audio/Video Hook
  const {
    peerId,
    localStream,
    isMuted,
    isVideoOff,
    isScreenSharing,
    remoteStreams,
    toggleMute,
    toggleVideo,
    toggleScreenShare,
    updateProximityAudio,
  } = useWebRTC(isJoined)

  // Realtime Socket.io Multiplayer Hook
  const {
    isConnected,
    myId,
    players,
    currentZone,
    messages,
    zoneNotice,
    localPosRef,
    toggleMedia,
    sendMessage,
  } = useMultiplayer(userName, userAvatar, peerId, isJoined)

  // Track unread messages when chat is closed
  useEffect(() => {
    if (!isChatOpen && messages.length > 0) {
      setUnreadCount((prev) => prev + 1)
    }
  }, [messages, isChatOpen])

  const handleOpenChat = () => {
    setIsChatOpen((prev) => !prev)
    setUnreadCount(0)
  }

  // Periodic Proximity Check Loop (every 150ms)
  useEffect(() => {
    if (!isJoined) return

    const interval = setInterval(() => {
      const { x, y, zone } = localPosRef.current
      updateProximityAudio(x, y, zone, players)
    }, 150)

    return () => clearInterval(interval)
  }, [isJoined, players, updateProximityAudio, localPosRef])

  // Continuously sync remote players to Phaser Game Scene
  useEffect(() => {
    if (!isJoined) return

    const syncToScene = () => {
      if (Object.keys(players).length > 0 && myId) {
        EventBus.emit('remote-players-sync', players, myId)
      }
    }

    EventBus.on('request-players-sync', syncToScene)
    EventBus.on('scene-ready', syncToScene)

    syncToScene()

    return () => {
      EventBus.off('request-players-sync', syncToScene)
      EventBus.off('scene-ready', syncToScene)
    }
  }, [isJoined, players, myId])

  // Sync mute / video state changes to socket
  const handleToggleMute = () => {
    toggleMute()
    toggleMedia({ isMuted: !isMuted })
  }

  const handleToggleVideo = () => {
    toggleVideo()
    toggleMedia({ isVideoOff: !isVideoOff })
  }

  const handleToggleScreenShare = () => {
    toggleScreenShare()
    toggleMedia({ isScreenSharing: !isScreenSharing })
  }

  const handleJoin = (name: string, avatar: string) => {
    setUserName(name)
    setUserAvatar(avatar)
    setIsJoined(true)
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none">
      {/* 1. Welcome / Setup Lobby Modal */}
      {!isJoined && <LobbyModal onJoin={handleJoin} />}

      {/* 2. Main 2D Virtual Office Canvas (Phaser 3) */}
      {isJoined && (
        <>
          <GameCanvas userName={userName} userAvatar={userAvatar} />

          {/* Zone Entry Notification Toast */}
          {zoneNotice && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-40 bg-indigo-600/90 backdrop-blur-md text-white px-5 py-2 rounded-full font-semibold text-xs shadow-xl flex items-center gap-2 border border-indigo-400/30 animate-bounce">
              <MapPin className="w-4 h-4 text-indigo-200" />
              <span>{zoneNotice}</span>
            </div>
          )}

          {/* 3. Floating Video Feeds (Proximity Avatars) */}
          <VideoOverlay
            localStream={localStream}
            isMuted={isMuted}
            isVideoOff={isVideoOff}
            isScreenSharing={isScreenSharing}
            userName={userName}
            currentZone={currentZone}
            remoteStreams={remoteStreams}
            players={players}
          />

          {/* 4. Bottom Controls Toolbar */}
          <BottomToolbar
            isConnected={isConnected}
            isMuted={isMuted}
            isVideoOff={isVideoOff}
            isScreenSharing={isScreenSharing}
            currentZone={currentZone}
            activeParticipantsCount={Object.keys(players).length || 1}
            isChatOpen={isChatOpen}
            unreadCount={unreadCount}
            onToggleMute={handleToggleMute}
            onToggleVideo={handleToggleVideo}
            onToggleScreenShare={handleToggleScreenShare}
            onToggleChat={handleOpenChat}
            onToggleParticipants={() => setIsParticipantsOpen((prev) => !prev)}
          />

          {/* 5. Chat Sidebar / Drawer */}
          <ChatPanel
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            messages={messages}
            currentZone={currentZone}
            myId={myId}
            onSendMessage={sendMessage}
          />

          {/* 6. Active Participants Modal */}
          <ParticipantsModal
            isOpen={isParticipantsOpen}
            onClose={() => setIsParticipantsOpen(false)}
            players={players}
            myId={myId}
          />
        </>
      )}
    </div>
  )
}

export default App
