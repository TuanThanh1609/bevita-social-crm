import axios, { AxiosInstance } from 'axios';
import config from '../config';

export class NocoDBClient {
  public client: AxiosInstance;
  public projectId: string;

  constructor() {
    this.projectId = config.nocodb.projectId;
    this.client = axios.create({
      baseURL: config.nocodb.url,
      headers: {
        'Content-Type': 'application/json',
        'xc-token': config.nocodb.apiKey
      }
    });
  }

  // Contacts
  async createContact(data: any): Promise<any> {
    const response = await this.client.post(`/api/v2/tables/contacts/records`, {
      ...data
    }, {
      params: { projectId: this.projectId }
    });
    return response.data;
  }

  async getContactByExternalId(externalId: string, platform: string): Promise<any> {
    const response = await this.client.get(`/api/v2/tables/contacts/records`, {
      params: {
        projectId: this.projectId,
        where: `(external_id,eq,${externalId})`
      }
    });
    return response.data.list?.[0] || null;
  }

  async updateContact(id: string, data: any): Promise<any> {
    const response = await this.client.patch(`/api/v2/tables/contacts/records/${id}`, {
      ...data
    }, {
      params: { projectId: this.projectId }
    });
    return response.data;
  }

  // Conversations
  async createConversation(data: any): Promise<any> {
    const response = await this.client.post(`/api/v2/tables/conversations/records`, {
      ...data
    }, {
      params: { projectId: this.projectId }
    });
    return response.data;
  }

  async getConversationByPlatformId(platformId: string, platform: string): Promise<any> {
    const response = await this.client.get(`/api/v2/tables/conversations/records`, {
      params: {
        projectId: this.projectId,
        where: `(platform,eq,${platform})~(channel_id,eq,${platformId})`
      }
    });
    return response.data.list?.[0] || null;
  }

  async updateConversation(id: string, data: any): Promise<any> {
    const response = await this.client.patch(`/api/v2/tables/conversations/records/${id}`, {
      ...data
    }, {
      params: { projectId: this.projectId }
    });
    return response.data;
  }

  async getActiveConversation(contactId: string): Promise<any> {
    const response = await this.client.get(`/api/v2/tables/conversations/records`, {
      params: {
        projectId: this.projectId,
        where: `(contact_id,eq,${contactId})~(status,eq,active)`
      }
    });
    return response.data.list?.[0] || null;
  }

  // Messages
  async createMessage(data: any): Promise<any> {
    const response = await this.client.post(`/api/v2/tables/messages/records`, {
      ...data
    }, {
      params: { projectId: this.projectId }
    });
    return response.data;
  }

  async getMessagesByConversation(conversationId: string): Promise<any[]> {
    const response = await this.client.get(`/api/v2/tables/messages/records`, {
      params: {
        projectId: this.projectId,
        where: `(conversation_id,eq,${conversationId})`,
        sort: 'created_at'
      }
    });
    return response.data.list || [];
  }

  // Leads
  async createLead(data: any): Promise<any> {
    const response = await this.client.post(`/api/v2/tables/leads/records`, {
      ...data
    }, {
      params: { projectId: this.projectId }
    });
    return response.data;
  }

  async getLeadByContactId(contactId: string): Promise<any> {
    const response = await this.client.get(`/api/v2/tables/leads/records`, {
      params: {
        projectId: this.projectId,
        where: `(contact_id,eq,${contactId})`
      }
    });
    return response.data.list?.[0] || null;
  }

  async updateLead(id: string, data: any): Promise<any> {
    const response = await this.client.patch(`/api/v2/tables/leads/records/${id}`, {
      ...data
    }, {
      params: { projectId: this.projectId }
    });
    return response.data;
  }

  // Scheduled Tasks
  async createScheduledTask(data: any): Promise<any> {
    const response = await this.client.post(`/api/v2/tables/scheduled_tasks/records`, {
      ...data
    }, {
      params: { projectId: this.projectId }
    });
    return response.data;
  }

  async getPendingTasks(): Promise<any[]> {
    const response = await this.client.get(`/api/v2/tables/scheduled_tasks/records`, {
      params: {
        projectId: this.projectId,
        where: `(status,eq,pending)`,
        sort: 'scheduled_at'
      }
    });
    return response.data.list || [];
  }

  async updateScheduledTask(id: string, data: any): Promise<any> {
    const response = await this.client.patch(`/api/v2/tables/scheduled_tasks/records/${id}`, {
      ...data
    }, {
      params: { projectId: this.projectId }
    });
    return response.data;
  }
}

export const nocodb = new NocoDBClient();
export default nocodb;
