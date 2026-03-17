// Facebook Messenger Integration

import axios from 'axios';
import { BasePlatform, SocialMessage, SocialUser } from '../base';
import config from '../../config';
import { messageRouter } from '../../workflows/engine';

export class FacebookPlatform extends BasePlatform {
  constructor() {
    super('facebook');
  }

  /**
   * Validate webhook (for Facebook webhook verification)
   */
  validateWebhook(payload: any): boolean {
    // Facebook sends a GET request with hub.mode, hub.verify_token, hub.challenge during verification
    return true;
  }

  /**
   * Handle webhook verification
   */
  handleVerification(mode: string, token: string, challenge: string): string | false {
    if (mode === 'subscribe' && token === config.facebook.verifyToken) {
      console.log('Facebook webhook verified successfully');
      return challenge;
    }
    return false;
  }

  /**
   * Extract message from Facebook webhook payload
   */
  extractMessage(payload: any): SocialMessage | null {
    try {
      const entry = payload.entry?.[0];
      const messaging = entry?.messaging?.[0];

      if (!messaging || !messaging.message) {
        return null;
      }

      const message = messaging.message;
      const senderId = messaging.sender?.id;
      const recipientId = messaging.recipient?.id;

      if (!senderId || !recipientId) {
        return null;
      }

      return {
        platform: 'facebook',
        senderId,
        recipientId,
        messageId: message.mid,
        text: message.text || '',
        attachments: message.attachments?.map((att: any) => att.payload?.url || att.type),
        timestamp: messaging.timestamp
      };
    } catch (error) {
      console.error('Error extracting Facebook message:', error);
      return null;
    }
  }

  /**
   * Extract user info from webhook payload
   */
  extractUser(payload: any): SocialUser | null {
    try {
      const entry = payload.entry?.[0];
      const messaging = entry?.messaging?.[0];

      if (!messaging?.sender?.id) {
        return null;
      }

      return {
        platform: 'facebook',
        externalId: messaging.sender.id
      };
    } catch (error) {
      console.error('Error extracting Facebook user:', error);
      return null;
    }
  }

  /**
   * Send message to Facebook user
   */
  async sendMessage(recipientId: string, message: string, quickReplies?: string[]): Promise<boolean> {
    try {
      const payload: any = {
        recipient: {
          id: recipientId
        },
        message: {
          text: message
        }
      };

      // Add quick replies if provided
      if (quickReplies && quickReplies.length > 0) {
        payload.message.quick_replies = quickReplies.map((text) => ({
          content_type: 'text',
          title: text,
          payload: text
        }));
      }

      const response = await axios.post(
        `https://graph.facebook.com/v18.0/me/messages`,
        payload,
        {
          params: {
            access_token: config.facebook.accessToken
          },
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data?.recipient_id !== undefined;
    } catch (error) {
      console.error('Error sending Facebook message:', error);
      return false;
    }
  }

  /**
   * Get user profile from Facebook
   */
  async getUserProfile(userId: string): Promise<{ name: string; profilePic: string } | null> {
    try {
      const response = await axios.get(
        `https://graph.facebook.com/v18.0/${userId}`,
        {
          params: {
            fields: 'name,profile_pic',
            access_token: config.facebook.accessToken
          }
        }
      );

      return {
        name: response.data.name,
        profilePic: response.data.profile_pic
      };
    } catch (error) {
      console.error('Error getting Facebook user profile:', error);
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
      console.log('No valid message or user found in payload');
      return;
    }

    console.log(`Received Facebook message from ${user.externalId}: ${message.text}`);

    // Get user profile for name
    const profile = await this.getUserProfile(user.externalId);
    if (profile) {
      user.name = profile.name;
      user.profilePic = profile.profilePic;
    }

    // Send to message router for processing
    await messageRouter.processMessage({
      platform: 'facebook',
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
    // Webhook verification (GET)
    app.get('/webhook/facebook', (req: any, res: any) => {
      const mode = req.query['hub.mode'];
      const token = req.query['hub.verify_token'];
      const challenge = req.query['hub.challenge'];

      const result = this.handleVerification(mode, token, challenge);
      if (result !== false) {
        res.status(200).send(result);
      } else {
        res.status(403).send('Forbidden');
      }
    });

    // Webhook for messages (POST)
    app.post('/webhook/facebook', async (req: any, res: any) => {
      try {
        await this.handleMessage(req.body);
        res.status(200).send('OK');
      } catch (error) {
        console.error('Error handling Facebook webhook:', error);
        res.status(500).send('Error');
      }
    });
  }
}

export const facebookPlatform = new FacebookPlatform();
export default facebookPlatform;
