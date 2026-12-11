export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      automation_rules: {
        Row: {
          action_config: Json | null
          action_type: string
          created_at: string
          description: string | null
          farm_id: string
          id: string
          is_active: boolean | null
          last_triggered_at: string | null
          name: string
          trigger_condition: Json | null
          trigger_type: string
          updated_at: string
        }
        Insert: {
          action_config?: Json | null
          action_type: string
          created_at?: string
          description?: string | null
          farm_id: string
          id?: string
          is_active?: boolean | null
          last_triggered_at?: string | null
          name: string
          trigger_condition?: Json | null
          trigger_type: string
          updated_at?: string
        }
        Update: {
          action_config?: Json | null
          action_type?: string
          created_at?: string
          description?: string | null
          farm_id?: string
          id?: string
          is_active?: boolean | null
          last_triggered_at?: string | null
          name?: string
          trigger_condition?: Json | null
          trigger_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "automation_rules_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      crop_health_records: {
        Row: {
          analyzed_at: string
          created_at: string
          crop_name: string
          disease_confidence: number | null
          disease_detected: string | null
          farm_id: string
          health_score: number | null
          id: string
          image_url: string | null
          recommendations: string | null
        }
        Insert: {
          analyzed_at?: string
          created_at?: string
          crop_name: string
          disease_confidence?: number | null
          disease_detected?: string | null
          farm_id: string
          health_score?: number | null
          id?: string
          image_url?: string | null
          recommendations?: string | null
        }
        Update: {
          analyzed_at?: string
          created_at?: string
          crop_name?: string
          disease_confidence?: number | null
          disease_detected?: string | null
          farm_id?: string
          health_score?: number | null
          id?: string
          image_url?: string | null
          recommendations?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crop_health_records_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      farms: {
        Row: {
          area_size: number | null
          area_unit: string | null
          created_at: string
          crop_type: string | null
          id: string
          location: string | null
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          area_size?: number | null
          area_unit?: string | null
          created_at?: string
          crop_type?: string | null
          id?: string
          location?: string | null
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          area_size?: number | null
          area_unit?: string | null
          created_at?: string
          crop_type?: string | null
          id?: string
          location?: string | null
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      irrigation_schedules: {
        Row: {
          created_at: string
          days_of_week: string[] | null
          end_time: string | null
          farm_id: string
          id: string
          is_active: boolean | null
          is_auto_mode: boolean | null
          last_run_at: string | null
          moisture_threshold: number | null
          start_time: string | null
          updated_at: string
          zone_name: string
        }
        Insert: {
          created_at?: string
          days_of_week?: string[] | null
          end_time?: string | null
          farm_id: string
          id?: string
          is_active?: boolean | null
          is_auto_mode?: boolean | null
          last_run_at?: string | null
          moisture_threshold?: number | null
          start_time?: string | null
          updated_at?: string
          zone_name: string
        }
        Update: {
          created_at?: string
          days_of_week?: string[] | null
          end_time?: string | null
          farm_id?: string
          id?: string
          is_active?: boolean | null
          is_auto_mode?: boolean | null
          last_run_at?: string | null
          moisture_threshold?: number | null
          start_time?: string | null
          updated_at?: string
          zone_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "irrigation_schedules_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      livestock: {
        Row: {
          age_months: number | null
          breed: string | null
          created_at: string
          farm_id: string
          health_status: string | null
          id: string
          last_checkup_at: string | null
          location: string | null
          name: string
          notes: string | null
          rfid_tag: string | null
          type: string
          updated_at: string
          weight_kg: number | null
        }
        Insert: {
          age_months?: number | null
          breed?: string | null
          created_at?: string
          farm_id: string
          health_status?: string | null
          id?: string
          last_checkup_at?: string | null
          location?: string | null
          name: string
          notes?: string | null
          rfid_tag?: string | null
          type: string
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          age_months?: number | null
          breed?: string | null
          created_at?: string
          farm_id?: string
          health_status?: string | null
          id?: string
          last_checkup_at?: string | null
          location?: string | null
          name?: string
          notes?: string | null
          rfid_tag?: string | null
          type?: string
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "livestock_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          farm_id: string | null
          id: string
          is_read: boolean | null
          message: string
          priority: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          created_at?: string
          farm_id?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          priority?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string
          farm_id?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          priority?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          location: string | null
          phone: string | null
          role: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          location?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          location?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          data: Json | null
          farm_id: string
          generated_at: string
          id: string
          period_end: string | null
          period_start: string | null
          title: string
          type: string
        }
        Insert: {
          created_at?: string
          data?: Json | null
          farm_id: string
          generated_at?: string
          id?: string
          period_end?: string | null
          period_start?: string | null
          title: string
          type: string
        }
        Update: {
          created_at?: string
          data?: Json | null
          farm_id?: string
          generated_at?: string
          id?: string
          period_end?: string | null
          period_start?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      sensor_readings: {
        Row: {
          id: string
          recorded_at: string
          sensor_id: string
          value: number
        }
        Insert: {
          id?: string
          recorded_at?: string
          sensor_id: string
          value: number
        }
        Update: {
          id?: string
          recorded_at?: string
          sensor_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "sensor_readings_sensor_id_fkey"
            columns: ["sensor_id"]
            isOneToOne: false
            referencedRelation: "sensors"
            referencedColumns: ["id"]
          },
        ]
      }
      sensors: {
        Row: {
          created_at: string
          farm_id: string
          id: string
          is_active: boolean | null
          last_reading: number | null
          last_reading_at: string | null
          max_threshold: number | null
          min_threshold: number | null
          name: string
          type: string
          unit: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          farm_id: string
          id?: string
          is_active?: boolean | null
          last_reading?: number | null
          last_reading_at?: string | null
          max_threshold?: number | null
          min_threshold?: number | null
          name: string
          type: string
          unit: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          farm_id?: string
          id?: string
          is_active?: boolean | null
          last_reading?: number | null
          last_reading_at?: string | null
          max_threshold?: number | null
          min_threshold?: number | null
          name?: string
          type?: string
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sensors_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      weather_alerts: {
        Row: {
          alert_type: string
          created_at: string
          expires_at: string | null
          farm_id: string
          id: string
          is_read: boolean | null
          message: string
          severity: string
        }
        Insert: {
          alert_type: string
          created_at?: string
          expires_at?: string | null
          farm_id: string
          id?: string
          is_read?: boolean | null
          message: string
          severity: string
        }
        Update: {
          alert_type?: string
          created_at?: string
          expires_at?: string | null
          farm_id?: string
          id?: string
          is_read?: boolean | null
          message?: string
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "weather_alerts_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "farmer" | "viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "farmer", "viewer"],
    },
  },
} as const
