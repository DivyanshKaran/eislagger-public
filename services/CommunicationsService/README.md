# Communications Service

Communications microservice for Eislagger - handles chat, email, notifications, and real-time messaging.

## Prerequisites

- Node.js 18 or higher
- PostgreSQL database
- Redis (for rate limiting)
- Kafka (for event streaming)
- SMTP server (for email functionality)

## Environment Variables

Create a `.env` file in the service root with the following variables:

```env
PORT=3005
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/eislagger_communications"
JWT_SECRET="development_jwt_secret_key_change_in_production"
NODE_ENV="development"

# Optional: Email configuration
SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_USER="your-email@example.com"
SMTP_PASSWORD="your-password"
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

The service runs on `http://localhost:3005` by default.

### WebSocket Connection

Real-time chat and notifications are available via Socket.IO at the same port.

## Features

- Real-time chat with Socket.IO
- Email sending with Nodemailer
- Push notifications
- File upload support with Multer
- Scheduled message delivery (using node-cron)
- Message history and persistence
- Rate limiting with Redis
- JWT-based authentication
- Kafka event streaming integration

## File Uploads

The service supports file attachments in messages. Uploaded files are stored in the `uploads/` directory.

## Dependencies

Key dependencies include:

- Express.js for HTTP server
- Socket.IO for real-time communication
- Prisma for database ORM
- Nodemailer for email sending
- Multer for file uploads
- KafkaJS for event streaming
- node-cron for scheduled tasks
- Helmet & HPP for security
- Rate limiting with Redis backend
