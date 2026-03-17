# CLAUDE.md

> Think carefully and implement the most concise solution that changes as little code as possible.

## Project Overview

AI CRM Bevita - Extension CRM với AI hỗ trợ

## Project-Specific Instructions

- Luôn tuân thủ quy trình PM từ ccpm system
- Sử dụng các lệnh `/pm:*` để quản lý công việc

## PM Commands

Sử dụng các lệnh sau để quản lý dự án:

```bash
# Khởi tạo hệ thống PM (chạy lần đầu)
/pm:init

# Tạo PRD mới
/pm:prd-new <feature-name>

# Chuyển đổi PRD thành epic
/pm:prd-parse <feature-name>

# Chia nhỏ epic thành task
/pm:epic-decompose <feature-name>

# Đẩy lên GitHub
/pm:epic-sync <feature-name>

# Bắt đầu làm việc trên issue
/pm:issue-start <issue-number>

# Xem trạng thái
/pm:status

# Xem help
/pm:help
```

## Testing

Always run tests before committing:
- `npm test` hoặc tương đương với stack của bạn

## Code Style

Follow existing patterns in the codebase.

## Rules

Các quy tắc trong `.claude/rules/`:
- `datetime.md` - Quản lý thời gian
- `frontmatter-operations.md` - Thao tác frontmatter
- `github-operations.md` - Thao tác GitHub
- `path-standards.md` - Chuẩn đường dẫn
- `standard-patterns.md` - Pattern chuẩn
- `strip-frontmatter.md` - Xóa frontmatter
- `test-execution.md` - Chạy tests

## Architecture

```
.claude/
├── agents/           # Các agent chuyên biệt
├── commands/         # Lệnh PM (/pm:*)
├── context/          # Context của dự án
├── epics/           # Workspace cho các epic
├── prds/            # Product Requirements Documents
├── rules/           # Quy tắc vận hành
└── scripts/         # Scripts hỗ trợ
```
