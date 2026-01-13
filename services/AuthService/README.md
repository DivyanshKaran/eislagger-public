# Auth Service

Authentication microservice for Eislagger - handles user signup, login, logout, and JWT validation.

## Prerequisites

- Node.js 18 or higher
- PostgreSQL database
- Redis (for rate limiting)

## Environment Variables

Create a `.env` file in the service root with the following variables:

```env
# Database Configuration
DATABASE_URL="postgresql://postgres:password@localhost:5432/eislagger_auth"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-eislagger-2024"
JWT_EXPIRES_IN="1d"

# Server Configuration
PORT=3002

# Development Environment
NODE_ENV="development"
```

## Installation

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed the database (optional)
npm run seed
```

## Running the Service

### Development Mode

```bash
npm run dev
```

Runs with hot-reload using nodemon. The service will restart automatically when you make changes to the source files.

### Production Mode

```bash
# Build the service
npm run build

# Start the service
npm start
```

## Database Management

```bash
# Seed the database with test data
npm run seed

# Open Prisma Studio (database GUI)
npx prisma studio

# Create a new migration
npx prisma migrate dev

# Generate Prisma client after schema changes
npx prisma generate
```

## API Endpoints

The service runs on `http://localhost:3002` by default.

### Main Endpoints

- `POST /signup` - User registration
- `POST /login` - User authentication
- `POST /logout` - User logout
- `POST /validate` - JWT token validation

## Features

- User registration and authentication
- Password hashing with bcrypt
- JWT token generation and validation
- Secure token handling with jose library
- Rate limiting with Redis
- Input validation with Zod
- Security headers with Helmet
- XSS protection
- HPP (HTTP Parameter Pollution) protection

## Dependencies

Key dependencies include:

- Express.js for HTTP server
- Prisma for database ORM
- bcryptjs for password hashing
- jsonwebtoken & jose for JWT handling
- Zod for input validation
- Helmet & HPP for security
- Rate limiting with Redis backend
