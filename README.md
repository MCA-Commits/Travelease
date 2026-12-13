# TravelEase

TravelEase is a travel booking application with public destination pages, customer accounts, package and booking management, sandbox payments, invoices, and an admin portal.

## Modules

- **Public site:** Home, destinations, tour package discovery, and booking entry points.
- **Authentication and profiles:** Registration, login, protected routes, role checks, and profile management.
- **Tour packages:** Browse packages as a customer and manage packages as an admin.
- **Bookings:** Create reservations, review booking details, and manage booking status.
- **Customer dashboard:** Review bookings, profile information, payments, and invoices.
- **Payment and invoice management:** Sandbox checkout, transaction history, payment confirmation, invoice history, and downloadable PDF invoices.
- **Admin portal:** Manage packages, customers, bookings, and payment transactions.

## Tech Stack

- React, Vite, React Router, and Lucide React
- Node.js HTTP API using JavaScript ES modules
- SQLite locally; Turso hosted SQLite in Vercel deployments
- Token-based authentication with customer and admin roles

## Project Structure

```text
api/
  [...path].js             Vercel serverless API entry point
server/
  app.js                    API routing and application logic
  auth.js                   Password hashing and signed session tokens
  db.js                     SQLite/Turso database, schema, and seed data
  controllers/              Payment and invoice request handling
  models/                   Payment and invoice data operations
  routes/                   Payment and invoice API routes
src/
  components/               Shared public, customer, and admin UI
  context/                  Authentication state
  pages/                    Public, customer, and admin pages
  services/                 Frontend API clients
  utils/                    Invoice and ticket PDF helpers
```

## Run Locally

Requires Node.js 22 and npm.

```bash
npm install
npm run server
```

In a second terminal:

```bash
npm run dev
```

The backend listens on port `5000` by default. Local development uses the SQLite database under `server/data/` and seeds demo accounts. The seeded local admin uses `admin@travelease.com` / `Admin@123`; change this before exposing a local deployment publicly.

## Vercel Deployment

The Vercel project is configured with `vercel.json` and the API function at `api/[...path].js`. The hosted database uses Turso so bookings and payments persist across serverless function instances.

Required Vercel environment variables:

- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`
- `TRAVELEASE_ADMIN_PASSWORD`
- `JWT_SECRET`
- `PAYMENT_GATEWAY_SECRET`

The Vercel Marketplace integration supplies the Turso credentials. The other secrets must be set as sensitive environment variables; do not commit them to Git. The hosted admin email defaults to `admin@travelease.com`, and its password is initialized from `TRAVELEASE_ADMIN_PASSWORD` when the database is first seeded.

Deploy from the linked project directory with:

```bash
npx vercel deploy --prod
```

## Payment Sandbox

Checkout is simulated and clearly labelled as a sandbox. Customers can simulate successful, pending, and failed results. Successful payments update the booking and generate an invoice. The application does not collect or store card numbers or CVV values and is not connected to a live payment provider.

## Useful Commands

```bash
npm run dev      # Start the Vite frontend
npm run server   # Start the local Node.js API
npm run build    # Build the frontend
npm run lint     # Run ESLint
npm run preview  # Preview the built frontend
```
