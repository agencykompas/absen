import { Navigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/useAuth'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: string[]
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4">
        <div className="text-center space-y-4 sm:space-y-6 max-w-sm">
          <div className="inline-block p-5 sm:p-6 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full shadow-xl animate-pulse">
            <svg className="w-12 h-12 sm:w-16 sm:h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div className="space-y-3">
            <div className="spinner w-10 h-10 sm:w-12 sm:h-12 mx-auto"></div>
            <p className="text-lg sm:text-xl font-semibold text-gray-700">Authenticating...</p>
            <p className="text-sm sm:text-base text-gray-500">Please wait while we verify your credentials</p>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole) {
    // TODO: Check user role from database
    // For now, allow all authenticated users
  }

  return <>{children}</>
}
