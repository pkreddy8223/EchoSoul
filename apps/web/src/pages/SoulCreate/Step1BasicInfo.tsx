import { useState, FormEvent } from 'react'

const RELATIONSHIPS = [
  { value: 'parent', label: 'Parent' },
  { value: 'child', label: 'Child' },
  { value: 'spouse', label: 'Spouse / Partner' },
  { value: 'sibling', label: 'Sibling' },
  { value: 'grandparent', label: 'Grandparent' },
  { value: 'grandchild', label: 'Grandchild' },
  { value: 'friend', label: 'Friend' },
  { value: 'colleague', label: 'Colleague' },
  { value: 'other', label: 'Other' },
]

interface Props {
  onComplete: (data: {
    displayName: string
    relationship: string
    birthDate?: string
    deathDate?: string
    bio?: string
  }) => Promise<void>
}

export default function Step1BasicInfo({ onComplete }: Props) {
  const [displayName, setDisplayName] = useState('')
  const [relationship, setRelationship] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [deathDate, setDeathDate] = useState('')
  const [bio, setBio] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      await onComplete({
        displayName,
        relationship,
        birthDate: birthDate || undefined,
        deathDate: deathDate || undefined,
        bio: bio || undefined,
      })
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? 'Something went wrong.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-5">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-warmGray-700 mb-1">
          Their name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          className="input-field"
          placeholder="e.g. Dad, Grandma Rose, Michael"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
        />
        <p className="text-xs text-warmGray-400 mt-1">How you'd call them, not necessarily their full legal name.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-warmGray-700 mb-1">
          Relationship <span className="text-red-400">*</span>
        </label>
        <select
          className="input-field"
          value={relationship}
          onChange={(e) => setRelationship(e.target.value)}
          required
        >
          <option value="">Select relationship</option>
          {RELATIONSHIPS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-warmGray-700 mb-1">Date of birth</label>
          <input
            type="date"
            className="input-field"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-warmGray-700 mb-1">Date of passing</label>
          <input
            type="date"
            className="input-field"
            value={deathDate}
            onChange={(e) => setDeathDate(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-warmGray-700 mb-1">
          A few words about them
        </label>
        <textarea
          className="input-field"
          rows={4}
          placeholder="Describe who they were — their personality, what made them laugh, what they cared about..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={2000}
        />
        <p className="text-xs text-warmGray-400 mt-1">{bio.length}/2000 characters</p>
      </div>

      <button type="submit" disabled={isLoading || !displayName || !relationship} className="btn-primary w-full py-3">
        {isLoading ? 'Creating...' : 'Continue →'}
      </button>
    </form>
  )
}
