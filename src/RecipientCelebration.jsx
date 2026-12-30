import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import ChristmasScene from './ChristmasScene.jsx'
import './RecipientCelebration.css'

function FireworksCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')

    if (!canvas || !context) {
      return undefined
    }

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const rockets = []
    const particles = []
    const colors = [42, 48, 338, 8, 188, 264, 125, 310]
    const maxParticles = 850
    const frameInterval = 1000 / 40
    let width = 0
    let height = 0
    let pixelRatio = 1
    let animationFrame = 0
    let nextLaunchAt = 0
    let lastFrameAt = 0

    function resizeCanvas() {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      context.clearRect(0, 0, width, height)

      if (motionPreference.matches) {
        drawStillFireworks()
      }
    }

    function createBurst(x, y, hue, count = 88) {
      const shape = Math.random() > 0.72 ? 'ring' : 'sphere'

      for (let index = 0; index < count; index += 1) {
        if (particles.length >= maxParticles) {
          break
        }

        const angle = (Math.PI * 2 * index) / count + (Math.random() - 0.5) * 0.08
        const speed = shape === 'ring'
          ? 2.8 + Math.random() * 1.1
          : 0.9 + Math.random() * 4.7
        const particleHue = hue + (Math.random() - 0.5) * 22

        particles.push({
          x,
          y,
          previousX: x,
          previousY: y,
          velocityX: Math.cos(angle) * speed,
          velocityY: Math.sin(angle) * speed,
          hue: particleHue,
          life: 0.78 + Math.random() * 0.22,
          decay: 0.006 + Math.random() * 0.009,
          size: 0.9 + Math.random() * 1.8,
          gravity: 0.025 + Math.random() * 0.035,
        })
      }
    }

    function launchRocket() {
      const hue = colors[Math.floor(Math.random() * colors.length)]
      const x = width * (0.08 + Math.random() * 0.84)
      const targetY = height * (0.12 + Math.random() * 0.5)

      rockets.push({
        x,
        y: height + 12,
        targetY,
        velocityY: 6 + Math.random() * 3,
        hue,
      })
    }

    function drawStillFireworks() {
      const bursts = [
        [0.18, 0.31, 44],
        [0.38, 0.2, 50],
        [0.61, 0.29, 48],
        [0.82, 0.22, 42],
        [0.72, 0.48, 40],
      ]

      context.globalCompositeOperation = 'lighter'
      bursts.forEach(([xRatio, yRatio, hue], burstIndex) => {
        const x = width * xRatio
        const y = height * yRatio
        const rayCount = 34
        context.beginPath()
        context.arc(x, y, 3, 0, Math.PI * 2)
        context.fillStyle = `hsla(${hue}, 100%, 76%, 0.95)`
        context.fill()

        for (let index = 0; index < rayCount; index += 1) {
          const angle = (Math.PI * 2 * index) / rayCount
          const radius = 24 + ((index * 17 + burstIndex * 11) % 38)
          const endX = x + Math.cos(angle) * radius
          const endY = y + Math.sin(angle) * radius
          context.beginPath()
          context.moveTo(x, y)
          context.lineTo(endX, endY)
          context.strokeStyle = `hsla(${hue + index * 2}, 100%, 72%, 0.8)`
          context.lineWidth = 1.5
          context.stroke()
          context.beginPath()
          context.arc(endX, endY, 1.8, 0, Math.PI * 2)
          context.fillStyle = `hsla(${hue + index * 2}, 100%, 82%, 0.95)`
          context.fill()
        }
      })
      context.globalCompositeOperation = 'source-over'
    }

    function animate(timestamp) {
      if (timestamp - lastFrameAt < frameInterval) {
        animationFrame = window.requestAnimationFrame(animate)
        return
      }

      lastFrameAt = timestamp
      context.globalCompositeOperation = 'destination-out'
      context.fillStyle = 'rgba(0, 0, 0, 0.16)'
      context.fillRect(0, 0, width, height)
      context.globalCompositeOperation = 'lighter'

      if (timestamp >= nextLaunchAt) {
        launchRocket()
        if (Math.random() > 0.48) {
          launchRocket()
        }
        nextLaunchAt = timestamp + 240 + Math.random() * 260
      }

      for (let index = rockets.length - 1; index >= 0; index -= 1) {
        const rocket = rockets[index]
        rocket.y -= rocket.velocityY
        rocket.velocityY *= 0.992

        context.beginPath()
        context.moveTo(rocket.x, rocket.y + 20)
        context.lineTo(rocket.x, rocket.y)
        context.strokeStyle = `hsla(${rocket.hue}, 100%, 78%, 0.9)`
        context.lineWidth = 2
        context.shadowBlur = 12
        context.shadowColor = `hsl(${rocket.hue}, 100%, 72%)`
        context.stroke()
        context.shadowBlur = 0

        if (rocket.y <= rocket.targetY) {
          createBurst(rocket.x, rocket.y, rocket.hue, 76 + Math.floor(Math.random() * 45))
          rockets.splice(index, 1)
        }
      }

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index]
        particle.previousX = particle.x
        particle.previousY = particle.y
        particle.x += particle.velocityX
        particle.y += particle.velocityY
        particle.velocityX *= 0.988
        particle.velocityY = particle.velocityY * 0.988 + particle.gravity
        particle.life -= particle.decay

        if (particle.life <= 0) {
          particles.splice(index, 1)
          continue
        }

        context.beginPath()
        context.moveTo(particle.previousX, particle.previousY)
        context.lineTo(particle.x, particle.y)
        context.strokeStyle = `hsla(${particle.hue}, 100%, 72%, ${particle.life})`
        context.lineWidth = particle.size * particle.life
        context.stroke()
      }

      context.shadowBlur = 0
      context.globalCompositeOperation = 'source-over'
      animationFrame = window.requestAnimationFrame(animate)
    }

    function startAnimation() {
      window.cancelAnimationFrame(animationFrame)
      context.clearRect(0, 0, width, height)

      if (motionPreference.matches) {
        drawStillFireworks()
        return
      }

      const initialBursts = [
        [0.16, 0.34],
        [0.36, 0.2],
        [0.57, 0.4],
        [0.8, 0.25],
        [0.7, 0.14],
      ]
      initialBursts.forEach(([xRatio, yRatio], index) => {
        createBurst(width * xRatio, height * yRatio, colors[index], 82 + index * 5)
      })
      nextLaunchAt = 0
      lastFrameAt = 0
      animationFrame = window.requestAnimationFrame(animate)
    }

    function handleMotionPreferenceChange() {
      startAnimation()
    }

    resizeCanvas()
    startAnimation()
    window.addEventListener('resize', resizeCanvas)
    motionPreference.addEventListener('change', handleMotionPreferenceChange)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resizeCanvas)
      motionPreference.removeEventListener('change', handleMotionPreferenceChange)
    }
  }, [])

  return <canvas className="fireworks-canvas" />
}

function CelebrationAtmosphere({ template }) {
  const motifs = template.id === 'christmas'
    ? ['❄', '✦']
    : [...template.celebration.motifs, ...template.decorations]

  return (
    <div className={`celebration-atmosphere atmosphere-${template.id}`} aria-hidden="true">
      <div className="atmosphere-glow atmosphere-glow-one" />
      <div className="atmosphere-glow atmosphere-glow-two" />
      <div className="atmosphere-particles">
        {Array.from({ length: 20 }, (_, index) => (
          <span
            className="atmosphere-particle"
            key={`atmosphere-${index}`}
            style={{ '--particle-index': index }}
          >
            {motifs[index % motifs.length]}
          </span>
        ))}
      </div>
    </div>
  )
}

function RecipientCelebration({ template, onClose }) {
  const closeButtonRef = useRef(null)
  const returnButtonRef = useRef(null)

  useEffect(() => {
    closeButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      } else if (event.key === 'Tab') {
        const firstButton = closeButtonRef.current
        const lastButton = returnButtonRef.current

        if (event.shiftKey && document.activeElement === firstButton) {
          event.preventDefault()
          lastButton?.focus()
        } else if (!event.shiftKey && document.activeElement === lastButton) {
          event.preventDefault()
          firstButton?.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const isNewYear = template.id === 'new-year'
  const isChristmas = template.id === 'christmas'

  return createPortal(
    <div
      className={`recipient-celebration celebration-${template.id}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipient-celebration-title"
      style={{
        '--celebration-color': template.colors[0],
        '--celebration-accent': template.colors[1],
        '--celebration-wash': template.colors[2],
      }}
    >
      {isNewYear && (
        <div className="fireworks-background" aria-hidden="true">
          <div className="fireworks-sky">
            {Array.from({ length: 18 }, (_, index) => (
              <span className={`firework-burst firework-burst-${index + 1}`} key={`burst-${index}`} />
            ))}
            {Array.from({ length: 10 }, (_, index) => (
              <span className={`firework-rocket firework-rocket-${index + 1}`} key={`rocket-${index}`} />
            ))}
          </div>
          <FireworksCanvas />
        </div>
      )}
      {!isNewYear && <CelebrationAtmosphere template={template} />}
      <section className="celebration-card">
        <button
          ref={closeButtonRef}
          type="button"
          className="celebration-close"
          onClick={onClose}
          aria-label="Close celebration"
        >
          ×
        </button>
        <div className={`celebration-art${isChristmas ? ' christmas-art' : ''}`} aria-hidden="true">
          {!isChristmas && (
            <div className="celebration-sparkles">
              {template.decorations.map((decoration, index) => (
                <span
                  className="celebration-sparkle"
                  key={`${decoration}-${index}`}
                  style={{ '--spark-index': index }}
                >
                  {decoration}
                </span>
              ))}
            </div>
          )}
          {isNewYear ? (
            <div className="celebration-motifs">
              {template.celebration.motifs.map((motif, index) => (
                <span className="celebration-motif" key={`${motif}-${index}`}>{motif}</span>
              ))}
            </div>
          ) : isChristmas ? (
            <div className="christmas-scene">
              <ChristmasScene />
            </div>
          ) : (
            <div className="celebration-motifs">
              {template.celebration.motifs.map((motif, index) => (
                <span
                  className="celebration-motif"
                  key={`${motif}-${index}`}
                >
                  {motif}
                </span>
              ))}
            </div>
          )}
        </div>
        <p className="celebration-eyebrow">{template.eyebrow}</p>
        <h2 id="recipient-celebration-title">
          {isNewYear ? <>Happy New Year<br /><span>2027</span></> : template.celebration.title}
        </h2>
        <p className="celebration-message">{template.celebration.message}</p>
        <button
          ref={returnButtonRef}
          type="button"
          className="celebration-return"
          onClick={onClose}
        >
          Back to your letter
        </button>
      </section>
    </div>,
    document.body,
  )
}

export default RecipientCelebration
