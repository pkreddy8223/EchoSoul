import type { Soul } from '@echosoul/shared-types'

interface Props {
  soul: Soul
  onComplete: () => void
  onSkip: () => void
}

export default function Step2VoiceUpload({ soul: _soul, onComplete, onSkip }: Props) {
  return (
    <div className="card space-y-6">
      <div className="bg-soul-50 border border-soul-200 rounded-lg p-4">
        <h3 className="text-soul-800 font-medium text-sm mb-2">Why voice recordings matter</h3>
        <p className="text-soul-700 text-sm leading-relaxed">
          Voice recordings allow EchoSoul to clone their voice, so conversations feel more
          natural and personal. The more clean audio you provide (5+ minutes recommended),
          the better the result.
        </p>
      </div>

      <div className="border-2 border-dashed border-warmGray-200 rounded-xl p-12 text-center">
        <div className="text-4xl mb-4">🎙</div>
        <p className="text-warmGray-600 font-medium mb-2">Upload voice recordings</p>
        <p className="text-warmGray-400 text-sm mb-6">
          Voicemails, home videos with audio, recorded calls — any audio files (MP3, M4A, WAV, MP4)
        </p>
        <button className="btn-primary">Browse files</button>
        <p className="text-xs text-warmGray-400 mt-4">
          Audio quality matters more than duration. Background noise reduces accuracy.
        </p>
      </div>

      <div className="flex gap-3">
        <button onClick={onSkip} className="btn-secondary flex-1">
          Skip for now
        </button>
        <button onClick={onComplete} className="btn-primary flex-1">
          Continue →
        </button>
      </div>

      <p className="text-xs text-warmGray-400 text-center">
        Voice cloning can be done later. You can still have text conversations without it.
      </p>
    </div>
  )
}
