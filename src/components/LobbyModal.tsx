import { useState } from 'react'
import {
  Video,
  Mic,
  Sparkles,
  Building2,
  Gamepad2,
  UserCheck,
  LogIn,
  UserPlus,
  LogOut,
  User,
} from 'lucide-react'
import { AVATAR_STYLES, getAvatarPreviewDataUrl } from '../game/pixelArt'
import { isCustomCodexAvatar } from '../game/avatarLoader'
import { CharacterPicker } from './CharacterPicker'
import {
  readSavedProfile,
  readSavedCustomPet,
  saveLocalProfile,
  saveLocalCustomPet,
  registerMember,
  loginMember,
  updateMemberProfile,
  logoutMember,
  type MemberSession,
  type CustomPetData,
} from '../utils/memberApi'

interface LobbyModalProps {
  memberSession: MemberSession | null
  sessionNotice?: string | null
  onMemberSessionChange: (session: MemberSession | null) => void
  onJoin: (name: string, avatar: string, session: MemberSession | null) => void
}

type AuthTab = 'login' | 'register' | 'guest'

function resolveValidAvatar(avatar?: string | null): string {
  if (!avatar) return 'pet-kitten'
  if (AVATAR_STYLES.some((a) => a.id === avatar) || isCustomCodexAvatar(avatar)) {
    return avatar
  }
  return 'pet-kitten'
}

export const LobbyModal = ({
  memberSession,
  sessionNotice,
  onMemberSessionChange,
  onJoin,
}: LobbyModalProps) => {
  const [authTab, setAuthTab] = useState<AuthTab>('login')

  const [name, setName] = useState(() =>
    memberSession?.member.displayName || readSavedProfile().name
  )
  const [selectedAvatar, setSelectedAvatar] = useState(() =>
    resolveValidAvatar(memberSession?.member.avatar || readSavedProfile().avatar)
  )
  const [customPet, setCustomPet] = useState<CustomPetData | null>(
    () => memberSession?.member.customPet ?? readSavedCustomPet()
  )

  const [username, setUsername] = useState(() => memberSession?.member.username || '')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleCustomPetChange = (pet: CustomPetData) => {
    setCustomPet(pet)
    saveLocalCustomPet(pet)
  }

  const getCurrentPreviewUrl = () => {
    if (customPet && selectedAvatar === customPet.avatarToken && customPet.previewDataUrl) {
      return customPet.previewDataUrl
    }
    return getAvatarPreviewDataUrl(selectedAvatar)
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    setIsSubmitting(true)
    try {
      const session = await loginMember({ username, password })
      onMemberSessionChange(session)
      setName(session.member.displayName)
      const validAv = resolveValidAvatar(session.member.avatar)
      setSelectedAvatar(validAv)
      if (session.member.customPet) {
        setCustomPet(session.member.customPet)
        saveLocalCustomPet(session.member.customPet)
      }
      saveLocalProfile(session.member.displayName, validAv)
      setPassword('')
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'เข้าสู่ระบบไม่สำเร็จ')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    setIsSubmitting(true)
    try {
      const finalName = name.trim() || username.trim() || 'Alex'
      const session = await registerMember({
        username,
        password,
        displayName: finalName,
        avatar: selectedAvatar,
        customPet: selectedAvatar.startsWith('codexdata:') ? customPet : customPet,
      })
      onMemberSessionChange(session)
      saveLocalProfile(finalName, selectedAvatar)
      setPassword('')
      onJoin(finalName, selectedAvatar, session)
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'สมัครสมาชิกไม่สำเร็จ')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEnterAsLoggedInMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!memberSession) return
    setAuthError(null)
    setIsSubmitting(true)
    const finalName = name.trim() || memberSession.member.displayName || memberSession.member.username
    let nextSession = memberSession
    try {
      const updatedMember = await updateMemberProfile(memberSession.token, {
        displayName: finalName,
        avatar: selectedAvatar,
        customPet,
      })
      nextSession = { token: memberSession.token, member: updatedMember }
      onMemberSessionChange(nextSession)
    } catch {
      // Keep local fallback even if network hiccups
    } finally {
      setIsSubmitting(false)
    }
    saveLocalProfile(finalName, selectedAvatar)
    onJoin(finalName, selectedAvatar, nextSession)
  }

  const handleGuestJoin = (e: React.FormEvent) => {
    e.preventDefault()
    const finalName = name.trim() || 'Alex'
    saveLocalProfile(finalName, selectedAvatar)
    onJoin(finalName, selectedAvatar, null)
  }

  const handleLogout = async () => {
    const token = memberSession?.token
    onMemberSessionChange(null)
    setAuthError(null)
    setAuthTab('login')
    await logoutMember(token)
  }

  const currentAvatarInfo = AVATAR_STYLES.find((a) => a.id === selectedAvatar)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-lg max-h-[94dvh] overflow-y-auto bg-slate-900 border border-white/10 rounded-3xl shadow-2xl p-5 sm:p-7 text-slate-100 my-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30 shrink-0">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Virtual Office HQ
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              ระบบสมาชิก &amp; จดจำตัวละครอัตโนมัติพร้อมลุยงานกับทีม
            </p>
          </div>
        </div>

        {sessionNotice && !memberSession && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs">
            {sessionNotice}
          </div>
        )}

        {/* Logged-in Member View */}
        {memberSession ? (
          <form onSubmit={handleEnterAsLoggedInMember} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-600/20 to-emerald-600/15 border border-indigo-400/35 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-slate-950/80 border border-white/15 flex items-center justify-center overflow-hidden shrink-0">
                  <img
                    src={getCurrentPreviewUrl()}
                    alt={name || memberSession.member.username}
                    className="w-10 h-11 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-xs font-bold text-emerald-300 truncate">
                      @{memberSession.member.username}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white truncate">
                    {name || memberSession.member.displayName}
                  </div>
                  <div className="text-[11px] text-slate-300 truncate">
                    ตัวละครที่จำไว้:{' '}
                    <span className="text-indigo-200 font-semibold">
                      {customPet && selectedAvatar === customPet.avatarToken
                        ? customPet.name
                        : currentAvatarInfo?.name || selectedAvatar}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-white/10 text-[11px] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                title="ออกจากระบบ / สลับบัญชี"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-400" />
                <span>สลับบัญชี</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Display Name (ชื่อในออฟฟิศ)
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex Chen"
                className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <CharacterPicker
              selectedAvatar={selectedAvatar}
              onSelectAvatar={setSelectedAvatar}
              customPet={customPet}
              onChangeCustomPet={handleCustomPetChange}
              maxHeightClass="max-h-44"
            />

            {authError && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-600/25 transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              {isSubmitting ? 'กำลังบันทึกและเข้าห้อง...' : 'Enter Office Space (จำตัวละครนี้)'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Auth Mode Switcher */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-950/80 border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login')
                  setAuthError(null)
                }}
                className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>เข้าสู่ระบบ</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register')
                  setAuthError(null)
                }}
                className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  authTab === 'register'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>สมัครสมาชิก</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('guest')
                  setAuthError(null)
                }}
                className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  authTab === 'guest'
                    ? 'bg-slate-700 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Guest</span>
              </button>
            </div>

            {authTab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Username (ชื่อบัญชี)
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="เช่น alex.dev (a-z, 0-9, . _ -)"
                    className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Password / PIN (4+ ตัวอักษร)
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••"
                    className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {authError && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-600/25 transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
                >
                  <LogIn className="w-4 h-4" />
                  {isSubmitting ? 'กำลังตรวจสอบบัญชี...' : 'เข้าสู่ระบบและโหลดตัวละครที่จำไว้'}
                </button>

                <p className="text-[11px] text-slate-400 text-center">
                  ยังไม่มีบัญชี?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthTab('register')}
                    className="text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
                  >
                    สมัครสมาชิกเพื่อบันทึกตัวละครไว้ใช้ทุกเครื่อง
                  </button>
                </p>
              </form>
            )}

            {authTab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="เช่น siri01"
                      className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Password / PIN
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="อย่างน้อย 4 ตัว"
                      className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Display Name (ชื่อที่แสดงในออฟฟิศ)
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Chen"
                    className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <CharacterPicker
                  selectedAvatar={selectedAvatar}
                  onSelectAvatar={setSelectedAvatar}
                  customPet={customPet}
                  onChangeCustomPet={handleCustomPetChange}
                  maxHeightClass="max-h-40"
                />

                {authError && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-600/25 transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  {isSubmitting ? 'กำลังสร้างบัญชี...' : 'สมัครสมาชิก & บันทึกตัวละครเข้าออฟฟิศ'}
                </button>
              </form>
            )}

            {authTab === 'guest' && (
              <form onSubmit={handleGuestJoin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Chen"
                    className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <CharacterPicker
                  selectedAvatar={selectedAvatar}
                  onSelectAvatar={setSelectedAvatar}
                  customPet={customPet}
                  onChangeCustomPet={handleCustomPetChange}
                  maxHeightClass="max-h-44"
                />

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-600/25 transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
                >
                  Enter Office Space (Guest)
                </button>
              </form>
            )}
          </div>
        )}

        {/* Feature highlights */}
        <div className="mt-4 p-3 bg-slate-950/60 rounded-xl border border-white/5 space-y-1.5 text-[11px] text-slate-400">
          <div className="flex items-center gap-2 text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Member บันทึกชื่อ + ตัวละคร + Codex Pet ไว้ใช้ข้ามเครื่องได้</span>
          </div>
          <div className="flex items-center gap-2">
            <Mic className="w-3.5 h-3.5 text-emerald-400" />
            <span>Proximity Video, BGM Custom &amp; Soundproof Meeting Rooms</span>
          </div>
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Go-Kart Racing (K), Dance (Z), Star Rush &amp; Office Arcade</span>
          </div>
          <div className="flex items-center gap-2">
            <Video className="w-3.5 h-3.5 text-sky-400" />
            <span>เปลี่ยนตัวละครหรือสลับบัญชีได้ตลอดเวลาจากแถบด้านล่าง</span>
          </div>
        </div>
      </div>
    </div>
  )
}
