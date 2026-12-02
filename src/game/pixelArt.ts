export interface AvatarStyle {
  id: string
  name: string
  role: string
  badgeColor: string
  skin: string
  skinShadow: string
  hair: string
  hairHighlight: string
  shirt: string
  shirtShadow: string
  pants: string
  shoes: string
  accessory: 'glasses' | 'clip' | 'headphones' | 'badge'
  accessoryColor: string
}

export const AVATAR_STYLES: AvatarStyle[] = [
  {
    id: 'char1',
    name: 'Alex',
    role: 'Tech Lead',
    badgeColor: '#3b82f6',
    skin: '#fbd38d',
    skinShadow: '#e2ae64',
    hair: '#4a3222',
    hairHighlight: '#6f4e37',
    shirt: '#2563eb',
    shirtShadow: '#1d4ed8',
    pants: '#1e293b',
    shoes: '#0f172a',
    accessory: 'glasses',
    accessoryColor: '#93c5fd',
  },
  {
    id: 'char2',
    name: 'Mina',
    role: 'Product Designer',
    badgeColor: '#10b981',
    skin: '#fde0c8',
    skinShadow: '#e6be9a',
    hair: '#1e1b2e',
    hairHighlight: '#3b3556',
    shirt: '#10b981',
    shirtShadow: '#059669',
    pants: '#334155',
    shoes: '#f8fafc',
    accessory: 'clip',
    accessoryColor: '#f472b6',
  },
  {
    id: 'char3',
    name: 'Leo',
    role: 'Frontend Dev',
    badgeColor: '#f97316',
    skin: '#f6c79c',
    skinShadow: '#d9a477',
    hair: '#d97706',
    hairHighlight: '#fbbf24',
    shirt: '#ea580c',
    shirtShadow: '#c2410c',
    pants: '#27272a',
    shoes: '#78350f',
    accessory: 'headphones',
    accessoryColor: '#38bdf8',
  },
  {
    id: 'char4',
    name: 'Zara',
    role: 'Data Analyst',
    badgeColor: '#8b5cf6',
    skin: '#fbd38d',
    skinShadow: '#dca95e',
    hair: '#94a3b8',
    hairHighlight: '#cbd5e1',
    shirt: '#7c3aed',
    shirtShadow: '#6d28d9',
    pants: '#18181b',
    shoes: '#a78bfa',
    accessory: 'badge',
    accessoryColor: '#facc15',
  },
]

export type Direction = 'down' | 'left' | 'right' | 'up'

/**
 * Draws a 16x20 pixel-art character onto a 32x40 HTMLCanvasElement (2x crisp pixel scale).
 */
export function drawCharacterToCanvas(
  ctx: CanvasRenderingContext2D,
  av: AvatarStyle,
  dir: Direction,
  state: 'idle' | 'walk',
  frame: number
) {
  ctx.clearRect(0, 0, 32, 40)
  ctx.imageSmoothingEnabled = false

  // Helper to draw a 2x2 pixel block on our 16x20 logical grid
  const p = (gx: number, gy: number, color: string, w = 1, h = 1) => {
    ctx.fillStyle = color
    ctx.fillRect(gx * 2, gy * 2, w * 2, h * 2)
  }

  // Animation offsets
  const isWalking = state === 'walk'
  const bobY = isWalking ? (frame % 2 === 0 ? -1 : 0) : frame === 1 ? 0 : 0
  const breatheY = !isWalking && frame === 1 ? 1 : 0
  const isBlinking = !isWalking && frame === 2

  // Leg & arm offsets during walk cycle (4 frames: 0, 1, 2, 3)
  let leftLegY = 0
  let rightLegY = 0
  let leftArmY = 0
  let rightArmY = 0

  if (isWalking) {
    if (frame === 0) {
      leftLegY = -1
      rightLegY = 1
      leftArmY = 1
      rightArmY = -1
    } else if (frame === 2) {
      leftLegY = 1
      rightLegY = -1
      leftArmY = -1
      rightArmY = 1
    }
  }

  // 1. Soft elliptical ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'
  ctx.beginPath()
  ctx.ellipse(16, 37, isWalking && frame % 2 === 0 ? 9 : 10, 3.2, 0, 0, Math.PI * 2)
  ctx.fill()

  const headY = 2 + bobY + (breatheY > 0 ? 0.5 : 0)
  const torsoY = 10 + bobY + (breatheY > 0 ? 0.5 : 0)

  // Helper for rounded integer Y
  const hy = Math.round(headY)
  const ty = Math.round(torsoY)

  // 2. Legs & Shoes (drawn below torso)
  if (dir === 'down' || dir === 'up') {
    // Left leg
    p(5, 15 + leftLegY, av.pants, 2, 2)
    p(5, 17 + leftLegY, av.shoes, 2, 1)
    // Right leg
    p(9, 15 + rightLegY, av.pants, 2, 2)
    p(9, 17 + rightLegY, av.shoes, 2, 1)
  } else {
    // Side view stride
    const stride = isWalking ? (frame === 0 ? -1 : frame === 2 ? 1 : 0) : 0
    p(6 + stride, 15, av.pants, 2, 2)
    p(6 + stride, 17, av.shoes, 3, 1)
    p(8 - stride, 15, av.pants, 2, 2)
    p(8 - stride, 17, av.shoes, 3, 1)
  }

  // 3. Arms & Hands
  if (dir === 'down' || dir === 'up') {
    // Left arm
    p(3, ty + leftArmY, av.shirtShadow, 2, 4)
    p(3, ty + 4 + leftArmY, av.skin, 2, 1)
    // Right arm
    p(11, ty + rightArmY, av.shirtShadow, 2, 4)
    p(11, ty + 4 + rightArmY, av.skin, 2, 1)
  }

  // 4. Torso / Shirt
  if (dir === 'down' || dir === 'up') {
    p(5, ty, av.shirt, 6, 5)
    // Shading on bottom hem
    p(5, ty + 4, av.shirtShadow, 6, 1)
    if (dir === 'down') {
      // White undershirt / collar detail
      p(7, ty, '#f8fafc', 2, 2)
      if (av.accessory === 'badge') {
        p(9, ty + 2, av.accessoryColor, 1, 1)
      }
      if (av.accessory === 'headphones') {
        p(6, ty, av.accessoryColor, 4, 1)
      }
    }
  } else {
    // Side torso
    p(5, ty, av.shirt, 6, 5)
    p(5, ty + 4, av.shirtShadow, 6, 1)
    // Swinging side arm
    const armSwing = isWalking ? (frame === 0 ? -1 : frame === 2 ? 1 : 0) : 0
    p(7 + armSwing, ty + 1, av.shirtShadow, 2, 3)
    p(7 + armSwing, ty + 4, av.skin, 2, 1)
  }

  // 5. Head & Face
  // Dark subtle outline around head
  p(4, hy - 1, '#1e1b2e', 8, 1)
  p(3, hy, '#1e1b2e', 1, 7)
  p(12, hy, '#1e1b2e', 1, 7)

  // Face skin base
  p(4, hy, av.skin, 8, 8)
  p(4, hy + 7, av.skinShadow, 8, 1)

  if (dir === 'down') {
    // Hair top + bangs
    p(4, hy - 1, av.hair, 8, 3)
    p(5, hy, av.hairHighlight, 5, 1)
    p(4, hy + 2, av.hair, 2, 2)
    p(10, hy + 2, av.hair, 2, 2)
    // Cute hair clip for Mina
    if (av.accessory === 'clip') {
      p(10, hy + 1, av.accessoryColor, 2, 1)
    }
    // Eyes
    if (isBlinking) {
      p(5, hy + 5, '#1e293b', 2, 1)
      p(9, hy + 5, '#1e293b', 2, 1)
    } else {
      p(5, hy + 4, '#0f172a', 2, 2)
      p(9, hy + 4, '#0f172a', 2, 2)
      // Eye sparkle
      p(5, hy + 4, '#ffffff', 1, 1)
      p(9, hy + 4, '#ffffff', 1, 1)
    }
    // Cheeks blush
    p(4, hy + 6, '#fda4af', 1, 1)
    p(11, hy + 6, '#fda4af', 1, 1)

    // Glasses
    if (av.accessory === 'glasses') {
      p(4, hy + 4, av.accessoryColor, 3, 2)
      p(9, hy + 4, av.accessoryColor, 3, 2)
      p(7, hy + 4, '#60a5fa', 2, 1)
      if (!isBlinking) {
        p(5, hy + 4, '#0f172a', 1, 2)
        p(10, hy + 4, '#0f172a', 1, 2)
      }
    }
    if (av.accessory === 'headphones') {
      p(3, hy + 2, av.accessoryColor, 1, 4)
      p(12, hy + 2, av.accessoryColor, 1, 4)
    }
  } else if (dir === 'left') {
    // Hair covering right/back side
    p(4, hy - 1, av.hair, 8, 3)
    p(5, hy, av.hairHighlight, 5, 1)
    p(8, hy + 2, av.hair, 4, 5)
    // Eye on left
    if (isBlinking) {
      p(5, hy + 5, '#1e293b', 2, 1)
    } else {
      p(5, hy + 4, '#0f172a', 2, 2)
      p(5, hy + 4, '#ffffff', 1, 1)
    }
    p(4, hy + 6, '#fda4af', 1, 1)
    if (av.accessory === 'glasses') {
      p(4, hy + 4, av.accessoryColor, 3, 2)
      if (!isBlinking) p(5, hy + 4, '#0f172a', 1, 2)
    }
    if (av.accessory === 'headphones') {
      p(9, hy + 2, av.accessoryColor, 2, 4)
    }
  } else if (dir === 'right') {
    // Hair covering left/back side
    p(4, hy - 1, av.hair, 8, 3)
    p(5, hy, av.hairHighlight, 5, 1)
    p(4, hy + 2, av.hair, 4, 5)
    // Eye on right
    if (isBlinking) {
      p(9, hy + 5, '#1e293b', 2, 1)
    } else {
      p(9, hy + 4, '#0f172a', 2, 2)
      p(10, hy + 4, '#ffffff', 1, 1)
    }
    p(11, hy + 6, '#fda4af', 1, 1)
    if (av.accessory === 'glasses') {
      p(9, hy + 4, av.accessoryColor, 3, 2)
      if (!isBlinking) p(10, hy + 4, '#0f172a', 1, 2)
    }
    if (av.accessory === 'headphones') {
      p(5, hy + 2, av.accessoryColor, 2, 4)
    }
  } else if (dir === 'up') {
    // Back of head: full hair
    p(4, hy - 1, av.hair, 8, 8)
    p(5, hy, av.hairHighlight, 6, 2)
    p(4, hy + 6, av.hair, 8, 2)
    if (av.accessory === 'clip') {
      p(9, hy + 3, av.accessoryColor, 2, 1)
    }
    if (av.accessory === 'headphones') {
      p(3, hy + 2, av.accessoryColor, 1, 4)
      p(12, hy + 2, av.accessoryColor, 1, 4)
      p(4, hy - 1, av.accessoryColor, 8, 1)
    }
  }
}

/**
 * Generates a crisp data URL preview of an avatar for React UI components.
 */
export function getAvatarPreviewDataUrl(avatarId: string): string {
  if (typeof document === 'undefined') return ''
  const av = AVATAR_STYLES.find((a) => a.id === avatarId) || AVATAR_STYLES[0]
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 40
  const ctx = canvas.getContext('2d')
  if (ctx) {
    drawCharacterToCanvas(ctx, av, 'down', 'idle', 0)
  }
  return canvas.toDataURL()
}
