# FindBlood 🩸

> **Find blood. Save lives.**

A Tamil Nadu-focused blood donation and blood availability platform that connects **blood seekers, donors, hospitals, and blood banks**.

---

## 📌 Overview

**FindBlood** streamlines blood discovery across Tamil Nadu during normal and emergency medical situations. The platform prioritizes nearby matching donors and verified hospital blood bank inventories based on medical blood group compatibility, proximity, and urgency.

---

## ✨ Key Features

- **Location-Aware Matching Engine**: Ranks compatible blood donors and blood banks using blood group compatibility rules, district/city proximity, and request urgency.
- **Privacy-First Data Protection**: Masked donor display names and controlled contact mechanisms ("I can help") prevent public exposure of private donor numbers and addresses.
- **Emergency Dispatch Flow**: Prominent `🆘 Need Blood Urgently?` trigger alerting matching nearby donors instantly.
- **Hospital & Blood Bank Inventory Manager**: Real-time blood unit controls with automated timestamp indicators (*"Last updated: X minutes ago"*).
- **In-App Notifications**: Real-time notifications for donors when matching requests open in their area and for seekers when donors respond.
- **Multi-Role Dashboards**: Tailored interfaces for Donors, Seekers, Hospitals/Blood Banks, and Platform Administrators.
- **Tamil Nadu Location Architecture**: Pre-loaded with 38 districts of Tamil Nadu (Chennai, Coimbatore, Salem, Madurai, Tiruchirappalli, Erode, Tiruppur, etc.) built on an extensible `Country` -> `State` -> `District` -> `City` schema.

---

## 🛠 Tech Stack

### Frontend
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS + Custom Healthcare Design System (`#DC2626`, `#991B1B`)
- **Icons**: Lucide React

### Backend
- **Framework**: Python 3.14 + Django 5.2 + Django REST Framework
- **Authentication**: SimpleJWT (JSON Web Tokens)
- **Database**: SQLite (Development) / PostgreSQL (Production)
- **CORS**: Django CORS Headers

---

## 📁 Project Architecture

```text
FindBlood/
├── backend/
│   ├── accounts/          # Custom User model & JWT auth (Donor, Seeker, Hospital, Admin)
│   ├── locations/         # Country -> State -> District -> City location hierarchy
│   ├── donors/            # DonorProfile, availability status, donation records
│   ├── requests/          # BloodRequest, urgency levels (Emergency/Urgent/Normal)
│   ├── hospitals/         # Hospital & BloodBank profiles, live BloodInventory
│   ├── matching/          # Blood group compatibility matrix & proximity scoring engine
│   ├── notifications/     # Notification dispatching system
│   ├── analytics/         # Platform admin metrics & district breakdown APIs
│   ├── findblood/         # Django settings, WSGI, ASGI, URLs
│   ├── manage.py
│   └── seed_data.py       # Tamil Nadu database seeding script
│
└── frontend/
    ├── src/
    │   ├── components/    # Navbar, Footer, NotificationDrawer, AuthModal
    │   ├── context/       # AuthContext provider
    │   ├── services/      # REST API client
    │   ├── types/         # TypeScript interface definitions
    │   ├── views/         # LandingPage, FindBloodPage, CreateRequestPage, Dashboards
    │   ├── App.tsx
    │   └── index.css
    ├── package.json
    └── vite.config.ts
```

---

## 🚀 Quick Start & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py makemigrations accounts locations donors requests hospitals matching notifications analytics
python manage.py migrate

# Seed Tamil Nadu location data, mock donors, hospitals, and emergency requests
python seed_data.py

# Start Django backend server on port 8000
python manage.py runserver 0.0.0.0:8000
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite dev server on port 5173
npm run dev
```

Visit the application at **`http://localhost:5173/`**.

---

## 🔌 API Documentation

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/auth/register/` | `POST` | User Registration (Donor, Seeker, Hospital) |
| `/api/auth/login/` | `POST` | User Login & JWT Token issuance |
| `/api/auth/me/` | `GET/PATCH` | Retrieve or update current user profile |
| `/api/locations/districts/` | `GET` | List Tamil Nadu districts |
| `/api/locations/cities/` | `GET` | Filter cities by district |
| `/api/donors/search/` | `GET` | Search available donors by blood group & district |
| `/api/donors/me/` | `GET/PATCH` | Donor availability status toggle |
| `/api/blood-requests/` | `GET/POST` | List or create blood requests |
| `/api/blood-requests/<id>/respond/` | `POST` | Donor response ("I can help") |
| `/api/matching/` | `GET` | Core matching engine API returning ranked matches |
| `/api/hospitals/inventory/batch-update/` | `POST` | Hospital live inventory unit updater |
| `/api/notifications/` | `GET` | In-app user notifications |
| `/api/admin/analytics/` | `GET` | System metrics & district request breakdown |

---

## 🔒 Privacy & Safety Statement

> **FindBlood is a platform for connecting blood donors, blood seekers, hospitals, and blood banks. It does not provide medical advice or determine medical eligibility for blood donation.**

- Donor contact information is hidden by default.
- Blood donation eligibility is evaluated strictly by qualified healthcare professionals at hospitals.

---

## 📜 License

Distributed under the MIT License. Built for public welfare in Tamil Nadu.


<hr>

<p align="center">
  <a href="https://frozenn.in">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/frozenofcl/Archive/main/frozen-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/frozenofcl/Archive/main/frozen-light.svg">
      <img alt="Frozen" src="https://raw.githubusercontent.com/frozenofcl/Archive/main/frozen-light.svg">
    </picture>
  </a>
</p>

<hr>
