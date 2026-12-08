// Sound, sparks and the emoji burst, ported from the original js/chat.js.

export const EFFECTS_CONFIG = {
  enableParticles: true,
  enableSoundEffects: true,
  enableTypingSound: true,
  enableEmojiExplosions: true,
  typingSpeed: 35,
  streamChunkSize: 3,
}

type Layer = { freq: number; duration: number; type: 'sine' | 'triangle' | 'square'; decay: number; volume: number }
type Particle = { x: number; y: number; vx: number; vy: number; size: number; color: string; life: number; decay: number; alpha: number }

let audioContext: AudioContext | null = null
let messageSoundBuffer: AudioBuffer | null = null
let typingSoundBuffer: AudioBuffer | null = null
let audioStarted = false

let canvas: HTMLCanvasElement | null = null
let ctx2d: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let frame = 0
let resizeBound = false

function createRichSound(layers: Layer[]) {
  if (!audioContext) return null

  const { sampleRate } = audioContext
  let maxLength = 0
  for (const layer of layers) maxLength = Math.max(maxLength, Math.ceil(layer.duration * sampleRate))

  const buffer = audioContext.createBuffer(1, maxLength, sampleRate)
  const data = buffer.getChannelData(0)

  for (const layer of layers) {
    const length = Math.min(Math.ceil(layer.duration * sampleRate), maxLength)
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate
      let sample = 0
      switch (layer.type) {
        case 'sine':
          sample = Math.sin(2 * Math.PI * layer.freq * t)
          break
        case 'triangle':
          sample = 2 * Math.abs(2 * (t * layer.freq - Math.floor(t * layer.freq + 0.5))) - 1
          break
        case 'square':
          sample = Math.sin(2 * Math.PI * layer.freq * t) > 0 ? 1 : -1
          break
      }
      data[i] += sample * Math.exp(-layer.decay * t) * (layer.volume || 1)
    }
  }

  let peak = 0
  for (let i = 0; i < maxLength; i++) peak = Math.max(peak, Math.abs(data[i]))
  if (peak > 0) for (let i = 0; i < maxLength; i++) data[i] /= peak

  return buffer
}

export function initAudio() {
  if (!EFFECTS_CONFIG.enableSoundEffects || audioStarted) return
  audioStarted = true

  try {
    const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return
    audioContext = new AudioCtor()

    messageSoundBuffer = createRichSound([
      { freq: 660, duration: 0.05, type: 'sine', decay: 8, volume: 0.5 },
      { freq: 880, duration: 0.1, type: 'sine', decay: 5, volume: 0.7 },
      { freq: 1100, duration: 0.2, type: 'sine', decay: 3.5, volume: 0.6 },
      { freq: 1320, duration: 0.28, type: 'sine', decay: 2.5, volume: 0.4 },
      { freq: 1760, duration: 0.1, type: 'triangle', decay: 6, volume: 0.15 },
    ])

    typingSoundBuffer = createRichSound([
      { freq: 880, duration: 0.03, type: 'sine', decay: 20, volume: 0.35 },
      { freq: 1320, duration: 0.02, type: 'triangle', decay: 25, volume: 0.15 },
    ])
  } catch {
    audioContext = null
  }
}

export async function resumeAudio() {
  if (audioContext?.state === 'suspended') await audioContext.resume()
}

function playSound(buffer: AudioBuffer | null, volume: number) {
  if (!audioContext || !buffer || audioContext.state !== 'running') return
  const source = audioContext.createBufferSource()
  source.buffer = buffer

  const gain = audioContext.createGain()
  gain.gain.value = volume

  source.connect(gain)
  gain.connect(audioContext.destination)
  source.start()
}

export function playTypingSound() {
  if (!EFFECTS_CONFIG.enableTypingSound) return
  playSound(typingSoundBuffer, 0.05)
}

export function playMessageSentSound() {
  playSound(messageSoundBuffer, 0.15)
}

function animate() {
  if (!ctx2d || !canvas) return
  ctx2d.clearRect(0, 0, canvas.width, canvas.height)

  particles = particles.filter((p) => {
    p.x += p.vx
    p.y += p.vy
    p.vy += 0.1
    p.life -= p.decay
    p.alpha = p.life * 0.5
    if (p.life <= 0) return false

    ctx2d!.save()
    ctx2d!.globalAlpha = p.alpha
    ctx2d!.fillStyle = p.color
    ctx2d!.shadowColor = p.color
    ctx2d!.shadowBlur = 10
    ctx2d!.beginPath()
    ctx2d!.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
    ctx2d!.fill()
    ctx2d!.restore()
    return true
  })

  frame = particles.length > 0 ? requestAnimationFrame(animate) : 0
}

/** Start the spark layer for a page; the returned function tears it down. */
export function initParticles() {
  if (!EFFECTS_CONFIG.enableParticles) return () => {}

  canvas = document.createElement('canvas')
  canvas.id = 'particle-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '50',
  })
  document.body.appendChild(canvas)
  ctx2d = canvas.getContext('2d')

  const resize = () => {
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  resize()
  window.addEventListener('resize', resize)
  resizeBound = true

  return () => {
    if (resizeBound) window.removeEventListener('resize', resize)
    resizeBound = false
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    particles = []
    canvas?.remove()
    canvas = null
    ctx2d = null
  }
}

export function burstParticles(count: number, color: string, x?: number, y?: number) {
  if (!EFFECTS_CONFIG.enableParticles || !ctx2d) return

  const centerX = x ?? window.innerWidth / 2
  const centerY = y ?? window.innerHeight / 2

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5
    const speed = 2 + Math.random() * 8
    particles.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 4 + Math.random() * 8,
      color,
      life: 1,
      decay: 0.01 + Math.random() * 0.02,
      alpha: 1,
    })
  }

  if (!frame) frame = requestAnimationFrame(animate)
}

export function createEmojiExplosion(x: number, y: number) {
  if (!EFFECTS_CONFIG.enableEmojiExplosions) return

  const emojis = ['🌟', '🎉', '✨', '🎊', '💫', '⭐', '🌈', '🔥', '💥', '🎯']
  const count = 8

  for (let i = 0; i < count; i++) {
    const node = document.createElement('div')
    node.className = 'emoji-explosion'
    node.textContent = emojis[Math.floor(Math.random() * emojis.length)]

    const angle = (Math.PI * 2 * i) / count
    const distance = 60 + Math.random() * 60
    node.style.setProperty('--tx', `${Math.cos(angle) * distance}px`)
    node.style.setProperty('--ty', `${Math.sin(angle) * distance - 30}px`)
    node.style.left = `${x}px`
    node.style.top = `${y}px`

    document.body.appendChild(node)
    window.setTimeout(() => node.remove(), 1000)
  }
}
