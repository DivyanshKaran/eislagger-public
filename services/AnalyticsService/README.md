# Analytics Service

Analytics microservice for Eislagger - provides business intelligence, reporting, data visualization, and KPI tracking.

## Prerequisites

- Node.js 18 or higher
- PostgreSQL database
- Redis (for rate limiting)
- Kafka (for event streaming)

## Environment Variables

Create a `.env` file in the service root with the following variables:

```env
PORT=3006
DATABASE_URL="postgresql://postgres:password@localhost:5432/eislagger_analytics"
JWT_SECRET="development_jwt_secret_key_change_in_production"
NODE_ENV="development"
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

The service runs on `http://localhost:3006` by default.

## Features

- Real-time analytics and KPI tracking
- Business intelligence reporting
- Data aggregation and visualization
- Scheduled report generation (using node-cron)
- Historical data analysis
- Rate limiting with Redis
- JWT-based authentication
- Kafka event streaming for data ingestion

## Dependencies

Key dependencies include:

- Express.js for HTTP server
- Prisma for database ORM
- KafkaJS for event streaming
- node-cron for scheduled tasks
- Helmet & HPP for security
- Rate limiting with Redis backend
