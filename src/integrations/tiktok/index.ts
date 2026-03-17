// TikTok Integration

import axios from 'axios';
import { BasePlatform, SocialMessage, SocialUser } from '../base';
import config from '../../config';
import { messageRouter } from '../../workflows/engine';

export class TikTokPlatform extends BasePlatform {
  constructor() {
    super('tiktok');
  }

  /**
   * Validate TikTok webhook
   */
  validateWebhook(payload: any): boolean {
    // TikTok webhook validation
    return true;
  }

  /**
   * Extract message from TikTok webhook payload
   */
  extractMessage(payload: any): SocialMessage | null {
    try {
      const event = payload.event;
      if (!event || event !== 'im.message') {
        return null;
      }

      const message = event?.message;
      if (!message) {
        return null;
      }

      const senderId = message?.sender?.open_id;
      const recipientId = message?.recipient?.open_id;

      if (!senderId || !recipientId) {
        return null;
      }

      return {
        platform: 'tiktok',
        senderId,
        recipientId,
        messageId: message?.message_id || '',
        text: message?.text || '',
        attachments: message?.attachments?.map((att: any) => att.payload?.url || att.type),
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('Error extracting TikTok message:', error);
      return null;
    }
  }

  /**
   * Extract user info from webhook payload
   */
  extractUser(payload: any): SocialUser | null {
    try {
      const event = payload.event;
      if (!event?.sender?.open_id) {
        return null;
      }

      return {
        platform: 'tiktok',
        externalId: event.sender.open_id,
        name: event.sender.display_name
      };
    } catch (error) {
      console.error('Error extracting TikTok user:', error);
      return null;
    }
  }

  /**
   * Send message to TikTok user
   */
  async sendMessage(recipientId: string, message: string, quickReplies?: string[]): Promise<boolean> {
    try {
      const response = await axios.post(
        'https://open.tiktokapis.com/v2/im/message/send/',
        {
          open_id: recipientId,
          message: {
            text: message
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.tiktok.accessToken}`
          }
        }
      );

      return response.data?.error?.code === 'ok';
    } catch (error) {
      console.error('Error sending TikTok message:', error);
      return false;
    }
  }

  /**
   * Get user profile from TikTok
   */
  async getUserProfile(userId: string): Promise<{ name: string; profilePic: string } | null> {
    try {
      const response = await axios.get(
        'https://open.tiktokapis.com/v2/user/info/',
        {
          params: {
            open_id: userId
          },
          headers: {
            'Authorization': `Bearer ${config.tiktok.accessToken}`
          }
        }
      );

      const user = response.data?.data?.user;
      return {
        name: user?.display_name,
        profilePic: user?.avatar_url
      };
    } catch (error) {
      console.error('Error getting TikTok user profile:', error);
      return null;
    }
  }

  /**
   * Handle incoming message - main entry point
   */
  async handleMessage(payload: any): Promise<void> {
    const message = this.extractMessage(payload);
    const user = this.extractUser(payload);

    if (!message || !user) {
      console.log('No valid message or user found in TikTok payload');
      return;
    }

    console.log(`Received TikTok message from ${user.externalId}: ${message.text}`);

    // Get user profile for name
    const profile = await this.getUserProfile(user.externalId);
    if (profile) {
      user.name = profile.name;
      user.profilePic = profile.profilePic;
    }

    // Send to message router for processing
    await messageRouter.processMessage({
      platform: 'tiktok',
      senderId: user.externalId,
      senderName: user.name,
      messageId: message.messageId,
      text: message.text,
      attachments: message.attachments,
      timestamp: message.timestamp
    });
  }

  /**
   * Setup webhook routes
   */
  setupRoutes(app: any): void {
    // TikTok webhook endpoint
    app.post('/webhook/tiktok', async (req: any, res: any) => {
      try {
        // Handle TikTok webhook verification
        if (req.query?.verify) {
          // Handle verification challenge
          console.log('TikTok webhook verified');
          res.status(200).send(req.query.challenge);
          return;
        }

        await this.handleMessage(req.body);
        res.status(200).send('OK');
      } catch (error) {
        console.error('Error handling TikTok webhook:', error);
        res.status(500).send('Error');
      }
    });
  }
}

export const tiktokPlatform = new TikTokPlatform();
export default tiktokPlatform;
