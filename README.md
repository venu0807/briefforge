# BriefForge

**Free unlimited SEO content briefs in 30 seconds. No credit card required.**

Generate comprehensive SEO content briefs — outline, entities, word count, competitor analysis, internal links — powered by AI.

## Features

- 🚀 **Unlimited briefs** — Free forever, no limits
- 🤖 **AI-powered** — Gemini 3 Flash analyzes SERP results
- 📊 **Complete briefs** — Outline, entities, gaps, word counts, internal links
- 📋 **Export & copy** — Markdown download, one-click copy
- 🔍 **Search history** — Filter and revisit past briefs
- 🔐 **Google OAuth** — Secure authentication

## Tech Stack

- Next.js 16 (App Router, Turbopack)
- NextAuth v4 (Google OAuth)
- Neon Postgres (serverless)
- Google Gemini API
- Vercel deployment

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/venu0807/briefforge)

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Neon Postgres connection string |
| `AUTH_SECRET` | NextAuth secret (generate with `openssl rand -base64 32`) |
| `AUTH_GOOGLE_ID` | Google OAuth Client ID |
| `AUTH_GOOGLE_SECRET` | Google OAuth Client Secret |
| `GEMINI_API_KEY` | Google AI Studio API key |
| `NEXTAUTH_URL` | Production URL (e.g. `https://yourapp.vercel.app`) |

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3002

## Live Demo

https://briefforge-mu.vercel.app
