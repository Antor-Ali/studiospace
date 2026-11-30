# StudioSpace — Client

StudioSpace is the frontend of a peer-to-peer marketplace where creators, filmmakers, photographers, podcasters, and musicians discover, inspect, and book creative production studios — from photo cyc walls and film stages to podcast lounges, music suites, and art workshops.

**Live site:** _[add your deployed URL here — e.g. https://studiospace.vercel.app]_

## Features

- **Hero slider with 3+ animated slides** (Swiper.js) linking to Explore Studios and Host Your Space
- **Dynamic featured studios** fetched from MongoDB with a server-side `.limit(6)` query, plus category cards that deep-link into `/studios?category=...` pre-selected filters
- **Full booking flow**: browse → filter/search/sort → studio details with gallery, amenities, host info, and reviews → booking modal with double-booking protection → manage/cancel reservations in My Bookings
- **Complete host CRUD**: Add Studio (with drag-and-drop image upload), My Listings, Edit (`/studios/edit/[id]`), and Delete with a custom confirmation modal
- **Auth**: email/password registration with live password-rule validation (6+ chars, upper + lower case), Google Sign-In, JWT stored in HTTPOnly cookies so logged-in users stay logged in when reloading any private route
- **Optional extras**: heart-icon wishlist saved to MongoDB, and a downloadable PDF booking invoice for confirmed/completed reservations
- **Modern UX everywhere**: Sonner toasts for every success/error, branded skeleton loaders during fetches, custom 404 page, friendly empty states with CTAs, light/dark theme toggle, and fully responsive layouts (no `alert()` or Lorem ipsum anywhere)

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS, custom design system, lucide-react icons, Swiper
- **State/data:** React Context (auth, theme), fetch API
- **Notifications:** Sonner toasts + custom modal dialogs

## Local Setup

```bash
# 1. Clone and install
git clone https://github.com/Antor-Ali/studiospace.git
cd studiospace/client
npm install

# 2. Configure environment
#    Create client/.env.local:
#    NEXT_PUBLIC_API_URL=http://localhost:5000/api
#    NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-oauth-client-id

# 3. Start the backend first (in a second terminal)
cd ../server && npm install && npm run dev   # http://localhost:5000

# 4. Start the frontend
npm run dev                                   # http://localhost:3000
```

## Examiner Test Credentials

| Role  | Email                       | Password     |
| ----- | --------------------------- | ------------ |
| Host  | `examiner@studiospace.com`  | `Examiner123`  |
| Host  | `mohammodantoralijuly@gmail.com` | account created during development (use Register/Login if unknown) |

> The seeded demo listings (6 studios) are owned by `examiner@studiospace.com`, so logging in with that account shows data under **My Studio Listings** and **Dashboard** immediately.

## Repository

- Client code: this repository
- Server code: `../server` (Express + MongoDB + TypeScript)
