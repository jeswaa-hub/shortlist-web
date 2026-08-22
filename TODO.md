# TODO List — Active & Future Features

## 🚀 Production Go-Live Checklist
- [ ] **1. Deploy Convex to Production**
  - Run `npx convex deploy` in the terminal to deploy functions and schema to `rapid-peccary-57`.
  - Run `npx convex run seed:seedAdminUser --prod` to create production admin user.
- [ ] **2. Configure Vercel Environment Variables**
  - Add `CONVEX_DEPLOYMENT=rapid-peccary-57`
  - Add `NEXT_PUBLIC_CONVEX_URL=https://rapid-peccary-57.convex.cloud`
  - Add `NEXT_PUBLIC_CONVEX_SITE_URL=https://rapid-peccary-57.convex.site`
  - Add `NEXT_PUBLIC_APP_URL=https://shortlist-web-six.vercel.app` (or custom domain)
  - Add `LEMONSQUEEZY_API_KEY`, `LEMONSQUEEZY_STORE_ID=455602`, `LEMONSQUEEZY_VARIANT_ID=2035962`, `LEMONSQUEEZY_WEBHOOK_SECRET=shortlist_ls_secret_2026`
  - Add `OPENROUTER_API_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`
  - Add `RESEND_API_KEY`
  - Add `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (if using Google OAuth)
- [ ] **3. Setup Lemon Squeezy Webhook**
  - URL: `https://shortlist-web-six.vercel.app/api/lemonsqueezy/webhook`
  - Secret: `shortlist_ls_secret_2026`
  - Events: `order_created`, `subscription_created`, `subscription_updated`, `subscription_cancelled`
- [ ] **4. Lemon Squeezy Store Live Toggle**
  - Once Lemon Squeezy finishes review, switch **Test Mode ➔ OFF** in dashboard to accept live payments.
- [ ] **5. Push & Trigger Production Deployment**
  - Run `git push origin main` to deploy latest build to Vercel.

---

## Resume Editor (Future Feature)
- [ ] **PDF/Word-style Editor** — Edit resume content in a rich text editor (like Google Docs) before exporting to PDF
  - WYSIWYG editing with formatting toolbar (bold, italic, bullet lists)
  - Drag-and-drop section reordering
  - Live preview of the PDF output
  - Font picker, color picker for headings
  - Multiple resume templates/themes
  - Real-time PDF preview as user types

## Authentication & Onboarding
- [x] **Google OAuth Integration** — Full-width Google Sign-In with callback route & Convex sync
- [x] **Smart Account Recognition** — Quick 1-click "Continue as [User]" returning login card
- [x] **Editorial Welcome Loading Animation** — Handcrafted vector resume illustration with fluid 0-100% ease transition

## Security & Rate Limiting
- [x] **Rate limiting** — Add API rate limiting per user (e.g., 10 requests/minute for AI endpoints)
- [x] **CSRF protection** — Add CSRF tokens and Origin/Referer middleware validation to all mutative API routes
- [x] **Input sanitization** — Sanitize all user inputs to prevent XSS attacks
- [x] **API key rotation** — Automatic multi-key pool rotation, round-robin, and rate-limit cooldown for AI providers
- [x] **Session security** — Add session expiry, refresh tokens, and secure cookie flags
- [x] **Content Security Policy** — Add CSP headers with WSS support to prevent XSS and injection attacks
- [x] **Audit logging** — Log all API calls, user actions, and admin operations
- [x] **Data encryption** — Encrypt sensitive data at rest using AES-256-GCM authenticated encryption
- [x] **Brute force protection** — Add login attempt limiting and account lockout

## Admin Dashboard
- [x] **Admin panel** — Build admin dashboard for managing users, plans, and usage (`/admin`)
- [x] **Role-based Access Control (RBAC)** — Unified single login with dynamic role recognition (`admin` vs `user`)
- [x] **User management** — View, edit roles, upgrade/downgrade plans, and delete accounts
- [x] **Usage & platform analytics** — Track users, pro subscriptions, estimated revenue, resumes, scans, and cover letters
- [x] **Plan management** — Real-time manual Free ↔ Pro upgrade/downgrade controls
- [x] **System health** — Live AI multi-key rotation pool status monitor (OpenRouter, Gemini, Groq)
- [ ] **Support tickets** — Manage user support requests

## Payment Integration (Stripe)
- [x] **Stripe checkout** — Real Stripe payment processing & monthly subscription checkout
- [x] **Subscription management** — Stripe subscriptions for recurring payments
- [x] **Webhook handling** — Process Stripe webhooks for payment events directly to Convex
- [ ] **Invoice generation** — Generate and send invoices via Stripe
- [ ] **Refund processing** — Handle refund requests through Stripe
- [ ] **Payment history** — Show payment history to users
- [ ] **Coupon/promo codes** — Support discount codes for Pro upgrades
- [ ] **Tax handling** — Calculate and collect taxes based on user location

## Applications Page
- [x] Application tracking (Kanban board or list view)
- [x] Status pipeline: Draft → Analyzed → Applied → Interview → Rejected → Accepted
- [x] Link applications to resumes
- [x] Company + job title + job description fields
- [x] ATS score per application
- [x] Filter/search applications
- [x] Application notes (interactive notes modal, quick note badges, search filter)
- [x] Export applications to CSV (one-click CSV download with skills, ATS score, notes, dates)

## ATS Scanner
- [x] Save scan results to application
- [x] Historical scan comparison (score progression timeline and improvement delta)
- [x] Keyword highlighting in resume (interactive matched/missing skill highlighter)

## Cover Letters
- [x] AI-powered cover letter generation
- [x] Save generated cover letters to database (auto-save & manual save with user/app links)
- [x] Edit generated cover letters before download (live interactive editor & word/char counter)
- [x] Multiple cover letter templates (Humanized & Natural / Anti-AI, Metric-Heavy, Professional, Concise, Storyteller, Executive)
- [x] Export options (Download formatted PDF via jsPDF & plain TXT)
- [x] Saved Cover Letters library & history management

## Dashboard
- [x] Application statistics (total applied, interview rate, etc.)
- [x] Recent activity feed
- [x] Application Velocity & Conversion Insights (ATS telemetry, callback rate, strategy recommendations)
- [x] Upcoming interviews & Smart Follow-Up Reminders with 1-click email generator
- [ ] Email notifications for application updates

## General
- [ ] Dark mode toggle
- [x] Export all data (JSON/CSV)
- [x] Profile settings page (name, email, password change)
- [x] Plan/subscription management (Free vs Pro)
- [x] Usage tracking and limits
- [ ] Email notifications (weekly digest, application updates)
- [ ] Mobile app (React Native)
- [ ] Multi-language support

## SEO & Performance
- [x] **Meta tags** — Add dynamic meta titles, descriptions, and keywords for all pages
- [x] **Open Graph tags** — Add OG tags for social media sharing (title, description, image, siteName)
- [x] **Twitter Card tags** — Add Twitter Card meta tags with large preview image
- [x] **Structured data** — Add JSON-LD schema for SoftwareApplication, Organization, and WebSite
- [x] **Sitemap** — Generate dynamic XML sitemap for search engines (`sitemap.ts`)
- [x] **Robots.txt** — Configure robots.txt for crawler guidance (`robots.ts`)
- [x] **Canonical URLs** — Add canonical tags to prevent duplicate content
- [x] **404/500 pages** — Custom 404 (`not-found.tsx`) and 500 error pages (`error.tsx`) with navigation back to site
- [x] **Mobile responsiveness** — Responsive layouts with mobile navigation drawer
- [x] **Accessibility** — ARIA labels, accessible modals, and keyboard navigation
- [ ] **Image optimization** — Add alt text, compress images, use WebP format
- [ ] **Core Web Vitals** — Optimize LCP, FID, CLS metrics
- [ ] **Analytics** — Add Google Analytics / Plausible for traffic tracking
- [ ] **Search console** — Submit sitemap to Google Search Console
- [ ] **Internal linking** — Add breadcrumb navigation and related content links
