import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { exportToExcel, formatAttendanceData } from '../../lib/exportExcel'

interface AttendanceRecord {
  id: string
  user_id: string
  full_name: string
  id_number: string
  date: string
  clock_in: string | null
  clock_out: string | null
  status: string | null
  gps_lat: number | null
  gps_lng: number | null
}

export function AttendanceDashboard() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    class: '',
    status: ''
  })

  const fetchAttendance = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('attendance')
        .select(`
          *,
          users!inner(full_name, id_number)
        `)

      if (filters.dateFrom) {
        query = query.gte('date', filters.dateFrom)
      }
      if (filters.dateTo) {
        query = query.lte('date', filters.dateTo)
      }
      if (filters.status) {
        query = query.eq('status', filters.status)
      }

      const { data, error } = await query.order('date', { ascending: false })

      if (error) throw error

      const formattedData = data?.map(record => ({
        ...record,
        full_name: record.users.full_name,
        id_number: record.users.id_number
      })) || []

      setAttendance(formattedData)
    } catch (error: unknown) {
      console.error('Error fetching attendance:', error instanceof Error ? error.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchAttendance()
  }, [fetchAttendance])

  const handleExport = () => {
    const excelData = formatAttendanceData(attendance)
    const fileName = `attendance_report_${new Date().toISOString().slice(0, 10)}`
    exportToExcel(excelData, fileName)
  }

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'hadir':
        return <span className="badge-success">Present</span>
      case 'izin':
        return <span className="badge-info">Permitted</span>
      case 'sakit':
        return <span className="badge-warning">Sick</span>
      case 'alfa':
        return <span className="badge-danger">Absent</span>
      default:
        return <span className="badge bg-gray-100 text-gray-800">-</span>
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-3 sm:p-4 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center space-x-3 sm:space-x-4 mb-3 sm:mb-4">
            <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl sm:rounded-2xl shadow-lg">
              <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent truncate">
                Attendance Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1 font-medium">Manage and monitor attendance records</p>
            </div>
          </div>
        </div>

        {/* Filters Card */}
        <div className="card mb-4 sm:mb-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Filters</h2>
            <span className="badge badge-info">{attendance.length}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <label className="input-label">From Date</label>
              <input
                type="date"
                className="input-field"
                value={filters.dateFrom}
                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              />
            </div>
            <div>
              <label className="input-label">To Date</label>
              <input
                type="date"
                className="input-field"
                value={filters.dateTo}
                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              />
            </div>
            <div>
              <label className="input-label">Status</label>
              <select
                className="input-field"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <option value="">All Statuses</option>
                <option value="hadir">Present</option>
                <option value="izin">Permitted</option>
                <option value="sakit">Sick</option>
                <option value="alfa">Absent</option>
              </select>
            </div>
            <div className="flex items-end sm:col-span-2 lg:col-span-1">
              <button
                onClick={handleExport}
                className="btn-primary w-full flex items-center justify-center space-x-2 text-sm sm:text-base"
                disabled={loading || attendance.length === 0}
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>

        {/* Attendance Table Card */}
        <div className="card">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Attendance Records</h2>
          </div>

          {loading ? (
            <div className="text-center py-12 sm:py-16">
              <div className="spinner w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4"></div>
              <p className="text-gray-500 font-medium text-sm sm:text-base">Loading attendance data...</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="min-w-full">
                <thead className="table-header">
                  <tr>
                    <th className="table-cell text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap">
                      Name
                    </th>
                    <th className="table-cell text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap hidden sm:table-cell">
                      ID Number
                    </th>
                    <th className="table-cell text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap">
                      Date
                    </th>
                    <th className="table-cell text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap">
                      Clock In
                    </th>
                    <th className="table-cell text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap hidden md:table-cell">
                      Clock Out
                    </th>
                    <th className="table-cell text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap">
                      Status
                    </th>
                    <th className="table-cell text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap hidden lg:table-cell">
                      Location
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {attendance.map((record) => (
                    <tr key={record.id} className="table-row">
                      <td className="table-cell font-semibold text-gray-900 max-w-[150px] sm:max-w-none">
                        <div className="truncate">{record.full_name}</div>
                        <div className="sm:hidden text-xs text-gray-500 truncate">{record.id_number}</div>
                      </td>
                      <td className="table-cell text-gray-600 hidden sm:table-cell">
                        {record.id_number}
                      </td>
                      <td className="table-cell text-gray-600 whitespace-nowrap">
                        <div className="hidden sm:block">
                          {new Date(record.date).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </div>
                        <div className="sm:hidden text-xs">
                          {new Date(record.date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </div>
                      </td>
                      <td className="table-cell">
                        {record.clock_in ? (
                          <span className="inline-flex items-center space-x-1 text-green-700 text-xs sm:text-sm">
                            <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">{record.clock_in}</span>
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs sm:text-sm">-</span>
                        )}
                        {/* Show clock out on mobile under clock in */}
                        {record.clock_out && (
                          <div className="md:hidden mt-1">
                            <span className="inline-flex items-center space-x-1 text-red-700 text-xs">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span className="font-medium">{record.clock_out}</span>
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="table-cell hidden md:table-cell">
                        {record.clock_out ? (
                          <span className="inline-flex items-center space-x-1 text-red-700">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">{record.clock_out}</span>
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="table-cell">
                        {getStatusBadge(record.status)}
                      </td>
                      <td className="table-cell hidden lg:table-cell">
                        {record.gps_lat && record.gps_lng ? (
                          <button
                            onClick={() => window.open(`https://www.google.com/maps?q=${record.gps_lat},${record.gps_lng}`, '_blank')}
                            className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800 font-medium"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>View</span>
                          </button>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {attendance.length === 0 && (
                <div className="text-center py-12 sm:py-16 bg-gray-50">
                  <svg className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-lg sm:text-xl font-semibold text-gray-500 mb-2">No attendance records found</p>
                  <p className="text-sm sm:text-base text-gray-400">Try adjusting your filters or check back later</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
