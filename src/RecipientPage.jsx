import { useEffect, useRef, useState } from 'react'
import letterTemplates from './letterTemplates.js'
import RecipientCelebration from './RecipientCelebration.jsx'
import './RecipientPage.css'

function trimTransparentSignature(source) {
  return new Promise((resolve) => {
    const image = new Image()

    image.onload = () => {
      const sourceCanvas = document.createElement('canvas')
      sourceCanvas.width = image.naturalWidth
      sourceCanvas.height = image.naturalHeight
      const sourceContext = sourceCanvas.getContext('2d')

      if (!sourceContext) {
        resolve(source)
        return
      }

      sourceContext.drawImage(image, 0, 0)
      const { data } = sourceContext.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height)
      let left = sourceCanvas.width
      let top = sourceCanvas.height
      let right = -1
      let bottom = -1

      for (let y = 0; y < sourceCanvas.height; y += 1) {
        for (let x = 0; x < sourceCanvas.width; x += 1) {
          if (data[(y * sourceCanvas.width + x) * 4 + 3] > 8) {
            left = Math.min(left, x)
            top = Math.min(top, y)
            right = Math.max(right, x)
            bottom = Math.max(bottom, y)
          }
        }
      }

      if (right < left || bottom < top) {
        resolve(source)
        return
      }

      const padding = 8
      left = Math.max(0, left - padding)
      top = Math.max(0, top - padding)
      right = Math.min(sourceCanvas.width - 1, right + padding)
      bottom = Math.min(sourceCanvas.height - 1, bottom + padding)

      const width = right - left + 1
      const height = bottom - top + 1
      const trimmedCanvas = document.createElement('canvas')
      trimmedCanvas.width = width
      trimmedCanvas.height = height
      const trimmedContext = trimmedCanvas.getContext('2d')

      if (!trimmedContext) {
        resolve(source)
        return
      }

      trimmedContext.drawImage(image, left, top, width, height, 0, 0, width, height)
      resolve(trimmedCanvas.toDataURL('image/png'))
    }

    image.onerror = () => resolve(source)
    image.src = source
  })
}

function RecipientPage({ letterId }) {
  const [letter, setLetter] = useState(null)
  const [error, setError] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false)
  const pageSwipeStart = useRef(null)
  const pageWheelGesture = useRef({ deltaX: 0, handled: false, lastEventAt: 0 })
  const recipientPagesRef = useRef(null)
  const celebrationTriggerRef = useRef(null)
  const messagePages = Array.isArray(letter?.messagePages) && letter.messagePages.length > 0
    ? letter.messagePages
    : letter
      ? [letter.message]
      : []

  useEffect(() => {
    const controller = new AbortController()

    async function loadLetter() {
      try {
        const response = await fetch(`/api/letters/${encodeURIComponent(letterId)}`, {
          signal: controller.signal,
        })
        const result = await response.json().catch(() => null)

        if (!result) {
          throw new Error('The letter service is unavailable. Open this link through the configured Vercel deployment.')
        }

        if (!response.ok) {
          throw new Error(result.error || 'This letter could not be found.')
        }

        const signatureImage = result.letter.signatureImage
          ? await trimTransparentSignature(result.letter.signatureImage)
          : ''

        setLetter({ ...result.letter, signatureImage })
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          setError(loadError.message)
        }
      }
    }

    loadLetter()
    return () => {
      controller.abort()
    }
  }, [letterId])

  useEffect(() => {
    const pagesElement = recipientPagesRef.current
    if (!isOpen || !pagesElement) {
      return undefined
    }

    const gesture = pageWheelGesture.current
    function handleWheel(event) {
      if (event.deltaX === 0 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
        return
      }

      event.preventDefault()
      const currentTime = Date.now()
      if (currentTime - gesture.lastEventAt > 120) {
        gesture.deltaX = 0
        gesture.handled = false
      }
      gesture.lastEventAt = currentTime

      if (!gesture.handled) {
        gesture.deltaX += event.deltaX

        if (Math.abs(gesture.deltaX) >= 32) {
          const direction = gesture.deltaX > 0 ? 1 : -1
          gesture.handled = true
          gesture.deltaX = 0
          setCurrentPageIndex((index) => Math.max(
            0,
            Math.min(messagePages.length - 1, index + direction),
          ))
        }
      }
    }

    pagesElement.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      pagesElement.removeEventListener('wheel', handleWheel)
      gesture.deltaX = 0
      gesture.handled = false
      gesture.lastEventAt = 0
    }
  }, [isOpen, messagePages.length])

  if (error) {
    return (
      <main className="recipient-page recipient-state">
        <p className="recipient-kicker">A LITTLE PLACE FOR YOUR WORDS</p>
        <h1>This letter isn’t here.</h1>
        <p>{error}</p>
      </main>
    )
  }

  if (!letter) {
    return (
      <main className="recipient-page recipient-state" aria-live="polite">
        <p className="recipient-kicker">A LITTLE PLACE FOR YOUR WORDS</p>
        <p>Finding your letter…</p>
      </main>
    )
  }

  const template = letterTemplates.find((item) => item.id === letter.templateId) ?? letterTemplates[0]
  const recipientName = letter.recipientName.trim()
  const isFinalPage = currentPageIndex === messagePages.length - 1

  function closeCelebration() {
    setIsCelebrationOpen(false)
    window.requestAnimationFrame(() => celebrationTriggerRef.current?.focus())
  }

  function handlePagePointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return
    }

    if (event.target instanceof Element && event.target.closest('button')) {
      return
    }

    pageSwipeStart.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePagePointerUp(event) {
    const start = pageSwipeStart.current
    pageSwipeStart.current = null

    if (!start) {
      return
    }

    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return
    }

    setCurrentPageIndex((index) => Math.max(0, Math.min(messagePages.length - 1, index + (deltaX < 0 ? 1 : -1))))
  }

  function handlePagePointerCancel() {
    pageSwipeStart.current = null
  }

  return (
    <main
      className={`recipient-page theme-${template.id}${isOpen ? ' recipient-is-open' : ''}`}
      style={{
        '--recipient-paper': template.colors[2],
        '--recipient-envelope': template.colors[0],
        '--recipient-envelope-dark': template.colors[1],
      }}
    >
      <p className="recipient-kicker">A LITTLE PLACE FOR YOUR WORDS</p>
      <p className="recipient-intro">{recipientName ? `A little letter for ${recipientName}` : 'A little letter, just for you'}</p>

      <div className="recipient-scene">
        {isOpen && (
          <div
            className="recipient-pages"
            ref={recipientPagesRef}
            role="region"
            aria-label="Letter pages. Swipe, drag, or use a horizontal trackpad gesture to turn pages."
            onPointerDown={handlePagePointerDown}
            onPointerUp={handlePagePointerUp}
            onPointerCancel={handlePagePointerCancel}
          >
            {messagePages.map((message, index) => {
              const isCurrentPage = index === currentPageIndex
              const isFinalPage = index === messagePages.length - 1
              const pageDistance = Math.abs(index - currentPageIndex)
              const pageDirection = index < currentPageIndex ? -1 : 1
              const pageOffset = Math.min(30 + (pageDistance - 1) * 12, 66) * pageDirection

              return (
                <article
                  className={`recipient-paper${isCurrentPage ? ' recipient-paper-current' : ' recipient-paper-behind'}`}
                  key={`recipient-page-${index}`}
                  aria-hidden={!isCurrentPage}
                  inert={!isCurrentPage}
                  style={{
                    '--page-offset': `${pageOffset}px`,
                    zIndex: isCurrentPage ? messagePages.length + 1 : messagePages.length - pageDistance,
                  }}
                >
                  <div className="recipient-paper-ornaments" aria-hidden="true">
                    <span>{template.decorations[0]}</span>
                    <span>{template.decorations[1]}</span>
                  </div>
                  <div className="recipient-paper-header">
                    <p className="recipient-paper-eyebrow">{template.eyebrow}</p>
                    {messagePages.length > 1 && (
                      <nav className="recipient-page-navigation" aria-label="Letter pages">
                        <button
                          type="button"
                          onClick={() => setCurrentPageIndex((pageIndex) => Math.max(0, pageIndex - 1))}
                          disabled={index === 0}
                        >
                          Previous
                        </button>
                        <span className="recipient-page-count">
                          PAGE {index + 1} / {messagePages.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCurrentPageIndex((pageIndex) => Math.min(messagePages.length - 1, pageIndex + 1))}
                          disabled={isFinalPage}
                        >
                          Next
                        </button>
                      </nav>
                    )}
                  </div>
                  <div className="recipient-paper-divider"><span>♡</span></div>
                  <p className="recipient-greeting">{recipientName ? `Dear ${recipientName},` : 'Dear you,'}</p>
                  <p className="recipient-message">{message}</p>
                  {isFinalPage && (
                    <div className="recipient-signature">
                      <p>with love,</p>
                      {letter.signatureImage && (
                        <img src={letter.signatureImage} alt="Handwritten signature" />
                      )}
                      <p className="recipient-signature-name">{letter.senderName.trim() || 'someone who cares'}</p>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}

        <button
          type="button"
          className="recipient-envelope"
          aria-label={isOpen ? 'Letter opened' : 'Open your letter'}
          aria-expanded={isOpen}
          onClick={() => setIsOpen(true)}
        >
          <span className="recipient-envelope-name">{recipientName ? `For ${recipientName}` : 'For you'}</span>
          <span className="recipient-envelope-stamp">{template.stamp.replace('\n', ' · ')}</span>
          <span className="recipient-envelope-flap" />
          <span className="recipient-envelope-fold" />
          <span className="recipient-envelope-seal">d</span>
        </button>
      </div>

      {isOpen && isFinalPage && (
        <button
          ref={celebrationTriggerRef}
          type="button"
          className="recipient-surprise-button"
          onClick={() => setIsCelebrationOpen(true)}
        >
          Open your little surprise <span aria-hidden="true">✦</span>
        </button>
      )}

      <p className="recipient-hint" aria-live="polite">
        {isOpen
          ? messagePages.length > 1
            ? isFinalPage
              ? 'You’ve reached the last page. A little surprise is waiting.'
              : 'A little love, delivered. Swipe sideways or use two fingers on your trackpad to turn pages.'
            : 'A little love, delivered.'
          : 'Tap the envelope to open your letter.'}
      </p>
      {isCelebrationOpen && (
        <RecipientCelebration template={template} onClose={closeCelebration} />
      )}
    </main>
  )
}

export default RecipientPage
