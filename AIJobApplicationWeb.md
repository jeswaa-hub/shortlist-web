# AIJobApplicationWeb

## Project Overview

**Project:** AI Job Application Website / AI Job Application Assistant  
**Target Market:** Foreign users, primarily the US, with potential expansion to Canada, UK, and Australia.  
**Primary Goal:** Build a useful AI-powered job application SaaS that can eventually generate approximately $500–$2,000+/month and scale beyond that.  
**Initial Infrastructure Goal:** $0 development/infrastructure cost as much as reasonably possible.  
**Domain Goal:** Eventually use a custom `.com` domain, e.g. `ai-job-application-assistant.com`, rather than relying permanently on a Vercel subdomain.

---

# 1. Product Concept

The website helps job seekers improve and manage their job applications using AI.

Core flow:

1. User creates an account.
2. User uploads their resume.
3. User pastes a job description.
4. The system extracts the resume text.
5. AI compares the resume against the job description.
6. The system produces an ATS-style compatibility score.
7. The system identifies matching skills and missing keywords.
8. AI recommends improvements.
9. User can generate an improved resume section/content.
10. User can generate a job-specific cover letter.
11. Later, the platform can provide interview questions, interview preparation, application tracking, and other job-search tools.

The product should feel like a real SaaS product rather than a school/project website.

---

# 2. Target Users

Primary:

- US job seekers
- People applying for corporate/professional jobs
- Recent graduates
- Career changers
- Freelancers moving into full-time employment
- People who need help optimizing resumes for ATS systems

Potential future markets:

- Canada
- United Kingdom
- Australia
- Other English-speaking markets

---

# 3. Main MVP Features

## 3.1 Landing Page

The landing page should clearly communicate:

- What the product does
- How it works
- Benefits
- ATS analysis
- AI resume improvement
- AI cover letter generation
- Pricing/free plan
- Call-to-action

Possible CTA:

> Analyze Your Resume Free

---

## 3.2 Authentication

Users should be able to:

- Sign up
- Log in
- Log out
- Manage their account

Possible authentication:

- Email/password
- Google login

Authentication should use a free-tier solution where practical.

---

# 4. Resume Upload

Supported initial formats:

- PDF
- DOCX

Flow:

```text
User uploads resume
        ↓
File validation
        ↓
File storage
        ↓
Text extraction
        ↓
Text cleanup
        ↓
Resume stored/processed
```

PDF:

- PDF.js or another suitable open-source PDF extraction solution

DOCX:

- Mammoth.js

The AI should receive useful extracted text rather than unnecessarily sending the original file.

---

# 5. Job Description Input

The user should have a large text area where they can paste a job description.

Example:

```text
Job Title:
Frontend Developer

Company:
Example Company

Job Description:
We are looking for a frontend developer...
```

Possible future feature:

- Job URL import
- Job board integrations

These should NOT be required for the first MVP.

---

# 6. ATS / Resume Analysis

The main feature should compare:

```text
Resume
+
Job Description
        ↓
       AI
        ↓
ATS Analysis
```

Example result:

```text
ATS SCORE
87 / 100

MATCHING SKILLS
✓ JavaScript
✓ React
✓ SQL
✓ Git

MISSING SKILLS
⚠ Docker
⚠ AWS

EXPERIENCE MATCH
92%

RECOMMENDATION
Strong candidate
```

The score should be presented as an AI-generated compatibility estimate, not as a claim that the website reproduces the exact proprietary scoring system of every ATS vendor.

---

# 7. AI Features

Initial AI features:

### Resume Analysis

Analyze:

- Skills
- Experience
- Education
- Keywords
- Job requirements
- Potential gaps
- Resume structure/content
- Recommendations

### Resume Improvement

AI can suggest or generate:

- Improved professional summary
- Better bullet points
- Job-specific keyword placement
- Stronger wording
- Skill recommendations based on the provided job description

### Cover Letter

Generate a job-specific cover letter from:

- Resume
- Job description
- User-provided preferences

### Future AI Features

- Interview questions
- AI interview preparation
- Suggested interview answers
- Job application feedback
- Job matching
- Resume templates
- Multiple resume versions
- Personalized job-search assistant

---

# 8. AI Provider Strategy

The project should NOT be tightly coupled to one AI provider.

Create an internal AI abstraction such as:

```text
generateAIResponse()
```

The application should be able to switch providers without rewriting the entire application.

Potential providers:

## Primary

### Google Gemini API

Use a suitable Gemini model with a free tier for MVP development/testing, subject to current model-specific limits and Google AI API policies.

Potential uses:

- Resume analysis
- Keyword extraction
- Resume rewriting
- Cover letters
- Interview preparation

## Secondary / Backup

### OpenRouter

Potential use:

- Free models
- Backup provider
- Testing different models

Free access is rate-limited and should not be assumed to provide unlimited production capacity.

## Optional

### Groq

Useful for fast AI inference and development/testing where the selected model and free-tier limits fit the task.

## Optional

### Cloudflare Workers AI

Potential additional AI option using available open-source models and free allocation, subject to current limits.

## Open-source models

Can be considered for local development/testing when practical.

---

# 9. AI Cost Strategy

The project should start with a goal of:

```text
Development/MVP infrastructure = $0
```

However, AI API usage is not guaranteed to remain free forever.

Therefore:

- Use free-tier AI providers for development/testing where possible.
- Add strict usage limits.
- Prevent anonymous users from freely abusing AI endpoints.
- Track user AI usage.
- Use a free plan with limited analyses.
- Upgrade AI capacity only after the product starts generating revenue.

Suggested initial free plan:

```text
FREE
- 2 AI resume analyses/month
- Limited cover-letter generations
- Basic ATS analysis
```

Potential future Pro plan:

```text
PRO
- More AI analyses
- Resume rewriting
- Cover letters
- Interview preparation
- Job application tracking
```

Pricing can be tested later, for example around $9.99/month, but pricing should be validated before launch.

---

# 10. Technology Stack

## Frontend

### Next.js

Use Next.js with:

- TypeScript
- React
- App Router

Reasons:

- SEO
- Fast pages
- SaaS-friendly architecture
- Easy Vercel deployment
- Server-side capabilities
- Good ecosystem

## UI

### Tailwind CSS

For styling.

### shadcn/ui

For reusable modern UI components.

Desired visual direction:

- Modern SaaS
- Clean
- Professional
- Trustworthy
- Mobile responsive
- Foreign-market friendly

---

# 11. Backend

Use:

### Convex

Convex will handle:

- Backend functions
- Database
- Mutations
- Queries
- Actions
- Real-time updates where useful
- Storage where appropriate

We do NOT need a separate Laravel backend for the MVP.

Architecture:

```text
Browser
   ↓
Next.js
   ↓
Convex
   ↓
Convex Database / Functions / Storage
```

---

# 12. Database

Use:

### Convex Database

Initial logical collections/tables:

## users

Possible fields:

```text
_id
email
name
plan
createdAt
```

## resumes

Possible fields:

```text
_id
userId
fileId
fileName
fileType
extractedText
createdAt
updatedAt
```

## applications

Possible fields:

```text
_id
userId
resumeId
company
jobTitle
jobDescription
status
createdAt
updatedAt
```

## analyses

Possible fields:

```text
_id
applicationId
atsScore
matchedSkills
missingSkills
experienceMatch
educationMatch
recommendations
createdAt
```

## coverLetters

Possible fields:

```text
_id
applicationId
content
createdAt
updatedAt
```

Future collections:

```text
subscriptions
usage
interviewSessions
savedJobs
notifications
```

---

# 13. Authentication

Possible approach:

### Convex-compatible authentication / Clerk

Do not add an unnecessary authentication service if Convex's supported authentication approach can satisfy the MVP.

If Clerk is used:

- Start with its free tier if suitable.
- Keep authentication logic separate from business logic.

Requirements:

- Secure authentication
- User-specific data access
- Users must only access their own resumes/applications/results

---

# 14. File Storage

Initial option:

### Convex Storage

Store uploaded resumes securely.

Logical structure:

```text
resumes/
    user-123/
        resume.pdf

    user-456/
        resume.docx
```

Need to enforce access control so users cannot access other users' files.

---

# 15. Hosting

### Vercel

Initial goal:

```text
Vercel Free/Hobby tier
```

Development domain can be:

```text
project-name.vercel.app
```

Hosting should remain free during development as long as usage stays within the applicable free-tier limits.

---

# 16. Source Control

### GitHub

Use GitHub for:

- Source code
- Version control
- Branches
- Issues
- Backup
- Vercel integration

Deployment flow:

```text
VS Code
   ↓
Git
   ↓
GitHub
   ↓
Vercel
   ↓
Live Website
```

---

# 17. Domain Strategy

The long-term goal is a custom `.com`.

Example:

```text
ai-job-application-assistant.com
```

However, `.com` domains are not normally free.

Therefore:

### Development

Use:

```text
project.vercel.app
```

### After validation/revenue

Purchase a short, brandable `.com`.

Prefer a shorter brand name over a very long exact-match domain.

Possible naming direction:

```text
ApplyForge.com
HirePilot.com
JobForge.com
ApplyPilot.com
ResumeForge.com
```

These are examples only and must be checked for actual availability/trademark issues before use.

Important:

- Hosting can remain on Vercel.
- The custom domain simply points to the Vercel deployment.
- Domain registration is the separate paid component.

---

# 18. Payments

Do NOT implement payments in the first MVP unless needed for testing.

Future:

### Stripe

Possible monetization:

```text
FREE
↓
Limited AI usage

PRO
↓
Monthly subscription
```

Stripe has no normal upfront subscription fee for simply integrating payments, but transaction/payment-processing fees apply when customers pay.

---

# 19. Initial Cost Strategy

The project should aim for:

```text
$0 development cost
```

Initial stack:

| Component | Initial Cost Goal |
|---|---:|
| Next.js | $0 |
| TypeScript | $0 |
| Tailwind CSS | $0 |
| shadcn/ui | $0 |
| GitHub | $0 |
| Vercel | $0 |
| Convex | $0 within free tier |
| Convex Storage | $0 within free limits |
| PDF.js | $0 |
| Mammoth.js | $0 |
| Authentication | $0 within selected free tier |
| AI | $0 where free-tier access applies, subject to limits |
| Stripe | $0 upfront |
| `.com` domain | Paid later |
| **Target MVP infrastructure cost** | **$0** |

Important:

Free tiers have limits and can change. The project should be designed so paid services are only introduced when usage/revenue justifies them.

---

# 20. MVP Architecture

```text
                         USER
                           │
                           ▼
                  ┌─────────────────┐
                  │     Next.js     │
                  │ TypeScript/React│
                  └────────┬────────┘
                           │
               ┌───────────┴───────────┐
               │                       │
               ▼                       ▼
        ┌─────────────┐          ┌─────────────┐
        │   Convex    │          │   AI Layer  │
        │   Backend   │          │             │
        └──────┬──────┘          └──────┬──────┘
               │                        │
               ▼                        ▼
        ┌─────────────┐       ┌──────────────────┐
        │   Convex    │       │ Gemini / Backup  │
        │  Database   │       │ AI Providers     │
        └─────────────┘       └──────────────────┘
               │
               ▼
        ┌─────────────┐
        │   Convex    │
        │   Storage   │
        └─────────────┘

                    Deployment
                         │
                         ▼
                  ┌─────────────┐
                  │   Vercel    │
                  │ Free Tier   │
                  └─────────────┘

                    Repository
                         │
                         ▼
                  ┌─────────────┐
                  │   GitHub    │
                  └─────────────┘
```

---

# 21. User Journey

```text
Landing Page
      ↓
Sign Up / Login
      ↓
Dashboard
      ↓
Upload Resume
      ↓
Paste Job Description
      ↓
Analyze
      ↓
AI Processing
      ↓
ATS Score
      ↓
Matched Skills
      ↓
Missing Keywords
      ↓
Recommendations
      ↓
Improve Resume
      ↓
Generate Cover Letter
      ↓
Save Application
```

---

# 22. Dashboard Concept

The dashboard should eventually contain:

```text
Dashboard

[ Resume Score ]
[ Applications ]
[ AI Uses Remaining ]

Recent Applications

Company       Position       ATS Score       Status
----------------------------------------------------
Google        Frontend Dev    87%            Applied
Microsoft     React Dev       79%            Interview
Example Co.   Web Developer   92%            Draft
```

Navigation:

```text
Dashboard
My Resumes
Applications
ATS Scanner
Cover Letters
Interview Prep
Settings
Billing
```

Some sections can remain disabled/hidden until implemented.

---

# 23. MVP Development Phases

## Phase 1 — Project Setup

- Create GitHub repository
- Create Next.js project
- Configure TypeScript
- Configure Tailwind
- Configure shadcn/ui
- Connect Vercel
- Connect Convex
- Establish environment variables
- Establish folder architecture

## Phase 2 — Authentication

- Sign up
- Login
- Logout
- Protected dashboard
- User-specific data

## Phase 3 — Resume Upload

- PDF upload
- DOCX upload
- File validation
- Storage
- Text extraction

## Phase 4 — Job Description

- Job title
- Company
- Job description
- Validation
- Save application

## Phase 5 — AI ATS Analysis

- Resume text + job description
- AI provider abstraction
- ATS-style score
- Matching skills
- Missing keywords
- Recommendations
- Save analysis

## Phase 6 — AI Generation

- Resume improvement
- Professional summary
- Bullet improvements
- Cover letter generation

## Phase 7 — Dashboard

- Applications
- Resume history
- Analysis history
- Usage counter

## Phase 8 — Security / Abuse Prevention

- Authentication checks
- User ownership checks
- AI rate limits
- File validation
- Input validation
- API protection
- Prompt injection considerations
- Secure environment variables

## Phase 9 — Monetization

Only after the core product is working:

- Free plan
- Pro plan
- Stripe
- Usage limits
- Billing page

---

# 24. Important Security Requirements

Because users upload resumes, security is important.

The application must:

- Never expose API keys in frontend code.
- Keep AI API keys server-side.
- Validate uploaded file types.
- Limit file size.
- Sanitize extracted text where needed.
- Ensure users can only access their own records.
- Protect Convex functions with authentication/authorization.
- Rate-limit AI requests.
- Prevent users from abusing free AI access.
- Avoid exposing private resume data.
- Use HTTPS through the hosting platform.
- Clearly communicate privacy/data handling.

Do NOT use resumes or user data for model training unless the applicable provider terms and explicit product policy allow it and the user has been properly informed/consented.

---

# 25. AI Prompt Strategy

Do not put one giant prompt directly inside frontend components.

Instead create centralized server-side AI logic.

Concept:

```text
lib/
    ai/
        provider.ts
        gemini.ts
        openrouter.ts
        prompts/
            resume-analysis.ts
            resume-improvement.ts
            cover-letter.ts
```

The application should call:

```text
analyzeResume()
```

rather than directly calling a provider everywhere.

This makes switching providers easier.

---

# 26. AI Output Format

Prefer structured JSON from the AI instead of relying only on free-form text.

Example logical output:

```json
{
  "atsScore": 87,
  "matchedSkills": [
    "JavaScript",
    "React",
    "SQL",
    "Git"
  ],
  "missingSkills": [
    "Docker",
    "AWS"
  ],
  "experienceMatch": 92,
  "educationMatch": 90,
  "recommendations": [
    "Add measurable results to recent experience bullets",
    "Include React performance optimization experience"
  ]
}
```

The backend should validate AI output before storing/rendering it.

---

# 27. Product Positioning

The website should not simply be:

> AI Resume Generator

It should be positioned as an:

> AI-powered job application assistant.

Core value:

```text
Resume
+
Job Description
↓
Understand your match
↓
Improve your application
↓
Apply with confidence
```

---

# 28. Monetization Strategy

Potential revenue sources:

1. Freemium subscription
2. One-time resume optimization purchase
3. Premium AI usage
4. Premium resume templates
5. Interview preparation
6. Job application tracking
7. Affiliate partnerships where appropriate

Initial focus:

### Freemium SaaS

Free users bring traffic and test the product.

Paid users fund:

- AI usage
- Infrastructure
- Future development

---

# 29. Growth Strategy

Primary market:

### US

Potential acquisition channels:

- Google SEO
- YouTube Shorts
- TikTok
- Reddit/community participation where appropriate
- Career-related content
- Free tools
- Job-search educational content

SEO landing pages could target searches such as:

- ATS resume checker
- resume ATS score
- resume keyword checker
- AI resume builder
- AI cover letter generator
- resume job description matcher
- resume checker
- interview question generator

Avoid making thin/spammy pages. Each landing page should provide real utility.

---

# 30. Brand / Domain Strategy

The final brand should ideally be:

- Short
- Easy to pronounce
- Easy to remember
- Professional
- Suitable for US users
- `.com` friendly

Avoid relying on a very long domain such as:

```text
ai-job-application-assistant.com
```

unless branding research shows it is desirable.

A shorter brand can be better:

```text
ApplyForge
HirePilot
JobForge
ApplyPilot
ResumeForge
```

These are brainstorming examples, not confirmed available domains.

---

# 31. Non-Goals for MVP

Do NOT build all of these immediately:

- Full job-board scraping
- LinkedIn automation
- Automatic job applications
- Complex billing
- Mobile native app
- Social network
- Enterprise administration
- Advanced analytics
- Multiple AI providers in the UI
- Huge template marketplace

First prove the core workflow:

```text
Resume
→ Job Description
→ AI Analysis
→ ATS-style Score
→ Improvement
→ Cover Letter
```

---

# 32. Final Agreed Initial Stack

```text
Frontend:
Next.js
TypeScript
React
Tailwind CSS
shadcn/ui

Backend:
Convex

Database:
Convex Database

Storage:
Convex Storage

Authentication:
Convex-compatible authentication or Clerk free tier

AI:
Primary: Gemini API free tier where applicable
Backup: OpenRouter free models where applicable
Optional: Groq
Optional: Cloudflare Workers AI

Document Processing:
PDF.js
Mammoth.js

Hosting:
Vercel Free/Hobby tier

Repository:
GitHub Free

Payments:
Stripe later

Domain:
Custom .com later

Initial Infrastructure Goal:
$0
```

---

# 33. Core Principle

The project should follow:

> **Build free → validate → get users → generate revenue → upgrade only when necessary.**

Do not pay for infrastructure before the product needs it.

The first objective is NOT to build a huge AI platform.

The first objective is to make one workflow extremely useful:

> **Upload resume + paste job description → get a useful AI-powered application analysis in seconds.**

Once that works reliably, expand the product.


---

# 33. UI / UX Design System

The website must feel like a **premium career SaaS product**, not a generic AI-generated SaaS template.

Core design principle:

> **Don't make the website look AI-powered. Make it look useful.**

The AI should be behind the experience. The user should feel that they are using a polished, trustworthy job application tool.

## 33.1 60 / 30 / 20 Color System

### 60% — Warm Off-White

```text
#F7F6F2
```

Use for:

- Main background
- Dashboard background
- Large page sections
- Content areas

Avoid pure white as the dominant background.

### 30% — Deep Navy

```text
#14213D
```

Use for:

- Main headings
- Primary text
- Navigation
- Sidebar
- Important UI elements
- Strong contrast sections

### 20% — Electric Lime

```text
#B7F34A
```

Use selectively for:

- Primary CTA
- ATS score highlights
- Active states
- Important metrics
- Small visual accents

The lime accent should NOT dominate the interface.

## 33.2 Supporting Colors

```text
Secondary Text: #667085
Border:         #E5E7EB
White:          #FFFFFF
Success:        #16803C
Warning:        #D97706
Error:          #DC2626
```

---

# 34. Typography

## Primary Heading Font

### DM Sans

Use for:

- Hero headings
- Section headings
- Dashboard headings
- Important UI titles

Recommended weights:

```text
600
700
```

## Body Font

### Inter

Use for:

- Body copy
- Forms
- Tables
- Job descriptions
- Dashboard data
- Labels
- Buttons
- Small UI text

Recommended weights:

```text
400
500
600
```

## Optional Editorial Accent

### Instrument Serif

Use very sparingly for selected marketing headlines or emphasis.

Example:

```text
Get hired
for the work you're ready to do.
```

Use Instrument Serif only for the editorial phrase and DM Sans for the supporting text.

The goal is a subtle editorial/career-publication feeling, not a decorative website.

---

# 35. Overall Visual Direction

Target aesthetic:

> **Editorial + Premium SaaS Workspace**

Reference qualities:

- Linear-like product cleanliness
- Notion-like usability
- Modern career publication typography
- Strong information hierarchy

Characteristics:

- Lots of whitespace
- Strong typography
- Minimal shadows
- Thin borders
- Asymmetric layouts where appropriate
- Editorial sections
- Clear hierarchy
- Subtle animations
- Real product UI as visual proof
- Minimal gradients

The product should look human-designed and intentional.

---

# 36. Anti-AI-Slop Design Rules

The design must explicitly avoid:

- Purple/blue AI gradients everywhere
- Giant glowing AI brains
- Floating neon particles
- Excessive glassmorphism
- Every component having 24–32px rounded corners
- Generic "10x your career" marketing claims
- Stock photos of people pointing at laptops
- Excessive emojis
- AI-generated illustrations everywhere
- Every section being a floating card
- Gradient text on every heading
- Giant glowing AI orbs
- Unnecessary futuristic visual effects

The website should NOT look like an AI website template.

---

# 37. Layout & Components

## Border

Default:

```text
1px solid #E5E7EB
```

## Border Radius

Prefer:

```text
6px – 10px
```

Avoid excessive:

```text
24px – 32px
```

## Shadows

Use very subtle shadows only where useful:

- Dropdowns
- Modals
- Floating panels
- Elevated interactive elements

Most cards should rely on whitespace and borders rather than shadows.

---

# 38. Landing Page Direction

The homepage should use the actual product UI as the primary visual instead of a generic AI illustration.

Suggested hero structure:

```text
------------------------------------------------
LOGO                       How it Works   Login
                                      [Get Started]
------------------------------------------------

YOUR RESUME.
THE RIGHT JOB.
A BETTER APPLICATION.

See exactly how your resume matches
the job you're applying for.

[ Analyze My Resume → ]

                    ┌────────────────────────┐
                    │ APPLICATION MATCH      │
                    │                        │
                    │       87 / 100         │
                    │                        │
                    │ ████████████████░░     │
                    │                        │
                    │ ✓ 12 matching keywords │
                    │ ⚠ 3 missing keywords  │
                    └────────────────────────┘
```

The product itself should be the visual centerpiece.

---

# 39. Hero Copy Direction

Avoid generic AI marketing such as:

> The World's Most Powerful AI Resume Generator

Preferred style:

### Primary headline

> **Your resume deserves to make it past the first screen.**

Supporting copy:

> Match your resume to the job you're applying for, find what's missing, and build a stronger application in minutes.

Primary CTA:

> **Analyze my resume →**

Secondary CTA:

> **See how it works**

The copy should be:

- Human
- Direct
- Believable
- Helpful
- Professional

---

# 40. ATS Score UI

The ATS result should become one of the product's signature visual components.

Avoid a generic glowing circular AI progress meter.

Preferred presentation:

```text
APPLICATION MATCH

87 / 100

██████████████████░░

Strong match

12 matching keywords
3 missing keywords
92% experience match
```

Use the Electric Lime accent only for important score/highlight elements.

The score should be presented as an AI-generated compatibility estimate rather than claiming to reproduce every proprietary ATS scoring system.

---

# 41. Dashboard UI

The dashboard should feel like a professional workspace.

Suggested structure:

```text
┌──────────────┬────────────────────────────────────┐
│              │                                    │
│  BRAND       │  Good morning                      │
│              │                                    │
│  Overview    │  Your applications                 │
│  Resumes     │                                    │
│  Applications│  ┌────────┐ ┌────────┐ ┌────────┐ │
│  ATS Scanner │  │   12   │ │   7    │ │  87%   │ │
│  Cover Letter│  │Applied │ │Active  │ │Avg ATS │ │
│              │  └────────┘ └────────┘ └────────┘ │
│              │                                    │
│              │  Recent applications               │
│              │                                    │
│              │  Google       Frontend Dev    87%  │
│              │  Stripe       React Dev       82%  │
│              │  Example Co.  Web Developer   91%  │
│              │                                    │
└──────────────┴────────────────────────────────────┘
```

Sidebar navigation:

```text
Dashboard
My Resumes
Applications
ATS Scanner
Cover Letters
Interview Prep
Settings
Billing
```

Features that are not implemented yet can remain hidden or disabled.

---

# 42. Micro-Animations

Animations should improve usability rather than decorate the site.

Good examples:

## ATS score

Animate:

```text
0 → 87
```

when the analysis loads.

## Resume processing

Show a meaningful process:

```text
Uploading
   ↓
Reading
   ↓
Analyzing
   ↓
Complete
```

## Dashboard

Use subtle fade/slide transitions when appropriate.

## Buttons

A very small hover movement is acceptable:

```text
translateY(-1px)
```

Avoid:

- Spinning AI orbs
- Particle effects
- Screen-wide animations
- Excessive parallax
- Constant movement

---

# 43. Mobile Design

The website must be mobile-first and responsive.

Example:

```text
LOGO                         ☰

Your resume deserves
to make it past the
first screen.

[ Analyze Resume ]

----------------------------

Application Match

87 / 100

Strong match

----------------------------

12 Keywords
3 Missing
92% Experience
```

Requirements:

- Large touch targets
- Readable typography
- Simple navigation
- No horizontal overflow
- Fast loading
- Important actions easily accessible

---

# 44. Brand Personality

The brand should communicate:

- Confident
- Professional
- Human
- Helpful
- Direct
- Modern
- Trustworthy

Avoid communicating:

- Robotic
- Overly futuristic
- Excessively technical
- "AI-powered everything"

---

# 45. UI Design Principle

The interface should prioritize information over decoration.

Instead of asking:

> How can we make this look more AI?

Ask:

> How can we make this easier and more useful for someone applying for a job?

The result should feel like:

> **A premium career tool designed by people who understand hiring — not an AI-generated SaaS template.**

---

# 46. Final Design System Summary

```text
60% Background:
#F7F6F2

30% Primary/Dark:
#14213D

20% Accent:
#B7F34A

Heading:
DM Sans

Body:
Inter

Editorial Accent:
Instrument Serif

Design:
Editorial + SaaS Workspace

Border Radius:
6–10px

Shadows:
Minimal

Animations:
Subtle

Gradients:
Almost none

Glassmorphism:
None

AI Visual Clichés:
None
```

The visual identity should be consistent across:

- Landing page
- Authentication
- Dashboard
- Resume upload
- ATS analysis
- Resume editor
- Cover letter generator
- Application tracker
- Pricing
- Settings
- Mobile UI
