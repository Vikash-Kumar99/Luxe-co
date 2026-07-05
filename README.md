# Luxe & Co — Premium eCommerce Platform

A full-stack, production-ready eCommerce demo for **Luxe & Co**, a premium lifestyle brand. Built with modern tooling, scalable architecture, and a polished UI that avoids generic template aesthetics.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15+, TypeScript, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB (Mongoose) |
| Auth | JWT (Bearer + HTTP-only cookies) |
| Images | Cloudinary |
| Forms | React Hook Form + Zod |
| State | Zustand |

## Features

### Storefront
- Home page with hero, categories, featured products
- Product listing with search, filters, sorting, pagination
- Product detail with image gallery, reviews, wishlist
- Shopping cart with coupon support
- Demo checkout (card, PayPal, COD) with shipping rates
- Responsive design with smooth animations

### User
- Registration & login (JWT)
- User dashboard (orders, wishlist, settings)
- Order tracking with status & payment details
- Wishlist management
- Profile & password management

### Admin
- Dashboard with revenue & order stats
- Product management (CRUD)
- Order management (status updates)
- Customer management
- Coupon management

### API
- RESTful API with consistent response format
- Role-based authorization (customer / admin)
- Error handling middleware
- MongoDB text search indexing
- Cloudinary image upload support

## Project Structure

```
├── backend/
│   └── src/
│       ├── config/       # DB, Cloudinary
│       ├── controllers/  # Route handlers
│       ├── middleware/   # Auth, upload
│       ├── models/       # Mongoose schemas
│       ├── routes/       # API routes
│       ├── seed/         # Database seeder
│       └── utils/        # Helpers
├── frontend/
│   └── src/
│       ├── app/          # Next.js App Router pages
│       ├── components/   # UI, layout, product components
│       ├── lib/          # API client, utilities
│       ├── store/        # Zustand stores
│       └── types/        # TypeScript interfaces
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # Configure your environment variables
npm run seed           # Seed database with sample data
npm run dev            # Start API on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev            # Start app on http://localhost:3000
```

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@luxeco.com | admin123 |
| Customer | sarah@example.com | demo123 |

### Demo Coupons
- `WELCOME15` — 15% off (min $50)
- `LUXE25` — $25 off (min $200)
- `FREESHIP` — 20% off (min $100)

## Environment Variables

### Backend (`backend/.env`)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/luxe-co
JWT_SECRET=your-secret-key
CLIENT_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### Frontend (`frontend/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/products` | List products (filters, search) |
| GET | `/api/products/:slug` | Product detail |
| GET/POST | `/api/cart` | Cart operations |
| POST | `/api/orders` | Place order |
| GET | `/api/orders/my` | User orders |
| POST | `/api/reviews` | Submit review |
| POST | `/api/reviews/wishlist` | Toggle wishlist |

Full admin endpoints available under `/api/products`, `/api/orders`, `/api/auth/users`, `/api/coupons` (admin role required).

## Production Notes

- Replace JWT secret and configure Cloudinary for image uploads
- Use MongoDB Atlas for hosted database
- Set `NODE_ENV=production` and configure CORS `CLIENT_URL`
- Payments and shipping are demo implementations — integrate Stripe/Shippo for production
- Add rate limiting, helmet, and input sanitization before going live

## License

ISC — Demo project for portfolio and development purposes.
