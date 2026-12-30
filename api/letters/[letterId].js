import {
  SupabaseConfigurationError,
  supabaseRequest,
} from '../../server/supabaseRest.js'

const letterIdPattern = /^[A-Za-z0-9_-]{12}$/

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return response.status(405).json({ error: 'Use GET to open a letter.' })
  }

  const letterId = request.query.letterId
  if (typeof letterId !== 'string' || !letterIdPattern.test(letterId)) {
    return response.status(404).json({ error: 'This letter could not be found.' })
  }

  try {
    const records = await supabaseRequest(
      `letters?letter_id=eq.${letterId}&select=letter_id,template_id,recipient_name,sender_name,message,message_pages,signature_image&limit=1`,
    )
    const letter = records[0]

    if (!letter) {
      return response.status(404).json({ error: 'This letter could not be found.' })
    }

    return response.status(200).json({
      letter: {
        letterId: letter.letter_id,
        templateId: letter.template_id,
        recipientName: letter.recipient_name,
        senderName: letter.sender_name,
        message: letter.message,
        messagePages: Array.isArray(letter.message_pages) && letter.message_pages.length > 0
          ? letter.message_pages
          : [letter.message],
        signatureImage: letter.signature_image || '',
      },
    })
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return response.status(503).json({ error: error.message })
    }

    console.error('Letter lookup failed.', {
      errorName: error.name,
      status: error.status,
      code: error.code,
    })
    return response.status(502).json({ error: 'This letter could not be loaded. Please try again.' })
  }
}
