// AI Intent Recognition Module
// Based on Bevita's recognition patterns from the documentation

export interface IntentResult {
  skinConcern: string | null; // nam, mun, lao_hoa, nhay_cam, kho, chung_chung
  intent: 'ready' | 'exploring' | 'urgent' | null;
  urgency: 'low' | 'medium' | 'high';
  rawMatch: string;
}

// Skin concern patterns from Bevita documentation
const SKIN_CONCERN_PATTERNS = {
  nam: [
    'nám', 'tàn nhang', 'đốm nâu', 'sạm da', 'sạm', 'da không đều màu',
    'nám mảng', 'nám chân', 'nám sâu', 'nám hỗn hợp'
  ],
  mun: [
    'mụn', 'mụn viêm', 'mụn ẩn', 'mụn đầu đen', 'mụn bọc', 'mụn trứng cá',
    'mụn mủ', 'mụn đỏ', 'mụn nội tiết', 'mụn trước kỳ'
  ],
  lao_hoa: [
    'lão hóa', 'lão hoá', 'nhăn', 'chảy xệ', 'da chùng', 'nếp nhăn',
    'anti-aging', 'chống lão', 'giảm nhăn', 'trẻ hoá'
  ],
  nhay_cam: [
    'da nhạy cảm', 'da yếu', 'kích ứng', 'đỏ da', 'dị ứng mỹ phẩm',
    'da đỏ', 'da bị kích', 'da bị dị ứng', 'nhạy cảm'
  ],
  kho: [
    'da khô', 'bong tróc', 'nứt nẻ', 'thiếu ẩm', 'da thiếu nước',
    'khô da', 'tróc da', 'da căng', 'da thiếu ẩm'
  ],
  chung_chung: [
    'tư vấn da', 'chăm sóc da', 'skincare', 'muốn đẹp da', 'cải thiện da',
    'làm đẹp', 'chăm da', 'tút lại da', 'phục hồi da'
  ]
};

// Intent patterns from Bevita documentation
const INTENT_PATTERNS = {
  ready: [
    'muốn mua', 'giá bao nhiêu', 'có ship không', 'đặt hàng', 'booking',
    'đặt lịch', 'mua ngay', 'mua luôn', 'lấy mấy cái', 'bao giá',
    'giá sp', 'giá sản phẩm', 'tôi muốn mua', 'mua serum', 'mua sp'
  ],
  exploring: [
    'tìm hiểu', 'xem thử', 'tham khảo', 'cho hỏi', 'inbox hỏi',
    'muốn biết thêm', 'tư vấn thêm', 'hỏi chút', 'tò mò', 'xem cái',
    'tìm hiểu sp', 'thông tin sp', 'có tốt không', 'dùng được không'
  ],
  urgent: [
    'cần gấp', 'da đang nặng', 'bị nặng lắm', 'cứu da', 'da hư',
    'da cháy nắng', 'da bị cháy', 'khẩn cấp', 'gấp lắm', 'nặng lắm rồi'
  ]
};

export class IntentRecognizer {
  private skinConcernPatterns: Record<string, string[]>;
  private intentPatterns: Record<string, string[]>;

  constructor() {
    this.skinConcernPatterns = SKIN_CONCERN_PATTERNS;
    this.intentPatterns = INTENT_PATTERNS;
  }

  /**
   * Recognize intent from a message
   */
  recognize(message: string): IntentResult {
    const normalizedMessage = message.toLowerCase().trim();

    // Detect skin concern
    const skinConcern = this.detectSkinConcern(normalizedMessage);

    // Detect intent
    const intent = this.detectIntent(normalizedMessage);

    // Calculate urgency
    const urgency = this.calculateUrgency(normalizedMessage, intent);

    return {
      skinConcern,
      intent,
      urgency,
      rawMatch: normalizedMessage
    };
  }

  /**
   * Detect skin concern from message
   */
  private detectSkinConcern(message: string): string | null {
    const scores: Record<string, number> = {};

    for (const [concern, patterns] of Object.entries(this.skinConcernPatterns)) {
      scores[concern] = 0;
      for (const pattern of patterns) {
        if (message.includes(pattern)) {
          scores[concern]++;
        }
      }
    }

    // Find the concern with highest score
    let maxScore = 0;
    let detectedConcern: string | null = null;

    for (const [concern, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        detectedConcern = concern;
      }
    }

    return detectedConcern;
  }

  /**
   * Detect customer intent
   */
  private detectIntent(message: string): 'ready' | 'exploring' | 'urgent' | null {
    // Check urgent first (highest priority)
    for (const pattern of this.intentPatterns.urgent) {
      if (message.includes(pattern)) {
        return 'urgent';
      }
    }

    // Check ready
    for (const pattern of this.intentPatterns.ready) {
      if (message.includes(pattern)) {
        return 'ready';
      }
    }

    // Check exploring
    for (const pattern of this.intentPatterns.exploring) {
      if (message.includes(pattern)) {
        return 'exploring';
      }
    }

    return 'exploring'; // Default to exploring
  }

  /**
   * Calculate urgency level
   */
  private calculateUrgency(message: string, intent: 'ready' | 'exploring' | 'urgent' | null): 'low' | 'medium' | 'high' {
    if (intent === 'urgent') {
      return 'high';
    }

    // Check for urgency indicators
    const urgencyWords = ['gấp', 'nhanh', 'ngay', 'lập tức', 'bây giờ', 'khẩn'];
    for (const word of urgencyWords) {
      if (message.includes(word)) {
        return 'medium';
      }
    }

    return 'low';
  }

  /**
   * Extract phone number from message
   */
  extractPhoneNumber(message: string): string | null {
    // Vietnamese phone pattern
    const phonePattern = /(0[3|5|7|8|9][0-9]{8})/g;
    const match = message.match(phonePattern);
    return match ? match[0] : null;
  }

  /**
   * Extract age from message
   */
  extractAge(message: string): number | null {
    const agePattern = /(\d{1,2})\s*(tuổi)/gi;
    const match = message.match(agePattern);
    if (match) {
      const age = parseInt(match[0]);
      if (age >= 10 && age <= 100) {
        return age;
      }
    }
    return null;
  }

  /**
   * Extract age group from age
   */
  getAgeGroup(age: number): string {
    if (age < 25) return 'under_25';
    if (age <= 34) return '25_34';
    if (age <= 42) return '35_42';
    return 'over_42';
  }

  /**
   * Check if message is just emoji/sticker
   */
  isOnlyEmoji(message: string): boolean {
    const emojiPattern = /^[\p{Emoji}\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]+$/u;
    return emojiPattern.test(message.trim());
  }
}

export const intentRecognizer = new IntentRecognizer();
export default intentRecognizer;
