export type SubscriptionTier = 'free' | 'basic' | 'premium'

export interface User {
  id: string
  email: string
  fullName: string | null
  avatarUrl: string | null
  timezone: string | null
  subscriptionTier: SubscriptionTier
  isEmailVerified: boolean
  griefSupportOptedIn: boolean
  createdAt: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  fullName: string
}
