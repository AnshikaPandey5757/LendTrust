# 🛡️ LendTrust — Secure Hyperlocal P2P Lending Platform

### *Trust, Verify, Lend. Powered by Google Gemini.*

LendTrust is a trust-focused, peer-to-peer (P2P) hyperlocal item lending platform designed to make community borrowing safe, transparent, and hassle-free. By combining **Google Gemini AI** with interactive **Leaflet mapping**, secure **Escrow deposit pools**, digital **Lending Agreements**, and a dynamic **Trust Verification System**, LendTrust eliminates the fear of damage, fraud, and loss.

---

## 🚀 Hackathon Highlights (Why LendTrust?)

Hyperlocal lending is often plagued by two main fears: **item damage** and **trust verification**. LendTrust addresses this directly:
1. **AI-Powered Product Inspections:** Gemini 1.5 Flash generates a structured Digital Condition Report before and after renting using image analysis to verify condition integrity.
2. **AI Dispute Arbitration:** When damages occur, Gemini compares the pre- and post-rental reports to automatically decide the financial split of the escrow deposit pool.
3. **Dynamic Trust Score Engine:** Users build credit/repute scores by verifying their identity (Aadhaar/Gov ID, Selfie, College ID, OTP) and successfully completing transactions.

---

## 🌟 Key Features

### 1. 🔍 Hyperlocal Item Discovery (Leaflet Maps)
* Search and filter items (Cameras, Projectors, Camping Gear, VR Headsets, Tools, etc.) near you.
* View interactive map showing items within your radius.

### 2. 🧠 Google Gemini 1.5 Flash Integration
* **AI Condition Scanner:** Performs automated inspections before lending and after returns to detect scratches, cracks, and dents, generating an immutable digital signature of the item's condition.
* **AI Listing Price Advisor:** Analyzes product description, title, and category to recommend daily rates, fair deposits, and replacement values with a logical rationale.
* **AI Dispute Arbitrator:** Acts as a neutral referee. If an item is returned damaged, it automatically evaluates the pre/post condition reports and calculates the exact escrow deduction split.

### 3. 🛡️ Trust & Verification System
* Verification checkmarks: Email verification, Phone OTP, Aadhaar Card / Gov ID, Webcam Selfie matching, and College ID verification.
* Dynamic **Trust Score (10 - 100)**: Calculated in real-time based on verification levels, positive reviews, completed rentals, and pending disputes.

### 4. 📝 Digital Lending Agreements & Escrow
* E-sign contracts directly on screen using the **Signature Pad**.
* A cryptographic **Agreement Hash** is generated and saved on the transaction.
* Security deposit is locked in a secure **Escrow Pool** and automatically refunded upon a clean return, or held during active disputes.

---

## 🛠️ Tech Stack

* **Frontend:** React, TailwindCSS, Vite, Leaflet (Maps), Canvas (Signature Pad)
* **Backend:** Node.js, Express, dotenv
* **AI Layer:** Google GenAI SDK (`gemini-1.5-flash`)
* **Database:** SQLite-like JSON database helper (preloaded for demo)
* **Deployment:** Vercel (Serverless Functions + Static Frontend)

---

## 📂 Project Structure

```
proj2/
├── api/
│   └── index.js           # Vercel Serverless Function entry (wraps Express app)
├── backend/
│   ├── server.js          # Express server with REST API endpoints
│   ├── db.js              # In-memory / JSON file database management
│   ├── db.json            # Seed database values (users, items, transactions)
│   ├── gemini.js          # Google Gemini API integration (Condition, Pricing, Dispute)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # AIScanner, AgreementPad, ChatWindow, Navbar, SafeExchangeMap
│   │   ├── pages/         # Discovery, ItemDetail, Dashboard, TrustProfile, Disputes
│   │   ├── context/       # AppContext (global state management)
│   │   ├── main.jsx
│   │   └── App.jsx
│   ├── tailwind.config.js
│   └── package.json
├── vercel.json            # Vercel deployment configuration
└── README.md
```

---

## ⚙️ Setup & Installation

### 1. Clone the Project
```bash
cd proj2
```

### 2. Configure Environment Variables
Create a `.env` file inside the `backend/` directory:
```bash
# Create backend/.env
GEMINI_API_KEY=your_google_gemini_api_key_here
PORT=5000
```
> **Note:** If no `GEMINI_API_KEY` is provided, the backend will automatically run in **AI Simulation Mode** using realistic local fallbacks so the app remains fully functional for demo reviewers.

### 3. Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 4. Start the Application
You will need to run the backend and frontend concurrently:

* **Start Backend:**
  ```bash
  cd backend
  npm start
  ```
  *(Server runs on http://localhost:5000)*

* **Start Frontend:**
  ```bash
  cd frontend
  npm run dev
  ```
  *(Vite app runs on http://localhost:5173)*

---

## ☁️ Deploy to Vercel (Production)

LendTrust is fully configured for **one-click Vercel deployment**. The frontend is served as a static Vite build, and the backend Express API runs as a **Vercel Serverless Function**.

### Quick Deploy Steps

1. **Push to GitHub** — Ensure the latest code is pushed to your repository.
2. **Import on Vercel** — Go to [vercel.com](https://vercel.com), sign in with GitHub, click **"Add New → Project"**, and import your repo.
3. **Verify Build Settings** — Vercel auto-detects these from `vercel.json`, but confirm:
   | Setting | Value |
   |---|---|
   | Framework Preset | `Other` |
   | Build Command | `cd frontend && npm run build` |
   | Output Directory | `frontend/dist` |
   | Install Command | `npm install && cd backend && npm install && cd ../frontend && npm install` |
4. **Add Environment Variable** — Under **"Environment Variables"**, add:
   - `GEMINI_API_KEY` = `your_google_gemini_api_key`
5. **Click Deploy** 🚀

> **Note:** The Vercel deployment uses an in-memory JSON database (`/tmp/db.json`). Data resets on cold starts, which is ideal for demo purposes. For production persistence, integrate a managed database like Supabase, MongoDB Atlas, or Neon.

---

## 💡 How to Demo / Test the App Flow

1. **Verify Identity:** Go to the **Trust Profile** tab, verify Aadhaar, upload a Selfie, or verify College ID to see the **Trust Score** increase instantly.
2. **List an Item & Get AI Advice:** Go to **Dashboard -> Lend an Item**, type in a product (e.g. *Sony A7 III Camera*), and click **Get AI Suggestion**. The Gemini advisor will recommend prices.
3. **Borrow an Item:** From the **Explore** map/list, select an item. Click **Borrow Now**, sign the **Agreement Pad**, and submit. The security deposit will lock in **Escrow**.
4. **Return & Scan Condition (Clean Return):** From your Dashboard, complete the return. The AI Scanner scans the item condition. Since it's clean, the deposit is instantly refunded to your balance.
5. **Simulate Dispute (Damaged Return):** Start a new rental. Upon return, check the **"Simulate Damage"** box in the AI scanner. Gemini will identify the damage (e.g. cracked lens), lock the Escrow, and open a dispute.
6. **AI Arbitration:** Head to the **Disputes** center, view the dispute, and click **Auto-Arbitrate**. Gemini will parse the condition delta, write a verdict rationale, and divide the security deposit payout.
