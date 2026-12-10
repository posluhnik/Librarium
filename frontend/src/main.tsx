import { createRoot } from 'react-dom/client'
import { createBrowserRouter, redirect, RouterProvider } from 'react-router'
import AppLayout from './AppLayout'
import { getMe } from './api'
import LoginPage from './pages/LoginPage'
import { ErrorPage, ProfilePage } from './pages/Shared'
import {
  CampaignCharacters, CampaignInfo, CampaignLayout, CampaignPlayers,
  CampaignsPage, EditCampaignPage, JoinPage, NewCampaignPage,
  addFromCampaignAction, campaignLoader, campaignsLoader,
  joinAction, saveCampaignAction, campaignPlayersLoader,
  campaignCharactersLoader
} from './pages/Campaigns'
import {
  CharactersPage, EditCharacterPage, NewCharacterPage,
  addFromCharacterAction, characterLoader, charactersLoader, saveCharacterAction,
} from './pages/Characters'
import './index.css'

const router = createBrowserRouter([
  {
    path: '/login',
    Component: LoginPage,
    errorElement: <ErrorPage />,
  },
  {
    id: 'app',
    path: '/',
    Component: AppLayout,
    loader: getMe,
    errorElement: <ErrorPage />,
    children: [
      { index: true, loader: () => redirect('/campaigns') },
      { path: 'profile', Component: ProfilePage },
      { path: 'join', Component: JoinPage, action: joinAction },
      {
        path: 'campaigns',
        Component: CampaignsPage,
        loader: campaignsLoader,
      },
      {
        path: 'campaigns/new',
        Component: NewCampaignPage,
        action: saveCampaignAction,
      },
      {
        path: 'campaigns/:campaignId/edit',
        Component: EditCampaignPage,
        loader: campaignLoader,
        action: saveCampaignAction,
      },
      {
        path: 'campaigns/:campaignId',
        Component: CampaignLayout,
        loader: campaignLoader,
        errorElement: <ErrorPage />,
        children: [
          { index: true, Component: CampaignInfo },
          {
            path: 'players',
            Component: CampaignPlayers,
            loader: campaignPlayersLoader,
          },
          {
            path: 'characters',
            Component: CampaignCharacters,
            loader: campaignCharactersLoader,
            action: addFromCampaignAction,
          },
        ],
      },
      {
        path: 'characters',
        Component: CharactersPage,
        loader: charactersLoader,
        action: addFromCharacterAction,
        errorElement: <ErrorPage />,
      },
      {
        path: 'characters/new',
        Component: NewCharacterPage,
        action: saveCharacterAction,
      },
      {
        path: 'characters/:characterId/edit',
        Component: EditCharacterPage,
        loader: characterLoader,
        action: saveCharacterAction,
      },
      { path: '*', Component: ErrorPage },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <RouterProvider router={router} />,
)