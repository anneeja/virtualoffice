import { useState, useEffect, useRef, useCallback } from 'react'
import { GameCanvas } from './components/GameCanvas'
import { VideoOverlay } from './components/VideoOverlay'
import { BottomToolbar } from './components/BottomToolbar'
import { ChatPanel } from './components/ChatPanel'
import { ParticipantsModal } from './components/ParticipantsModal'
import { LobbyModal } from './components/LobbyModal'
import { ArcadeModal } from './components/ArcadeModal'
import { DecoratePanel } from './components/DecoratePanel'
import KaraokeModal from './components/KaraokeModal'
import CinemaModal from './components/CinemaModal'
import { MapGameHUD } from './components/MapGameHUD'
import { MobileControls } from './components/MobileControls'
import { BgmPopover } from './components/BgmPopover'
import { ProfileModal } from './components/ProfileModal'
import { useMultiplayer } from './hooks/useMultiplayer'
import { useWebRTC } from './hooks/useWebRTC'
import { useBackgroundMusic } from './hooks/useBackgroundMusic'
import { EventBus } from './game/EventBus'
import {
  readStoredMemberSession,
  saveStoredMemberSession,
  fetchCurrentMember,
  type MemberSession,
  type CustomPetData,
} from './utils/memberApi'
import type { DecorItemType } from './game/themes'
import {
  MapPin,
  Gamepad2,
  ZoomIn,
  ZoomOut,
  Laptop,
  Footprints,
  Navigation,
  X,
  Mic2,
  Clapperboard,
} from 'lucide-react'

interface NearbyStation {
  id: string
  label: string
  gameType: 'snake' | 'xo' | 'reflex' | 'karaoke' | 'gokart' | 'cinema'
}

export function App() {
  const [isJoined, setIsJoined] = useState(false)
  const [userName, setUserName] = useState('')
  const [userAvatar, setUserAvatar] = useState('char1')
  const [memberSession, setMemberSession] = useState<MemberSession | null>(() => readStoredMemberSession())
  const [sessionNotice, setSessionNotice] = useState<string | null>(null)
  const [isProfileOpen, setIsProfileOpen] = useState(false)

  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false)
  const [isArcadeOpen, setIsArcadeOpen] = useState(false)
  const [arcadeGameType, setArcadeGameType] = useState<'snake' | 'xo' | 'reflex'>('xo')
  const [isKaraokeOpen, setIsKaraokeOpen] = useState(false)
  const [isKaraokeMinimized, setIsKaraokeMinimized] = useState(false)
  const [isCinemaOpen, setIsCinemaOpen] = useState(false)
  const [isCinemaMinimized, setIsCinemaMinimized] = useState(false)
  const [karaokeSeekOverride, setKaraokeSeekOverride] = useState<{
    trackId: string
    seconds: number
    nonce: number
  } | null>(null)
  const [isDecorateOpen, setIsDecorateOpen] = useState(false)
  const [isBgmOpen, setIsBgmOpen] = useState(false)
  const [decorateTab, setDecorateTab] = useState<'theme' | 'decor' | 'desk'>('theme')
  const [activeDecorTool, setActiveDecorTool] = useState<{ mode: 'place' | 'erase'; itemType?: DecorItemType } | null>(null)
  const [nearbyStation, setNearbyStation] = useState<NearbyStation | null>(null)
  const [nearbyDesk, setNearbyDesk] = useState<{ deskId: string; ownerId: string | null; ownerName: string | null } | null>(null)
  const [autoNav, setAutoNav] = useState<{ mode: 'follow' | 'run'; targetId: string } | null>(null)
  const [isInKart, setIsInKart] = useState(false)
  const [isDancing, setIsDancing] = useState(false)
  const [clickedPlayerId, setClickedPlayerId] = useState<string | null>(null)
  const [readMsgCount, setReadMsgCount] = useState(0)
  const [cameraZoom, setCameraZoom] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 0.85 : 1.15
  )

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
    startScreenShare,
    stopScreenShare,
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
    playersPosRef,
    xoState,
    snakeLeaderboard,
    reflexState,
    officeTheme,
    customFurniture,
    deskCustomizations,
    whisperInvite,
    whisperNotice,
    karaokeState,
    karaokeClockOffsetMs,
    cinemaState,
    cinemaClockOffsetMs,
    mapGameState,
    mapGameNotice,
    mapGameClockOffsetMs,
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
    changeOfficeTheme,
    clearCustomFurniture,
    restoreOfficeSnapshot,
    customizeDesk,
    unclaimDesk,
    inviteWhisper,
    acceptWhisper,
    declineWhisper,
    leaveWhisper,
    playKaraokeNow,
    addKaraokeQueue,
    nextKaraokeTrack,
    removeKaraokeQueue,
    stopKaraoke,
    syncKaraoke,
    playCinemaNow,
    addCinemaQueue,
    nextCinemaMovie,
    removeCinemaQueue,
    controlCinema,
    setCinemaHostScreen,
    stopCinema,
    syncCinema,
    startMapGame,
    stopMapGame,
    toggleLocalKart,
    toggleLocalDance,
    updateProfile,
  } = useMultiplayer(userName, userAvatar, peerId, isJoined, memberSession?.token)

  useEffect(() => {
    const initialToken = readStoredMemberSession()?.token
    if (!initialToken) return
    let cancelled = false
    fetchCurrentMember(initialToken)
      .then((member) => {
        if (cancelled) return
        if (member) {
          setMemberSession({ token: initialToken, member })
        } else {
          saveStoredMemberSession(null)
          setMemberSession(null)
          setSessionNotice(
            'เซสชันเดิมหมดอายุหรือเซิร์ฟเวอร์เพิ่งรีเซ็ต — กรุณาเข้าสู่ระบบหรือสมัครใหม่ (ชื่อและตัวละครล่าสุดยังคงจำไว้ให้แล้ว)'
          )
        }
      })
      .catch(() => {
        // Keep cached session if offline/reconnecting
      })
    return () => {
      cancelled = true
    }
  }, [])

  const isCinemaPlaying =
    Boolean(cinemaState.currentMovie?.isPlaying) || Boolean(cinemaState.hostSocketId)

  const {
    bgmConfig,
    isBgmEnabled,
    isBgmDucked,
    activeYoutubeEmbedUrl,
    youtubeIframeRef,
    toggleBgm,
    setVolume: setBgmVolume,
    selectPreset: selectBgmPreset,
    setCustomAudioFile: setBgmCustomFile,
    setCustomAudioUrl: setBgmCustomUrl,
  } = useBackgroundMusic(isJoined, Boolean(karaokeState.currentTrack) || isCinemaPlaying)

  const currentTrackRef = useRef(karaokeState.currentTrack)
  const dismissedTrackIdRef = useRef<string | null>(null)
  const isKaraokeOpenRef = useRef(isKaraokeOpen)
  const karaokeClockOffsetRef = useRef(karaokeClockOffsetMs)
  const isCinemaActiveRef = useRef(isCinemaPlaying)
  const isCinemaOpenRef = useRef(isCinemaOpen)
  const dismissedCinemaIdRef = useRef<string | null>(null)
  const currentCinemaIdRef = useRef<string | null>(cinemaState.currentMovie?.id || null)

  useEffect(() => {
    currentTrackRef.current = karaokeState.currentTrack
    isKaraokeOpenRef.current = isKaraokeOpen
    karaokeClockOffsetRef.current = karaokeClockOffsetMs
    isCinemaActiveRef.current = isCinemaPlaying
    isCinemaOpenRef.current = isCinemaOpen
    currentCinemaIdRef.current = cinemaState.currentMovie?.id || cinemaState.hostSocketId || null
  }, [
    karaokeState.currentTrack,
    isKaraokeOpen,
    karaokeClockOffsetMs,
    isCinemaPlaying,
    isCinemaOpen,
    cinemaState.currentMovie?.id,
    cinemaState.hostSocketId,
  ])

  useEffect(() => {
    const handleScreenEnded = () => {
      toggleMedia({ isScreenSharing: false })
      setCinemaHostScreen(false)
    }
    EventBus.on('local-screen-share-ended', handleScreenEnded)
    return () => {
      EventBus.off('local-screen-share-ended', handleScreenEnded)
    }
  }, [toggleMedia, setCinemaHostScreen])

  const cinemaHostStream: MediaStream | null = (() => {
    const hostId = cinemaState.hostSocketId
    if (!hostId) return null
    if (hostId === myId) return isScreenSharing ? localStream : null
    const hostPeerId = players[hostId]?.peerId
    if (!hostPeerId) return null
    return remoteStreams[hostPeerId]?.stream || null
  })()

  const handleStartTheaterShare = async () => {
    const ok = await startScreenShare()
    if (ok) {
      toggleMedia({ isScreenSharing: true })
      setCinemaHostScreen(true)
    }
  }

  const handleStopTheaterShare = async () => {
    await stopScreenShare()
    toggleMedia({ isScreenSharing: false })
    setCinemaHostScreen(false)
  }

  const triggerKaraokeSeekSync = useCallback(() => {
    syncKaraoke()
    const track = currentTrackRef.current
    if (!track) return
    const seconds = track.startedAt
      ? Math.max(0, Math.floor((Date.now() + karaokeClockOffsetRef.current - track.startedAt) / 1000))
      : 0
    setKaraokeSeekOverride((prev) => ({
      trackId: track.id,
      seconds,
      nonce: (prev?.nonce ?? 0) + 1,
    }))
  }, [syncKaraoke])

  const myWhisperId = (myId && players[myId]?.whisperId) || null
  const whisperMembers = myWhisperId
    ? Object.values(players).filter((p) => p.whisperId === myWhisperId)
    : []
  const clickedPlayer = clickedPlayerId ? players[clickedPlayerId] : null

  const unreadCount = isChatOpen ? 0 : Math.max(0, messages.length - readMsgCount)

  const handleOpenChat = () => {
    setReadMsgCount(messages.length)
    setIsChatOpen((prev) => !prev)
  }

  const playersRef = useRef(players)
  const myWhisperIdRef = useRef(myWhisperId)
  const myIdRef = useRef(myId)
  const officeThemeRef = useRef(officeTheme)
  const customFurnitureRef = useRef(customFurniture)
  const deskCustomizationsRef = useRef(deskCustomizations)

  useEffect(() => {
    playersRef.current = players
    myWhisperIdRef.current = myWhisperId
    myIdRef.current = myId
    officeThemeRef.current = officeTheme
    customFurnitureRef.current = customFurniture
    deskCustomizationsRef.current = deskCustomizations
  }, [players, myWhisperId, myId, officeTheme, customFurniture, deskCustomizations])

  // Periodic Proximity Check Loop (every 150ms) without tearing down timer on state updates
  useEffect(() => {
    if (!isJoined) return

    const interval = setInterval(() => {
      const { x, y, zone } = localPosRef.current
      updateProximityAudio(x, y, zone, playersRef.current, myWhisperIdRef.current, playersPosRef.current)
    }, 150)

    return () => clearInterval(interval)
  }, [isJoined, updateProximityAudio, localPosRef, playersPosRef])

  // Sync local whisper ring visual in Phaser
  useEffect(() => {
    if (!isJoined) return
    EventBus.emit('local-whisper-sync', myWhisperId)
  }, [isJoined, myWhisperId])

  // Sync Phaser scene when ready or when individual scene state updates
  useEffect(() => {
    if (!isJoined) return
    const syncAll = () => {
      if (Object.keys(playersRef.current).length > 0 && myIdRef.current) {
        EventBus.emit('remote-players-sync', playersRef.current, myIdRef.current)
      }
      EventBus.emit('office-theme-sync', officeThemeRef.current)
      EventBus.emit('custom-furniture-sync', customFurnitureRef.current)
      EventBus.emit('desks-sync', deskCustomizationsRef.current)
    }

    EventBus.on('request-players-sync', syncAll)
    EventBus.on('scene-ready', syncAll)
    return () => {
      EventBus.off('request-players-sync', syncAll)
      EventBus.off('scene-ready', syncAll)
    }
  }, [isJoined])

  useEffect(() => {
    if (!isJoined || !myId || Object.keys(players).length === 0) return
    EventBus.emit('remote-players-sync', players, myId)
  }, [isJoined, players, myId])

  useEffect(() => {
    if (!isJoined) return
    EventBus.emit('office-theme-sync', officeTheme)
  }, [isJoined, officeTheme])

  useEffect(() => {
    if (!isJoined) return
    EventBus.emit('custom-furniture-sync', customFurniture)
  }, [isJoined, customFurniture])

  useEffect(() => {
    if (!isJoined) return
    EventBus.emit('desks-sync', deskCustomizations)
  }, [isJoined, deskCustomizations])

  // Listen to interactive mini-game station, desk & zoom events from Phaser
  useEffect(() => {
    const handleOpenMiniGame = (
      gameType: 'snake' | 'xo' | 'reflex' | 'karaoke' | 'gokart' | 'cinema'
    ) => {
      if (gameType === 'gokart') {
        toggleLocalKart()
        return
      }
      if (gameType === 'karaoke') {
        dismissedTrackIdRef.current = null
        triggerKaraokeSeekSync()
        setIsKaraokeOpen(true)
        setIsKaraokeMinimized(false)
        return
      }
      if (gameType === 'cinema') {
        dismissedCinemaIdRef.current = null
        syncCinema()
        setIsCinemaOpen(true)
        setIsCinemaMinimized(false)
        return
      }
      setArcadeGameType(gameType || 'xo')
      setIsArcadeOpen(true)
    }
    const handleZoneEntered = (zoneName: string) => {
      if (zoneName?.includes('Karaoke')) {
        const activeTrack = currentTrackRef.current
        if (
          activeTrack &&
          activeTrack.id !== dismissedTrackIdRef.current &&
          !isKaraokeOpenRef.current
        ) {
          triggerKaraokeSeekSync()
          setIsKaraokeOpen(true)
          setIsKaraokeMinimized(true)
        } else {
          syncKaraoke()
        }
      } else if (zoneName?.includes('Cinema')) {
        const curCinemaId = currentCinemaIdRef.current
        if (
          isCinemaActiveRef.current &&
          curCinemaId !== dismissedCinemaIdRef.current &&
          !isCinemaOpenRef.current
        ) {
          setIsCinemaOpen(true)
          setIsCinemaMinimized(true)
        } else {
          syncCinema()
        }
      }
    }
    const handleNearbyStation = (station: NearbyStation | null) => {
      setNearbyStation(station)
    }
    const handleNearbyDesk = (desk: { deskId: string; ownerId: string | null; ownerName: string | null } | null) => {
      setNearbyDesk(desk)
    }
    const handleOpenDeskCustomizer = () => {
      setDecorateTab('desk')
      setIsDecorateOpen(true)
    }
    const handleZoomUpdated = (zoom: number) => {
      setCameraZoom(zoom)
    }
    const handleAutoNavChanged = (nav: { mode: 'follow' | 'run'; targetId: string } | null) => {
      setAutoNav(nav)
    }
    const handlePlayerClicked = (id: string) => {
      setClickedPlayerId((prev) => (prev === id ? null : id))
    }
    const handleClearDecorTool = () => {
      setActiveDecorTool(null)
    }
    const handleLocalKartSynced = (enabled: boolean) => {
      setIsInKart(Boolean(enabled))
    }
    const handleLocalDanceSynced = (enabled: boolean) => {
      setIsDancing(Boolean(enabled))
    }

    EventBus.on('open-minigame', handleOpenMiniGame)
    EventBus.on('zone-changed', handleZoneEntered)
    EventBus.on('nearby-station-changed', handleNearbyStation)
    EventBus.on('nearby-desk-changed', handleNearbyDesk)
    EventBus.on('open-desk-customizer', handleOpenDeskCustomizer)
    EventBus.on('camera-zoom-updated', handleZoomUpdated)
    EventBus.on('auto-nav-changed', handleAutoNavChanged)
    EventBus.on('player-clicked', handlePlayerClicked)
    EventBus.on('clear-decor-tool', handleClearDecorTool)
    EventBus.on('local-kart-synced', handleLocalKartSynced)
    EventBus.on('local-dance-synced', handleLocalDanceSynced)

    return () => {
      EventBus.off('open-minigame', handleOpenMiniGame)
      EventBus.off('zone-changed', handleZoneEntered)
      EventBus.off('nearby-station-changed', handleNearbyStation)
      EventBus.off('nearby-desk-changed', handleNearbyDesk)
      EventBus.off('open-desk-customizer', handleOpenDeskCustomizer)
      EventBus.off('camera-zoom-updated', handleZoomUpdated)
      EventBus.off('auto-nav-changed', handleAutoNavChanged)
      EventBus.off('player-clicked', handlePlayerClicked)
      EventBus.off('clear-decor-tool', handleClearDecorTool)
      EventBus.off('local-kart-synced', handleLocalKartSynced)
      EventBus.off('local-dance-synced', handleLocalDanceSynced)
    }
  }, [syncKaraoke, syncCinema, triggerKaraokeSeekSync, toggleLocalKart])

  // Sync active decorate tool to Phaser
  useEffect(() => {
    EventBus.emit('set-decorate-tool', activeDecorTool)
  }, [activeDecorTool])

  // Pause office movement keys & update status icon while playing a mini-game or typing in modals
  useEffect(() => {
    if (!isJoined) return
    const isKaraokeBlocking = isKaraokeOpen && !isKaraokeMinimized
    const isCinemaBlocking = isCinemaOpen && !isCinemaMinimized
    EventBus.emit(
      'set-game-input-enabled',
      !isArcadeOpen && !isKaraokeBlocking && !isCinemaBlocking && !isProfileOpen
    )
    setActiveGameStatus(isArcadeOpen ? arcadeGameType : null)
  }, [
    isArcadeOpen,
    arcadeGameType,
    isKaraokeOpen,
    isKaraokeMinimized,
    isCinemaOpen,
    isCinemaMinimized,
    isProfileOpen,
    isJoined,
    setActiveGameStatus,
  ])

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

  const handleJoin = (name: string, avatar: string, session: MemberSession | null) => {
    setUserName(name)
    setUserAvatar(avatar)
    setMemberSession(session)
    setSessionNotice(null)
    setIsJoined(true)
  }

  const handleApplyProfile = (
    name: string,
    avatar: string,
    customPet: CustomPetData | null,
    session: MemberSession | null
  ) => {
    setUserName(name)
    setUserAvatar(avatar)
    setMemberSession(session)
    updateProfile({
      name,
      avatar,
      customPet,
      memberToken: session?.token || null,
    })
  }

  const handleSwitchAccount = () => {
    setIsProfileOpen(false)
    setIsChatOpen(false)
    setIsArcadeOpen(false)
    setIsDecorateOpen(false)
    setIsParticipantsOpen(false)
    setIsKaraokeOpen(false)
    setIsCinemaOpen(false)
    setIsBgmOpen(false)
    setIsJoined(false)
  }

  const isMobileModalOpen =
    isChatOpen ||
    isArcadeOpen ||
    isDecorateOpen ||
    isParticipantsOpen ||
    isBgmOpen ||
    isProfileOpen ||
    (isKaraokeOpen && !isKaraokeMinimized) ||
    (isCinemaOpen && !isCinemaMinimized)

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-slate-950 font-sans select-none">
      {/* 1. Welcome / Setup Lobby Modal */}
      {!isJoined && (
        <LobbyModal
          memberSession={memberSession}
          sessionNotice={sessionNotice}
          onMemberSessionChange={setMemberSession}
          onJoin={handleJoin}
        />
      )}

      {/* 2. Main 2D Virtual Office Canvas (Phaser 3) */}
      {isJoined && (
        <>
          <GameCanvas userName={userName} userAvatar={userAvatar} />

          {/* Top-Right Camera Zoom Controls */}
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 flex items-center gap-0.5 sm:gap-1 bg-slate-900/90 backdrop-blur-xl px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-2xl border border-white/10 shadow-xl">
            <button
              onClick={() => EventBus.emit('step-camera-zoom', -0.15)}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
              title="Zoom Out (-)"
            >
              <ZoomOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              onClick={() =>
                EventBus.emit('set-camera-zoom', typeof window !== 'undefined' && window.innerWidth < 768 ? 0.85 : 1.15)
              }
              className="px-1.5 sm:px-2.5 h-7 sm:h-8 rounded-xl hover:bg-slate-800 text-[11px] sm:text-xs font-mono font-semibold text-slate-200 transition-colors cursor-pointer"
              title="Reset Zoom (0)"
            >
              {Math.round(cameraZoom * 100)}%
            </button>
            <button
              onClick={() => EventBus.emit('step-camera-zoom', 0.15)}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
              title="Zoom In (+)"
            >
              <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>

          {/* Top-Left Live Map Games HUD, Whisper Huddle & Auto-Follow Status Badges */}
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-30 flex flex-col gap-2 max-w-[calc(100vw-140px)] sm:max-w-md">
            <MapGameHUD
              mapGameState={mapGameState}
              mapGameClockOffsetMs={mapGameClockOffsetMs}
              mapGameNotice={mapGameNotice}
              myId={myId}
              players={players}
              isInKart={isInKart}
              onToggleKart={toggleLocalKart}
              onStartGame={startMapGame}
              onStopGame={stopMapGame}
            />
            {myWhisperId && (
              <div className="flex items-center gap-2.5 bg-purple-950/90 backdrop-blur-xl px-3.5 py-2 rounded-2xl border border-purple-400/40 shadow-xl text-xs">
                <span className="font-bold text-purple-200">
                  🤫 Whisper ({whisperMembers.length}/3):{' '}
                  <span className="text-white font-medium">
                    {whisperMembers.map((m) => m.name).join(', ')}
                  </span>
                </span>
                <button
                  onClick={leaveWhisper}
                  className="px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold cursor-pointer"
                >
                  Leave
                </button>
              </div>
            )}

            {autoNav && (
              <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-xl px-3.5 py-2 rounded-2xl border border-emerald-400/40 shadow-xl text-xs">
                {autoNav.mode === 'follow' ? (
                  <Footprints className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Navigation className="w-3.5 h-3.5 text-sky-400" />
                )}
                <span className="text-slate-200 font-semibold">
                  {autoNav.mode === 'follow' ? 'Following' : 'Running to'}{' '}
                  {players[autoNav.targetId]?.name || 'Teammate'}
                </span>
                <button
                  onClick={() => EventBus.emit('set-follow-player', null)}
                  className="px-2 py-0.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-bold cursor-pointer"
                >
                  Stop
                </button>
              </div>
            )}
          </div>

          {/* Incoming Whisper Invite Toast */}
          {whisperInvite && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-purple-950/95 backdrop-blur-xl border border-purple-400/50 rounded-2xl px-4 py-3 shadow-2xl flex items-center gap-3">
              <span className="text-xs font-semibold text-white">
                🤫 <strong>{whisperInvite.fromName}</strong> invites you to a Secret Whisper!
              </span>
              <button
                onClick={() => acceptWhisper(whisperInvite)}
                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                Accept
              </button>
              <button
                onClick={() => declineWhisper(whisperInvite)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Decline
              </button>
            </div>
          )}

          {/* Clicked Player Quick Actions Floating Card */}
          {clickedPlayer && clickedPlayer.id !== myId && (
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 backdrop-blur-xl border border-indigo-400/40 rounded-2xl px-3.5 py-2 shadow-2xl flex items-center gap-2">
              <span className="text-xs font-bold text-white pr-1">{clickedPlayer.name}</span>
              <button
                onClick={() => {
                  EventBus.emit('set-run-to-player', clickedPlayer.id)
                  setClickedPlayerId(null)
                }}
                className="px-2.5 py-1 rounded-lg bg-sky-600/30 hover:bg-sky-600/50 text-sky-300 text-[11px] font-semibold cursor-pointer"
              >
                🏃 Run To
              </button>
              <button
                onClick={() => {
                  const isFollowing = autoNav?.mode === 'follow' && autoNav.targetId === clickedPlayer.id
                  EventBus.emit('set-follow-player', isFollowing ? null : clickedPlayer.id)
                  setClickedPlayerId(null)
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 text-[11px] font-semibold cursor-pointer"
              >
                👣 Follow
              </button>
              <button
                onClick={() => {
                  inviteWhisper(clickedPlayer.id)
                  setClickedPlayerId(null)
                }}
                className="px-2.5 py-1 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 text-purple-300 text-[11px] font-semibold cursor-pointer"
              >
                🤫 Whisper
              </button>
              <button
                onClick={() => setClickedPlayerId(null)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Zone / Whisper Notification Toast */}
          {(zoneNotice || whisperNotice) && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-40 bg-indigo-600/90 backdrop-blur-md text-white px-5 py-2 rounded-full font-semibold text-xs shadow-xl flex items-center gap-2 border border-indigo-400/30 animate-bounce">
              <MapPin className="w-4 h-4 text-indigo-200" />
              <span>{whisperNotice || zoneNotice}</span>
            </div>
          )}

          {/* Interactive Nearby Game / Karaoke / Cinema Station Banner */}
          {nearbyStation &&
            !isArcadeOpen &&
            !(nearbyStation.gameType === 'karaoke' && isKaraokeOpen && !isKaraokeMinimized) &&
            !(nearbyStation.gameType === 'cinema' && isCinemaOpen && !isCinemaMinimized) && (
              <button
                onClick={() => {
                  if (nearbyStation.gameType === 'gokart') {
                    toggleLocalKart()
                  } else if (nearbyStation.gameType === 'karaoke') {
                    dismissedTrackIdRef.current = null
                    triggerKaraokeSeekSync()
                    setIsKaraokeOpen(true)
                    setIsKaraokeMinimized(false)
                  } else if (nearbyStation.gameType === 'cinema') {
                    dismissedCinemaIdRef.current = null
                    syncCinema()
                    setIsCinemaOpen(true)
                    setIsCinemaMinimized(false)
                  } else {
                    setArcadeGameType(nearbyStation.gameType)
                    setIsArcadeOpen(true)
                  }
                }}
                className={`absolute bottom-24 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full font-bold text-xs shadow-xl flex items-center gap-2 border transition-all cursor-pointer animate-bounce ${
                  nearbyStation.gameType === 'gokart'
                    ? 'bg-red-500 hover:bg-red-400 text-white border-red-300'
                    : nearbyStation.gameType === 'karaoke'
                      ? 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white border-fuchsia-300'
                      : nearbyStation.gameType === 'cinema'
                        ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-300'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300'
                }`}
              >
                {nearbyStation.gameType === 'karaoke' ? (
                  <Mic2 className="w-4 h-4" />
                ) : nearbyStation.gameType === 'cinema' ? (
                  <Clapperboard className="w-4 h-4" />
                ) : (
                  <Gamepad2 className="w-4 h-4" />
                )}
                <span>
                  {nearbyStation.gameType === 'gokart'
                    ? isInKart
                      ? 'Press E or Click to Park Go-Kart'
                      : `Press E or Click to Drive: ${nearbyStation.label}`
                    : nearbyStation.gameType === 'karaoke' || nearbyStation.gameType === 'cinema'
                      ? `Press E or Click to Open: ${nearbyStation.label}`
                      : `Press E or Click to Play: ${nearbyStation.label}`}
                </span>
              </button>
            )}

          {/* Interactive Nearby Desk Banner */}
          {!nearbyStation && nearbyDesk && !isArcadeOpen && !isDecorateOpen && (
            <button
              onClick={() => {
                setDecorateTab('desk')
                setIsDecorateOpen(true)
              }}
              className="absolute bottom-24 left-1/2 -translate-x-1/2 z-40 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 rounded-full font-bold text-xs shadow-xl flex items-center gap-2 border border-emerald-300 transition-all cursor-pointer"
            >
              <Laptop className="w-4 h-4" />
              <span>
                {nearbyDesk.ownerId === myId
                  ? 'Press E or Click to Style Your Desk'
                  : nearbyDesk.ownerName
                    ? `Desk of ${nearbyDesk.ownerName}`
                    : 'Press E or Click to Claim & Style Desk'}
              </span>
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

          {/* 3.5 Touch Virtual Joystick & Action Buttons (Mobile / Tablet) */}
          {!isMobileModalOpen && (
            <MobileControls
              isInKart={isInKart}
              isDancing={isDancing}
              hasInteractTarget={Boolean(nearbyStation || nearbyDesk)}
              onToggleKart={toggleLocalKart}
              onToggleDance={toggleLocalDance}
            />
          )}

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
            isDecorateOpen={isDecorateOpen}
            isKaraokeOpen={isKaraokeOpen}
            isKaraokePlaying={Boolean(karaokeState.currentTrack)}
            isCinemaOpen={isCinemaOpen}
            isCinemaPlaying={isCinemaPlaying}
            isDancing={isDancing}
            isBgmEnabled={isBgmEnabled}
            isBgmOpen={isBgmOpen}
            isProfileOpen={isProfileOpen}
            memberUsername={memberSession?.member.username || null}
            unreadCount={unreadCount}
            onToggleMute={handleToggleMute}
            onToggleVideo={handleToggleVideo}
            onToggleScreenShare={handleToggleScreenShare}
            onToggleChat={handleOpenChat}
            onToggleArcade={() => setIsArcadeOpen((prev) => !prev)}
            onToggleDecorate={() => {
              setIsDecorateOpen((prev) => {
                if (prev) setActiveDecorTool(null)
                return !prev
              })
            }}
            onToggleKaraoke={() => {
              if (isKaraokeOpen && isKaraokeMinimized) {
                setIsKaraokeMinimized(false)
              } else {
                const nextOpen = !isKaraokeOpen
                if (nextOpen) {
                  dismissedTrackIdRef.current = null
                  triggerKaraokeSeekSync()
                }
                setIsKaraokeOpen(nextOpen)
                setIsKaraokeMinimized(false)
              }
            }}
            onToggleCinema={() => {
              if (isCinemaOpen && isCinemaMinimized) {
                setIsCinemaMinimized(false)
              } else {
                const nextOpen = !isCinemaOpen
                if (nextOpen) {
                  dismissedCinemaIdRef.current = null
                  syncCinema()
                }
                setIsCinemaOpen(nextOpen)
                setIsCinemaMinimized(false)
              }
            }}
            onToggleParticipants={() => setIsParticipantsOpen((prev) => !prev)}
            onSendEmote={sendEmote}
            onToggleDance={toggleLocalDance}
            onToggleBgm={toggleBgm}
            onToggleBgmPanel={() => setIsBgmOpen((prev) => !prev)}
            onToggleProfile={() => setIsProfileOpen((prev) => !prev)}
          />

          <BgmPopover
            isOpen={isBgmOpen}
            onClose={() => setIsBgmOpen(false)}
            config={bgmConfig}
            isDucked={isBgmDucked}
            onToggleEnabled={toggleBgm}
            onChangeVolume={setBgmVolume}
            onSelectPreset={selectBgmPreset}
            onUploadFile={setBgmCustomFile}
            onSubmitUrl={setBgmCustomUrl}
          />

          <ProfileModal
            key={`${isProfileOpen}-${memberSession?.member.username || 'guest'}`}
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
            currentName={userName}
            currentAvatar={userAvatar}
            memberSession={memberSession}
            onMemberSessionChange={setMemberSession}
            onApplyProfile={handleApplyProfile}
            onSwitchAccount={handleSwitchAccount}
          />

          {activeYoutubeEmbedUrl && (
            <iframe
              ref={youtubeIframeRef}
              src={activeYoutubeEmbedUrl}
              title="Custom Background Music"
              allow="autoplay; encrypted-media"
              className="fixed -left-[9999px] -top-[9999px] w-1 h-1 opacity-0 pointer-events-none"
            />
          )}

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
            myWhisperId={myWhisperId}
            onSendMessage={sendMessage}
          />

          {/* 6. Active Participants Modal */}
          <ParticipantsModal
            isOpen={isParticipantsOpen}
            onClose={() => setIsParticipantsOpen(false)}
            players={players}
            myId={myId}
            myWhisperId={myWhisperId}
            autoNav={autoNav}
            onFollowPlayer={(targetId) => EventBus.emit('set-follow-player', targetId)}
            onRunToPlayer={(targetId) => {
              EventBus.emit('set-run-to-player', targetId)
              setIsParticipantsOpen(false)
            }}
            onInviteWhisper={inviteWhisper}
            onLeaveWhisper={leaveWhisper}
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
          {/* 8. Office Decorate, Themes & Desk Customizer Panel */}
          <DecoratePanel
            isOpen={isDecorateOpen}
            activeTab={decorateTab}
            onSelectTab={setDecorateTab}
            onClose={() => setIsDecorateOpen(false)}
            currentTheme={officeTheme}
            onSelectTheme={changeOfficeTheme}
            activeDecorTool={activeDecorTool}
            onSelectDecorTool={setActiveDecorTool}
            placedCount={customFurniture.length}
            customFurniture={customFurniture}
            onClearFurniture={clearCustomFurniture}
            onRestoreSnapshot={restoreOfficeSnapshot}
            myId={myId}
            userName={userName}
            nearbyDesk={nearbyDesk}
            deskCustomizations={deskCustomizations}
            onCustomizeDesk={customizeDesk}
            onUnclaimDesk={unclaimDesk}
          />

          {/* 9. Shared Karaoke Lounge Modal & Mini-Player */}
          <KaraokeModal
            isOpen={isKaraokeOpen}
            isMinimized={isKaraokeMinimized}
            karaokeState={karaokeState}
            seekOverride={karaokeSeekOverride}
            onClose={() => {
              dismissedTrackIdRef.current = karaokeState.currentTrack?.id || null
              setIsKaraokeOpen(false)
              setIsKaraokeMinimized(false)
            }}
            onToggleMinimize={() => setIsKaraokeMinimized((prev) => !prev)}
            onSync={triggerKaraokeSeekSync}
            onPlayNow={playKaraokeNow}
            onAddQueue={addKaraokeQueue}
            onNext={nextKaraokeTrack}
            onRemoveQueue={removeKaraokeQueue}
            onStop={stopKaraoke}
          />

          {/* 10. Shared Cinema Watch Party Modal & Live Theater Mini-Player */}
          <CinemaModal
            isOpen={isCinemaOpen}
            isMinimized={isCinemaMinimized}
            cinemaState={cinemaState}
            cinemaClockOffsetMs={cinemaClockOffsetMs}
            currentZone={currentZone}
            myId={myId}
            isScreenSharing={isScreenSharing}
            hostStream={cinemaHostStream}
            onClose={() => {
              dismissedCinemaIdRef.current =
                cinemaState.currentMovie?.id || cinemaState.hostSocketId || null
              setIsCinemaOpen(false)
              setIsCinemaMinimized(false)
            }}
            onToggleMinimize={() => setIsCinemaMinimized((prev) => !prev)}
            onStartTheaterShare={handleStartTheaterShare}
            onStopTheaterShare={handleStopTheaterShare}
            onPlayNow={playCinemaNow}
            onAddQueue={addCinemaQueue}
            onNext={nextCinemaMovie}
            onRemoveQueue={removeCinemaQueue}
            onControl={controlCinema}
            onStop={stopCinema}
          />
        </>
      )}
    </div>
  )
}

export default App
