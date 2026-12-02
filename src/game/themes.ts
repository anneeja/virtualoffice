export type OfficeThemeId =
  | 'warm-oak'
  | 'cyber-neon'
  | 'sakura-cafe'
  | 'forest-zen'
  | 'christmas-wonderland'
  | 'newyear-gala'

export interface OfficeThemeDef {
  id: OfficeThemeId
  name: string
  subtitle: string
  previewBg: string
  woodBase: string
  woodAlt: string
  woodLine: string
  woodSheen: string
  boardroomBase: string
  quietBase: string
  loungeBase: string
  loungeAlt: string
  wallTop: string
  wallTopAlt: string
  wallFront: string
}

export const OFFICE_THEMES: OfficeThemeDef[] = [
  {
    id: 'warm-oak',
    name: 'Cozy Oak',
    subtitle: 'Classic warm wood & indigo',
    previewBg: 'linear-gradient(135deg, #e7d5b8, #273244)',
    woodBase: '#e7d5b8',
    woodAlt: '#dfcaa7',
    woodLine: 'rgba(161, 128, 88, 0.28)',
    woodSheen: 'rgba(255, 248, 235, 0.35)',
    boardroomBase: '#273244',
    quietBase: '#1d3b38',
    loungeBase: '#d8cbb8',
    loungeAlt: '#cbbba4',
    wallTop: '#475569',
    wallTopAlt: '#334155',
    wallFront: '#1e293b',
  },
  {
    id: 'christmas-wonderland',
    name: '🎄 Christmas Eve',
    subtitle: 'Snowy pine, holly green & festive red',
    previewBg: 'linear-gradient(135deg, #991b1b, #14532d)',
    woodBase: '#d6bea4',
    woodAlt: '#c9ad8e',
    woodLine: 'rgba(120, 74, 42, 0.3)',
    woodSheen: 'rgba(255, 250, 240, 0.42)',
    boardroomBase: '#7f1d1d',
    quietBase: '#14532d',
    loungeBase: '#f1f5f9',
    loungeAlt: '#e2e8f0',
    wallTop: '#991b1b',
    wallTopAlt: '#7f1d1d',
    wallFront: '#14532d',
  },
  {
    id: 'newyear-gala',
    name: '🎆 Happy New Year',
    subtitle: 'Midnight navy, champagne & firework gold',
    previewBg: 'linear-gradient(135deg, #1e1b4b, #eab308)',
    woodBase: '#1e293b',
    woodAlt: '#243247',
    woodLine: 'rgba(250, 204, 21, 0.22)',
    woodSheen: 'rgba(253, 224, 71, 0.16)',
    boardroomBase: '#312e81',
    quietBase: '#0f172a',
    loungeBase: '#422006',
    loungeAlt: '#52290a',
    wallTop: '#ca8a04',
    wallTopAlt: '#a16207',
    wallFront: '#1e1b4b',
  },
  {
    id: 'cyber-neon',
    name: 'Cyber Neon',
    subtitle: 'Midnight dark & glowing cyan',
    previewBg: 'linear-gradient(135deg, #0f172a, #06b6d4)',
    woodBase: '#111827',
    woodAlt: '#162033',
    woodLine: 'rgba(56, 189, 248, 0.22)',
    woodSheen: 'rgba(34, 211, 238, 0.14)',
    boardroomBase: '#2e1065',
    quietBase: '#083344',
    loungeBase: '#1e1b4b',
    loungeAlt: '#27235e',
    wallTop: '#1e293b',
    wallTopAlt: '#0f172a',
    wallFront: '#090d16',
  },
  {
    id: 'sakura-cafe',
    name: 'Sakura Studio',
    subtitle: 'Cream maple & pastel rose',
    previewBg: 'linear-gradient(135deg, #fde2e4, #f9a8d4)',
    woodBase: '#faedcd',
    woodAlt: '#f3e1b8',
    woodLine: 'rgba(180, 130, 100, 0.2)',
    woodSheen: 'rgba(255, 255, 255, 0.45)',
    boardroomBase: '#831843',
    quietBase: '#134e4a',
    loungeBase: '#fce7f3',
    loungeAlt: '#fbcfe8',
    wallTop: '#be185d',
    wallTopAlt: '#9d174d',
    wallFront: '#500724',
  },
  {
    id: 'forest-zen',
    name: 'Forest Zen',
    subtitle: 'Walnut bamboo & moss green',
    previewBg: 'linear-gradient(135deg, #b08968, #14532d)',
    woodBase: '#c6a682',
    woodAlt: '#b8946d',
    woodLine: 'rgba(92, 60, 32, 0.28)',
    woodSheen: 'rgba(255, 245, 230, 0.25)',
    boardroomBase: '#14532d',
    quietBase: '#1e3a3a',
    loungeBase: '#a3b18a',
    loungeAlt: '#8f9e75',
    wallTop: '#3f6212',
    wallTopAlt: '#365314',
    wallFront: '#1a2e05',
  },
]

export type DeskColorId = 'white' | 'dark' | 'walnut' | 'pink' | 'mint'
export type DeskAccessoryId = 'dual' | 'plant' | 'coffee' | 'cat' | 'rgb'

export interface DeskColorStyle {
  id: DeskColorId
  name: string
  top: string
  bottom: string
  border: string
  swatch: string
}

export const DESK_COLORS: DeskColorStyle[] = [
  { id: 'white', name: 'Minimal White', top: '#ffffff', bottom: '#e2e8f0', border: '#94a3b8', swatch: '#f8fafc' },
  { id: 'dark', name: 'Carbon Dark', top: '#334155', bottom: '#1e293b', border: '#0f172a', swatch: '#1e293b' },
  { id: 'walnut', name: 'Warm Walnut', top: '#b47b4e', bottom: '#8b5a34', border: '#5c3a21', swatch: '#9a6338' },
  { id: 'pink', name: 'Pastel Sakura', top: '#fce7f3', bottom: '#fbcfe8', border: '#db2777', swatch: '#f472b6' },
  { id: 'mint', name: 'Soft Mint', top: '#d1fae5', bottom: '#a7f3d0', border: '#059669', swatch: '#34d399' },
]

export interface DeskAccessoryStyle {
  id: DeskAccessoryId
  name: string
  emoji: string
}

export const DESK_ACCESSORIES: DeskAccessoryStyle[] = [
  { id: 'dual', name: 'Pro Screen', emoji: '🖥️' },
  { id: 'rgb', name: 'RGB Gaming', emoji: '🌈' },
  { id: 'plant', name: 'Succulent', emoji: '🪴' },
  { id: 'coffee', name: 'Coffee & Donut', emoji: '🍩' },
  { id: 'cat', name: 'Lucky Cat', emoji: '🐱' },
]

export type DecorCategory = 'festive' | 'office' | 'cozy' | 'nature'

export const DECOR_CATEGORIES: { id: DecorCategory | 'all'; label: string }[] = [
  { id: 'festive', label: '🎄 Xmas & NY' },
  { id: 'office', label: '🪑 Office' },
  { id: 'cozy', label: '☕ Cozy' },
  { id: 'nature', label: '🌿 Nature' },
  { id: 'all', label: '✨ All' },
]

export type DecorItemType =
  | 'furniture-xmas-tree'
  | 'furniture-snowman'
  | 'furniture-gifts'
  | 'furniture-fireplace'
  | 'furniture-wreath-sign'
  | 'furniture-xmas-rug'
  | 'furniture-ny-arch'
  | 'furniture-champagne'
  | 'furniture-disco-ball'
  | 'furniture-plant'
  | 'furniture-sakura-tree'
  | 'furniture-bamboo'
  | 'furniture-lamp'
  | 'furniture-sofa'
  | 'furniture-chair'
  | 'furniture-bookshelf'
  | 'furniture-whiteboard'
  | 'furniture-cooler'
  | 'furniture-printer'
  | 'furniture-desk-white'
  | 'furniture-coffee-table'
  | 'furniture-snack-bar'
  | 'furniture-beanbag'
  | 'furniture-cat'
  | 'furniture-trophy'
  | 'furniture-rug'

export interface DecorCatalogItem {
  type: DecorItemType
  name: string
  emoji: string
  category: DecorCategory
  isWalkable: boolean
  isRug?: boolean
}

export const DECOR_CATALOG: DecorCatalogItem[] = [
  // Christmas & Happy New Year
  { type: 'furniture-xmas-tree', name: 'Christmas Tree', emoji: '🎄', category: 'festive', isWalkable: false },
  { type: 'furniture-snowman', name: 'Snowman', emoji: '☃️', category: 'festive', isWalkable: false },
  { type: 'furniture-gifts', name: 'Gift Boxes', emoji: '🎁', category: 'festive', isWalkable: false },
  { type: 'furniture-fireplace', name: 'Fireplace', emoji: '🔥', category: 'festive', isWalkable: false },
  { type: 'furniture-wreath-sign', name: 'Holiday Wreath', emoji: '🎀', category: 'festive', isWalkable: false },
  { type: 'furniture-xmas-rug', name: 'Snowflakes Rug', emoji: '❄️', category: 'festive', isWalkable: true, isRug: true },
  { type: 'furniture-ny-arch', name: 'New Year Arch', emoji: '🎆', category: 'festive', isWalkable: false },
  { type: 'furniture-champagne', name: 'Party Table', emoji: '🍾', category: 'festive', isWalkable: false },
  { type: 'furniture-disco-ball', name: 'Disco Light', emoji: '🪩', category: 'festive', isWalkable: false },

  // Office & Workspace
  { type: 'furniture-desk-white', name: 'Extra Desk', emoji: '💻', category: 'office', isWalkable: false },
  { type: 'furniture-chair', name: 'Swivel Chair', emoji: '🪑', category: 'office', isWalkable: true },
  { type: 'furniture-bookshelf', name: 'Bookshelf', emoji: '📚', category: 'office', isWalkable: false },
  { type: 'furniture-whiteboard', name: 'Whiteboard', emoji: '📝', category: 'office', isWalkable: false },
  { type: 'furniture-cooler', name: 'Water Cooler', emoji: '💧', category: 'office', isWalkable: false },
  { type: 'furniture-printer', name: 'Printer Hub', emoji: '🖨️', category: 'office', isWalkable: false },

  // Cozy & Lounge
  { type: 'furniture-sofa', name: 'Velvet Sofa', emoji: '🛋️', category: 'cozy', isWalkable: false },
  { type: 'furniture-lamp', name: 'Floor Lamp', emoji: '🏮', category: 'cozy', isWalkable: false },
  { type: 'furniture-coffee-table', name: 'Coffee Table', emoji: '☕', category: 'cozy', isWalkable: false },
  { type: 'furniture-snack-bar', name: 'Snack Cart', emoji: '🧁', category: 'cozy', isWalkable: false },
  { type: 'furniture-beanbag', name: 'Cozy Beanbag', emoji: '🟣', category: 'cozy', isWalkable: true },
  { type: 'furniture-rug', name: 'Cozy Rug', emoji: '🧶', category: 'cozy', isWalkable: true, isRug: true },

  // Nature & Cute
  { type: 'furniture-plant', name: 'Monstera Plant', emoji: '🪴', category: 'nature', isWalkable: false },
  { type: 'furniture-sakura-tree', name: 'Sakura Bonsai', emoji: '🌸', category: 'nature', isWalkable: false },
  { type: 'furniture-bamboo', name: 'Lucky Bamboo', emoji: '🎋', category: 'nature', isWalkable: false },
  { type: 'furniture-cat', name: 'Office Cat Bed', emoji: '🐱', category: 'nature', isWalkable: false },
  { type: 'furniture-trophy', name: 'Team Trophy', emoji: '🏆', category: 'nature', isWalkable: false },
]
