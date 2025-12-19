# 📊 Sales Analytics Dashboard

> A Fullstack Business Intelligence (BI) solution for retail, focused on transforming raw data into strategic sales insights.

![Project Status](https://img.shields.io/badge/Status-In_Development-yellow)
![Python](https://img.shields.io/badge/Python-3.12-blue)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![Supabase](https://img.shields.io/badge/Database-PostgreSQL-blue)

## 💼 Business Value

In a competitive retail landscape, scattered spreadsheet data offers little value. This project centralizes the processing of high-volume sales data to answer critical business questions:

1.  **What is the operation's real profit margin?**
2.  **What are the peak hours to optimize staff scheduling?**
3.  **Which product categories drive revenue?**

The application simulates a corporate environment where CSV files (exported from legacy systems/ERPs) are processed via ETL (Python) and visualized in real-time on an interactive Dashboard.

## 🛠️ Tech Stack

Built with a modern, scalable architecture:

### Backend (Processing & API)
-   **FastAPI (Python):** Selected for high performance and asynchronous typing support.
-   **Pandas:** Used for ETL (Extract, Transform, Load), data cleaning, and complex statistical calculations (grouping, time series).
-   **SQLAlchemy:** ORM for secure, object-oriented database interaction.

### Database
-   **Supabase (PostgreSQL):** Robust, cloud-hosted relational database.

### Frontend (Visualization)
-   **Next.js 14 (React):** Framework for optimized rendering and App Router.
-   **Tailwind CSS:** Modern, responsive styling.
-   **Recharts:** Composable charting library for data visualization.
-   **Axios:** Client-Server integration.

---

## 🚀 Key Features

-   **Data Upload & ETL:** `.csv` file processing with automatic backend data validation.
-   **Automated KPI Calculation:**
    -   Gross Revenue.
    -   Net Profit (Sales - Cost).
    -   Profit Margin (%).
-   **Temporal Analysis:** Area chart identifying peak sales volume hours.
-   **Segmentation:** Interactive pie chart for sales distribution by category.

---

## ⚙️ How to Run Locally

### Prerequisites
-   Python 3.10+
-   Node.js 18+
-   Supabase account (or local PostgreSQL)

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# Activate venv:
# Windows: venv\Scripts\activate
# Linux/Mac: source venv/bin/activate

pip install -r requirements.txt