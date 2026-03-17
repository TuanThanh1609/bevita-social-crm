---
name: social-crm
status: backlog
created: 2026-03-17T10:47:21Z
progress: 0%
prd: .claude/prds/social-crm.md
github: [Will be updated when synced to GitHub]
---

# Epic: Social CRM

## Overview

Triển khai hệ thống Social CRM để tích hợp quản lý khách hàng từ các kênh social (Zalo, Facebook, Instagram) vào hệ thống Bevita CRM. Sử dụng Node.js/Express với kiến trúc modular, dễ mở rộng cho các kênh mới.

## Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| **Express.js** | Phù hợp với stack hiện tại (package.json có express) |
| **Modular Adapter Pattern** | Mỗi kênh (Zalo, Facebook, Instagram) là adapter riêng, dễ thêm kênh mới |
| **Webhook-based** | Các platform gửi notifications qua webhook, cần endpoint统一 |
| **MySQL/PostgreSQL** | Theo giả định trong PRD |
| **UUID for IDs** | Distributed ID generation, không phụ thuộc database |

## Technical Approach

### Backend Services

```
src/
├── adapters/              # Platform-specific adapters
│   ├── facebook.ts       # Facebook Messenger API
│   ├── zalo.ts           # Zalo OA API
│   └── instagram.ts      # Instagram Graph API
├── models/               # Data models
│   ├── Customer.ts
│   ├── Conversation.ts
│   └── Message.ts
├── services/            # Business logic
│   ├── CustomerService.ts
│   ├── ConversationService.ts
│   └── MessageService.ts
├── routes/             # Express routes
│   ├── webhooks.ts
│   ├── customers.ts
│   └── conversations.ts
├── middleware/         # Express middleware
│   └── auth.ts
└── index.ts           # Entry point
```

### Infrastructure

- **Webhook Server**: Express app với endpoints cho từng platform
- **Message Queue**: (Optional) Redis cho async message processing
- **Database**: MySQL/PostgreSQL với ORM (Prisma hoặc TypeORM)

### API Design

```
POST /api/webhooks/zalo      - Webhook từ Zalo
POST /api/webhooks/facebook  - Webhook từ Facebook
POST /api/webhooks/instagram - Webhook từ Instagram

GET  /api/customers          - Danh sách khách hàng
GET  /api/customers/:id     - Chi tiết khách hàng
PUT  /api/customers/:id     - Cập nhật khách hàng

GET  /api/conversations     - Danh sách cuộc hội thoại
GET  /api/conversations/:id - Chi tiết cuộc hội thoại
POST /api/conversations     - Tạo cuộc hội thoại mới

GET  /api/messages          - Danh sách tin nhắn
POST /api/messages          - Gửi tin nhắn

GET  /api/dashboard        - Dashboard statistics
```

## Implementation Strategy

### Phase 1: Foundation (Database & Models)
- Database schema design
- TypeScript models
- Basic CRUD services

### Phase 2: Webhook Infrastructure
- Express server setup
- Webhook endpoints for each platform
- Signature verification

### Phase 3: Platform Adapters
- Facebook Messenger adapter
- Zalo OA adapter
- Instagram adapter

### Phase 4: Business Logic
- Customer identification logic
- Conversation management
- Message handling

### Phase 5: Dashboard
- Basic dashboard API
- Statistics endpoints

## Tasks Created
- [ ] 001.md - Database Schema and Models (parallel: false)
- [ ] 002.md - Webhook Infrastructure Setup (parallel: false, depends_on: 001)
- [ ] 003.md - Facebook Messenger Adapter (parallel: true, depends_on: 002)
- [ ] 004.md - Zalo OA Adapter (parallel: true, depends_on: 002)
- [ ] 005.md - Instagram Graph API Adapter (parallel: true, depends_on: 002)
- [ ] 006.md - Customer Service (parallel: false, depends_on: 001, 003-005)
- [ ] 007.md - Conversation Service (parallel: false, depends_on: 001, 006)
- [ ] 008.md - Message Service (parallel: false, depends_on: 001, 007)
- [ ] 009.md - Dashboard API (parallel: false, depends_on: 001, 006, 007)

Total tasks: 9
Parallel tasks: 3 (003, 004, 005)
Sequential tasks: 6
Estimated total effort: 72-86 hours (about 2-3 weeks)

## Dependencies

### External
- Facebook Messenger API credentials
- Zalo OA API credentials
- Instagram Graph API credentials

### Internal
- Database (MySQL/PostgreSQL)
- Express.js (đã có trong dependencies)
- UUID generation (đã có uuid package)

## Success Criteria (Technical)

| Metric | Target |
|--------|--------|
| API response time | < 500ms |
| Webhook processing | < 1s |
| Customer identification | < 1s |
| Dashboard loading | < 3s |
| Code coverage | > 70% |

## Estimated Effort

- **Total estimated**: 3-4 sprints (6-8 tuần)
- **Critical path**: Database → Webhooks → Zalo Adapter → Customer Service
- **Parallel possible**: Facebook và Instagram adapters có thể develop song song
