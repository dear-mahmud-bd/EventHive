# EventHive API

Event & ticket booking backend with seat-count inventory and role-based access (attendee / organizer).

## 🔗 Links

- **Live API:** https://event-hive-six-gold.vercel.app/
- **GitHub:** https://github.com/dear-mahmud-bd/EventHive
- **Interview Video:** https://drive.google.com/drive/folders/1vl4nXGmsFmJo2VFdXcZ_LFZpc2b3dbVI?usp=sharing

## 🛠️ Tech Stack

Node.js · TypeScript (strict) · Express 5 · PostgreSQL (`pg`, raw SQL) · JWT · bcryptjs · Zod

## ✨ Features

- JWT authentication, role-based access (`attendee`, `organizer`)
- Event CRUD with ownership checks and ILIKE search
- Ticket booking with seat validation and automatic price calculation
- Booking cancellation with seat restoration
- Centralized error handling with a custom `AppError`
- Parameterized SQL queries and database-level constraints

## 🚀 Setup

1. Clone and install
   ```bash
   git clone https://github.com/dear-mahmud-bd/EventHive.git
   cd EventHive
   npm install
   ```
2. Create `.env` from `.env.example` and fill in the values
3. Run
   ```bash
   npm run dev
   ```

Tables are created automatically on server start.

## 🔐 Environment Variables

Create a `.env` file in the project root (you can copy `.env.example`) and fill in your own values:

```env
PORT=5000
DATABASE_URL=postgresql://your_neondb_username:your_neondb_@your_selected_host_info/dbname?sslmode=verify-full&channel_binding=require
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
```

## 📚 API Endpoints

Base URL: `/api/v1`. Protected routes accept `Authorization: Bearer <token>` or `Authorization: <token>`.

### 🔹 Health & Authentication

| # | Method | Endpoint | Access | Description |
|---|---|---|---|---|
| * | GET | `/` | Public | Health check. Confirms the API is running (this route is outside `/api/v1`) |
| 1 | POST | `/api/v1/auth/signup` | Public | Register a new user as `attendee` (default) or `organizer`. Returns the user without the password |
| 2 | POST | `/api/v1/auth/login` | Public | Log in with email and password. Returns a JWT token and basic user info |

### 🔹 Events

| # | Method | Endpoint | Access | Description |
|---|---|---|---|---|
| 3 | POST | `/api/v1/events` | Organizer | Create a new event. `organizer_id` is taken from the token and `available_seats` starts equal to `total_seats` |
| 4 | GET | `/api/v1/events?search=` | Public | List all events, newest first. Optional `search` matches title or description (case-insensitive) |
| 5 | GET | `/api/v1/events/:id` | Public | Get a single event along with its organizer details |
| 6 | PATCH | `/api/v1/events/:id` | Owner organizer | Update only the provided fields. Changing `total_seats` recalculates `available_seats` and is rejected if it is lower than the tickets already sold |
| 7 | DELETE | `/api/v1/events/:id` | Owner organizer | Delete an event. Blocked if the event has any confirmed bookings |

### 🔹 Bookings

| # | Method | Endpoint | Access | Description |
|---|---|---|---|---|
| 8 | POST | `/api/v1/bookings` | Attendee / Organizer | Book tickets for an event. Validates seat availability, calculates `total_price`, and rejects organizers booking their own event or events that have already passed |
| 9 | GET | `/api/v1/bookings` | Authenticated | List the logged-in user's own bookings with event details, newest first |
| 10 | PATCH | `/api/v1/bookings/:id/cancel` | Booking owner | Cancel your own booking and return the tickets to the event's available seats. Not allowed after the event has started |


