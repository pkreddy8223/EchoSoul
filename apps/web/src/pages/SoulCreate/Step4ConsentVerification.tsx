import { useState, FormEvent } from 'react'
import api from '../../services/api'
import type { Soul } from '@echosoul/shared-types'

interface Props {
  soul: Soul
  onComplete: () => void
}

export default function Step4ConsentVerification({ soul, onComplete }: Props) {
  const [verifierName, setVerifierName] = useState('')
  const [verifierRelationship, setVerifierRelationship] = useState('')
  const [hasAgreedDataUse, setHasAgreedDataUse] = useState(false)
  const [hasAgreedVoice, setHasAgreedVoice] = useState(false)
  const [hasAgreedPersona, setHasAgreedPersona] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const allChecked = hasAgreedDataUse && hasAgreedVoice && hasAgreedPersona

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!allChecked) return
    setIsLoading(true)
    setError('')

    try {
      const consentTypes = ['data_use', 'voice_cloning', 'ai_persona'] as const
      await Promise.all(
        consentTypes.map((consentType) =>
          api.post(`/souls/${soul.id}/consent`, {
            // Consent route handled in souls.routes.ts (to be added)
            consentType,
            verifierName,
            verifierRelationship,
            attestationText: `I, ${verifierName}, attest that I have the right to use the personal data, voice recordings, and materials of ${soul.displayName} for the purpose of creating an AI memorial.`,
          }),
        ),
      )
      onComplete()
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? 'Failed to save consent. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <p className="text-amber-800 text-sm leading-relaxed font-medium mb-1">Before you continue</p>
        <p className="text-amber-700 text-sm leading-relaxed">
          Creating an AI memorial of a person requires their data. Please confirm you have
          the right to use this person's voice recordings and personal communications.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-warmGray-700 mb-1">
            Your full name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="Your legal name"
            value={verifierName}
            onChange={(e) => setVerifierName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-warmGray-700 mb-1">
            Your relationship to {soul.displayName}
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g. Son, Daughter, Spouse, Close friend"
            value={verifierRelationship}
            onChange={(e) => setVerifierRelationship(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4 border-t border-warmGray-100 pt-4">
        <p className="text-sm font-medium text-warmGray-700">I confirm that:</p>

        {[
          {
            id: 'data_use',
            checked: hasAgreedDataUse,
            onChange: setHasAgreedDataUse,
            label: `I have the legal right to use the personal communications and materials I am uploading for ${soul.displayName}.`,
          },
          {
            id: 'voice',
            checked: hasAgreedVoice,
            onChange: setHasAgreedVoice,
            label: `I consent to ${soul.displayName}'s voice being cloned using the audio recordings I provide.`,
          },
          {
            id: 'persona',
            checked: hasAgreedPersona,
            onChange: setHasAgreedPersona,
            label: `I understand that EchoSoul creates an AI simulation — not a real person — and I will use this responsibly.`,
          },
        ].map(({ id, checked, onChange, label }) => (
          <label key={id} className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => onChange(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-warmGray-300 text-soul-600 focus:ring-soul-500"
            />
            <span className="text-sm text-warmGray-600 leading-relaxed">{label}</span>
          </label>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!allChecked || !verifierName || isLoading}
        className="btn-primary w-full py-3"
      >
        {isLoading ? 'Saving...' : 'Complete setup →'}
      </button>
    </form>
  )
}
