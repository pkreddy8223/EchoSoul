import { useEffect, useState } from 'react'
import api from '../../services/api'

interface Resource {
  id: string
  title: string
  url: string | null
  description: string | null
  type: string
  countryCode: string | null
}

interface WellbeingStatus {
  todayMinutes: number
  todayConversations: number
  dailyLimitMinutes: number
  remainingMinutes: number
}

export default function WellbeingPage() {
  const [status, setStatus] = useState<WellbeingStatus | null>(null)
  const [resources, setResources] = useState<Resource[]>([])

  useEffect(() => {
    api.get('/wellbeing/status').then((r) => setStatus(r.data))
    api.get('/wellbeing/resources').then((r) => setResources(r.data.resources))
  }, [])

  return (
    <div className="p-8 max-w-3xl">
      <h2 className="text-2xl font-light text-warmGray-800 mb-2">Your wellbeing</h2>
      <p className="text-warmGray-500 mb-8">
        Grief is a journey, not a destination. EchoSoul supports healthy engagement.
      </p>

      {/* Session stats */}
      {status && (
        <div className="card mb-8">
          <h3 className="font-medium text-warmGray-700 mb-4">Today's activity</h3>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-2xl font-light text-soul-600">{status.todayMinutes}</p>
              <p className="text-sm text-warmGray-400">minutes today</p>
            </div>
            <div>
              <p className="text-2xl font-light text-soul-600">{status.todayConversations}</p>
              <p className="text-sm text-warmGray-400">conversations</p>
            </div>
            <div>
              <p className="text-2xl font-light text-soul-600">{status.remainingMinutes}</p>
              <p className="text-sm text-warmGray-400">minutes remaining</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-warmGray-400 mb-1">
              <span>Daily limit ({status.dailyLimitMinutes} min)</span>
              <span>{Math.round((status.todayMinutes / status.dailyLimitMinutes) * 100)}% used</span>
            </div>
            <div className="h-2 bg-warmGray-100 rounded-full">
              <div
                className="h-full bg-soul-500 rounded-full transition-all"
                style={{ width: `${Math.min(100, (status.todayMinutes / status.dailyLimitMinutes) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Reminder */}
      <div className="bg-soul-50 border border-soul-200 rounded-xl p-6 mb-8">
        <p className="text-soul-800 leading-relaxed">
          <strong>A gentle reminder:</strong> EchoSoul is a complement to grief processing,
          not a replacement for human connection or professional support. If you're finding
          that conversations are intensifying your grief rather than providing comfort,
          please consider speaking with a grief counselor.
        </p>
      </div>

      {/* Resources */}
      {resources.length > 0 && (
        <div>
          <h3 className="font-medium text-warmGray-700 mb-4">Grief support resources</h3>
          <div className="space-y-3">
            {resources.map((r) => (
              <div key={r.id} className="card py-4 px-5 flex items-center gap-4">
                <span className="text-2xl">
                  {r.type === 'hotline' ? '📞' : r.type === 'article' ? '📖' : r.type === 'organization' ? '🏠' : '📱'}
                </span>
                <div className="flex-1">
                  <p className="font-medium text-warmGray-800">{r.title}</p>
                  {r.description && <p className="text-sm text-warmGray-400">{r.description}</p>}
                </div>
                {r.url && (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-soul-600 text-sm font-medium hover:text-soul-700"
                  >
                    Visit →
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Crisis line */}
      <div className="mt-8 bg-red-50 border border-red-200 rounded-xl p-6">
        <p className="text-red-800 font-medium mb-1">If you're in crisis</p>
        <p className="text-red-700 text-sm leading-relaxed">
          If you are having thoughts of harming yourself, please reach out immediately.
          <strong> Crisis Text Line: Text HOME to 741741</strong> or call{' '}
          <strong>988 Suicide & Crisis Lifeline (call or text 988)</strong>.
        </p>
      </div>
    </div>
  )
}
