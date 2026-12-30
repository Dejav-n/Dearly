import { useCallback, useEffect, useRef, useState } from 'react'
import './SignatureCanvas.css'

const inkColors = [
  { name: 'Black', value: '#171717' },
  { name: 'Navy', value: '#183153' },
  { name: 'Brown', value: '#70483a' },
]

function SignatureCanvas({ value, onChange }) {
  const canvasRef = useRef(null)
  const sizeRef = useRef({ width: 0, height: 0 })
  const strokesRef = useRef([])
  const activeStrokeRef = useRef(null)
  const [inkColor, setInkColor] = useState(inkColors[0].value)
  const [strokes, setStrokes] = useState([])

  const exportSignature = useCallback((nextStrokes) => {
    const canvas = canvasRef.current
    if (!canvas) return

    if (nextStrokes.length === 0) {
      onChange('')
      return
    }

    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = 720
    exportCanvas.height = 220
    const context = exportCanvas.getContext('2d')
    context.clearRect(0, 0, exportCanvas.width, exportCanvas.height)
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.lineWidth = 4

    nextStrokes.forEach((stroke) => {
      if (stroke.points.length === 0) return
      context.strokeStyle = stroke.color
      context.beginPath()
      stroke.points.forEach((point, index) => {
        const x = point.x * exportCanvas.width
        const y = point.y * exportCanvas.height
        if (index === 0) context.moveTo(x, y)
        else context.lineTo(x, y)
      })
      context.stroke()
    })

    onChange(exportCanvas.toDataURL('image/png'))
  }, [onChange])

  const redraw = useCallback((activeStroke = null) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d')
    const { width, height } = sizeRef.current
    context.clearRect(0, 0, width, height)
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.lineWidth = Math.max(2, width / 210)

    const strokesToDraw = activeStroke
      ? [...strokesRef.current, activeStroke]
      : strokesRef.current

    strokesToDraw.forEach((stroke) => {
      if (stroke.points.length === 0) return
      context.strokeStyle = stroke.color
      context.beginPath()
      stroke.points.forEach((point, index) => {
        const x = point.x * width
        const y = point.y * height
        if (index === 0) context.moveTo(x, y)
        else context.lineTo(x, y)
      })
      context.stroke()
    })
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.max(1, window.devicePixelRatio || 1)
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      const context = canvas.getContext('2d')
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      sizeRef.current = { width: rect.width, height: rect.height }
      redraw()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    return () => observer.disconnect()
  }, [redraw])

  useEffect(() => {
    strokesRef.current = strokes
    redraw()
  }, [strokes, redraw])

  const pointFromEvent = (event) => {
    const rect = canvasRef.current.getBoundingClientRect()
    return {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    }
  }

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    canvasRef.current.setPointerCapture(event.pointerId)
    activeStrokeRef.current = { color: inkColor, points: [pointFromEvent(event)] }
  }

  const handlePointerMove = (event) => {
    if (!activeStrokeRef.current) return
    event.preventDefault()

    const samples = typeof event.getCoalescedEvents === 'function'
      ? event.getCoalescedEvents()
      : [event]

    samples.forEach((sample) => {
      activeStrokeRef.current.points.push(pointFromEvent(sample))
    })

    redraw(activeStrokeRef.current)
  }

  const finishStroke = (event) => {
    if (!activeStrokeRef.current) return
    event.preventDefault()

    if (canvasRef.current?.hasPointerCapture(event.pointerId)) {
      canvasRef.current.releasePointerCapture(event.pointerId)
    }

    if (activeStrokeRef.current.points.length === 1) {
      activeStrokeRef.current.points.push({
        ...activeStrokeRef.current.points[0],
      })
    }

    const nextStrokes = [...strokesRef.current, activeStrokeRef.current]
    setStrokes(nextStrokes)
    strokesRef.current = nextStrokes
    activeStrokeRef.current = null
    exportSignature(nextStrokes)
  }

  const undo = () => {
    const nextStrokes = strokesRef.current.slice(0, -1)
    setStrokes(nextStrokes)
    strokesRef.current = nextStrokes
    activeStrokeRef.current = null
    exportSignature(nextStrokes)
  }

  const clear = () => {
    setStrokes([])
    strokesRef.current = []
    activeStrokeRef.current = null
    redraw()
    onChange('')
  }

  return (
    <div className="signature-canvas">
      <div className="signature-canvas-heading">
        <span>Your handwritten signature <span className="signature-optional">OPTIONAL</span></span>
        <div className="signature-controls" aria-label="Signature controls">
          <div className="signature-ink-options" role="radiogroup" aria-label="Ink color">
            {inkColors.map((color) => (
              <button
                type="button"
                key={color.value}
                className={`signature-ink${inkColor === color.value ? ' selected' : ''}`}
                style={{ '--ink-color': color.value }}
                role="radio"
                aria-label={`${color.name} ink`}
                aria-checked={inkColor === color.value}
                onClick={() => setInkColor(color.value)}
              />
            ))}
          </div>
          <button type="button" className="signature-action" onClick={undo} disabled={strokes.length === 0}>Undo</button>
          <button type="button" className="signature-action" onClick={clear} disabled={strokes.length === 0}>Clear</button>
        </div>
      </div>

      <div className="signature-drawing-area">
        <canvas
          ref={canvasRef}
          className="signature-drawing"
          aria-label="Draw your handwritten signature"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onContextMenu={(event) => event.preventDefault()}
        />
        {strokes.length === 0 && (
          <span className="signature-guide" aria-hidden="true">Sign here</span>
        )}
      </div>

      {value && (
        <div className="signature-preview" aria-label="Signature preview">
          <span>Preview</span>
          <img src={value} alt="Your handwritten signature" />
        </div>
      )}
    </div>
  )
}

export default SignatureCanvas
