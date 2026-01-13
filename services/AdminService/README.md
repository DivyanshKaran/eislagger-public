# Admin Service

Admin microservice for Eislagger platform management. Handles system administration, monitoring, audit logging, and platform-wide management operations.

## Prerequisites

- Node.js 18 or higher
- PostgreSQL database
- Redis (for rate limiting)
- Kafka (for event streaming)

## Environment Variables

Create a `.env` file in the service root with the following variables:

```env
PORT=3001
DATABASE_URL="postgresql://postgres:password@localhost:5432/eislagger_admin"
JWT_SECRET="your-super-secret-jwt-key-eislagger-2024"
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
# Open Prisma Studio (database GUI)
npm run prisma:studio

# Create a new migration
npm run prisma:migrate

# Generate Prisma client after schema changes
npm run prisma:generate
```

## API Endpoints

The service runs on `http://localhost:3001` by default.

## Features

- System monitoring and health checks
- Audit logging for all platform operations
- User and role management
- Platform-wide configuration management
- Rate limiting with Redis
- JWT-based authentication
- Kafka event streaming integration

## Dependencies

Key dependencies include:

- Express.js for HTTP server
- Prisma for database ORM
- KafkaJS for event streaming
- Winston for logging
- Helmet & HPP for security
- Rate limiting with Redis backend
