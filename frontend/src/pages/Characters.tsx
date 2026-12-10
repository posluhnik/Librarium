import {
  Form, Link, redirect, useActionData, useLoaderData, useNavigation,
  type ActionFunctionArgs, type LoaderFunctionArgs,
} from 'react-router'
import {
  addCharacterToCampaign, createCharacter, getCampaigns,
  getCampaignCharacters, getCharacter, getCharacters,
  updateCharacter,
} from '../api'
import { Editor, actionError, field } from './Shared'

export async function charactersLoader() {
  const [characters, campaigns] = await Promise.all([
    getCharacters(),
    getCampaigns(),
  ])

  const campaignCharacters = await Promise.all(
    campaigns.map(campaign =>
      getCampaignCharacters(campaign.id)
    )
  )

  const campaignsWithCharacterIds = campaigns.map(
    (campaign, index) => ({
      ...campaign,
      characterIds: campaignCharacters[index].map(
        character => character.id
      ),
    })
  )

  return {
    characters,
    campaigns: campaignsWithCharacterIds,
  }
}

export function CharactersPage() {
  const { characters, campaigns } = useLoaderData<typeof charactersLoader>()
  const feedback = useActionData<typeof addFromCharacterAction>()
  const busy = useNavigation().state !== 'idle'

  return (
    <section className="page">
      <h1>Characters</h1>

      <div className="rows">
        {characters.map(character => {
          const available = campaigns.filter(
            campaign => !campaign.characterIds.includes(character.id)
          )

          return (
            <article className="row" key={character.id}>
              <h2>{character.name}</h2>
              <p className="race">{character.race}</p>
              <p>{character.description}</p>

              <div className="character-actions">
                <Link to={`/characters/${character.id}/edit`}>Edit</Link>

                <details>
                  <summary>Add to campaign</summary>

                  {available.length > 0 ? (
                    <Form method="post" className="compact-form">
                      <input type="hidden" name="characterId" value={character.id} />

                      <label>
                        Campaign
                        <select name="campaignId" required defaultValue="">
                          <option value="" disabled>Select a campaign</option>
                          {available.map(campaign => (
                            <option key={campaign.id} value={campaign.id}>
                              {campaign.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <button className="button" disabled={busy}>Add character</button>
                    </Form>
                  ) : (
                    <p className="muted">No available campaigns.</p>
                  )}
                </details>
              </div>

              {feedback?.characterId === character.id && (
                <p className="error" role="alert">{feedback.message}</p>
              )}
            </article>
          )
        })}

        {!characters.length && <p className="muted">No characters yet.</p>}
      </div>

      <footer className="page-footer">
        <Link className="button primary" to="/characters/new">Create character</Link>
      </footer>
    </section>
  )
}

export async function addFromCharacterAction({ request }: ActionFunctionArgs) {
  const data = await request.formData()
  const characterId = field(data, 'characterId')
  const campaignId = field(data, 'campaignId')

  try {
    await addCharacterToCampaign(campaignId, characterId)
    return redirect(`/campaigns/${campaignId}/characters`)
  } catch (error) {
    return { characterId, message: actionError(error) }
  }
}

export function characterLoader({ params }: LoaderFunctionArgs) {
  return getCharacter(params.characterId!)
}

export function NewCharacterPage() {
  return <Editor kind="character" cancelTo="/characters" />
}

export function EditCharacterPage() {
  const character = useLoaderData<typeof characterLoader>()
  return <Editor kind="character" initial={character} cancelTo="/characters" />
}

export async function saveCharacterAction({ params, request }: ActionFunctionArgs) {
  const data = await request.formData()
  const input = {
    name: field(data, 'name'),
    description: field(data, 'description'),
    race: field(data, 'race'),
  }

  if (!input.name) return 'Enter a character name.'

  try {
    if (params.characterId) await updateCharacter(params.characterId, input)
    else await createCharacter(input)

    return redirect('/characters')
  } catch (error) {
    return actionError(error)
  }
}