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
    hairHighlight: '#7c583e',
    shirt: '#2563eb',
    shirtShadow: '#1e40af',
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
    hair: '#221c35',
    hairHighlight: '#473d68',
    shirt: '#10b981',
    shirtShadow: '#047857',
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
    shirtShadow: '#9a3412',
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
    hairHighlight: '#e2e8f0',
    shirt: '#7c3aed',
    shirtShadow: '#5b21b6',
    pants: '#18181b',
    shoes: '#a78bfa',
    accessory: 'badge',
    accessoryColor: '#facc15',
  },
]

export type Direction = 'down' | 'left' | 'right' | 'up'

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

/**
 * Draws a smooth, high-detail chibi character onto a 64x80 HTMLCanvasElement.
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

  const isWalking = state === 'walk'
  const bobY = isWalking ? (frame % 2 === 0 ? -2.5 : 0.5) : frame === 1 ? 1.0 : 0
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
  ctx.ellipse(32, 74, isWalking && frame % 2 === 0 ? 15 : 17, 5, 0, 0, Math.PI * 2)
  ctx.fill()

  const headY = 7 + bobY
  const torsoY = 38 + bobY
  const outline = 'rgba(15, 23, 42, 0.72)'

  // 2. Legs & Rounded Shoes
  if (dir === 'down' || dir === 'up') {
    // Left leg
    roundRect(ctx, 21, 56 + leftLegY, 8, 13, 4, av.pants, outline, 1.4)
    roundRect(ctx, 20, 65 + leftLegY, 10, 7, 3.5, av.shoes, outline, 1.4)
    // Right leg
    roundRect(ctx, 35, 56 + rightLegY, 8, 13, 4, av.pants, outline, 1.4)
    roundRect(ctx, 34, 65 + rightLegY, 10, 7, 3.5, av.shoes, outline, 1.4)
  } else {
    const stride = isWalking ? (frame === 0 ? -4 : frame === 2 ? 4 : 0) : 0
    roundRect(ctx, 25 + stride, 56, 8, 13, 4, av.pants, outline, 1.4)
    roundRect(ctx, 24 + stride, 65, 11, 7, 3.5, av.shoes, outline, 1.4)
    roundRect(ctx, 31 - stride, 56, 8, 13, 4, av.pants, outline, 1.4)
    roundRect(ctx, 30 - stride, 65, 11, 7, 3.5, av.shoes, outline, 1.4)
  }

  // 3. Arms & Hands (Front/Back view)
  if (dir === 'down' || dir === 'up') {
    // Left arm
    roundRect(ctx, 13, torsoY + 2 + leftArmY, 7, 15, 3.5, av.shirtShadow, outline, 1.4)
    ctx.beginPath()
    ctx.arc(16.5, torsoY + 17 + leftArmY, 3.3, 0, Math.PI * 2)
    ctx.fillStyle = av.skin
    ctx.fill()
    ctx.strokeStyle = outline
    ctx.lineWidth = 1.2
    ctx.stroke()

    // Right arm
    roundRect(ctx, 44, torsoY + 2 + rightArmY, 7, 15, 3.5, av.shirtShadow, outline, 1.4)
    ctx.beginPath()
    ctx.arc(47.5, torsoY + 17 + rightArmY, 3.3, 0, Math.PI * 2)
    ctx.fillStyle = av.skin
    ctx.fill()
    ctx.stroke()
  }

  // 4. Torso / Jacket
  const torsoGrad = ctx.createLinearGradient(0, torsoY, 0, torsoY + 22)
  torsoGrad.addColorStop(0, av.shirt)
  torsoGrad.addColorStop(1, av.shirtShadow)

  ctx.beginPath()
  ctx.roundRect(19, torsoY, 26, 22, 8)
  ctx.fillStyle = torsoGrad
  ctx.fill()
  ctx.strokeStyle = outline
  ctx.lineWidth = 1.6
  ctx.stroke()

  if (dir === 'down') {
    // Soft collar / tee
    ctx.beginPath()
    ctx.moveTo(27, torsoY + 1)
    ctx.lineTo(37, torsoY + 1)
    ctx.lineTo(32, torsoY + 8)
    ctx.closePath()
    ctx.fillStyle = '#f8fafc'
    ctx.fill()

    if (av.accessory === 'badge') {
      ctx.beginPath()
      ctx.arc(38, torsoY + 9, 2.5, 0, Math.PI * 2)
      ctx.fillStyle = av.accessoryColor
      ctx.fill()
    }
    if (av.accessory === 'headphones') {
      roundRect(ctx, 24, torsoY + 1, 16, 4.5, 2.5, av.accessoryColor, outline, 1)
    }
  } else if (dir === 'left' || dir === 'right') {
    // Swinging side arm
    const swing = isWalking ? (frame === 0 ? -4 : frame === 2 ? 4 : 0) : 0
    roundRect(ctx, 28 + swing, torsoY + 4, 8, 14, 4, av.shirtShadow, outline, 1.4)
    ctx.beginPath()
    ctx.arc(32 + swing, torsoY + 18, 3.3, 0, Math.PI * 2)
    ctx.fillStyle = av.skin
    ctx.fill()
    ctx.strokeStyle = outline
    ctx.lineWidth = 1.2
    ctx.stroke()
  }

  // 5. Smooth Rounded Head
  const headCenterX = 32
  const headCenterY = headY + 17

  // Head base circle/oval
  ctx.beginPath()
  ctx.ellipse(headCenterX, headCenterY, 15.5, 14.5, 0, 0, Math.PI * 2)
  ctx.fillStyle = av.skin
  ctx.fill()
  ctx.strokeStyle = outline
  ctx.lineWidth = 1.8
  ctx.stroke()

  // Subtle chin shading
  ctx.beginPath()
  ctx.arc(headCenterX, headCenterY + 1, 13.5, 0.25 * Math.PI, 0.75 * Math.PI)
  ctx.strokeStyle = av.skinShadow
  ctx.lineWidth = 2.2
  ctx.stroke()

  if (dir === 'down') {
    // Rounded hair cap & side locks
    ctx.beginPath()
    ctx.ellipse(headCenterX, headCenterY - 5, 16, 11.5, 0, Math.PI * 0.9, Math.PI * 2.1)
    ctx.quadraticCurveTo(44, headCenterY + 2, 41, headCenterY - 2)
    ctx.quadraticCurveTo(32, headCenterY - 7, 23, headCenterY - 2)
    ctx.quadraticCurveTo(20, headCenterY + 2, 16.5, headCenterY - 2)
    ctx.closePath()
    ctx.fillStyle = av.hair
    ctx.fill()
    ctx.strokeStyle = outline
    ctx.lineWidth = 1.5
    ctx.stroke()

    // Hair highlight shine
    ctx.beginPath()
    ctx.ellipse(27, headCenterY - 10, 6, 2.2, -0.2, 0, Math.PI * 2)
    ctx.fillStyle = av.hairHighlight
    ctx.fill()

    // Hair clip
    if (av.accessory === 'clip') {
      roundRect(ctx, 39, headCenterY - 7, 6, 3, 1.5, av.accessoryColor)
    }

    // Soft rosy cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.35)'
    ctx.beginPath()
    ctx.ellipse(22, headCenterY + 4.5, 3.2, 1.8, 0, 0, Math.PI * 2)
    ctx.ellipse(42, headCenterY + 4.5, 3.2, 1.8, 0, 0, Math.PI * 2)
    ctx.fill()

    // Eyes
    if (isBlinking) {
      ctx.strokeStyle = '#0f172a'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(23.5, headCenterY + 1.5)
      ctx.lineTo(27.5, headCenterY + 1.5)
      ctx.moveTo(36.5, headCenterY + 1.5)
      ctx.lineTo(40.5, headCenterY + 1.5)
      ctx.stroke()
    } else {
      for (const ex of [25.5, 38.5]) {
        ctx.beginPath()
        ctx.ellipse(ex, headCenterY + 1, 2.2, 2.8, 0, 0, Math.PI * 2)
        ctx.fillStyle = '#0f172a'
        ctx.fill()
        ctx.beginPath()
        ctx.arc(ex - 0.7, headCenterY + 0.1, 0.9, 0, Math.PI * 2)
        ctx.fillStyle = '#ffffff'
        ctx.fill()
      }
    }

    // Subtle smile
    ctx.beginPath()
    ctx.arc(headCenterX, headCenterY + 5, 2.5, 0.15 * Math.PI, 0.85 * Math.PI)
    ctx.strokeStyle = '#9a5b42'
    ctx.lineWidth = 1.4
    ctx.stroke()

    if (av.accessory === 'glasses') {
      ctx.strokeStyle = av.accessoryColor
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.roundRect(21, headCenterY - 2.5, 9, 7, 2.5)
      ctx.roundRect(34, headCenterY - 2.5, 9, 7, 2.5)
      ctx.moveTo(30, headCenterY + 0.5)
      ctx.lineTo(34, headCenterY + 0.5)
      ctx.stroke()
    }
    if (av.accessory === 'headphones') {
      roundRect(ctx, 13.5, headCenterY - 5, 4.5, 11, 2.2, av.accessoryColor, outline, 1.2)
      roundRect(ctx, 46, headCenterY - 5, 4.5, 11, 2.2, av.accessoryColor, outline, 1.2)
    }
  } else if (dir === 'left' || dir === 'right') {
    const facingLeft = dir === 'left'

    // Hair back & top
    ctx.beginPath()
    ctx.ellipse(headCenterX, headCenterY - 4, 16, 12, 0, Math.PI * 0.95, Math.PI * 2.05)
    ctx.fillStyle = av.hair
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(facingLeft ? 40 : 24, headCenterY, 8, 12, 0, 0, Math.PI * 2)
    ctx.fillStyle = av.hair
    ctx.fill()
    ctx.strokeStyle = outline
    ctx.lineWidth = 1.4
    ctx.stroke()

    ctx.beginPath()
    ctx.ellipse(headCenterX, headCenterY - 10, 6, 2.2, 0, 0, Math.PI * 2)
    ctx.fillStyle = av.hairHighlight
    ctx.fill()

    // Side eye
    const eyeX = facingLeft ? 23 : 41
    if (isBlinking) {
      ctx.strokeStyle = '#0f172a'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(eyeX - 2, headCenterY + 1.5)
      ctx.lineTo(eyeX + 2, headCenterY + 1.5)
      ctx.stroke()
    } else {
      ctx.beginPath()
      ctx.ellipse(eyeX, headCenterY + 1, 2, 2.7, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#0f172a'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(eyeX - 0.5, headCenterY + 0.2, 0.8, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
    }

    // Cheek
    ctx.fillStyle = 'rgba(251, 113, 133, 0.35)'
    ctx.beginPath()
    ctx.ellipse(facingLeft ? 21 : 43, headCenterY + 4.5, 2.5, 1.5, 0, 0, Math.PI * 2)
    ctx.fill()

    if (av.accessory === 'glasses') {
      ctx.strokeStyle = av.accessoryColor
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.roundRect(eyeX - 4.5, headCenterY - 2.5, 8.5, 7, 2.5)
      ctx.stroke()
    }
    if (av.accessory === 'headphones') {
      roundRect(ctx, facingLeft ? 34 : 23, headCenterY - 5, 7, 11, 3.5, av.accessoryColor, outline, 1.2)
    }
  } else if (dir === 'up') {
    // Full smooth hair back
    ctx.beginPath()
    ctx.ellipse(headCenterX, headCenterY - 1, 16, 15, 0, 0, Math.PI * 2)
    ctx.fillStyle = av.hair
    ctx.fill()
    ctx.strokeStyle = outline
    ctx.lineWidth = 1.6
    ctx.stroke()

    ctx.beginPath()
    ctx.ellipse(headCenterX, headCenterY - 8, 8, 3, 0, 0, Math.PI * 2)
    ctx.fillStyle = av.hairHighlight
    ctx.fill()

    if (av.accessory === 'clip') {
      roundRect(ctx, 36, headCenterY + 1, 6, 3, 1.5, av.accessoryColor)
    }
    if (av.accessory === 'headphones') {
      ctx.strokeStyle = av.accessoryColor
      ctx.lineWidth = 3.5
      ctx.beginPath()
      ctx.arc(headCenterX, headCenterY - 1, 16.5, Math.PI, Math.PI * 2)
      ctx.stroke()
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
  canvas.width = 64
  canvas.height = 80
  const ctx = canvas.getContext('2d')
  if (ctx) {
    drawCharacterToCanvas(ctx, av, 'down', 'idle', 0)
  }
  return canvas.toDataURL()
}
