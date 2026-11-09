# Caleesi — Digital Time Capsule & Transparent Ledger

A lifelong digital companion for a child, serving as an interactive memory vault and transparent financial ledger for parents and godparents.

---

## 📂 Project Structure

This workspace is divided into two separate directories:

* **`/frontend`**: React (TypeScript) + Vite frontend dashboard.
* **`/backend`**: Laravel API backend powered by PostgreSQL.

---

## 🚀 Getting Started

### 1. Backend (Laravel API)
The backend is scaffolded with database schemas for the media time capsule, fund tracking ledger, gift registry, and notifications.

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Start the local development server:
   ```bash
   php artisan serve
   ```
3. Run or refresh migrations:
   ```bash
   php artisan migrate
   ```

* **Database Connection Details**:
  * Engine: PostgreSQL
  * Name: `caleesi`
  * Username: `postgres`
  * Password: `password`

---

### 2. Frontend (React + Vite)
The frontend contains responsive layout cards, event timeline navigation mockups, and a developer console dashboard.

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the client at [http://localhost:5173](http://localhost:5173).

---

## 🛠️ Technology Stack & Dependencies

* **Frontend**: React 19, TypeScript, Vite, Vanilla CSS.
* **Backend**: Laravel 11/12, Sanctum (Auth), PostgreSQL.
* **Storage**: Local filesystem storage (configured in Laravel config).
* **Alert System**: Email notifications.
