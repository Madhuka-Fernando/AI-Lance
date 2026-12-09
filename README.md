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

### Step 1: Set Up the Database (`AIFreelanceDB`)

1. Open **SQL Server Management Studio (SSMS)** and connect to your SQL Server instance.
2. Run the SQL scripts inside the `database/` folder **in this exact order**:
   1. `01_schema_tables.sql` — Creates the database and all 15 tables (3NF).
   2. `02_sample_data.sql` — Inserts sample data (users, projects, proposals, assignments, payments, reviews).
   3. `03_triggers_udfs.sql` — Adds automatic triggers and platform fee/rating functions.
   4. `04_views_procedures.sql` — Adds reporting views and stored procedures.

> **Note for Local Windows SSMS users:** Ensure **SQL Server Authentication (Mixed Mode)** is enabled for your login (e.g., `sa`) and **TCP/IP** is enabled on port `1433` in SQL Server Configuration Manager.
>
> **Note for Docker users:** Make sure your SQL Server container is running (`docker start sqlserver`) before starting the backend.

<details>
<summary>How to enable Mixed Mode & Port 1433 on Local Windows SSMS (click to expand)</summary>

1. **Enable Mixed Mode:** In SSMS, right-click the server → **Properties** → **Security** → select **SQL Server and Windows Authentication mode** → click **OK**.
2. **Enable `sa` login:** Expand **Security → Logins** → right-click **`sa`** → **Properties** → set a password under **General**, set **Login: Enabled** under **Status** → click **OK**.
3. **Enable TCP/IP on Port 1433:** Open **SQL Server Configuration Manager** → **SQL Server Network Configuration** → **Protocols for SQLEXPRESS** (or MSSQLSERVER) → enable **TCP/IP** → right-click **TCP/IP → Properties → IP Addresses** → under **IPAll**, clear **TCP Dynamic Ports** and set **TCP Port** to `1433`.
4. **Restart SQL Server:** In Configuration Manager → **SQL Server Services** → right-click your SQL Server service → **Restart**.

</details>

---

### Step 2: Set Up and Run the Backend

1. Open a terminal and go to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file by copying `.env.example`:
   ```env
   PORT=5001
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

### Step 3: Set Up and Run the Frontend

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

- **Login failed for user `sa`:** Double-check `DB_PASSWORD` in `backend/.env` and restart the backend server.
- **Frontend cannot load data:** Confirm the backend is running on port `5001` (`http://localhost:5001/api/health`) and `frontend/.env.local` points to `http://localhost:5001/api`.
- **Database connection refused:** Confirm your local SQL Server service or Docker container is running on port `1433`.
