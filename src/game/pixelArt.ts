export type HairStyle = 'spiky' | 'bob' | 'messy' | 'long' | 'twintails' | 'cool'
export type OutfitStyle = 'blazer' | 'cardigan' | 'hoodie' | 'coat' | 'ribbon' | 'jacket'
export type AvatarCategory = 'manga' | 'pet'
export type PetVariant =
  | 'kitten'
  | 'shiba'
  | 'fox'
  | 'otter'
  | 'slime'
  | 'dragon'
  | 'bot'
  | 'calico'
  | 'corgi'
  | 'bunny'
  | 'panda'
  | 'capybara'
  | 'penguin'
  | 'frog'
  | 'duck'
  | 'redpanda'
  | 'axolotl'
  | 'ghost'
  | 'unicorn'
  | 'dino'

export interface AvatarStyle {
  id: string
  name: string
  role: string
  category?: AvatarCategory
  petVariant?: PetVariant
  badgeColor: string
  skin: string
  skinShadow: string
  hair: string
  hairShadow: string
  hairHighlight: string
  eyeColor: string
  eyeDark: string
  hairStyle: HairStyle
  outfitStyle: OutfitStyle
  shirt: string
  shirtShadow: string
  accent: string
  pants: string
  shoes: string
  accessory: 'glasses' | 'clip' | 'headphones' | 'badge' | 'star' | 'scarf'
  accessoryColor: string
}

export const AVATAR_STYLES: AvatarStyle[] = [
  {
    id: 'char1',
    name: 'Alex (アレックス)',
    role: 'Tech Lead',
    badgeColor: '#3b82f6',
    skin: '#ffe3c4',
    skinShadow: '#f1b98e',
    hair: '#2b2438',
    hairShadow: '#171221',
    hairHighlight: '#6b5b8c',
    eyeColor: '#2563eb',
    eyeDark: '#1e3a8a',
    hairStyle: 'spiky',
    outfitStyle: 'blazer',
    shirt: '#2563eb',
    shirtShadow: '#1e3a8a',
    accent: '#ef4444',
    pants: '#1e293b',
    shoes: '#0f172a',
    accessory: 'glasses',
    accessoryColor: '#38bdf8',
  },
  {
    id: 'char2',
    name: 'Mina (ミナ)',
    role: 'Product Designer',
    badgeColor: '#10b981',
    skin: '#ffe9d6',
    skinShadow: '#f2c1a0',
    hair: '#4c1d3d',
    hairShadow: '#2a0e22',
    hairHighlight: '#be185d',
    eyeColor: '#10b981',
    eyeDark: '#065f46',
    hairStyle: 'bob',
    outfitStyle: 'cardigan',
    shirt: '#10b981',
    shirtShadow: '#047857',
    accent: '#fde047',
    pants: '#334155',
    shoes: '#78350f',
    accessory: 'clip',
    accessoryColor: '#f472b6',
  },
  {
    id: 'char3',
    name: 'Leo (レオ)',
    role: 'Frontend Dev',
    badgeColor: '#f97316',
    skin: '#ffdbb8',
    skinShadow: '#e6ae80',
    hair: '#d97706',
    hairShadow: '#92400e',
    hairHighlight: '#fde047',
    eyeColor: '#ea580c',
    eyeDark: '#9a3412',
    hairStyle: 'messy',
    outfitStyle: 'hoodie',
    shirt: '#f97316',
    shirtShadow: '#c2410c',
    accent: '#f8fafc',
    pants: '#18181b',
    shoes: '#ef4444',
    accessory: 'headphones',
    accessoryColor: '#38bdf8',
  },
  {
    id: 'char4',
    name: 'Zara (ザラ)',
    role: 'Data Analyst',
    badgeColor: '#8b5cf6',
    skin: '#ffe5cd',
    skinShadow: '#e9b890',
    hair: '#cbd5e1',
    hairShadow: '#64748b',
    hairHighlight: '#ffffff',
    eyeColor: '#8b5cf6',
    eyeDark: '#4c1d95',
    hairStyle: 'long',
    outfitStyle: 'coat',
    shirt: '#6d28d9',
    shirtShadow: '#4c1d95',
    accent: '#facc15',
    pants: '#1e1b4b',
    shoes: '#312e81',
    accessory: 'badge',
    accessoryColor: '#facc15',
  },
  {
    id: 'char5',
    name: 'Sora (ソラ)',
    role: 'UI Artist',
    badgeColor: '#ec4899',
    skin: '#ffead9',
    skinShadow: '#f0bfd0',
    hair: '#f472b6',
    hairShadow: '#be185d',
    hairHighlight: '#fbcfe8',
    eyeColor: '#ec4899',
    eyeDark: '#831843',
    hairStyle: 'twintails',
    outfitStyle: 'ribbon',
    shirt: '#f8fafc',
    shirtShadow: '#cbd5e1',
    accent: '#ec4899',
    pants: '#be185d',
    shoes: '#831843',
    accessory: 'star',
    accessoryColor: '#fde047',
  },
  {
    id: 'char6',
    name: 'Ren (レン)',
    role: 'Backend Ninja',
    badgeColor: '#06b6d4',
    skin: '#fce0c6',
    skinShadow: '#deb18d',
    hair: '#0f172a',
    hairShadow: '#020617',
    hairHighlight: '#38bdf8',
    eyeColor: '#06b6d4',
    eyeDark: '#164e63',
    hairStyle: 'cool',
    outfitStyle: 'jacket',
    shirt: '#1e293b',
    shirtShadow: '#0f172a',
    accent: '#22d3ee',
    pants: '#0f172a',
    shoes: '#0891b2',
    accessory: 'scarf',
    accessoryColor: '#e11d48',
  },
  {
    id: 'char7',
    name: 'Mei (メイ)',
    role: '🐱 Neko Maid',
    category: 'manga',
    badgeColor: '#f43f5e',
    skin: '#ffead9',
    skinShadow: '#f0bfd0',
    hair: '#312e81',
    hairShadow: '#1e1b4b',
    hairHighlight: '#818cf8',
    eyeColor: '#f43f5e',
    eyeDark: '#881337',
    hairStyle: 'bob',
    outfitStyle: 'ribbon',
    shirt: '#18181b',
    shirtShadow: '#09090b',
    accent: '#ffffff',
    pants: '#18181b',
    shoes: '#09090b',
    accessory: 'clip',
    accessoryColor: '#f472b6',
  },
  {
    id: 'char8',
    name: 'Lumi (ルミ)',
    role: '🪄 Magical Girl',
    category: 'manga',
    badgeColor: '#a855f7',
    skin: '#ffe8d6',
    skinShadow: '#efc09f',
    hair: '#fde047',
    hairShadow: '#ca8a04',
    hairHighlight: '#ffffff',
    eyeColor: '#a855f7',
    eyeDark: '#581c87',
    hairStyle: 'twintails',
    outfitStyle: 'ribbon',
    shirt: '#a855f7',
    shirtShadow: '#7e22ce',
    accent: '#fde047',
    pants: '#9333ea',
    shoes: '#f472b6',
    accessory: 'star',
    accessoryColor: '#fde047',
  },
  // Codex Pets Roster (inspired by codexpets.app)
  {
    id: 'pet-kitten',
    name: 'Jiji (Codex Cat)',
    role: '🐈‍⬛ Coding Kitten',
    category: 'pet',
    petVariant: 'kitten',
    badgeColor: '#f59e0b',
    skin: '#27272a',
    skinShadow: '#18181b',
    hair: '#3f3f46',
    hairShadow: '#18181b',
    hairHighlight: '#f472b6',
    eyeColor: '#fbbf24',
    eyeDark: '#b45309',
    hairStyle: 'spiky',
    outfitStyle: 'hoodie',
    shirt: '#27272a',
    shirtShadow: '#18181b',
    accent: '#ef4444',
    pants: '#18181b',
    shoes: '#f472b6',
    accessory: 'scarf',
    accessoryColor: '#ef4444',
  },
  {
    id: 'pet-shiba',
    name: 'Mochi (Shiba)',
    role: '🐶 Shiba Dev',
    category: 'pet',
    petVariant: 'shiba',
    badgeColor: '#ea580c',
    skin: '#f59e0b',
    skinShadow: '#d97706',
    hair: '#fef3c7',
    hairShadow: '#fde68a',
    hairHighlight: '#ffffff',
    eyeColor: '#3b82f6',
    eyeDark: '#1e293b',
    hairStyle: 'spiky',
    outfitStyle: 'hoodie',
    shirt: '#f59e0b',
    shirtShadow: '#d97706',
    accent: '#ef4444',
    pants: '#fef3c7',
    shoes: '#d97706',
    accessory: 'scarf',
    accessoryColor: '#dc2626',
  },
  {
    id: 'pet-fox',
    name: 'Tsubaki (Kitsune)',
    role: '🦊 Spirit Fox',
    category: 'pet',
    petVariant: 'fox',
    badgeColor: '#fb7185',
    skin: '#fff7ed',
    skinShadow: '#fed7aa',
    hair: '#f8fafc',
    hairShadow: '#e2e8f0',
    hairHighlight: '#f43f5e',
    eyeColor: '#ec4899',
    eyeDark: '#831843',
    hairStyle: 'bob',
    outfitStyle: 'ribbon',
    shirt: '#f8fafc',
    shirtShadow: '#cbd5e1',
    accent: '#e11d48',
    pants: '#e2e8f0',
    shoes: '#e11d48',
    accessory: 'clip',
    accessoryColor: '#f43f5e',
  },
  {
    id: 'pet-otter',
    name: 'Boba (Otter)',
    role: '🧋 Boba Otter',
    category: 'pet',
    petVariant: 'otter',
    badgeColor: '#b45309',
    skin: '#a16207',
    skinShadow: '#78350f',
    hair: '#fef3c7',
    hairShadow: '#fde68a',
    hairHighlight: '#f472b6',
    eyeColor: '#0f172a',
    eyeDark: '#020617',
    hairStyle: 'bob',
    outfitStyle: 'hoodie',
    shirt: '#92400e',
    shirtShadow: '#78350f',
    accent: '#f472b6',
    pants: '#78350f',
    shoes: '#451a03',
    accessory: 'star',
    accessoryColor: '#f472b6',
  },
  {
    id: 'pet-slime',
    name: 'Rimuru (Slime)',
    role: '💧 Sage Slime',
    category: 'pet',
    petVariant: 'slime',
    badgeColor: '#06b6d4',
    skin: '#38bdf8',
    skinShadow: '#0284c7',
    hair: '#7dd3fc',
    hairShadow: '#0369a1',
    hairHighlight: '#e0f2fe',
    eyeColor: '#fde047',
    eyeDark: '#ca8a04',
    hairStyle: 'bob',
    outfitStyle: 'hoodie',
    shirt: '#38bdf8',
    shirtShadow: '#0284c7',
    accent: '#fde047',
    pants: '#0284c7',
    shoes: '#0369a1',
    accessory: 'star',
    accessoryColor: '#facc15',
  },
  {
    id: 'pet-dragon',
    name: 'Pyro (Dragon)',
    role: '🐉 Diff Dragon',
    category: 'pet',
    petVariant: 'dragon',
    badgeColor: '#10b981',
    skin: '#10b981',
    skinShadow: '#047857',
    hair: '#a7f3d0',
    hairShadow: '#065f46',
    hairHighlight: '#fde047',
    eyeColor: '#f97316',
    eyeDark: '#9a3412',
    hairStyle: 'spiky',
    outfitStyle: 'jacket',
    shirt: '#10b981',
    shirtShadow: '#047857',
    accent: '#fbbf24',
    pants: '#065f46',
    shoes: '#fbbf24',
    accessory: 'badge',
    accessoryColor: '#fbbf24',
  },
  {
    id: 'pet-bot',
    name: 'Tasky (Codex Bot)',
    role: '🤖 AI Helper Bot',
    category: 'pet',
    petVariant: 'bot',
    badgeColor: '#6366f1',
    skin: '#f8fafc',
    skinShadow: '#cbd5e1',
    hair: '#0f172a',
    hairShadow: '#020617',
    hairHighlight: '#22d3ee',
    eyeColor: '#22d3ee',
    eyeDark: '#0891b2',
    hairStyle: 'cool',
    outfitStyle: 'jacket',
    shirt: '#e2e8f0',
    shirtShadow: '#94a3b8',
    accent: '#22d3ee',
    pants: '#475569',
    shoes: '#0f172a',
    accessory: 'badge',
    accessoryColor: '#22d3ee',
  },
  {
    id: 'pet-calico',
    name: 'Nyanko (Lucky Cat)',
    role: '🐱 Fortune Neko',
    category: 'pet',
    petVariant: 'calico',
    badgeColor: '#f43f5e',
    skin: '#fffbeb',
    skinShadow: '#fde68a',
    hair: '#ea580c',
    hairShadow: '#1e293b',
    hairHighlight: '#facc15',
    eyeColor: '#f59e0b',
    eyeDark: '#92400e',
    hairStyle: 'bob',
    outfitStyle: 'ribbon',
    shirt: '#fffbeb',
    shirtShadow: '#fef3c7',
    accent: '#dc2626',
    pants: '#fde68a',
    shoes: '#ea580c',
    accessory: 'scarf',
    accessoryColor: '#dc2626',
  },
  {
    id: 'pet-corgi',
    name: 'Loaf (Corgi)',
    role: '🐶 Fluffy Corgi',
    category: 'pet',
    petVariant: 'corgi',
    badgeColor: '#f97316',
    skin: '#fb923c',
    skinShadow: '#ea580c',
    hair: '#ffffff',
    hairShadow: '#fed7aa',
    hairHighlight: '#ffffff',
    eyeColor: '#0f172a',
    eyeDark: '#020617',
    hairStyle: 'spiky',
    outfitStyle: 'hoodie',
    shirt: '#fb923c',
    shirtShadow: '#ea580c',
    accent: '#38bdf8',
    pants: '#ffffff',
    shoes: '#ea580c',
    accessory: 'scarf',
    accessoryColor: '#38bdf8',
  },
  {
    id: 'pet-bunny',
    name: 'Usagi (Bunny)',
    role: '🐰 Mochi Bunny',
    category: 'pet',
    petVariant: 'bunny',
    badgeColor: '#f472b6',
    skin: '#fff1f2',
    skinShadow: '#fecdd3',
    hair: '#fbcfe8',
    hairShadow: '#f472b6',
    hairHighlight: '#ffffff',
    eyeColor: '#f43f5e',
    eyeDark: '#9f1239',
    hairStyle: 'bob',
    outfitStyle: 'ribbon',
    shirt: '#fff1f2',
    shirtShadow: '#ffe4e6',
    accent: '#f472b6',
    pants: '#fecdd3',
    shoes: '#f472b6',
    accessory: 'clip',
    accessoryColor: '#f472b6',
  },
  {
    id: 'pet-panda',
    name: 'Bao (Panda)',
    role: '🐼 Bamboo Panda',
    category: 'pet',
    petVariant: 'panda',
    badgeColor: '#22c55e',
    skin: '#f8fafc',
    skinShadow: '#cbd5e1',
    hair: '#18181b',
    hairShadow: '#09090b',
    hairHighlight: '#e2e8f0',
    eyeColor: '#18181b',
    eyeDark: '#09090b',
    hairStyle: 'bob',
    outfitStyle: 'hoodie',
    shirt: '#f8fafc',
    shirtShadow: '#e2e8f0',
    accent: '#22c55e',
    pants: '#18181b',
    shoes: '#18181b',
    accessory: 'badge',
    accessoryColor: '#22c55e',
  },
  {
    id: 'pet-capybara',
    name: 'Yuzu (Capybara)',
    role: '🍊 Chill Capybara',
    category: 'pet',
    petVariant: 'capybara',
    badgeColor: '#d97706',
    skin: '#b47b4e',
    skinShadow: '#8b5a34',
    hair: '#f97316',
    hairShadow: '#c2410c',
    hairHighlight: '#fde047',
    eyeColor: '#292524',
    eyeDark: '#1c1917',
    hairStyle: 'bob',
    outfitStyle: 'hoodie',
    shirt: '#b47b4e',
    shirtShadow: '#8b5a34',
    accent: '#f97316',
    pants: '#8b5a34',
    shoes: '#5c3a21',
    accessory: 'star',
    accessoryColor: '#f97316',
  },
  {
    id: 'pet-penguin',
    name: 'Pippin (Penguin)',
    role: '🐧 Cozy Penguin',
    category: 'pet',
    petVariant: 'penguin',
    badgeColor: '#0284c7',
    skin: '#1e3a8a',
    skinShadow: '#172554',
    hair: '#ffffff',
    hairShadow: '#e2e8f0',
    hairHighlight: '#38bdf8',
    eyeColor: '#0f172a',
    eyeDark: '#020617',
    hairStyle: 'bob',
    outfitStyle: 'hoodie',
    shirt: '#1e3a8a',
    shirtShadow: '#172554',
    accent: '#38bdf8',
    pants: '#f97316',
    shoes: '#f97316',
    accessory: 'scarf',
    accessoryColor: '#38bdf8',
  },
  {
    id: 'pet-frog',
    name: 'Kero (Frog)',
    role: '🐸 Rainy Frog',
    category: 'pet',
    petVariant: 'frog',
    badgeColor: '#84cc16',
    skin: '#84cc16',
    skinShadow: '#4d7c0f',
    hair: '#bef264',
    hairShadow: '#3f6212',
    hairHighlight: '#ecfccb',
    eyeColor: '#0f172a',
    eyeDark: '#020617',
    hairStyle: 'bob',
    outfitStyle: 'hoodie',
    shirt: '#84cc16',
    shirtShadow: '#65a30d',
    accent: '#22c55e',
    pants: '#4d7c0f',
    shoes: '#4d7c0f',
    accessory: 'star',
    accessoryColor: '#22c55e',
  },
  {
    id: 'pet-duck',
    name: 'Pip (Duckling)',
    role: '🐥 Sunny Duck',
    category: 'pet',
    petVariant: 'duck',
    badgeColor: '#eab308',
    skin: '#fde047',
    skinShadow: '#eab308',
    hair: '#fef08a',
    hairShadow: '#ca8a04',
    hairHighlight: '#ffffff',
    eyeColor: '#0f172a',
    eyeDark: '#020617',
    hairStyle: 'spiky',
    outfitStyle: 'ribbon',
    shirt: '#fde047',
    shirtShadow: '#eab308',
    accent: '#3b82f6',
    pants: '#f97316',
    shoes: '#f97316',
    accessory: 'clip',
    accessoryColor: '#3b82f6',
  },
  {
    id: 'pet-redpanda',
    name: 'MeiMei (Red Panda)',
    role: '🦝 Red Panda',
    category: 'pet',
    petVariant: 'redpanda',
    badgeColor: '#dc2626',
    skin: '#ea580c',
    skinShadow: '#9a3412',
    hair: '#fffbeb',
    hairShadow: '#451a03',
    hairHighlight: '#fed7aa',
    eyeColor: '#1c1917',
    eyeDark: '#09090b',
    hairStyle: 'bob',
    outfitStyle: 'hoodie',
    shirt: '#ea580c',
    shirtShadow: '#9a3412',
    accent: '#fef3c7',
    pants: '#451a03',
    shoes: '#451a03',
    accessory: 'scarf',
    accessoryColor: '#fef3c7',
  },
  {
    id: 'pet-axolotl',
    name: 'Lottie (Axolotl)',
    role: '🩷 Water Axolotl',
    category: 'pet',
    petVariant: 'axolotl',
    badgeColor: '#f472b6',
    skin: '#fbcfe8',
    skinShadow: '#f472b6',
    hair: '#f43f5e',
    hairShadow: '#be123c',
    hairHighlight: '#fff1f2',
    eyeColor: '#be185d',
    eyeDark: '#831843',
    hairStyle: 'bob',
    outfitStyle: 'ribbon',
    shirt: '#fbcfe8',
    shirtShadow: '#f9a8d4',
    accent: '#f43f5e',
    pants: '#f472b6',
    shoes: '#ec4899',
    accessory: 'star',
    accessoryColor: '#f43f5e',
  },
  {
    id: 'pet-ghost',
    name: 'Boo (Dev Ghost)',
    role: '👻 Cute Spirit',
    category: 'pet',
    petVariant: 'ghost',
    badgeColor: '#c084fc',
    skin: '#f5f3ff',
    skinShadow: '#ddd6fe',
    hair: '#e9d5ff',
    hairShadow: '#a855f7',
    hairHighlight: '#ffffff',
    eyeColor: '#7c3aed',
    eyeDark: '#4c1d95',
    hairStyle: 'bob',
    outfitStyle: 'coat',
    shirt: '#f5f3ff',
    shirtShadow: '#ddd6fe',
    accent: '#c084fc',
    pants: '#ddd6fe',
    shoes: '#c084fc',
    accessory: 'star',
    accessoryColor: '#fde047',
  },
  {
    id: 'pet-unicorn',
    name: 'Stardust (Unicorn)',
    role: '🦄 Pastel Unicorn',
    category: 'pet',
    petVariant: 'unicorn',
    badgeColor: '#e879f9',
    skin: '#fdf4ff',
    skinShadow: '#f5d0fe',
    hair: '#f472b6',
    hairShadow: '#c084fc',
    hairHighlight: '#38bdf8',
    eyeColor: '#a855f7',
    eyeDark: '#6b21a8',
    hairStyle: 'long',
    outfitStyle: 'ribbon',
    shirt: '#fdf4ff',
    shirtShadow: '#fae8ff',
    accent: '#fde047',
    pants: '#f5d0fe',
    shoes: '#facc15',
    accessory: 'star',
    accessoryColor: '#fde047',
  },
  {
    id: 'pet-dino',
    name: 'Rexy (Chibi Dino)',
    role: '🦖 Coding Dino',
    category: 'pet',
    petVariant: 'dino',
    badgeColor: '#14b8a6',
    skin: '#2dd4bf',
    skinShadow: '#0d9488',
    hair: '#fde047',
    hairShadow: '#ca8a04',
    hairHighlight: '#99f6e4',
    eyeColor: '#0f766e',
    eyeDark: '#134e4a',
    hairStyle: 'spiky',
    outfitStyle: 'jacket',
    shirt: '#2dd4bf',
    shirtShadow: '#0d9488',
    accent: '#fde047',
    pants: '#0f766e',
    shoes: '#115e59',
    accessory: 'badge',
    accessoryColor: '#fde047',
  },
]

export type Direction = 'down' | 'left' | 'right' | 'up'

const INK = '#111827'

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 1.5
) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fillStyle = fill
  ctx.fill()
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = lineWidth
    ctx.stroke()
  }
}

function drawAnimeEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  av: AvatarStyle,
  isBlinking: boolean,
  scaleX = 1
) {
  if (isBlinking) {
    // Happy curved manga blink lash
    ctx.strokeStyle = INK
    ctx.lineWidth = 2.1
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(cx, cy + 1.2, 3.3 * scaleX, Math.PI * 1.12, Math.PI * 1.88)
    ctx.stroke()
    return
  }

  const rx = 3.3 * scaleX
  const ry = 4.2

  // Sclera (white eye backdrop)
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()

  // Iris gradient (dark top, vibrant bottom bounce)
  const irisGrad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry)
  irisGrad.addColorStop(0, av.eyeDark)
  irisGrad.addColorStop(0.55, av.eyeColor)
  irisGrad.addColorStop(1, '#ffffff')

  ctx.fillStyle = irisGrad
  ctx.beginPath()
  ctx.ellipse(cx, cy + 0.3, rx * 0.85, ry * 0.88, 0, 0, Math.PI * 2)
  ctx.fill()

  // Pupil center
  ctx.fillStyle = '#090d16'
  ctx.beginPath()
  ctx.ellipse(cx, cy + 0.2, rx * 0.42, ry * 0.44, 0, 0, Math.PI * 2)
  ctx.fill()

  // Thick anime upper eyelash curve
  ctx.strokeStyle = INK
  ctx.lineWidth = 2.3
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx + 0.4, ry + 0.2, 0, Math.PI * 1.05, Math.PI * 1.95)
  ctx.stroke()

  // Subtle lower lid accent
  ctx.lineWidth = 0.9
  ctx.beginPath()
  ctx.ellipse(cx, cy + 0.3, rx * 0.75, ry * 0.95, 0, Math.PI * 0.2, Math.PI * 0.8)
  ctx.stroke()

  // Twin anime sparkle catchlights
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(cx - 1.0 * scaleX, cy - 1.5, 1.35, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(cx + 1.0 * scaleX, cy + 1.5, 0.7, 0, Math.PI * 2)
  ctx.fill()
}

function drawBackHair(
  ctx: CanvasRenderingContext2D,
  av: AvatarStyle,
  headCenterX: number,
  headCenterY: number,
  dir: Direction,
  walkBounce: number
) {
  ctx.fillStyle = av.hairShadow
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.6
  ctx.lineJoin = 'round'

  if (av.hairStyle === 'long') {
    // Sleek long anime hair flowing behind shoulders
    ctx.beginPath()
    if (dir === 'left' || dir === 'right') {
      const backX = dir === 'left' ? headCenterX + 8 : headCenterX - 8
      ctx.moveTo(headCenterX - 10, headCenterY - 8)
      ctx.quadraticCurveTo(backX + (dir === 'left' ? 14 : -14), headCenterY + 6, backX + (dir === 'left' ? 11 : -11), headCenterY + 34 + walkBounce)
      ctx.lineTo(headCenterX + (dir === 'left' ? -2 : 2), headCenterY + 32 + walkBounce)
      ctx.closePath()
    } else {
      ctx.moveTo(headCenterX - 15, headCenterY - 2)
      ctx.quadraticCurveTo(headCenterX - 20, headCenterY + 18, headCenterX - 16, headCenterY + 35 + walkBounce)
      ctx.lineTo(headCenterX - 7, headCenterY + 32 + walkBounce)
      ctx.lineTo(headCenterX, headCenterY + 36 + walkBounce)
      ctx.lineTo(headCenterX + 7, headCenterY + 32 + walkBounce)
      ctx.lineTo(headCenterX + 16, headCenterY + 35 + walkBounce)
      ctx.quadraticCurveTo(headCenterX + 20, headCenterY + 18, headCenterX + 15, headCenterY - 2)
      ctx.closePath()
    }
    ctx.fill()
    ctx.stroke()
  } else if (av.hairStyle === 'twintails') {
    // Cute bouncy twin-tails on both sides
    const drawTail = (side: -1 | 1) => {
      ctx.fillStyle = av.hair
      ctx.beginPath()
      const sx = headCenterX + side * 14
      const sy = headCenterY - 6
      ctx.moveTo(sx, sy)
      ctx.quadraticCurveTo(
        sx + side * 12,
        sy + 6 + walkBounce * 0.6,
        sx + side * 9,
        sy + 26 + walkBounce
      )
      ctx.quadraticCurveTo(sx + side * 2, sy + 28 + walkBounce, sx + side * 1, sy + 16)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    if (dir === 'down' || dir === 'up') {
      drawTail(-1)
      drawTail(1)
    } else {
      drawTail(dir === 'left' ? 1 : -1)
    }
  } else if (av.hairStyle === 'bob') {
    if (dir === 'down') {
      ctx.beginPath()
      ctx.moveTo(headCenterX - 16, headCenterY - 3)
      ctx.quadraticCurveTo(headCenterX - 19, headCenterY + 13, headCenterX - 13, headCenterY + 17)
      ctx.lineTo(headCenterX + 13, headCenterY + 17)
      ctx.quadraticCurveTo(headCenterX + 19, headCenterY + 13, headCenterX + 16, headCenterY - 3)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
  }
}

/**
 * Draws a crisp Anime / Manga Chibi character or Codex Pet onto a 64x80 HTMLCanvasElement.
 */
export function drawCharacterToCanvas(
  ctx: CanvasRenderingContext2D,
  av: AvatarStyle,
  dir: Direction,
  state: 'idle' | 'walk',
  frame: number
) {
  ctx.clearRect(0, 0, 64, 80)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  if (av.petVariant) {
    drawPetToCanvas(ctx, av, dir, state, frame)
    return
  }

  const isWalking = state === 'walk'
  const bobY = isWalking ? (frame % 2 === 0 ? -2.4 : 0.6) : frame === 1 ? 0.9 : 0
  const walkBounce = isWalking ? (frame % 2 === 0 ? 2.4 : -0.8) : 0
  const isBlinking = !isWalking && frame === 2

  let leftLegY = 0
  let rightLegY = 0
  let leftArmY = 0
  let rightArmY = 0

  if (isWalking) {
    if (frame === 0) {
      leftLegY = -3
      rightLegY = 2.5
      leftArmY = 3
      rightArmY = -3
    } else if (frame === 2) {
      leftLegY = 2.5
      rightLegY = -3
      leftArmY = -3
      rightArmY = 3
    }
  }

  // 1. Soft elliptical ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)'
  ctx.beginPath()
  ctx.ellipse(32, 74, isWalking && frame % 2 === 0 ? 14 : 16, 4.8, 0, 0, Math.PI * 2)
  ctx.fill()

  const headCenterX = 32
  const headCenterY = 25.5 + bobY
  const torsoY = 40.5 + bobY

  // Back hair layer (behind torso/head)
  if (dir !== 'up') {
    drawBackHair(ctx, av, headCenterX, headCenterY, dir, walkBounce)
  }

  // 2. Legs & Anime Sneakers / Boots
  if (dir === 'down' || dir === 'up') {
    roundRect(ctx, 21.5, 57 + leftLegY, 7.5, 11.5, 3.5, av.pants, INK, 1.5)
    roundRect(ctx, 20.5, 65.5 + leftLegY, 9.5, 6.5, 3, av.shoes, INK, 1.5)
    ctx.fillStyle = 'rgba(255,255,255,0.45)'
    ctx.fillRect(22, 69 + leftLegY, 6.5, 1.5)

    roundRect(ctx, 35, 57 + rightLegY, 7.5, 11.5, 3.5, av.pants, INK, 1.5)
    roundRect(ctx, 34, 65.5 + rightLegY, 9.5, 6.5, 3, av.shoes, INK, 1.5)
    ctx.fillStyle = 'rgba(255,255,255,0.45)'
    ctx.fillRect(35.5, 69 + rightLegY, 6.5, 1.5)
  } else {
    const stride = isWalking ? (frame === 0 ? -4 : frame === 2 ? 4 : 0) : 0
    roundRect(ctx, 25 + stride, 57, 7.5, 11.5, 3.5, av.pants, INK, 1.5)
    roundRect(ctx, 24 + stride, 65.5, 10.5, 6.5, 3, av.shoes, INK, 1.5)
    roundRect(ctx, 31.5 - stride, 57, 7.5, 11.5, 3.5, av.pants, INK, 1.5)
    roundRect(ctx, 30.5 - stride, 65.5, 10.5, 6.5, 3, av.shoes, INK, 1.5)
  }

  // 3. Arms & Hands (Front/Back view)
  if (dir === 'down' || dir === 'up') {
    roundRect(ctx, 13.5, torsoY + 2 + leftArmY, 6.5, 14, 3.2, av.shirtShadow, INK, 1.5)
    ctx.beginPath()
    ctx.arc(16.7, torsoY + 16.5 + leftArmY, 3.1, 0, Math.PI * 2)
    ctx.fillStyle = av.skin
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.3
    ctx.stroke()

    roundRect(ctx, 44, torsoY + 2 + rightArmY, 6.5, 14, 3.2, av.shirtShadow, INK, 1.5)
    ctx.beginPath()
    ctx.arc(47.3, torsoY + 16.5 + rightArmY, 3.1, 0, Math.PI * 2)
    ctx.fillStyle = av.skin
    ctx.fill()
    ctx.stroke()
  }

  // 4. Cel-Shaded Chibi Torso & Anime Outfit Details
  const torsoGrad = ctx.createLinearGradient(0, torsoY, 0, torsoY + 21)
  torsoGrad.addColorStop(0, av.shirt)
  torsoGrad.addColorStop(1, av.shirtShadow)

  ctx.beginPath()
  ctx.moveTo(20, torsoY + 2)
  ctx.lineTo(44, torsoY + 2)
  ctx.quadraticCurveTo(46, torsoY + 16, 44, torsoY + 21)
  ctx.lineTo(20, torsoY + 21)
  ctx.quadraticCurveTo(18, torsoY + 16, 20, torsoY + 2)
  ctx.closePath()
  ctx.fillStyle = torsoGrad
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.6
  ctx.stroke()

  if (dir === 'down') {
    if (av.outfitStyle === 'blazer' || av.outfitStyle === 'cardigan') {
      // Crisp anime shirt V-collar + necktie/ribbon
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.moveTo(26, torsoY + 2)
      ctx.lineTo(38, torsoY + 2)
      ctx.lineTo(32, torsoY + 12)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.1
      ctx.stroke()

      ctx.fillStyle = av.accent
      ctx.beginPath()
      ctx.moveTo(30.5, torsoY + 4)
      ctx.lineTo(33.5, torsoY + 4)
      ctx.lineTo(33.8, torsoY + 13)
      ctx.lineTo(32, torsoY + 16)
      ctx.lineTo(30.2, torsoY + 13)
      ctx.closePath()
      ctx.fill()
    } else if (av.outfitStyle === 'ribbon') {
      // Sailor collar + cute ribbon bow
      ctx.fillStyle = av.accent
      ctx.beginPath()
      ctx.moveTo(23, torsoY + 2)
      ctx.lineTo(41, torsoY + 2)
      ctx.lineTo(32, torsoY + 10)
      ctx.closePath()
      ctx.fill()
      roundRect(ctx, 28, torsoY + 7, 8, 4.5, 2, '#f43f5e', INK, 1)
    } else if (av.outfitStyle === 'hoodie') {
      // Hoodie collar + drawstrings
      roundRect(ctx, 25, torsoY + 1, 14, 5, 2.5, av.shirtShadow, INK, 1.2)
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(29, torsoY + 6)
      ctx.lineTo(29, torsoY + 13)
      ctx.moveTo(35, torsoY + 6)
      ctx.lineTo(35, torsoY + 13)
      ctx.stroke()
    } else {
      // Stylish high-collar jacket/coat zipper + accent lapel
      ctx.strokeStyle = av.accent
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(32, torsoY + 3)
      ctx.lineTo(32, torsoY + 20)
      ctx.stroke()
    }

    if (av.accessory === 'badge') {
      ctx.beginPath()
      ctx.arc(39, torsoY + 10, 2.4, 0, Math.PI * 2)
      ctx.fillStyle = av.accessoryColor
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 1
      ctx.stroke()
    }
    if (av.accessory === 'scarf') {
      roundRect(ctx, 22, torsoY, 20, 6, 3, av.accessoryColor, INK, 1.3)
      roundRect(ctx, 33, torsoY + 4, 6, 11, 2.5, av.accessoryColor, INK, 1.3)
    }
    if (av.accessory === 'headphones') {
      roundRect(ctx, 24, torsoY + 1, 16, 4.5, 2.2, av.accessoryColor, INK, 1.1)
    }
  } else if (dir === 'left' || dir === 'right') {
    const swing = isWalking ? (frame === 0 ? -4 : frame === 2 ? 4 : 0) : 0
    if (av.accessory === 'scarf') {
      roundRect(ctx, 23, torsoY, 18, 5.5, 2.8, av.accessoryColor, INK, 1.3)
    }
    roundRect(ctx, 28 + swing, torsoY + 4, 7.5, 13.5, 3.8, av.shirtShadow, INK, 1.5)
    ctx.beginPath()
    ctx.arc(31.8 + swing, torsoY + 17.5, 3.1, 0, Math.PI * 2)
    ctx.fillStyle = av.skin
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.3
    ctx.stroke()
  }

  // 5. Anime Tapered Chin & Cel-Shaded Head
  // Neck shadow
  ctx.fillStyle = av.skinShadow
  ctx.fillRect(29, headCenterY + 11, 6, 5)

  // Ears peeking softly
  if (dir === 'down') {
    for (const ex of [headCenterX - 15.2, headCenterX + 15.2]) {
      ctx.beginPath()
      ctx.ellipse(ex, headCenterY + 2, 2.4, 3.6, 0, 0, Math.PI * 2)
      ctx.fillStyle = av.skin
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.4
      ctx.stroke()
    }
  }

  // Anime tapered V-jaw silhouette
  ctx.beginPath()
  ctx.moveTo(headCenterX - 15, headCenterY - 3)
  ctx.bezierCurveTo(
    headCenterX - 16,
    headCenterY - 17,
    headCenterX + 16,
    headCenterY - 17,
    headCenterX + 15,
    headCenterY - 3
  )
  ctx.quadraticCurveTo(headCenterX + 14.5, headCenterY + 9, headCenterX, headCenterY + 14.2)
  ctx.quadraticCurveTo(headCenterX - 14.5, headCenterY + 9, headCenterX - 15, headCenterY - 3)
  ctx.closePath()
  ctx.fillStyle = av.skin
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.8
  ctx.stroke()

  // Subtle chin cel-shadow
  ctx.beginPath()
  ctx.moveTo(headCenterX - 10, headCenterY + 9.5)
  ctx.quadraticCurveTo(headCenterX, headCenterY + 14, headCenterX + 10, headCenterY + 9.5)
  ctx.strokeStyle = av.skinShadow
  ctx.lineWidth = 1.8
  ctx.stroke()

  if (dir === 'down') {
    // Soft anime cheek blush + diagonal manga blush ticks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.34)'
    ctx.beginPath()
    ctx.ellipse(headCenterX - 9.5, headCenterY + 4.8, 3.3, 1.7, 0, 0, Math.PI * 2)
    ctx.ellipse(headCenterX + 9.5, headCenterY + 4.8, 3.3, 1.7, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)'
    ctx.lineWidth = 0.9
    ctx.beginPath()
    ctx.moveTo(headCenterX - 10.8, headCenterY + 5.6)
    ctx.lineTo(headCenterX - 9.8, headCenterY + 4.2)
    ctx.moveTo(headCenterX - 8.6, headCenterY + 5.6)
    ctx.lineTo(headCenterX - 7.6, headCenterY + 4.2)
    ctx.moveTo(headCenterX + 8.6, headCenterY + 5.6)
    ctx.lineTo(headCenterX + 9.6, headCenterY + 4.2)
    ctx.moveTo(headCenterX + 10.8, headCenterY + 5.6)
    ctx.lineTo(headCenterX + 11.8, headCenterY + 4.2)
    ctx.stroke()

    // Expressive Manga Eyes
    drawAnimeEye(ctx, headCenterX - 6.8, headCenterY + 1.2, av, isBlinking)
    drawAnimeEye(ctx, headCenterX + 6.8, headCenterY + 1.2, av, isBlinking)

    // Manga eyebrows
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.3
    ctx.beginPath()
    ctx.moveTo(headCenterX - 10, headCenterY - 4.3)
    ctx.quadraticCurveTo(headCenterX - 6.8, headCenterY - 5.6, headCenterX - 4, headCenterY - 4.2)
    ctx.moveTo(headCenterX + 4, headCenterY - 4.2)
    ctx.quadraticCurveTo(headCenterX + 6.8, headCenterY - 5.6, headCenterX + 10, headCenterY - 4.3)
    ctx.stroke()

    // Cute tiny anime nose tick & smile
    ctx.fillStyle = av.skinShadow
    ctx.fillRect(headCenterX - 0.5, headCenterY + 4.8, 1.2, 1.2)

    ctx.strokeStyle = '#9a4a3a'
    ctx.lineWidth = 1.4
    ctx.lineCap = 'round'
    ctx.beginPath()
    if (av.hairStyle === 'twintails' || av.hairStyle === 'bob') {
      // Cute cheerful 'w' or happy cat-like anime smile
      ctx.arc(headCenterX - 1.5, headCenterY + 8.2, 1.6, 0.1 * Math.PI, 0.9 * Math.PI)
      ctx.arc(headCenterX + 1.5, headCenterY + 8.2, 1.6, 0.1 * Math.PI, 0.9 * Math.PI)
    } else {
      ctx.arc(headCenterX, headCenterY + 7.5, 2.5, 0.18 * Math.PI, 0.82 * Math.PI)
    }
    ctx.stroke()

    // Front Manga Hair Crown & Layered Sharp Bangs
    drawFrontMangaHairDown(ctx, av, headCenterX, headCenterY)

    // Special cat ears & frilly maid headband for char7 (Neko Maid)
    if (av.id === 'char7') {
      roundRect(ctx, headCenterX - 11, headCenterY - 15.5, 22, 4, 2, '#ffffff', INK, 1.1)
      for (const side of [-1, 1]) {
        ctx.fillStyle = av.hair
        ctx.strokeStyle = INK
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(headCenterX + side * 6, headCenterY - 13)
        ctx.lineTo(headCenterX + side * 14, headCenterY - 22)
        ctx.lineTo(headCenterX + side * 15, headCenterY - 9)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#f472b6'
        ctx.beginPath()
        ctx.arc(headCenterX + side * 11, headCenterY - 14.5, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Glasses / Clip / Star / Headphones
    if (av.accessory === 'glasses') {
      ctx.strokeStyle = av.accessoryColor
      ctx.lineWidth = 1.7
      ctx.beginPath()
      ctx.roundRect(headCenterX - 11.2, headCenterY - 2.6, 9.2, 7.2, 2)
      ctx.roundRect(headCenterX + 2, headCenterY - 2.6, 9.2, 7.2, 2)
      ctx.moveTo(headCenterX - 2, headCenterY + 0.5)
      ctx.lineTo(headCenterX + 2, headCenterY + 0.5)
      ctx.stroke()
    }
    if (av.accessory === 'clip') {
      roundRect(ctx, headCenterX + 7.5, headCenterY - 8.5, 6.5, 3.2, 1.5, av.accessoryColor, INK, 1)
    }
    if (av.accessory === 'star') {
      ctx.fillStyle = av.accessoryColor
      ctx.strokeStyle = INK
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(headCenterX + 9.5, headCenterY - 8, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
    if (av.accessory === 'headphones') {
      ctx.strokeStyle = av.accessoryColor
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(headCenterX, headCenterY - 2, 16.5, Math.PI * 1.05, Math.PI * 1.95)
      ctx.stroke()
      roundRect(ctx, headCenterX - 18.5, headCenterY - 5, 4.5, 11, 2.2, av.accessoryColor, INK, 1.2)
      roundRect(ctx, headCenterX + 14, headCenterY - 5, 4.5, 11, 2.2, av.accessoryColor, INK, 1.2)
    }
  } else if (dir === 'left' || dir === 'right') {
    const facingLeft = dir === 'left'
    const eyeX = facingLeft ? headCenterX - 8.5 : headCenterX + 8.5

    drawAnimeEye(ctx, eyeX, headCenterY + 1.2, av, isBlinking, 0.85)

    // Cheek blush
    ctx.fillStyle = 'rgba(251, 113, 133, 0.35)'
    ctx.beginPath()
    ctx.ellipse(facingLeft ? headCenterX - 10 : headCenterX + 10, headCenterY + 5, 2.6, 1.4, 0, 0, Math.PI * 2)
    ctx.fill()

    // Profile Manga Hair
    ctx.fillStyle = av.hair
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(headCenterX - 15, headCenterY - 3)
    ctx.bezierCurveTo(headCenterX - 16, headCenterY - 19, headCenterX + 16, headCenterY - 19, headCenterX + 15, headCenterY - 3)
    if (facingLeft) {
      ctx.quadraticCurveTo(headCenterX + 16, headCenterY + 10, headCenterX + 6, headCenterY + 12)
      ctx.lineTo(headCenterX + 2, headCenterY + 2)
      ctx.quadraticCurveTo(headCenterX - 6, headCenterY - 4, headCenterX - 15, headCenterY - 3)
    } else {
      ctx.quadraticCurveTo(headCenterX + 6, headCenterY - 4, headCenterX - 2, headCenterY + 2)
      ctx.lineTo(headCenterX - 6, headCenterY + 12)
      ctx.quadraticCurveTo(headCenterX - 16, headCenterY + 10, headCenterX - 15, headCenterY - 3)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Bang tip
    ctx.beginPath()
    if (facingLeft) {
      ctx.moveTo(headCenterX - 14, headCenterY - 7)
      ctx.lineTo(headCenterX - 18, headCenterY - 2)
      ctx.lineTo(headCenterX - 10, headCenterY - 3)
    } else {
      ctx.moveTo(headCenterX + 14, headCenterY - 7)
      ctx.lineTo(headCenterX + 18, headCenterY - 2)
      ctx.lineTo(headCenterX + 10, headCenterY - 3)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Anime hair highlight arc
    ctx.strokeStyle = av.hairHighlight
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.arc(headCenterX, headCenterY - 5, 10, Math.PI * 1.2, Math.PI * 1.8)
    ctx.stroke()

    if (av.accessory === 'glasses') {
      ctx.strokeStyle = av.accessoryColor
      ctx.lineWidth = 1.7
      ctx.beginPath()
      ctx.roundRect(eyeX - 4.2, headCenterY - 2.6, 8.2, 7, 2)
      ctx.stroke()
    }
    if (av.accessory === 'headphones') {
      ctx.strokeStyle = av.accessoryColor
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(headCenterX, headCenterY - 2, 16, Math.PI * 1.1, Math.PI * 1.9)
      ctx.stroke()
      roundRect(ctx, facingLeft ? headCenterX + 2 : headCenterX - 9, headCenterY - 5, 7, 11, 3.5, av.accessoryColor, INK, 1.2)
    }
  } else if (dir === 'up') {
    // Full Back Manga Hair silhouette
    ctx.fillStyle = av.hair
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.7
    ctx.beginPath()
    ctx.ellipse(headCenterX, headCenterY - 1, 16.5, 15.5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    if (av.hairStyle === 'spiky' || av.hairStyle === 'messy') {
      // Spiky back crown tufts
      ctx.beginPath()
      ctx.moveTo(headCenterX - 6, headCenterY - 15)
      ctx.lineTo(headCenterX - 2, headCenterY - 21)
      ctx.lineTo(headCenterX + 2, headCenterY - 16)
      ctx.lineTo(headCenterX + 7, headCenterY - 20)
      ctx.lineTo(headCenterX + 8, headCenterY - 13)
      ctx.fillStyle = av.hair
      ctx.fill()
      ctx.stroke()
    }

    drawBackHair(ctx, av, headCenterX, headCenterY, 'up', walkBounce)

    // Sleek anime halo hair highlight
    ctx.strokeStyle = av.hairHighlight
    ctx.lineWidth = 2.6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(headCenterX, headCenterY - 3, 10.5, Math.PI * 1.2, Math.PI * 1.8)
    ctx.stroke()

    if (av.accessory === 'clip') {
      roundRect(ctx, 36, headCenterY + 1, 6, 3, 1.5, av.accessoryColor, INK, 1)
    }
    if (av.accessory === 'headphones') {
      ctx.strokeStyle = av.accessoryColor
      ctx.lineWidth = 3.2
      ctx.beginPath()
      ctx.arc(headCenterX, headCenterY - 1, 17, Math.PI, Math.PI * 2)
      ctx.stroke()
    }
  }
}

function drawFrontMangaHairDown(
  ctx: CanvasRenderingContext2D,
  av: AvatarStyle,
  cx: number,
  cy: number
) {
  ctx.fillStyle = av.hair
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.6
  ctx.lineJoin = 'round'

  // Base crown + layered sharp anime bangs
  ctx.beginPath()
  ctx.moveTo(cx - 16.5, cy + 1)
  ctx.bezierCurveTo(cx - 17, cy - 18, cx + 17, cy - 18, cx + 16.5, cy + 1)

  if (av.hairStyle === 'spiky' || av.hairStyle === 'messy') {
    // Classic dynamic shounen spiky bangs
    ctx.lineTo(cx + 14, cy + 4)
    ctx.lineTo(cx + 12, cy - 4)
    ctx.lineTo(cx + 7.5, cy - 1)
    ctx.lineTo(cx + 4.5, cy - 7.5)
    ctx.lineTo(cx + 0.5, cy - 1)
    ctx.lineTo(cx - 3.5, cy - 8)
    ctx.lineTo(cx - 7.5, cy - 1.5)
    ctx.lineTo(cx - 12, cy - 4.5)
    ctx.lineTo(cx - 14, cy + 4)
  } else if (av.hairStyle === 'cool') {
    // Sweeping asymmetrical manga bangs
    ctx.lineTo(cx + 14.5, cy + 5)
    ctx.lineTo(cx + 11.5, cy - 5)
    ctx.lineTo(cx + 3, cy - 1.5)
    ctx.lineTo(cx - 2, cy - 7)
    ctx.lineTo(cx - 8, cy + 1.5)
    ctx.lineTo(cx - 13.5, cy - 3)
    ctx.lineTo(cx - 15, cy + 5)
  } else {
    // Soft parted bangs + side locks framing face (bob, long, twintails)
    ctx.lineTo(cx + 15.5, cy + 8)
    ctx.quadraticCurveTo(cx + 12, cy + 3, cx + 11, cy - 4)
    ctx.lineTo(cx + 6.5, cy - 1.5)
    ctx.lineTo(cx + 2, cy - 7.5)
    ctx.lineTo(cx, cy - 2.5)
    ctx.lineTo(cx - 2.5, cy - 7.5)
    ctx.lineTo(cx - 7, cy - 1.5)
    ctx.lineTo(cx - 11, cy - 4)
    ctx.quadraticCurveTo(cx - 12, cy + 3, cx - 15.5, cy + 8)
  }
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Cute signature top cowlick (ahoge) on spiky / twintails
  if (av.hairStyle === 'spiky' || av.hairStyle === 'twintails') {
    ctx.beginPath()
    ctx.moveTo(cx - 1, cy - 14.5)
    ctx.quadraticCurveTo(cx + 3, cy - 20, cx + 8, cy - 17.5)
    ctx.quadraticCurveTo(cx + 3, cy - 16.5, cx + 1.5, cy - 14.5)
    ctx.closePath()
    ctx.fillStyle = av.hair
    ctx.fill()
    ctx.stroke()
  }

  // Anime glossy halo highlight bar across crown
  ctx.strokeStyle = av.hairHighlight
  ctx.lineWidth = 2.3
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(cx - 2, cy - 5.5, 9.2, Math.PI * 1.18, Math.PI * 1.58)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(cx + 2, cy - 5.5, 9.2, Math.PI * 1.66, Math.PI * 1.84)
  ctx.stroke()
}

function drawPetToCanvas(
  ctx: CanvasRenderingContext2D,
  av: AvatarStyle,
  dir: Direction,
  state: 'idle' | 'walk',
  frame: number
) {
  const variant = av.petVariant || 'kitten'
  const isWalking = state === 'walk'
  const isBlinking = !isWalking && frame === 2
  const hop = isWalking ? (frame % 2 === 0 ? -3.4 : 0.6) : frame === 1 ? 0.8 : 0
  const tailWag = isWalking ? (frame === 0 ? -4 : frame === 2 ? 4 : 0) : frame === 1 ? 2 : 0
  const pawStep = isWalking ? (frame === 0 ? -2.8 : frame === 2 ? 2.8 : 0) : 0

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)'
  ctx.beginPath()
  ctx.ellipse(32, 74, isWalking && frame % 2 === 0 ? 13 : 16, 4.8, 0, 0, Math.PI * 2)
  ctx.fill()

  const cx = 32
  const cy = 47 + hop

  // 1. Sage Slime (bouncy translucent cyan chibi slime + floating golden ring)
  if (variant === 'slime') {
    const squashX = isWalking && frame % 2 === 1 ? 1.09 : 1
    const squashY = isWalking && frame % 2 === 1 ? 0.91 : 1
    const rx = 20 * squashX
    const ry = 18 * squashY

    // Floating golden Sage halo
    ctx.strokeStyle = '#fde047'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.ellipse(cx, cy - ry - 7, 13, 3.6, 0, 0, Math.PI * 2)
    ctx.stroke()

    // Squishy slime dome
    const grad = ctx.createRadialGradient(cx - 5, cy - 8, 3, cx, cy, 24)
    grad.addColorStop(0, '#bae6fd')
    grad.addColorStop(0.55, '#38bdf8')
    grad.addColorStop(1, '#0284c7')
    ctx.fillStyle = grad
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(cx - rx, cy + 12)
    ctx.bezierCurveTo(cx - rx - 1, cy - ry, cx + rx + 1, cy - ry, cx + rx, cy + 12)
    ctx.quadraticCurveTo(cx, cy + 17, cx - rx, cy + 12)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Gloss shine
    ctx.fillStyle = 'rgba(255,255,255,0.65)'
    ctx.beginPath()
    ctx.ellipse(cx - 8, cy - 8, 5, 2.4, -0.4, 0, Math.PI * 2)
    ctx.fill()

    if (dir !== 'up') {
      const shiftX = dir === 'left' ? -5 : dir === 'right' ? 5 : 0
      drawAnimeEye(ctx, cx - 6 + shiftX, cy + 1, av, isBlinking, 0.85)
      drawAnimeEye(ctx, cx + 6 + shiftX, cy + 1, av, isBlinking, 0.85)
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.arc(cx + shiftX, cy + 6.5, 2.4, 0.15 * Math.PI, 0.85 * Math.PI)
      ctx.stroke()
    }
    return
  }

  // 2. Codex Bot / Tasky (floating mini AI robot with glowing LED visor & antenna)
  if (variant === 'bot') {
    // Antenna
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx, cy - 23)
    ctx.lineTo(cx, cy - 30)
    ctx.stroke()
    ctx.fillStyle = '#22d3ee'
    ctx.beginPath()
    ctx.arc(cx, cy - 31, 3.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // Little stubby hover body
    roundRect(ctx, cx - 12, cy + 4, 24, 15, 7, '#e2e8f0', INK, 1.7)
    roundRect(ctx, cx - 5, cy + 8, 10, 6, 3, '#22d3ee', INK, 1.2)
    // Arms
    roundRect(ctx, cx - 17, cy + 6 + pawStep * 0.6, 5, 10, 2.5, '#cbd5e1', INK, 1.4)
    roundRect(ctx, cx + 12, cy + 6 - pawStep * 0.6, 5, 10, 2.5, '#cbd5e1', INK, 1.4)

    // Rounded TV/Helmet head
    roundRect(ctx, cx - 16, cy - 23, 32, 27, 10, '#f8fafc', INK, 1.8)
    // Ear pods
    roundRect(ctx, cx - 19, cy - 14, 4, 10, 2, '#22d3ee', INK, 1.3)
    roundRect(ctx, cx + 15, cy - 14, 4, 10, 2, '#22d3ee', INK, 1.3)

    if (dir !== 'up') {
      const shiftX = dir === 'left' ? -3.5 : dir === 'right' ? 3.5 : 0
      roundRect(ctx, cx - 12 + shiftX * 0.4, cy - 19, 24, 18, 6, '#0f172a')
      ctx.strokeStyle = '#22d3ee'
      ctx.fillStyle = '#22d3ee'
      ctx.lineWidth = 2.2
      ctx.lineCap = 'round'
      if (isBlinking) {
        // Happy ^ ^ eyes
        for (const ex of [cx - 5.5 + shiftX, cx + 5.5 + shiftX]) {
          ctx.beginPath()
          ctx.arc(ex, cy - 9.5, 3, Math.PI * 1.1, Math.PI * 1.9)
          ctx.stroke()
        }
      } else {
        for (const ex of [cx - 5.5 + shiftX, cx + 5.5 + shiftX]) {
          ctx.beginPath()
          ctx.ellipse(ex, cy - 10, 2.3, 3.2, 0, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      // Mini smile
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.arc(cx + shiftX, cy - 5, 2.2, 0.1 * Math.PI, 0.9 * Math.PI)
      ctx.stroke()
    }
    return
  }

  // 2b. Dev Ghost (floating glowing white-lavender cute ghost)
  if (variant === 'ghost') {
    const floatY = cy - 3 + hop * 1.1
    const grad = ctx.createRadialGradient(cx - 4, floatY - 10, 4, cx, floatY, 24)
    grad.addColorStop(0, '#ffffff')
    grad.addColorStop(0.7, '#f3e8ff')
    grad.addColorStop(1, '#ddd6fe')
    ctx.fillStyle = grad
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(cx - 17, floatY + 14)
    ctx.bezierCurveTo(cx - 19, floatY - 24, cx + 19, floatY - 24, cx + 17, floatY + 14)
    // Wavy bottom hem
    ctx.quadraticCurveTo(cx + 12, floatY + 20, cx + 6, floatY + 14)
    ctx.quadraticCurveTo(cx, floatY + 20, cx - 6, floatY + 14)
    ctx.quadraticCurveTo(cx - 12, floatY + 20, cx - 17, floatY + 14)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Floating sparkle star
    ctx.fillStyle = '#fde047'
    ctx.beginPath()
    ctx.arc(cx + 16, floatY - 15 + tailWag * 0.4, 3, 0, Math.PI * 2)
    ctx.fill()

    if (dir !== 'up') {
      const shiftX = dir === 'left' ? -4 : dir === 'right' ? 4 : 0
      drawAnimeEye(ctx, cx - 6 + shiftX, floatY - 4, av, isBlinking, 0.85)
      drawAnimeEye(ctx, cx + 6 + shiftX, floatY - 4, av, isBlinking, 0.85)
      ctx.fillStyle = 'rgba(244, 114, 182, 0.45)'
      ctx.beginPath()
      ctx.ellipse(cx - 10 + shiftX, floatY + 1, 2.5, 1.4, 0, 0, Math.PI * 2)
      ctx.ellipse(cx + 10 + shiftX, floatY + 1, 2.5, 1.4, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.arc(cx - 1.5 + shiftX, floatY + 2.5, 1.6, 0.1 * Math.PI, 0.9 * Math.PI)
      ctx.arc(cx + 1.5 + shiftX, floatY + 2.5, 1.6, 0.1 * Math.PI, 0.9 * Math.PI)
      ctx.stroke()
    }
    return
  }

  // 3. Cute Chibi Animal Companions
  // Tail & optional dragon wings behind body
  if (dir !== 'up') {
    if (variant === 'dragon') {
      const flap = isWalking && frame % 2 === 0 ? -4 : 0
      ctx.fillStyle = '#fbbf24'
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.5
      for (const side of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(cx + side * 10, cy + 4)
        ctx.lineTo(cx + side * 23, cy - 6 + flap)
        ctx.lineTo(cx + side * 19, cy + 10 + flap)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
      }
    }

    // Swishing tail behind right/left side
    if (variant !== 'penguin' && variant !== 'frog' && variant !== 'capybara') {
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.6
      ctx.fillStyle =
        variant === 'fox' || variant === 'bunny' || variant === 'corgi'
          ? '#fff7ed'
          : variant === 'redpanda'
            ? '#9a3412'
            : av.skin
      ctx.beginPath()
      if (variant === 'fox' || variant === 'redpanda') {
        ctx.ellipse(
          cx + (dir === 'left' ? 14 : -14),
          cy + 12 + tailWag * 0.5,
          9.5,
          6,
          -0.4,
          0,
          Math.PI * 2
        )
        ctx.fill()
        ctx.stroke()
      } else if (variant === 'shiba' || variant === 'bunny' || variant === 'corgi') {
        ctx.arc(cx + (dir === 'left' ? 13 : -13), cy + 10 + tailWag * 0.4, 6, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      } else {
        ctx.moveTo(cx + 9, cy + 15)
        ctx.quadraticCurveTo(cx + 22, cy + 10 + tailWag, cx + 19, cy - 1 + tailWag)
        ctx.quadraticCurveTo(cx + 15, cy + 10 + tailWag, cx + 8, cy + 11)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        if (variant === 'dragon') {
          ctx.fillStyle = '#f97316'
          ctx.beginPath()
          ctx.arc(cx + 19, cy - 2 + tailWag, 3.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
  }

  // Cute stubby body & paws
  roundRect(ctx, cx - 11.5, cy + 2, 23, 18, 9, av.skin, INK, 1.7)
  if (variant !== 'kitten' && variant !== 'duck' && variant !== 'capybara') {
    ctx.fillStyle =
      variant === 'dragon' || variant === 'dino'
        ? '#fde68a'
        : variant === 'frog'
          ? '#bef264'
          : '#fffbeb'
    ctx.beginPath()
    ctx.ellipse(cx, cy + 12, 6.8, 6.8, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // Dino back spikes when facing side/up
  if (variant === 'dino' && dir !== 'down') {
    ctx.fillStyle = '#fde047'
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.2
    for (const sy of [cy - 2, cy + 5, cy + 12]) {
      ctx.beginPath()
      ctx.moveTo(cx + (dir === 'left' ? 9 : -9), sy - 2)
      ctx.lineTo(cx + (dir === 'left' ? 15 : -15), sy)
      ctx.lineTo(cx + (dir === 'left' ? 9 : -9), sy + 3)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
  }

  // Feet
  const footColor = variant === 'penguin' || variant === 'duck' ? '#f97316' : variant === 'panda' ? '#18181b' : av.skinShadow
  roundRect(ctx, cx - 10, cy + 16 + pawStep, 7.5, 6.5, 3.2, footColor, INK, 1.5)
  roundRect(ctx, cx + 2.5, cy + 16 - pawStep, 7.5, 6.5, 3.2, footColor, INK, 1.5)

  // Boba Otter holds boba; Panda holds bamboo shoot!
  if (variant === 'otter' && dir !== 'up') {
    roundRect(ctx, cx - 5, cy + 6, 10, 11, 3, '#fbcfe8', INK, 1.3)
    ctx.fillStyle = '#78350f'
    ctx.fillRect(cx - 4, cy + 13, 8, 3)
    ctx.strokeStyle = '#be185d'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(cx + 1, cy + 6)
    ctx.lineTo(cx + 2, cy + 2)
    ctx.stroke()
  } else if (variant === 'panda' && dir !== 'up') {
    roundRect(ctx, cx + 4, cy + 2, 4, 14, 2, '#22c55e', INK, 1.2)
  }

  // Collar / Bandana / Bell
  if (
    variant === 'shiba' ||
    variant === 'calico' ||
    variant === 'kitten' ||
    variant === 'fox' ||
    variant === 'corgi' ||
    variant === 'penguin' ||
    variant === 'redpanda'
  ) {
    roundRect(ctx, cx - 10.5, cy + 1, 21, 5, 2.5, av.accent, INK, 1.3)
    if (variant === 'calico' || variant === 'kitten') {
      ctx.fillStyle = '#facc15'
      ctx.beginPath()
      ctx.arc(cx, cy + 6, 2.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.1
      ctx.stroke()
    }
  }

  // Chibi Pet Head
  const headY = cy - 13
  // Ears / Horns / Gills / Hat
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.6
  if (variant === 'otter' || variant === 'panda' || variant === 'capybara') {
    for (const sx of [-12, 12]) {
      ctx.fillStyle = variant === 'panda' ? '#18181b' : av.skin
      ctx.beginPath()
      ctx.arc(cx + sx, headY - 9, 4.6, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
  } else if (variant === 'bunny') {
    for (const side of [-1, 1]) {
      roundRect(ctx, cx + side * 6 - 3.5, headY - 27, 7, 18, 3.5, av.skin, INK, 1.6)
      roundRect(ctx, cx + side * 6 - 1.5, headY - 24, 3, 12, 1.5, '#fbcfe8')
    }
  } else if (variant === 'axolotl') {
    // 3 cute feathery coral gills on each side
    ctx.fillStyle = '#f43f5e'
    for (const side of [-1, 1]) {
      for (const gy of [-5, 0, 5]) {
        ctx.beginPath()
        ctx.ellipse(cx + side * 17, headY + gy, 5, 2.4, side * 0.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
    }
  } else if (variant === 'frog') {
    // Bulging frog eyes on top of head
    for (const side of [-1, 1]) {
      ctx.fillStyle = av.skin
      ctx.beginPath()
      ctx.arc(cx + side * 8.5, headY - 10, 5.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
  } else if (variant === 'penguin' || variant === 'duck' || variant === 'dino') {
    if (variant === 'duck') {
      // Cute blue sailor cap
      roundRect(ctx, cx - 8, headY - 17, 16, 6, 3, '#3b82f6', INK, 1.3)
    } else if (variant === 'dino') {
      // Top head crest spike
      ctx.fillStyle = '#fde047'
      ctx.beginPath()
      ctx.moveTo(cx - 4, headY - 12)
      ctx.lineTo(cx, headY - 21)
      ctx.lineTo(cx + 4, headY - 12)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
  } else if (variant === 'dragon' || variant === 'unicorn') {
    if (variant === 'unicorn') {
      // Spiral golden horn + pastel mane
      ctx.fillStyle = '#fde047'
      ctx.beginPath()
      ctx.moveTo(cx - 3.5, headY - 12)
      ctx.lineTo(cx, headY - 25)
      ctx.lineTo(cx + 3.5, headY - 12)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    for (const side of [-1, 1]) {
      ctx.fillStyle = variant === 'unicorn' ? av.skin : '#fbbf24'
      ctx.beginPath()
      ctx.moveTo(cx + side * 6, headY - 12)
      ctx.lineTo(cx + side * 12, headY - 21)
      ctx.lineTo(cx + side * 13, headY - 9)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
  } else {
    // Pointed cat / shiba / fox / corgi / redpanda ears
    const earTall = variant === 'corgi' ? 25 : 23
    for (const side of [-1, 1]) {
      ctx.fillStyle =
        variant === 'calico'
          ? side === -1
            ? '#ea580c'
            : '#1e293b'
          : av.skin
      ctx.beginPath()
      ctx.moveTo(cx + side * 4, headY - 12)
      ctx.lineTo(cx + side * 14, headY - earTall)
      ctx.lineTo(cx + side * 15, headY - 6)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = variant === 'fox' ? '#fb7185' : '#fbcfe8'
      ctx.beginPath()
      ctx.moveTo(cx + side * 7, headY - 12)
      ctx.lineTo(cx + side * 12.5, headY - (earTall - 4))
      ctx.lineTo(cx + side * 13, headY - 9)
      ctx.closePath()
      ctx.fill()
    }
  }

  // Main rounded chibi pet head
  ctx.fillStyle = av.skin
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.ellipse(cx, headY, 15.5, 13.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // Special Top Props (Yuzu orange on Capybara, Leaf on Frog, Pastel mane on Unicorn)
  if (variant === 'capybara') {
    ctx.fillStyle = '#f97316'
    ctx.beginPath()
    ctx.arc(cx, headY - 15, 5.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.3
    ctx.stroke()
    ctx.fillStyle = '#22c55e'
    ctx.beginPath()
    ctx.ellipse(cx + 3, headY - 20, 3.5, 1.8, -0.4, 0, Math.PI * 2)
    ctx.fill()
  } else if (variant === 'frog') {
    ctx.fillStyle = '#22c55e'
    ctx.beginPath()
    ctx.ellipse(cx, headY - 13.5, 6.5, 2.5, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (variant === 'unicorn') {
    ctx.fillStyle = '#f472b6'
    ctx.beginPath()
    ctx.arc(cx - 5, headY - 10, 4.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#38bdf8'
    ctx.beginPath()
    ctx.arc(cx + 4, headY - 9.5, 4, 0, Math.PI * 2)
    ctx.fill()
  }

  // Markings (Shiba/Corgi white snout, Panda eye patches, Penguin white face, RedPanda mask)
  if ((variant === 'shiba' || variant === 'corgi') && dir !== 'up') {
    ctx.fillStyle = '#fffbeb'
    ctx.beginPath()
    ctx.ellipse(cx, headY + 5, 13.5, 8.2, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (variant === 'calico') {
    ctx.fillStyle = '#ea580c'
    ctx.beginPath()
    ctx.arc(cx - 8, headY - 7, 5.5, 0, Math.PI * 2)
    ctx.fill()
  } else if (variant === 'otter' && dir !== 'up') {
    ctx.fillStyle = '#fef3c7'
    ctx.beginPath()
    ctx.ellipse(cx, headY + 3.5, 11, 7.5, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (variant === 'penguin' && dir !== 'up') {
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.ellipse(cx, headY + 2, 12, 9.5, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (variant === 'panda' && dir !== 'up') {
    ctx.fillStyle = '#18181b'
    ctx.beginPath()
    ctx.ellipse(cx - 6.2, headY - 0.5, 4.3, 4.8, -0.25, 0, Math.PI * 2)
    ctx.ellipse(cx + 6.2, headY - 0.5, 4.3, 4.8, 0.25, 0, Math.PI * 2)
    ctx.fill()
  } else if (variant === 'redpanda' && dir !== 'up') {
    ctx.fillStyle = '#fffbeb'
    ctx.beginPath()
    ctx.ellipse(cx, headY + 5, 11, 6.5, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  if (dir === 'up') {
    // Back of head + tail visible at center-bottom
    ctx.fillStyle = variant === 'fox' ? '#f43f5e' : variant === 'corgi' || variant === 'bunny' ? '#ffffff' : av.skinShadow
    ctx.beginPath()
    ctx.ellipse(cx, cy + 12 + tailWag * 0.4, 7.5, 6, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.5
    ctx.stroke()
    return
  }

  // Face details (eyes, cute nose/beak, :3 mouth, blush)
  const shiftX = dir === 'left' ? -4 : dir === 'right' ? 4 : 0
  if (variant === 'frog') {
    drawAnimeEye(ctx, cx - 8 + shiftX * 0.5, headY - 10, av, isBlinking, 0.8)
    drawAnimeEye(ctx, cx + 8 + shiftX * 0.5, headY - 10, av, isBlinking, 0.8)
  } else if (variant === 'capybara') {
    // Chill zen capybara eyes
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx - 8.5 + shiftX, headY - 1)
    ctx.lineTo(cx - 3.5 + shiftX, headY - 1)
    ctx.moveTo(cx + 3.5 + shiftX, headY - 1)
    ctx.lineTo(cx + 8.5 + shiftX, headY - 1)
    ctx.stroke()
  } else {
    drawAnimeEye(ctx, cx - 6.2 + shiftX, headY - 0.5, av, isBlinking, 0.88)
    drawAnimeEye(ctx, cx + 6.2 + shiftX, headY - 0.5, av, isBlinking, 0.88)
  }

  // Soft cheek blush
  ctx.fillStyle = 'rgba(251, 113, 133, 0.4)'
  ctx.beginPath()
  ctx.ellipse(cx - 10 + shiftX, headY + 4, 2.8, 1.5, 0, 0, Math.PI * 2)
  ctx.ellipse(cx + 10 + shiftX, headY + 4, 2.8, 1.5, 0, 0, Math.PI * 2)
  ctx.fill()

  // Beak for duck/penguin, else nose & :3 mouth
  if (variant === 'penguin' || variant === 'duck') {
    ctx.fillStyle = '#f97316'
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.ellipse(cx + shiftX, headY + 4.5, 4.4, 2.6, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  } else {
    ctx.fillStyle = variant === 'kitten' || variant === 'bunny' ? '#f472b6' : '#1e293b'
    ctx.beginPath()
    ctx.arc(cx + shiftX, headY + 3.2, 1.7, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = INK
    ctx.lineWidth = 1.3
    ctx.beginPath()
    ctx.arc(cx - 1.7 + shiftX, headY + 5.6, 1.7, 0.1 * Math.PI, 0.9 * Math.PI)
    ctx.arc(cx + 1.7 + shiftX, headY + 5.6, 1.7, 0.1 * Math.PI, 0.9 * Math.PI)
    ctx.stroke()
  }

  if (variant === 'fox' && av.accessory === 'clip') {
    roundRect(ctx, cx + 6, headY - 11, 6, 3.2, 1.5, '#f43f5e', INK, 1)
  }
}

/**
 * Generates a crisp data URL preview of an avatar for React UI components.
 */
export function getAvatarPreviewDataUrl(avatarId: string): string {
  if (typeof document === 'undefined') return ''
  const av = AVATAR_STYLES.find((a) => a.id === avatarId) || AVATAR_STYLES[0]
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 80
  const ctx = canvas.getContext('2d')
  if (ctx) {
    drawCharacterToCanvas(ctx, av, 'down', 'idle', 0)
  }
  return canvas.toDataURL()
}
