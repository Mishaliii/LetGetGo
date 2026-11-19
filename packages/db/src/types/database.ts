export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppRole = 'customer' | 'driver' | 'supplier' | 'admin' | 'super_admin' | 'ops_admin';
export type ContentStatus = 'draft' | 'published' | 'archived';
export type BookingStatus =
  | 'requested'
  | 'confirmed'
  | 'driver_assigned'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'refunded';
export type PaymentStatus =
  | 'pending'
  | 'authorized'
  | 'captured'
  | 'failed'
  | 'refunded';
export type TripMemberRole = 'owner' | 'editor' | 'viewer';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string;
          display_name: string | null;
          phone_e164: string | null;
          locale: string;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          display_name?: string | null;
          phone_e164?: string | null;
          locale?: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          display_name?: string | null;
          phone_e164?: string | null;
          locale?: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          user_id: string;
          role: AppRole;
        };
        Insert: {
          user_id: string;
          role: AppRole;
        };
        Update: {
          user_id?: string;
          role?: AppRole;
        };
        Relationships: [];
      };
      destinations: {
        Row: {
          id: string;
          slug: string;
          name: string;
          tagline: string | null;
          description: string | null;
          district: string;
          hero_image_url: string | null;
          status: ContentStatus;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          tagline?: string | null;
          description?: string | null;
          district: string;
          hero_image_url?: string | null;
          status?: ContentStatus;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          tagline?: string | null;
          description?: string | null;
          district?: string;
          hero_image_url?: string | null;
          status?: ContentStatus;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      places: {
        Row: {
          id: string;
          destination_id: string;
          slug: string;
          name: string;
          description: string | null;
          category: string;
          lat: number;
          lng: number;
          address: string | null;
          status: ContentStatus;
          source_reference: string | null;
          fact_checked_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          destination_id: string;
          slug: string;
          name: string;
          description?: string | null;
          category: string;
          lat: number;
          lng: number;
          address?: string | null;
          status?: ContentStatus;
          source_reference?: string | null;
          fact_checked_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          destination_id?: string;
          slug?: string;
          name?: string;
          description?: string | null;
          category?: string;
          lat?: number;
          lng?: number;
          address?: string | null;
          status?: ContentStatus;
          source_reference?: string | null;
          fact_checked_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      place_media: {
        Row: {
          id: string;
          place_id: string;
          storage_path: string;
          caption: string | null;
          is_primary: boolean;
          sort_order: number;
          photographer_credit: string | null;
          licence_reference: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          place_id: string;
          storage_path: string;
          caption?: string | null;
          is_primary?: boolean;
          sort_order?: number;
          photographer_credit?: string | null;
          licence_reference?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          place_id?: string;
          storage_path?: string;
          caption?: string | null;
          is_primary?: boolean;
          sort_order?: number;
          photographer_credit?: string | null;
          licence_reference?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      transfer_vehicle_types: {
        Row: {
          id: string;
          code: string;
          name: string;
          description: string | null;
          passenger_capacity: number;
          luggage_capacity: number;
          is_active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          description?: string | null;
          passenger_capacity: number;
          luggage_capacity: number;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          name?: string;
          description?: string | null;
          passenger_capacity?: number;
          luggage_capacity?: number;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      transfer_routes: {
        Row: {
          id: string;
          slug: string;
          origin_name: string;
          destination_name: string;
          origin_lat: number;
          origin_lng: number;
          dest_lat: number;
          dest_lng: number;
          distance_km: number;
          typical_duration_minutes: number;
          status: ContentStatus;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          origin_name: string;
          destination_name: string;
          origin_lat: number;
          origin_lng: number;
          dest_lat: number;
          dest_lng: number;
          distance_km: number;
          typical_duration_minutes: number;
          status?: ContentStatus;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          origin_name?: string;
          destination_name?: string;
          origin_lat?: number;
          origin_lng?: number;
          dest_lat?: number;
          dest_lng?: number;
          distance_km?: number;
          typical_duration_minutes?: number;
          status?: ContentStatus;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      transfer_prices: {
        Row: {
          id: string;
          route_id: string;
          vehicle_type_id: string;
          base_fare_paise: number;
          toll_included: boolean;
          night_surcharge_paise: number;
          valid_from: string;
          valid_until: string | null;
          is_active: boolean;
          included_items: string[];
          excluded_items: string[];
          cancellation_terms: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          route_id: string;
          vehicle_type_id: string;
          base_fare_paise: number;
          toll_included?: boolean;
          night_surcharge_paise?: number;
          valid_from?: string;
          valid_until?: string | null;
          is_active?: boolean;
          included_items?: string[];
          excluded_items?: string[];
          cancellation_terms?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          route_id?: string;
          vehicle_type_id?: string;
          base_fare_paise?: number;
          toll_included?: boolean;
          night_surcharge_paise?: number;
          valid_from?: string;
          valid_until?: string | null;
          is_active?: boolean;
          included_items?: string[];
          excluded_items?: string[];
          cancellation_terms?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      driver_profiles: {
        Row: {
          id: string;
          user_id: string;
          license_number: string;
          badge_number: string | null;
          experience_years: number;
          mountain_certified: boolean;
          verification_status: string;
          verified_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          license_number: string;
          badge_number?: string | null;
          experience_years?: number;
          mountain_certified?: boolean;
          verification_status?: string;
          verified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          license_number?: string;
          badge_number?: string | null;
          experience_years?: number;
          mountain_certified?: boolean;
          verification_status?: string;
          verified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      driver_vehicles: {
        Row: {
          id: string;
          driver_id: string;
          vehicle_type_id: string;
          make: string;
          model: string;
          year: number;
          registration_number: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          driver_id: string;
          vehicle_type_id: string;
          make: string;
          model: string;
          year: number;
          registration_number: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          driver_id?: string;
          vehicle_type_id?: string;
          make?: string;
          model?: string;
          year?: number;
          registration_number?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      driver_documents: {
        Row: {
          id: string;
          driver_id: string;
          document_type: string;
          storage_path: string;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          driver_id: string;
          document_type: string;
          storage_path: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          driver_id?: string;
          document_type?: string;
          storage_path?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      bookings: {
        Row: {
          id: string;
          booking_reference: string;
          customer_id: string;
          route_id: string;
          vehicle_type_id: string;
          driver_id: string | null;
          pickup_datetime_utc: string;
          pickup_address: string;
          dropoff_address: string;
          flight_number: string | null;
          passenger_count: number;
          luggage_count: number;
          total_amount_paise: number;
          quoted_total_paise: number;
          price_snapshot: Json | null;
          status: BookingStatus;
          payment_status: PaymentStatus;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_reference?: string;
          customer_id: string;
          route_id: string;
          vehicle_type_id: string;
          driver_id?: string | null;
          pickup_datetime_utc: string;
          pickup_address: string;
          dropoff_address: string;
          flight_number?: string | null;
          passenger_count?: number;
          luggage_count?: number;
          total_amount_paise: number;
          quoted_total_paise?: number;
          price_snapshot?: Json | null;
          status?: BookingStatus;
          payment_status?: PaymentStatus;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          booking_reference?: string;
          customer_id?: string;
          route_id?: string;
          vehicle_type_id?: string;
          driver_id?: string | null;
          pickup_datetime_utc?: string;
          pickup_address?: string;
          dropoff_address?: string;
          flight_number?: string | null;
          passenger_count?: number;
          luggage_count?: number;
          total_amount_paise?: number;
          quoted_total_paise?: number;
          price_snapshot?: Json | null;
          status?: BookingStatus;
          payment_status?: PaymentStatus;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      booking_events: {
        Row: {
          id: string;
          booking_id: string;
          from_status: BookingStatus | null;
          to_status: BookingStatus;
          notes: string | null;
          triggered_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          from_status?: BookingStatus | null;
          to_status: BookingStatus;
          notes?: string | null;
          triggered_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          from_status?: BookingStatus | null;
          to_status?: BookingStatus;
          notes?: string | null;
          triggered_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      payment_transactions: {
        Row: {
          id: string;
          booking_id: string;
          razorpay_order_id: string | null;
          razorpay_payment_id: string | null;
          amount_paise: number;
          currency: string;
          status: PaymentStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          razorpay_order_id?: string | null;
          razorpay_payment_id?: string | null;
          amount_paise: number;
          currency?: string;
          status?: PaymentStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          razorpay_order_id?: string | null;
          razorpay_payment_id?: string | null;
          amount_paise?: number;
          currency?: string;
          status?: PaymentStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      payment_webhook_events: {
        Row: {
          id: string;
          event_id: string;
          event_type: string;
          payload: Json;
          processed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          event_type: string;
          payload: Json;
          processed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          event_type?: string;
          payload?: Json;
          processed?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      trip_spaces: {
        Row: {
          id: string;
          slug: string;
          title: string;
          description: string | null;
          owner_id: string;
          invite_code: string;
          start_date: string | null;
          end_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          description?: string | null;
          owner_id: string;
          invite_code?: string;
          start_date?: string | null;
          end_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          description?: string | null;
          owner_id?: string;
          invite_code?: string;
          start_date?: string | null;
          end_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_members: {
        Row: {
          id: string;
          trip_id: string;
          user_id: string;
          role: TripMemberRole;
          joined_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          user_id: string;
          role?: TripMemberRole;
          joined_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          user_id?: string;
          role?: TripMemberRole;
          joined_at?: string;
        };
        Relationships: [];
      };
      trip_invites: {
        Row: {
          id: string;
          trip_id: string;
          invite_token: string;
          role: TripMemberRole;
          expires_at: string;
          used_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          invite_token?: string;
          role?: TripMemberRole;
          expires_at: string;
          used_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          invite_token?: string;
          role?: TripMemberRole;
          expires_at?: string;
          used_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      trip_itinerary_items: {
        Row: {
          id: string;
          trip_id: string;
          day_number: number;
          title: string;
          description: string | null;
          location_name: string | null;
          start_time: string | null;
          end_time: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          day_number: number;
          title: string;
          description?: string | null;
          location_name?: string | null;
          start_time?: string | null;
          end_time?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          day_number?: number;
          title?: string;
          description?: string | null;
          location_name?: string | null;
          start_time?: string | null;
          end_time?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_polls: {
        Row: {
          id: string;
          trip_id: string;
          question: string;
          is_open: boolean;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          question: string;
          is_open?: boolean;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          question?: string;
          is_open?: boolean;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_poll_options: {
        Row: {
          id: string;
          poll_id: string;
          label: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          label: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          poll_id?: string;
          label?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      trip_poll_votes: {
        Row: {
          id: string;
          poll_id: string;
          option_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          option_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          poll_id?: string;
          option_id?: string;
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      trip_expenses: {
        Row: {
          id: string;
          trip_id: string;
          paid_by: string;
          amount_paise: number;
          currency: string;
          description: string;
          expense_date: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          paid_by: string;
          amount_paise: number;
          currency?: string;
          description: string;
          expense_date?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          paid_by?: string;
          amount_paise?: number;
          currency?: string;
          description?: string;
          expense_date?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_expense_splits: {
        Row: {
          id: string;
          expense_id: string;
          user_id: string;
          split_amount_paise: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          expense_id: string;
          user_id: string;
          split_amount_paise: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          expense_id?: string;
          user_id?: string;
          split_amount_paise?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      trip_settlements: {
        Row: {
          id: string;
          trip_id: string;
          from_user_id: string;
          to_user_id: string;
          amount_paise: number;
          is_settled: boolean;
          settled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          from_user_id: string;
          to_user_id: string;
          amount_paise: number;
          is_settled?: boolean;
          settled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          from_user_id?: string;
          to_user_id?: string;
          amount_paise?: number;
          is_settled?: boolean;
          settled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_checklist_items: {
        Row: {
          id: string;
          trip_id: string;
          title: string;
          assigned_to: string | null;
          is_completed: boolean;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          title: string;
          assigned_to?: string | null;
          is_completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          title?: string;
          assigned_to?: string | null;
          is_completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_files: {
        Row: {
          id: string;
          trip_id: string;
          uploaded_by: string;
          file_name: string;
          storage_path: string;
          file_size_bytes: number;
          mime_type: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          uploaded_by: string;
          file_name: string;
          storage_path: string;
          file_size_bytes: number;
          mime_type?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          uploaded_by?: string;
          file_name?: string;
          storage_path?: string;
          file_size_bytes?: number;
          mime_type?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      journal_articles: {
        Row: {
          id: string;
          slug: string;
          title: string;
          subtitle: string | null;
          content: string;
          author_id: string | null;
          status: ContentStatus;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          subtitle?: string | null;
          content: string;
          author_id?: string | null;
          status?: ContentStatus;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          subtitle?: string | null;
          content?: string;
          author_id?: string | null;
          status?: ContentStatus;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      support_tickets: {
        Row: {
          id: string;
          user_id: string;
          booking_id: string | null;
          subject: string;
          message: string;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          booking_id?: string | null;
          subject: string;
          message: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          booking_id?: string | null;
          subject?: string;
          message?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
