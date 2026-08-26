import type { RecordModel } from 'pocketbase'

export interface Company extends RecordModel {
  id: string
  name: string
  website?: string
  industry?: string
  size?: '1-10' | '11-50' | '51-200' | '201-500' | '500+'
  location?: string
  linkedin?: string
  notes?: string
  created: string
  updated: string
  collectionId: string
  collectionName: string
  expand?: {
    leads_via_company?: Lead[]
  }
}

export interface PipelineStage extends RecordModel {
  id: string
  name: string
  order: number
  color: string
  created: string
  updated: string
  collectionId: string
  collectionName: string
}

export type LeadSource = 'Indicação' | 'LinkedIn' | 'Site' | 'Evento' | 'Cold email' | 'Outro'

export interface Lead extends RecordModel {
  id: string
  name: string
  email?: string
  phone?: string
  linkedin?: string
  position?: string
  notes?: string
  company?: string
  stage: string
  source?: LeadSource
  value?: number
  created: string
  updated: string
  collectionId: string
  collectionName: string
  expand?: {
    company?: Company
    stage?: PipelineStage
  }
}

export type ActivityType = 'Chamada' | 'E-mail' | 'LinkedIn' | 'Reunião' | 'Nota'
export type ActivityOutcome =
  | 'Sem resposta'
  | 'Agendado'
  | 'Interessado'
  | 'Não interessado'
  | 'Concluído'

export interface Activity extends RecordModel {
  id: string
  lead: string
  type: ActivityType
  summary: string
  date: string
  outcome?: ActivityOutcome
  created: string
  updated: string
  collectionId: string
  collectionName: string
  expand?: {
    lead?: Lead
  }
}

export type FollowupStatus = 'Pendente' | 'Concluído'

export interface Followup extends RecordModel {
  id: string
  lead: string
  title: string
  due_date: string
  reminder_datetime?: string
  notes?: string
  status: FollowupStatus
  completed_at?: string
  created: string
  updated: string
  collectionId: string
  collectionName: string
  expand?: {
    lead?: Lead
  }
}

export interface AuthUser {
  id: string
  email: string
  name?: string
  avatar?: string
}
