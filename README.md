# Candidate Recruitment Management Portal

A professional, fully dynamic, and fully responsive Candidate Recruitment Management Portal for a consultancy firm. Built with **React JS** (frontend), **Laravel** (REST API backend), and **MySQL** database.

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend | React JS, Bootstrap 5, React Icons, Recharts |
| Backend | Laravel 10 (PHP 8.2), REST API Architecture |
| Database | MySQL / MariaDB |
| Auth | Laravel Sanctum (Token-based) |
| RBAC | Spatie Laravel-Permission |
| Reports | Maatwebsite Excel, DomPDF |
| Notifications | SMTP Email + In-app Database Notifications |

## Project Structure

```
RecruitmentManagement/
├── backend/          # Laravel REST API
│   ├── app/
│   │   ├── Http/Controllers/Api/   # API Controllers
│   │   ├── Models/                 # Eloquent Models
│   │   ├── Services/               # Business Logic Services
│   │   ├── Notifications/          # Notification Classes
│   │   └── Exports/                # Excel/PDF Exports
│   ├── database/
│   │   ├── migrations/             # Database Schema
│   │   └── seeders/                # Seed Data
│   ├── routes/api.php              # API Routes
│   └── resources/views/emails/     # Email Templates
│
└── frontend/         # React JS Application
    └── src/
        ├── components/             # Layout & Common Components
        ├── context/                # Auth Context
        ├── pages/
        │   ├── admin/              # Admin Portal Pages
        │   ├── candidate/          # Candidate Portal Pages
        │   └── public/             # Public Registration Pages
        ├── services/               # API Service Layer
        └── utils/                  # Helper Functions
```

## Setup Instructions

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 18+ & npm
- MySQL/MariaDB

### Backend Setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate

# Configure database in .env
# DB_DATABASE=recruitment_management
# DB_USERNAME=root
# DB_PASSWORD=

# Run migrations and seeders
php artisan migrate:fresh --seed

# Start the server
php artisan serve --port=8000
```

### Frontend Setup

```bash
cd frontend
npm install

# Create .env
# VITE_API_URL=http://localhost:8000/api

# Start dev server
npm run dev
```

### Access the Application

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Frontend (React) |
| http://localhost:8000/api | Backend API |
| http://localhost:5173/login | Admin Login |
| http://localhost:5173/candidate/login | Candidate Login |
| http://localhost:5173/register/:token | Public Registration |

## Demo Credentials

### Admin Portal
| Role | Email | Password |
|------|-------|----------|
| Super Administrator | admin@recruitment.com | password123 |
| HR Administrator | hr@recruitment.com | password123 |
| Recruiter | recruiter@recruitment.com | password123 |

### Candidate Portal
| Email | Password |
|-------|----------|
| rajesh.kumar@example.com | password123 |
| priya.sharma@example.com | password123 |

## Key Features

### Admin/HR Portal
- **Dashboard** - Summary cards, charts, recent registrations, notifications
- **Candidate Management** - CRUD, search, filter, activate/deactivate
- **Registration Links** - Generate, copy, regenerate, enable/disable links
- **Application Management** - Status tracking, interview scheduling, timeline
- **User Management** - Create/edit users with RBAC roles
- **Reports & Analytics** - Excel/PDF export, status & monthly summaries
- **Activity Logs** - Full audit trail

### Candidate Portal
- Dashboard with application status overview
- Profile management with edit capability
- Application tracking with recruitment timeline
- Notification center
- Change password

### Public Registration
- Multi-step form (Personal, Education, Professional, Resume)
- Secure token-based registration links
- PDF resume upload (max 2MB)
- Real-time validation

## API Endpoints

### Public
- `GET /api/public/registration/validate/{token}` - Validate registration link
- `POST /api/public/registration/submit` - Submit registration

### Admin Auth
- `POST /api/admin/auth/login` - Admin login
- `POST /api/admin/auth/logout` - Logout
- `GET /api/admin/auth/me` - Get current user
- `PUT /api/admin/auth/change-password` - Change password

### Admin Resources (Protected)
- `GET/POST/PUT/DELETE /api/candidates` - Candidate CRUD
- `GET/POST/PUT/DELETE /api/registration-links` - Link CRUD
- `GET /api/applications` - List applications
- `POST /api/applications/{id}/update-status` - Update status
- `POST /api/applications/{id}/schedule-interview` - Schedule interview
- `GET/POST/PUT/DELETE /api/users` - User CRUD (RBAC)
- `GET /api/dashboard` - Dashboard data
- `GET /api/reports/*` - Reports & exports

### Candidate Auth
- `POST /api/candidate/auth/login` - Candidate login
- `GET /api/candidate/auth/me` - Get profile
- `PUT /api/candidate/profile` - Update profile

## License

This project is proprietary. All rights reserved.