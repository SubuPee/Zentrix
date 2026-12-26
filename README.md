# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Storefront preview

The storefront includes product search and filters, brand pages, product comparison,
saved items, cart, a four-step checkout, order confirmation, order tracking, and
support and policy pages.

Products, prices, orders, reviews and support tickets come from the API in
`../../bloom-backend` as store `zentrix`; start it first, and run
`npm run stores:setup` there once. The site runs on http://localhost:8080 and
passes `/api/store/*` on to the API (`BLOOM_API_URL`, default
`http://localhost:4000`). The browser keeps only the cart, saved items and the
numbers of orders placed in it. If the API can't be reached, the site shows an
error page.

The homepage, About page, footer and menu links are edited in the admin under
Storefront › Homepage and Navigation (`src/lib/content.tsx` here, starting content in
`bloom-backend/src/content/zentrix.ts`).

Payments are simulated: no payment details are asked for and nothing is charged.
Use the coupon code `ZEN10` to try a discount.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Demo mode

On Vercel, while `BLOOM_API_URL` isn't set, the site runs as a demo: `src/lib/demo.ts` answers from `src/lib/demo-data.json`.
Browsing, the bag, coupons and delivery prices work; orders, accounts and messages don't. Set `BLOOM_API_URL` in the
Vercel project and redeploy to use the real backend.
