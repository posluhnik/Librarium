import { redirect } from 'react-router'

export type User = {
  userId: string
  name: string
}

export type CampaignInput = {
  name: string
  description: string
}

export type CharacterInput = {
  name: string
  description: string
  race: string
}

export type Campaign = CampaignInput & {
  id: string
  ownerId: string | null
}

export type Character = CharacterInput & {
  id: string
  ownerId: string | null
}

export type CampaignPlayer = {
  id: string
  name: string | null
}

export type CampaignCharacter = {
  id: string
  ownerId: string
  name: string
  description: string
  race: string
}

type Method = 'GET' | 'POST' | 'PUT'

async function request(
  path: string,
  method: Method = 'GET',
  body?: object,
): Promise<Response> {
  let response: Response

  try {
    response = await fetch(`/api/${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Could not reach the server. Check that the API is running.')
  }

  if (response.ok) return response

  if (response.status === 401) {
    if (path === 'auth/login') throw new Error('Invalid username or password.')
    throw redirect('/login')
  }

  const text = await response.text()
  let message = ''

  try {
    const data = JSON.parse(text)

    if (Array.isArray(data)) {
      message = data.map(item => item.description).filter(Boolean).join(' ')
    } else if (data.errors) {
      message = Object.values(data.errors).flat().join(' ')
    } else {
      message = data.detail || data.title || ''
    }
  } catch {
    if (text.length < 300 && !text.includes('<')) message = text
  }

  throw new Error(message || `Request failed (${response.status}).`)
}

async function read<T>(path: string): Promise<T> {
  const response = await request(path)
  return response.json()
}

export async function authenticate(
  mode: 'login' | 'register',
  name: string,
  password: string,
) {
  await request(`auth/${mode}`, 'POST', { name, password })
}

export const getMe = () => read<User>('auth/me')

export const getCampaigns = () => read<Campaign[]>('campaigns')
export const getCampaign = (id: string) => read<Campaign>(`campaigns/${id}`)

export const getCampaignPlayers = (campaignId: string) => read<CampaignPlayer[]>(`campaigns/${campaignId}/players`)
export const getCampaignCharacters = (campaignId: string) => read<CampaignCharacter[]>(`campaigns/${campaignId}/characters`)

export const getCharacters = () => read<Character[]>('characters')
export const getCharacter = (id: string) => read<Character>(`characters/${id}`)

export async function createCampaign(input: CampaignInput): Promise<string> {
  const response = await request('campaigns', 'POST', input)
  return response.json()
}

export async function updateCampaign(id: string, input: CampaignInput) {
  await request(`campaigns/${id}`, 'PUT', input)
}

export async function createCharacter(input: CharacterInput): Promise<string> {
  const response = await request('characters', 'POST', input)
  return response.json()
}

export async function updateCharacter(id: string, input: CharacterInput) {
  await request(`characters/${id}`, 'PUT', input)
}

export async function joinCampaign(campaignId: string) {
  await request(`campaigns/join/${campaignId}`, 'POST')
}

export async function addCharacterToCampaign(
  campaignId: string,
  characterId: string,
) {
  const response = await request(
    `campaigns/${campaignId}/characters/${characterId}`,
    'POST',
  )

  if (await response.text() === 'false') {
    throw new Error('Could not add this character to the campaign.')
  }
}