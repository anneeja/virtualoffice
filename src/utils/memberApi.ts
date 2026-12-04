export interface CustomPetData {
  name: string
  avatarToken: string
  previewDataUrl: string
  detectedGrid?: string
}

export interface MemberProfile {
  username: string
  displayName: string
  avatar: string
  customPet?: CustomPetData | null
  hasRecoverySecret?: boolean
  recoveryHint?: string
  createdAt: number
  updatedAt: number
  lastLoginAt: number
}

export interface MemberSession {
  token: string
  member: MemberProfile
  deviceToken?: string
  backupCode?: string
}

export interface RecoveryInfo {
  exists: boolean
  hasRecoverySecret: boolean
  recoveryHint: string
}

export const PROFILE_STORAGE_KEY = 'atelier:profile'
export const CUSTOM_PET_STORAGE_KEY = 'atelier:custom-pet'
export const MEMBER_SESSION_STORAGE_KEY = 'atelier:member-session'
export const TRUSTED_DEVICES_STORAGE_KEY = 'atelier:trusted-devices'

const LEGACY_KEYS: Record<string, string> = {
  [PROFILE_STORAGE_KEY]: 'virtualoffice:profile',
  [CUSTOM_PET_STORAGE_KEY]: 'virtualoffice:custom-pet',
  [MEMBER_SESSION_STORAGE_KEY]: 'virtualoffice:member-session',
  [TRUSTED_DEVICES_STORAGE_KEY]: 'virtualoffice:trusted-devices',
}

function readStorageItem(key: string): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(key) || window.localStorage.getItem(LEGACY_KEYS[key] || '')
}

export function readSavedProfile(): { name: string; avatar: string } {
  if (typeof window === 'undefined') return { name: '', avatar: 'char1' }
  try {
    const raw = readStorageItem(PROFILE_STORAGE_KEY)
    if (!raw) return { name: '', avatar: 'char1' }
    const parsed = JSON.parse(raw)
    return {
      name: typeof parsed?.name === 'string' ? parsed.name : '',
      avatar: typeof parsed?.avatar === 'string' && parsed.avatar ? parsed.avatar : 'char1',
    }
  } catch {
    return { name: '', avatar: 'char1' }
  }
}

export function saveLocalProfile(name: string, avatar: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ name, avatar }))
  } catch {
    // Ignore storage quota errors
  }
}

export function readSavedCustomPet(): CustomPetData | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = readStorageItem(CUSTOM_PET_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (typeof parsed?.avatarToken === 'string' && parsed.avatarToken.startsWith('codexdata:')) {
      return {
        name: typeof parsed.name === 'string' ? parsed.name : 'My Codex Pet',
        avatarToken: parsed.avatarToken,
        previewDataUrl: typeof parsed.previewDataUrl === 'string' ? parsed.previewDataUrl : '',
        detectedGrid: typeof parsed.detectedGrid === 'string' ? parsed.detectedGrid : undefined,
      }
    }
    return null
  } catch {
    return null
  }
}

export function saveLocalCustomPet(pet: CustomPetData | null) {
  if (typeof window === 'undefined') return
  try {
    if (!pet) {
      window.localStorage.removeItem(CUSTOM_PET_STORAGE_KEY)
      window.localStorage.removeItem(LEGACY_KEYS[CUSTOM_PET_STORAGE_KEY])
    } else {
      window.localStorage.setItem(CUSTOM_PET_STORAGE_KEY, JSON.stringify(pet))
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function saveTrustedDeviceToken(username: string, deviceToken?: string | null) {
  if (typeof window === 'undefined' || !username || !deviceToken) return
  try {
    const raw = readStorageItem(TRUSTED_DEVICES_STORAGE_KEY)
    const map: Record<string, string> = raw ? JSON.parse(raw) : {}
    map[username.trim().toLowerCase()] = deviceToken
    window.localStorage.setItem(TRUSTED_DEVICES_STORAGE_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage errors
  }
}

export function getTrustedDeviceToken(username: string): string | null {
  if (typeof window === 'undefined' || !username) return null
  try {
    const raw = readStorageItem(TRUSTED_DEVICES_STORAGE_KEY)
    if (!raw) return null
    const map = JSON.parse(raw) as Record<string, string>
    return map[username.trim().toLowerCase()] || null
  } catch {
    return null
  }
}

export function readStoredMemberSession(): MemberSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = readStorageItem(MEMBER_SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      typeof parsed?.token === 'string' &&
      parsed.token &&
      parsed?.member &&
      typeof parsed.member.username === 'string'
    ) {
      return parsed as MemberSession
    }
    return null
  } catch {
    return null
  }
}

export function saveStoredMemberSession(session: MemberSession | null) {
  if (typeof window === 'undefined') return
  try {
    if (!session) {
      window.localStorage.removeItem(MEMBER_SESSION_STORAGE_KEY)
      window.localStorage.removeItem(LEGACY_KEYS[MEMBER_SESSION_STORAGE_KEY])
      return
    }
    window.localStorage.setItem(MEMBER_SESSION_STORAGE_KEY, JSON.stringify(session))
    saveLocalProfile(session.member.displayName, session.member.avatar)
    if (session.member.customPet) {
      saveLocalCustomPet(session.member.customPet)
    }
    if (session.deviceToken) {
      saveTrustedDeviceToken(session.member.username, session.deviceToken)
    }
  } catch {
    // Ignore storage quota errors
  }
}

async function postJson<T>(url: string, body: Record<string, unknown>, token?: string): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`)
  }
  return data as T
}

export async function registerMember(payload: {
  username: string
  password: string
  displayName: string
  avatar: string
  customPet?: CustomPetData | null
  recoveryAnswer?: string
  recoveryHint?: string
}): Promise<MemberSession> {
  const session = await postJson<MemberSession>('/api/members/register', payload)
  saveStoredMemberSession(session)
  return session
}

export async function loginMember(payload: {
  username: string
  password: string
}): Promise<MemberSession> {
  const session = await postJson<MemberSession>('/api/members/login', payload)
  saveStoredMemberSession(session)
  return session
}

export async function fetchRecoveryInfo(username: string): Promise<RecoveryInfo> {
  const clean = username.trim().toLowerCase()
  const res = await fetch(`/api/members/recovery-info?username=${encodeURIComponent(clean)}`)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error || `Recovery lookup failed (${res.status})`)
  }
  return data as RecoveryInfo
}

export async function resetMemberPassword(payload: {
  username: string
  newPassword: string
  recoveryAnswer?: string
  deviceToken?: string | null
}): Promise<MemberSession> {
  const session = await postJson<MemberSession>('/api/members/reset-password', {
    username: payload.username,
    newPassword: payload.newPassword,
    recoveryAnswer: payload.recoveryAnswer,
    deviceToken: payload.deviceToken || undefined,
  })
  saveStoredMemberSession(session)
  return session
}

export async function updateMemberRecovery(
  token: string,
  payload: { recoveryAnswer: string; recoveryHint?: string }
): Promise<MemberProfile> {
  const res = await fetch('/api/members/recovery', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data?.member) {
    throw new Error(data?.error || `Recovery update failed (${res.status})`)
  }
  const member = data.member as MemberProfile
  saveStoredMemberSession({ token, member })
  return member
}

export async function fetchCurrentMember(token: string): Promise<MemberProfile | null> {
  const cached = readStoredMemberSession()
  const needsTrust = cached?.member?.username && !getTrustedDeviceToken(cached.member.username)
  const res = await fetch(needsTrust ? '/api/members/me?issueTrust=1' : '/api/members/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (res.status === 401 || res.status === 404) {
    return null
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data?.member) {
    throw new Error(data?.error || `Session check failed (${res.status})`)
  }
  const member = data.member as MemberProfile
  saveStoredMemberSession({
    token,
    member,
    deviceToken: typeof data.deviceToken === 'string' ? data.deviceToken : undefined,
    backupCode: cached?.backupCode,
  })
  return member
}

export async function updateMemberProfile(
  token: string,
  payload: {
    displayName?: string
    avatar?: string
    customPet?: CustomPetData | null
  }
): Promise<MemberProfile> {
  const res = await fetch('/api/members/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data?.member) {
    throw new Error(data?.error || `Profile update failed (${res.status})`)
  }
  const member = data.member as MemberProfile
  saveStoredMemberSession({ token, member })
  return member
}

export async function logoutMember(token?: string | null): Promise<void> {
  saveStoredMemberSession(null)
  if (!token) return
  try {
    await fetch('/api/members/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
  } catch {
    // Ignore network errors on logout
  }
}
