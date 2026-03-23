# New Haven Pickleball League — Registration & Payment Portal
## Full Technical Specification

> **Purpose:** This document is a complete, implementation-ready specification for the NHPL web portal. Feed this file to an AI coding assistant (e.g. Claude) to scaffold and build the full application.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Architecture](#3-architecture)
4. [Database Schema](#4-database-schema)
5. [Feature Specifications](#5-feature-specifications)
6. [API Routes](#6-api-routes)
7. [UI / UX Specifications](#7-ui--ux-specifications)
8. [Payment Integration](#8-payment-integration)
9. [Admin Dashboard](#9-admin-dashboard)
10. [CSV Export](#10-csv-export)
11. [Authentication & Security](#11-authentication--security)
12. [Environment Variables](#12-environment-variables)
13. [Project File Structure](#13-project-file-structure)
14. [Error Handling & Validation](#14-error-handling--validation)
15. [Testing Strategy](#15-testing-strategy)
16. [Deployment Guide](#16-deployment-guide)
17. [GitHub Portfolio Notes](#17-github-portfolio-notes)

---

## 1. Project Overview

**League:** New Haven Pickleball League (NHPL)
**Application Type:** Full-stack web portal for player registration and payment
**Primary Users:**
- **Players** — Register for a league season, submit personal info, and pay online
- **Admins** — Manage league events, view registrants, and export data as CSV

### Core Goals
- Streamlined one-page registration flow that converts visitors into paid registrants
- Support multiple concurrent league events (Spring, Summer, Fall, etc.) configured by admins
- Secure payment handling via Stripe (cards + Apple Pay) and PayPal
- Admin-only dashboard to manage events, view registrant lists, and export CSV reports
- Production-ready codebase suitable for a professional GitHub portfolio

---

## 2. Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| Framework | **Next.js 14** (App Router) | Full-stack React, SSR, API routes, file-based routing |
| Styling | **Tailwind CSS** + **shadcn/ui** | Utility-first with accessible prebuilt components |
| Database | **PostgreSQL** | Relational, structured — ideal for registration data |
| ORM | **Prisma** | Type-safe DB access, migrations, schema-as-code |
| Payments | **Stripe** (cards + Apple Pay) + **PayPal** SDK | Maximum payment coverage |
| Auth | **NextAuth.js** (v5 / Auth.js) | Admin authentication with credentials provider |
| Validation | **Zod** | Schema validation on both client and server |
| Forms | **React Hook Form** | Performant form handling with Zod resolver |
| Email | **Resend** + **React Email** | Transactional confirmation emails |
| Deployment | **Vercel** (frontend + API) + **Railway** or **Supabase** (Postgres) | Free tiers, easy CI/CD |
| Language | **TypeScript** (strict mode) | Type safety throughout |

---

## 3. Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Next.js 14 App                          │
│                                                             │
│  ┌─────────────────┐        ┌────────────────────────────┐  │
│  │   Public Pages  │        │     Admin Pages (auth)     │  │
│  │                 │        │                            │  │
│  │  / (home)       │        │  /admin/dashboard          │  │
│  │  /register      │        │  /admin/events             │  │
│  │  /confirmation  │        │  /admin/registrants        │  │
│  └────────┬────────┘        └──────────────┬─────────────┘  │
│           │                                │                │
│  ┌────────▼────────────────────────────────▼─────────────┐  │
│  │                  Next.js API Routes                    │  │
│  │  /api/register   /api/payments/*   /api/admin/*        │  │
│  └────────┬────────────────────────────────┬─────────────┘  │
│           │                                │                │
│  ┌────────▼────────┐              ┌────────▼─────────────┐  │
│  │  Stripe / PayPal│              │  Prisma ORM          │  │
│  │  (webhooks)     │              │  PostgreSQL DB        │  │
│  └─────────────────┘              └──────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow — Registration
1. Player visits `/register`, selects an active league event
2. Fills out the registration form (client-side Zod validation)
3. Submits form → POST `/api/register` → creates a `pending` Registration record in DB
4. Redirected to payment step (Stripe Checkout or PayPal order)
5. On payment success, webhook fires → `/api/webhooks/stripe` or `/api/webhooks/paypal`
6. Webhook marks Registration as `paid`, triggers confirmation email via Resend
7. Player is redirected to `/confirmation/[registrationId]`

---

## 4. Database Schema

### Prisma Schema (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── League Events ───────────────────────────────────────────

model Event {
  id            String         @id @default(cuid())
  name          String         // e.g. "Spring League 2025"
  description   String?
  season        String         // e.g. "Spring", "Summer", "Fall", "Winter"
  year          Int
  startDate     DateTime
  endDate       DateTime
  registrationOpen  DateTime
  registrationClose DateTime
  price         Decimal        @db.Decimal(10, 2)
  currency      String         @default("USD")
  maxCapacity   Int?           // null = unlimited
  isActive      Boolean        @default(true)
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt

  registrations Registration[]
}

// ─── Registrations ───────────────────────────────────────────

model Registration {
  id                String            @id @default(cuid())

  // Event
  eventId           String
  event             Event             @relation(fields: [eventId], references: [id])

  // Personal Info
  firstName         String
  lastName          String
  email             String
  phone             String
  dateOfBirth       DateTime
  skillLevel        SkillLevel
  interestedInCaptain Boolean         @default(false)

  // Emergency Contact
  emergencyName     String
  emergencyPhone    String

  // Payment
  paymentStatus     PaymentStatus     @default(PENDING)
  paymentMethod     PaymentMethod?
  stripeSessionId   String?           @unique
  stripePaymentIntentId String?       @unique
  paypalOrderId     String?           @unique
  amountPaid        Decimal?          @db.Decimal(10, 2)
  paidAt            DateTime?

  // Metadata
  ipAddress         String?
  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt

  @@index([email])
  @@index([eventId])
  @@index([paymentStatus])
}

// ─── Admin Users ─────────────────────────────────────────────

model AdminUser {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  name         String
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}

// ─── Enums ───────────────────────────────────────────────────

enum SkillLevel {
  BEGINNER
  INTERMEDIATE_A
  INTERMEDIATE_B
  ADVANCED
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
  REFUNDED
  CANCELLED
}

enum PaymentMethod {
  STRIPE_CARD
  STRIPE_APPLE_PAY
  STRIPE_GOOGLE_PAY
  PAYPAL
}
```

---

## 5. Feature Specifications

### 5.1 Public Registration Flow

#### Step 1 — Event Selection (`/register`)
- Display all **active** events fetched from the DB ordered by `startDate`
- Each event card shows: name, season/year, dates, price, spots remaining (if `maxCapacity` set)
- If registration window is closed, show a greyed-out card with "Registration Closed" badge
- If capacity is full, show "Sold Out" badge; disable the select button
- Player clicks **Register Now** → proceeds to the registration form for that event

#### Step 2 — Registration Form (`/register/[eventId]`)
Display a single-page form with the following fields:

| Field | Type | Validation |
|---|---|---|
| First Name | Text input | Required, 2–50 chars |
| Last Name | Text input | Required, 2–50 chars |
| Email Address | Email input | Required, valid email format |
| Confirm Email | Email input | Must match Email field |
| Phone Number | Tel input | Required, US format, auto-format as `(XXX) XXX-XXXX` |
| Date of Birth | Date picker | Required, must be ≥ 13 years old |
| Skill Level | Dropdown | Required — Beginner / Intermediate A / Intermediate B / Advanced |
| Interested in being a captain? | Checkbox | Optional, defaults to unchecked |
| Emergency Contact Name | Text input | Required, 2–100 chars |
| Emergency Contact Phone | Tel input | Required, US format |

- All validation runs client-side (Zod + React Hook Form) before submission
- On submit → POST `/api/register` with form data
- Server re-validates all fields with the same Zod schema
- Duplicate email check per event: if email already has a `PAID` registration for this event, show an error
- On success, server returns `{ registrationId, checkoutUrl }` and client redirects to payment

#### Step 3 — Payment (`/register/[eventId]/payment`)
- Two clearly visible payment options:
  - **Pay with Card** (powered by Stripe) — also surfaces Apple Pay and Google Pay automatically in supporting browsers
  - **Pay with PayPal** — renders the PayPal Buttons component
- Show a clear order summary: event name, player name, price
- Stripe Checkout opens as an embedded checkout (`mode: "payment"`) or redirects to Stripe-hosted checkout
- PayPal uses the PayPal JS SDK `createOrder` / `onApprove` flow
- On success: webhook fires → registration marked `PAID` → redirect to confirmation

#### Step 4 — Confirmation (`/confirmation/[registrationId]`)
- Fetch registration by ID (only if `paymentStatus === PAID`)
- Display: player name, event name, skill level, captain interest status, payment amount, payment method
- Send transactional confirmation email (see §5.3)
- Include a "Add to Calendar" link (Google Calendar + `.ics` download)

---

### 5.2 Admin Dashboard

> All `/admin/*` routes are protected by NextAuth session. Unauthenticated requests redirect to `/admin/login`.

#### Admin Login (`/admin/login`)
- Email + password form
- Credentials stored as bcrypt-hashed passwords in the `AdminUser` table
- On success, sets a secure HTTP-only session cookie (NextAuth)
- Rate-limited to 5 attempts per minute per IP

#### Dashboard Overview (`/admin/dashboard`)
- Summary cards: Total Registrations (paid), Total Revenue, Spots Remaining per Event, Registrations Today
- Bar chart: registrations per event (use Recharts)
- Recent registrations table (last 10, sortable)

#### Event Management (`/admin/events`)
- List all events (active and inactive) in a sortable table
- **Create Event** — modal/form with all Event fields
- **Edit Event** — inline or modal edit for any field
- **Toggle Active** — enable/disable registration without deleting
- **Archive Event** — soft-delete (sets `isActive: false`)
- Validation: `registrationClose` must be before `startDate`; price must be ≥ $0

#### Registrant Management (`/admin/registrants`)
- Full table of all registrations with columns:
  - Name, Email, Phone, Event, Skill Level, Captain?, Payment Status, Payment Method, Amount, Date Registered
- **Filters:** Event (dropdown), Skill Level (multi-select), Payment Status (multi-select), Captain Interest (yes/no/all), Date Range
- **Search:** by name or email (debounced, 300ms)
- **Sort:** any column, ascending/descending
- **Pagination:** 25 per page (configurable)
- Click a row to view full registrant detail modal (all fields including emergency contact)

---

### 5.3 Confirmation Email

Triggered server-side via Resend after successful payment webhook.

**Subject:** `✅ You're registered for [Event Name] — New Haven Pickleball League`

**Email body includes:**
- Greeting with player's first name
- Event details (name, dates, location if set)
- Player's skill level and captain interest note
- Payment confirmation (amount, method, last 4 digits if card)
- Emergency contact on file
- League contact info / social links
- "Forward this email" note for records

Build email template using **React Email** for maintainability.

---

## 6. API Routes

All routes return JSON. All non-public routes require admin session.

### Public Routes

```
POST   /api/register
       Body: { eventId, firstName, lastName, email, phone, dateOfBirth,
               skillLevel, interestedInCaptain, emergencyName, emergencyPhone }
       Returns: { registrationId: string, checkoutUrl: string }

POST   /api/payments/stripe/create-session
       Body: { registrationId: string }
       Returns: { sessionId: string, url: string }

POST   /api/payments/paypal/create-order
       Body: { registrationId: string }
       Returns: { orderId: string }

POST   /api/payments/paypal/capture-order
       Body: { orderId: string, registrationId: string }
       Returns: { status: "COMPLETED" | "FAILED" }

POST   /api/webhooks/stripe
       Headers: stripe-signature (verified with STRIPE_WEBHOOK_SECRET)
       Handles: checkout.session.completed, payment_intent.payment_failed

POST   /api/webhooks/paypal
       Headers: paypal-transmission-sig (verified)
       Handles: PAYMENT.CAPTURE.COMPLETED, PAYMENT.CAPTURE.DENIED

GET    /api/confirmation/[registrationId]
       Returns: sanitized registration data (no sensitive payment tokens)

GET    /api/events/active
       Returns: list of active events with capacity info
```

### Admin Routes (require session)

```
GET    /api/admin/events
POST   /api/admin/events
PUT    /api/admin/events/[id]
DELETE /api/admin/events/[id]

GET    /api/admin/registrants
       Query params: eventId, skillLevel, paymentStatus, search, page, limit, sortBy, sortDir
       Returns: { data: Registration[], total: number, page: number }

GET    /api/admin/registrants/[id]

GET    /api/admin/export/csv
       Query params: eventId (optional — if omitted, exports all paid registrations)
       Returns: text/csv file download

GET    /api/admin/stats
       Returns: { totalPaid, totalRevenue, byEvent: [...], registrationsToday }
```

---

## 7. UI / UX Specifications

### Design System
- **Primary Color:** `#2563EB` (blue-600) — professional, sporty
- **Accent Color:** `#16A34A` (green-600) — success states, paid badges
- **Font:** Inter (Google Fonts) — clean, readable
- **Border Radius:** `rounded-lg` (8px) consistently
- **Component Library:** shadcn/ui (Button, Input, Select, Card, Table, Dialog, Badge, Tabs)

### Responsive Breakpoints
- Mobile-first design; fully functional on 375px–2560px screen widths
- Registration form: single column on mobile, two columns on desktop (md+)
- Admin tables: horizontally scrollable on mobile with sticky first column

### Accessibility
- All form inputs have associated `<label>` elements
- Error messages linked via `aria-describedby`
- Keyboard navigable throughout
- Color contrast meets WCAG AA minimum (4.5:1 ratio)
- Focus-visible ring on all interactive elements

### Loading / State Management
- Skeleton loaders for event cards and admin tables during fetch
- Disabled + spinner state on form submit buttons to prevent double submission
- Toast notifications (via `sonner`) for success and error feedback
- Optimistic UI not required; server state is authoritative

---

## 8. Payment Integration

### Stripe

**Setup:**
```bash
npm install stripe @stripe/stripe-js @stripe/react-stripe-js
```

**Flow:**
1. Server creates a Checkout Session with `mode: "payment"`, `line_items` from the event price, and `metadata: { registrationId }`
2. Client redirects to Stripe-hosted checkout OR uses Stripe Embedded Checkout
3. On success, Stripe fires `checkout.session.completed` webhook
4. Webhook handler verifies signature, marks registration `PAID`, triggers email

**Apple Pay / Google Pay:** Automatically available through Stripe Checkout with zero additional config when site is served over HTTPS.

**Test Cards:**
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure: `4000 0025 0000 3155`

---

### PayPal

**Setup:**
```bash
npm install @paypal/react-paypal-js
```

**Flow:**
1. Wrap payment page in `<PayPalScriptProvider>` with `clientId` and `currency`
2. Render `<PayPalButtons>` with `createOrder` and `onApprove` callbacks
3. `createOrder` → POST `/api/payments/paypal/create-order` → returns PayPal `orderId`
4. `onApprove` → POST `/api/payments/paypal/capture-order` → captures order server-side → marks registration `PAID`
5. Also listen to IPN webhook for edge cases (order captured but client disconnected)

**PayPal Sandbox:** Use sandbox credentials during development; swap to live credentials in production env vars.

---

### Payment Security Rules
- Never log full card numbers or PayPal tokens
- Always verify Stripe webhook signatures using `stripe.webhooks.constructEvent()`
- Always verify PayPal webhook signatures using PayPal's `/v1/notifications/verify-webhook-signature` endpoint
- `registrationId` passed as metadata — never pass price from client; always read price from the DB on the server
- Use idempotency keys on Stripe session creation to prevent duplicate charges

---

## 9. Admin Dashboard

### Authentication Setup (NextAuth.js)

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      async authorize(credentials) {
        const admin = await prisma.adminUser.findUnique({
          where: { email: credentials.email as string }
        })
        if (!admin) return null
        const valid = await bcrypt.compare(
          credentials.password as string,
          admin.passwordHash
        )
        return valid ? { id: admin.id, email: admin.email, name: admin.name } : null
      }
    })
  ],
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request }) {
      const isAdminRoute = request.nextUrl.pathname.startsWith("/admin")
      return isAdminRoute ? !!auth : true
    }
  }
})
```

### Seeding the First Admin

Include a `prisma/seed.ts` script:
```typescript
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  const hash = await bcrypt.hash(process.env.ADMIN_SEED_PASSWORD!, 12)
  await prisma.adminUser.upsert({
    where: { email: process.env.ADMIN_SEED_EMAIL! },
    update: {},
    create: {
      email: process.env.ADMIN_SEED_EMAIL!,
      passwordHash: hash,
      name: "League Admin"
    }
  })
}

main()
```

Run with: `npx prisma db seed`

---

## 10. CSV Export

### Endpoint
`GET /api/admin/export/csv?eventId=<optional>`

### CSV Column Order
```
Registration ID, Event Name, Season, Year, First Name, Last Name, Email,
Phone, Date of Birth, Age, Skill Level, Interested in Captain,
Emergency Contact Name, Emergency Contact Phone,
Payment Status, Payment Method, Amount Paid, Paid At, Registered At
```

### Implementation

```typescript
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { stringify } from "csv-stringify/sync"
import { differenceInYears } from "date-fns"

export async function GET(request: Request) {
  // Auth check — verify admin session

  const { searchParams } = new URL(request.url)
  const eventId = searchParams.get("eventId")

  const registrations = await prisma.registration.findMany({
    where: {
      paymentStatus: "PAID",
      ...(eventId ? { eventId } : {})
    },
    include: { event: true },
    orderBy: { paidAt: "desc" }
  })

  const rows = registrations.map(r => ({
    "Registration ID": r.id,
    "Event Name": r.event.name,
    "Season": r.event.season,
    "Year": r.event.year,
    "First Name": r.firstName,
    "Last Name": r.lastName,
    "Email": r.email,
    "Phone": r.phone,
    "Date of Birth": r.dateOfBirth.toISOString().split("T")[0],
    "Age": differenceInYears(new Date(), r.dateOfBirth),
    "Skill Level": r.skillLevel.replace(/_/g, " "),
    "Interested in Captain": r.interestedInCaptain ? "Yes" : "No",
    "Emergency Contact Name": r.emergencyName,
    "Emergency Contact Phone": r.emergencyPhone,
    "Payment Status": r.paymentStatus,
    "Payment Method": r.paymentMethod?.replace(/_/g, " ") ?? "N/A",
    "Amount Paid": r.amountPaid ? `$${r.amountPaid}` : "N/A",
    "Paid At": r.paidAt?.toISOString() ?? "N/A",
    "Registered At": r.createdAt.toISOString()
  }))

  const csv = stringify(rows, { header: true })
  const eventSlug = eventId ? `-event-${eventId}` : "-all-events"
  const filename = `nhpl-registrations${eventSlug}-${new Date().toISOString().split("T")[0]}.csv`

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  })
}
```

Install dependency: `npm install csv-stringify date-fns`

---

## 11. Authentication & Security

### General Security Checklist
- [ ] All admin routes protected by NextAuth middleware (`matcher` in `middleware.ts`)
- [ ] Stripe and PayPal webhook signatures verified on every request
- [ ] All user inputs sanitized and validated with Zod on the server
- [ ] No sensitive data (hashed passwords, payment tokens) returned in API responses
- [ ] `DATABASE_URL` and all secrets stored in environment variables — never hardcoded
- [ ] HTTPS enforced (Vercel handles this automatically)
- [ ] HTTP security headers set via `next.config.ts` (`X-Frame-Options`, `X-Content-Type-Options`, `Content-Security-Policy`)
- [ ] Admin password hashed with bcrypt (cost factor ≥ 12)
- [ ] Rate limiting on `/api/register` and `/admin/login` via `@upstash/ratelimit` + Upstash Redis

### Next.js Middleware (`middleware.ts`)
```typescript
import { auth } from "@/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  if (req.nextUrl.pathname.startsWith("/admin") && !req.auth) {
    return NextResponse.redirect(new URL("/admin/login", req.url))
  }
})

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"]
}
```

### Security Headers (`next.config.ts`)
```typescript
const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
]
```

---

## 12. Environment Variables

Create `.env.local` for local development. **Never commit this file.**
Add all variables to Vercel's Environment Variables panel for production.

```bash
# Database
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/nhpl"

# NextAuth
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"  # Set to production URL in prod

# Stripe
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."  # From Stripe Dashboard > Webhooks

# PayPal
PAYPAL_CLIENT_ID="..."
PAYPAL_CLIENT_SECRET="..."
PAYPAL_MODE="sandbox"  # Change to "live" in production
NEXT_PUBLIC_PAYPAL_CLIENT_ID="..."  # Used client-side for PayPal Buttons

# Resend (Email)
RESEND_API_KEY="re_..."
EMAIL_FROM="noreply@yourdomain.com"

# Admin Seed
ADMIN_SEED_EMAIL="admin@nhpl.com"
ADMIN_SEED_PASSWORD="choose-a-strong-password"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## 13. Project File Structure

```
nhpl-portal/
├── app/
│   ├── layout.tsx                    # Root layout (fonts, providers)
│   ├── page.tsx                      # Landing / home page
│   ├── register/
│   │   ├── page.tsx                  # Event selection
│   │   ├── [eventId]/
│   │   │   ├── page.tsx              # Registration form
│   │   │   └── payment/
│   │   │       └── page.tsx          # Payment step
│   ├── confirmation/
│   │   └── [registrationId]/
│   │       └── page.tsx              # Success confirmation
│   ├── admin/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── events/
│   │   │   └── page.tsx
│   │   └── registrants/
│   │       └── page.tsx
│   └── api/
│       ├── auth/
│       │   └── [...nextauth]/route.ts
│       ├── register/
│       │   └── route.ts
│       ├── events/
│       │   └── active/route.ts
│       ├── confirmation/
│       │   └── [registrationId]/route.ts
│       ├── payments/
│       │   ├── stripe/
│       │   │   └── create-session/route.ts
│       │   └── paypal/
│       │       ├── create-order/route.ts
│       │       └── capture-order/route.ts
│       ├── webhooks/
│       │   ├── stripe/route.ts
│       │   └── paypal/route.ts
│       └── admin/
│           ├── events/
│           │   ├── route.ts           # GET (list), POST (create)
│           │   └── [id]/route.ts      # PUT (update), DELETE
│           ├── registrants/
│           │   ├── route.ts           # GET (list with filters)
│           │   └── [id]/route.ts      # GET (single)
│           ├── export/
│           │   └── csv/route.ts
│           └── stats/route.ts
├── components/
│   ├── ui/                           # shadcn/ui components
│   ├── registration/
│   │   ├── EventCard.tsx
│   │   ├── RegistrationForm.tsx
│   │   └── PaymentStep.tsx
│   ├── admin/
│   │   ├── AdminLayout.tsx
│   │   ├── EventsTable.tsx
│   │   ├── RegistrantsTable.tsx
│   │   ├── EventFormModal.tsx
│   │   ├── StatsCards.tsx
│   │   └── ExportButton.tsx
│   └── shared/
│       ├── Navbar.tsx
│       ├── Footer.tsx
│       └── LoadingSkeleton.tsx
├── lib/
│   ├── prisma.ts                     # Prisma client singleton
│   ├── stripe.ts                     # Stripe client
│   ├── paypal.ts                     # PayPal API helpers
│   ├── email.ts                      # Resend + React Email helpers
│   ├── validations.ts                # Shared Zod schemas
│   └── utils.ts                      # cn(), formatPhone(), formatCurrency()
├── emails/
│   └── RegistrationConfirmation.tsx  # React Email template
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── types/
│   └── index.ts                      # Shared TypeScript types
├── middleware.ts                      # NextAuth admin protection
├── auth.ts                           # NextAuth config
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── .env.local                        # (gitignored)
├── .env.example                      # Committed — shows required vars
├── .gitignore
└── README.md
```

---

## 14. Error Handling & Validation

### Zod Registration Schema (`lib/validations.ts`)

```typescript
import { z } from "zod"
import { differenceInYears } from "date-fns"

export const registrationSchema = z.object({
  eventId: z.string().cuid(),
  firstName: z.string().min(2).max(50).trim(),
  lastName: z.string().min(2).max(50).trim(),
  email: z.string().email().toLowerCase(),
  confirmEmail: z.string().email().toLowerCase(),
  phone: z.string().regex(/^\(\d{3}\) \d{3}-\d{4}$/, "Enter a valid US phone number"),
  dateOfBirth: z.coerce.date().refine(
    (dob) => differenceInYears(new Date(), dob) >= 13,
    { message: "You must be at least 13 years old to register" }
  ),
  skillLevel: z.enum(["BEGINNER", "INTERMEDIATE_A", "INTERMEDIATE_B", "ADVANCED"]),
  interestedInCaptain: z.boolean().default(false),
  emergencyName: z.string().min(2).max(100).trim(),
  emergencyPhone: z.string().regex(/^\(\d{3}\) \d{3}-\d{4}$/, "Enter a valid US phone number"),
}).refine((data) => data.email === data.confirmEmail, {
  message: "Email addresses do not match",
  path: ["confirmEmail"]
})

export type RegistrationInput = z.infer<typeof registrationSchema>
```

### API Error Responses
All API errors return consistent JSON:
```json
{
  "error": "Human-readable message",
  "code": "MACHINE_READABLE_CODE",
  "details": {}
}
```

Standard HTTP codes:
- `400` — Validation error
- `401` — Unauthenticated
- `403` — Forbidden (not admin)
- `404` — Resource not found
- `409` — Conflict (e.g. already registered)
- `500` — Internal server error

### Webhook Error Handling
- Return `200` immediately on receipt; process asynchronously
- Log all webhook events to console (or a logging service)
- If DB update fails in webhook, return `500` — Stripe/PayPal will retry

---

## 15. Testing Strategy

### Unit Tests (`__tests__/`)
Use **Jest** + **@testing-library/react**:
- `lib/validations.ts` — test all edge cases of the Zod schema
- `lib/utils.ts` — test formatPhone, formatCurrency helpers
- React components — test form rendering, validation messages, disabled states

### Integration Tests
Use **Playwright** for E2E:
- Full registration flow (form → Stripe test checkout → confirmation page)
- Admin login and event creation
- CSV export download verification

### Stripe Testing
- Use Stripe CLI to forward webhooks locally: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
- Use Stripe test clocks to simulate payment scenarios

### Running Tests
```bash
npm run test          # Jest unit tests
npm run test:e2e      # Playwright E2E tests
npm run test:coverage # Coverage report
```

---

## 16. Deployment Guide

### Prerequisites
- Vercel account (free tier works)
- Railway or Supabase account for PostgreSQL (free tier)
- Stripe account (test mode → live mode when ready)
- PayPal developer account
- Resend account + verified sending domain

### Steps

**1. Database**
```bash
# On Railway or Supabase, create a PostgreSQL database
# Copy the connection string to DATABASE_URL
npx prisma migrate deploy
npx prisma db seed
```

**2. Vercel Deployment**
```bash
npm install -g vercel
vercel --prod
# Add all environment variables in Vercel Dashboard > Settings > Environment Variables
```

**3. Stripe Webhook**
- Stripe Dashboard → Developers → Webhooks → Add Endpoint
- URL: `https://yourdomain.com/api/webhooks/stripe`
- Events: `checkout.session.completed`, `payment_intent.payment_failed`
- Copy signing secret → `STRIPE_WEBHOOK_SECRET`

**4. PayPal Webhook**
- PayPal Developer Dashboard → My Apps → Webhooks
- URL: `https://yourdomain.com/api/webhooks/paypal`
- Events: `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`

**5. Go Live Checklist**
- [ ] Swap Stripe test keys to live keys
- [ ] Swap PayPal sandbox credentials to live credentials
- [ ] Set `PAYPAL_MODE=live`
- [ ] Verify Resend sending domain (add DNS records)
- [ ] Test one real payment end-to-end
- [ ] Enable Vercel Analytics for traffic monitoring

---

## 17. GitHub Portfolio Notes

### Repository Setup
- Repo name: `nhpl-registration-portal`
- Visibility: **Public**
- Include: `README.md`, `LICENSE` (MIT), `.env.example`

### README.md Should Include
- Project description and live demo link
- Tech stack badges (shields.io)
- Feature list with screenshots/GIFs
- Local development setup instructions
- Environment variables table (referencing `.env.example`)
- Database setup steps
- Deployment steps
- Contributing guidelines (optional)

### Portfolio Talking Points
This project demonstrates:
- **Full-stack Next.js** with App Router, Server Components, and API Routes
- **Payment integration** with two processors (Stripe + PayPal) including webhook handling
- **Relational database design** with Prisma ORM and PostgreSQL
- **Authentication** and role-based route protection with NextAuth.js
- **Form validation** with Zod schema sharing between client and server
- **Data export** (CSV) with server-side streaming
- **Email automation** with React Email + Resend
- **Security best practices** (webhook verification, rate limiting, bcrypt, CSP headers)
- **TypeScript strict mode** throughout

### Suggested Extras (Post-MVP, for additional portfolio depth)
- [ ] **Waitlist system** — auto-enroll when a spot opens (cancellation + waitlist logic)
- [ ] **Team/partner registration** — register as a doubles pair
- [ ] **Admin: send bulk email** to all registrants for an event (via Resend batch)
- [ ] **Dark mode** toggle using Tailwind + `next-themes`
- [ ] **Internationalization** — i18n with `next-intl` (Spanish support for broader reach)
- [ ] **Stripe refunds** — admin can issue refund directly from registrant detail panel
- [ ] **Unit test coverage badge** in README

---

*Specification version 1.0 — New Haven Pickleball League — Last updated March 2026*
