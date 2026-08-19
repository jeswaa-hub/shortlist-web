# ShortList

## Project Overview
AI-powered SaaS that helps job seekers optimize their resumes and cover letters for specific job descriptions using AI analysis and ATS scoring.

## Tech Stack
- **Framework:** Next.js 15 + TypeScript + Tailwind CSS
- **Backend:** Convex (real-time serverless database)
- **Auth:** Custom session-based auth (sessions table + HTTP routes + cookie-based)
- **Database:** Convex Cloud (`rapid-peccary-57.convex.cloud` [Production] / `coordinated-kiwi-856.convex.cloud` [Dev])
- **AI Providers:** ElectronHub (primary, free) → Gemini (fallback) → Groq (fallback)
- **UI Components:** shadcn/ui (Base UI, NOT Radix)
- **PDF Extraction:** pdf.js-dist (PDFs) + Mammoth.js (DOCX)
- **PDF Generation:** jsPDF

## Design System
- **Background:** Cream `#F7F6F2`
- **Primary:** Navy `#14213D`
- **Accent:** Lime `#B7F34A`
- **Typography:** DM Sans (headings), Inter (body), Instrument Serif (editorial)
- **Fonts loaded in:** `src/app/layout.tsx`

## Design Guidelines (UI/UX Pro Max Skill)
**IMPORTANT:** Always use the `ui-ux-pro-max` skill when designing or redesigning UI components.

### Skill Location
- `.opencode/skills/ui-ux-pro-max/`
- Search script: `.opencode/skills/ui-ux-pro-max/scripts/search.py`

### Usage
```bash
python .opencode/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <domain> -n <count>
```

### Domains
- `styles` - Visual styles (minimalism, brutalism, glassmorphism, etc.)
- `colors` - Color palettes
- `typography` - Font pairings
- `ux` - UX guidelines
- `landing` - Landing page patterns

### Key UX Rules
- **Cursor:** Add `cursor-pointer` to ALL clickable elements
- **Transitions:** Add `transition-colors duration-200` to all interactive elements
- **Reduced Motion:** Respect `prefers-reduced-motion`
- **Icons:** Use SVG icons (Lucide React), never emojis in UI components

## File Structure
```
src/
├── app/
│   ├── (dashboard)/     # Dashboard pages (apps, resumes, etc.)
│   ├── (marketing)/     # Public pages (pricing, checkout)
│   ├── api/             # API routes
│   │   ├── ats-analyze/  # ATS analysis endpoint
│   │   ├── cover-letter/ # Cover letter generation endpoint
│   │   ├── resume-structure/ # Resume structuring endpoint
│   │   └── auth/         # Auth endpoints (signin, signup, etc.)
│   ├── layout.tsx       # Root layout with fonts, AuthProvider
│   ├── page.tsx         # Landing page
│   └── globals.css      # Design tokens
├── components/
│   ├── auth/            # AuthModal, ResetPasswordModal
│   ├── landing/         # LandingPageClient
│   ├── layout/          # Sidebar, MobileNav
│   ├── resume/          # ResumeUpload, FormattedResumeText
│   ├── ui/              # shadcn/ui components
│   ├── checkout-modal.tsx # Checkout modal for Pro upgrade
│   ├── confirm-modal.tsx # Confirmation modal
│   ├── upgrade-modal.tsx # Upgrade prompt modal
│   └── upgrade-prompt.tsx # Upgrade prompt component
└── lib/
    ├── auth-context.tsx  # Auth React context + useAuth() hook
    ├── ai/
    │   ├── unified.ts    # Unified AI provider (ElectronHub → Gemini → Groq)
    │   ├── gemini.ts     # Gemini provider
    │   └── openrouter.ts # OpenRouter provider
    ├── resume-parser.ts  # Resume text parser for categorization
    └── use-plan-limits.ts # React hook for plan limits checking

convex/
├── schema.ts            # Database schema
├── http.ts              # Auth HTTP routes
├── users.ts             # User queries/mutations
├── sessions.ts          # Session management
├── resumes.ts           # Resume CRUD
├── applications.ts      # Application CRUD
├── analyses.ts          # ATS analysis storage
├── coverLetters.ts      # Cover letter storage
├── usage.ts             # Monthly usage tracking
└── passwordResetTokens.ts # Password reset tokens
```

## Path Aliases
- `@/*` → `./src/*`
- `@convex/*` → `./convex/*`

## Commands
- `npm run dev` - Start dev server
- `npx convex dev` - Start Convex dev
- `npm run build` - Build production

## Environment
- `.env.local` contains:
  - `CONVEX_DEPLOYMENT` - Convex deployment URL
  - `NEXT_PUBLIC_CONVEX_URL` - Convex client URL
  - `OPENROUTER_API_KEY` - OpenRouter API key (primary AI provider)
  - `GEMINI_API_KEY` - Gemini API key (fallback)
  - `GROQ_API_KEY` - Groq API key (fallback)

## AI Provider Priority
1. **OpenRouter** (free) → `openrouter/free` → `nvidia/nemotron-3-super-120b-a12b:free` → `google/gemma-4-31b-it:free`
2. **Gemini** (free) → `gemini-2.5-flash` → `gemini-2.0-flash` → `gemini-1.5-flash`
3. **Groq** (free/cheap) → `llama-3.3-70b-versatile` → `llama-3.1-8b-instant`

## Free Tier Limits
- 2 AI resume analyses/month
- 1 cover letter generation/month
- Unlimited resume upload & storage
- Unlimited ATS scoring

## Pro Tier ($9.99 lifetime)
- Unlimited AI analyses
- Unlimited cover letters
- Resume improvement suggestions
- Priority AI processing
