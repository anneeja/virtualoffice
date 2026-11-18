import { useState } from 'react'
import { Video, Mic, Sparkles, Building2 } from 'lucide-react'

interface LobbyModalProps {
  onJoin: (name: string, avatar: string) => void
}

const AVATARS = [
  { id: 'char1', name: 'Blue Blazer', color: 'bg-blue-500', desc: 'Tech Lead' },
  { id: 'char2', name: 'Emerald Casual', color: 'bg-emerald-500', desc: 'Product Designer' },
  { id: 'char3', name: 'Amber Cozy', color: 'bg-amber-500', desc: 'Frontend Dev' },
  { id: 'char4', name: 'Purple Sleek', color: 'bg-purple-500', desc: 'Data Analyst' },
]

export const LobbyModal = ({ onJoin }: LobbyModalProps) => {
  const [name, setName] = useState('')
  const [selectedAvatar, setSelectedAvatar] = useState('char1')

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault()
    const finalName = name.trim() || 'Alex'
    onJoin(finalName, selectedAvatar)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-8">
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Virtual Office <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-medium">Gather Clone</span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Enter your name and pick an avatar to join the team
            </p>
          </div>
        </div>

        <form onSubmit={handleJoin} className="space-y-6">
          {/* Name Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Your Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Chen"
              className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Avatar Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Choose Avatar
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {AVATARS.map((av) => (
                <button
                  type="button"
                  key={av.id}
                  onClick={() => setSelectedAvatar(av.id)}
                  className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedAvatar === av.id
                      ? 'bg-indigo-600/20 border-indigo-500 shadow-md shadow-indigo-600/10'
                      : 'bg-slate-800/60 border-white/5 hover:bg-slate-800'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full ${av.color} flex items-center justify-center text-white text-xs font-bold shadow-inner`}>
                    {av.name[0]}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">{av.name}</div>
                    <div className="text-[10px] text-slate-400">{av.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Feature highlights */}
          <div className="p-3 bg-slate-950/60 rounded-xl border border-white/5 space-y-1.5 text-[11px] text-slate-400">
            <div className="flex items-center gap-2 text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Proximity Video & Spatial Audio enabled</span>
            </div>
            <div className="flex items-center gap-2">
              <Mic className="w-3.5 h-3.5 text-emerald-400" />
              <span>Walk up to teammates to chat naturally</span>
            </div>
            <div className="flex items-center gap-2">
              <Video className="w-3.5 h-3.5 text-indigo-400" />
              <span>Private Boardroom rooms with soundproof walls</span>
            </div>
          </div>

          {/* Join Button */}
          <button
            type="submit"
            className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-600/25 transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
          >
            Enter Office Space
          </button>
        </form>
      </div>
    </div>
  )
}
