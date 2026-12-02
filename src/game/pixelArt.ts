export type HairStyle = 'spiky' | 'bob' | 'messy' | 'long' | 'twintails' | 'cool'
export type OutfitStyle = 'blazer' | 'cardigan' | 'hoodie' | 'coat' | 'ribbon' | 'jacket'

export interface AvatarStyle {
  id: string
  name: string
  role: string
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
 * Draws a crisp Anime / Manga Chibi character onto a 64x80 HTMLCanvasElement.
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
