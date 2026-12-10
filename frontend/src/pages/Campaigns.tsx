import {
  Form, Link, NavLink, Outlet, redirect, useLoaderData,
  useOutletContext, type ActionFunctionArgs, type LoaderFunctionArgs,
} from 'react-router'
import {
  addCharacterToCampaign, createCampaign, getCampaign, getCampaigns,
  getCharacters, joinCampaign, updateCampaign, type Campaign, getCampaignCharacters, getCampaignPlayers
} from '../api'
import { useCurrentUser } from '../AppLayout'
import {
  Editor, FormFeedback, SubmitButton, actionError, field,
} from './Shared'

export const campaignsLoader = () => getCampaigns()

export function CampaignsPage() {
  const campaigns = useLoaderData<typeof campaignsLoader>()

  return (
    <section className="page">
      <h1>Campaigns</h1>

      <div className="rows">
        {campaigns.map(campaign => (
          <article className="row" key={campaign.id}>
            <h2>
              <Link to={`/campaigns/${campaign.id}`}>{campaign.name}</Link>
            </h2>
            <p>{campaign.description}</p>
          </article>
        ))}
        {!campaigns.length && <p className="muted">No campaigns yet.</p>}
      </div>

      <footer className="page-footer">
        <Link className="button primary" to="/campaigns/new">
          Create campaign
        </Link>
      </footer>
    </section>
  )
}

export function campaignLoader({ params }: LoaderFunctionArgs) {
  return getCampaign(params.campaignId!)
}

export function campaignPlayersLoader({
  params,
}: LoaderFunctionArgs) {
  return getCampaignPlayers(params.campaignId!)
}

export async function campaignCharactersLoader({
  params,
}: LoaderFunctionArgs) {
  const campaignId = params.campaignId!

  const [campaignCharacters, myCharacters] =
    await Promise.all([
      getCampaignCharacters(campaignId),
      getCharacters(),
    ])

  return {
    campaignCharacters,
    myCharacters,
  }
}

export function CampaignLayout() {
  const campaign = useLoaderData<typeof campaignLoader>()

  return (
    <section className="page">
      <Link className="back" to="/campaigns">← Campaigns</Link>
      <h1>{campaign.name}</h1>

      <nav className="tabs" aria-label="Campaign sections">
        <NavLink to="." end>Campaign info</NavLink>
        <NavLink to="characters">Characters</NavLink>
        <NavLink to="players">Players</NavLink>
      </nav>

      <Outlet context={campaign} />
    </section>
  )
}

function useCampaign() {
  return useOutletContext<Campaign>()
}

export function CampaignInfo() {
  const campaign = useCampaign()
  const user = useCurrentUser()

  return (
    <>
      <p className="description">{campaign.description}</p>

      <dl className="details">
        <dt>Campaign ID · share to invite a player</dt>
        <dd className="mono">{campaign.id}</dd>
      </dl>

      {campaign.ownerId === user.userId && (
        <footer className="page-footer">
          <Link className="button" to={`/campaigns/${campaign.id}/edit`}>
            Edit campaign
          </Link>
        </footer>
      )}
    </>
  )
}

export function CampaignPlayers() {
  const campaign = useCampaign()

  const players = useLoaderData<
    typeof campaignPlayersLoader
  >()

  const user = useCurrentUser()

  return (
    <div className="rows">
      {players.map(player => (
        <article className="row" key={player.id}>
          <h2>{player.name ?? 'Unknown player'}</h2>

          <p>
            {player.id === campaign.ownerId
              ? 'Game master'
              : 'Player'}
          </p>
        </article>
      ))}
    </div>
  )
}

export function CampaignCharacters() {
  const { campaignCharacters, myCharacters } =
    useLoaderData<typeof campaignCharactersLoader>()

  const assignedIds = new Set(
    campaignCharacters.map(character => character.id)
  )

  const available = myCharacters.filter(
    character => !assignedIds.has(character.id)
  )

  return (
    <>
      <div className="rows">
        {campaignCharacters.map(character => (
          <article className="row" key={character.id}>
            <h2>{character.name}</h2>

            <p>
              {character.race} · {character.description}
            </p>
          </article>
        ))}

        {!campaignCharacters.length && (
          <p className="muted">
            No characters in this campaign yet.
          </p>
        )}
      </div>

      <div className="page-footer">
        {available.length > 0 ? (
          <Form method="post" className="compact-form">
            <label>
              Your character

              <select
                name="characterId"
                required
                defaultValue=""
              >
                <option value="" disabled>
                  Select a character
                </option>

                {available.map(character => (
                  <option
                    key={character.id}
                    value={character.id}
                  >
                    {character.name}
                  </option>
                ))}
              </select>
            </label>

            <FormFeedback />
            <SubmitButton>Add character</SubmitButton>
          </Form>
        ) : (
          <Link
            className="button"
            to="/characters/new"
          >
            Create a character
          </Link>
        )}
      </div>
    </>
  )
}

export async function addFromCampaignAction({ params, request }: ActionFunctionArgs) {
  const data = await request.formData()
  const characterId = field(data, 'characterId')
  if (!characterId) return 'Choose a character.'

  try {
    await addCharacterToCampaign(params.campaignId!, characterId)
    return redirect(`/campaigns/${params.campaignId}/characters`)
  } catch (error) {
    return actionError(error)
  }
}

export function NewCampaignPage() {
  return <Editor kind="campaign" cancelTo="/campaigns" />
}

export function EditCampaignPage() {
  const campaign = useLoaderData<typeof campaignLoader>()
  return <Editor kind="campaign" initial={campaign} cancelTo={`/campaigns/${campaign.id}`} />
}

export async function saveCampaignAction({ params, request }: ActionFunctionArgs) {
  const data = await request.formData()
  const input = { name: field(data, 'name'), description: field(data, 'description') }
  if (!input.name) return 'Enter a campaign name.'

  try {
    let id = params.campaignId
    if (id) await updateCampaign(id, input)
    else id = await createCampaign(input)
    return redirect(`/campaigns/${id}`)
  } catch (error) {
    return actionError(error)
  }
}

export function JoinPage() {
  return (
    <section className="page">
      <h1>Join campaign</h1>
      <Form method="post" className="editor">
        <label>
          Campaign ID
          <input name="campaignId" required placeholder="Paste the campaign ID" />
        </label>
        <FormFeedback />
        <div className="actions">
          <SubmitButton>Join campaign</SubmitButton>
        </div>
      </Form>
    </section>
  )
}

export async function joinAction({ request }: ActionFunctionArgs) {
  const data = await request.formData()
  const id = field(data, 'campaignId')
  const guid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

  if (!guid.test(id)) return 'Enter a valid campaign ID.'

  try {
    await joinCampaign(id)
    return redirect(`/campaigns/${id}`)
  } catch (error) {
    return actionError(error)
  }
}