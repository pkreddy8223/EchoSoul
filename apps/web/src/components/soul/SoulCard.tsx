import { Link } from 'react-router-dom'
import type { Soul } from '@echosoul/shared-types'

const STATUS_COLORS = {
  building: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  ready: 'bg-green-100 text-green-700',
  archived: 'bg-warmGray-100 text-warmGray-500',
}

interface Props {
  soul: Soul
}

export default function SoulCard({ soul }: Props) {
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-full bg-soul-100 flex items-center justify-center text-soul-600 text-2xl font-light flex-shrink-0">
          {soul.avatarUrl ? (
            <img src={soul.avatarUrl} alt={soul.displayName} className="w-full h-full rounded-full object-cover" />
          ) : (
            soul.displayName.charAt(0)
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-warmGray-900 truncate">{soul.displayName}</h3>
          <p className="text-sm text-warmGray-400 capitalize">{soul.relationship}</p>
          <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[soul.status]}`}>
            {soul.status}
          </span>
        </div>
      </div>

      {/* Readiness bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-warmGray-400 mb-1">
          <span>Soul readiness</span>
          <span>{soul.readinessScore}%</span>
        </div>
        <div className="h-1.5 bg-warmGray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-soul-500 rounded-full transition-all duration-500"
            style={{ width: `${soul.readinessScore}%` }}
          />
        </div>
      </div>

      <div className="flex gap-2">
        {soul.status === 'ready' ? (
          <Link
            to={`/app/souls/${soul.id}/conversation`}
            className="btn-primary text-sm py-1.5 px-4 flex-1 text-center"
          >
            Begin conversation
          </Link>
        ) : (
          <button
            disabled
            className="btn-primary text-sm py-1.5 px-4 flex-1 opacity-50 cursor-not-allowed"
          >
            {soul.status === 'processing' ? 'Processing...' : 'Add memories to continue'}
          </button>
        )}
      </div>
    </div>
  )
}
