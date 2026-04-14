# FDM Expenses — Claude Context File

## What This Project Is

A full-stack expense management system built for FDM Group employees. It allows employees to submit expense claims, line managers to review/approve/reject them, and finance officers to process reimbursements.

Built from scratch together. The entire codebase — backend, frontend, database schema, and seeding — was created in this project.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite (port 3000) |
| Backend | Node.js + Express + TypeScript (port 5001) |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (8h expiry), stored in localStorage |
| File uploads | Multer — saved locally to `backend/uploads/` |

---

## Project Structure

```
FDM/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # All models & enums
│   │   └── seed.ts             # Demo users
│   └── src/
│       ├── controllers/        # HTTP handlers (thin, call services)
│       ├── services/           # Business logic lives here
│       ├── routes/             # Express routers
│       ├── middleware/         # auth.ts (JWT guard), errorHandler.ts
│       ├── utils/              # JWT helpers
│       ├── lib/prisma.ts       # Prisma client singleton
│       └── index.ts            # App entry + CORS + routes mount
└── frontend/
    └── src/
        ├── pages/
        │   ├── auth/           # Login.tsx
        │   ├── employee/       # MyClaims, NewClaim, EditClaim, ClaimDetails
        │   ├── manager/        # PendingClaims, ClaimReview
        │   └── finance/        # ApprovedClaims, ReimbursementProcessing
        ├── components/         # Layout.tsx, StatusBadge.tsx, ProtectedRoute.tsx
        ├── contexts/           # AuthContext.tsx (user state + JWT)
        ├── services/api.ts     # Axios instance + all API call functions
        ├── types/index.ts      # TypeScript interfaces mirroring DB models
        └── App.tsx             # React Router setup
```

---

## Database Models (Prisma)

- **Employee** — users with roles: `EMPLOYEE`, `LINE_MANAGER`, `FINANCE_OFFICER`
- **ExpenseClaim** — the main claim entity, belongs to an Employee
- **ExpenseItem** — individual line items within a claim (category, amount, merchant, date, VAT)
- **Receipt** — file upload linked to an ExpenseItem
- **ApprovalDecision** — manager approve/reject/request-changes log
- **Reimbursement** — finance officer processes payment
- **AuditLog** — status change history for each claim

---

## Claim Lifecycle

```
DRAFT → SUBMITTED → APPROVED → PAID
              ↓           ↑
       CHANGES_REQUESTED ─┘
              ↓
           REJECTED

Any pre-approval state → WITHDRAWN
```

---

## Business Rules

- A claim needs at least one item to be submitted
- Every item needs at least one receipt before the claim can be submitted
- Only `SUBMITTED` claims can be actioned by a manager
- Only `APPROVED` claims can be processed by finance
- Employees can only see/edit their own claims
- Managers only see `SUBMITTED` claims; Finance only sees `APPROVED` claims
- Reject and request-changes actions require a comment

---

## API Routes

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Login → returns JWT |

### Claims (Employee)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/claims` | Get my claims |
| POST | `/api/claims` | Create draft |
| GET | `/api/claims/:id` | Get claim detail |
| PUT | `/api/claims/:id` | Update draft |
| DELETE | `/api/claims/:id` | Delete draft |
| POST | `/api/claims/:id/submit` | Submit claim |
| POST | `/api/claims/:id/withdraw` | Withdraw claim |
| POST | `/api/claims/:id/items` | Add expense item |
| PUT | `/api/claims/items/:id` | Update item |
| DELETE | `/api/claims/items/:id` | Delete item |
| POST | `/api/claims/items/:id/receipts` | Upload receipt |
| DELETE | `/api/claims/receipts/:id` | Delete receipt |

### Manager
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/manager/claims` | List submitted claims |
| GET | `/api/manager/claims/:id` | Claim detail |
| POST | `/api/manager/claims/:id/approve` | Approve |
| POST | `/api/manager/claims/:id/reject` | Reject (comment required) |
| POST | `/api/manager/claims/:id/request-changes` | Request changes (comment required) |

### Finance
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/finance/claims` | List approved claims |
| GET | `/api/finance/claims/:id` | Claim detail |
| POST | `/api/finance/claims/:id/reimburse` | Process reimbursement |

---

## Environment Variables (`backend/.env`)

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/fdm_expenses"
JWT_SECRET="change-this-to-a-long-random-string"
PORT=5001
FRONTEND_URL="http://localhost:3000"
```

---

## Demo Accounts (password: `password123`)

| Role | Email |
|------|-------|
| Employee | employee@fdm.com |
| Line Manager | manager@fdm.com |
| Finance Officer | finance@fdm.com |

---

## Key Design Decisions Made

- **Port 5001** for backend (changed from 5000 to avoid macOS AirPlay conflict)
- **Green accent color** throughout the UI (changed from blue to match FDM branding)
- **JWT in localStorage** (simple auth, not HttpOnly cookies)
- **Multer local storage** for receipts — files go to `backend/uploads/`, not a cloud bucket
- **Prisma cascade deletes** — deleting a claim deletes its items and receipts
- **Thin controllers, fat services** pattern — all business logic in service files
- **ProtectedRoute** component wraps role-based page access on the frontend
- **AuthContext** holds the decoded user and exposes login/logout helpers

---

## How to Run

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Open http://localhost:3000

---

## GitHub Repo

https://github.com/ZIZO-M/FDM-Expenses
