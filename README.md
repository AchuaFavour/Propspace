# PropSpace

Full-stack property listing app — list, browse, and manage rental/sale properties.

**Stack:** React 18 + React Router v6 (frontend) · Node/Express + MongoDB (backend) · JWT auth

## Project layout

```
propspace/
├── backend/
│   ├── server.js
│   ├── config/db.js
│   ├── models/        User.js, Property.js
│   ├── controllers/   authController, userController, propertyController
│   ├── middleware/    authMiddleware (JWT verify)
│   ├── routes/        authRoutes, userRoutes, propertyRoutes
│   └── .env.example
└── frontend/
    └── src/
        ├── App.jsx
        ├── context/AuthContext.jsx
        ├── hooks/useProperties.js
        ├── utils/api.js          (axios + JWT interceptor)
        ├── components/
        │   ├── common/           Navbar, ProtectedRoute
        │   └── properties/       PropertyCard, FilterBar
        ├── pages/                Home, Login, Register, PropertyDetail,
        │                         Dashboard, CreateEditProperty, Profile
        └── styles/global.css
```

## Setup

**1. Backend**
```bash
cd backend
cp .env.example .env       # then edit MONGO_URI / JWT_SECRET if needed
npm install
npm run dev                 # http://localhost:5000
```
Needs a running MongoDB instance (local `mongod` or a MongoDB Atlas URI in `.env`).

**2. Frontend**
```bash
cd frontend
npm install
npm start                   # http://localhost:3000, proxies /api to :5000
```

Or from the repo root: `npm run install:all`, then run `npm run dev:backend` and `npm run dev:frontend` in separate terminals.

## API reference

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create account, returns JWT |
| POST | `/api/auth/login` | – | Login, returns JWT |
| GET | `/api/users/me` | ✓ | Get own profile |
| PUT | `/api/users/me` | ✓ | Update name/phone/avatar |
| PUT | `/api/users/me/password` | ✓ | Change password (verifies old) |
| GET | `/api/properties` | – | Public feed, filters: `city, minPrice, maxPrice, type, listingType, page, limit` |
| GET | `/api/properties/:id` | – | Single property |
| GET | `/api/properties/user/my` | ✓ | Current user's own listings |
| POST | `/api/properties` | ✓ | Create listing |
| PUT | `/api/properties/:id` | ✓ author | Update listing |
| DELETE | `/api/properties/:id` | ✓ author | Delete listing |

Non-authors get `403` on PUT/DELETE; missing/expired tokens get `401`; bad payloads get `400`; missing records get `404`.

## Notable implementation details

- **Auth:** bcrypt salt rounds 12, JWT in `Authorization: Bearer <token>`, 7-day expiry (configurable).
- **Ownership checks** happen server-side in the controller before any mutation — the client's claimed identity is never trusted.
- **Frontend interceptor** (`utils/api.js`) attaches the token to every request and force-logs-out on a 401 response.
- **Route guards** (`ProtectedRoute.jsx`) redirect unauthenticated users to `/login`, preserving the original destination.
- **Async UX states** are handled explicitly in every data-fetching page: spinner while loading, inline error alert on failure, and a friendly empty-state illustration when a query returns nothing.
- **Cleanup:** `useProperty`/`useMyProperties` hooks cancel in-flight requests on unmount to avoid setting state on an unmounted component.

## Notes for taking this further

- Image URLs are stored as strings (no file upload/storage layer) — wire up S3/Cloudinary if you need real uploads.
- No rate limiting or email verification yet; add `express-rate-limit` and a verification flow before production use.
- The `MONGO_URI` in `.env.example` points at localhost — swap in an Atlas connection string for cloud deployment.
