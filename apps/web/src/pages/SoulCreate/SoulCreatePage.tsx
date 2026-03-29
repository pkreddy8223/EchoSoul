import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Step1BasicInfo from './Step1BasicInfo'
import Step2VoiceUpload from './Step2VoiceUpload'
import Step3MemoriesUpload from './Step3MemoriesUpload'
import Step4ConsentVerification from './Step4ConsentVerification'
import { useSoulStore } from '../../store/soulStore'
import type { Soul } from '@echosoul/shared-types'

const STEPS = [
  { label: 'Basic info', title: 'Tell us about them' },
  { label: 'Voice', title: 'Upload voice recordings' },
  { label: 'Memories', title: 'Share their memories' },
  { label: 'Consent', title: 'Verify consent' },
]

export default function SoulCreatePage() {
  const [step, setStep] = useState(0)
  const [createdSoul, setCreatedSoul] = useState<Soul | null>(null)
  const navigate = useNavigate()
  const { createSoul } = useSoulStore()

  const handleStep1Complete = async (data: Parameters<typeof createSoul>[0]) => {
    const soul = await createSoul(data)
    setCreatedSoul(soul)
    setStep(1)
  }

  const handleConsentComplete = () => {
    navigate('/app')
  }

  return (
    <div className="p-8 max-w-2xl">
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                i < step
                  ? 'bg-soul-600 text-white'
                  : i === step
                  ? 'bg-soul-100 text-soul-700 border-2 border-soul-500'
                  : 'bg-warmGray-100 text-warmGray-400'
              }`}
            >
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-sm ${i === step ? 'text-warmGray-800 font-medium' : 'text-warmGray-400'}`}>
              {s.label}
            </span>
            {i < STEPS.length - 1 && <div className="w-8 h-px bg-warmGray-200 mx-1" />}
          </div>
        ))}
      </div>

      <h2 className="text-2xl font-light text-warmGray-800 mb-6">{STEPS[step].title}</h2>

      {step === 0 && <Step1BasicInfo onComplete={handleStep1Complete} />}
      {step === 1 && createdSoul && (
        <Step2VoiceUpload soul={createdSoul} onComplete={() => setStep(2)} onSkip={() => setStep(2)} />
      )}
      {step === 2 && createdSoul && (
        <Step3MemoriesUpload soul={createdSoul} onComplete={() => setStep(3)} />
      )}
      {step === 3 && createdSoul && (
        <Step4ConsentVerification soul={createdSoul} onComplete={handleConsentComplete} />
      )}
    </div>
  )
}
