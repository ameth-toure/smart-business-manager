# Smart Business Manager (API)

Backend RESTful Node.js/Express with MySQL. Modules: Auth, Users, Products, Orders. JWT-secured, rate-limited, with validation.

## Prerequisites
- Node.js 18+
- MySQL 8+

## Environment variables (.env)
Create a `.env` file at project root:

```
PORT=5000
NODE_ENV=development
CORS_ORIGIN=*

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=smart_business

JWT_SECRET=super_secret_change_me
JWT_EXPIRES_IN=1d
```

## Install
```
npm install
```

## Run
```
npm run dev
```
Server listens on PORT (default 5000). Healthcheck: GET /health

## Database schema (MySQL)
Run these in your database:
```sql
CREATE DATABASE IF NOT EXISTS smart_business CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_business;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  category VARCHAR(100) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  status ENUM('pending','paid','shipped','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (order_id, product_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;
```

## API (high-level)
- POST /api/auth/register { email, password, role? }
- POST /api/auth/login { email, password } -> { token }
- GET /api/users/:id (auth)
- PUT /api/users/:id (auth, self or admin)
- GET /api/products?search=&category=&page=&limit=&minPrice=&maxPrice=
- POST /api/products (admin)
- GET /api/products/:id
- PUT /api/products/:id (admin)
- DELETE /api/products/:id (admin)
- POST /api/orders (auth) { items: [{ product_id, quantity }] }
- GET /api/orders/:userId (auth self or admin)
- PATCH /api/orders/:id (admin) { status }

Auth header: `Authorization: Bearer <token>`

## Testing (Postman)
- Register, then login to obtain token.
- Set `Authorization` header to access protected endpoints.

## Notes
- Basic rate limiting: 100 req/min/IP
- Input validation via express-validator
- Error handling returns `{ success: false, message }`
