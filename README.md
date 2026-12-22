# LankaBite SmartMeal Online Ordering Portal
## Web-Based Food Ordering System | SLIIT SE2030 Software Engineering Final Assignment

**Institution:** Sri Lanka Institute of Information Technology (SLIIT)  
**Course Module:** SE2030 – Software Engineering (Year 2, Semester 1)  
**Student Name:** Sendanayaka D.C.I  
**Student Registration No:** IT21112164  
**Group ID:** 2026-Y2-S1-MLB-WEB3G2-17  
**Core Individual Module Focus:** Customer Order Placement and Order Tracking Module  

---

## 1. System Overview & Problem Statement

Many restaurants across Sri Lanka still capture food orders through phone calls, chat apps, and manual walk-ins, causing frequent order inaccuracies, kitchen bottlenecks, lack of real-time delivery status, and disconnected payment records.

**SmartMeal** is a modern, responsive, database-driven 3-tier web application developed for **LankaBite Restaurant Group**. The platform centralizes:
- Interactive digital menu browsing with real-time availability toggling.
- Full shopping cart assembly and custom cooking instructions.
- Multi-step checkout with delivery address selection and fee calculation.
- Live milestone-based order fulfillment tracking for customers.
- Touch-friendly Kitchen Display System (KDS) for kitchen chefs.
- Delivery dispatching and driver route milestones.
- Financial payment reconciliation and cancellation refunds.
- System-wide immutable security audit activity logging.

---

## 2. Technology Stack

- **Frontend:**
  - React.js 18 + Vite 6
  - Tailwind CSS 3 (Custom LankaBite theme palette)
  - React Router DOM 6
  - Axios (with automatic JWT Authorization interceptor)
  - Lucide React (modern feather icon system)
- **Backend:**
  - Node.js (v22+) + Express.js RESTful API architecture
  - MongoDB + Mongoose ODM schemas & validation
  - Dual-mode database connector (seamless live MongoDB + resilient fallback)
  - JWT (JSON Web Tokens) authentication & Role-Based Access Control (RBAC)
  - bcryptjs (salted password hashing)
  - Morgan HTTP logger & custom centralized error middleware

---

## 3. Demo Credentials (For Examiner & Viva Evaluation)

The system includes pre-seeded user accounts for all stakeholder roles, accessible via one-click demonstration buttons on the Login page or via top navigation:

| Role | Email | Password | Primary Interface |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@lankabite.lk` | `password123` | Storefront, Menu, Cart, Checkout, Order Tracking |
| **Restaurant Admin** | `admin@lankabite.lk` | `admin123` | Executive Dashboard, Menu CRUD, Order Pipeline |
| **Kitchen Head** | `kitchen@lankabite.lk` | `kitchen123` | Kitchen Display System (KDS Live Preparation Queue) |
| **Delivery Driver** | `delivery@lankabite.lk` | `delivery123` | Driver Dispatch Portal & Milestone Updates |
| **Finance Officer** | `finance@lankabite.lk` | `finance123` | Payment Reconciliation & Refund Approvals |

---

## 4. System Architecture & Database Design

### MongoDB Collections & Mongoose Schemas

1. **`User`**: Full user profile, hashed password, role (`customer`, `admin`, `kitchen`, `delivery`, `finance`), saved delivery address book, account activation status.
2. **`Category`**: Food categories (`Rice & Biryani`, `Kottu Specialties`, `Burgers & Wraps`, `Drinks & Refreshers`, `Desserts & Sweets`), display ordering, slugs.
3. **`MenuItem`**: Dish name, category reference, price in LKR, image URL, portion size, ingredients list, preparation time, availability switch, spice level.
4. **`Order` (Core Focus)**: Unique order reference (`LB-YYYYMMDD-XXXX`), customer snapshot, line items with special instructions, pricing breakdown (subtotal, delivery fee, 2% VAT, total), status pipeline, status history timeline, cancellation reason, refund status.
5. **`Delivery`**: Assigned driver, customer phone and drop-off coordinates, delivery milestone status (`Unassigned` &rarr; `Assigned` &rarr; `Picked Up` &rarr; `On The Way` &rarr; `Delivered`), driver remarks.
6. **`Payment`**: Transaction reference (`TXN-...`), amount, payment method (Card, COD, Bank, Wallet), payment status, refund tracking reference.
7. **`AuditLog`**: System activity stream capturing event action, entity ID, actor name, actor role, and timestamp.

---

## 5. REST API Endpoints Reference

### Authentication & Profiles (`/api/auth`)
- `POST /api/auth/register` — Register new customer account
- `POST /api/auth/login` — Sign in with email or phone + password
- `GET /api/auth/profile` — Retrieve current authenticated profile
- `PUT /api/auth/profile` — Update name, phone, or password
- `POST /api/auth/addresses` — Add saved delivery address
- `DELETE /api/auth/addresses/:id` — Remove saved address

### Food Menu & Catalog CRUD (`/api/menu`)
- `GET /api/menu/categories` — List active food categories
- `GET /api/menu/items` — Query menu items with category & search filters
- `GET /api/menu/items/:id` — Get single item details
- `POST /api/menu/items` — Create new menu item (Admin)
- `PUT /api/menu/items/:id` — Update menu item (Admin)
- `PATCH /api/menu/items/:id/toggle-availability` — Toggle out-of-stock (Admin/Kitchen)
- `DELETE /api/menu/items/:id` — Delete menu item (Admin)

### Order Placement & Tracking (`/api/orders` - Individual Core Module)
- `POST /api/orders` — Customer checkout: validates prices, creates atomic order, payment record, and delivery dispatch record
- `GET /api/orders/my-orders` — Customer's own order history
- `GET /api/orders/:id` — Live order tracking with visual timeline and delivery info
- `GET /api/orders` — All orders list (Staff/Admin) with search & status filters
- `PATCH /api/orders/:id/status` — Transition status (*Order Received &rarr; Preparing &rarr; Ready for Delivery &rarr; Out for Delivery &rarr; Delivered*)
- `POST /api/orders/:id/cancel` — Cancel order (Customer can cancel before preparation starts; auto-initiates refund)

### Delivery Logistics (`/api/deliveries`)
- `GET /api/deliveries` — List deliveries (filtered by driver or status)
- `POST /api/deliveries/:id/assign` — Assign driver to delivery order
- `PATCH /api/deliveries/:id/status` — Update milestone (*Picked Up &rarr; On The Way &rarr; Delivered*)

### Payments & Refunds (`/api/payments`)
- `GET /api/payments` — Query payment transaction ledger
- `POST /api/payments/:id/refund` — Issue cancellation refund with transaction audit

### Reports & Audit Logs (`/api/reports`)
- `GET /api/reports/dashboard-metrics` — Revenue, active kitchen orders, completed deliveries
- `GET /api/reports/audit-logs` — Immutable audit trail of system events

---

## 6. Installation & Execution Guide

### Prerequisites
- Node.js (v18 or higher installed)
- npm (installed with Node)
- MongoDB (Optional: local MongoDB server or MongoDB Atlas URI; system automatically operates dual-mode if server is offline)

### 1. Backend Setup
```bash
cd backend
npm install
node src/server.js
```
*The backend REST API server starts on `http://localhost:5000`.*  
*Health Check: `http://localhost:5000/api/health`.*

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*The React Vite application launches on `http://localhost:5173`.*

### 3. Automated Verification Test Suite
```bash
cd backend
node test-controllers.js
```
*Executes all 18 automated integration tests verifying authentication, menu CRUD, order placement, order tracking, kitchen status pipeline, driver milestones, refunds, and audit logging.*

---

## 7. Verification Test Results (18 / 18 PASSED)

| Test Case ID | Feature | Test Scenario | Status |
| :--- | :--- | :--- | :---: |
| **TC-01** | Authentication (FR-01) | Customer login with valid credentials | **PASSED** |
| **TC-02** | Authentication (FR-01) | Restaurant Admin login and role check | **PASSED** |
| **TC-03** | Food Menu (FR-02) | Retrieve food categories list | **PASSED** |
| **TC-04** | Food Menu (FR-02) | Search food items by keyword "Lamprais" | **PASSED** |
| **TC-05** | Menu Administration (FR-06) | Create new menu item in database | **PASSED** |
| **TC-06** | Menu Administration (FR-06) | Update menu item price to LKR 720 | **PASSED** |
| **TC-07** | Menu Administration (FR-06) | Toggle item out-of-stock / stock availability | **PASSED** |
| **TC-08** | Menu Administration (FR-06) | Delete menu item with confirmation | **PASSED** |
| **TC-09** | Order Placement (FR-03) | Customer creates new delivery order with calculations | **PASSED** |
| **TC-10** | Order Tracking (FR-05) | Customer tracks real-time order status and milestone pipeline | **PASSED** |
| **TC-11** | Kitchen Display (FR-05) | Kitchen transitions order status to "Preparing" | **PASSED** |
| **TC-12** | Kitchen Display (FR-05) | Kitchen transitions order status to "Ready for Delivery" | **PASSED** |
| **TC-13** | Delivery Dispatch (FR-07) | Driver marks order milestone "On The Way" | **PASSED** |
| **TC-14** | Delivery Dispatch (FR-07) | Driver confirms successful handoff "Delivered" | **PASSED** |
| **TC-15** | Cancellation & Refund (FR-08) | Customer cancels order before cooking; refund recorded | **PASSED** |
| **TC-16** | Payments & Refunds (FR-08) | Finance officer processes refund and logs transaction ID | **PASSED** |
| **TC-17** | Reports & Metrics (FR-08) | Calculate total revenue, active orders, and sales breakdown | **PASSED** |
| **TC-18** | Audit Logging (FR-08) | Audit logs record order creations, price updates, and transitions | **PASSED** |

---

## 8. Academic Project Declaration

This project was developed strictly adhering to the **SLIIT SE2030 Software Engineering Assignment** specification. The implementation satisfies all functional and non-functional requirements, with individual student focus on the **Customer Order Placement and Order Tracking Module**, supported by complete database schemas, role-based authorization, kitchen display system, delivery dispatch, and administrative analytics.
