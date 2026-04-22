# 💰 Expense Tracker — MERN Stack

A full-stack Personal Expense Management System built with **MongoDB, Express, React, Node.js**.

---

## 📁 Project Structure

```
expense-tracker/
├── server/                  ← Express + Node.js backend
│   ├── config/
│   │   └── db.js            ← MongoDB connection
│   ├── middleware/
│   │   └── authMiddleware.js ← JWT verification
│   ├── models/
│   │   ├── User.js          ← User schema (bcrypt hashed password)
│   │   └── Expense.js       ← Expense schema
│   ├── routes/
│   │   ├── authRoutes.js    ← POST /register, POST /login
│   │   └── expenseRoutes.js ← CRUD for expenses (all protected)
│   ├── .env.example         ← Copy this to .env and fill in your values
│   ├── index.js             ← Server entry point
│   └── package.json
│
├── client/                  ← React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.js   ← Global auth state (React Context)
│   │   ├── services/
│   │   │   └── api.js           ← Axios instance + all API calls
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── PrivateRoute.js
│   │   │   └── ExpenseForm.js
│   │   ├── pages/
│   │   │   ├── Register.js
│   │   │   ├── Login.js
│   │   │   └── Dashboard.js
│   │   ├── App.js           ← Routes setup
│   │   ├── App.css          ← All styles
│   │   └── index.js         ← React entry point
│   └── package.json
│
├── package.json             ← Root scripts (runs both servers together)
└── .gitignore
```

---

## ⚙️ Prerequisites

Make sure you have these installed before starting:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | ≥ 18 | https://nodejs.org |
| npm | ≥ 9 | Comes with Node |
| MongoDB Atlas account | free | https://cloud.mongodb.com |

---

## 🚀 Local Setup (Step-by-Step)

### Step 1 — Clone / open the project in VS Code

Open the `expense-tracker` folder in VS Code.

Open the **integrated terminal** with:
```
Ctrl + `   (backtick)   on Windows/Linux
Cmd  + `               on Mac
```

---

### Step 2 — Set up MongoDB Atlas (free cloud database)

1. Go to https://cloud.mongodb.com and create a free account
2. Create a **Free Cluster** (M0)
3. Under **Database Access** → Add a new database user (remember username & password)
4. Under **Network Access** → Add IP Address → Allow access from anywhere (`0.0.0.0/0`)
5. Click **Connect** → **Connect your application** → copy the connection string

It looks like:
```
mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/
```

---

### Step 3 — Create the server `.env` file

In the terminal, navigate to the server folder:
```bash
cd server
copy .env.example .env      # Windows
# OR
cp .env.example .env        # Mac/Linux
```

Open `server/.env` and fill in your values:
```
MONGO_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/expense-tracker?retryWrites=true&w=majority
JWT_SECRET=pick_any_long_random_string_here_like_xK9#mP2@qR7
PORT=5000
CLIENT_URL=http://localhost:3000
```

---

### Step 4 — Install all dependencies

From the **root** `expense-tracker/` folder, run:

```bash
# Install root tools (concurrently)
npm install

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install

# Go back to root
cd ..
```

Or use the shortcut script (runs all three installs in one command):
```bash
npm run install-all
```

---

### Step 5 — Run the project in development mode

From the **root** folder:
```bash
npm run dev
```

This starts **both** servers at once:
- Backend  →  http://localhost:5000
- Frontend →  http://localhost:3000

The browser will open automatically. Any code changes will hot-reload.

---

### Run servers individually (if preferred)

**Backend only:**
```bash
cd server
npm run dev        # uses nodemon — auto-restarts on file changes
# OR
npm start          # plain Node (no auto-restart)
```

**Frontend only:**
```bash
cd client
npm start
```

---

## 🔗 API Endpoints

| Method | URL | Auth? | Description |
|--------|-----|-------|-------------|
| POST | `/api/auth/register` | ❌ | Register a new user |
| POST | `/api/auth/login` | ❌ | Login and receive JWT |
| GET | `/api/auth/me` | ✅ | Get current user info |
| POST | `/api/expenses` | ✅ | Add a new expense |
| GET | `/api/expenses` | ✅ | Get all expenses (supports `?category=Food`) |
| GET | `/api/expenses/summary` | ✅ | Total + per-category breakdown |
| GET | `/api/expenses/:id` | ✅ | Get one expense |
| PUT | `/api/expenses/:id` | ✅ | Update an expense |
| DELETE | `/api/expenses/:id` | ✅ | Delete an expense |

Protected routes require the header:
```
Authorization: Bearer <your_jwt_token>
```

---

## ☁️ Deploy to Render (Free Hosting)

### Deploy the Backend (Node/Express)

1. Push your code to a **GitHub repository**
   - Make sure `.env` is in `.gitignore` (it already is)

2. Go to https://render.com → **New** → **Web Service**

3. Connect your GitHub repo

4. Fill in the settings:
   ```
   Name:            expense-tracker-api
   Root Directory:  server
   Environment:     Node
   Build Command:   npm install
   Start Command:   npm start
   ```

5. Under **Environment Variables**, add:
   ```
   MONGO_URI    = <your Atlas connection string>
   JWT_SECRET   = <your secret key>
   CLIENT_URL   = https://your-frontend-name.onrender.com
   PORT         = 10000   ← Render sets this automatically, but add it anyway
   ```

6. Click **Create Web Service** — Render will build and deploy automatically.

7. Copy the backend URL (e.g. `https://expense-tracker-api.onrender.com`)

---

### Deploy the Frontend (React)

1. Go to https://render.com → **New** → **Static Site**

2. Connect the same GitHub repo

3. Fill in the settings:
   ```
   Name:            expense-tracker-frontend
   Root Directory:  client
   Build Command:   npm install && npm run build
   Publish Dir:     build
   ```

4. Under **Environment Variables**, add:
   ```
   REACT_APP_API_URL = https://expense-tracker-api.onrender.com/api
   ```

5. Click **Create Static Site**

---

### After deployment — update CORS

Go back to your **backend** Render service → Environment Variables and update:
```
CLIENT_URL = https://expense-tracker-frontend.onrender.com
```

Then click **Manual Deploy** → **Deploy latest commit** to redeploy with the new variable.

---

## 🐞 Troubleshooting

| Problem | Fix |
|---------|-----|
| `Cannot connect to MongoDB` | Check MONGO_URI in `.env`; make sure your IP is whitelisted in Atlas |
| `jwt malformed` / `401 errors` | Make sure JWT_SECRET in `.env` matches what was used to sign tokens |
| `CORS error` in browser | Make sure CLIENT_URL in server `.env` matches your React origin exactly |
| `npm run dev` not found | Run `npm install` in the root folder first |
| Port 5000 already in use | Change `PORT=5001` in `server/.env` |
| Render build fails | Check the build logs; usually a missing env variable or wrong root directory |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Database | MongoDB Atlas + Mongoose ODM |
| Backend | Node.js + Express.js |
| Authentication | JWT (jsonwebtoken) + bcryptjs |
| Frontend | React 18 + React Router v6 |
| HTTP Client | Axios |
| Charts | Recharts |
| Hosting | Render (free tier) |
