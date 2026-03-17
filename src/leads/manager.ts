// Lead Management Module

import mockDb, { Lead } from '../db/mockDb';

export interface LeadData {
  id?: string;
  contactId: string;
  phone?: string;
  source: 'facebook' | 'tiktok' | 'zalo' | 'website';
  pipelineStage: PipelineStage;
  skinConcern?: string;
  intent?: 'ready' | 'exploring' | 'urgent';
  budgetLevel?: 'mức_1' | 'mức_2' | 'mức_3';
  hasImage?: boolean;
  assignedCoach?: string;
  notes?: string;
}

export type PipelineStage =
  | 'new_intake'
  | 'ai_recognizing'
  | 'waiting_response'
  | 'no_response'
  | 'need_identified'
  | 'collecting_info'
  | 'data_complete'
  | 'coach_reviewing'
  | 'protocol_sent'
  | 'customer_considering'
  | 'waiting_confirm'
  | 'pending_followup'
  | 'nurturing'
  | 'objection_handling'
  | 'declined'
  | 'lost_contact'
  | 'purchased';

// Pipeline stage configuration
export const PIPELINE_CONFIG: Record<PipelineStage, { label: string; color: string; next: PipelineStage[] }> = {
  new_intake: { label: 'Mới tiếp nhận', color: '#6B7280', next: ['ai_recognizing', 'waiting_response'] },
  ai_recognizing: { label: 'AI đang nhận diện', color: '#3B82F6', next: ['need_identified', 'waiting_response'] },
  waiting_response: { label: 'Chờ phản hồi', color: '#F59E0B', next: ['need_identified', 'no_response'] },
  no_response: { label: 'Không phản hồi', color: '#EF4444', next: ['lost_contact', 'nurturing'] },
  need_identified: { label: 'Đã nhận diện nhu cầu', color: '#10B981', next: ['collecting_info'] },
  collecting_info: { label: 'Đang thu thập thông tin', color: '#8B5CF6', next: ['data_complete'] },
  data_complete: { label: 'Đủ dữ liệu - Chờ Coach', color: '#EC4899', next: ['coach_reviewing'] },
  coach_reviewing: { label: 'Coach đang đánh giá', color: '#F97316', next: ['protocol_sent'] },
  protocol_sent: { label: 'Đã gửi phác đồ', color: '#14B8A6', next: ['customer_considering', 'waiting_confirm'] },
  customer_considering: { label: 'KH đang cân nhắc', color: '#6366F1', next: ['waiting_confirm', 'pending_followup'] },
  waiting_confirm: { label: 'Chờ xác nhận', color: '#84CC16', next: ['purchased', 'objection_handling'] },
  pending_followup: { label: 'Chờ follow-up', color: '#A855F7', next: ['nurturing'] },
  nurturing: { label: 'Đang nuôi dưỡng', color: '#D946EF', next: ['waiting_confirm', 'declined'] },
  objection_handling: { label: 'Xử lý phản đối', color: '#EAB308', next: ['waiting_confirm', 'declined'] },
  declined: { label: 'Từ chối', color: '#EF4444', next: ['nurturing'] },
  lost_contact: { label: 'Mất liên lạc', color: '#94A3B8', next: [] },
  purchased: { label: 'Đã mua', color: '#22C55E', next: [] }
};

export class LeadManager {
  /**
   * Create a new lead
   */
  async createLead(data: LeadData): Promise<Lead> {
    return await mockDb.createLead({
      contact_id: data.contactId,
      phone: data.phone,
      source: data.source,
      pipeline_stage: data.pipelineStage,
      skin_concern: data.skinConcern,
      intent: data.intent,
      budget_level: data.budgetLevel,
      has_image: data.hasImage,
      assigned_coach: data.assignedCoach,
      notes: data.notes
    });
  }

  /**
   * Update lead
   */
  async updateLead(leadId: string, data: Partial<LeadData>): Promise<Lead> {
    return await mockDb.updateLead(leadId, {
      pipeline_stage: data.pipelineStage,
      phone: data.phone,
      skin_concern: data.skinConcern,
      intent: data.intent,
      budget_level: data.budgetLevel,
      has_image: data.hasImage,
      assigned_coach: data.assignedCoach,
      notes: data.notes
    });
  }

  /**
   * Get lead by contact ID
   */
  async getLeadByContactId(contactId: string): Promise<Lead | null> {
    return await mockDb.getLeadByContactId(contactId);
  }

  /**
   * Move lead to next stage
   */
  async moveToStage(leadId: string, nextStage: PipelineStage): Promise<Lead> {
    const lead = await this.getLeadById(leadId);
    if (!lead) throw new Error('Lead not found');

    const currentConfig = PIPELINE_CONFIG[lead.pipeline_stage as PipelineStage];
    if (currentConfig && !currentConfig.next.includes(nextStage)) {
      console.warn(`Invalid stage transition from ${lead.pipeline_stage} to ${nextStage}`);
    }

    return await this.updateLead(leadId, { pipelineStage: nextStage });
  }

  /**
   * Get lead by ID
   */
  async getLeadById(leadId: string): Promise<Lead | null> {
    const allLeads = mockDb.getAllData().leads;
    return allLeads.find(l => l.id === leadId) || null;
  }

  /**
   * Get leads by pipeline stage
   */
  async getLeadsByStage(stage: PipelineStage): Promise<Lead[]> {
    const allLeads = mockDb.getAllData().leads;
    return allLeads.filter(l => l.pipeline_stage === stage);
  }

  /**
   * Assign lead to coach
   */
  async assignToCoach(leadId: string, coachId: string): Promise<Lead> {
    return await this.updateLead(leadId, {
      assignedCoach: coachId,
      pipelineStage: 'coach_reviewing'
    });
  }

  /**
   * Get leads by coach
   */
  async getLeadsByCoach(coachId: string): Promise<Lead[]> {
    const allLeads = mockDb.getAllData().leads;
    return allLeads.filter(l => l.assigned_coach === coachId);
  }

  /**
   * Get pipeline statistics
   */
  async getPipelineStats(): Promise<Record<PipelineStage, number>> {
    const allLeads = mockDb.getAllData().leads;
    const stats: Record<string, number> = {};

    for (const stage of Object.keys(PIPELINE_CONFIG)) {
      stats[stage] = allLeads.filter(l => l.pipeline_stage === stage).length;
    }

    return stats as Record<PipelineStage, number>;
  }

  /**
   * Convert lead to customer
   */
  async convertToCustomer(leadId: string): Promise<Lead> {
    return await this.updateLead(leadId, {
      pipelineStage: 'purchased'
    });
  }

  /**
   * Mark lead as lost
   */
  async markAsLost(leadId: string, reason?: string): Promise<Lead> {
    return await this.updateLead(leadId, {
      pipelineStage: 'lost_contact',
      notes: reason ? `Lost: ${reason}` : 'Marked as lost'
    });
  }
}

export const leadManager = new LeadManager();
export default leadManager;
