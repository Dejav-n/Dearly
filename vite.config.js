import { randomBytes } from 'node:crypto'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import letterTemplates from './src/letterTemplates.js'

const localLetters = new Map()
const letterIdPattern = /^[A-Za-z0-9_-]{12}$/

function sendJson(response, status, body) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  response.end(JSON.stringify(body))
}

async function readJsonBody(request) {
  let body = ''

  for await (const chunk of request) {
    body += chunk
    if (Buffer.byteLength(body) > 4500000) {
      throw Object.assign(new Error('The letter payload is too large.'), { status: 413 })
    }
  }

  try {
    return JSON.parse(body)
  } catch {
    throw Object.assign(new Error('Send a valid JSON letter payload.'), { status: 400 })
  }
}

function localLetterPreview() {
  return {
    name: 'dearly-local-letter-preview',
    configureServer(server) {
      if (process.env.VERCEL) {
        return
      }

      server.middlewares.use('/api/letters', async (request, response, next) => {
        const path = new URL(request.url, 'http://localhost').pathname.replace(/\/+$/, '')
        const letterId = path.split('/').filter(Boolean)[0]

        if (request.method === 'POST' && !letterId) {
          try {
            const input = await readJsonBody(request)
            const templateExists = letterTemplates.some((template) => template.id === input?.templateId)
            const validNames =
              typeof input?.recipientName === 'string' &&
              input.recipientName.length <= 48 &&
              typeof input?.senderName === 'string' &&
              input.senderName.length <= 48
            const messagePages = Array.isArray(input?.messagePages)
              ? input.messagePages
              : [input?.message]
            const validMessagePages =
              messagePages.length > 0 &&
              messagePages.every((message) => (
                typeof message === 'string' &&
                message.trim().length > 0 &&
                message.length <= 500
              ))
            const signatureImage = input?.signatureImage == null ? '' : input.signatureImage
            const validSignature =
              signatureImage === '' ||
              (
                typeof signatureImage === 'string' &&
                signatureImage.startsWith('data:image/png;base64,') &&
                signatureImage.length <= 500000
              )

            if (!templateExists || !validNames || !validMessagePages || !validSignature) {
              return sendJson(response, 400, { error: 'Check the letter details and try again.' })
            }

            let id
            do {
              id = randomBytes(9).toString('base64url')
            } while (!letterIdPattern.test(id) || localLetters.has(id))

            localLetters.set(id, {
              letterId: id,
              templateId: input.templateId,
              recipientName: input.recipientName.trim(),
              senderName: input.senderName.trim(),
              message: messagePages[0],
              messagePages,
              signatureImage,
            })

            return sendJson(response, 201, { letterId: id, localOnly: true })
          } catch (error) {
            return sendJson(response, error.status || 400, { error: error.message })
          }
        }

        if (request.method === 'GET' && letterId && letterIdPattern.test(letterId)) {
          const letter = localLetters.get(letterId)
          return letter
            ? sendJson(response, 200, { letter })
            : sendJson(response, 404, { error: 'This local preview letter was not found.' })
        }

        if (request.method !== 'GET' && request.method !== 'POST') {
          response.setHeader('Allow', 'GET, POST')
          return sendJson(response, 405, { error: 'This method is not supported.' })
        }

        if (request.method === 'GET') {
          return sendJson(response, 404, { error: 'This letter could not be found.' })
        }

        return next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localLetterPreview()],
})
