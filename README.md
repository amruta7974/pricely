# Pricely – Smart Price Tracker

Track product prices, monitor price changes, and receive email alerts when prices drop. Pricely helps users make informed purchasing decisions by keeping track of product prices over time.

## Overview

Pricely is a full-stack web application that allows users to track products from supported e-commerce websites. It automatically checks product prices, stores price history, and sends email notifications when a product's price decreases.

The application uses web scraping to retrieve product information and a scheduled price-checking system to monitor price changes.

## Features

- **Google Authentication:** Secure sign-in and sign-out using Google OAuth.
- **Product Tracking:** Add products using their product URLs.
- **Automatic Product Scraping:** Fetch product title, image, price, and currency using Firecrawl.
- **Price Monitoring:** Automatically check tracked product prices.
- **Price History:** View historical price records through interactive charts.
- **Lowest and Highest Price:** View recorded price statistics.
- **Price Drop Alerts:** Receive email notifications when a product's price decreases.
- **Product Management:** Remove tracked products with a confirmation dialog.
- **Scheduled Price Checks:** Automatically check prices daily using Vercel Cron Jobs.
- **Responsive UI:** A clean, user-friendly interface designed for desktop and mobile devices.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| UI Components | Shadcn UI, Lucide React |
| Charts | Recharts |
| Backend | Next.js Server Actions, API Routes |
| Database | MongoDB Atlas, Mongoose |
| Authentication | Auth.js, Google OAuth |
| Web Scraping | Firecrawl |
| Email Notifications | Resend |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## How It Works

1. The user signs in using their Google account.
2. The user submits a product URL.
3. Firecrawl extracts the product title, image, price, and currency.
4. Product details and the initial price record are saved in MongoDB.
5. A scheduled process checks the latest prices of tracked products.
6. The application compares the newly scraped price with the previously stored price.
7. If the price changes, the product information and price history are updated.
8. If the new price is lower, an email notification is sent through Resend.
9. Users can view price history and manage their tracked products.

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
│   │   ├── AddProductForm.tsx
│   │   ├── DeleteProductButton.tsx
│   │   ├── Navbar.tsx
│   │   ├── PriceHistoryChart.tsx
│   │   ├── PriceHistoryDialog.tsx
│   │   ├── SignInButton.tsx
│   │   ├── SignOutButton.tsx
│   │   └── UserMenu.tsx
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── firecrawl.ts
│   │   ├── mongodb.ts
│   │   ├── mongodb-client.ts
│   │   └── resend.ts
│   └── models/
│       ├── PriceHistory.ts
│       └── Product.ts
├── .gitignore
├── components.json
├── next.config.ts
├── package.json
├── tsconfig.json
└── vercel.json
```

## Getting Started

### Prerequisites

Before running the project, make sure you have:

- Node.js installed
- npm installed
- A MongoDB Atlas account
- Google OAuth credentials
- A Firecrawl API key
- A Resend API key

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

CRON_SECRET=your_random_secure_secret
```

Replace the placeholder values with your own credentials.

**Important:** Never commit your `.env` file or expose API keys and secrets publicly.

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
| GET | `/api/auth/[...nextauth]` | Authentication handler |
| GET | `/api/price-check` | Checks tracked product prices |
| GET | `/api/products/[id]/price-history` | Retrieves a product's price history |

The price-check endpoint requires Bearer token authentication using `CRON_SECRET`.

Product addition and deletion are implemented using Next.js Server Actions.

## Database Models

### Product

Stores product information, including:

- Product title
- Product URL
- Product image
- Current price
- Currency
- User ID
- Product metadata

### PriceHistory

Stores historical price information, including:

- Product ID
- Price
- Currency
- Date and time of the price record

Price history is recorded when a product is first added and whenever its price or currency changes.

## Automated Price Monitoring

Pricely uses Vercel Cron Jobs to execute the price-checking endpoint automatically.

Current schedule:

```text
0 3 * * *
```

This runs daily at **03:00 UTC (08:30 AM IST)**.

The scheduled process:

- Fetches tracked products.
- Scrapes their latest prices.
- Compares new prices with stored prices.
- Updates product and price history records when needed.
- Sends email alerts when prices decrease.

The scheduled job is configured for the deployed Vercel application.

## Email Notifications

Pricely uses [Resend](https://resend.com/) to send price-drop notifications.

Each alert includes:

- Product name
- Previous price
- New price
- Amount saved
- Link to the product

## Deployment

Pricely is deployed using Vercel.

**Live Application:** https://pricely-hazel.vercel.app/

To deploy your own instance:

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Configure the Google OAuth authorized redirect URI using your deployment domain.
5. Deploy the application.
6. Verify the Vercel Cron Job configuration.

## Testing

The following application workflows have been tested:

- Google authentication and session persistence.
- Product scraping and product creation.
- MongoDB product and price history storage.
- Price history API and interactive charts.
- Product deletion and associated history cleanup.
- Price-check API authorization.
- Price updates and unchanged-price handling.
- Price-drop email notifications through Resend.
- Production deployment and scheduled Cron Job configuration.

## Future Improvements

- Support for additional e-commerce websites.
- Improved product URL validation and scraping reliability.
- Price prediction and trend analysis.
- User-configurable price-drop thresholds.
- Product search and filtering.
- Enhanced monitoring and security protections.

## Author

**Amruta Gaikwad**

- GitHub: [@amruta7974](https://github.com/amruta7974)

---

*Pricely – Track prices. Save smarter.*