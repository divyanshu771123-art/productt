# MultiMart API Documentation

Complete API reference for the MultiMart multi-vendor marketplace platform.

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Register
```
POST /api/auth/register
```
Create a new user account. First user becomes admin automatically.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "John Doe"
}
```

**Response (201):**
```json
{
  "message": "Registration successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "buyer"
  }
}
```

### Login
```
POST /api/auth/login
```
Authenticate and receive 2FA code.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "2FA code sent",
  "userId": "uuid",
  "require2FA": true
}
```

### Verify 2FA
```
POST /api/auth/verify-2fa
```
Verify 2FA code and receive JWT token.

**Request Body:**
```json
{
  "userId": "uuid",
  "code": "123456"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "token": "jwt_token",
  "user": {
    "id": "uuid",
    "full_name": "John Doe",
    "role": "buyer",
    "avatar_url": null
  }
}
```

### Get Current User
```
GET /api/auth/me
```
Get authenticated user information.

**Headers:** Authorization: Bearer token

**Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "full_name": "John Doe",
    "role": "buyer",
    "phone": null,
    "avatar_url": null
  }
}
```

## Seller Applications

### Apply as Seller
```
POST /api/seller/apply
```
Submit application to become a seller (buyers only).

**Headers:** Authorization: Bearer token

**Request Body:**
```json
{
  "business_name": "My Store",
  "business_description": "We sell quality products",
  "business_address": "123 Main St, City, State",
  "tax_id": "123456789"
}
```

**Response (201):**
```json
{
  "message": "Application submitted successfully",
  "application": {
    "id": "uuid",
    "status": "pending"
  }
}
```

### Get My Application
```
GET /api/seller/apply
```
Get current user's seller application.

**Headers:** Authorization: Bearer token

**Response (200):**
```json
{
  "application": {
    "id": "uuid",
    "business_name": "My Store",
    "status": "pending"
  }
}
```

### List Applications (Admin)
```
GET /api/admin/seller-applications?status=pending
```
List seller applications (admin only).

**Headers:** Authorization: Bearer token

**Query Parameters:**
- `status`: pending | approved | rejected (optional)

**Response (200):**
```json
{
  "applications": [
    {
      "id": "uuid",
      "business_name": "My Store",
      "status": "pending",
      "profiles": {
        "full_name": "John Doe"
      }
    }
  ]
}
```

### Approve/Reject Application (Admin)
```
PATCH /api/admin/seller-applications/:id
```
Approve or reject a seller application (admin only).

**Headers:** Authorization: Bearer token

**Request Body:**
```json
{
  "status": "approved",
  "rejection_reason": "Optional reason if rejected"
}
```

**Response (200):**
```json
{
  "message": "Application approved successfully"
}
```

## Marts

### List Public Marts
```
GET /api/marts
```
Get all active marts (no authentication required).

**Response (200):**
```json
{
  "marts": [
    {
      "id": "uuid",
      "name": "Electronics Mart",
      "description": "Best electronics in town",
      "logo_url": null,
      "is_active": true
    }
  ]
}
```

### List All Marts (Admin)
```
GET /api/admin/marts
```
Get all marts including inactive ones (admin only).

**Headers:** Authorization: Bearer token

**Response (200):**
```json
{
  "marts": [
    {
      "id": "uuid",
      "name": "Electronics Mart",
      "mart_sellers": [
        {
          "seller_id": "uuid",
          "profiles": {
            "full_name": "Seller Name"
          }
        }
      ]
    }
  ]
}
```

### Create Mart (Admin)
```
POST /api/admin/marts
```
Create a new mart (admin only).

**Headers:** Authorization: Bearer token

**Request Body:**
```json
{
  "name": "New Mart",
  "description": "Mart description",
  "logo_url": "https://example.com/logo.png",
  "address": "123 Main St"
}
```

**Response (201):**
```json
{
  "message": "Mart created successfully",
  "mart": {
    "id": "uuid",
    "name": "New Mart"
  }
}
```

### Assign Seller to Mart (Admin)
```
POST /api/admin/marts/assign-seller
```
Assign an approved seller to a mart (admin only).

**Headers:** Authorization: Bearer token

**Request Body:**
```json
{
  "mart_id": "uuid",
  "seller_id": "uuid"
}
```

**Response (201):**
```json
{
  "message": "Seller assigned successfully",
  "assignment": {
    "id": "uuid"
  }
}
```

## Products

### List Products
```
GET /api/products?mart_id=uuid&search=keyword
```
Get all active products with optional filters.

**Query Parameters:**
- `mart_id`: Filter by mart (optional)
- `category_id`: Filter by category (optional)
- `seller_id`: Filter by seller (optional)
- `search`: Search in name and description (optional)

**Response (200):**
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
      "marts": {
        "name": "Mart Name"
      }
    }
  ]
}
```

### Get Product Details
```
GET /api/products/:id
```
Get detailed information about a product.

**Response (200):**
```json
{
  "product": {
    "id": "uuid",
    "name": "Product Name",
    "description": "Detailed description",
    "price": 29.99,
    "stock_quantity": 100,
    "images": [],
    "marts": {
      "name": "Mart Name"
    },
    "categories": {
      "name": "Category Name"
    }
  }
}
```

### Create Product (Seller)
```
POST /api/products
```
Create a new product (sellers only).

**Headers:** Authorization: Bearer token

**Request Body:**
```json
{
  "mart_id": "uuid",
  "category_id": "uuid",
  "name": "Product Name",
  "description": "Product description",
  "price": 29.99,
  "stock_quantity": 100,
  "images": ["url1", "url2"]
}
```

**Response (201):**
```json
{
  "message": "Product created successfully",
  "product": {
    "id": "uuid",
    "name": "Product Name"
  }
}
```

### Update Product (Seller/Admin)
```
PATCH /api/products/:id
```
Update product details.

**Headers:** Authorization: Bearer token

**Request Body (partial):**
```json
{
  "price": 24.99,
  "stock_quantity": 150
}
```

**Response (200):**
```json
{
  "message": "Product updated successfully",
  "product": {
    "id": "uuid"
  }
}
```

### Delete Product (Seller/Admin)
```
DELETE /api/products/:id
```
Delete a product.

**Headers:** Authorization: Bearer token

**Response (200):**
```json
{
  "message": "Product deleted successfully"
}
```

## Cart

### Get Cart
```
GET /api/cart
```
Get current user's cart items.

**Headers:** Authorization: Bearer token

**Response (200):**
```json
{
  "cartItems": [
    {
      "id": "uuid",
      "quantity": 2,
      "products": {
        "id": "uuid",
        "name": "Product Name",
        "price": 29.99,
        "images": []
      }
    }
  ]
}
```

### Add to Cart
```
POST /api/cart
```
Add item to cart or update quantity if exists.

**Headers:** Authorization: Bearer token

**Request Body:**
```json
{
  "product_id": "uuid",
  "quantity": 1
}
```

**Response (201):**
```json
{
  "message": "Added to cart successfully",
  "cartItem": {
    "id": "uuid"
  }
}
```

### Update Cart Item
```
PATCH /api/cart
```
Update cart item quantity.

**Headers:** Authorization: Bearer token

**Request Body:**
```json
{
  "item_id": "uuid",
  "quantity": 3
}
```

**Response (200):**
```json
{
  "message": "Cart updated successfully"
}
```

### Remove from Cart
```
DELETE /api/cart?item_id=uuid
```
Remove item from cart.

**Headers:** Authorization: Bearer token

**Query Parameters:**
- `item_id`: Cart item ID (required)

**Response (200):**
```json
{
  "message": "Item removed from cart successfully"
}
```

## Orders

### List Orders
```
GET /api/orders
```
Get user's orders (filtered by role).

**Headers:** Authorization: Bearer token

**Response (200):**
```json
{
  "orders": [
    {
      "id": "uuid",
      "total_amount": 59.98,
      "status": "pending",
      "shipping_address": "123 Main St",
      "order_items": [
        {
          "product_id": "uuid",
          "quantity": 2,
          "price": 29.99
        }
      ]
    }
  ]
}
```

### Create Order
```
POST /api/orders
```
Create order from cart items.

**Headers:** Authorization: Bearer token

**Request Body:**
```json
{
  "shipping_address": "123 Main St",
  "shipping_city": "New York",
  "shipping_state": "NY",
  "shipping_zip": "10001",
  "shipping_country": "USA"
}
```

**Response (201):**
```json
{
  "message": "Order created successfully",
  "order": {
    "id": "uuid",
    "total_amount": 59.98
  }
}
```

### Get Order Details
```
GET /api/orders/:id
```
Get detailed order information.

**Headers:** Authorization: Bearer token

**Response (200):**
```json
{
  "order": {
    "id": "uuid",
    "total_amount": 59.98,
    "status": "pending",
    "order_items": []
  }
}
```

### Update Order Status (Admin)
```
PATCH /api/orders/:id
```
Update order status (admin only).

**Headers:** Authorization: Bearer token

**Request Body:**
```json
{
  "status": "shipped"
}
```

**Response (200):**
```json
{
  "message": "Order status updated successfully"
}
```

## Error Responses

All endpoints may return these error responses:

**400 Bad Request:**
```json
{
  "error": "Validation failed",
  "details": ["Field is required"]
}
```

**401 Unauthorized:**
```json
{
  "error": "Invalid token"
}
```

**403 Forbidden:**
```json
{
  "error": "Insufficient permissions"
}
```

**404 Not Found:**
```json
{
  "error": "Resource not found"
}
```

**429 Too Many Requests:**
```json
{
  "error": "Too many requests. Please try again later."
}
```

**500 Internal Server Error:**
```json
{
  "error": "Internal server error"
}
```

## Rate Limiting

The following endpoints have rate limiting:
- `/api/auth/register`: 3 requests per 5 minutes
- `/api/auth/login`: 5 requests per 5 minutes
- `/api/auth/verify-2fa`: 5 requests per 5 minutes

Rate limits are per IP address.
