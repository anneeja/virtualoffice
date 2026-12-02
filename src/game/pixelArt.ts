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
    category: 'manga',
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
    shirtShadow: '#1e40af',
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
    category: 'manga',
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
    category: 'manga',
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
    category: 'manga',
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
    category: 'manga',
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
    category: 'manga',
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

/**
 * Draws a crisp integer block on a 32x40 logical pixel-art grid scaled 2x onto 64x80.
 */
function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x) * 2, Math.round(y) * 2, Math.round(w) * 2, Math.round(h) * 2)
}

/**
 * Draws a pixel-rounded outlined chibi box on the 32x40 grid.
 */
function pxBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = INK,
  shade?: string
) {
  // Outer pixel silhouette (chamfered corners for crisp chibi feel)
  px(ctx, x + 1, y, w - 2, 1, outline)
  px(ctx, x + 1, y + h - 1, w - 2, 1, outline)
  px(ctx, x, y + 1, 1, h - 2, outline)
  px(ctx, x + w - 1, y + 1, 1, h - 2, outline)
  // Fill body
  px(ctx, x + 1, y + 1, w - 2, h - 2, fill)
  if (shade) {
    px(ctx, x + 1, y + h - 2, w - 2, 1, shade)
  }
}

/**
 * Draws a genuinely rounded pixel-art silhouette given per-row horizontal insets.
 * Automatically preserves continuous 1px dark outlines across curved steps.
 */
function pxSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  insets: number[],
  fill: string,
  outline = INK,
  shade?: string,
  openBottom = false
) {
  const h = insets.length
  for (let r = 0; r < h; r++) {
    const ins = insets[r]
    const span = w - ins * 2
    if (span <= 0) continue

    if (r === 0 || (!openBottom && r === h - 1)) {
      px(ctx, x + ins, y + r, span, 1, outline)
      continue
    }

    const prev = insets[r - 1]
    const next = r < h - 1 ? insets[r + 1] : ins
    const exposedAdj = openBottom && r === h - 1 ? prev : Math.max(prev, next)
    const borderW = Math.max(1, exposedAdj - ins)
    const innerStart = ins + borderW
    const innerW = w - innerStart * 2

    px(ctx, x + ins, y + r, borderW, 1, outline)
    px(ctx, x + w - ins - borderW, y + r, borderW, 1, outline)
    if (innerW > 0) {
      const color = shade && !openBottom && r === h - 2 ? shade : fill
      px(ctx, x + innerStart, y + r, innerW, 1, color)
    }
  }
}

/**
 * Draws a pointed triangular chibi pixel ear (used by cats, shibas, foxes, corgis).
 */
function pxPointedEar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  fill: string,
  innerColor?: string,
  mirror = false,
  outline = INK
) {
  // 5-wide at base, tapering cleanly to a 2px slanted tip
  const tipX = mirror ? x + 2 : x + 1
  const midX = mirror ? x + 1 : x
  px(ctx, tipX, y, 2, 1, outline)
  px(ctx, midX, y + 1, 1, 1, outline)
  px(ctx, midX + 1, y + 1, 2, 1, fill)
  px(ctx, midX + 3, y + 1, 1, 1, outline)
  px(ctx, x, y + 2, 1, 3, outline)
  px(ctx, x + 1, y + 2, 3, 3, fill)
  px(ctx, x + 4, y + 2, 1, 3, outline)
  if (innerColor) {
    px(ctx, mirror ? x + 2 : x + 1, y + 2, 2, 2, innerColor)
  }
}

const HUMAN_HEAD_INSETS = [5, 3, 2, 1, 1, 0, 0, 0, 0, 0, 1, 1, 2, 3, 5]
const HUMAN_HAIR_DOME_INSETS = [6, 4, 2, 1, 1, 0, 0]
const HUMAN_HAIR_BACK_INSETS = [6, 4, 2, 1, 1, 0, 0, 0, 0, 0, 1, 1, 2, 3, 4, 6]
const PET_HEAD_INSETS = [5, 3, 2, 1, 1, 0, 0, 0, 0, 1, 1, 2, 3, 5]
const PET_BODY_INSETS = [2, 1, 0, 0, 0, 0, 0, 0, 1, 2]

/**
 * Draws glossy Codex-Pet style chibi pixel eyes (2x3 or 3x3 blocks with white catchlight).
 */
function drawPixelEyes(
  ctx: CanvasRenderingContext2D,
  lx: number,
  rx: number,
  ey: number,
  av: AvatarStyle,
  isBlinking: boolean,
  sideOnly?: 'left' | 'right'
) {
  const positions = sideOnly === 'left' ? [lx] : sideOnly === 'right' ? [rx] : [lx, rx]
  for (const ex of positions) {
    if (isBlinking) {
      px(ctx, ex, ey + 2, 3, 1, INK)
    } else {
      px(ctx, ex, ey, 3, 1, INK)
      px(ctx, ex, ey + 1, 3, 1, av.eyeDark)
      px(ctx, ex, ey + 2, 3, 1, av.eyeColor)
      px(ctx, ex, ey + 1, 1, 1, '#ffffff')
      px(ctx, ex + 2, ey + 2, 1, 1, '#ffffff')
    }
  }
}

/**
 * Draws crisp Codex-Pets-style 32x40 Chibi Pixel Art onto a 64x80 HTMLCanvasElement.
 */
export function drawCharacterToCanvas(
  ctx: CanvasRenderingContext2D,
  av: AvatarStyle,
  dir: Direction,
  state: 'idle' | 'walk',
  frame: number
) {
  ctx.clearRect(0, 0, 64, 80)
  ctx.imageSmoothingEnabled = false

  if (av.petVariant) {
    drawPixelPet(ctx, av, dir, state, frame)
    return
  }

  const isWalking = state === 'walk'
  const bobY = isWalking ? (frame % 2 === 0 ? -1 : 0) : frame === 1 ? 1 : 0
  const isBlinking = !isWalking && frame === 2
  const leftStep = isWalking ? (frame === 0 ? -1 : frame === 2 ? 1 : 0) : 0
  const rightStep = -leftStep

  // Soft pixel shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)'
  px(ctx, 9, 36, 14, 2, 'rgba(15, 23, 42, 0.28)')
  px(ctx, 11, 35, 10, 4, 'rgba(15, 23, 42, 0.18)')

  const hy = 5 + bobY
  const ty = 21 + bobY

  // Long / Twintails back hair behind body
  if (dir !== 'up') {
    if (av.hairStyle === 'long') {
      pxBox(ctx, 7, hy + 7, 18, 17, av.hairShadow, INK)
    } else if (av.hairStyle === 'twintails') {
      const tw = isWalking && frame % 2 === 0 ? 1 : 0
      if (dir === 'down' || dir === 'left') pxBox(ctx, 4, hy + 6 + tw, 4, 12, av.hair, INK, av.hairShadow)
      if (dir === 'down' || dir === 'right') pxBox(ctx, 24, hy + 6 + tw, 4, 12, av.hair, INK, av.hairShadow)
    }
  }

  // Legs & Chunky Shoes
  if (dir === 'down' || dir === 'up') {
    pxBox(ctx, 10, 30 + leftStep, 5, 5, av.pants, INK)
    pxBox(ctx, 9, 33 + leftStep, 6, 4, av.shoes, INK)
    pxBox(ctx, 17, 30 + rightStep, 5, 5, av.pants, INK)
    pxBox(ctx, 17, 33 + rightStep, 6, 4, av.shoes, INK)
  } else {
    const stride = isWalking ? (frame === 0 ? -2 : frame === 2 ? 2 : 0) : 0
    pxBox(ctx, 13 + stride, 30, 5, 5, av.pants, INK)
    pxBox(ctx, 12 + stride, 33, 6, 4, av.shoes, INK)
    pxBox(ctx, 14 - stride, 30, 5, 5, av.pants, INK)
    pxBox(ctx, 13 - stride, 33, 6, 4, av.shoes, INK)
  }

  // Arms
  if (dir === 'down' || dir === 'up') {
    pxBox(ctx, 6, ty + 1 - leftStep, 4, 8, av.shirtShadow, INK)
    px(ctx, 7, ty + 7 - leftStep, 2, 2, av.skin)
    pxBox(ctx, 22, ty + 1 - rightStep, 4, 8, av.shirtShadow, INK)
    px(ctx, 23, ty + 7 - rightStep, 2, 2, av.skin)
  }

  // Compact Chibi Torso
  pxBox(ctx, 9, ty, 14, 11, av.shirt, INK, av.shirtShadow)
  if (dir === 'down') {
    if (av.outfitStyle === 'blazer' || av.outfitStyle === 'cardigan') {
      px(ctx, 13, ty + 1, 6, 4, '#ffffff')
      px(ctx, 15, ty + 2, 2, 6, av.accent)
    } else if (av.outfitStyle === 'ribbon') {
      px(ctx, 12, ty + 1, 8, 3, av.accent)
      px(ctx, 14, ty + 3, 4, 2, '#f43f5e')
    } else if (av.outfitStyle === 'hoodie') {
      px(ctx, 13, ty + 2, 1, 4, '#ffffff')
      px(ctx, 18, ty + 2, 1, 4, '#ffffff')
    } else {
      px(ctx, 15, ty + 1, 2, 9, av.accent)
    }
    if (av.accessory === 'scarf') {
      pxBox(ctx, 10, ty, 12, 3, av.accessoryColor, INK)
      pxBox(ctx, 17, ty + 2, 3, 5, av.accessoryColor, INK)
    }
    if (av.accessory === 'badge') {
      px(ctx, 19, ty + 4, 2, 2, av.accessoryColor)
    }
  } else if (dir === 'left' || dir === 'right') {
    const sw = isWalking ? (frame === 0 ? -2 : frame === 2 ? 2 : 0) : 0
    pxBox(ctx, 14 + sw, ty + 2, 4, 7, av.shirtShadow, INK)
    px(ctx, 15 + sw, ty + 7, 2, 2, av.skin)
  }

  // Oversized 2-head Codex-style Rounded Pixel Chibi Head (18x15 mochi curve)
  pxSilhouette(ctx, 7, hy + 1, 18, HUMAN_HEAD_INSETS, av.skin, INK, av.skinShadow)

  if (dir === 'down') {
    // Rosy pixel cheeks + cute tiny smile (kept cleanly inside curved jawline)
    px(ctx, 9, hy + 11, 2, 1, '#fb7185')
    px(ctx, 21, hy + 11, 2, 1, '#fb7185')
    px(ctx, 15, hy + 12, 2, 1, '#9a4a3a')

    // Expressive Codex pixel eyes
    drawPixelEyes(ctx, 10, 19, hy + 8, av, isBlinking)

    // Rounded Hair Crown (open bottom so bangs blend naturally onto forehead)
    pxSilhouette(ctx, 6, hy, 20, HUMAN_HAIR_DOME_INSETS, av.hair, INK, undefined, true)
    px(ctx, 10, hy + 2, 10, 1, av.hairHighlight)

    // Tapered side hair locks curving along temples without widening head into a brick
    px(ctx, 6, hy + 7, 1, 3, INK)
    px(ctx, 7, hy + 7, 1, 3, av.hair)
    px(ctx, 25, hy + 7, 1, 3, INK)
    px(ctx, 24, hy + 7, 1, 3, av.hair)

    if (av.hairStyle === 'spiky' || av.hairStyle === 'messy') {
      px(ctx, 8, hy + 6, 3, 3, av.hair)
      px(ctx, 13, hy + 5, 3, 4, av.hair)
      px(ctx, 18, hy + 6, 3, 3, av.hair)
      px(ctx, 14, hy - 2, 1, 2, INK)
      px(ctx, 15, hy - 2, 2, 2, av.hair)
      px(ctx, 17, hy - 1, 1, 1, INK)
    } else if (av.hairStyle === 'cool') {
      px(ctx, 8, hy + 6, 4, 3, av.hair)
      px(ctx, 14, hy + 6, 3, 3, av.hair)
      px(ctx, 20, hy + 6, 3, 4, av.hair)
    } else {
      // Bob / Long / Twintails curved side locks & parted bangs
      px(ctx, 6, hy + 9, 1, 4, INK)
      px(ctx, 7, hy + 9, 2, 4, av.hair)
      px(ctx, 25, hy + 9, 1, 4, INK)
      px(ctx, 23, hy + 9, 2, 4, av.hair)
      px(ctx, 10, hy + 6, 3, 2, av.hair)
      px(ctx, 19, hy + 6, 3, 2, av.hair)
    }

    // Accessories
    if (av.id === 'char7') {
      // Pointed cat ears & maid frills fitted along curved dome
      pxPointedEar(ctx, 7, hy - 2, av.hair, '#f472b6', false)
      pxPointedEar(ctx, 20, hy - 2, av.hair, '#f472b6', true)
      px(ctx, 12, hy + 1, 8, 2, '#ffffff')
    }
    if (av.accessory === 'glasses') {
      px(ctx, 9, hy + 7, 5, 4, 'rgba(147, 197, 253, 0.35)')
      px(ctx, 18, hy + 7, 5, 4, 'rgba(147, 197, 253, 0.35)')
      px(ctx, 9, hy + 7, 5, 1, av.accessoryColor)
      px(ctx, 18, hy + 7, 5, 1, av.accessoryColor)
      px(ctx, 14, hy + 8, 4, 1, av.accessoryColor)
    } else if (av.accessory === 'clip') {
      px(ctx, 20, hy + 4, 3, 2, av.accessoryColor)
    } else if (av.accessory === 'star') {
      px(ctx, 20, hy + 3, 3, 2, av.accessoryColor)
    } else if (av.accessory === 'headphones') {
      pxSilhouette(ctx, 5, hy + 6, 3, [1, 0, 0, 0, 0, 1], av.accessoryColor, INK)
      pxSilhouette(ctx, 24, hy + 6, 3, [1, 0, 0, 0, 0, 1], av.accessoryColor, INK)
    }
  } else if (dir === 'left' || dir === 'right') {
    const facingLeft = dir === 'left'
    px(ctx, facingLeft ? 9 : 21, hy + 11, 2, 1, '#fb7185')
    drawPixelEyes(ctx, 10, 19, hy + 8, av, isBlinking, facingLeft ? 'left' : 'right')

    pxSilhouette(ctx, 6, hy, 20, HUMAN_HAIR_DOME_INSETS, av.hair, INK, undefined, true)
    px(ctx, 11, hy + 2, 8, 1, av.hairHighlight)

    // Rounded back-of-head hair following jawline curve
    const bx = facingLeft ? 19 : 7
    px(ctx, bx, hy + 6, 6, 4, av.hair)
    px(ctx, facingLeft ? 25 : 6, hy + 7, 1, 3, INK)
    px(ctx, facingLeft ? 20 : 7, hy + 10, 4, 3, av.hair)
    px(ctx, facingLeft ? 24 : 7, hy + 10, 1, 3, INK)
    px(ctx, facingLeft ? 20 : 8, hy + 13, 3, 1, av.hairShadow)
    px(ctx, facingLeft ? 20 : 8, hy + 14, 3, 1, INK)

    if (av.accessory === 'headphones') {
      pxSilhouette(ctx, facingLeft ? 16 : 12, hy + 6, 4, [1, 0, 0, 0, 0, 1], av.accessoryColor, INK)
    }
  } else {
    pxSilhouette(ctx, 6, hy, 20, HUMAN_HAIR_BACK_INSETS, av.hair, INK, av.hairShadow)
    px(ctx, 10, hy + 3, 12, 2, av.hairHighlight)
    if (av.hairStyle === 'long') {
      pxSilhouette(ctx, 7, hy + 12, 18, [0, 0, 0, 0, 0, 0, 1, 1, 2, 3], av.hairShadow, INK)
    } else if (av.hairStyle === 'twintails') {
      pxSilhouette(ctx, 4, hy + 7, 4, [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1], av.hair, INK, av.hairShadow)
      pxSilhouette(ctx, 24, hy + 7, 4, [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1], av.hair, INK, av.hairShadow)
    }
  }
}

/**
 * Draws 20 Codex-Pets-style 32x40 Pixel Art Chibi Companions onto 64x80 canvas.
 */
function drawPixelPet(
  ctx: CanvasRenderingContext2D,
  av: AvatarStyle,
  dir: Direction,
  state: 'idle' | 'walk',
  frame: number
) {
  const variant = av.petVariant || 'kitten'
  const isWalking = state === 'walk'
  const isBlinking = !isWalking && frame === 2
  const hop = isWalking ? (frame % 2 === 0 ? -2 : 0) : frame === 1 ? 1 : 0
  const tailWag = isWalking ? (frame === 0 ? -1 : frame === 2 ? 1 : 0) : frame === 1 ? 1 : 0
  const step = isWalking ? (frame === 0 ? -1 : frame === 2 ? 1 : 0) : 0

  // Ground shadow
  px(ctx, 9, 36, 14, 2, 'rgba(15, 23, 42, 0.28)')
  px(ctx, 11, 35, 10, 4, 'rgba(15, 23, 42, 0.18)')

  const y = 14 + hop

  // 1. Sage Slime (teardrop rounded pixel slime + gold halo)
  if (variant === 'slime') {
    const sq = isWalking && frame % 2 === 1 ? 1 : 0
    const slimeInsets =
      sq === 0
        ? [6, 4, 3, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 4]
        : [7, 5, 3, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0, 1, 2, 4]
    px(ctx, 12, y - 2, 8, 2, '#fde047')
    px(ctx, 13, y - 2, 6, 1, '#fef9c3')
    pxSilhouette(ctx, 6 - sq, y + 4 + sq, 20 + sq * 2, slimeInsets, av.skin, INK, av.skinShadow)
    px(ctx, 10, y + 7 + sq, 3, 2, '#e0f2fe')
    if (dir !== 'up') {
      const sx = dir === 'left' ? -2 : dir === 'right' ? 2 : 0
      drawPixelEyes(ctx, 10 + sx, 19 + sx, y + 11 + sq, av, isBlinking)
      px(ctx, 15 + sx, y + 15 + sq, 2, 1, INK)
    }
    return
  }

  // 2. Dev Ghost (rounded dome floating ghost + wavy scallops + star)
  if (variant === 'ghost') {
    const ghostInsets = [5, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    pxSilhouette(ctx, 7, y - 2, 18, ghostInsets, '#f5f3ff', INK, undefined, true)
    // Outlined wavy bottom scallops
    px(ctx, 7, y + 16, 1, 2, INK)
    px(ctx, 8, y + 16, 3, 2, '#ddd6fe')
    px(ctx, 8, y + 18, 3, 1, INK)
    px(ctx, 11, y + 16, 3, 1, INK)
    px(ctx, 14, y + 16, 4, 2, '#ddd6fe')
    px(ctx, 14, y + 18, 4, 1, INK)
    px(ctx, 18, y + 16, 3, 1, INK)
    px(ctx, 21, y + 16, 3, 2, '#ddd6fe')
    px(ctx, 21, y + 18, 3, 1, INK)
    px(ctx, 24, y + 16, 1, 2, INK)
    px(ctx, 25, y - 2 + tailWag, 2, 2, '#fde047')
    if (dir !== 'up') {
      const sx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0
      drawPixelEyes(ctx, 10 + sx, 19 + sx, y + 6, av, isBlinking)
      px(ctx, 9 + sx, y + 10, 2, 1, '#f472b6')
      px(ctx, 21 + sx, y + 10, 2, 1, '#f472b6')
      px(ctx, 15 + sx, y + 11, 2, 1, INK)
    }
    return
  }

  // 3. Codex Bot (rounded mini CRT helper robot with glowing visor)
  if (variant === 'bot') {
    px(ctx, 15, y - 6, 2, 4, INK)
    pxSilhouette(ctx, 14, y - 9, 4, [1, 0, 0, 1], '#22d3ee', INK)
    pxSilhouette(ctx, 7, y - 3, 18, [3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3], '#f8fafc', INK, '#cbd5e1')
    pxSilhouette(ctx, 5, y + 2, 3, [1, 0, 0, 0, 1], '#22d3ee', INK)
    pxSilhouette(ctx, 24, y + 2, 3, [1, 0, 0, 0, 1], '#22d3ee', INK)
    pxBox(ctx, 10, y + 12, 12, 9, '#e2e8f0', INK, '#94a3b8')
    px(ctx, 13, y + 14, 6, 3, '#22d3ee')
    pxBox(ctx, 7, y + 13 + step, 3, 5, '#cbd5e1', INK)
    pxBox(ctx, 22, y + 13 - step, 3, 5, '#cbd5e1', INK)
    if (dir !== 'up') {
      const sx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0
      px(ctx, 10 + sx, y, 12, 8, '#0f172a')
      if (isBlinking) {
        px(ctx, 11 + sx, y + 3, 3, 1, '#22d3ee')
        px(ctx, 18 + sx, y + 3, 3, 1, '#22d3ee')
      } else {
        px(ctx, 11 + sx, y + 2, 3, 4, '#22d3ee')
        px(ctx, 18 + sx, y + 2, 3, 4, '#22d3ee')
      }
      px(ctx, 14 + sx, y + 6, 4, 1, '#22d3ee')
    }
    return
  }

  // 4. Animal & Creature Codex Pets (32x40 rounded mochi pixel-art chibi)
  // Tail & optional dragon wings behind body
  if (dir !== 'up') {
    if (variant === 'dragon') {
      pxSilhouette(ctx, 3, y + 9 + tailWag, 5, [1, 0, 0, 0, 1, 2], '#fbbf24', INK)
      pxSilhouette(ctx, 24, y + 9 + tailWag, 5, [1, 0, 0, 0, 1, 2], '#fbbf24', INK)
    }
    if (variant !== 'penguin' && variant !== 'frog' && variant !== 'capybara') {
      const tx = dir === 'left' ? 23 : 4
      const tColor =
        variant === 'fox' || variant === 'bunny' || variant === 'corgi'
          ? '#fffbeb'
          : variant === 'redpanda'
            ? '#9a3412'
            : av.skin
      pxSilhouette(ctx, tx, y + 13 + tailWag, 5, [1, 0, 0, 0, 1], tColor, INK)
      if (variant === 'dragon') px(ctx, tx + 1, y + 12 + tailWag, 3, 2, '#f97316')
    }
  }

  // Rounded Body & Feet
  pxSilhouette(ctx, 9, y + 10, 14, PET_BODY_INSETS, av.skin, INK, av.skinShadow)
  if (variant !== 'kitten' && variant !== 'duck' && variant !== 'capybara') {
    const bellyColor = variant === 'dragon' || variant === 'dino' ? '#fde68a' : variant === 'frog' ? '#bef264' : '#fffbeb'
    px(ctx, 12, y + 12, 8, 6, bellyColor)
  }
  const footColor = variant === 'penguin' || variant === 'duck' ? '#f97316' : variant === 'panda' ? '#18181b' : av.skinShadow
  pxBox(ctx, 10, y + 19 + step, 5, 4, footColor, INK)
  pxBox(ctx, 17, y + 19 - step, 5, 4, footColor, INK)

  // Boba / Bamboo props
  if (variant === 'otter' && dir !== 'up') {
    pxBox(ctx, 13, y + 12, 6, 7, '#fbcfe8', INK)
    px(ctx, 14, y + 16, 4, 2, '#78350f')
    px(ctx, 16, y + 10, 1, 2, '#be185d')
  } else if (variant === 'panda' && dir !== 'up') {
    pxBox(ctx, 20, y + 10, 3, 8, '#22c55e', INK)
  }

  // Collar / Scarf / Bell (fitted cleanly to curved PET_BODY_INSETS)
  if (
    variant === 'shiba' ||
    variant === 'calico' ||
    variant === 'kitten' ||
    variant === 'fox' ||
    variant === 'corgi' ||
    variant === 'penguin' ||
    variant === 'redpanda'
  ) {
    px(ctx, 11, y + 11, 10, 1, av.accent)
    px(ctx, 10, y + 12, 12, 1, av.accent)
    if (variant === 'calico' || variant === 'kitten') {
      px(ctx, 15, y + 13, 2, 2, '#facc15')
    }
  }

  // Ears / Horns / Gills / Hat (positioned seamlessly on curved shoulders of rounded head)
  const hy = y - 3
  if (variant === 'bunny') {
    pxSilhouette(ctx, 9, hy - 9, 5, [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], av.skin, INK, undefined, true)
    px(ctx, 11, hy - 7, 2, 6, '#fbcfe8')
    pxSilhouette(ctx, 18, hy - 9, 5, [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], av.skin, INK, undefined, true)
    px(ctx, 19, hy - 7, 2, 6, '#fbcfe8')
  } else if (variant === 'otter' || variant === 'panda' || variant === 'capybara') {
    const ec = variant === 'panda' ? '#18181b' : av.skin
    pxSilhouette(ctx, 7, hy - 1, 5, [1, 0, 0, 0, 1], ec, INK)
    pxSilhouette(ctx, 20, hy - 1, 5, [1, 0, 0, 0, 1], ec, INK)
  } else if (variant === 'axolotl') {
    pxSilhouette(ctx, 4, hy + 2, 4, [1, 0, 0, 0, 0, 0, 0, 1], '#f43f5e', INK)
    pxSilhouette(ctx, 24, hy + 2, 4, [1, 0, 0, 0, 0, 0, 0, 1], '#f43f5e', INK)
  } else if (variant === 'frog') {
    pxSilhouette(ctx, 8, hy - 2, 6, [1, 0, 0, 0, 1], av.skin, INK)
    pxSilhouette(ctx, 18, hy - 2, 6, [1, 0, 0, 0, 1], av.skin, INK)
  } else if (variant === 'duck') {
    pxSilhouette(ctx, 11, hy - 3, 10, [2, 1, 0, 0, 0], '#3b82f6', INK, undefined, true)
  } else if (variant === 'dino') {
    pxSilhouette(ctx, 14, hy - 4, 4, [1, 0, 0, 0, 0], '#fde047', INK, undefined, true)
  } else if (variant === 'dragon' || variant === 'unicorn') {
    if (variant === 'unicorn') pxPointedEar(ctx, 14, hy - 5, '#fde047', undefined, false)
    pxPointedEar(ctx, 8, hy - 3, variant === 'unicorn' ? av.skin : '#fbbf24', undefined, false)
    pxPointedEar(ctx, 19, hy - 3, variant === 'unicorn' ? av.skin : '#fbbf24', undefined, true)
  } else {
    // Pointed cat / shiba / fox / corgi / redpanda pixel ears
    const lc = variant === 'calico' ? '#ea580c' : av.skin
    const rc = variant === 'calico' ? '#1e293b' : av.skin
    const innerEar = variant === 'fox' ? '#fb7185' : '#fbcfe8'
    pxPointedEar(ctx, 7, hy - 3, lc, innerEar, false)
    pxPointedEar(ctx, 20, hy - 3, rc, innerEar, true)
  }

  // Main Big Rounded Mochi Chibi Head (18x14)
  pxSilhouette(ctx, 7, hy, 18, PET_HEAD_INSETS, av.skin, INK, av.skinShadow)

  // Head Top Props (Yuzu on Capybara, Leaf on Frog, Pastel Mane on Unicorn)
  if (variant === 'capybara') {
    pxSilhouette(ctx, 13, hy - 5, 6, [1, 0, 0, 0, 1], '#f97316', INK)
    px(ctx, 15, hy - 6, 3, 2, '#22c55e')
  } else if (variant === 'frog') {
    px(ctx, 13, hy + 1, 6, 1, '#22c55e')
  } else if (variant === 'unicorn') {
    px(ctx, 12, hy + 1, 4, 1, '#f472b6')
    px(ctx, 16, hy + 1, 4, 1, '#38bdf8')
    px(ctx, 11, hy + 2, 5, 1, '#f472b6')
    px(ctx, 16, hy + 2, 5, 1, '#38bdf8')
  }

  // Face Markings (shaped strictly inside curved PET_HEAD_INSETS)
  if ((variant === 'shiba' || variant === 'corgi' || variant === 'redpanda') && dir !== 'up') {
    px(ctx, 9, hy + 8, 14, 1, '#fffbeb')
    px(ctx, 10, hy + 9, 12, 2, '#fffbeb')
    px(ctx, 11, hy + 11, 10, 1, '#fffbeb')
  } else if (variant === 'calico') {
    px(ctx, 10, hy + 2, 4, 2, '#ea580c')
    px(ctx, 9, hy + 4, 4, 2, '#ea580c')
  } else if (variant === 'otter' && dir !== 'up') {
    px(ctx, 10, hy + 6, 12, 5, '#fef3c7')
    px(ctx, 11, hy + 11, 10, 1, '#fef3c7')
  } else if (variant === 'penguin' && dir !== 'up') {
    px(ctx, 10, hy + 3, 5, 2, '#ffffff')
    px(ctx, 17, hy + 3, 5, 2, '#ffffff')
    px(ctx, 9, hy + 5, 14, 5, '#ffffff')
    px(ctx, 10, hy + 10, 12, 1, '#ffffff')
    px(ctx, 11, hy + 11, 10, 1, '#ffffff')
  } else if (variant === 'panda' && dir !== 'up') {
    px(ctx, 9, hy + 4, 4, 5, '#18181b')
    px(ctx, 19, hy + 4, 4, 5, '#18181b')
  }

  if (dir === 'up') {
    const tc = variant === 'fox' ? '#f43f5e' : variant === 'corgi' || variant === 'bunny' ? '#ffffff' : av.skinShadow
    pxSilhouette(ctx, 13, y + 14 + tailWag, 6, [1, 0, 0, 0, 1], tc, INK)
    return
  }

  const sx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0
  if (variant === 'frog') {
    drawPixelEyes(ctx, 9 + (sx > 0 ? 1 : 0), 20 + (sx < 0 ? -1 : 0), hy - 1, av, isBlinking)
  } else if (variant === 'capybara') {
    px(ctx, 10 + sx, hy + 6, 3, 1, INK)
    px(ctx, 19 + sx, hy + 6, 3, 1, INK)
  } else {
    drawPixelEyes(ctx, 10 + sx, 19 + sx, hy + 5, av, isBlinking)
  }

  // Rosy Blush + Nose/Beak + Smile
  px(ctx, 10 + sx, hy + 9, 2, 1, '#fb7185')
  px(ctx, 20 + sx, hy + 9, 2, 1, '#fb7185')
  if (variant === 'penguin' || variant === 'duck') {
    pxSilhouette(ctx, 13 + sx, hy + 8, 6, [1, 0, 0, 1], '#f97316', INK)
  } else {
    px(ctx, 15 + sx, hy + 8, 2, 1, variant === 'kitten' || variant === 'bunny' ? '#f472b6' : INK)
    px(ctx, 14 + sx, hy + 10, 4, 1, INK)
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
