// Workflow Engine - Core message routing and conversation management

import { v4 as uuidv4 } from 'uuid';
import { intentRecognizer, IntentResult } from '../ai/intentRecognizer';
import { responseGenerator, ConversationStep, ResponseData } from '../ai/responseGenerator';
import { facebookPlatform } from '../integrations/facebook';
import { tiktokPlatform } from '../integrations/tiktok';
// Use mock database for testing, switch to db for production
import mockDb from '../db/mockDb';
const db = mockDb; // Change to db for production

export interface IncomingMessage {
  platform: 'facebook' | 'tiktok';
  senderId: string;
  senderName?: string;
  messageId: string;
  text: string;
  attachments?: string[];
  timestamp: number;
}

export interface ConversationState {
  id: string;
  contactId: string;
  platform: 'facebook' | 'tiktok';
  currentStep: ConversationStep;
  stepData: Record<string, any>;
  lastMessageAt: number;
  retryCount: Record<string, number>;
  ageGroup?: 'over_42' | 'under_42';
}

// In-memory conversation state store (in production, use Redis or database)
const conversationStates: Map<string, ConversationState> = new Map();

export class MessageRouter {
  /**
   * Process incoming message
   */
  async processMessage(message: IncomingMessage): Promise<void> {
    console.log(`Processing message from ${message.platform} user ${message.senderId}`);

    try {
      // 1. Get or create contact
      let contact = await this.getOrCreateContact(message);

      // 2. Get or create conversation
      let conversation = await this.getOrCreateConversation(message, contact.id);

      // 3. Get conversation state
      let state = this.getConversationState(conversation.id);

      // 4. Recognize intent from message
      const intent = intentRecognizer.recognize(message.text);

      // 5. Save inbound message to database
      await this.saveMessage(conversation.id, 'inbound', message.text, intent, false);

      // 6. Determine next step and generate response
      const response = await this.determineResponse(message, conversation.id, state, intent);

      // 7. Send response to user
      await this.sendResponse(message.platform, message.senderId, response);

      // 8. Save outbound message to database
      await this.saveMessage(conversation.id, 'outbound', response.message, intent, true);

      // 9. Update conversation state
      await this.updateConversationState(conversation.id, response, state, intent, message);

    } catch (error) {
      console.error('Error processing message:', error);
    }
  }

  /**
   * Get or create contact in database
   */
  private async getOrCreateContact(message: IncomingMessage): Promise<any> {
    try {
      // Try to find existing contact
      const existing = await db.getContactByExternalId(message.senderId, message.platform);

      if (existing) {
        return existing;
      }

      // Create new contact
      const newContact = await db.createContact({
        external_id: message.senderId,
        platform: message.platform,
        name: message.senderName || 'Unknown',
        tags: ['lead_mới']
      });

      return newContact;
    } catch (error) {
      console.error('Error getting/creating contact:', error);
      throw error;
    }
  }

  /**
   * Get or create conversation
   */
  private async getOrCreateConversation(message: IncomingMessage, contactId: string): Promise<any> {
    try {
      // Check for active conversation
      const active = await db.getActiveConversation(contactId);

      if (active) {
        return active;
      }

      // Create new conversation
      const newConversation = await db.createConversation({
        contact_id: contactId,
        platform: message.platform,
        channel_id: message.senderId,
        status: 'active',
        current_step: 'B0'
      });

      return newConversation;
    } catch (error) {
      console.error('Error getting/creating conversation:', error);
      throw error;
    }
  }

  /**
   * Get conversation state from memory
   */
  private getConversationState(conversationId: string): ConversationState {
    if (!conversationStates.has(conversationId)) {
      conversationStates.set(conversationId, {
        id: conversationId,
        contactId: '',
        platform: 'facebook',
        currentStep: 'B0',
        stepData: {},
        lastMessageAt: Date.now(),
        retryCount: {}
      });
    }

    return conversationStates.get(conversationId)!;
  }

  /**
   * Determine response based on message and current step
   */
  private async determineResponse(
    message: IncomingMessage,
    conversationId: string,
    state: ConversationState,
    intent: IntentResult
  ): Promise<ResponseData> {
    const platform = message.platform === 'facebook' ? facebookPlatform : tiktokPlatform;

    // Check if message is just emoji
    if (intentRecognizer.isOnlyEmoji(message.text)) {
      return responseGenerator.generate(state.currentStep, message.text, intent);
    }

    // Process based on current step
    switch (state.currentStep) {
      case 'B0':
        return this.processB0(message, state, intent);
      case 'B1':
        return this.processB1(message, state);
      case 'B2':
        return this.processB2(message, state);
      case 'B3':
        return this.processB3(message, state);
      case 'B4':
        return this.processB4(message, state);
      case 'B5':
        return this.processB5(message, state);
      case 'B6':
        return this.processB6(message, state);
      default:
        return responseGenerator.generate('B0', message.text, intent);
    }
  }

  /**
   * Process B0 - Need recognition
   */
  private processB0(message: IncomingMessage, state: ConversationState, intent: IntentResult): ResponseData {
    // If ready intent, handle price inquiry first
    if (intent.intent === 'ready') {
      const response = responseGenerator.generate('B0', message.text, intent);
      // After price inquiry, move to B0 to collect need
      state.currentStep = 'B0';
      return response;
    }

    // If skin concern detected, move to B1
    if (intent.skinConcern) {
      state.stepData.skinConcern = intent.skinConcern;
      state.stepData.intent = intent.intent;

      // Send confirmation and move to B1
      responseGenerator.setAgeGroup(state.ageGroup || 'under_42');
      const confirmation = responseGenerator.generateConfirmation('B0');
      // Then ask B1 questions
      return responseGenerator.generate('B1', message.text, intent);
    }

    // Continue with B0
    responseGenerator.setAgeGroup(state.ageGroup || 'under_42');
    return responseGenerator.generate('B0', message.text, intent);
  }

  /**
   * Process B1 - Basic info + photos
   */
  private processB1(message: IncomingMessage, state: ConversationState): ResponseData {
    responseGenerator.setAgeGroup(state.ageGroup || 'under_42');

    // Extract age if provided
    const age = intentRecognizer.extractAge(message.text);
    if (age) {
      state.stepData.age = age;
      state.ageGroup = age > 42 ? 'over_42' : 'under_42';
      responseGenerator.setAgeGroup(state.ageGroup);
    }

    // Check for photo attachments
    if (message.attachments && message.attachments.length > 0) {
      state.stepData.hasPhotos = true;
      state.stepData.photoUrls = message.attachments;
    }

    // Check for province
    const text = message.text.toLowerCase();
    if (text.includes('tp') || text.includes('tỉnh') || text.includes('hà nội') || text.includes('hcm')) {
      state.stepData.province = message.text;
    }

    return responseGenerator.generate('B2', message.text);
  }

  /**
   * Process B2 - Products & Services
   */
  private processB2(message: IncomingMessage, state: ConversationState): ResponseData {
    responseGenerator.setAgeGroup(state.ageGroup || 'under_42');

    // Save product info
    if (message.text) {
      state.stepData.products = message.text;
    }

    return responseGenerator.generate('B3', message.text);
  }

  /**
   * Process B3 - Health & Lifestyle
   */
  private processB3(message: IncomingMessage, state: ConversationState): ResponseData {
    responseGenerator.setAgeGroup(state.ageGroup || 'under_42');

    // Save health info
    if (message.text) {
      state.stepData.healthInfo = message.text;
    }

    return responseGenerator.generate('B4', message.text);
  }

  /**
   * Process B4 - Phone number
   */
  private processB4(message: IncomingMessage, state: ConversationState): ResponseData {
    responseGenerator.setAgeGroup(state.ageGroup || 'under_42');

    // Extract phone number
    const phone = intentRecognizer.extractPhoneNumber(message.text);
    if (phone) {
      state.stepData.phone = phone;
    }

    return responseGenerator.generate('B5', message.text);
  }

  /**
   * Process B5 - Budget
   */
  private processB5(message: IncomingMessage, state: ConversationState): ResponseData {
    const text = message.text.toLowerCase();

    // Determine budget level
    if (text.includes('mức 1') || text.includes('2-5') || text.includes('2 đến 5')) {
      state.stepData.budgetLevel = 'mức_1';
    } else if (text.includes('mức 2') || text.includes('5-8') || text.includes('5 đến 8')) {
      state.stepData.budgetLevel = 'mức_2';
    } else if (text.includes('mức 3') || text.includes('8-12') || text.includes('8 đến 12')) {
      state.stepData.budgetLevel = 'mức_3';
    }

    return responseGenerator.generate('B6', message.text);
  }

  /**
   * Process B6 - Coach review
   */
  private processB6(message: IncomingMessage, state: ConversationState): ResponseData {
    return responseGenerator.generate('B6', message.text);
  }

  /**
   * Update conversation state after response
   */
  private async updateConversationState(
    conversationId: string,
    response: ResponseData,
    state: ConversationState,
    intent: IntentResult,
    message: IncomingMessage
  ): Promise<void> {
    // Update step if changed
    if (response.step && response.step !== state.currentStep) {
      state.currentStep = response.step;
    }

    // Save step data to database
    try {
      await db.updateConversation(conversationId, {
        current_step: state.currentStep,
        step_data: JSON.stringify(state.stepData)
      });

      // If phone collected (B4), create/update lead
      if (state.stepData.phone) {
        await this.createOrUpdateLead(state, intent);
      }
    } catch (error) {
      console.error('Error updating conversation state:', error);
    }

    // Update memory state
    state.lastMessageAt = Date.now();
    conversationStates.set(conversationId, state);
  }

  /**
   * Create or update lead
   */
  private async createOrUpdateLead(state: ConversationState, intent: IntentResult): Promise<void> {
    try {
      const existingLead = await db.getLeadByContactId(state.contactId);

      const leadData: any = {
        phone: state.stepData.phone,
        source: state.platform,
        pipeline_stage: 'new_intake',
        skin_concern: state.stepData.skinConcern || null,
        intent: state.stepData.intent || intent?.intent || 'exploring',
        budget_level: state.stepData.budgetLevel || null,
        has_image: state.stepData.hasPhotos || false
      };

      if (existingLead) {
        await db.updateLead(existingLead.id, leadData);
      } else {
        leadData.contact_id = state.contactId;
        await db.createLead(leadData);
      }
    } catch (error) {
      console.error('Error creating/updating lead:', error);
    }
  }

  /**
   * Send response to user
   */
  private async sendResponse(
    platform: 'facebook' | 'tiktok',
    recipientId: string,
    response: ResponseData
  ): Promise<void> {
    const platformInstance = platform === 'facebook' ? facebookPlatform : tiktokPlatform;

    await platformInstance.sendMessage(
      recipientId,
      response.message,
      response.quickReplies?.buttons
    );
  }

  /**
   * Save message to database
   */
  private async saveMessage(
    conversationId: string,
    direction: 'inbound' | 'outbound',
    content: string,
    intent: IntentResult | null,
    isAiResponse: boolean
  ): Promise<void> {
    try {
      await db.createMessage({
        conversation_id: conversationId,
        direction,
        content,
        intent: intent?.skinConcern || undefined,
        is_ai_response: isAiResponse
      });
    } catch (error) {
      console.error('Error saving message:', error);
    }
  }
}

export const messageRouter = new MessageRouter();
export default messageRouter;
