<div align="center">
  <h1>🚀 VAULT 5.0</h1>
  <p><strong>Intelligent Industry 5.0 Dashboard & Business Simulation Engine</strong></p>
</div>

<p align="center">
  VAULT 5.0 is an advanced, full-stack Business Operations & Analytics platform. It natively supports multi-industry workflows (Manufacturing, SaaS, Logistics) and features an integrated AI Analyst to provide predictive insights, interactive chat, and comprehensive financial simulations.
</p>

---

## ✨ Key Features

- 🏭 **Multi-Industry Support:** Core computational models specifically tailored for **Manufacturing**, **SaaS**, and **Logistics**.
- 🧠 **Embedded AI Analyst:** Context-aware AI (using local Llama 3) that analyzes recent history, provides actionable operational recommendations, and offers an interactive chat interface.
- 📊 **Dynamic Dashboards:** Real-time data visualization using Recharts, powered by a sleek, responsive React frontend.
- 🗄️ **Secure Data Persistence:** Robust PostgreSQL database handled via Sequelize ORM for reliable audit trails and historical performance tracking.
- 🎨 **Modern UI/UX:** Built with Tailwind CSS and Framer Motion for beautiful, fluid animations and a premium look and feel.

---

## 🛠️ Technology Stack

**Frontend**
- React 19 (via Vite)
- Tailwind CSS
- Recharts (Data Visualization)
- Framer Motion (Animations)
- Lucide React (Icons)

**Backend**
- Node.js & Express.js
- PostgreSQL & Sequelize (ORM)
- Axios (for AI integration)

**AI Engine**
- Ollama (Local LLM environment)
- Llama 3 (8B parameter model)

---

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [PostgreSQL](https://www.postgresql.org/) (Running locally)
- [Ollama](https://ollama.com/) (With the `llama3:8b` model pulled locally)

> **Note:** To pull the Llama 3 model for the AI Analyst, run `ollama run llama3:8b` in your terminal.

---

## 🚀 Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/ALOK-K-L/VAULT-5.0.git
cd industry5
```

### 2. Backend Setup
```bash
cd server
npm install
```
Configure your environment variables by creating a `.env` file in the `server` directory:
```env
DB_NAME=industry5_db
DB_USER=postgres
DB_PASS=your_postgres_password
DB_HOST=localhost
```

### 3. Frontend Setup
```bash
cd ../client
npm install
```

---

## 💻 Running the Application

You will need to run the **Backend**, **Frontend**, and **Ollama** concurrently.

1. **Start Ollama (AI Engine)**
   Ensure the Ollama application is running on your machine (usually runs on port `11434`).

2. **Start the Backend Server**
   ```bash
   cd server
   npm run dev 
   # Or use 'node server.js'
   ```
   *The server runs on `http://localhost:5000`.*

3. **Start the Frontend Client**
   ```bash
   cd client
   npm run dev
   ```
   *The Vite app typically runs on `http://localhost:5173`.*

---

## 📁 Project Structure

```text
VAULT-5.0/
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── components/     # UI Components (Auth, Dashboard, etc.)
│   │   ├── context/        # React Context (Simulation, Data flow)
│   │   └── ...
│   └── package.json
├── server/                 # Node.js/Express Backend
│   ├── config/             # Database connection setup
│   ├── logic/              # Industry-specific math/business formulas
│   ├── models/             # Sequelize PostgreSQL Schemas
│   ├── routes/             # Express API paths
│   ├── server.js           # Main application entry point
│   └── .env                # Database credentials
├── ai_engine/              # Reserved for modular AI expansions
└── prompts/                # Prompts and system instructions context
```

---

## 🔒 Security

Sensitive files and credentials (like `.env` files containing PostgreSQL credentials and `node_modules`) are securely managed and ignored via `.gitignore` to prevent accidental exposure on GitHub.

---

<div align="center">
  <i>Developed with ❤️ for the future of Industry 5.0.</i>
</div>
