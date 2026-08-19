# Architecture

## System Overview

```
Browser → Next.js → Convex → Convex Database/Functions/Storage
                    ↓
              AI Layer → Gemini/OpenRouter
```

## Folder Structure

```
src/
├── app/
│   ├── (marketing)/          # Public pages
│   │   ├── page.tsx          # Landing page
│   │   └── pricing/
│   ├── (dashboard)/          # Protected app
│   │   ├── dashboard/
│   │   ├── resumes/
│   │   ├── applications/
│   │   ├── ats-scanner/
│   │   ├── cover-letters/
│   │   └── settings/
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                   # shadcn/ui
│   ├── auth/                 # AuthModal (sign-in/sign-up)
│   ├── landing/              # LandingPageClient
│   ├── layout/               # Nav, Sidebar
│   ├── resume/               # Resume components
│   ├── analysis/             # ATS analysis
│   ├── cover-letter/         # Cover letter
│   └── dashboard/            # Dashboard widgets
├── lib/
│   ├── ai/
│   │   ├── index.ts          # Provider factory
│   │   ├── provider.ts       # Interface
│   │   ├── gemini.ts         # Gemini impl
│   │   ├── openrouter.ts     # OpenRouter impl
│   │   └── prompts/
│   │       └── templates.ts
│   ├── validators/
│   │   └── index.ts          # Zod schemas
│   ├── auth-context.tsx      # Auth React context
│   └── utils.ts
└── hooks/

convex/
├── schema.ts                 # Database schema
├── users.ts
├── resumes.ts
├── applications.ts
├── analyses.ts
└── coverLetters.ts
```

## Data Flow

1. User uploads resume → Convex Storage
2. Text extracted → Stored in resumes table
3. User pastes job description → Saved to applications
4. AI analyzes resume + job description
5. Results stored in analyses table
6. User views results in dashboard

## Security Model

- API keys server-side only
- User-specific data access
- Convex auth/authorization
- Rate limiting on AI requests
- File validation (type, size)
