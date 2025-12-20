# 🚀 Sales Analytics SaaS (Fullstack BI Solution)

> A Multi-tenant Business Intelligence platform that transforms CSV data into actionable insights, featuring Authentication, User Profiles, and WhatsApp Reporting.

![Project Status](https://img.shields.io/badge/Status-Version_3.0-emerald)
![Stack](https://img.shields.io/badge/Stack-Next.js_|_Python_|_Supabase-blue)
![Auth](https://img.shields.io/badge/Auth-Supabase_Security-orange)

## 💡 About The Project

This project simulates a **SaaS (Software as a Service)** product where managers can upload their daily sales reports (CSV) and instantly receive a visual analysis of their performance.

Unlike simple dashboards, this application implements **Data Isolation**:
* Each user sees only their own data.
* Customizable profiles (Dark/Light mode, Name, WhatsApp).
* Smart reporting directly to the manager's phone.

---

## 📸 Visual Walkthrough

### 1. Onboarding & Security
Secure authentication flow using Supabase Auth. Users can register with their professional details.
| Login Screen | Registration |
|:---:|:---:|
| ![Login](./print/1-login.png) | ![Register](./print/2-register.png) |

### 2. The Dashboard Experience
Once logged in, the user accesses a personalized dashboard.
* **Dynamic Charts:** Switch between Pie, Bar, and Radar views.
* **KPI Drill-down:** Click on any card to see the top 10 contributing transactions.
| Main View (Data Loaded) | KPI Drill-Down (Pop-up) | Chart Options |
|:---:|:---:|:---:|
| ![Dashboard](./print/4-dashboard-full.png) | ![Drill Down](./print/5-kpi-details.png) | ![Charts](./print/6-chart-options.png) |

### 3. Actionable Reporting (WhatsApp Integration)
Data is useless if not shared. The system allows exporting PDF reports and sending executive summaries via WhatsApp.
| Export Options | WhatsApp Message Received |
|:---:|:---:|
| ![Export Modal](./print/7-export-modal.png) | ![WhatsApp](./print/8-whatsapp-msg.png) |
> *The system formats a business summary and opens the WhatsApp API to send it to the registered number.*

### 4. User Profile & Customization
Users can manage their account, update their WhatsApp number for reports, and toggle themes.
| Profile Settings | Dark/Light Mode |
|:---:|:---:|
| ![Profile](./print/9-profile-edit.png) | ![Dark Mode](./print/10-dark-mode.png) |

---

## 🛠️ Tech Stack & Architecture

### Frontend (Next.js 14)
* **Authentication:** Protected routes and session management via Supabase Auth.
* **Styling:** Tailwind CSS with controlled Dark Mode class strategy.
* **Interactivity:** Recharts for data viz, Lucide React for icons.
* **Export Engine:** `jspdf` and `html-to-image` for high-fidelity PDF generation.

### Backend (Python FastAPI)
* **ETL Pipeline:** Pandas for processing CSV uploads and cleaning data formats (Brazilian/US numeric standards).
* **API:** RESTful endpoints serving filtered data based on `user_id`.

### Database (Supabase PostgreSQL)
* **RLS (Row Level Security):** SQL policies ensuring users strictly access their own records.
* **Triggers:** Auto-creation of User Profiles upon registration.

---

## ⚙️ How to Run

1.  Clone the repo.
2.  Setup **Backend**:
    ```bash
    cd backend
    pip install -r requirements.txt
    uvicorn main:app --reload
    ```
3.  Setup **Frontend**:
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
4.  **Environment Variables (.env.local):**
    ```env
    NEXT_PUBLIC_SUPABASE_URL=your_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
    ```

---

## 👨‍💻 Author

Developed by **David Denis**
* [LinkedIn](https://www.linkedin.com/in/daviddenisdev/)
