# StudioSpace — Server

StudioSpace Server is the backend API for the StudioSpace creative studio rental platform. It provides authentication, studio management, booking management, reviews, image uploads, and newsletter functionality.

## Features

- User registration and login with password rules (6+ chars, uppercase + lowercase)
- Google Sign-In via ID token verification (`POST /api/auth/google`)
- JWT authentication using HTTPOnly cookies (7-day expiry)
- Protected API routes with ownership checks on every mutation
- MongoDB Atlas database integration (Mongoose)
- Create, read, update, and delete studio listings with input validation
- Studio image gallery management (up to 10 URLs)
- Image upload endpoint (`POST /api/upload/image`) with imgbb-compatible flow and local storage fallback
- Booking management with status workflow (Pending → Confirmed / Completed / Cancelled)
- Prevention of overlapping confirmed bookings (Challenge 2)
- Studio reviews and ratings
- Newsletter subscriptions
- CORS locked to the client origin with credentials support

## Technologies Used

- Node.js, Express.js 5, TypeScript
- MongoDB Atlas + Mongoose
- JSON Web Tokens, bcryptjs
- Cookie Parser, CORS, dotenv

## Local Setup

```bash
cd server
npm install

# Create server/.env with:
#   MONGODB_URI=mongodb+srv://.../studiospace
#   JWT_SECRET=your-secret
#   GOOGLE_CLIENT_ID=your-google-oauth-client-id
#   CLIENT_URL=http://localhost:3000

npm run dev        # starts on http://localhost:5000
```

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Atlas connection string (must end with `/studiospace`) |
| `JWT_SECRET` | Secret used to sign auth cookies |
| `GOOGLE_CLIENT_ID` | OAuth client ID for Google Sign-In |
| `CLIENT_URL` | Allowed CORS origin (default `http://localhost:3000`) |
| `SERVER_PUBLIC_URL` | Optional public base URL for uploaded image links |
| `PORT` | Optional, defaults to `5000` |

## API Overview

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | — | Create account (optional `photoURL`) |
| POST | `/api/auth/login` | — | Email/password login |
| POST | `/api/auth/google` | — | Google Sign-In |
| GET | `/api/auth/me` | cookie | Current session |
| POST | `/api/auth/logout` | — | Clear cookie |
| GET | `/api/studios?limit=6` | — | List studios (optional limit) |
| GET | `/api/studios/mine` | cookie | Host's own listings |
| GET | `/api/studios/:id` | — | Studio details |
| POST | `/api/studios` | cookie | Create listing |
| PUT | `/api/studios/:id` | cookie | Update own listing |
| DELETE | `/api/studios/:id` | cookie | Delete own listing |
| GET | `/api/bookings/mine` | cookie | User's bookings |
| GET | `/api/bookings/host` | cookie | Bookings on host's studios |
| POST | `/api/bookings` | cookie | Create booking (overlap check) |
| PATCH | `/api/bookings/:id/status` | cookie | Host updates status |
| PATCH | `/api/bookings/:id/cancel` | cookie | Renter cancels pending |
| POST | `/api/upload/image` | cookie | Upload studio image |
| POST | `/api/newsletter/subscribe` | — | Newsletter signup |

## Scripts

```bash
npm run dev     # tsx watch
npm run build   # tsc → dist/
npm start       # node dist/index.js
```

One-off maintenance scripts live in `scripts/` (`inspect-db.ts`, `seed-studios.ts`, `migrate-users-to-named-db.ts`) and run with `npx tsx scripts/<name>.ts`.
