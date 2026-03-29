import type { Soul } from '@echosoul/shared-types'

interface Props {
  soul: Soul
  onComplete: () => void
}

const MEMORY_TYPES = [
  { icon: '💬', type: 'text_message', label: 'Text messages', desc: 'WhatsApp, iMessage exports' },
  { icon: '📧', type: 'email', label: 'Emails', desc: 'Email exports or saved messages' },
  { icon: '📝', type: 'letter', label: 'Letters / notes', desc: 'Handwritten or typed letters' },
  { icon: '📷', type: 'photo', label: 'Photos', desc: 'Photos with captions or memories' },
  { icon: '📄', type: 'document', label: 'Documents', desc: 'Diaries, essays, writings' },
]

export default function Step3MemoriesUpload({ soul: _soul, onComplete }: Props) {
  return (
    <div className="card space-y-6">
      <p className="text-warmGray-600 leading-relaxed">
        The more memories you share, the richer and more authentic the soul becomes.
        You can always add more later.
      </p>

      <div className="grid grid-cols-1 gap-3">
        {MEMORY_TYPES.map(({ icon, type, label, desc }) => (
          <div
            key={type}
            className="flex items-center gap-4 p-4 border border-warmGray-200 rounded-xl hover:border-soul-300 hover:bg-soul-50 transition-colors cursor-pointer"
          >
            <span className="text-2xl">{icon}</span>
            <div className="flex-1">
              <p className="font-medium text-warmGray-800">{label}</p>
              <p className="text-sm text-warmGray-400">{desc}</p>
            </div>
            <button className="text-soul-600 text-sm font-medium hover:text-soul-700">
              Upload
            </button>
          </div>
        ))}
      </div>

      <div className="bg-warmGray-50 border border-warmGray-200 rounded-lg p-4">
        <p className="text-xs text-warmGray-500 leading-relaxed">
          <strong>Privacy:</strong> All files are encrypted at rest and only used to build
          this soul's AI persona. You can delete any memory at any time.
        </p>
      </div>

      <button onClick={onComplete} className="btn-primary w-full py-3">
        Continue →
      </button>
    </div>
  )
}
