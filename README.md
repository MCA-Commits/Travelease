# ✈️ TravelEase – Travel Booking & Management System

\<p align="center">   \<strong>Your Journey, Our Responsibility!\</strong>   \<br/>   Explore destinations, book amazing travel packages, and manage your entire travel experience in one place. \</p>

---

## 🌍 About the Project

**TravelEase** is a modern travel booking web application designed to make travel planning simple, convenient, and organized.

It provides separate **Customer and Admin portals**, allowing customers to explore tour packages, create bookings, make payments, and download invoices, while administrators can efficiently manage packages, customers, bookings, and payment transactions.

## ✨ Key Features

### 👤 Customer Portal

- 🌎 Browse destinations and explore tour packages.
- 🧳 Create and manage travel bookings.
- 📋 View detailed booking information.
- 💳 Make payments using a clearly labelled sandbox checkout.
- ✅ View payment confirmation and payment status.
- 🧾 Access previous invoices and download PDF invoices.
- 👤 Manage personal profile details.

### 🛠️ Admin Portal

- 📦 Manage tour packages and destinations.
- 👥 View and manage customer information.
- 📅 Monitor and manage customer bookings.
- 💰 View all payment transactions.
- 🔍 Search payments by customer name or booking ID.
- 🎯 Filter transactions by payment status.
- 🧾 Inspect payment, booking, and invoice details.
- 📊 Monitor successful, pending, and failed payments.

## 🛠️ Tech Stack

| Technology             | Purpose                          |
| ---------------------- | -------------------------------- |
| ⚛️ React               | Frontend development             |
| ⚡ Vite                 | Frontend build tool              |
| 🧭 React Router        | Navigation and routing           |
| 🟢 Node.js             | Backend development              |
| 🔗 Node.js HTTP Server | API handling                     |
| 🗄️ SQLite             | Database management              |
| 🔐 Bearer Token        | Authentication                   |
| 🛡️ Role-Based Access  | Customer and Admin authorization |

## 🏗️ Application Architecture

TravelEase follows a structured application architecture with separate frontend, backend, database, and authentication responsibilities.

```text
                TRAVELEASE
                    |
          ---------------------
          |                   |
     CUSTOMER PORTAL      ADMIN PORTAL
          |                   |
     React + Vite         React + Vite
          |                   |
          ------- API --------
                    |
              Node.js Server
                    |
              Controllers
                    |
                SQLite DB
                    |
          Authentication & Roles
```

## 📂 Project Modules

| Module              | Description                          |
| ------------------- | ------------------------------------ |
| Authentication      | Secure login and role-based access   |
| Destination         | Explore travel destinations          |
| Tour Packages       | Browse available travel packages     |
| Booking             | Create and manage travel bookings    |
| Payment             | Process sandbox payment transactions |
| Invoice             | Generate and download PDF invoices   |
| Customer Management | Manage customer information          |
| Admin Dashboard     | Centralized application management   |

## 🚀 Getting Started

Follow these steps to run TravelEase locally.

### 1. Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) – Version 22.5 or newer
- npm
- Git

**Note:** Node.js 22.5+ is required because the backend uses the built-in `node:sqlite` module.

### 2. Clone the Repository

```bash
git clone https://github.com/MCA-Commits/Travelease.git
```

### 3. Navigate to the Project Folder

```bash
cd Travelease
```

### 4. Install Dependencies

Install the frontend and backend dependencies using the package files available in their respective directories.

```bash
npm install
```

If your frontend and backend have separate `package.json` files, run `npm install` inside each directory.

### 5. Configure Environment Variables

Create the required `.env` file based on the project's environment configuration.

Add the necessary authentication and server configuration values.

Never upload secret keys or sensitive credentials to GitHub.

### 6. Run the Application

Start the backend and frontend using the scripts defined in their respective `package.json` files.

Open the local Vite development URL displayed in your terminal to access TravelEase.

## 🔐 Security Features

- Bearer-token-based authentication.
- Customer and Admin role-based authorization.
- Customers can access only their own bookings, payments, and invoices.
- Server-side payment amount validation.
- Payment verification before confirming transactions.
- No storage of card numbers or CVV details.
- Duplicate payment prevention.

## 💳 Payment & Invoice Management

TravelEase includes a dedicated payment and invoice management module.

**Payment Features**

- Sandbox payment checkout.
- Transaction status tracking.
- Payment confirmation.
- Secure payment verification.

**Invoice Features**

- Automatic invoice generation after successful payment.
- Unique invoice numbers.
- Booking and customer details.
- PDF invoice downloads.
- Previous invoice history.

*Note: Sandbox payments are for testing purposes and do not represent actual financial transactions.*

## 🎯 Project Objectives

- Simplify the travel booking process.
- Provide a user-friendly travel management experience.
- Improve booking and payment transparency.
- Automate invoice generation.
- Provide efficient administrative management.
- Maintain secure access to customer and transaction information.

## 🔮 Future Enhancements

- Integration with a live payment gateway.
- Email notifications for booking and payment confirmation.
- Advanced travel recommendations.
- Booking analytics and reporting.
- Mobile-friendly enhancements.

## 👩‍💻 Contributors

**Developed as an MCA project.**

TravelEase – Making Travel Booking Easier! ✈️

---

\<p align="center">
&#x20; ⭐ If you find this project interesting, consider giving it a star!
&#x20; \<br/>
&#x20; \<strong>TravelEase – Explore More. Travel Better.\</strong>
\</p>

