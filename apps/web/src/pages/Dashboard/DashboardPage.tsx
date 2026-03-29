import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSoulStore } from '../../store/soulStore'
import { useAuthStore } from '../../store/authStore'
import SoulCard from '../../components/soul/SoulCard'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { souls, isLoading, fetchSouls } = useSoulStore()

  useEffect(() => {
    fetchSouls()
  }, [fetchSouls])

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-light text-warmGray-800">
            Welcome back, {user?.fullName?.split(' ')[0] ?? 'friend'}
          </h2>
          <p className="text-warmGray-500 mt-1">Your souls are waiting</p>
        </div>
        <Link to="/app/souls/new" className="btn-primary">
          + Add a soul
        </Link>
      </div>

      {isLoading ? (
        <div className="text-warmGray-400">Loading...</div>
      ) : souls.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-6xl mb-4">✦</div>
          <h3 className="text-xl font-light text-warmGray-700 mb-3">No souls yet</h3>
          <p className="text-warmGray-400 mb-8 max-w-sm mx-auto">
            Create a soul to begin. You'll upload memories, voice recordings, and more
            to build an AI presence of your loved one.
          </p>
          <Link to="/app/souls/new" className="btn-primary">
            Create your first soul
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {souls.map((soul) => (
            <SoulCard key={soul.id} soul={soul} />
          ))}
        </div>
      )}
    </div>
  )
}
