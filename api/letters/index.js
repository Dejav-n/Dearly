import { randomBytes } from 'node:crypto'
import letterTemplates from '../../src/letterTemplates.js'
import {
  SupabaseConfigurationError,
  SupabaseRestError,
  supabaseRequest,
} from '../../server/supabaseRest.js'

const letterIdPattern = /^[A-Za-z0-9_-]{12}$/

function respondError(response, status, message) {
  return response.status(status).json({ error: message })
}

function readBody(body) {
  if (typeof body !== 'string') {
    return body
  }

  try {
    return JSON.parse(body)
  } catch {
    return null
  }
}

function validateLetter(input) {
  if (!input || typeof input !== 'object') {
    return 'A letter payload is required.'
  }

  const templateExists = letterTemplates.some((template) => template.id === input.templateId)
  if (!templateExists) {
    return 'Choose a valid letter template.'
  }

  const messagePages = Array.isArray(input.messagePages)
    ? input.messagePages
    : [input.message]
  if (
    messagePages.length === 0 ||
    messagePages.some((page) => (
      typeof page !== 'string' ||
      !page.trim() ||
      page.length > 500
    ))
  ) {
    return 'Each letter page must contain between 1 and 500 characters.'
  }

  if (typeof input.recipientName !== 'string' || input.recipientName.length > 48) {
    return 'The recipient name must be 48 characters or fewer.'
  }

  if (typeof input.senderName !== 'string' || input.senderName.length > 48) {
    return 'The sender name must be 48 characters or fewer.'
  }

  const signatureImage = input.signatureImage == null ? '' : input.signatureImage
  if (
    signatureImage !== '' &&
    (
      typeof signatureImage !== 'string' ||
      !signatureImage.startsWith('data:image/png;base64,') ||
      signatureImage.length > 500000
    )
  ) {
    return 'The signature must be a transparent PNG smaller than 500 KB.'
  }

  return null
}

async function createUniqueLetterId() {
  const letterId = randomBytes(9).toString('base64url')
  if (!letterIdPattern.test(letterId)) {
    return null
  }

  const existing = await supabaseRequest(
    `letters?letter_id=eq.${letterId}&select=letter_id&limit=1`,
  )
  return existing.length === 0 ? letterId : null
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return respondError(response, 405, 'Use POST to create a letter.')
  }

  const input = readBody(request.body)
  const validationError = validateLetter(input)
  if (validationError) {
    return respondError(response, 400, validationError)
  }

  const messagePages = Array.isArray(input.messagePages)
    ? input.messagePages
    : [input.message]
  const signatureImage = input.signatureImage == null ? '' : input.signatureImage

  try {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const letterId = await createUniqueLetterId()
      if (!letterId) {
        continue
      }

      try {
        await supabaseRequest('letters', {
          method: 'POST',
          prefer: 'return=minimal',
          body: {
            letter_id: letterId,
            template_id: input.templateId,
            recipient_name: input.recipientName.trim(),
            sender_name: input.senderName.trim(),
            message: messagePages[0],
            message_pages: messagePages,
            signature_image: signatureImage,
          },
        })

        return response.status(201).json({ letterId })
      } catch (error) {
        if (error instanceof SupabaseRestError && error.code === '23505') {
          continue
        }
        throw error
      }
    }

    return respondError(response, 503, 'Could not create a unique letter link. Please try again.')
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return respondError(response, 503, error.message)
    }

    console.error('Letter creation failed.', {
      errorName: error.name,
      status: error.status,
      code: error.code,
    })
    return respondError(response, 502, 'The letter could not be saved. Please try again.')
  }
}
