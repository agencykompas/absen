import { useState, useEffect, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { getLocation, isWithinRadius } from '../../lib/gps'
import { registerFaceScan, verifyBiometric } from '../../lib/biometric'

interface User {
    id: string
    full_name: string
    id_number: string
    role: string
    organization_id: string
}

interface Organization {
    id: string
    name: string
    type: string
}

export function KioskPage() {
    const [organizations, setOrganizations] = useState<Organization[]>([])
    const [selectedOrgId, setSelectedOrgId] = useState<string>('')
    const [users, setUsers] = useState<User[]>([])
    const [filteredUsers, setFilteredUsers] = useState<User[]>([])
    const [selectedUser, setSelectedUser] = useState<User | null>(null)

    const [mode, setMode] = useState<'idle' | 'scanning' | 'processing' | 'success' | 'error'>('idle')
    const [scanType, setScanType] = useState<'in' | 'out'>('in')
    const [message, setMessage] = useState('')
    const [currentTime, setCurrentTime] = useState(new Date())
    const [searchTerm, setSearchTerm] = useState('')

    const videoRef = useRef<HTMLVideoElement>(null)

    // Clock
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    // Fetch Organizations
    useEffect(() => {
        const fetchOrgs = async () => {
            const { data } = await supabase.from('organizations').select('*').order('name')
            if (data) setOrganizations(data)
        }
        fetchOrgs()
    }, [])

    // Fetch Users when Org changes
    useEffect(() => {
        if (!selectedOrgId) {
            setUsers([])
            setFilteredUsers([])
            return
        }

        const fetchUsers = async () => {
            const { data } = await supabase
                .from('users')
                .select('*')
                .eq('organization_id', selectedOrgId)
                .order('full_name')

            if (data) {
                setUsers(data)
                setFilteredUsers(data)
            }
        }
        fetchUsers()
    }, [selectedOrgId])

    // Filter Users
    useEffect(() => {
        setFilteredUsers(
            users.filter(user =>
                user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.id_number.includes(searchTerm)
            )
        )
    }, [searchTerm, users])

    // Camera Logic
    useEffect(() => {
        let stream: MediaStream | null = null

        if (mode === 'scanning') {
            navigator.mediaDevices.getUserMedia({ video: true })
                .then(s => {
                    stream = s
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream
                    }
                })
                .catch(err => {
                    setMessage('Camera access denied: ' + err.message)
                    setMode('error')
                })
        }

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop())
            }
        }
    }, [mode])

    const handleStartScan = (user: User, type: 'in' | 'out') => {
        setSelectedUser(user)
        setScanType(type)
        setMode('scanning')
        setMessage('')
    }

    const handleCapture = async () => {
        if (!selectedUser || !videoRef.current) return

        setMode('processing')
        setMessage('Verifying identity...')

        try {
            // 1. GPS Check
            setMessage('Checking location...')
            const position = await getLocation()
            // Note: Coordinates hardcoded for demo, in real app use Org's saved coords
            const targetLat = -6.2088
            const targetLng = 106.8456
            const radius = 100

            if (!isWithinRadius(position.coords.latitude, position.coords.longitude, targetLat, targetLng, radius)) {
                throw new Error('Not within allowed radius')
            }

            // 2. Face Scan
            setMessage('Analyzing face...')
            await registerFaceScan(videoRef.current)

            // 3. Biometric Verification (Mock)
            const isVerified = await verifyBiometric(selectedUser.id, 'face')
            if (!isVerified) throw new Error('Face verification failed')

            // 4. Submit Attendance
            setMessage('Recording attendance...')

            const today = new Date().toISOString().slice(0, 10)
            const time = new Date().toLocaleTimeString()

            if (scanType === 'in') {
                const { error } = await supabase.from('attendance').insert({
                    user_id: selectedUser.id,
                    organization_id: selectedUser.organization_id,
                    date: today,
                    clock_in: time,
                    gps_lat: position.coords.latitude,
                    gps_lng: position.coords.longitude,
                    status: 'hadir'
                })
                if (error) throw error
            } else {
                const { error } = await supabase.from('attendance')
                    .update({
                        clock_out: time,
                        gps_lat: position.coords.latitude,
                        gps_lng: position.coords.longitude
                    })
                    .eq('user_id', selectedUser.id)
                    .eq('date', today)
                if (error) throw error
            }

            setMode('success')
            setMessage(`Successfully Clocked ${scanType === 'in' ? 'IN' : 'OUT'}`)

            // Reset after 3 seconds
            setTimeout(() => {
                setMode('idle')
                setSelectedUser(null)
                setSearchTerm('')
            }, 3000)

        } catch (err: unknown) {
            setMode('error')
            setMessage(err instanceof Error ? err.message : 'Unknown error')
            // Reset error after delay
            setTimeout(() => setMode('idle'), 3000)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 animate-fade-in flex flex-col">
            {/* Header */}
            <div className="text-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Attendance Kiosk</h1>
                <div className="text-4xl font-mono text-blue-600 font-bold mb-1">
                    {currentTime.toLocaleTimeString()}
                </div>
                <div className="text-gray-500 font-medium">
                    {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
            </div>

            {/* Organization Selector */}
            <div className="max-w-md mx-auto w-full mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Organization</label>
                <select
                    className="input-field w-full text-lg py-3"
                    value={selectedOrgId}
                    onChange={(e) => setSelectedOrgId(e.target.value)}
                >
                    <option value="">-- Choose Your School/Company --</option>
                    {organizations.map(org => (
                        <option key={org.id} value={org.id}>
                            {org.type === 'school' ? '🏫' : '🏢'} {org.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Main Content */}
            <div className="flex-1 max-w-4xl mx-auto w-full">
                {selectedOrgId ? (
                    <>
                        <div className="relative mb-6">
                            <input
                                type="text"
                                placeholder="Search your name or ID..."
                                className="input-field w-full pl-12 py-4 text-lg shadow-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredUsers.map(user => (
                                <div key={user.id} className="card hover:shadow-lg transition-all border-l-4 border-blue-500">
                                    <div className="flex items-center space-x-3 mb-4">
                                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                                            {user.full_name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900 truncate">{user.full_name}</h3>
                                            <p className="text-sm text-gray-500">{user.id_number}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => handleStartScan(user, 'in')}
                                            className="btn-primary py-2 text-sm flex items-center justify-center space-x-1"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>
                                            <span>Clock IN</span>
                                        </button>
                                        <button
                                            onClick={() => handleStartScan(user, 'out')}
                                            className="btn-danger py-2 text-sm flex items-center justify-center space-x-1"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                                            <span>Clock OUT</span>
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {filteredUsers.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-500">
                                    No users found matching your search.
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
                        <div className="text-6xl mb-4">👆</div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Please Select an Organization</h2>
                        <p className="text-gray-500">Choose your school or company from the list above to proceed.</p>
                    </div>
                )}
            </div>

            {/* SCANNING MODAL */}
            {mode !== 'idle' && (
                <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
                    <div className="max-w-lg w-full bg-white rounded-2xl overflow-hidden shadow-2xl">
                        {/* Header */}
                        <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                            <h3 className="font-bold text-lg">
                                {mode === 'success' ? 'Success!' : mode === 'error' ? 'Error' : 'Biometric Verification'}
                            </h3>
                            {mode !== 'processing' && (
                                <button
                                    onClick={() => setMode('idle')}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            )}
                        </div>

                        {/* Body */}
                        <div className="p-6 text-center">
                            {mode === 'scanning' && (
                                <div className="space-y-4">
                                    <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className="w-full h-full object-cover transform scale-x-[-1]"
                                        />
                                        <div className="absolute inset-0 border-4 border-blue-500/30 rounded-lg pointer-events-none">
                                            <div className="w-full h-1 bg-blue-500/50 absolute top-1/2 -translate-y-1/2 animate-pulse"></div>
                                        </div>
                                    </div>
                                    <p className="text-gray-600">Position your face within the frame</p>
                                    <button
                                        onClick={handleCapture}
                                        className="btn-primary w-full text-lg py-3"
                                    >
                                        📸 Capture & Verify
                                    </button>
                                </div>
                            )}

                            {mode === 'processing' && (
                                <div className="py-12">
                                    <div className="spinner w-16 h-16 mx-auto mb-4 text-blue-600"></div>
                                    <p className="text-lg font-medium text-gray-900 animate-pulse">{message}</p>
                                </div>
                            )}

                            {mode === 'success' && (
                                <div className="py-8">
                                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
                                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{message}</h3>
                                    <p className="text-gray-500">Have a great day, {selectedUser?.full_name}!</p>
                                </div>
                            )}

                            {mode === 'error' && (
                                <div className="py-8">
                                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">Verification Failed</h3>
                                    <p className="text-red-500 mb-6">{message}</p>
                                    <button
                                        onClick={() => setMode('scanning')}
                                        className="btn-secondary px-6"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
