import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './features/auth/AuthProvider'
import { ProtectedRoute } from './app/guards/ProtectedRoute'
import { LoginForm } from './features/auth/LoginForm'
import { AttendanceDashboard } from './features/attendance/AttendanceDashboard'
import { UserRegistration } from './features/users/UserRegistration'
import { KioskPage } from './features/kiosk/KioskPage'
import './styles/globals.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Kiosk Route */}
          <Route path="/" element={<KioskPage />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<LoginForm />} />
          <Route path="/login" element={<Navigate to="/admin" replace />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AttendanceDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/register-user"
            element={
              <ProtectedRoute>
                <UserRegistration />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
