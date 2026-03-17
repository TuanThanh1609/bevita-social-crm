// Base Platform Class for Social Integrations

export interface SocialMessage {
  platform: 'facebook' | 'tiktok';
  senderId: string;
  recipientId: string;
  messageId: string;
  text: string;
  attachments?: string[];
  timestamp: number;
}

export interface SocialUser {
  platform: 'facebook' | 'tiktok';
  externalId: string;
  name?: string;
  profilePic?: string;
}

export abstract class BasePlatform {
  protected platformName: 'facebook' | 'tiktok';

  constructor(platformName: 'facebook' | 'tiktok') {
    this.platformName = platformName;
  }

  /**
   * Validate webhook payload
   */
  abstract validateWebhook(payload: any): boolean;

  /**
   * Extract message from webhook payload
   */
  abstract extractMessage(payload: any): SocialMessage | null;

  /**
   * Extract user info from webhook payload
   */
  abstract extractUser(payload: any): SocialUser | null;

  /**
   * Send message to user
   */
  abstract sendMessage(recipientId: string, message: string, quickReplies?: string[]): Promise<boolean>;

  /**
   * Handle incoming message
   */
  abstract handleMessage(payload: any): Promise<void>;
}

export default BasePlatform;
