import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { getLocation, isWithinRadius } from '../../lib/gps'
import { useAuth } from '../auth/useAuth'

export function AttendanceClock() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [currentTime, setCurrentTime] = useState(new Date())
  const { user } = useAuth()

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleClockIn = async () => {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const position = await getLocation()
      const targetLat = -6.2088
      const targetLng = 106.8456
      const radius = 100

      if (!isWithinRadius(position.coords.latitude, position.coords.longitude, targetLat, targetLng, radius)) {
        throw new Error('You are not within the allowed radius for attendance')
      }

      const today = new Date().toISOString().slice(0, 10)
      const time = new Date().toLocaleTimeString()

      const { error: attendanceError } = await supabase
        .from('attendance')
        .insert({
          user_id: user!.id,
          date: today,
          clock_in: time,
          gps_lat: position.coords.latitude,
          gps_lng: position.coords.longitude,
          status: 'hadir'
        })

      if (attendanceError) throw attendanceError

      setSuccess('Clock in successful!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleClockOut = async () => {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const position = await getLocation()
      const targetLat = -6.2088
      const targetLng = 106.8456
      const radius = 100

      if (!isWithinRadius(position.coords.latitude, position.coords.longitude, targetLat, targetLng, radius)) {
        throw new Error('You are not within the allowed radius for attendance')
      }

      const today = new Date().toISOString().slice(0, 10)
      const time = new Date().toLocaleTimeString()

      const { error: attendanceError } = await supabase
        .from('attendance')
        .update({
          clock_out: time,
          gps_lat: position.coords.latitude,
          gps_lng: position.coords.longitude
        })
        .eq('user_id', user!.id)
        .eq('date', today)

      if (attendanceError) throw attendanceError

      setSuccess('Clock out successful!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex flex-col items-center justify-center p-4 animate-fade-in">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8 space-y-3 sm:space-y-4">
          <div className="inline-block p-3 sm:p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl sm:rounded-3xl shadow-lg">
            <svg className="w-12 h-12 sm:w-16 sm:h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Attendance System
          </h1>
        </div>

        {/* Clock Display */}
        <div className="card mb-6 sm:mb-8 text-center bg-gradient-to-br from-white to-blue-50">
          <div className="space-y-2 sm:space-y-3">
            <div className="clock-display bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              {currentTime.toLocaleTimeString()}
            </div>
            <div className="date-display text-gray-600 font-medium">
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </div>

        {/* User Info Card */}
        <div className="card mb-4 sm:mb-6">
          <div className="flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
            <div className="icon-container bg-blue-500 text-white text-xl sm:text-2xl flex-shrink-0">
              👤
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs sm:text-sm font-semibold text-blue-600 mb-1">WELCOME</div>
              <div className="text-xl sm:text-2xl font-bold text-gray-900 truncate">
                {user?.user_metadata?.full_name || 'User'}
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="alert-error flex items-start space-x-2 sm:space-x-3 mb-4 sm:mb-6">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm sm:text-base">Error</p>
              <p className="text-xs sm:text-sm break-words">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="alert-success flex items-start space-x-2 sm:space-x-3 mb-4 sm:mb-6">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm sm:text-base">Success</p>
              <p className="text-xs sm:text-sm break-words">{success}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="card space-y-3 sm:space-y-4">
          <button
            onClick={handleClockIn}
            disabled={loading}
            className="btn-success w-full text-lg sm:text-xl py-5 sm:py-6 flex items-center justify-center space-x-2 sm:space-x-3"
          >
            {loading ? (
              <>
                <div className="spinner w-5 h-5 sm:w-6 sm:h-6"></div>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                <span>Clock In</span>
              </>
            )}
          </button>

          <button
            onClick={handleClockOut}
            disabled={loading}
            className="btn-danger w-full text-lg sm:text-xl py-5 sm:py-6 flex items-center justify-center space-x-2 sm:space-x-3"
          >
            {loading ? (
              <>
                <div className="spinner w-5 h-5 sm:w-6 sm:h-6"></div>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Clock Out</span>
              </>
            )}
          </button>
        </div>

        {/* GPS Info */}
        <div className="mt-4 sm:mt-6 card bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
          <div className="flex items-start space-x-3 sm:space-x-4">
            <div className="icon-container bg-blue-500 text-white flex-shrink-0">
              📍
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1 text-sm sm:text-base">GPS Verification</h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Your location will be verified automatically to ensure you are within the allowed radius for attendance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
