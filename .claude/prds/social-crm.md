---
name: social-crm
description: Tích hợp quản lý khách hàng từ các kênh social (Zalo, Facebook, Instagram)
status: backlog
created: 2026-03-17T10:42:43Z
---

# PRD: Social CRM

## Executive Summary

Social CRM là tính năng tích hợp quản lý khách hàng từ các kênh mạng xã hội (Zalo, Facebook, Instagram) vào hệ thống Bevita CRM. Tính năng này cho phép thu thập, lưu trữ và quản lý thông tin khách hàng từ nhiều nguồn khác nhau trong một hệ thống thống nhất, hỗ trợ quy trình tư vấn da cá nhân hóa.

## Problem Statement

### Vấn đề hiện tại

1. **Rời rạc dữ liệu**: Thông tin khách hàng từ Zalo, Facebook được lưu trữ riêng lẻ, không có sự kết nối
2. **Thiếu trải nghiệm liền mạch**: Nhân viên phải chuyển đổi giữa nhiều nền tảng để xem thông tin khách hàng
3. **Không theo dõi được hành trình khách hàng**: Không có cái nhìn tổng thể về hành vi khách hàng trên các kênh social
4. **Không tự động hóa**: Quy trình thu thập thông tin khách hàng thủ công, tốn thời gian

### Tại sao cần giải pháp này

- Tăng hiệu quả chăm sóc khách hàng đa kênh
- Cá nhân hóa trải nghiệm dựa trên dữ liệu tổng hợp
- Tự động hóa quy trình thu thập và phân loại khách hàng
- Xây dựng nền tảng cho các tính năng AI phân tích khách hàng

## User Stories

### User Persona

| Vai trò | Mô tả |
|---------|--------|
| **Skin Coach** | Chuyên gia tư vấn da, sử dụng hệ thống để xem thông tin khách hàng và tư vấn |
| **AI Intake Agent** | Agent tự động thu thập thông tin khách hàng qua các kênh social |
| **Manager** | Quản lý, theo dõi hiệu suất chăm sóc khách hàng |

### User Journeys

#### Journey 1: Khách hàng mới từ Facebook

**Actor**: Khách hàng mới
**Flow**:
1. Khách hàng nhắn tin cho fanpage Facebook
2. AI Intake Agent tiếp nhận, bắt đầu quy trình 7 bước intake (B0-B6)
3. Thông tin được lưu vào hệ thống Social CRM
4. Khi hoàn thành intake, chuyển cho Skin Coach
5. Skin Coach xem profile khách hàng tổng hợp từ Social CRM

**Acceptance Criteria**:
- [ ] Tin nhắn từ Facebook được nhận diện và lưu trữ
- [ ] Thông tin khách hàng được lưu với nguồn (facebook)
- [ ] AI có thể tiếp tục conversation với khách hàng

#### Journey 2: Khách hàng từ Zalo quay lại

**Actor**: Khách hàng cũ
**Flow**:
1. Khách hàng nhắn tin cho Zalo OA
2. Hệ thống nhận diện khách hàng qua số điện thoại/UID
3. Truy xuất lịch sử tư vấn từ hệ thống
4. Tiếp tục quy trình tư vấn với context đầy đủ

**Acceptance Criteria**:
- [ ] Nhận diện khách hàng qua số điện thoại
- [ ] Hiển thị lịch sử tư vấn trước đó
- [ ] Tiếp tục conversation với context

#### Journey 3: Theo dõi hành trình khách hàng

**Actor**: Manager
**Flow**:
1. Manager truy cập dashboard Social CRM
2. Xem danh sách khách hàng theo kênh (Zalo, Facebook, Instagram)
3. Theo dõi trạng thái tư vấn (mới, đang tư vấn, đã hoàn thành)
4. Xem báo cáo hiệu suất theo kênh

**Acceptance Criteria**:
- [ ] Dashboard hiển thị danh sách khách hàng
- [ ] Lọc theo kênh nguồn
- [ ] Xem trạng thái tư vấn hiện tại

## Requirements

### Functional Requirements

#### F1: Kết nối API đa kênh

| ID | Mô tả | Priority |
|----|-------|----------|
| F1.1 | Kết nối Facebook Messenger API | High |
| F1.2 | Kết nối Zalo OA API | High |
| F1.3 | Kết nối Instagram DM API | Medium |
| F1.4 | Webhook nhận tin nhắn từ các kênh | High |
| Gửi tin nhắn tự động qua các kênh | High |

#### F2: Quản lý khách hàng

| ID | Mô tả | Priority |
|----|-------|----------|
| F2.1 | Tạo mới khách hàng từ tin nhắn đầu tiên | High |
| F2.2 | Cập nhật thông tin khách hàng | High |
| F2.3 | Nhận diện khách hàng qua số điện thoại/UID | High |
| F2.4 | Lưu trữ lịch sử tương tác theo kênh | High |
| F2.5 | Gắn tag/phân loại khách hàng | Medium |

#### F3: Quản lý cuộc hội thoại

| ID | Mô tả | Priority |
|----|-------|----------|
| F3.1 | Tạo và quản lý conversation theo khách hàng | High |
| F3.2 | Lưu trữ tin nhắn theo thời gian | High |
| F3.3 | Chuyển cuộc hội thoại giữa các kênh | Low |
| F3.4 | Theo dõi trạng thái cuộc hội thoại | High |

#### F4: Dashboard và Báo cáo

| ID | Mô tả | Priority |
|----|-------|----------|
| F4.1 | Dashboard tổng quan khách hàng theo kênh | Medium |
| F4.2 | Thống kê số lượng khách hàng mới theo ngày/tuần | Medium |
| F4.3 | Báo cáo hiệu suất theo kênh | Low |

### Non-Functional Requirements

| Yêu cầu | Mô tả |
|---------|--------|
| **Performance** | Thời gian phản hồi API < 500ms |
| **Scalability** | Hỗ trợ 1000+ cuộc hội thoại đồng thời |
| **Security** | Mã hóa dữ liệu khách hàng, tuân thủ GDPR |
| **Reliability** | Uptime 99.9%, xử lý lỗi tự động |
| **Maintainability** | Modular architecture, dễ mở rộng kênh mới |

## Success Criteria

| Metric | Mục tiêu |
|--------|----------|
| Số kênh tích hợp | 3 (Zalo, Facebook, Instagram) |
| Thời gian nhận diện khách hàng | < 1 giây |
| Tỷ lệ nhận diện khách hàng cũ | > 90% |
| Thời gian phản hồi API | < 500ms |
| Dashboard loading time | < 3 giây |

## Constraints & Assumptions

### Constraints

1. **API Limits**: Tuân thủ giới hạn API của Facebook, Zalo
2. **Authentication**: Cần credentials từ các nền tảng (Facebook App, Zalo OA)
3. **Vietnam Market**: Ưu tiên Zalo do phổ biến tại Việt Nam

### Assumptions

1. Hệ thống đã có cơ sở dữ liệu MySQL/PostgreSQL
2. Có webhook server để nhận callbacks từ các nền tảng
3. Đội ngũ có thể config credentials cho các API

## Out of Scope

- Tích hợp WhatsApp (roadmap future)
- Tích hợp TikTok DM (roadmap future)
- AI Chatbot response tự động (thuộc AI Intake Agent)
- Phân tích sentiment nâng cao (thuộc AI Sentiment Detector)
- Payment integration
- Tích hợp với hệ thống POS

## Dependencies

### External Dependencies

| Dependency | Mô tả | Status |
|------------|-------|--------|
| Facebook Messenger API | Nhận/gửi tin nhắn Facebook | Cần config |
| Zalo OA API | Nhận/gửi tin nhắn Zalo | Cần config |
| Instagram Graph API | Nhận/gửi tin nhắn Instagram | Cần config |

### Internal Dependencies

| Dependency | Mô tả |
|------------|-------|
| Database Schema | Cần tạo tables cho customer, conversation, message |
| Webhook Server | Cần endpoint để nhận callbacks |
| User Authentication | Hệ thống auth hiện tại |

## Technical Notes

### Data Model (Draft)

```
Customer
├── id: UUID
├── source: enum (zalo, facebook, instagram)
├── source_id: string (UID từ platform)
├── phone: string
├── name: string
├── created_at: datetime
├── updated_at: datetime
└── tags: string[]

Conversation
├── id: UUID
├── customer_id: UUID (FK)
├── source: enum
├── status: enum (active, closed, waiting)
├── assigned_to: UUID (nullable)
├── started_at: datetime
└── closed_at: datetime (nullable)

Message
├── id: UUID
├── conversation_id: UUID (FK)
├── source: enum
├── direction: enum (inbound, outbound)
├── content: text
├── sent_at: datetime
└── metadata: json
```

### API Endpoints (Draft)

```
POST /api/webhooks/zalo      - Webhook từ Zalo
POST /api/webhooks/facebook  - Webhook từ Facebook
POST /api/webhooks/instagram - Webhook từ Instagram
GET  /api/customers          - Danh sách khách hàng
GET  /api/customers/:id     - Chi tiết khách hàng
GET  /api/conversations     - Danh sách cuộc hội thoại
GET  /api/conversations/:id - Chi tiết cuộc hội thoại
POST /api/messages          - Gửi tin nhắn
GET  /api/dashboard         - Dashboard statistics
```

## Next Steps

Sau khi merge PRD này, các bước tiếp theo:

1. **Technical Design**: Xác định database schema chi tiết
2. **API Design**: Thiết kế REST API
3. **Integration Setup**: Config credentials cho Facebook, Zalo, Instagram
4. **Implementation**: Triển khai theo module
5. **Testing**: Integration test với từng kênh
