# 🍦 EisLager - Ice Cream Inventory & Sales Management Platform

A full-stack SaaS platform designed specifically for the ice cream industry, combining inventory tracking, order management, real-time communication, and location insights.

## 🎯 Core Objective

EisLager enables ice cream executives, manufacturers, clerks, and patrons to interact within a single ecosystem. The platform tracks supply, demand, manufacturing budgets, and retail operations while providing real-time communication and analytics.

![Role Based Features Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756657950/role_features_iyew1l.png)

## 👥 User Roles & Features

### 1. Executive (CEO)

**Role**: Platform founder/manager

**Features**:

- 📊 **Dashboard Analytics**: Sales charts (30 days, weekly, daily), flavor popularity
- 💰 **Budget Allocation**: Allocate manufacturing budgets to different factories
- 💬 **Chat Interface**: Pinned messages highlighted in gold (🟡)
- 📧 **Email Interface**: Approve requests, handle communications
- 🗺️ **Map Interface**: View shops and factories locations

![Analytics Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756656715/analytics_yrlsbv.png)

### 2. Manufacturer (Factory Owner)

**Role**: Produces ice cream stock

**Features**:

- 📈 **Dashboard**: Stock history, production efficiency, budget usage
- 📦 **Stock Registration**: Register flavors, quantities, expiry dates
- 💬 **Chat Interface**: Direct communication with Executive and Clerks
- 📧 **Email Interface**: Send invoices and reports
- 🚚 **Delivery Pipeline**: Visual shipment tracking and status

![Stock Registration Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756658348/stock_registration_iemanc.png)

### 3. Clerk (Shop Operator)

**Role**: Sells ice cream to Patrons

**Features**:

- 🏪 **Store Dashboard**: Today's sales, most sold flavors, expiring stock warnings
- 📦 **Stock View**: Real-time inventory with replenishment requests
- 💳 **Point of Sale (POS)**: Sell ice cream, apply discounts, generate receipts
- 💬 **Chat Interface**: Report shortages, get support
- 📧 **Email Interface**: Daily summaries, incident reports

![Chat system Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756656717/chatsystem_g3qofh.png)

### 4. Patron (Customer)

**Role**: Buys ice cream

**Features**:

- 🛍️ **Shop Interface**: Browse flavors with dietary filters
- 🛒 **Purchase Flow**: Add to cart, checkout, pickup/delivery options
- ⭐ **Feedback System**: Review flavors, report issues
- 📍 **Location Awareness**: Find nearest shops with stock

![My Orders Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756658347/my_odrers_xosetp.png)

## 🏗️ Architecture & Services

Monorepo with microservices and a Next.js frontend. Services expose REST APIs under `/api/v1` and are fronted locally by NGINX.

Services:

- `services/AdminService` (Express + Prisma): admin, system metrics, audit, search, uploads
- `services/AuthService` (Express + Prisma): auth/session/profile
- `services/InventoryService` (Express + Prisma): factories, flavors, stock, suppliers, invoices
- `services/SalesService` (Express + Prisma): shops, orders, POS, reviews
- `services/CommunicationsService` (Express + Prisma): chat, email, notifications, uploads
- `services/AnalyticsService` (Express): KPIs, charts, dashboards
- `frontend` (Next.js 15): role UIs and data hooks via typed `DataService`

Service base URLs (env-driven):

- `NEXT_PUBLIC_ADMIN_SERVICE_URL` (default `http://localhost:3001/api/v1`)
- `NEXT_PUBLIC_AUTH_SERVICE_URL` (default `http://localhost:3002/api/v1`)
- `NEXT_PUBLIC_INVENTORY_SERVICE_URL` (default `http://localhost:3003/api/v1`)
- `NEXT_PUBLIC_SALES_SERVICE_URL` (default `http://localhost:3004/api/v1`)
- `NEXT_PUBLIC_COMMUNICATIONS_SERVICE_URL` (default `http://localhost:3005/api/v1`)
- `NEXT_PUBLIC_ANALYTICS_SERVICE_URL` (default `http://localhost:3006/api/v1`)

| Layer            | Technology                         |
| ---------------- | ---------------------------------- |
| Frontend         | Next.js 15, TailwindCSS, ShadCN UI |
| Backend          | Express.js (Microservices)         |
| Database         | PostgreSQL + Prisma                |
| Real-time Comm.  | Kafka (internal), WebSockets       |
| Authentication   | JWT (AuthService)                  |
| Charts           | Recharts                           |
| Maps             | React Leaflet                      |
| State Management | React Query                        |
| Forms            | React Hook Form + Zod              |
| Deployment       | Docker, NGINX, CI/CD               |
| Caching/Queueing | Redis, Kafka                       |
| Hosting          | AWS (S3, ECS, etc.)                |

### CQRS and Event-driven design

This codebase follows a pragmatic CQRS + event-driven microservice approach:

- Command side (writes):
  - `AuthService`, `InventoryService`, `SalesService`, `CommunicationsService` perform state-changing commands via controllers using Prisma (e.g., user/profile changes, stock, orders, reviews, messages/emails/notifications).
- Query side (reads):
  - `AnalyticsService` exposes read-optimized endpoints (dashboards, trends, maps, heatmaps, reports) backed by analytics tables and aggregations.
  - `AdminService` provides administrative read models (audit logs, system metrics/logs, global search, user snapshots).
- Eventing through Kafka:
  - Services publish domain events such as `USER_ROLE_CHANGED`, `MAINTENANCE_SCHEDULED`, `BROADCAST_CREATED`.
  - Consumers (e.g., `SalesService` inventory consumer, `AnalyticsService` metrics/report schedulers) react to events to maintain read models or trigger workflows.

Notes:

- CQRS is applied pragmatically (separate endpoints and storage concerns) without introducing heavy command/query buses.
- Read models (analytics, admin snapshots/metrics) are decoupled from write models (auth, inventory, sales, comms) and can evolve independently.
- Kafka buffering is supported in `CommunicationsService` to ensure events queued prior to connection are flushed on connect.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Git

### Local Development (Docker)

1. Bring up services and frontend via docker-compose

```bash
./scripts/dev-setup.sh        # optional: initialize env/files
docker compose -f docker-compose.infrastructure.yml up -d
docker compose up --build
```

2. Frontend at `http://localhost:3000`. Service APIs on 3001-3006 unless overridden by env.

### Local Development (manual)

1. Install deps

```bash
cd frontend && npm ci && cd -
for d in services/*Service; do (cd "$d" && npm ci); done
```

2. Start services (example)

```bash
for d in services/*Service; do (cd "$d" && npm run dev &); done
```

3. Start frontend

```bash
cd frontend && npm run dev
```

### Environment Setup

Create `frontend/.env.local` for service routing:

```env
NEXT_PUBLIC_ADMIN_SERVICE_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_AUTH_SERVICE_URL=http://localhost:3002/api/v1
NEXT_PUBLIC_INVENTORY_SERVICE_URL=http://localhost:3003/api/v1
NEXT_PUBLIC_SALES_SERVICE_URL=http://localhost:3004/api/v1
NEXT_PUBLIC_COMMUNICATIONS_SERVICE_URL=http://localhost:3005/api/v1
NEXT_PUBLIC_ANALYTICS_SERVICE_URL=http://localhost:3006/api/v1
```

Service-specific envs live under each service directory (`services/*Service/.env`).

## 📊 Sample Use Case Flow

1. **Executive** allocates ₹20,000 budget to Factory A
2. **Factory A** uses budget to register 100L "Dark Choco Fudge"
3. Stock gets added to delivery pipeline → sent to Store B
4. **Clerk** at Store B starts selling to Patrons
5. **Patrons** leave 5-star reviews, sales spike
6. **Executive** sees chart jump → allocates more budget to Factory A
7. Shipping delay → **Clerk** sends email → **Executive** resolves

## 🎨 UI Components

The platform uses a comprehensive set of UI components built with ShadCN UI:

- **Cards**: Dashboard widgets, content containers
- **Tabs**: Role-specific feature navigation
- **Badges**: Status indicators, role badges
- **Buttons**: Actions, navigation
- **Forms**: Stock registration, feedback submission
- **Charts**: Sales analytics, performance metrics
- **Maps**: Location visualization

## 🔧 Development

### Project Structure

```
src/
├── app/                 # Next.js app router
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Main dashboard
│   └── globals.css     # Global styles
├── components/         # Reusable components
│   ├── ui/            # ShadCN UI components
│   └── layout/        # Layout components
└── lib/               # Utilities and helpers
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🚧 Roadmap

### Phase 1: Core Platform ✅

- [x] Role-based dashboards
- [x] Basic UI components
- [x] Mock data integration

### Phase 2: Backend Integration ✅

- [x] Express APIs implemented per service
- [x] PostgreSQL schemas via Prisma
- [x] JWT authentication (AuthService)
- [x] Real-time communications (foundations)

### Phase 3: Advanced Features 📋

- [ ] Interactive charts with Recharts
- [ ] Map integration with Leaflet
- [ ] Real-time notifications
- [ ] Mobile responsiveness

### Phase 4: Production Ready 🎯

- [x] Docker
- [ ] CI/CD pipeline
- [ ] Cloud deployment
- [ ] Performance/scalability hardening

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@eislagger.com or join our Slack channel.

---

**Built with ❤️ for the ice cream industry**

## 🐧 Arch Linux Local Deployment Setup

This guide walks you through setting up the complete EisLagger infrastructure on Arch Linux for local development and testing.

### System Requirements

- Arch Linux (up-to-date)
- 8GB+ RAM recommended
- 20GB+ free disk space

### 1. Install System Dependencies

```bash
# Update system
sudo pacman -Syu

# Install Node.js and npm
sudo pacman -S nodejs npm

# Install PostgreSQL
sudo pacman -S postgresql

# Install Docker and Docker Compose
sudo pacman -S docker docker-compose

# Install Redis (for caching/sessions)
sudo pacman -S redis

# Optional: Install Apache Kafka (or use Docker)
yay -S apache-kafka  # or use Docker container

# Optional: PostgreSQL client tools
sudo pacman -S postgresql-libs

# Optional: NGINX for reverse proxy
sudo pacman -S nginx
```

### 2. Configure PostgreSQL

```bash
# Initialize PostgreSQL data directory
sudo -u postgres initdb -D /var/lib/postgres/data

# Start and enable PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database user and databases
sudo -u postgres psql << EOF
CREATE USER eislagger WITH PASSWORD 'your_secure_password';
ALTER USER eislagger CREATEDB;

CREATE DATABASE eislagger_admin OWNER eislagger;
CREATE DATABASE eislagger_auth OWNER eislagger;
CREATE DATABASE eislagger_inventory OWNER eislagger;
CREATE DATABASE eislagger_sales OWNER eislagger;
CREATE DATABASE eislagger_communications OWNER eislagger;
CREATE DATABASE eislagger_analytics OWNER eislagger;

GRANT ALL PRIVILEGES ON DATABASE eislagger_admin TO eislagger;
GRANT ALL PRIVILEGES ON DATABASE eislagger_auth TO eislagger;
GRANT ALL PRIVILEGES ON DATABASE eislagger_inventory TO eislagger;
GRANT ALL PRIVILEGES ON DATABASE eislagger_sales TO eislagger;
GRANT ALL PRIVILEGES ON DATABASE eislagger_communications TO eislagger;
GRANT ALL PRIVILEGES ON DATABASE eislagger_analytics TO eislagger;
EOF
```

### 3. Configure Docker

```bash
# Start and enable Docker service
sudo systemctl start docker
sudo systemctl enable docker

# Add your user to docker group (logout/login required)
sudo usermod -aG docker $USER
newgrp docker

# Verify Docker installation
docker --version
docker compose version
```

### 4. Configure Redis

```bash
# Start and enable Redis service
sudo systemctl start redis
sudo systemctl enable redis

# Verify Redis is running
redis-cli ping  # Should return PONG
```

### 5. Clone and Setup Project

```bash
# Clone repository
git clone <your-repo-url> eislagger
cd eislagger

# Install root dependencies
npm install

# Install service dependencies
for service in services/*/; do
  echo "Installing dependencies for $service"
  (cd "$service" && npm ci)
done

# Install frontend dependencies
cd frontend && npm ci && cd ..
```

### 6. Environment Configuration

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

**Required environment variables:**

```env
# Database URLs (adjust password to match step 2)
DATABASE_URL_ADMIN="postgresql://eislagger:your_secure_password@localhost:5432/eislagger_admin"
DATABASE_URL_AUTH="postgresql://eislagger:your_secure_password@localhost:5432/eislagger_auth"
DATABASE_URL_INVENTORY="postgresql://eislagger:your_secure_password@localhost:5432/eislagger_inventory"
DATABASE_URL_SALES="postgresql://eislagger:your_secure_password@localhost:5432/eislagger_sales"
DATABASE_URL_COMMUNICATIONS="postgresql://eislagger:your_secure_password@localhost:5432/eislagger_communications"
DATABASE_URL_ANALYTICS="postgresql://eislagger:your_secure_password@localhost:5432/eislagger_analytics"

# JWT Secrets (generate secure random strings)
JWT_SECRET="your_jwt_secret_here_min_32_chars"
REFRESH_SECRET="your_refresh_secret_here_min_32_chars"

# Service Ports
PORT_ADMIN=3001
PORT_AUTH=3002
PORT_INVENTORY=3003
PORT_SALES=3004
PORT_COMMUNICATIONS=3005
PORT_ANALYTICS=3006

# Redis
REDIS_URL="redis://localhost:6379"

# Kafka (if using local Kafka)
KAFKA_BROKERS="localhost:9092"

# Node Environment
NODE_ENV=development
```

**Generate secure secrets:**

```bash
# Run the secret generator
node generate-secrets.js

# Copy the generated secrets to your .env file
```

**Create service-specific .env files:**

```bash
# AdminService
cat > services/AdminService/.env << EOF
DATABASE_URL=${DATABASE_URL_ADMIN}
PORT=3001
NODE_ENV=development
JWT_SECRET=${JWT_SECRET}
REDIS_URL=${REDIS_URL}
EOF

# AuthService
cat > services/AuthService/.env << EOF
DATABASE_URL=${DATABASE_URL_AUTH}
PORT=3002
NODE_ENV=development
JWT_SECRET=${JWT_SECRET}
REFRESH_SECRET=${REFRESH_SECRET}
EOF

# InventoryService
cat > services/InventoryService/.env << EOF
DATABASE_URL=${DATABASE_URL_INVENTORY}
PORT=3003
NODE_ENV=development
JWT_SECRET=${JWT_SECRET}
KAFKA_BROKERS=${KAFKA_BROKERS}
EOF

# SalesService
cat > services/SalesService/.env << EOF
DATABASE_URL=${DATABASE_URL_SALES}
PORT=3004
NODE_ENV=development
JWT_SECRET=${JWT_SECRET}
KAFKA_BROKERS=${KAFKA_BROKERS}
EOF

# CommunicationsService
cat > services/CommunicationsService/.env << EOF
DATABASE_URL=${DATABASE_URL_COMMUNICATIONS}
PORT=3005
NODE_ENV=development
JWT_SECRET=${JWT_SECRET}
KAFKA_BROKERS=${KAFKA_BROKERS}
EOF

# AnalyticsService
cat > services/AnalyticsService/.env << EOF
DATABASE_URL=${DATABASE_URL_ANALYTICS}
PORT=3006
NODE_ENV=development
JWT_SECRET=${JWT_SECRET}
EOF
```

**Frontend environment:**

```bash
cat > frontend/.env.local << EOF
NEXT_PUBLIC_ADMIN_SERVICE_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_AUTH_SERVICE_URL=http://localhost:3002/api/v1
NEXT_PUBLIC_INVENTORY_SERVICE_URL=http://localhost:3003/api/v1
NEXT_PUBLIC_SALES_SERVICE_URL=http://localhost:3004/api/v1
NEXT_PUBLIC_COMMUNICATIONS_SERVICE_URL=http://localhost:3005/api/v1
NEXT_PUBLIC_ANALYTICS_SERVICE_URL=http://localhost:3006/api/v1
EOF
```

### 7. Database Migrations

Run Prisma migrations for each service:

```bash
# AdminService
cd services/AdminService
npx prisma migrate deploy
npx prisma generate
cd ../..

# AuthService
cd services/AuthService
npx prisma migrate deploy
npx prisma generate
cd ../..

# InventoryService
cd services/InventoryService
npx prisma migrate deploy
npx prisma generate
cd ../..

# SalesService
cd services/SalesService
npx prisma migrate deploy
npx prisma generate
cd ../..

# CommunicationsService
cd services/CommunicationsService
npx prisma migrate deploy
npx prisma generate
cd ../..

# AnalyticsService
cd services/AnalyticsService
npx prisma migrate deploy
npx prisma generate
cd ../..
```

### 8. Start Infrastructure with Docker (Recommended)

```bash
# Start Kafka, Zookeeper, and other infrastructure
docker compose -f docker-compose.infrastructure.yml up -d

# Verify containers are running
docker compose -f docker-compose.infrastructure.yml ps

# Check logs if needed
docker compose -f docker-compose.infrastructure.yml logs -f
```

### 9. Create Kafka Topics

```bash
# Get Kafka container name
KAFKA_CONTAINER=$(docker ps --format '{{.Names}}' | grep -E 'kafka|broker' | head -n 1)

# Create required topics
docker exec -it "$KAFKA_CONTAINER" kafka-topics \
  --create --if-not-exists \
  --bootstrap-server localhost:9092 \
  --topic USER_ROLE_CHANGED \
  --replication-factor 1 \
  --partitions 1

docker exec -it "$KAFKA_CONTAINER" kafka-topics \
  --create --if-not-exists \
  --bootstrap-server localhost:9092 \
  --topic MAINTENANCE_SCHEDULED \
  --replication-factor 1 \
  --partitions 1

docker exec -it "$KAFKA_CONTAINER" kafka-topics \
  --create --if-not-exists \
  --bootstrap-server localhost:9092 \
  --topic BROADCAST_CREATED \
  --replication-factor 1 \
  --partitions 1

# Verify topics
docker exec -it "$KAFKA_CONTAINER" kafka-topics \
  --list \
  --bootstrap-server localhost:9092
```

### 10. Start Services

**Option A: Using helper script**

```bash
# Make script executable
chmod +x start-dev.sh

# Start all services
./start-dev.sh
```

**Option B: Manual start (separate terminals)**

```bash
# Terminal 1 - AdminService
cd services/AdminService && npm run dev

# Terminal 2 - AuthService
cd services/AuthService && npm run dev

# Terminal 3 - InventoryService
cd services/InventoryService && npm run dev

# Terminal 4 - SalesService
cd services/SalesService && npm run dev

# Terminal 5 - CommunicationsService
cd services/CommunicationsService && npm run dev

# Terminal 6 - AnalyticsService
cd services/AnalyticsService && npm run dev

# Terminal 7 - Frontend
cd frontend && npm run dev
```

**Option C: Using Docker Compose (full stack)**

```bash
# Build and start all services
docker compose up --build

# Or run in detached mode
docker compose up -d --build

# View logs
docker compose logs -f

# Stop services
docker compose down
```

### 11. Verify Installation

```bash
# Check service health endpoints
curl http://localhost:3001/  # AdminService
curl http://localhost:3002/  # AuthService
curl http://localhost:3003/  # InventoryService
curl http://localhost:3004/  # SalesService
curl http://localhost:3005/  # CommunicationsService
curl http://localhost:3006/  # AnalyticsService

# Check frontend
curl http://localhost:3000/

# Or open in browser
xdg-open http://localhost:3000
```

### 12. Optional: NGINX Reverse Proxy

If you want to run all services behind NGINX:

```bash
# Copy NGINX configuration
sudo cp nginx/nginx.conf /etc/nginx/nginx.conf

# Test configuration
sudo nginx -t

# Start NGINX
sudo systemctl start nginx
sudo systemctl enable nginx

# Access via NGINX (if configured)
curl http://localhost/api/v1/auth/health
```

### Troubleshooting

**PostgreSQL connection issues:**

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check PostgreSQL logs
sudo journalctl -u postgresql -f

# Verify databases exist
sudo -u postgres psql -l
```

**Docker issues:**

```bash
# Check Docker status
sudo systemctl status docker

# Restart Docker
sudo systemctl restart docker

# Clean up Docker resources
docker system prune -a
```

**Port conflicts:**

```bash
# Check what's using a port
sudo lsof -i :3000
sudo netstat -tulpn | grep :3000

# Kill process if needed
sudo kill -9 <PID>
```

**Service won't start:**

```bash
# Check service logs
cd services/AuthService
npm run dev  # Look for error messages

# Verify environment variables
cat .env

# Regenerate Prisma client
npx prisma generate
```

**Kafka connection issues:**

```bash
# Check Kafka container
docker ps | grep kafka

# Check Kafka logs
docker logs <kafka-container-name>

# Restart Kafka
docker compose -f docker-compose.infrastructure.yml restart kafka
```

### Development Workflow

```bash
# Start infrastructure
docker compose -f docker-compose.infrastructure.yml up -d

# Start services (in separate terminals or use tmux/screen)
./start-dev.sh

# Make changes to code (hot reload enabled)

# Run tests (if available)
npm test

# Stop services
# Ctrl+C in each terminal or:
docker compose down
```

### Useful Commands

```bash
# View all running services
docker compose ps

# View logs for specific service
docker compose logs -f auth-service

# Restart a specific service
docker compose restart auth-service

# Access PostgreSQL
sudo -u postgres psql -d eislagger_auth

# Access Redis CLI
redis-cli

# Monitor Kafka topics
docker exec -it <kafka-container> kafka-console-consumer \
  --bootstrap-server localhost:9092 \
  --topic USER_ROLE_CHANGED \
  --from-beginning
```

## Local development and testing

Follow these steps to bring up all infrastructure, databases, run Prisma migrations, create Kafka topics, and start all services locally.

1. Prerequisites

```bash
# Required
- Docker 24+
- Docker Compose v2
- Node.js 18+ and npm 9+

# Optional (handy for DB/Kafka inspection)
- psql (PostgreSQL client)
```

2. Environment configuration

```bash
# From repo root
cp env.production.example .env

# Adjust values as needed (ports, DATABASE_URLs, KAFKA_BROKERS, JWT, etc.)
# Each service can also read its own .env if present in the service folder
```

3. Start infrastructure (Postgres, Kafka, Zookeeper, etc.)

```bash
docker compose -f docker-compose.infrastructure.yml up -d

# Wait for containers to become healthy
docker compose -f docker-compose.infrastructure.yml ps
```

4. Create Kafka topics (one-time)

If not automatically created by the services, create the topics used across the system.

```bash
# Replace <broker> with the Kafka container name (often 'kafka' or 'broker')
BROKER_CONTAINER=$(docker ps --format '{{.Names}}' | grep -E 'kafka|broker' | head -n 1)

docker exec -it "$BROKER_CONTAINER" kafka-topics \
  --create --if-not-exists \
  --bootstrap-server localhost:9092 \
  --topic USER_ROLE_CHANGED \
  --replication-factor 1 \
  --partitions 1

docker exec -it "$BROKER_CONTAINER" kafka-topics \
  --create --if-not-exists \
  --bootstrap-server localhost:9092 \
  --topic MAINTENANCE_SCHEDULED \
  --replication-factor 1 \
  --partitions 1

docker exec -it "$BROKER_CONTAINER" kafka-topics \
  --create --if-not-exists \
  --bootstrap-server localhost:9092 \
  --topic BROADCAST_CREATED \
  --replication-factor 1 \
  --partitions 1
```

5. Install dependencies per service and run Prisma migrations

```bash
# Admin Service
pushd services/AdminService
npm ci
npx prisma migrate deploy
popd

# Analytics Service
pushd services/AnalyticsService
npm ci
npx prisma migrate deploy || true
popd

# Auth Service
pushd services/AuthService
npm ci
npx prisma migrate deploy
popd

# Communications Service
pushd services/CommunicationsService
npm ci
npx prisma migrate deploy || true  # if no migrations, this is a no-op
popd

# Inventory Service
pushd services/InventoryService
npm ci
npx prisma migrate deploy
popd

# Sales Service
pushd services/SalesService
npm ci
npx prisma migrate deploy
popd
```

Notes:

- Ensure each service has its `DATABASE_URL` properly set (from root `.env` or a service-local `.env`).
- If you prefer a dev workflow: use `npx prisma migrate dev` instead of `deploy` for iterating locally.

6. Optional: initialize or seed databases

```bash
# Example: run any provided SQL bootstrap
if [ -f scripts/db-init.sql ]; then
  docker exec -i $(docker ps --format '{{.Names}}' | grep -i postgres | head -n 1) \
    psql -U postgres -d postgres < scripts/db-init.sql
fi
```

7. Start all services

There are two supported ways.

Option A: single command helpers

```bash
# From repo root
./start-local.sh
# ... to stop later
./stop-local.sh
```

Option B: docker compose

```bash
docker compose up -d
docker compose ps
```

8. Verify health endpoints

```bash
curl -s http://localhost:3001/            # Admin Service
curl -s http://localhost:3002/            # Auth Service
curl -s http://localhost:3003/            # Inventory Service
curl -s http://localhost:3004/            # Sales Service
curl -s http://localhost:3005/            # Communications Service
curl -s http://localhost:3006/            # Analytics Service
```

9. Postman collections (optional)

Each service includes a ready Postman collection and local environment:

```text
services/AdminService/postman/
services/AnalyticsService/postman/
services/AuthService/postman/
services/CommunicationsService/postman/
services/InventoryService/postman/
services/SalesService/postman/
```

Import the collection and environment per service, set `authToken` after login, and exercise endpoints.

Troubleshooting

- If a service cannot connect to Kafka, ensure infrastructure is up (step 3) and topics exist (step 4).
- For database issues, validate each `DATABASE_URL` and re-run Prisma migrations (step 5).
- Logs are written under `logs/` directories per service or visible via `docker compose logs -f`.
