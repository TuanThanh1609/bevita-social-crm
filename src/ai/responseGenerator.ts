// Response Generator with Bevita's B0-B6 Scripts
// Based on the Bevita documentation

import { IntentResult } from './intentRecognizer';

export type ConversationStep = 'B0' | 'B1' | 'B2' | 'B3' | 'B4' | 'B5' | 'B6' | 'completed';

export interface QuickReplies {
  title: string;
  buttons: string[];
}

export interface ResponseData {
  message: string;
  quickReplies?: QuickReplies;
  action?: 'save_contact' | 'save_lead' | 'escalate_coach' | 'ask_photo' | 'ask_phone' | 'none';
  step?: ConversationStep;
}

// Age-based xưng hô
const AGE_GROUP_MESSAGES = {
  over_42: {
    pronoun: 'chị',
    pronounUpper: 'Chị',
    pronounLower: 'chị',
    pronounPosessive: 'của chị'
  },
  under_42: {
    pronoun: 'bạn',
    pronounUpper: 'Bạn',
    pronounLower: 'bạn',
    pronounPosessive: 'của bạn'
  }
};

export class ResponseGenerator {
  private ageGroup: 'over_42' | 'under_42' = 'under_42';

  setAgeGroup(ageGroup: 'over_42' | 'under_42') {
    this.ageGroup = ageGroup;
  }

  private getPronouns() {
    return AGE_GROUP_MESSAGES[this.ageGroup];
  }

  /**
   * Generate response based on current step and message
   */
  generate(step: ConversationStep, message: string, intent?: IntentResult): ResponseData {
    switch (step) {
      case 'B0':
        return this.generateB0Response(message, intent);
      case 'B1':
        return this.generateB1Response(message);
      case 'B2':
        return this.generateB2Response(message);
      case 'B3':
        return this.generateB3Response(message);
      case 'B4':
        return this.generateB4Response(message);
      case 'B5':
        return this.generateB5Response(message);
      case 'B6':
        return this.generateB6Response(message);
      default:
        return this.generateDefaultResponse(message);
    }
  }

  /**
   * B0: Nhận diện nhu cầu
   */
  private generateB0Response(message: string, intent?: IntentResult): ResponseData {
    const p = this.getPronouns();

    // If customer is asking for price directly
    if (intent?.intent === 'ready') {
      return {
        message: `Chào ${p.pronounUpper} 🌷 Bên Bevita có một số dòng serum hỗ trợ nám khác nhau – từ 600k đến hơn 2 triệu – tuỳ tình trạng da và nhu cầu của ${p.pronounLower} nhé.

Để tư vấn đúng sản phẩm phù hợp nhất (tránh mua nhầm không hiệu quả), em cần xem qua tình trạng da của ${p.pronounLower} một chút trước ạ.

Chỉ mất 5 phút thôi - sau đó em tư vấn thẳng sản phẩm phù hợp và giá cụ thể cho ${p.pronounLower} nhé!`,
        quickReplies: {
          title: `${p.pronoun} sẵn sàng bắt đầu chưa?`,
          buttons: ['Sẵn sàng rồi', 'Để lúc khác nhé']
        },
        action: 'none',
        step: 'B0'
      };
    }

    // Normal B0 flow
    return {
      message: `${p.pronounUpper} 🌷 Em là Mai – chuyên gia tư vấn da bên Bevita.

Em nhận được tin nhắn của ${p.pronounLower} rồi ạ. Để em hỗ trợ ${p.pronounLower} tốt nhất, ${p.pronounLower} cho em biết thêm:

• ${p.pronounUpper} đang quan tâm đến vấn đề da nào nhất ạ? (nám, mụn, lão hoá, da nhạy cảm...)

• Tình trạng này ${p.pronounLower} gặp bao lâu rồi?

• ${p.pronounUpper} đã thử cách nào chưa ạ?

Em sẽ tư vấn hướng chăm sóc phù hợp nhất cho ${p.pronounLower} nhé 🌸`,
      quickReplies: {
        title: `${p.pronounUpper} đang quan tâm đến vấn đề da nào?`,
        buttons: ['Nám / tàn nhang', 'Mụn / thâm mụn', 'Lão hoá / nhăn', 'Da xỉn / không đều màu']
      },
      action: 'save_contact',
      step: 'B0'
    };
  }

  /**
   * B1: Thông tin cơ bản + Hình da
   */
  private generateB1Response(message: string): ResponseData {
    const p = this.getPronouns();

    return {
      message: `${p.pronounUpper} 🌷

Để em xem tình trạng da và tư vấn cho ${p.pronounLower} nhanh chóng, chính xác hơn, ${p.pronounLower} giúp em gửi một vài thông tin nhé:

• Độ tuổi của ${p.pronounLower} để em tiện xưng hô

• ${p.pronounUpper} đang ở tỉnh/thành nào để em tiện tư vấn cách chăm da phù hợp

• Hình ảnh da mặt 3 góc theo mẫu bên dưới nhé (hình ảnh của ${p.pronounLower} luôn được bảo mật). ${p.pronounUpper} nên đứng hướng mặt ra cửa để có ánh sáng tự nhiên, không chụp ngược sáng giúp em nhé

${p.pronounUpper} gửi giúp em các thông tin trên, em sẽ xem kỹ tình trạng da của ${p.pronounLower} trước khi tư vấn để đạt được hiệu quả cải thiện da ${p.pronounLower} hơn nhé.`,
      quickReplies: {
        title: `${p.pronounUpper} bao nhiêu tuổi ạ?`,
        buttons: ['Dưới 25 tuổi', '25-34 tuổi', '35-42 tuổi', 'Trên 42 tuổi']
      },
      action: 'ask_photo',
      step: 'B1'
    };
  }

  /**
   * B2: Mỹ phẩm & Dịch vụ làm đẹp
   */
  private generateB2Response(message: string): ResponseData {
    const p = this.getPronouns();

    const isOver42 = this.ageGroup === 'over_42';
    const intro = isOver42
      ? `Em hỏi thêm ${p.pronounLower} một chút về các sản phẩm chăm sóc da nhé 🌷`
      : `Em hỏi thêm bạn một chút về các sản phẩm chăm sóc da nhé 🌷`;

    const question = isOver42
      ? `${p.pronounUpper} có đang đi spa hay làm laser/meso gì không ạ? • Và nếu nhớ, trước đây ${p.pronounUpper} đã dùng mỹ phẩm gì ạ?`
      : `Bạn có đang đi spa hay làm laser/meso gì không? • Và nếu nhớ, trước đây bạn đã dùng mỹ phẩm gì chưa?`;

    return {
      message: `${intro}

📌 **Quá khứ:**

• Các loại mỹ phẩm ${p.pronounUpper} đã từng dùng trước đây để trị mụn, nám... là của hãng nào chưa ạ?

• Và ${p.pronounUpper} đã từng đến spa/ thẩm mỹ viện chăm sóc hoặc điều trị da chưa (Ví dụ: làm peel da, tiêm meso, laser...). Nếu có, ${p.pronounUpper} làm khoảng thời gian nào và sau khi làm da phản ứng như thế nào ạ?

📌 **Hiện tại:**

Hiện nay ${p.pronounUpper} đang có những loại mỹ phẩm nào ở nhà (ví dụ: tẩy trang, sữa rửa mặt, kem chống nắng, serum, kem dưỡng, sản phẩm đặc trị...)?

Em hỏi để xem những dòng này có hợp với da ${p.pronounLower} không, nếu phù hợp em sẽ kết hợp vào phác đồ để hướng dẫn ${p.pronounLower} dùng hiệu quả hơn.

Nếu được, ${p.pronounUpper} chụp hình các sản phẩm đang dùng gửi em xem để em đánh giá routine hiện tại của ${p.pronounLower} cho chính xác hơn nhé 📷`,
      quickReplies: {
        title: `${p.pronounUpper} có sản phẩm nào đang dùng không?`,
        buttons: ['Chụp hình tủ mỹ phẩm gửi luôn', 'Nhắn tên sản phẩm']
      },
      action: 'none',
      step: 'B2'
    };
  }

  /**
   * B3: Sức khỏe & Lối sống
   */
  private generateB3Response(message: string): ResponseData {
    const p = this.getPronouns();

    return {
      message: `Nám, mụn, lão hoá đều liên quan khá nhiều đến yếu tố bên trong cơ thể, nên em hỏi thêm ${p.pronounLower} một chút thông tin này để lên phác đồ chăm sóc da cho phù hợp với tình trạng của ${p.pronounLower} nhé 💊

📌 **Câu hỏi:**

1. Hiện tại kinh nguyệt của ${p.pronounLower} như thế nào ạ?
2. ${p.pronounUpper} đã có con chưa ạ? Lần gần nhất mang thai?
3. ${p.pronounUpper} có đang điều trị bệnh lý nào không ạ?
4. ${p.pronounUpper} có đang uống thực phẩm chức năng hay vitamin gì không ạ?
5. ${p.pronounUpper} thường ngủ mấy tiếng mỗi đêm và hay thức đến mấy giờ ạ?
6. Dạo này ${p.pronounUpper} có hay bị stress nhiều không ạ?

${p.pronounUpper} yên tâm — chỉ em và Skin Coach Bevita được xem thôi nhé 🔒`,
      quickReplies: {
        title: 'Tiếp tục câu hỏi tiếp theo?',
        buttons: ['Dạ, tiếp tục đi ạ', 'Mình muốn bỏ qua phần này']
      },
      action: 'none',
      step: 'B3'
    };
  }

  /**
   * B4: Xin SĐT & Kết nối
   */
  private generateB4Response(message: string): ResponseData {
    const p = this.getPronouns();

    return {
      message: `Cảm ơn ${p.pronounLower} đã chia sẻ chi tiết 🌷 Em đã có đủ thông tin để đánh giá và lên phác đồ cho ${p.pronounLower} rồi ạ.

Để em gửi phác đồ chăm sóc da chi tiết và tiện theo dõi quá trình cải thiện da cho ${p.pronounLower}, ${p.pronounUpper} cho em xin số điện thoại nhé. Em sẽ:

✅ Lưu hồ sơ da của ${p.pronounLower} vào hệ thống

✅ Gửi phác đồ chi tiết qua Zalo

✅ Theo dõi và hỗ trợ ${p.pronounLower} trong suốt quá trình điều trị

Số điện thoại của ${p.pronounLower} luôn được bảo mật tuyệt đối ạ 🔒`,
      quickReplies: {
        title: `${p.pronounUpper} có muốn cung cấp SĐT không?`,
        buttons: ['Cho SĐT ngay', 'Gửi phác đồ qua đây trước']
      },
      action: 'ask_phone',
      step: 'B4'
    };
  }

  /**
   * B5: Hỏi ngân sách
   */
  private generateB5Response(message: string): ResponseData {
    const p = this.getPronouns();

    return {
      message: `Trước khi em tư vấn phác đồ cụ thể, em xin hỏi thêm ${p.pronounLower} một chút về mức chi phí ${p.pronounLower} dự tính cho việc chăm da trong 3 tháng để em cân đối nhé.

Với tình trạng da của ${p.pronounLower}, em đưa ra 3 mức để mình lựa chọn:

• **Mức 1: khoảng 2-5 triệu:** SP tầm trung, phục hồi, sáng da nhẹ. Phù hợp người mới.

• **Mức 2: khoảng 5-8 triệu:** SP chất lượng tốt, phục hồi + tác động sắc tố.

• **Mức 3: khoảng 8-12 triệu:** SP chuyên sâu, hoạt chất mạnh, ức chế sắc tố tốt, chống lão hóa.

${p.pronounUpper} đang muốn chăm da ở khoảng mức đầu tư nào để em tư vấn kỹ routine phù hợp cho mình nhé.`,
      quickReplies: {
        title: `${p.pronounUpper} dự định đầu tư mức nào?`,
        buttons: ['Mức 1: 2-5 triệu', 'Mức 2: 5-8 triệu', 'Mức 3: 8-12 triệu', 'Chưa xác định']
      },
      action: 'save_lead',
      step: 'B5'
    };
  }

  /**
   * B6: Skin Coach đánh giá
   */
  private generateB6Response(message: string): ResponseData {
    const p = this.getPronouns();

    return {
      message: `Cảm ơn ${p.pronounLower} đã chia sẻ rất chi tiết thông tin về da. Skin Coach bên em đang xem kỹ hình ảnh da của ${p.pronounLower} và sẽ phân tích tình trạng da để lên phác đồ phù hợp nhất ạ.

${p.pronounUpper} chờ chút nhé, trong ít phút em sẽ gửi phác đồ chi tiết cho ${p.pronounLower} nhé 🌸`,
      action: 'escalate_coach',
      step: 'B6'
    };
  }

  /**
   * Default response when step is unknown
   */
  private generateDefaultResponse(message: string): ResponseData {
    const p = this.getPronouns();

    return {
      message: `${p.pronounUpper} ơi, em không hiểu ý của ${p.pronounLower} lắm ạ. ${p.pronounUpper} có thể nói rõ hơn không? Hoặc ${p.pronounUpper} nhắn "Tư vấn" để em hỗ trợ ${p.pronounLower} nhé 🌷`,
      action: 'none',
      step: 'B0'
    };
  }

  /**
   * Generate follow-up message
   */
  generateFollowUp(step: ConversationStep, retryCount: number): ResponseData {
    const p = this.getPronouns();

    switch (step) {
      case 'B0':
        if (retryCount === 1) {
          return {
            message: `${p.pronounUpper} ơi, em thấy ${p.pronounLower} vừa nhắn tin cho bên em. ${p.pronounUpper} đang cần tư vấn về vấn đề da nào ạ? Em sẽ hỗ trợ ${p.pronounLower} ngay nhể`
          };
        }
        return {
          message: `${p.pronounUpper} ơi... Không biết ${p.pronounLower} có bận không ạ. Khi nào rảnh ${p.pronounLower} nhắn lại cho em, em sẽ tư vấn chi tiết cách chăm sóc da phù hợp nhất cho ${p.pronounLower} nhé. Chúc ${p.pronounLower} một ngày tốt lành ạ!`
        };

      case 'B1':
        if (retryCount <= 1) {
          return {
            message: `${p.pronounUpper} ơi, ${p.pronounLower} gửi giúp em hình da mặt 3 góc nhé. Em cần xem trực tiếp tình trạng da để tư vấn chính xác cho ${p.pronounLower} ạ. ${p.pronounUpper} chụp hướng mặt ra cửa, ánh sáng tự nhiên là đẹp nhất ạ.`
          };
        }
        return {
          message: `${p.pronounUpper} ơi, em hiểu ${p.pronounLower} bận. Khi nào tiện ${p.pronounLower} chụp hình da gửi em nhé. Có hình em mới đánh giá chính xác được tình trạng da và đưa ra phác đồ phù hợp nhất cho ${p.pronounLower} ạ.`
        };

      case 'B4':
        return {
          message: `${p.pronounUpper} yên tâm ạ, em xin SĐT để lưu hồ sơ da và gửi phác đồ chi tiết... Nếu ${p.pronounLower} muốn, em có thể gửi phác đồ ngay qua tin nhắn Zalo này cũng được ạ.`
        };

      default:
        return {
          message: `${p.pronounUpper} ơi, mình đang trả lời dở dang đó 🌷 Vào đây tiếp tục nhé – còn vài câu nữa thôi là xong!`
        };
    }
  }

  /**
   * Generate confirmation message
   */
  generateConfirmation(step: ConversationStep): ResponseData {
    const p = this.getPronouns();

    const messages: Record<ConversationStep, string> = {
      B0: `Dạ em nhận được tin nhắn của ${p.pronounLower} rồi ạ. Em đã ghi nhận nhu cầu của ${p.pronounLower} và sẽ tư vấn chi tiết ngay nhé.`,
      B1: `Dạ em đã nhận được thông tin và hình ảnh da của ${p.pronounLower} rồi ạ. Em sẽ xem kỹ và tư vấn ngay cho ${p.pronounLower} nhé.`,
      B2: `Dạ em đã ghi nhận đầy đủ thông tin mỹ phẩm và dịch vụ làm đẹp của ${p.pronounLower} rồi ạ. Thông tin này rất quan trọng để em lên phác đồ an toàn và phù hợp nhất cho ${p.pronounLower}.`,
      B3: `Dạ em đã ghi nhận đầy đủ thông tin sức khoẻ và lối sống của ${p.pronounLower} rồi ạ. Những thông tin này giúp em lên phác đồ an toàn và hiệu quả nhất cho ${p.pronounLower}.`,
      B4: `Dạ em đã lưu hồ sơ của ${p.pronounLower} rồi ạ. Em sẽ gửi phác đồ chi tiết qua Zalo sớm nhất có thể ạ.`,
      B5: `Dạ em đã ghi nhận mức đầu tư của ${p.pronounLower} rồi ạ. Em sẽ chuyển toàn bộ thông tin cho Skin Coach để đánh giá và lên phác đồ phù hợp nhất cho ${p.pronounLower} nhể.`,
      B6: '',
      completed: ''
    };

    return {
      message: messages[step] || '',
      step
    };
  }
}

export const responseGenerator = new ResponseGenerator();
export default responseGenerator;
