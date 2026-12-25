# VEYRA FUNDING website

Next.js 15 (App Router), TypeScript, Tailwind CSS and Supabase. Deployed on Vercel.

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Database
Run the files in `supabase/migrations` in order. Challenge prices live in `challenge_products`
and are edited at `/admin/challenges` (admins are listed in `ADMIN_EMAILS`).

## Not built yet
Payments, trading accounts, the trading terminal, the risk engine and payouts.
Legal pages are drafts.
