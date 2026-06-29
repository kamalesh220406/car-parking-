# Mall Car Parking Slot Management System 🚗🅿️

A modern full-stack web application built to solve mall parking congestion through automated slot assignment, real-time grid visualization, fee computation, and parking transaction history tracking.

---

## 🛠️ Tech Stack
- **Frontend**: React (Vite) + Lucide Icons + Custom Modern CSS Design Tokens
- **Backend**: Node.js + Express
- **Database**: MySQL (using `mysql2/promise`)

---

## 📋 Database Schema & Business Rules
- **50 Slots**: Auto-seeded on server startup into 5 rows (A1–A10, B1–B10, C1–C10, D1–D10, E1–E10).
- **Automated Slot Allocation**: System assigns the first free slot upon entry.
- **Strict Parking Lock**: Once a slot is assigned to a car, it cannot be changed until exit.
- **Double Entry Prevention**: A vehicle cannot check in twice without exiting first.
- **Billing Rate**: ₹20 per hour, rounded up, with a minimum charge of ₹20.

---

## 🚀 Setup & Installation Instructions

### Step 1: Database Setup
1. Open your MySQL client (MySQL Workbench, phpMyAdmin, or CLI).
2. Create a new database named `parking_db`:
   ```sql
   CREATE DATABASE parking_db;
   ```
3. Run the provided [schema.sql](schema.sql) file to create the `parking_slots` and `parking_records` tables:
   ```bash
   mysql -u root -p parking_db < schema.sql
   ```

---

### Step 2: Backend Setup (/server)
1. Open terminal and navigate to the `/server` directory:
   ```bash
   cd server
   ```
2. Install dependencies (`express`, `mysql2`, `cors`, `dotenv`):
   ```bash
   npm install
   ```
3. Verify or configure your database connection in `server/.env`:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=parking_db
   ```
4. Start the backend server:
   ```bash
   node index.js
   ```
   *The server will run on `http://localhost:5000` and automatically seed the 50 parking slots if they don't exist yet.*

---

### Step 3: Frontend Setup (/client)
1. Open a new terminal window and navigate to the `/client` directory:
   ```bash
   cd client
   ```
2. Install frontend dependencies (`axios`, `react-router-dom`, `lucide-react`):
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and visit `http://localhost:5173`.

---

## 📁 Project Structure

```text
CAR PARKING/
├── schema.sql           # Database creation & SQL tables definition
├── README.md            # Installation guide and project overview
├── server/              # Express backend API
│   ├── index.js         # Main server startup & middleware setup
│   ├── db.js            # MySQL connection pool & automatic slot seeding
│   ├── .env             # Database & server credentials
│   └── routes/          # Express route controllers
│       ├── slots.js     # GET /api/slots
│       ├── entry.js     # POST /api/entry
│       ├── exit.js      # POST /api/exit
│       └── history.js   # GET /api/history
└── client/              # React frontend application
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx      # Router setup & navigation layout
        ├── index.css    # Responsive UI styling & dark navy theme
        └── components/  # Page views & UI components
            ├── Sidebar.jsx
            ├── StatCards.jsx
            ├── ParkingGrid.jsx
            ├── EntryForm.jsx
            ├── ExitForm.jsx
            └── HistoryTable.jsx
```
