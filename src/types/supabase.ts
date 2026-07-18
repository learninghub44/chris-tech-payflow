export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: {
          id: string
          user_id: string
          email: string
          full_name: string | null
          role: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          email: string
          full_name?: string | null
          role?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          email?: string
          full_name?: string | null
          role?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      customers: {
        Row: {
          id: string
          email: string | null
          phone: string | null
          full_name: string | null
          total_payments: number
          total_amount: number
          last_payment_date: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email?: string | null
          phone?: string | null
          full_name?: string | null
          total_payments?: number
          total_amount?: number
          last_payment_date?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          phone?: string | null
          full_name?: string | null
          total_payments?: number
          total_amount?: number
          last_payment_date?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      payment_links: {
        Row: {
          id: string
          title: string
          description: string | null
          amount: number | null
          currency: string
          customer_name: string | null
          customer_email: string | null
          customer_phone: string | null
          allow_custom_amount: boolean
          minimum_amount: number | null
          maximum_amount: number | null
          link_type: 'one_time' | 'recurring'
          unlimited_usage: boolean
          max_usage: number | null
          usage_count: number
          expiration_date: string | null
          success_redirect_url: string | null
          cancel_redirect_url: string | null
          internal_notes: string | null
          slug: string
          qr_code_url: string | null
          is_active: boolean
          provider_id: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          amount?: number | null
          currency?: string
          customer_name?: string | null
          customer_email?: string | null
          customer_phone?: string | null
          allow_custom_amount?: boolean
          minimum_amount?: number | null
          maximum_amount?: number | null
          link_type?: 'one_time' | 'recurring'
          unlimited_usage?: boolean
          max_usage?: number | null
          usage_count?: number
          expiration_date?: string | null
          success_redirect_url?: string | null
          cancel_redirect_url?: string | null
          internal_notes?: string | null
          slug: string
          qr_code_url?: string | null
          is_active?: boolean
          provider_id?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          amount?: number | null
          currency?: string
          customer_name?: string | null
          customer_email?: string | null
          customer_phone?: string | null
          allow_custom_amount?: boolean
          minimum_amount?: number | null
          maximum_amount?: number | null
          link_type?: 'one_time' | 'recurring'
          unlimited_usage?: boolean
          max_usage?: number | null
          usage_count?: number
          expiration_date?: string | null
          success_redirect_url?: string | null
          cancel_redirect_url?: string | null
          internal_notes?: string | null
          slug?: string
          qr_code_url?: string | null
          is_active?: boolean
          provider_id?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          payment_link_id: string | null
          customer_id: string | null
          provider_id: string | null
          reference: string
          amount: number
          currency: string
          customer_name: string | null
          customer_email: string | null
          customer_phone: string | null
          payment_method: string | null
          gateway_response: Json | null
          status: 'pending' | 'success' | 'failed' | 'cancelled'
          paid_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          payment_link_id?: string | null
          customer_id?: string | null
          provider_id?: string | null
          reference: string
          amount: number
          currency?: string
          customer_name?: string | null
          customer_email?: string | null
          customer_phone?: string | null
          payment_method?: string | null
          gateway_response?: Json | null
          status?: 'pending' | 'success' | 'failed' | 'cancelled'
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          payment_link_id?: string | null
          customer_id?: string | null
          provider_id?: string | null
          reference?: string
          amount?: number
          currency?: string
          customer_name?: string | null
          customer_email?: string | null
          customer_phone?: string | null
          payment_method?: string | null
          gateway_response?: Json | null
          status?: 'pending' | 'success' | 'failed' | 'cancelled'
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      transactions: {
        Row: {
          id: string
          payment_id: string | null
          provider_id: string | null
          reference: string
          amount: number
          currency: string
          customer_id: string | null
          payment_method: string | null
          gateway_response: Json | null
          status: 'pending' | 'success' | 'failed' | 'cancelled'
          receipt_id: string | null
          internal_notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          payment_id?: string | null
          provider_id?: string | null
          reference: string
          amount: number
          currency?: string
          customer_id?: string | null
          payment_method?: string | null
          gateway_response?: Json | null
          status?: 'pending' | 'success' | 'failed' | 'cancelled'
          receipt_id?: string | null
          internal_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          payment_id?: string | null
          provider_id?: string | null
          reference?: string
          amount?: number
          currency?: string
          customer_id?: string | null
          payment_method?: string | null
          gateway_response?: Json | null
          status?: 'pending' | 'success' | 'failed' | 'cancelled'
          receipt_id?: string | null
          internal_notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      invoices: {
        Row: {
          id: string
          invoice_number: string
          customer_id: string | null
          description: string | null
          amount: number
          tax: number
          discount: number
          total_amount: number
          due_date: string | null
          status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
          paid_at: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          invoice_number: string
          customer_id?: string | null
          description?: string | null
          amount: number
          tax?: number
          discount?: number
          total_amount: number
          due_date?: string | null
          status?: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
          paid_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          invoice_number?: string
          customer_id?: string | null
          description?: string | null
          amount?: number
          tax?: number
          discount?: number
          total_amount?: number
          due_date?: string | null
          status?: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
          paid_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      receipts: {
        Row: {
          id: string
          receipt_number: string
          payment_id: string | null
          transaction_id: string | null
          customer_name: string | null
          amount: number
          currency: string
          payment_method: string | null
          date: string
          status: 'pending' | 'success' | 'failed' | 'cancelled'
          pdf_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          receipt_number: string
          payment_id?: string | null
          transaction_id?: string | null
          customer_name?: string | null
          amount: number
          currency?: string
          payment_method?: string | null
          date?: string
          status?: 'pending' | 'success' | 'failed' | 'cancelled'
          pdf_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          receipt_number?: string
          payment_id?: string | null
          transaction_id?: string | null
          customer_name?: string | null
          amount?: number
          currency?: string
          payment_method?: string | null
          date?: string
          status?: 'pending' | 'success' | 'failed' | 'cancelled'
          pdf_url?: string | null
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: 'payment_success' | 'payment_failed' | 'invoice_created' | 'receipt' | 'weekly_summary' | 'monthly_summary' | 'password_reset' | 'email_verification'
          title: string
          message: string | null
          is_read: boolean
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: 'payment_success' | 'payment_failed' | 'invoice_created' | 'receipt' | 'weekly_summary' | 'monthly_summary' | 'password_reset' | 'email_verification'
          title: string
          message?: string | null
          is_read?: boolean
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'payment_success' | 'payment_failed' | 'invoice_created' | 'receipt' | 'weekly_summary' | 'monthly_summary' | 'password_reset' | 'email_verification'
          title?: string
          message?: string | null
          is_read?: boolean
          metadata?: Json | null
          created_at?: string
        }
      }
      webhook_events: {
        Row: {
          id: string
          event_type: 'payment_success' | 'payment_failed' | 'transfer_success' | 'transfer_failed' | 'charge_success' | 'charge_failed'
          payload: Json
          processed: boolean
          processed_at: string | null
          error_message: string | null
          created_at: string
        }
        Insert: {
          id?: string
          event_type: 'payment_success' | 'payment_failed' | 'transfer_success' | 'transfer_failed' | 'charge_success' | 'charge_failed'
          payload: Json
          processed?: boolean
          processed_at?: string | null
          error_message?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          event_type?: 'payment_success' | 'payment_failed' | 'transfer_success' | 'transfer_failed' | 'charge_success' | 'charge_failed'
          payload?: Json
          processed?: boolean
          processed_at?: string | null
          error_message?: string | null
          created_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          table_name: string | null
          record_id: string | null
          old_values: Json | null
          new_values: Json | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          table_name?: string | null
          record_id?: string | null
          old_values?: Json | null
          new_values?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          table_name?: string | null
          record_id?: string | null
          old_values?: Json | null
          new_values?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
      settings: {
        Row: {
          id: string
          key: string
          value: Json
          description: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          value: Json
          description?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          value?: Json
          description?: string | null
          updated_at?: string
        }
      }
      payment_providers: {
        Row: {
          id: string
          name: string
          slug: string
          provider_type: 'paystack' | 'payhero' | 'mpesa' | 'flutterwave' | 'interswitch'
          logo_url: string | null
          api_public_key: string | null
          api_secret_key: string | null
          api_environment: 'test' | 'live'
          webhook_secret: string | null
          merchant_id: string | null
          is_active: boolean
          is_default: boolean
          balance: number
          currency: string
          last_balance_check: string | null
          config: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          provider_type: 'paystack' | 'payhero' | 'mpesa' | 'flutterwave' | 'interswitch'
          logo_url?: string | null
          api_public_key?: string | null
          api_secret_key?: string | null
          api_environment?: 'test' | 'live'
          webhook_secret?: string | null
          merchant_id?: string | null
          is_active?: boolean
          is_default?: boolean
          balance?: number
          currency?: string
          last_balance_check?: string | null
          config?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          provider_type?: 'paystack' | 'payhero' | 'mpesa' | 'flutterwave' | 'interswitch'
          logo_url?: string | null
          api_public_key?: string | null
          api_secret_key?: string | null
          api_environment?: 'test' | 'live'
          webhook_secret?: string | null
          merchant_id?: string | null
          is_active?: boolean
          is_default?: boolean
          balance?: number
          currency?: string
          last_balance_check?: string | null
          config?: Json
          created_at?: string
          updated_at?: string
        }
      }
      files: {
        Row: {
          id: string
          name: string
          bucket: string
          path: string
          size: number | null
          mime_type: string | null
          metadata: Json | null
          uploaded_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          bucket: string
          path: string
          size?: number | null
          mime_type?: string | null
          metadata?: Json | null
          uploaded_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          bucket?: string
          path?: string
          size?: number | null
          mime_type?: string | null
          metadata?: Json | null
          uploaded_by?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      payment_status: 'pending' | 'success' | 'failed' | 'cancelled'
      payment_link_type: 'one_time' | 'recurring'
      invoice_status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
      notification_type: 'payment_success' | 'payment_failed' | 'invoice_created' | 'receipt' | 'weekly_summary' | 'monthly_summary' | 'password_reset' | 'email_verification'
      webhook_event_type: 'payment_success' | 'payment_failed' | 'transfer_success' | 'transfer_failed' | 'charge_success' | 'charge_failed'
    }
  }
}
