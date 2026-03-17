// Mock Database for testing - In-memory storage

import { v4 as uuidv4 } from 'uuid';

// Types
export interface Contact {
  id: string;
  external_id: string;
  platform: 'facebook' | 'tiktok';
  name: string;
  phone?: string;
  age?: number;
  age_group?: string;
  province?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  contact_id: string;
  platform: 'facebook' | 'tiktok';
  channel_id: string;
  status: 'active' | 'closed';
  current_step: string;
  step_data?: string;
  assigned_to?: string;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  direction: 'inbound' | 'outbound';
  content: string;
  intent?: string;
  is_ai_response: boolean;
  created_at: string;
}

export interface Lead {
  id: string;
  contact_id: string;
  phone?: string;
  source: 'facebook' | 'tiktok' | 'zalo' | 'website';
  pipeline_stage: string;
  skin_concern?: string;
  intent?: string;
  budget_level?: string;
  has_image?: boolean;
  assigned_coach?: string;
  notes?: string;
  created_at: string;
}

// In-memory storage
class MockDatabase {
  private contacts: Map<string, Contact> = new Map();
  private conversations: Map<string, Conversation> = new Map();
  private messages: Map<string, Message[]> = new Map();
  private leads: Map<string, Lead> = new Map();

  constructor() {
    console.log('🗄️  Mock Database initialized');
  }

  // Contacts
  async createContact(data: Partial<Contact>): Promise<Contact> {
    const contact: Contact = {
      id: uuidv4(),
      external_id: data.external_id || '',
      platform: data.platform || 'facebook',
      name: data.name || 'Unknown',
      phone: data.phone,
      age: data.age,
      age_group: data.age_group,
      province: data.province,
      tags: data.tags || ['lead_mới'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.contacts.set(contact.id, contact);
    console.log(`📝 Created contact: ${contact.name} (${contact.platform})`);
    return contact;
  }

  async getContactByExternalId(externalId: string, platform: string): Promise<Contact | null> {
    for (const contact of this.contacts.values()) {
      if (contact.external_id === externalId && contact.platform === platform) {
        return contact;
      }
    }
    return null;
  }

  async updateContact(id: string, data: Partial<Contact>): Promise<Contact> {
    const contact = this.contacts.get(id);
    if (!contact) throw new Error('Contact not found');
    const updated = { ...contact, ...data, updated_at: new Date().toISOString() };
    this.contacts.set(id, updated);
    return updated;
  }

  // Conversations
  async createConversation(data: Partial<Conversation>): Promise<Conversation> {
    const conversation: Conversation = {
      id: uuidv4(),
      contact_id: data.contact_id || '',
      platform: data.platform || 'facebook',
      channel_id: data.channel_id || '',
      status: data.status || 'active',
      current_step: data.current_step || 'B0',
      step_data: data.step_data,
      assigned_to: data.assigned_to,
      created_at: new Date().toISOString()
    };
    this.conversations.set(conversation.id, conversation);
    this.messages.set(conversation.id, []);
    console.log(`💬 Created conversation: ${conversation.id} (step: ${conversation.current_step})`);
    return conversation;
  }

  async getConversationByPlatformId(platformId: string, platform: string): Promise<Conversation | null> {
    for (const conv of this.conversations.values()) {
      if (conv.channel_id === platformId && conv.platform === platform) {
        return conv;
      }
    }
    return null;
  }

  async updateConversation(id: string, data: Partial<Conversation>): Promise<Conversation> {
    const conv = this.conversations.get(id);
    if (!conv) throw new Error('Conversation not found');
    const updated = { ...conv, ...data };
    this.conversations.set(id, updated);
    console.log(`🔄 Updated conversation ${id}: step = ${updated.current_step}`);
    return updated;
  }

  async getActiveConversation(contactId: string): Promise<Conversation | null> {
    for (const conv of this.conversations.values()) {
      if (conv.contact_id === contactId && conv.status === 'active') {
        return conv;
      }
    }
    return null;
  }

  // Messages
  async createMessage(data: Partial<Message>): Promise<Message> {
    const message: Message = {
      id: uuidv4(),
      conversation_id: data.conversation_id || '',
      direction: data.direction || 'inbound',
      content: data.content || '',
      intent: data.intent,
      is_ai_response: data.is_ai_response || false,
      created_at: new Date().toISOString()
    };

    const messages = this.messages.get(message.conversation_id) || [];
    messages.push(message);
    this.messages.set(message.conversation_id, messages);

    const direction = message.direction === 'inbound' ? '📩' : '📤';
    console.log(`${direction} Message: ${message.content.substring(0, 50)}...`);

    return message;
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    return this.messages.get(conversationId) || [];
  }

  // Leads
  async createLead(data: Partial<Lead>): Promise<Lead> {
    const lead: Lead = {
      id: uuidv4(),
      contact_id: data.contact_id || '',
      phone: data.phone,
      source: data.source || 'facebook',
      pipeline_stage: data.pipeline_stage || 'new_intake',
      skin_concern: data.skin_concern,
      intent: data.intent,
      budget_level: data.budget_level,
      has_image: data.has_image,
      assigned_coach: data.assigned_coach,
      notes: data.notes,
      created_at: new Date().toISOString()
    };
    this.leads.set(lead.id, lead);
    console.log(`🎯 Created lead: ${lead.pipeline_stage} (source: ${lead.source})`);
    return lead;
  }

  async getLeadByContactId(contactId: string): Promise<Lead | null> {
    for (const lead of this.leads.values()) {
      if (lead.contact_id === contactId) {
        return lead;
      }
    }
    return null;
  }

  async updateLead(id: string, data: Partial<Lead>): Promise<Lead> {
    const lead = this.leads.get(id);
    if (!lead) throw new Error('Lead not found');
    const updated = { ...lead, ...data };
    this.leads.set(id, updated);
    console.log(`🎯 Updated lead ${id}: ${updated.pipeline_stage}`);
    return updated;
  }

  // Debug helpers
  printStats(): void {
    console.log('\n📊 Database Stats:');
    console.log(`   Contacts: ${this.contacts.size}`);
    console.log(`   Conversations: ${this.conversations.size}`);
    console.log(`   Leads: ${this.leads.size}`);

    // Count by pipeline stage
    const stages: Record<string, number> = {};
    for (const lead of this.leads.values()) {
      stages[lead.pipeline_stage] = (stages[lead.pipeline_stage] || 0) + 1;
    }
    console.log('\n📈 Pipeline:');
    for (const [stage, count] of Object.entries(stages)) {
      console.log(`   ${stage}: ${count}`);
    }
  }

  // Get all data for debugging
  getAllData() {
    return {
      contacts: Array.from(this.contacts.values()),
      conversations: Array.from(this.conversations.values()),
      messages: Array.from(this.messages.entries()).flat(),
      leads: Array.from(this.leads.values())
    };
  }
}

export const mockDb = new MockDatabase();
export default mockDb;
