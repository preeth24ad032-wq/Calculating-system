# 🎓 VTU GPA Tracker

An ultra-modern, full-stack web application designed for **Visvesvaraya Technological University (VTU)** engineering students. Automatically calculates **SGPA**, **CGPA**, and equivalent percentages using official VTU CBCS regulations when students enter their **University Seat Number (USN)**.

---

## 🌟 Key Features

### 1. 🔍 USN Input & Live Results Scraper
- **USN Validation**: Validates the VTU USN format before opening the portal scraper.
- **Portal Results Retrieval**:
  - Connects to VTU's results portal (`results.vtu.ac.in`) using a CAPTCHA for each available examination cycle.
  - Results are shown only after a marks card is retrieved; unavailable live results are not replaced with generated student records.
- **Multi-Cycle Live Scraper**: Collects marks cards across the examination cycles listed by VTU. Each cycle uses its own portal CAPTCHA; cycles without a published result can be skipped. Subject codes and names are preserved from the portal; matching scheme entries supply credits where available.
- **Cycle-by-Cycle Progress**: Shows collected and skipped examination cycles.

### 2. 🧮 Official VTU CBCS Calculation Engine
- **SGPA Formula**:
  $$\text{SGPA} = \frac{\sum (C_i \times GP_i)}{\sum C_i}$$
  - $C_i$: Course Credits (1 to 4 credits)
  - $GP_i$: Grade Points earned (0 to 10)
  - Properly accounts for 'F' grades (0 GP, credits retained in denominator).
- **CGPA Formula**:
  $$\text{CGPA} = \frac{\sum (C_{\text{sem}} \times \text{SGPA}_{\text{sem}})}{\sum C_{\text{total}}} = \frac{\sum (C_i \times GP_i)}{\sum C_i}$$
- **VTU Percentage Equivalency**:
  - **Official VTU CBCS Notification**: $\text{Percentage (\%)} = (\text{CGPA} - 0.75) \times 10$
  - **AICTE Standard Formula**: $\text{Percentage (\%)} = \text{CGPA} \times 9.5$
  - Seamless 1-click toggle to switch between formulas.
- **Degree Award Classification**:
  - $\text{CGPA} \ge 7.75$: **First Class with Distinction (FCD)**
  - $6.75 \le \text{CGPA} < 7.75$: **First Class (FC)**
  - $5.75 \le \text{CGPA} < 6.75$: **Second Class (SC)**
  - $4.00 \le \text{CGPA} < 5.75$: **Pass Class**

### 3. 📊 Results Dashboard & Interactive Grade Card
- **Prominent Metrics Banner**: Large bold CGPA, Percentage, Earned Credits, Distinction badge, and Backlog indicators.
- **Semester Tabs**: Switch effortlessly between Semester 1 through Semester 8 with SGPA badges right on each tab.
- **Interactive Subject Table**:
  - Displays: Subject Code, Subject Title, Credits, CIE (/50), SEE (/50), Total Marks (/100), Grade, Grade Points, and Weighted Score ($C_i \times GP_i$).
  - **Live Reactive Recalculation**: Edit any CIE/SEE mark, credit, or grade dropdown and see your SGPA and CGPA recalculate instantaneously!
  - **Add Custom Subject Modal**: Add additional or backlog subjects anytime.
- **SGPA Progression Trend Chart**: Recharts area graph tracking academic performance over time alongside your cumulative CGPA line.

### 4. 📄 Official VTU Grade Card PDF Exporter
- One-click **"Download Grade Card PDF"** button.
- Generates a vector-quality VTU Academic Transcript PDF (`jspdf` + `jspdf-autotable`):
  - Visvesvaraya Technological University Belagavi official styling in VTU Royal Navy & Gold.
  - Student USN, College Name, Branch, and Scheme.
  - Clean semester tables with credits, internal/external marks, grades, and grade points.
  - Verification signature line, date, and academic disclaimer.

### 5. 🛠️ Manual Entry Mode (Fallback & Simulator)
- If a student prefers manual entry or auto-fetch is bypassed:
  - Select CBCS Scheme (2022 NEP, 2021, 2018), Engineering Branch (CSE, ISE, ECE, EEE, AIML, ME, CV), and number of semesters.
  - 1-Click **"Load VTU Syllabus Template"** pre-loads authentic university course codes (e.g. `21CS31`, `21CS32`, `21CSL35`) with official credits.

### 6. 🎯 Target CGPA Simulator ("What-If" Planner)
- Enter your desired graduation CGPA (e.g. `8.50`).
- The simulator computes the exact required average SGPA in future semesters, with feasibility indicators (*Achievable*, *Moderate*, *High Effort*, or *Impossible*).

### 7. 🎨 VTU Design & Mobile Responsiveness
- Styled in authentic VTU colors: Deep Royal Navy (`#0F2B5C`), Sapphire Blue (`#2563EB`), and Gold (`#F59E0B`).
- Modern glassmorphic cards, smooth micro-interactions, confetti celebrations on high CGPA, and Dark / Light theme toggle.

---

## 🏗️ Architecture & Technology Stack

```
vtu-gpa-tracker/
├── client/                     # Frontend (React 19 + Vite 8 + Tailwind CSS v4)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx              # Navbar with VTU insignia, dark mode, modal buttons
│   │   │   ├── USNInputSection.jsx     # USN search and validation
│   │   │   ├── MetricsDashboard.jsx    # CGPA, VTU %, Credits, Class standing cards
│   │   │   ├── SemesterView.jsx        # Semester switcher & editable grade card table
│   │   │   ├── SgpaTrendChart.jsx      # Recharts academic progression graph
│   │   │   ├── TargetGpaPlanner.jsx    # "What-If" simulator modal
│   │   │   ├── GradingSystemModal.jsx  # VTU CBCS regulations & formulas guide
│   │   │   ├── ManualMode.jsx          # Manual entry & branch syllabus preloader
│   │   │   └── Footer.jsx              # Ethical & legal disclaimer
│   │   ├── utils/
│   │   │   └── pdfExport.js            # jsPDF vector grade transcript generator
│   │   ├── App.jsx                     # State management & reactive recalculation
│   │   ├── index.css                   # Custom VTU mesh, typography & Tailwind styles
│   │   └── main.jsx
│   ├── vite.config.js                  # Vite config with @tailwindcss/vite & API proxy
│   └── package.json
│
├── server/                     # Backend API (Node.js 24 + Express + Native SQLite)
│   ├── src/
│   │   ├── services/
│   │   │   ├── calculator.js           # Official VTU CBCS SGPA/CGPA/Percentage formulas
│   │   │   ├── academicEngine.js       # VTU colleges, branches & CBCS syllabus presets
│   │   │   └── vtuScraper.js           # Live results portal scraper connector
│   │   ├── routes/
│   │   │   └── results.js              # API routes: GET /results, POST /calculate, etc.
│   │   └── index.js                    # Express app entrypoint (port 5000)
│   └── package.json
│
├── package.json                # Root monorepo scripts (concurrently dev runner)
└── README.md                   # Complete documentation
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18 or higher; Node 22/24 recommended)
- npm

### 1. Run Locally (One Command)
Clone or open the project folder in your terminal, then run:

```bash
# Run both Backend (Port 5000) and Frontend (Port 5173) simultaneously:
npm run dev
```

Then open your browser to **http://localhost:5173/**.

### 2. Run Independently

#### Backend:
```bash
cd server
npm install
npm start
# Server listens on http://localhost:5000
```

#### Frontend:
```bash
cd client
npm install
npm run dev
# Vite runs on http://localhost:5173
```

---

---

## 🌐 Production Deployment Guide

### Option 1: Frontend on Vercel / Netlify & Backend on Render / Railway

#### Deploy Backend to Render:
1. Connect your GitHub repository to [Render.com](https://render.com).
2. Choose **Web Service**.
3. Set **Root Directory**: `server`
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `npm start`
6. Add environment variable: `PORT = 5000`. Render will assign a public URL (e.g. `https://vtu-gpa-api.onrender.com`).

#### Deploy Frontend to Vercel:
1. Connect repository to [Vercel](https://vercel.com).
2. Set **Root Directory**: `client`
3. Set **Framework Preset**: `Vite`
4. Add environment variable in Vercel:
   - `VITE_API_URL = https://vtu-gpa-api.onrender.com`
5. Click **Deploy**.

---

## ⚖️ Ethical & Legal Disclaimer

> **Educational Use Notice:**  
> VTU GPA Tracker is an independent academic utility designed solely for educational calculation and academic tracking purposes for students of Visvesvaraya Technological University (VTU).  
> - All grading calculations strictly comply with official VTU CBCS regulations.  
> - We do not store, harvest, or sell sensitive student personal data.  
> - "Visvesvaraya Technological University" and "VTU" are trademarks of the university. This application is not an official university publication.
