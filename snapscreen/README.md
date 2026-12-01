This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Dependency and application checks

Use the Node/npm versions declared in `package.json`, then run:

```bash
npm ci
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Alternatively, use an existing Google Chrome installation with
`PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`.
The browser suite starts the production standalone server with the same static
asset layout as the Dockerfile. It covers routing, hydration, theme switching,
FAQs, process tabs, auth-form state, and the existing new-scan dialog. Firebase
Auth is replaced with a local test fixture for successful and rejected sign-in.
The suite does not contact accounts or verify external service configuration.

The browser loads the versioned Firebase App and Auth modules from
[Firebase's official CDN](https://firebase.google.com/docs/web/alt-setup#from_the_cdn).
Set the API key, auth domain, project ID, and app ID for your Firebase project.
The dependency check keeps the unused Firestore SDK and its gRPC dependencies out
of the frontend. Firebase Analytics initialization has been removed.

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
