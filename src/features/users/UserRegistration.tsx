import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { registerFaceScan, registerFingerprint } from '../../lib/biometric'

export function UserRegistration() {
  const [formData, setFormData] = useState({
    full_name: '',
    id_number: '',
    email: '',
    role: 'student' as 'student' | 'teacher' | 'admin' | 'employee' | 'hr',
    mode: 'school' as 'school' | 'company',
    class_id: '',
    division_id: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [biometricStep, setBiometricStep] = useState<'none' | 'face' | 'fingerprint' | 'complete'>('none')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data: userData, error: userError } = await supabase.auth.signUp({
        email: formData.email,
        password: 'tempPassword123!',
        options: {
          data: {
            full_name: formData.full_name,
            id_number: formData.id_number,
            role: formData.role,
            mode: formData.mode
          }
        }
      })

      if (userError) throw userError

      if (userData.user) {
        const { error: profileError } = await supabase
          .from('users')
          .insert({
            id: userData.user.id,
            full_name: formData.full_name,
            id_number: formData.id_number,
            role: formData.role,
            mode: formData.mode,
            email: formData.email,
            class_id: formData.class_id || null,
            division_id: formData.division_id || null
          })

        if (profileError) throw profileError

        setBiometricStep('face')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleFaceRegistration = async () => {
    try {
      const video = document.getElementById('faceVideo') as HTMLVideoElement
      if (video) {
        await registerFaceScan(video)
        setBiometricStep('fingerprint')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const handleFingerprintRegistration = async () => {
    try {
      await registerFingerprint()
      setBiometricStep('complete')
      setSuccess(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4 animate-fade-in">
        <div className="text-center max-w-md px-4">
          <div className="inline-block p-5 sm:p-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full shadow-xl mb-6 animate-pulse-slow">
            <svg className="w-12 h-12 sm:w-16 sm:h-16 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">Registration Complete!</h2>
          <p className="text-base sm:text-lg text-gray-600 mb-8">User has been successfully registered with biometric authentication.</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary w-full sm:w-auto"
          >
            Register Another User
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4 sm:py-12 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-block p-3 sm:p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl sm:rounded-3xl shadow-lg mb-3 sm:mb-4">
            <svg className="w-10 h-10 sm:w-12 sm:h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            User Registration
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            {biometricStep === 'none' && 'Complete the form to create a new user'}
            {biometricStep === 'face' && 'Step 2: Register facial recognition'}
            {biometricStep === 'fingerprint' && 'Step 3: Register fingerprint'}
          </p>
        </div>

        {/* Progress Steps */}
        <div className="card mb-6 sm:mb-8">
          <div className="flex items-center justify-between">
            <div className={`flex items-center space-x-1 sm:space-x-2 ${biometricStep === 'none' ? 'text-blue-600' : 'text-green-600'}`}>
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-sm sm:text-base ${biometricStep === 'none' ? 'bg-blue-100' : 'bg-green-100'}`}>
                {biometricStep === 'none' ? '1' : '✓'}
              </div>
              <span className="font-semibold text-xs sm:text-sm">Details</span>
            </div>
            <div className="flex-1 h-1 mx-2 sm:mx-4 bg-gray-200 rounded">
              <div className={`h-full rounded transition-all duration-500 ${biometricStep !== 'none' ? 'bg-green-500 w-full' : 'bg-blue-500 w-0'}`}></div>
            </div>
            <div className={`flex items-center space-x-1 sm:space-x-2 ${biometricStep === 'face' ? 'text-blue-600' : biometricStep === 'fingerprint' || biometricStep === 'complete' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-sm sm:text-base ${
                biometricStep === 'face' ? 'bg-blue-100' : 
                biometricStep === 'fingerprint' || biometricStep === 'complete' ? 'bg-green-100' : 
                'bg-gray-100'
              }`}>
                {biometricStep === 'fingerprint' || biometricStep === 'complete' ? '✓' : '2'}
              </div>
              <span className="font-semibold text-xs sm:text-sm hidden sm:inline">Face</span>
            </div>
            <div className="flex-1 h-1 mx-2 sm:mx-4 bg-gray-200 rounded">
              <div className={`h-full rounded transition-all duration-500 ${biometricStep === 'fingerprint' || biometricStep === 'complete' ? 'bg-green-500 w-full' : 'bg-blue-500 w-0'}`}></div>
            </div>
            <div className={`flex items-center space-x-1 sm:space-x-2 ${biometricStep === 'fingerprint' ? 'text-blue-600' : biometricStep === 'complete' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-sm sm:text-base ${
                biometricStep === 'fingerprint' ? 'bg-blue-100' : 
                biometricStep === 'complete' ? 'bg-green-100' : 
                'bg-gray-100'
              }`}>
                {biometricStep === 'complete' ? '✓' : '3'}
              </div>
              <span className="font-semibold text-xs sm:text-sm hidden sm:inline">Print</span>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="card">
          {biometricStep === 'none' && (
            <form className="space-y-4 sm:space-y-6" onSubmit={handleSubmit}>
              {error && (
                <div className="alert-error flex items-start space-x-2 sm:space-x-3">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="break-words flex-1">{error}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="sm:col-span-2 md:col-span-1">
                  <label className="input-label">Full Name</label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    placeholder="John Doe"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                </div>

                <div className="sm:col-span-2 md:col-span-1">
                  <label className="input-label">ID Number</label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    placeholder="12345"
                    value={formData.id_number}
                    onChange={(e) => setFormData({ ...formData, id_number: e.target.value })}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="input-label">Email Address</label>
                  <input
                    type="email"
                    required
                    className="input-field"
                    placeholder="user@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="sm:col-span-2 md:col-span-1">
                  <label className="input-label">Organization Type</label>
                  <select
                    className="input-field"
                    value={formData.mode}
                    onChange={(e) => setFormData({ ...formData, mode: e.target.value as 'school' | 'company' })}
                  >
                    <option value="school">🏫 School</option>
                    <option value="company">🏢 Company</option>
                  </select>
                </div>

                <div className="sm:col-span-2 md:col-span-1">
                  <label className="input-label">Role</label>
                  <select
                    className="input-field"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'student' | 'teacher' | 'admin' | 'employee' | 'hr' })}
                  >
                    {formData.mode === 'school' ? (
                      <>
                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                        <option value="admin">Admin</option>
                      </>
                    ) : (
                      <>
                        <option value="employee">Employee</option>
                        <option value="hr">HR</option>
                        <option value="admin">Admin</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center space-x-2 text-base sm:text-lg"
              >
                {loading ? (
                  <>
                    <div className="spinner w-5 h-5"></div>
                    <span>Creating User...</span>
                  </>
                ) : (
                  <>
                    <span>Continue to Biometric Setup</span>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </>
                )}
              </button>
            </form>
          )}

          {biometricStep === 'face' && (
            <div className="text-center space-y-4 sm:space-y-6">
              <div className="p-4 sm:p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl">
                <div className="text-5xl sm:text-6xl mb-4">📸</div>
                <h3 className="text-lg sm:text-xl font-bold mb-2">Face Recognition Setup</h3>
                <p className="text-sm sm:text-base text-gray-600">Position your face in the camera frame</p>
              </div>
              <video id="faceVideo" autoPlay className="w-full rounded-2xl shadow-lg border-4 border-white" />
              {error && (
                <div className="alert-error">{error}</div>
              )}
              <button
                onClick={handleFaceRegistration}
                className="btn-primary w-full"
              >
                📷 Capture Face Data
              </button>
            </div>
          )}

          {biometricStep === 'fingerprint' && (
            <div className="text-center space-y-4 sm:space-y-6">
              <div className="p-6 sm:p-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl">
                <div className="text-6xl sm:text-8xl mb-6">👆</div>
                <h3 className="text-lg sm:text-xl font-bold mb-2">Fingerprint Registration</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4">Place your finger on the biometric scanner</p>
                <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                  <span>Scanner Ready</span>
                </div>
              </div>
              {error && (
                <div className="alert-error">{error}</div>
              )}
              <button
                onClick={handleFingerprintRegistration}
                className="btn-primary w-full"
              >
                ✓ Complete Registration
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
