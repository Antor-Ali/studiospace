# StudioSpace — Server

StudioSpace Server is the backend API for the StudioSpace creative studio rental platform. It provides authentication, studio management, booking management, reviews, and newsletter functionality.

## Features

- User registration and login
- JWT authentication using HTTPOnly cookies
- Protected API routes
- MongoDB Atlas database integration
- Create, read, update, and delete studio listings
- Studio image gallery management
- Studio booking management
- Host booking management
- Booking status updates
- Prevention of overlapping confirmed bookings
- Studio reviews and ratings
- Newsletter subscriptions
- Input validation and error handling
- Authorization and ownership checks

## Technologies Used

- Node.js
- Express.js
- TypeScript
- MongoDB Atlas
- Mongoose
- JSON Web Tokens
- bcryptjs
- Cookie Parser
- CORS

## Project Structure

```text
server/
├── src/
│   ├── config/
│   │   └── db.ts
│   ├── controllers/
│   │   └── authController.ts
│   ├── middleware/
│   │   └── authMiddleware.ts
│   ├── models/
│   │   ├── Booking.ts
│   │   ├── Newsletter.ts
│   │   ├── Review.ts
│   │   ├── Studio.ts
│   │   └── User.ts
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── bookingRoutes.ts
│   │   ├── newsletterRoutes.ts
│   │   ├── reviewRoutes.ts
│   │   └── studioRoutes.ts
│   └── index.ts
├── .env
├── package.json
└── tsconfig.json
```

## Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the server folder

```bash
cd StudioSpace/server
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the server folder.

```env
PORT=5000
MONGODB_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
JWT_SECRET=YOUR_STRONG_SECRET_KEY
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

Replace the placeholder values with your actual configuration.

Never publish your `.env` file or expose database credentials and JWT secrets.

## Running the Server

Start the development server:

```bash
npm run dev
```

The API runs at:

http://localhost:5000

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/google` | Google authentication |

### Studios

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/studios` | Get all studios |
| GET | `/api/studios/:id` | Get studio details |
| POST | `/api/studios` | Create studio |
| PUT | `/api/studios/:id` | Update studio |
| DELETE | `/api/studios/:id` | Delete studio |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings/mine` | Get customer bookings |
| GET | `/api/bookings/host` | Get host bookings |
| PATCH | `/api/bookings/:id/status` | Update booking status |
| PATCH | `/api/bookings/:id/cancel` | Cancel booking |

### Reviews

Review routes are available under:

`/api/reviews`

### Newsletter

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/newsletter/subscribe` | Subscribe to newsletter |

## Production Build

Compile TypeScript:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## Database

StudioSpace uses MongoDB Atlas for cloud database storage.

Configure your MongoDB Atlas connection string through the `MONGODB_URI` environment variable.

## Security

- Passwords are hashed using bcryptjs.
- Authentication uses JWT tokens.
- Authentication cookies are HTTPOnly.
- Protected routes verify user authentication.
- Studio owners are checked before modifying their listings or booking statuses.
- Booking confirmation checks for overlapping confirmed reservations.

## Deployment

- Backend hosting: Add your deployed backend URL here.
- Database: MongoDB Atlas.
- Frontend: Next.js client application.

## Author

StudioSpace Project
