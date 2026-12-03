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
  KeyRound,
  ShieldCheck,
  ArrowLeft,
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
  fetchRecoveryInfo,
  resetMemberPassword,
  getTrustedDeviceToken,
  updateMemberProfile,
  logoutMember,
  type MemberSession,
  type CustomPetData,
  type RecoveryInfo,
} from '../utils/memberApi'

interface LobbyModalProps {
  memberSession: MemberSession | null
  sessionNotice?: string | null
  onMemberSessionChange: (session: MemberSession | null) => void
  onJoin: (name: string, avatar: string, session: MemberSession | null) => void
}

type AuthTab = 'login' | 'register' | 'guest' | 'forgot'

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
  const [recoveryHint, setRecoveryHint] = useState('')
  const [recoveryAnswer, setRecoveryAnswer] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [recoveryInfo, setRecoveryInfo] = useState<RecoveryInfo | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const [authSuccess, setAuthSuccess] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const trustedDeviceToken = getTrustedDeviceToken(username)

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
    setAuthSuccess(null)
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
    setAuthSuccess(null)
    setIsSubmitting(true)
    try {
      const finalName = name.trim() || username.trim() || 'Alex'
      const session = await registerMember({
        username,
        password,
        displayName: finalName,
        avatar: selectedAvatar,
        customPet,
        recoveryAnswer: recoveryAnswer.trim() || undefined,
        recoveryHint: recoveryHint.trim() || undefined,
      })
      onMemberSessionChange(session)
      saveLocalProfile(finalName, selectedAvatar)
      setPassword('')
      setRecoveryAnswer('')
      setRecoveryHint('')
      if (!session.backupCode) {
        onJoin(finalName, selectedAvatar, session)
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'สมัครสมาชิกไม่สำเร็จ')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCheckRecoveryInfo = async (targetUser: string) => {
    const clean = targetUser.trim().toLowerCase()
    if (!clean) {
      setRecoveryInfo(null)
      return
    }
    try {
      const info = await fetchRecoveryInfo(clean)
      setRecoveryInfo(info)
    } catch {
      setRecoveryInfo(null)
    }
  }

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    setAuthSuccess(null)
    setIsSubmitting(true)
    try {
      const session = await resetMemberPassword({
        username,
        newPassword,
        recoveryAnswer: recoveryAnswer.trim() || undefined,
        deviceToken: trustedDeviceToken,
      })
      onMemberSessionChange(session)
      setName(session.member.displayName)
      const validAv = resolveValidAvatar(session.member.avatar)
      setSelectedAvatar(validAv)
      if (session.member.customPet) {
        setCustomPet(session.member.customPet)
        saveLocalCustomPet(session.member.customPet)
      }
      saveLocalProfile(session.member.displayName, validAv)
      setNewPassword('')
      setRecoveryAnswer('')
      setAuthSuccess('รีเซ็ตรหัสผ่านและเข้าสู่ระบบเรียบร้อย!')
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'ไม่สามารถรีเซ็ตรหัสผ่านได้')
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

                {memberSession.backupCode && (
                  <div className="px-3.5 py-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-xs text-amber-100 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-amber-300">🔑 Backup Code (จดไว้เผื่อลืมรหัสผ่าน)</div>
                      <div className="text-[11px] text-amber-200/80">
                        ใช้รีเซ็ตรหัสผ่านได้จากทุกเครื่อง หรือตั้งคำตอบกันลืมเองในหน้าโปรไฟล์
                      </div>
                    </div>
                    <code className="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-amber-400/40 text-amber-300 font-mono font-bold text-sm shrink-0">
                      {memberSession.backupCode}
                    </code>
                  </div>
                )}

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
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Password / PIN (4+ ตัวอักษร)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('forgot')
                        setAuthError(null)
                        setAuthSuccess(null)
                        handleCheckRecoveryInfo(username)
                      }}
                      className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
                    >
                      <KeyRound className="w-3 h-3" />
                      ลืมรหัสผ่าน?
                    </button>
                  </div>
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

                {authSuccess && (
                  <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2">
                    {authSuccess}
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

            {authTab === 'forgot' && (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <KeyRound className="w-4 h-4" />
                    <span>รีเซ็ตรหัสผ่าน / กู้คืนบัญชี</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('login')
                      setAuthError(null)
                    }}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    กลับหน้าเข้าสู่ระบบ
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Username ของคุณ
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      onBlur={() => handleCheckRecoveryInfo(username)}
                      placeholder="เช่น alex.dev"
                      className="flex-1 bg-slate-800/90 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleCheckRecoveryInfo(username)}
                      className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-semibold text-slate-200 cursor-pointer shrink-0"
                    >
                      ตรวจสอบ
                    </button>
                  </div>
                </div>

                {trustedDeviceToken && (
                  <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>พบสิทธิ์อุปกรณ์ที่เคยเข้าสู่ระบบบนเครื่องนี้ — ตั้งรหัสผ่านใหม่ได้ทันที</span>
                  </div>
                )}

                {recoveryInfo && !recoveryInfo.exists && username.trim() && (
                  <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200">
                    ไม่พบบัญชี &quot;@{username.trim().toLowerCase()}&quot; บนเซิร์ฟเวอร์ (อาจถูกตั้งใหม่หลัง deploy — สามารถกดแท็บ &quot;สมัครสมาชิก&quot; ด้วยชื่อเดิมได้เลย ตัวละครล่าสุดยังถูกจำไว้ในเครื่องนี้!)
                  </div>
                )}

                {!trustedDeviceToken && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      คำตอบกันลืม / Backup Code (VO-XXXX)
                    </label>
                    {recoveryInfo?.recoveryHint && (
                      <div className="mb-1.5 text-[11px] text-amber-300">
                        คำใบ้: <span className="font-semibold">{recoveryInfo.recoveryHint}</span>
                      </div>
                    )}
                    <input
                      type="text"
                      required={!trustedDeviceToken}
                      value={recoveryAnswer}
                      onChange={(e) => setRecoveryAnswer(e.target.value)}
                      placeholder="กรอกคำตอบกันลืม หรือ Backup Code (เช่น VO-7K3M)"
                      className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    New Password / PIN (รหัสผ่านใหม่ 4+ ตัว)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="ตั้งรหัสผ่านใหม่"
                    className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-60 text-slate-950 font-bold rounded-2xl shadow-lg shadow-amber-500/25 transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
                >
                  <KeyRound className="w-4 h-4" />
                  {isSubmitting ? 'กำลังรีเซ็ตรหัสผ่าน...' : 'ตั้งรหัสผ่านใหม่และเข้าสู่ระบบ'}
                </button>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-2.5 rounded-2xl bg-slate-950/60 border border-white/10">
                  <div>
                    <label className="block text-[10px] font-semibold text-amber-300 uppercase tracking-wider mb-1">
                      คำตอบกันลืม (ไม่บังคับ)
                    </label>
                    <input
                      type="text"
                      value={recoveryAnswer}
                      onChange={(e) => setRecoveryAnswer(e.target.value)}
                      placeholder="เช่น ชื่อแมว / เลขลับ (เว้นได้)"
                      className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      คำใบ้ (ไว้ดูตอนลืมรหัส)
                    </label>
                    <input
                      type="text"
                      value={recoveryHint}
                      onChange={(e) => setRecoveryHint(e.target.value)}
                      placeholder="เช่น ชื่อสัตว์เลี้ยงตัวแรก"
                      className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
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
