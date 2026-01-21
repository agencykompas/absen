import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string | null
          full_name: string
          id_number: string
          role: 'super_admin' | 'admin' | 'teacher' | 'student' | 'hr' | 'employee'
          mode: 'school' | 'company'
          created_at: string
        }
        Insert: {
          id?: string
          email?: string | null
          full_name: string
          id_number: string
          role: 'super_admin' | 'admin' | 'teacher' | 'student' | 'hr' | 'employee'
          mode: 'school' | 'company'
          created_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string
          id_number?: string
          role?: 'super_admin' | 'admin' | 'teacher' | 'student' | 'hr' | 'employee'
          mode?: 'school' | 'company'
          created_at?: string
        }
      }
      classes: {
        Row: {
          id: string
          name: string | null
          level: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name?: string | null
          level?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string | null
          level?: string | null
          created_at?: string
        }
      }
      subjects: {
        Row: {
          id: string
          name: string | null
          teacher_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name?: string | null
          teacher_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string | null
          teacher_id?: string | null
          created_at?: string
        }
      }
      divisions: {
        Row: {
          id: string
          name: string | null
        }
        Insert: {
          id?: string
          name?: string | null
        }
        Update: {
          id?: string
          name?: string | null
        }
      }
      biometrics: {
        Row: {
          user_id: string
          face_embedding: string | null
          fingerprint_hash: string | null
          created_at: string
        }
        Insert: {
          user_id: string
          face_embedding?: string | null
          fingerprint_hash?: string | null
          created_at?: string
        }
        Update: {
          user_id?: string
          face_embedding?: string | null
          fingerprint_hash?: string | null
          created_at?: string
        }
      }
      attendance: {
        Row: {
          id: string
          user_id: string
          date: string
          clock_in: string | null
          clock_out: string | null
          status: string | null
          gps_lat: number | null
          gps_lng: number | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          clock_in?: string | null
          clock_out?: string | null
          status?: string | null
          gps_lat?: number | null
          gps_lng?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          clock_in?: string | null
          clock_out?: string | null
          status?: string | null
          gps_lat?: number | null
          gps_lng?: number | null
          created_at?: string
        }
      }
      bell_schedule: {
        Row: {
          id: string
          day_of_week: number
          time: string
          type: string | null
        }
        Insert: {
          id?: string
          day_of_week: number
          time: string
          type?: string | null
        }
        Update: {
          id?: string
          day_of_week?: number
          time?: string
          type?: string | null
        }
      }
    }
  }
}