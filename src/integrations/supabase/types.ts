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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      accommodation_assignments: {
        Row: {
          accommodation_id: string
          created_at: string
          guest_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          accommodation_id: string
          created_at?: string
          guest_name: string
          id?: string
        }
        Update: {
          accommodation_id?: string
          created_at?: string
          guest_name?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "accommodation_assignments_accommodation_id_fkey"
            columns: ["accommodation_id"]
            isOneToOne: false
            referencedRelation: "wedding_accommodations"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_access_tokens: {
        Row: {
          created_at: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          token: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          token?: string
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string
          id: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          user_id?: string | null
        }
        Relationships: []
      }
      ai_usage_tracking: {
        Row: {
          created_at: string | null
          id: string
          last_prompt_date: string | null
          prompts_used_today: number | null
          session_id: string
          total_prompts: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          last_prompt_date?: string | null
          prompts_used_today?: number | null
          session_id: string
          total_prompts?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          last_prompt_date?: string | null
          prompts_used_today?: number | null
          session_id?: string
          total_prompts?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      ai_wedding_conversations: {
        Row: {
          created_at: string | null
          id: string
          messages: NonNullable<Json>
          session_id: string
          updated_at: string | null
          user_id: string | null
          wedding_context: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          messages?: NonNullable<Json>
          session_id: string
          updated_at?: string | null
          user_id?: string | null
          wedding_context?: Json | null
        }
        Update: {
          created_at?: string | null
          id?: string
          messages?: NonNullable<Json>
          session_id?: string
          updated_at?: string | null
          user_id?: string | null
          wedding_context?: Json | null
        }
        Relationships: []
      }
      apres_jour_j_manuel: {
        Row: {
          category: string
          completed: boolean
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          position: number
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          completed?: boolean
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          position?: number
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          completed?: boolean
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          position?: number
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      apres_jour_j_share_tokens: {
        Row: {
          checklist_id: string
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          name: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checklist_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          token: string
          updated_at?: string
        }
        Update: {
          checklist_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      avant_jour_j_share_tokens: {
        Row: {
          checklist_id: string
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          name: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checklist_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          token: string
          updated_at?: string
        }
        Update: {
          checklist_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          audience: string
          background_image_url: string | null
          category: string | null
          content: string | null
          created_at: string
          custom_styles: string | null
          featured: boolean
          h1_title: string | null
          h2_titles: Json | null
          id: string
          language: string
          meta_description: string | null
          meta_title: string | null
          order_index: number
          published_at: string | null
          slug: string
          status: Database["public"]["Enums"]["blog_status"]
          subtitle: string | null
          tags: Json | null
          title: string
          translation_of: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          audience?: string
          background_image_url?: string | null
          category?: string | null
          content?: string | null
          created_at?: string
          custom_styles?: string | null
          featured?: boolean
          h1_title?: string | null
          h2_titles?: Json | null
          id?: string
          language?: string
          meta_description?: string | null
          meta_title?: string | null
          order_index?: number
          published_at?: string | null
          slug: string
          status?: Database["public"]["Enums"]["blog_status"]
          subtitle?: string | null
          tags?: Json | null
          title: string
          translation_of?: string | null
          updated_at?: string | null
        }
        Update: {
          audience?: string
          background_image_url?: string | null
          category?: string | null
          content?: string | null
          created_at?: string
          custom_styles?: string | null
          featured?: boolean
          h1_title?: string | null
          h2_titles?: Json | null
          id?: string
          language?: string
          meta_description?: string | null
          meta_title?: string | null
          order_index?: number
          published_at?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["blog_status"]
          subtitle?: string | null
          tags?: Json | null
          title?: string
          translation_of?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_translation_of_fkey"
            columns: ["translation_of"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets_dashboard: {
        Row: {
          breakdown: NonNullable<Json>
          created_at: string
          guests_count: number
          id: string
          project_id: string | null
          region: string
          season: string
          selected_vendors: string[]
          service_level: string
          total_budget: number
          updated_at: string
          user_id: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          breakdown: NonNullable<Json>
          created_at?: string
          guests_count: number
          id?: string
          project_id?: string | null
          region: string
          season: string
          selected_vendors: string[]
          service_level: string
          total_budget: number
          updated_at?: string
          user_id: string
          wedding_id?: string | null
        }
        Update: {
          breakdown?: NonNullable<Json>
          created_at?: string
          guests_count?: number
          id?: string
          project_id?: string | null
          region?: string
          season?: string
          selected_vendors?: string[]
          service_level?: string
          total_budget?: number
          updated_at?: string
          user_id?: string
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budgets_dashboard_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budgets_dashboard_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets_detail: {
        Row: {
          actual: number | null
          category_name: string
          created_at: string
          deposit: number | null
          estimated: number | null
          id: string
          item_id: string
          item_name: string
          payment_note: string | null
          payment_schedule: NonNullable<Json>
          quantity: number
          remaining: number | null
          unit_price: number
          updated_at: string
          user_id: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          actual?: number | null
          category_name: string
          created_at?: string
          deposit?: number | null
          estimated?: number | null
          id?: string
          item_id: string
          item_name: string
          payment_note?: string | null
          payment_schedule?: NonNullable<Json>
          quantity?: number
          remaining?: number | null
          unit_price?: number
          updated_at?: string
          user_id: string
          wedding_id?: string | null
        }
        Update: {
          actual?: number | null
          category_name?: string
          created_at?: string
          deposit?: number | null
          estimated?: number | null
          id?: string
          item_id?: string
          item_name?: string
          payment_note?: string | null
          payment_schedule?: NonNullable<Json>
          quantity?: number
          remaining?: number | null
          unit_price?: number
          updated_at?: string
          user_id?: string
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budgets_detail_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      carnet_adresses_requests: {
        Row: {
          budget_approximatif: string | null
          categories_prestataires: Json | null
          commentaires: string | null
          consent_contact: boolean | null
          created_at: string
          date_mariage: string | null
          email: string
          id: string
          nombre_invites: string | null
          region: string | null
          source_lieu: string | null
          style_recherche: string | null
          type_selection: string | null
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          budget_approximatif?: string | null
          categories_prestataires?: Json | null
          commentaires?: string | null
          consent_contact?: boolean | null
          created_at?: string
          date_mariage?: string | null
          email: string
          id?: string
          nombre_invites?: string | null
          region?: string | null
          source_lieu?: string | null
          style_recherche?: string | null
          type_selection?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          budget_approximatif?: string | null
          categories_prestataires?: Json | null
          commentaires?: string | null
          consent_contact?: boolean | null
          created_at?: string
          date_mariage?: string | null
          email?: string
          id?: string
          nombre_invites?: string | null
          region?: string | null
          source_lieu?: string | null
          style_recherche?: string | null
          type_selection?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      checklist_mariage_manuel: {
        Row: {
          category: string
          completed: boolean
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          position: number
          priority: string
          responsible: string | null
          source_vendor_id: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          completed?: boolean
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          position?: number
          priority?: string
          responsible?: string | null
          source_vendor_id?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
          wedding_id?: string | null
        }
        Update: {
          category?: string
          completed?: boolean
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          position?: number
          priority?: string
          responsible?: string | null
          source_vendor_id?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "checklist_mariage_manuel_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_requests: {
        Row: {
          created_at: string | null
          email: string
          id: string
          message: string
          phone: string | null
          status: string
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          message: string
          phone?: string | null
          status?: string
          type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          message?: string
          phone?: string | null
          status?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      coordination_documents: {
        Row: {
          assigned_to: string | null
          category: string | null
          coordination_id: string
          created_at: string
          description: string | null
          file_path: string | null
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          mime_type: string | null
          source_document_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          category?: string | null
          coordination_id: string
          created_at?: string
          description?: string | null
          file_path?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          mime_type?: string | null
          source_document_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          category?: string | null
          coordination_id?: string
          created_at?: string
          description?: string | null
          file_path?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          mime_type?: string | null
          source_document_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coordination_documents_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "coordination_team"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coordination_documents_coordination_id_fkey"
            columns: ["coordination_id"]
            isOneToOne: false
            referencedRelation: "wedding_coordination"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coordination_documents_source_document_id_fkey"
            columns: ["source_document_id"]
            isOneToOne: false
            referencedRelation: "wedding_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      coordination_parameters: {
        Row: {
          created_at: string
          id: string
          name: string
          parameters: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          parameters?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          parameters?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      coordination_pinterest: {
        Row: {
          coordination_id: string
          created_at: string
          description: string | null
          id: string
          pinterest_url: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          coordination_id: string
          created_at?: string
          description?: string | null
          id?: string
          pinterest_url: string
          title: string
          updated_at?: string
        }
        Update: {
          coordination_id?: string
          created_at?: string
          description?: string | null
          id?: string
          pinterest_url?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coordination_pinterest_coordination_id_fkey"
            columns: ["coordination_id"]
            isOneToOne: false
            referencedRelation: "wedding_coordination"
            referencedColumns: ["id"]
          },
        ]
      }
      coordination_planning: {
        Row: {
          assigned_to: Json | null
          category: string
          completed_at: string | null
          coordination_id: string
          created_at: string
          description: string | null
          duration: number | null
          end_time: string | null
          event_day: string
          id: string
          is_ai_generated: boolean | null
          parallel_group: string | null
          position: number | null
          priority: string | null
          start_time: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: Json | null
          category?: string
          completed_at?: string | null
          coordination_id: string
          created_at?: string
          description?: string | null
          duration?: number | null
          end_time?: string | null
          event_day?: string
          id?: string
          is_ai_generated?: boolean | null
          parallel_group?: string | null
          position?: number | null
          priority?: string | null
          start_time?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: Json | null
          category?: string
          completed_at?: string | null
          coordination_id?: string
          created_at?: string
          description?: string | null
          duration?: number | null
          end_time?: string | null
          event_day?: string
          id?: string
          is_ai_generated?: boolean | null
          parallel_group?: string | null
          position?: number | null
          priority?: string | null
          start_time?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coordination_planning_coordination_id_fkey"
            columns: ["coordination_id"]
            isOneToOne: false
            referencedRelation: "wedding_coordination"
            referencedColumns: ["id"]
          },
        ]
      }
      coordination_team: {
        Row: {
          coordination_id: string
          created_at: string
          email: string | null
          id: string
          instagram: string | null
          name: string
          notes: string | null
          phone: string | null
          photo_url: string | null
          prestataire_id: string | null
          role: string
          source_vendor_id: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          coordination_id: string
          created_at?: string
          email?: string | null
          id?: string
          instagram?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          photo_url?: string | null
          prestataire_id?: string | null
          role: string
          source_vendor_id?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          coordination_id?: string
          created_at?: string
          email?: string | null
          id?: string
          instagram?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          photo_url?: string | null
          prestataire_id?: string | null
          role?: string
          source_vendor_id?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coordination_team_coordination_id_fkey"
            columns: ["coordination_id"]
            isOneToOne: false
            referencedRelation: "wedding_coordination"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coordination_team_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
        ]
      }
      couple_formulaire: {
        Row: {
          category: string
          default_value: string | null
          id: string
          input_type: Database["public"]["Enums"]["input_type"]
          options: Json | null
          question_label: string
          question_order: number
          question_title: string
        }
        ComputedFields: never
        Insert: {
          category: string
          default_value?: string | null
          id?: string
          input_type: Database["public"]["Enums"]["input_type"]
          options?: Json | null
          question_label: string
          question_order: number
          question_title: string
        }
        Update: {
          category?: string
          default_value?: string | null
          id?: string
          input_type?: Database["public"]["Enums"]["input_type"]
          options?: Json | null
          question_label?: string
          question_order?: number
          question_title?: string
        }
        Relationships: []
      }
      custom_pages: {
        Row: {
          created_at: string
          description: string | null
          id: string
          iframe_code: string
          is_active: boolean
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          iframe_code: string
          is_active?: boolean
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          iframe_code?: string
          is_active?: boolean
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      dashboard_share_tokens: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          expires_at: string | null
          filter_role: string | null
          id: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          expires_at?: string | null
          filter_role?: string | null
          id?: string
          token: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          expires_at?: string | null
          filter_role?: string | null
          id?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      demo_registrations: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          job_title: string
          rgpd_consent: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          job_title: string
          rgpd_consent?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          job_title?: string
          rgpd_consent?: boolean
        }
        Relationships: []
      }
      devis_analyses: {
        Row: {
          categorie: string
          commentaire: string | null
          created_at: string
          email: string
          file_path: string | null
          id: string
          statut: string
        }
        ComputedFields: never
        Insert: {
          categorie: string
          commentaire?: string | null
          created_at?: string
          email: string
          file_path?: string | null
          id?: string
          statut?: string
        }
        Update: {
          categorie?: string
          commentaire?: string | null
          created_at?: string
          email?: string
          file_path?: string | null
          id?: string
          statut?: string
        }
        Relationships: []
      }
      devis_professionnels: {
        Row: {
          created_at: string
          email_client: string
          email_professionnel: string
          fichier_nom: string
          fichier_taille: number
          fichier_url: string
          id: string
          message: string | null
          nom_professionnel: string
          statut: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_client: string
          email_professionnel: string
          fichier_nom: string
          fichier_taille: number
          fichier_url: string
          id?: string
          message?: string | null
          nom_professionnel: string
          statut?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email_client?: string
          email_professionnel?: string
          fichier_nom?: string
          fichier_taille?: number
          fichier_url?: string
          id?: string
          message?: string | null
          nom_professionnel?: string
          statut?: string
          updated_at?: string
        }
        Relationships: []
      }
      ebook_purchases: {
        Row: {
          access_token: string
          amount_paid: number
          created_at: string
          email: string
          guide_slug: string
          id: string
          stripe_session_id: string | null
        }
        ComputedFields: never
        Insert: {
          access_token: string
          amount_paid: number
          created_at?: string
          email: string
          guide_slug: string
          id?: string
          stripe_session_id?: string | null
        }
        Update: {
          access_token?: string
          amount_paid?: number
          created_at?: string
          email?: string
          guide_slug?: string
          id?: string
          stripe_session_id?: string | null
        }
        Relationships: []
      }
      generated_planning: {
        Row: {
          created_at: string
          form_responses: NonNullable<Json>
          id: string
          planning_blocks: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          form_responses?: NonNullable<Json>
          id?: string
          planning_blocks?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          form_responses?: NonNullable<Json>
          id?: string
          planning_blocks?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      generated_tasks: {
        Row: {
          category: string
          completed: boolean | null
          created_at: string | null
          description: string | null
          due_date: string | null
          id: string
          label: string
          position: number
          priority: string | null
          quiz_result_id: string | null
          updated_at: string | null
          user_id: string | null
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          completed?: boolean | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          label: string
          position: number
          priority?: string | null
          quiz_result_id?: string | null
          updated_at?: string | null
          user_id?: string | null
          wedding_id?: string | null
        }
        Update: {
          category?: string
          completed?: boolean | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          label?: string
          position?: number
          priority?: string | null
          quiz_result_id?: string | null
          updated_at?: string | null
          user_id?: string | null
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "generated_tasks_quiz_result_id_fkey"
            columns: ["quiz_result_id"]
            isOneToOne: false
            referencedRelation: "user_quiz_results"
            referencedColumns: ["id"]
          },
        ]
      }
      google_maps_urls: {
        Row: {
          categorie: string
          created_at: string
          error_message: string | null
          id: string
          processed_at: string | null
          status: string
          url: string
        }
        ComputedFields: never
        Insert: {
          categorie?: string
          created_at?: string
          error_message?: string | null
          id?: string
          processed_at?: string | null
          status?: string
          url: string
        }
        Update: {
          categorie?: string
          created_at?: string
          error_message?: string | null
          id?: string
          processed_at?: string | null
          status?: string
          url?: string
        }
        Relationships: []
      }
      guest_album_media: {
        Row: {
          album_id: string
          created_at: string
          duration_seconds: number | null
          file_size: number
          id: string
          is_hidden: boolean
          kind: string
          mime_type: string
          storage_path: string
          thumb_path: string | null
          uploader_name: string | null
        }
        ComputedFields: never
        Insert: {
          album_id: string
          created_at?: string
          duration_seconds?: number | null
          file_size?: number
          id?: string
          is_hidden?: boolean
          kind?: string
          mime_type: string
          storage_path: string
          thumb_path?: string | null
          uploader_name?: string | null
        }
        Update: {
          album_id?: string
          created_at?: string
          duration_seconds?: number | null
          file_size?: number
          id?: string
          is_hidden?: boolean
          kind?: string
          mime_type?: string
          storage_path?: string
          thumb_path?: string | null
          uploader_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guest_album_media_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "guest_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_album_upload_events: {
        Row: {
          album_id: string
          created_at: string
          fingerprint: string
          id: string
        }
        ComputedFields: never
        Insert: {
          album_id: string
          created_at?: string
          fingerprint: string
          id?: string
        }
        Update: {
          album_id?: string
          created_at?: string
          fingerprint?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_album_upload_events_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "guest_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_albums: {
        Row: {
          bytes_limit: number
          created_at: string
          expires_at: string
          id: string
          is_active: boolean
          media_limit: number
          share_token: string
          title: string
          updated_at: string
          user_id: string
          wedding_id: string | null
          welcome_message: string | null
        }
        ComputedFields: never
        Insert: {
          bytes_limit?: number
          created_at?: string
          expires_at?: string
          id?: string
          is_active?: boolean
          media_limit?: number
          share_token: string
          title?: string
          updated_at?: string
          user_id: string
          wedding_id?: string | null
          welcome_message?: string | null
        }
        Update: {
          bytes_limit?: number
          created_at?: string
          expires_at?: string
          id?: string
          is_active?: boolean
          media_limit?: number
          share_token?: string
          title?: string
          updated_at?: string
          user_id?: string
          wedding_id?: string | null
          welcome_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guest_albums_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      immersion_feedback: {
        Row: {
          comment: string | null
          created_at: string
          email: string | null
          first_name: string | null
          id: string
          rating_ambiance: number
          rating_overall: number
          rating_recommend: number
          rating_vendors: number
          rating_welcome: number
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          rating_ambiance: number
          rating_overall: number
          rating_recommend: number
          rating_vendors: number
          rating_welcome: number
        }
        Update: {
          comment?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          rating_ambiance?: number
          rating_overall?: number
          rating_recommend?: number
          rating_vendors?: number
          rating_welcome?: number
        }
        Relationships: []
      }
      immersion_leads: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          message: string | null
          phone: string | null
          vendor_name: string
          vendor_slug: string
          wants_quote: boolean
          wedding_date: string | null
          wedding_location: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          message?: string | null
          phone?: string | null
          vendor_name: string
          vendor_slug: string
          wants_quote?: boolean
          wedding_date?: string | null
          wedding_location?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          message?: string | null
          phone?: string | null
          vendor_name?: string
          vendor_slug?: string
          wants_quote?: boolean
          wedding_date?: string | null
          wedding_location?: string | null
        }
        Relationships: []
      }
      immersion_qr_codes: {
        Row: {
          created_at: string
          id: string
          label: string
          last_scanned_at: string | null
          scan_count: number
          slug: string
          target_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          last_scanned_at?: string | null
          scan_count?: number
          slug: string
          target_url: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          last_scanned_at?: string | null
          scan_count?: number
          slug?: string
          target_url?: string
          updated_at?: string
        }
        Relationships: []
      }
      instagram_highlights: {
        Row: {
          active: boolean
          caption: string | null
          context: string
          created_at: string
          display_order: number
          id: string
          image_url: string
          instagram_url: string
          prestataire_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          caption?: string | null
          context?: string
          created_at?: string
          display_order?: number
          id?: string
          image_url: string
          instagram_url: string
          prestataire_id?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          caption?: string | null
          context?: string
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          instagram_url?: string
          prestataire_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "instagram_highlights_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_rows"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_call_nonces: {
        Row: {
          created_at: string
          function_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          function_name: string
          id?: string
        }
        Update: {
          created_at?: string
          function_name?: string
          id?: string
        }
        Relationships: []
      }
      jour_m_reservations: {
        Row: {
          admin_notes: string | null
          budget: string | null
          contact_jour_j: Json | null
          created_at: string
          current_organization: string
          delegation_tasks: string | null
          deroulement_mariage: string | null
          documents_links: string | null
          email: string
          first_name: string
          guest_count: number
          hear_about_us: string | null
          id: string
          last_name: string
          partner_name: string | null
          phone: string
          prestataires_reserves: Json | null
          processed_at: string | null
          processed_by: string | null
          services_souhaites: Json | null
          specific_needs: string | null
          status: string | null
          updated_at: string
          uploaded_files: Json | null
          wedding_date: string
          wedding_location: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          budget?: string | null
          contact_jour_j?: Json | null
          created_at?: string
          current_organization: string
          delegation_tasks?: string | null
          deroulement_mariage?: string | null
          documents_links?: string | null
          email: string
          first_name: string
          guest_count: number
          hear_about_us?: string | null
          id?: string
          last_name: string
          partner_name?: string | null
          phone: string
          prestataires_reserves?: Json | null
          processed_at?: string | null
          processed_by?: string | null
          services_souhaites?: Json | null
          specific_needs?: string | null
          status?: string | null
          updated_at?: string
          uploaded_files?: Json | null
          wedding_date: string
          wedding_location: string
        }
        Update: {
          admin_notes?: string | null
          budget?: string | null
          contact_jour_j?: Json | null
          created_at?: string
          current_organization?: string
          delegation_tasks?: string | null
          deroulement_mariage?: string | null
          documents_links?: string | null
          email?: string
          first_name?: string
          guest_count?: number
          hear_about_us?: string | null
          id?: string
          last_name?: string
          partner_name?: string | null
          phone?: string
          prestataires_reserves?: Json | null
          processed_at?: string | null
          processed_by?: string | null
          services_souhaites?: Json | null
          specific_needs?: string | null
          status?: string | null
          updated_at?: string
          uploaded_files?: Json | null
          wedding_date?: string
          wedding_location?: string
        }
        Relationships: []
      }
      paiement_accompagnement: {
        Row: {
          created_at: string
          date_mariage: string
          devise: string | null
          email: string
          id: string
          montant: number | null
          nom_complet: string
          notes: string | null
          statut: string
          stripe_payment_id: string | null
          stripe_subscription_id: string | null
          telephone_whatsapp: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_mariage: string
          devise?: string | null
          email: string
          id?: string
          montant?: number | null
          nom_complet: string
          notes?: string | null
          statut?: string
          stripe_payment_id?: string | null
          stripe_subscription_id?: string | null
          telephone_whatsapp: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date_mariage?: string
          devise?: string | null
          email?: string
          id?: string
          montant?: number | null
          nom_complet?: string
          notes?: string | null
          statut?: string
          stripe_payment_id?: string | null
          stripe_subscription_id?: string | null
          telephone_whatsapp?: string
          updated_at?: string
        }
        Relationships: []
      }
      partnership_requests: {
        Row: {
          company_name: string | null
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          phone: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      pense_bete: {
        Row: {
          content: string
          coordination_id: string | null
          created_at: string
          id: string
          is_checked: boolean
          position: number
          updated_at: string
          user_id: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          coordination_id?: string | null
          created_at?: string
          id?: string
          is_checked?: boolean
          position?: number
          updated_at?: string
          user_id: string
          wedding_id?: string | null
        }
        Update: {
          content?: string
          coordination_id?: string | null
          created_at?: string
          id?: string
          is_checked?: boolean
          position?: number
          updated_at?: string
          user_id?: string
          wedding_id?: string | null
        }
        Relationships: []
      }
      performance_metrics: {
        Row: {
          created_at: string | null
          device_type: string | null
          id: string
          metric_name: string
          metric_value: number
          page_path: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          device_type?: string | null
          id?: string
          metric_name: string
          metric_value: number
          page_path: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string | null
          device_type?: string | null
          id?: string
          metric_name?: string
          metric_value?: number
          page_path?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      planning_apres_jour_j: {
        Row: {
          category: string | null
          completed_tasks: NonNullable<Json>
          created_at: string
          icon: string | null
          id: string
          original_text: string
          tasks: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          completed_tasks?: NonNullable<Json>
          created_at?: string
          icon?: string | null
          id?: string
          original_text: string
          tasks?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          completed_tasks?: NonNullable<Json>
          created_at?: string
          icon?: string | null
          id?: string
          original_text?: string
          tasks?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      planning_avant_jour_j: {
        Row: {
          category: string | null
          completed_tasks: NonNullable<Json>
          created_at: string
          icon: string | null
          id: string
          original_text: string
          tasks: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          completed_tasks?: NonNullable<Json>
          created_at?: string
          icon?: string | null
          id?: string
          original_text: string
          tasks?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          completed_tasks?: NonNullable<Json>
          created_at?: string
          icon?: string | null
          id?: string
          original_text?: string
          tasks?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      planning_questions: {
        Row: {
          categorie: string
          created_at: string
          duree_minutes: number | null
          id: string
          label: string
          label_affichage_front: string | null
          option_name: string
          options: Json | null
          ordre_affichage: number
          type: string
          updated_at: string
          visible_si: Json | null
        }
        ComputedFields: never
        Insert: {
          categorie: string
          created_at?: string
          duree_minutes?: number | null
          id?: string
          label: string
          label_affichage_front?: string | null
          option_name: string
          options?: Json | null
          ordre_affichage: number
          type: string
          updated_at?: string
          visible_si?: Json | null
        }
        Update: {
          categorie?: string
          created_at?: string
          duree_minutes?: number | null
          id?: string
          label?: string
          label_affichage_front?: string | null
          option_name?: string
          options?: Json | null
          ordre_affichage?: number
          type?: string
          updated_at?: string
          visible_si?: Json | null
        }
        Relationships: []
      }
      planning_reponses_utilisateur: {
        Row: {
          date_creation: string
          email: string | null
          id: string
          planning_genere: Json | null
          reponses: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          date_creation?: string
          email?: string | null
          id?: string
          planning_genere?: Json | null
          reponses?: NonNullable<Json>
          user_id: string
        }
        Update: {
          date_creation?: string
          email?: string | null
          id?: string
          planning_genere?: Json | null
          reponses?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      planning_share_tokens: {
        Row: {
          coordination_id: string
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          name: string
          roles_filter: Json | null
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          coordination_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          roles_filter?: Json | null
          token: string
          updated_at?: string
        }
        Update: {
          coordination_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          roles_filter?: Json | null
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "planning_share_tokens_coordination_id_fkey"
            columns: ["coordination_id"]
            isOneToOne: false
            referencedRelation: "wedding_coordination"
            referencedColumns: ["id"]
          },
        ]
      }
      prestataires: {
        Row: {
          accord_cgv: boolean | null
          accord_referencement: boolean | null
          assurance_nom: string | null
          capacite_invites: number | null
          categorie: Database["public"]["Enums"]["prestataire_categorie"] | null
          categorie_lieu: string | null
          commentaires_internes: string | null
          created_at: string
          date_derniere_contact: string | null
          description: string | null
          email: string | null
          hebergement_inclus: boolean | null
          id: string
          latitude: number | null
          longitude: number | null
          nom: string
          nombre_couchages: number | null
          prix_a_partir_de: number | null
          prix_minimum: number | null
          prix_par_personne: number | null
          region: Database["public"]["Enums"]["region_france"] | null
          responsable_bio: string | null
          responsable_nom: string | null
          siret: string | null
          site_web: string | null
          status_crm: Database["public"]["Enums"]["prestataire_status"] | null
          styles: Json | null
          telephone: string | null
          timeline_actions: Json | null
          updated_at: string
          ville: string | null
          visible: boolean | null
        }
        ComputedFields: never
        Insert: {
          accord_cgv?: boolean | null
          accord_referencement?: boolean | null
          assurance_nom?: string | null
          capacite_invites?: number | null
          categorie?:
            | Database["public"]["Enums"]["prestataire_categorie"]
            | null
          categorie_lieu?: string | null
          commentaires_internes?: string | null
          created_at?: string
          date_derniere_contact?: string | null
          description?: string | null
          email?: string | null
          hebergement_inclus?: boolean | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          nom: string
          nombre_couchages?: number | null
          prix_a_partir_de?: number | null
          prix_minimum?: number | null
          prix_par_personne?: number | null
          region?: Database["public"]["Enums"]["region_france"] | null
          responsable_bio?: string | null
          responsable_nom?: string | null
          siret?: string | null
          site_web?: string | null
          status_crm?: Database["public"]["Enums"]["prestataire_status"] | null
          styles?: Json | null
          telephone?: string | null
          timeline_actions?: Json | null
          updated_at?: string
          ville?: string | null
          visible?: boolean | null
        }
        Update: {
          accord_cgv?: boolean | null
          accord_referencement?: boolean | null
          assurance_nom?: string | null
          capacite_invites?: number | null
          categorie?:
            | Database["public"]["Enums"]["prestataire_categorie"]
            | null
          categorie_lieu?: string | null
          commentaires_internes?: string | null
          created_at?: string
          date_derniere_contact?: string | null
          description?: string | null
          email?: string | null
          hebergement_inclus?: boolean | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          nom?: string
          nombre_couchages?: number | null
          prix_a_partir_de?: number | null
          prix_minimum?: number | null
          prix_par_personne?: number | null
          region?: Database["public"]["Enums"]["region_france"] | null
          responsable_bio?: string | null
          responsable_nom?: string | null
          siret?: string | null
          site_web?: string | null
          status_crm?: Database["public"]["Enums"]["prestataire_status"] | null
          styles?: Json | null
          telephone?: string | null
          timeline_actions?: Json | null
          updated_at?: string
          ville?: string | null
          visible?: boolean | null
        }
        Relationships: []
      }
      prestataires_brochures: {
        Row: {
          created_at: string
          filename: string | null
          id: string
          prestataire_id: string
          size: number | null
          type: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filename?: string | null
          id?: string
          prestataire_id: string
          size?: number | null
          type?: string | null
          url: string
        }
        Update: {
          created_at?: string
          filename?: string | null
          id?: string
          prestataire_id?: string
          size?: number | null
          type?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_brochures_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
        ]
      }
      prestataires_brochures_preprod: {
        Row: {
          created_at: string
          filename: string | null
          id: string
          prestataire_id: string
          size: number | null
          type: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filename?: string | null
          id?: string
          prestataire_id: string
          size?: number | null
          type?: string | null
          url: string
        }
        Update: {
          created_at?: string
          filename?: string | null
          id?: string
          prestataire_id?: string
          size?: number | null
          type?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_brochures_preprod_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_rows"
            referencedColumns: ["id"]
          },
        ]
      }
      prestataires_documents_preprod: {
        Row: {
          created_at: string
          filename: string | null
          id: string
          item_id: string
          size: number | null
          type: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filename?: string | null
          id?: string
          item_id: string
          size?: number | null
          type?: string | null
          url: string
        }
        Update: {
          created_at?: string
          filename?: string | null
          id?: string
          item_id?: string
          size?: number | null
          type?: string | null
          url?: string
        }
        Relationships: []
      }
      prestataires_meta: {
        Row: {
          created_at: string
          id: number
          meta_key: string | null
          meta_value: string | null
          prestataire_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          meta_key?: string | null
          meta_value?: string | null
          prestataire_id?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          meta_key?: string | null
          meta_value?: string | null
          prestataire_id?: string | null
        }
        Relationships: []
      }
      prestataires_photos: {
        Row: {
          created_at: string
          filename: string | null
          id: string
          ordre: number | null
          prestataire_id: string
          principale: boolean | null
          size: number | null
          type: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filename?: string | null
          id?: string
          ordre?: number | null
          prestataire_id: string
          principale?: boolean | null
          size?: number | null
          type?: string | null
          url: string
        }
        Update: {
          created_at?: string
          filename?: string | null
          id?: string
          ordre?: number | null
          prestataire_id?: string
          principale?: boolean | null
          size?: number | null
          type?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_photos_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
        ]
      }
      prestataires_photos_preprod: {
        Row: {
          created_at: string
          filename: string | null
          id: string
          is_cover: boolean | null
          ordre: number | null
          prestataire_id: string
          principale: boolean | null
          size: number | null
          thumbnail_url: string | null
          type: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filename?: string | null
          id?: string
          is_cover?: boolean | null
          ordre?: number | null
          prestataire_id: string
          principale?: boolean | null
          size?: number | null
          thumbnail_url?: string | null
          type?: string | null
          url: string
        }
        Update: {
          created_at?: string
          filename?: string | null
          id?: string
          is_cover?: boolean | null
          ordre?: number | null
          prestataire_id?: string
          principale?: boolean | null
          size?: number | null
          thumbnail_url?: string | null
          type?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_photos_preprod_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_rows"
            referencedColumns: ["id"]
          },
        ]
      }
      prestataires_rows: {
        Row: {
          accord_cgv: boolean | null
          accord_referencement: boolean | null
          assurance_nom: string | null
          avantage_propose: string | null
          capacite_invites: number | null
          categorie: Database["public"]["Enums"]["prestataire_categorie"] | null
          categorie_lieu: string | null
          created_at: string
          date_derniere_contact: string | null
          description: string | null
          description_more: string | null
          email: string | null
          featured: boolean | null
          first_price_package: number | null
          first_price_package_description: string | null
          first_price_package_name: string | null
          fourth_price_package: number | null
          fourth_price_package_description: string | null
          fourth_price_package_name: string | null
          google_business_url: string | null
          google_place_id: string | null
          google_rating: number | null
          google_reviews_count: number | null
          hebergement_inclus: boolean | null
          id: string
          instagram: string | null
          latitude: number | null
          longitude: number | null
          nom: string
          nombre_couchages: number | null
          owner_user_id: string | null
          partner: boolean | null
          pays: string | null
          photo_portrait_url: string | null
          prix_a_partir_de: number | null
          prix_minimum: number | null
          prix_par_personne: number | null
          regions: Json | null
          responsable_bio: string | null
          responsable_nom: string | null
          second_price_package: number | null
          second_price_package_description: string | null
          second_price_package_name: string | null
          show_brochures: boolean | null
          show_contact_form: boolean | null
          show_description: boolean | null
          show_photos: boolean | null
          show_prices: boolean | null
          show_responsable: boolean | null
          siret: string | null
          site_web: string | null
          slug: string | null
          source_inscription: string | null
          status_crm: Database["public"]["Enums"]["prestataire_status"] | null
          styles: Json | null
          telephone: string | null
          third_price_package: number | null
          third_price_package_description: string | null
          third_price_package_name: string | null
          updated_at: string
          ville: string | null
          visible: boolean | null
        }
        ComputedFields: never
        Insert: {
          accord_cgv?: boolean | null
          accord_referencement?: boolean | null
          assurance_nom?: string | null
          avantage_propose?: string | null
          capacite_invites?: number | null
          categorie?:
            | Database["public"]["Enums"]["prestataire_categorie"]
            | null
          categorie_lieu?: string | null
          created_at?: string
          date_derniere_contact?: string | null
          description?: string | null
          description_more?: string | null
          email?: string | null
          featured?: boolean | null
          first_price_package?: number | null
          first_price_package_description?: string | null
          first_price_package_name?: string | null
          fourth_price_package?: number | null
          fourth_price_package_description?: string | null
          fourth_price_package_name?: string | null
          google_business_url?: string | null
          google_place_id?: string | null
          google_rating?: number | null
          google_reviews_count?: number | null
          hebergement_inclus?: boolean | null
          id?: string
          instagram?: string | null
          latitude?: number | null
          longitude?: number | null
          nom: string
          nombre_couchages?: number | null
          owner_user_id?: string | null
          partner?: boolean | null
          pays?: string | null
          photo_portrait_url?: string | null
          prix_a_partir_de?: number | null
          prix_minimum?: number | null
          prix_par_personne?: number | null
          regions?: Json | null
          responsable_bio?: string | null
          responsable_nom?: string | null
          second_price_package?: number | null
          second_price_package_description?: string | null
          second_price_package_name?: string | null
          show_brochures?: boolean | null
          show_contact_form?: boolean | null
          show_description?: boolean | null
          show_photos?: boolean | null
          show_prices?: boolean | null
          show_responsable?: boolean | null
          siret?: string | null
          site_web?: string | null
          slug?: string | null
          source_inscription?: string | null
          status_crm?: Database["public"]["Enums"]["prestataire_status"] | null
          styles?: Json | null
          telephone?: string | null
          third_price_package?: number | null
          third_price_package_description?: string | null
          third_price_package_name?: string | null
          updated_at?: string
          ville?: string | null
          visible?: boolean | null
        }
        Update: {
          accord_cgv?: boolean | null
          accord_referencement?: boolean | null
          assurance_nom?: string | null
          avantage_propose?: string | null
          capacite_invites?: number | null
          categorie?:
            | Database["public"]["Enums"]["prestataire_categorie"]
            | null
          categorie_lieu?: string | null
          created_at?: string
          date_derniere_contact?: string | null
          description?: string | null
          description_more?: string | null
          email?: string | null
          featured?: boolean | null
          first_price_package?: number | null
          first_price_package_description?: string | null
          first_price_package_name?: string | null
          fourth_price_package?: number | null
          fourth_price_package_description?: string | null
          fourth_price_package_name?: string | null
          google_business_url?: string | null
          google_place_id?: string | null
          google_rating?: number | null
          google_reviews_count?: number | null
          hebergement_inclus?: boolean | null
          id?: string
          instagram?: string | null
          latitude?: number | null
          longitude?: number | null
          nom?: string
          nombre_couchages?: number | null
          owner_user_id?: string | null
          partner?: boolean | null
          pays?: string | null
          photo_portrait_url?: string | null
          prix_a_partir_de?: number | null
          prix_minimum?: number | null
          prix_par_personne?: number | null
          regions?: Json | null
          responsable_bio?: string | null
          responsable_nom?: string | null
          second_price_package?: number | null
          second_price_package_description?: string | null
          second_price_package_name?: string | null
          show_brochures?: boolean | null
          show_contact_form?: boolean | null
          show_description?: boolean | null
          show_photos?: boolean | null
          show_prices?: boolean | null
          show_responsable?: boolean | null
          siret?: string | null
          site_web?: string | null
          slug?: string | null
          source_inscription?: string | null
          status_crm?: Database["public"]["Enums"]["prestataire_status"] | null
          styles?: Json | null
          telephone?: string | null
          third_price_package?: number | null
          third_price_package_description?: string | null
          third_price_package_name?: string | null
          updated_at?: string
          ville?: string | null
          visible?: boolean | null
        }
        Relationships: []
      }
      prestataires_timeline: {
        Row: {
          created_at: string
          date_action: string
          description: string
          id: string
          prestataire_id: string | null
          type_action: string
          utilisateur: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_action?: string
          description: string
          id?: string
          prestataire_id?: string | null
          type_action: string
          utilisateur?: string | null
        }
        Update: {
          created_at?: string
          date_action?: string
          description?: string
          id?: string
          prestataire_id?: string | null
          type_action?: string
          utilisateur?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_timeline_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
        ]
      }
      price_catalog: {
        Row: {
          base_price: number
          category: string
          created_at: string
          description: string | null
          id: string
          name: string
          price_unit: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          base_price?: number
          category: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          price_unit?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          base_price?: number
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          price_unit?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pro_address_book: {
        Row: {
          category: string
          city: string | null
          company_name: string
          contact_name: string | null
          created_at: string
          email: string | null
          id: string
          instagram: string | null
          notes: string | null
          owner_id: string
          phone: string | null
          prestataire_id: string | null
          source: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          city?: string | null
          company_name: string
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          instagram?: string | null
          notes?: string | null
          owner_id: string
          phone?: string | null
          prestataire_id?: string | null
          source?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          category?: string
          city?: string | null
          company_name?: string
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          instagram?: string | null
          notes?: string | null
          owner_id?: string
          phone?: string | null
          prestataire_id?: string | null
          source?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      pro_client_form_responses: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          form_id: string
          id: string
          questions_snapshot: NonNullable<Json>
          respondent_email: string | null
          respondent_name: string | null
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          form_id: string
          id?: string
          questions_snapshot?: NonNullable<Json>
          respondent_email?: string | null
          respondent_name?: string | null
          wedding_id?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          form_id?: string
          id?: string
          questions_snapshot?: NonNullable<Json>
          respondent_email?: string | null
          respondent_name?: string | null
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pro_client_form_responses_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "pro_client_forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_client_form_responses_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      pro_client_forms: {
        Row: {
          created_at: string
          form_type: string
          id: string
          intro: string | null
          is_open: boolean
          language: string
          owner_id: string
          questions: NonNullable<Json>
          share_token: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          form_type?: string
          id?: string
          intro?: string | null
          is_open?: boolean
          language?: string
          owner_id: string
          questions?: NonNullable<Json>
          share_token?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          form_type?: string
          id?: string
          intro?: string | null
          is_open?: boolean
          language?: string
          owner_id?: string
          questions?: NonNullable<Json>
          share_token?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      pro_onboarding_progress: {
        Row: {
          banner_dismissed: boolean
          completed_steps: string[]
          created_at: string
          updated_at: string
          user_id: string
          welcome_seen: boolean
        }
        ComputedFields: never
        Insert: {
          banner_dismissed?: boolean
          completed_steps?: string[]
          created_at?: string
          updated_at?: string
          user_id: string
          welcome_seen?: boolean
        }
        Update: {
          banner_dismissed?: boolean
          completed_steps?: string[]
          created_at?: string
          updated_at?: string
          user_id?: string
          welcome_seen?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "pro_onboarding_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pro_satisfaction_feedback: {
        Row: {
          comment: string | null
          created_at: string
          email: string | null
          id: string
          rating: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          email?: string | null
          id?: string
          rating: number
          user_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          email?: string | null
          id?: string
          rating?: number
          user_id?: string | null
        }
        Relationships: []
      }
      pro_task_templates: {
        Row: {
          category: string
          created_at: string
          id: string
          months_before: number
          owner_id: string
          stakeholder: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          months_before?: number
          owner_id: string
          stakeholder?: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          months_before?: number
          owner_id?: string
          stakeholder?: string
          title?: string
        }
        Relationships: []
      }
      professional_payment_leads: {
        Row: {
          admin_notes: string | null
          category: string
          created_at: string | null
          email: string
          full_name: string
          id: string
          message: string | null
          phone: string
          rgpd_consent: boolean
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          category: string
          created_at?: string | null
          email: string
          full_name: string
          id?: string
          message?: string | null
          phone: string
          rgpd_consent?: boolean
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          category?: string
          created_at?: string | null
          email?: string
          full_name?: string
          id?: string
          message?: string | null
          phone?: string
          rgpd_consent?: boolean
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          city: string | null
          company_logo_url: string | null
          company_name: string | null
          couple_onboarding_sequence: NonNullable<Json>
          created_at: string
          first_name: string | null
          guest_count: number | null
          id: string
          last_name: string | null
          notify_club_mariable: boolean | null
          phone: string | null
          preferred_language: string
          pro_onboarding_sequence: NonNullable<Json>
          pro_trial_reminders: NonNullable<Json>
          referral_source: string | null
          registration_purpose: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_expires_at: string | null
          subscription_status: string | null
          subscription_type: string | null
          updated_at: string
          wedding_date: string | null
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          city?: string | null
          company_logo_url?: string | null
          company_name?: string | null
          couple_onboarding_sequence?: NonNullable<Json>
          created_at?: string
          first_name?: string | null
          guest_count?: number | null
          id: string
          last_name?: string | null
          notify_club_mariable?: boolean | null
          phone?: string | null
          preferred_language?: string
          pro_onboarding_sequence?: NonNullable<Json>
          pro_trial_reminders?: NonNullable<Json>
          referral_source?: string | null
          registration_purpose?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_expires_at?: string | null
          subscription_status?: string | null
          subscription_type?: string | null
          updated_at?: string
          wedding_date?: string | null
        }
        Update: {
          account_type?: string
          city?: string | null
          company_logo_url?: string | null
          company_name?: string | null
          couple_onboarding_sequence?: NonNullable<Json>
          created_at?: string
          first_name?: string | null
          guest_count?: number | null
          id?: string
          last_name?: string | null
          notify_club_mariable?: boolean | null
          phone?: string | null
          preferred_language?: string
          pro_onboarding_sequence?: NonNullable<Json>
          pro_trial_reminders?: NonNullable<Json>
          referral_source?: string | null
          registration_purpose?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_expires_at?: string | null
          subscription_status?: string | null
          subscription_type?: string | null
          updated_at?: string
          wedding_date?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          budget: number | null
          created_at: string
          guest_count: number | null
          id: string
          location: string | null
          title: string
          updated_at: string
          user_id: string
          wedding_date: string | null
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          created_at?: string
          guest_count?: number | null
          id?: string
          location?: string | null
          title: string
          updated_at?: string
          user_id: string
          wedding_date?: string | null
        }
        Update: {
          budget?: number | null
          created_at?: string
          guest_count?: number | null
          id?: string
          location?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          wedding_date?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          enabled: boolean
          endpoint: string
          id: string
          last_used_at: string | null
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          enabled?: boolean
          endpoint: string
          id?: string
          last_used_at?: string | null
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          enabled?: boolean
          endpoint?: string
          id?: string
          last_used_at?: string | null
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      qr_codes: {
        Row: {
          created_at: string
          id: string
          qr_code_data: string
          title: string
          updated_at: string
          url: string
          user_id: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          qr_code_data: string
          title: string
          updated_at?: string
          url: string
          user_id: string
          wedding_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          qr_code_data?: string
          title?: string
          updated_at?: string
          url?: string
          user_id?: string
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "qr_codes_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_email_captures: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          quiz_score: number | null
          quiz_status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          quiz_score?: number | null
          quiz_status?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          quiz_score?: number | null
          quiz_status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      quiz_questions: {
        Row: {
          created_at: string
          id: string
          options: NonNullable<Json>
          order_index: number
          "ORDRE D'AFFICHAGE": number | null
          question: string
          scores: NonNullable<Json>
          section: Database["public"]["Enums"]["quiz_section"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          options?: NonNullable<Json>
          order_index: number
          "ORDRE D'AFFICHAGE"?: number | null
          question: string
          scores?: NonNullable<Json>
          section: Database["public"]["Enums"]["quiz_section"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          options?: NonNullable<Json>
          order_index?: number
          "ORDRE D'AFFICHAGE"?: number | null
          question?: string
          scores?: NonNullable<Json>
          section?: Database["public"]["Enums"]["quiz_section"]
          updated_at?: string
        }
        Relationships: []
      }
      quiz_scoring: {
        Row: {
          categories: NonNullable<Json>
          created_at: string
          id: string
          objectives: NonNullable<Json>
          score_max: number
          score_min: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categories?: NonNullable<Json>
          created_at?: string
          id?: string
          objectives?: NonNullable<Json>
          score_max: number
          score_min: number
          status: string
          updated_at?: string
        }
        Update: {
          categories?: NonNullable<Json>
          created_at?: string
          id?: string
          objectives?: NonNullable<Json>
          score_max?: number
          score_min?: number
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      retroplanning_share_tokens: {
        Row: {
          created_at: string
          created_by: string
          id: string
          is_active: boolean
          retroplanning_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          is_active?: boolean
          retroplanning_id: string
          token: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          is_active?: boolean
          retroplanning_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "retroplanning_share_tokens_retroplanning_id_fkey"
            columns: ["retroplanning_id"]
            isOneToOne: false
            referencedRelation: "wedding_retroplanning"
            referencedColumns: ["id"]
          },
        ]
      }
      seating_assignments: {
        Row: {
          created_at: string
          dietary_restrictions: string | null
          guest_name: string
          guest_type: string
          id: string
          notes: string | null
          rsvp_response_id: string | null
          seat_number: number | null
          seating_plan_id: string
          table_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dietary_restrictions?: string | null
          guest_name: string
          guest_type?: string
          id?: string
          notes?: string | null
          rsvp_response_id?: string | null
          seat_number?: number | null
          seating_plan_id: string
          table_id?: string | null
        }
        Update: {
          created_at?: string
          dietary_restrictions?: string | null
          guest_name?: string
          guest_type?: string
          id?: string
          notes?: string | null
          rsvp_response_id?: string | null
          seat_number?: number | null
          seating_plan_id?: string
          table_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seating_assignments_rsvp_response_id_fkey"
            columns: ["rsvp_response_id"]
            isOneToOne: false
            referencedRelation: "wedding_rsvp_responses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seating_assignments_seating_plan_id_fkey"
            columns: ["seating_plan_id"]
            isOneToOne: false
            referencedRelation: "seating_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seating_assignments_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "seating_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      seating_plans: {
        Row: {
          created_at: string
          event_date: string | null
          id: string
          name: string
          notes: string | null
          updated_at: string
          user_id: string
          venue_name: string | null
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_date?: string | null
          id?: string
          name: string
          notes?: string | null
          updated_at?: string
          user_id: string
          venue_name?: string | null
          wedding_id?: string | null
        }
        Update: {
          created_at?: string
          event_date?: string | null
          id?: string
          name?: string
          notes?: string | null
          updated_at?: string
          user_id?: string
          venue_name?: string | null
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seating_plans_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      seating_tables: {
        Row: {
          capacity: number
          color: string | null
          created_at: string
          id: string
          position_x: number | null
          position_y: number | null
          seating_plan_id: string
          shape: string
          table_name: string
          table_number: number
        }
        ComputedFields: never
        Insert: {
          capacity: number
          color?: string | null
          created_at?: string
          id?: string
          position_x?: number | null
          position_y?: number | null
          seating_plan_id: string
          shape?: string
          table_name: string
          table_number: number
        }
        Update: {
          capacity?: number
          color?: string | null
          created_at?: string
          id?: string
          position_x?: number | null
          position_y?: number | null
          seating_plan_id?: string
          shape?: string
          table_name?: string
          table_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "seating_tables_seating_plan_id_fkey"
            columns: ["seating_plan_id"]
            isOneToOne: false
            referencedRelation: "seating_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          setting_key: string
          setting_value: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key: string
          setting_value?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key?: string
          setting_value?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      team_tasks: {
        Row: {
          created_at: string
          id: string
          is_custom: boolean
          is_hidden: boolean
          phase: string
          position: number
          responsible_person: string | null
          task_name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_custom?: boolean
          is_hidden?: boolean
          phase: string
          position?: number
          responsible_person?: string | null
          task_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_custom?: boolean
          is_hidden?: boolean
          phase?: string
          position?: number
          responsible_person?: string | null
          task_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      todos_planification: {
        Row: {
          category: string | null
          completed: boolean
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          label: string
          position: number
          priority: Database["public"]["Enums"]["todo_priority"]
          updated_at: string
          user_id: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          completed?: boolean
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          label: string
          position: number
          priority: Database["public"]["Enums"]["todo_priority"]
          updated_at?: string
          user_id: string
          wedding_id?: string | null
        }
        Update: {
          category?: string | null
          completed?: boolean
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          label?: string
          position?: number
          priority?: Database["public"]["Enums"]["todo_priority"]
          updated_at?: string
          user_id?: string
          wedding_id?: string | null
        }
        Relationships: []
      }
      user_cart_items: {
        Row: {
          category: string
          created_at: string | null
          guest_count: number | null
          id: string
          image: string | null
          price: number | null
          price_type: string | null
          user_id: string
          vendor_id: string
          vendor_name: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          guest_count?: number | null
          id?: string
          image?: string | null
          price?: number | null
          price_type?: string | null
          user_id: string
          vendor_id: string
          vendor_name: string
        }
        Update: {
          category?: string
          created_at?: string | null
          guest_count?: number | null
          id?: string
          image?: string | null
          price?: number | null
          price_type?: string | null
          user_id?: string
          vendor_id?: string
          vendor_name?: string
        }
        Relationships: []
      }
      user_planning_responses: {
        Row: {
          completed_steps: string[] | null
          created_at: string | null
          generated_tasks: Json | null
          id: string
          progress_percentage: number | null
          responses: NonNullable<Json>
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_steps?: string[] | null
          created_at?: string | null
          generated_tasks?: Json | null
          id?: string
          progress_percentage?: number | null
          responses?: NonNullable<Json>
          updated_at?: string | null
          user_id: string
        }
        Update: {
          completed_steps?: string[] | null
          created_at?: string | null
          generated_tasks?: Json | null
          id?: string
          progress_percentage?: number | null
          responses?: NonNullable<Json>
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_progress: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          is_complete: boolean
          step_name: string
          updated_at: string
          user_id: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          is_complete?: boolean
          step_name: string
          updated_at?: string
          user_id: string
          wedding_id?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          is_complete?: boolean
          step_name?: string
          updated_at?: string
          user_id?: string
          wedding_id?: string | null
        }
        Relationships: []
      }
      user_quiz_results: {
        Row: {
          categories: Json | null
          created_at: string | null
          email: string | null
          id: string
          level: string
          objectives: Json | null
          score: number
          status: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          categories?: Json | null
          created_at?: string | null
          email?: string | null
          id?: string
          level: string
          objectives?: Json | null
          score: number
          status: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          categories?: Json | null
          created_at?: string | null
          email?: string | null
          id?: string
          level?: string
          objectives?: Json | null
          score?: number
          status?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_satisfaction_feedback: {
        Row: {
          commentaire: string | null
          created_at: string
          id: string
          page_courante: string | null
          score_nps: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          id?: string
          page_courante?: string | null
          score_nps: number
          user_id: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          id?: string
          page_courante?: string | null
          score_nps?: number
          user_id?: string
        }
        Relationships: []
      }
      vendor_contact_requests: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          phone: string | null
          status: string | null
          updated_at: string
          vendor_id: string
          vendor_name: string | null
          wedding_date_text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          phone?: string | null
          status?: string | null
          updated_at?: string
          vendor_id: string
          vendor_name?: string | null
          wedding_date_text: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          phone?: string | null
          status?: string | null
          updated_at?: string
          vendor_id?: string
          vendor_name?: string | null
          wedding_date_text?: string
        }
        Relationships: []
      }
      vendor_messages: {
        Row: {
          created_at: string | null
          id: string
          message: string
          read_at: string | null
          user_email: string | null
          user_id: string
          vendor_id: string
          vendor_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          read_at?: string | null
          user_email?: string | null
          user_id: string
          vendor_id: string
          vendor_name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          read_at?: string | null
          user_email?: string | null
          user_id?: string
          vendor_id?: string
          vendor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_messages_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "prestataires_rows"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_wishlist: {
        Row: {
          created_at: string
          id: string
          user_id: string
          vendor_category: string | null
          vendor_id: string
          vendor_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
          vendor_category?: string | null
          vendor_id: string
          vendor_name: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          vendor_category?: string | null
          vendor_id?: string
          vendor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_wishlist_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "prestataires_rows"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors_contact_preprod: {
        Row: {
          client_id: string | null
          created_at: string
          email_client: string | null
          email_presta: string | null
          id: string
          message: string | null
          origin_id: string | null
          origin_user: boolean | null
          prestataire_id: string | null
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          email_client?: string | null
          email_presta?: string | null
          id?: string
          message?: string | null
          origin_id?: string | null
          origin_user?: boolean | null
          prestataire_id?: string | null
        }
        Update: {
          client_id?: string | null
          created_at?: string
          email_client?: string | null
          email_presta?: string | null
          id?: string
          message?: string | null
          origin_id?: string | null
          origin_user?: boolean | null
          prestataire_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendors_contact_preprod_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_rows"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors_tracking: {
        Row: {
          category: string
          contact_date: string | null
          created_at: string
          id: string
          notes: string | null
          prestataire_id: string | null
          project_id: string | null
          response_date: string | null
          status: Database["public"]["Enums"]["vendor_status"]
          updated_at: string
          user_id: string
          vendor_name: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          contact_date?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          prestataire_id?: string | null
          project_id?: string | null
          response_date?: string | null
          status?: Database["public"]["Enums"]["vendor_status"]
          updated_at?: string
          user_id: string
          vendor_name: string
          wedding_id?: string | null
        }
        Update: {
          category?: string
          contact_date?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          prestataire_id?: string | null
          project_id?: string | null
          response_date?: string | null
          status?: Database["public"]["Enums"]["vendor_status"]
          updated_at?: string
          user_id?: string
          vendor_name?: string
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendors_tracking_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendors_tracking_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendors_tracking_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors_tracking_preprod: {
        Row: {
          budget: string | null
          category: string
          contact_date: string | null
          created_at: string
          email: string | null
          email_client: string | null
          email_presta: string | null
          feeling: string | null
          first_date_rdv: string | null
          id: string
          instagram: string | null
          key_prestataire: string | null
          location: string | null
          notes: string | null
          phone: string | null
          points_faibles: string | null
          points_forts: string | null
          prestataire_id: string | null
          project_id: string | null
          response_date: string | null
          second_date_rdv: string | null
          source: string | null
          status: Database["public"]["Enums"]["vendor_status"]
          third_date_rdv: string | null
          updated_at: string
          user_id: string
          user_notes: string | null
          valide_date_rdv: number | null
          vendor_name: string
          website: string | null
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          budget?: string | null
          category: string
          contact_date?: string | null
          created_at?: string
          email?: string | null
          email_client?: string | null
          email_presta?: string | null
          feeling?: string | null
          first_date_rdv?: string | null
          id?: string
          instagram?: string | null
          key_prestataire?: string | null
          location?: string | null
          notes?: string | null
          phone?: string | null
          points_faibles?: string | null
          points_forts?: string | null
          prestataire_id?: string | null
          project_id?: string | null
          response_date?: string | null
          second_date_rdv?: string | null
          source?: string | null
          status?: Database["public"]["Enums"]["vendor_status"]
          third_date_rdv?: string | null
          updated_at?: string
          user_id: string
          user_notes?: string | null
          valide_date_rdv?: number | null
          vendor_name: string
          website?: string | null
          wedding_id?: string | null
        }
        Update: {
          budget?: string | null
          category?: string
          contact_date?: string | null
          created_at?: string
          email?: string | null
          email_client?: string | null
          email_presta?: string | null
          feeling?: string | null
          first_date_rdv?: string | null
          id?: string
          instagram?: string | null
          key_prestataire?: string | null
          location?: string | null
          notes?: string | null
          phone?: string | null
          points_faibles?: string | null
          points_forts?: string | null
          prestataire_id?: string | null
          project_id?: string | null
          response_date?: string | null
          second_date_rdv?: string | null
          source?: string | null
          status?: Database["public"]["Enums"]["vendor_status"]
          third_date_rdv?: string | null
          updated_at?: string
          user_id?: string
          user_notes?: string | null
          valide_date_rdv?: number | null
          vendor_name?: string
          website?: string | null
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendors_tracking_preprod_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendors_tracking_preprod_project_id_fkey1"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "prestataires_rows"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_accommodations: {
        Row: {
          adresse: string | null
          capacite_totale: number
          commentaires: string | null
          contact: string | null
          created_at: string
          date_arrivee: string | null
          date_depart: string | null
          id: string
          nom_logement: string
          nombre_chambres: number
          prix_par_nuit: number | null
          statut: string
          type_logement: string
          updated_at: string
          user_id: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          adresse?: string | null
          capacite_totale?: number
          commentaires?: string | null
          contact?: string | null
          created_at?: string
          date_arrivee?: string | null
          date_depart?: string | null
          id?: string
          nom_logement: string
          nombre_chambres?: number
          prix_par_nuit?: number | null
          statut?: string
          type_logement?: string
          updated_at?: string
          user_id: string
          wedding_id?: string | null
        }
        Update: {
          adresse?: string | null
          capacite_totale?: number
          commentaires?: string | null
          contact?: string | null
          created_at?: string
          date_arrivee?: string | null
          date_depart?: string | null
          id?: string
          nom_logement?: string
          nombre_chambres?: number
          prix_par_nuit?: number | null
          statut?: string
          type_logement?: string
          updated_at?: string
          user_id?: string
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wedding_accommodations_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_activity_logs: {
        Row: {
          action: string
          actor_id: string | null
          actor_name: string | null
          actor_role: string | null
          created_at: string
          id: string
          module: string
          summary: string
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_name?: string | null
          actor_role?: string | null
          created_at?: string
          id?: string
          module: string
          summary: string
          wedding_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_name?: string | null
          actor_role?: string | null
          created_at?: string
          id?: string
          module?: string
          summary?: string
          wedding_id?: string
        }
        Relationships: []
      }
      wedding_activity_reads: {
        Row: {
          last_seen_at: string
          user_id: string
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          last_seen_at?: string
          user_id: string
          wedding_id: string
        }
        Update: {
          last_seen_at?: string
          user_id?: string
          wedding_id?: string
        }
        Relationships: []
      }
      wedding_ceremony_plans: {
        Row: {
          ceremony_type: string
          created_at: string
          data: NonNullable<Json>
          id: string
          updated_at: string
          updated_by: string | null
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          ceremony_type: string
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
          updated_by?: string | null
          wedding_id: string
        }
        Update: {
          ceremony_type?: string
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
          updated_by?: string | null
          wedding_id?: string
        }
        Relationships: []
      }
      wedding_collaborators: {
        Row: {
          created_at: string
          id: string
          invited_by: string
          invited_email: string
          role: string
          status: string
          updated_at: string
          user_id: string | null
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invited_by: string
          invited_email: string
          role?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          wedding_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invited_by?: string
          invited_email?: string
          role?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          wedding_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wedding_collaborators_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_coordination: {
        Row: {
          created_at: string
          description: string | null
          id: string
          slug: string | null
          title: string
          updated_at: string
          user_id: string
          wedding_date: string | null
          wedding_id: string | null
          wedding_location: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          slug?: string | null
          title?: string
          updated_at?: string
          user_id: string
          wedding_date?: string | null
          wedding_id?: string | null
          wedding_location?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          slug?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          wedding_date?: string | null
          wedding_id?: string | null
          wedding_location?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wedding_coordination_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_decor_items: {
        Row: {
          category: string
          created_at: string
          id: string
          name: string
          notes: string | null
          position: number
          quantity: number | null
          responsible: string
          status: string
          updated_at: string
          user_id: string
          wedding_id: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          position?: number
          quantity?: number | null
          responsible?: string
          status?: string
          updated_at?: string
          user_id: string
          wedding_id: string
          zone?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          position?: number
          quantity?: number | null
          responsible?: string
          status?: string
          updated_at?: string
          user_id?: string
          wedding_id?: string
          zone?: string
        }
        Relationships: []
      }
      wedding_documents: {
        Row: {
          category: string | null
          created_at: string
          document_type: string
          file_name: string
          file_path: string
          file_size: number | null
          file_url: string
          id: string
          mime_type: string | null
          updated_at: string
          user_id: string
          vendor_name: string | null
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          document_type: string
          file_name: string
          file_path: string
          file_size?: number | null
          file_url: string
          id?: string
          mime_type?: string | null
          updated_at?: string
          user_id: string
          vendor_name?: string | null
          wedding_id?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          document_type?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_url?: string
          id?: string
          mime_type?: string | null
          updated_at?: string
          user_id?: string
          vendor_name?: string | null
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wedding_documents_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_drinks_plan: {
        Row: {
          created_at: string
          created_by: string
          id: string
          rows: NonNullable<Json>
          share_active: boolean
          share_token: string | null
          title: string | null
          updated_at: string
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          rows?: NonNullable<Json>
          share_active?: boolean
          share_token?: string | null
          title?: string | null
          updated_at?: string
          wedding_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          rows?: NonNullable<Json>
          share_active?: boolean
          share_token?: string | null
          title?: string | null
          updated_at?: string
          wedding_id?: string
        }
        Relationships: []
      }
      wedding_faq: {
        Row: {
          answer: string
          category: string
          created_at: string
          id: string
          question: string
          tags: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          category: string
          created_at?: string
          id?: string
          question: string
          tags?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          answer?: string
          category?: string
          created_at?: string
          id?: string
          question?: string
          tags?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      wedding_guest_list: {
        Row: {
          created_at: string | null
          guest_address: string | null
          guest_color: string | null
          guest_email: string | null
          guest_first_name: string
          guest_last_name: string
          guest_phone: string | null
          guest_type: string | null
          id: string
          invited_to: string[] | null
          notes: string | null
          rsvp_status: string | null
          source: string | null
          updated_at: string | null
          user_id: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          guest_address?: string | null
          guest_color?: string | null
          guest_email?: string | null
          guest_first_name: string
          guest_last_name: string
          guest_phone?: string | null
          guest_type?: string | null
          id?: string
          invited_to?: string[] | null
          notes?: string | null
          rsvp_status?: string | null
          source?: string | null
          updated_at?: string | null
          user_id: string
          wedding_id?: string | null
        }
        Update: {
          created_at?: string | null
          guest_address?: string | null
          guest_color?: string | null
          guest_email?: string | null
          guest_first_name?: string
          guest_last_name?: string
          guest_phone?: string | null
          guest_type?: string | null
          id?: string
          invited_to?: string[] | null
          notes?: string | null
          rsvp_status?: string | null
          source?: string | null
          updated_at?: string | null
          user_id?: string
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wedding_guest_list_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_jour_j_handoffs: {
        Row: {
          created_at: string
          id: string
          module: string
          snapshot: Json | null
          updated_at: string
          validated_at: string
          validated_by: string | null
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          module: string
          snapshot?: Json | null
          updated_at?: string
          validated_at?: string
          validated_by?: string | null
          wedding_id: string
        }
        Update: {
          created_at?: string
          id?: string
          module?: string
          snapshot?: Json | null
          updated_at?: string
          validated_at?: string
          validated_by?: string | null
          wedding_id?: string
        }
        Relationships: []
      }
      wedding_key_people: {
        Row: {
          created_at: string
          full_name: string
          id: string
          key_role: string
          notes: string | null
          phone: string | null
          photo_url: string | null
          position: number
          team_member_id: string | null
          updated_at: string
          user_id: string
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          id?: string
          key_role?: string
          notes?: string | null
          phone?: string | null
          photo_url?: string | null
          position?: number
          team_member_id?: string | null
          updated_at?: string
          user_id: string
          wedding_id: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          key_role?: string
          notes?: string | null
          phone?: string | null
          photo_url?: string | null
          position?: number
          team_member_id?: string | null
          updated_at?: string
          user_id?: string
          wedding_id?: string
        }
        Relationships: []
      }
      wedding_meeting_logs: {
        Row: {
          created_at: string
          created_by: string
          id: string
          meeting_date: string
          next_actions: string | null
          next_meeting_date: string | null
          summary: string | null
          title: string | null
          type: string
          updated_at: string
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          id?: string
          meeting_date?: string
          next_actions?: string | null
          next_meeting_date?: string | null
          summary?: string | null
          title?: string | null
          type?: string
          updated_at?: string
          wedding_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          meeting_date?: string
          next_actions?: string | null
          next_meeting_date?: string | null
          summary?: string | null
          title?: string | null
          type?: string
          updated_at?: string
          wedding_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wedding_meeting_logs_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_module_plans: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          module: string
          updated_at: string
          updated_by: string | null
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          module: string
          updated_at?: string
          updated_by?: string | null
          wedding_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          module?: string
          updated_at?: string
          updated_by?: string | null
          wedding_id?: string
        }
        Relationships: []
      }
      wedding_projects: {
        Row: {
          budget_breakdown: NonNullable<Json>
          conversation_id: string | null
          created_at: string
          id: string
          summary: string | null
          timeline: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
          vendors: NonNullable<Json>
          wedding_data: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          budget_breakdown?: NonNullable<Json>
          conversation_id?: string | null
          created_at?: string
          id?: string
          summary?: string | null
          timeline?: NonNullable<Json>
          title: string
          updated_at?: string
          user_id: string
          vendors?: NonNullable<Json>
          wedding_data?: NonNullable<Json>
        }
        Update: {
          budget_breakdown?: NonNullable<Json>
          conversation_id?: string | null
          created_at?: string
          id?: string
          summary?: string | null
          timeline?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
          vendors?: NonNullable<Json>
          wedding_data?: NonNullable<Json>
        }
        Relationships: []
      }
      wedding_retroplanning: {
        Row: {
          categories: NonNullable<Json>
          created_at: string
          id: string
          language: string
          milestones: NonNullable<Json>
          mode: string
          progress: NonNullable<Json>
          timeline_data: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
          wedding_date: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          categories?: NonNullable<Json>
          created_at?: string
          id?: string
          language?: string
          milestones?: NonNullable<Json>
          mode?: string
          progress?: NonNullable<Json>
          timeline_data?: NonNullable<Json>
          title: string
          updated_at?: string
          user_id: string
          wedding_date: string
          wedding_id?: string | null
        }
        Update: {
          categories?: NonNullable<Json>
          created_at?: string
          id?: string
          language?: string
          milestones?: NonNullable<Json>
          mode?: string
          progress?: NonNullable<Json>
          timeline_data?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
          wedding_date?: string
          wedding_id?: string | null
        }
        Relationships: []
      }
      wedding_rsvp_events: {
        Row: {
          created_at: string | null
          customization: NonNullable<Json>
          event_date: string | null
          event_location: string | null
          event_name: string
          id: string
          max_guests_per_invite: number | null
          require_dietary_restrictions: boolean | null
          require_phone: boolean | null
          unique_link_slug: string
          updated_at: string | null
          user_id: string
          wedding_id: string | null
          welcome_message: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          customization?: NonNullable<Json>
          event_date?: string | null
          event_location?: string | null
          event_name?: string
          id?: string
          max_guests_per_invite?: number | null
          require_dietary_restrictions?: boolean | null
          require_phone?: boolean | null
          unique_link_slug: string
          updated_at?: string | null
          user_id: string
          wedding_id?: string | null
          welcome_message?: string | null
        }
        Update: {
          created_at?: string | null
          customization?: NonNullable<Json>
          event_date?: string | null
          event_location?: string | null
          event_name?: string
          id?: string
          max_guests_per_invite?: number | null
          require_dietary_restrictions?: boolean | null
          require_phone?: boolean | null
          unique_link_slug?: string
          updated_at?: string | null
          user_id?: string
          wedding_id?: string | null
          welcome_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wedding_rsvp_events_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_rsvp_guests: {
        Row: {
          created_at: string | null
          dietary_restrictions: string | null
          guest_first_name: string
          guest_last_name: string
          guest_type: string
          id: string
          response_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          dietary_restrictions?: string | null
          guest_first_name: string
          guest_last_name: string
          guest_type: string
          id?: string
          response_id: string
        }
        Update: {
          created_at?: string | null
          dietary_restrictions?: string | null
          guest_first_name?: string
          guest_last_name?: string
          guest_type?: string
          id?: string
          response_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wedding_rsvp_guests_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "wedding_rsvp_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_rsvp_responses: {
        Row: {
          attendance_status: string
          dietary_restrictions: string | null
          event_id: string
          guest_address: string | null
          guest_email: string | null
          guest_name: string
          guest_phone: string | null
          id: string
          ip_address: string | null
          message: string | null
          number_of_adults: number | null
          number_of_children: number | null
          number_of_guests: number | null
          submitted_at: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          attendance_status: string
          dietary_restrictions?: string | null
          event_id: string
          guest_address?: string | null
          guest_email?: string | null
          guest_name: string
          guest_phone?: string | null
          id?: string
          ip_address?: string | null
          message?: string | null
          number_of_adults?: number | null
          number_of_children?: number | null
          number_of_guests?: number | null
          submitted_at?: string | null
          user_agent?: string | null
        }
        Update: {
          attendance_status?: string
          dietary_restrictions?: string | null
          event_id?: string
          guest_address?: string | null
          guest_email?: string | null
          guest_name?: string
          guest_phone?: string | null
          id?: string
          ip_address?: string | null
          message?: string | null
          number_of_adults?: number | null
          number_of_children?: number | null
          number_of_guests?: number | null
          submitted_at?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wedding_rsvp_responses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "wedding_rsvp_events"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_rsvp_sub_events: {
        Row: {
          created_at: string | null
          id: string
          parent_event_id: string
          sub_event_date: string | null
          sub_event_location: string | null
          sub_event_name: string
          sub_event_time: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          parent_event_id: string
          sub_event_date?: string | null
          sub_event_location?: string | null
          sub_event_name: string
          sub_event_time?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          parent_event_id?: string
          sub_event_date?: string | null
          sub_event_location?: string | null
          sub_event_name?: string
          sub_event_time?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wedding_rsvp_sub_events_parent_event_id_fkey"
            columns: ["parent_event_id"]
            isOneToOne: false
            referencedRelation: "wedding_rsvp_events"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_rsvp_sub_responses: {
        Row: {
          attending: boolean | null
          created_at: string | null
          id: string
          number_of_adults: number | null
          number_of_children: number | null
          response_id: string
          sub_event_id: string
        }
        ComputedFields: never
        Insert: {
          attending?: boolean | null
          created_at?: string | null
          id?: string
          number_of_adults?: number | null
          number_of_children?: number | null
          response_id: string
          sub_event_id: string
        }
        Update: {
          attending?: boolean | null
          created_at?: string | null
          id?: string
          number_of_adults?: number | null
          number_of_children?: number | null
          response_id?: string
          sub_event_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wedding_rsvp_sub_responses_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "wedding_rsvp_responses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wedding_rsvp_sub_responses_sub_event_id_fkey"
            columns: ["sub_event_id"]
            isOneToOne: false
            referencedRelation: "wedding_rsvp_sub_events"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_synonyms: {
        Row: {
          created_at: string | null
          db_value: string
          id: string
          input_value: string
          priority: number | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          db_value: string
          id?: string
          input_value: string
          priority?: number | null
          type: string
        }
        Update: {
          created_at?: string | null
          db_value?: string
          id?: string
          input_value?: string
          priority?: number | null
          type?: string
        }
        Relationships: []
      }
      wedding_tool_states: {
        Row: {
          created_at: string
          id: string
          state: NonNullable<Json>
          tool_key: string
          updated_at: string
          user_id: string
          wedding_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          state?: NonNullable<Json>
          tool_key: string
          updated_at?: string
          user_id: string
          wedding_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          state?: NonNullable<Json>
          tool_key?: string
          updated_at?: string
          user_id?: string
          wedding_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wedding_tool_states_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      weddings: {
        Row: {
          archived_at: string | null
          cover_url: string | null
          created_at: string
          guest_count: number | null
          id: string
          is_default: boolean
          owner_id: string
          prestation_type: string
          title: string
          updated_at: string
          wedding_date: string | null
          wedding_location: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          cover_url?: string | null
          created_at?: string
          guest_count?: number | null
          id?: string
          is_default?: boolean
          owner_id: string
          prestation_type?: string
          title?: string
          updated_at?: string
          wedding_date?: string | null
          wedding_location?: string | null
        }
        Update: {
          archived_at?: string | null
          cover_url?: string | null
          created_at?: string
          guest_count?: number | null
          id?: string
          is_default?: boolean
          owner_id?: string
          prestation_type?: string
          title?: string
          updated_at?: string
          wedding_date?: string | null
          wedding_location?: string | null
        }
        Relationships: []
      }
      whitepaper_leads: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          job: string
          resource: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          job: string
          resource?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          job?: string
          resource?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_wedding_invitations: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      count_users_with_documents: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      delete_account_data: { Args: { _user_id: string }; Returns: Json }
      generate_coordination_slug: {
        Args: { coordination_id?: string; title_input: string }
        Returns: string
      }
      get_immersion_feedback: {
        Args: { pin_value?: string }
        Returns: {
          comment: string | null
          created_at: string
          email: string | null
          first_name: string | null
          id: string
          rating_ambiance: number
          rating_overall: number
          rating_recommend: number
          rating_vendors: number
          rating_welcome: number
        }[]
        SetofOptions: {
          from: "*"
          to: "immersion_feedback"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_immersion_leads: {
        Args: { pin_value?: string }
        Returns: {
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          message: string | null
          phone: string | null
          vendor_name: string
          vendor_slug: string
          wants_quote: boolean
          wedding_date: string | null
          wedding_location: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "immersion_leads"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_immersion_qr_stats: {
        Args: { pin_value?: string }
        Returns: {
          label: string
          last_scanned_at: string
          scan_count: number
          slug: string
          target_url: string
        }[]
      }
      get_my_pending_wedding_invitations: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          invitation_id: string
          inviter_name: string
          role: string
          wedding_title: string
        }[]
      }
      get_public_client_form: {
        Args: { token_value: string }
        Returns: {
          intro: string
          is_open: boolean
          language: string
          questions: Json
          title: string
        }[]
      }
      get_public_coordination: {
        Args: { target_coordination_id: string }
        Returns: Json
      }
      get_public_coordination_documents: {
        Args: { target_coordination_id: string }
        Returns: {
          assigned_to: string | null
          category: string | null
          coordination_id: string
          created_at: string
          description: string | null
          file_path: string | null
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          mime_type: string | null
          source_document_id: string | null
          title: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "coordination_documents"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_public_drinks_plan: {
        Args: { token_value: string }
        Returns: {
          rows: Json
          title: string
          wedding_date: string
          wedding_title: string
        }[]
      }
      get_public_retroplanning: {
        Args: { token_value: string }
        Returns: {
          categories: Json
          mode: string
          timeline_data: Json
          title: string
          wedding_date: string
        }[]
      }
      get_purchases_by_token: {
        Args: { token_value: string }
        Returns: {
          created_at: string
          email: string
          guide_slug: string
        }[]
      }
      get_token_by_session: {
        Args: { session_id_value: string }
        Returns: string
      }
      get_user_registrations: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          id: string
          raw_user_meta_data: Json
        }[]
      }
      get_wedding_planner_contact: {
        Args: { target_wedding_id: string }
        Returns: {
          planner_email: string
          planner_name: string
        }[]
      }
      has_premium_access: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_wedding_access: {
        Args: { _user_id: string; _wedding_id: string }
        Returns: boolean
      }
      invoke_internal_function: {
        Args: { _function_name: string; _payload?: Json }
        Returns: undefined
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_user_premium: { Args: { user_uuid: string }; Returns: boolean }
      is_valid_share_token: { Args: { token_value: string }; Returns: boolean }
      is_wedding_collaborator: {
        Args: { _user_id: string; _wedding_id: string }
        Returns: boolean
      }
      is_wedding_planner_collaborator: {
        Args: { _user_id: string; _wedding_id: string }
        Returns: boolean
      }
      record_immersion_qr_scan: {
        Args: { slug_value: string }
        Returns: string
      }
      respond_wedding_invitation: {
        Args: { accept_invitation: boolean; target_invitation_id: string }
        Returns: boolean
      }
      submit_client_form_response: {
        Args: {
          answers_value: Json
          respondent_email_value: string
          respondent_name_value: string
          token_value: string
        }
        Returns: boolean
      }
      submit_immersion_feedback: {
        Args: {
          comment_value: string
          email_value: string
          first_name_value: string
          r1: number
          r2: number
          r3: number
          r4: number
          r5: number
        }
        Returns: boolean
      }
      submit_immersion_lead: {
        Args: {
          email_value: string
          first_name_value: string
          last_name_value: string
          message_value: string
          phone_value: string
          vendor_name_value: string
          vendor_slug_value: string
          wants_quote_value: boolean
          wedding_date_value: string
          wedding_location_value: string
        }
        Returns: boolean
      }
      sync_key_people_to_jour_j: {
        Args: { target_wedding_id: string }
        Returns: number
      }
      update_immersion_qr_target: {
        Args: { pin_value?: string; slug_value?: string; target_value?: string }
        Returns: boolean
      }
      validate_apres_jour_j_share_token: {
        Args: { token_value: string }
        Returns: {
          checklist_id: string
          is_valid: boolean
        }[]
      }
      validate_avant_jour_j_share_token: {
        Args: { token_value: string }
        Returns: {
          checklist_id: string
          is_valid: boolean
        }[]
      }
      validate_dashboard_share_token: {
        Args: { token_value: string }
        Returns: {
          is_valid: boolean
          user_id: string
        }[]
      }
      validate_guest_album_token: {
        Args: { token_value: string }
        Returns: {
          album_id: string
          is_valid: boolean
        }[]
      }
      validate_planning_share_token: {
        Args: { token_value: string }
        Returns: {
          coordination_id: string
          is_valid: boolean
        }[]
      }
    }
    Enums: {
      blog_status: "draft" | "published"
      input_type: "select" | "input" | "checkbox"
      prestataire_categorie:
        | "Lieu de réception"
        | "Traiteur"
        | "Photographe"
        | "Vidéaste"
        | "Coordination"
        | "DJ"
        | "Fleuriste"
        | "Robe de mariée"
        | "Décoration"
        | "Mise en beauté"
        | "Voiture"
        | "Invités"
        | "Cocktail"
        | "Foodtruck"
      prestataire_status:
        | "acquisition"
        | "verification"
        | "a_valider"
        | "valide"
        | "en_attente"
        | "actif"
        | "inactif"
        | "blackliste"
        | "exclu"
        | "a_traiter"
      quiz_section:
        | "Organisation Générale"
        | "Réception"
        | "Cérémonie"
        | "Invités"
        | "Mariés"
      region_france:
        | "Île-de-France"
        | "Auvergne-Rhône-Alpes"
        | "Bourgogne-Franche-Comté"
        | "Bretagne"
        | "Centre-Val de Loire"
        | "Corse"
        | "Grand Est"
        | "Hauts-de-France"
        | "Normandie"
        | "Nouvelle-Aquitaine"
        | "Occitanie"
        | "Pays de la Loire"
        | "Provence-Alpes-Côte d'Azur"
        | "France entière"
      todo_priority: "haute" | "moyenne" | "basse"
      vendor_status:
        | "à contacter"
        | "contactés"
        | "en attente"
        | "réponse reçue"
        | "à valider"
        | "annuler"
        | "validé"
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
      blog_status: ["draft", "published"],
      input_type: ["select", "input", "checkbox"],
      prestataire_categorie: [
        "Lieu de réception",
        "Traiteur",
        "Photographe",
        "Vidéaste",
        "Coordination",
        "DJ",
        "Fleuriste",
        "Robe de mariée",
        "Décoration",
        "Mise en beauté",
        "Voiture",
        "Invités",
        "Cocktail",
        "Foodtruck",
      ],
      prestataire_status: [
        "acquisition",
        "verification",
        "a_valider",
        "valide",
        "en_attente",
        "actif",
        "inactif",
        "blackliste",
        "exclu",
        "a_traiter",
      ],
      quiz_section: [
        "Organisation Générale",
        "Réception",
        "Cérémonie",
        "Invités",
        "Mariés",
      ],
      region_france: [
        "Île-de-France",
        "Auvergne-Rhône-Alpes",
        "Bourgogne-Franche-Comté",
        "Bretagne",
        "Centre-Val de Loire",
        "Corse",
        "Grand Est",
        "Hauts-de-France",
        "Normandie",
        "Nouvelle-Aquitaine",
        "Occitanie",
        "Pays de la Loire",
        "Provence-Alpes-Côte d'Azur",
        "France entière",
      ],
      todo_priority: ["haute", "moyenne", "basse"],
      vendor_status: [
        "à contacter",
        "contactés",
        "en attente",
        "réponse reçue",
        "à valider",
        "annuler",
        "validé",
      ],
    },
  },
} as const
