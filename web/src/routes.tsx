import type { RouteObject } from 'react-router-dom'
import App from './App'
import DashboardPage from './views/DashboardPage'
import VoterRegistryPage from './views/VoterRegistryPage'
import CandidatesPage from './views/CandidatesPage'
import SettingsPage from './views/SettingsPage'
import VotePage from './views/VotePage'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'voters', element: <VoterRegistryPage /> },
      { path: 'candidates', element: <CandidatesPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'vote', element: <VotePage /> },
    ],
  },
  {
    path: '*',
    element: <div className="p-10 text-center text-slate-300">Page not found</div>,
  },
]
