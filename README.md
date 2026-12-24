# FarmCart Client

The website of FarmCart, an online store where customers buy farm produce directly from farmers.
Built with Next.js. The API is a separate project: `farmcart-server`.

## Live links

- Website: https://farmcart-client.vercel.app
- API: https://farmcart-server.onrender.com (sleeps when idle, so the first answer can take up to a minute)
- Server repository: https://github.com/joynto7/farmcart-server

## What people can do

| Role | Pages |
| --- | --- |
| Visitor | Home, shop with search and filters, product pages, farms on a map, cart |
| Customer | Checkout and payment, orders, order details, profile, settings, AI shopping chat |
| Farmer | Overview, own products with photo upload, orders (approve, decline, complete), farm location, AI farm chat |
| Admin | Overview, users (change role, block), payments and refunds due |

Test logins: `customer@farmcart.test`, `farmer@farmcart.test`, `farmer2@farmcart.test`, `admin@farmcart.test`.
On your own computer the password is the `SEED_PASSWORD` you choose in the server's `.env`.
Password on the live site: sent with the submission.

## Run it on your computer

You need Node.js 22.18 or newer, and the API running on http://localhost:4000.
Start `farmcart-server` first; its README shows how.

```bash
npm install
cp .env.example .env.local
npm run dev                  # http://localhost:3000
```

| Setting | Meaning |
| --- | --- |
| `API_URL` | Address of the API. Default: `http://localhost:4000` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Turns on Google login. Use the same ID as the server. May stay empty |

Other commands:

```bash
npm test                     # tests of the rules in src/lib and of the security headers
npm run lint                 # Biome: code style and common mistakes
npm run build && npm start   # the production version
```

## Tech stack

| Tool | Used for |
| --- | --- |
| Next.js 16, React 19, TypeScript | Pages and routing |
| Tailwind CSS 4, Radix UI | Design, and dialogs and menus that work with a keyboard |
| TanStack Query | Data from the API in the browser, with loading and error states |
| React Hook Form and Zod | Forms and their rules |
| Zustand | The cart |
| Leaflet and OpenStreetMap | The farm map |
| Recharts | The sales and spending charts |

## Folder structure

```
src/app/                 one folder for each page
src/app/dashboard/       pages for customer, farmer and admin
src/components/ui/       basic parts: button, dialog, input
src/components/site/     parts for the whole site: login and sign up layout, form fields
src/components/shop/     the frame of every page: side menu, top bar, banner, footer
src/lib/look.ts          the shared styles: buttons, fields, cards and links
src/components/dashboard/ shared dashboard parts: tables, order cards, status badges
src/components/ai/       the AI chats
src/lib/                 rules without any design: cart, delivery, orders, distance, API calls
tests/                   tests for src/lib and next.config.ts
```

## Main decisions

**The browser only talks to this site.** `next.config.ts` forwards `/api/*` to the API. The login
cookie is then first-party, and JavaScript cannot read it (`httpOnly`).

**The cart lives in the browser** (`src/lib/cart.ts`), so visitors can fill it before they log in.
When the cart opens, it asks the API for today's price and stock, and says what changed:
"Only 2 left. We changed your quantity from 6 to 2." One order has products of one farmer,
because one farmer packs and delivers it. The server checks price and stock again.

**The address bar is not proof of a payment.** The customer comes back with `?payment=success`,
but the message shows only when the API says the order is really paid.

**Login returns you to your page.** Login links carry `?next=/the/page` (`src/lib/after-login.ts`).
Only pages of this site are accepted, so a link cannot send people to a fake site after login.

**Password forms empty themselves.** Next.js hides a page you leave instead of removing it, so a form
would keep the password. `src/components/site/empty-on-leave.tsx` clears it.

**Tables become cards on a small screen** (`src/components/dashboard/order-list.tsx`),
so "Approve" and "Pay now" are always visible.

**The farm pages keep your location in the browser.** The API sends all farms, and the browser sorts
them by distance. Only an area name that you type is sent to OpenStreetMap to find it.
In the AI chat you can choose to share your location; the API then uses it to measure the distance.

**The AI suggests, people decide.** It can propose a basket or a new stock number,
but nothing happens until the user presses the button.

**Security headers** are in `next.config.ts`. The content policy lists what a page may load:
this site, photos over HTTPS, the area search, and Google only when Google login is on.
If you add a service from another address, add it there too, or the browser blocks it.

## Deploy on Vercel

1. Deploy the server first.
2. Import this repository in Vercel and set `API_URL` to the server's address
   (and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` if you use Google login).
3. On the server, set `CLIENT_URL` to the address of this website.

`next.config.ts` reads both settings during the build, so build again after you change them.

## Known limits

- No password reset yet, and no emails or notifications when an order changes.
- The customer stories on the home page are samples, and are labelled as samples.
