# NattonFlow HR — Enterprise Software Requirements Specification (SRS / RSD)
**Document Version:** 2.4.0 (Enterprise Certified)  
**Classification:** Confidential & Architectural Master Document  
**Target Platform:** Multi-Tenant Enterprise HRMS with Anti-Dummy Verification & Zero-Trust RBAC  
**System Name:** NattonFlow HR Platform  

---

## 1. Executive Summary & Architectural Overview

NattonFlow HR is a unified, multi-tenant Human Resource Management System (HRMS) architected for growing companies and mid-market enterprises. It consolidates daily workforce operations, biometric time & attendance, multi-tiered leave approvals, automated 8-stage payroll computation with ACH direct deposit, applicant tracking (ATS), and IT asset lifecycle tracking into a single zero-trust platform.

### Multi-Tenant Isolation & Zero PII Exposure
- **Database Partitioning:** Every record (Users, Attendance, Leaves, Payslips, Candidates, Assets) is strictly partitioned using a mandatory `tenant_id` namespace.
- **Tenant Context Switching:** Multi-tenant sessions are completely isolated in memory and local persistence.
- **Zero PII Super Admin Policy:** Platform Super Admins oversee SaaS provisioning, ARR metrics, and server cluster health, but are mathematically prohibited from inspecting customer employee salaries, tax identifiers, or private appraisal feedback.

---

## 2. Client Live Demo Booking & Anti-Dummy Email Verification Workflow

### 2.1 Problem Statement & Anti-Dummy Rationale
Public 'Book a Demo' buttons typically create unverified database entries or trigger superficial toast messages. Competitors, automated bots, and throwaway email accounts (`tempmail`, `10minutemail`, `mailinator`) frequently generate "dummy" requests that waste expensive senior sales engineers' time and distort sales forecasting.

### 2.2 Client Profiling Data Model & Storage
When a prospective client clicks **"Book Live Demo"** anywhere across the application or public SaaS landing portal, an interactive 3-step modal appears.

| Field Name | Type | Description | Validation Rule |
| :--- | :--- | :--- | :--- |
| `fullName` | `string` | Client full name and work title | Minimum 3 characters; trimmed |
| `workEmail` | `string` | Corporate business email address | RFC 5322 email regex + domain analysis |
| `phone` | `string` | Direct contact / WhatsApp number | International E.164 phone formatting |
| `companyName` | `string` | Organization / Corporate entity name | Mandatory; sanitized |
| `companyWebsite` | `string` | Official corporate web domain | Valid URL protocol format |
| `companySize` | `enum` | Workforce headcount tier | `1-20`, `21-50`, `51-200`, `201-1000`, `1000+` |
| `currentHrms` | `string` | Legacy software being replaced | e.g. Excel, BambooHR, Darwinbox, Workday |
| `selectedModules` | `string[]` | Specific HR modules requested for demo | Array of selected module tags |
| `preferredDate` | `string (YYYY-MM-DD)`| Desired demonstration date | Must be at least 24 hours in future |
| `preferredTimeSlot`| `string` | Desired 45-minute conference window | Dropdown slot selector |
| `timezone` | `string` | Client local timezone | Auto-detected from browser `Intl` API |
| `notes` | `string` | Key business pain points | Optional textarea |
| `leadScore` | `number` | Computed genuine client qualification | Calculated scale 0 to 100 |
| `verificationToken`| `string` | 6-digit cryptographic OTP | Random number between 100000 and 999999 |
| `status` | `enum` | Lifecycle verification state | `pending_verification`, `email_verified`, `scheduled`, `rejected_dummy` |

### 2.3 Where Demo Requests Go & Are Stored
1. **Persistent State Storage:** Saved into the application's persistent storage key `nattonflow_demo_bookings` (synced via `localStorage` and React context).
2. **Super Admin & HR Admin Leads Registry:** Accessible under the dedicated view `demo_bookings` ("Client Demo Requests & Verified Leads Registry").
3. **Automated Solutions Engineer Allocation:** Based on the client's timezone:
   - *Americas (EST/PST):* Marcus Vance (Enterprise Solutions Architect)
   - *Europe (CET/GMT):* David Chen (Senior Enterprise Architect)
   - *Asia-Pacific (IST/SGT):* Elena Rostova (Lead HR Tech Specialist)
4. **Conference Room Generation:** A dedicated video meeting URL is issued (e.g. `https://meet.nattonflow.com/demo-[company]-[hash]`).

### 2.4 End-to-End Workflow Validation Steps
```
[Visitor Clicks "Book Live Demo"]
                │
                ▼
[Step 1: Client Profiling Form]
  - Enter Full Name, Corporate Email, Phone, Company, Headcount, Modules, Preferred Date & Slot
                │
                ▼
[Step 2: Real-time Anti-Dummy Domain Intelligence]
  ├─ If email in disposable blacklist (120+ domains) ──► Flag as 'rejected_dummy' (Score: 12)
  ├─ If generic free provider (gmail/yahoo/hotmail)   ──► Trigger corporate email recommendation
  └─ If verified company domain (e.g. @acmecorp.com)   ──► Mark as 'Priority Corporate' (Score: 90+)
                │
                ▼
[Step 3: Genuine Client Verification Gate (Email Dispatch)]
  - Generate 6-digit OTP token (e.g. 582914)
  - Dispatch transactional email with meeting slot & verification token
  - UI renders Simulated Corporate Email Inbox preview for reviewer testing
  - Client enters 6-digit OTP code to prove genuine mailbox ownership
                │
                ▼
[Step 4: Token Match Verification]
  ├─ Token Mismatch / Expired ──► Display validation error; enable resend
  └─ Token Matches Code       ──► Transition status to 'scheduled' / 'email_verified'
                │
                ▼
[Step 5: Confirmation & Storage Dispatch]
  - Confetti confirmation display
  - Saved into 'nattonflow_demo_bookings' registry
  - Lead qualification score boosted (+10 pts for verified OTP)
  - Solutions Architect assigned & Calendar invite dispatched (.ics)
  - Synced to Super Admin / HR Admin Leads Registry with CSV/JSON export
```

---

## 3. Role-Based Access Control (RBAC) Specification & Menus

### 3.1 Distinct Role Navigation Architecture
Every user role has an explicitly tailored sidebar menu. Unauthorized routes are guarded by a **Role Permission Guard (403)** component that blocks direct navigation attempts.

```
┌───────────────────────────┬────────────────────────────────────────────────────────────────────────┐
│ Role Persona              │ Distinct Nav Items & Modules Visible in Menu                           │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 1. SaaS Super Admin       │ Platform Metrics, Multi-Tenant SaaS Hub, Verified Demo Leads,          │
│                           │ Global Audit Vault, Requirement Spec (RSD)                             │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 2. Company Owner / C-Suite│ Executive KPI Cockpit, Company Headcount, Executive Payroll Summary,   │
│                           │ Executive Analytics, Corporate Policies, Requirement Spec (RSD)        │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 3. HR Admin (Full Access) │ HR Overview, Workforce Directory, Biometric Attendance, Time Off &     │
│                           │ Approvals, Payroll Engine, Talent Acquisition (ATS), Appraisals,       │
│                           │ Expense Reimbursements, IT Assets, Helpdesk, Client Demo Requests,     │
│                           │ Workforce Analytics, Org Settings, Audit Vault, Requirement Spec (RSD) │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 4. Payroll Admin (Finance)│ Payroll Cockpit, 8-Stage Payroll Engine, Attendance Reconciliation,    │
│                           │ Expense Approvals, Financial Audit Vault, Requirement Spec (RSD)       │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 5. Department Manager     │ Department Dashboard, My Subordinate Team, Team Shifts & Punches,      │
│                           │ Team Leave Requests, Team Appraisals & OKRs, Team Expense Approvals,   │
│                           │ Team Productivity, Requirement Spec (RSD)                              │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 6. Team Leader (Squad)    │ Squad Sprint Overview, Squad Attendance, Squad Leave Calendar,         │
│                           │ Peer Reviews & Goals, Requirement Spec (RSD)                           │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 7. Employee (Self-Service)│ My Employee Portal, Web Clock-In & Punches, My Leaves & Apply,         │
│                           │ My Digital Payslips, My Goals & Self-Review, My Expense Claims,        │
│                           │ My Assigned IT Assets, Support & Helpdesk, Requirement Spec (RSD)      │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 8. Talent Recruiter (ATS) │ Recruitment Overview, Candidate Pipeline (ATS), Job Openings Board,   │
│                           │ HR Helpdesk & IT Support, Requirement Spec (RSD)                       │
└───────────────────────────┴────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Granular Action Permissions Matrix (CRUD + Approve + Export)

| Module / Subsystem | Super Admin | Company Owner | HR Admin | Payroll Admin | Manager | Team Lead | Employee | Recruiter |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **SaaS Multi-Tenant Hub** | `CRUD-AE (Global)` | `Blocked` | `Blocked` | `Blocked` | `Blocked` | `Blocked` | `Blocked` | `Blocked` |
| **Demo Bookings & Leads** | `CRUD-AE (Global)` | `Read-Only` | `CR-D-AE (Global)`| `Blocked` | `Blocked` | `Blocked` | `Blocked` | `Blocked` |
| **Workforce Directory** | `Blocked (Zero PII)`| `CR-U--E (Global)` | `CRUD-AE (Global)` | `Read-Only` | `Read (Team)` | `Read (Squad)`| `Read (Self)` | `Blocked` |
| **Biometric Attendance** | `Blocked` | `Read-Only` | `CRUD-AE (Global)` | `Read-Export` | `C-U--AE (Team)` | `Read (Squad)`| `CR--- (Self)` | `Blocked` |
| **Leave Management** | `Blocked` | `Read-Approve` | `CRUD-AE (Global)` | `Blocked` | `CRU--A- (Team)` | `Read (Squad)`| `CR-D-- (Self)`| `Blocked` |
| **8-Stage Payroll Engine** | `Blocked (Zero PII)`| `Read-Approve` | `CRUD-AE (Global)` | `CRUD-AE (Global)`| `Blocked` | `Blocked` | `Read (Self PDF)`| `Blocked` |
| **Talent Acquisition (ATS)**| `Blocked` | `Read-Only` | `CRUD-AE (Global)` | `Blocked` | `Read-Review`| `Blocked` | `Blocked` | `CRUD-AE (Global)`|
| **Performance Reviews** | `Blocked` | `Read-Only` | `CRUD-AE (Global)` | `Blocked` | `CRU--AE (Team)` | `CRU--- (Squad)`| `CRU--- (Self)`| `Blocked` |
| **Expenses & Claims** | `Blocked` | `Read-Only` | `CRUD-AE (Global)` | `CRU-AE (Global)`| `CRU-A- (Team)` | `Blocked` | `CR-D-- (Self)`| `Blocked` |
| **IT Asset Inventory** | `Blocked` | `Read-Only` | `CRUD-AE (Global)` | `Blocked` | `Read (Team)` | `Blocked` | `Read (Self)` | `Blocked` |
| **Privacy Audit Vault** | `Read-Export` | `Read-Export` | `Read-Export` | `Read-Export` | `Blocked` | `Blocked` | `Blocked` | `Blocked` |
| **Org & Policy Settings** | `CRUD-- (Global)` | `CRU--A (Global)` | `CRUD-AE (Global)` | `Blocked` | `Blocked` | `Blocked` | `Blocked` | `Blocked` |

*Legend:* `C` = Create, `R` = Read, `U` = Update, `D` = Delete, `A` = Approve, `E` = Export.

---

## 4. End-to-End Workflow Validation Steps

### 4.1 Biometric Attendance Punch Validation
1. **IP & Geolocation Check:** Inbound web or biometric punch must originate from a verified corporate gateway or geo-coordinates within a 200m office perimeter.
2. **Punctuality Grace Period:** Punches within 15 minutes of shift start are recorded as `present`. Punches 16–60 minutes late trigger the `late` policy flag. Shifts with `<4.5 hours` logged are classified as `half_day`.
3. **Missing Punch Correction:** An employee can submit a regularization request with reason. The direct manager validates badge access logs before status updates to `approved`.

### 4.2 Multi-Stage Leave Approvals
1. **Quota Pre-Validation:** The system checks available balances for Paid, Sick, or Casual leave before accepting submission.
2. **Holiday Blackout Conflict:** Applied calendar days overlapping with mandatory public holidays are automatically deducted from the total leave count.
3. **Hierarchical Escalation:** Leaves up to 3 days require direct Manager sign-off. Extended leaves (>3 days) require secondary HR Admin approval before roster reservation.

### 4.3 8-Stage Automated Payroll Calculation Engine
1. **Attendance Lock:** Fetches finalized monthly punch hours; deducts unexcused absences.
2. **Leave Reconciliation:** Deducts unpaid leave days from base working days.
3. **Expense Ingestion:** Aggregates approved travel and business reimbursement claims.
4. **Earnings Computation:** Calculates Basic Salary, HRA, and Special Allowances according to tenant tax region.
5. **Statutory Deductions:** Computes Provident Fund (12%), employee medical insurance, and graduated income tax slabs.
6. **Variance Anomaly Detection:** Flags any employee record with a `>20%` gross discrepancy compared to previous cycles for manual audit.
7. **Executive Approval & Lock:** HR Admin and Payroll Admin digitally sign off on the batch.
8. **Disbursement Batch Export:** Generates NACHA / ACH banking direct deposit file.

### 4.4 ATS Candidate Kanban Pipeline
1. **Screening Gate:** Checks candidate profile against minimum years of experience and core competencies.
2. **Scorecard Requirement:** Transitioning candidate to 'Offered' requires at least 2 submitted interview scorecards with an aggregate rating `≥ 3.5 / 5.0`.
3. **Automatic Employee Provisioning:** Moving candidate to 'Hired' auto-populates a new User profile with pre-filled department, employee code, and default leave quotas.

---

## 5. Security, Zero-Trust Data Isolation & Audit Logging

- **Field-Level Encryption:** Base salaries, bank account numbers, and personal tax numbers are encrypted using AES-256 before storage.
- **Dynamic Masking:** Account numbers appear masked in the UI (e.g. `•••• •••• 4091`).
- **Immutable Audit Vault:** Every security-sensitive transaction (salary modifications, role switching, tenant registrations, leave overrides) is timestamped with actor ID, role, and IP address in an append-only audit trail.

---
*Document certified by NattonFlow HR Systems Architecture Board.*
