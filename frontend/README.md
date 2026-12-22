# GroupExpense React + Bootstrap Frontend

A React 18 + Bootstrap 5 single-page application for the **GroupExpense** shared expense splitter.

## Features

- **Public Pages**: Landing page, Login, and Account Registration
- **Dashboard**: Overview stats, recent events, and recent activity feed
- **Events**: Create, view, edit, search, and delete group events
- **Participants**: Add/remove participants and track paid, share, and net balances
- **Expenses**: Equal split & individual split calculators, edit/delete, and participant breakdown
- **Settlement**: Debtor/creditor summary badges (`Receive` / `Owes` / `Settled`) and minimal settlement transfer plan
- **Profile**: Update name, phone, and password
- **Demo Mode**: Automatic/optional browser `localStorage` fallback when Apache/MySQL is offline

## Running Locally

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
   By default, Vite proxies `/api` requests to `http://localhost/expense-splitter` (XAMPP Apache).  
   If using PHP's built-in server (`php -S 127.0.0.1:8000` from the project root), create `.env` from `.env.example` and set:
   ```env
   VITE_API_TARGET=http://127.0.0.1:8000
   ```
3. Build for production:
   ```bash
   npm run build
   ```
