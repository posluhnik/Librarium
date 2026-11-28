import { Link, NavLink, Outlet, useRouteLoaderData } from 'react-router'
import type { User } from './api'

export function useCurrentUser() {
  return useRouteLoaderData('app') as User
}

export default function AppLayout() {
  const user = useCurrentUser()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/campaigns">Librarium</Link>

        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/campaigns">Campaigns</NavLink>
          <NavLink to="/characters">Characters</NavLink>
        </nav>

        <NavLink className="join-link" to="/join">Join campaign</NavLink>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <Link
            className="avatar"
            to="/profile"
            aria-label={`Open profile for ${user.name}`}
            title={user.name}
          >
            {user.name.slice(0, 1).toUpperCase()}
          </Link>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}