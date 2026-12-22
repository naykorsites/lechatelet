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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      availability_blocks: {
        Row: {
          created_at: string
          end_date: string
          id: string
          note: string
          reason: string
          room_id: string
          start_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          note?: string
          reason?: string
          room_id: string
          start_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          note?: string
          reason?: string
          room_id?: string
          start_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_blocks_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          balance_cents: number
          balance_method: string
          balance_paid_at: string | null
          check_in: string
          check_out: string
          created_at: string
          deposit_cents: number
          deposit_method: string
          deposit_paid_at: string | null
          email: string
          expires_at: string | null
          first_name: string
          guests: number
          id: string
          last_name: string
          nightly_rate_cents: number
          notes: string
          payment_status: Database["public"]["Enums"]["payment_status"]
          phone: string
          refunded_at: string | null
          room_id: string
          status: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          total_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance_cents?: number
          balance_method?: string
          balance_paid_at?: string | null
          check_in: string
          check_out: string
          created_at?: string
          deposit_cents?: number
          deposit_method?: string
          deposit_paid_at?: string | null
          email: string
          expires_at?: string | null
          first_name: string
          guests?: number
          id?: string
          last_name: string
          nightly_rate_cents: number
          notes?: string
          payment_status?: Database["public"]["Enums"]["payment_status"]
          phone?: string
          refunded_at?: string | null
          room_id: string
          status?: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          total_cents: number
          updated_at?: string
        }
        Update: {
          balance_cents?: number
          balance_method?: string
          balance_paid_at?: string | null
          check_in?: string
          check_out?: string
          created_at?: string
          deposit_cents?: number
          deposit_method?: string
          deposit_paid_at?: string | null
          email?: string
          expires_at?: string | null
          first_name?: string
          guests?: number
          id?: string
          last_name?: string
          nightly_rate_cents?: number
          notes?: string
          payment_status?: Database["public"]["Enums"]["payment_status"]
          phone?: string
          refunded_at?: string | null
          room_id?: string
          status?: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          total_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          dates: string
          email: string
          id: string
          is_read: boolean
          message: string
          name: string
          phone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dates?: string
          email: string
          id?: string
          is_read?: boolean
          message: string
          name: string
          phone?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dates?: string
          email?: string
          id?: string
          is_read?: boolean
          message?: string
          name?: string
          phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      media_files: {
        Row: {
          alt_text: string
          created_at: string
          id: string
          name: string
          size: number
          storage_path: string
          type: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string
          created_at?: string
          id?: string
          name: string
          size: number
          storage_path: string
          type: string
          updated_at?: string
          url: string
        }
        Update: {
          alt_text?: string
          created_at?: string
          id?: string
          name?: string
          size?: number
          storage_path?: string
          type?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      menus: {
        Row: {
          created_at: string
          id: string
          is_visible: boolean
          label: string
          location: string
          order_index: number
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_visible?: boolean
          label: string
          location?: string
          order_index?: number
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          is_visible?: boolean
          label?: string
          location?: string
          order_index?: number
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      pages: {
        Row: {
          airbnb_url: string
          amenities: string[]
          capacity: number
          content: string
          created_at: string
          excerpt: string
          featured_image: string | null
          gallery: string[]
          id: string
          is_bookable: boolean
          meta_description: string
          meta_title: string
          nightly_rate_cents: number | null
          order_index: number
          price: string
          slug: string
          status: Database["public"]["Enums"]["content_status"]
          template: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          airbnb_url?: string
          amenities?: string[]
          capacity?: number
          content?: string
          created_at?: string
          excerpt?: string
          featured_image?: string | null
          gallery?: string[]
          id?: string
          is_bookable?: boolean
          meta_description?: string
          meta_title?: string
          nightly_rate_cents?: number | null
          order_index?: number
          price?: string
          slug: string
          status?: Database["public"]["Enums"]["content_status"]
          template?: string
          title?: string
          updated_at?: string
        }
        Update: {
          airbnb_url?: string
          amenities?: string[]
          capacity?: number
          content?: string
          created_at?: string
          excerpt?: string
          featured_image?: string | null
          gallery?: string[]
          id?: string
          is_bookable?: boolean
          meta_description?: string
          meta_title?: string
          nightly_rate_cents?: number | null
          order_index?: number
          price?: string
          slug?: string
          status?: Database["public"]["Enums"]["content_status"]
          template?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          category: string
          content: string
          created_at: string
          featured_image: string | null
          id: string
          meta_description: string
          meta_title: string
          published_at: string | null
          slug: string
          status: Database["public"]["Enums"]["content_status"]
          template: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content?: string
          created_at?: string
          featured_image?: string | null
          id?: string
          meta_description?: string
          meta_title?: string
          published_at?: string | null
          slug: string
          status?: Database["public"]["Enums"]["content_status"]
          template?: string
          title?: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          featured_image?: string | null
          id?: string
          meta_description?: string
          meta_title?: string
          published_at?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["content_status"]
          template?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
          preferences: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id: string
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      is_editor: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "editor"
      booking_status: "en_attente" | "confirmee" | "annulee" | "terminee"
      content_status: "draft" | "published"
      payment_status: "non_paye" | "acompte_paye" | "solde_paye" | "rembourse"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "editor"],
      booking_status: ["en_attente", "confirmee", "annulee", "terminee"],
      content_status: ["draft", "published"],
      payment_status: ["non_paye", "acompte_paye", "solde_paye", "rembourse"],
    },
  },
} as const
