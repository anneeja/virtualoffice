import { useState, useEffect } from 'react'
import { GameCanvas } from './components/GameCanvas'
import { VideoOverlay } from './components/VideoOverlay'
import { BottomToolbar } from './components/BottomToolbar'
import { ChatPanel } from './components/ChatPanel'
import { ParticipantsModal } from './components/ParticipantsModal'
import { LobbyModal } from './components/LobbyModal'
import { ArcadeModal } from './components/ArcadeModal'
import { useMultiplayer } from './hooks/useMultiplayer'
import { useWebRTC } from './hooks/useWebRTC'
import { EventBus } from './game/EventBus'
import { MapPin, Gamepad2 } from 'lucide-react'

interface NearbyStation {
  id: string
  label: string
  gameType: 'snake' | 'xo' | 'reflex'
}

export function App() {
  const [isJoined, setIsJoined] = useState(false)
  const [userName, setUserName] = useState('')
  const [userAvatar, setUserAvatar] = useState('char1')

  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false)
  const [isArcadeOpen, setIsArcadeOpen] = useState(false)
  const [arcadeGameType, setArcadeGameType] = useState<'snake' | 'xo' | 'reflex'>('xo')
  const [nearbyStation, setNearbyStation] = useState<NearbyStation | null>(null)
  const [readMsgCount, setReadMsgCount] = useState(0)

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
    xoState,
    snakeLeaderboard,
    reflexState,
    toggleMedia,
    sendMessage,
    sendEmote,
    setActiveGameStatus,
    joinXO,
    leaveXO,
    makeXOMove,
    resetXO,
    submitSnakeScore,
    joinReflex,
    leaveReflex,
    startReflex,
    clickReflex,
    resetReflex,
  } = useMultiplayer(userName, userAvatar, peerId, isJoined)

  const unreadCount = isChatOpen ? 0 : Math.max(0, messages.length - readMsgCount)

  const handleOpenChat = () => {
    setReadMsgCount(messages.length)
    setIsChatOpen((prev) => !prev)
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

  // Listen to interactive mini-game station events from Phaser
  useEffect(() => {
    const handleOpenMiniGame = (gameType: 'snake' | 'xo' | 'reflex') => {
      setArcadeGameType(gameType || 'xo')
      setIsArcadeOpen(true)
    }
    const handleNearbyStation = (station: NearbyStation | null) => {
      setNearbyStation(station)
    }

    EventBus.on('open-minigame', handleOpenMiniGame)
    EventBus.on('nearby-station-changed', handleNearbyStation)

    return () => {
      EventBus.off('open-minigame', handleOpenMiniGame)
      EventBus.off('nearby-station-changed', handleNearbyStation)
    }
  }, [])

  // Pause office movement keys & update status icon while playing a mini-game
  useEffect(() => {
    if (!isJoined) return
    EventBus.emit('set-game-input-enabled', !isArcadeOpen)
    setActiveGameStatus(isArcadeOpen ? arcadeGameType : null)
  }, [isArcadeOpen, arcadeGameType, isJoined, setActiveGameStatus])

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

          {/* Interactive Nearby Game Station Banner */}
          {nearbyStation && !isArcadeOpen && (
            <button
              onClick={() => {
                setArcadeGameType(nearbyStation.gameType)
                setIsArcadeOpen(true)
              }}
              className="absolute bottom-24 left-1/2 -translate-x-1/2 z-40 bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-full font-bold text-xs shadow-xl flex items-center gap-2 border border-amber-300 transition-all cursor-pointer animate-bounce"
            >
              <Gamepad2 className="w-4 h-4" />
              <span>Press E or Click to Play: {nearbyStation.label}</span>
            </button>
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
            isArcadeOpen={isArcadeOpen}
            unreadCount={unreadCount}
            onToggleMute={handleToggleMute}
            onToggleVideo={handleToggleVideo}
            onToggleScreenShare={handleToggleScreenShare}
            onToggleChat={handleOpenChat}
            onToggleArcade={() => setIsArcadeOpen((prev) => !prev)}
            onToggleParticipants={() => setIsParticipantsOpen((prev) => !prev)}
            onSendEmote={sendEmote}
          />

          {/* 5. Chat Sidebar / Drawer */}
          <ChatPanel
            isOpen={isChatOpen}
            onClose={() => {
              setReadMsgCount(messages.length)
              setIsChatOpen(false)
            }}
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

          {/* 7. Office Mini-Games Arcade Modal */}
          <ArcadeModal
            isOpen={isArcadeOpen}
            activeTab={arcadeGameType}
            onSelectTab={setArcadeGameType}
            onClose={() => setIsArcadeOpen(false)}
            myId={myId}
            xoState={xoState}
            snakeLeaderboard={snakeLeaderboard}
            reflexState={reflexState}
            onJoinXO={joinXO}
            onLeaveXO={leaveXO}
            onMakeXOMove={makeXOMove}
            onResetXO={resetXO}
            onSubmitSnakeScore={submitSnakeScore}
            onJoinReflex={joinReflex}
            onLeaveReflex={leaveReflex}
            onStartReflex={startReflex}
            onClickReflex={clickReflex}
            onResetReflex={resetReflex}
          />
        </>
      )}
    </div>
  )
}

export default App
