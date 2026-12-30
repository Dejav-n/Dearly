export class SupabaseConfigurationError extends Error {}

export class SupabaseRestError extends Error {
  constructor(message, status, code) {
    super(message)
    this.name = 'SupabaseRestError'
    this.status = status
    this.code = code
  }
}

export async function supabaseRequest(path, { method = 'GET', body, prefer } = {}) {
  const projectUrl = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!projectUrl || !serviceRoleKey) {
    throw new SupabaseConfigurationError(
      'Letter sharing is not configured. Set the server-only Supabase environment variables and apply the database migration.',
    )
  }

  let url
  try {
    url = new URL(`/rest/v1/${path}`, projectUrl)
  } catch {
    throw new SupabaseConfigurationError('SUPABASE_URL must be a valid project URL.')
  }

  const response = await fetch(url, {
    method,
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
      ...(prefer ? { Prefer: prefer } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })

  const result = await response.json().catch(() => null)

  if (!response.ok) {
    throw new SupabaseRestError(
      'Supabase rejected the letter request.',
      response.status,
      result?.code,
    )
  }

  return result
}
