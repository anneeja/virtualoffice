import { useState } from 'react'
import {
  X,
  UserCheck,
  User,
  Save,
  LogOut,
  UserPlus,
  LogIn,
  CheckCircle2,
  KeyRound,
} from 'lucide-react'
import { AVATAR_STYLES, getAvatarPreviewDataUrl } from '../game/pixelArt'
import { CharacterPicker } from './CharacterPicker'
import {
  readSavedCustomPet,
  saveLocalCustomPet,
  saveLocalProfile,
  registerMember,
  loginMember,
  updateMemberProfile,
  updateMemberRecovery,
  logoutMember,
  type MemberSession,
  type CustomPetData,
} from '../utils/memberApi'

interface ProfileModalProps {
  isOpen: boolean
  onClose: () => void
  currentName: string
  currentAvatar: string
  memberSession: MemberSession | null
  onMemberSessionChange: (session: MemberSession | null) => void
  onApplyProfile: (
    name: string,
    avatar: string,
    customPet: CustomPetData | null,
    session: MemberSession | null
  ) => void
  onSwitchAccount: () => void
}

export const ProfileModal = ({
  isOpen,
  onClose,
  currentName,
  currentAvatar,
  memberSession,
  onMemberSessionChange,
  onApplyProfile,
  onSwitchAccount,
}: ProfileModalProps) => {
  const [name, setName] = useState(currentName)
  const [selectedAvatar, setSelectedAvatar] = useState(currentAvatar)
  const [customPet, setCustomPet] = useState<CustomPetData | null>(
    () => memberSession?.member.customPet ?? readSavedCustomPet()
  )
  const [isSaving, setIsSaving] = useState(false)
  const [savedFeedback, setSavedFeedback] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Quick Guest -> Member link inside the office
  const [upgradeMode, setUpgradeMode] = useState<'none' | 'register' | 'login'>('none')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  // Recovery settings for logged-in member
  const [showRecoveryForm, setShowRecoveryForm] = useState(false)
  const [recoveryHint, setRecoveryHint] = useState(() => memberSession?.member.recoveryHint || '')
  const [recoveryAnswer, setRecoveryAnswer] = useState('')
  const [recoverySavedMsg, setRecoverySavedMsg] = useState<string | null>(null)

  if (!isOpen) return null

  const getPreviewUrl = () => {
    if (customPet && selectedAvatar === customPet.avatarToken && customPet.previewDataUrl) {
      return customPet.previewDataUrl
    }
    return getAvatarPreviewDataUrl(selectedAvatar)
  }

  const handleCustomPetChange = (pet: CustomPetData) => {
    setCustomPet(pet)
    saveLocalCustomPet(pet)
  }

  const handleSaveCharacter = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSaving(true)
    const finalName = name.trim() || currentName || 'Alex'
    let nextSession = memberSession

    try {
      saveLocalProfile(finalName, selectedAvatar)
      if (memberSession) {
        const updatedMember = await updateMemberProfile(memberSession.token, {
          displayName: finalName,
          avatar: selectedAvatar,
          customPet,
        })
        nextSession = { token: memberSession.token, member: updatedMember }
        onMemberSessionChange(nextSession)
      }
      onApplyProfile(finalName, selectedAvatar, customPet, nextSession)
      setSavedFeedback(true)
      window.setTimeout(() => setSavedFeedback(false), 1800)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'บันทึกไม่สำเร็จ')
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpgradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSaving(true)
    const finalName = name.trim() || currentName || username.trim() || 'Alex'
    try {
      const session =
        upgradeMode === 'register'
          ? await registerMember({
              username,
              password,
              displayName: finalName,
              avatar: selectedAvatar,
              customPet,
            })
          : await loginMember({ username, password })

      onMemberSessionChange(session)
      setUpgradeMode('none')
      setPassword('')

      if (upgradeMode === 'login') {
        setName(session.member.displayName)
        setSelectedAvatar(session.member.avatar)
        const restoredPet = session.member.customPet ?? customPet
        if (restoredPet) {
          setCustomPet(restoredPet)
          saveLocalCustomPet(restoredPet)
        }
        onApplyProfile(session.member.displayName, session.member.avatar, restoredPet, session)
      } else {
        onApplyProfile(finalName, selectedAvatar, customPet, session)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สำเร็จ')
    } finally {
      setIsSaving(false)
    }
  }

  const handleLogoutAndSwitch = async () => {
    await logoutMember(memberSession?.token)
    onMemberSessionChange(null)
    onSwitchAccount()
  }

  const handleSaveRecovery = async () => {
    if (!memberSession || recoveryAnswer.trim().length < 2) {
      setError('กรุณากรอกคำตอบกันลืมอย่างน้อย 2 ตัวอักษร')
      return
    }
    setError(null)
    setIsSaving(true)
    try {
      const updated = await updateMemberRecovery(memberSession.token, {
        recoveryAnswer,
        recoveryHint: recoveryHint.trim() || undefined,
      })
      onMemberSessionChange({ token: memberSession.token, member: updated })
      setRecoveryAnswer('')
      setRecoverySavedMsg('ตั้งค่ารหัสกันลืมเรียบร้อย!')
      setShowRecoveryForm(false)
      window.setTimeout(() => setRecoverySavedMsg(null), 2500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'บันทึกคำตอบกันลืมไม่สำเร็จ')
    } finally {
      setIsSaving(false)
    }
  }

  const currentAvatarInfo = AVATAR_STYLES.find((a) => a.id === selectedAvatar)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-slate-900 border border-white/10 rounded-3xl shadow-2xl p-5 sm:p-6 text-slate-100 my-auto">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-slate-950 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
              <img
                src={getPreviewUrl()}
                alt={name || 'Avatar'}
                className="w-9 h-10 object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate">
                Member &amp; ตัวละครของคุณ
              </h2>
              <div className="flex items-center gap-1.5 text-xs">
                {memberSession ? (
                  <>
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-emerald-300 font-semibold truncate">
                      @{memberSession.member.username}
                    </span>
                    <span className="text-slate-400 truncate">
                      · {customPet && selectedAvatar === customPet.avatarToken
                        ? customPet.name
                        : currentAvatarInfo?.name || selectedAvatar}
                    </span>
                  </>
                ) : (
                  <>
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-400">Guest Mode (จำเฉพาะเบราว์เซอร์นี้)</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Guest quick sign-in / register prompt */}
        {!memberSession && (
          <div className="mb-4 p-3 rounded-2xl bg-slate-950/80 border border-indigo-500/25 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs text-slate-300 font-medium">
                สมัครหรือเข้าสู่ระบบเพื่อบันทึกตัวละครนี้ไว้ใช้ข้ามเครื่อง
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setUpgradeMode(upgradeMode === 'login' ? 'none' : 'login')
                    setError(null)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                    upgradeMode === 'login'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-indigo-300 hover:bg-slate-700'
                  }`}
                >
                  <LogIn className="w-3 h-3" />
                  เข้าสู่ระบบ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUpgradeMode(upgradeMode === 'register' ? 'none' : 'register')
                    setError(null)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                    upgradeMode === 'register'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-emerald-300 hover:bg-slate-700'
                  }`}
                >
                  <UserPlus className="w-3 h-3" />
                  สมัครสมาชิก
                </button>
              </div>
            </div>

            {upgradeMode !== 'none' && (
              <form onSubmit={handleUpgradeSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
                />
                <input
                  type="password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (4+ ตัว)"
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
                />
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  {upgradeMode === 'register' ? 'สมัคร & ผูกบัญชี' : 'ล็อกอิน'}
                </button>
              </form>
            )}
          </div>
        )}

        {memberSession && (
          <div className="mb-4 p-3 rounded-2xl bg-slate-950/70 border border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs">
                <KeyRound className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-semibold text-slate-200">
                  การกู้คืนบัญชีเมื่อลืมรหัส:
                </span>
                {memberSession.member.hasRecoverySecret ? (
                  <span className="text-emerald-300 font-semibold">ตั้งค่าไว้แล้ว</span>
                ) : (
                  <span className="text-amber-300">ยังไม่ตั้งคำตอบกันลืม</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowRecoveryForm((v) => !v)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-[11px] font-semibold text-amber-300 cursor-pointer"
              >
                {showRecoveryForm ? 'ซ่อน' : memberSession.member.hasRecoverySecret ? 'เปลี่ยนคำตอบกันลืม' : 'ตั้งค่าคำตอบกันลืม'}
              </button>
            </div>

            {memberSession.backupCode && (
              <div className="text-[11px] text-amber-200 flex items-center justify-between gap-2 bg-amber-500/10 border border-amber-400/25 rounded-xl px-2.5 py-1.5">
                <span>Backup Code ของคุณ:</span>
                <code className="font-mono font-bold text-amber-300">{memberSession.backupCode}</code>
              </div>
            )}

            {recoverySavedMsg && (
              <div className="text-[11px] text-emerald-300 font-semibold">{recoverySavedMsg}</div>
            )}

            {showRecoveryForm && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <input
                  type="text"
                  value={recoveryAnswer}
                  onChange={(e) => setRecoveryAnswer(e.target.value)}
                  placeholder="คำตอบกันลืมใหม่ (2+ ตัว)"
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="text"
                  value={recoveryHint}
                  onChange={(e) => setRecoveryHint(e.target.value)}
                  placeholder="คำใบ้ (ไว้ดูตอนลืม)"
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handleSaveRecovery}
                  disabled={isSaving}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  บันทึกรหัสกันลืม
                </button>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSaveCharacter} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800/90 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <CharacterPicker
            selectedAvatar={selectedAvatar}
            onSelectAvatar={setSelectedAvatar}
            customPet={customPet}
            onChangeCustomPet={handleCustomPetChange}
            maxHeightClass="max-h-52"
          />

          {error && (
            <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1 flex-wrap sm:flex-nowrap">
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/25"
            >
              {savedFeedback ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>บันทึกตัวละครเรียบร้อย!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'กำลังบันทึก...' : 'บันทึกและเปลี่ยนตัวละคร'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogoutAndSwitch}
              className="py-3 px-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              title="กลับหน้า Lobby เพื่อสลับบัญชี / ออกจากระบบ"
            >
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>{memberSession ? 'ออกจากระบบ' : 'กลับ Lobby'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
