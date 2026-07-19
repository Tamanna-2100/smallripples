# Small Ripples

A cozy, sketchbook-style Small Web platform where users:

1. Browse nonprofits in a Pinterest-style directory.
2. Donate directly on the NGO official site.
3. Return to upload proof (image/PDF).
4. Receive goodie-bag eligibility only after a master user approves the proof.

## Tech Stack

- Next.js App Router + TypeScript
- Tailwind CSS v4
- Framer Motion
- Supabase Auth + Database + Storage

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://prmxfhxmgbgttkaiyhsy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_MASTER_USER_EMAIL=your_admin_email@example.com
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

3. Run the app:

```bash
npm run dev
```

4. Open http://localhost:3000

## Supabase Security Setup

Run [supabase/SECURITY_SETUP.sql](supabase/SECURITY_SETUP.sql) in the Supabase SQL editor.

Then run this one-time step after your admin account signs up:

```sql
update public.profiles
set role = 'master'
where email = 'your_admin_email@example.com';
```

Important: `SUPABASE_SERVICE_ROLE_KEY` is server-only. Never expose it in client code.

## Routes

- `/` Main page: auth wizard, NGO masonry, upload panel, and admin approval queue.
- `/privacy` Friendly static privacy contract.

## Master Approval And Goodie Dispatch Logic

- Every user proof is inserted with `pending_approval`.
- Proof files are uploaded to a private `proofs` bucket.
- The master account (matched with `NEXT_PUBLIC_MASTER_USER_EMAIL`) reviews queue items via signed URLs.
- Approve action sets status to `approved`, deletes the proof file from storage, and keeps metadata in DB.
- Master uploads monthly goodies (donation PDF + recipe PDF) to private `goodies` bucket.
- The upload process dispatches goodies to users who were approved for that month.
- If a user gets approved after monthly upload, approval also attempts dispatch for the current month.
