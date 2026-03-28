import { createBrowserRouter, Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import AppShell from '../components/layout/AppShell'
import LandingPage from '../pages/Landing/LandingPage'
import LoginPage from '../pages/Auth/LoginPage'
import RegisterPage from '../pages/Auth/RegisterPage'
import DashboardPage from '../pages/Dashboard/DashboardPage'
import SoulCreatePage from '../pages/SoulCreate/SoulCreatePage'
import ConversationPage from '../pages/Conversation/ConversationPage'
import WellbeingPage from '../pages/Wellbeing/WellbeingPage'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/app',
    element: <RequireAuth><AppShell /></RequireAuth>,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'souls/new', element: <SoulCreatePage /> },
      { path: 'souls/:soulId/conversation', element: <ConversationPage /> },
      { path: 'wellbeing', element: <WellbeingPage /> },
    ],
  },
])
