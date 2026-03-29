export type SoulStatus = 'building' | 'processing' | 'ready' | 'archived'
export type VoiceCloneStatus = 'none' | 'pending' | 'processing' | 'ready' | 'failed'
export type Relationship =
  | 'parent'
  | 'child'
  | 'spouse'
  | 'sibling'
  | 'grandparent'
  | 'grandchild'
  | 'friend'
  | 'colleague'
  | 'other'

export type MemoryType =
  | 'audio'
  | 'text_message'
  | 'email'
  | 'letter'
  | 'photo'
  | 'video'
  | 'social_export'
  | 'document'

export type MemoryProcessingStatus = 'pending' | 'processing' | 'complete' | 'failed'

export type ConsentType = 'data_use' | 'voice_cloning' | 'ai_persona'

export interface Soul {
  id: string
  ownerUserId: string
  displayName: string
  relationship: Relationship
  birthDate: string | null
  deathDate: string | null
  bio: string | null
  avatarUrl: string | null
  coverPhotoUrl: string | null
  status: SoulStatus
  readinessScore: number
  voiceCloneStatus: VoiceCloneStatus
  consentVerifiedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface SoulReadiness {
  score: number
  hasVoice: boolean
  memoryCount: number
  textMemoryCount: number
  audioMemoryCount: number
  consentVerified: boolean
  isReady: boolean
}

export interface MemoryItem {
  id: string
  soulId: string
  type: MemoryType
  sourceLabel: string | null
  fileSizeBytes: number | null
  durationSeconds: number | null
  processingStatus: MemoryProcessingStatus
  createdAt: string
}

export interface ConsentRecord {
  id: string
  soulId: string
  userId: string
  consentType: ConsentType
  verifierName: string
  verifierRelationship: string | null
  consentedAt: string
}
