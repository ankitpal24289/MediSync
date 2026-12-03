# MediSync — Smart Healthcare Appointment & Scheduling System

> **College Major Project**  
> Full-Stack MERN Architecture (React 19 + Express + Node.js + MongoDB + Socket.IO)

---

## 📌 Project Overview

**MediSync** is an intelligent, full-stack healthcare scheduling ecosystem designed to connect **Patients**, **Doctors**, and **Clinic Administrators**. It solves outpatient overcrowding and scheduling chaos through:

- **Zero-Conflict Appointment Booking**: Comprehensive validation preventing double-booking and overlapping appointments.
- **Dual Consultation Modes**: Seamless switching between Telehealth/Online Consultation and In-Person Clinic Visits.
- **Dynamic Digital Token Queue System**: Sequential clinic tokens per doctor/session with live serving status and estimated wait times.
- **Smart Recommendations**: Explainable symptom-to-specialization navigation and smart slot suggestions.
- **Role-Based Portals**: Dedicated, protected dashboards for Patients, Doctors, and Administrators with JWT security.

---

## 🔑 Demo Accounts (Ready to Test)

The database automatically seeds multi-specialty doctors, patients, and system administrators upon startup:

| Role | Email Address | Password | Clinical Specialization / Details |
| :--- | :--- | :--- | :--- |
| **Patient** | `patient@medisync.com` | `Patient@123` | John Doe (Blood Group: O+, Allergies: Penicillin, Peanuts) |
| **Doctor (Cardiology)** | `doctor@medisync.com` | `Doctor@123` | Dr. Sarah Jenkins (12 yrs exp, ₹600 Online / ₹800 Offline) |
| **Doctor (Dermatology)** | `dr.vance@medisync.com` | `Doctor@123` | Dr. Marcus Vance (9 yrs exp, ₹450 Online / ₹550 Offline) |
| **Doctor (Pediatrics)** | `dr.sharma@medisync.com` | `Doctor@123` | Dr. Priya Sharma (14 yrs exp, ₹400 Online / ₹500 Offline) |
| **Doctor (Neurology)** | `dr.kim@medisync.com` | `Doctor@123` | Dr. David Kim (16 yrs exp, ₹750 Online / ₹950 Offline) |
| **Doctor (General)** | `dr.miller@medisync.com` | `Doctor@123` | Dr. Robert Miller (8 yrs exp, ₹350 Online / ₹450 Offline) |
| **Doctor (ENT - Pending)**| `dr.turner@medisync.com` | `Doctor@123` | Dr. Alex Turner (Pending Administrator Approval test case) |
| **Admin** | `admin@medisync.com` | `Admin@123` | MediSync System Administrator |

*Tip: The Login page also features **1-Click Quick Demo Login buttons** to switch between accounts instantly.*

---

## 🏗️ Clean Project Architecture

```
medisync/
├── backend/
│   ├── config/             # Database connection & third-party config
│   │   └── db.js           # Mongoose MongoDB connection
│   ├── controllers/        # Business logic controllers
│   │   ├── authController.js    # Register, login, getMe, user profile
│   │   ├── patientController.js # Medical records, allergies, address
│   │   └── doctorController.js  # Specialty, rates, discovery, admin approval
│   ├── middleware/         # Security & error handling
│   │   ├── authMiddleware.js # protect (JWT) & authorize (RBAC)
│   │   └── errorMiddleware.js# 404 handler and error boundary
│   ├── models/             # Mongoose schemas
│   │   ├── User.js         # User model with bcrypt password hashing
│   │   ├── Patient.js      # Patient medical profile referencing User
│   │   ├── Doctor.js       # Doctor practice profile referencing User
│   │   └── Specialization.js# Medical disciplines & keywords
│   ├── routes/             # RESTful API route definitions
│   │   ├── authRoutes.js   # /api/auth endpoints
│   │   ├── patientRoutes.js# /api/patients endpoints (profile, list)
│   │   ├── doctorRoutes.js # /api/doctors endpoints (search, filters, admin verify)
│   │   └── healthRoutes.js # /api/health probe & DB connectivity check
│   ├── services/           # Queue algorithms, slot generators, recommendations
│   ├── utils/              # Helper utilities & validation rules
│   │   ├── generateToken.js# JWT token signing
│   │   └── seedData.js     # Multi-specialty demo doctors & users seeder
│   ├── .env                # Local environment variables
│   ├── .env.example        # Environment template
│   ├── package.json        # Backend dependencies & scripts
│   └── server.js           # Express app, Socket.IO & HTTP server
│
├── frontend/
│   ├── src/
│   │   ├── assets/         # Static assets and icons
│   │   ├── components/     # Reusable UI components & layouts
│   │   │   └── common/     # Navbar (with Find Doctors & Profiles), Footer, StatusBadge
│   │   ├── context/        # React Context (AuthContext with JWT persistence)
│   │   ├── hooks/          # Custom hooks (useHealthCheck)
│   │   ├── layouts/        # Layout wrappers (MainLayout)
│   │   ├── pages/          # Application views
│   │   │   ├── patient/    # PatientDashboard.jsx, PatientProfilePage.jsx
│   │   │   ├── doctor/     # DoctorDashboard.jsx, DoctorProfilePage.jsx
│   │   │   ├── admin/      # AdminDashboard.jsx, AdminDoctorsPage.jsx
│   │   │   ├── DoctorsPage.jsx       # Doctor directory with specialty/mode filters
│   │   │   ├── DoctorDetailPage.jsx  # Detailed doctor portfolio & consultation rates
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── AboutPage.jsx
│   │   │   ├── UnauthorizedPage.jsx (403)
│   │   │   └── NotFoundPage.jsx (404)
│   │   ├── routes/         # AppRoutes & ProtectedRoute (RBAC guard)
│   │   ├── services/       # Axios API client with interceptors (api.js)
│   │   ├── utils/          # Constants and helpers
│   │   ├── App.jsx         # App root component
│   │   ├── index.css       # Tailwind CSS v4 styling
│   │   └── main.jsx        # React DOM client entry
│   ├── .env                # Frontend environment variables
│   ├── .env.example        # Frontend environment template
│   ├── vite.config.js      # Vite configuration with proxy
│   └── package.json        # Frontend dependencies
│
└── package.json            # Root workspace scripts (concurrent execution)
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or higher (v26.x supported)
- **MongoDB**: Local MongoDB community service running on port `27017` or MongoDB Atlas URI

### Quick Start (Run Both Frontend and Backend Concurrently)

1. Clone or navigate to the repository:
   ```bash
   cd d:\pbl
   ```

2. Run the concurrent development server:
   ```bash
   npm run dev
   ```

   - **Frontend App**: [http://localhost:5173](http://localhost:5173)
   - **Backend API**: [http://localhost:5000](http://localhost:5000)
   - **Health Probe**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🚦 Verified Development Phases

- [x] **Phase 1: Project Setup, Architecture & MongoDB Connection**
- [x] **Phase 2: Authentication and Role-Based Access Control (RBAC)**
- [x] **Phase 3: Patient and Doctor Profiles & Doctor Discovery**
  - Patient clinical profile management (blood group, allergies, emergency contact, chronic history, address)
  - Doctor practice management (specialization, degrees, clinic location, online & in-clinic fees, slot intervals)
  - Public & Patient Doctor Search with specialty, consultation mode, and fee filtering
  - Detailed Doctor Profile page with ratings and reviews
  - Admin Doctor Verification console with instant Approve/Reject actions
  - Multi-specialty safe demo dataset seeded across Cardiology, Dermatology, Pediatrics, Neurology, Orthopedics, General Medicine, and ENT
- [x] **Phase 4: Doctor Availability & Scheduling Engine**
  - Mongoose `Availability` & `Appointment` models with double-booking prevention indices
  - Algorithmic Slot Generator (`slotService.js`) with minute-accurate math, break period exclusion, leave calendar filters, and cross-booking conflict detection
  - Doctor Availability Management console (`/doctor/availability`) for weekly recurring shifts, breaks, and date blocks
- [x] **Phase 5: Core Appointment System (Booking, Rescheduling, Cancellation)**
  - Two-layer double booking prevention (compound index on `{ doctor: 1, date: 1, 'timeSlot.startTime': 1, status: 1 }` + runtime active appointment queries)
  - Interactive multi-step checkout (`BookAppointmentPage.jsx` at `/book-appointment/:doctorId`) with live slot reservation, clinical symptom notes, and payment mode choice
  - Sequential OPD clinic token assignment (`tokenNumber`) per doctor/session for offline consultations
  - Encrypted telehealth video room link generation (`meetingLink`) for online appointments
  - Patient Appointment Management portal (`MyAppointmentsPage.jsx` at `/my-appointments`) with Upcoming/Completed/Cancelled tabs and search
  - Patient Rescheduling engine (`RescheduleModal.jsx`) linking to the live `SlotPicker`
  - Appointment Cancellation engine (`CancelAppointmentModal.jsx`) with preset reasons and refund simulation
  - Doctor Appointment Management console (`DoctorAppointmentsPage.jsx` at `/doctor/appointments`) with date/status filters, patient vitals & allergy display, and one-click "Mark Completed", "Mark No-Show", or "Cancel" controls
- [x] **Phase 6: Online Video Consultation & Digital Clinic Queue Token System**
  - Mongoose `Queue` model tracking live session state, current serving token, and call history per doctor and clinic date
  - Outpatient Digital Queue API (`/api/queue`) with real-time Socket.IO room broadcast (`queue:updated`)
  - Live Digital Clinic Queue portal (`ClinicQueuePage.jsx` at `/queue/:appointmentId`) displaying **Now Serving: #X**, **Your Token: #Y**, **Patients Ahead**, and **Estimated Waiting Time**
  - Web Audio API acoustic chime notification synthesized whenever a new token is called
  - Doctor Outpatient Queue Console for calling the next patient, recalling specific tokens, pausing/resuming queue, and marking completed or no-show
  - Telehealth Online Consultation Room (`ConsultationRoomPage.jsx` at `/consultation/:appointmentId`) with WebRTC camera & microphone controls, audio/video toggles, and live countdown timer
  - Clinical prescription & consultation notes console allowing doctors to record Rx medications and diagnosis notes with instant real-time synchronization to patient records
- [x] **Phase 7: Payment Sandbox Integration (Razorpay Test Mode & Pay-at-Clinic)**
  - Mongoose `Payment` model tracking transactions, gateway receipts, order IDs, status (`pending`, `successful`, `failed`, `refunded`), methods (`upi`, `card`, `netbanking`, `cash_at_clinic`), and audit trails
  - Strict security policy: credit card numbers, CVVs, and sensitive payment credentials are never stored in MongoDB or sent across backend database channels
  - Backend payment API (`/api/payments`) supporting:
    - Order generation (`POST /api/payments/create-order`) simulating Razorpay Test Mode with key ID and receipt tags
    - Signature verification and settlement (`POST /api/payments/verify`) with instant appointment payment status transition
    - Pay-at-Clinic registration (`POST /api/payments/pay-at-clinic`) generating pending cash-at-desk vouchers
    - Doctor/Receptionist clinic payment desk settlement (`PUT /api/payments/:id/settle`)
    - Refund processing with audit logging (`POST /api/payments/:id/refund`)
    - Patient billing history and metrics (`GET /api/payments/patient-history`)
    - Doctor revenue and daily trend aggregation for Recharts (`GET /api/payments/doctor-earnings`)
    - Platform-wide financial reporting for Admin (`GET /api/payments/admin-all` & `/api/payments/admin/all-payments`)
  - Interactive multi-tab Sandbox Payment Modal (`PaymentModal.jsx`) supporting UPI (VPA input & fast QR simulation), Debit/Credit Cards (sandbox validation & CVV check), Net Banking (bank selector), and Pay-at-Clinic
  - Patient Billing & Invoices Portal (`PatientPaymentsPage.jsx` at `/patient/payments`) with summary KPI cards (Total Spent, Invoices, Refunds), searchable transaction history, status badges, and Printable Thermal Tax Invoice Receipt modal
  - Doctor Earnings & Revenue Dashboard (`DoctorEarningsPage.jsx` at `/doctor/earnings`) with revenue metrics (Total, Today, Online vs Clinic, Pending Desk collections), interactive Recharts revenue trend bar chart, and desk collection settlement button
  - Updated patient & doctor navigation menus and dashboard action cards to directly link to billing and earnings consoles
- [x] **Phase 8: Feedback, Reviews, Notifications & Slot Waitlist**
  - Mongoose `Feedback` model linking completed appointments, patients, and doctors with multi-criteria ratings (Overall 1–5 stars, Communication, Professionalism), verified patient testimonials, and doctor replies
  - Strict review authorization: only patients with completed appointments (`status === 'completed'`) can submit reviews; prevents duplicate submissions per appointment
  - Automatic doctor rating recalculation: dynamically computes average rating (`ratingAvg`) and total review counts on the `Doctor` record upon each review submission
  - Doctor review management console (`DoctorFeedbackPage.jsx` at `/doctor/feedback`) for reviewing patient testimonials and publishing verified doctor responses
  - Public Doctor Reviews component (`DoctorReviews.jsx`) on the doctor profile displaying average rating scorecards, star distribution bars (5-star down to 1-star), verified visit badges, and doctor replies
  - Mongoose `Notification` model and `notificationService.js` for persistent in-app alerts and real-time Socket.IO private room broadcasts (`notification:new`)
  - Interactive Notification Center (`NotificationDropdown.jsx` in `Navbar.jsx`) with live unread badge, relative timestamps ("2m ago"), audio chime via Web Audio API, and mark-all-read controls
  - Event-driven notifications wired across system:
    - Appointment booked/confirmed -> alerts doctor and patient
    - Appointment cancelled -> alerts parties and triggers waitlist release
    - Appointment completed -> prompts patient with feedback request alert
    - Payment verified / desk settled -> alerts patient with invoice receipt
    - Outpatient queue token called -> alerts patient that their turn has arrived
  - Mongoose `Waitlist` standby engine (`Waitlist.js` and `/api/waitlist`) managing queue positions when doctor slots are 100% full
  - Interactive Standby Waitlist modal (`WaitlistModal.jsx`) embedded in `SlotPicker.jsx` for choosing preferred time of day (Morning/Afternoon/Evening/Any)
  - Automatic Waitlist Slot Release: when an appointment is cancelled, the system automatically finds the earliest waiting patient, marks status `notified`, and delivers an immediate notification alert
- [x] **Phase 9: Smart Recommendations (Symptom-to-Specialty & Optimal Slots)**
  - Rule-based keyword matching service (`backend/services/recommendationService.js`) matching natural language symptoms across 8 major medical specializations (Neurology, Cardiology, Dermatology, Orthopedics, Pediatrics, General Physician, ENT, Psychiatry)
  - Explainable confidence scoring algorithm calculating match percentages and highlighting exact trigger keywords (e.g. `#headache`, `#migraine`, `#chest-pain`)
  - Dynamic discovery linking matching specialties directly to active, verified doctors in the MongoDB database
  - Prominent Non-Diagnostic Medical Disclaimer explicitly included in all API responses and UI panels, adhering to strict healthcare compliance (recommendations serve strictly as appointment scheduling navigation, not clinical diagnosis)
  - Optimal Smart Slot Recommendation Engine (`recommendSmartSlots`) scanning 7-day doctor availability with multi-criteria slot scoring (+40 for time preference match, +15 for mid-session prime hours, +14 date proximity)
  - Slot labeling: Top recommendations tagged "Best Match", "Prime Match", "Alternative Time", or "Convenient Option"
  - Natural Language Symptom Assistant UI (`SymptomToSpecialty.jsx`) with quick symptom chips, confidence meters, matched specialist cards, and direct 1-click booking
  - Interactive Smart Slot Ribbon (`SmartSlotRibbon.jsx`) embedded in `SlotPicker.jsx` with instant time filter pills (Any, Morning, Afternoon, Evening) for fast 1-click slot selection
  - Doctor Directory Mode Switcher in `DoctorsPage.jsx` allowing users to toggle seamlessly between standard Doctor Directory and Smart Symptom Assistant (supported via `/doctors?mode=symptoms`)
  - Home Page Quick Action CTA and roadmap status updates
- [x] **Phase 10: Admin Dashboard Analytics (Recharts), Testing & Deployment**
  - Production-ready Admin Management Console (`AdminDashboard.jsx` at `/admin/dashboard`) with real-time KPI metrics (Gross Platform Revenue, Appointment Fulfillment, Active Patients, Verified vs Pending Doctors, and Satisfaction Rating)
  - Interactive Recharts Visualizations:
    - 6-Month Revenue & Consultation Volume Area Chart with custom tooltips and multi-axis gradients
    - Consultation Mode Share Donut/Pie Chart comparing Online Telehealth vs In-Clinic OPD Visits
    - Clinical Specialization Volume Horizontal Bar Chart
    - Appointment Fulfillment Status Distribution Donut Chart (Completed, Scheduled, Cancelled, No-Show)
  - Patient Directory Management portal (`AdminPatientsPage.jsx` at `/admin/patients`) with search by name/email/blood group, medical allergy summaries, and historical visit counts
  - Global Appointments Audit portal (`AdminAppointmentsPage.jsx` at `/admin/appointments`) with status and consultation mode filters, search by token number, and Administrative Cancellation controls
  - Feedback & Review Moderation portal (`AdminFeedbackPage.jsx` at `/admin/feedback`) with review deletion, doctor response inspection, and automatic doctor rating recalculation
  - Doctor Credential Verification portal (`AdminDoctorsPage.jsx` at `/admin/doctors`) approving/rejecting medical licenses and setting active practice status
  - Admin navigation links integrated into top navigation bar and user dropdown menu
  - 100% automated test coverage across all 10 phases

---

## 💳 Payment Architecture & Real Bank Account Settlement Guide

### 1. How Payments Are Handled in MediSync Today (Sandbox Mode)
In development and college project demonstration mode, MediSync uses **Razorpay Test/Sandbox Mode** and a local **Pay-at-Clinic** workflow:
1. **Order Creation**: The client requests an order token via `POST /api/payments/create-order`.
2. **Sandbox Payment Modal**: Patients test payments via UPI (virtual VPA/QR), Cards (test OTPs), Net Banking, or Pay-at-Clinic.
3. **Cryptographic Verification**: Signatures are verified via `POST /api/payments/verify`, recording a structured `Payment` document in MongoDB and confirming the appointment without charging real money.
4. **Data Security**: Sensitive credit card numbers and CVVs are **never stored** in the MongoDB database.

---

### 2. How Real Payments Land Directly in Your Bank Account (Production Setup)
When deploying MediSync to production to collect real money from patients, payments flow directly into your registered bank account via the following automated mechanism:

```
[ Patient Pays via UPI / Card ]
              ↓
  [ Payment Gateway (Razorpay) ]  ← Authenticates & captures transaction
              ↓
   [ Escrow / Merchant Balance ]   ← Held securely in Razorpay nodal account
              ↓
 [ Automated Daily Settlement ]    ← Razorpay initiates NEFT / RTGS transfer
              ↓
 [ YOUR PERSONAL / BUSINESS BANK ACCOUNT ] (T+1 or T+2 Days)
```

#### Step-by-Step Production Configuration:
1. **Create a Merchant Account**:
   - Register at [Razorpay.com](https://razorpay.com) or [Stripe.com](https://stripe.com).
   - Complete KYC verification by providing your **PAN Card**, **Aadhaar**, and the **Bank Account Details** (Account Number and IFSC Code) where you want patient funds deposited.
2. **Retrieve Production API Keys**:
   - In the Razorpay Dashboard, switch from **Test Mode** to **Live Mode**.
   - Generate your `RAZORPAY_KEY_ID` (starts with `rzp_live_...`) and `RAZORPAY_KEY_SECRET`.
3. **Configure MediSync Environment Variables**:
   In `backend/.env`:
   ```env
   RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=your_live_secret_key_here
   ```
4. **Automated Settlement Cycle (T+1 / T+2)**:
   - When a patient pays on MediSync, the payment is captured instantly.
   - You do **not** need to manually withdraw the money. Razorpay automatically bundles all captured payments and deposits them directly into your linked bank account every business day (standard T+1 or T+2 settlement schedule).
   - Instant settlements (settlement within minutes) are also supported via Razorpay Instant Settlement.

#### Marketplace Payout Models (Hospital Platform vs Independent Doctors):
- **Model A: Central Hospital Account (Standard)**
  All consultation fees land directly in your central hospital/clinic bank account. You pay doctors their agreed salaries or commission shares at the end of each billing cycle.
- **Model B: Split Payments via Razorpay Route**
  If each doctor should receive their fee directly into their own personal bank account, configure **Razorpay Route**. Razorpay automatically splits each transaction: e.g. 85% is transferred directly to the Doctor's bank account, and 15% platform convenience fee is transferred to your bank account.

