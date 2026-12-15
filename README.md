# Chai time

One permanent link for the office tea round. Everyone taps milk, lime or none; the tray fills up live. It clears itself every midnight (India time), so there is no poll to create.

## Run it on your computer

    npm install
    npm run dev

Open http://localhost:3000. No setup needed: without a database, answers are kept in memory until you stop the server.

## Put it on Vercel

1. Push this folder to a GitHub repo and import it at vercel.com/new (or run `npx vercel`).
2. In the Vercel project, open **Storage**, add **Upstash Redis** and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
3. **Redeploy** once so the app picks them up.
4. Post the link in your WhatsApp group and pin it.

To use the same database on your computer, run `npx vercel env pull .env.local`.

## Good to know

- Anyone with the link can answer, answer for someone else, or start a new round. There is no login.
- "Start making tea" stops further changes. "Reopen orders" undoes it.
- "Start a new round" is for a second tea on the same day.

## Where to change things

- Time zone and limits: `src/features/tea/lib/config.ts`
- Colours: top of `src/app/globals.css`
- Tea names: `src/features/tea/lib/format.ts`
- Rules (who can do what, when): `src/features/tea/services/tea-service.ts`
