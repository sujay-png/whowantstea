# Office apps

Small apps for the office, on one link.

- **Chai time** (`/tea`): everyone taps their glass and chooses milk tea, lime tea, black tea, coffee or nothing. It clears itself every midnight (India time).
- **Trip split** (`/split`): add what each person paid on a trip, shared by everyone or only some people. At the end it shows who pays whom.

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

## Chai time

- Only the admin can add or remove people, answer for someone, close orders or start a new round.
- Everyone else sees only the tray. They tap the glass with their name and choose. That name then belongs to their device, so nobody else can use it.
- New phone or cleared browser? As admin, tap their glass and choose "Let them use a new device".
- Changing `ADMIN_PASSWORD` and redeploying signs every admin out.
- "Start making drinks" stops further changes. "Reopen orders" undoes it.
- "Start a new round" is for a second round on the same day.

## Trip split

- Only the admin can start trips, add people and add or change expenses. Everyone else can look.
- Anyone with the site link can see the trips, so don't put private costs in them.
- For one bill with different parts (food, drinks), add each part as its own expense.
- People who pay a different amount can have it typed in. The others share what is left.
- "Add an advance or money given" is for money handed over outside of expenses.
- **Summary** has everything on one page. Send it on WhatsApp, save it as a PDF, or open it in Excel.
- Shares are exact to the paisa. The final "who pays whom" amounts are to the nearest rupee.

## Where to change things

- List of apps: `src/features/home/components/app-list.tsx`
- Expense types, and the words that choose them: `src/features/split/lib/categories.ts`
- Trip maths: `src/features/split/lib/money.ts`
- Time zone and limits: `src/features/tea/lib/config.ts`
- Colours: top of `src/app/globals.css`
- Drink names and order: `src/features/tea/lib/format.ts`
- Rules (who can do what, when): `src/features/tea/services/tea-service.ts`
