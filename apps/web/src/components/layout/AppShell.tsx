import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

export default function AppShell() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-warmGray-900 text-white flex flex-col">
        <div className="p-6 border-b border-warmGray-700">
          <h1 className="text-xl font-semibold text-soul-300">EchoSoul</h1>
          <p className="text-xs text-warmGray-400 mt-1">Keep the connection alive</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavLink
            to="/app"
            end
            className={({ isActive }) =>
              `block px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-soul-700 text-white'
                  : 'text-warmGray-300 hover:bg-warmGray-700 hover:text-white'
              }`
            }
          >
            My Souls
          </NavLink>
          <NavLink
            to="/app/souls/new"
            className={({ isActive }) =>
              `block px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-soul-700 text-white'
                  : 'text-warmGray-300 hover:bg-warmGray-700 hover:text-white'
              }`
            }
          >
            + Add Soul
          </NavLink>
          <NavLink
            to="/app/wellbeing"
            className={({ isActive }) =>
              `block px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-soul-700 text-white'
                  : 'text-warmGray-300 hover:bg-warmGray-700 hover:text-white'
              }`
            }
          >
            Wellbeing & Resources
          </NavLink>
        </nav>

        <div className="p-4 border-t border-warmGray-700">
          <p className="text-xs text-warmGray-400 mb-3">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="w-full text-left text-sm text-warmGray-400 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
