# Payout Management MVP

A highly secure, high-fidelity Payout Management Portal MVP built with Next.js, featuring rigid role-based permission pathways (RBAC) and full audit trail traceability. 

To ensure continuous service delivery during database outages or offline work, the portal features a **resilient data client** that automatically falls back to an optimized, fast-timeout In-Memory DB ledger if MongoDB Atlas is unreachable.

---

## 🚀 Key Features

*   **Secure Authentication**: Cookie-based HttpOnly JWT session tokens with global Axios interceptors for automatic session invalidation on expiration.
*   **Dual Role Authorization (RBAC)**:
    *   **`OPS` (Operations)**: Registers new vendors, initiates payout requests as `Draft`, and submits requests (`Draft` ➔ `Submitted`).
    *   **`FINANCE` (Finance Controllers)**: Reviews transaction history, approves payouts (`Submitted` ➔ `Approved`), or rejects payouts with mandatory reasoning notes (`Submitted` ➔ `Rejected`).
*   **Transaction Audit Timeline**: Immutable audit logging tracks every state change with chronological visual timelines detailing the operator, status, and precise timestamp.
*   **Payment Mutual Exclusion Form**: Restricts vendor creation to require either valid UPI virtual addresses or traditional Bank Account details (validated with IFSC checking).
*   **Aesthetic UI**: Dark theme glassmorphism utilizing custom smooth toast popups and mobile-responsive drawer menus.

---

## 🛠️ Technology Stack

*   **Framework**: Next.js (App Router, Turbopack) & React
*   **Style Engine**: Tailwind CSS
*   **State Management**: Zustand
*   **Data Fetching**: TanStack React Query (v5) & Axios
*   **Forms & Validation**: React Hook Form, Zod Resolver, and Zod Schemas
*   **Database & ODM**: Mongoose / MongoDB Atlas
*   **Security & Encryption**: JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`

---

## 📂 Project Structure

```text
├── src/
│   ├── app/                      # Next.js App Router (UI Pages & API Handlers)
│   │   ├── api/                  # Backend Route Handlers (Auth, Vendors, Payouts)
│   │   ├── dashboard/            # Core Workspace (Analytics, Vendors, Transactions)
│   │   ├── login/                # Dark Glassmorphic Entry Console
│   │   ├── globals.css           # Styling directives and custom animations
│   │   └── layout.tsx            # Global HTML context providers
│   ├── components/               # Shareable Layouts and UI elements
│   │   ├── ui/                   # Toast alerts, modals, tables, and buttons
│   │   └── providers.tsx         # TanStack Query and Context providers
│   ├── lib/                      # Core Services & Middleware
│   │   ├── db.ts                 # MongoDB Mongoose connector
│   │   ├── db-client.ts          # Resilient Data Fallback Client (Mongoose vs In-Memory)
│   │   ├── jwt.ts                # Token sign & verify routines
│   │   └── middleware.ts         # Secure RBAC & Wrap API Handlers
│   ├── models/                   # Mongoose Database Schemas
│   ├── scripts/                  # DB utilities (Database Seeding)
│   ├── services/                 # Axios API request clients
│   ├── store/                    # Zustand client session state
│   └── validators/               # Shared Zod validation schemas
├── package.json
└── README.md
```

---

## ⚙️ Setup & Installation

### 1. Clone & Install Dependencies
Navigate to your project directory and install the required npm dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root of the project using the structure below:
```ini
# JWT Token Signing Secret
JWT_SECRET=super-secret-key-change-in-production-123

# Live MongoDB Atlas URI (E.g. mongodb+srv://...)
# If left empty, unreachable, or incorrect, the portal automatically 
# activates the In-Memory DB fallback mode instantly.
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net
```

### 3. Seed Demo Accounts
Run the database seeding script to register the preset Operations and Finance evaluators:
```bash
npm run seed
```
*   **Target Output**:
    ```text
    Seeding user database...
    Target database mode: MongoDB Atlas (Live Mongoose)
    ✔ Seeding completed successfully!
    ```

---

## 🔑 Demo Evaluation Credentials

Log in using either of the following preset account credentials depending on the role flows you want to verify:

| Role Account | Email Address | Password | Allowed Capabilities |
| :--- | :--- | :--- | :--- |
| **Operations (OPS)** | `ops@demo.com` | `ops123` | Create vendors, create drafts, submit requests. |
| **Finance (FINANCE)** | `finance@demo.com` | `fin123` | Review transactions, approve transactions, reject transactions. |

---

## 🏃 Running the Application

### Development Mode
Start the development server with hot reloads enabled:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) inside your web browser.

### Production Mode
To evaluate compile integrity, test static performance, or prepare for release deployment:
```bash
# 1. Compile optimized build
npm run build

# 2. Launch production server
npm run start
```

---

## 🧪 Evaluation Workflow Walkthrough

To perform a complete walk-through of the end-to-end Payout Management system:

1.  **Operations Setup**:
    *   Log in as `ops@demo.com` (`ops123`).
    *   Navigate to **Vendors** ➔ Click **Register Vendor**.
    *   Click **Fill UPI Demo** or **Fill Bank Demo** to automatically populate valid, mock-safe payment parameters.
    *   Click **Save Vendor**.
2.  **Initiate Payouts**:
    *   Navigate to **Payouts** ➔ Click **Initiate Payout**.
    *   Choose your new vendor from the drop-down.
    *   Enter an amount (e.g. `12000`) and choose a payment channel (`NEFT`).
    *   Click **Create Payout**. The transaction is created as a `Draft`.
3.  **Submission Approval Cycle**:
    *   On the Payout details worksheet page, click **Submit Request** to push the transaction into the finance controller pipeline (changes status to `Submitted`).
    *   Logout of the OPS account.
4.  **Finance Processing**:
    *   Log in as `finance@demo.com` (`fin123`).
    *   In the **Payouts** registry, select the pending `Submitted` payout request.
    *   Click **Approve Payout** (marks transaction as `Approved`), or click **Reject Payout** (triggers a prompt modal requiring a mandatory rejection statement).
5.  **Audit Traceability**:
    *   Observe the chronological **Audit Trail Timeline** on the transaction worksheet to verify that every state shift lists who conducted the action, what parameters were shifted, and precise timestamps.
