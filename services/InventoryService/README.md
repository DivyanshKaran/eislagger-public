# Inventory Service

Inventory microservice for Eislagger - manages ice cream flavors, factory inventory, and stock levels.

## Prerequisites

- Node.js 18 or higher
- PostgreSQL database
- Redis (for rate limiting)
- Kafka (for event streaming)

## Environment Variables

Create a `.env` file in the service root with the following variables:

```env
PORT=3003
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/eislagger_inventory"
JWT_SECRET="development_jwt_secret_key_change_in_production"
NODE_ENV="development"
KAFKA_BROKERS="localhost:9092"
```

## Installation

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate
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
npm run prisma:studio

# Create a new migration
npm run prisma:migrate

# Generate Prisma client after schema changes
npm run prisma:generate
```

## API Endpoints

The service runs on `http://localhost:3003` by default.

### Main Endpoints

- Flavor management (CRUD operations)
- Factory inventory tracking
- Stock level monitoring
- Inventory adjustments
- Low stock alerts

## Features

- Ice cream flavor catalog management
- Factory inventory tracking
- Real-time stock level monitoring
- Inventory adjustment logging
- Low stock notifications
- Rate limiting with Redis
- JWT-based authentication
- Kafka event streaming for inventory updates

## Dependencies

Key dependencies include:

- Express.js for HTTP server
- Prisma for database ORM
- KafkaJS for event streaming
- Zod for input validation
- Helmet & HPP for security
- Rate limiting with Redis backend
