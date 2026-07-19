# BriefForge

SEO content brief generator. Enter a keyword, get a comprehensive brief in 30 seconds.

Built with Next.js 16, Neon, and Gemini AI (free tier).

**Zero capital cost.** Only need a Gemini API key (free, no credit card).

## Setup

### 1. Neon DB

1. Create account at [neon.tech](https://neon.tech) (free tier, no project limit)
2. Go to Project Dashboard → Connection Details → copy connection string
3. Paste into `.env.local` as `DATABASE_URL`
4. Run `neon-schema.sql` in Neon SQL Editor

### 2. NextAuth (Google OAuth)

1. Create OAuth credentials at [console.cloud.google.com](https://console.cloud.google.com)
2. Set redirect URI: `http://localhost:3000/api/auth/callback/google`
3. Copy Client ID → `.env.local` as `AUTH_GOOGLE_ID`
4. Copy Client Secret → `.env.local` as `AUTH_GOOGLE_SECRET`

### 3. Gemini API (free)

1. Get API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) — no credit card
2. Paste into `.env.local` as `GEMINI_API_KEY`

### 4. Run

```bash
npm install
npm run dev
```

### 5. Stripe (skip for MVP)

Add payments later when you have customers. Only needed then.

## Deploy

```bash
# Push to GitHub → Connect repo to Vercel
# Set all env vars in Vercel dashboard
vercel --prod
```

## What ships

- Landing page with hero, features, pricing, CTA
- Google OAuth via NextAuth
- Dashboard with brief generation form
- Gemini AI briefs (outline, entities, word count, gap analysis)
- Brief history with click-to-view
- Stripe subscription ready (wire up when you launch)

## Project structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── layout.tsx            # Root layout
│   ├── providers.tsx         # Session provider
│   ├── dashboard/
│   │   ├── layout.tsx        # Dashboard header
│   │   └── page.tsx          # Form + history + viewer
│   └── api/
│       ├── auth/[...nextauth]/  # NextAuth route handler
│       ├── briefs/              # Brief CRUD
│       ├── generate-brief/      # Gemini brief generation
│       └── stripe/              # Checkout + webhook
├── components/
│   ├── landing/              # Landing page sections
│   ├── dashboard/            # Form, viewer, history
│   └── ui/                   # Button, Card
├── lib/
│   ├── ai.ts                 # Gemini API wrapper
│   ├── auth.ts               # NextAuth config
│   ├── db.ts                 # Neon queries
│   ├── stripe.ts             # Stripe init
│   └── utils.ts
├── types/                    # TypeScript types
└── middleware.ts             # Auth middleware
```
