# Chai time

One permanent link for the office tea round. Everyone taps milk tea, lime tea, black tea, coffee or nothing; the tray fills up live. It clears itself every midnight (India time), so there is no poll to create.

## Run it on your computer

    npm install
    npm run dev

Open http://localhost:3000. Put `ADMIN_PASSWORD=anything` in a file called `.env.local` to use admin. Without a database, answers are kept in memory until you stop the server.

## Put it on Vercel

1. Push this folder to a GitHub repo and import it at vercel.com/new (or run `npx vercel`).
2. In the Vercel project, open **Storage**, add **Upstash Redis** and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
3. In **Settings > Environment Variables**, add `ADMIN_PASSWORD` with a password only you know.
4. **Redeploy** once so the app picks them up.
5. Open the site, tap **Admin** at the bottom, sign in and add everyone's names.
6. Post the link in your WhatsApp group and pin it.

To use the same database on your computer, run `npx vercel env pull .env.local`.

## Good to know

- Only the admin can add or remove people, answer for someone, close orders or start a new round.
- Everyone else sees only the tray. They tap the glass with their name and choose. That name then belongs to their device, so nobody else can use it.
- New phone or cleared browser? As admin, tap their glass and choose "Let them use a new device".
- Changing `ADMIN_PASSWORD` and redeploying signs every admin out.
- "Start making drinks" stops further changes. "Reopen orders" undoes it.
- "Start a new round" is for a second round on the same day.

## Where to change things

- Time zone and limits: `src/features/tea/lib/config.ts`
- Colours: top of `src/app/globals.css`
- Drink names and order: `src/features/tea/lib/format.ts`
- Rules (who can do what, when): `src/features/tea/services/tea-service.ts`
