# AI Freelance Marketplace Platform (AI-Lance)

A full-stack freelance marketplace for AI projects and services built with **SQL Server (`AIFreelanceDB`)**, **Node.js (Express)**, and **Next.js**.

The platform supports four user roles:

- **Client:** Post AI projects, review freelancer proposals, hire freelancers, record payments, and leave reviews.
- **Freelancer:** Manage profile, skills, and services, and submit proposals for open projects.
- **Admin:** Manage user account statuses (Active/Suspended) and maintain the AI Skills & Services catalog.
- **Manager:** View live revenue reports, platform fee analytics (10% automatic fee), and freelancer performance.

---

## Project Structure

```text
├── database/   # SQL Server scripts (tables, sample data, triggers, UDFs, views, stored procedures)
├── backend/    # Node.js + Express REST API (runs on port 5001)
└── frontend/   # Next.js web application (runs on port 3000)
```

---

## Prerequisites

Make sure you have the following installed:

- **Node.js** (v18 or higher)
- **Microsoft SQL Server** (Local SQL Server + SSMS, **or** SQL Server running in Docker)

---

## Setup Instructions

### Step 1: Clone the Repository

```bash
git clone https://github.com/Madhuka-Fernando/AI-Lance.git
cd AI-Lance
```

---

### Step 2: Set Up the Database (`AIFreelanceDB`)

1. Open **SQL Server Management Studio (SSMS)** and connect to your SQL Server instance (using **Windows Authentication** on local Windows, or SQL Authentication for Docker).
2. Run the SQL scripts inside the `database/` folder **in this exact order**:
   1. `01_schema_tables.sql` — Creates the database and all 15 tables (3NF).
   2. `02_sample_data.sql` — Inserts sample data (users, projects, proposals, assignments, payments, reviews).
   3. `03_triggers_udfs.sql` — Adds automatic triggers and platform fee/rating functions.
   4. `04_views_procedures.sql` — Adds reporting views and stored procedures.

> **Note for Docker users:** Make sure your SQL Server container is running (`docker start sqlserver`) before starting the backend.

---

### Step 3: Set Up and Run the Backend

1. Open a terminal and go to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file inside `backend/` using **one** of the two options below:

   **Option A — Windows Authentication (Recommended for Local Windows SSMS):**

   ```env
   PORT=5001
   DB_TRUSTED_CONNECTION=true
   DB_SERVER=localhost\SQLEXPRESS
   DB_NAME=AIFreelanceDB
   CORS_ORIGIN=http://localhost:3000
   ```

   _(If you use the default SQL Server instance instead of Express, set `DB_SERVER=localhost`.)_

   **Option B — SQL Server Authentication (For Docker / macOS / Mixed Mode `sa` login):**

   ```env
   PORT=5001
   DB_TRUSTED_CONNECTION=false
   DB_SERVER=localhost
   DB_PORT=1433
   DB_USER=sa
   DB_PASSWORD=your_sql_server_password
   DB_NAME=AIFreelanceDB
   CORS_ORIGIN=http://localhost:3000
   ```

   _(Replace `your_sql_server_password` with your actual SQL Server password.)_

4. Start the backend server:
   ```bash
   npm run dev
   ```
5. **Verify:** Open [http://localhost:5001/api/health](http://localhost:5001/api/health) in your browser. You should see:
   ```json
   { "status": "ok", "database": "AIFreelanceDB" }
   ```

---

### Step 4: Set Up and Run the Frontend

1. Open a **second terminal** and go to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file by copying `.env.example`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5001/api
   ```
4. Start the frontend app:
   ```bash
   npm run dev
   ```
5. **Open the app:** Go to [http://localhost:3000](http://localhost:3000) in your browser.

---

## Demo Accounts

On the `/login` page, you can use the **Quick Fill Demo Credentials** buttons or sign in with these seeded accounts:

| Role           | Email                         |
| :------------- | :---------------------------- |
| **Client**     | `ruwanthi@lankacarehealth.lk` |
| **Freelancer** | `kasun.wijesinghe@ailance.lk` |
| **Admin**      | `priya.nadesan@ailance.lk`    |
| **Manager**    | `sachini.alwis@ailance.lk`    |

---

## Troubleshooting

- **Windows Authentication fails to connect:** Verify `DB_SERVER` in `backend/.env` matches the exact Server Name shown in SSMS (e.g., `localhost\SQLEXPRESS` or `localhost`).
- **Login failed for user `sa` (Option B):** Confirm Mixed Mode Authentication is enabled in SQL Server, double-check `DB_PASSWORD` in `backend/.env`, and restart the backend server.
- **Database connection refused (Option B):** Confirm your local SQL Server service (with TCP/IP enabled on port `1433`) or Docker container is running.
- **Frontend cannot load data:** Confirm the backend is running on port `5001` (`http://localhost:5001/api/health`) and `frontend/.env.local` points to `http://localhost:5001/api`.
