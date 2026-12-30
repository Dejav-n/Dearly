import { useEffect, useRef, useState } from 'react'
import './App.css'
import letterTemplates from './letterTemplates.js'
import RecipientPage from './RecipientPage.jsx'
import SignatureCanvas from './SignatureCanvas.jsx'

function getInitialLetter() {
  return {
    template: letterTemplates[0],
    recipient: '',
    sender: '',
    message: letterTemplates[0].message,
  }
}

function App() {
  const pathname = window.location.pathname
  const recipientRoute = pathname.match(/^\/l\/([A-Za-z0-9_-]{12})\/?$/)

  useEffect(() => {
    if (pathname === '/' || window.location.search) {
      window.history.replaceState(null, '', pathname === '/' ? '/create' : pathname)
    }
  }, [pathname])

  if (recipientRoute) {
    return <RecipientPage key={recipientRoute[1]} letterId={recipientRoute[1]} />
  }

  if (pathname !== '/' && pathname !== '/create') {
    return (
      <main className="recipient-page recipient-state">
        <p className="recipient-kicker">A LITTLE PLACE FOR YOUR WORDS</p>
        <h1>This page isn’t here.</h1>
      </main>
    )
  }

  return <CreatePage />
}

function CreatePage() {
  const initial = getInitialLetter()
  const [selectedTemplate, setSelectedTemplate] = useState(initial.template)
  const [recipient, setRecipient] = useState(initial.recipient)
  const [sender, setSender] = useState(initial.sender)
  const [messagePages, setMessagePages] = useState([initial.message])
  const [previewPageIndex, setPreviewPageIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [signatureImage, setSignatureImage] = useState('')
  const [creatorStep, setCreatorStep] = useState(0)
  const previewPointerStart = useRef(null)
  const creatorSteps = ['Pick a feeling', 'Add your words', 'See the magic']

  function clearShareStatus() {
    setNotice('')
    setNoticeType('')
    setShareUrl('')
  }

  function chooseTemplate(template) {
    setSelectedTemplate(template)
    setMessagePages([template.message])
    setPreviewPageIndex(0)
    setIsOpen(false)
    clearShareStatus()
  }

  function updateMessagePage(pageIndex, value) {
    setMessagePages((pages) => pages.map((page, index) => (
      index === pageIndex ? value : page
    )))
    clearShareStatus()
  }

  function addMessagePage() {
    setMessagePages((pages) => [...pages, ''])
    clearShareStatus()
  }

  function removeMessagePage(pageIndex) {
    const remainingPageCount = messagePages.length - 1
    setMessagePages((pages) => pages.filter((_, index) => index !== pageIndex))
    setPreviewPageIndex((index) => Math.min(index > pageIndex ? index - 1 : index, remainingPageCount - 1))
    clearShareStatus()
  }

  function movePreviewPage(direction) {
    setPreviewPageIndex((index) => Math.max(0, Math.min(messagePages.length - 1, index + direction)))
    setIsOpen(true)
  }

  function handlePreviewPointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return
    }

    previewPointerStart.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePreviewPointerUp(event) {
    const start = previewPointerStart.current
    previewPointerStart.current = null

    if (!start) {
      return
    }

    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return
    }

    movePreviewPage(deltaX < 0 ? 1 : -1)
  }

  function handlePreviewPointerCancel() {
    previewPointerStart.current = null
  }

  async function shareLetter() {
    setIsSaving(true)
    setNotice('Saving your letter…')
    setNoticeType('pending')
    setShareUrl('')
    try {
      const response = await fetch('/api/letters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: selectedTemplate.id,
          recipientName: recipient.trim(),
          senderName: sender.trim(),
          message: messagePages[0],
          messagePages,
          signatureImage,
        }),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok) {
        const apiUnavailable = response.status === 404
          ? 'The sharing API is not running. Configure Supabase and use Vercel dev before creating share links.'
          : 'Could not save your letter. Please try again.'
        throw new Error(result?.error || apiUnavailable)
      }

      if (!result || typeof result.letterId !== 'string') {
        throw new Error('The sharing API is unavailable. Use the configured Vercel development server to create a share link.')
      }

      const url = `${window.location.origin}/l/${encodeURIComponent(result.letterId)}`
      setShareUrl(url)

      try {
        await navigator.clipboard.writeText(url)
        setNotice(
          result.localOnly
            ? 'Local preview link copied. It only works while this dev server is running.'
            : 'Your short share link has been copied.',
        )
        setNoticeType(result.localOnly ? 'warning' : 'success')
      } catch {
        setNotice(
          result.localOnly
            ? 'Local preview created. Copy the link below; it is not saved across devices.'
            : 'Your letter is saved. Clipboard access failed; copy the link below.',
        )
        setNoticeType('warning')
      }
    } catch (shareError) {
      setNotice(shareError.message)
      setNoticeType('error')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="wordmark" href="/create" aria-label="dearly home">
          dearly<span>.</span>
        </a>
        <div className="topbar-note"><span className="tiny-heart">♥</span> A little place for your words.</div>
        <a className="header-link" href="#pick-feeling" onClick={() => setCreatorStep(0)}>Create a letter <span aria-hidden="true">↗</span></a>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <div className="intro-copy">
          <div className="overline"><span className="overline-line" /> THE INTERNET, BUT MORE PERSONAL</div>
          <h1 id="page-title">{selectedTemplate.title}</h1>
          <p>Thoughtful words deserve a lovely way to arrive. Make a tiny moment they’ll want to keep.</p>
          <a className="primary-button intro-button" href="#pick-feeling" onClick={() => setCreatorStep(0)}>Make your letter <span aria-hidden="true">↓</span></a>
          <div className="intro-footnote"><span>✳</span> Made with love, shared with anyone.</div>
        </div>
        <div className="hero-art" aria-label="Illustration of a letter and envelope">
          <span className="sparkle sparkle-one">✳</span>
          <span className="sparkle sparkle-two">✦</span>
          <span className="sparkle sparkle-three">✧</span>
          <div className="art-note">
            <span className="art-note-stamp">♡</span>
            <span className="art-note-lines" />
            <span className="art-note-lines short" />
            <span className="art-note-sign">love, always</span>
          </div>
          <div className="art-envelope">
            <div className="art-flap" />
            <div className="art-seal">d</div>
          </div>
          <div className="art-caption"><span>✳</span> a note, just for you</div>
        </div>
      </section>

      <section className="creator" id="create" aria-labelledby="creator-title">
        <div className="section-heading">
          <div>
            <div className="overline"><span className="overline-line" /> THE GOOD PART</div>
            <h2 id="creator-title">Make it yours<span>.</span></h2>
          </div>
          <p>No perfect words required.<br />Just a little bit of you.</p>
        </div>

        <nav className="creator-stepper" id="pick-feeling" aria-label="Letter creation steps">
          {creatorSteps.map((step, index) => (
            <button
              type="button"
              className={`creator-step-tab${creatorStep === index ? ' active' : ''}`}
              key={step}
              onClick={() => setCreatorStep(index)}
              aria-current={creatorStep === index ? 'step' : undefined}
            >
              <span className="creator-step-count">0{index + 1}</span>
              <span>{step}</span>
            </button>
          ))}
        </nav>

        <div className={`creator-grid creator-grid-step-${creatorStep}`}>
          {creatorStep === 0 && (
            <div className="creator-step-content creator-feeling-step">
              <p className="creator-step-description">Choose the feeling behind your letter.</p>
              <div className="template-list" role="group" aria-label="Choose a letter occasion">
                {letterTemplates.map((template) => (
                  <button
                    type="button"
                    className={`template-option${selectedTemplate.id === template.id ? ' selected' : ''}`}
                    key={template.id}
                    onClick={() => chooseTemplate(template)}
                    aria-pressed={selectedTemplate.id === template.id}
                  >
                    <span className="template-emoji" aria-hidden="true">{template.icon}</span>
                    <span>{template.name}</span>
                    {selectedTemplate.id === template.id && <span className="template-check" aria-hidden="true">✓</span>}
                  </button>
                ))}
              </div>
              <div className="creator-step-actions">
                <span className="creator-step-hint">Choose a feeling to shape your letter.</span>
                <button type="button" className="primary-button" onClick={() => setCreatorStep(1)}>
                  Add your words <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          )}

          <div
            className={`editor creator-step-content creator-words-step${creatorStep === 1 ? '' : ' creator-step-hidden'}`}
            aria-hidden={creatorStep !== 1}
            inert={creatorStep !== 1}
          >
            <p className="creator-step-description">Write it your way. Add a name or signature if you like.</p>
            <label className="field-label" htmlFor="recipient">Their name <span>OPTIONAL</span></label>
            <input id="recipient" maxLength="48" placeholder="Who’s this little note for?" value={recipient} onChange={(event) => { setRecipient(event.target.value); clearShareStatus() }} />
            <div className="message-pages">
              {messagePages.map((page, index) => (
                <div className="message-page-editor" key={index}>
                  <div className="message-page-heading">
                    <label className="field-label" htmlFor={`message-page-${index}`}>
                      {index === 0 ? 'Your message' : `Continued · page ${index + 1}`}
                    </label>
                    <div className="message-page-tools">
                      <span className="character-count">{page.length} / 500</span>
                      {messagePages.length > 1 && (
                        <button
                          type="button"
                          className="remove-page-button"
                          onClick={() => removeMessagePage(index)}
                          aria-label={`Remove page ${index + 1}`}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    id={`message-page-${index}`}
                    className="message-page-textarea"
                    rows="5"
                    maxLength="500"
                    value={page}
                    onChange={(event) => updateMessagePage(index, event.target.value)}
                  />
                </div>
              ))}
              <button type="button" className="add-page-button" onClick={addMessagePage}>
                <span aria-hidden="true">＋</span> Add another page
              </button>
              <p className="message-page-help">Up to 500 characters per page. Your closing and signature appear at the end of the final page.</p>
            </div>
            <label className="field-label sender-label" htmlFor="sender">Sign your name <span>OPTIONAL</span></label>
            <input id="sender" maxLength="48" placeholder="With love, ..." value={sender} onChange={(event) => { setSender(event.target.value); clearShareStatus() }} />
            <SignatureCanvas
              value={signatureImage}
              onChange={(nextSignature) => {
                setSignatureImage(nextSignature)
                clearShareStatus()
              }}
            />
            <div className="creator-step-actions">
              <button type="button" className="step-back-button" onClick={() => setCreatorStep(0)}>
                <span aria-hidden="true">←</span> Feeling
              </button>
              <button type="button" className="primary-button" onClick={() => setCreatorStep(2)}>
                Preview your letter <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {creatorStep === 2 && (
          <div className="preview-column creator-step-content creator-preview-step">
            <div className="preview-topline">
              <span className="live-badge"><span /> LIVE PREVIEW</span>
            </div>
            <div className={`letter-stage theme-${selectedTemplate.id}${isOpen ? ' letter-open' : ''}${messagePages.length > 1 ? ' letter-stage-has-pages' : ''}`} style={{ '--paper': selectedTemplate.colors[2], '--envelope': selectedTemplate.colors[0], '--envelope-dark': selectedTemplate.colors[1] }}>
              <div className="preview-decoration decoration-left">{selectedTemplate.decorations[0]}</div>
              <div className="preview-decoration decoration-right">{selectedTemplate.decorations[1]}</div>
              <div
                className="letter-carousel-viewport"
                role="region"
                aria-label="Letter preview. Swipe or drag horizontally to view another page."
                onPointerDown={handlePreviewPointerDown}
                onPointerUp={handlePreviewPointerUp}
                onPointerCancel={handlePreviewPointerCancel}
              >
                <div
                  className="letter-carousel-track"
                  style={{
                    width: `${messagePages.length * 100}%`,
                    transform: `translateX(-${(previewPageIndex * 100) / messagePages.length}%)`,
                  }}
                >
                {messagePages.map((page, index) => {
                  const isFinalPage = index === messagePages.length - 1

                  return (
                    <div
                      className="letter-carousel-slide"
                      key={`preview-page-${index}`}
                      style={{ width: `${100 / messagePages.length}%` }}
                      aria-hidden={index !== previewPageIndex}
                    >
                      <article className="letter-card">
                        <div className="letter-card-inner">
                          <div className="letter-paper-header">
                            <span className="letter-eyebrow">{selectedTemplate.eyebrow}</span>
                            {messagePages.length > 1 && (
                              <span className="letter-page-indicator">
                                PAGE {index + 1} / {messagePages.length}
                              </span>
                            )}
                          </div>
                          <div className="letter-divider"><span>♡</span></div>
                          <p className="letter-greeting">{recipient.trim() ? `Dear ${recipient.trim()},` : 'Dear you,'}</p>
                          <p className="letter-message">{page || 'Your lovely words will appear here…'}</p>
                          {!isFinalPage ? (
                            <p className="letter-continued">Continues on the next page…</p>
                          ) : (
                            <>
                              <p className="letter-signoff">with love,</p>
                              {signatureImage && (
                                <img className="letter-handwritten-signature" src={signatureImage} alt="Handwritten signature preview" />
                              )}
                              <p className="letter-sender">{sender.trim() || 'someone who cares'}</p>
                            </>
                          )}
                        </div>
                      </article>
                    </div>
                  )
                })}
                </div>
              </div>
              <div className="envelope">
                <div className="envelope-back" />
                <div className="envelope-pocket" />
                <div className="envelope-flap" />
                <div className="envelope-stamp">{selectedTemplate.stamp.split('\n').map((line) => <span key={line}>{line}</span>)}</div>
                <div className="envelope-seal">d</div>
              </div>
              <div className="stage-caption">{isOpen ? 'A little love, delivered.' : 'Your letter is tucked inside, waiting.'}</div>
            </div>
            {messagePages.length > 1 && (
              <nav className="preview-page-navigation" aria-label="Preview page controls">
                <button type="button" onClick={() => movePreviewPage(-1)} disabled={previewPageIndex === 0}>
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => movePreviewPage(1)}
                  disabled={previewPageIndex === messagePages.length - 1}
                >
                  Next
                </button>
              </nav>
            )}
            <div className="preview-actions">
              <button type="button" className="primary-button open-button" onClick={() => setIsOpen((open) => !open)}>
                {isOpen ? 'Close your letter' : 'Open the letter'} <span aria-hidden="true">{isOpen ? '↗' : '♡'}</span>
              </button>
              <button type="button" className="share-button" onClick={shareLetter} disabled={isSaving}>
                <span aria-hidden="true">↗</span> {isSaving ? 'Saving letter…' : 'Copy share link'}
              </button>
            </div>
            <p className={`share-notice${notice ? ` visible ${noticeType}` : ''}`} aria-live="polite">
              {notice || 'A little link, a lot of love.'}
              {shareUrl && <a className="share-link" href={shareUrl}>{shareUrl}</a>}
            </p>
            <div className="creator-step-actions creator-preview-actions">
              <button type="button" className="step-back-button" onClick={() => setCreatorStep(1)}>
                <span aria-hidden="true">←</span> Edit your words
              </button>
              <button type="button" className="step-back-button" onClick={() => setCreatorStep(0)}>
                Change feeling
              </button>
            </div>
          </div>
          )}
        </div>
      </section>

      <footer className="footer">
        <a className="wordmark" href="/create" aria-label="dearly home">dearly<span>.</span></a>
        <p>For all the things you meant to say. <span>♥</span></p>
        <span className="footer-year">MADE FOR YOUR MOMENTS</span>
      </footer>
    </main>
  )
}

export default App
