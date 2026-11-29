# Pricely – Smart Price Tracker

Track product prices, monitor price changes, and receive email alerts when prices drop. Pricely helps users make informed purchasing decisions by keeping track of product prices over time.

**Live Application:** https://pricely-hazel.vercel.app/

## Overview

Pricely is a full-stack web application that allows users to track products from supported e-commerce websites. It automatically retrieves product information, monitors price changes, stores historical price records, and sends email notifications when a product's price decreases.

Built with Next.js, TypeScript, MongoDB, Firecrawl, and Resend, Pricely combines automated price monitoring with secure product management and scheduled background processing.


## Screenshots

### Homepage
![Pricely Homepage](public/screenshots/homepage.png)

### Product Dashboard
![Product Dashboard](public/screenshots/dashboard.png)

### Price History
![Price History](public/screenshots/price-history.png)

### Price Drop Email
![Price Drop Email](public/screenshots/price-drop-email.png)


## Features

- **Google Authentication:** Sign in and sign out using Google OAuth through Auth.js.
- **Product Tracking:** Add products using their product URLs.
- **Automatic Product Scraping:** Extract product titles, images, prices, and currencies using Firecrawl.
- **Price Monitoring:** Automatically check tracked product prices through scheduled execution.
- **Price History:** View historical price records through interactive charts.
- **Lowest and Highest Price:** View recorded price statistics.
- **Price Drop Alerts:** Receive email notifications when a product's price decreases.
- **Product Management:** Remove tracked products with a confirmation dialog.
- **Scheduled Price Checks:** Automatically monitor prices daily using Vercel Cron Jobs.
- **Rate Limiting:** Restrict product addition requests to help prevent abuse.
- **URL Validation:** Validate product URLs and reject invalid or private network destinations before scraping.
- **Duplicate Prevention:** Enforce unique product URLs per user through a MongoDB compound index.
- **Transactional Database Operations:** Keep related product, price history, and notification changes consistent.
- **Notification Retry Handling:** Retry failed price-drop email notifications with a limited number of attempts.
- **Responsive UI:** A user-friendly interface designed for desktop and mobile devices.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| UI Components | shadcn/ui, Lucide React |
| Charts | Recharts |
| Backend | Next.js Server Actions, API Routes |
| Database | MongoDB Atlas, Mongoose |
| Authentication | Auth.js, Google OAuth |
| Web Scraping | Firecrawl |
| Email Notifications | Resend |
| Rate Limiting | Upstash Redis, Upstash Ratelimit |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## How It Works

1. The user signs in using their Google account.
2. The user submits a product URL.
3. Pricely validates the URL and checks that it resolves to a public IP address.
4. Firecrawl extracts the product title, image, price, and currency.
5. Product information and the initial price record are saved in MongoDB.
6. Vercel Cron Jobs periodically trigger the price-checking API.
7. The application retrieves the latest product prices and compares them with stored prices.
8. When a price changes, the product information and price history are updated.
9. When a price decreases, a notification is created and processed through the email notification system.
10. Resend delivers a price-drop email to the user.
11. Users can view price history and manage their tracked products.

## Project Structure

```text
pricely/
├── public/
├── src/
│   ├── actions/
│   │   ├── deleteProduct.ts
│   │   ├── email.ts
│   │   └── product.ts
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── price-check/
│   │   │   └── products/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── firecrawl.ts
│   │   ├── mongodb.ts
│   │   ├── mongodb-client.ts
│   │   ├── ratelimit.ts
│   │   ├── resend.ts
│   │   └── validate-product-url.ts
│   └── models/
│       ├── PriceDropNotification.ts
│       ├── PriceHistory.ts
│       └── Product.ts
├── .gitignore
├── components.json
├── next.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── vercel.json
```

## Getting Started

### Prerequisites

Before running the project, make sure you have:

- Node.js and npm installed
- A MongoDB Atlas account
- Google OAuth credentials
- A Firecrawl API key
- A Resend API key
- An Upstash Redis account

### 1. Clone the Repository

```bash
git clone https://github.com/amruta7974/pricely.git
cd pricely
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root directory.

Add the following environment variables:

```env
MONGODB_URI=your_mongodb_connection_string

AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret
AUTH_SECRET=your_auth_secret

FIRECRAWL_API_KEY=your_firecrawl_api_key

RESEND_API_KEY=your_resend_api_key

UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token

CRON_SECRET=your_random_secure_secret
```

Replace the placeholder values with your own credentials.

**Important:**

- Never commit your `.env` file or expose API keys and secrets publicly.
- Configure the same environment variables in your Vercel project settings for production.
- Use a strong, randomly generated value for `AUTH_SECRET` and `CRON_SECRET`.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production

```bash
npm run build
```

## API Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/auth/[...nextauth]` | Auth.js authentication handler |
| GET | `/api/price-check` | Checks tracked product prices and processes price-drop notifications |
| GET | `/api/products/[id]/price-history` | Retrieves a product's price history |

The price-check endpoint requires Bearer token authentication using `CRON_SECRET`.

Product addition and deletion are implemented using Next.js Server Actions.

The price history endpoint uses authentication and product ownership checks to restrict access to the user's own records.

## Database Models

### Product

Stores tracked product information, including:

- User ID
- Product URL
- Product title
- Product image
- Current price
- Currency
- Creation and update timestamps

A unique compound index on `userId` and `url` prevents the same exact product URL from being tracked more than once by the same user.

### PriceHistory

Stores historical price information, including:

- Product ID
- Price
- Currency
- Date and time of the price record

Price history is recorded when a product is first added and whenever its price or currency changes.

### PriceDropNotification

Stores price-drop notification records, including:

- Product ID
- Price history ID
- User ID
- Previous price
- New price
- Currency
- Notification status
- Number of delivery attempts
- Email provider ID
- Last attempt and sent timestamps
- Error information and processing lock

The notification model supports retry handling for failed email deliveries.

## Security and Reliability

Pricely includes several application-level security and reliability measures.

### Product URL Validation

- Validates submitted product URLs before scraping.
- Rejects unsupported protocols, URL credentials, and non-standard ports.
- Rejects localhost and private or reserved network addresses.
- Resolves DNS records and checks the resolved IP addresses before proceeding.

URL validation is an application-side preflight check. The actual product fetching is performed by Firecrawl, so this should not be considered a complete guarantee against every possible SSRF or redirect-based attack.

### Rate Limiting

- Uses Upstash Redis and Upstash Ratelimit.
- Applies a sliding-window limit of 5 product-add requests per 10 minutes per authenticated user.
- Helps protect the product scraping workflow from excessive requests.

### Database Integrity

- Uses a unique compound MongoDB index to prevent duplicate tracked product URLs per user.
- Uses MongoDB transactions for related product and price history creation.
- Uses transactions when deleting a product and its associated price history and notification records.
- Uses conditional product updates during price checking to help prevent conflicting updates.

### API Protection

- Protects the scheduled price-check endpoint with Bearer token authentication.
- Checks authentication and product ownership when accessing price history.
- Validates product IDs before database operations.

### Notification Reliability

- Stores price-drop notifications in MongoDB before attempting email delivery.
- Tracks notification status and delivery attempts.
- Retries eligible failed notifications up to three attempts.
- Uses processing locks to reduce the risk of concurrent notification processing.
- Avoids exposing raw internal errors in application responses and logs.

These measures improve application security and reliability but do not constitute a formal security audit or guarantee exactly-once email delivery.

## Automated Price Monitoring

Pricely uses Vercel Cron Jobs to execute the price-checking endpoint automatically.

**Current production schedule:**

```text
30 14 * * *
```

- Frequency: Daily
- UTC time: 14:30
- Indian Standard Time: 08:00 PM (20:00 IST)

The scheduled endpoint:

- Fetches tracked products.
- Scrapes their latest prices.
- Validates extracted price information.
- Compares new prices with stored prices.
- Updates product and price history records when needed.
- Creates notifications when prices decrease.
- Processes pending and eligible failed email notifications.

The production Cron configuration is active, and an automated price-drop email was verified in production.

**Note:** A daily Cron execution does not necessarily generate an email. Email notifications are sent only when a price drop is detected or an eligible pending notification is processed.

## Email Notifications

Pricely uses [Resend](https://resend.com/) to deliver price-drop notifications.

Each alert includes:

- Product name
- Previous price
- New price
- Amount saved
- Link to the product

Example of a verified production notification:

- Previous price: ₹691
- New price: ₹491
- Amount saved: ₹200

## Deployment

Pricely is deployed using Vercel.

**Live Application:** https://pricely-hazel.vercel.app/

**GitHub Repository:** https://github.com/amruta7974/pricely

To deploy your own instance:

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Configure the Google OAuth authorized redirect URI using your deployment domain.
5. Deploy the application.
6. Configure the Vercel Cron Job and its `CRON_SECRET`.
7. Verify the scheduled price-check execution and email notification workflow.

## Testing and Verification

The following development and production checks have been completed:

- TypeScript validation using `npx tsc --noEmit`.
- Successful optimized production build using `npm run build`.
- Product URL validation tests covering valid product URLs and rejected local/private addresses (9/9 tests passed).
- Product-add rate limiting, including verification that an additional request is blocked after the configured limit.
- MongoDB duplicate-product check and unique compound index verification.
- Google authentication and sign-out.
- Product scraping and product creation.
- MongoDB product and price history storage.
- Price history API and interactive charts.
- Product deletion with associated price history and notification cleanup.
- Price-check endpoint authorization.
- Price updates and unchanged-price handling.
- Price-drop notification and email delivery through Resend.
- Successful Vercel production deployment.
- Automated production price-drop email verification.

### Verified Production Price Drop

A scheduled production price check detected a price decrease from ₹691 to ₹491 for a tracked product and successfully delivered an email notification at approximately 8:04 PM IST.

This verified the production integration between Vercel Cron, Firecrawl, MongoDB, and Resend.

## Future Improvements

- Support for additional e-commerce websites.
- Improved scraping reliability and product data extraction.
- Price prediction and trend analysis.
- User-configurable price-drop thresholds.
- Product search, filtering, and sorting.
- Enhanced monitoring and operational dashboards.
- Custom email domain and branded notifications.

## Author

**Amruta Gaikwad**

- GitHub: [@amruta7974](https://github.com/amruta7974)

---

*Pricely – Track prices. Save smarter.*
