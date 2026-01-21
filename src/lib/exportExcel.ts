import * as XLSX from 'xlsx'

interface AttendanceData {
  full_name: string
  id_number: string
  date: string
  clock_in: string | null
  clock_out: string | null
  status: string | null
  gps_lat: number | null
  gps_lng: number | null
}

export function exportToExcel<T>(
  data: T[],
  fileName: string,
  sheetName = 'Attendance'
) {
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)

  const cols = Object.keys(data[0] || {}).map(() => ({ wch: 20 }))
  worksheet['!cols'] = cols

  XLSX.writeFile(workbook, `${fileName}.xlsx`, {
    bookType: 'xlsx',
    compression: true
  })
}

export function formatAttendanceData(attendanceData: AttendanceData[]) {
  return attendanceData.map(item => ({
    Nama: item.full_name,
    Nomor_Induk: item.id_number,
    Tanggal: item.date,
    Jam_Masuk: item.clock_in,
    Jam_Keluar: item.clock_out,
    Status: item.status,
    Latitude: item.gps_lat,
    Longitude: item.gps_lng
  }))
}

export function addBoldHeaders(worksheet: XLSX.WorkSheet, headers: string[]) {
  XLSX.utils.sheet_add_aoa(worksheet, [headers], { origin: 'A1' })
}