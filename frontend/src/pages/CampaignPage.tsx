import { Link, useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { getCampaign } from '../api'

export async function campaignLoader({ params }: LoaderFunctionArgs) {
  if (!params.campaignId) throw new Error('Missing campaign ID.')
  return getCampaign(params.campaignId)
}

export default function CampaignPage() {
  const campaign = useLoaderData<typeof campaignLoader>()

  return (
    <main>
      <Link to="/campaigns">← My campaigns</Link>
      <h1>{campaign.name}</h1>
      {campaign.description && <p>{campaign.description}</p>}

      <h2>Characters</h2>
      <p>{campaign.characters.length} in this campaign</p>

      <h2>Players</h2>
      <p>{campaign.players.length} joined</p>
    </main>
  )
}