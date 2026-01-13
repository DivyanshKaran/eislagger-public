# Sales Service

Sales microservice for Eislagger - handles orders, transactions, and sales operations.

## Prerequisites

- Node.js 18 or higher
- PostgreSQL database
- Redis (for rate limiting)
- Kafka (for event streaming)

## Environment Variables

Create a `.env` file in the service root with the following variables:

```env
PORT=3004
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/eislagger_sales"
JWT_SECRET="development_jwt_secret_key_change_in_production"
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
```

## Running the Service

### Development Mode

```bash
npm run dev
```

Runs with ts-node for immediate TypeScript execution.

### Production Mode

```bash
# Build the service
npm run build

# Start the service
npm start
```

## Database Management

```bash
# Open Prisma Studio (database GUI)
npx prisma studio

# Create a new migration
npx prisma migrate dev

# Generate Prisma client after schema changes
npx prisma generate
```

## API Endpoints

The service runs on `http://localhost:3004` by default.

### Main Endpoints

- Order creation and management
- Transaction processing
- Sales history
- Order status tracking
- Payment processing

## Features

- Order management (create, read, update, cancel)
- Transaction processing
- Sales history and reporting
- Order status tracking
- Saga pattern for distributed transactions
- Integration with Inventory Service
- Rate limiting with Redis
- JWT-based authentication
- Kafka event streaming for order events

## Saga Pattern

The service implements the Saga pattern for handling distributed transactions across multiple services, ensuring data consistency in order processing.

## Dependencies

Key dependencies include:

- Express.js for HTTP server
- Prisma for database ORM
- KafkaJS for event streaming
- Axios for inter-service communication
- Zod for input validation
- Helmet & HPP for security
- Rate limiting with Redis backend
