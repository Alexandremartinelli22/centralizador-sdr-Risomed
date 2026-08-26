import pb from '@/lib/pocketbase/client'
import { Company, Lead, PipelineStage, Activity, Followup } from '@/types/crm'

// Companies Service
export const companyService = {
  async getAll(): Promise<Company[]> {
    return await pb.collection('companies').getFullList<Company>({
      sort: 'name',
    })
  },

  async getById(id: string): Promise<Company> {
    return await pb.collection('companies').getOne<Company>(id)
  },

  async create(data: Partial<Company>): Promise<Company> {
    return await pb.collection('companies').create<Company>(data)
  },

  async update(id: string, data: Partial<Company>): Promise<Company> {
    return await pb.collection('companies').update<Company>(id, data)
  },

  async delete(id: string): Promise<boolean> {
    return await pb.collection('companies').delete(id)
  },
}

// Pipeline Stages Service
export const stageService = {
  async getAll(): Promise<PipelineStage[]> {
    return await pb.collection('pipeline_stages').getFullList<PipelineStage>({
      sort: 'order',
    })
  },

  async getById(id: string): Promise<PipelineStage> {
    return await pb.collection('pipeline_stages').getOne<PipelineStage>(id)
  },

  async create(data: Partial<PipelineStage>): Promise<PipelineStage> {
    return await pb.collection('pipeline_stages').create<PipelineStage>(data)
  },

  async update(id: string, data: Partial<PipelineStage>): Promise<PipelineStage> {
    return await pb.collection('pipeline_stages').update<PipelineStage>(id, data)
  },

  async delete(id: string): Promise<boolean> {
    return await pb.collection('pipeline_stages').delete(id)
  },
}

// Leads Service
export const leadService = {
  async getAll(filter?: string): Promise<Lead[]> {
    return await pb.collection('leads').getFullList<Lead>({
      sort: '-created',
      expand: 'company,stage',
      filter: filter || '',
    })
  },

  async getById(id: string): Promise<Lead> {
    return await pb.collection('leads').getOne<Lead>(id, {
      expand: 'company,stage',
    })
  },

  async create(data: Partial<Lead>): Promise<Lead> {
    return await pb.collection('leads').create<Lead>(data, {
      expand: 'company,stage',
    })
  },

  async update(id: string, data: Partial<Lead>): Promise<Lead> {
    return await pb.collection('leads').update<Lead>(id, data, {
      expand: 'company,stage',
    })
  },

  async delete(id: string): Promise<boolean> {
    return await pb.collection('leads').delete(id)
  },
}

// Activities Service
export const activityService = {
  async getAll(filter?: string): Promise<Activity[]> {
    return await pb.collection('activities').getFullList<Activity>({
      sort: '-date,-created',
      expand: 'lead,lead.company,lead.stage',
      filter: filter || '',
    })
  },

  async getByLeadId(leadId: string): Promise<Activity[]> {
    return await pb.collection('activities').getFullList<Activity>({
      filter: `lead = "${leadId}"`,
      sort: '-date,-created',
    })
  },

  async create(data: Partial<Activity>): Promise<Activity> {
    return await pb.collection('activities').create<Activity>(data, {
      expand: 'lead',
    })
  },

  async update(id: string, data: Partial<Activity>): Promise<Activity> {
    return await pb.collection('activities').update<Activity>(id, data, {
      expand: 'lead',
    })
  },

  async delete(id: string): Promise<boolean> {
    return await pb.collection('activities').delete(id)
  },
}

// Followups Service
export const followupService = {
  async getAll(filter?: string): Promise<Followup[]> {
    return await pb.collection('followups').getFullList<Followup>({
      sort: 'due_date',
      expand: 'lead,lead.company,lead.stage',
      filter: filter || '',
    })
  },

  async getByLeadId(leadId: string): Promise<Followup[]> {
    return await pb.collection('followups').getFullList<Followup>({
      filter: `lead = "${leadId}"`,
      sort: 'due_date',
    })
  },

  async create(data: Partial<Followup>): Promise<Followup> {
    return await pb.collection('followups').create<Followup>(data, {
      expand: 'lead',
    })
  },

  async update(id: string, data: Partial<Followup>): Promise<Followup> {
    return await pb.collection('followups').update<Followup>(id, data, {
      expand: 'lead',
    })
  },

  async complete(id: string): Promise<Followup> {
    return await pb.collection('followups').update<Followup>(
      id,
      {
        status: 'Concluído',
        completed_at: new Date().toISOString(),
      },
      {
        expand: 'lead',
      },
    )
  },

  async delete(id: string): Promise<boolean> {
    return await pb.collection('followups').delete(id)
  },
}
