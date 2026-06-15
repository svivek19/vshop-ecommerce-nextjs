# 🛍️ V-SHOP — Premium Minimalist E-Commerce Platform

Welcome to **V-SHOP**, a high-performance, aesthetically stunning, and modern full-stack e-commerce marketplace built for premium tech gadgets and minimalist desk accessories. Inspired by the clean aesthetics of Apple, Vercel, and Shopify.

---

## ✨ Key Features

- **🎨 Premium UI/UX Design**: Harmonious color palettes featuring a custom **emerald/mint-green theme**, typography (Outfit/Inter), glassmorphism overlay effects, and interactive hover animations.
- **🔍 V-SHOP AI Search Assistant**: Built-in Natural Language Processing (NLP) parser that allows users to query products dynamically using natural descriptions (e.g., *"wireless audio under 15000"*).
- **⚡ Shimmer Loading & Transitions**: Built-in root-level Next.js loading intercepts displaying custom shimmer skeletons, a top progress bar, and a centered brand loading spinner for a seamless feel.
- **🛒 Persistent Cart & Wishlist**: Persistent client-side shopping cart drawer, wishlist collection, and a comparative product-compare shelf powered by Zustand.
- **🔐 Secure Authentication**: NextAuth v5 credentials authentication coupled with App Router middleware to enforce role-based routes.
- **📊 Admin Control Panel CRM**: Admin interface featuring real-time sales trend graphs, user database CRM lists, order status updates, and catalog managers (create/edit products and categories).
- **🔄 Hybrid Database Architecture**:
  - **Production**: Live PostgreSQL server on **Neon Database** using **Drizzle ORM**.
  - **Offline/Fallback**: Seamless automatic fallback to a local JSON database schema (`ecommerce_db.json`) if no Postgres connection string is configured.
- **🔝 Floating Navigation helper**: Smooth scroll-to-top button with interactive bounce animations on hover to navigate long pages.

---

## 🛠️ Tech Stack

- **Core**: Next.js 16 (App Router), React 19, TypeScript
- **Database**: Drizzle ORM, PostgreSQL (Neon Serverless)
- **Styling**: Tailwind CSS v4, PostCSS
- **State**: Zustand (with Persist Middleware)
- **Visuals**: Lucide React, Recharts, Framer Motion
- **Auth**: Auth.js / NextAuth v5
- **Utilities**: jsPDF (Invoice Exporters), React Hook Form, Zod

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies
```bash
git clone <repository-url>
cd ecommerce
npm install
```

### 2. Configure Environment Variables
Create a `.env` (or `.env.local`) file in the root directory and add the following:
```env
DATABASE_URL="postgresql://<user>:<password>@<neon-hostname>/neondb?sslmode=require"
AUTH_SECRET="your_nextauth_auth_secret"
AUTH_TRUST_HOST=true
```
*(If `DATABASE_URL` is omitted, the app automatically falls back to the offline local database).*

### 3. Push Database Schema (for Postgres)
Push table schemas directly to your Neon PostgreSQL instance:
```bash
npx drizzle-kit push --force
```

### 4. Seed Database (500+ Products)
Populate categories, users, and 500+ products into the database:
```bash
npm run db:seed
```

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 🔑 Demo Access Credentials

Use these pre-seeded accounts to explore the client and admin features:

| Role | Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `admin123` | CRM panel, add/edit products, update orders |
| **Customer** | `customer@example.com` | `customer123` | Dashboard, checkout checkout details, addresses |

---

## 📄 License
This project is licensed under the MIT License.
