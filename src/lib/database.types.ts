export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
    public: {
        Tables: {
            attendance: {
                Row: {
                    clock_in: string | null
                    clock_out: string | null
                    created_at: string | null
                    date: string | null
                    gps_lat: number | null
                    gps_lng: number | null
                    id: string
                    organization_id: string | null
                    status: string | null
                    subject_id: string | null
                    user_id: string | null
                }
                Insert: {
                    clock_in?: string | null
                    clock_out?: string | null
                    created_at?: string | null
                    date?: string | null
                    gps_lat?: number | null
                    gps_lng?: number | null
                    id?: string
                    organization_id?: string | null
                    status?: string | null
                    subject_id?: string | null
                    user_id?: string | null
                }
                Update: {
                    clock_in?: string | null
                    clock_out?: string | null
                    created_at?: string | null
                    date?: string | null
                    gps_lat?: number | null
                    gps_lng?: number | null
                    id?: string
                    organization_id?: string | null
                    status?: string | null
                    subject_id?: string | null
                    user_id?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "attendance_organization_id_fkey"
                        columns: ["organization_id"]
                        isOneToOne: false
                        referencedRelation: "organizations"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "attendance_subject_id_fkey"
                        columns: ["subject_id"]
                        isOneToOne: false
                        referencedRelation: "subjects"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "attendance_user_id_fkey"
                        columns: ["user_id"]
                        isOneToOne: false
                        referencedRelation: "users"
                        referencedColumns: ["id"]
                    },
                ]
            }
            bell_schedule: {
                Row: {
                    day_of_week: number | null
                    enabled: boolean | null
                    id: string
                    organization_id: string | null
                    time: string | null
                    type: string | null
                }
                Insert: {
                    day_of_week?: number | null
                    enabled?: boolean | null
                    id?: string
                    organization_id?: string | null
                    time?: string | null
                    type?: string | null
                }
                Update: {
                    day_of_week?: number | null
                    enabled?: boolean | null
                    id?: string
                    organization_id?: string | null
                    time?: string | null
                    type?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "bell_schedule_organization_id_fkey"
                        columns: ["organization_id"]
                        isOneToOne: false
                        referencedRelation: "organizations"
                        referencedColumns: ["id"]
                    },
                ]
            }
            biometrics: {
                Row: {
                    created_at: string | null
                    face_embedding: string | null
                    fingerprint_hash: string | null
                    organization_id: string | null
                    user_id: string
                }
                Insert: {
                    created_at?: string | null
                    face_embedding?: string | null
                    fingerprint_hash?: string | null
                    organization_id?: string | null
                    user_id: string
                }
                Update: {
                    created_at?: string | null
                    face_embedding?: string | null
                    fingerprint_hash?: string | null
                    organization_id?: string | null
                    user_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "biometrics_organization_id_fkey"
                        columns: ["organization_id"]
                        isOneToOne: false
                        referencedRelation: "organizations"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "biometrics_user_id_fkey"
                        columns: ["user_id"]
                        isOneToOne: true
                        referencedRelation: "users"
                        referencedColumns: ["id"]
                    },
                ]
            }
            classes: {
                Row: {
                    created_at: string | null
                    id: string
                    level: string | null
                    name: string | null
                    organization_id: string | null
                }
                Insert: {
                    created_at?: string | null
                    id?: string
                    level?: string | null
                    name?: string | null
                    organization_id?: string | null
                }
                Update: {
                    created_at?: string | null
                    id?: string
                    level?: string | null
                    name?: string | null
                    organization_id?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "classes_organization_id_fkey"
                        columns: ["organization_id"]
                        isOneToOne: false
                        referencedRelation: "organizations"
                        referencedColumns: ["id"]
                    },
                ]
            }
            divisions: {
                Row: {
                    id: string
                    name: string | null
                    organization_id: string | null
                }
                Insert: {
                    id?: string
                    name?: string | null
                    organization_id?: string | null
                }
                Update: {
                    id?: string
                    name?: string | null
                    organization_id?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "divisions_organization_id_fkey"
                        columns: ["organization_id"]
                        isOneToOne: false
                        referencedRelation: "organizations"
                        referencedColumns: ["id"]
                    },
                ]
            }
            organizations: {
                Row: {
                    created_at: string | null
                    id: string
                    name: string
                    type: string
                }
                Insert: {
                    created_at?: string | null
                    id?: string
                    name: string
                    type: string
                }
                Update: {
                    created_at?: string | null
                    id?: string
                    name?: string
                    type?: string
                }
                Relationships: []
            }
            settings: {
                Row: {
                    created_at: string | null
                    id: string
                    key: string
                    organization_id: string | null
                    value: string | null
                }
                Insert: {
                    created_at?: string | null
                    id?: string
                    key: string
                    organization_id?: string | null
                    value?: string | null
                }
                Update: {
                    created_at?: string | null
                    id?: string
                    key?: string
                    organization_id?: string | null
                    value?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "settings_organization_id_fkey"
                        columns: ["organization_id"]
                        isOneToOne: false
                        referencedRelation: "organizations"
                        referencedColumns: ["id"]
                    },
                ]
            }
            subjects: {
                Row: {
                    class_id: string | null
                    created_at: string | null
                    id: string
                    name: string | null
                    organization_id: string | null
                    teacher_id: string | null
                }
                Insert: {
                    class_id?: string | null
                    created_at?: string | null
                    id?: string
                    name?: string | null
                    organization_id?: string | null
                    teacher_id?: string | null
                }
                Update: {
                    class_id?: string | null
                    created_at?: string | null
                    id?: string
                    name?: string | null
                    organization_id?: string | null
                    teacher_id?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "subjects_class_id_fkey"
                        columns: ["class_id"]
                        isOneToOne: false
                        referencedRelation: "classes"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "subjects_organization_id_fkey"
                        columns: ["organization_id"]
                        isOneToOne: false
                        referencedRelation: "organizations"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "subjects_teacher_id_fkey"
                        columns: ["teacher_id"]
                        isOneToOne: false
                        referencedRelation: "users"
                        referencedColumns: ["id"]
                    },
                ]
            }
            users: {
                Row: {
                    class_id: string | null
                    created_at: string | null
                    division_id: string | null
                    email: string | null
                    full_name: string
                    id: string
                    id_number: string
                    mode: Database["public"]["Enums"]["app_mode"]
                    organization_id: string | null
                    role: Database["public"]["Enums"]["user_role"]
                }
                Insert: {
                    class_id?: string | null
                    created_at?: string | null
                    division_id?: string | null
                    email?: string | null
                    full_name: string
                    id?: string
                    id_number: string
                    mode: Database["public"]["Enums"]["app_mode"]
                    organization_id?: string | null
                    role: Database["public"]["Enums"]["user_role"]
                }
                Update: {
                    class_id?: string | null
                    created_at?: string | null
                    division_id?: string | null
                    email?: string | null
                    full_name?: string
                    id?: string
                    id_number?: string
                    mode?: Database["public"]["Enums"]["app_mode"]
                    organization_id?: string | null
                    role?: Database["public"]["Enums"]["user_role"]
                }
                Relationships: [
                    {
                        foreignKeyName: "users_class_id_fkey"
                        columns: ["class_id"]
                        isOneToOne: false
                        referencedRelation: "classes"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "users_division_id_fkey"
                        columns: ["division_id"]
                        isOneToOne: false
                        referencedRelation: "divisions"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "users_organization_id_fkey"
                        columns: ["organization_id"]
                        isOneToOne: false
                        referencedRelation: "organizations"
                        referencedColumns: ["id"]
                    },
                ]
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            app_mode: "school" | "company"
            user_role:
            | "super_admin"
            | "admin"
            | "teacher"
            | "student"
            | "hr"
            | "employee"
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"]
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T]
