This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Managed business profiles

Apply `db/migrations/003_directory_profiles.sql` to the database configured in
`DATABASE_URL`. For example, with the production database URL set in your
environment:

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/migrations/003_directory_profiles.sql
```

Apply the migration before deploying the new app. It creates one table in a
transaction without changing existing listings or onboarding records. The
previous app version can run with this table present. For an application
rollback, redeploy the previous version and leave the table in place to retain
saved profiles. Do not drop the table as part of a rollback.

Open **Directory profiles** from the admin onboarding page. Innovative Modern
Designs has a private starter draft with complimentary Featured Business
placement and display order 0. Enter verified business copy, specialties, and
public contact details in the private editor. Add an approved kitchen cover
and any approved gallery photos or logo, and set the official estimate link. Preview the draft, then select **Publish in the
directory** and save when it is ready. Clear that option and save to return an
existing profile to draft. The complimentary override controls directory
placement independently of Stripe.
