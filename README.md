# MultiMart - Multi-Vendor Marketplace

A production-ready, secure multi-vendor marketplace platform built with Next.js, Supabase, and TypeScript. Support for three user roles: Admin, Seller, and Buyer.

## Features

### Authentication & Security
- JWT authentication with Supabase Auth
- Two-Factor Authentication (2FA) via email
- bcrypt password hashing
- Role-based access control (RBAC)
- Rate limiting on API endpoints
- Row Level Security (RLS) in database
- Protected routes and middleware

### User Roles

#### Admin
- Manage all platform operations
- Create and manage marts
- Approve/reject seller applications
- Assign sellers to marts
- View all orders and analytics
- Manage users and products

#### Seller
- Apply to become a seller
- Manage products in assigned marts
- Upload product images
- Set pricing and inventory
- View and fulfill orders
- Access sales analytics

#### Buyer
- Browse marts and products
- Search and filter products
- Shopping cart management
- Secure checkout
- Order tracking
- Profile management

## Tech Stack

### Frontend
- **Next.js 13** - React framework with app router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Lucide React** - Icons

### Backend
- **Next.js API Routes** - Serverless API
- **Supabase** - PostgreSQL database
- **Supabase Auth** - Authentication service
- **JWT** - Token-based auth

### Security
- Row Level Security (RLS)
- Input validation
- Rate limiting
- CORS protection
- XSS protection
- Secure headers

## Database Schema

### Tables

1. **profiles** - User information extending auth.users
2. **seller_applications** - Seller registration requests
3. **marts** - Physical/virtual stores
4. **mart_sellers** - Seller-mart assignments
5. **categories** - Product categories
6. **products** - Product listings
7. **cart_items** - Shopping cart
8. **orders** - Customer orders
9. **order_items** - Order line items
10. **payments** - Payment records
11. **two_factor_auth** - 2FA codes

## API Endpoints

### Authentication
```
POST /api/auth/register - Register new user
POST /api/auth/login - Login (returns 2FA requirement)
POST /api/auth/verify-2fa - Verify 2FA code
```

### Seller Applications
```
POST /api/seller/apply - Submit seller application
PATCH /api/admin/seller-applications/[id] - Approve/reject application (Admin)
```

### Marts
```
GET /api/admin/marts - List all marts
POST /api/admin/marts - Create mart (Admin)
POST /api/admin/marts/assign-seller - Assign seller to mart (Admin)
```

### Products
```
GET /api/products - List products (with filters)
POST /api/products - Create product (Seller)
GET /api/products/[id] - Get product details
PATCH /api/products/[id] - Update product (Seller)
DELETE /api/products/[id] - Delete product (Seller)
```

### Cart
```
GET /api/cart - Get user's cart
POST /api/cart - Add item to cart
PATCH /api/cart - Update cart item quantity
DELETE /api/cart?item_id=[id] - Remove item from cart
```

### Orders
```
GET /api/orders - List orders (filtered by role)
POST /api/orders - Create order from cart
GET /api/orders/[id] - Get order details
PATCH /api/orders/[id]/status - Update order status
```

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- Supabase account
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd multimart
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure Environment Variables**

Create `.env.local` file:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here

# Stripe Configuration (Optional)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# Email Configuration (Optional for 2FA emails)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_email_password
EMAIL_FROM=noreply@marketplace.com

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

4. **Set up Supabase Database**

The database migration has already been applied. First user to register will automatically become admin.

5. **Run Development Server**
```bash
npm run dev
```

Visit http://localhost:3000

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
multimart/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── admin/        # Admin endpoints
│   │   ├── seller/       # Seller endpoints
│   │   ├── products/     # Product endpoints
│   │   ├── cart/         # Cart endpoints
│   │   └── orders/       # Order endpoints
│   ├── login/            # Login page
│   ├── register/         # Registration page
│   ├── admin/            # Admin dashboard
│   ├── seller/           # Seller dashboard
│   ├── marts/            # Mart pages
│   ├── products/         # Product pages
│   ├── cart/             # Cart page
│   └── orders/           # Orders page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── Navbar.tsx        # Navigation bar
│   └── ProductCard.tsx   # Product card component
├── contexts/              # React contexts
│   └── AuthContext.tsx   # Authentication context
├── lib/                   # Utility libraries
│   ├── supabase.ts       # Supabase client
│   ├── auth.ts           # Auth utilities
│   ├── middleware.ts     # API middleware
│   └── database.types.ts # TypeScript types
└── public/               # Static assets
```

## Workflow

### User Registration & Login
1. User registers with email, password, and full name
2. Account created as "buyer" role
3. User logs in
4. 2FA code sent (check console in development)
5. User verifies 2FA code
6. JWT token issued
7. User redirected based on role

### Seller Application
1. Buyer applies to become seller
2. Provides business information
3. Admin reviews application
4. Admin approves/rejects
5. If approved, user role changes to "seller"
6. Seller can now be assigned to marts

### Creating Marts & Assigning Sellers
1. Admin creates mart
2. Admin assigns approved sellers to mart
3. Sellers can now add products to their assigned marts

### Product Management
1. Seller creates product
2. Sets name, description, price, stock
3. Uploads images
4. Product becomes available for buyers

### Shopping & Checkout
1. Buyer browses products
2. Adds items to cart
3. Proceeds to checkout
4. Enters shipping address
5. Completes payment
6. Order created
7. Stock updated
8. Seller receives order notification

## Security Best Practices

### Database Level
- Row Level Security (RLS) enabled on all tables
- Policies enforce role-based access
- Foreign key constraints
- Input validation in database

### API Level
- JWT token verification
- Role-based middleware
- Rate limiting
- Input validation
- Error handling

### Frontend Level
- Protected routes
- Token stored securely
- XSS protection
- CSRF protection

## Deployment

### Vercel (Recommended for Next.js)

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Deploy to Vercel**
- Connect GitHub repository
- Add environment variables
- Deploy

### Docker

Build image:
```bash
docker build -t multimart .
```

Run container:
```bash
docker run -p 3000:3000 --env-file .env.local multimart
```

### AWS / DigitalOcean

1. Set up Ubuntu server
2. Install Node.js and npm
3. Clone repository
4. Install dependencies
5. Build project
6. Use PM2 for process management
7. Configure Nginx as reverse proxy

## API Response Examples

### Successful Login
```json
{
  "message": "2FA code sent",
  "userId": "uuid",
  "require2FA": true
}
```

### Successful 2FA Verification
```json
{
  "message": "Login successful",
  "token": "jwt_token",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "buyer"
  }
}
```

### Product List
```json
{
  "products": [
    {
      "id": "uuid",
      "name": "Product Name",
      "description": "Product description",
      "price": 29.99,
      "stock_quantity": 100,
      "images": ["url1", "url2"],
      "marts": { "name": "Mart Name" }
    }
  ]
}
```

### Error Response
```json
{
  "error": "Error message"
}
```

## Testing

### First Admin User
1. Register first account
2. User automatically becomes admin
3. Login with 2FA

### Testing Seller Application
1. Register as new user (will be buyer)
2. Login
3. Submit seller application
4. Login as admin
5. Approve seller application
6. Seller can now access seller dashboard

### Testing Product Creation
1. Admin creates mart
2. Admin assigns seller to mart
3. Seller creates product in assigned mart
4. Product appears on homepage and product pages

## Troubleshooting

### 2FA Code Not Received
In development, 2FA codes are logged to console. Check server console for the code.

### Database Connection Issues
Verify Supabase credentials in .env.local file.

### Build Errors
```bash
rm -rf .next
npm install
npm run build
```

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Submit pull request

## License

MIT License

## Support

For issues and questions, please create an issue on GitHub.

---

Built with Next.js, Supabase, and TypeScript.
