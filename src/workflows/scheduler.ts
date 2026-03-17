// Follow-up Scheduler - Handles automatic follow-up messages

import { facebookPlatform } from '../integrations/facebook';
import { tiktokPlatform } from '../integrations/tiktok';
import { responseGenerator, ConversationStep } from '../ai/responseGenerator';
import mockDb from '../db/mockDb';
import config from '../config';

interface FollowUpTask {
  conversationId: string;
  contactId: string;
  platform: 'facebook' | 'tiktok';
  recipientId: string;
  step: ConversationStep;
  scheduledAt: Date;
  retryCount: number;
}

export class FollowUpScheduler {
  private scheduledTasks: Map<string, FollowUpTask> = new Map();
  private cronJob: any = null;

  /**
   * Start the scheduler
   */
  start(): void {
    console.log('Starting Follow-up Scheduler...');
    console.log('Follow-up Scheduler started (mock mode)');
  }

  /**
   * Stop the scheduler
   */
  stop(): void {
    if (this.cronJob) {
      this.cronJob = null;
    }
    console.log('Follow-up Scheduler stopped');
  }

  /**
   * Schedule a follow-up task
   */
  scheduleFollowUp(
    conversationId: string,
    contactId: string,
    platform: 'facebook' | 'tiktok',
    recipientId: string,
    step: ConversationStep,
    delayMs: number
  ): void {
    const taskId = `${conversationId}_${step}_${Date.now()}`;
    const scheduledAt = new Date(Date.now() + delayMs);

    const task: FollowUpTask = {
      conversationId,
      contactId,
      platform,
      recipientId,
      step,
      scheduledAt,
      retryCount: 0
    };

    this.scheduledTasks.set(taskId, task);
    console.log(`📅 Scheduled follow-up task ${taskId} for ${scheduledAt.toISOString()}`);
  }

  /**
   * Process scheduled tasks
   */
  private async processScheduledTasks(): Promise<void> {
    const now = new Date();

    for (const [taskId, task] of this.scheduledTasks.entries()) {
      if (task.scheduledAt <= now) {
        await this.executeFollowUp(taskId, task);
      }
    }
  }

  /**
   * Execute a follow-up task
   */
  private async executeFollowUp(taskId: string, task: FollowUpTask): Promise<void> {
    try {
      console.log(`Executing follow-up for conversation ${task.conversationId}, step ${task.step}`);

      // Get conversation to check current state
      const conversations = mockDb.getAllData().conversations;
      const conversation = conversations.find(c => c.id === task.conversationId);

      // If conversation already completed, skip
      if (conversation?.current_step === 'completed') {
        this.scheduledTasks.delete(taskId);
        return;
      }

      // Generate follow-up message
      const response = responseGenerator.generateFollowUp(task.step, task.retryCount);

      // Send message
      const platform = task.platform === 'facebook' ? facebookPlatform : tiktokPlatform;
      await platform.sendMessage(task.recipientId, response.message);

      // Increment retry count
      task.retryCount++;

      // Reschedule if under max retries
      if (task.retryCount < 2) {
        const delay = this.getFollowUpDelay(task.step, task.retryCount);
        task.scheduledAt = new Date(Date.now() + delay);
        this.scheduledTasks.set(taskId, task);
      } else {
        // Max retries reached
        await this.handleMaxRetries(task);
        this.scheduledTasks.delete(taskId);
      }

    } catch (error) {
      console.error(`Error executing follow-up task ${taskId}:`, error);
    }
  }

  /**
   * Get follow-up delay based on step
   */
  private getFollowUpDelay(step: ConversationStep, retryCount: number): number {
    switch (step) {
      case 'B0':
        return retryCount === 0
          ? config.workflow.followUpDelay1
          : config.workflow.followUpDelay2;
      case 'B1':
        return retryCount === 0 ? 30 * 60 * 1000 : 4 * 60 * 60 * 1000;
      case 'B2':
        return 1 * 60 * 60 * 1000;
      case 'B3':
        return 2 * 60 * 60 * 1000;
      case 'B4':
        return 1 * 60 * 60 * 1000;
      default:
        return 2 * 60 * 60 * 1000;
    }
  }

  /**
   * Handle max retries reached
   */
  private async handleMaxRetries(task: FollowUpTask): Promise<void> {
    try {
      // Update conversation status
      const conversations = mockDb.getAllData().conversations;
      const conversation = conversations.find(c => c.id === task.conversationId);

      if (conversation) {
        await mockDb.updateConversation(task.conversationId, {
          status: 'closed',
          current_step: 'completed'
        });
      }

      // Create lead with "no response" status
      await mockDb.createLead({
        contact_id: task.contactId,
        source: task.platform,
        pipeline_stage: 'no_response',
        notes: `No response after ${task.retryCount} follow-ups at step ${task.step}`
      });

      console.log(`Conversation ${task.conversationId} marked as lost after max retries`);
    } catch (error) {
      console.error('Error handling max retries:', error);
    }
  }

  /**
   * Cancel scheduled follow-up for a conversation
   */
  cancelFollowUp(conversationId: string): void {
    for (const [taskId, task] of this.scheduledTasks.entries()) {
      if (task.conversationId === conversationId) {
        this.scheduledTasks.delete(taskId);
        console.log(`Cancelled follow-up task ${taskId} for conversation ${conversationId}`);
      }
    }
  }

  /**
   * Get scheduled tasks count
   */
  getScheduledCount(): number {
    return this.scheduledTasks.size;
  }
}

export const followUpScheduler = new FollowUpScheduler();
export default followUpScheduler;
