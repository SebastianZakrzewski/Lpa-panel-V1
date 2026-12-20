
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "lpa": {
          Tables: {
            "agreement_rates": {
                  Row: {
                    "agreement_id": string,"basis": string,"direction": string,"id": string,"rate_grosz": number,"valid": unknown
                  }
                  ComputedFields: never
                  Insert: {
                    "agreement_id": string,"basis": string,"direction": string,"id"?: string,"rate_grosz": number,"valid": unknown
                  }
                  Update: {
                    "agreement_id"?: string,"basis"?: string,"direction"?: string,"id"?: string,"rate_grosz"?: number,"valid"?: unknown
                  }
                  Relationships: [
                    {
      foreignKeyName: "agreement_rates_agreement_id_fkey"
      columns: ["agreement_id"]
isOneToOne: false
      referencedRelation: "agreements"
      referencedColumns: ["id"]
    }
                  ]
                },"agreements": {
                  Row: {
                    "code": string,"created_at": string,"id": string,"name": string,"valid": unknown
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"id"?: string,"name": string,"valid": unknown
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"id"?: string,"name"?: string,"valid"?: unknown
                  }
                  Relationships: [
                    
                  ]
                },"app_config": {
                  Row: {
                    "id": boolean,"launch_at": string,"reporting_deadline_day": number,"reporting_start_month": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: boolean,"launch_at": string,"reporting_deadline_day"?: number,"reporting_start_month"?: string
                  }
                  Update: {
                    "id"?: boolean,"launch_at"?: string,"reporting_deadline_day"?: number,"reporting_start_month"?: string
                  }
                  Relationships: [
                    
                  ]
                },"corrections": {
                  Row: {
                    "created_at": string,"id": string,"item_id": string | null,"reason": string,"report_id": string,"resolved_at": string | null,"resolved_by": string | null,"status": string,"trainer_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"item_id"?: string | null,"reason": string,"report_id": string,"resolved_at"?: string | null,"resolved_by"?: string | null,"status"?: string,"trainer_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"item_id"?: string | null,"reason"?: string,"report_id"?: string,"resolved_at"?: string | null,"resolved_by"?: string | null,"status"?: string,"trainer_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "corrections_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "settlement_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "corrections_report_id_fkey"
      columns: ["report_id"]
isOneToOne: false
      referencedRelation: "monthly_reports"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "corrections_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "missing_reports"
      referencedColumns: ["trainer_id"]
    },{
      foreignKeyName: "corrections_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "trainers"
      referencedColumns: ["id"]
    }
                  ]
                },"counties": {
                  Row: {
                    "code": string,"label": string,"voivodeship_code": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"label": string,"voivodeship_code": string
                  }
                  Update: {
                    "code"?: string,"label"?: string,"voivodeship_code"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "counties_voivodeship_code_fkey"
      columns: ["voivodeship_code"]
isOneToOne: false
      referencedRelation: "voivodeships"
      referencedColumns: ["code"]
    }
                  ]
                },"export_batch_items": {
                  Row: {
                    "amount_grosz": number,"basis": string,"batch_id": string,"direction": string,"item_id": string,"item_version": number,"quantity": number,"rate_grosz": number
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_grosz": number,"basis": string,"batch_id": string,"direction": string,"item_id": string,"item_version": number,"quantity": number,"rate_grosz": number
                  }
                  Update: {
                    "amount_grosz"?: number,"basis"?: string,"batch_id"?: string,"direction"?: string,"item_id"?: string,"item_version"?: number,"quantity"?: number,"rate_grosz"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "export_batch_items_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "export_batches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "export_batch_items_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "settlement_items"
      referencedColumns: ["id"]
    }
                  ]
                },"export_batches": {
                  Row: {
                    "created_at": string,"created_by": string,"file_object_key": string,"id": string,"item_count": number,"payload_hash": string,"request_key": string,"total_foundation_pays_grosz": number,"total_trainer_pays_grosz": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by": string,"file_object_key": string,"id"?: string,"item_count": number,"payload_hash": string,"request_key": string,"total_foundation_pays_grosz"?: number,"total_trainer_pays_grosz"?: number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"file_object_key"?: string,"id"?: string,"item_count"?: number,"payload_hash"?: string,"request_key"?: string,"total_foundation_pays_grosz"?: number,"total_trainer_pays_grosz"?: number
                  }
                  Relationships: [
                    
                  ]
                },"facilities": {
                  Row: {
                    "address": string | null,"archived_at": string | null,"city": string | null,"contact_person": string | null,"contact_position": string | null,"county_code": string | null,"created_at": string,"email": string | null,"id": string,"kind": string,"name": string,"notes": string | null,"owner_trainer_id": string,"phone": string | null,"postal_code": string | null,"rspo": string | null,"updated_at": string,"voivodeship_code": string | null,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"archived_at"?: string | null,"city"?: string | null,"contact_person"?: string | null,"contact_position"?: string | null,"county_code"?: string | null,"created_at"?: string,"email"?: string | null,"id"?: string,"kind"?: string,"name": string,"notes"?: string | null,"owner_trainer_id": string,"phone"?: string | null,"postal_code"?: string | null,"rspo"?: string | null,"updated_at"?: string,"voivodeship_code"?: string | null,"website"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"archived_at"?: string | null,"city"?: string | null,"contact_person"?: string | null,"contact_position"?: string | null,"county_code"?: string | null,"created_at"?: string,"email"?: string | null,"id"?: string,"kind"?: string,"name"?: string,"notes"?: string | null,"owner_trainer_id"?: string,"phone"?: string | null,"postal_code"?: string | null,"rspo"?: string | null,"updated_at"?: string,"voivodeship_code"?: string | null,"website"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "facilities_county_fkey"
      columns: ["voivodeship_code","county_code"]
isOneToOne: false
      referencedRelation: "counties"
      referencedColumns: ["voivodeship_code","code"]
    },{
      foreignKeyName: "facilities_kind_fkey"
      columns: ["kind"]
isOneToOne: false
      referencedRelation: "facility_kinds"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "facilities_owner_trainer_id_fkey"
      columns: ["owner_trainer_id"]
isOneToOne: false
      referencedRelation: "missing_reports"
      referencedColumns: ["trainer_id"]
    },{
      foreignKeyName: "facilities_owner_trainer_id_fkey"
      columns: ["owner_trainer_id"]
isOneToOne: false
      referencedRelation: "trainers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "facilities_voivodeship_code_fkey"
      columns: ["voivodeship_code"]
isOneToOne: false
      referencedRelation: "voivodeships"
      referencedColumns: ["code"]
    }
                  ]
                },"facility_kinds": {
                  Row: {
                    "active": boolean,"code": string,"label": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"code": string,"label": string,"sort_order": number
                  }
                  Update: {
                    "active"?: boolean,"code"?: string,"label"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"funding_sources": {
                  Row: {
                    "code": string,"label": string,"requires_description": boolean,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"label": string,"requires_description": boolean,"sort_order": number
                  }
                  Update: {
                    "code"?: string,"label"?: string,"requires_description"?: boolean,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"item_reviews": {
                  Row: {
                    "actor": string,"created_at": string,"decision": string,"id": string,"item_id": string,"item_version": number,"reason": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actor": string,"created_at"?: string,"decision": string,"id"?: string,"item_id": string,"item_version": number,"reason"?: string | null
                  }
                  Update: {
                    "actor"?: string,"created_at"?: string,"decision"?: string,"id"?: string,"item_id"?: string,"item_version"?: number,"reason"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "item_reviews_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "settlement_items"
      referencedColumns: ["id"]
    }
                  ]
                },"monthly_reports": {
                  Row: {
                    "created_at": string,"declaration_at": string | null,"declaration_by": string | null,"id": string,"kind": string,"month": string,"status": string,"submitted_at": string | null,"trainer_id": string,"updated_at": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"declaration_at"?: string | null,"declaration_by"?: string | null,"id"?: string,"kind"?: string,"month": string,"status"?: string,"submitted_at"?: string | null,"trainer_id": string,"updated_at"?: string,"version"?: number
                  }
                  Update: {
                    "created_at"?: string,"declaration_at"?: string | null,"declaration_by"?: string | null,"id"?: string,"kind"?: string,"month"?: string,"status"?: string,"submitted_at"?: string | null,"trainer_id"?: string,"updated_at"?: string,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "monthly_reports_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "missing_reports"
      referencedColumns: ["trainer_id"]
    },{
      foreignKeyName: "monthly_reports_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "trainers"
      referencedColumns: ["id"]
    }
                  ]
                },"notification_sends": {
                  Row: {
                    "attempts": number,"created_at": string,"dedupe_key": string,"id": string,"kind": string,"last_attempt_at": string | null,"last_error": string | null,"period_month": string | null,"recipient_user_id": string | null,"sent_at": string | null,"subject_key": string | null,"trainer_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"created_at"?: string,"dedupe_key": string,"id"?: string,"kind": string,"last_attempt_at"?: string | null,"last_error"?: string | null,"period_month"?: string | null,"recipient_user_id"?: string | null,"sent_at"?: string | null,"subject_key"?: string | null,"trainer_id": string
                  }
                  Update: {
                    "attempts"?: number,"created_at"?: string,"dedupe_key"?: string,"id"?: string,"kind"?: string,"last_attempt_at"?: string | null,"last_error"?: string | null,"period_month"?: string | null,"recipient_user_id"?: string | null,"sent_at"?: string | null,"subject_key"?: string | null,"trainer_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notification_sends_recipient_user_id_fkey"
      columns: ["recipient_user_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notification_sends_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "missing_reports"
      referencedColumns: ["trainer_id"]
    },{
      foreignKeyName: "notification_sends_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "trainers"
      referencedColumns: ["id"]
    }
                  ]
                },"report_revisions": {
                  Row: {
                    "kind": string,"report_id": string,"revision": number,"snapshot": NonNullable<Json>,"submitted_at": string,"submitted_by": string
                  }
                  ComputedFields: never
                  Insert: {
                    "kind": string,"report_id": string,"revision": number,"snapshot": NonNullable<Json>,"submitted_at"?: string,"submitted_by": string
                  }
                  Update: {
                    "kind"?: string,"report_id"?: string,"revision"?: number,"snapshot"?: NonNullable<Json>,"submitted_at"?: string,"submitted_by"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "report_revisions_report_id_fkey"
      columns: ["report_id"]
isOneToOne: false
      referencedRelation: "monthly_reports"
      referencedColumns: ["id"]
    }
                  ]
                },"settlement_item_versions": {
                  Row: {
                    "agreement_id": string,"amount_grosz": number,"basis": string,"created_at": string,"delta_grosz": number,"direction": string,"item_id": string,"quantity": number,"rate_grosz": number,"version": number,"workshop_version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "agreement_id": string,"amount_grosz": number,"basis": string,"created_at"?: string,"delta_grosz"?: number,"direction": string,"item_id": string,"quantity": number,"rate_grosz": number,"version": number,"workshop_version": number
                  }
                  Update: {
                    "agreement_id"?: string,"amount_grosz"?: number,"basis"?: string,"created_at"?: string,"delta_grosz"?: number,"direction"?: string,"item_id"?: string,"quantity"?: number,"rate_grosz"?: number,"version"?: number,"workshop_version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "settlement_item_versions_agreement_id_fkey"
      columns: ["agreement_id"]
isOneToOne: false
      referencedRelation: "agreements"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "settlement_item_versions_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "settlement_items"
      referencedColumns: ["id"]
    }
                  ]
                },"settlement_items": {
                  Row: {
                    "created_at": string,"current_version": number,"id": string,"report_id": string,"status": string,"trainer_id": string,"updated_at": string,"workshop_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"current_version"?: number,"id"?: string,"report_id": string,"status": string,"trainer_id": string,"updated_at"?: string,"workshop_id": string
                  }
                  Update: {
                    "created_at"?: string,"current_version"?: number,"id"?: string,"report_id"?: string,"status"?: string,"trainer_id"?: string,"updated_at"?: string,"workshop_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "settlement_items_report_id_fkey"
      columns: ["report_id"]
isOneToOne: false
      referencedRelation: "monthly_reports"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "settlement_items_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "missing_reports"
      referencedColumns: ["trainer_id"]
    },{
      foreignKeyName: "settlement_items_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "trainers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "settlement_items_workshop_id_fkey"
      columns: ["workshop_id"]
isOneToOne: true
      referencedRelation: "workshops"
      referencedColumns: ["id"]
    }
                  ]
                },"trainers": {
                  Row: {
                    "activated_at": string | null,"activated_by": string | null,"activation_status": Database["lpa"]['Enums']["activation_status"],"avatar_object_key": string | null,"billing": NonNullable<Json>,"billing_email": string | null,"certification_verified": boolean,"company_address": string | null,"company_name": string | null,"company_phone": string | null,"company_tax_id": string | null,"created_at": string,"email": string | null,"final_reporting_month": string | null,"first_name": string,"first_reporting_month": string | null,"id": string,"last_name": string,"phone": string | null,"settlement_kind": string | null,"updated_at": string,"welcome_email_sent_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "activated_at"?: string | null,"activated_by"?: string | null,"activation_status"?: Database["lpa"]['Enums']["activation_status"],"avatar_object_key"?: string | null,"billing"?: NonNullable<Json>,"billing_email"?: string | null,"certification_verified"?: boolean,"company_address"?: string | null,"company_name"?: string | null,"company_phone"?: string | null,"company_tax_id"?: string | null,"created_at"?: string,"email"?: string | null,"final_reporting_month"?: string | null,"first_name"?: string,"first_reporting_month"?: string | null,"id": string,"last_name"?: string,"phone"?: string | null,"settlement_kind"?: string | null,"updated_at"?: string,"welcome_email_sent_at"?: string | null
                  }
                  Update: {
                    "activated_at"?: string | null,"activated_by"?: string | null,"activation_status"?: Database["lpa"]['Enums']["activation_status"],"avatar_object_key"?: string | null,"billing"?: NonNullable<Json>,"billing_email"?: string | null,"certification_verified"?: boolean,"company_address"?: string | null,"company_name"?: string | null,"company_phone"?: string | null,"company_tax_id"?: string | null,"created_at"?: string,"email"?: string | null,"final_reporting_month"?: string | null,"first_name"?: string,"first_reporting_month"?: string | null,"id"?: string,"last_name"?: string,"phone"?: string | null,"settlement_kind"?: string | null,"updated_at"?: string,"welcome_email_sent_at"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"user_roles": {
                  Row: {
                    "created_at": string,"role": Database["lpa"]['Enums']["app_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"role": Database["lpa"]['Enums']["app_role"],"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"role"?: Database["lpa"]['Enums']["app_role"],"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"voivodeships": {
                  Row: {
                    "code": string,"label": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"label": string,"sort_order": number
                  }
                  Update: {
                    "code"?: string,"label"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"workshop_documents": {
                  Row: {
                    "created_at": string,"created_by": string,"id": string,"mime_type": string,"object_key": string,"original_name": string,"size_bytes": number,"trainer_id": string,"workshop_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by": string,"id"?: string,"mime_type": string,"object_key": string,"original_name": string,"size_bytes": number,"trainer_id": string,"workshop_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"mime_type"?: string,"object_key"?: string,"original_name"?: string,"size_bytes"?: number,"trainer_id"?: string,"workshop_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "workshop_documents_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "missing_reports"
      referencedColumns: ["trainer_id"]
    },{
      foreignKeyName: "workshop_documents_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "trainers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "workshop_documents_workshop_id_fkey"
      columns: ["workshop_id"]
isOneToOne: false
      referencedRelation: "workshops"
      referencedColumns: ["id"]
    }
                  ]
                },"workshops": {
                  Row: {
                    "age_from": number | null,"age_to": number | null,"agreement_rate_id": string | null,"children": number | null,"classes": string | null,"co_trainer_text": string | null,"confirmation_status": string,"course_text": string | null,"created_at": string,"delivery_date": string | null,"delivery_end_date": string | null,"facility_id": string | null,"foundation_hours": number | null,"foundation_order_number": string | null,"frozen_amount_grosz": number | null,"funding_description": string | null,"funding_source_code": string | null,"group_count": number | null,"id": string,"is_historical": boolean,"notes": string | null,"organizer": Database["lpa"]['Enums']["workshop_organizer"] | null,"own_compensation": string | null,"own_pricing": string | null,"report_month": string,"state": string,"teaching_periods": number | null,"trainer_id": string,"updated_at": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "age_from"?: number | null,"age_to"?: number | null,"agreement_rate_id"?: string | null,"children"?: number | null,"classes"?: string | null,"co_trainer_text"?: string | null,"confirmation_status"?: string,"course_text"?: string | null,"created_at"?: string,"delivery_date"?: string | null,"delivery_end_date"?: string | null,"facility_id"?: string | null,"foundation_hours"?: number | null,"foundation_order_number"?: string | null,"frozen_amount_grosz"?: number | null,"funding_description"?: string | null,"funding_source_code"?: string | null,"group_count"?: number | null,"id": string,"is_historical"?: boolean,"notes"?: string | null,"organizer"?: Database["lpa"]['Enums']["workshop_organizer"] | null,"own_compensation"?: string | null,"own_pricing"?: string | null,"report_month": string,"state"?: string,"teaching_periods"?: number | null,"trainer_id": string,"updated_at"?: string,"version"?: number
                  }
                  Update: {
                    "age_from"?: number | null,"age_to"?: number | null,"agreement_rate_id"?: string | null,"children"?: number | null,"classes"?: string | null,"co_trainer_text"?: string | null,"confirmation_status"?: string,"course_text"?: string | null,"created_at"?: string,"delivery_date"?: string | null,"delivery_end_date"?: string | null,"facility_id"?: string | null,"foundation_hours"?: number | null,"foundation_order_number"?: string | null,"frozen_amount_grosz"?: number | null,"funding_description"?: string | null,"funding_source_code"?: string | null,"group_count"?: number | null,"id"?: string,"is_historical"?: boolean,"notes"?: string | null,"organizer"?: Database["lpa"]['Enums']["workshop_organizer"] | null,"own_compensation"?: string | null,"own_pricing"?: string | null,"report_month"?: string,"state"?: string,"teaching_periods"?: number | null,"trainer_id"?: string,"updated_at"?: string,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "workshops_agreement_rate_id_fkey"
      columns: ["agreement_rate_id"]
isOneToOne: false
      referencedRelation: "agreement_rates"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "workshops_facility_id_fkey"
      columns: ["facility_id"]
isOneToOne: false
      referencedRelation: "facilities"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "workshops_funding_source_code_fkey"
      columns: ["funding_source_code"]
isOneToOne: false
      referencedRelation: "funding_sources"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "workshops_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "missing_reports"
      referencedColumns: ["trainer_id"]
    },{
      foreignKeyName: "workshops_trainer_id_fkey"
      columns: ["trainer_id"]
isOneToOne: false
      referencedRelation: "trainers"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "missing_reports": {
                  Row: {
                    "email": string | null,"final_reporting_month": string | null,"first_name": string,"first_reporting_month": string | null,"last_name": string,"month": string | null,"trainer_id": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "choose_zero_monthly_report":
{ Args: { "p_month": string }; Returns: {
              "created_at": string,
"declaration_at": string | null,
"declaration_by": string | null,
"id": string,
"kind": string,
"month": string,
"status": string,
"submitted_at": string | null,
"trainer_id": string,
"updated_at": string,
"version": number
            }
                          SetofOptions: {
        from: "*"
        to: "monthly_reports"
        isOneToOne: true
        isSetofReturn: false
      } },
"claim_notification_send":
{ Args: { "p_dedupe_key": string,"p_kind": string,"p_max_attempts"?: number,"p_period_month"?: string | null,"p_recipient_user_id": string,"p_stale_minutes"?: number,"p_subject_key"?: string | null,"p_trainer_id": string }; Returns: boolean
                           },
"facility_is_complete":
{ Args: { "p_facility_id": string }; Returns: boolean
                           },
"fold_decimal_digits_to_ascii":
{ Args: { "p_text": string }; Returns: string
                           },
"in_submit_ctx":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"in_zero_choice_ctx":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"licence_amount":
{ Args: { "p_workshop_id": string }; Returns: number
                           },
"licence_amount_internals":
{ Args: { "p_workshop_id": string }; Returns: Record<string, unknown>
                           },
"mark_notification_send_sent":
{ Args: { "p_dedupe_key": string }; Returns: undefined
                           },
"monthly_report_month_is_submitted":
{ Args: { "p_month": string,"p_trainer_id": string }; Returns: boolean
                           },
"profile_text_rejects_pesel":
{ Args: { "value": string }; Returns: boolean
                           },
"record_notification_send_failure":
{ Args: { "p_dedupe_key": string,"p_error": string,"p_max_attempts"?: number,"p_retryable": boolean }; Returns: undefined
                           },
"provision_google_trainer":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"replace_workshop_document":
{ Args: { "p_mime_type": string,"p_object_key": string,"p_original_name": string,"p_size_bytes": number,"p_workshop_id": string }; Returns: {
              "created_at": string,
"created_by": string,
"id": string,
"mime_type": string,
"object_key": string,
"original_name": string,
"size_bytes": number,
"trainer_id": string,
"workshop_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "workshop_documents"
        isOneToOne: true
        isSetofReturn: false
      } },
"submit_monthly_report":
{ Args: { "p_report_id": string,"p_version": number }; Returns: {
              "created_at": string,
"declaration_at": string | null,
"declaration_by": string | null,
"id": string,
"kind": string,
"month": string,
"status": string,
"submitted_at": string | null,
"trainer_id": string,
"updated_at": string,
"version": number
            }
                          SetofOptions: {
        from: "*"
        to: "monthly_reports"
        isOneToOne: true
        isSetofReturn: false
      } } |
{ Args: { "p_declared": boolean,"p_report_id": string,"p_version": number }; Returns: {
              "created_at": string,
"declaration_at": string | null,
"declaration_by": string | null,
"id": string,
"kind": string,
"month": string,
"status": string,
"submitted_at": string | null,
"trainer_id": string,
"updated_at": string,
"version": number
            }
                          SetofOptions: {
        from: "*"
        to: "monthly_reports"
        isOneToOne: true
        isSetofReturn: false
      } },
"switch_monthly_report_to_workshops":
{ Args: { "p_report_id": string }; Returns: {
              "created_at": string,
"declaration_at": string | null,
"declaration_by": string | null,
"id": string,
"kind": string,
"month": string,
"status": string,
"submitted_at": string | null,
"trainer_id": string,
"updated_at": string,
"version": number
            }
                          SetofOptions: {
        from: "*"
        to: "monthly_reports"
        isOneToOne: true
        isSetofReturn: false
      } },
"upsert_settlement_item_for_workshop":
{ Args: { "p_report_id": string,"p_workshop_id": string }; Returns: undefined
                           },
"workshops_assert_report_month_mutable":
{ Args: { "p_report_month": string,"p_trainer_id": string }; Returns: undefined
                           }
          }
          Enums: {
            "activation_status": "pending"|"active"|"inactive","app_role": "trainer"|"admin","workshop_organizer": "own"|"foundation"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "lpa">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "lpa": {
          Enums: {
            "activation_status": ["pending", "active", "inactive"],"app_role": ["trainer", "admin"],"workshop_organizer": ["own", "foundation"]
          }
        }
} as const
