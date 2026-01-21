import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export function ModeSelector() {
  const [selectedMode, setSelectedMode] = useState<'school' | 'company' | null>(null)
  const navigate = useNavigate()

  const handleModeSelect = (mode: 'school' | 'company') => {
    setSelectedMode(mode)
    localStorage.setItem('appMode', mode)
    setTimeout(() => navigate('/attendance'), 300)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="max-w-5xl w-full">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12 space-y-3 sm:space-y-4">
          <div className="inline-block p-3 sm:p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl sm:rounded-3xl shadow-lg mb-3 sm:mb-4">
            <svg className="w-12 h-12 sm:w-16 sm:h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent px-4">
            Attendance System
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 font-medium px-4">Select your organization type to continue</p>
        </div>

        {/* Mode Cards */}
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-8 mb-6 sm:mb-8 px-2 sm:px-0">
          {/* School Card */}
          <div
            onClick={() => handleModeSelect('school')}
            className={`relative card-hover group overflow-hidden ${
              selectedMode === 'school' ? 'ring-4 ring-blue-500 border-blue-500 scale-[1.02]' : ''
            }`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full -mr-12 sm:-mr-16 -mt-12 sm:-mt-16 opacity-50 transition-transform duration-500"></div>
            
            <div className="relative text-center space-y-3 sm:space-y-4">
              <div className="icon-container bg-gradient-to-br from-blue-500 to-indigo-600 text-white mx-auto text-3xl sm:text-4xl w-16 h-16 sm:w-20 sm:h-20 shadow-lg">
                🏫
              </div>
              
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">School Mode</h2>
                <p className="text-sm sm:text-base text-gray-600 font-medium mb-4 sm:mb-6 px-2">
                  Comprehensive attendance management for educational institutions
                </p>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 sm:p-4 text-left space-y-2">
                <div className="flex items-center space-x-2 sm:space-x-3 text-gray-700 text-sm sm:text-base">
                  <span className="text-blue-600 text-lg sm:text-xl">✓</span>
                  <span className="font-medium">Class-based attendance tracking</span>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-3 text-gray-700 text-sm sm:text-base">
                  <span className="text-blue-600 text-lg sm:text-xl">✓</span>
                  <span className="font-medium">Subject and schedule management</span>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-3 text-gray-700 text-sm sm:text-base">
                  <span className="text-blue-600 text-lg sm:text-xl">✓</span>
                  <span className="font-medium">Student & teacher profiles</span>
                </div>
              </div>

              {selectedMode === 'school' && (
                <div className="absolute top-3 sm:top-4 right-3 sm:right-4">
                  <div className="bg-blue-500 text-white rounded-full p-1.5 sm:p-2">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Company Card */}
          <div
            onClick={() => handleModeSelect('company')}
            className={`relative card-hover group overflow-hidden ${
              selectedMode === 'company' ? 'ring-4 ring-blue-500 border-blue-500 scale-[1.02]' : ''
            }`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full -mr-12 sm:-mr-16 -mt-12 sm:-mt-16 opacity-50 transition-transform duration-500"></div>
            
            <div className="relative text-center space-y-3 sm:space-y-4">
              <div className="icon-container bg-gradient-to-br from-indigo-500 to-purple-600 text-white mx-auto text-3xl sm:text-4xl w-16 h-16 sm:w-20 sm:h-20 shadow-lg">
                🏢
              </div>
              
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Company Mode</h2>
                <p className="text-sm sm:text-base text-gray-600 font-medium mb-4 sm:mb-6 px-2">
                  Professional workforce attendance and time tracking
                </p>
              </div>

              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-3 sm:p-4 text-left space-y-2">
                <div className="flex items-center space-x-2 sm:space-x-3 text-gray-700 text-sm sm:text-base">
                  <span className="text-indigo-600 text-lg sm:text-xl">✓</span>
                  <span className="font-medium">Division-based organization</span>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-3 text-gray-700 text-sm sm:text-base">
                  <span className="text-indigo-600 text-lg sm:text-xl">✓</span>
                  <span className="font-medium">Clock in/out time tracking</span>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-3 text-gray-700 text-sm sm:text-base">
                  <span className="text-indigo-600 text-lg sm:text-xl">✓</span>
                  <span className="font-medium">Employee management system</span>
                </div>
              </div>

              {selectedMode === 'company' && (
                <div className="absolute top-3 sm:top-4 right-3 sm:right-4">
                  <div className="bg-indigo-500 text-white rounded-full p-1.5 sm:p-2">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Admin Login Link */}
        <div className="text-center px-2 sm:px-0">
          <button
            onClick={() => navigate('/login')}
            className="inline-flex items-center space-x-2 px-6 sm:px-8 py-3 bg-white text-gray-700 font-semibold rounded-xl shadow-md hover:shadow-lg border-2 border-gray-200 hover:border-blue-300 transition-all duration-200 active:scale-95 text-sm sm:text-base w-full sm:w-auto justify-center"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
            <span>Admin Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  )
}
