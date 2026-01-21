import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { getLocation, isWithinRadius } from '../../lib/gps'

interface User {
  id: string
  full_name: string
  id_number: string
  role: string
  mode: string
  class_name?: string
  division_name?: string
}

export function UserSelection() {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [currentTime, setCurrentTime] = useState(new Date())
  const [searchTerm, setSearchTerm] = useState('')
  const [appMode, setAppMode] = useState<'school' | 'company'>('school')

  useEffect(() => {
    const mode = localStorage.getItem('appMode') as 'school' | 'company' || 'school'
    setAppMode(mode)
    fetchUsers(mode)

    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const fetchUsers = async (mode: 'school' | 'company') => {
    try {
      let query = supabase
        .from('users')
        .select('*')
        .eq('mode', mode)
        .order('full_name')

      if (mode === 'school') {
        query = query.in('role', ['student', 'teacher'])
      } else {
        query = query.in('role', ['employee', 'hr'])
      }

      const { data, error } = await query

      if (error) throw error

      const usersWithDetails = await Promise.all(
        (data || []).map(async (user) => {
          let extraInfo = {}

          if (mode === 'school' && user.class_id) {
            const { data: classData } = await supabase
              .from('classes')
              .select('name')
              .eq('id', user.class_id)
              .single()
            extraInfo = { class_name: classData?.name }
          } else if (mode === 'company' && user.division_id) {
            const { data: divisionData } = await supabase
              .from('divisions')
              .select('name')
              .eq('id', user.division_id)
              .single()
            extraInfo = { division_name: divisionData?.name }
          }

          return { ...user, ...extraInfo }
        })
      )

      setUsers(usersWithDetails)
    } catch (error: unknown) {
      console.error('Error fetching users:', error instanceof Error ? error.message : 'Unknown error')
    }
  }

  const handleClockIn = async () => {
    if (!selectedUser) {
      setError('Please select a user first')
      return
    }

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
          user_id: selectedUser.id,
          date: today,
          clock_in: time,
          gps_lat: position.coords.latitude,
          gps_lng: position.coords.longitude,
          status: 'hadir'
        })

      if (attendanceError) throw attendanceError

      setSuccess(`${selectedUser.full_name} - Clock in successful!`)
      setTimeout(() => {
        setSelectedUser(null)
        setSuccess('')
      }, 3000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleClockOut = async () => {
    if (!selectedUser) {
      setError('Please select a user first')
      return
    }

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
        .eq('user_id', selectedUser.id)
        .eq('date', today)

      if (attendanceError) throw attendanceError

      setSuccess(`${selectedUser.full_name} - Clock out successful!`)
      setTimeout(() => {
        setSelectedUser(null)
        setSuccess('')
      }, 3000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user =>
    user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.id_number.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-3 sm:p-4 animate-fade-in">
      <div className="max-w-6xl mx-auto">
        {/* Header with Clock */}
        <div className="text-center mb-6 sm:mb-8 space-y-3 sm:space-y-4">
          <div className="inline-block p-3 sm:p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl sm:rounded-3xl shadow-lg">
            <svg className="w-10 h-10 sm:w-12 sm:h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent px-2">
            {appMode === 'school' ? 'School' : 'Company'} Attendance
          </h1>
          <div className="space-y-1 sm:space-y-2">
            <div className="clock-display text-blue-600">
              {currentTime.toLocaleTimeString()}
            </div>
            <div className="date-display text-gray-600 font-medium px-2">
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* User Selection Panel */}
          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Select User</h2>
              <span className="badge badge-info">{filteredUsers.length}</span>
            </div>

            {/* Search Box */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search by name or ID..."
                className="input-field pl-10 text-sm sm:text-base"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* User List */}
            <div className="max-h-[400px] sm:max-h-[500px] overflow-y-auto space-y-2 pr-1 hide-scrollbar">
              {filteredUsers.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <svg className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <p className="font-medium text-sm sm:text-base">No users found</p>
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => setSelectedUser(user)}
                    className={selectedUser?.id === user.id ? 'user-card-selected' : 'user-card-default'}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`icon-container text-base sm:text-lg ${
                        selectedUser?.id === user.id 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {user.role === 'student' || user.role === 'employee' ? '👤' : '👨‍🏫'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-900 truncate text-sm sm:text-base">{user.full_name}</div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-gray-500">
                          <span className="flex items-center space-x-1">
                            <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <span>{user.id_number}</span>
                          </span>
                          {appMode === 'school' && user.class_name && (
                            <span className="badge badge-info">{user.class_name}</span>
                          )}
                          {appMode === 'company' && user.division_name && (
                            <span className="badge badge-info">{user.division_name}</span>
                          )}
                        </div>
                      </div>
                      {selectedUser?.id === user.id && (
                        <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Action Panel */}
          <div className="space-y-4 sm:space-y-6">
            <div className="card space-y-4 sm:space-y-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Attendance Actions</h2>

              {selectedUser ? (
                <div className="p-4 sm:p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border-2 border-blue-200">
                  <div className="flex items-center space-x-3 sm:space-x-4">
                    <div className="icon-container bg-blue-500 text-white text-xl sm:text-2xl flex-shrink-0">
                      {selectedUser.role === 'student' || selectedUser.role === 'employee' ? '👤' : '👨‍🏫'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-blue-600 mb-1">SELECTED USER</div>
                      <div className="text-lg sm:text-xl font-bold text-gray-900 truncate">{selectedUser.full_name}</div>
                      <div className="text-xs sm:text-sm text-gray-600 truncate">ID: {selectedUser.id_number}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 sm:p-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300 text-center">
                  <svg className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <p className="text-gray-500 font-medium text-sm sm:text-base">No user selected</p>
                  <p className="text-xs sm:text-sm text-gray-400 mt-1">Select a user from the list to continue</p>
                </div>
              )}

              {error && (
                <div className="alert-error flex items-start space-x-2 sm:space-x-3">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="break-words flex-1">{error}</span>
                </div>
              )}

              {success && (
                <div className="alert-success flex items-start space-x-2 sm:space-x-3">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="break-words flex-1">{success}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <button
                  onClick={handleClockIn}
                  disabled={loading || !selectedUser}
                  className="btn-success flex flex-col sm:flex-row items-center justify-center space-y-1 sm:space-y-0 sm:space-x-2 text-sm sm:text-base py-4 sm:py-3"
                >
                  {loading ? (
                    <>
                      <div className="spinner w-5 h-5"></div>
                      <span className="text-xs sm:text-sm">Processing...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                      <span>Clock In</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleClockOut}
                  disabled={loading || !selectedUser}
                  className="btn-danger flex flex-col sm:flex-row items-center justify-center space-y-1 sm:space-y-0 sm:space-x-2 text-sm sm:text-base py-4 sm:py-3"
                >
                  {loading ? (
                    <>
                      <div className="spinner w-5 h-5"></div>
                      <span className="text-xs sm:text-sm">Processing...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      <span>Clock Out</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* GPS Info */}
            <div className="card bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
              <div className="flex items-start space-x-3 sm:space-x-4">
                <div className="icon-container bg-blue-500 text-white flex-shrink-0">
                  📍
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1 text-sm sm:text-base">GPS Verification Required</h3>
                  <p className="text-xs sm:text-sm text-gray-600">
                    Location will be verified automatically when clocking in or out. Make sure you are within the allowed radius.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-6 sm:mt-8 text-center">
          <button
            onClick={() => window.location.href = '/'}
            className="inline-flex items-center space-x-2 px-6 py-3 bg-white text-gray-700 font-semibold rounded-xl shadow-md hover:shadow-lg border-2 border-gray-200 hover:border-blue-300 transition-all duration-200 active:scale-95 text-sm sm:text-base w-full sm:w-auto justify-center"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Back to Mode Selection</span>
          </button>
        </div>
      </div>
    </div>
  )
}
