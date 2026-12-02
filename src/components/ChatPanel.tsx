import { useState, useRef, useEffect } from 'react'
import type { ChatMessage } from '../hooks/useMultiplayer'
import { X, Send, Hash, Users, Lock } from 'lucide-react'

interface ChatPanelProps {
  isOpen: boolean
  onClose: () => void
  messages: ChatMessage[]
  currentZone: string
  myId: string
  myWhisperId: string | null
  onSendMessage: (text: string, channel: 'global' | 'zone' | 'whisper') => void
}

export const ChatPanel = ({
  isOpen,
  onClose,
  messages,
  currentZone,
  myId,
  myWhisperId,
  onSendMessage,
}: ChatPanelProps) => {
  const [channel, setChannel] = useState<'global' | 'zone' | 'whisper'>('global')
  const [inputVal, setInputVal] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const activeChannel = channel === 'whisper' && !myWhisperId ? 'global' : channel

  const filteredMessages = messages.filter((m) => {
    if (activeChannel === 'global') return m.channel === 'global'
    if (activeChannel === 'whisper') return m.channel === 'whisper' && m.whisperId === myWhisperId
    return m.channel === 'zone' && m.zone === currentZone
  })

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [filteredMessages, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputVal.trim()) return
    onSendMessage(inputVal, activeChannel)
    setInputVal('')
  }

  if (!isOpen) return null

  return (
    <aside className="absolute left-2 right-2 sm:left-auto sm:right-4 top-14 sm:top-16 bottom-20 sm:w-96 z-40 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-white/10 bg-slate-950/40 gap-1">
        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl overflow-x-auto">
          <button
            onClick={() => setChannel('global')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
              activeChannel === 'global'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Hash className="w-3 h-3" />
            Global
          </button>
          <button
            onClick={() => setChannel('zone')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
              activeChannel === 'zone'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3 h-3" />
            Room
          </button>
          {myWhisperId && (
            <button
              onClick={() => setChannel('whisper')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
                activeChannel === 'whisper'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Lock className="w-3 h-3" />
              Whisper
            </button>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs text-center px-4">
            <p>
              {activeChannel === 'whisper'
                ? 'Secret Whisper Chat (only your 2-3 person group sees this!)'
                : `No messages in ${activeChannel === 'global' ? 'Global Chat' : currentZone} yet.`}
            </p>
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const isMe = msg.senderId === myId
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-[11px] font-semibold text-slate-400">
                    {isMe ? 'You' : msg.senderName}
                  </span>
                  <span className="text-[9px] text-slate-600">
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed break-words shadow-sm ${
                    activeChannel === 'whisper'
                      ? isMe
                        ? 'bg-purple-600 text-white rounded-tr-xs'
                        : 'bg-purple-950/70 text-purple-100 border border-purple-400/30 rounded-tl-xs'
                      : isMe
                      ? 'bg-indigo-600 text-white rounded-tr-xs'
                      : 'bg-slate-800 text-slate-200 border border-white/5 rounded-tl-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Field */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-white/10 bg-slate-950/60">
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder={
              activeChannel === 'whisper'
                ? 'Whisper secretly to group...'
                : `Message ${activeChannel === 'global' ? 'the entire office...' : currentZone + '...'}`
            }
            className="w-full bg-slate-800/80 border border-white/10 rounded-xl pl-3 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={!inputVal.trim()}
            className="absolute right-1.5 p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </aside>
  )
}
