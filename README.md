# GroupExpense (Expense Splitter)

A shared expense splitter web application featuring a **PHP + MySQL** backend/API and a **React 18 + Bootstrap 5** single-page frontend.

## Project Structure

- `api/` — JSON API endpoints for auth, dashboard, events, participants, expenses, settlements, and profile
- `config/database.php` — Database connection configuration (defaults to local XAMPP MySQL settings)
- `database/database.sql` — MySQL schema and demo user seed
- `includes/` & `assets/` — Shared PHP helpers, layout templates, CSS, and JS
- `*.php` — Classic server-rendered PHP pages
- `frontend/` — React + Vite + Bootstrap 5 frontend (see [frontend/README.md](frontend/README.md) for frontend setup)

## Quick Start (Local XAMPP)

1. Import `database/database.sql` into MySQL (`group_expense_db`).
2. Update `config/database.php` if your MySQL host, database name, user, or password differs from local XAMPP defaults.
3. Access the PHP app via Apache at `http://localhost/expense-splitter`, or run the React frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   To point the Vite proxy at PHP's built-in server instead of XAMPP Apache, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_TARGET`.
