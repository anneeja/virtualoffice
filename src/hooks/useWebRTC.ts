import { useEffect, useState, useRef, useCallback } from 'react'
import Peer from 'peerjs'
import type { MediaConnection } from 'peerjs'
import type { Player } from './useMultiplayer'
import { EventBus } from '../game/EventBus'

export interface PeerStreamData {
  peerId: string
  stream: MediaStream
  volume: number
  distance: number
  isInSameZone: boolean
  isProximityActive: boolean
  isWhisperActive?: boolean
}

export const useWebRTC = (isJoined: boolean) => {
  const [peerId, setPeerId] = useState<string | null>(null)
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [isMuted, setIsMuted] = useState(true)
  const [isVideoOff, setIsVideoOff] = useState(true)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [remoteStreams, setRemoteStreams] = useState<Record<string, PeerStreamData>>({})

  const peerRef = useRef<Peer | null>(null)
  const callsRef = useRef<Map<string, MediaConnection>>(new Map())
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceNodesRef = useRef<Map<string, MediaStreamAudioSourceNode>>(new Map())
  const gainNodesRef = useRef<Map<string, GainNode>>(new Map())
  const outOfRangeSinceRef = useRef<Map<string, number>>(new Map())
  const isMutedRef = useRef(true)
  const isVideoOffRef = useRef(true)

  useEffect(() => {
    isMutedRef.current = isMuted
    isVideoOffRef.current = isVideoOff
  }, [isMuted, isVideoOff])

  // Initialize Local Media Stream (defaulting mic & camera to disabled)
  useEffect(() => {
    let stream: MediaStream | null = null

    const applyInitialMuteState = (targetStream: MediaStream) => {
      targetStream.getAudioTracks().forEach((track) => {
        track.enabled = !isMutedRef.current
      })
      targetStream.getVideoTracks().forEach((track) => {
        track.enabled = !isVideoOffRef.current
      })
    }

    const startMedia = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 320 }, height: { ideal: 240 } },
          audio: true,
        })
        applyInitialMuteState(stream)
        setLocalStream(stream)
      } catch (err) {
        console.warn('Microphone or Camera access denied or not available. Using fallback dummy stream.', err)
        // Fallback: create silent canvas stream so video element still mounts
        const canvas = document.createElement('canvas')
        canvas.width = 160
        canvas.height = 120
        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.fillStyle = '#2d3748'
          ctx.fillRect(0, 0, 160, 120)
        }
        const dummyStream = canvas.captureStream()
        applyInitialMuteState(dummyStream)
        setLocalStream(dummyStream)
      }
    }

    startMedia()

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  // Initialize PeerJS (routes via Vite /peerjs proxy in dev and same origin in prod)
  useEffect(() => {
    if (!isJoined || !localStream) return

    const peerHost = window.location.hostname
    const isSecure = window.location.protocol === 'https:'
    const peerPort = Number(window.location.port) || (isSecure ? 443 : 80)

    const peer = new Peer({
      host: peerHost,
      port: peerPort,
      path: '/peerjs',
      secure: isSecure,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
        ],
      },
    })

    peerRef.current = peer

    peer.on('open', (id) => {
      console.log('[PeerJS] Registered with Peer ID:', id)
      setPeerId(id)
    })

    peer.on('call', (call) => {
      // Answer incoming call with local stream
      call.answer(localStream)
      setupCall(call)
    })

    peer.on('error', (err) => {
      console.warn('[PeerJS] Error:', err)
    })

    return () => {
      peer.destroy()
    }
  }, [isJoined, localStream])

  // Setup Web Audio API Context for Spatial Proximity Audio
  useEffect(() => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
    if (AudioContextClass) {
      audioContextRef.current = new AudioContextClass()
    }
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  const cleanupPeerNodes = useCallback((callerId: string) => {
    sourceNodesRef.current.get(callerId)?.disconnect()
    sourceNodesRef.current.delete(callerId)
    gainNodesRef.current.get(callerId)?.disconnect()
    gainNodesRef.current.delete(callerId)
    outOfRangeSinceRef.current.delete(callerId)
  }, [])

  const disconnectPeerCall = useCallback(
    (remotePeerId: string) => {
      const existingCall = callsRef.current.get(remotePeerId)
      if (existingCall) {
        try {
          existingCall.close()
        } catch {
          // Ignore close errors
        }
        callsRef.current.delete(remotePeerId)
      }
      cleanupPeerNodes(remotePeerId)
      setRemoteStreams((prev) => {
        if (!prev[remotePeerId]) return prev
        const copy = { ...prev }
        delete copy[remotePeerId]
        return copy
      })
    },
    [cleanupPeerNodes]
  )

  const setupCall = useCallback(
    (call: MediaConnection) => {
      const callerId = call.peer
      callsRef.current.set(callerId, call)

      call.on('stream', (remoteStream) => {
        // Attach to Web Audio API Gain Node
        if (audioContextRef.current && remoteStream.getAudioTracks().length > 0) {
          try {
            sourceNodesRef.current.get(callerId)?.disconnect()
            gainNodesRef.current.get(callerId)?.disconnect()
            const source = audioContextRef.current.createMediaStreamSource(remoteStream)
            const gainNode = audioContextRef.current.createGain()
            gainNode.gain.value = 1.0
            source.connect(gainNode)
            gainNode.connect(audioContextRef.current.destination)
            sourceNodesRef.current.set(callerId, source)
            gainNodesRef.current.set(callerId, gainNode)
          } catch (e) {
            console.warn('Web Audio routing error:', e)
          }
        }

        setRemoteStreams((prev) => ({
          ...prev,
          [callerId]: {
            peerId: callerId,
            stream: remoteStream,
            volume: 1,
            distance: 0,
            isInSameZone: false,
            isProximityActive: true,
          },
        }))
      })

      call.on('close', () => {
        callsRef.current.delete(callerId)
        cleanupPeerNodes(callerId)
        setRemoteStreams((prev) => {
          if (!prev[callerId]) return prev
          const copy = { ...prev }
          delete copy[callerId]
          return copy
        })
      })
    },
    [cleanupPeerNodes]
  )

  // Call a remote peer if not already connected
  const callPeer = useCallback(
    (remotePeerId: string) => {
      if (!peerRef.current || !localStream || callsRef.current.has(remotePeerId)) return

      const call = peerRef.current.call(remotePeerId, localStream)
      if (call) {
        setupCall(call)
      }
    },
    [localStream, setupCall]
  )

  // Calculate Proximity Audio Volume, Zone Isolation & Whisper Huddle Isolation (and gate PeerJS calls)
  const updateProximityAudio = useCallback(
    (
      localX: number,
      localY: number,
      localZone: string | null,
      players: Record<string, Player>,
      myWhisperId?: string | null,
      livePositions?: Record<string, { x: number; y: number; zone: string | null }>
    ) => {
      const PROXIMITY_RADIUS = 180 // Maximum hearing distance in pixels
      const CONNECT_RADIUS = 260 // Connect WebRTC slightly before entering audio range
      const DISCONNECT_DELAY_MS = 4000
      const now = Date.now()
      const activePeerIds = new Set<string>()
      const pendingUiUpdates: Record<
        string,
        {
          volume: number
          distance: number
          isInSameZone: boolean
          isProximityActive: boolean
          isWhisperActive: boolean
        }
      > = {}

      for (const [, player] of Object.entries(players)) {
        if (!player.peerId) continue
        const remotePeerId = player.peerId
        activePeerIds.add(remotePeerId)

        const livePos = livePositions?.[player.id]
        const px = livePos?.x ?? player.x
        const py = livePos?.y ?? player.y
        const pZone = livePos?.zone ?? player.zone

        const dx = px - localX
        const dy = py - localY
        const dist = Math.sqrt(dx * dx + dy * dy)

        const isLocalInPrivateRoom =
          localZone?.includes('Boardroom') ||
          localZone?.includes('Quiet') ||
          localZone?.includes('Karaoke') ||
          localZone?.includes('Cinema')
        const isRemoteInPrivateRoom =
          pZone?.includes('Boardroom') ||
          pZone?.includes('Quiet') ||
          pZone?.includes('Karaoke') ||
          pZone?.includes('Cinema')

        let targetVolume = 0
        let isSameZone = false
        let isWhisperActive = false

        if (myWhisperId || player.whisperId) {
          if (myWhisperId && player.whisperId === myWhisperId) {
            targetVolume = 1.0
            isWhisperActive = true
          } else {
            targetVolume = 0.0
          }
        } else if (isLocalInPrivateRoom || isRemoteInPrivateRoom) {
          if (localZone === pZone) {
            targetVolume = 1.0
            isSameZone = true
          } else {
            targetVolume = 0.0
          }
        } else if (dist <= PROXIMITY_RADIUS) {
          targetVolume = Math.max(0, 1 - dist / PROXIMITY_RADIUS)
        }

        const shouldConnect =
          isWhisperActive ||
          isSameZone ||
          (!isLocalInPrivateRoom && !isRemoteInPrivateRoom && dist <= CONNECT_RADIUS)

        if (shouldConnect) {
          outOfRangeSinceRef.current.delete(remotePeerId)
          if (!callsRef.current.has(remotePeerId) && peerRef.current && localStream) {
            callPeer(remotePeerId)
          }
        } else if (callsRef.current.has(remotePeerId)) {
          const firstOut = outOfRangeSinceRef.current.get(remotePeerId)
          if (firstOut === undefined) {
            outOfRangeSinceRef.current.set(remotePeerId, now)
          } else if (now - firstOut >= DISCONNECT_DELAY_MS) {
            disconnectPeerCall(remotePeerId)
            continue
          }
        }

        // Apply gain smoothly to Web Audio Node
        const gainNode = gainNodesRef.current.get(remotePeerId)
        if (gainNode && audioContextRef.current) {
          gainNode.gain.setTargetAtTime(targetVolume, audioContextRef.current.currentTime, 0.05)
        }

        pendingUiUpdates[remotePeerId] = {
          volume: targetVolume,
          distance: Math.round(dist),
          isInSameZone: isSameZone,
          isProximityActive: targetVolume > 0.05,
          isWhisperActive,
        }
      }

      // Close stale peer calls for players who left
      for (const existingPeerId of Array.from(callsRef.current.keys())) {
        if (!activePeerIds.has(existingPeerId)) {
          disconnectPeerCall(existingPeerId)
        }
      }

      // Batched immutable state update only when visible audio/proximity values actually changed
      setRemoteStreams((prev) => {
        let changed = false
        const next: Record<string, PeerStreamData> = { ...prev }

        for (const [remotePeerId, info] of Object.entries(pendingUiUpdates)) {
          const cur = prev[remotePeerId]
          if (!cur) continue
          const sameVol = Math.abs(cur.volume - info.volume) < 0.02
          const sameDist = Math.abs(cur.distance - info.distance) < 4
          if (
            sameVol &&
            sameDist &&
            cur.isInSameZone === info.isInSameZone &&
            cur.isProximityActive === info.isProximityActive &&
            cur.isWhisperActive === info.isWhisperActive
          ) {
            continue
          }
          next[remotePeerId] = { ...cur, ...info }
          changed = true
        }

        return changed ? next : prev
      })
    },
    [callPeer, disconnectPeerCall, localStream]
  )

  // Toggle Microphone
  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev
      localStream?.getAudioTracks().forEach((track) => {
        track.enabled = !next
      })
      return next
    })
  }, [localStream])

  // Toggle Camera
  const toggleVideo = useCallback(() => {
    setIsVideoOff((prev) => {
      const next = !prev
      localStream?.getVideoTracks().forEach((track) => {
        track.enabled = !next
      })
      return next
    })
  }, [localStream])

  const camStreamRef = useRef<MediaStream | null>(null)
  const screenStreamRef = useRef<MediaStream | null>(null)
  const localStreamRef = useRef<MediaStream | null>(localStream)

  useEffect(() => {
    localStreamRef.current = localStream
  }, [localStream])

  const replaceCallTracks = (stream: MediaStream) => {
    const videoTrack = stream.getVideoTracks()[0]
    const audioTrack = stream.getAudioTracks()[0]
    callsRef.current.forEach((call) => {
      const senders = (call as any).peerConnection?.getSenders?.() || []
      if (videoTrack) {
        const videoSender = senders.find((s: any) => s.track?.kind === 'video')
        videoSender?.replaceTrack(videoTrack)
      }
      if (audioTrack) {
        const audioSender = senders.find((s: any) => s.track?.kind === 'audio')
        audioSender?.replaceTrack(audioTrack)
      }
    })
  }

  const stopScreenShare = useCallback(async () => {
    screenStreamRef.current?.getTracks().forEach((t) => {
      try {
        t.onended = null
        t.stop()
      } catch {
        // Ignore stop error
      }
    })
    screenStreamRef.current = null

    let restored = camStreamRef.current
    if (!restored || restored.getVideoTracks().every((t) => t.readyState === 'ended')) {
      try {
        restored = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        restored.getAudioTracks().forEach((t) => {
          t.enabled = !isMutedRef.current
        })
        restored.getVideoTracks().forEach((t) => {
          t.enabled = !isVideoOffRef.current
        })
      } catch (err) {
        console.warn('Failed to revert camera', err)
        restored = null
      }
    }

    if (restored) {
      replaceCallTracks(restored)
      setLocalStream(restored)
    }
    camStreamRef.current = null
    setIsScreenSharing(false)
    EventBus.emit('local-screen-share-ended')
  }, [])

  const startScreenShare = useCallback(async (): Promise<boolean> => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true,
      })
      if (!camStreamRef.current && localStreamRef.current && localStreamRef.current !== screenStreamRef.current) {
        camStreamRef.current = localStreamRef.current
      }
      screenStreamRef.current = screenStream
      replaceCallTracks(screenStream)

      const screenTrack = screenStream.getVideoTracks()[0]
      if (screenTrack) {
        screenTrack.onended = () => {
          stopScreenShare()
        }
      }

      setLocalStream(screenStream)
      setIsScreenSharing(true)
      return true
    } catch (err) {
      console.warn('Screen share canceled or failed', err)
      return false
    }
  }, [stopScreenShare])

  // Screen Sharing
  const toggleScreenShare = useCallback(async () => {
    if (isScreenSharing) {
      await stopScreenShare()
    } else {
      await startScreenShare()
    }
  }, [isScreenSharing, startScreenShare, stopScreenShare])

  return {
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
  }
}
