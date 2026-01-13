# Eislagger Frontend

This is the frontend for the Eislagger application, a web-based platform for managing ice cream sales, inventory, and logistics.

## Tech Stack & Integration

- **Framework**: [Next.js](https://nextjs.org/) (with Turbopack)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/) and custom components.
- **Data**: React Query for server state; typed DataService for APIs
- **Forms**: [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/) for validation.
- **Charting**: [Recharts](https://recharts.org/)
- **Maps**: [Leaflet](https://leafletjs.com/) with [React Leaflet](https://react-leaflet.js.org/)

## Getting Started

### Prerequisites

- Node.js (v20 or later)
- npm

### Installation

1.  **Navigate to the `frontend` directory:**

    ```bash
    cd frontend
    ```

2.  **Install dependencies:**

    ```bash
    npm ci
    ```

### Running the Development Server

To start the development server, run:

```bash
npm run dev
```

This will start the application on [http://localhost:3000](http://localhost:3000).

## Available Scripts

- `npm run dev`: Starts the development server with Turbopack.
- `npm run build`: Creates a production build of the application.
- `npm run start`: Starts the production server.
- `npm run lint`: Lints the codebase using Next.js's built-in ESLint configuration.

## Environment

Create `.env.local` in `frontend/` to configure service URLs:
```env
# Site Configuration
NEXT_PUBLIC_SITE_URL=https://eislagger.com

# Google Analytics 4
# Get your Measurement ID from Google Analytics Admin > Data Streams
# Format: G-XXXXXXXXXX
NEXT_PUBLIC_GA_MEASUREMENT_ID=

# Google Search Console Verification
# Get your verification code from Google Search Console
NEXT_PUBLIC_GOOGLE_VERIFICATION=

# API Service URLs
NEXT_PUBLIC_ADMIN_SERVICE_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_AUTH_SERVICE_URL=http://localhost:3002/api/v1
NEXT_PUBLIC_INVENTORY_SERVICE_URL=http://localhost:3003/api/v1
NEXT_PUBLIC_SALES_SERVICE_URL=http://localhost:3004/api/v1
NEXT_PUBLIC_COMMUNICATIONS_SERVICE_URL=http://localhost:3005/api/v1
NEXT_PUBLIC_ANALYTICS_SERVICE_URL=http://localhost:3006/api/v1
```

## Folder Structure

- `src/app`: Contains the core application logic, including pages and layouts.
- `src/components`: Contains reusable UI components.
- `src/lib`: Utilities and minimal client helpers (API client is centralized in services/DataService).
- `src/services`: `DataService` (typed API layer), `httpClient`, `queryKeys`
- `src/hooks`: Domain hooks (orders, stores, inventory, analytics, etc.) that call `DataService`
- `public`: Contains static assets like images and fonts.
- `styles`: Contains global styles and Tailwind CSS configuration.

## Theming

The application uses a custom pastel theme defined in `tailwind.config.ts`. This theme provides a set of custom colors that are used throughout the application. The theme also includes a dark mode.

---

## Application Pages

### Landing Page

The landing page introduces users to the Eislagger platform with a modern UI, highlighting features and benefits.

![Landing Page Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756656716/landing_page_inuluh.png)

---

### Login Page

The login page allows registered users to sign in securely using email and password credentials according to their roles.

![Role-based Login](https://res.cloudinary.com/doskdadrw/image/upload/v1756656715/role_based_signin_irw4h1.png)

![Login Page Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756656715/loginpage_lm1hqg.png)

---

### Dashboard

The dashboard provides an overview of sales, inventory, and performance metrics, designed for quick insights.

![Dashboard Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756656715/dashboard_j3hun4.png)

---

### Analytics & Reports

This section contains interactive charts and downloadable reports, helping users make data-driven decisions.

![Analytics Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756656715/analytics_yrlsbv.png)

![Reports Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756656713/reports_iyqzee.png)

---

### Chat System & Email System

The communication module enables real-time chat and integrated email for smooth coordination between teams.

![Chat System Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756656717/chatsystem_g3qofh.png)
![Email System Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756656715/email_based_communications_qdlynn.png)

---

### Location Tracker
## RBAC & Error Handling

- RBAC:
  - Middleware gates `/executive`, `/manufacturer`, `/clerk`, `/patron` using `user_role` cookie set on login.
  - 401 clears tokens/cookies and redirects to `/auth/login`; 403 rewrites to `/403`.
- Error UX:
  - HttpClient dispatches global `app:error` on 5xx; `ToastProvider` shows toasts.
  - You can also dispatch `app:success` for optimistic success toasts.

## SEO & Analytics

### SEO Features

The application includes comprehensive SEO optimizations:

- **Metadata**: Enhanced metadata with Open Graph and Twitter Card support
- **Structured Data**: JSON-LD schemas for Organization, WebSite, SoftwareApplication, and CollectionPage
- **Sitemap**: Dynamic sitemap generation at `/sitemap.xml`
- **Robots.txt**: Configured to allow search engine crawling while protecting private routes
- **Canonical URLs**: Proper canonical URLs for all pages

### Google Analytics 4 Setup

1. **Get your Measurement ID**:
   - Go to [Google Analytics](https://analytics.google.com/)
   - Admin > Data Streams > Web
   - Copy your Measurement ID (format: `G-XXXXXXXXXX`)

2. **Add to environment variables**:
   ```env
   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   ```

3. **Analytics Tracking**:
   - Page views are automatically tracked on route changes
   - Use the `useGA` hook for custom event tracking:
   ```tsx
   import { useGA } from "@/hooks/useGA";
   
   const { trackButtonClick, trackSearch, trackPurchase } = useGA();
   
   // Track button clicks
   trackButtonClick("cta_signup");
   
   // Track searches
   trackSearch("vanilla ice cream");
   
   // Track purchases
   trackPurchase(29.99, "order_123");
   ```

4. **Available Tracking Functions**:
   - `trackSignup()` - User registration
   - `trackLogin()` - User login
   - `trackButtonClick(name)` - Button interactions
   - `trackFormSubmission(name)` - Form submissions
   - `trackSearch(term)` - Search queries
   - `trackPurchase(value, transactionId?)` - E-commerce purchases
   - `trackViewItem(name, itemId?)` - Product views
   - `trackAddToCart(name, value)` - Add to cart events

### Google Search Console

Add your verification code to verify site ownership:
```env
NEXT_PUBLIC_GOOGLE_VERIFICATION=your-verification-code
```

This will add the verification meta tag to your site's `<head>`.

## Build & Test

```bash
npm ci
npm run build
npm run test
```

Integration tests under `src/__tests__/integration` verify DataService normalization per role.

The location tracker uses Leaflet maps to display live tracking of ice cream delivery vehicles.

![Location Tracker Placeholder](https://res.cloudinary.com/doskdadrw/image/upload/v1756656715/location_tracking_rpqpoc.png)
