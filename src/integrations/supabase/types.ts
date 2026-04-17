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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          admin_notes: string | null
          consultation_type: string
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          phone: string | null
          preferred_date: string
          preferred_time: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          consultation_type?: string
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          phone?: string | null
          preferred_date: string
          preferred_time: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          consultation_type?: string
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          phone?: string | null
          preferred_date?: string
          preferred_time?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          property_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          property_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          property_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          read: boolean | null
          subject: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          read?: boolean | null
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          read?: boolean | null
          subject?: string | null
        }
        Relationships: []
      }
      partnership_applications: {
        Row: {
          admin_notes: string | null
          country: string
          created_at: string
          email: string
          full_name: string
          id: string
          id_document_url: string | null
          investment_amount: number
          notes: string | null
          property_id: string
          share_percent: number
          signature_url: string | null
          status: string
          updated_at: string
          whatsapp_number: string
        }
        Insert: {
          admin_notes?: string | null
          country: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          id_document_url?: string | null
          investment_amount: number
          notes?: string | null
          property_id: string
          share_percent: number
          signature_url?: string | null
          status?: string
          updated_at?: string
          whatsapp_number: string
        }
        Update: {
          admin_notes?: string | null
          country?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          id_document_url?: string | null
          investment_amount?: number
          notes?: string | null
          property_id?: string
          share_percent?: number
          signature_url?: string | null
          status?: string
          updated_at?: string
          whatsapp_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "partnership_applications_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "partnership_properties"
            referencedColumns: ["id"]
          },
        ]
      }
      partnership_properties: {
        Row: {
          available_shares: number
          country: string
          created_at: string
          currency: string
          description_ar: string | null
          description_de: string | null
          description_en: string | null
          description_ru: string | null
          id: string
          images: string[] | null
          location: string
          max_share_percent: number
          min_share_percent: number
          status: string
          title_ar: string | null
          title_de: string | null
          title_en: string
          title_ru: string | null
          total_price: number
          total_shares: number
          type: string
          updated_at: string
        }
        Insert: {
          available_shares?: number
          country: string
          created_at?: string
          currency?: string
          description_ar?: string | null
          description_de?: string | null
          description_en?: string | null
          description_ru?: string | null
          id?: string
          images?: string[] | null
          location: string
          max_share_percent?: number
          min_share_percent?: number
          status?: string
          title_ar?: string | null
          title_de?: string | null
          title_en: string
          title_ru?: string | null
          total_price: number
          total_shares?: number
          type?: string
          updated_at?: string
        }
        Update: {
          available_shares?: number
          country?: string
          created_at?: string
          currency?: string
          description_ar?: string | null
          description_de?: string | null
          description_en?: string | null
          description_ru?: string | null
          id?: string
          images?: string[] | null
          location?: string
          max_share_percent?: number
          min_share_percent?: number
          status?: string
          title_ar?: string | null
          title_de?: string | null
          title_en?: string
          title_ru?: string | null
          total_price?: number
          total_shares?: number
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          bank_details: Json | null
          created_at: string
          currency: string | null
          icon_url: string | null
          id: string
          instructions: string | null
          is_active: boolean
          name: string
          qr_code_url: string | null
          sort_order: number
          type: string
          updated_at: string
          wallet_address: string | null
        }
        Insert: {
          bank_details?: Json | null
          created_at?: string
          currency?: string | null
          icon_url?: string | null
          id?: string
          instructions?: string | null
          is_active?: boolean
          name: string
          qr_code_url?: string | null
          sort_order?: number
          type?: string
          updated_at?: string
          wallet_address?: string | null
        }
        Update: {
          bank_details?: Json | null
          created_at?: string
          currency?: string | null
          icon_url?: string | null
          id?: string
          instructions?: string | null
          is_active?: boolean
          name?: string
          qr_code_url?: string | null
          sort_order?: number
          type?: string
          updated_at?: string
          wallet_address?: string | null
        }
        Relationships: []
      }
      properties: {
        Row: {
          area: number
          baths: number | null
          beds: number | null
          country: string
          created_at: string
          description_ar: string | null
          description_de: string | null
          description_en: string | null
          description_ru: string | null
          featured: boolean | null
          id: string
          images: string[] | null
          location: string
          price: string
          price_number: number | null
          published: boolean | null
          title_ar: string | null
          title_de: string | null
          title_en: string
          title_ru: string | null
          type: string
          updated_at: string
        }
        Insert: {
          area: number
          baths?: number | null
          beds?: number | null
          country: string
          created_at?: string
          description_ar?: string | null
          description_de?: string | null
          description_en?: string | null
          description_ru?: string | null
          featured?: boolean | null
          id?: string
          images?: string[] | null
          location: string
          price: string
          price_number?: number | null
          published?: boolean | null
          title_ar?: string | null
          title_de?: string | null
          title_en: string
          title_ru?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          area?: number
          baths?: number | null
          beds?: number | null
          country?: string
          created_at?: string
          description_ar?: string | null
          description_de?: string | null
          description_en?: string | null
          description_ru?: string | null
          featured?: boolean | null
          id?: string
          images?: string[] | null
          location?: string
          price?: string
          price_number?: number | null
          published?: boolean | null
          title_ar?: string | null
          title_de?: string | null
          title_en?: string
          title_ru?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      property_videos: {
        Row: {
          category: string
          created_at: string
          description_ar: string | null
          description_de: string | null
          description_en: string | null
          description_ru: string | null
          duration: string | null
          id: string
          is_featured: boolean
          is_published: boolean
          property_id: string | null
          sort_order: number
          thumbnail_url: string | null
          title_ar: string | null
          title_de: string | null
          title_en: string
          title_ru: string | null
          updated_at: string
          video_url: string
          views_count: number
        }
        Insert: {
          category?: string
          created_at?: string
          description_ar?: string | null
          description_de?: string | null
          description_en?: string | null
          description_ru?: string | null
          duration?: string | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          property_id?: string | null
          sort_order?: number
          thumbnail_url?: string | null
          title_ar?: string | null
          title_de?: string | null
          title_en: string
          title_ru?: string | null
          updated_at?: string
          video_url: string
          views_count?: number
        }
        Update: {
          category?: string
          created_at?: string
          description_ar?: string | null
          description_de?: string | null
          description_en?: string | null
          description_ru?: string | null
          duration?: string | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          property_id?: string | null
          sort_order?: number
          thumbnail_url?: string | null
          title_ar?: string | null
          title_de?: string | null
          title_en?: string
          title_ru?: string | null
          updated_at?: string
          video_url?: string
          views_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "property_videos_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          id?: string
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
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
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
